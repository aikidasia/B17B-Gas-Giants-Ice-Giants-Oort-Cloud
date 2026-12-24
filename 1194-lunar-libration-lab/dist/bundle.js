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

  // src/data/worlds.ts
  var WORLD_PRESETS = {
    moon: {
      id: "moon",
      name: "Earth's Moon",
      shortName: "Earth's Moon",
      hostName: "Earth",
      subtitle: "Natural Satellite \u2022 Tidal Libration Classic",
      hostSprite: "assets/sprites/earth.png",
      discSprite: "assets/sprites/moon_disc.png",
      defaultEccentricity: 0.055,
      defaultTiltDeg: 6.7,
      orbitalPeriodDays: 27.3,
      accentColor: "#38bdf8",
      rimGlowLonColor: "#38bdf8",
      rimGlowLatColor: "#a78bfa",
      diurnalParallaxDeg: 1,
      description: "Spinning once every 27.3 days, the Moon always faces Earth\u2014yet its slightly oval orbit and 6.7\xB0 tilt let us peek around the edges to see 59% of its surface."
    },
    pyros: {
      id: "pyros",
      name: "Pyros-4b",
      shortName: "Pyros-4b",
      hostName: "Red Dwarf Star",
      subtitle: "Eccentric Rocky Exoplanet \u2022 Extreme East\u2013West Rocking",
      hostSprite: "assets/sprites/red_dwarf.png",
      discSprite: "assets/sprites/exoplanet_rocky.png",
      defaultEccentricity: 0.19,
      defaultTiltDeg: 3.5,
      orbitalPeriodDays: 6.4,
      accentColor: "#fb923c",
      rimGlowLonColor: "#fb923c",
      rimGlowLatColor: "#facc15",
      diurnalParallaxDeg: 0.4,
      description: "Orbiting close to a dim red dwarf star, this tidally locked rocky world has a stretched oval orbit (e = 0.19). Strong longitude libration lets twilight sunlight sweep over its rugged eastern and western rims!"
    },
    cryos: {
      id: "cryos",
      name: "Cryos-VII",
      shortName: "Cryos-VII",
      hostName: "Banded Gas Giant",
      subtitle: "Tilted Ice Moon \u2022 Deep Polar Nodding",
      hostSprite: "assets/sprites/gas_giant.png",
      discSprite: "assets/sprites/ice_moon.png",
      defaultEccentricity: 0.08,
      defaultTiltDeg: 12.5,
      orbitalPeriodDays: 4.1,
      accentColor: "#67e8f9",
      rimGlowLonColor: "#38bdf8",
      rimGlowLatColor: "#c084fc",
      diurnalParallaxDeg: 0.6,
      description: "Locked to a massive gas giant, this frozen ocean moon has a dramatic 12.5\xB0 axial tilt. As it orbits, its icy North and South polar geysers nod dramatically into view!"
    }
  };
  var WORLD_ORDER = ["moon", "pyros", "cryos"];
  var RIM_FEATURES = [
    // ==================== EARTH'S MOON ====================
    {
      id: "mare_orientale",
      name: "Mare Orientale",
      worldId: "moon",
      lonDeg: -89,
      latDeg: -19,
      limb: "west",
      minOpticsTier: 1,
      points: 60,
      hint: "Increase Eccentricity and watch the Western limb rock into view!",
      category: "Western Rim Impact Basin",
      factBody: "Mare Orientale is a dramatic 930 km bullseye-shaped impact basin right on the Moon\u2019s western edge. From Earth it looks foreshortened into a thin oval, and only becomes clearly visible when westward libration tilts it toward us.",
      realWorldNote: "Astronomers in the 1960s used Lunar Orbiter spacecraft to see its full multi-ring bullseye from directly overhead for the first time.",
      radiusNorm: 0.085
    },
    {
      id: "mare_smythii",
      name: "Mare Smythii",
      worldId: "moon",
      lonDeg: 87,
      latDeg: -2,
      limb: "east",
      minOpticsTier: 1,
      points: 60,
      hint: "Watch the Eastern equator as the Moon speeds past periapsis.",
      category: "Eastern Rim Lunar Sea",
      factBody: "Mare Smythii sits right on the Moon\u2019s eastern horizon. Because of libration in longitude, this dark lava-filled basin regularly swings into view and then disappears behind the edge every month.",
      realWorldNote: "Named after 19th-century astronomer William Henry Smyth, it is a favorite target for backyard telescope observers tracking lunar libration.",
      radiusNorm: 0.08
    },
    {
      id: "mare_humboldtianum",
      name: "Mare Humboldtianum",
      worldId: "moon",
      lonDeg: 85,
      latDeg: 60,
      limb: "north",
      minOpticsTier: 1,
      points: 70,
      hint: "Combine Axial Tilt and Eccentricity to peek at the North-East limb.",
      category: "Northeast Rim Basin",
      factBody: "Nestled near the northeastern rim, Mare Humboldtianum is a 600 km impact basin partially filled with dark volcanic basalt. Both latitude and longitude libration work together to tilt it toward Earth.",
      realWorldNote: "Its rim rises over 3 km high, creating dramatic mountain silhouettes along the lunar edge during favorable librations.",
      radiusNorm: 0.075
    },
    {
      id: "shackleton_crater",
      name: "Shackleton Crater",
      worldId: "moon",
      lonDeg: 4,
      latDeg: -88,
      limb: "south",
      minOpticsTier: 1,
      points: 75,
      hint: "Raise Axial Tilt to nod the South Pole toward Earth!",
      category: "South Pole Crater",
      factBody: "Shackleton sits almost directly on the Moon\u2019s South Pole. Its deep interior stays in permanent shadow for billions of years, trapping ancient water ice, while its sunlit rim peaks stay bright nearly all month.",
      realWorldNote: "Space agencies study Shackleton Crater as a prime future lunar exploration site because of its polar ice deposits and solar power peaks.",
      radiusNorm: 0.07
    },
    {
      id: "bailly_basin",
      name: "Bailly Crater",
      worldId: "moon",
      lonDeg: -69,
      latDeg: -67,
      limb: "south",
      minOpticsTier: 2,
      points: 90,
      hint: "Upgrade to Observatory Reflector optics to resolve this giant southwest rim crater.",
      category: "High-Mag Southwest Rim",
      factBody: 'At 300 km wide, Bailly is the largest crater on the Moon\u2019s near side\u2014so big it is often called a "field of ruins." Because it sits near the southwestern limb, high-magnification optics reveal its terraced walls during favorable libration.',
      realWorldNote: "Real observers use 200x+ magnification telescopes and atmospheric seeing filters to sketch Bailly\u2019s crowded floor craters.",
      radiusNorm: 0.065
    },
    {
      id: "einstein_crater",
      name: "Einstein Crater",
      worldId: "moon",
      lonDeg: -89,
      latDeg: 16,
      limb: "west",
      minOpticsTier: 3,
      points: 120,
      hint: "Upgrade to Adaptive Space Optics to spot this extreme western micro-rim crater.",
      category: "Extreme Limb Micro-Target",
      factBody: "Einstein Crater lies right on the western limb at 89\xB0 West. Inside its 170 km ancient rim sits a crisp younger concentric crater, only resolvable from Earth during peak westward libration with sharp optics.",
      realWorldNote: "Modern observatories use adaptive optics\u2014deformable mirrors flexing hundreds of times per second\u2014to cancel Earth\u2019s blurry atmosphere.",
      radiusNorm: 0.055
    },
    // ==================== PYROS-4B (ROCKY EXOPLANET) ====================
    {
      id: "obsidian_scar",
      name: "Obsidian Scar",
      worldId: "pyros",
      lonDeg: -96,
      latDeg: 10,
      limb: "west",
      minOpticsTier: 1,
      points: 75,
      hint: "Pyros-4b\u2019s oval orbit swings its far-western twilight canyon into view!",
      category: "Twilight Rift Valley",
      factBody: "On a tidally locked exoplanet with a 0.19 eccentricity, the star appears to rock back and forth in the sky by over 20\xB0! Regions like this western rift experience alternating twilight sunrises and deep night.",
      realWorldNote: 'Astronomers call this boundary the "terminator zone"\u2014on rocky exoplanets, it may have milder temperatures than the scorching dayside.',
      radiusNorm: 0.08
    },
    {
      id: "cinder_caldera",
      name: "Cinder Caldera",
      worldId: "pyros",
      lonDeg: 95,
      latDeg: -14,
      limb: "east",
      minOpticsTier: 1,
      points: 75,
      hint: "Watch the Eastern rim as orbital speed lags behind steady spin.",
      category: "Tidal Heating Volcano",
      factBody: "An elliptical orbit doesn\u2019t just cause libration\u2014the changing distance to the host star stretches and squeezes the planet every orbit! That friction generates massive internal tidal heating and volcanism.",
      realWorldNote: "Jupiter\u2019s moon Io experiences this exact same orbital stretching, making it the most volcanically active world in our Solar System.",
      radiusNorm: 0.08
    },
    {
      id: "terminator_ridge",
      name: "Terminator Ridge",
      worldId: "pyros",
      lonDeg: -102,
      latDeg: -28,
      limb: "west",
      minOpticsTier: 2,
      points: 100,
      hint: "Upgrade Optics and push Eccentricity high to spot this deep far-side ridge.",
      category: "Far-Side Libration Zone",
      factBody: "Because longitude libration scales with eccentricity (roughly 2e in radians), an eccentricity of 0.20 reveals over 22\xB0 past the 90\xB0 limb\u2014exposing terrain well onto the permanent night hemisphere!",
      realWorldNote: "Space telescopes measure infrared heat curves of exoplanets as they orbit to map hot spots and twilight winds.",
      radiusNorm: 0.065
    },
    {
      id: "basalt_spire",
      name: "Basalt Spire",
      worldId: "pyros",
      lonDeg: 99,
      latDeg: 25,
      limb: "east",
      minOpticsTier: 3,
      points: 130,
      hint: "Requires Adaptive Space Optics to pinpoint this fine eastern volcanic vent.",
      category: "Adaptive Optics Micro-Vent",
      factBody: "When planets orbit very close to red dwarf stars, tidal forces lock their rotation in just a few million years\u2014yet gravitational tugs from neighboring planets can keep their orbits slightly elliptical.",
      realWorldNote: "Systems like TRAPPIST-1 host multiple Earth-sized worlds whose mutual gravity maintains small eccentricities and ongoing libration.",
      radiusNorm: 0.055
    },
    // ==================== CRYOS-VII (TILTED ICE MOON) ====================
    {
      id: "borealis_plume",
      name: "Borealis Cryo-Vent",
      worldId: "cryos",
      lonDeg: 10,
      latDeg: 92,
      limb: "north",
      minOpticsTier: 1,
      points: 80,
      hint: "Cryos-VII\u2019s 12.5\xB0 axial tilt nods its far-northern ice geyser into view!",
      category: "North Polar Ice Plume",
      factBody: "With a steep 12.5\xB0 axial tilt, Cryos-VII nods far enough each orbit to reveal cryovolcanic vents past its North Pole! Subsurface ocean water erupts through cracks in the ice shell into space.",
      realWorldNote: "NASA\u2019s Cassini spacecraft flew directly through icy plumes erupting from the south pole of Saturn\u2019s moon Enceladus.",
      radiusNorm: 0.08
    },
    {
      id: "australis_trench",
      name: "Australis Ice Trench",
      worldId: "cryos",
      lonDeg: -14,
      latDeg: -93,
      limb: "south",
      minOpticsTier: 1,
      points: 80,
      hint: "Watch the South Pole nod toward you halfway through the orbit.",
      category: "South Polar Tectonic Rift",
      factBody: "Latitude libration works just like Earth\u2019s seasons: as the tilted moon travels around its host planet, first the North Pole leans toward the observer, and half an orbit later the South Pole leans in.",
      realWorldNote: 'Long dark fractures called "lineae" form when tidal flexing cracks an icy moon\u2019s frozen crust.',
      radiusNorm: 0.08
    },
    {
      id: "glacier_basin",
      name: "Glacier Rim Basin",
      worldId: "cryos",
      lonDeg: 89,
      latDeg: 12,
      limb: "east",
      minOpticsTier: 2,
      points: 100,
      hint: "Upgrade Optics to inspect this smooth refrozen impact crater on the Eastern limb.",
      category: "Refrozen Impact Crater",
      factBody: "Unlike rocky moons covered in ancient craters, icy ocean moons have surprisingly few craters\u2014warm ice flows upward and slowly erases impacts over millions of years.",
      realWorldNote: "Planetary scientists count craters on a moon\u2019s surface to estimate how young and geologically active its crust is.",
      radiusNorm: 0.065
    },
    {
      id: "halo_fissure",
      name: "Halo Micro-Fissure",
      worldId: "cryos",
      lonDeg: -86,
      latDeg: -58,
      limb: "south",
      minOpticsTier: 3,
      points: 130,
      hint: "Requires Adaptive Space Optics to resolve this glowing southwest cryo-ridge.",
      category: "High-Mag Polar Fracture",
      factBody: "Combining both eccentricity and axial tilt lets observers map over 65% of Cryos-VII from a single vantage point without ever sending a probe behind the moon!",
      realWorldNote: "Upcoming missions like Europa Clipper will use radar and optical spectrometers to search beneath icy shells for habitable oceans.",
      radiusNorm: 0.055
    }
  ];
  var OPTICS_TIERS = [
    {
      tier: 1,
      name: "Backyard Refractor",
      magnification: "1\xD7 Base",
      cost: 0,
      scanSpeedMultiplier: 1,
      driftReduction: 1,
      description: "Standard observatory glass. Resolves major rim basins and polar craters.",
      realWorldTool: "60 mm Amateur Refractor Telescope"
    },
    {
      tier: 2,
      name: "Observatory Reflector",
      magnification: "2\xD7 Sharp",
      cost: 150,
      scanSpeedMultiplier: 1.35,
      driftReduction: 0.65,
      description: "Adds a live optical zoom loupe inside your reticle, steadies tracking drift by 35%, and reveals Tier-2 rim craters!",
      realWorldTool: "1-Meter Mountain Observatory Mirror"
    },
    {
      tier: 3,
      name: "Adaptive Space Optics",
      magnification: "4\xD7 Ultra",
      cost: 340,
      scanSpeedMultiplier: 1.75,
      driftReduction: 0.35,
      description: "Cancels atmospheric shimmer, reduces drift by 65%, and unlocks extreme-limb micro-craters on every world!",
      realWorldTool: "Laser-Guided Adaptive Optics Array"
    }
  ];
  var CONCEPT_TERMS = {
    tidal_locking: {
      id: "tidal_locking",
      title: "Tidal Locking",
      shortTag: "Why One Face Always Points at Us",
      plainDefinition: "Tidal locking happens when a moon or planet takes the exact same amount of time to spin once on its axis as it takes to complete one orbit around its host.",
      whyItMatters: "If the Moon\u2019s orbit were a perfect circle with zero tilt, tidal locking would mean we could only ever see 50% of its surface from Earth!",
      tryThis: "Watch the amber Spin Arrow in the Orbital View\u2014it turns at a smooth, steady pace all the way around."
    },
    eccentricity: {
      id: "eccentricity",
      title: "Orbital Eccentricity & Kepler\u2019s 2nd Law",
      shortTag: "Why Oval Orbits Make the Moon Rock Left & Right",
      plainDefinition: "Eccentricity measures how stretched or oval an orbit is (0.00 = perfect circle, 0.25 = noticeably oval). By Kepler\u2019s 2nd Law, an orbiting world speeds up when close to its host (periapsis) and slows down when far away (apoapsis).",
      whyItMatters: "Because the Moon\u2019s spin stays steady while its orbital speed speeds up and slows down, its face gets slightly ahead or behind its line of sight to Earth\u2014revealing hidden Eastern and Western edges (Longitude Libration)!",
      tryThis: "Slide Orbital Eccentricity up to 0.055 (Earth\u2019s Moon) or higher and watch the glowing cyan East/West rim arcs expand."
    },
    axial_tilt: {
      id: "axial_tilt",
      title: "Axial Tilt (Libration in Latitude)",
      shortTag: "Why the Moon Nods Up & Down",
      plainDefinition: "Axial tilt is the angle by which a moon\u2019s north\u2013south spin axis leans compared to its orbital plane. Earth\u2019s Moon is tilted by about 6.7\xB0.",
      whyItMatters: "Just like Earth\u2019s tilt gives us seasons, the Moon\u2019s tilt lets us peek slightly over its North Pole on one side of its orbit, and slightly under its South Pole half an orbit later!",
      tryThis: "Adjust Axial Tilt to 6.7\xB0 and watch the North and South polar rim arcs glow as polar craters nod into view."
    },
    libration_59: {
      id: "libration_59",
      title: "Why We See 59% of the Moon",
      shortTag: "The 59% Discovery",
      plainDefinition: 'Libration (from the Latin word for "balance scale") is the gentle rocking and nodding motion we observe from Earth.',
      whyItMatters: "At any single moment we see 50% of the Moon. Over a full month, combining Longitude Libration (from eccentricity), Latitude Libration (from axial tilt), and Earth\u2019s small parallax reveals an extra 9% around the rim\u201459% in total!",
      tryThis: "Keep your telescope reticle centered on glowing rim craters to scan them and collect Real-World Fact Cards."
    },
    exoplanets: {
      id: "exoplanets",
      title: "Tidally Locked Exoplanets",
      shortTag: "Worlds Beyond Our Solar System",
      plainDefinition: "Many rocky exoplanets orbit close to small red dwarf stars. Intense gravity locks them so one side faces permanent daylight and the other faces endless night.",
      whyItMatters: 'If an exoplanet\u2019s orbit is eccentric or tilted, libration creates a wide "twilight belt" where the star rises and sets near the horizon\u2014and tidal flexing can power volcanoes or warm hidden oceans!',
      tryThis: "Switch between Earth\u2019s Moon, Pyros-4b, and Cryos-VII in the top bar to compare how different orbits reshape libration."
    },
    optics_upgrade: {
      id: "optics_upgrade",
      title: "High-Magnification Optics",
      shortTag: "Seeing Sharper Rim Details",
      plainDefinition: "Real astronomers upgrade from small backyard telescopes to mountain reflectors and laser-guided adaptive optics to sharpen blurry limb views.",
      whyItMatters: "Craters right on the Moon\u2019s edge appear squished by perspective (foreshortening). Higher magnification and stabilized tracking reveal fine micro-craters and rilles.",
      tryThis: "Spend your earned Educational Points (EP) in the Optics menu to unlock Tier-2 and Tier-3 rim features!"
    }
  };

  // src/physics/orbital.ts
  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  function solveKepler(meanAnomalyRad, eccentricity) {
    const M = (meanAnomalyRad % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    let E = eccentricity < 0.8 ? M + eccentricity * Math.sin(M) : Math.PI;
    for (let i = 0; i < 8; i++) {
      const f = E - eccentricity * Math.sin(E) - M;
      const fPrime = 1 - eccentricity * Math.cos(E);
      const delta = f / Math.max(1e-6, fPrime);
      E -= delta;
      if (Math.abs(delta) < 1e-7) break;
    }
    return E;
  }
  function computeOrbitalSnapshot(meanAnomalyRad, eccentricity, axialTiltDeg, diurnalParallaxDeg) {
    const e = Math.max(0, Math.min(0.35, eccentricity));
    const M = (meanAnomalyRad % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const E = solveKepler(M, e);
    const sinNu = Math.sqrt(1 - e * e) * Math.sin(E) / (1 - e * Math.cos(E));
    const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
    let nu = Math.atan2(sinNu, cosNu);
    if (nu < 0) nu += 2 * Math.PI;
    const radiusNorm = 1 - e * Math.cos(E);
    const speedNorm = Math.sqrt(Math.max(0.1, 2 / radiusNorm - 1));
    let diff = nu - M;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    const parallaxFactor = e > 2e-3 ? diurnalParallaxDeg : 0;
    const librationLonDeg = diff * RAD2DEG + Math.sin(M) * parallaxFactor * 0.6;
    const librationLatDeg = axialTiltDeg * Math.sin(nu + Math.PI * 0.18);
    const maxLonRad = 2 * e + 0.25 * e * e * e + parallaxFactor * 0.6 * DEG2RAD;
    const maxLatRad = axialTiltDeg * DEG2RAD + (axialTiltDeg > 0.1 ? parallaxFactor * 0.4 * DEG2RAD : 0);
    const maxLibrationLonDeg = maxLonRad * RAD2DEG;
    const maxLibrationLatDeg = maxLatRad * RAD2DEG;
    const lonFraction = maxLonRad / Math.PI;
    const latFraction = maxLatRad / Math.PI;
    const rawPercent = 50 + (lonFraction * 1.18 + latFraction * 1.15 - 0.48 * lonFraction * latFraction) * 100;
    const totalVisiblePercent = Math.min(78, Math.max(50, rawPercent));
    return {
      meanAnomalyRad: M,
      eccentricAnomalyRad: E,
      trueAnomalyRad: nu,
      radiusNorm,
      speedNorm,
      librationLonDeg,
      librationLatDeg,
      maxLibrationLonDeg,
      maxLibrationLatDeg,
      totalVisiblePercent
    };
  }
  function projectFeatureToDisc(feature, librationLonDeg, librationLatDeg, currentOpticsTier) {
    const lon = feature.lonDeg * DEG2RAD;
    const lat = feature.latDeg * DEG2RAD;
    const lon0 = librationLonDeg * DEG2RAD;
    const lat0 = librationLatDeg * DEG2RAD;
    const dLon = lon - lon0;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const cosLat0 = Math.cos(lat0);
    const sinLat0 = Math.sin(lat0);
    const nx = cosLat * Math.sin(dLon);
    const nyUp = cosLat0 * sinLat - sinLat0 * cosLat * Math.cos(dLon);
    const ny = -nyUp;
    const nz = sinLat0 * sinLat + cosLat0 * cosLat * Math.cos(dLon);
    const nzBaseline = cosLat * Math.cos(lon);
    const aboveLimb = nz > 0.065;
    const needsOpticsUpgrade = feature.minOpticsTier > currentOpticsTier;
    const visible = aboveLimb && !needsOpticsUpgrade;
    const inLibrationZone = aboveLimb && nzBaseline < 0.24;
    return {
      feature,
      nx,
      ny,
      nz,
      visible,
      inLibrationZone,
      needsOpticsUpgrade,
      screenX: 0,
      screenY: 0
    };
  }

  // src/render/renderer.ts
  var ObservatoryRenderer = class {
    canvas;
    ctx;
    dpr = 1;
    layout;
    stars = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.layout = this.computeLayout(window.innerWidth, window.innerHeight, 64, 108);
      let seed = 4219;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.7 + rand() * 1.4,
          phase: rand() * Math.PI * 2,
          speed: 0.8 + rand() * 1.8
        });
      }
    }
    resize(topInset, bottomInset) {
      const width = Math.max(320, window.innerWidth);
      const height = Math.max(320, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(width * this.dpr);
      this.canvas.height = Math.round(height * this.dpr);
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
      this.layout = this.computeLayout(width, height, topInset, bottomInset);
      return this.layout;
    }
    getLayout() {
      return this.layout;
    }
    computeLayout(width, height, topInset, bottomInset) {
      const isPortrait = height > width * 1.05;
      const isCompact = width < 760 || height < 480;
      const padX = isCompact ? 12 : 20;
      const gap = isCompact ? 10 : 16;
      const usableTop = topInset;
      const usableBottom = Math.max(usableTop + 180, height - bottomInset);
      const usableH = usableBottom - usableTop;
      const usableW = width - padX * 2;
      let orbitalPanel;
      let discPanel;
      if (isPortrait) {
        const topH = Math.round(usableH * 0.38);
        const botH = Math.max(120, usableH - topH - gap);
        orbitalPanel = { x: padX, y: usableTop, w: usableW, h: topH };
        discPanel = { x: padX, y: usableTop + topH + gap, w: usableW, h: botH };
      } else {
        const leftW = Math.round(usableW * 0.44);
        const rightW = Math.max(180, usableW - leftW - gap);
        orbitalPanel = { x: padX, y: usableTop, w: leftW, h: usableH };
        discPanel = { x: padX + leftW + gap, y: usableTop, w: rightW, h: usableH };
      }
      const headerOffset = isCompact ? 24 : 30;
      const availW = discPanel.w - (isCompact ? 34 : 56);
      const availH = discPanel.h - headerOffset - (isCompact ? 26 : 44);
      const radius = Math.max(46, Math.min(availW, availH) * 0.46);
      const cx = discPanel.x + discPanel.w * 0.5;
      const cy = discPanel.y + headerOffset + (discPanel.h - headerOffset) * 0.5;
      return {
        width,
        height,
        isPortrait,
        isCompact,
        orbitalPanel,
        discPanel,
        disc: { cx, cy, radius }
      };
    }
    render(state, snapshot, projectedFeatures, assets) {
      const ctx = this.ctx;
      const { width, height } = this.layout;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, width, height, state.elapsedTime, assets.background);
      this.drawOrbitalPanel(ctx, state, snapshot, assets);
      this.drawDiscPanel(ctx, state, snapshot, projectedFeatures, assets);
      ctx.restore();
    }
    drawBackdrop(ctx, w, h, time, bg) {
      ctx.fillStyle = "#060a14";
      ctx.fillRect(0, 0, w, h);
      if (bg && bg.complete && bg.naturalWidth > 0) {
        const imgRatio = bg.naturalWidth / bg.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let drawX = 0;
        let drawY = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          drawY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          drawX = (w - drawW) * 0.5;
        }
        ctx.globalAlpha = 0.88;
        ctx.drawImage(bg, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(210, 235, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawPanelFrame(ctx, rect, title, rightBadge, accentColor) {
      const r = 14;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
      ctx.fillStyle = "rgba(10, 17, 34, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(100, 165, 230, 0.24)";
      ctx.stroke();
      const headerH = this.layout.isCompact ? 24 : 30;
      ctx.beginPath();
      ctx.moveTo(rect.x + 12, rect.y + headerH);
      ctx.lineTo(rect.x + rect.w - 12, rect.y + headerH);
      ctx.strokeStyle = "rgba(100, 165, 230, 0.14)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = `700 ${this.layout.isCompact ? 11 : 12}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = accentColor;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(title, rect.x + 14, rect.y + headerH * 0.5);
      if (rightBadge) {
        ctx.font = `400 ${this.layout.isCompact ? 10 : 11}px "Space Mono", monospace`;
        ctx.fillStyle = "rgba(205, 224, 245, 0.82)";
        ctx.textAlign = "right";
        ctx.fillText(rightBadge, rect.x + rect.w - 14, rect.y + headerH * 0.5);
      }
      ctx.restore();
    }
    drawOrbitalPanel(ctx, state, snapshot, assets) {
      const rect = this.layout.orbitalPanel;
      const preset = WORLD_PRESETS[state.worldId];
      const speedPct = Math.round(snapshot.speedNorm * 100);
      this.drawPanelFrame(
        ctx,
        rect,
        "ORBITAL VIEW (TOP-DOWN)",
        `SPEED ${speedPct}%  \u2022  e=${state.eccentricity.toFixed(3)}`,
        preset.accentColor
      );
      const headerH = this.layout.isCompact ? 24 : 30;
      const innerX = rect.x + 12;
      const innerY = rect.y + headerH + 6;
      const innerW = rect.w - 24;
      const innerH = rect.h - headerH - 12;
      const e = state.eccentricity;
      const maxA = Math.min(innerW * 0.42, innerH * 0.43);
      const a = Math.max(36, maxA);
      const b = a * Math.sqrt(Math.max(0.1, 1 - e * e));
      const c = a * e;
      const centerX = innerX + innerW * 0.54;
      const centerY = innerY + innerH * 0.49;
      const hostX = centerX + c;
      const hostY = centerY;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x + 2, rect.y + headerH, rect.w - 4, rect.h - headerH - 2, 12);
      ctx.clip();
      if (e > 8e-3) {
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hostX, hostY, a, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, a, b, 0, 0, Math.PI * 2);
      ctx.stroke();
      const rPx = a * snapshot.radiusNorm;
      const nu = snapshot.trueAnomalyRad;
      const moonX = hostX + rPx * Math.cos(nu);
      const moonY = hostY - rPx * Math.sin(nu);
      ctx.save();
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      ctx.moveTo(hostX, hostY);
      const sweepSteps = 12;
      const dtMean = 0.28;
      for (let i = 0; i <= sweepSteps; i++) {
        const mSample = snapshot.meanAnomalyRad - dtMean * (sweepSteps - i) / sweepSteps;
        const mNorm = (mSample % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        let eSample = mNorm + e * Math.sin(mNorm);
        for (let k = 0; k < 4; k++) {
          eSample -= (eSample - e * Math.sin(eSample) - mNorm) / (1 - e * Math.cos(eSample));
        }
        const rSample = a * (1 - e * Math.cos(eSample));
        const nuSample = Math.atan2(
          Math.sqrt(1 - e * e) * Math.sin(eSample) / (1 - e * Math.cos(eSample)),
          (Math.cos(eSample) - e) / (1 - e * Math.cos(eSample))
        );
        ctx.lineTo(hostX + rSample * Math.cos(nuSample), hostY - rSample * Math.sin(nuSample));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (e > 0.02) {
        const periX = centerX + a;
        const apoX = centerX - a;
        ctx.font = `600 ${this.layout.isCompact ? 9 : 10}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(periX, centerY, 3, 0, Math.PI * 2);
        ctx.fill();
        if (!this.layout.isCompact) {
          ctx.fillStyle = "rgba(251, 191, 36, 0.85)";
          ctx.fillText("FASTEST", periX, centerY + 14);
        }
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.arc(apoX, centerY, 3, 0, Math.PI * 2);
        ctx.fill();
        if (!this.layout.isCompact) {
          ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
          ctx.fillText("SLOWEST", apoX, centerY + 14);
        }
      }
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(103, 232, 249, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(moonX, moonY);
      ctx.lineTo(hostX, hostY);
      ctx.stroke();
      ctx.restore();
      const hostRadius = Math.max(15, Math.min(28, a * 0.22));
      const hostGlow = ctx.createRadialGradient(
        hostX,
        hostY,
        hostRadius * 0.6,
        hostX,
        hostY,
        hostRadius * 1.9
      );
      hostGlow.addColorStop(0, `${preset.accentColor}44`);
      hostGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hostGlow;
      ctx.beginPath();
      ctx.arc(hostX, hostY, hostRadius * 1.9, 0, Math.PI * 2);
      ctx.fill();
      const hostImg = assets.sprites[preset.hostSprite];
      if (hostImg && hostImg.complete && hostImg.naturalWidth > 0) {
        ctx.drawImage(
          hostImg,
          hostX - hostRadius,
          hostY - hostRadius,
          hostRadius * 2,
          hostRadius * 2
        );
      } else {
        ctx.fillStyle = preset.accentColor;
        ctx.beginPath();
        ctx.arc(hostX, hostY, hostRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = `600 ${this.layout.isCompact ? 9 : 11}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "rgba(226, 238, 255, 0.85)";
      ctx.textAlign = "center";
      ctx.fillText(preset.hostName, hostX, hostY + hostRadius + 12);
      const moonR = Math.max(9, Math.min(15, a * 0.12));
      const discImg = assets.sprites[preset.discSprite];
      if (discImg && discImg.complete && discImg.naturalWidth > 0) {
        ctx.drawImage(discImg, moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      } else {
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();
      }
      const spinAngle = Math.PI - snapshot.meanAnomalyRad;
      const arrowLen = moonR + 18;
      const ax = moonX + Math.cos(spinAngle) * arrowLen;
      const ay = moonY + Math.sin(spinAngle) * arrowLen;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(moonX, moonY);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      const headLen = 6;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(
        ax - headLen * Math.cos(spinAngle - 0.45),
        ay - headLen * Math.sin(spinAngle - 0.45)
      );
      ctx.lineTo(
        ax - headLen * Math.cos(spinAngle + 0.45),
        ay - headLen * Math.sin(spinAngle + 0.45)
      );
      ctx.closePath();
      ctx.fill();
      if (rect.h > 140 && rect.w > 220) {
        this.drawAxialTiltInset(ctx, rect, state, snapshot, preset.rimGlowLatColor);
      }
      if (!this.layout.isCompact) {
        ctx.font = '500 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "left";
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("\u25B2 Steady Spin Face", rect.x + 14, rect.y + headerH + 14);
        ctx.fillStyle = "rgba(103, 232, 249, 0.85)";
        ctx.fillText("--- Line of Sight", rect.x + 14, rect.y + headerH + 28);
      }
      ctx.restore();
    }
    drawAxialTiltInset(ctx, rect, state, snapshot, latColor) {
      const boxW = this.layout.isCompact ? 86 : 112;
      const boxH = this.layout.isCompact ? 58 : 72;
      const bx = rect.x + 10;
      const by = rect.y + rect.h - boxH - 10;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 8);
      ctx.fillStyle = "rgba(6, 12, 26, 0.82)";
      ctx.fill();
      ctx.strokeStyle = "rgba(167, 139, 250, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = `600 ${this.layout.isCompact ? 8 : 9}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = latColor;
      ctx.textAlign = "left";
      ctx.fillText(`SIDE VIEW \u2022 ${state.axialTiltDeg.toFixed(1)}\xB0`, bx + 7, by + 11);
      const sx = bx + boxW * 0.52;
      const sy = by + boxH * 0.6;
      const sr = this.layout.isCompact ? 11 : 14;
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = "rgba(103, 232, 249, 0.45)";
      ctx.beginPath();
      ctx.moveTo(bx + 8, sy);
      ctx.lineTo(sx - sr - 2, sy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(226, 232, 240, 0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const visualTiltRad = snapshot.librationLatDeg * Math.PI / 180 * 1.8;
      const rodLen = sr + 8;
      const nx = Math.sin(visualTiltRad) * rodLen;
      const ny = -Math.cos(visualTiltRad) * rodLen;
      ctx.strokeStyle = latColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - nx, sy - ny);
      ctx.lineTo(sx + nx, sy + ny);
      ctx.stroke();
      ctx.font = '700 8px "Space Mono", monospace';
      ctx.fillStyle = "#e2e8f0";
      ctx.textAlign = "center";
      ctx.fillText("N", sx + nx * 1.25, sy + ny * 1.25 + 3);
      ctx.restore();
    }
    drawDiscPanel(ctx, state, snapshot, projectedFeatures, assets) {
      const rect = this.layout.discPanel;
      const { cx, cy, radius } = this.layout.disc;
      const preset = WORLD_PRESETS[state.worldId];
      const lonSign = snapshot.librationLonDeg >= 0 ? "+" : "";
      const latSign = snapshot.librationLatDeg >= 0 ? "+" : "";
      const telemetry = `LON ${lonSign}${snapshot.librationLonDeg.toFixed(1)}\xB0  \u2022  LAT ${latSign}${snapshot.librationLatDeg.toFixed(1)}\xB0`;
      const discTitle = this.layout.isCompact ? "OBSERVER'S VIEW" : `OBSERVER'S VIEW \u2014 ${preset.name.toUpperCase()}`;
      this.drawPanelFrame(
        ctx,
        rect,
        discTitle,
        telemetry,
        preset.accentColor
      );
      ctx.save();
      const outerGlow = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.24);
      outerGlow.addColorStop(0, `${preset.accentColor}28`);
      outerGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();
      this.drawLibrationRimArcs(ctx, cx, cy, radius, snapshot, preset.rimGlowLonColor, preset.rimGlowLatColor);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      const shiftX = -Math.sin(snapshot.librationLonDeg * Math.PI / 180) * radius * 0.62;
      const shiftY = Math.sin(snapshot.librationLatDeg * Math.PI / 180) * radius * 0.62;
      const texScale = 1.16 + (state.opticsTier - 1) * 0.015;
      const drawR = radius * texScale;
      const discImg = assets.sprites[preset.discSprite];
      if (discImg && discImg.complete && discImg.naturalWidth > 0) {
        ctx.drawImage(discImg, cx - drawR + shiftX, cy - drawR + shiftY, drawR * 2, drawR * 2);
      }
      this.drawSphericalGrid(ctx, cx, cy, radius, snapshot.librationLonDeg, snapshot.librationLatDeg);
      const shadeGrad = ctx.createRadialGradient(
        cx - radius * 0.14,
        cy - radius * 0.14,
        radius * 0.45,
        cx,
        cy,
        radius * 1.03
      );
      shadeGrad.addColorStop(0, "rgba(255, 255, 255, 0.04)");
      shadeGrad.addColorStop(0.76, "rgba(10, 18, 36, 0.12)");
      shadeGrad.addColorStop(1, "rgba(3, 8, 20, 0.62)");
      ctx.fillStyle = shadeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      this.drawInnerLibrationHighlight(ctx, cx, cy, radius, snapshot, preset.rimGlowLonColor, preset.rimGlowLatColor);
      ctx.restore();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      this.drawCardinalLabels(ctx, cx, cy, radius, snapshot);
      for (const pf of projectedFeatures) {
        pf.screenX = cx + pf.nx * radius;
        pf.screenY = cy + pf.ny * radius;
        this.drawFeatureMarker(ctx, pf, state, cx, cy, radius);
      }
      if (state.discoveryPulse && state.discoveryPulse.timer > 0) {
        const p = 1 - state.discoveryPulse.timer / 1.1;
        const px = cx + state.discoveryPulse.nx * radius;
        const py = cy + state.discoveryPulse.ny * radius;
        ctx.save();
        ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - p).toFixed(2)})`;
        ctx.lineWidth = 3 * (1 - p * 0.6);
        ctx.beginPath();
        ctx.arc(px, py, 10 + p * 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (state.screen === "playing") {
        this.drawTrackingReticle(ctx, state, cx, cy, radius, assets.sprites[preset.discSprite], snapshot);
      }
      ctx.restore();
    }
    drawLibrationRimArcs(ctx, cx, cy, radius, snapshot, lonColor, latColor) {
      const drawArc = (centerAngle, intensity, color, spanRad) => {
        if (intensity <= 0.04) return;
        const clamped = Math.min(1, intensity);
        const arcR = radius + 6 + clamped * 4;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.28 * clamped;
        ctx.lineWidth = 10 + clamped * 8;
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, centerAngle - spanRad * 0.5, centerAngle + spanRad * 0.5);
        ctx.stroke();
        ctx.globalAlpha = 0.5 + 0.5 * clamped;
        ctx.lineWidth = 2.6 + clamped * 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, centerAngle - spanRad * 0.5, centerAngle + spanRad * 0.5);
        ctx.stroke();
        ctx.restore();
      };
      const eastIntensity = Math.max(0, snapshot.librationLonDeg / 10);
      const westIntensity = Math.max(0, -snapshot.librationLonDeg / 10);
      const northIntensity = Math.max(0, snapshot.librationLatDeg / 10);
      const southIntensity = Math.max(0, -snapshot.librationLatDeg / 10);
      drawArc(0, eastIntensity, lonColor, 1.05);
      drawArc(Math.PI, westIntensity, lonColor, 1.05);
      drawArc(-Math.PI * 0.5, northIntensity, latColor, 1.05);
      drawArc(Math.PI * 0.5, southIntensity, latColor, 1.05);
    }
    drawInnerLibrationHighlight(ctx, cx, cy, radius, snapshot, lonColor, latColor) {
      const drawCrescent = (angle, strength, color) => {
        if (strength < 0.06) return;
        const clamped = Math.min(1, strength);
        ctx.save();
        ctx.globalAlpha = clamped * 0.26;
        ctx.strokeStyle = color;
        ctx.lineWidth = 6 + clamped * 12;
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 2, angle - 0.65, angle + 0.65);
        ctx.stroke();
        ctx.restore();
      };
      drawCrescent(0, Math.max(0, snapshot.librationLonDeg / 12), lonColor);
      drawCrescent(Math.PI, Math.max(0, -snapshot.librationLonDeg / 12), lonColor);
      drawCrescent(-Math.PI * 0.5, Math.max(0, snapshot.librationLatDeg / 12), latColor);
      drawCrescent(Math.PI * 0.5, Math.max(0, -snapshot.librationLatDeg / 12), latColor);
    }
    drawSphericalGrid(ctx, cx, cy, radius, lon0Deg, lat0Deg) {
      const lon0 = lon0Deg * Math.PI / 180;
      const lat0 = lat0Deg * Math.PI / 180;
      const cosLat0 = Math.cos(lat0);
      const sinLat0 = Math.sin(lat0);
      ctx.save();
      ctx.strokeStyle = "rgba(148, 210, 255, 0.14)";
      ctx.lineWidth = 0.85;
      for (let lonDeg = -90; lonDeg <= 90; lonDeg += 30) {
        const lon = lonDeg * Math.PI / 180;
        const dLon = lon - lon0;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -88; latDeg <= 88; latDeg += 8) {
          const lat = latDeg * Math.PI / 180;
          const nz = sinLat0 * Math.sin(lat) + cosLat0 * Math.cos(lat) * Math.cos(dLon);
          if (nz < 0) {
            started = false;
            continue;
          }
          const nx = Math.cos(lat) * Math.sin(dLon);
          const ny = -(cosLat0 * Math.sin(lat) - sinLat0 * Math.cos(lat) * Math.cos(dLon));
          const px = cx + nx * radius;
          const py = cy + ny * radius;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
      for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
        const lat = latDeg * Math.PI / 180;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = -105; lonDeg <= 105; lonDeg += 8) {
          const lon = lonDeg * Math.PI / 180;
          const dLon = lon - lon0;
          const nz = sinLat0 * Math.sin(lat) + cosLat0 * Math.cos(lat) * Math.cos(dLon);
          if (nz < 0) {
            started = false;
            continue;
          }
          const nx = Math.cos(lat) * Math.sin(dLon);
          const ny = -(cosLat0 * Math.sin(lat) - sinLat0 * Math.cos(lat) * Math.cos(dLon));
          const px = cx + nx * radius;
          const py = cy + ny * radius;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    drawCardinalLabels(ctx, cx, cy, radius, snapshot) {
      const offset = radius + (this.layout.isCompact ? 16 : 22);
      ctx.save();
      ctx.font = `700 ${this.layout.isCompact ? 10 : 12}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const labels = [
        { text: "N", x: cx, y: cy - offset, active: snapshot.librationLatDeg > 1.5, color: "#c4b5fd" },
        { text: "S", x: cx, y: cy + offset, active: snapshot.librationLatDeg < -1.5, color: "#c4b5fd" },
        { text: "E", x: cx + offset, y: cy, active: snapshot.librationLonDeg > 1.5, color: "#7dd3fc" },
        { text: "W", x: cx - offset, y: cy, active: snapshot.librationLonDeg < -1.5, color: "#7dd3fc" }
      ];
      for (const l of labels) {
        ctx.fillStyle = l.active ? l.color : "rgba(148, 163, 184, 0.6)";
        ctx.fillText(l.text, l.x, l.y);
      }
      ctx.restore();
    }
    drawFeatureMarker(ctx, pf, state, cx, cy, radius) {
      if (pf.nz <= 0.065) {
        if (pf.nz > -0.14 && !pf.needsOpticsUpgrade && !state.discoveredIds.has(pf.feature.id)) {
          const edgeAngle = Math.atan2(pf.ny, pf.nx);
          const ex = cx + Math.cos(edgeAngle) * (radius + 2);
          const ey = cy + Math.sin(edgeAngle) * (radius + 2);
          ctx.save();
          ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
          ctx.beginPath();
          ctx.arc(ex, ey, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
      const discovered = state.discoveredIds.has(pf.feature.id);
      const isScanning = state.scanningFeatureId === pf.feature.id;
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsedTime * 4.2 + pf.feature.lonDeg);
      ctx.save();
      if (pf.needsOpticsUpgrade) {
        ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pf.screenX, pf.screenY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 9px "Chakra Petch", sans-serif';
        ctx.fillStyle = "rgba(216, 180, 254, 0.85)";
        ctx.textAlign = pf.nx > 0 ? "right" : "left";
        const lx = pf.screenX + (pf.nx > 0 ? -12 : 12);
        ctx.fillText(`Optics T${pf.feature.minOpticsTier}`, lx, pf.screenY + 3);
        ctx.restore();
        return;
      }
      const baseR = Math.max(8, pf.feature.radiusNorm * radius * 0.9);
      const color = discovered ? "#34d399" : isScanning ? "#38bdf8" : "#fbbf24";
      if (!discovered) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.25 + 0.45 * pulse;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pf.screenX, pf.screenY, baseR + 4 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = isScanning ? 2.4 : 1.8;
      ctx.fillStyle = discovered ? "rgba(52, 211, 153, 0.22)" : "rgba(251, 191, 36, 0.18)";
      ctx.beginPath();
      ctx.arc(pf.screenX, pf.screenY, baseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      if (discovered) {
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2713", pf.screenX, pf.screenY + 0.5);
      } else {
        ctx.beginPath();
        ctx.arc(pf.screenX, pf.screenY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const inwardX = pf.nx > 0.15 ? -1 : pf.nx < -0.15 ? 1 : 0;
      const inwardY = pf.ny > 0.55 ? -1 : pf.ny < -0.55 ? 1 : 0;
      const labelX = pf.screenX + inwardX * (baseR + 8);
      const labelY = pf.screenY + inwardY * (baseR + 12) + (inwardY === 0 ? -baseR - 8 : 0);
      ctx.font = `600 ${this.layout.isCompact ? 10 : 11}px "Chakra Petch", sans-serif`;
      const labelText = discovered ? pf.feature.name : `${pf.feature.name} \u2605`;
      const textW = ctx.measureText(labelText).width;
      const align = inwardX < 0 ? "right" : inwardX > 0 ? "left" : "center";
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const pillX = align === "right" ? labelX - textW - 6 : align === "left" ? labelX - 6 : labelX - textW * 0.5 - 6;
      ctx.fillStyle = "rgba(6, 12, 26, 0.82)";
      ctx.beginPath();
      ctx.roundRect(pillX, labelY - 9, textW + 12, 18, 5);
      ctx.fill();
      ctx.strokeStyle = discovered ? "rgba(52, 211, 153, 0.45)" : "rgba(251, 191, 36, 0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = discovered ? "#a7f3d0" : "#fef08a";
      ctx.fillText(labelText, labelX, labelY);
      ctx.restore();
    }
    drawTrackingReticle(ctx, state, cx, cy, radius, discImg, snapshot) {
      const rx = cx + state.reticleX * radius;
      const ry = cy + state.reticleY * radius;
      const reticleR = this.layout.isCompact ? 20 : 25;
      ctx.save();
      if (state.opticsTier >= 2 && discImg && discImg.complete && discImg.naturalWidth > 0) {
        const distNorm = Math.hypot(state.reticleX, state.reticleY);
        if (distNorm < 1.02) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(rx, ry, reticleR - 2, 0, Math.PI * 2);
          ctx.clip();
          const zoom = state.opticsTier === 3 ? 2.1 : 1.55;
          const shiftX = -Math.sin(snapshot.librationLonDeg * Math.PI / 180) * radius * 0.62;
          const shiftY = Math.sin(snapshot.librationLatDeg * Math.PI / 180) * radius * 0.62;
          const drawR = radius * 1.16;
          ctx.translate(rx, ry);
          ctx.scale(zoom, zoom);
          ctx.translate(-rx, -ry);
          ctx.drawImage(discImg, cx - drawR + shiftX, cy - drawR + shiftY, drawR * 2, drawR * 2);
          ctx.restore();
          ctx.strokeStyle = state.opticsTier === 3 ? "rgba(192, 132, 252, 0.75)" : "rgba(56, 189, 248, 0.7)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(rx, ry, reticleR - 2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const isLocked = state.scanningFeatureId !== null;
      ctx.strokeStyle = isLocked ? "#38bdf8" : "rgba(226, 238, 255, 0.78)";
      ctx.lineWidth = isLocked ? 2 : 1.4;
      ctx.beginPath();
      ctx.arc(rx, ry, reticleR, 0, Math.PI * 2);
      ctx.stroke();
      const tickIn = reticleR - 6;
      const tickOut = reticleR + 7;
      ctx.beginPath();
      ctx.moveTo(rx - tickOut, ry);
      ctx.lineTo(rx - tickIn, ry);
      ctx.moveTo(rx + tickIn, ry);
      ctx.lineTo(rx + tickOut, ry);
      ctx.moveTo(rx, ry - tickOut);
      ctx.lineTo(rx, ry - tickIn);
      ctx.moveTo(rx, ry + tickIn);
      ctx.lineTo(rx, ry + tickOut);
      ctx.stroke();
      ctx.fillStyle = isLocked ? "#38bdf8" : "#f8fafc";
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
      ctx.fill();
      if (state.scanProgress > 0.01) {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(
          rx,
          ry,
          reticleR + 5,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, state.scanProgress)
        );
        ctx.stroke();
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillStyle = "#6ee7b7";
        ctx.textAlign = "center";
        ctx.fillText(`SCAN ${Math.round(state.scanProgress * 100)}%`, rx, ry + reticleR + 18);
      } else if (!this.layout.isCompact) {
        ctx.font = '600 9px "Chakra Petch", sans-serif';
        ctx.fillStyle = "rgba(186, 230, 253, 0.7)";
        ctx.textAlign = "center";
        ctx.fillText(
          state.opticsTier >= 2 ? `OPTICS ${state.opticsTier === 3 ? "4\xD7" : "2\xD7"}` : "TRACKER",
          rx,
          ry + reticleR + 16
        );
      }
      ctx.restore();
    }
  };

  // src/ui/hud.ts
  var TUTORIAL_STEPS = [
    {
      title: "Step 1 of 4 \u2014 Tidal Locking (50% Visible)",
      body: 'Right now the orbit is a perfect circle (e = 0.00) with zero tilt (0\xB0). Because the Moon spins once per orbit, the exact same 50% always faces Earth. Tap "Next" to add orbital eccentricity!',
      actionHint: "Press Next to begin experimenting"
    },
    {
      title: "Step 2 of 4 \u2014 Add Orbital Eccentricity",
      body: "Drag the Orbital Eccentricity slider up to at least 0.055 (Earth\u2019s Moon). Watch the Moon speed up near Earth and slow down far away\u2014rocking its East and West edges into glowing view!",
      actionHint: 'Goal: Slide Eccentricity \u2265 0.050 (or tap "Real Moon" button)'
    },
    {
      title: "Step 3 of 4 \u2014 Add Axial Tilt (Reach 59%!)",
      body: "Now drag Axial Tilt up to at least 6.5\xB0 (Moon\u2019s 6.7\xB0 tilt). The North and South poles nod toward Earth, pushing Total Visible Surface up to ~59%!",
      actionHint: "Goal: Slide Axial Tilt \u2265 6.0\xB0"
    },
    {
      title: "Step 4 of 4 \u2014 Track & Scan a Hidden Rim Crater",
      body: "Move your Telescope Reticle (drag on the Moon, tap a glowing amber crater, or use WASD/Arrows) and keep it centered on a revealed rim crater until the green scan ring reaches 100%!",
      actionHint: "Goal: Scan any glowing rim crater to unlock your first Fact Card"
    }
  ];
  var ObservatoryHud = class {
    cb;
    isCoarsePointer = false;
    // Cached DOM references
    titleOverlay;
    topBar;
    controlDeck;
    tutorialBanner;
    modalBackdrop;
    modalContent;
    toastEl;
    presetContainer;
    visiblePctEl;
    visibleBarFill;
    scoreEl;
    craterCountEl;
    opticsBadgeEl;
    cardsBadgeEl;
    muteBtn;
    eccSlider;
    eccValueEl;
    tiltSlider;
    tiltValueEl;
    pauseBtn;
    speedBtn;
    snapRealBtn;
    lastModalKey = "";
    lastTutorialStep = -99;
    lastWorldId = "";
    constructor(callbacks) {
      this.cb = callbacks;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      this.titleOverlay = this.mustGet("title-overlay");
      this.topBar = this.mustGet("top-bar");
      this.controlDeck = this.mustGet("control-deck");
      this.tutorialBanner = this.mustGet("tutorial-banner");
      this.modalBackdrop = this.mustGet("modal-backdrop");
      this.modalContent = this.mustGet("modal-content");
      this.toastEl = this.mustGet("toast-banner");
      this.presetContainer = this.mustGet("preset-selector");
      this.visiblePctEl = this.mustGet("visible-pct-val");
      this.visibleBarFill = this.mustGet("visible-bar-fill");
      this.scoreEl = this.mustGet("score-val");
      this.craterCountEl = this.mustGet("crater-count-val");
      this.opticsBadgeEl = this.mustGet("optics-badge");
      this.cardsBadgeEl = this.mustGet("cards-badge");
      this.muteBtn = this.mustGet("btn-mute");
      this.eccSlider = this.mustGet("slider-ecc");
      this.eccValueEl = this.mustGet("val-ecc");
      this.tiltSlider = this.mustGet("slider-tilt");
      this.tiltValueEl = this.mustGet("val-tilt");
      this.pauseBtn = this.mustGet("btn-pause");
      this.speedBtn = this.mustGet("btn-speed");
      this.snapRealBtn = this.mustGet("btn-snap-real");
      this.buildPresetButtons();
      this.bindEvents();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing HUD element #${id}`);
      return el;
    }
    buildPresetButtons() {
      this.presetContainer.innerHTML = "";
      for (const id of WORLD_ORDER) {
        const preset = WORLD_PRESETS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-btn";
        btn.dataset.worldId = id;
        btn.textContent = preset.shortName;
        btn.addEventListener("click", () => this.cb.onSelectWorld(id));
        this.presetContainer.appendChild(btn);
      }
    }
    bindEvents() {
      const startBtn = this.mustGet("btn-start");
      startBtn.addEventListener("click", () => this.cb.onStartObservation());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.cb.onStartObservation();
        }
      });
      this.eccSlider.addEventListener("input", () => {
        this.cb.onEccentricityChange(parseFloat(this.eccSlider.value));
      });
      this.tiltSlider.addEventListener("input", () => {
        this.cb.onTiltChange(parseFloat(this.tiltSlider.value));
      });
      this.pauseBtn.addEventListener("click", () => this.cb.onTogglePause());
      this.speedBtn.addEventListener("click", () => {
        const cur = parseFloat(this.speedBtn.dataset.speed || "1");
        const next = cur < 0.9 ? 1 : cur < 1.8 ? 2 : 0.4;
        this.cb.onSpeedChange(next);
      });
      this.snapRealBtn.addEventListener("click", () => this.cb.onSnapPresetValues());
      this.mustGet("btn-optics").addEventListener(
        "click",
        () => this.cb.onOpenModal({ type: "optics" })
      );
      this.mustGet("btn-cards").addEventListener(
        "click",
        () => this.cb.onOpenModal({ type: "cards" })
      );
      this.mustGet("btn-glossary").addEventListener(
        "click",
        () => this.cb.onOpenModal({ type: "glossary" })
      );
      this.mustGet("btn-tutorial").addEventListener("click", () => this.cb.onRestartTutorial());
      this.muteBtn.addEventListener("click", () => this.cb.onToggleMute());
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.cb.onCloseModal();
        }
      });
    }
    getSafeInsets() {
      const topRect = this.topBar.getBoundingClientRect();
      const botRect = this.controlDeck.getBoundingClientRect();
      const tutVisible = !this.tutorialBanner.classList.contains("hidden");
      const tutH = tutVisible ? this.tutorialBanner.getBoundingClientRect().height + 8 : 0;
      return {
        top: Math.max(54, Math.ceil(topRect.height + 10)),
        bottom: Math.max(88, Math.ceil(botRect.height + tutH + 14))
      };
    }
    sync(state, snapshot, isMuted) {
      const isTitle = state.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.controlDeck.classList.toggle("hidden", isTitle);
      if (isTitle) {
        this.tutorialBanner.classList.add("hidden");
        this.modalBackdrop.classList.add("hidden");
        return;
      }
      if (this.lastWorldId !== state.worldId) {
        this.lastWorldId = state.worldId;
        const snapLabel = state.worldId === "moon" ? "Real Moon" : state.worldId === "pyros" ? "Real Pyros" : "Real Cryos";
        this.snapRealBtn.textContent = snapLabel;
        this.presetContainer.querySelectorAll(".preset-btn").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.worldId === state.worldId);
        });
      }
      this.visiblePctEl.textContent = `${snapshot.totalVisiblePercent.toFixed(1)}%`;
      const pctFill = Math.min(100, Math.max(0, (snapshot.totalVisiblePercent - 50) / 22 * 100));
      this.visibleBarFill.style.width = `${pctFill.toFixed(1)}%`;
      this.scoreEl.textContent = `${state.score} EP`;
      const worldFeatures = RIM_FEATURES.filter((f) => f.worldId === state.worldId);
      const worldDiscovered = worldFeatures.filter((f) => state.discoveredIds.has(f.id)).length;
      this.craterCountEl.textContent = `${worldDiscovered}/${worldFeatures.length}`;
      const nextTier = OPTICS_TIERS.find((t) => t.tier === state.opticsTier + 1);
      if (nextTier && state.score >= nextTier.cost) {
        this.opticsBadgeEl.textContent = "UPGRADE!";
        this.opticsBadgeEl.classList.add("pulse-ready");
      } else {
        this.opticsBadgeEl.textContent = `T${state.opticsTier}`;
        this.opticsBadgeEl.classList.remove("pulse-ready");
      }
      this.cardsBadgeEl.textContent = `${state.discoveredIds.size}/${RIM_FEATURES.length}`;
      this.muteBtn.textContent = isMuted ? "Sound: Off" : "Sound: On";
      this.muteBtn.setAttribute("aria-label", isMuted ? "Unmute audio" : "Mute audio");
      if (document.activeElement !== this.eccSlider) {
        this.eccSlider.value = state.eccentricity.toFixed(3);
      }
      this.eccValueEl.textContent = state.eccentricity.toFixed(3);
      if (document.activeElement !== this.tiltSlider) {
        this.tiltSlider.value = state.axialTiltDeg.toFixed(1);
      }
      this.tiltValueEl.textContent = `${state.axialTiltDeg.toFixed(1)}\xB0`;
      this.pauseBtn.textContent = state.paused ? "Play" : "Pause";
      this.speedBtn.dataset.speed = String(state.orbitalSpeed);
      this.speedBtn.textContent = `${state.orbitalSpeed}\xD7`;
      const showTut = state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length && !state.activeModal;
      this.tutorialBanner.classList.toggle("hidden", !showTut);
      if (showTut && this.lastTutorialStep !== state.tutorialStep) {
        this.lastTutorialStep = state.tutorialStep;
        const step = TUTORIAL_STEPS[state.tutorialStep];
        const pointerTip = state.tutorialStep === 3 && this.isCoarsePointer ? "Tap or drag your finger on the glowing amber crater to keep the reticle centered!" : step.body;
        this.tutorialBanner.innerHTML = `
        <div class="tut-text">
          <div class="tut-title">${step.title}</div>
          <div class="tut-body">${pointerTip}</div>
          <div class="tut-goal">${step.actionHint}</div>
        </div>
        <div class="tut-actions">
          ${state.tutorialStep === 0 ? '<button type="button" class="btn-primary btn-sm" id="tut-next">Next \u2192</button>' : ""}
          <button type="button" class="btn-ghost btn-sm" id="tut-skip">Skip</button>
        </div>
      `;
        this.tutorialBanner.querySelector("#tut-next")?.addEventListener("click", () => {
          this.cb.onTutorialNext();
        });
        this.tutorialBanner.querySelector("#tut-skip")?.addEventListener("click", () => {
          this.cb.onTutorialSkip();
        });
      } else if (!showTut) {
        this.lastTutorialStep = -99;
      }
      if (state.toast && state.toast.timer > 0) {
        this.toastEl.textContent = state.toast.text;
        this.toastEl.classList.remove("hidden");
      } else {
        this.toastEl.classList.add("hidden");
      }
      const modalKey = state.activeModal ? JSON.stringify(state.activeModal) + ":" + state.score + ":" + state.opticsTier : "";
      if (modalKey !== this.lastModalKey) {
        this.lastModalKey = modalKey;
        if (!state.activeModal) {
          this.modalBackdrop.classList.add("hidden");
        } else {
          this.renderModal(state);
          this.modalBackdrop.classList.remove("hidden");
        }
      }
    }
    renderModal(state) {
      const modal = state.activeModal;
      if (!modal) return;
      if (modal.type === "concept") {
        const term = CONCEPT_TERMS[modal.conceptId];
        if (!term) return;
        this.modalContent.innerHTML = `
        <div class="modal-kicker">ASTRONOMY CONCEPT \u2022 ${term.shortTag.toUpperCase()}</div>
        <h2 class="modal-title">${term.title}</h2>
        <p class="modal-lead">${term.plainDefinition}</p>
        <div class="modal-callout">
          <strong>Why It Matters:</strong> ${term.whyItMatters}
        </div>
        <div class="modal-tip">
          <strong>Try This:</strong> ${term.tryThis}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Got It!</button>
        </div>
      `;
      } else if (modal.type === "fact") {
        const feature = RIM_FEATURES.find((f) => f.id === modal.featureId);
        if (!feature) return;
        const preset = WORLD_PRESETS[feature.worldId];
        this.modalContent.innerHTML = `
        <div class="modal-kicker">${modal.isNewDiscovery ? "\u2605 NEW RIM DISCOVERY UNLOCKED!" : "FIELD FACT CARD"} \u2022 ${preset.name.toUpperCase()}</div>
        <h2 class="modal-title">${feature.name}</h2>
        <div class="fact-meta">
          <span>${feature.category}</span>
          <span>Lon ${feature.lonDeg > 0 ? "+" : ""}${feature.lonDeg}\xB0 \u2022 Lat ${feature.latDeg > 0 ? "+" : ""}${feature.latDeg}\xB0</span>
          ${modal.isNewDiscovery ? `<span class="ep-pill">+${feature.points} EP</span>` : ""}
        </div>
        <p class="modal-lead">${feature.factBody}</p>
        <div class="modal-callout">
          <strong>Real-World Astronomy:</strong> ${feature.realWorldNote}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Continue Observing</button>
        </div>
      `;
      } else if (modal.type === "optics") {
        const cardsHtml = OPTICS_TIERS.map((t) => {
          const owned = state.opticsTier >= t.tier;
          const isNext = state.opticsTier + 1 === t.tier;
          const canAfford = state.score >= t.cost;
          let btnHtml = "";
          if (owned) {
            btnHtml = `<span class="status-pill owned">\u2713 Installed</span>`;
          } else if (isNext) {
            btnHtml = `<button type="button" class="btn-primary btn-sm" data-upgrade-tier="${t.tier}" ${canAfford ? "" : "disabled"}>Upgrade (${t.cost} EP)</button>`;
          } else {
            btnHtml = `<span class="status-pill locked">Unlock Tier ${t.tier - 1} First</span>`;
          }
          return `
          <div class="optics-card ${owned ? "is-owned" : ""}">
            <div class="optics-head">
              <div>
                <div class="optics-name">Tier ${t.tier}: ${t.name}</div>
                <div class="optics-sub">${t.magnification} \u2022 ${t.realWorldTool}</div>
              </div>
              ${btnHtml}
            </div>
            <p class="optics-desc">${t.description}</p>
          </div>
        `;
        }).join("");
        this.modalContent.innerHTML = `
        <div class="modal-kicker">OBSERVATORY EQUIPMENT \u2022 YOUR POINTS: ${state.score} EP</div>
        <h2 class="modal-title">High-Magnification Optics</h2>
        <p class="modal-sub">Spend Educational Points earned from scanning rim craters to sharpen limb details, reduce telescope drift, and reveal hidden micro-craters!</p>
        <div class="optics-list">${cardsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-ghost" id="modal-close-btn">Close</button>
        </div>
      `;
        this.modalContent.querySelectorAll("[data-upgrade-tier]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tier = parseInt(btn.dataset.upgradeTier || "2", 10);
            this.cb.onUpgradeOptics(tier);
          });
        });
      } else if (modal.type === "cards") {
        const sectionsHtml = WORLD_ORDER.map((wid) => {
          const preset = WORLD_PRESETS[wid];
          const features = RIM_FEATURES.filter((f) => f.worldId === wid);
          const itemsHtml = features.map((f) => {
            const unlocked = state.discoveredIds.has(f.id);
            return `
              <button type="button" class="card-tile ${unlocked ? "unlocked" : "locked"}" data-fact-id="${unlocked ? f.id : ""}" ${unlocked ? "" : "disabled"}>
                <div class="card-tile-title">${unlocked ? f.name : "??? Undiscovered"}</div>
                <div class="card-tile-sub">${unlocked ? f.category : f.hint}</div>
              </button>
            `;
          }).join("");
          return `
          <div class="card-group">
            <div class="card-group-title">${preset.name}</div>
            <div class="card-grid">${itemsHtml}</div>
          </div>
        `;
        }).join("");
        this.modalContent.innerHTML = `
        <div class="modal-kicker">FIELD JOURNAL \u2022 ${state.discoveredIds.size} OF ${RIM_FEATURES.length} DISCOVERED</div>
        <h2 class="modal-title">Real-World Fact Cards</h2>
        <div class="cards-scroll">${sectionsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-ghost" id="modal-close-btn">Close</button>
        </div>
      `;
        this.modalContent.querySelectorAll("[data-fact-id]").forEach((btn) => {
          const fid = btn.dataset.factId;
          if (fid) {
            btn.addEventListener("click", () => {
              this.cb.onOpenModal({ type: "fact", featureId: fid, isNewDiscovery: false });
            });
          }
        });
      } else if (modal.type === "glossary") {
        const termsHtml = Object.values(CONCEPT_TERMS).map(
          (term) => `
          <div class="glossary-item">
            <div class="glossary-term">${term.title}</div>
            <p class="glossary-def">${term.plainDefinition}</p>
            <p class="glossary-why"><strong>Why it matters:</strong> ${term.whyItMatters}</p>
          </div>
        `
        ).join("");
        this.modalContent.innerHTML = `
        <div class="modal-kicker">K-12 ASTRONOMY FIELD GUIDE</div>
        <h2 class="modal-title">Plain-Language Glossary</h2>
        <div class="cards-scroll">${termsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Back to Observatory</button>
        </div>
      `;
      }
      this.modalContent.querySelector("#modal-close-btn")?.addEventListener("click", () => this.cb.onCloseModal());
    }
  };

  // src/main.ts
  var SAVE_KEY = "lunar_libration_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    discoveredIds: [],
    opticsTier: 1,
    seenConcepts: [],
    tutorialCompleted: false,
    muted: false
  };
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  var LunarLibrationLab = class {
    canvas;
    renderer;
    hud;
    audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: "lunar_libration_mute",
      defaultSfxMinGapMs: 55
    });
    assets = {
      background: null,
      sprites: {}
    };
    state;
    snapshot;
    projectedFeatures = [];
    keysHeld = /* @__PURE__ */ new Set();
    isDraggingReticle = false;
    activePointerId = null;
    audioStarted = false;
    lastSliderTickTime = 0;
    rafId = 0;
    lastTimestamp = 0;
    constructor() {
      const canvas = document.getElementById("sim-canvas");
      if (!canvas) throw new Error("Missing #sim-canvas");
      this.canvas = canvas;
      this.renderer = new ObservatoryRenderer(canvas);
      this.state = {
        screen: "title",
        worldId: "moon",
        eccentricity: WORLD_PRESETS.moon.defaultEccentricity,
        axialTiltDeg: WORLD_PRESETS.moon.defaultTiltDeg,
        orbitalSpeed: 1,
        paused: false,
        meanAnomalyRad: 0.85,
        score: 0,
        opticsTier: 1,
        discoveredIds: /* @__PURE__ */ new Set(),
        seenConcepts: /* @__PURE__ */ new Set(),
        reticleX: 0,
        reticleY: 0,
        slewTargetX: null,
        slewTargetY: null,
        scanningFeatureId: null,
        scanProgress: 0,
        trackingStability: 1,
        tutorialStep: 0,
        activeModal: null,
        toast: null,
        discoveryPulse: null,
        elapsedTime: 0
      };
      this.snapshot = computeOrbitalSnapshot(
        this.state.meanAnomalyRad,
        this.state.eccentricity,
        this.state.axialTiltDeg,
        WORLD_PRESETS.moon.diurnalParallaxDeg
      );
      this.hud = new ObservatoryHud({
        onStartObservation: () => this.startObservation(),
        onSelectWorld: (id) => this.selectWorld(id),
        onEccentricityChange: (v) => this.setEccentricity(v),
        onTiltChange: (v) => this.setAxialTilt(v),
        onTogglePause: () => this.togglePause(),
        onSpeedChange: (s) => {
          this.unlockAudio();
          this.audio.playSfx("ui_click");
          this.state.orbitalSpeed = s;
          this.showToast(`Orbital speed set to ${s}\xD7`);
        },
        onSnapPresetValues: () => this.snapToRealPreset(),
        onToggleMute: () => {
          this.unlockAudio();
          this.audio.toggleMute();
          this.saveProgress();
        },
        onOpenModal: (modal) => {
          this.unlockAudio();
          this.audio.playSfx("ui_click");
          this.state.activeModal = modal;
        },
        onCloseModal: () => {
          this.audio.playSfx("ui_click");
          this.state.activeModal = null;
        },
        onUpgradeOptics: (tier) => this.purchaseOpticsUpgrade(tier),
        onTutorialNext: () => this.advanceTutorialFromWelcome(),
        onTutorialSkip: () => this.skipTutorial(),
        onRestartTutorial: () => this.restartTutorial()
      });
      this.bindInputs();
      this.registerWindowHandle();
      void this.boot();
    }
    async boot() {
      const spritePaths = [
        "assets/sprites/earth.png",
        "assets/sprites/moon_disc.png",
        "assets/sprites/exoplanet_rocky.png",
        "assets/sprites/ice_moon.png",
        "assets/sprites/red_dwarf.png",
        "assets/sprites/gas_giant.png"
      ];
      const [bgImg, spriteImgs, saved] = await Promise.all([
        loadImage("assets/backgrounds/deep_space.png"),
        Promise.all(spritePaths.map((p) => loadImage(p))),
        loadState(SAVE_KEY, DEFAULT_SAVE),
        document.fonts?.ready.catch(() => void 0),
        this.audio.load({
          bgm: "assets/audio/space_ambient.mp3",
          ui_click: "assets/audio/ui_click.wav",
          slider_tick: "assets/audio/slider_tick.wav",
          scan_lock: "assets/audio/scan_lock.wav",
          crater_discover: "assets/audio/crater_discover.wav",
          upgrade_chime: "assets/audio/upgrade_chime.wav"
        })
      ]);
      this.assets.background = bgImg;
      spritePaths.forEach((p, idx) => {
        this.assets.sprites[p] = spriteImgs[idx];
      });
      if (saved && typeof saved === "object") {
        this.state.score = Number.isFinite(saved.score) ? Math.max(0, saved.score) : 0;
        this.state.opticsTier = saved.opticsTier === 2 || saved.opticsTier === 3 ? saved.opticsTier : 1;
        if (Array.isArray(saved.discoveredIds)) {
          for (const id of saved.discoveredIds) {
            if (typeof id === "string") this.state.discoveredIds.add(id);
          }
        }
        if (Array.isArray(saved.seenConcepts)) {
          for (const cid of saved.seenConcepts) {
            if (typeof cid === "string") this.state.seenConcepts.add(cid);
          }
        }
        if (saved.tutorialCompleted) {
          this.state.tutorialStep = -1;
        }
        if (saved.muted) {
          this.audio.setMuted(true);
        }
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveData() }), {
        intervalMs: 12e3
      });
      this.handleResize();
      this.startLoop();
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        score: this.state.score,
        discoveredIds: Array.from(this.state.discoveredIds),
        opticsTier: this.state.opticsTier,
        seenConcepts: Array.from(this.state.seenConcepts),
        tutorialCompleted: this.state.tutorialStep < 0,
        muted: this.audio.isMuted()
      };
    }
    saveProgress() {
      void saveState(SAVE_KEY, this.buildSaveData());
    }
    unlockAudio() {
      this.audio.unlock();
      if (!this.audioStarted) {
        this.audioStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    startObservation() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      this.state.screen = "playing";
      if (this.state.tutorialStep === 0) {
        this.state.worldId = "moon";
        this.state.eccentricity = 0;
        this.state.axialTiltDeg = 0;
      }
      requestAnimationFrame(() => this.handleResize());
    }
    advanceTutorialFromWelcome() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      this.state.tutorialStep = 1;
      this.state.seenConcepts.add("tidal_locking");
      requestAnimationFrame(() => this.handleResize());
    }
    skipTutorial() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      this.state.tutorialStep = -1;
      const preset = WORLD_PRESETS[this.state.worldId];
      if (this.state.eccentricity < 0.01 && this.state.axialTiltDeg < 0.5) {
        this.state.eccentricity = preset.defaultEccentricity;
        this.state.axialTiltDeg = preset.defaultTiltDeg;
      }
      this.saveProgress();
      requestAnimationFrame(() => this.handleResize());
    }
    restartTutorial() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      this.state.activeModal = null;
      this.state.worldId = "moon";
      this.state.eccentricity = 0;
      this.state.axialTiltDeg = 0;
      this.state.tutorialStep = 0;
      requestAnimationFrame(() => this.handleResize());
    }
    selectWorld(id) {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      const preset = WORLD_PRESETS[id];
      if (!preset) return;
      this.state.worldId = id;
      this.state.eccentricity = preset.defaultEccentricity;
      this.state.axialTiltDeg = preset.defaultTiltDeg;
      this.state.scanningFeatureId = null;
      this.state.scanProgress = 0;
      this.state.reticleX = 0;
      this.state.reticleY = 0;
      this.state.slewTargetX = null;
      this.state.slewTargetY = null;
      if (id !== "moon") {
        this.triggerConceptOnce("exoplanets");
      }
      this.showToast(`Observing ${preset.name} \u2014 ${preset.subtitle}`);
    }
    setEccentricity(value) {
      this.unlockAudio();
      this.state.eccentricity = Math.max(0, Math.min(0.25, value));
      const now = performance.now();
      if (now - this.lastSliderTickTime > 90) {
        this.lastSliderTickTime = now;
        this.audio.playSfx("slider_tick", { volume: 0.25 });
      }
      if (this.state.tutorialStep === 1 && this.state.eccentricity >= 0.048) {
        this.state.tutorialStep = 2;
        this.state.seenConcepts.add("eccentricity");
        this.showToast("Great! East & West libration arcs are glowing!");
        requestAnimationFrame(() => this.handleResize());
      } else if (this.state.tutorialStep < 0 && this.state.eccentricity >= 0.04) {
        this.triggerConceptOnce("eccentricity");
      }
    }
    setAxialTilt(value) {
      this.unlockAudio();
      this.state.axialTiltDeg = Math.max(0, Math.min(15, value));
      const now = performance.now();
      if (now - this.lastSliderTickTime > 90) {
        this.lastSliderTickTime = now;
        this.audio.playSfx("slider_tick", { volume: 0.25 });
      }
      if (this.state.tutorialStep === 2 && this.state.axialTiltDeg >= 6) {
        this.state.tutorialStep = 3;
        this.state.seenConcepts.add("axial_tilt");
        this.showToast("59% surface unlocked! Now track & scan a glowing rim crater.");
        requestAnimationFrame(() => this.handleResize());
      } else if (this.state.tutorialStep < 0 && this.state.axialTiltDeg >= 4) {
        this.triggerConceptOnce("axial_tilt");
      }
    }
    snapToRealPreset() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      const preset = WORLD_PRESETS[this.state.worldId];
      this.setEccentricity(preset.defaultEccentricity);
      this.setAxialTilt(preset.defaultTiltDeg);
      this.showToast(
        `Restored real ${preset.name} orbit (e=${preset.defaultEccentricity}, tilt=${preset.defaultTiltDeg}\xB0)`
      );
    }
    togglePause() {
      this.unlockAudio();
      this.audio.playSfx("ui_click");
      this.state.paused = !this.state.paused;
    }
    purchaseOpticsUpgrade(tier) {
      this.unlockAudio();
      const spec = OPTICS_TIERS.find((t) => t.tier === tier);
      if (!spec) return;
      if (this.state.opticsTier >= tier || this.state.score < spec.cost) return;
      this.state.score -= spec.cost;
      this.state.opticsTier = tier;
      this.audio.playSfx("upgrade_chime");
      this.showToast(`Upgraded to ${spec.name} (${spec.magnification})!`);
      this.saveProgress();
    }
    triggerConceptOnce(conceptId) {
      if (this.state.seenConcepts.has(conceptId) || this.state.activeModal) return;
      this.state.seenConcepts.add(conceptId);
      this.state.activeModal = { type: "concept", conceptId };
      this.saveProgress();
    }
    showToast(text) {
      this.state.toast = { text, timer: 3.4 };
    }
    bindInputs() {
      window.addEventListener("resize", () => this.handleResize());
      window.addEventListener("keydown", (e) => {
        if (this.state.screen !== "playing") {
          if (e.code === "Enter" || e.code === "Space") {
            this.startObservation();
          }
          return;
        }
        if (e.code === "Escape" && this.state.activeModal) {
          this.state.activeModal = null;
          return;
        }
        if (e.code === "Space" && !this.state.activeModal) {
          e.preventDefault();
          this.togglePause();
          return;
        }
        this.keysHeld.add(e.code);
      });
      window.addEventListener("keyup", (e) => {
        this.keysHeld.delete(e.code);
      });
      const screenToDiscNorm = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        const { disc, discPanel } = this.renderer.getLayout();
        const insidePanel = px >= discPanel.x && px <= discPanel.x + discPanel.w && py >= discPanel.y && py <= discPanel.y + discPanel.h;
        return {
          insidePanel,
          nx: (px - disc.cx) / disc.radius,
          ny: (py - disc.cy) / disc.radius
        };
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.unlockAudio();
        if (this.state.screen !== "playing" || this.state.activeModal) return;
        const hit = screenToDiscNorm(e.clientX, e.clientY);
        if (!hit.insidePanel) return;
        this.isDraggingReticle = true;
        this.activePointerId = e.pointerId;
        this.canvas.setPointerCapture(e.pointerId);
        const clickedDiscovered = this.projectedFeatures.find(
          (pf) => pf.visible && this.state.discoveredIds.has(pf.feature.id) && Math.hypot(hit.nx - pf.nx, hit.ny - pf.ny) < 0.14
        );
        if (clickedDiscovered) {
          this.audio.playSfx("ui_click");
          this.state.activeModal = {
            type: "fact",
            featureId: clickedDiscovered.feature.id,
            isNewDiscovery: false
          };
          this.isDraggingReticle = false;
          return;
        }
        const clamped = this.clampReticle(hit.nx, hit.ny);
        this.state.slewTargetX = clamped.x;
        this.state.slewTargetY = clamped.y;
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.isDraggingReticle || e.pointerId !== this.activePointerId) return;
        const hit = screenToDiscNorm(e.clientX, e.clientY);
        const clamped = this.clampReticle(hit.nx, hit.ny);
        this.state.reticleX = clamped.x;
        this.state.reticleY = clamped.y;
        this.state.slewTargetX = null;
        this.state.slewTargetY = null;
      });
      const endDrag = (e) => {
        if (e.pointerId === this.activePointerId) {
          this.isDraggingReticle = false;
          this.activePointerId = null;
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    clampReticle(nx, ny) {
      const d = Math.hypot(nx, ny);
      const maxR = 1.06;
      if (d > maxR) {
        return { x: nx / d * maxR, y: ny / d * maxR };
      }
      return { x: nx, y: ny };
    }
    handleResize() {
      const insets = this.state.screen === "title" ? { top: 20, bottom: 20 } : this.hud.getSafeInsets();
      this.renderer.resize(insets.top, insets.bottom);
    }
    stepSimulation(dt) {
      this.state.elapsedTime += dt;
      if (this.state.toast) {
        this.state.toast.timer -= dt;
        if (this.state.toast.timer <= 0) this.state.toast = null;
      }
      if (this.state.discoveryPulse) {
        this.state.discoveryPulse.timer -= dt;
        if (this.state.discoveryPulse.timer <= 0) this.state.discoveryPulse = null;
      }
      const preset = WORLD_PRESETS[this.state.worldId];
      const shouldOrbit = this.state.screen === "title" || !this.state.paused && !this.state.activeModal;
      const baseOmega = this.state.screen === "title" ? 0.36 : 0.42 * this.state.orbitalSpeed;
      if (shouldOrbit) {
        this.state.meanAnomalyRad = (this.state.meanAnomalyRad + baseOmega * dt) % (Math.PI * 2);
      }
      this.snapshot = computeOrbitalSnapshot(
        this.state.meanAnomalyRad,
        this.state.eccentricity,
        this.state.axialTiltDeg,
        preset.diurnalParallaxDeg
      );
      const worldFeatures = RIM_FEATURES.filter((f) => f.worldId === this.state.worldId);
      this.projectedFeatures = worldFeatures.map(
        (f) => projectFeatureToDisc(
          f,
          this.snapshot.librationLonDeg,
          this.snapshot.librationLatDeg,
          this.state.opticsTier
        )
      );
      if (this.state.screen !== "playing" || this.state.activeModal) {
        return;
      }
      let moveX = 0;
      let moveY = 0;
      if (this.keysHeld.has("ArrowLeft") || this.keysHeld.has("KeyA")) moveX -= 1;
      if (this.keysHeld.has("ArrowRight") || this.keysHeld.has("KeyD")) moveX += 1;
      if (this.keysHeld.has("ArrowUp") || this.keysHeld.has("KeyW")) moveY -= 1;
      if (this.keysHeld.has("ArrowDown") || this.keysHeld.has("KeyS")) moveY += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] || 0) > 0.18) moveX += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.18) moveY += pad.axes[1];
      }
      const reticleSpeed = 0.85;
      if (Math.hypot(moveX, moveY) > 0.05) {
        this.state.slewTargetX = null;
        this.state.slewTargetY = null;
        const clamped = this.clampReticle(
          this.state.reticleX + moveX * reticleSpeed * dt,
          this.state.reticleY + moveY * reticleSpeed * dt
        );
        this.state.reticleX = clamped.x;
        this.state.reticleY = clamped.y;
      } else if (this.state.slewTargetX !== null && this.state.slewTargetY !== null) {
        const dx = this.state.slewTargetX - this.state.reticleX;
        const dy = this.state.slewTargetY - this.state.reticleY;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.015) {
          this.state.reticleX = this.state.slewTargetX;
          this.state.reticleY = this.state.slewTargetY;
          this.state.slewTargetX = null;
          this.state.slewTargetY = null;
        } else {
          const step = Math.min(dist, 2.2 * dt);
          this.state.reticleX += dx / dist * step;
          this.state.reticleY += dy / dist * step;
        }
      }
      const opticsSpec = OPTICS_TIERS[this.state.opticsTier - 1];
      if (!this.isDraggingReticle && !this.state.paused) {
        const driftRate = 0.022 * opticsSpec.driftReduction;
        const driftX = Math.cos(this.state.elapsedTime * 0.7) * driftRate * dt;
        const driftY = Math.sin(this.state.elapsedTime * 0.53) * driftRate * dt;
        const clamped = this.clampReticle(this.state.reticleX + driftX, this.state.reticleY + driftY);
        this.state.reticleX = clamped.x;
        this.state.reticleY = clamped.y;
      }
      const lockRadius = 0.155;
      let bestTarget = null;
      let bestDist = lockRadius;
      for (const pf of this.projectedFeatures) {
        if (!pf.visible || this.state.discoveredIds.has(pf.feature.id)) continue;
        const d = Math.hypot(this.state.reticleX - pf.nx, this.state.reticleY - pf.ny);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = pf;
        }
      }
      if (bestTarget) {
        if (this.state.scanningFeatureId !== bestTarget.feature.id) {
          this.state.scanningFeatureId = bestTarget.feature.id;
          this.state.scanProgress = 0;
          this.audio.playSfx("scan_lock", { volume: 0.45 });
        }
        const centeringQuality = 1 - bestDist / lockRadius;
        this.state.trackingStability = Math.min(1, this.state.trackingStability + dt * 0.6);
        const scanRate = (0.72 + centeringQuality * 0.35) * opticsSpec.scanSpeedMultiplier;
        this.state.scanProgress += scanRate * dt;
        if (this.state.scanProgress >= 1) {
          this.completeDiscovery(bestTarget);
        }
      } else {
        this.state.scanningFeatureId = null;
        this.state.scanProgress = Math.max(0, this.state.scanProgress - dt * 0.75);
        this.state.trackingStability = Math.max(0.25, this.state.trackingStability - dt * 0.2);
      }
    }
    completeDiscovery(pf) {
      const f = pf.feature;
      this.state.discoveredIds.add(f.id);
      const stabilityBonus = this.state.trackingStability > 0.75 ? 15 : 0;
      this.state.score += f.points + stabilityBonus;
      this.state.scanningFeatureId = null;
      this.state.scanProgress = 0;
      this.state.discoveryPulse = { nx: pf.nx, ny: pf.ny, timer: 1.1 };
      this.audio.playSfx("crater_discover");
      if (navigator.vibrate) {
        navigator.vibrate(20);
      }
      if (this.state.tutorialStep === 3) {
        this.state.tutorialStep = -1;
        this.state.seenConcepts.add("libration_59");
        requestAnimationFrame(() => this.handleResize());
      }
      this.state.activeModal = {
        type: "fact",
        featureId: f.id,
        isNewDiscovery: true
      };
      this.showToast(
        `Cataloged ${f.name}! +${f.points} EP${stabilityBonus ? ` (+${stabilityBonus} Steady Track!)` : ""}`
      );
      if (this.state.opticsTier === 1 && this.state.score >= OPTICS_TIERS[1].cost) {
        this.state.seenConcepts.add("optics_upgrade");
      }
      this.saveProgress();
    }
    startLoop() {
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        this.stepSimulation(dt);
        this.hud.sync(this.state, this.snapshot, this.audio.isMuted());
        this.renderer.render(this.state, this.snapshot, this.projectedFeatures, this.assets);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.state.screen,
            score: self.state.score,
            lives: 1,
            worldId: self.state.worldId,
            eccentricity: Number(self.state.eccentricity.toFixed(3)),
            axialTiltDeg: Number(self.state.axialTiltDeg.toFixed(1)),
            visiblePercent: Number(self.snapshot.totalVisiblePercent.toFixed(1)),
            discoveredCount: self.state.discoveredIds.size,
            opticsTier: self.state.opticsTier,
            tutorialStep: self.state.tutorialStep,
            player: {
              x: Number(self.state.reticleX.toFixed(3)),
              y: Number(self.state.reticleY.toFixed(3))
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.hud.sync(self.state, self.snapshot, self.audio.isMuted());
          self.renderer.render(self.state, self.snapshot, self.projectedFeatures, self.assets);
        },
        pause() {
          self.state.paused = true;
        },
        resume() {
          self.state.paused = false;
        },
        setWorld(id) {
          self.selectWorld(id);
        },
        setParams(eccentricity, axialTiltDeg) {
          self.setEccentricity(eccentricity);
          self.setAxialTilt(axialTiltDeg);
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new LunarLibrationLab();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL3dvcmxkcy50cyIsICIuLi9zcmMvcGh5c2ljcy9vcmJpdGFsLnRzIiwgIi4uL3NyYy9yZW5kZXIvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL2h1ZC50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IENvbmNlcHRUZXJtLCBPcHRpY3NUaWVyLCBSaW1GZWF0dXJlLCBXb3JsZFByZXNldCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1BSRVNFVFM6IFJlY29yZDxzdHJpbmcsIFdvcmxkUHJlc2V0PiA9IHtcbiAgbW9vbjoge1xuICAgIGlkOiAnbW9vbicsXG4gICAgbmFtZTogXCJFYXJ0aCdzIE1vb25cIixcbiAgICBzaG9ydE5hbWU6IFwiRWFydGgncyBNb29uXCIsXG4gICAgaG9zdE5hbWU6ICdFYXJ0aCcsXG4gICAgc3VidGl0bGU6ICdOYXR1cmFsIFNhdGVsbGl0ZSBcdTIwMjIgVGlkYWwgTGlicmF0aW9uIENsYXNzaWMnLFxuICAgIGhvc3RTcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9lYXJ0aC5wbmcnLFxuICAgIGRpc2NTcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9tb29uX2Rpc2MucG5nJyxcbiAgICBkZWZhdWx0RWNjZW50cmljaXR5OiAwLjA1NSxcbiAgICBkZWZhdWx0VGlsdERlZzogNi43LFxuICAgIG9yYml0YWxQZXJpb2REYXlzOiAyNy4zLFxuICAgIGFjY2VudENvbG9yOiAnIzM4YmRmOCcsXG4gICAgcmltR2xvd0xvbkNvbG9yOiAnIzM4YmRmOCcsXG4gICAgcmltR2xvd0xhdENvbG9yOiAnI2E3OGJmYScsXG4gICAgZGl1cm5hbFBhcmFsbGF4RGVnOiAxLjAsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnU3Bpbm5pbmcgb25jZSBldmVyeSAyNy4zIGRheXMsIHRoZSBNb29uIGFsd2F5cyBmYWNlcyBFYXJ0aFx1MjAxNHlldCBpdHMgc2xpZ2h0bHkgb3ZhbCBvcmJpdCBhbmQgNi43XHUwMEIwIHRpbHQgbGV0IHVzIHBlZWsgYXJvdW5kIHRoZSBlZGdlcyB0byBzZWUgNTklIG9mIGl0cyBzdXJmYWNlLicsXG4gIH0sXG4gIHB5cm9zOiB7XG4gICAgaWQ6ICdweXJvcycsXG4gICAgbmFtZTogJ1B5cm9zLTRiJyxcbiAgICBzaG9ydE5hbWU6ICdQeXJvcy00YicsXG4gICAgaG9zdE5hbWU6ICdSZWQgRHdhcmYgU3RhcicsXG4gICAgc3VidGl0bGU6ICdFY2NlbnRyaWMgUm9ja3kgRXhvcGxhbmV0IFx1MjAyMiBFeHRyZW1lIEVhc3RcdTIwMTNXZXN0IFJvY2tpbmcnLFxuICAgIGhvc3RTcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9yZWRfZHdhcmYucG5nJyxcbiAgICBkaXNjU3ByaXRlOiAnYXNzZXRzL3Nwcml0ZXMvZXhvcGxhbmV0X3JvY2t5LnBuZycsXG4gICAgZGVmYXVsdEVjY2VudHJpY2l0eTogMC4xOSxcbiAgICBkZWZhdWx0VGlsdERlZzogMy41LFxuICAgIG9yYml0YWxQZXJpb2REYXlzOiA2LjQsXG4gICAgYWNjZW50Q29sb3I6ICcjZmI5MjNjJyxcbiAgICByaW1HbG93TG9uQ29sb3I6ICcjZmI5MjNjJyxcbiAgICByaW1HbG93TGF0Q29sb3I6ICcjZmFjYzE1JyxcbiAgICBkaXVybmFsUGFyYWxsYXhEZWc6IDAuNCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdPcmJpdGluZyBjbG9zZSB0byBhIGRpbSByZWQgZHdhcmYgc3RhciwgdGhpcyB0aWRhbGx5IGxvY2tlZCByb2NreSB3b3JsZCBoYXMgYSBzdHJldGNoZWQgb3ZhbCBvcmJpdCAoZSA9IDAuMTkpLiBTdHJvbmcgbG9uZ2l0dWRlIGxpYnJhdGlvbiBsZXRzIHR3aWxpZ2h0IHN1bmxpZ2h0IHN3ZWVwIG92ZXIgaXRzIHJ1Z2dlZCBlYXN0ZXJuIGFuZCB3ZXN0ZXJuIHJpbXMhJyxcbiAgfSxcbiAgY3J5b3M6IHtcbiAgICBpZDogJ2NyeW9zJyxcbiAgICBuYW1lOiAnQ3J5b3MtVklJJyxcbiAgICBzaG9ydE5hbWU6ICdDcnlvcy1WSUknLFxuICAgIGhvc3ROYW1lOiAnQmFuZGVkIEdhcyBHaWFudCcsXG4gICAgc3VidGl0bGU6ICdUaWx0ZWQgSWNlIE1vb24gXHUyMDIyIERlZXAgUG9sYXIgTm9kZGluZycsXG4gICAgaG9zdFNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL2dhc19naWFudC5wbmcnLFxuICAgIGRpc2NTcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9pY2VfbW9vbi5wbmcnLFxuICAgIGRlZmF1bHRFY2NlbnRyaWNpdHk6IDAuMDgsXG4gICAgZGVmYXVsdFRpbHREZWc6IDEyLjUsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDQuMSxcbiAgICBhY2NlbnRDb2xvcjogJyM2N2U4ZjknLFxuICAgIHJpbUdsb3dMb25Db2xvcjogJyMzOGJkZjgnLFxuICAgIHJpbUdsb3dMYXRDb2xvcjogJyNjMDg0ZmMnLFxuICAgIGRpdXJuYWxQYXJhbGxheERlZzogMC42LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0xvY2tlZCB0byBhIG1hc3NpdmUgZ2FzIGdpYW50LCB0aGlzIGZyb3plbiBvY2VhbiBtb29uIGhhcyBhIGRyYW1hdGljIDEyLjVcdTAwQjAgYXhpYWwgdGlsdC4gQXMgaXQgb3JiaXRzLCBpdHMgaWN5IE5vcnRoIGFuZCBTb3V0aCBwb2xhciBnZXlzZXJzIG5vZCBkcmFtYXRpY2FsbHkgaW50byB2aWV3IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV09STERfT1JERVIgPSBbJ21vb24nLCAncHlyb3MnLCAnY3J5b3MnXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFJJTV9GRUFUVVJFUzogUmltRmVhdHVyZVtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PSBFQVJUSCdTIE1PT04gPT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnbWFyZV9vcmllbnRhbGUnLFxuICAgIG5hbWU6ICdNYXJlIE9yaWVudGFsZScsXG4gICAgd29ybGRJZDogJ21vb24nLFxuICAgIGxvbkRlZzogLTg5LFxuICAgIGxhdERlZzogLTE5LFxuICAgIGxpbWI6ICd3ZXN0JyxcbiAgICBtaW5PcHRpY3NUaWVyOiAxLFxuICAgIHBvaW50czogNjAsXG4gICAgaGludDogJ0luY3JlYXNlIEVjY2VudHJpY2l0eSBhbmQgd2F0Y2ggdGhlIFdlc3Rlcm4gbGltYiByb2NrIGludG8gdmlldyEnLFxuICAgIGNhdGVnb3J5OiAnV2VzdGVybiBSaW0gSW1wYWN0IEJhc2luJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdNYXJlIE9yaWVudGFsZSBpcyBhIGRyYW1hdGljIDkzMCBrbSBidWxsc2V5ZS1zaGFwZWQgaW1wYWN0IGJhc2luIHJpZ2h0IG9uIHRoZSBNb29uXHUyMDE5cyB3ZXN0ZXJuIGVkZ2UuIEZyb20gRWFydGggaXQgbG9va3MgZm9yZXNob3J0ZW5lZCBpbnRvIGEgdGhpbiBvdmFsLCBhbmQgb25seSBiZWNvbWVzIGNsZWFybHkgdmlzaWJsZSB3aGVuIHdlc3R3YXJkIGxpYnJhdGlvbiB0aWx0cyBpdCB0b3dhcmQgdXMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0FzdHJvbm9tZXJzIGluIHRoZSAxOTYwcyB1c2VkIEx1bmFyIE9yYml0ZXIgc3BhY2VjcmFmdCB0byBzZWUgaXRzIGZ1bGwgbXVsdGktcmluZyBidWxsc2V5ZSBmcm9tIGRpcmVjdGx5IG92ZXJoZWFkIGZvciB0aGUgZmlyc3QgdGltZS4nLFxuICAgIHJhZGl1c05vcm06IDAuMDg1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJlX3NteXRoaWknLFxuICAgIG5hbWU6ICdNYXJlIFNteXRoaWknLFxuICAgIHdvcmxkSWQ6ICdtb29uJyxcbiAgICBsb25EZWc6IDg3LFxuICAgIGxhdERlZzogLTIsXG4gICAgbGltYjogJ2Vhc3QnLFxuICAgIG1pbk9wdGljc1RpZXI6IDEsXG4gICAgcG9pbnRzOiA2MCxcbiAgICBoaW50OiAnV2F0Y2ggdGhlIEVhc3Rlcm4gZXF1YXRvciBhcyB0aGUgTW9vbiBzcGVlZHMgcGFzdCBwZXJpYXBzaXMuJyxcbiAgICBjYXRlZ29yeTogJ0Vhc3Rlcm4gUmltIEx1bmFyIFNlYScsXG4gICAgZmFjdEJvZHk6XG4gICAgICAnTWFyZSBTbXl0aGlpIHNpdHMgcmlnaHQgb24gdGhlIE1vb25cdTIwMTlzIGVhc3Rlcm4gaG9yaXpvbi4gQmVjYXVzZSBvZiBsaWJyYXRpb24gaW4gbG9uZ2l0dWRlLCB0aGlzIGRhcmsgbGF2YS1maWxsZWQgYmFzaW4gcmVndWxhcmx5IHN3aW5ncyBpbnRvIHZpZXcgYW5kIHRoZW4gZGlzYXBwZWFycyBiZWhpbmQgdGhlIGVkZ2UgZXZlcnkgbW9udGguJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ05hbWVkIGFmdGVyIDE5dGgtY2VudHVyeSBhc3Ryb25vbWVyIFdpbGxpYW0gSGVucnkgU215dGgsIGl0IGlzIGEgZmF2b3JpdGUgdGFyZ2V0IGZvciBiYWNreWFyZCB0ZWxlc2NvcGUgb2JzZXJ2ZXJzIHRyYWNraW5nIGx1bmFyIGxpYnJhdGlvbi4nLFxuICAgIHJhZGl1c05vcm06IDAuMDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcmVfaHVtYm9sZHRpYW51bScsXG4gICAgbmFtZTogJ01hcmUgSHVtYm9sZHRpYW51bScsXG4gICAgd29ybGRJZDogJ21vb24nLFxuICAgIGxvbkRlZzogODUsXG4gICAgbGF0RGVnOiA2MCxcbiAgICBsaW1iOiAnbm9ydGgnLFxuICAgIG1pbk9wdGljc1RpZXI6IDEsXG4gICAgcG9pbnRzOiA3MCxcbiAgICBoaW50OiAnQ29tYmluZSBBeGlhbCBUaWx0IGFuZCBFY2NlbnRyaWNpdHkgdG8gcGVlayBhdCB0aGUgTm9ydGgtRWFzdCBsaW1iLicsXG4gICAgY2F0ZWdvcnk6ICdOb3J0aGVhc3QgUmltIEJhc2luJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdOZXN0bGVkIG5lYXIgdGhlIG5vcnRoZWFzdGVybiByaW0sIE1hcmUgSHVtYm9sZHRpYW51bSBpcyBhIDYwMCBrbSBpbXBhY3QgYmFzaW4gcGFydGlhbGx5IGZpbGxlZCB3aXRoIGRhcmsgdm9sY2FuaWMgYmFzYWx0LiBCb3RoIGxhdGl0dWRlIGFuZCBsb25naXR1ZGUgbGlicmF0aW9uIHdvcmsgdG9nZXRoZXIgdG8gdGlsdCBpdCB0b3dhcmQgRWFydGguJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0l0cyByaW0gcmlzZXMgb3ZlciAzIGttIGhpZ2gsIGNyZWF0aW5nIGRyYW1hdGljIG1vdW50YWluIHNpbGhvdWV0dGVzIGFsb25nIHRoZSBsdW5hciBlZGdlIGR1cmluZyBmYXZvcmFibGUgbGlicmF0aW9ucy4nLFxuICAgIHJhZGl1c05vcm06IDAuMDc1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaGFja2xldG9uX2NyYXRlcicsXG4gICAgbmFtZTogJ1NoYWNrbGV0b24gQ3JhdGVyJyxcbiAgICB3b3JsZElkOiAnbW9vbicsXG4gICAgbG9uRGVnOiA0LFxuICAgIGxhdERlZzogLTg4LFxuICAgIGxpbWI6ICdzb3V0aCcsXG4gICAgbWluT3B0aWNzVGllcjogMSxcbiAgICBwb2ludHM6IDc1LFxuICAgIGhpbnQ6ICdSYWlzZSBBeGlhbCBUaWx0IHRvIG5vZCB0aGUgU291dGggUG9sZSB0b3dhcmQgRWFydGghJyxcbiAgICBjYXRlZ29yeTogJ1NvdXRoIFBvbGUgQ3JhdGVyJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdTaGFja2xldG9uIHNpdHMgYWxtb3N0IGRpcmVjdGx5IG9uIHRoZSBNb29uXHUyMDE5cyBTb3V0aCBQb2xlLiBJdHMgZGVlcCBpbnRlcmlvciBzdGF5cyBpbiBwZXJtYW5lbnQgc2hhZG93IGZvciBiaWxsaW9ucyBvZiB5ZWFycywgdHJhcHBpbmcgYW5jaWVudCB3YXRlciBpY2UsIHdoaWxlIGl0cyBzdW5saXQgcmltIHBlYWtzIHN0YXkgYnJpZ2h0IG5lYXJseSBhbGwgbW9udGguJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1NwYWNlIGFnZW5jaWVzIHN0dWR5IFNoYWNrbGV0b24gQ3JhdGVyIGFzIGEgcHJpbWUgZnV0dXJlIGx1bmFyIGV4cGxvcmF0aW9uIHNpdGUgYmVjYXVzZSBvZiBpdHMgcG9sYXIgaWNlIGRlcG9zaXRzIGFuZCBzb2xhciBwb3dlciBwZWFrcy4nLFxuICAgIHJhZGl1c05vcm06IDAuMDcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhaWxseV9iYXNpbicsXG4gICAgbmFtZTogJ0JhaWxseSBDcmF0ZXInLFxuICAgIHdvcmxkSWQ6ICdtb29uJyxcbiAgICBsb25EZWc6IC02OSxcbiAgICBsYXREZWc6IC02NyxcbiAgICBsaW1iOiAnc291dGgnLFxuICAgIG1pbk9wdGljc1RpZXI6IDIsXG4gICAgcG9pbnRzOiA5MCxcbiAgICBoaW50OiAnVXBncmFkZSB0byBPYnNlcnZhdG9yeSBSZWZsZWN0b3Igb3B0aWNzIHRvIHJlc29sdmUgdGhpcyBnaWFudCBzb3V0aHdlc3QgcmltIGNyYXRlci4nLFxuICAgIGNhdGVnb3J5OiAnSGlnaC1NYWcgU291dGh3ZXN0IFJpbScsXG4gICAgZmFjdEJvZHk6XG4gICAgICAnQXQgMzAwIGttIHdpZGUsIEJhaWxseSBpcyB0aGUgbGFyZ2VzdCBjcmF0ZXIgb24gdGhlIE1vb25cdTIwMTlzIG5lYXIgc2lkZVx1MjAxNHNvIGJpZyBpdCBpcyBvZnRlbiBjYWxsZWQgYSBcImZpZWxkIG9mIHJ1aW5zLlwiIEJlY2F1c2UgaXQgc2l0cyBuZWFyIHRoZSBzb3V0aHdlc3Rlcm4gbGltYiwgaGlnaC1tYWduaWZpY2F0aW9uIG9wdGljcyByZXZlYWwgaXRzIHRlcnJhY2VkIHdhbGxzIGR1cmluZyBmYXZvcmFibGUgbGlicmF0aW9uLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdSZWFsIG9ic2VydmVycyB1c2UgMjAweCsgbWFnbmlmaWNhdGlvbiB0ZWxlc2NvcGVzIGFuZCBhdG1vc3BoZXJpYyBzZWVpbmcgZmlsdGVycyB0byBza2V0Y2ggQmFpbGx5XHUyMDE5cyBjcm93ZGVkIGZsb29yIGNyYXRlcnMuJyxcbiAgICByYWRpdXNOb3JtOiAwLjA2NSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWluc3RlaW5fY3JhdGVyJyxcbiAgICBuYW1lOiAnRWluc3RlaW4gQ3JhdGVyJyxcbiAgICB3b3JsZElkOiAnbW9vbicsXG4gICAgbG9uRGVnOiAtODksXG4gICAgbGF0RGVnOiAxNixcbiAgICBsaW1iOiAnd2VzdCcsXG4gICAgbWluT3B0aWNzVGllcjogMyxcbiAgICBwb2ludHM6IDEyMCxcbiAgICBoaW50OiAnVXBncmFkZSB0byBBZGFwdGl2ZSBTcGFjZSBPcHRpY3MgdG8gc3BvdCB0aGlzIGV4dHJlbWUgd2VzdGVybiBtaWNyby1yaW0gY3JhdGVyLicsXG4gICAgY2F0ZWdvcnk6ICdFeHRyZW1lIExpbWIgTWljcm8tVGFyZ2V0JyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdFaW5zdGVpbiBDcmF0ZXIgbGllcyByaWdodCBvbiB0aGUgd2VzdGVybiBsaW1iIGF0IDg5XHUwMEIwIFdlc3QuIEluc2lkZSBpdHMgMTcwIGttIGFuY2llbnQgcmltIHNpdHMgYSBjcmlzcCB5b3VuZ2VyIGNvbmNlbnRyaWMgY3JhdGVyLCBvbmx5IHJlc29sdmFibGUgZnJvbSBFYXJ0aCBkdXJpbmcgcGVhayB3ZXN0d2FyZCBsaWJyYXRpb24gd2l0aCBzaGFycCBvcHRpY3MuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ01vZGVybiBvYnNlcnZhdG9yaWVzIHVzZSBhZGFwdGl2ZSBvcHRpY3NcdTIwMTRkZWZvcm1hYmxlIG1pcnJvcnMgZmxleGluZyBodW5kcmVkcyBvZiB0aW1lcyBwZXIgc2Vjb25kXHUyMDE0dG8gY2FuY2VsIEVhcnRoXHUyMDE5cyBibHVycnkgYXRtb3NwaGVyZS4nLFxuICAgIHJhZGl1c05vcm06IDAuMDU1LFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFBZUk9TLTRCIChST0NLWSBFWE9QTEFORVQpID09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ29ic2lkaWFuX3NjYXInLFxuICAgIG5hbWU6ICdPYnNpZGlhbiBTY2FyJyxcbiAgICB3b3JsZElkOiAncHlyb3MnLFxuICAgIGxvbkRlZzogLTk2LFxuICAgIGxhdERlZzogMTAsXG4gICAgbGltYjogJ3dlc3QnLFxuICAgIG1pbk9wdGljc1RpZXI6IDEsXG4gICAgcG9pbnRzOiA3NSxcbiAgICBoaW50OiAnUHlyb3MtNGJcdTIwMTlzIG92YWwgb3JiaXQgc3dpbmdzIGl0cyBmYXItd2VzdGVybiB0d2lsaWdodCBjYW55b24gaW50byB2aWV3IScsXG4gICAgY2F0ZWdvcnk6ICdUd2lsaWdodCBSaWZ0IFZhbGxleScsXG4gICAgZmFjdEJvZHk6XG4gICAgICAnT24gYSB0aWRhbGx5IGxvY2tlZCBleG9wbGFuZXQgd2l0aCBhIDAuMTkgZWNjZW50cmljaXR5LCB0aGUgc3RhciBhcHBlYXJzIHRvIHJvY2sgYmFjayBhbmQgZm9ydGggaW4gdGhlIHNreSBieSBvdmVyIDIwXHUwMEIwISBSZWdpb25zIGxpa2UgdGhpcyB3ZXN0ZXJuIHJpZnQgZXhwZXJpZW5jZSBhbHRlcm5hdGluZyB0d2lsaWdodCBzdW5yaXNlcyBhbmQgZGVlcCBuaWdodC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnQXN0cm9ub21lcnMgY2FsbCB0aGlzIGJvdW5kYXJ5IHRoZSBcInRlcm1pbmF0b3Igem9uZVwiXHUyMDE0b24gcm9ja3kgZXhvcGxhbmV0cywgaXQgbWF5IGhhdmUgbWlsZGVyIHRlbXBlcmF0dXJlcyB0aGFuIHRoZSBzY29yY2hpbmcgZGF5c2lkZS4nLFxuICAgIHJhZGl1c05vcm06IDAuMDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpbmRlcl9jYWxkZXJhJyxcbiAgICBuYW1lOiAnQ2luZGVyIENhbGRlcmEnLFxuICAgIHdvcmxkSWQ6ICdweXJvcycsXG4gICAgbG9uRGVnOiA5NSxcbiAgICBsYXREZWc6IC0xNCxcbiAgICBsaW1iOiAnZWFzdCcsXG4gICAgbWluT3B0aWNzVGllcjogMSxcbiAgICBwb2ludHM6IDc1LFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgRWFzdGVybiByaW0gYXMgb3JiaXRhbCBzcGVlZCBsYWdzIGJlaGluZCBzdGVhZHkgc3Bpbi4nLFxuICAgIGNhdGVnb3J5OiAnVGlkYWwgSGVhdGluZyBWb2xjYW5vJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdBbiBlbGxpcHRpY2FsIG9yYml0IGRvZXNuXHUyMDE5dCBqdXN0IGNhdXNlIGxpYnJhdGlvblx1MjAxNHRoZSBjaGFuZ2luZyBkaXN0YW5jZSB0byB0aGUgaG9zdCBzdGFyIHN0cmV0Y2hlcyBhbmQgc3F1ZWV6ZXMgdGhlIHBsYW5ldCBldmVyeSBvcmJpdCEgVGhhdCBmcmljdGlvbiBnZW5lcmF0ZXMgbWFzc2l2ZSBpbnRlcm5hbCB0aWRhbCBoZWF0aW5nIGFuZCB2b2xjYW5pc20uJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0p1cGl0ZXJcdTIwMTlzIG1vb24gSW8gZXhwZXJpZW5jZXMgdGhpcyBleGFjdCBzYW1lIG9yYml0YWwgc3RyZXRjaGluZywgbWFraW5nIGl0IHRoZSBtb3N0IHZvbGNhbmljYWxseSBhY3RpdmUgd29ybGQgaW4gb3VyIFNvbGFyIFN5c3RlbS4nLFxuICAgIHJhZGl1c05vcm06IDAuMDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rlcm1pbmF0b3JfcmlkZ2UnLFxuICAgIG5hbWU6ICdUZXJtaW5hdG9yIFJpZGdlJyxcbiAgICB3b3JsZElkOiAncHlyb3MnLFxuICAgIGxvbkRlZzogLTEwMixcbiAgICBsYXREZWc6IC0yOCxcbiAgICBsaW1iOiAnd2VzdCcsXG4gICAgbWluT3B0aWNzVGllcjogMixcbiAgICBwb2ludHM6IDEwMCxcbiAgICBoaW50OiAnVXBncmFkZSBPcHRpY3MgYW5kIHB1c2ggRWNjZW50cmljaXR5IGhpZ2ggdG8gc3BvdCB0aGlzIGRlZXAgZmFyLXNpZGUgcmlkZ2UuJyxcbiAgICBjYXRlZ29yeTogJ0Zhci1TaWRlIExpYnJhdGlvbiBab25lJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdCZWNhdXNlIGxvbmdpdHVkZSBsaWJyYXRpb24gc2NhbGVzIHdpdGggZWNjZW50cmljaXR5IChyb3VnaGx5IDJlIGluIHJhZGlhbnMpLCBhbiBlY2NlbnRyaWNpdHkgb2YgMC4yMCByZXZlYWxzIG92ZXIgMjJcdTAwQjAgcGFzdCB0aGUgOTBcdTAwQjAgbGltYlx1MjAxNGV4cG9zaW5nIHRlcnJhaW4gd2VsbCBvbnRvIHRoZSBwZXJtYW5lbnQgbmlnaHQgaGVtaXNwaGVyZSEnLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyBtZWFzdXJlIGluZnJhcmVkIGhlYXQgY3VydmVzIG9mIGV4b3BsYW5ldHMgYXMgdGhleSBvcmJpdCB0byBtYXAgaG90IHNwb3RzIGFuZCB0d2lsaWdodCB3aW5kcy4nLFxuICAgIHJhZGl1c05vcm06IDAuMDY1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdiYXNhbHRfc3BpcmUnLFxuICAgIG5hbWU6ICdCYXNhbHQgU3BpcmUnLFxuICAgIHdvcmxkSWQ6ICdweXJvcycsXG4gICAgbG9uRGVnOiA5OSxcbiAgICBsYXREZWc6IDI1LFxuICAgIGxpbWI6ICdlYXN0JyxcbiAgICBtaW5PcHRpY3NUaWVyOiAzLFxuICAgIHBvaW50czogMTMwLFxuICAgIGhpbnQ6ICdSZXF1aXJlcyBBZGFwdGl2ZSBTcGFjZSBPcHRpY3MgdG8gcGlucG9pbnQgdGhpcyBmaW5lIGVhc3Rlcm4gdm9sY2FuaWMgdmVudC4nLFxuICAgIGNhdGVnb3J5OiAnQWRhcHRpdmUgT3B0aWNzIE1pY3JvLVZlbnQnLFxuICAgIGZhY3RCb2R5OlxuICAgICAgJ1doZW4gcGxhbmV0cyBvcmJpdCB2ZXJ5IGNsb3NlIHRvIHJlZCBkd2FyZiBzdGFycywgdGlkYWwgZm9yY2VzIGxvY2sgdGhlaXIgcm90YXRpb24gaW4ganVzdCBhIGZldyBtaWxsaW9uIHllYXJzXHUyMDE0eWV0IGdyYXZpdGF0aW9uYWwgdHVncyBmcm9tIG5laWdoYm9yaW5nIHBsYW5ldHMgY2FuIGtlZXAgdGhlaXIgb3JiaXRzIHNsaWdodGx5IGVsbGlwdGljYWwuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1N5c3RlbXMgbGlrZSBUUkFQUElTVC0xIGhvc3QgbXVsdGlwbGUgRWFydGgtc2l6ZWQgd29ybGRzIHdob3NlIG11dHVhbCBncmF2aXR5IG1haW50YWlucyBzbWFsbCBlY2NlbnRyaWNpdGllcyBhbmQgb25nb2luZyBsaWJyYXRpb24uJyxcbiAgICByYWRpdXNOb3JtOiAwLjA1NSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBDUllPUy1WSUkgKFRJTFRFRCBJQ0UgTU9PTikgPT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnYm9yZWFsaXNfcGx1bWUnLFxuICAgIG5hbWU6ICdCb3JlYWxpcyBDcnlvLVZlbnQnLFxuICAgIHdvcmxkSWQ6ICdjcnlvcycsXG4gICAgbG9uRGVnOiAxMCxcbiAgICBsYXREZWc6IDkyLFxuICAgIGxpbWI6ICdub3J0aCcsXG4gICAgbWluT3B0aWNzVGllcjogMSxcbiAgICBwb2ludHM6IDgwLFxuICAgIGhpbnQ6ICdDcnlvcy1WSUlcdTIwMTlzIDEyLjVcdTAwQjAgYXhpYWwgdGlsdCBub2RzIGl0cyBmYXItbm9ydGhlcm4gaWNlIGdleXNlciBpbnRvIHZpZXchJyxcbiAgICBjYXRlZ29yeTogJ05vcnRoIFBvbGFyIEljZSBQbHVtZScsXG4gICAgZmFjdEJvZHk6XG4gICAgICAnV2l0aCBhIHN0ZWVwIDEyLjVcdTAwQjAgYXhpYWwgdGlsdCwgQ3J5b3MtVklJIG5vZHMgZmFyIGVub3VnaCBlYWNoIG9yYml0IHRvIHJldmVhbCBjcnlvdm9sY2FuaWMgdmVudHMgcGFzdCBpdHMgTm9ydGggUG9sZSEgU3Vic3VyZmFjZSBvY2VhbiB3YXRlciBlcnVwdHMgdGhyb3VnaCBjcmFja3MgaW4gdGhlIGljZSBzaGVsbCBpbnRvIHNwYWNlLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdOQVNBXHUyMDE5cyBDYXNzaW5pIHNwYWNlY3JhZnQgZmxldyBkaXJlY3RseSB0aHJvdWdoIGljeSBwbHVtZXMgZXJ1cHRpbmcgZnJvbSB0aGUgc291dGggcG9sZSBvZiBTYXR1cm5cdTIwMTlzIG1vb24gRW5jZWxhZHVzLicsXG4gICAgcmFkaXVzTm9ybTogMC4wOCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXVzdHJhbGlzX3RyZW5jaCcsXG4gICAgbmFtZTogJ0F1c3RyYWxpcyBJY2UgVHJlbmNoJyxcbiAgICB3b3JsZElkOiAnY3J5b3MnLFxuICAgIGxvbkRlZzogLTE0LFxuICAgIGxhdERlZzogLTkzLFxuICAgIGxpbWI6ICdzb3V0aCcsXG4gICAgbWluT3B0aWNzVGllcjogMSxcbiAgICBwb2ludHM6IDgwLFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgU291dGggUG9sZSBub2QgdG93YXJkIHlvdSBoYWxmd2F5IHRocm91Z2ggdGhlIG9yYml0LicsXG4gICAgY2F0ZWdvcnk6ICdTb3V0aCBQb2xhciBUZWN0b25pYyBSaWZ0JyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdMYXRpdHVkZSBsaWJyYXRpb24gd29ya3MganVzdCBsaWtlIEVhcnRoXHUyMDE5cyBzZWFzb25zOiBhcyB0aGUgdGlsdGVkIG1vb24gdHJhdmVscyBhcm91bmQgaXRzIGhvc3QgcGxhbmV0LCBmaXJzdCB0aGUgTm9ydGggUG9sZSBsZWFucyB0b3dhcmQgdGhlIG9ic2VydmVyLCBhbmQgaGFsZiBhbiBvcmJpdCBsYXRlciB0aGUgU291dGggUG9sZSBsZWFucyBpbi4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnTG9uZyBkYXJrIGZyYWN0dXJlcyBjYWxsZWQgXCJsaW5lYWVcIiBmb3JtIHdoZW4gdGlkYWwgZmxleGluZyBjcmFja3MgYW4gaWN5IG1vb25cdTIwMTlzIGZyb3plbiBjcnVzdC4nLFxuICAgIHJhZGl1c05vcm06IDAuMDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsYWNpZXJfYmFzaW4nLFxuICAgIG5hbWU6ICdHbGFjaWVyIFJpbSBCYXNpbicsXG4gICAgd29ybGRJZDogJ2NyeW9zJyxcbiAgICBsb25EZWc6IDg5LFxuICAgIGxhdERlZzogMTIsXG4gICAgbGltYjogJ2Vhc3QnLFxuICAgIG1pbk9wdGljc1RpZXI6IDIsXG4gICAgcG9pbnRzOiAxMDAsXG4gICAgaGludDogJ1VwZ3JhZGUgT3B0aWNzIHRvIGluc3BlY3QgdGhpcyBzbW9vdGggcmVmcm96ZW4gaW1wYWN0IGNyYXRlciBvbiB0aGUgRWFzdGVybiBsaW1iLicsXG4gICAgY2F0ZWdvcnk6ICdSZWZyb3plbiBJbXBhY3QgQ3JhdGVyJyxcbiAgICBmYWN0Qm9keTpcbiAgICAgICdVbmxpa2Ugcm9ja3kgbW9vbnMgY292ZXJlZCBpbiBhbmNpZW50IGNyYXRlcnMsIGljeSBvY2VhbiBtb29ucyBoYXZlIHN1cnByaXNpbmdseSBmZXcgY3JhdGVyc1x1MjAxNHdhcm0gaWNlIGZsb3dzIHVwd2FyZCBhbmQgc2xvd2x5IGVyYXNlcyBpbXBhY3RzIG92ZXIgbWlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1BsYW5ldGFyeSBzY2llbnRpc3RzIGNvdW50IGNyYXRlcnMgb24gYSBtb29uXHUyMDE5cyBzdXJmYWNlIHRvIGVzdGltYXRlIGhvdyB5b3VuZyBhbmQgZ2VvbG9naWNhbGx5IGFjdGl2ZSBpdHMgY3J1c3QgaXMuJyxcbiAgICByYWRpdXNOb3JtOiAwLjA2NSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFsb19maXNzdXJlJyxcbiAgICBuYW1lOiAnSGFsbyBNaWNyby1GaXNzdXJlJyxcbiAgICB3b3JsZElkOiAnY3J5b3MnLFxuICAgIGxvbkRlZzogLTg2LFxuICAgIGxhdERlZzogLTU4LFxuICAgIGxpbWI6ICdzb3V0aCcsXG4gICAgbWluT3B0aWNzVGllcjogMyxcbiAgICBwb2ludHM6IDEzMCxcbiAgICBoaW50OiAnUmVxdWlyZXMgQWRhcHRpdmUgU3BhY2UgT3B0aWNzIHRvIHJlc29sdmUgdGhpcyBnbG93aW5nIHNvdXRod2VzdCBjcnlvLXJpZGdlLicsXG4gICAgY2F0ZWdvcnk6ICdIaWdoLU1hZyBQb2xhciBGcmFjdHVyZScsXG4gICAgZmFjdEJvZHk6XG4gICAgICAnQ29tYmluaW5nIGJvdGggZWNjZW50cmljaXR5IGFuZCBheGlhbCB0aWx0IGxldHMgb2JzZXJ2ZXJzIG1hcCBvdmVyIDY1JSBvZiBDcnlvcy1WSUkgZnJvbSBhIHNpbmdsZSB2YW50YWdlIHBvaW50IHdpdGhvdXQgZXZlciBzZW5kaW5nIGEgcHJvYmUgYmVoaW5kIHRoZSBtb29uIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdVcGNvbWluZyBtaXNzaW9ucyBsaWtlIEV1cm9wYSBDbGlwcGVyIHdpbGwgdXNlIHJhZGFyIGFuZCBvcHRpY2FsIHNwZWN0cm9tZXRlcnMgdG8gc2VhcmNoIGJlbmVhdGggaWN5IHNoZWxscyBmb3IgaGFiaXRhYmxlIG9jZWFucy4nLFxuICAgIHJhZGl1c05vcm06IDAuMDU1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE9QVElDU19USUVSUzogT3B0aWNzVGllcltdID0gW1xuICB7XG4gICAgdGllcjogMSxcbiAgICBuYW1lOiAnQmFja3lhcmQgUmVmcmFjdG9yJyxcbiAgICBtYWduaWZpY2F0aW9uOiAnMVx1MDBENyBCYXNlJyxcbiAgICBjb3N0OiAwLFxuICAgIHNjYW5TcGVlZE11bHRpcGxpZXI6IDEuMCxcbiAgICBkcmlmdFJlZHVjdGlvbjogMS4wLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhbmRhcmQgb2JzZXJ2YXRvcnkgZ2xhc3MuIFJlc29sdmVzIG1ham9yIHJpbSBiYXNpbnMgYW5kIHBvbGFyIGNyYXRlcnMuJyxcbiAgICByZWFsV29ybGRUb29sOiAnNjAgbW0gQW1hdGV1ciBSZWZyYWN0b3IgVGVsZXNjb3BlJyxcbiAgfSxcbiAge1xuICAgIHRpZXI6IDIsXG4gICAgbmFtZTogJ09ic2VydmF0b3J5IFJlZmxlY3RvcicsXG4gICAgbWFnbmlmaWNhdGlvbjogJzJcdTAwRDcgU2hhcnAnLFxuICAgIGNvc3Q6IDE1MCxcbiAgICBzY2FuU3BlZWRNdWx0aXBsaWVyOiAxLjM1LFxuICAgIGRyaWZ0UmVkdWN0aW9uOiAwLjY1LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0FkZHMgYSBsaXZlIG9wdGljYWwgem9vbSBsb3VwZSBpbnNpZGUgeW91ciByZXRpY2xlLCBzdGVhZGllcyB0cmFja2luZyBkcmlmdCBieSAzNSUsIGFuZCByZXZlYWxzIFRpZXItMiByaW0gY3JhdGVycyEnLFxuICAgIHJlYWxXb3JsZFRvb2w6ICcxLU1ldGVyIE1vdW50YWluIE9ic2VydmF0b3J5IE1pcnJvcicsXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAzLFxuICAgIG5hbWU6ICdBZGFwdGl2ZSBTcGFjZSBPcHRpY3MnLFxuICAgIG1hZ25pZmljYXRpb246ICc0XHUwMEQ3IFVsdHJhJyxcbiAgICBjb3N0OiAzNDAsXG4gICAgc2NhblNwZWVkTXVsdGlwbGllcjogMS43NSxcbiAgICBkcmlmdFJlZHVjdGlvbjogMC4zNSxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdDYW5jZWxzIGF0bW9zcGhlcmljIHNoaW1tZXIsIHJlZHVjZXMgZHJpZnQgYnkgNjUlLCBhbmQgdW5sb2NrcyBleHRyZW1lLWxpbWIgbWljcm8tY3JhdGVycyBvbiBldmVyeSB3b3JsZCEnLFxuICAgIHJlYWxXb3JsZFRvb2w6ICdMYXNlci1HdWlkZWQgQWRhcHRpdmUgT3B0aWNzIEFycmF5JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1RFUk1TOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0VGVybT4gPSB7XG4gIHRpZGFsX2xvY2tpbmc6IHtcbiAgICBpZDogJ3RpZGFsX2xvY2tpbmcnLFxuICAgIHRpdGxlOiAnVGlkYWwgTG9ja2luZycsXG4gICAgc2hvcnRUYWc6ICdXaHkgT25lIEZhY2UgQWx3YXlzIFBvaW50cyBhdCBVcycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RpZGFsIGxvY2tpbmcgaGFwcGVucyB3aGVuIGEgbW9vbiBvciBwbGFuZXQgdGFrZXMgdGhlIGV4YWN0IHNhbWUgYW1vdW50IG9mIHRpbWUgdG8gc3BpbiBvbmNlIG9uIGl0cyBheGlzIGFzIGl0IHRha2VzIHRvIGNvbXBsZXRlIG9uZSBvcmJpdCBhcm91bmQgaXRzIGhvc3QuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnSWYgdGhlIE1vb25cdTIwMTlzIG9yYml0IHdlcmUgYSBwZXJmZWN0IGNpcmNsZSB3aXRoIHplcm8gdGlsdCwgdGlkYWwgbG9ja2luZyB3b3VsZCBtZWFuIHdlIGNvdWxkIG9ubHkgZXZlciBzZWUgNTAlIG9mIGl0cyBzdXJmYWNlIGZyb20gRWFydGghJyxcbiAgICB0cnlUaGlzOlxuICAgICAgJ1dhdGNoIHRoZSBhbWJlciBTcGluIEFycm93IGluIHRoZSBPcmJpdGFsIFZpZXdcdTIwMTRpdCB0dXJucyBhdCBhIHNtb290aCwgc3RlYWR5IHBhY2UgYWxsIHRoZSB3YXkgYXJvdW5kLicsXG4gIH0sXG4gIGVjY2VudHJpY2l0eToge1xuICAgIGlkOiAnZWNjZW50cmljaXR5JyxcbiAgICB0aXRsZTogJ09yYml0YWwgRWNjZW50cmljaXR5ICYgS2VwbGVyXHUyMDE5cyAybmQgTGF3JyxcbiAgICBzaG9ydFRhZzogJ1doeSBPdmFsIE9yYml0cyBNYWtlIHRoZSBNb29uIFJvY2sgTGVmdCAmIFJpZ2h0JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRWNjZW50cmljaXR5IG1lYXN1cmVzIGhvdyBzdHJldGNoZWQgb3Igb3ZhbCBhbiBvcmJpdCBpcyAoMC4wMCA9IHBlcmZlY3QgY2lyY2xlLCAwLjI1ID0gbm90aWNlYWJseSBvdmFsKS4gQnkgS2VwbGVyXHUyMDE5cyAybmQgTGF3LCBhbiBvcmJpdGluZyB3b3JsZCBzcGVlZHMgdXAgd2hlbiBjbG9zZSB0byBpdHMgaG9zdCAocGVyaWFwc2lzKSBhbmQgc2xvd3MgZG93biB3aGVuIGZhciBhd2F5IChhcG9hcHNpcykuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnQmVjYXVzZSB0aGUgTW9vblx1MjAxOXMgc3BpbiBzdGF5cyBzdGVhZHkgd2hpbGUgaXRzIG9yYml0YWwgc3BlZWQgc3BlZWRzIHVwIGFuZCBzbG93cyBkb3duLCBpdHMgZmFjZSBnZXRzIHNsaWdodGx5IGFoZWFkIG9yIGJlaGluZCBpdHMgbGluZSBvZiBzaWdodCB0byBFYXJ0aFx1MjAxNHJldmVhbGluZyBoaWRkZW4gRWFzdGVybiBhbmQgV2VzdGVybiBlZGdlcyAoTG9uZ2l0dWRlIExpYnJhdGlvbikhJyxcbiAgICB0cnlUaGlzOlxuICAgICAgJ1NsaWRlIE9yYml0YWwgRWNjZW50cmljaXR5IHVwIHRvIDAuMDU1IChFYXJ0aFx1MjAxOXMgTW9vbikgb3IgaGlnaGVyIGFuZCB3YXRjaCB0aGUgZ2xvd2luZyBjeWFuIEVhc3QvV2VzdCByaW0gYXJjcyBleHBhbmQuJyxcbiAgfSxcbiAgYXhpYWxfdGlsdDoge1xuICAgIGlkOiAnYXhpYWxfdGlsdCcsXG4gICAgdGl0bGU6ICdBeGlhbCBUaWx0IChMaWJyYXRpb24gaW4gTGF0aXR1ZGUpJyxcbiAgICBzaG9ydFRhZzogJ1doeSB0aGUgTW9vbiBOb2RzIFVwICYgRG93bicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0F4aWFsIHRpbHQgaXMgdGhlIGFuZ2xlIGJ5IHdoaWNoIGEgbW9vblx1MjAxOXMgbm9ydGhcdTIwMTNzb3V0aCBzcGluIGF4aXMgbGVhbnMgY29tcGFyZWQgdG8gaXRzIG9yYml0YWwgcGxhbmUuIEVhcnRoXHUyMDE5cyBNb29uIGlzIHRpbHRlZCBieSBhYm91dCA2LjdcdTAwQjAuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnSnVzdCBsaWtlIEVhcnRoXHUyMDE5cyB0aWx0IGdpdmVzIHVzIHNlYXNvbnMsIHRoZSBNb29uXHUyMDE5cyB0aWx0IGxldHMgdXMgcGVlayBzbGlnaHRseSBvdmVyIGl0cyBOb3J0aCBQb2xlIG9uIG9uZSBzaWRlIG9mIGl0cyBvcmJpdCwgYW5kIHNsaWdodGx5IHVuZGVyIGl0cyBTb3V0aCBQb2xlIGhhbGYgYW4gb3JiaXQgbGF0ZXIhJyxcbiAgICB0cnlUaGlzOlxuICAgICAgJ0FkanVzdCBBeGlhbCBUaWx0IHRvIDYuN1x1MDBCMCBhbmQgd2F0Y2ggdGhlIE5vcnRoIGFuZCBTb3V0aCBwb2xhciByaW0gYXJjcyBnbG93IGFzIHBvbGFyIGNyYXRlcnMgbm9kIGludG8gdmlldy4nLFxuICB9LFxuICBsaWJyYXRpb25fNTk6IHtcbiAgICBpZDogJ2xpYnJhdGlvbl81OScsXG4gICAgdGl0bGU6ICdXaHkgV2UgU2VlIDU5JSBvZiB0aGUgTW9vbicsXG4gICAgc2hvcnRUYWc6ICdUaGUgNTklIERpc2NvdmVyeScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0xpYnJhdGlvbiAoZnJvbSB0aGUgTGF0aW4gd29yZCBmb3IgXCJiYWxhbmNlIHNjYWxlXCIpIGlzIHRoZSBnZW50bGUgcm9ja2luZyBhbmQgbm9kZGluZyBtb3Rpb24gd2Ugb2JzZXJ2ZSBmcm9tIEVhcnRoLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0F0IGFueSBzaW5nbGUgbW9tZW50IHdlIHNlZSA1MCUgb2YgdGhlIE1vb24uIE92ZXIgYSBmdWxsIG1vbnRoLCBjb21iaW5pbmcgTG9uZ2l0dWRlIExpYnJhdGlvbiAoZnJvbSBlY2NlbnRyaWNpdHkpLCBMYXRpdHVkZSBMaWJyYXRpb24gKGZyb20gYXhpYWwgdGlsdCksIGFuZCBFYXJ0aFx1MjAxOXMgc21hbGwgcGFyYWxsYXggcmV2ZWFscyBhbiBleHRyYSA5JSBhcm91bmQgdGhlIHJpbVx1MjAxNDU5JSBpbiB0b3RhbCEnLFxuICAgIHRyeVRoaXM6XG4gICAgICAnS2VlcCB5b3VyIHRlbGVzY29wZSByZXRpY2xlIGNlbnRlcmVkIG9uIGdsb3dpbmcgcmltIGNyYXRlcnMgdG8gc2NhbiB0aGVtIGFuZCBjb2xsZWN0IFJlYWwtV29ybGQgRmFjdCBDYXJkcy4nLFxuICB9LFxuICBleG9wbGFuZXRzOiB7XG4gICAgaWQ6ICdleG9wbGFuZXRzJyxcbiAgICB0aXRsZTogJ1RpZGFsbHkgTG9ja2VkIEV4b3BsYW5ldHMnLFxuICAgIHNob3J0VGFnOiAnV29ybGRzIEJleW9uZCBPdXIgU29sYXIgU3lzdGVtJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTWFueSByb2NreSBleG9wbGFuZXRzIG9yYml0IGNsb3NlIHRvIHNtYWxsIHJlZCBkd2FyZiBzdGFycy4gSW50ZW5zZSBncmF2aXR5IGxvY2tzIHRoZW0gc28gb25lIHNpZGUgZmFjZXMgcGVybWFuZW50IGRheWxpZ2h0IGFuZCB0aGUgb3RoZXIgZmFjZXMgZW5kbGVzcyBuaWdodC4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdJZiBhbiBleG9wbGFuZXRcdTIwMTlzIG9yYml0IGlzIGVjY2VudHJpYyBvciB0aWx0ZWQsIGxpYnJhdGlvbiBjcmVhdGVzIGEgd2lkZSBcInR3aWxpZ2h0IGJlbHRcIiB3aGVyZSB0aGUgc3RhciByaXNlcyBhbmQgc2V0cyBuZWFyIHRoZSBob3Jpem9uXHUyMDE0YW5kIHRpZGFsIGZsZXhpbmcgY2FuIHBvd2VyIHZvbGNhbm9lcyBvciB3YXJtIGhpZGRlbiBvY2VhbnMhJyxcbiAgICB0cnlUaGlzOlxuICAgICAgJ1N3aXRjaCBiZXR3ZWVuIEVhcnRoXHUyMDE5cyBNb29uLCBQeXJvcy00YiwgYW5kIENyeW9zLVZJSSBpbiB0aGUgdG9wIGJhciB0byBjb21wYXJlIGhvdyBkaWZmZXJlbnQgb3JiaXRzIHJlc2hhcGUgbGlicmF0aW9uLicsXG4gIH0sXG4gIG9wdGljc191cGdyYWRlOiB7XG4gICAgaWQ6ICdvcHRpY3NfdXBncmFkZScsXG4gICAgdGl0bGU6ICdIaWdoLU1hZ25pZmljYXRpb24gT3B0aWNzJyxcbiAgICBzaG9ydFRhZzogJ1NlZWluZyBTaGFycGVyIFJpbSBEZXRhaWxzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnUmVhbCBhc3Ryb25vbWVycyB1cGdyYWRlIGZyb20gc21hbGwgYmFja3lhcmQgdGVsZXNjb3BlcyB0byBtb3VudGFpbiByZWZsZWN0b3JzIGFuZCBsYXNlci1ndWlkZWQgYWRhcHRpdmUgb3B0aWNzIHRvIHNoYXJwZW4gYmx1cnJ5IGxpbWIgdmlld3MuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnQ3JhdGVycyByaWdodCBvbiB0aGUgTW9vblx1MjAxOXMgZWRnZSBhcHBlYXIgc3F1aXNoZWQgYnkgcGVyc3BlY3RpdmUgKGZvcmVzaG9ydGVuaW5nKS4gSGlnaGVyIG1hZ25pZmljYXRpb24gYW5kIHN0YWJpbGl6ZWQgdHJhY2tpbmcgcmV2ZWFsIGZpbmUgbWljcm8tY3JhdGVycyBhbmQgcmlsbGVzLicsXG4gICAgdHJ5VGhpczpcbiAgICAgICdTcGVuZCB5b3VyIGVhcm5lZCBFZHVjYXRpb25hbCBQb2ludHMgKEVQKSBpbiB0aGUgT3B0aWNzIG1lbnUgdG8gdW5sb2NrIFRpZXItMiBhbmQgVGllci0zIHJpbSBmZWF0dXJlcyEnLFxuICB9LFxufTtcbiIsICJpbXBvcnQgeyBPcmJpdGFsU25hcHNob3QsIFByb2plY3RlZEZlYXR1cmUsIFJpbUZlYXR1cmUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IERFRzJSQUQgPSBNYXRoLlBJIC8gMTgwO1xuY29uc3QgUkFEMkRFRyA9IDE4MCAvIE1hdGguUEk7XG5cbi8qKlxuICogU29sdmUgS2VwbGVyJ3MgRXF1YXRpb24gTSA9IEUgLSBlICogc2luKEUpIHVzaW5nIE5ld3Rvbi1SYXBoc29uIGl0ZXJhdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNvbHZlS2VwbGVyKG1lYW5Bbm9tYWx5UmFkOiBudW1iZXIsIGVjY2VudHJpY2l0eTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgTSA9ICgobWVhbkFub21hbHlSYWQgJSAoMiAqIE1hdGguUEkpKSArIDIgKiBNYXRoLlBJKSAlICgyICogTWF0aC5QSSk7XG4gIGxldCBFID0gZWNjZW50cmljaXR5IDwgMC44ID8gTSArIGVjY2VudHJpY2l0eSAqIE1hdGguc2luKE0pIDogTWF0aC5QSTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICBjb25zdCBmID0gRSAtIGVjY2VudHJpY2l0eSAqIE1hdGguc2luKEUpIC0gTTtcbiAgICBjb25zdCBmUHJpbWUgPSAxIC0gZWNjZW50cmljaXR5ICogTWF0aC5jb3MoRSk7XG4gICAgY29uc3QgZGVsdGEgPSBmIC8gTWF0aC5tYXgoMWUtNiwgZlByaW1lKTtcbiAgICBFIC09IGRlbHRhO1xuICAgIGlmIChNYXRoLmFicyhkZWx0YSkgPCAxZS03KSBicmVhaztcbiAgfVxuICByZXR1cm4gRTtcbn1cblxuLyoqXG4gKiBDb21wdXRlIGZ1bGwgb3JiaXRhbCAmIGxpYnJhdGlvbiBzbmFwc2hvdCBmb3IgY3VycmVudCBtZWFuIGFub21hbHksIGVjY2VudHJpY2l0eSwgYW5kIGF4aWFsIHRpbHQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlT3JiaXRhbFNuYXBzaG90KFxuICBtZWFuQW5vbWFseVJhZDogbnVtYmVyLFxuICBlY2NlbnRyaWNpdHk6IG51bWJlcixcbiAgYXhpYWxUaWx0RGVnOiBudW1iZXIsXG4gIGRpdXJuYWxQYXJhbGxheERlZzogbnVtYmVyLFxuKTogT3JiaXRhbFNuYXBzaG90IHtcbiAgY29uc3QgZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDAuMzUsIGVjY2VudHJpY2l0eSkpO1xuICBjb25zdCBNID0gKChtZWFuQW5vbWFseVJhZCAlICgyICogTWF0aC5QSSkpICsgMiAqIE1hdGguUEkpICUgKDIgKiBNYXRoLlBJKTtcbiAgY29uc3QgRSA9IHNvbHZlS2VwbGVyKE0sIGUpO1xuXG4gIC8vIFRydWUgYW5vbWFseSBudVxuICBjb25zdCBzaW5OdSA9IChNYXRoLnNxcnQoMSAtIGUgKiBlKSAqIE1hdGguc2luKEUpKSAvICgxIC0gZSAqIE1hdGguY29zKEUpKTtcbiAgY29uc3QgY29zTnUgPSAoTWF0aC5jb3MoRSkgLSBlKSAvICgxIC0gZSAqIE1hdGguY29zKEUpKTtcbiAgbGV0IG51ID0gTWF0aC5hdGFuMihzaW5OdSwgY29zTnUpO1xuICBpZiAobnUgPCAwKSBudSArPSAyICogTWF0aC5QSTtcblxuICAvLyBOb3JtYWxpemVkIHJhZGl1cyByL2EgPSAxIC0gZSBjb3MgRVxuICBjb25zdCByYWRpdXNOb3JtID0gMSAtIGUgKiBNYXRoLmNvcyhFKTtcblxuICAvLyBWaXMtdml2YSBzcGVlZCBub3JtYWxpemVkIHRvIGNpcmN1bGFyIHNwZWVkOiBzcXJ0KDIvciAtIDEpXG4gIGNvbnN0IHNwZWVkTm9ybSA9IE1hdGguc3FydChNYXRoLm1heCgwLjEsIDIgLyByYWRpdXNOb3JtIC0gMSkpO1xuXG4gIC8vIE9wdGljYWwgbGlicmF0aW9uIGluIGxvbmdpdHVkZTogZGlmZmVyZW5jZSBiZXR3ZWVuIHRydWUgYW5vbWFseSBhbmQgbWVhbiBhbm9tYWx5XG4gIC8vIFdyYXAgdG8gWy1QSSwgUEldXG4gIGxldCBkaWZmID0gbnUgLSBNO1xuICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gMiAqIE1hdGguUEk7XG4gIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gMiAqIE1hdGguUEk7XG5cbiAgLy8gQWRkIHN1YnRsZSBkaXVybmFsIHBhcmFsbGF4IGNvbnRyaWJ1dGlvbiB3aGVuIGVjY2VudHJpY2l0eSA+IDAuMDA1IHNvIE1vb24gbWF0Y2hlcyByZWFsIH43LjMgZGVnIG1heFxuICBjb25zdCBwYXJhbGxheEZhY3RvciA9IGUgPiAwLjAwMiA/IGRpdXJuYWxQYXJhbGxheERlZyA6IDA7XG4gIGNvbnN0IGxpYnJhdGlvbkxvbkRlZyA9IGRpZmYgKiBSQUQyREVHICsgTWF0aC5zaW4oTSkgKiBwYXJhbGxheEZhY3RvciAqIDAuNjtcblxuICAvLyBPcHRpY2FsIGxpYnJhdGlvbiBpbiBsYXRpdHVkZTogc2ludXNvaWRhbCBub2QgZHVlIHRvIGF4aWFsIHRpbHRcbiAgLy8gUGhhc2Ugb2Zmc2V0IHNsaWdodGx5IGJ5IHBpLzYgc28gbG9uZ2l0dWRlICYgbGF0aXR1ZGUgbGlicmF0aW9ucyBjcmVhdGUgcmljaCAyRCBMaXNzYWpvdXMtbGlrZSByb2NraW5nXG4gIGNvbnN0IGxpYnJhdGlvbkxhdERlZyA9IGF4aWFsVGlsdERlZyAqIE1hdGguc2luKG51ICsgTWF0aC5QSSAqIDAuMTgpO1xuXG4gIC8vIE1heGltdW0gbGlicmF0aW9uIGFtcGxpdHVkZXMgb3ZlciBhIGZ1bGwgb3JiaXQ6XG4gIC8vIEV4YWN0IG1heCBvZiAobnUgLSBNKSBmb3Igc21hbGwtdG8tbW9kZXJhdGUgZSBpcyB+IDIqZSArIDAuMjUqZV4zIHJhZGlhbnNcbiAgY29uc3QgbWF4TG9uUmFkID0gMiAqIGUgKyAwLjI1ICogZSAqIGUgKiBlICsgcGFyYWxsYXhGYWN0b3IgKiAwLjYgKiBERUcyUkFEO1xuICBjb25zdCBtYXhMYXRSYWQgPSBheGlhbFRpbHREZWcgKiBERUcyUkFEICsgKGF4aWFsVGlsdERlZyA+IDAuMSA/IHBhcmFsbGF4RmFjdG9yICogMC40ICogREVHMlJBRCA6IDApO1xuXG4gIGNvbnN0IG1heExpYnJhdGlvbkxvbkRlZyA9IG1heExvblJhZCAqIFJBRDJERUc7XG4gIGNvbnN0IG1heExpYnJhdGlvbkxhdERlZyA9IG1heExhdFJhZCAqIFJBRDJERUc7XG5cbiAgLy8gVG90YWwgc3VyZmFjZSBhcmVhIHZpc2libGUgb3ZlciBhIGZ1bGwgb3JiaXQ6XG4gIC8vIEJhc2UgaGVtaXNwaGVyZSA9IDUwJS5cbiAgLy8gTG9uZ2l0dWRlIGxpYnJhdGlvbiBzd2VlcHMgdHdvIGx1bmVzIG9mIGFuZ3VsYXIgd2lkdGggbWF4TG9uUmFkIGVhY2ggLT4gKyAobWF4TG9uUmFkIC8gcGkpICogMTAwJVxuICAvLyBMYXRpdHVkZSBsaWJyYXRpb24gc3dlZXBzIHR3byBwb2xhciBjYXBzL2x1bmVzIG9mIGFuZ3VsYXIgd2lkdGggbWF4TGF0UmFkIC0+ICsgKG1heExhdFJhZCAvIHBpKSAqIDEwMCVcbiAgLy8gU3VidHJhY3Qgc21hbGwgY29ybmVyIG92ZXJsYXAgc28gdGhlIHVuaW9uIGlzIGdlb21ldHJpY2FsbHkgZmFpdGhmdWwgYW5kIGhpdHMgNTkuMCUgYXQgTW9vbiAoZT0wLjA1NSwgdGlsdD02LjdcdTAwQjApIVxuICBjb25zdCBsb25GcmFjdGlvbiA9IG1heExvblJhZCAvIE1hdGguUEk7IC8vIGZyYWN0aW9uIG9mIHdob2xlIHNwaGVyZVxuICBjb25zdCBsYXRGcmFjdGlvbiA9IG1heExhdFJhZCAvIE1hdGguUEk7XG4gIC8vIEdlb21ldHJpYyB1bmlvbiBvbiBzcGhlcmU6IH4gMC41ICsgbG9uRnJhYyArIGxhdEZyYWMgLSAwLjU1ICogbG9uRnJhYyAqIGxhdEZyYWNcbiAgLy8gQ2FsaWJyYXRlZCB3aXRoIHN1YnRsZSByZWFsIGx1bmFyIHBoeXNpY2FsIGxpYnJhdGlvbiArIGRpdXJuYWwgcGFyYWxsYXggc28gKDAuMDU1LCA2LjdcdTAwQjApID0+IH41OS4wJVxuICBjb25zdCByYXdQZXJjZW50ID0gNTAgKyAobG9uRnJhY3Rpb24gKiAxLjE4ICsgbGF0RnJhY3Rpb24gKiAxLjE1IC0gMC40OCAqIGxvbkZyYWN0aW9uICogbGF0RnJhY3Rpb24pICogMTAwO1xuICBjb25zdCB0b3RhbFZpc2libGVQZXJjZW50ID0gTWF0aC5taW4oNzgsIE1hdGgubWF4KDUwLCByYXdQZXJjZW50KSk7XG5cbiAgcmV0dXJuIHtcbiAgICBtZWFuQW5vbWFseVJhZDogTSxcbiAgICBlY2NlbnRyaWNBbm9tYWx5UmFkOiBFLFxuICAgIHRydWVBbm9tYWx5UmFkOiBudSxcbiAgICByYWRpdXNOb3JtLFxuICAgIHNwZWVkTm9ybSxcbiAgICBsaWJyYXRpb25Mb25EZWcsXG4gICAgbGlicmF0aW9uTGF0RGVnLFxuICAgIG1heExpYnJhdGlvbkxvbkRlZyxcbiAgICBtYXhMaWJyYXRpb25MYXREZWcsXG4gICAgdG90YWxWaXNpYmxlUGVyY2VudCxcbiAgfTtcbn1cblxuLyoqXG4gKiBPcnRob2dyYXBoaWNhbGx5IHByb2plY3QgYSBzdXJmYWNlIGZlYXR1cmUgKGxvbkRlZywgbGF0RGVnKSBvbnRvIHRoZSBvYnNlcnZlcidzIDJEIGRpc2NcbiAqIGdpdmVuIGN1cnJlbnQgc3ViLW9ic2VydmVyIHBvaW50IChsaWJyYXRpb25Mb25EZWcsIGxpYnJhdGlvbkxhdERlZykuXG4gKlxuICogU2lnbiBjb252ZW50aW9uOlxuICogLSBQb3NpdGl2ZSBsaWJyYXRpb25Mb25EZWcgbWVhbnMgdGhlIHN1Yi1vYnNlcnZlciBwb2ludCBzaGlmdHMgRWFzdCAoK2xvbiksXG4gKiAgIGJyaW5naW5nIEVhc3Rlcm4gbGltYiBmZWF0dXJlcyAoKzkwIGRlZykgb250byB0aGUgdmlzaWJsZSBkaXNjIVxuICogLSBQb3NpdGl2ZSBsaWJyYXRpb25MYXREZWcgbWVhbnMgdGhlIHN1Yi1vYnNlcnZlciBwb2ludCBzaGlmdHMgTm9ydGggKCtsYXQpLFxuICogICBicmluZ2luZyBOb3J0aGVybiBwb2xhciBmZWF0dXJlcyAoKzkwIGRlZykgb250byB0aGUgdmlzaWJsZSBkaXNjIVxuICogLSBPbiBzY3JlZW46ICtueCBpcyByaWdodCAoRWFzdCksIC1ueCBpcyBsZWZ0IChXZXN0KSwgLW55IGlzIHVwIChOb3J0aCksICtueSBpcyBkb3duIChTb3V0aCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcm9qZWN0RmVhdHVyZVRvRGlzYyhcbiAgZmVhdHVyZTogUmltRmVhdHVyZSxcbiAgbGlicmF0aW9uTG9uRGVnOiBudW1iZXIsXG4gIGxpYnJhdGlvbkxhdERlZzogbnVtYmVyLFxuICBjdXJyZW50T3B0aWNzVGllcjogMSB8IDIgfCAzLFxuKTogUHJvamVjdGVkRmVhdHVyZSB7XG4gIGNvbnN0IGxvbiA9IGZlYXR1cmUubG9uRGVnICogREVHMlJBRDtcbiAgY29uc3QgbGF0ID0gZmVhdHVyZS5sYXREZWcgKiBERUcyUkFEO1xuICBjb25zdCBsb24wID0gbGlicmF0aW9uTG9uRGVnICogREVHMlJBRDtcbiAgY29uc3QgbGF0MCA9IGxpYnJhdGlvbkxhdERlZyAqIERFRzJSQUQ7XG5cbiAgY29uc3QgZExvbiA9IGxvbiAtIGxvbjA7XG4gIGNvbnN0IGNvc0xhdCA9IE1hdGguY29zKGxhdCk7XG4gIGNvbnN0IHNpbkxhdCA9IE1hdGguc2luKGxhdCk7XG4gIGNvbnN0IGNvc0xhdDAgPSBNYXRoLmNvcyhsYXQwKTtcbiAgY29uc3Qgc2luTGF0MCA9IE1hdGguc2luKGxhdDApO1xuXG4gIC8vIFN0YW5kYXJkIG9ydGhvZ3JhcGhpYyBwcm9qZWN0aW9uIGZyb20gc3ViLW9ic2VydmVyIChsb24wLCBsYXQwKVxuICBjb25zdCBueCA9IGNvc0xhdCAqIE1hdGguc2luKGRMb24pO1xuICBjb25zdCBueVVwID0gY29zTGF0MCAqIHNpbkxhdCAtIHNpbkxhdDAgKiBjb3NMYXQgKiBNYXRoLmNvcyhkTG9uKTtcbiAgY29uc3QgbnkgPSAtbnlVcDsgLy8gY2FudmFzIFkgcG9pbnRzIGRvd25cbiAgY29uc3QgbnogPSBzaW5MYXQwICogc2luTGF0ICsgY29zTGF0MCAqIGNvc0xhdCAqIE1hdGguY29zKGRMb24pO1xuXG4gIC8vIEFsc28gY2hlY2sgYmFzZWxpbmUgdmlzaWJpbGl0eSBhdCB6ZXJvIGxpYnJhdGlvbiAobG9uMD0wLCBsYXQwPTApXG4gIGNvbnN0IG56QmFzZWxpbmUgPSBjb3NMYXQgKiBNYXRoLmNvcyhsb24pO1xuXG4gIC8vIEZlYXR1cmUgaXMgc2Nhbm5hYmxlL3Zpc2libGUgd2hlbiBpdCBjbGVhcnMgdGhlIGV4dHJlbWUgZm9yZXNob3J0ZW5lZCBlZGdlIChueiA+IDAuMDY1KVxuICBjb25zdCBhYm92ZUxpbWIgPSBueiA+IDAuMDY1O1xuICBjb25zdCBuZWVkc09wdGljc1VwZ3JhZGUgPSBmZWF0dXJlLm1pbk9wdGljc1RpZXIgPiBjdXJyZW50T3B0aWNzVGllcjtcbiAgY29uc3QgdmlzaWJsZSA9IGFib3ZlTGltYiAmJiAhbmVlZHNPcHRpY3NVcGdyYWRlO1xuXG4gIC8vIENvbnNpZGVyIGl0IGluIHRoZSBsaWJyYXRpb24gcmV2ZWFsIHpvbmUgaWYgYmFzZWxpbmUgbnogd2FzIHZlcnkgY2xvc2UgdG8gb3IgcGFzdCB0aGUgbGltYlxuICBjb25zdCBpbkxpYnJhdGlvblpvbmUgPSBhYm92ZUxpbWIgJiYgbnpCYXNlbGluZSA8IDAuMjQ7XG5cbiAgcmV0dXJuIHtcbiAgICBmZWF0dXJlLFxuICAgIG54LFxuICAgIG55LFxuICAgIG56LFxuICAgIHZpc2libGUsXG4gICAgaW5MaWJyYXRpb25ab25lLFxuICAgIG5lZWRzT3B0aWNzVXBncmFkZSxcbiAgICBzY3JlZW5YOiAwLFxuICAgIHNjcmVlblk6IDAsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgV09STERfUFJFU0VUUyB9IGZyb20gJy4uL2RhdGEvd29ybGRzJztcbmltcG9ydCB7IE9yYml0YWxTbmFwc2hvdCwgUHJvamVjdGVkRmVhdHVyZSwgU2ltU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGFuZWxSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERpc2NHZW9tZXRyeSB7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICBvcmJpdGFsUGFuZWw6IFBhbmVsUmVjdDtcbiAgZGlzY1BhbmVsOiBQYW5lbFJlY3Q7XG4gIGRpc2M6IERpc2NHZW9tZXRyeTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMb2FkZWRBc3NldHMge1xuICBiYWNrZ3JvdW5kOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgc3ByaXRlczogUmVjb3JkPHN0cmluZywgSFRNTEltYWdlRWxlbWVudCB8IG51bGw+O1xufVxuXG5pbnRlcmZhY2UgVHdpbmtsZVN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGxheW91dDogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBzdGFyczogVHdpbmtsZVN0YXJbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0LCA2NCwgMTA4KTtcblxuICAgIC8vIERldGVybWluaXN0aWMgcHJvY2VkdXJhbCBmb3JlZ3JvdW5kIHR3aW5rbGUgc3RhcnNcbiAgICBsZXQgc2VlZCA9IDQyMTk7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgICByZXR1cm4gKHNlZWQgLSAxKSAvIDIxNDc0ODM2NDY7XG4gICAgfTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IHJhbmQoKSxcbiAgICAgICAgeTogcmFuZCgpLFxuICAgICAgICByOiAwLjcgKyByYW5kKCkgKiAxLjQsXG4gICAgICAgIHBoYXNlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BlZWQ6IDAuOCArIHJhbmQoKSAqIDEuOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUodG9wSW5zZXQ6IG51bWJlciwgYm90dG9tSW5zZXQ6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IHdpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgY29uc3QgaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHdpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7d2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke2hlaWdodH1weGA7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQod2lkdGgsIGhlaWdodCwgdG9wSW5zZXQsIGJvdHRvbUluc2V0KTtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0TGF5b3V0KCk6IExheW91dE1ldHJpY3Mge1xuICAgIHJldHVybiB0aGlzLmxheW91dDtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dChcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIHRvcEluc2V0OiBudW1iZXIsXG4gICAgYm90dG9tSW5zZXQ6IG51bWJlcixcbiAgKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGhlaWdodCA+IHdpZHRoICogMS4wNTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3aWR0aCA8IDc2MCB8fCBoZWlnaHQgPCA0ODA7XG4gICAgY29uc3QgcGFkWCA9IGlzQ29tcGFjdCA/IDEyIDogMjA7XG4gICAgY29uc3QgZ2FwID0gaXNDb21wYWN0ID8gMTAgOiAxNjtcblxuICAgIGNvbnN0IHVzYWJsZVRvcCA9IHRvcEluc2V0O1xuICAgIGNvbnN0IHVzYWJsZUJvdHRvbSA9IE1hdGgubWF4KHVzYWJsZVRvcCArIDE4MCwgaGVpZ2h0IC0gYm90dG9tSW5zZXQpO1xuICAgIGNvbnN0IHVzYWJsZUggPSB1c2FibGVCb3R0b20gLSB1c2FibGVUb3A7XG4gICAgY29uc3QgdXNhYmxlVyA9IHdpZHRoIC0gcGFkWCAqIDI7XG5cbiAgICBsZXQgb3JiaXRhbFBhbmVsOiBQYW5lbFJlY3Q7XG4gICAgbGV0IGRpc2NQYW5lbDogUGFuZWxSZWN0O1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IHRvcEggPSBNYXRoLnJvdW5kKHVzYWJsZUggKiAwLjM4KTtcbiAgICAgIGNvbnN0IGJvdEggPSBNYXRoLm1heCgxMjAsIHVzYWJsZUggLSB0b3BIIC0gZ2FwKTtcbiAgICAgIG9yYml0YWxQYW5lbCA9IHsgeDogcGFkWCwgeTogdXNhYmxlVG9wLCB3OiB1c2FibGVXLCBoOiB0b3BIIH07XG4gICAgICBkaXNjUGFuZWwgPSB7IHg6IHBhZFgsIHk6IHVzYWJsZVRvcCArIHRvcEggKyBnYXAsIHc6IHVzYWJsZVcsIGg6IGJvdEggfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbGVmdFcgPSBNYXRoLnJvdW5kKHVzYWJsZVcgKiAwLjQ0KTtcbiAgICAgIGNvbnN0IHJpZ2h0VyA9IE1hdGgubWF4KDE4MCwgdXNhYmxlVyAtIGxlZnRXIC0gZ2FwKTtcbiAgICAgIG9yYml0YWxQYW5lbCA9IHsgeDogcGFkWCwgeTogdXNhYmxlVG9wLCB3OiBsZWZ0VywgaDogdXNhYmxlSCB9O1xuICAgICAgZGlzY1BhbmVsID0geyB4OiBwYWRYICsgbGVmdFcgKyBnYXAsIHk6IHVzYWJsZVRvcCwgdzogcmlnaHRXLCBoOiB1c2FibGVIIH07XG4gICAgfVxuXG4gICAgY29uc3QgaGVhZGVyT2Zmc2V0ID0gaXNDb21wYWN0ID8gMjQgOiAzMDtcbiAgICBjb25zdCBhdmFpbFcgPSBkaXNjUGFuZWwudyAtIChpc0NvbXBhY3QgPyAzNCA6IDU2KTtcbiAgICBjb25zdCBhdmFpbEggPSBkaXNjUGFuZWwuaCAtIGhlYWRlck9mZnNldCAtIChpc0NvbXBhY3QgPyAyNiA6IDQ0KTtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40Nik7XG4gICAgY29uc3QgY3ggPSBkaXNjUGFuZWwueCArIGRpc2NQYW5lbC53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gZGlzY1BhbmVsLnkgKyBoZWFkZXJPZmZzZXQgKyAoZGlzY1BhbmVsLmggLSBoZWFkZXJPZmZzZXQpICogMC41O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgaXNQb3J0cmFpdCxcbiAgICAgIGlzQ29tcGFjdCxcbiAgICAgIG9yYml0YWxQYW5lbCxcbiAgICAgIGRpc2NQYW5lbCxcbiAgICAgIGRpc2M6IHsgY3gsIGN5LCByYWRpdXMgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgc25hcHNob3Q6IE9yYml0YWxTbmFwc2hvdCxcbiAgICBwcm9qZWN0ZWRGZWF0dXJlczogUHJvamVjdGVkRmVhdHVyZVtdLFxuICAgIGFzc2V0czogTG9hZGVkQXNzZXRzLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIERlZXAgc3BhY2UgYmFja2Ryb3BcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHdpZHRoLCBoZWlnaHQsIHN0YXRlLmVsYXBzZWRUaW1lLCBhc3NldHMuYmFja2dyb3VuZCk7XG5cbiAgICAvLyAyLiBEdWFsIFBhbmVsc1xuICAgIHRoaXMuZHJhd09yYml0YWxQYW5lbChjdHgsIHN0YXRlLCBzbmFwc2hvdCwgYXNzZXRzKTtcbiAgICB0aGlzLmRyYXdEaXNjUGFuZWwoY3R4LCBzdGF0ZSwgc25hcHNob3QsIHByb2plY3RlZEZlYXR1cmVzLCBhc3NldHMpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGJnOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCxcbiAgKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDYwYTE0JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAoYmcgJiYgYmcuY29tcGxldGUgJiYgYmcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSBiZy5uYXR1cmFsV2lkdGggLyBiZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBkcmF3WCA9IDA7XG4gICAgICBsZXQgZHJhd1kgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBkcmF3WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nUmF0aW87XG4gICAgICAgIGRyYXdYID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg4O1xuICAgICAgY3R4LmRyYXdJbWFnZShiZywgZHJhd1gsIGRyYXdZLCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcHJvY2VkdXJhbCBzdGFyIHR3aW5rbGVcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lICogcy5zcGVlZCArIHMucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTAsIDIzNSwgMjU1LCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHcsIHMueSAqIGgsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYW5lbEZyYW1lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHJlY3Q6IFBhbmVsUmVjdCxcbiAgICB0aXRsZTogc3RyaW5nLFxuICAgIHJpZ2h0QmFkZ2U6IHN0cmluZyxcbiAgICBhY2NlbnRDb2xvcjogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCByID0gMTQ7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChyZWN0LngsIHJlY3QueSwgcmVjdC53LCByZWN0LmgsIHIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgMTcsIDM0LCAwLjcyKSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDAsIDE2NSwgMjMwLCAwLjI0KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIGhlYWRlciBiYXIgbGluZVxuICAgIGNvbnN0IGhlYWRlckggPSB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAyNCA6IDMwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlY3QueCArIDEyLCByZWN0LnkgKyBoZWFkZXJIKTtcbiAgICBjdHgubGluZVRvKHJlY3QueCArIHJlY3QudyAtIDEyLCByZWN0LnkgKyBoZWFkZXJIKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDAsIDE2NSwgMjMwLCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGFuZWwgdGl0bGVcbiAgICBjdHguZm9udCA9IGA3MDAgJHt0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAxMSA6IDEyfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnRDb2xvcjtcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQodGl0bGUsIHJlY3QueCArIDE0LCByZWN0LnkgKyBoZWFkZXJIICogMC41KTtcblxuICAgIC8vIFJpZ2h0IGJhZGdlIHRlbGVtZXRyeVxuICAgIGlmIChyaWdodEJhZGdlKSB7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHt0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwNSwgMjI0LCAyNDUsIDAuODIpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LmZpbGxUZXh0KHJpZ2h0QmFkZ2UsIHJlY3QueCArIHJlY3QudyAtIDE0LCByZWN0LnkgKyBoZWFkZXJIICogMC41KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09yYml0YWxQYW5lbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgc25hcHNob3Q6IE9yYml0YWxTbmFwc2hvdCxcbiAgICBhc3NldHM6IExvYWRlZEFzc2V0cyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMubGF5b3V0Lm9yYml0YWxQYW5lbDtcbiAgICBjb25zdCBwcmVzZXQgPSBXT1JMRF9QUkVTRVRTW3N0YXRlLndvcmxkSWRdO1xuICAgIGNvbnN0IHNwZWVkUGN0ID0gTWF0aC5yb3VuZChzbmFwc2hvdC5zcGVlZE5vcm0gKiAxMDApO1xuICAgIHRoaXMuZHJhd1BhbmVsRnJhbWUoXG4gICAgICBjdHgsXG4gICAgICByZWN0LFxuICAgICAgJ09SQklUQUwgVklFVyAoVE9QLURPV04pJyxcbiAgICAgIGBTUEVFRCAke3NwZWVkUGN0fSUgIFx1MjAyMiAgZT0ke3N0YXRlLmVjY2VudHJpY2l0eS50b0ZpeGVkKDMpfWAsXG4gICAgICBwcmVzZXQuYWNjZW50Q29sb3IsXG4gICAgKTtcblxuICAgIGNvbnN0IGhlYWRlckggPSB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAyNCA6IDMwO1xuICAgIGNvbnN0IGlubmVyWCA9IHJlY3QueCArIDEyO1xuICAgIGNvbnN0IGlubmVyWSA9IHJlY3QueSArIGhlYWRlckggKyA2O1xuICAgIGNvbnN0IGlubmVyVyA9IHJlY3QudyAtIDI0O1xuICAgIGNvbnN0IGlubmVySCA9IHJlY3QuaCAtIGhlYWRlckggLSAxMjtcblxuICAgIGNvbnN0IGUgPSBzdGF0ZS5lY2NlbnRyaWNpdHk7XG4gICAgLy8gU2VtaS1tYWpvciBheGlzIGEgaW4gcGl4ZWxzIChsZWF2ZSByb29tIGZvciBmb2N1cyBzaGlmdCBhbmQgbGFiZWxzKVxuICAgIGNvbnN0IG1heEEgPSBNYXRoLm1pbihpbm5lclcgKiAwLjQyLCBpbm5lckggKiAwLjQzKTtcbiAgICBjb25zdCBhID0gTWF0aC5tYXgoMzYsIG1heEEpO1xuICAgIGNvbnN0IGIgPSBhICogTWF0aC5zcXJ0KE1hdGgubWF4KDAuMSwgMSAtIGUgKiBlKSk7XG4gICAgY29uc3QgYyA9IGEgKiBlOyAvLyBmb2NhbCBvZmZzZXRcblxuICAgIC8vIENlbnRlciB0aGUgZWxsaXBzZSBuaWNlbHkgaW5zaWRlIGlubmVyIHJlY3RcbiAgICBjb25zdCBjZW50ZXJYID0gaW5uZXJYICsgaW5uZXJXICogMC41NDtcbiAgICBjb25zdCBjZW50ZXJZID0gaW5uZXJZICsgaW5uZXJIICogMC40OTtcblxuICAgIC8vIEhvc3Qgc2l0cyBhdCByaWdodCBmb2N1cyAoK2MpIHNvIHBlcmlhcHNpcyBpcyB0byB0aGUgcmlnaHQsIGFwb2Fwc2lzIHRvIHRoZSBsZWZ0XG4gICAgY29uc3QgaG9zdFggPSBjZW50ZXJYICsgYztcbiAgICBjb25zdCBob3N0WSA9IGNlbnRlclk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHJlY3QueCArIDIsIHJlY3QueSArIGhlYWRlckgsIHJlY3QudyAtIDQsIHJlY3QuaCAtIGhlYWRlckggLSAyLCAxMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIDEuIERhc2hlZCBjaXJjdWxhciByZWZlcmVuY2Ugb3JiaXQgKGUgPSAwKSBjZW50ZXJlZCBvbiBob3N0XG4gICAgaWYgKGUgPiAwLjAwOCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGhvc3RYLCBob3N0WSwgYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBUcnVlIGVsbGlwdGljYWwgb3JiaXQgcGF0aFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGNlbnRlclgsIGNlbnRlclksIGEsIGIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNb29uIHBvc2l0aW9uIGluIG9yYml0YWwgcGxhbmUgKHRydWUgYW5vbWFseSBudSwgY291bnRlci1jbG9ja3dpc2Ugb24gc2NyZWVuIC0+IC1zaW4pXG4gICAgY29uc3QgclB4ID0gYSAqIHNuYXBzaG90LnJhZGl1c05vcm07XG4gICAgY29uc3QgbnUgPSBzbmFwc2hvdC50cnVlQW5vbWFseVJhZDtcbiAgICBjb25zdCBtb29uWCA9IGhvc3RYICsgclB4ICogTWF0aC5jb3MobnUpO1xuICAgIGNvbnN0IG1vb25ZID0gaG9zdFkgLSByUHggKiBNYXRoLnNpbihudSk7XG5cbiAgICAvLyAzLiBLZXBsZXIncyAybmQgTGF3IGVxdWFsLWFyZWEgc3dlZXAgd2VkZ2UgKHRyYWlsaW5nIGJlaGluZCBjdXJyZW50IHBvc2l0aW9uKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGhvc3RYLCBob3N0WSk7XG4gICAgY29uc3Qgc3dlZXBTdGVwcyA9IDEyO1xuICAgIGNvbnN0IGR0TWVhbiA9IDAuMjg7IC8vIGVxdWFsIHRpbWUgc2xpY2UgaW4gbWVhbiBhbm9tYWx5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3dlZXBTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBtU2FtcGxlID0gc25hcHNob3QubWVhbkFub21hbHlSYWQgLSAoZHRNZWFuICogKHN3ZWVwU3RlcHMgLSBpKSkgLyBzd2VlcFN0ZXBzO1xuICAgICAgLy8gQXBwcm94aW1hdGUgRSBxdWlja2x5XG4gICAgICBjb25zdCBtTm9ybSA9ICgobVNhbXBsZSAlICgyICogTWF0aC5QSSkpICsgMiAqIE1hdGguUEkpICUgKDIgKiBNYXRoLlBJKTtcbiAgICAgIGxldCBlU2FtcGxlID0gbU5vcm0gKyBlICogTWF0aC5zaW4obU5vcm0pO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIHtcbiAgICAgICAgZVNhbXBsZSAtPSAoZVNhbXBsZSAtIGUgKiBNYXRoLnNpbihlU2FtcGxlKSAtIG1Ob3JtKSAvICgxIC0gZSAqIE1hdGguY29zKGVTYW1wbGUpKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJTYW1wbGUgPSBhICogKDEgLSBlICogTWF0aC5jb3MoZVNhbXBsZSkpO1xuICAgICAgY29uc3QgbnVTYW1wbGUgPSBNYXRoLmF0YW4yKFxuICAgICAgICAoTWF0aC5zcXJ0KDEgLSBlICogZSkgKiBNYXRoLnNpbihlU2FtcGxlKSkgLyAoMSAtIGUgKiBNYXRoLmNvcyhlU2FtcGxlKSksXG4gICAgICAgIChNYXRoLmNvcyhlU2FtcGxlKSAtIGUpIC8gKDEgLSBlICogTWF0aC5jb3MoZVNhbXBsZSkpLFxuICAgICAgKTtcbiAgICAgIGN0eC5saW5lVG8oaG9zdFggKyByU2FtcGxlICogTWF0aC5jb3MobnVTYW1wbGUpLCBob3N0WSAtIHJTYW1wbGUgKiBNYXRoLnNpbihudVNhbXBsZSkpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gNC4gUGVyaWFwc2lzIC8gQXBvYXBzaXMgbWFya2VycyB3aGVuIGVjY2VudHJpY1xuICAgIGlmIChlID4gMC4wMikge1xuICAgICAgY29uc3QgcGVyaVggPSBjZW50ZXJYICsgYTtcbiAgICAgIGNvbnN0IGFwb1ggPSBjZW50ZXJYIC0gYTtcbiAgICAgIGN0eC5mb250ID0gYDYwMCAke3RoaXMubGF5b3V0LmlzQ29tcGFjdCA/IDkgOiAxMH1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcblxuICAgICAgLy8gUGVyaWFwc2lzIGRvdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGVyaVgsIGNlbnRlclksIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBpZiAoIXRoaXMubGF5b3V0LmlzQ29tcGFjdCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjg1KSc7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnRkFTVEVTVCcsIHBlcmlYLCBjZW50ZXJZICsgMTQpO1xuICAgICAgfVxuXG4gICAgICAvLyBBcG9hcHNpcyBkb3RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGFwb1gsIGNlbnRlclksIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBpZiAoIXRoaXMubGF5b3V0LmlzQ29tcGFjdCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44KSc7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnU0xPV0VTVCcsIGFwb1gsIGNlbnRlclkgKyAxNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gTGluZSBvZiBzaWdodCBmcm9tIE1vb24gdG8gSG9zdFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obW9vblgsIG1vb25ZKTtcbiAgICBjdHgubGluZVRvKGhvc3RYLCBob3N0WSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA2LiBIb3N0IHNwcml0ZSAoRWFydGggLyBSZWQgRHdhcmYgLyBHYXMgR2lhbnQpXG4gICAgY29uc3QgaG9zdFJhZGl1cyA9IE1hdGgubWF4KDE1LCBNYXRoLm1pbigyOCwgYSAqIDAuMjIpKTtcbiAgICBjb25zdCBob3N0R2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGhvc3RYLFxuICAgICAgaG9zdFksXG4gICAgICBob3N0UmFkaXVzICogMC42LFxuICAgICAgaG9zdFgsXG4gICAgICBob3N0WSxcbiAgICAgIGhvc3RSYWRpdXMgKiAxLjksXG4gICAgKTtcbiAgICBob3N0R2xvdy5hZGRDb2xvclN0b3AoMCwgYCR7cHJlc2V0LmFjY2VudENvbG9yfTQ0YCk7XG4gICAgaG9zdEdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhvc3RHbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGhvc3RYLCBob3N0WSwgaG9zdFJhZGl1cyAqIDEuOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjb25zdCBob3N0SW1nID0gYXNzZXRzLnNwcml0ZXNbcHJlc2V0Lmhvc3RTcHJpdGVdO1xuICAgIGlmIChob3N0SW1nICYmIGhvc3RJbWcuY29tcGxldGUgJiYgaG9zdEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICBob3N0SW1nLFxuICAgICAgICBob3N0WCAtIGhvc3RSYWRpdXMsXG4gICAgICAgIGhvc3RZIC0gaG9zdFJhZGl1cyxcbiAgICAgICAgaG9zdFJhZGl1cyAqIDIsXG4gICAgICAgIGhvc3RSYWRpdXMgKiAyLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHByZXNldC5hY2NlbnRDb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaG9zdFgsIGhvc3RZLCBob3N0UmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEhvc3QgbGFiZWxcbiAgICBjdHguZm9udCA9IGA2MDAgJHt0aGlzLmxheW91dC5pc0NvbXBhY3QgPyA5IDogMTF9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyNiwgMjM4LCAyNTUsIDAuODUpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KHByZXNldC5ob3N0TmFtZSwgaG9zdFgsIGhvc3RZICsgaG9zdFJhZGl1cyArIDEyKTtcblxuICAgIC8vIDcuIE9yYml0aW5nIE1vb24gLyBFeG9wbGFuZXQgKyBTdGVhZHkgU3BpbiBGYWNlIEFycm93XG4gICAgY29uc3QgbW9vblIgPSBNYXRoLm1heCg5LCBNYXRoLm1pbigxNSwgYSAqIDAuMTIpKTtcbiAgICBjb25zdCBkaXNjSW1nID0gYXNzZXRzLnNwcml0ZXNbcHJlc2V0LmRpc2NTcHJpdGVdO1xuICAgIGlmIChkaXNjSW1nICYmIGRpc2NJbWcuY29tcGxldGUgJiYgZGlzY0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKGRpc2NJbWcsIG1vb25YIC0gbW9vblIsIG1vb25ZIC0gbW9vblIsIG1vb25SICogMiwgbW9vblIgKiAyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobW9vblgsIG1vb25ZLCBtb29uUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTdGVhZHkgc3BpbiBhcnJvdzogcG9pbnRzIGlud2FyZCB0b3dhcmQgaG9zdCBhdCBwZXJpYXBzaXMgKGFuZ2xlIFBJKSwgcm90YXRpbmcgYXQgQ09OU1RBTlQgcmF0ZSBNIVxuICAgIC8vIEluIGNhbnZhcyBjb29yZGluYXRlcyAoWSBkb3duKSwgYW5nbGUgdG93YXJkIGhvc3QgYXQgcGVyaWFwc2lzIGlzIFBJLCBhbmQgQ0NXIHJvdGF0aW9uIHN1YnRyYWN0cyBNXG4gICAgY29uc3Qgc3BpbkFuZ2xlID0gTWF0aC5QSSAtIHNuYXBzaG90Lm1lYW5Bbm9tYWx5UmFkO1xuICAgIGNvbnN0IGFycm93TGVuID0gbW9vblIgKyAxODtcbiAgICBjb25zdCBheCA9IG1vb25YICsgTWF0aC5jb3Moc3BpbkFuZ2xlKSAqIGFycm93TGVuO1xuICAgIGNvbnN0IGF5ID0gbW9vblkgKyBNYXRoLnNpbihzcGluQW5nbGUpICogYXJyb3dMZW47XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhtb29uWCwgbW9vblkpO1xuICAgIGN0eC5saW5lVG8oYXgsIGF5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBcnJvd2hlYWRcbiAgICBjb25zdCBoZWFkTGVuID0gNjtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGF4LCBheSk7XG4gICAgY3R4LmxpbmVUbyhcbiAgICAgIGF4IC0gaGVhZExlbiAqIE1hdGguY29zKHNwaW5BbmdsZSAtIDAuNDUpLFxuICAgICAgYXkgLSBoZWFkTGVuICogTWF0aC5zaW4oc3BpbkFuZ2xlIC0gMC40NSksXG4gICAgKTtcbiAgICBjdHgubGluZVRvKFxuICAgICAgYXggLSBoZWFkTGVuICogTWF0aC5jb3Moc3BpbkFuZ2xlICsgMC40NSksXG4gICAgICBheSAtIGhlYWRMZW4gKiBNYXRoLnNpbihzcGluQW5nbGUgKyAwLjQ1KSxcbiAgICApO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gOC4gTWluaSBTaWRlLU9uIEF4aWFsIFRpbHQgSW5zZXQgKGJvdHRvbS1sZWZ0IG9mIG9yYml0YWwgcGFuZWwpXG4gICAgaWYgKHJlY3QuaCA+IDE0MCAmJiByZWN0LncgPiAyMjApIHtcbiAgICAgIHRoaXMuZHJhd0F4aWFsVGlsdEluc2V0KGN0eCwgcmVjdCwgc3RhdGUsIHNuYXBzaG90LCBwcmVzZXQucmltR2xvd0xhdENvbG9yKTtcbiAgICB9XG5cbiAgICAvLyBMZWdlbmQgcGlsbCB0b3AtbGVmdCBpbnNpZGUgb3JiaXRhbCBwYW5lbFxuICAgIGlmICghdGhpcy5sYXlvdXQuaXNDb21wYWN0KSB7XG4gICAgICBjdHguZm9udCA9ICc1MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdTI1QjIgU3RlYWR5IFNwaW4gRmFjZScsIHJlY3QueCArIDE0LCByZWN0LnkgKyBoZWFkZXJIICsgMTQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwMywgMjMyLCAyNDksIDAuODUpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnLS0tIExpbmUgb2YgU2lnaHQnLCByZWN0LnggKyAxNCwgcmVjdC55ICsgaGVhZGVySCArIDI4KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXhpYWxUaWx0SW5zZXQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcmVjdDogUGFuZWxSZWN0LFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBzbmFwc2hvdDogT3JiaXRhbFNuYXBzaG90LFxuICAgIGxhdENvbG9yOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJveFcgPSB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyA4NiA6IDExMjtcbiAgICBjb25zdCBib3hIID0gdGhpcy5sYXlvdXQuaXNDb21wYWN0ID8gNTggOiA3MjtcbiAgICBjb25zdCBieCA9IHJlY3QueCArIDEwO1xuICAgIGNvbnN0IGJ5ID0gcmVjdC55ICsgcmVjdC5oIC0gYm94SCAtIDEwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChieCwgYnksIGJveFcsIGJveEgsIDgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAxMiwgMjYsIDAuODIpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2NywgMTM5LCAyNTAsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9IGA2MDAgJHt0aGlzLmxheW91dC5pc0NvbXBhY3QgPyA4IDogOX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gbGF0Q29sb3I7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoYFNJREUgVklFVyBcdTIwMjIgJHtzdGF0ZS5heGlhbFRpbHREZWcudG9GaXhlZCgxKX1cdTAwQjBgLCBieCArIDcsIGJ5ICsgMTEpO1xuXG4gICAgLy8gRHJhdyBzbWFsbCBzcGhlcmUgd2l0aCB0aWx0ZWQgcm90YXRpb25hbCBheGlzIGxlYW5pbmcgdG93YXJkL2F3YXkgZnJvbSBvYnNlcnZlciBvbiBsZWZ0XG4gICAgY29uc3Qgc3ggPSBieCArIGJveFcgKiAwLjUyO1xuICAgIGNvbnN0IHN5ID0gYnkgKyBib3hIICogMC42O1xuICAgIGNvbnN0IHNyID0gdGhpcy5sYXlvdXQuaXNDb21wYWN0ID8gMTEgOiAxNDtcblxuICAgIC8vIEhvcml6b250YWwgc2lnaHRsaW5lIGZyb20gaG9zdCBvbiBsZWZ0XG4gICAgY3R4LnNldExpbmVEYXNoKFsyLCAyXSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC40NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGJ4ICsgOCwgc3kpO1xuICAgIGN0eC5saW5lVG8oc3ggLSBzciAtIDIsIHN5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFNtYWxsIG1vb24gY2lyY2xlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhiJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIHNyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBUaWx0ZWQgc3BpbiBheGlzIHJvZCAobGVhbnMgbGVmdC9yaWdodCB2aXN1YWxseSBhcyBsYXRpdHVkZSBsaWJyYXRpb24gbm9kcylcbiAgICBjb25zdCB2aXN1YWxUaWx0UmFkID0gKHNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyAqIE1hdGguUEkpIC8gMTgwICogMS44O1xuICAgIGNvbnN0IHJvZExlbiA9IHNyICsgODtcbiAgICBjb25zdCBueCA9IE1hdGguc2luKHZpc3VhbFRpbHRSYWQpICogcm9kTGVuO1xuICAgIGNvbnN0IG55ID0gLU1hdGguY29zKHZpc3VhbFRpbHRSYWQpICogcm9kTGVuO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbGF0Q29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzeCAtIG54LCBzeSAtIG55KTtcbiAgICBjdHgubGluZVRvKHN4ICsgbngsIHN5ICsgbnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE4gLyBTIHRpbnkgbWFya2Vyc1xuICAgIGN0eC5mb250ID0gJzcwMCA4cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTJlOGYwJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdOJywgc3ggKyBueCAqIDEuMjUsIHN5ICsgbnkgKiAxLjI1ICsgMyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rpc2NQYW5lbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgc25hcHNob3Q6IE9yYml0YWxTbmFwc2hvdCxcbiAgICBwcm9qZWN0ZWRGZWF0dXJlczogUHJvamVjdGVkRmVhdHVyZVtdLFxuICAgIGFzc2V0czogTG9hZGVkQXNzZXRzLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5sYXlvdXQuZGlzY1BhbmVsO1xuICAgIGNvbnN0IHsgY3gsIGN5LCByYWRpdXMgfSA9IHRoaXMubGF5b3V0LmRpc2M7XG4gICAgY29uc3QgcHJlc2V0ID0gV09STERfUFJFU0VUU1tzdGF0ZS53b3JsZElkXTtcblxuICAgIGNvbnN0IGxvblNpZ24gPSBzbmFwc2hvdC5saWJyYXRpb25Mb25EZWcgPj0gMCA/ICcrJyA6ICcnO1xuICAgIGNvbnN0IGxhdFNpZ24gPSBzbmFwc2hvdC5saWJyYXRpb25MYXREZWcgPj0gMCA/ICcrJyA6ICcnO1xuICAgIGNvbnN0IHRlbGVtZXRyeSA9IGBMT04gJHtsb25TaWdufSR7c25hcHNob3QubGlicmF0aW9uTG9uRGVnLnRvRml4ZWQoMSl9XHUwMEIwICBcdTIwMjIgIExBVCAke2xhdFNpZ259JHtzbmFwc2hvdC5saWJyYXRpb25MYXREZWcudG9GaXhlZCgxKX1cdTAwQjBgO1xuXG4gICAgY29uc3QgZGlzY1RpdGxlID0gdGhpcy5sYXlvdXQuaXNDb21wYWN0XG4gICAgICA/IFwiT0JTRVJWRVInUyBWSUVXXCJcbiAgICAgIDogYE9CU0VSVkVSJ1MgVklFVyBcdTIwMTQgJHtwcmVzZXQubmFtZS50b1VwcGVyQ2FzZSgpfWA7XG5cbiAgICB0aGlzLmRyYXdQYW5lbEZyYW1lKFxuICAgICAgY3R4LFxuICAgICAgcmVjdCxcbiAgICAgIGRpc2NUaXRsZSxcbiAgICAgIHRlbGVtZXRyeSxcbiAgICAgIHByZXNldC5hY2NlbnRDb2xvcixcbiAgICApO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIFN1YnRsZSBvdXRlciBhdG1vc3BoZXJpYyAvIG9ic2VydmF0b3J5IGhhbG9cbiAgICBjb25zdCBvdXRlckdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByYWRpdXMgKiAwLjkyLCBjeCwgY3ksIHJhZGl1cyAqIDEuMjQpO1xuICAgIG91dGVyR2xvdy5hZGRDb2xvclN0b3AoMCwgYCR7cHJlc2V0LmFjY2VudENvbG9yfTI4YCk7XG4gICAgb3V0ZXJHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBvdXRlckdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgKiAxLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDIuIEdsb3dpbmcgTGlicmF0aW9uIFJpbSBBcmNzIChFYXN0LCBXZXN0LCBOb3J0aCwgU291dGgpXG4gICAgdGhpcy5kcmF3TGlicmF0aW9uUmltQXJjcyhjdHgsIGN4LCBjeSwgcmFkaXVzLCBzbmFwc2hvdCwgcHJlc2V0LnJpbUdsb3dMb25Db2xvciwgcHJlc2V0LnJpbUdsb3dMYXRDb2xvcik7XG5cbiAgICAvLyAzLiBDbGlwcGVkIHNwaGVyaWNhbCBkaXNjIHdpdGggbGlicmF0aW9uLXNoaWZ0ZWQgcmFzdGVyIHRleHR1cmUgKyBjdXJ2ZWQgc2VsZW5vZ3JhcGhpYyBncmlkXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIGZpbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHJhZGl1cywgY3kgLSByYWRpdXMsIHJhZGl1cyAqIDIsIHJhZGl1cyAqIDIpO1xuXG4gICAgLy8gU2hpZnQgdGhlIGRpc2MgdGV4dHVyZSBzbW9vdGhseSB0byB2aXN1YWxpemUgcm9ja2luZyBpbiBsb25naXR1ZGUgJiBsYXRpdHVkZSFcbiAgICAvLyBTY2FsZSBzbGlnaHRseSBsYXJnZXIgKDEuMTh4KSBzbyBzaGlmdGluZyByZXZlYWxzIGNsZWFuIHN1cmZhY2UgYWxsIHRoZSB3YXkgdG8gdGhlIGxpbWJcbiAgICBjb25zdCBzaGlmdFggPSAtTWF0aC5zaW4oKHNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZyAqIE1hdGguUEkpIC8gMTgwKSAqIHJhZGl1cyAqIDAuNjI7XG4gICAgY29uc3Qgc2hpZnRZID0gTWF0aC5zaW4oKHNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyAqIE1hdGguUEkpIC8gMTgwKSAqIHJhZGl1cyAqIDAuNjI7XG4gICAgY29uc3QgdGV4U2NhbGUgPSAxLjE2ICsgKHN0YXRlLm9wdGljc1RpZXIgLSAxKSAqIDAuMDE1O1xuICAgIGNvbnN0IGRyYXdSID0gcmFkaXVzICogdGV4U2NhbGU7XG5cbiAgICBjb25zdCBkaXNjSW1nID0gYXNzZXRzLnNwcml0ZXNbcHJlc2V0LmRpc2NTcHJpdGVdO1xuICAgIGlmIChkaXNjSW1nICYmIGRpc2NJbWcuY29tcGxldGUgJiYgZGlzY0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKGRpc2NJbWcsIGN4IC0gZHJhd1IgKyBzaGlmdFgsIGN5IC0gZHJhd1IgKyBzaGlmdFksIGRyYXdSICogMiwgZHJhd1IgKiAyKTtcbiAgICB9XG5cbiAgICAvLyBDdXJ2ZWQgbGF0aXR1ZGUvbG9uZ2l0dWRlIGdyaWQgbGluZXMgcHJvamVjdGVkIG9ydGhvZ3JhcGhpY2FsbHkgc28gM0Qgc3BoZXJpY2FsIHdvYmJsZSBpcyB1bm1pc3Rha2FibGVcbiAgICB0aGlzLmRyYXdTcGhlcmljYWxHcmlkKGN0eCwgY3gsIGN5LCByYWRpdXMsIHNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZywgc25hcHNob3QubGlicmF0aW9uTGF0RGVnKTtcblxuICAgIC8vIFNwaGVyaWNhbCBsaW1iIHNoYWRpbmcgKGdlbnRsZSAzRCBkZXB0aClcbiAgICBjb25zdCBzaGFkZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBjeCAtIHJhZGl1cyAqIDAuMTQsXG4gICAgICBjeSAtIHJhZGl1cyAqIDAuMTQsXG4gICAgICByYWRpdXMgKiAwLjQ1LFxuICAgICAgY3gsXG4gICAgICBjeSxcbiAgICAgIHJhZGl1cyAqIDEuMDMsXG4gICAgKTtcbiAgICBzaGFkZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDQpJyk7XG4gICAgc2hhZGVHcmFkLmFkZENvbG9yU3RvcCgwLjc2LCAncmdiYSgxMCwgMTgsIDM2LCAwLjEyKScpO1xuICAgIHNoYWRlR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMywgOCwgMjAsIDAuNjIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNoYWRlR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdWJ0bGUgaW5uZXIgcmltIGhpZ2hsaWdodCB3aGVyZSBsaWJyYXRpb24gaXMgYWN0aXZlbHkgZXhwb3NpbmcgbmV3IHRlcnJhaW5cbiAgICB0aGlzLmRyYXdJbm5lckxpYnJhdGlvbkhpZ2hsaWdodChjdHgsIGN4LCBjeSwgcmFkaXVzLCBzbmFwc2hvdCwgcHJlc2V0LnJpbUdsb3dMb25Db2xvciwgcHJlc2V0LnJpbUdsb3dMYXRDb2xvcik7XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBlbmQgY2lyY3VsYXIgZGlzYyBjbGlwXG5cbiAgICAvLyBDcmlzcCBkaXNjIG91dGxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDQuIENhcmRpbmFsIGxpbWIgbGFiZWxzIChOIC8gUyAvIEUgLyBXKVxuICAgIHRoaXMuZHJhd0NhcmRpbmFsTGFiZWxzKGN0eCwgY3gsIGN5LCByYWRpdXMsIHNuYXBzaG90KTtcblxuICAgIC8vIDUuIFByb2plY3RlZCBIaWRkZW4gUmltIENyYXRlcnMgJiBGZWF0dXJlc1xuICAgIGZvciAoY29uc3QgcGYgb2YgcHJvamVjdGVkRmVhdHVyZXMpIHtcbiAgICAgIHBmLnNjcmVlblggPSBjeCArIHBmLm54ICogcmFkaXVzO1xuICAgICAgcGYuc2NyZWVuWSA9IGN5ICsgcGYubnkgKiByYWRpdXM7XG4gICAgICB0aGlzLmRyYXdGZWF0dXJlTWFya2VyKGN0eCwgcGYsIHN0YXRlLCBjeCwgY3ksIHJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gNi4gRGlzY292ZXJ5IGNlbGVicmF0aW9uIHB1bHNlXG4gICAgaWYgKHN0YXRlLmRpc2NvdmVyeVB1bHNlICYmIHN0YXRlLmRpc2NvdmVyeVB1bHNlLnRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcCA9IDEgLSBzdGF0ZS5kaXNjb3ZlcnlQdWxzZS50aW1lciAvIDEuMTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBzdGF0ZS5kaXNjb3ZlcnlQdWxzZS5ueCAqIHJhZGl1cztcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBzdGF0ZS5kaXNjb3ZlcnlQdWxzZS5ueSAqIHJhZGl1cztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1MiwgMjExLCAxNTMsICR7KDEgLSBwKS50b0ZpeGVkKDIpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMgKiAoMSAtIHAgKiAwLjYpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDEwICsgcCAqIDQ2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDcuIFRlbGVzY29wZSBUcmFja2luZyBSZXRpY2xlIChcIktlZXAgSW5zdHJ1bWVudHMgQ2VudGVyZWRcIilcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZHJhd1RyYWNraW5nUmV0aWNsZShjdHgsIHN0YXRlLCBjeCwgY3ksIHJhZGl1cywgYXNzZXRzLnNwcml0ZXNbcHJlc2V0LmRpc2NTcHJpdGVdLCBzbmFwc2hvdCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpYnJhdGlvblJpbUFyY3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIHNuYXBzaG90OiBPcmJpdGFsU25hcHNob3QsXG4gICAgbG9uQ29sb3I6IHN0cmluZyxcbiAgICBsYXRDb2xvcjogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkcmF3QXJjID0gKFxuICAgICAgY2VudGVyQW5nbGU6IG51bWJlcixcbiAgICAgIGludGVuc2l0eTogbnVtYmVyLFxuICAgICAgY29sb3I6IHN0cmluZyxcbiAgICAgIHNwYW5SYWQ6IG51bWJlcixcbiAgICApID0+IHtcbiAgICAgIGlmIChpbnRlbnNpdHkgPD0gMC4wNCkgcmV0dXJuO1xuICAgICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKDEsIGludGVuc2l0eSk7XG4gICAgICBjb25zdCBhcmNSID0gcmFkaXVzICsgNiArIGNsYW1wZWQgKiA0O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgICAvLyBTb2Z0IG91dGVyIGdsb3cgc3Ryb2tlXG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjI4ICogY2xhbXBlZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMCArIGNsYW1wZWQgKiA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIGFyY1IsIGNlbnRlckFuZ2xlIC0gc3BhblJhZCAqIDAuNSwgY2VudGVyQW5nbGUgKyBzcGFuUmFkICogMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ3Jpc3AgbHVtaW5vdXMgY29yZSBhcmNcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNSArIDAuNSAqIGNsYW1wZWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42ICsgY2xhbXBlZCAqIDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBhcmNSLCBjZW50ZXJBbmdsZSAtIHNwYW5SYWQgKiAwLjUsIGNlbnRlckFuZ2xlICsgc3BhblJhZCAqIDAuNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG5cbiAgICAvLyBFYXN0ICgrbG9uIC0+IHJpZ2h0ID0gMCByYWQpLCBXZXN0ICgtbG9uIC0+IGxlZnQgPSBQSSByYWQpXG4gICAgY29uc3QgZWFzdEludGVuc2l0eSA9IE1hdGgubWF4KDAsIHNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZyAvIDEwKTtcbiAgICBjb25zdCB3ZXN0SW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgLXNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZyAvIDEwKTtcbiAgICAvLyBOb3J0aCAoK2xhdCAtPiB0b3AgPSAtUEkvMiksIFNvdXRoICgtbGF0IC0+IGJvdHRvbSA9ICtQSS8yKVxuICAgIGNvbnN0IG5vcnRoSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgc25hcHNob3QubGlicmF0aW9uTGF0RGVnIC8gMTApO1xuICAgIGNvbnN0IHNvdXRoSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgLXNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyAvIDEwKTtcblxuICAgIGRyYXdBcmMoMCwgZWFzdEludGVuc2l0eSwgbG9uQ29sb3IsIDEuMDUpO1xuICAgIGRyYXdBcmMoTWF0aC5QSSwgd2VzdEludGVuc2l0eSwgbG9uQ29sb3IsIDEuMDUpO1xuICAgIGRyYXdBcmMoLU1hdGguUEkgKiAwLjUsIG5vcnRoSW50ZW5zaXR5LCBsYXRDb2xvciwgMS4wNSk7XG4gICAgZHJhd0FyYyhNYXRoLlBJICogMC41LCBzb3V0aEludGVuc2l0eSwgbGF0Q29sb3IsIDEuMDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SW5uZXJMaWJyYXRpb25IaWdobGlnaHQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIHNuYXBzaG90OiBPcmJpdGFsU25hcHNob3QsXG4gICAgbG9uQ29sb3I6IHN0cmluZyxcbiAgICBsYXRDb2xvcjogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkcmF3Q3Jlc2NlbnQgPSAoYW5nbGU6IG51bWJlciwgc3RyZW5ndGg6IG51bWJlciwgY29sb3I6IHN0cmluZykgPT4ge1xuICAgICAgaWYgKHN0cmVuZ3RoIDwgMC4wNikgcmV0dXJuO1xuICAgICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKDEsIHN0cmVuZ3RoKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBjbGFtcGVkICogMC4yNjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDYgKyBjbGFtcGVkICogMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzIC0gMiwgYW5nbGUgLSAwLjY1LCBhbmdsZSArIDAuNjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9O1xuXG4gICAgZHJhd0NyZXNjZW50KDAsIE1hdGgubWF4KDAsIHNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZyAvIDEyKSwgbG9uQ29sb3IpO1xuICAgIGRyYXdDcmVzY2VudChNYXRoLlBJLCBNYXRoLm1heCgwLCAtc25hcHNob3QubGlicmF0aW9uTG9uRGVnIC8gMTIpLCBsb25Db2xvcik7XG4gICAgZHJhd0NyZXNjZW50KC1NYXRoLlBJICogMC41LCBNYXRoLm1heCgwLCBzbmFwc2hvdC5saWJyYXRpb25MYXREZWcgLyAxMiksIGxhdENvbG9yKTtcbiAgICBkcmF3Q3Jlc2NlbnQoTWF0aC5QSSAqIDAuNSwgTWF0aC5tYXgoMCwgLXNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyAvIDEyKSwgbGF0Q29sb3IpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BoZXJpY2FsR3JpZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgbG9uMERlZzogbnVtYmVyLFxuICAgIGxhdDBEZWc6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbG9uMCA9IChsb24wRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgbGF0MCA9IChsYXQwRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgY29zTGF0MCA9IE1hdGguY29zKGxhdDApO1xuICAgIGNvbnN0IHNpbkxhdDAgPSBNYXRoLnNpbihsYXQwKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAyMTAsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAwLjg1O1xuXG4gICAgLy8gTWVyaWRpYW5zIGV2ZXJ5IDMwIGRlZ1xuICAgIGZvciAobGV0IGxvbkRlZyA9IC05MDsgbG9uRGVnIDw9IDkwOyBsb25EZWcgKz0gMzApIHtcbiAgICAgIGNvbnN0IGxvbiA9IChsb25EZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGRMb24gPSBsb24gLSBsb24wO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgbGV0IHN0YXJ0ZWQgPSBmYWxzZTtcbiAgICAgIGZvciAobGV0IGxhdERlZyA9IC04ODsgbGF0RGVnIDw9IDg4OyBsYXREZWcgKz0gOCkge1xuICAgICAgICBjb25zdCBsYXQgPSAobGF0RGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICAgIGNvbnN0IG56ID0gc2luTGF0MCAqIE1hdGguc2luKGxhdCkgKyBjb3NMYXQwICogTWF0aC5jb3MobGF0KSAqIE1hdGguY29zKGRMb24pO1xuICAgICAgICBpZiAobnogPCAwKSB7XG4gICAgICAgICAgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG54ID0gTWF0aC5jb3MobGF0KSAqIE1hdGguc2luKGRMb24pO1xuICAgICAgICBjb25zdCBueSA9IC0oY29zTGF0MCAqIE1hdGguc2luKGxhdCkgLSBzaW5MYXQwICogTWF0aC5jb3MobGF0KSAqIE1hdGguY29zKGRMb24pKTtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIG54ICogcmFkaXVzO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgbnkgKiByYWRpdXM7XG4gICAgICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBQYXJhbGxlbHMgZXZlcnkgMzAgZGVnXG4gICAgZm9yIChsZXQgbGF0RGVnID0gLTYwOyBsYXREZWcgPD0gNjA7IGxhdERlZyArPSAzMCkge1xuICAgICAgY29uc3QgbGF0ID0gKGxhdERlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgbGV0IHN0YXJ0ZWQgPSBmYWxzZTtcbiAgICAgIGZvciAobGV0IGxvbkRlZyA9IC0xMDU7IGxvbkRlZyA8PSAxMDU7IGxvbkRlZyArPSA4KSB7XG4gICAgICAgIGNvbnN0IGxvbiA9IChsb25EZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgICAgY29uc3QgZExvbiA9IGxvbiAtIGxvbjA7XG4gICAgICAgIGNvbnN0IG56ID0gc2luTGF0MCAqIE1hdGguc2luKGxhdCkgKyBjb3NMYXQwICogTWF0aC5jb3MobGF0KSAqIE1hdGguY29zKGRMb24pO1xuICAgICAgICBpZiAobnogPCAwKSB7XG4gICAgICAgICAgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG54ID0gTWF0aC5jb3MobGF0KSAqIE1hdGguc2luKGRMb24pO1xuICAgICAgICBjb25zdCBueSA9IC0oY29zTGF0MCAqIE1hdGguc2luKGxhdCkgLSBzaW5MYXQwICogTWF0aC5jb3MobGF0KSAqIE1hdGguY29zKGRMb24pKTtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIG54ICogcmFkaXVzO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgbnkgKiByYWRpdXM7XG4gICAgICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZGluYWxMYWJlbHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIHNuYXBzaG90OiBPcmJpdGFsU25hcHNob3QsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9mZnNldCA9IHJhZGl1cyArICh0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAxNiA6IDIyKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke3RoaXMubGF5b3V0LmlzQ29tcGFjdCA/IDEwIDogMTJ9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcblxuICAgIGNvbnN0IGxhYmVscyA9IFtcbiAgICAgIHsgdGV4dDogJ04nLCB4OiBjeCwgeTogY3kgLSBvZmZzZXQsIGFjdGl2ZTogc25hcHNob3QubGlicmF0aW9uTGF0RGVnID4gMS41LCBjb2xvcjogJyNjNGI1ZmQnIH0sXG4gICAgICB7IHRleHQ6ICdTJywgeDogY3gsIHk6IGN5ICsgb2Zmc2V0LCBhY3RpdmU6IHNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyA8IC0xLjUsIGNvbG9yOiAnI2M0YjVmZCcgfSxcbiAgICAgIHsgdGV4dDogJ0UnLCB4OiBjeCArIG9mZnNldCwgeTogY3ksIGFjdGl2ZTogc25hcHNob3QubGlicmF0aW9uTG9uRGVnID4gMS41LCBjb2xvcjogJyM3ZGQzZmMnIH0sXG4gICAgICB7IHRleHQ6ICdXJywgeDogY3ggLSBvZmZzZXQsIHk6IGN5LCBhY3RpdmU6IHNuYXBzaG90LmxpYnJhdGlvbkxvbkRlZyA8IC0xLjUsIGNvbG9yOiAnIzdkZDNmYycgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBsIG9mIGxhYmVscykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGwuYWN0aXZlID8gbC5jb2xvciA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNiknO1xuICAgICAgY3R4LmZpbGxUZXh0KGwudGV4dCwgbC54LCBsLnkpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmVhdHVyZU1hcmtlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwZjogUHJvamVjdGVkRmVhdHVyZSxcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICAvLyBJZiBiZWhpbmQgdGhlIGxpbWIsIHNob3cgb25seSBhIHRpbnkgc3VidGxlIHJpbSB3aGlzcGVyIGlmIGl0J3MgYWxtb3N0IHBlZWtpbmcgb3ZlclxuICAgIGlmIChwZi5ueiA8PSAwLjA2NSkge1xuICAgICAgaWYgKHBmLm56ID4gLTAuMTQgJiYgIXBmLm5lZWRzT3B0aWNzVXBncmFkZSAmJiAhc3RhdGUuZGlzY292ZXJlZElkcy5oYXMocGYuZmVhdHVyZS5pZCkpIHtcbiAgICAgICAgY29uc3QgZWRnZUFuZ2xlID0gTWF0aC5hdGFuMihwZi5ueSwgcGYubngpO1xuICAgICAgICBjb25zdCBleCA9IGN4ICsgTWF0aC5jb3MoZWRnZUFuZ2xlKSAqIChyYWRpdXMgKyAyKTtcbiAgICAgICAgY29uc3QgZXkgPSBjeSArIE1hdGguc2luKGVkZ2VBbmdsZSkgKiAocmFkaXVzICsgMik7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMzUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGV4LCBleSwgMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGRpc2NvdmVyZWQgPSBzdGF0ZS5kaXNjb3ZlcmVkSWRzLmhhcyhwZi5mZWF0dXJlLmlkKTtcbiAgICBjb25zdCBpc1NjYW5uaW5nID0gc3RhdGUuc2Nhbm5pbmdGZWF0dXJlSWQgPT09IHBmLmZlYXR1cmUuaWQ7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkVGltZSAqIDQuMiArIHBmLmZlYXR1cmUubG9uRGVnKTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICBpZiAocGYubmVlZHNPcHRpY3NVcGdyYWRlKSB7XG4gICAgICAvLyBGYWludCBsb2NrZWQgbWljcm8tZmVhdHVyZSBpbmRpY2F0b3JcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuNTUpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGYuc2NyZWVuWCwgcGYuc2NyZWVuWSwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5mb250ID0gJzYwMCA5cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjE2LCAxODAsIDI1NCwgMC44NSknO1xuICAgICAgY3R4LnRleHRBbGlnbiA9IHBmLm54ID4gMCA/ICdyaWdodCcgOiAnbGVmdCc7XG4gICAgICBjb25zdCBseCA9IHBmLnNjcmVlblggKyAocGYubnggPiAwID8gLTEyIDogMTIpO1xuICAgICAgY3R4LmZpbGxUZXh0KGBPcHRpY3MgVCR7cGYuZmVhdHVyZS5taW5PcHRpY3NUaWVyfWAsIGx4LCBwZi5zY3JlZW5ZICsgMyk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VSID0gTWF0aC5tYXgoOCwgcGYuZmVhdHVyZS5yYWRpdXNOb3JtICogcmFkaXVzICogMC45KTtcbiAgICBjb25zdCBjb2xvciA9IGRpc2NvdmVyZWQgPyAnIzM0ZDM5OScgOiBpc1NjYW5uaW5nID8gJyMzOGJkZjgnIDogJyNmYmJmMjQnO1xuXG4gICAgLy8gT3V0ZXIgcHVsc2luZyBoYWxvIGZvciB1bmRpc2NvdmVyZWQgcmV2ZWFsZWQgY3JhdGVyc1xuICAgIGlmICghZGlzY292ZXJlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjI1ICsgMC40NSAqIHB1bHNlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBmLnNjcmVlblgsIHBmLnNjcmVlblksIGJhc2VSICsgNCArIHB1bHNlICogNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBNYWluIG1hcmtlciByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzU2Nhbm5pbmcgPyAyLjQgOiAxLjg7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRpc2NvdmVyZWQgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuMjIpJyA6ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC4xOCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBmLnNjcmVlblgsIHBmLnNjcmVlblksIGJhc2VSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgZG90IG9yIGNoZWNrbWFya1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBpZiAoZGlzY292ZXJlZCkge1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjcxMycsIHBmLnNjcmVlblgsIHBmLnNjcmVlblkgKyAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBmLnNjcmVlblgsIHBmLnNjcmVlblksIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBMYWJlbCBwaWxsIHBvc2l0aW9uZWQgaW53YXJkIHRvd2FyZCBkaXNjIGNlbnRlciBzbyBpdCBuZXZlciBjbGlwcyBvZmYgdGhlIGVkZ2VcbiAgICBjb25zdCBpbndhcmRYID0gcGYubnggPiAwLjE1ID8gLTEgOiBwZi5ueCA8IC0wLjE1ID8gMSA6IDA7XG4gICAgY29uc3QgaW53YXJkWSA9IHBmLm55ID4gMC41NSA/IC0xIDogcGYubnkgPCAtMC41NSA/IDEgOiAwO1xuICAgIGNvbnN0IGxhYmVsWCA9IHBmLnNjcmVlblggKyBpbndhcmRYICogKGJhc2VSICsgOCk7XG4gICAgY29uc3QgbGFiZWxZID0gcGYuc2NyZWVuWSArIGlud2FyZFkgKiAoYmFzZVIgKyAxMikgKyAoaW53YXJkWSA9PT0gMCA/IC1iYXNlUiAtIDggOiAwKTtcblxuICAgIGN0eC5mb250ID0gYDYwMCAke3RoaXMubGF5b3V0LmlzQ29tcGFjdCA/IDEwIDogMTF9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY29uc3QgbGFiZWxUZXh0ID0gZGlzY292ZXJlZCA/IHBmLmZlYXR1cmUubmFtZSA6IGAke3BmLmZlYXR1cmUubmFtZX0gXHUyNjA1YDtcbiAgICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbFRleHQpLndpZHRoO1xuICAgIGNvbnN0IGFsaWduID0gaW53YXJkWCA8IDAgPyAncmlnaHQnIDogaW53YXJkWCA+IDAgPyAnbGVmdCcgOiAnY2VudGVyJztcbiAgICBjdHgudGV4dEFsaWduID0gYWxpZ247XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgY29uc3QgcGlsbFggPVxuICAgICAgYWxpZ24gPT09ICdyaWdodCcgPyBsYWJlbFggLSB0ZXh0VyAtIDYgOiBhbGlnbiA9PT0gJ2xlZnQnID8gbGFiZWxYIC0gNiA6IGxhYmVsWCAtIHRleHRXICogMC41IC0gNjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTIsIDI2LCAwLjgyKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QocGlsbFgsIGxhYmVsWSAtIDksIHRleHRXICsgMTIsIDE4LCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGRpc2NvdmVyZWQgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuNDUpJyA6ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC41KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGRpc2NvdmVyZWQgPyAnI2E3ZjNkMCcgOiAnI2ZlZjA4YSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsVGV4dCwgbGFiZWxYLCBsYWJlbFkpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWNraW5nUmV0aWNsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGRpc2NJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsLFxuICAgIHNuYXBzaG90OiBPcmJpdGFsU25hcHNob3QsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJ4ID0gY3ggKyBzdGF0ZS5yZXRpY2xlWCAqIHJhZGl1cztcbiAgICBjb25zdCByeSA9IGN5ICsgc3RhdGUucmV0aWNsZVkgKiByYWRpdXM7XG4gICAgY29uc3QgcmV0aWNsZVIgPSB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAyMCA6IDI1O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIEhpZ2gtTWFnbmlmaWNhdGlvbiBPcHRpY2FsIExvdXBlIChUaWVyIDIgYW5kIFRpZXIgMylcbiAgICBpZiAoc3RhdGUub3B0aWNzVGllciA+PSAyICYmIGRpc2NJbWcgJiYgZGlzY0ltZy5jb21wbGV0ZSAmJiBkaXNjSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGRpc3ROb3JtID0gTWF0aC5oeXBvdChzdGF0ZS5yZXRpY2xlWCwgc3RhdGUucmV0aWNsZVkpO1xuICAgICAgaWYgKGRpc3ROb3JtIDwgMS4wMikge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocngsIHJ5LCByZXRpY2xlUiAtIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmNsaXAoKTtcblxuICAgICAgICBjb25zdCB6b29tID0gc3RhdGUub3B0aWNzVGllciA9PT0gMyA/IDIuMSA6IDEuNTU7XG4gICAgICAgIGNvbnN0IHNoaWZ0WCA9IC1NYXRoLnNpbigoc25hcHNob3QubGlicmF0aW9uTG9uRGVnICogTWF0aC5QSSkgLyAxODApICogcmFkaXVzICogMC42MjtcbiAgICAgICAgY29uc3Qgc2hpZnRZID0gTWF0aC5zaW4oKHNuYXBzaG90LmxpYnJhdGlvbkxhdERlZyAqIE1hdGguUEkpIC8gMTgwKSAqIHJhZGl1cyAqIDAuNjI7XG4gICAgICAgIGNvbnN0IGRyYXdSID0gcmFkaXVzICogMS4xNjtcblxuICAgICAgICBjdHgudHJhbnNsYXRlKHJ4LCByeSk7XG4gICAgICAgIGN0eC5zY2FsZSh6b29tLCB6b29tKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZSgtcngsIC1yeSk7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoZGlzY0ltZywgY3ggLSBkcmF3UiArIHNoaWZ0WCwgY3kgLSBkcmF3UiArIHNoaWZ0WSwgZHJhd1IgKiAyLCBkcmF3UiAqIDIpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAgIC8vIENyaXNwIGN5YW4gbGVucyByaW1cbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUub3B0aWNzVGllciA9PT0gMyA/ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuNzUpJyA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhyeCwgcnksIHJldGljbGVSIC0gMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgdGFyZ2V0aW5nIHJpbmdcbiAgICBjb25zdCBpc0xvY2tlZCA9IHN0YXRlLnNjYW5uaW5nRmVhdHVyZUlkICE9PSBudWxsO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTG9ja2VkID8gJyMzOGJkZjgnIDogJ3JnYmEoMjI2LCAyMzgsIDI1NSwgMC43OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0xvY2tlZCA/IDIgOiAxLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocngsIHJ5LCByZXRpY2xlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3NzaGFpciB0aWNrc1xuICAgIGNvbnN0IHRpY2tJbiA9IHJldGljbGVSIC0gNjtcbiAgICBjb25zdCB0aWNrT3V0ID0gcmV0aWNsZVIgKyA3O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJ4IC0gdGlja091dCwgcnkpO1xuICAgIGN0eC5saW5lVG8ocnggLSB0aWNrSW4sIHJ5KTtcbiAgICBjdHgubW92ZVRvKHJ4ICsgdGlja0luLCByeSk7XG4gICAgY3R4LmxpbmVUbyhyeCArIHRpY2tPdXQsIHJ5KTtcbiAgICBjdHgubW92ZVRvKHJ4LCByeSAtIHRpY2tPdXQpO1xuICAgIGN0eC5saW5lVG8ocngsIHJ5IC0gdGlja0luKTtcbiAgICBjdHgubW92ZVRvKHJ4LCByeSArIHRpY2tJbik7XG4gICAgY3R4LmxpbmVUbyhyeCwgcnkgKyB0aWNrT3V0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgcGlucG9pbnQgZG90XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTG9ja2VkID8gJyMzOGJkZjgnIDogJyNmOGZhZmMnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHJ4LCByeSwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENpcmN1bGFyIFNwZWN0cm9tZXRlciBTY2FuIFByb2dyZXNzIFJpbmdcbiAgICBpZiAoc3RhdGUuc2NhblByb2dyZXNzID4gMC4wMSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNjtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoXG4gICAgICAgIHJ4LFxuICAgICAgICByeSxcbiAgICAgICAgcmV0aWNsZVIgKyA1LFxuICAgICAgICAtTWF0aC5QSSAqIDAuNSxcbiAgICAgICAgLU1hdGguUEkgKiAwLjUgKyBNYXRoLlBJICogMiAqIE1hdGgubWluKDEsIHN0YXRlLnNjYW5Qcm9ncmVzcyksXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTY2FubmluZyBwZXJjZW50YWdlIGJhZGdlXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZlZTdiNyc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYFNDQU4gJHtNYXRoLnJvdW5kKHN0YXRlLnNjYW5Qcm9ncmVzcyAqIDEwMCl9JWAsIHJ4LCByeSArIHJldGljbGVSICsgMTgpO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMubGF5b3V0LmlzQ29tcGFjdCkge1xuICAgICAgLy8gU3VidGxlIHJldGljbGUgcHJvbXB0IHdoZW4gaWRsZVxuICAgICAgY3R4LmZvbnQgPSAnNjAwIDlweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjcpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgc3RhdGUub3B0aWNzVGllciA+PSAyID8gYE9QVElDUyAke3N0YXRlLm9wdGljc1RpZXIgPT09IDMgPyAnNFx1MDBENycgOiAnMlx1MDBENyd9YCA6ICdUUkFDS0VSJyxcbiAgICAgICAgcngsXG4gICAgICAgIHJ5ICsgcmV0aWNsZVIgKyAxNixcbiAgICAgICk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRfVEVSTVMsIE9QVElDU19USUVSUywgUklNX0ZFQVRVUkVTLCBXT1JMRF9PUkRFUiwgV09STERfUFJFU0VUUyB9IGZyb20gJy4uL2RhdGEvd29ybGRzJztcbmltcG9ydCB7IE9yYml0YWxTbmFwc2hvdCwgU2ltU3RhdGUsIFdvcmxkSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydE9ic2VydmF0aW9uOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFdvcmxkOiAod29ybGRJZDogV29ybGRJZCkgPT4gdm9pZDtcbiAgb25FY2NlbnRyaWNpdHlDaGFuZ2U6ICh2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRpbHRDaGFuZ2U6ICh2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB2b2lkO1xuICBvblNwZWVkQ2hhbmdlOiAoc3BlZWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TbmFwUHJlc2V0VmFsdWVzOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uT3Blbk1vZGFsOiAobW9kYWw6IFNpbVN0YXRlWydhY3RpdmVNb2RhbCddKSA9PiB2b2lkO1xuICBvbkNsb3NlTW9kYWw6ICgpID0+IHZvaWQ7XG4gIG9uVXBncmFkZU9wdGljczogKHRpZXI6IDIgfCAzKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQgXHUyMDE0IFRpZGFsIExvY2tpbmcgKDUwJSBWaXNpYmxlKScsXG4gICAgYm9keTogJ1JpZ2h0IG5vdyB0aGUgb3JiaXQgaXMgYSBwZXJmZWN0IGNpcmNsZSAoZSA9IDAuMDApIHdpdGggemVybyB0aWx0ICgwXHUwMEIwKS4gQmVjYXVzZSB0aGUgTW9vbiBzcGlucyBvbmNlIHBlciBvcmJpdCwgdGhlIGV4YWN0IHNhbWUgNTAlIGFsd2F5cyBmYWNlcyBFYXJ0aC4gVGFwIFwiTmV4dFwiIHRvIGFkZCBvcmJpdGFsIGVjY2VudHJpY2l0eSEnLFxuICAgIGFjdGlvbkhpbnQ6ICdQcmVzcyBOZXh0IHRvIGJlZ2luIGV4cGVyaW1lbnRpbmcnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDIgb2YgNCBcdTIwMTQgQWRkIE9yYml0YWwgRWNjZW50cmljaXR5JyxcbiAgICBib2R5OiAnRHJhZyB0aGUgT3JiaXRhbCBFY2NlbnRyaWNpdHkgc2xpZGVyIHVwIHRvIGF0IGxlYXN0IDAuMDU1IChFYXJ0aFx1MjAxOXMgTW9vbikuIFdhdGNoIHRoZSBNb29uIHNwZWVkIHVwIG5lYXIgRWFydGggYW5kIHNsb3cgZG93biBmYXIgYXdheVx1MjAxNHJvY2tpbmcgaXRzIEVhc3QgYW5kIFdlc3QgZWRnZXMgaW50byBnbG93aW5nIHZpZXchJyxcbiAgICBhY3Rpb25IaW50OiAnR29hbDogU2xpZGUgRWNjZW50cmljaXR5IFx1MjI2NSAwLjA1MCAob3IgdGFwIFwiUmVhbCBNb29uXCIgYnV0dG9uKScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1N0ZXAgMyBvZiA0IFx1MjAxNCBBZGQgQXhpYWwgVGlsdCAoUmVhY2ggNTklISknLFxuICAgIGJvZHk6ICdOb3cgZHJhZyBBeGlhbCBUaWx0IHVwIHRvIGF0IGxlYXN0IDYuNVx1MDBCMCAoTW9vblx1MjAxOXMgNi43XHUwMEIwIHRpbHQpLiBUaGUgTm9ydGggYW5kIFNvdXRoIHBvbGVzIG5vZCB0b3dhcmQgRWFydGgsIHB1c2hpbmcgVG90YWwgVmlzaWJsZSBTdXJmYWNlIHVwIHRvIH41OSUhJyxcbiAgICBhY3Rpb25IaW50OiAnR29hbDogU2xpZGUgQXhpYWwgVGlsdCBcdTIyNjUgNi4wXHUwMEIwJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQgXHUyMDE0IFRyYWNrICYgU2NhbiBhIEhpZGRlbiBSaW0gQ3JhdGVyJyxcbiAgICBib2R5OiAnTW92ZSB5b3VyIFRlbGVzY29wZSBSZXRpY2xlIChkcmFnIG9uIHRoZSBNb29uLCB0YXAgYSBnbG93aW5nIGFtYmVyIGNyYXRlciwgb3IgdXNlIFdBU0QvQXJyb3dzKSBhbmQga2VlcCBpdCBjZW50ZXJlZCBvbiBhIHJldmVhbGVkIHJpbSBjcmF0ZXIgdW50aWwgdGhlIGdyZWVuIHNjYW4gcmluZyByZWFjaGVzIDEwMCUhJyxcbiAgICBhY3Rpb25IaW50OiAnR29hbDogU2NhbiBhbnkgZ2xvd2luZyByaW0gY3JhdGVyIHRvIHVubG9jayB5b3VyIGZpcnN0IEZhY3QgQ2FyZCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlIdWQge1xuICBwcml2YXRlIGNiOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xEZWNrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxDb250ZW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHByZXNldENvbnRhaW5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmlzaWJsZVBjdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aXNpYmxlQmFyRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY3JhdGVyQ291bnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3B0aWNzQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZHNCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVjY1NsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlY2NWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWx0U2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHRpbHRWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXVzZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNuYXBSZWFsQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RNb2RhbEtleSA9ICcnO1xuICBwcml2YXRlIGxhc3RUdXRvcmlhbFN0ZXAgPSAtOTk7XG4gIHByaXZhdGUgbGFzdFdvcmxkSWQ6IFdvcmxkSWQgfCAnJyA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEdldCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMudG9wQmFyID0gdGhpcy5tdXN0R2V0KCd0b3AtYmFyJyk7XG4gICAgdGhpcy5jb250cm9sRGVjayA9IHRoaXMubXVzdEdldCgnY29udHJvbC1kZWNrJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IHRoaXMubXVzdEdldCgndHV0b3JpYWwtYmFubmVyJyk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gdGhpcy5tdXN0R2V0KCdtb2RhbC1iYWNrZHJvcCcpO1xuICAgIHRoaXMubW9kYWxDb250ZW50ID0gdGhpcy5tdXN0R2V0KCdtb2RhbC1jb250ZW50Jyk7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5tdXN0R2V0KCd0b2FzdC1iYW5uZXInKTtcblxuICAgIHRoaXMucHJlc2V0Q29udGFpbmVyID0gdGhpcy5tdXN0R2V0KCdwcmVzZXQtc2VsZWN0b3InKTtcbiAgICB0aGlzLnZpc2libGVQY3RFbCA9IHRoaXMubXVzdEdldCgndmlzaWJsZS1wY3QtdmFsJyk7XG4gICAgdGhpcy52aXNpYmxlQmFyRmlsbCA9IHRoaXMubXVzdEdldCgndmlzaWJsZS1iYXItZmlsbCcpO1xuICAgIHRoaXMuc2NvcmVFbCA9IHRoaXMubXVzdEdldCgnc2NvcmUtdmFsJyk7XG4gICAgdGhpcy5jcmF0ZXJDb3VudEVsID0gdGhpcy5tdXN0R2V0KCdjcmF0ZXItY291bnQtdmFsJyk7XG4gICAgdGhpcy5vcHRpY3NCYWRnZUVsID0gdGhpcy5tdXN0R2V0KCdvcHRpY3MtYmFkZ2UnKTtcbiAgICB0aGlzLmNhcmRzQmFkZ2VFbCA9IHRoaXMubXVzdEdldCgnY2FyZHMtYmFkZ2UnKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLm11c3RHZXQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmVjY1NsaWRlciA9IHRoaXMubXVzdEdldCgnc2xpZGVyLWVjYycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5lY2NWYWx1ZUVsID0gdGhpcy5tdXN0R2V0KCd2YWwtZWNjJyk7XG4gICAgdGhpcy50aWx0U2xpZGVyID0gdGhpcy5tdXN0R2V0KCdzbGlkZXItdGlsdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy50aWx0VmFsdWVFbCA9IHRoaXMubXVzdEdldCgndmFsLXRpbHQnKTtcbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNwZWVkQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tc3BlZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNuYXBSZWFsQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tc25hcC1yZWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJ1aWxkUHJlc2V0QnV0dG9ucygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIEhVRCBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQcmVzZXRCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMucHJlc2V0Q29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgV09STERfT1JERVIpIHtcbiAgICAgIGNvbnN0IHByZXNldCA9IFdPUkxEX1BSRVNFVFNbaWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdwcmVzZXQtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LndvcmxkSWQgPSBpZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHByZXNldC5zaG9ydE5hbWU7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2VsZWN0V29ybGQoaWQpKTtcbiAgICAgIHRoaXMucHJlc2V0Q29udGFpbmVyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQnKTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydE9ic2VydmF0aW9uKCkpO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSB0aXRsZSBjYXJkIGJhY2tncm91bmQgdG8gc3RhcnRcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY2Iub25TdGFydE9ic2VydmF0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVjY1NsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25FY2NlbnRyaWNpdHlDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLmVjY1NsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aWx0U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblRpbHRDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLnRpbHRTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlUGF1c2UoKSk7XG4gICAgdGhpcy5zcGVlZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGN1ciA9IHBhcnNlRmxvYXQodGhpcy5zcGVlZEJ0bi5kYXRhc2V0LnNwZWVkIHx8ICcxJyk7XG4gICAgICBjb25zdCBuZXh0ID0gY3VyIDwgMC45ID8gMSA6IGN1ciA8IDEuOCA/IDIgOiAwLjQ7XG4gICAgICB0aGlzLmNiLm9uU3BlZWRDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG4gICAgdGhpcy5zbmFwUmVhbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TbmFwUHJlc2V0VmFsdWVzKCkpO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tb3B0aWNzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgdGhpcy5jYi5vbk9wZW5Nb2RhbCh7IHR5cGU6ICdvcHRpY3MnIH0pLFxuICAgICk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4tY2FyZHMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+XG4gICAgICB0aGlzLmNiLm9uT3Blbk1vZGFsKHsgdHlwZTogJ2NhcmRzJyB9KSxcbiAgICApO1xuICAgIHRoaXMubXVzdEdldCgnYnRuLWdsb3NzYXJ5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgdGhpcy5jYi5vbk9wZW5Nb2RhbCh7IHR5cGU6ICdnbG9zc2FyeScgfSksXG4gICAgKTtcbiAgICB0aGlzLm11c3RHZXQoJ2J0bi10dXRvcmlhbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlc3RhcnRUdXRvcmlhbCgpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMubW9kYWxCYWNrZHJvcCkge1xuICAgICAgICB0aGlzLmNiLm9uQ2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFNhZmVJbnNldHMoKTogeyB0b3A6IG51bWJlcjsgYm90dG9tOiBudW1iZXIgfSB7XG4gICAgY29uc3QgdG9wUmVjdCA9IHRoaXMudG9wQmFyLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGJvdFJlY3QgPSB0aGlzLmNvbnRyb2xEZWNrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHR1dFZpc2libGUgPSAhdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgIGNvbnN0IHR1dEggPSB0dXRWaXNpYmxlID8gdGhpcy50dXRvcmlhbEJhbm5lci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS5oZWlnaHQgKyA4IDogMDtcblxuICAgIHJldHVybiB7XG4gICAgICB0b3A6IE1hdGgubWF4KDU0LCBNYXRoLmNlaWwodG9wUmVjdC5oZWlnaHQgKyAxMCkpLFxuICAgICAgYm90dG9tOiBNYXRoLm1heCg4OCwgTWF0aC5jZWlsKGJvdFJlY3QuaGVpZ2h0ICsgdHV0SCArIDE0KSksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBTaW1TdGF0ZSwgc25hcHNob3Q6IE9yYml0YWxTbmFwc2hvdCwgaXNNdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIDEuIFRpdGxlIHZzIFBsYXlpbmcgdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuY29udHJvbERlY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICBpZiAoaXNUaXRsZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBQcmVzZXQgYWN0aXZlIHN0YXRlXG4gICAgaWYgKHRoaXMubGFzdFdvcmxkSWQgIT09IHN0YXRlLndvcmxkSWQpIHtcbiAgICAgIHRoaXMubGFzdFdvcmxkSWQgPSBzdGF0ZS53b3JsZElkO1xuICAgICAgY29uc3Qgc25hcExhYmVsID1cbiAgICAgICAgc3RhdGUud29ybGRJZCA9PT0gJ21vb24nXG4gICAgICAgICAgPyAnUmVhbCBNb29uJ1xuICAgICAgICAgIDogc3RhdGUud29ybGRJZCA9PT0gJ3B5cm9zJ1xuICAgICAgICAgICAgPyAnUmVhbCBQeXJvcydcbiAgICAgICAgICAgIDogJ1JlYWwgQ3J5b3MnO1xuICAgICAgdGhpcy5zbmFwUmVhbEJ0bi50ZXh0Q29udGVudCA9IHNuYXBMYWJlbDtcbiAgICAgIHRoaXMucHJlc2V0Q29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucHJlc2V0LWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQud29ybGRJZCA9PT0gc3RhdGUud29ybGRJZCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBUZWxlbWV0cnkgY291bnRlcnNcbiAgICB0aGlzLnZpc2libGVQY3RFbC50ZXh0Q29udGVudCA9IGAke3NuYXBzaG90LnRvdGFsVmlzaWJsZVBlcmNlbnQudG9GaXhlZCgxKX0lYDtcbiAgICBjb25zdCBwY3RGaWxsID0gTWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCAoKHNuYXBzaG90LnRvdGFsVmlzaWJsZVBlcmNlbnQgLSA1MCkgLyAyMikgKiAxMDApKTtcbiAgICB0aGlzLnZpc2libGVCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0RmlsbC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9IEVQYDtcbiAgICBjb25zdCB3b3JsZEZlYXR1cmVzID0gUklNX0ZFQVRVUkVTLmZpbHRlcigoZikgPT4gZi53b3JsZElkID09PSBzdGF0ZS53b3JsZElkKTtcbiAgICBjb25zdCB3b3JsZERpc2NvdmVyZWQgPSB3b3JsZEZlYXR1cmVzLmZpbHRlcigoZikgPT4gc3RhdGUuZGlzY292ZXJlZElkcy5oYXMoZi5pZCkpLmxlbmd0aDtcbiAgICB0aGlzLmNyYXRlckNvdW50RWwudGV4dENvbnRlbnQgPSBgJHt3b3JsZERpc2NvdmVyZWR9LyR7d29ybGRGZWF0dXJlcy5sZW5ndGh9YDtcblxuICAgIC8vIE9wdGljcyB1cGdyYWRlIGFmZm9yZGFuY2UgYmFkZ2VcbiAgICBjb25zdCBuZXh0VGllciA9IE9QVElDU19USUVSUy5maW5kKCh0KSA9PiB0LnRpZXIgPT09IHN0YXRlLm9wdGljc1RpZXIgKyAxKTtcbiAgICBpZiAobmV4dFRpZXIgJiYgc3RhdGUuc2NvcmUgPj0gbmV4dFRpZXIuY29zdCkge1xuICAgICAgdGhpcy5vcHRpY3NCYWRnZUVsLnRleHRDb250ZW50ID0gJ1VQR1JBREUhJztcbiAgICAgIHRoaXMub3B0aWNzQmFkZ2VFbC5jbGFzc0xpc3QuYWRkKCdwdWxzZS1yZWFkeScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9wdGljc0JhZGdlRWwudGV4dENvbnRlbnQgPSBgVCR7c3RhdGUub3B0aWNzVGllcn1gO1xuICAgICAgdGhpcy5vcHRpY3NCYWRnZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ3B1bHNlLXJlYWR5Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5jYXJkc0JhZGdlRWwudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5kaXNjb3ZlcmVkSWRzLnNpemV9LyR7UklNX0ZFQVRVUkVTLmxlbmd0aH1gO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IGlzTXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgaXNNdXRlZCA/ICdVbm11dGUgYXVkaW8nIDogJ011dGUgYXVkaW8nKTtcblxuICAgIC8vIDQuIFNsaWRlcnMgJiBwbGF5YmFjayBidXR0b25zXG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuZWNjU2xpZGVyKSB7XG4gICAgICB0aGlzLmVjY1NsaWRlci52YWx1ZSA9IHN0YXRlLmVjY2VudHJpY2l0eS50b0ZpeGVkKDMpO1xuICAgIH1cbiAgICB0aGlzLmVjY1ZhbHVlRWwudGV4dENvbnRlbnQgPSBzdGF0ZS5lY2NlbnRyaWNpdHkudG9GaXhlZCgzKTtcblxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnRpbHRTbGlkZXIpIHtcbiAgICAgIHRoaXMudGlsdFNsaWRlci52YWx1ZSA9IHN0YXRlLmF4aWFsVGlsdERlZy50b0ZpeGVkKDEpO1xuICAgIH1cbiAgICB0aGlzLnRpbHRWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuYXhpYWxUaWx0RGVnLnRvRml4ZWQoMSl9XHUwMEIwYDtcblxuICAgIHRoaXMucGF1c2VCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS5wYXVzZWQgPyAnUGxheScgOiAnUGF1c2UnO1xuICAgIHRoaXMuc3BlZWRCdG4uZGF0YXNldC5zcGVlZCA9IFN0cmluZyhzdGF0ZS5vcmJpdGFsU3BlZWQpO1xuICAgIHRoaXMuc3BlZWRCdG4udGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5vcmJpdGFsU3BlZWR9XHUwMEQ3YDtcblxuICAgIC8vIDUuIEludGVyYWN0aXZlIFR1dG9yaWFsIEJhbm5lclxuICAgIGNvbnN0IHNob3dUdXQgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgPj0gMCAmJiBzdGF0ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggJiYgIXN0YXRlLmFjdGl2ZU1vZGFsO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dUdXQpO1xuICAgIGlmIChzaG93VHV0ICYmIHRoaXMubGFzdFR1dG9yaWFsU3RlcCAhPT0gc3RhdGUudHV0b3JpYWxTdGVwKSB7XG4gICAgICB0aGlzLmxhc3RUdXRvcmlhbFN0ZXAgPSBzdGF0ZS50dXRvcmlhbFN0ZXA7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICAgIGNvbnN0IHBvaW50ZXJUaXAgPVxuICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDMgJiYgdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgICA/ICdUYXAgb3IgZHJhZyB5b3VyIGZpbmdlciBvbiB0aGUgZ2xvd2luZyBhbWJlciBjcmF0ZXIgdG8ga2VlcCB0aGUgcmV0aWNsZSBjZW50ZXJlZCEnXG4gICAgICAgICAgOiBzdGVwLmJvZHk7XG5cbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LXRleHRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtYm9keVwiPiR7cG9pbnRlclRpcH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWdvYWxcIj4ke3N0ZXAuYWN0aW9uSGludH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtYWN0aW9uc1wiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDBcbiAgICAgICAgICAgICAgPyAnPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tc21cIiBpZD1cInR1dC1uZXh0XCI+TmV4dCBcdTIxOTI8L2J1dHRvbj4nXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tZ2hvc3QgYnRuLXNtXCIgaWQ9XCJ0dXQtc2tpcFwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5xdWVyeVNlbGVjdG9yKCcjdHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbE5leHQoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5xdWVyeVNlbGVjdG9yKCcjdHV0LXNraXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbFNraXAoKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIXNob3dUdXQpIHtcbiAgICAgIHRoaXMubGFzdFR1dG9yaWFsU3RlcCA9IC05OTtcbiAgICB9XG5cbiAgICAvLyA2LiBGbG9hdGluZyBUb2FzdFxuICAgIGlmIChzdGF0ZS50b2FzdCAmJiBzdGF0ZS50b2FzdC50aW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IHN0YXRlLnRvYXN0LnRleHQ7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyA3LiBNb2RhbHMgKENvbmNlcHQgUG9wLXVwLCBGYWN0IENhcmQsIENhcmRzIENvbGxlY3Rpb24sIE9wdGljcyBTaG9wLCBHbG9zc2FyeSlcbiAgICBjb25zdCBtb2RhbEtleSA9IHN0YXRlLmFjdGl2ZU1vZGFsID8gSlNPTi5zdHJpbmdpZnkoc3RhdGUuYWN0aXZlTW9kYWwpICsgJzonICsgc3RhdGUuc2NvcmUgKyAnOicgKyBzdGF0ZS5vcHRpY3NUaWVyIDogJyc7XG4gICAgaWYgKG1vZGFsS2V5ICE9PSB0aGlzLmxhc3RNb2RhbEtleSkge1xuICAgICAgdGhpcy5sYXN0TW9kYWxLZXkgPSBtb2RhbEtleTtcbiAgICAgIGlmICghc3RhdGUuYWN0aXZlTW9kYWwpIHtcbiAgICAgICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW5kZXJNb2RhbChzdGF0ZSk7XG4gICAgICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1vZGFsKHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGFsID0gc3RhdGUuYWN0aXZlTW9kYWw7XG4gICAgaWYgKCFtb2RhbCkgcmV0dXJuO1xuXG4gICAgaWYgKG1vZGFsLnR5cGUgPT09ICdjb25jZXB0Jykge1xuICAgICAgY29uc3QgdGVybSA9IENPTkNFUFRfVEVSTVNbbW9kYWwuY29uY2VwdElkXTtcbiAgICAgIGlmICghdGVybSkgcmV0dXJuO1xuICAgICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+QVNUUk9OT01ZIENPTkNFUFQgXHUyMDIyICR7dGVybS5zaG9ydFRhZy50b1VwcGVyQ2FzZSgpfTwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7dGVybS50aXRsZX08L2gyPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWxlYWRcIj4ke3Rlcm0ucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj5cbiAgICAgICAgICA8c3Ryb25nPldoeSBJdCBNYXR0ZXJzOjwvc3Ryb25nPiAke3Rlcm0ud2h5SXRNYXR0ZXJzfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRpcFwiPlxuICAgICAgICAgIDxzdHJvbmc+VHJ5IFRoaXM6PC9zdHJvbmc+ICR7dGVybS50cnlUaGlzfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0gZWxzZSBpZiAobW9kYWwudHlwZSA9PT0gJ2ZhY3QnKSB7XG4gICAgICBjb25zdCBmZWF0dXJlID0gUklNX0ZFQVRVUkVTLmZpbmQoKGYpID0+IGYuaWQgPT09IG1vZGFsLmZlYXR1cmVJZCk7XG4gICAgICBpZiAoIWZlYXR1cmUpIHJldHVybjtcbiAgICAgIGNvbnN0IHByZXNldCA9IFdPUkxEX1BSRVNFVFNbZmVhdHVyZS53b3JsZElkXTtcbiAgICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7XG4gICAgICAgICAgbW9kYWwuaXNOZXdEaXNjb3ZlcnkgPyAnXHUyNjA1IE5FVyBSSU0gRElTQ09WRVJZIFVOTE9DS0VEIScgOiAnRklFTEQgRkFDVCBDQVJEJ1xuICAgICAgICB9IFx1MjAyMiAke3ByZXNldC5uYW1lLnRvVXBwZXJDYXNlKCl9PC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtmZWF0dXJlLm5hbWV9PC9oMj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZhY3QtbWV0YVwiPlxuICAgICAgICAgIDxzcGFuPiR7ZmVhdHVyZS5jYXRlZ29yeX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4+TG9uICR7ZmVhdHVyZS5sb25EZWcgPiAwID8gJysnIDogJyd9JHtmZWF0dXJlLmxvbkRlZ31cdTAwQjAgXHUyMDIyIExhdCAke2ZlYXR1cmUubGF0RGVnID4gMCA/ICcrJyA6ICcnfSR7ZmVhdHVyZS5sYXREZWd9XHUwMEIwPC9zcGFuPlxuICAgICAgICAgICR7bW9kYWwuaXNOZXdEaXNjb3ZlcnkgPyBgPHNwYW4gY2xhc3M9XCJlcC1waWxsXCI+KyR7ZmVhdHVyZS5wb2ludHN9IEVQPC9zcGFuPmAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtbGVhZFwiPiR7ZmVhdHVyZS5mYWN0Qm9keX08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+XG4gICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEFzdHJvbm9teTo8L3N0cm9uZz4gJHtmZWF0dXJlLnJlYWxXb3JsZE5vdGV9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwibW9kYWwtY2xvc2UtYnRuXCI+Q29udGludWUgT2JzZXJ2aW5nPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKG1vZGFsLnR5cGUgPT09ICdvcHRpY3MnKSB7XG4gICAgICBjb25zdCBjYXJkc0h0bWwgPSBPUFRJQ1NfVElFUlMubWFwKCh0KSA9PiB7XG4gICAgICAgIGNvbnN0IG93bmVkID0gc3RhdGUub3B0aWNzVGllciA+PSB0LnRpZXI7XG4gICAgICAgIGNvbnN0IGlzTmV4dCA9IHN0YXRlLm9wdGljc1RpZXIgKyAxID09PSB0LnRpZXI7XG4gICAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHN0YXRlLnNjb3JlID49IHQuY29zdDtcbiAgICAgICAgbGV0IGJ0bkh0bWwgPSAnJztcbiAgICAgICAgaWYgKG93bmVkKSB7XG4gICAgICAgICAgYnRuSHRtbCA9IGA8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIG93bmVkXCI+XHUyNzEzIEluc3RhbGxlZDwvc3Bhbj5gO1xuICAgICAgICB9IGVsc2UgaWYgKGlzTmV4dCkge1xuICAgICAgICAgIGJ0bkh0bWwgPSBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tc21cIiBkYXRhLXVwZ3JhZGUtdGllcj1cIiR7dC50aWVyfVwiICR7XG4gICAgICAgICAgICBjYW5BZmZvcmQgPyAnJyA6ICdkaXNhYmxlZCdcbiAgICAgICAgICB9PlVwZ3JhZGUgKCR7dC5jb3N0fSBFUCk8L2J1dHRvbj5gO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bkh0bWwgPSBgPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCBsb2NrZWRcIj5VbmxvY2sgVGllciAke3QudGllciAtIDF9IEZpcnN0PC9zcGFuPmA7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aWNzLWNhcmQgJHtvd25lZCA/ICdpcy1vd25lZCcgOiAnJ31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpY3MtaGVhZFwiPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpY3MtbmFtZVwiPlRpZXIgJHt0LnRpZXJ9OiAke3QubmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aWNzLXN1YlwiPiR7dC5tYWduaWZpY2F0aW9ufSBcdTIwMjIgJHt0LnJlYWxXb3JsZFRvb2x9PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAke2J0bkh0bWx9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwib3B0aWNzLWRlc2NcIj4ke3QuZGVzY3JpcHRpb259PC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSkuam9pbignJyk7XG5cbiAgICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk9CU0VSVkFUT1JZIEVRVUlQTUVOVCBcdTIwMjIgWU9VUiBQT0lOVFM6ICR7c3RhdGUuc2NvcmV9IEVQPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SGlnaC1NYWduaWZpY2F0aW9uIE9wdGljczwvaDI+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3ViXCI+U3BlbmQgRWR1Y2F0aW9uYWwgUG9pbnRzIGVhcm5lZCBmcm9tIHNjYW5uaW5nIHJpbSBjcmF0ZXJzIHRvIHNoYXJwZW4gbGltYiBkZXRhaWxzLCByZWR1Y2UgdGVsZXNjb3BlIGRyaWZ0LCBhbmQgcmV2ZWFsIGhpZGRlbiBtaWNyby1jcmF0ZXJzITwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGljcy1saXN0XCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1naG9zdFwiIGlkPVwibW9kYWwtY2xvc2UtYnRuXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdXBncmFkZS10aWVyXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdGllciA9IHBhcnNlSW50KGJ0bi5kYXRhc2V0LnVwZ3JhZGVUaWVyIHx8ICcyJywgMTApIGFzIDIgfCAzO1xuICAgICAgICAgIHRoaXMuY2Iub25VcGdyYWRlT3B0aWNzKHRpZXIpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAobW9kYWwudHlwZSA9PT0gJ2NhcmRzJykge1xuICAgICAgY29uc3Qgc2VjdGlvbnNIdG1sID0gV09STERfT1JERVIubWFwKCh3aWQpID0+IHtcbiAgICAgICAgY29uc3QgcHJlc2V0ID0gV09STERfUFJFU0VUU1t3aWRdO1xuICAgICAgICBjb25zdCBmZWF0dXJlcyA9IFJJTV9GRUFUVVJFUy5maWx0ZXIoKGYpID0+IGYud29ybGRJZCA9PT0gd2lkKTtcbiAgICAgICAgY29uc3QgaXRlbXNIdG1sID0gZmVhdHVyZXNcbiAgICAgICAgICAubWFwKChmKSA9PiB7XG4gICAgICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHN0YXRlLmRpc2NvdmVyZWRJZHMuaGFzKGYuaWQpO1xuICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjYXJkLXRpbGUgJHt1bmxvY2tlZCA/ICd1bmxvY2tlZCcgOiAnbG9ja2VkJ31cIiBkYXRhLWZhY3QtaWQ9XCIke1xuICAgICAgICAgICAgICAgIHVubG9ja2VkID8gZi5pZCA6ICcnXG4gICAgICAgICAgICAgIH1cIiAke3VubG9ja2VkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10aWxlLXRpdGxlXCI+JHt1bmxvY2tlZCA/IGYubmFtZSA6ICc/Pz8gVW5kaXNjb3ZlcmVkJ308L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10aWxlLXN1YlwiPiR7XG4gICAgICAgICAgICAgICAgICB1bmxvY2tlZCA/IGYuY2F0ZWdvcnkgOiBmLmhpbnRcbiAgICAgICAgICAgICAgICB9PC9kaXY+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYDtcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5qb2luKCcnKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1ncm91cFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtZ3JvdXAtdGl0bGVcIj4ke3ByZXNldC5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtZ3JpZFwiPiR7aXRlbXNIdG1sfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSkuam9pbignJyk7XG5cbiAgICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkZJRUxEIEpPVVJOQUwgXHUyMDIyICR7c3RhdGUuZGlzY292ZXJlZElkcy5zaXplfSBPRiAke1JJTV9GRUFUVVJFUy5sZW5ndGh9IERJU0NPVkVSRUQ8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5SZWFsLVdvcmxkIEZhY3QgQ2FyZHM8L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZHMtc2Nyb2xsXCI+JHtzZWN0aW9uc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1naG9zdFwiIGlkPVwibW9kYWwtY2xvc2UtYnRuXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtZmFjdC1pZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgY29uc3QgZmlkID0gYnRuLmRhdGFzZXQuZmFjdElkO1xuICAgICAgICBpZiAoZmlkKSB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5jYi5vbk9wZW5Nb2RhbCh7IHR5cGU6ICdmYWN0JywgZmVhdHVyZUlkOiBmaWQsIGlzTmV3RGlzY292ZXJ5OiBmYWxzZSB9KTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChtb2RhbC50eXBlID09PSAnZ2xvc3NhcnknKSB7XG4gICAgICBjb25zdCB0ZXJtc0h0bWwgPSBPYmplY3QudmFsdWVzKENPTkNFUFRfVEVSTVMpXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKHRlcm0pID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke3Rlcm0udGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7dGVybS5wbGFpbkRlZmluaXRpb259PC9wPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS13aHlcIj48c3Ryb25nPldoeSBpdCBtYXR0ZXJzOjwvc3Ryb25nPiAke3Rlcm0ud2h5SXRNYXR0ZXJzfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgICAgKVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkstMTIgQVNUUk9OT01ZIEZJRUxEIEdVSURFPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+UGxhaW4tTGFuZ3VhZ2UgR2xvc3Nhcnk8L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZHMtc2Nyb2xsXCI+JHt0ZXJtc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJtb2RhbC1jbG9zZS1idG5cIj5CYWNrIHRvIE9ic2VydmF0b3J5PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudFxuICAgICAgLnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1jbG9zZS1idG4nKVxuICAgICAgPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25DbG9zZU1vZGFsKCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBPUFRJQ1NfVElFUlMsIFJJTV9GRUFUVVJFUywgV09STERfUFJFU0VUUyB9IGZyb20gJy4vZGF0YS93b3JsZHMnO1xuaW1wb3J0IHsgY29tcHV0ZU9yYml0YWxTbmFwc2hvdCwgcHJvamVjdEZlYXR1cmVUb0Rpc2MgfSBmcm9tICcuL3BoeXNpY3Mvb3JiaXRhbCc7XG5pbXBvcnQgeyBMb2FkZWRBc3NldHMsIE9ic2VydmF0b3J5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9yZW5kZXJlcic7XG5pbXBvcnQge1xuICBPcmJpdGFsU25hcHNob3QsXG4gIFByb2plY3RlZEZlYXR1cmUsXG4gIFNhdmVEYXRhLFxuICBTaW1TdGF0ZSxcbiAgV29ybGRJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUh1ZCB9IGZyb20gJy4vdWkvaHVkJztcblxuY29uc3QgU0FWRV9LRVkgPSAnbHVuYXJfbGlicmF0aW9uX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzY29yZTogMCxcbiAgZGlzY292ZXJlZElkczogW10sXG4gIG9wdGljc1RpZXI6IDEsXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbD4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShudWxsKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICB9KTtcbn1cblxuY2xhc3MgTHVuYXJMaWJyYXRpb25MYWIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXI7XG4gIHByaXZhdGUgaHVkOiBPYnNlcnZhdG9yeUh1ZDtcbiAgcHJpdmF0ZSBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnbHVuYXJfbGlicmF0aW9uX211dGUnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gIH0pO1xuXG4gIHByaXZhdGUgYXNzZXRzOiBMb2FkZWRBc3NldHMgPSB7XG4gICAgYmFja2dyb3VuZDogbnVsbCxcbiAgICBzcHJpdGVzOiB7fSxcbiAgfTtcblxuICBwcml2YXRlIHN0YXRlOiBTaW1TdGF0ZTtcbiAgcHJpdmF0ZSBzbmFwc2hvdDogT3JiaXRhbFNuYXBzaG90O1xuICBwcml2YXRlIHByb2plY3RlZEZlYXR1cmVzOiBQcm9qZWN0ZWRGZWF0dXJlW10gPSBbXTtcblxuICBwcml2YXRlIGtleXNIZWxkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1JldGljbGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVQb2ludGVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGF1ZGlvU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTbGlkZXJUaWNrVGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lc3RhbXAgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGlmICghY2FudmFzKSB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3NpbS1jYW52YXMnKTtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IE9ic2VydmF0b3J5UmVuZGVyZXIoY2FudmFzKTtcblxuICAgIHRoaXMuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICB3b3JsZElkOiAnbW9vbicsXG4gICAgICBlY2NlbnRyaWNpdHk6IFdPUkxEX1BSRVNFVFMubW9vbi5kZWZhdWx0RWNjZW50cmljaXR5LFxuICAgICAgYXhpYWxUaWx0RGVnOiBXT1JMRF9QUkVTRVRTLm1vb24uZGVmYXVsdFRpbHREZWcsXG4gICAgICBvcmJpdGFsU3BlZWQ6IDEsXG4gICAgICBwYXVzZWQ6IGZhbHNlLFxuICAgICAgbWVhbkFub21hbHlSYWQ6IDAuODUsXG4gICAgICBzY29yZTogMCxcbiAgICAgIG9wdGljc1RpZXI6IDEsXG4gICAgICBkaXNjb3ZlcmVkSWRzOiBuZXcgU2V0PHN0cmluZz4oKSxcbiAgICAgIHNlZW5Db25jZXB0czogbmV3IFNldDxzdHJpbmc+KCksXG4gICAgICByZXRpY2xlWDogMCxcbiAgICAgIHJldGljbGVZOiAwLFxuICAgICAgc2xld1RhcmdldFg6IG51bGwsXG4gICAgICBzbGV3VGFyZ2V0WTogbnVsbCxcbiAgICAgIHNjYW5uaW5nRmVhdHVyZUlkOiBudWxsLFxuICAgICAgc2NhblByb2dyZXNzOiAwLFxuICAgICAgdHJhY2tpbmdTdGFiaWxpdHk6IDEsXG4gICAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgICBhY3RpdmVNb2RhbDogbnVsbCxcbiAgICAgIHRvYXN0OiBudWxsLFxuICAgICAgZGlzY292ZXJ5UHVsc2U6IG51bGwsXG4gICAgICBlbGFwc2VkVGltZTogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5zbmFwc2hvdCA9IGNvbXB1dGVPcmJpdGFsU25hcHNob3QoXG4gICAgICB0aGlzLnN0YXRlLm1lYW5Bbm9tYWx5UmFkLFxuICAgICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHksXG4gICAgICB0aGlzLnN0YXRlLmF4aWFsVGlsdERlZyxcbiAgICAgIFdPUkxEX1BSRVNFVFMubW9vbi5kaXVybmFsUGFyYWxsYXhEZWcsXG4gICAgKTtcblxuICAgIHRoaXMuaHVkID0gbmV3IE9ic2VydmF0b3J5SHVkKHtcbiAgICAgIG9uU3RhcnRPYnNlcnZhdGlvbjogKCkgPT4gdGhpcy5zdGFydE9ic2VydmF0aW9uKCksXG4gICAgICBvblNlbGVjdFdvcmxkOiAoaWQpID0+IHRoaXMuc2VsZWN0V29ybGQoaWQpLFxuICAgICAgb25FY2NlbnRyaWNpdHlDaGFuZ2U6ICh2KSA9PiB0aGlzLnNldEVjY2VudHJpY2l0eSh2KSxcbiAgICAgIG9uVGlsdENoYW5nZTogKHYpID0+IHRoaXMuc2V0QXhpYWxUaWx0KHYpLFxuICAgICAgb25Ub2dnbGVQYXVzZTogKCkgPT4gdGhpcy50b2dnbGVQYXVzZSgpLFxuICAgICAgb25TcGVlZENoYW5nZTogKHMpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhdGUub3JiaXRhbFNwZWVkID0gcztcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYE9yYml0YWwgc3BlZWQgc2V0IHRvICR7c31cdTAwRDdgKTtcbiAgICAgIH0sXG4gICAgICBvblNuYXBQcmVzZXRWYWx1ZXM6ICgpID0+IHRoaXMuc25hcFRvUmVhbFByZXNldCgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgICB9LFxuICAgICAgb25PcGVuTW9kYWw6IChtb2RhbCkgPT4ge1xuICAgICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVNb2RhbCA9IG1vZGFsO1xuICAgICAgfSxcbiAgICAgIG9uQ2xvc2VNb2RhbDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhdGUuYWN0aXZlTW9kYWwgPSBudWxsO1xuICAgICAgfSxcbiAgICAgIG9uVXBncmFkZU9wdGljczogKHRpZXIpID0+IHRoaXMucHVyY2hhc2VPcHRpY3NVcGdyYWRlKHRpZXIpLFxuICAgICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsRnJvbVdlbGNvbWUoKSxcbiAgICAgIG9uVHV0b3JpYWxTa2lwOiAoKSA9PiB0aGlzLnNraXBUdXRvcmlhbCgpLFxuICAgICAgb25SZXN0YXJ0VHV0b3JpYWw6ICgpID0+IHRoaXMucmVzdGFydFR1dG9yaWFsKCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmJvb3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBMb2FkIGZvbnRzLCBzcHJpdGVzLCBhdWRpbywgYW5kIHNhdmVkIHByb2dyZXNzIGNvbmN1cnJlbnRseVxuICAgIGNvbnN0IHNwcml0ZVBhdGhzID0gW1xuICAgICAgJ2Fzc2V0cy9zcHJpdGVzL2VhcnRoLnBuZycsXG4gICAgICAnYXNzZXRzL3Nwcml0ZXMvbW9vbl9kaXNjLnBuZycsXG4gICAgICAnYXNzZXRzL3Nwcml0ZXMvZXhvcGxhbmV0X3JvY2t5LnBuZycsXG4gICAgICAnYXNzZXRzL3Nwcml0ZXMvaWNlX21vb24ucG5nJyxcbiAgICAgICdhc3NldHMvc3ByaXRlcy9yZWRfZHdhcmYucG5nJyxcbiAgICAgICdhc3NldHMvc3ByaXRlcy9nYXNfZ2lhbnQucG5nJyxcbiAgICBdO1xuXG4gICAgY29uc3QgW2JnSW1nLCBzcHJpdGVJbWdzLCBzYXZlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZWVwX3NwYWNlLnBuZycpLFxuICAgICAgUHJvbWlzZS5hbGwoc3ByaXRlUGF0aHMubWFwKChwKSA9PiBsb2FkSW1hZ2UocCkpKSxcbiAgICAgIGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSksXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICAgIHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zcGFjZV9hbWJpZW50Lm1wMycsXG4gICAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICAgIHNsaWRlcl90aWNrOiAnYXNzZXRzL2F1ZGlvL3NsaWRlcl90aWNrLndhdicsXG4gICAgICAgIHNjYW5fbG9jazogJ2Fzc2V0cy9hdWRpby9zY2FuX2xvY2sud2F2JyxcbiAgICAgICAgY3JhdGVyX2Rpc2NvdmVyOiAnYXNzZXRzL2F1ZGlvL2NyYXRlcl9kaXNjb3Zlci53YXYnLFxuICAgICAgICB1cGdyYWRlX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGVfY2hpbWUud2F2JyxcbiAgICAgIH0pLFxuICAgIF0pO1xuXG4gICAgdGhpcy5hc3NldHMuYmFja2dyb3VuZCA9IGJnSW1nO1xuICAgIHNwcml0ZVBhdGhzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgICAgdGhpcy5hc3NldHMuc3ByaXRlc1twXSA9IHNwcml0ZUltZ3NbaWR4XTtcbiAgICB9KTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGUgZGVmZW5zaXZlbHlcbiAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZC5zY29yZSkgPyBNYXRoLm1heCgwLCBzYXZlZC5zY29yZSkgOiAwO1xuICAgICAgdGhpcy5zdGF0ZS5vcHRpY3NUaWVyID1cbiAgICAgICAgc2F2ZWQub3B0aWNzVGllciA9PT0gMiB8fCBzYXZlZC5vcHRpY3NUaWVyID09PSAzID8gc2F2ZWQub3B0aWNzVGllciA6IDE7XG4gICAgICBpZiAoQXJyYXkuaXNBcnJheShzYXZlZC5kaXNjb3ZlcmVkSWRzKSkge1xuICAgICAgICBmb3IgKGNvbnN0IGlkIG9mIHNhdmVkLmRpc2NvdmVyZWRJZHMpIHtcbiAgICAgICAgICBpZiAodHlwZW9mIGlkID09PSAnc3RyaW5nJykgdGhpcy5zdGF0ZS5kaXNjb3ZlcmVkSWRzLmFkZChpZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChBcnJheS5pc0FycmF5KHNhdmVkLnNlZW5Db25jZXB0cykpIHtcbiAgICAgICAgZm9yIChjb25zdCBjaWQgb2Ygc2F2ZWQuc2VlbkNvbmNlcHRzKSB7XG4gICAgICAgICAgaWYgKHR5cGVvZiBjaWQgPT09ICdzdHJpbmcnKSB0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5hZGQoY2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICB9XG4gICAgICBpZiAoc2F2ZWQubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlRGF0YSgpIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICB9KTtcblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICAgIGRpc2NvdmVyZWRJZHM6IEFycmF5LmZyb20odGhpcy5zdGF0ZS5kaXNjb3ZlcmVkSWRzKSxcbiAgICAgIG9wdGljc1RpZXI6IHRoaXMuc3RhdGUub3B0aWNzVGllcixcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnN0YXRlLnNlZW5Db25jZXB0cyksXG4gICAgICB0dXRvcmlhbENvbXBsZXRlZDogdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPCAwLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5idWlsZFNhdmVEYXRhKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tBdWRpbygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5hdWRpb1N0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRPYnNlcnZhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAvLyBTdGFydCB0dXRvcmlhbCBhdCBjaXJjdWxhciB6ZXJvLXRpbHQgb3JiaXQgKDUwJSB2aXNpYmxlKSBzbyBzdHVkZW50IHNlZXMgdGhlIHRyYW5zZm9ybWF0aW9uIVxuICAgICAgdGhpcy5zdGF0ZS53b3JsZElkID0gJ21vb24nO1xuICAgICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPSAwLjA7XG4gICAgICB0aGlzLnN0YXRlLmF4aWFsVGlsdERlZyA9IDAuMDtcbiAgICB9XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbEZyb21XZWxjb21lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmFkZCgndGlkYWxfbG9ja2luZycpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICBjb25zdCBwcmVzZXQgPSBXT1JMRF9QUkVTRVRTW3RoaXMuc3RhdGUud29ybGRJZF07XG4gICAgaWYgKHRoaXMuc3RhdGUuZWNjZW50cmljaXR5IDwgMC4wMSAmJiB0aGlzLnN0YXRlLmF4aWFsVGlsdERlZyA8IDAuNSkge1xuICAgICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPSBwcmVzZXQuZGVmYXVsdEVjY2VudHJpY2l0eTtcbiAgICAgIHRoaXMuc3RhdGUuYXhpYWxUaWx0RGVnID0gcHJlc2V0LmRlZmF1bHRUaWx0RGVnO1xuICAgIH1cbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS53b3JsZElkID0gJ21vb24nO1xuICAgIHRoaXMuc3RhdGUuZWNjZW50cmljaXR5ID0gMC4wO1xuICAgIHRoaXMuc3RhdGUuYXhpYWxUaWx0RGVnID0gMC4wO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFdvcmxkKGlkOiBXb3JsZElkKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICBjb25zdCBwcmVzZXQgPSBXT1JMRF9QUkVTRVRTW2lkXTtcbiAgICBpZiAoIXByZXNldCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUud29ybGRJZCA9IGlkO1xuICAgIHRoaXMuc3RhdGUuZWNjZW50cmljaXR5ID0gcHJlc2V0LmRlZmF1bHRFY2NlbnRyaWNpdHk7XG4gICAgdGhpcy5zdGF0ZS5heGlhbFRpbHREZWcgPSBwcmVzZXQuZGVmYXVsdFRpbHREZWc7XG4gICAgdGhpcy5zdGF0ZS5zY2FubmluZ0ZlYXR1cmVJZCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5zY2FuUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc3RhdGUucmV0aWNsZVggPSAwO1xuICAgIHRoaXMuc3RhdGUucmV0aWNsZVkgPSAwO1xuICAgIHRoaXMuc3RhdGUuc2xld1RhcmdldFggPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2xld1RhcmdldFkgPSBudWxsO1xuXG4gICAgaWYgKGlkICE9PSAnbW9vbicpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdleG9wbGFuZXRzJyk7XG4gICAgfVxuICAgIHRoaXMuc2hvd1RvYXN0KGBPYnNlcnZpbmcgJHtwcmVzZXQubmFtZX0gXHUyMDE0ICR7cHJlc2V0LnN1YnRpdGxlfWApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRFY2NlbnRyaWNpdHkodmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnN0YXRlLmVjY2VudHJpY2l0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDAuMjUsIHZhbHVlKSk7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFNsaWRlclRpY2tUaW1lID4gOTApIHtcbiAgICAgIHRoaXMubGFzdFNsaWRlclRpY2tUaW1lID0gbm93O1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbGlkZXJfdGljaycsIHsgdm9sdW1lOiAwLjI1IH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB0aGlzLnN0YXRlLmVjY2VudHJpY2l0eSA+PSAwLjA0OCkge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMuYWRkKCdlY2NlbnRyaWNpdHknKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdHcmVhdCEgRWFzdCAmIFdlc3QgbGlicmF0aW9uIGFyY3MgYXJlIGdsb3dpbmchJyk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgJiYgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPj0gMC4wNCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2VjY2VudHJpY2l0eScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0QXhpYWxUaWx0KHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5zdGF0ZS5heGlhbFRpbHREZWcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxNSwgdmFsdWUpKTtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0U2xpZGVyVGlja1RpbWUgPiA5MCkge1xuICAgICAgdGhpcy5sYXN0U2xpZGVyVGlja1RpbWUgPSBub3c7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NsaWRlcl90aWNrJywgeyB2b2x1bWU6IDAuMjUgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAyICYmIHRoaXMuc3RhdGUuYXhpYWxUaWx0RGVnID49IDYuMCkge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMuYWRkKCdheGlhbF90aWx0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnNTklIHN1cmZhY2UgdW5sb2NrZWQhIE5vdyB0cmFjayAmIHNjYW4gYSBnbG93aW5nIHJpbSBjcmF0ZXIuJyk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgJiYgdGhpcy5zdGF0ZS5heGlhbFRpbHREZWcgPj0gNC4wKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYXhpYWxfdGlsdCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc25hcFRvUmVhbFByZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIGNvbnN0IHByZXNldCA9IFdPUkxEX1BSRVNFVFNbdGhpcy5zdGF0ZS53b3JsZElkXTtcbiAgICB0aGlzLnNldEVjY2VudHJpY2l0eShwcmVzZXQuZGVmYXVsdEVjY2VudHJpY2l0eSk7XG4gICAgdGhpcy5zZXRBeGlhbFRpbHQocHJlc2V0LmRlZmF1bHRUaWx0RGVnKTtcbiAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgIGBSZXN0b3JlZCByZWFsICR7cHJlc2V0Lm5hbWV9IG9yYml0IChlPSR7cHJlc2V0LmRlZmF1bHRFY2NlbnRyaWNpdHl9LCB0aWx0PSR7cHJlc2V0LmRlZmF1bHRUaWx0RGVnfVx1MDBCMClgLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSAhdGhpcy5zdGF0ZS5wYXVzZWQ7XG4gIH1cblxuICBwcml2YXRlIHB1cmNoYXNlT3B0aWNzVXBncmFkZSh0aWVyOiAyIHwgMyk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICBjb25zdCBzcGVjID0gT1BUSUNTX1RJRVJTLmZpbmQoKHQpID0+IHQudGllciA9PT0gdGllcik7XG4gICAgaWYgKCFzcGVjKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUub3B0aWNzVGllciA+PSB0aWVyIHx8IHRoaXMuc3RhdGUuc2NvcmUgPCBzcGVjLmNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuc3RhdGUuc2NvcmUgLT0gc3BlYy5jb3N0O1xuICAgIHRoaXMuc3RhdGUub3B0aWNzVGllciA9IHRpZXI7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2NoaW1lJyk7XG4gICAgdGhpcy5zaG93VG9hc3QoYFVwZ3JhZGVkIHRvICR7c3BlYy5uYW1lfSAoJHtzcGVjLm1hZ25pZmljYXRpb259KSFgKTtcbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2UoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkgfHwgdGhpcy5zdGF0ZS5hY3RpdmVNb2RhbCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlTW9kYWwgPSB7IHR5cGU6ICdjb25jZXB0JywgY29uY2VwdElkIH07XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudG9hc3QgPSB7IHRleHQsIHRpbWVyOiAzLjQgfTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRPYnNlcnZhdGlvbigpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnICYmIHRoaXMuc3RhdGUuYWN0aXZlTW9kYWwpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgJiYgIXRoaXMuc3RhdGUuYWN0aXZlTW9kYWwpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMua2V5c0hlbGQuYWRkKGUuY29kZSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzSGVsZC5kZWxldGUoZS5jb2RlKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHNjcmVlblRvRGlzY05vcm0gPSAoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgICAgY29uc3QgeyBkaXNjLCBkaXNjUGFuZWwgfSA9IHRoaXMucmVuZGVyZXIuZ2V0TGF5b3V0KCk7XG4gICAgICBjb25zdCBpbnNpZGVQYW5lbCA9XG4gICAgICAgIHB4ID49IGRpc2NQYW5lbC54ICYmXG4gICAgICAgIHB4IDw9IGRpc2NQYW5lbC54ICsgZGlzY1BhbmVsLncgJiZcbiAgICAgICAgcHkgPj0gZGlzY1BhbmVsLnkgJiZcbiAgICAgICAgcHkgPD0gZGlzY1BhbmVsLnkgKyBkaXNjUGFuZWwuaDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluc2lkZVBhbmVsLFxuICAgICAgICBueDogKHB4IC0gZGlzYy5jeCkgLyBkaXNjLnJhZGl1cyxcbiAgICAgICAgbnk6IChweSAtIGRpc2MuY3kpIC8gZGlzYy5yYWRpdXMsXG4gICAgICB9O1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmFjdGl2ZU1vZGFsKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGhpdCA9IHNjcmVlblRvRGlzY05vcm0oZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKCFoaXQuaW5zaWRlUGFuZWwpIHJldHVybjtcblxuICAgICAgdGhpcy5pc0RyYWdnaW5nUmV0aWNsZSA9IHRydWU7XG4gICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJJZCA9IGUucG9pbnRlcklkO1xuICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuXG4gICAgICAvLyBDaGVjayBpZiBwbGF5ZXIgY2xpY2tlZCBkaXJlY3RseSBvbiBhIGRpc2NvdmVyZWQgY3JhdGVyIHRvIHJlb3BlbiBpdHMgRmFjdCBDYXJkXG4gICAgICBjb25zdCBjbGlja2VkRGlzY292ZXJlZCA9IHRoaXMucHJvamVjdGVkRmVhdHVyZXMuZmluZChcbiAgICAgICAgKHBmKSA9PlxuICAgICAgICAgIHBmLnZpc2libGUgJiZcbiAgICAgICAgICB0aGlzLnN0YXRlLmRpc2NvdmVyZWRJZHMuaGFzKHBmLmZlYXR1cmUuaWQpICYmXG4gICAgICAgICAgTWF0aC5oeXBvdChoaXQubnggLSBwZi5ueCwgaGl0Lm55IC0gcGYubnkpIDwgMC4xNCxcbiAgICAgICk7XG4gICAgICBpZiAoY2xpY2tlZERpc2NvdmVyZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnN0YXRlLmFjdGl2ZU1vZGFsID0ge1xuICAgICAgICAgIHR5cGU6ICdmYWN0JyxcbiAgICAgICAgICBmZWF0dXJlSWQ6IGNsaWNrZWREaXNjb3ZlcmVkLmZlYXR1cmUuaWQsXG4gICAgICAgICAgaXNOZXdEaXNjb3Zlcnk6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdSZXRpY2xlID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlIHNsZXcgb3IgZHJhZyByZXRpY2xlIHNtb290aGx5IHRvd2FyZCBwb2ludGVyXG4gICAgICBjb25zdCBjbGFtcGVkID0gdGhpcy5jbGFtcFJldGljbGUoaGl0Lm54LCBoaXQubnkpO1xuICAgICAgdGhpcy5zdGF0ZS5zbGV3VGFyZ2V0WCA9IGNsYW1wZWQueDtcbiAgICAgIHRoaXMuc3RhdGUuc2xld1RhcmdldFkgPSBjbGFtcGVkLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1JldGljbGUgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuYWN0aXZlUG9pbnRlcklkKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSBzY3JlZW5Ub0Rpc2NOb3JtKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGNvbnN0IGNsYW1wZWQgPSB0aGlzLmNsYW1wUmV0aWNsZShoaXQubngsIGhpdC5ueSk7XG4gICAgICB0aGlzLnN0YXRlLnJldGljbGVYID0gY2xhbXBlZC54O1xuICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWSA9IGNsYW1wZWQueTtcbiAgICAgIHRoaXMuc3RhdGUuc2xld1RhcmdldFggPSBudWxsO1xuICAgICAgdGhpcy5zdGF0ZS5zbGV3VGFyZ2V0WSA9IG51bGw7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKGUucG9pbnRlcklkID09PSB0aGlzLmFjdGl2ZVBvaW50ZXJJZCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdSZXRpY2xlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuYWN0aXZlUG9pbnRlcklkID0gbnVsbDtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xhbXBSZXRpY2xlKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG54LCBueSk7XG4gICAgY29uc3QgbWF4UiA9IDEuMDY7XG4gICAgaWYgKGQgPiBtYXhSKSB7XG4gICAgICByZXR1cm4geyB4OiAobnggLyBkKSAqIG1heFIsIHk6IChueSAvIGQpICogbWF4UiB9O1xuICAgIH1cbiAgICByZXR1cm4geyB4OiBueCwgeTogbnkgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGluc2V0cyA9XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJ1xuICAgICAgICA/IHsgdG9wOiAyMCwgYm90dG9tOiAyMCB9XG4gICAgICAgIDogdGhpcy5odWQuZ2V0U2FmZUluc2V0cygpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKGluc2V0cy50b3AsIGluc2V0cy5ib3R0b20pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnN0YXRlLnRvYXN0KSB7XG4gICAgICB0aGlzLnN0YXRlLnRvYXN0LnRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhdGUudG9hc3QudGltZXIgPD0gMCkgdGhpcy5zdGF0ZS50b2FzdCA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLmRpc2NvdmVyeVB1bHNlKSB7XG4gICAgICB0aGlzLnN0YXRlLmRpc2NvdmVyeVB1bHNlLnRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZGlzY292ZXJ5UHVsc2UudGltZXIgPD0gMCkgdGhpcy5zdGF0ZS5kaXNjb3ZlcnlQdWxzZSA9IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgcHJlc2V0ID0gV09STERfUFJFU0VUU1t0aGlzLnN0YXRlLndvcmxkSWRdO1xuXG4gICAgLy8gQWR2YW5jZSBvcmJpdGFsIG1lYW4gYW5vbWFseSB3aGVuIHBsYXlpbmcgKG9yIGdlbnRseSBvbiB0aXRsZSBzY3JlZW4pXG4gICAgY29uc3Qgc2hvdWxkT3JiaXQgPVxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgfHwgKCF0aGlzLnN0YXRlLnBhdXNlZCAmJiAhdGhpcy5zdGF0ZS5hY3RpdmVNb2RhbCk7XG4gICAgY29uc3QgYmFzZU9tZWdhID0gdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgPyAwLjM2IDogMC40MiAqIHRoaXMuc3RhdGUub3JiaXRhbFNwZWVkO1xuICAgIGlmIChzaG91bGRPcmJpdCkge1xuICAgICAgdGhpcy5zdGF0ZS5tZWFuQW5vbWFseVJhZCA9ICh0aGlzLnN0YXRlLm1lYW5Bbm9tYWx5UmFkICsgYmFzZU9tZWdhICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICB9XG5cbiAgICB0aGlzLnNuYXBzaG90ID0gY29tcHV0ZU9yYml0YWxTbmFwc2hvdChcbiAgICAgIHRoaXMuc3RhdGUubWVhbkFub21hbHlSYWQsXG4gICAgICB0aGlzLnN0YXRlLmVjY2VudHJpY2l0eSxcbiAgICAgIHRoaXMuc3RhdGUuYXhpYWxUaWx0RGVnLFxuICAgICAgcHJlc2V0LmRpdXJuYWxQYXJhbGxheERlZyxcbiAgICApO1xuXG4gICAgLy8gUHJvamVjdCBhbGwgcmltIGZlYXR1cmVzIGZvciBjdXJyZW50IHdvcmxkXG4gICAgY29uc3Qgd29ybGRGZWF0dXJlcyA9IFJJTV9GRUFUVVJFUy5maWx0ZXIoKGYpID0+IGYud29ybGRJZCA9PT0gdGhpcy5zdGF0ZS53b3JsZElkKTtcbiAgICB0aGlzLnByb2plY3RlZEZlYXR1cmVzID0gd29ybGRGZWF0dXJlcy5tYXAoKGYpID0+XG4gICAgICBwcm9qZWN0RmVhdHVyZVRvRGlzYyhcbiAgICAgICAgZixcbiAgICAgICAgdGhpcy5zbmFwc2hvdC5saWJyYXRpb25Mb25EZWcsXG4gICAgICAgIHRoaXMuc25hcHNob3QubGlicmF0aW9uTGF0RGVnLFxuICAgICAgICB0aGlzLnN0YXRlLm9wdGljc1RpZXIsXG4gICAgICApLFxuICAgICk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmFjdGl2ZU1vZGFsKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gUmV0aWNsZSBpbnB1dCAoS2V5Ym9hcmQgKyBHYW1lcGFkICsgU2xldy10by10YXApXG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBsZXQgbW92ZVkgPSAwO1xuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dMZWZ0JykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0tleUEnKSkgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0Fycm93UmlnaHQnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnS2V5RCcpKSBtb3ZlWCArPSAxO1xuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dVcCcpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdLZXlXJykpIG1vdmVZIC09IDE7XG4gICAgaWYgKHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd0Rvd24nKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnS2V5UycpKSBtb3ZlWSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdGljayBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdIHx8IDApID4gMC4xOCkgbW92ZVggKz0gcGFkLmF4ZXNbMF07XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0gfHwgMCkgPiAwLjE4KSBtb3ZlWSArPSBwYWQuYXhlc1sxXTtcbiAgICB9XG5cbiAgICBjb25zdCByZXRpY2xlU3BlZWQgPSAwLjg1O1xuICAgIGlmIChNYXRoLmh5cG90KG1vdmVYLCBtb3ZlWSkgPiAwLjA1KSB7XG4gICAgICB0aGlzLnN0YXRlLnNsZXdUYXJnZXRYID0gbnVsbDtcbiAgICAgIHRoaXMuc3RhdGUuc2xld1RhcmdldFkgPSBudWxsO1xuICAgICAgY29uc3QgY2xhbXBlZCA9IHRoaXMuY2xhbXBSZXRpY2xlKFxuICAgICAgICB0aGlzLnN0YXRlLnJldGljbGVYICsgbW92ZVggKiByZXRpY2xlU3BlZWQgKiBkdCxcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWSArIG1vdmVZICogcmV0aWNsZVNwZWVkICogZHQsXG4gICAgICApO1xuICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWCA9IGNsYW1wZWQueDtcbiAgICAgIHRoaXMuc3RhdGUucmV0aWNsZVkgPSBjbGFtcGVkLnk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnNsZXdUYXJnZXRYICE9PSBudWxsICYmIHRoaXMuc3RhdGUuc2xld1RhcmdldFkgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5zdGF0ZS5zbGV3VGFyZ2V0WCAtIHRoaXMuc3RhdGUucmV0aWNsZVg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuc3RhdGUuc2xld1RhcmdldFkgLSB0aGlzLnN0YXRlLnJldGljbGVZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgMC4wMTUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWCA9IHRoaXMuc3RhdGUuc2xld1RhcmdldFg7XG4gICAgICAgIHRoaXMuc3RhdGUucmV0aWNsZVkgPSB0aGlzLnN0YXRlLnNsZXdUYXJnZXRZO1xuICAgICAgICB0aGlzLnN0YXRlLnNsZXdUYXJnZXRYID0gbnVsbDtcbiAgICAgICAgdGhpcy5zdGF0ZS5zbGV3VGFyZ2V0WSA9IG51bGw7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZGlzdCwgMi4yICogZHQpO1xuICAgICAgICB0aGlzLnN0YXRlLnJldGljbGVYICs9IChkeCAvIGRpc3QpICogc3RlcDtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gR2VudGxlIFwiS2VlcCBJbnN0cnVtZW50cyBDZW50ZXJlZFwiIHJvdGF0aW9uYWwgZHJpZnQgKHJlZHVjZWQgYnkgT3B0aWNzIHVwZ3JhZGVzKVxuICAgIGNvbnN0IG9wdGljc1NwZWMgPSBPUFRJQ1NfVElFUlNbdGhpcy5zdGF0ZS5vcHRpY3NUaWVyIC0gMV07XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdSZXRpY2xlICYmICF0aGlzLnN0YXRlLnBhdXNlZCkge1xuICAgICAgY29uc3QgZHJpZnRSYXRlID0gMC4wMjIgKiBvcHRpY3NTcGVjLmRyaWZ0UmVkdWN0aW9uO1xuICAgICAgY29uc3QgZHJpZnRYID0gTWF0aC5jb3ModGhpcy5zdGF0ZS5lbGFwc2VkVGltZSAqIDAuNykgKiBkcmlmdFJhdGUgKiBkdDtcbiAgICAgIGNvbnN0IGRyaWZ0WSA9IE1hdGguc2luKHRoaXMuc3RhdGUuZWxhcHNlZFRpbWUgKiAwLjUzKSAqIGRyaWZ0UmF0ZSAqIGR0O1xuICAgICAgY29uc3QgY2xhbXBlZCA9IHRoaXMuY2xhbXBSZXRpY2xlKHRoaXMuc3RhdGUucmV0aWNsZVggKyBkcmlmdFgsIHRoaXMuc3RhdGUucmV0aWNsZVkgKyBkcmlmdFkpO1xuICAgICAgdGhpcy5zdGF0ZS5yZXRpY2xlWCA9IGNsYW1wZWQueDtcbiAgICAgIHRoaXMuc3RhdGUucmV0aWNsZVkgPSBjbGFtcGVkLnk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2hlY2sgaWYgcmV0aWNsZSBpcyBjZW50ZXJlZCBvbiBhbiB1bmRpc2NvdmVyZWQgdmlzaWJsZSByaW0gY3JhdGVyXG4gICAgY29uc3QgbG9ja1JhZGl1cyA9IDAuMTU1O1xuICAgIGxldCBiZXN0VGFyZ2V0OiBQcm9qZWN0ZWRGZWF0dXJlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gbG9ja1JhZGl1cztcblxuICAgIGZvciAoY29uc3QgcGYgb2YgdGhpcy5wcm9qZWN0ZWRGZWF0dXJlcykge1xuICAgICAgaWYgKCFwZi52aXNpYmxlIHx8IHRoaXMuc3RhdGUuZGlzY292ZXJlZElkcy5oYXMocGYuZmVhdHVyZS5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodGhpcy5zdGF0ZS5yZXRpY2xlWCAtIHBmLm54LCB0aGlzLnN0YXRlLnJldGljbGVZIC0gcGYubnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RUYXJnZXQgPSBwZjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYmVzdFRhcmdldCkge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2Nhbm5pbmdGZWF0dXJlSWQgIT09IGJlc3RUYXJnZXQuZmVhdHVyZS5pZCkge1xuICAgICAgICB0aGlzLnN0YXRlLnNjYW5uaW5nRmVhdHVyZUlkID0gYmVzdFRhcmdldC5mZWF0dXJlLmlkO1xuICAgICAgICB0aGlzLnN0YXRlLnNjYW5Qcm9ncmVzcyA9IDA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Nhbl9sb2NrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB9XG4gICAgICAvLyBDbG9zZXIgdG8gY2VudGVyID0gZmFzdGVyLCBzdGVhZGllciBsb2NrXG4gICAgICBjb25zdCBjZW50ZXJpbmdRdWFsaXR5ID0gMSAtIGJlc3REaXN0IC8gbG9ja1JhZGl1cztcbiAgICAgIHRoaXMuc3RhdGUudHJhY2tpbmdTdGFiaWxpdHkgPSBNYXRoLm1pbigxLCB0aGlzLnN0YXRlLnRyYWNraW5nU3RhYmlsaXR5ICsgZHQgKiAwLjYpO1xuICAgICAgY29uc3Qgc2NhblJhdGUgPSAoMC43MiArIGNlbnRlcmluZ1F1YWxpdHkgKiAwLjM1KSAqIG9wdGljc1NwZWMuc2NhblNwZWVkTXVsdGlwbGllcjtcbiAgICAgIHRoaXMuc3RhdGUuc2NhblByb2dyZXNzICs9IHNjYW5SYXRlICogZHQ7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjYW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVEaXNjb3ZlcnkoYmVzdFRhcmdldCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuc2Nhbm5pbmdGZWF0dXJlSWQgPSBudWxsO1xuICAgICAgdGhpcy5zdGF0ZS5zY2FuUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnNjYW5Qcm9ncmVzcyAtIGR0ICogMC43NSk7XG4gICAgICB0aGlzLnN0YXRlLnRyYWNraW5nU3RhYmlsaXR5ID0gTWF0aC5tYXgoMC4yNSwgdGhpcy5zdGF0ZS50cmFja2luZ1N0YWJpbGl0eSAtIGR0ICogMC4yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlRGlzY292ZXJ5KHBmOiBQcm9qZWN0ZWRGZWF0dXJlKTogdm9pZCB7XG4gICAgY29uc3QgZiA9IHBmLmZlYXR1cmU7XG4gICAgdGhpcy5zdGF0ZS5kaXNjb3ZlcmVkSWRzLmFkZChmLmlkKTtcbiAgICBjb25zdCBzdGFiaWxpdHlCb251cyA9IHRoaXMuc3RhdGUudHJhY2tpbmdTdGFiaWxpdHkgPiAwLjc1ID8gMTUgOiAwO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gZi5wb2ludHMgKyBzdGFiaWxpdHlCb251cztcbiAgICB0aGlzLnN0YXRlLnNjYW5uaW5nRmVhdHVyZUlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNjYW5Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5kaXNjb3ZlcnlQdWxzZSA9IHsgbng6IHBmLm54LCBueTogcGYubnksIHRpbWVyOiAxLjEgfTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3JhdGVyX2Rpc2NvdmVyJyk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZSgyMCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMuYWRkKCdsaWJyYXRpb25fNTknKTtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLmFjdGl2ZU1vZGFsID0ge1xuICAgICAgdHlwZTogJ2ZhY3QnLFxuICAgICAgZmVhdHVyZUlkOiBmLmlkLFxuICAgICAgaXNOZXdEaXNjb3Zlcnk6IHRydWUsXG4gICAgfTtcblxuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgYENhdGFsb2dlZCAke2YubmFtZX0hICske2YucG9pbnRzfSBFUCR7c3RhYmlsaXR5Qm9udXMgPyBgICgrJHtzdGFiaWxpdHlCb251c30gU3RlYWR5IFRyYWNrISlgIDogJyd9YCxcbiAgICApO1xuXG4gICAgLy8gSWYgcGxheWVyIGp1c3QgZWFybmVkIGVub3VnaCBFUCBmb3IgT3B0aWNzIFRpZXIgMiBmb3IgdGhlIGZpcnN0IHRpbWUsIGhpbnQgaXRcbiAgICBpZiAodGhpcy5zdGF0ZS5vcHRpY3NUaWVyID09PSAxICYmIHRoaXMuc3RhdGUuc2NvcmUgPj0gT1BUSUNTX1RJRVJTWzFdLmNvc3QpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmFkZCgnb3B0aWNzX3VwZ3JhZGUnKTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBub3c7XG5cbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgdGhpcy5odWQuc3luYyh0aGlzLnN0YXRlLCB0aGlzLnNuYXBzaG90LCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlLCB0aGlzLnNuYXBzaG90LCB0aGlzLnByb2plY3RlZEZlYXR1cmVzLCB0aGlzLmFzc2V0cyk7XG5cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNlbGYuc3RhdGUuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLnN0YXRlLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAxLFxuICAgICAgICAgIHdvcmxkSWQ6IHNlbGYuc3RhdGUud29ybGRJZCxcbiAgICAgICAgICBlY2NlbnRyaWNpdHk6IE51bWJlcihzZWxmLnN0YXRlLmVjY2VudHJpY2l0eS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICBheGlhbFRpbHREZWc6IE51bWJlcihzZWxmLnN0YXRlLmF4aWFsVGlsdERlZy50b0ZpeGVkKDEpKSxcbiAgICAgICAgICB2aXNpYmxlUGVyY2VudDogTnVtYmVyKHNlbGYuc25hcHNob3QudG90YWxWaXNpYmxlUGVyY2VudC50b0ZpeGVkKDEpKSxcbiAgICAgICAgICBkaXNjb3ZlcmVkQ291bnQ6IHNlbGYuc3RhdGUuZGlzY292ZXJlZElkcy5zaXplLFxuICAgICAgICAgIG9wdGljc1RpZXI6IHNlbGYuc3RhdGUub3B0aWNzVGllcixcbiAgICAgICAgICB0dXRvcmlhbFN0ZXA6IHNlbGYuc3RhdGUudHV0b3JpYWxTdGVwLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgeDogTnVtYmVyKHNlbGYuc3RhdGUucmV0aWNsZVgudG9GaXhlZCgzKSksXG4gICAgICAgICAgICB5OiBOdW1iZXIoc2VsZi5zdGF0ZS5yZXRpY2xlWS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmh1ZC5zeW5jKHNlbGYuc3RhdGUsIHNlbGYuc25hcHNob3QsIHNlbGYuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgICAgc2VsZi5yZW5kZXJlci5yZW5kZXIoc2VsZi5zdGF0ZSwgc2VsZi5zbmFwc2hvdCwgc2VsZi5wcm9qZWN0ZWRGZWF0dXJlcywgc2VsZi5hc3NldHMpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldFdvcmxkKGlkOiBXb3JsZElkKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0V29ybGQoaWQpO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtcyhlY2NlbnRyaWNpdHk6IG51bWJlciwgYXhpYWxUaWx0RGVnOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZXRFY2NlbnRyaWNpdHkoZWNjZW50cmljaXR5KTtcbiAgICAgICAgc2VsZi5zZXRBeGlhbFRpbHQoYXhpYWxUaWx0RGVnKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgTHVuYXJMaWJyYXRpb25MYWIoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Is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QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxNQUNGLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsTUFDRixZQUFZO0FBQUEsSUFDZDtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsTUFDRixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxNQUNGLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLElBQ2Q7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxNQUNGLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFDRTtBQUFBLE1BQ0Ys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
