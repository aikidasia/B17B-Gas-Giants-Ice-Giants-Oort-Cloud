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

  // src/audio/labAudio.ts
  var LabAudio = class {
    manager;
    initialized = false;
    humOsc = null;
    humGain = null;
    humFilter = null;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "saturn_hexagon_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStart() {
      this.manager.unlock();
      if (!this.initialized) {
        this.initialized = true;
        void this.manager.load({
          bgm: "assets/audio/lab_ambient.mp3",
          click: "assets/audio/sfx_click.wav",
          tick: "assets/audio/sfx_tick.wav",
          lockin: "assets/audio/sfx_lockin.wav",
          ripple: "assets/audio/sfx_ripple.wav",
          popup: "assets/audio/sfx_popup.wav",
          milestone: "assets/audio/sfx_milestone.wav"
        }).then(() => {
          this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 700 });
        });
        this.setupFluidHum();
      }
    }
    setupFluidHum() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.humOsc) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 82;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxBus);
        osc.start();
        this.humOsc = osc;
        this.humFilter = filter;
        this.humGain = gain;
      } catch {
      }
    }
    updateFluidHum(spinRate, coherence, active) {
      const ctx = this.manager.context;
      if (!ctx || !this.humOsc || !this.humGain || !this.humFilter) return;
      const now = ctx.currentTime;
      const targetFreq = 65 + spinRate / 100 * 95;
      const targetGain = active && !this.manager.isMuted() ? 0.028 + coherence * 0.032 : 0;
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.humFilter.frequency.setTargetAtTime(140 + coherence * 260, now, 0.1);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.55, rate: 1, jitter: 0.04, minGapMs: 35 });
    }
    playTick(pitchFactor = 1) {
      this.manager.playSfx("tick", { volume: 0.32, rate: 0.85 + pitchFactor * 0.35, minGapMs: 45 });
    }
    playLockIn() {
      this.manager.playSfx("lockin", { volume: 0.78, minGapMs: 250 });
    }
    playRipple() {
      this.manager.playSfx("ripple", { volume: 0.72, minGapMs: 250 });
    }
    playPopup() {
      this.manager.playSfx("popup", { volume: 0.5, minGapMs: 120 });
    }
    playMilestone() {
      this.manager.playSfx("milestone", { volume: 0.75, minGapMs: 300 });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (this.humGain && this.manager.context) {
        this.humGain.gain.setTargetAtTime(muted ? 0 : 0.03, this.manager.context.currentTime, 0.06);
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/data/campaign.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "STEP 1 OF 4 \xB7 WELCOME TO THE LAB",
      title: "Recreate Saturn's Polar Hexagon!",
      body: "High above Saturn's north pole swirls a razor-sharp, 6-sided storm wider than two Earths. Real scientists reproduced this exact shape right here on Earth using a spinning tank of water!",
      calloutTitle: "Your Mission",
      calloutText: "Adjust the three lab controls to sculpt stable 3-, 5-, 6-, and 8-sided polygonal fluid waves. When a wave locks in, a golden ripple will reveal a real planetary science Field Note."
    },
    {
      kicker: "STEP 2 OF 4 \xB7 PLANETARY SPIN RATE",
      title: "Spin Rate Controls the Coriolis Force",
      body: "When a planet or water tank spins, moving fluid gets gently deflected sideways\u2014this is called the Coriolis effect. Faster spin packs more wave crests around the circle.",
      calloutTitle: "Quick Rule of Thumb",
      calloutText: "Lower Spin Rate creates fewer sides (like a 3-sided triangle). Higher Spin Rate creates more sides (like a 6-sided hexagon or 8-sided octagon)."
    },
    {
      kicker: "STEP 3 OF 4 \xB7 SHEAR & VISCOSITY",
      title: "Sculpting Corners with Shear & Viscosity",
      body: "Jet-Stream Shear is the speed difference between the fast inner fluid ring and slower outer ring. Fluid Viscosity is how thick or syrupy the liquid is\u2014like honey (high) vs. water (low).",
      calloutTitle: "Finding the Sweet Spot",
      calloutText: "Too much viscosity smears the polygon into a plain circle. Too little viscosity lets chaotic eddies break the shape apart!"
    },
    {
      kicker: "STEP 4 OF 4 \xB7 LOCK-IN & OSCILLOSCOPE",
      title: "Watch the Stability Meter & Side View",
      body: "Use the Top-Down Tank to see the geometric vortex take shape, and the Side-On Oscilloscope to inspect the curved water surface and live Rossby wave amplitude.",
      calloutTitle: "Locking the Wave",
      calloutText: "Follow the live tuning hint above the sliders. Once the Stability Meter reaches 100%, the wave locks in and reveals your next scientific discovery!"
    }
  ];
  var CONCEPTS = {
    coriolis: {
      id: "coriolis",
      term: "Coriolis Effect & Rossby Waves",
      plainDefinition: "On a spinning planet (or rotating lab tank), moving air or water curves sideways instead of traveling straight. This bending creates giant repeating ripples called Rossby waves.",
      whyItMatters: "Rossby waves steer Earth's jet streams and weather patterns\u2014and on giant gas planets like Saturn, they can wrap all the way around the pole into a closed polygon!",
      tryThis: "Slide Planetary Spin Rate slowly up and down while watching the Side-On tank: notice how faster spin curves the water surface deeper at the center!"
    },
    shear: {
      id: "shear",
      term: "Differential Jet-Stream Shear",
      plainDefinition: "Shear happens when two neighboring bands of fluid slide past each other at different speeds\u2014like a fast lane on a highway next to a slow lane.",
      whyItMatters: "Strong shear rolls up the boundary into swirling mini-vortices (eddies) that push against the jet stream, flattening the circular flow into straight polygon edges.",
      tryThis: "Keep Spin Rate steady and raise Jet-Stream Shear: watch the outer eddies sharpen the polygon's corners."
    },
    viscosity: {
      id: "viscosity",
      term: "Fluid Viscosity & Damping",
      plainDefinition: "Viscosity measures how sticky or thick a fluid is. Maple syrup has high viscosity; thin air or water has low viscosity.",
      whyItMatters: "In a lab tank, scientists mix glycerol into water to tune viscosity. Just enough viscosity smooths out noisy splashes so a crisp 6-sided Saturn hexagon can lock into place.",
      tryThis: "Lower Fluid Viscosity to ~30 cP for Saturn's Hexagon\u2014if you go too low, watch turbulence scramble the jet!"
    },
    scaling: {
      id: "scaling",
      term: "Dimensionless Scaling (Rossby & Reynolds)",
      plainDefinition: "Scientists compare a 30-centimeter tabletop water tank to a 120,000-kilometer planet using pure ratios called Rossby (Ro) and Reynolds (Re) numbers.",
      whyItMatters: "If two fluids share the same Rossby and Reynolds numbers, they behave identically\u2014letting researchers test distant gas-giant storms right inside a university lab!",
      tryThis: "Check the Ro and Re readouts on the Oscilloscope panel as you push into the extreme 8-sided Octagon regime."
    }
  };
  var MILESTONES = [
    {
      id: "m1_triangle",
      index: 0,
      shortLabel: "M1 \xB7 3-Side",
      title: "3-Sided Triangular Vortex",
      atmosphereLabel: "Lab Calibration Tank (Water-Glycerol)",
      targetSides: 3,
      targetParams: { spinRate: 30, shear: 35, viscosity: 60 },
      startParams: { spinRate: 20, shear: 22, viscosity: 74 },
      tolerance: { spin: 12, shear: 12, viscosity: 15 },
      conceptId: "coriolis",
      fieldNote: {
        id: "note_triangle",
        milestoneId: "m1_triangle",
        sides: 3,
        title: "Field Note 01: Birth of a Rossby Polygon",
        subtitle: "Mode m = 3 \xB7 Slow-Spin Laboratory Tank",
        summary: "You locked a 3-sided standing Rossby wave! Even in a round cylindrical tank, rotating fluid naturally breaks circular symmetry into a geometric triangle when the jet stream shears against slower surrounding water.",
        realWorldFact: "In 2010, fluid physicists at Oxford University spun a 30-cm acrylic tank on a turntable and generated triangles, squares, pentagons, and hexagons\u2014proving Saturn's storm needs no solid mountain or rocky core underneath.",
        labConnection: "Low Spin Rate + thicker fluid (60 cP) allows only 3 long wavelengths to fit around the polar ring."
      }
    },
    {
      id: "m2_pentagon",
      index: 1,
      shortLabel: "M2 \xB7 5-Side",
      title: "5-Sided Pentagonal Wave",
      atmosphereLabel: "Ice-Giant Polar Jet Preset",
      targetSides: 5,
      targetParams: { spinRate: 54, shear: 58, viscosity: 42 },
      startParams: { spinRate: 38, shear: 42, viscosity: 58 },
      tolerance: { spin: 11, shear: 11, viscosity: 14 },
      conceptId: "shear",
      fieldNote: {
        id: "note_pentagon",
        milestoneId: "m2_pentagon",
        sides: 5,
        title: "Field Note 02: Shear-Sculpted Corners",
        subtitle: "Mode m = 5 \xB7 Differential Jet-Stream Instability",
        summary: "By boosting both Spin Rate and Jet-Stream Shear, you folded the circular current into a 5-sided pentagon! Five counter-rotating teal eddies now nestle outside the golden vertices, holding each straight wall taut.",
        realWorldFact: "NASA's Juno spacecraft discovered persistent geometric cyclone polygons around Jupiter's poles too\u2014a pentagon of 5 storms encircling Jupiter's south pole and an octagon of 8 around its north pole!",
        labConnection: "Higher differential shear supplies the energy that bends the jet into sharper, shorter facets."
      }
    },
    {
      id: "m3_hexagon",
      index: 2,
      shortLabel: "M3 \xB7 6-Side",
      title: "Saturn's Polar Hexagon",
      atmosphereLabel: "Saturn North Pole (78\xB0N Latitude)",
      targetSides: 6,
      targetParams: { spinRate: 68, shear: 70, viscosity: 30 },
      startParams: { spinRate: 54, shear: 58, viscosity: 44 },
      tolerance: { spin: 10, shear: 10, viscosity: 13 },
      conceptId: "viscosity",
      fieldNote: {
        id: "note_hexagon",
        milestoneId: "m3_hexagon",
        sides: 6,
        title: "Field Note 03: Saturn's 29,000-km Hexagon",
        subtitle: "Mode m = 6 \xB7 Cassini 13-Year Odyssey Observation",
        summary: "Magnificent! You reproduced Saturn's iconic 6-sided north-pole jet stream. Winds race around this golden-ochre hexagon at over 320 km/h (200 mph), enclosing a massive central hurricane eye right at the pole.",
        realWorldFact: "First glimpsed by Voyager in 1981 and studied for 13 years by Cassini (2004\u20132017), Saturn's Hexagon is wider than two Earths side-by-side. Over Saturn's seasons, sunlight shifted its polar haze from deep winter teal to golden-ochre!",
        labConnection: "Low viscosity (30 cP) paired with brisk spin and strong shear locks the exact m = 6 standing Rossby wave."
      }
    },
    {
      id: "m4_octagon",
      index: 3,
      shortLabel: "M4 \xB7 8-Side",
      title: "8-Sided Octagonal Jet Stream",
      atmosphereLabel: "Super-Rotating Gas Giant Extreme",
      targetSides: 8,
      targetParams: { spinRate: 92, shear: 92, viscosity: 16 },
      startParams: { spinRate: 72, shear: 74, viscosity: 30 },
      tolerance: { spin: 10, shear: 10, viscosity: 12 },
      conceptId: "scaling",
      fieldNote: {
        id: "note_octagon",
        milestoneId: "m4_octagon",
        sides: 8,
        title: "Field Note 04: Scaling Tanks to Giant Planets",
        subtitle: "Mode m = 8 \xB7 High-Reynolds Super-Rotating Regime",
        summary: "Incredible precision! At extreme spin, strong shear, and very low viscosity, you stabilized an 8-sided octagonal Rossby wave on the razor's edge of turbulence.",
        realWorldFact: "Planetary scientists use dimensionless Rossby and Reynolds numbers to bridge scales of 400 million to 1\u2014connecting tabletop water tanks directly to Saturn, Jupiter, and distant exoplanets.",
        labConnection: "Campaign complete! Try Free Lab Sandbox to explore every polygon from 3 to 8 sides."
      }
    }
  ];

  // src/render/tankRenderer.ts
  var TankRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/bg_observatory.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(sim, analysis, viewMode, insets, isTitleScreen) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      this.drawBackground(ctx, w, h);
      const padX = Math.max(12, insets.left);
      const padR = Math.max(12, insets.right);
      const topY = isTitleScreen ? 16 : Math.max(16, insets.top + 8);
      const botY = isTitleScreen ? h - 16 : Math.min(h - 16, h - insets.bottom - 8);
      const stageW = Math.max(200, w - padX - padR);
      const stageH = Math.max(140, botY - topY);
      if (isTitleScreen || viewMode === "top") {
        const cx = padX + stageW * 0.5;
        const cy = topY + stageH * 0.48;
        const radius = Math.max(54, Math.min(stageW * 0.42, (stageH - 28) * 0.43));
        this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, !isTitleScreen);
        return;
      }
      if (viewMode === "side") {
        const panelW = Math.min(stageW * 0.94, 860);
        const panelH = Math.min(stageH * 0.92, 460);
        const px = padX + (stageW - panelW) * 0.5;
        const py = topY + (stageH - panelH) * 0.5;
        this.drawSideOscilloscope(ctx, sim, analysis, px, py, panelW, panelH);
        return;
      }
      const isPortrait = stageH > stageW * 1.05;
      if (isPortrait) {
        const tankAreaH = stageH * 0.57;
        const cx = padX + stageW * 0.5;
        const cy = topY + tankAreaH * 0.47;
        const radius = Math.max(48, Math.min(stageW * 0.4, (tankAreaH - 22) * 0.42));
        this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, true);
        const oscY = topY + tankAreaH + 6;
        const oscH = Math.max(92, stageH - tankAreaH - 6);
        this.drawSideOscilloscope(ctx, sim, analysis, padX, oscY, stageW, oscH);
      } else {
        const gap = Math.min(20, stageW * 0.025);
        const leftW = stageW * 0.52;
        const rightW = stageW - leftW - gap;
        const cx = padX + leftW * 0.5;
        const cy = topY + stageH * 0.475;
        const radius = Math.max(56, Math.min(leftW * 0.43, (stageH - 28) * 0.43));
        this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, true);
        const oscH = Math.min(stageH * 0.9, Math.max(170, radius * 1.92));
        const oscY = topY + (stageH - oscH) * 0.5;
        this.drawSideOscilloscope(ctx, sim, analysis, padX + leftW + gap, oscY, rightW, oscH);
      }
    }
    drawBackground(ctx, w, h) {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#0a2d33");
      grad.addColorStop(0.55, "#061c21");
      grad.addColorStop(1, "#030e11");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
        const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.46;
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
        ctx.restore();
      }
    }
    drawTopDownTank(ctx, sim, analysis, cx, cy, radius, showCaption = true) {
      ctx.save();
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.18);
      halo.addColorStop(0, analysis.isLocked ? "rgba(242, 193, 78, 0.28)" : "rgba(29, 138, 147, 0.22)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();
      const bezelR = radius * 1.07;
      ctx.beginPath();
      ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
      ctx.fillStyle = "#072227";
      ctx.fill();
      ctx.lineWidth = Math.max(2, radius * 0.022);
      ctx.strokeStyle = analysis.isLocked ? "#f2c14e" : "rgba(212, 155, 53, 0.58)";
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sim.tankAngle);
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * Math.PI * 2;
        const major = i % 3 === 0;
        const r0 = radius * 1.015;
        const r1 = radius * (major ? 1.062 : 1.042);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.strokeStyle = major ? "rgba(242, 193, 78, 0.72)" : "rgba(77, 224, 216, 0.32)";
        ctx.lineWidth = major ? 1.6 : 1;
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      const fluidGrad = ctx.createRadialGradient(cx, cy, radius * 0.04, cx, cy, radius);
      const goldBoost = 0.25 + sim.smoothCoherence * 0.45;
      fluidGrad.addColorStop(0, "#f2c14e");
      fluidGrad.addColorStop(0.14, "#c78b2a");
      fluidGrad.addColorStop(0.36, "#387e7d");
      fluidGrad.addColorStop(0.56, `rgba(212, 155, 53, ${0.42 + goldBoost * 0.35})`);
      fluidGrad.addColorStop(0.74, "#0e4d52");
      fluidGrad.addColorStop(1, "#052228");
      ctx.fillStyle = fluidGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      const bandConfigs = [
        { rNorm: 0.86, fill: "rgba(11, 56, 62, 0.55)", stroke: "rgba(29, 138, 147, 0.25)", lw: 1.5 },
        { rNorm: 0.72, fill: "rgba(18, 88, 94, 0.52)", stroke: "rgba(77, 224, 216, 0.32)", lw: 1.8 },
        { rNorm: 0.6, fill: "rgba(212, 155, 53, 0.32)", stroke: "rgba(242, 193, 78, 0.78)", lw: 2.8 },
        { rNorm: 0.53, fill: "rgba(242, 193, 78, 0.24)", stroke: "rgba(255, 226, 153, 0.92)", lw: 3.2 },
        { rNorm: 0.43, fill: "rgba(21, 96, 102, 0.56)", stroke: "rgba(77, 224, 216, 0.38)", lw: 1.8 },
        { rNorm: 0.28, fill: "rgba(166, 114, 34, 0.45)", stroke: "rgba(242, 193, 78, 0.45)", lw: 1.4 }
      ];
      const steps = 128;
      for (const band of bandConfigs) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const theta = i / steps * Math.PI * 2;
          const r = radius * band.rNorm * sim.polygonRadiusFactor(theta, band.rNorm);
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = band.fill;
        ctx.fill();
        ctx.strokeStyle = band.stroke;
        ctx.lineWidth = band.lw * (0.65 + sim.smoothCoherence * 0.55);
        ctx.stroke();
      }
      const eddyCount = Math.max(3, Math.round(sim.smoothSides));
      if (sim.smoothCoherence > 0.32) {
        const eddyAlpha = Math.min(0.65, (sim.smoothCoherence - 0.3) * 0.9);
        for (let k = 0; k < eddyCount; k++) {
          const theta = sim.wavePhase + (k + 0.5) / eddyCount * Math.PI * 2;
          const rCenter = radius * 0.71;
          const ex = cx + Math.cos(theta) * rCenter;
          const ey = cy + Math.sin(theta) * rCenter;
          const er = radius * (0.095 - eddyCount * 5e-3);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(-sim.time * 2.2 + k);
          ctx.strokeStyle = `rgba(77, 224, 216, ${eddyAlpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(6, er), 0.3, Math.PI * 1.65);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(3, er * 0.52), 1.2, Math.PI * 2.3);
          ctx.stroke();
          ctx.restore();
        }
      }
      for (let i = 0; i < sim.particles.length; i++) {
        const p = sim.particles[i];
        const rFactor = sim.polygonRadiusFactor(p.angle, p.radiusNorm);
        const r = radius * p.radiusNorm * rFactor;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r;
        const trailAngle = p.angle - (0.045 + sim.params.shear / 100 * 0.055) * (p.band === 2 ? 1.45 : 0.85);
        const rPrev = radius * p.radiusNorm * sim.polygonRadiusFactor(trailAngle, p.radiusNorm);
        const px = cx + Math.cos(trailAngle) * rPrev;
        const py = cy + Math.sin(trailAngle) * rPrev;
        const isGold = p.hueMix > 0.52;
        const alpha = p.alpha * (p.band === 2 ? 0.92 : 0.68);
        ctx.strokeStyle = isGold ? `rgba(242, 193, 78, ${alpha})` : `rgba(77, 224, 216, ${alpha * 0.82})`;
        ctx.lineWidth = p.size * (radius / 210);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      const eyeR = radius * 0.14;
      const eyeGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, eyeR);
      eyeGrad.addColorStop(0, "#3a1f08");
      eyeGrad.addColorStop(0.45, "#d49b35");
      eyeGrad.addColorStop(0.78, "#f2c14e");
      eyeGrad.addColorStop(1, "rgba(242, 193, 78, 0)");
      ctx.fillStyle = eyeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, eyeR, 0, Math.PI * 2);
      ctx.fill();
      if (analysis.lockProgress > 0.15 || analysis.isLocked) {
        const overlayAlpha = analysis.isLocked ? 0.85 : analysis.lockProgress * 0.72;
        const m = Math.max(3, Math.round(sim.smoothSides));
        ctx.save();
        ctx.strokeStyle = `rgba(255, 233, 166, ${overlayAlpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        for (let k = 0; k <= m; k++) {
          const theta = sim.wavePhase + k / m * Math.PI * 2;
          const r = radius * 0.56 * sim.polygonRadiusFactor(theta, 0.56);
          const vx = cx + Math.cos(theta) * r;
          const vy = cy + Math.sin(theta) * r;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        for (let k = 0; k < m; k++) {
          const theta = sim.wavePhase + k / m * Math.PI * 2;
          const r = radius * 0.56 * sim.polygonRadiusFactor(theta, 0.56);
          ctx.fillStyle = `rgba(255, 240, 188, ${overlayAlpha})`;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(theta) * r, cy + Math.sin(theta) * r, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (sim.ripple.active) {
        const p = sim.ripple.progress;
        const rWave = radius * (0.12 + p * 0.96);
        const fade = (1 - p) * (1 - p);
        ctx.save();
        ctx.strokeStyle = `rgba(242, 193, 78, ${fade * 0.95})`;
        ctx.lineWidth = 5 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, rWave, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(77, 224, 216, ${fade * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, rWave * 0.84), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (analysis.lockProgress > 0.01) {
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          bezelR + 4,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * analysis.lockProgress
        );
        ctx.strokeStyle = analysis.isLocked ? "#5be3a8" : "#f2c14e";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      if (showCaption) {
        const shortCap = radius < 110;
        ctx.font = `700 ${shortCap ? 10 : 11}px "Space Mono", monospace`;
        ctx.fillStyle = "rgba(155, 196, 199, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText(
          shortCap ? `TOP-DOWN \xB7 ${analysis.detectedSides >= 3 ? `m = ${analysis.detectedSides}` : "TUNING"}` : `TOP-DOWN ROTATING TANK \xB7 ${analysis.detectedSides >= 3 ? `m = ${analysis.detectedSides}` : "TRANSITIONAL"}`,
          cx,
          cy + bezelR + 15
        );
      }
      ctx.restore();
    }
    drawSideOscilloscope(ctx, sim, analysis, x, y, w, h) {
      ctx.save();
      const r = 12;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = "rgba(5, 22, 26, 0.86)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = analysis.isLocked ? "rgba(242, 193, 78, 0.78)" : "rgba(77, 224, 216, 0.34)";
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, w - 2, h - 2, r - 1);
      ctx.clip();
      const gridStep = 24;
      ctx.strokeStyle = "rgba(77, 224, 216, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = x + gridStep; gx < x + w; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      for (let gy = y + gridStep; gy < y + h; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
      }
      const compact = h < 165 || w < 300;
      const narrow = w < 300;
      const headerH = compact ? 22 : 28;
      ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = "#4de0d8";
      ctx.textAlign = "left";
      ctx.fillText(narrow ? "SIDE-ON WAVE" : "SIDE-ON TANK & ROSSBY OSCILLOSCOPE", x + 10, y + (compact ? 15 : 19));
      ctx.fillStyle = "#f2c14e";
      ctx.textAlign = "right";
      ctx.fillText(
        narrow ? `Ro ${analysis.rossbyNumber.toFixed(2)}` : `Ro ${analysis.rossbyNumber.toFixed(2)}  Re ${analysis.reynoldsNumber}`,
        x + w - 10,
        y + (compact ? 15 : 19)
      );
      const innerTop = y + headerH + 4;
      const innerH = h - headerH - 12;
      const crossH = innerH * 0.5;
      const waveTop = innerTop + crossH + 8;
      const waveH = innerH - crossH - 8;
      const tankW = Math.min(w - 36, crossH * 3.1);
      const tankX = x + (w - tankW) * 0.5;
      const tankY = innerTop + 4;
      const tankH = Math.max(36, crossH - 12);
      const spinNorm = sim.params.spinRate / 100;
      const dip = tankH * (0.08 + spinNorm * 0.34);
      const surfEdgeY = tankY + tankH * 0.24;
      ctx.beginPath();
      ctx.moveTo(tankX, surfEdgeY);
      ctx.quadraticCurveTo(tankX + tankW * 0.5, surfEdgeY + dip * 2, tankX + tankW, surfEdgeY);
      ctx.lineTo(tankX + tankW, tankY + tankH);
      ctx.lineTo(tankX, tankY + tankH);
      ctx.closePath();
      const waterGrad = ctx.createLinearGradient(tankX, tankY, tankX + tankW, tankY);
      waterGrad.addColorStop(0, "rgba(14, 77, 82, 0.72)");
      waterGrad.addColorStop(0.24, "rgba(212, 155, 53, 0.45)");
      waterGrad.addColorStop(0.5, "rgba(242, 193, 78, 0.62)");
      waterGrad.addColorStop(0.76, "rgba(212, 155, 53, 0.45)");
      waterGrad.addColorStop(1, "rgba(14, 77, 82, 0.72)");
      ctx.fillStyle = waterGrad;
      ctx.fill();
      const colCount = 6;
      for (let i = 1; i < colCount; i++) {
        const frac = i / colCount;
        const cxCol = tankX + tankW * frac;
        const wobble = Math.sin(sim.time * 3 + i * 1.4) * (2 + sim.smoothTurbulence * 5);
        const u = (frac - 0.5) * 2;
        const surfY = surfEdgeY + dip * (1 - u * u);
        ctx.beginPath();
        ctx.moveTo(cxCol + wobble, surfY + 2);
        ctx.lineTo(cxCol - wobble * 0.4, tankY + tankH - 2);
        ctx.strokeStyle = i === 2 || i === 4 ? "rgba(242, 193, 78, 0.65)" : "rgba(77, 224, 216, 0.32)";
        ctx.lineWidth = i === 2 || i === 4 ? 2 : 1.2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(tankX, surfEdgeY);
      ctx.quadraticCurveTo(tankX + tankW * 0.5, surfEdgeY + dip * 2, tankX + tankW, surfEdgeY);
      ctx.strokeStyle = "#4de0d8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(242, 193, 78, 0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tankX, tankY);
      ctx.lineTo(tankX, tankY + tankH);
      ctx.lineTo(tankX + tankW, tankY + tankH);
      ctx.lineTo(tankX + tankW, tankY);
      ctx.stroke();
      const innerRingW = tankW * 0.52;
      ctx.fillStyle = "rgba(242, 193, 78, 0.85)";
      ctx.fillRect(tankX + (tankW - innerRingW) * 0.5, tankY + tankH + 2, innerRingW, 4);
      const oscX = x + 14;
      const oscW = w - 28;
      const oscMidY = waveTop + waveH * 0.52;
      const oscAmpPx = Math.max(10, waveH * 0.38) * (0.28 + sim.smoothCoherence * 0.72);
      ctx.strokeStyle = "rgba(155, 196, 199, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(oscX, oscMidY);
      ctx.lineTo(oscX + oscW, oscMidY);
      ctx.stroke();
      if (analysis.targetSides) {
        ctx.save();
        ctx.strokeStyle = "rgba(77, 224, 216, 0.32)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const u = i / 96;
          const theta = u * Math.PI * 2;
          const val = Math.cos(analysis.targetSides * (theta - sim.wavePhase));
          const px = oscX + u * oscW;
          const py = oscMidY - val * Math.max(10, waveH * 0.34);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = analysis.isLocked ? "#5be3a8" : "#f2c14e";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = analysis.isLocked ? "rgba(91, 227, 168, 0.7)" : "rgba(242, 193, 78, 0.65)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      const samples = 110;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const theta = u * Math.PI * 2;
        const factor = (sim.polygonRadiusFactor(theta, 0.56) - 1) / Math.max(0.04, sim.smoothAmp);
        const px = oscX + u * oscW;
        const py = oscMidY - factor * oscAmpPx;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      if (!compact) {
        ctx.font = '400 10px "Space Mono", monospace';
        ctx.fillStyle = "rgba(155, 196, 199, 0.78)";
        ctx.textAlign = "left";
        ctx.fillText("0\xB0", oscX, waveTop + waveH - 2);
        ctx.textAlign = "center";
        ctx.fillText(`WAVE TRACE (360\xB0 AZIMUTH) \xB7 COHERENCE ${Math.round(analysis.coherence * 100)}%`, oscX + oscW * 0.5, waveTop + waveH - 2);
        ctx.textAlign = "right";
        ctx.fillText("360\xB0", oscX + oscW, waveTop + waveH - 2);
      }
      ctx.restore();
      ctx.restore();
    }
  };

  // src/sim/fluidSim.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var FluidTankSim = class {
    params = { spinRate: 68, shear: 70, viscosity: 30 };
    time = 0;
    tankAngle = 0;
    wavePhase = 0;
    particles = [];
    ripple = { active: false, progress: 0, sides: 6, originTime: 0 };
    // Smoothed visual state for buttery transitions
    smoothSides = 6;
    smoothAmp = 0.12;
    smoothCoherence = 0.85;
    smoothTurbulence = 0.05;
    lockProgress = 0;
    isLocked = false;
    lockedSides = 0;
    activeMilestone = null;
    isSandbox = false;
    onLockCallback = null;
    constructor(particleCount = 860) {
      this.initParticles(particleCount);
    }
    initParticles(count) {
      this.particles = [];
      let seed = 133742;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < count; i++) {
        const rRoll = rand();
        let band = 2;
        let radiusNorm = 0.56;
        let hueMix = 0.8;
        let size = 2;
        if (rRoll < 0.11) {
          band = 0;
          radiusNorm = 0.04 + rand() * 0.14;
          hueMix = 0.92;
          size = 1.6 + rand() * 1.4;
        } else if (rRoll < 0.3) {
          band = 1;
          radiusNorm = 0.19 + rand() * 0.25;
          hueMix = 0.55 + rand() * 0.3;
          size = 1.5 + rand() * 1.4;
        } else if (rRoll < 0.64) {
          band = 2;
          radiusNorm = 0.45 + rand() * 0.2;
          hueMix = 0.78 + rand() * 0.22;
          size = 1.9 + rand() * 1.8;
        } else if (rRoll < 0.84) {
          band = 3;
          radiusNorm = 0.66 + rand() * 0.15;
          hueMix = 0.12 + rand() * 0.28;
          size = 1.6 + rand() * 1.5;
        } else {
          band = 4;
          radiusNorm = 0.82 + rand() * 0.13;
          hueMix = 0.05 + rand() * 0.2;
          size = 1.4 + rand() * 1.2;
        }
        this.particles.push({
          angle: rand() * Math.PI * 2,
          band,
          radiusNorm,
          speedOffset: 0.82 + rand() * 0.36,
          size,
          hueMix,
          alpha: 0.45 + rand() * 0.5
        });
      }
    }
    setTarget(milestone, isSandbox) {
      this.activeMilestone = milestone;
      this.isSandbox = isSandbox;
      this.lockProgress = 0;
      this.isLocked = false;
      this.lockedSides = 0;
    }
    setOnLock(cb) {
      this.onLockCallback = cb;
    }
    setParams(next) {
      if (typeof next.spinRate === "number" && Number.isFinite(next.spinRate)) {
        this.params.spinRate = clamp(next.spinRate, 10, 100);
      }
      if (typeof next.shear === "number" && Number.isFinite(next.shear)) {
        this.params.shear = clamp(next.shear, 10, 100);
      }
      if (typeof next.viscosity === "number" && Number.isFinite(next.viscosity)) {
        this.params.viscosity = clamp(next.viscosity, 10, 100);
      }
    }
    triggerRipple(sides) {
      this.ripple = {
        active: true,
        progress: 0,
        sides,
        originTime: this.time
      };
    }
    analyze() {
      const { spinRate, shear, viscosity } = this.params;
      const rossbyNumber = Number((shear / Math.max(12, spinRate) * 0.42).toFixed(2));
      const reynoldsNumber = Math.round(shear * 18 / Math.max(8, viscosity) * 45);
      const ekmanNumber = Number((viscosity / Math.max(15, spinRate) * 85e-4).toFixed(4));
      const rawMode = clamp(
        1.55 + 0.034 * spinRate + 0.038 * shear - 0.015 * viscosity,
        2.2,
        8.8
      );
      const nearestInt = clamp(Math.round(rawMode), 3, 8);
      const modeFracErr = Math.abs(rawMode - nearestInt);
      const balanceDiff = Math.abs(shear - spinRate);
      const balanceScore = clamp(1 - Math.max(0, balanceDiff - 14) / 50, 0, 1);
      const idealViscForMode = clamp(92 - nearestInt * 9.5, 14, 72);
      const viscDiff = Math.abs(viscosity - idealViscForMode);
      const viscScore = clamp(1 - Math.max(0, viscDiff - 12) / 48, 0, 1);
      const turbulence = clamp(
        (shear - viscosity * 1.45 - 22) / 60 * 0.85,
        0,
        1
      );
      const damping = clamp((viscosity - shear * 0.9 - 24) / 45, 0, 1);
      const modeClarity = clamp(1 - modeFracErr * 2.1, 0, 1);
      const coherence = clamp(
        modeClarity * 0.5 + balanceScore * 0.25 + viscScore * 0.25 - turbulence * 0.35 - damping * 0.4,
        0.08,
        1
      );
      const detectedSides = damping > 0.65 || coherence < 0.24 ? 0 : nearestInt;
      const amplitude = clamp((0.04 + 0.145 * coherence) * (1 - damping * 0.7), 0.015, 0.19);
      let matchScore = coherence;
      let targetSides = null;
      let hint = "Experiment freely \u2014 hold steady on any polygon to lock it!";
      if (!this.isSandbox && this.activeMilestone) {
        const m = this.activeMilestone;
        targetSides = m.targetSides;
        const dSpin = Math.abs(spinRate - m.targetParams.spinRate) / m.tolerance.spin;
        const dShear = Math.abs(shear - m.targetParams.shear) / m.tolerance.shear;
        const dVisc = Math.abs(viscosity - m.targetParams.viscosity) / m.tolerance.viscosity;
        const paramDist = Math.sqrt((dSpin * dSpin + dShear * dShear + dVisc * dVisc) / 3);
        const paramScore = clamp(1 - Math.max(0, paramDist - 0.35) * 0.58, 0, 1);
        const sideBonus = detectedSides === targetSides ? 1 : clamp(1 - Math.abs(rawMode - targetSides) * 0.45, 0, 0.65);
        matchScore = clamp(paramScore * 0.65 + sideBonus * 0.35, 0, 1);
        if (this.isLocked) {
          hint = `Locked! ${targetSides}-sided Rossby wave stabilized.`;
        } else if (matchScore >= 0.78) {
          hint = `HOLD STEADY \u2014 Locking ${targetSides}-sided wave...`;
        } else {
          const hints = [];
          if (spinRate < m.targetParams.spinRate - m.tolerance.spin * 0.7) hints.push("Raise Spin Rate");
          else if (spinRate > m.targetParams.spinRate + m.tolerance.spin * 0.7) hints.push("Lower Spin Rate");
          if (shear < m.targetParams.shear - m.tolerance.shear * 0.7) hints.push("Raise Shear");
          else if (shear > m.targetParams.shear + m.tolerance.shear * 0.7) hints.push("Lower Shear");
          if (viscosity < m.targetParams.viscosity - m.tolerance.viscosity * 0.7) hints.push("Raise Viscosity");
          else if (viscosity > m.targetParams.viscosity + m.tolerance.viscosity * 0.7) hints.push("Lower Viscosity");
          hint = hints.length > 0 ? `Tip: ${hints.slice(0, 2).join(" & ")}` : `Almost there! Fine-tune for ${targetSides} crisp sides.`;
        }
      } else if (this.isSandbox) {
        if (detectedSides >= 3 && coherence >= 0.8) {
          hint = `Stable ${detectedSides}-sided polygon detected! Hold to pulse ripple.`;
        } else if (damping > 0.55) {
          hint = "Fluid is very thick \u2014 lower Viscosity to let waves form.";
        } else if (turbulence > 0.45) {
          hint = "Turbulent flow \u2014 raise Viscosity slightly to sharpen edges.";
        } else {
          hint = "Balance Spin Rate & Shear to lock a 3, 4, 5, 6, 7, or 8-sided wave.";
        }
      }
      return {
        rawMode,
        detectedSides,
        targetSides,
        coherence,
        matchScore,
        amplitude,
        turbulence,
        rossbyNumber,
        reynoldsNumber,
        ekmanNumber,
        lockProgress: this.lockProgress,
        isLocked: this.isLocked,
        hint
      };
    }
    step(dt, allowLocking = true) {
      const safeDt = clamp(dt, 0, 0.1);
      this.time += safeDt;
      const analysis = this.analyze();
      const lerp = 1 - Math.exp(-safeDt * 6.5);
      const visualTargetSides = analysis.detectedSides >= 3 ? analysis.detectedSides : analysis.rawMode;
      this.smoothSides += (visualTargetSides - this.smoothSides) * lerp;
      this.smoothAmp += (analysis.amplitude - this.smoothAmp) * lerp;
      this.smoothCoherence += (analysis.coherence - this.smoothCoherence) * lerp;
      this.smoothTurbulence += (analysis.turbulence - this.smoothTurbulence) * lerp;
      const omegaTank = 0.25 + this.params.spinRate / 100 * 1.45;
      this.tankAngle = (this.tankAngle + omegaTank * safeDt) % (Math.PI * 2);
      const waveDrift = omegaTank * 0.18 + this.params.shear / 100 * 0.22;
      this.wavePhase = (this.wavePhase + waveDrift * safeDt) % (Math.PI * 2);
      const shearFactor = this.params.shear / 100;
      const spinFactor = this.params.spinRate / 100;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        let angVel = 0.35 + spinFactor * 0.85;
        if (p.band === 0) {
          angVel *= 2.1;
        } else if (p.band === 1) {
          angVel *= 1.35 + shearFactor * 0.55;
        } else if (p.band === 2) {
          angVel *= 1.15 + shearFactor * 1.25;
        } else if (p.band === 3) {
          angVel *= 0.45 + (1 - shearFactor) * 0.35;
        } else {
          angVel *= 0.32;
        }
        p.angle = (p.angle + angVel * p.speedOffset * safeDt) % (Math.PI * 2);
      }
      if (allowLocking) {
        const lockThreshold = this.isSandbox ? 0.82 : 0.78;
        const canLock = this.isSandbox ? analysis.detectedSides >= 3 && analysis.coherence >= lockThreshold : analysis.matchScore >= lockThreshold;
        if (canLock) {
          if (!this.isLocked || this.isSandbox && this.lockedSides !== analysis.detectedSides) {
            this.lockProgress = clamp(this.lockProgress + safeDt * 0.48, 0, 1);
            if (this.lockProgress >= 1) {
              this.isLocked = true;
              this.lockedSides = this.isSandbox ? analysis.detectedSides : this.activeMilestone?.targetSides ?? analysis.detectedSides;
              this.triggerRipple(this.lockedSides);
              if (this.onLockCallback) {
                this.onLockCallback(this.lockedSides);
              }
            }
          }
        } else {
          this.lockProgress = clamp(this.lockProgress - safeDt * 0.38, 0, 1);
          if (this.isSandbox && this.lockProgress < 0.2) {
            this.isLocked = false;
          }
        }
      }
      if (this.ripple.active) {
        this.ripple.progress += safeDt * 0.58;
        if (this.ripple.progress >= 1) {
          this.ripple.active = false;
          this.ripple.progress = 1;
        }
      }
      analysis.lockProgress = this.lockProgress;
      analysis.isLocked = this.isLocked;
      return analysis;
    }
    /**
     * Computes the polygonal Rossby wave radius multiplier at angle theta.
     */
    polygonRadiusFactor(theta, radiusNorm) {
      const jetEnvelope = Math.exp(-Math.pow((radiusNorm - 0.56) / 0.27, 2));
      const m = Math.max(2.5, this.smoothSides);
      const phase = theta - this.wavePhase;
      const wave = Math.cos(m * phase);
      const mInt = Math.max(3, Math.round(m));
      const sector = Math.PI * 2 / mInt;
      const wrapped = (phase % sector + sector) % sector - sector * 0.5;
      const polyExact = Math.cos(Math.PI / mInt) / Math.cos(wrapped * 0.86) - 1;
      const polyNorm = polyExact * (mInt <= 4 ? 2.4 : mInt <= 6 ? 5.2 : 8.2);
      const sharpMix = clamp((this.smoothCoherence - 0.25) / 0.65, 0, 1);
      const blended = wave * (1 - sharpMix * 0.72) + polyNorm * (sharpMix * 0.72);
      const turb = this.smoothTurbulence * 0.35 * Math.sin((m + 2.3) * phase + this.time * 4.2);
      return 1 + this.smoothAmp * 0.82 * jetEnvelope * (blended + turb);
    }
  };

  // src/ui/labUi.ts
  var LabUi = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    topBar = document.getElementById("top-bar");
    controlConsole = document.getElementById("control-console");
    hudKicker = document.getElementById("hud-kicker");
    hudMissionTitle = document.getElementById("hud-mission-title");
    hudModeDot = document.getElementById("hud-mode-dot");
    hudDetected = document.getElementById("hud-detected");
    hudHint = document.getElementById("hud-hint");
    hudLockPct = document.getElementById("hud-lock-pct");
    hudMeterFill = document.getElementById("hud-meter-fill");
    notesCount = document.getElementById("notes-count");
    milestoneTabs = document.getElementById("milestone-tabs");
    sliderSpin = document.getElementById("slider-spin");
    sliderShear = document.getElementById("slider-shear");
    sliderViscosity = document.getElementById("slider-viscosity");
    valSpin = document.getElementById("val-spin");
    valShear = document.getElementById("val-shear");
    valViscosity = document.getElementById("val-viscosity");
    btnViewSplit = document.getElementById("btn-view-split");
    btnViewTop = document.getElementById("btn-view-top");
    btnViewSide = document.getElementById("btn-view-side");
    btnNotes = document.getElementById("btn-notes");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    completedIds = [];
    activeMode = "campaign";
    activeMilestoneIndex = 0;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-campaign")?.addEventListener("click", () => {
        this.cb.onStartCampaign();
      });
      document.getElementById("btn-start-sandbox")?.addEventListener("click", () => {
        this.cb.onStartSandbox();
      });
      this.sliderSpin.addEventListener("input", () => {
        const v = Number(this.sliderSpin.value);
        this.valSpin.textContent = `${v} RPM`;
        this.cb.onSliderChange({ spinRate: v });
      });
      this.sliderShear.addEventListener("input", () => {
        const v = Number(this.sliderShear.value);
        this.valShear.textContent = `${v}% \u0394v`;
        this.cb.onSliderChange({ shear: v });
      });
      this.sliderViscosity.addEventListener("input", () => {
        const v = Number(this.sliderViscosity.value);
        this.valViscosity.textContent = `${v} cP`;
        this.cb.onSliderChange({ viscosity: v });
      });
      this.btnViewSplit.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onViewChange("split");
      });
      this.btnViewTop.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onViewChange("top");
      });
      this.btnViewSide.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onViewChange("side");
      });
      this.btnNotes.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.openNotesLogbook();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.openGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        this.cb.onToggleMute();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
    }
    showTitle(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      this.uiRoot.classList.toggle("hidden", visible);
    }
    setMuteIcon(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    setViewMode(view) {
      this.btnViewSplit.classList.toggle("active", view === "split");
      this.btnViewTop.classList.toggle("active", view === "top");
      this.btnViewSide.classList.toggle("active", view === "side");
    }
    syncSliders(params) {
      this.sliderSpin.value = String(Math.round(params.spinRate));
      this.sliderShear.value = String(Math.round(params.shear));
      this.sliderViscosity.value = String(Math.round(params.viscosity));
      this.valSpin.textContent = `${Math.round(params.spinRate)} RPM`;
      this.valShear.textContent = `${Math.round(params.shear)}% \u0394v`;
      this.valViscosity.textContent = `${Math.round(params.viscosity)} cP`;
    }
    updateMissionHeader(mode, milestoneIndex, completedIds) {
      this.activeMode = mode;
      this.activeMilestoneIndex = milestoneIndex;
      this.completedIds = completedIds;
      if (mode === "sandbox") {
        this.hudKicker.textContent = "FREE LAB SANDBOX";
        this.hudMissionTitle.textContent = "Open Rossby Wave Explorer (3\u20138 Sides)";
      } else {
        const m = MILESTONES[milestoneIndex] ?? MILESTONES[0];
        this.hudKicker.textContent = `MILESTONE ${m.index + 1} / ${MILESTONES.length} \xB7 ${m.atmosphereLabel}`;
        this.hudMissionTitle.textContent = m.title;
      }
      this.notesCount.textContent = `${completedIds.length}/${MILESTONES.length}`;
      this.renderMilestoneTabs();
    }
    renderMilestoneTabs() {
      this.milestoneTabs.innerHTML = "";
      for (const m of MILESTONES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ms-tab";
        if (this.activeMode === "campaign" && this.activeMilestoneIndex === m.index) {
          btn.classList.add("active");
        }
        if (this.completedIds.includes(m.id)) {
          btn.classList.add("done");
        }
        btn.textContent = m.shortLabel;
        btn.addEventListener("click", () => {
          this.cb.onPlayClick();
          this.cb.onSelectMilestone(m.index);
        });
        this.milestoneTabs.appendChild(btn);
      }
      const sb = document.createElement("button");
      sb.type = "button";
      sb.className = `ms-tab${this.activeMode === "sandbox" ? " active" : ""}`;
      sb.textContent = "Free Lab";
      sb.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onSelectSandbox();
      });
      this.milestoneTabs.appendChild(sb);
    }
    updateTelemetry(analysis) {
      const modeLabel = analysis.detectedSides >= 3 ? `MODE: ${analysis.detectedSides}-SIDED` : "MODE: TRANSITIONAL";
      this.hudDetected.textContent = modeLabel;
      this.hudModeDot.classList.toggle("locked", analysis.isLocked || analysis.lockProgress > 0.7);
      const pct = Math.round((analysis.lockProgress > 0.02 ? analysis.lockProgress : analysis.matchScore * 0.75) * 100);
      this.hudLockPct.textContent = analysis.isLocked ? "LOCKED" : `${pct}%`;
      this.hudMeterFill.style.width = `${analysis.isLocked ? 100 : pct}%`;
      this.hudHint.textContent = analysis.hint;
      this.hudHint.classList.toggle("locking", analysis.isLocked || analysis.matchScore >= 0.78);
    }
    getSafeInsets() {
      const topRect = this.topBar.getBoundingClientRect();
      const botRect = this.controlConsole.getBoundingClientRect();
      return {
        top: topRect.height > 0 ? topRect.bottom : 64,
        bottom: botRect.height > 0 ? window.innerHeight - botRect.top : 155,
        left: 14,
        right: 14
      };
    }
    isModalOpen() {
      return !this.modalBackdrop.classList.contains("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      if (this.titleOverlay.classList.contains("hidden")) {
        this.uiRoot.classList.remove("hidden");
      }
      this.cb.onModalToggle(false);
    }
    openModal(html) {
      this.modalCard.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
      this.cb.onModalToggle(true);
    }
    openTutorial(stepIndex = 0) {
      const step = TUTORIAL_STEPS[stepIndex] ?? TUTORIAL_STEPS[0];
      const dots = TUTORIAL_STEPS.map(
        (_, idx) => `<span class="step-dot${idx === stepIndex ? " active" : ""}"></span>`
      ).join("");
      const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
      this.openModal(`
      <div class="modal-kicker">${step.kicker}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">
        <strong>${step.calloutTitle}:</strong> ${step.calloutText}
      </div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        <div style="display:flex; gap:8px;">
          <button id="tut-skip" class="btn btn-secondary btn-sm" type="button">Skip</button>
          ${stepIndex > 0 ? '<button id="tut-prev" class="btn btn-secondary btn-sm" type="button">Back</button>' : ""}
          <button id="tut-next" class="btn btn-primary btn-sm" type="button">${isLast ? "Start Experiment" : "Next"}</button>
        </div>
      </div>
    `);
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
        this.cb.onTutorialComplete();
      });
      document.getElementById("tut-prev")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.openTutorial(stepIndex - 1);
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        if (isLast) {
          this.closeModal();
          this.cb.onTutorialComplete();
        } else {
          this.openTutorial(stepIndex + 1);
        }
      });
    }
    openConceptPopup(concept) {
      this.openModal(`
      <div class="modal-kicker">NEW LAB CONCEPT UNLOCKED</div>
      <h2 class="modal-title">${concept.term}</h2>
      <p class="modal-body">${concept.plainDefinition}</p>
      <div class="modal-callout">
        <strong>Why It Matters:</strong> ${concept.whyItMatters}
      </div>
      <div class="modal-callout" style="border-left-color: var(--teal-glow);">
        <strong>Try This in the Tank:</strong> ${concept.tryThis}
      </div>
      <div class="modal-footer">
        <span></span>
        <button id="concept-ok" class="btn btn-primary btn-sm" type="button">Got It \u2014 Back to Lab</button>
      </div>
    `);
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
      });
    }
    openFieldNoteReveal(note, hasNextMilestone, allDone) {
      this.openModal(`
      <div class="modal-kicker">WAVE LOCKED \xB7 SCIENTIFIC DATA REVEALED</div>
      <h2 class="modal-title">${note.title}</h2>
      <div style="font-family:'Space Mono',monospace; font-size:12px; color:var(--teal-glow); margin-top:-6px;">
        ${note.subtitle}
      </div>
      <p class="modal-body">${note.summary}</p>
      <div class="modal-callout">
        <strong>Real-World Planetary Science:</strong> ${note.realWorldFact}
      </div>
      <div class="modal-callout" style="border-left-color: var(--teal-glow);">
        <strong>Lab Tank Connection:</strong> ${note.labConnection}
      </div>
      <div class="modal-footer">
        <button id="note-stay" class="btn btn-secondary btn-sm" type="button">Keep Observing</button>
        ${hasNextMilestone ? '<button id="note-next" class="btn btn-primary btn-sm" type="button">Next Milestone \u2192</button>' : allDone ? '<button id="note-sandbox" class="btn btn-primary btn-sm" type="button">Enter Free Lab Sandbox</button>' : ""}
      </div>
    `);
      document.getElementById("note-stay")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
      });
      document.getElementById("note-next")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
        this.cb.onAdvanceNextMilestone();
      });
      document.getElementById("note-sandbox")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
        this.cb.onSelectSandbox();
      });
    }
    openNotesLogbook() {
      const items = MILESTONES.map((m) => {
        const unlocked = this.completedIds.includes(m.id);
        if (!unlocked) {
          return `
          <div class="note-item locked-note">
            <h4>\u{1F512} Milestone ${m.index + 1}: ${m.title}</h4>
            <p>Lock a stable ${m.targetSides}-sided wave in the Lab Campaign to unlock this scientific Field Note.</p>
          </div>
        `;
        }
        return `
        <div class="note-item">
          <h4>\u2713 ${m.fieldNote.title}</h4>
          <p>${m.fieldNote.realWorldFact}</p>
        </div>
      `;
      }).join("");
      this.openModal(`
      <div class="modal-kicker">PLANETARY FLUID DYNAMICS LOGBOOK</div>
      <h2 class="modal-title">Discovered Field Notes (${this.completedIds.length}/${MILESTONES.length})</h2>
      <div class="notes-list">${items}</div>
      <div class="modal-footer">
        <span></span>
        <button id="logbook-close" class="btn btn-primary btn-sm" type="button">Close Logbook</button>
      </div>
    `);
      document.getElementById("logbook-close")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
      });
    }
    openGlossary() {
      const cards = Object.values(CONCEPTS).map(
        (c) => `
          <div class="note-item">
            <h4>${c.term}</h4>
            <p>${c.plainDefinition}</p>
          </div>
        `
      ).join("");
      this.openModal(`
      <div class="modal-kicker">K\u201312 LAB FIELD GUIDE & GLOSSARY</div>
      <h2 class="modal-title">How Rotating Fluid Waves Work</h2>
      <div class="notes-list">${cards}</div>
      <div class="modal-footer">
        <button id="guide-tutorial" class="btn btn-secondary btn-sm" type="button">Replay Tutorial</button>
        <button id="guide-close" class="btn btn-primary btn-sm" type="button">Back to Lab</button>
      </div>
    `);
      document.getElementById("guide-tutorial")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.openTutorial(0);
      });
      document.getElementById("guide-close")?.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.closeModal();
      });
    }
  };

  // src/main.ts
  var SAVE_KEY = "saturn_polar_hexagon_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedMilestones: [],
    seenConcepts: [],
    tutorialSeen: false,
    highScore: 0,
    lastMilestoneIndex: 0
  };
  var SaturnHexagonApp = class {
    canvas;
    sim;
    renderer;
    audio;
    ui;
    screen = "title";
    mode = "campaign";
    viewMode = "split";
    milestoneIndex = 0;
    score = 0;
    paused = false;
    modalOpen = false;
    lastAnalysis;
    saveData = structuredClone(DEFAULT_SAVE);
    rafId = 0;
    lastTimestamp = 0;
    pendingRevealTimer = null;
    unsubscribeAutoSave = null;
    constructor() {
      const canvas = document.getElementById("sim-canvas");
      if (!canvas) throw new Error("Missing #sim-canvas");
      this.canvas = canvas;
      this.sim = new FluidTankSim(860);
      this.renderer = new TankRenderer(canvas);
      this.audio = new LabAudio();
      this.sim.setParams({ spinRate: 68, shear: 70, viscosity: 30 });
      this.lastAnalysis = this.sim.analyze();
      this.ui = new LabUi({
        onStartCampaign: () => this.startCampaign(false),
        onStartSandbox: () => this.startSandbox(),
        onSelectMilestone: (idx) => this.selectMilestone(idx, true),
        onSelectSandbox: () => this.startSandbox(),
        onSliderChange: (partial) => this.handleSliderInput(partial),
        onViewChange: (view) => this.setViewMode(view),
        onToggleMute: () => {
          this.audio.unlockAndStart();
          const muted = this.audio.toggleMute();
          this.ui.setMuteIcon(muted);
        },
        onTutorialComplete: () => {
          this.saveData.tutorialSeen = true;
          this.persistSave();
          this.maybeShowMilestoneConcept(this.milestoneIndex);
        },
        onAdvanceNextMilestone: () => {
          const nextIdx = Math.min(MILESTONES.length - 1, this.milestoneIndex + 1);
          this.selectMilestone(nextIdx, true);
        },
        onModalToggle: (open) => {
          this.modalOpen = open;
        },
        onPlayClick: () => {
          this.audio.unlockAndStart();
          this.audio.playClick();
        }
      });
      this.sim.setOnLock((sides) => this.handleWaveLocked(sides));
      this.ui.setMuteIcon(this.audio.isMuted());
      this.bindGlobalListeners();
      this.registerWindowHandle();
      void this.hydrateSave();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateSave() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            completedMilestones: Array.isArray(loaded.completedMilestones) ? loaded.completedMilestones.filter((id) => typeof id === "string") : [],
            seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts.filter((id) => typeof id === "string") : [],
            tutorialSeen: Boolean(loaded.tutorialSeen),
            highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
            lastMilestoneIndex: Number.isFinite(loaded.lastMilestoneIndex) ? Math.max(0, Math.min(MILESTONES.length - 1, Number(loaded.lastMilestoneIndex))) : 0
          };
          this.score = this.saveData.completedMilestones.length * 250;
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.saveData }), {
        intervalMs: 12e3
      });
    }
    persistSave() {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      void saveState(SAVE_KEY, this.saveData);
    }
    bindGlobalListeners() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startCampaign(false);
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Escape" && this.ui.isModalOpen()) {
          this.ui.closeModal();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.audio.unlockAndStart();
          this.ui.setMuteIcon(this.audio.toggleMute());
        } else if (e.key === "1") {
          this.setViewMode("split");
        } else if (e.key === "2") {
          this.setViewMode("top");
        } else if (e.key === "3") {
          this.setViewMode("side");
        } else if (e.key === "ArrowRight") {
          this.handleSliderInput({ spinRate: this.sim.params.spinRate + 2 });
        } else if (e.key === "ArrowLeft") {
          this.handleSliderInput({ spinRate: this.sim.params.spinRate - 2 });
        } else if (e.key === "ArrowUp") {
          this.handleSliderInput({ shear: this.sim.params.shear + 2 });
        } else if (e.key === "ArrowDown") {
          this.handleSliderInput({ shear: this.sim.params.shear - 2 });
        }
      });
      this.canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      window.addEventListener("beforeunload", () => {
        if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
        cancelAnimationFrame(this.rafId);
      });
    }
    startCampaign(skipTutorial = false) {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.screen = "playing";
      this.mode = "campaign";
      this.ui.showTitle(false);
      const firstIncomplete = MILESTONES.findIndex(
        (m) => !this.saveData.completedMilestones.includes(m.id)
      );
      const startIdx = firstIncomplete >= 0 ? firstIncomplete : 0;
      this.selectMilestone(startIdx, false);
      if (!skipTutorial && !this.saveData.tutorialSeen) {
        this.audio.playPopup();
        this.ui.openTutorial(0);
      } else if (!skipTutorial) {
        this.maybeShowMilestoneConcept(startIdx);
      }
    }
    startSandbox() {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.screen = "playing";
      this.mode = "sandbox";
      this.ui.showTitle(false);
      this.ui.closeModal();
      this.clearPendingReveal();
      this.sim.setTarget(null, true);
      this.sim.setParams({ spinRate: 68, shear: 70, viscosity: 30 });
      this.ui.syncSliders(this.sim.params);
      this.ui.updateMissionHeader("sandbox", this.milestoneIndex, this.saveData.completedMilestones);
    }
    selectMilestone(index, showConceptIfNew = true) {
      const clamped = Math.max(0, Math.min(MILESTONES.length - 1, index));
      this.mode = "campaign";
      this.milestoneIndex = clamped;
      this.saveData.lastMilestoneIndex = clamped;
      this.clearPendingReveal();
      const m = MILESTONES[clamped];
      this.sim.setTarget(m, false);
      this.sim.setParams(m.startParams);
      this.ui.syncSliders(this.sim.params);
      this.ui.updateMissionHeader("campaign", clamped, this.saveData.completedMilestones);
      if (showConceptIfNew) {
        this.maybeShowMilestoneConcept(clamped);
      }
    }
    maybeShowMilestoneConcept(index) {
      const m = MILESTONES[index];
      if (!m) return;
      if (this.saveData.seenConcepts.includes(m.conceptId)) return;
      const concept = CONCEPTS[m.conceptId];
      if (!concept) return;
      this.saveData.seenConcepts.push(m.conceptId);
      this.persistSave();
      this.audio.playPopup();
      this.ui.openConceptPopup(concept);
    }
    setViewMode(view) {
      this.viewMode = view;
      this.ui.setViewMode(view);
    }
    handleSliderInput(partial) {
      this.audio.unlockAndStart();
      this.sim.setParams(partial);
      this.ui.syncSliders(this.sim.params);
      const norm = (partial.spinRate ?? partial.shear ?? partial.viscosity ?? 50) / 100;
      this.audio.playTick(norm);
    }
    handleWaveLocked(sides) {
      this.audio.playLockIn();
      this.audio.playRipple();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(25);
        } catch {
        }
      }
      if (this.mode === "sandbox") {
        this.score += 50;
        this.persistSave();
        return;
      }
      const m = MILESTONES[this.milestoneIndex];
      if (!m) return;
      const alreadyDone = this.saveData.completedMilestones.includes(m.id);
      if (!alreadyDone) {
        this.saveData.completedMilestones.push(m.id);
        this.score += 250;
        this.persistSave();
      }
      this.ui.updateMissionHeader("campaign", this.milestoneIndex, this.saveData.completedMilestones);
      this.clearPendingReveal();
      this.pendingRevealTimer = window.setTimeout(() => {
        this.pendingRevealTimer = null;
        if (this.screen !== "playing" || this.mode !== "campaign") return;
        this.audio.playMilestone();
        const hasNext = this.milestoneIndex < MILESTONES.length - 1;
        const allDone = this.saveData.completedMilestones.length >= MILESTONES.length;
        this.ui.openFieldNoteReveal(m.fieldNote, hasNext, allDone);
      }, 900);
    }
    clearPendingReveal() {
      if (this.pendingRevealTimer !== null) {
        window.clearTimeout(this.pendingRevealTimer);
        this.pendingRevealTimer = null;
      }
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad || this.screen !== "playing" || this.modalOpen) return;
      const deadzone = 0.22;
      const lx = Math.abs(pad.axes[0] || 0) > deadzone ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] || 0) > deadzone ? -pad.axes[1] : 0;
      const rx = Math.abs(pad.axes[2] || 0) > deadzone ? pad.axes[2] : 0;
      if (lx !== 0 || ly !== 0 || rx !== 0) {
        this.sim.setParams({
          spinRate: this.sim.params.spinRate + lx * 38 * dt,
          shear: this.sim.params.shear + ly * 38 * dt,
          viscosity: this.sim.params.viscosity + rx * 38 * dt
        });
        this.ui.syncSliders(this.sim.params);
      }
    }
    stepSimulation(dt) {
      const allowLocking = this.screen === "playing" && !this.modalOpen;
      this.lastAnalysis = this.sim.step(dt, allowLocking);
      if (this.screen === "playing") {
        this.ui.updateTelemetry(this.lastAnalysis);
      }
      this.audio.updateFluidHum(
        this.sim.params.spinRate,
        this.lastAnalysis.coherence,
        this.screen === "playing" && !this.paused && !this.modalOpen
      );
    }
    renderFrame() {
      const insets = this.screen === "playing" ? this.ui.getSafeInsets() : { top: 16, bottom: 16, left: 16, right: 16 };
      this.renderer.render(
        this.sim,
        this.lastAnalysis,
        this.viewMode,
        insets,
        this.screen === "title"
      );
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTimestamp) / 1e3));
      this.lastTimestamp = ts;
      if (!this.paused) {
        this.pollGamepad(dt);
        this.stepSimulation(dt);
      }
      this.renderFrame();
      this.syncWindowState();
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    syncWindowState() {
      if (!window.game) return;
      const st = window.game.state;
      st.screen = this.screen;
      st.mode = this.mode;
      st.viewMode = this.viewMode;
      st.score = this.score;
      st.milestoneIndex = this.milestoneIndex;
      st.targetSides = this.lastAnalysis.targetSides;
      st.detectedSides = this.lastAnalysis.detectedSides;
      st.coherence = Number(this.lastAnalysis.coherence.toFixed(3));
      st.matchScore = Number(this.lastAnalysis.matchScore.toFixed(3));
      st.lockProgress = Number(this.lastAnalysis.lockProgress.toFixed(3));
      st.isLocked = this.lastAnalysis.isLocked;
      st.completedMilestones = [...this.saveData.completedMilestones];
      st.params = { ...this.sim.params };
      st.player.active = this.screen === "playing";
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.mode,
          viewMode: this.viewMode,
          score: this.score,
          lives: 3,
          milestoneIndex: this.milestoneIndex,
          targetSides: null,
          detectedSides: 6,
          coherence: 0.9,
          matchScore: 0.9,
          lockProgress: 0,
          isLocked: false,
          completedMilestones: [],
          params: { ...this.sim.params },
          player: { x: 0, y: 0, active: false }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
          this.renderFrame();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        setParams: (partial) => {
          this.sim.setParams(partial);
          this.ui.syncSliders(this.sim.params);
          this.lastAnalysis = this.sim.analyze();
          if (this.screen === "playing") this.ui.updateTelemetry(this.lastAnalysis);
          this.renderFrame();
          this.syncWindowState();
        },
        startCampaign: (skipTutorial = true) => {
          this.startCampaign(skipTutorial);
          this.renderFrame();
          this.syncWindowState();
        },
        startSandbox: () => {
          this.startSandbox();
          this.renderFrame();
          this.syncWindowState();
        },
        selectMilestone: (index) => {
          this.selectMilestone(index, false);
          this.renderFrame();
          this.syncWindowState();
        },
        setViewMode: (view) => {
          this.setViewMode(view);
          this.renderFrame();
          this.syncWindowState();
        }
      };
    }
  };
  document.fonts.ready.finally(() => {
    new SaturnHexagonApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9sYWJBdWRpby50cyIsICIuLi9zcmMvZGF0YS9jYW1wYWlnbi50cyIsICIuLi9zcmMvcmVuZGVyL3RhbmtSZW5kZXJlci50cyIsICIuLi9zcmMvc2ltL2ZsdWlkU2ltLnRzIiwgIi4uL3NyYy91aS9sYWJVaS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIGh1bU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bUZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2F0dXJuX2hleGFnb25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuaW5pdGlhbGl6ZWQpIHtcbiAgICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLm1hbmFnZXJcbiAgICAgICAgLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9sYWJfYW1iaWVudC5tcDMnLFxuICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgICAgICBsb2NraW46ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2tpbi53YXYnLFxuICAgICAgICAgIHJpcHBsZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmlwcGxlLndhdicsXG4gICAgICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICAgICAgbWlsZXN0b25lOiAnYXNzZXRzL2F1ZGlvL3NmeF9taWxlc3RvbmUud2F2J1xuICAgICAgICB9KVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDcwMCB9KTtcbiAgICAgICAgfSk7XG4gICAgICB0aGlzLnNldHVwRmx1aWRIdW0oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwRmx1aWRIdW0oKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4QnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEJ1cyB8fCB0aGlzLmh1bU9zYykgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSA4MjtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE4MDtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhCdXMpO1xuICAgICAgb3NjLnN0YXJ0KCk7XG4gICAgICB0aGlzLmh1bU9zYyA9IG9zYztcbiAgICAgIHRoaXMuaHVtRmlsdGVyID0gZmlsdGVyO1xuICAgICAgdGhpcy5odW1HYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBhdWRpbyBjb250ZXh0IGlzIHVuYXZhaWxhYmxlIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVGbHVpZEh1bShzcGluUmF0ZTogbnVtYmVyLCBjb2hlcmVuY2U6IG51bWJlciwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgIXRoaXMuaHVtT3NjIHx8ICF0aGlzLmh1bUdhaW4gfHwgIXRoaXMuaHVtRmlsdGVyKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSA2NSArIChzcGluUmF0ZSAvIDEwMCkgKiA5NTtcbiAgICBjb25zdCB0YXJnZXRHYWluID0gYWN0aXZlICYmICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpID8gMC4wMjggKyBjb2hlcmVuY2UgKiAwLjAzMiA6IDA7XG4gICAgdGhpcy5odW1Pc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxLCBub3csIDAuMDgpO1xuICAgIHRoaXMuaHVtRmlsdGVyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoMTQwICsgY29oZXJlbmNlICogMjYwLCBub3csIDAuMSk7XG4gICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCByYXRlOiAxLjAsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDM1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlUaWNrKHBpdGNoRmFjdG9yID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4zMiwgcmF0ZTogMC44NSArIHBpdGNoRmFjdG9yICogMC4zNSwgbWluR2FwTXM6IDQ1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlMb2NrSW4oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2xvY2tpbicsIHsgdm9sdW1lOiAwLjc4LCBtaW5HYXBNczogMjUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSaXBwbGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3JpcHBsZScsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogMjUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncG9wdXAnLCB7IHZvbHVtZTogMC41LCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ21pbGVzdG9uZScsIHsgdm9sdW1lOiAwLjc1LCBtaW5HYXBNczogMzAwIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICh0aGlzLmh1bUdhaW4gJiYgdGhpcy5tYW5hZ2VyLmNvbnRleHQpIHtcbiAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShtdXRlZCA/IDAgOiAwLjAzLCB0aGlzLm1hbmFnZXIuY29udGV4dC5jdXJyZW50VGltZSwgMC4wNik7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0Q2FyZCwgTWlsZXN0b25lQ29uZmlnLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBraWNrZXI6ICdTVEVQIDEgT0YgNCBcdTAwQjcgV0VMQ09NRSBUTyBUSEUgTEFCJyxcbiAgICB0aXRsZTogJ1JlY3JlYXRlIFNhdHVyblxcJ3MgUG9sYXIgSGV4YWdvbiEnLFxuICAgIGJvZHk6ICdIaWdoIGFib3ZlIFNhdHVyblxcJ3Mgbm9ydGggcG9sZSBzd2lybHMgYSByYXpvci1zaGFycCwgNi1zaWRlZCBzdG9ybSB3aWRlciB0aGFuIHR3byBFYXJ0aHMuIFJlYWwgc2NpZW50aXN0cyByZXByb2R1Y2VkIHRoaXMgZXhhY3Qgc2hhcGUgcmlnaHQgaGVyZSBvbiBFYXJ0aCB1c2luZyBhIHNwaW5uaW5nIHRhbmsgb2Ygd2F0ZXIhJyxcbiAgICBjYWxsb3V0VGl0bGU6ICdZb3VyIE1pc3Npb24nLFxuICAgIGNhbGxvdXRUZXh0OiAnQWRqdXN0IHRoZSB0aHJlZSBsYWIgY29udHJvbHMgdG8gc2N1bHB0IHN0YWJsZSAzLSwgNS0sIDYtLCBhbmQgOC1zaWRlZCBwb2x5Z29uYWwgZmx1aWQgd2F2ZXMuIFdoZW4gYSB3YXZlIGxvY2tzIGluLCBhIGdvbGRlbiByaXBwbGUgd2lsbCByZXZlYWwgYSByZWFsIHBsYW5ldGFyeSBzY2llbmNlIEZpZWxkIE5vdGUuJ1xuICB9LFxuICB7XG4gICAga2lja2VyOiAnU1RFUCAyIE9GIDQgXHUwMEI3IFBMQU5FVEFSWSBTUElOIFJBVEUnLFxuICAgIHRpdGxlOiAnU3BpbiBSYXRlIENvbnRyb2xzIHRoZSBDb3Jpb2xpcyBGb3JjZScsXG4gICAgYm9keTogJ1doZW4gYSBwbGFuZXQgb3Igd2F0ZXIgdGFuayBzcGlucywgbW92aW5nIGZsdWlkIGdldHMgZ2VudGx5IGRlZmxlY3RlZCBzaWRld2F5c1x1MjAxNHRoaXMgaXMgY2FsbGVkIHRoZSBDb3Jpb2xpcyBlZmZlY3QuIEZhc3RlciBzcGluIHBhY2tzIG1vcmUgd2F2ZSBjcmVzdHMgYXJvdW5kIHRoZSBjaXJjbGUuJyxcbiAgICBjYWxsb3V0VGl0bGU6ICdRdWljayBSdWxlIG9mIFRodW1iJyxcbiAgICBjYWxsb3V0VGV4dDogJ0xvd2VyIFNwaW4gUmF0ZSBjcmVhdGVzIGZld2VyIHNpZGVzIChsaWtlIGEgMy1zaWRlZCB0cmlhbmdsZSkuIEhpZ2hlciBTcGluIFJhdGUgY3JlYXRlcyBtb3JlIHNpZGVzIChsaWtlIGEgNi1zaWRlZCBoZXhhZ29uIG9yIDgtc2lkZWQgb2N0YWdvbikuJ1xuICB9LFxuICB7XG4gICAga2lja2VyOiAnU1RFUCAzIE9GIDQgXHUwMEI3IFNIRUFSICYgVklTQ09TSVRZJyxcbiAgICB0aXRsZTogJ1NjdWxwdGluZyBDb3JuZXJzIHdpdGggU2hlYXIgJiBWaXNjb3NpdHknLFxuICAgIGJvZHk6ICdKZXQtU3RyZWFtIFNoZWFyIGlzIHRoZSBzcGVlZCBkaWZmZXJlbmNlIGJldHdlZW4gdGhlIGZhc3QgaW5uZXIgZmx1aWQgcmluZyBhbmQgc2xvd2VyIG91dGVyIHJpbmcuIEZsdWlkIFZpc2Nvc2l0eSBpcyBob3cgdGhpY2sgb3Igc3lydXB5IHRoZSBsaXF1aWQgaXNcdTIwMTRsaWtlIGhvbmV5IChoaWdoKSB2cy4gd2F0ZXIgKGxvdykuJyxcbiAgICBjYWxsb3V0VGl0bGU6ICdGaW5kaW5nIHRoZSBTd2VldCBTcG90JyxcbiAgICBjYWxsb3V0VGV4dDogJ1RvbyBtdWNoIHZpc2Nvc2l0eSBzbWVhcnMgdGhlIHBvbHlnb24gaW50byBhIHBsYWluIGNpcmNsZS4gVG9vIGxpdHRsZSB2aXNjb3NpdHkgbGV0cyBjaGFvdGljIGVkZGllcyBicmVhayB0aGUgc2hhcGUgYXBhcnQhJ1xuICB9LFxuICB7XG4gICAga2lja2VyOiAnU1RFUCA0IE9GIDQgXHUwMEI3IExPQ0stSU4gJiBPU0NJTExPU0NPUEUnLFxuICAgIHRpdGxlOiAnV2F0Y2ggdGhlIFN0YWJpbGl0eSBNZXRlciAmIFNpZGUgVmlldycsXG4gICAgYm9keTogJ1VzZSB0aGUgVG9wLURvd24gVGFuayB0byBzZWUgdGhlIGdlb21ldHJpYyB2b3J0ZXggdGFrZSBzaGFwZSwgYW5kIHRoZSBTaWRlLU9uIE9zY2lsbG9zY29wZSB0byBpbnNwZWN0IHRoZSBjdXJ2ZWQgd2F0ZXIgc3VyZmFjZSBhbmQgbGl2ZSBSb3NzYnkgd2F2ZSBhbXBsaXR1ZGUuJyxcbiAgICBjYWxsb3V0VGl0bGU6ICdMb2NraW5nIHRoZSBXYXZlJyxcbiAgICBjYWxsb3V0VGV4dDogJ0ZvbGxvdyB0aGUgbGl2ZSB0dW5pbmcgaGludCBhYm92ZSB0aGUgc2xpZGVycy4gT25jZSB0aGUgU3RhYmlsaXR5IE1ldGVyIHJlYWNoZXMgMTAwJSwgdGhlIHdhdmUgbG9ja3MgaW4gYW5kIHJldmVhbHMgeW91ciBuZXh0IHNjaWVudGlmaWMgZGlzY292ZXJ5ISdcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIGNvcmlvbGlzOiB7XG4gICAgaWQ6ICdjb3Jpb2xpcycsXG4gICAgdGVybTogJ0NvcmlvbGlzIEVmZmVjdCAmIFJvc3NieSBXYXZlcycsXG4gICAgcGxhaW5EZWZpbml0aW9uOiAnT24gYSBzcGlubmluZyBwbGFuZXQgKG9yIHJvdGF0aW5nIGxhYiB0YW5rKSwgbW92aW5nIGFpciBvciB3YXRlciBjdXJ2ZXMgc2lkZXdheXMgaW5zdGVhZCBvZiB0cmF2ZWxpbmcgc3RyYWlnaHQuIFRoaXMgYmVuZGluZyBjcmVhdGVzIGdpYW50IHJlcGVhdGluZyByaXBwbGVzIGNhbGxlZCBSb3NzYnkgd2F2ZXMuJyxcbiAgICB3aHlJdE1hdHRlcnM6ICdSb3NzYnkgd2F2ZXMgc3RlZXIgRWFydGhcXCdzIGpldCBzdHJlYW1zIGFuZCB3ZWF0aGVyIHBhdHRlcm5zXHUyMDE0YW5kIG9uIGdpYW50IGdhcyBwbGFuZXRzIGxpa2UgU2F0dXJuLCB0aGV5IGNhbiB3cmFwIGFsbCB0aGUgd2F5IGFyb3VuZCB0aGUgcG9sZSBpbnRvIGEgY2xvc2VkIHBvbHlnb24hJyxcbiAgICB0cnlUaGlzOiAnU2xpZGUgUGxhbmV0YXJ5IFNwaW4gUmF0ZSBzbG93bHkgdXAgYW5kIGRvd24gd2hpbGUgd2F0Y2hpbmcgdGhlIFNpZGUtT24gdGFuazogbm90aWNlIGhvdyBmYXN0ZXIgc3BpbiBjdXJ2ZXMgdGhlIHdhdGVyIHN1cmZhY2UgZGVlcGVyIGF0IHRoZSBjZW50ZXIhJ1xuICB9LFxuICBzaGVhcjoge1xuICAgIGlkOiAnc2hlYXInLFxuICAgIHRlcm06ICdEaWZmZXJlbnRpYWwgSmV0LVN0cmVhbSBTaGVhcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOiAnU2hlYXIgaGFwcGVucyB3aGVuIHR3byBuZWlnaGJvcmluZyBiYW5kcyBvZiBmbHVpZCBzbGlkZSBwYXN0IGVhY2ggb3RoZXIgYXQgZGlmZmVyZW50IHNwZWVkc1x1MjAxNGxpa2UgYSBmYXN0IGxhbmUgb24gYSBoaWdod2F5IG5leHQgdG8gYSBzbG93IGxhbmUuJyxcbiAgICB3aHlJdE1hdHRlcnM6ICdTdHJvbmcgc2hlYXIgcm9sbHMgdXAgdGhlIGJvdW5kYXJ5IGludG8gc3dpcmxpbmcgbWluaS12b3J0aWNlcyAoZWRkaWVzKSB0aGF0IHB1c2ggYWdhaW5zdCB0aGUgamV0IHN0cmVhbSwgZmxhdHRlbmluZyB0aGUgY2lyY3VsYXIgZmxvdyBpbnRvIHN0cmFpZ2h0IHBvbHlnb24gZWRnZXMuJyxcbiAgICB0cnlUaGlzOiAnS2VlcCBTcGluIFJhdGUgc3RlYWR5IGFuZCByYWlzZSBKZXQtU3RyZWFtIFNoZWFyOiB3YXRjaCB0aGUgb3V0ZXIgZWRkaWVzIHNoYXJwZW4gdGhlIHBvbHlnb25cXCdzIGNvcm5lcnMuJ1xuICB9LFxuICB2aXNjb3NpdHk6IHtcbiAgICBpZDogJ3Zpc2Nvc2l0eScsXG4gICAgdGVybTogJ0ZsdWlkIFZpc2Nvc2l0eSAmIERhbXBpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjogJ1Zpc2Nvc2l0eSBtZWFzdXJlcyBob3cgc3RpY2t5IG9yIHRoaWNrIGEgZmx1aWQgaXMuIE1hcGxlIHN5cnVwIGhhcyBoaWdoIHZpc2Nvc2l0eTsgdGhpbiBhaXIgb3Igd2F0ZXIgaGFzIGxvdyB2aXNjb3NpdHkuJyxcbiAgICB3aHlJdE1hdHRlcnM6ICdJbiBhIGxhYiB0YW5rLCBzY2llbnRpc3RzIG1peCBnbHljZXJvbCBpbnRvIHdhdGVyIHRvIHR1bmUgdmlzY29zaXR5LiBKdXN0IGVub3VnaCB2aXNjb3NpdHkgc21vb3RocyBvdXQgbm9pc3kgc3BsYXNoZXMgc28gYSBjcmlzcCA2LXNpZGVkIFNhdHVybiBoZXhhZ29uIGNhbiBsb2NrIGludG8gcGxhY2UuJyxcbiAgICB0cnlUaGlzOiAnTG93ZXIgRmx1aWQgVmlzY29zaXR5IHRvIH4zMCBjUCBmb3IgU2F0dXJuXFwncyBIZXhhZ29uXHUyMDE0aWYgeW91IGdvIHRvbyBsb3csIHdhdGNoIHR1cmJ1bGVuY2Ugc2NyYW1ibGUgdGhlIGpldCEnXG4gIH0sXG4gIHNjYWxpbmc6IHtcbiAgICBpZDogJ3NjYWxpbmcnLFxuICAgIHRlcm06ICdEaW1lbnNpb25sZXNzIFNjYWxpbmcgKFJvc3NieSAmIFJleW5vbGRzKScsXG4gICAgcGxhaW5EZWZpbml0aW9uOiAnU2NpZW50aXN0cyBjb21wYXJlIGEgMzAtY2VudGltZXRlciB0YWJsZXRvcCB3YXRlciB0YW5rIHRvIGEgMTIwLDAwMC1raWxvbWV0ZXIgcGxhbmV0IHVzaW5nIHB1cmUgcmF0aW9zIGNhbGxlZCBSb3NzYnkgKFJvKSBhbmQgUmV5bm9sZHMgKFJlKSBudW1iZXJzLicsXG4gICAgd2h5SXRNYXR0ZXJzOiAnSWYgdHdvIGZsdWlkcyBzaGFyZSB0aGUgc2FtZSBSb3NzYnkgYW5kIFJleW5vbGRzIG51bWJlcnMsIHRoZXkgYmVoYXZlIGlkZW50aWNhbGx5XHUyMDE0bGV0dGluZyByZXNlYXJjaGVycyB0ZXN0IGRpc3RhbnQgZ2FzLWdpYW50IHN0b3JtcyByaWdodCBpbnNpZGUgYSB1bml2ZXJzaXR5IGxhYiEnLFxuICAgIHRyeVRoaXM6ICdDaGVjayB0aGUgUm8gYW5kIFJlIHJlYWRvdXRzIG9uIHRoZSBPc2NpbGxvc2NvcGUgcGFuZWwgYXMgeW91IHB1c2ggaW50byB0aGUgZXh0cmVtZSA4LXNpZGVkIE9jdGFnb24gcmVnaW1lLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IE1JTEVTVE9ORVM6IE1pbGVzdG9uZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdtMV90cmlhbmdsZScsXG4gICAgaW5kZXg6IDAsXG4gICAgc2hvcnRMYWJlbDogJ00xIFx1MDBCNyAzLVNpZGUnLFxuICAgIHRpdGxlOiAnMy1TaWRlZCBUcmlhbmd1bGFyIFZvcnRleCcsXG4gICAgYXRtb3NwaGVyZUxhYmVsOiAnTGFiIENhbGlicmF0aW9uIFRhbmsgKFdhdGVyLUdseWNlcm9sKScsXG4gICAgdGFyZ2V0U2lkZXM6IDMsXG4gICAgdGFyZ2V0UGFyYW1zOiB7IHNwaW5SYXRlOiAzMCwgc2hlYXI6IDM1LCB2aXNjb3NpdHk6IDYwIH0sXG4gICAgc3RhcnRQYXJhbXM6IHsgc3BpblJhdGU6IDIwLCBzaGVhcjogMjIsIHZpc2Nvc2l0eTogNzQgfSxcbiAgICB0b2xlcmFuY2U6IHsgc3BpbjogMTIsIHNoZWFyOiAxMiwgdmlzY29zaXR5OiAxNSB9LFxuICAgIGNvbmNlcHRJZDogJ2NvcmlvbGlzJyxcbiAgICBmaWVsZE5vdGU6IHtcbiAgICAgIGlkOiAnbm90ZV90cmlhbmdsZScsXG4gICAgICBtaWxlc3RvbmVJZDogJ20xX3RyaWFuZ2xlJyxcbiAgICAgIHNpZGVzOiAzLFxuICAgICAgdGl0bGU6ICdGaWVsZCBOb3RlIDAxOiBCaXJ0aCBvZiBhIFJvc3NieSBQb2x5Z29uJyxcbiAgICAgIHN1YnRpdGxlOiAnTW9kZSBtID0gMyBcdTAwQjcgU2xvdy1TcGluIExhYm9yYXRvcnkgVGFuaycsXG4gICAgICBzdW1tYXJ5OiAnWW91IGxvY2tlZCBhIDMtc2lkZWQgc3RhbmRpbmcgUm9zc2J5IHdhdmUhIEV2ZW4gaW4gYSByb3VuZCBjeWxpbmRyaWNhbCB0YW5rLCByb3RhdGluZyBmbHVpZCBuYXR1cmFsbHkgYnJlYWtzIGNpcmN1bGFyIHN5bW1ldHJ5IGludG8gYSBnZW9tZXRyaWMgdHJpYW5nbGUgd2hlbiB0aGUgamV0IHN0cmVhbSBzaGVhcnMgYWdhaW5zdCBzbG93ZXIgc3Vycm91bmRpbmcgd2F0ZXIuJyxcbiAgICAgIHJlYWxXb3JsZEZhY3Q6ICdJbiAyMDEwLCBmbHVpZCBwaHlzaWNpc3RzIGF0IE94Zm9yZCBVbml2ZXJzaXR5IHNwdW4gYSAzMC1jbSBhY3J5bGljIHRhbmsgb24gYSB0dXJudGFibGUgYW5kIGdlbmVyYXRlZCB0cmlhbmdsZXMsIHNxdWFyZXMsIHBlbnRhZ29ucywgYW5kIGhleGFnb25zXHUyMDE0cHJvdmluZyBTYXR1cm5cXCdzIHN0b3JtIG5lZWRzIG5vIHNvbGlkIG1vdW50YWluIG9yIHJvY2t5IGNvcmUgdW5kZXJuZWF0aC4nLFxuICAgICAgbGFiQ29ubmVjdGlvbjogJ0xvdyBTcGluIFJhdGUgKyB0aGlja2VyIGZsdWlkICg2MCBjUCkgYWxsb3dzIG9ubHkgMyBsb25nIHdhdmVsZW5ndGhzIHRvIGZpdCBhcm91bmQgdGhlIHBvbGFyIHJpbmcuJ1xuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnbTJfcGVudGFnb24nLFxuICAgIGluZGV4OiAxLFxuICAgIHNob3J0TGFiZWw6ICdNMiBcdTAwQjcgNS1TaWRlJyxcbiAgICB0aXRsZTogJzUtU2lkZWQgUGVudGFnb25hbCBXYXZlJyxcbiAgICBhdG1vc3BoZXJlTGFiZWw6ICdJY2UtR2lhbnQgUG9sYXIgSmV0IFByZXNldCcsXG4gICAgdGFyZ2V0U2lkZXM6IDUsXG4gICAgdGFyZ2V0UGFyYW1zOiB7IHNwaW5SYXRlOiA1NCwgc2hlYXI6IDU4LCB2aXNjb3NpdHk6IDQyIH0sXG4gICAgc3RhcnRQYXJhbXM6IHsgc3BpblJhdGU6IDM4LCBzaGVhcjogNDIsIHZpc2Nvc2l0eTogNTggfSxcbiAgICB0b2xlcmFuY2U6IHsgc3BpbjogMTEsIHNoZWFyOiAxMSwgdmlzY29zaXR5OiAxNCB9LFxuICAgIGNvbmNlcHRJZDogJ3NoZWFyJyxcbiAgICBmaWVsZE5vdGU6IHtcbiAgICAgIGlkOiAnbm90ZV9wZW50YWdvbicsXG4gICAgICBtaWxlc3RvbmVJZDogJ20yX3BlbnRhZ29uJyxcbiAgICAgIHNpZGVzOiA1LFxuICAgICAgdGl0bGU6ICdGaWVsZCBOb3RlIDAyOiBTaGVhci1TY3VscHRlZCBDb3JuZXJzJyxcbiAgICAgIHN1YnRpdGxlOiAnTW9kZSBtID0gNSBcdTAwQjcgRGlmZmVyZW50aWFsIEpldC1TdHJlYW0gSW5zdGFiaWxpdHknLFxuICAgICAgc3VtbWFyeTogJ0J5IGJvb3N0aW5nIGJvdGggU3BpbiBSYXRlIGFuZCBKZXQtU3RyZWFtIFNoZWFyLCB5b3UgZm9sZGVkIHRoZSBjaXJjdWxhciBjdXJyZW50IGludG8gYSA1LXNpZGVkIHBlbnRhZ29uISBGaXZlIGNvdW50ZXItcm90YXRpbmcgdGVhbCBlZGRpZXMgbm93IG5lc3RsZSBvdXRzaWRlIHRoZSBnb2xkZW4gdmVydGljZXMsIGhvbGRpbmcgZWFjaCBzdHJhaWdodCB3YWxsIHRhdXQuJyxcbiAgICAgIHJlYWxXb3JsZEZhY3Q6ICdOQVNBXFwncyBKdW5vIHNwYWNlY3JhZnQgZGlzY292ZXJlZCBwZXJzaXN0ZW50IGdlb21ldHJpYyBjeWNsb25lIHBvbHlnb25zIGFyb3VuZCBKdXBpdGVyXFwncyBwb2xlcyB0b29cdTIwMTRhIHBlbnRhZ29uIG9mIDUgc3Rvcm1zIGVuY2lyY2xpbmcgSnVwaXRlclxcJ3Mgc291dGggcG9sZSBhbmQgYW4gb2N0YWdvbiBvZiA4IGFyb3VuZCBpdHMgbm9ydGggcG9sZSEnLFxuICAgICAgbGFiQ29ubmVjdGlvbjogJ0hpZ2hlciBkaWZmZXJlbnRpYWwgc2hlYXIgc3VwcGxpZXMgdGhlIGVuZXJneSB0aGF0IGJlbmRzIHRoZSBqZXQgaW50byBzaGFycGVyLCBzaG9ydGVyIGZhY2V0cy4nXG4gICAgfVxuICB9LFxuICB7XG4gICAgaWQ6ICdtM19oZXhhZ29uJyxcbiAgICBpbmRleDogMixcbiAgICBzaG9ydExhYmVsOiAnTTMgXHUwMEI3IDYtU2lkZScsXG4gICAgdGl0bGU6ICdTYXR1cm5cXCdzIFBvbGFyIEhleGFnb24nLFxuICAgIGF0bW9zcGhlcmVMYWJlbDogJ1NhdHVybiBOb3J0aCBQb2xlICg3OFx1MDBCME4gTGF0aXR1ZGUpJyxcbiAgICB0YXJnZXRTaWRlczogNixcbiAgICB0YXJnZXRQYXJhbXM6IHsgc3BpblJhdGU6IDY4LCBzaGVhcjogNzAsIHZpc2Nvc2l0eTogMzAgfSxcbiAgICBzdGFydFBhcmFtczogeyBzcGluUmF0ZTogNTQsIHNoZWFyOiA1OCwgdmlzY29zaXR5OiA0NCB9LFxuICAgIHRvbGVyYW5jZTogeyBzcGluOiAxMCwgc2hlYXI6IDEwLCB2aXNjb3NpdHk6IDEzIH0sXG4gICAgY29uY2VwdElkOiAndmlzY29zaXR5JyxcbiAgICBmaWVsZE5vdGU6IHtcbiAgICAgIGlkOiAnbm90ZV9oZXhhZ29uJyxcbiAgICAgIG1pbGVzdG9uZUlkOiAnbTNfaGV4YWdvbicsXG4gICAgICBzaWRlczogNixcbiAgICAgIHRpdGxlOiAnRmllbGQgTm90ZSAwMzogU2F0dXJuXFwncyAyOSwwMDAta20gSGV4YWdvbicsXG4gICAgICBzdWJ0aXRsZTogJ01vZGUgbSA9IDYgXHUwMEI3IENhc3NpbmkgMTMtWWVhciBPZHlzc2V5IE9ic2VydmF0aW9uJyxcbiAgICAgIHN1bW1hcnk6ICdNYWduaWZpY2VudCEgWW91IHJlcHJvZHVjZWQgU2F0dXJuXFwncyBpY29uaWMgNi1zaWRlZCBub3J0aC1wb2xlIGpldCBzdHJlYW0uIFdpbmRzIHJhY2UgYXJvdW5kIHRoaXMgZ29sZGVuLW9jaHJlIGhleGFnb24gYXQgb3ZlciAzMjAga20vaCAoMjAwIG1waCksIGVuY2xvc2luZyBhIG1hc3NpdmUgY2VudHJhbCBodXJyaWNhbmUgZXllIHJpZ2h0IGF0IHRoZSBwb2xlLicsXG4gICAgICByZWFsV29ybGRGYWN0OiAnRmlyc3QgZ2xpbXBzZWQgYnkgVm95YWdlciBpbiAxOTgxIGFuZCBzdHVkaWVkIGZvciAxMyB5ZWFycyBieSBDYXNzaW5pICgyMDA0XHUyMDEzMjAxNyksIFNhdHVyblxcJ3MgSGV4YWdvbiBpcyB3aWRlciB0aGFuIHR3byBFYXJ0aHMgc2lkZS1ieS1zaWRlLiBPdmVyIFNhdHVyblxcJ3Mgc2Vhc29ucywgc3VubGlnaHQgc2hpZnRlZCBpdHMgcG9sYXIgaGF6ZSBmcm9tIGRlZXAgd2ludGVyIHRlYWwgdG8gZ29sZGVuLW9jaHJlIScsXG4gICAgICBsYWJDb25uZWN0aW9uOiAnTG93IHZpc2Nvc2l0eSAoMzAgY1ApIHBhaXJlZCB3aXRoIGJyaXNrIHNwaW4gYW5kIHN0cm9uZyBzaGVhciBsb2NrcyB0aGUgZXhhY3QgbSA9IDYgc3RhbmRpbmcgUm9zc2J5IHdhdmUuJ1xuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnbTRfb2N0YWdvbicsXG4gICAgaW5kZXg6IDMsXG4gICAgc2hvcnRMYWJlbDogJ000IFx1MDBCNyA4LVNpZGUnLFxuICAgIHRpdGxlOiAnOC1TaWRlZCBPY3RhZ29uYWwgSmV0IFN0cmVhbScsXG4gICAgYXRtb3NwaGVyZUxhYmVsOiAnU3VwZXItUm90YXRpbmcgR2FzIEdpYW50IEV4dHJlbWUnLFxuICAgIHRhcmdldFNpZGVzOiA4LFxuICAgIHRhcmdldFBhcmFtczogeyBzcGluUmF0ZTogOTIsIHNoZWFyOiA5MiwgdmlzY29zaXR5OiAxNiB9LFxuICAgIHN0YXJ0UGFyYW1zOiB7IHNwaW5SYXRlOiA3Miwgc2hlYXI6IDc0LCB2aXNjb3NpdHk6IDMwIH0sXG4gICAgdG9sZXJhbmNlOiB7IHNwaW46IDEwLCBzaGVhcjogMTAsIHZpc2Nvc2l0eTogMTIgfSxcbiAgICBjb25jZXB0SWQ6ICdzY2FsaW5nJyxcbiAgICBmaWVsZE5vdGU6IHtcbiAgICAgIGlkOiAnbm90ZV9vY3RhZ29uJyxcbiAgICAgIG1pbGVzdG9uZUlkOiAnbTRfb2N0YWdvbicsXG4gICAgICBzaWRlczogOCxcbiAgICAgIHRpdGxlOiAnRmllbGQgTm90ZSAwNDogU2NhbGluZyBUYW5rcyB0byBHaWFudCBQbGFuZXRzJyxcbiAgICAgIHN1YnRpdGxlOiAnTW9kZSBtID0gOCBcdTAwQjcgSGlnaC1SZXlub2xkcyBTdXBlci1Sb3RhdGluZyBSZWdpbWUnLFxuICAgICAgc3VtbWFyeTogJ0luY3JlZGlibGUgcHJlY2lzaW9uISBBdCBleHRyZW1lIHNwaW4sIHN0cm9uZyBzaGVhciwgYW5kIHZlcnkgbG93IHZpc2Nvc2l0eSwgeW91IHN0YWJpbGl6ZWQgYW4gOC1zaWRlZCBvY3RhZ29uYWwgUm9zc2J5IHdhdmUgb24gdGhlIHJhem9yXFwncyBlZGdlIG9mIHR1cmJ1bGVuY2UuJyxcbiAgICAgIHJlYWxXb3JsZEZhY3Q6ICdQbGFuZXRhcnkgc2NpZW50aXN0cyB1c2UgZGltZW5zaW9ubGVzcyBSb3NzYnkgYW5kIFJleW5vbGRzIG51bWJlcnMgdG8gYnJpZGdlIHNjYWxlcyBvZiA0MDAgbWlsbGlvbiB0byAxXHUyMDE0Y29ubmVjdGluZyB0YWJsZXRvcCB3YXRlciB0YW5rcyBkaXJlY3RseSB0byBTYXR1cm4sIEp1cGl0ZXIsIGFuZCBkaXN0YW50IGV4b3BsYW5ldHMuJyxcbiAgICAgIGxhYkNvbm5lY3Rpb246ICdDYW1wYWlnbiBjb21wbGV0ZSEgVHJ5IEZyZWUgTGFiIFNhbmRib3ggdG8gZXhwbG9yZSBldmVyeSBwb2x5Z29uIGZyb20gMyB0byA4IHNpZGVzLidcbiAgICB9XG4gIH1cbl07XG4iLCAiaW1wb3J0IHsgRmx1aWRUYW5rU2ltIH0gZnJvbSAnLi4vc2ltL2ZsdWlkU2ltJztcbmltcG9ydCB0eXBlIHsgVmlld01vZGUsIFdhdmVBbmFseXNpcyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYXlvdXRJbnNldHMge1xuICB0b3A6IG51bWJlcjtcbiAgYm90dG9tOiBudW1iZXI7XG4gIGxlZnQ6IG51bWJlcjtcbiAgcmlnaHQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRhbmtSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iZ19vYnNlcnZhdG9yeS5wbmcnO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIHNpbTogRmx1aWRUYW5rU2ltLFxuICAgIGFuYWx5c2lzOiBXYXZlQW5hbHlzaXMsXG4gICAgdmlld01vZGU6IFZpZXdNb2RlLFxuICAgIGluc2V0czogTGF5b3V0SW5zZXRzLFxuICAgIGlzVGl0bGVTY3JlZW46IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgb2JzZXJ2YXRvcnkgcGxhdGVcbiAgICB0aGlzLmRyYXdCYWNrZ3JvdW5kKGN0eCwgdywgaCk7XG5cbiAgICAvLyAyLiBDb21wdXRlIHNhZmUgcGxheWFibGUgc3RhZ2UgcmVjdCBiZXR3ZWVuIHRvcCBIVUQgJiBib3R0b20gY29uc29sZVxuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxMiwgaW5zZXRzLmxlZnQpO1xuICAgIGNvbnN0IHBhZFIgPSBNYXRoLm1heCgxMiwgaW5zZXRzLnJpZ2h0KTtcbiAgICBjb25zdCB0b3BZID0gaXNUaXRsZVNjcmVlbiA/IDE2IDogTWF0aC5tYXgoMTYsIGluc2V0cy50b3AgKyA4KTtcbiAgICBjb25zdCBib3RZID0gaXNUaXRsZVNjcmVlbiA/IGggLSAxNiA6IE1hdGgubWluKGggLSAxNiwgaCAtIGluc2V0cy5ib3R0b20gLSA4KTtcbiAgICBjb25zdCBzdGFnZVcgPSBNYXRoLm1heCgyMDAsIHcgLSBwYWRYIC0gcGFkUik7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTQwLCBib3RZIC0gdG9wWSk7XG5cbiAgICBpZiAoaXNUaXRsZVNjcmVlbiB8fCB2aWV3TW9kZSA9PT0gJ3RvcCcpIHtcbiAgICAgIGNvbnN0IGN4ID0gcGFkWCArIHN0YWdlVyAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gdG9wWSArIHN0YWdlSCAqIDAuNDg7XG4gICAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oc3RhZ2VXICogMC40MiwgKHN0YWdlSCAtIDI4KSAqIDAuNDMpKTtcbiAgICAgIHRoaXMuZHJhd1RvcERvd25UYW5rKGN0eCwgc2ltLCBhbmFseXNpcywgY3gsIGN5LCByYWRpdXMsICFpc1RpdGxlU2NyZWVuKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodmlld01vZGUgPT09ICdzaWRlJykge1xuICAgICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4oc3RhZ2VXICogMC45NCwgODYwKTtcbiAgICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKHN0YWdlSCAqIDAuOTIsIDQ2MCk7XG4gICAgICBjb25zdCBweCA9IHBhZFggKyAoc3RhZ2VXIC0gcGFuZWxXKSAqIDAuNTtcbiAgICAgIGNvbnN0IHB5ID0gdG9wWSArIChzdGFnZUggLSBwYW5lbEgpICogMC41O1xuICAgICAgdGhpcy5kcmF3U2lkZU9zY2lsbG9zY29wZShjdHgsIHNpbSwgYW5hbHlzaXMsIHB4LCBweSwgcGFuZWxXLCBwYW5lbEgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNwbGl0IHZpZXc6IGFkYXB0IGF1dG9tYXRpY2FsbHkgdG8gcG9ydHJhaXQgdnMuIGxhbmRzY2FwZVxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBzdGFnZUggPiBzdGFnZVcgKiAxLjA1O1xuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCB0YW5rQXJlYUggPSBzdGFnZUggKiAwLjU3O1xuICAgICAgY29uc3QgY3ggPSBwYWRYICsgc3RhZ2VXICogMC41O1xuICAgICAgY29uc3QgY3kgPSB0b3BZICsgdGFua0FyZWFIICogMC40NztcbiAgICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDQ4LCBNYXRoLm1pbihzdGFnZVcgKiAwLjQwLCAodGFua0FyZWFIIC0gMjIpICogMC40MikpO1xuICAgICAgdGhpcy5kcmF3VG9wRG93blRhbmsoY3R4LCBzaW0sIGFuYWx5c2lzLCBjeCwgY3ksIHJhZGl1cywgdHJ1ZSk7XG5cbiAgICAgIGNvbnN0IG9zY1kgPSB0b3BZICsgdGFua0FyZWFIICsgNjtcbiAgICAgIGNvbnN0IG9zY0ggPSBNYXRoLm1heCg5Miwgc3RhZ2VIIC0gdGFua0FyZWFIIC0gNik7XG4gICAgICB0aGlzLmRyYXdTaWRlT3NjaWxsb3Njb3BlKGN0eCwgc2ltLCBhbmFseXNpcywgcGFkWCwgb3NjWSwgc3RhZ2VXLCBvc2NIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2FwID0gTWF0aC5taW4oMjAsIHN0YWdlVyAqIDAuMDI1KTtcbiAgICAgIGNvbnN0IGxlZnRXID0gc3RhZ2VXICogMC41MjtcbiAgICAgIGNvbnN0IHJpZ2h0VyA9IHN0YWdlVyAtIGxlZnRXIC0gZ2FwO1xuXG4gICAgICBjb25zdCBjeCA9IHBhZFggKyBsZWZ0VyAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gdG9wWSArIHN0YWdlSCAqIDAuNDc1O1xuICAgICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoNTYsIE1hdGgubWluKGxlZnRXICogMC40MywgKHN0YWdlSCAtIDI4KSAqIDAuNDMpKTtcbiAgICAgIHRoaXMuZHJhd1RvcERvd25UYW5rKGN0eCwgc2ltLCBhbmFseXNpcywgY3gsIGN5LCByYWRpdXMsIHRydWUpO1xuXG4gICAgICBjb25zdCBvc2NIID0gTWF0aC5taW4oc3RhZ2VIICogMC45MCwgTWF0aC5tYXgoMTcwLCByYWRpdXMgKiAxLjkyKSk7XG4gICAgICBjb25zdCBvc2NZID0gdG9wWSArIChzdGFnZUggLSBvc2NIKSAqIDAuNTtcbiAgICAgIHRoaXMuZHJhd1NpZGVPc2NpbGxvc2NvcGUoY3R4LCBzaW0sIGFuYWx5c2lzLCBwYWRYICsgbGVmdFcgKyBnYXAsIG9zY1ksIHJpZ2h0Vywgb3NjSCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjQ4LCAzMCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjcyKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhMmQzMycpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMDYxYzIxJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwMzBlMTEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB3IC8gaDtcbiAgICAgIGxldCBkcmF3VyA9IHc7XG4gICAgICBsZXQgZHJhd0ggPSBoO1xuICAgICAgbGV0IG94ID0gMDtcbiAgICAgIGxldCBveSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIG95ID0gKGggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ2O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VG9wRG93blRhbmsoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBGbHVpZFRhbmtTaW0sXG4gICAgYW5hbHlzaXM6IFdhdmVBbmFseXNpcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgc2hvd0NhcHRpb24gPSB0cnVlXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBTdWJ0bGUgb3V0ZXIgbGFib3JhdG9yeSBnbG93XG4gICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJhZGl1cyAqIDAuODUsIGN4LCBjeSwgcmFkaXVzICogMS4xOCk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMCwgYW5hbHlzaXMuaXNMb2NrZWQgPyAncmdiYSgyNDIsIDE5MywgNzgsIDAuMjgpJyA6ICdyZ2JhKDI5LCAxMzgsIDE0NywgMC4yMiknKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICogMS4xOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBPdXRlciBtZXRhbGxpYyBhY3J5bGljIHRhbmsgYmV6ZWwgd2l0aCByb3RhdGluZyBkZWdyZWUgdGlja3NcbiAgICBjb25zdCBiZXplbFIgPSByYWRpdXMgKiAxLjA3O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgYmV6ZWxSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcyMjI3JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCByYWRpdXMgKiAwLjAyMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYW5hbHlzaXMuaXNMb2NrZWQgPyAnI2YyYzE0ZScgOiAncmdiYSgyMTIsIDE1NSwgNTMsIDAuNTgpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBSb3RhdGluZyB0dXJudGFibGUgZGVncmVlIHRpY2tzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZShzaW0udGFua0FuZ2xlKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDM2KSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgbWFqb3IgPSBpICUgMyA9PT0gMDtcbiAgICAgIGNvbnN0IHIwID0gcmFkaXVzICogMS4wMTU7XG4gICAgICBjb25zdCByMSA9IHJhZGl1cyAqIChtYWpvciA/IDEuMDYyIDogMS4wNDIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhhKSAqIHIwLCBNYXRoLnNpbihhKSAqIHIwKTtcbiAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiByMSwgTWF0aC5zaW4oYSkgKiByMSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWpvciA/ICdyZ2JhKDI0MiwgMTkzLCA3OCwgMC43MiknIDogJ3JnYmEoNzcsIDIyNCwgMjE2LCAwLjMyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gbWFqb3IgPyAxLjYgOiAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2xpcCB0byBmbHVpZCBpbnRlcmlvclxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gRGVlcCBmbHVpZCBiYXNlIGdyYWRpZW50ICh0ZWFsIG91dGVyIGF0bW9zcGhlcmUgLT4gd2FybSBnb2xkZW4tb2NocmUgaW5uZXIgcG9sYXIgY29yZSlcbiAgICBjb25zdCBmbHVpZEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByYWRpdXMgKiAwLjA0LCBjeCwgY3ksIHJhZGl1cyk7XG4gICAgY29uc3QgZ29sZEJvb3N0ID0gMC4yNSArIHNpbS5zbW9vdGhDb2hlcmVuY2UgKiAwLjQ1O1xuICAgIGZsdWlkR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmMmMxNGUnKTtcbiAgICBmbHVpZEdyYWQuYWRkQ29sb3JTdG9wKDAuMTQsICcjYzc4YjJhJyk7XG4gICAgZmx1aWRHcmFkLmFkZENvbG9yU3RvcCgwLjM2LCAnIzM4N2U3ZCcpO1xuICAgIGZsdWlkR3JhZC5hZGRDb2xvclN0b3AoMC41NiwgYHJnYmEoMjEyLCAxNTUsIDUzLCAkezAuNDIgKyBnb2xkQm9vc3QgKiAwLjM1fSlgKTtcbiAgICBmbHVpZEdyYWQuYWRkQ29sb3JTdG9wKDAuNzQsICcjMGU0ZDUyJyk7XG4gICAgZmx1aWRHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA1MjIyOCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmbHVpZEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG5cbiAgICAvLyBEcmF3IG5lc3RlZCBwb2x5Z29uYWwgUm9zc2J5IGF0bW9zcGhlcmljIGZsdWlkIGJhbmRzIChiYWNrLXRvLWZyb250KVxuICAgIGNvbnN0IGJhbmRDb25maWdzID0gW1xuICAgICAgeyByTm9ybTogMC44NiwgZmlsbDogJ3JnYmEoMTEsIDU2LCA2MiwgMC41NSknLCBzdHJva2U6ICdyZ2JhKDI5LCAxMzgsIDE0NywgMC4yNSknLCBsdzogMS41IH0sXG4gICAgICB7IHJOb3JtOiAwLjcyLCBmaWxsOiAncmdiYSgxOCwgODgsIDk0LCAwLjUyKScsIHN0cm9rZTogJ3JnYmEoNzcsIDIyNCwgMjE2LCAwLjMyKScsIGx3OiAxLjggfSxcbiAgICAgIHsgck5vcm06IDAuNjAsIGZpbGw6ICdyZ2JhKDIxMiwgMTU1LCA1MywgMC4zMiknLCBzdHJva2U6ICdyZ2JhKDI0MiwgMTkzLCA3OCwgMC43OCknLCBsdzogMi44IH0sXG4gICAgICB7IHJOb3JtOiAwLjUzLCBmaWxsOiAncmdiYSgyNDIsIDE5MywgNzgsIDAuMjQpJywgc3Ryb2tlOiAncmdiYSgyNTUsIDIyNiwgMTUzLCAwLjkyKScsIGx3OiAzLjIgfSxcbiAgICAgIHsgck5vcm06IDAuNDMsIGZpbGw6ICdyZ2JhKDIxLCA5NiwgMTAyLCAwLjU2KScsIHN0cm9rZTogJ3JnYmEoNzcsIDIyNCwgMjE2LCAwLjM4KScsIGx3OiAxLjggfSxcbiAgICAgIHsgck5vcm06IDAuMjgsIGZpbGw6ICdyZ2JhKDE2NiwgMTE0LCAzNCwgMC40NSknLCBzdHJva2U6ICdyZ2JhKDI0MiwgMTkzLCA3OCwgMC40NSknLCBsdzogMS40IH1cbiAgICBdO1xuXG4gICAgY29uc3Qgc3RlcHMgPSAxMjg7XG4gICAgZm9yIChjb25zdCBiYW5kIG9mIGJhbmRDb25maWdzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gKGkgLyBzdGVwcykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgciA9IHJhZGl1cyAqIGJhbmQuck5vcm0gKiBzaW0ucG9seWdvblJhZGl1c0ZhY3Rvcih0aGV0YSwgYmFuZC5yTm9ybSk7XG4gICAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKHRoZXRhKSAqIHI7XG4gICAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKHRoZXRhKSAqIHI7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmFuZC5maWxsO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhbmQuc3Ryb2tlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGJhbmQubHcgKiAoMC42NSArIHNpbS5zbW9vdGhDb2hlcmVuY2UgKiAwLjU1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDb3VudGVyLXJvdGF0aW5nIGNvcm5lciBlZGRpZXMgKG91dGVyIHZvcnRpY2VzIG5lc3RsZWQgYWxvbmcgdGhlIHBvbHlnb24gZmFjZXMpXG4gICAgY29uc3QgZWRkeUNvdW50ID0gTWF0aC5tYXgoMywgTWF0aC5yb3VuZChzaW0uc21vb3RoU2lkZXMpKTtcbiAgICBpZiAoc2ltLnNtb290aENvaGVyZW5jZSA+IDAuMzIpIHtcbiAgICAgIGNvbnN0IGVkZHlBbHBoYSA9IE1hdGgubWluKDAuNjUsIChzaW0uc21vb3RoQ29oZXJlbmNlIC0gMC4zKSAqIDAuOSk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IGVkZHlDb3VudDsgaysrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gc2ltLndhdmVQaGFzZSArICgoayArIDAuNSkgLyBlZGR5Q291bnQpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHJDZW50ZXIgPSByYWRpdXMgKiAwLjcxO1xuICAgICAgICBjb25zdCBleCA9IGN4ICsgTWF0aC5jb3ModGhldGEpICogckNlbnRlcjtcbiAgICAgICAgY29uc3QgZXkgPSBjeSArIE1hdGguc2luKHRoZXRhKSAqIHJDZW50ZXI7XG4gICAgICAgIGNvbnN0IGVyID0gcmFkaXVzICogKDAuMDk1IC0gZWRkeUNvdW50ICogMC4wMDUpO1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoZXgsIGV5KTtcbiAgICAgICAgY3R4LnJvdGF0ZSgtc2ltLnRpbWUgKiAyLjIgKyBrKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNzcsIDIyNCwgMjE2LCAke2VkZHlBbHBoYX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIE1hdGgubWF4KDYsIGVyKSwgMC4zLCBNYXRoLlBJICogMS42NSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIE1hdGgubWF4KDMsIGVyICogMC41MiksIDEuMiwgTWF0aC5QSSAqIDIuMyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZlY3RlZCBmbHVpZCB0cmFjZXIgcGFydGljbGVzICh2ZWxvY2l0eS1zdHJldGNoZWQgZ29sZGVuICYgdGVhbCBzdHJlYWtzKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2ltLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHNpbS5wYXJ0aWNsZXNbaV07XG4gICAgICBjb25zdCByRmFjdG9yID0gc2ltLnBvbHlnb25SYWRpdXNGYWN0b3IocC5hbmdsZSwgcC5yYWRpdXNOb3JtKTtcbiAgICAgIGNvbnN0IHIgPSByYWRpdXMgKiBwLnJhZGl1c05vcm0gKiByRmFjdG9yO1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MocC5hbmdsZSkgKiByO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4ocC5hbmdsZSkgKiByO1xuXG4gICAgICBjb25zdCB0cmFpbEFuZ2xlID0gcC5hbmdsZSAtICgwLjA0NSArIChzaW0ucGFyYW1zLnNoZWFyIC8gMTAwKSAqIDAuMDU1KSAqIChwLmJhbmQgPT09IDIgPyAxLjQ1IDogMC44NSk7XG4gICAgICBjb25zdCByUHJldiA9IHJhZGl1cyAqIHAucmFkaXVzTm9ybSAqIHNpbS5wb2x5Z29uUmFkaXVzRmFjdG9yKHRyYWlsQW5nbGUsIHAucmFkaXVzTm9ybSk7XG4gICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3ModHJhaWxBbmdsZSkgKiByUHJldjtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbih0cmFpbEFuZ2xlKSAqIHJQcmV2O1xuXG4gICAgICAvLyBDb2xvciBibGVuZCBiZXR3ZWVuIGRlZXAgdGVhbCAoIzFEOEE5MyAvICM0REUwRDgpIGFuZCBnb2xkZW4tb2NocmUgKCNENDlCMzUgLyAjRjJDMTRFKVxuICAgICAgY29uc3QgaXNHb2xkID0gcC5odWVNaXggPiAwLjUyO1xuICAgICAgY29uc3QgYWxwaGEgPSBwLmFscGhhICogKHAuYmFuZCA9PT0gMiA/IDAuOTIgOiAwLjY4KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzR29sZFxuICAgICAgICA/IGByZ2JhKDI0MiwgMTkzLCA3OCwgJHthbHBoYX0pYFxuICAgICAgICA6IGByZ2JhKDc3LCAyMjQsIDIxNiwgJHthbHBoYSAqIDAuODJ9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gcC5zaXplICogKHJhZGl1cyAvIDIxMCk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENlbnRyYWwgTm9ydGgtUG9sZSBIdXJyaWNhbmUgRXllXG4gICAgY29uc3QgZXllUiA9IHJhZGl1cyAqIDAuMTQ7XG4gICAgY29uc3QgZXllR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDEsIGN4LCBjeSwgZXllUik7XG4gICAgZXllR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMzYTFmMDgnKTtcbiAgICBleWVHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnI2Q0OWIzNScpO1xuICAgIGV5ZUdyYWQuYWRkQ29sb3JTdG9wKDAuNzgsICcjZjJjMTRlJyk7XG4gICAgZXllR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQyLCAxOTMsIDc4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBleWVHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgZXllUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmlzcCBnb2xkZW4gcG9seWdvbiB2ZXJ0ZXggb3ZlcmxheSB3aGVuIGxvY2tpbmcgLyBsb2NrZWRcbiAgICBpZiAoYW5hbHlzaXMubG9ja1Byb2dyZXNzID4gMC4xNSB8fCBhbmFseXNpcy5pc0xvY2tlZCkge1xuICAgICAgY29uc3Qgb3ZlcmxheUFscGhhID0gYW5hbHlzaXMuaXNMb2NrZWQgPyAwLjg1IDogYW5hbHlzaXMubG9ja1Byb2dyZXNzICogMC43MjtcbiAgICAgIGNvbnN0IG0gPSBNYXRoLm1heCgzLCBNYXRoLnJvdW5kKHNpbS5zbW9vdGhTaWRlcykpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjMzLCAxNjYsICR7b3ZlcmxheUFscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDVdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDw9IG07IGsrKykge1xuICAgICAgICBjb25zdCB0aGV0YSA9IHNpbS53YXZlUGhhc2UgKyAoayAvIG0pICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHIgPSByYWRpdXMgKiAwLjU2ICogc2ltLnBvbHlnb25SYWRpdXNGYWN0b3IodGhldGEsIDAuNTYpO1xuICAgICAgICBjb25zdCB2eCA9IGN4ICsgTWF0aC5jb3ModGhldGEpICogcjtcbiAgICAgICAgY29uc3QgdnkgPSBjeSArIE1hdGguc2luKHRoZXRhKSAqIHI7XG4gICAgICAgIGlmIChrID09PSAwKSBjdHgubW92ZVRvKHZ4LCB2eSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh2eCwgdnkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gRHJhdyB2ZXJ0ZXggbm9kZXNcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbTsgaysrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gc2ltLndhdmVQaGFzZSArIChrIC8gbSkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgciA9IHJhZGl1cyAqIDAuNTYgKiBzaW0ucG9seWdvblJhZGl1c0ZhY3Rvcih0aGV0YSwgMC41Nik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI0MCwgMTg4LCAke292ZXJsYXlBbHBoYX0pYDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4ICsgTWF0aC5jb3ModGhldGEpICogciwgY3kgKyBNYXRoLnNpbih0aGV0YSkgKiByLCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBMb2NrLUluIFJpcHBsZSBXYXZlXG4gICAgaWYgKHNpbS5yaXBwbGUuYWN0aXZlKSB7XG4gICAgICBjb25zdCBwID0gc2ltLnJpcHBsZS5wcm9ncmVzcztcbiAgICAgIGNvbnN0IHJXYXZlID0gcmFkaXVzICogKDAuMTIgKyBwICogMC45Nik7XG4gICAgICBjb25zdCBmYWRlID0gKDEgLSBwKSAqICgxIC0gcCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjQyLCAxOTMsIDc4LCAke2ZhZGUgKiAwLjk1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDUgKiAoMSAtIHAgKiAwLjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJXYXZlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDc3LCAyMjQsIDIxNiwgJHtmYWRlICogMC44NX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgTWF0aC5tYXgoNCwgcldhdmUgKiAwLjg0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcG9sYXIgZ3JpZGxpbmVzICYgZ2xhc3MgcmltIHNoZWVuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICogMC41NiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBpbnRlcmlvciBjbGlwXG5cbiAgICAvLyBMb2NrLWluIHByb2dyZXNzIGFyYyBhcm91bmQgdGhlIGJlemVsXG4gICAgaWYgKGFuYWx5c2lzLmxvY2tQcm9ncmVzcyA+IDAuMDEpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSxcbiAgICAgICAgYmV6ZWxSICsgNCxcbiAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIGFuYWx5c2lzLmxvY2tQcm9ncmVzc1xuICAgICAgKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGFuYWx5c2lzLmlzTG9ja2VkID8gJyM1YmUzYTgnIDogJyNmMmMxNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBsYWJlbCBiZW5lYXRoIHRvcC1kb3duIGJlemVsIGlmIHNwYWNlIHBlcm1pdHNcbiAgICBpZiAoc2hvd0NhcHRpb24pIHtcbiAgICAgIGNvbnN0IHNob3J0Q2FwID0gcmFkaXVzIDwgMTEwO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7c2hvcnRDYXAgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1NSwgMTk2LCAxOTksIDAuODUpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgc2hvcnRDYXBcbiAgICAgICAgICA/IGBUT1AtRE9XTiBcdTAwQjcgJHthbmFseXNpcy5kZXRlY3RlZFNpZGVzID49IDMgPyBgbSA9ICR7YW5hbHlzaXMuZGV0ZWN0ZWRTaWRlc31gIDogJ1RVTklORyd9YFxuICAgICAgICAgIDogYFRPUC1ET1dOIFJPVEFUSU5HIFRBTksgXHUwMEI3ICR7YW5hbHlzaXMuZGV0ZWN0ZWRTaWRlcyA+PSAzID8gYG0gPSAke2FuYWx5c2lzLmRldGVjdGVkU2lkZXN9YCA6ICdUUkFOU0lUSU9OQUwnfWAsXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIGJlemVsUiArIDE1XG4gICAgICApO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaWRlT3NjaWxsb3Njb3BlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogRmx1aWRUYW5rU2ltLFxuICAgIGFuYWx5c2lzOiBXYXZlQW5hbHlzaXMsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBQYW5lbCBjb250YWluZXJcbiAgICBjb25zdCByID0gMTI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCwgeSwgdywgaCwgcik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDIyLCAyNiwgMC44NiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhbmFseXNpcy5pc0xvY2tlZCA/ICdyZ2JhKDI0MiwgMTkzLCA3OCwgMC43OCknIDogJ3JnYmEoNzcsIDIyNCwgMjE2LCAwLjM0KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4ICsgMSwgeSArIDEsIHcgLSAyLCBoIC0gMiwgciAtIDEpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyaWRcbiAgICBjb25zdCBncmlkU3RlcCA9IDI0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDc3LCAyMjQsIDIxNiwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGd4ID0geCArIGdyaWRTdGVwOyBneCA8IHggKyB3OyBneCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgeSk7XG4gICAgICBjdHgubGluZVRvKGd4LCB5ICsgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0geSArIGdyaWRTdGVwOyBneSA8IHkgKyBoOyBneSArPSBncmlkU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCBneSk7XG4gICAgICBjdHgubGluZVRvKHggKyB3LCBneSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFjdCA9IGggPCAxNjUgfHwgdyA8IDMwMDtcbiAgICBjb25zdCBuYXJyb3cgPSB3IDwgMzAwO1xuICAgIGNvbnN0IGhlYWRlckggPSBjb21wYWN0ID8gMjIgOiAyODtcblxuICAgIC8vIEhlYWRlciB0ZXh0ICsgZGltZW5zaW9ubGVzcyB0ZWxlbWV0cnkgKFJvLCBSZSlcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0ZGUwZDgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KG5hcnJvdyA/ICdTSURFLU9OIFdBVkUnIDogJ1NJREUtT04gVEFOSyAmIFJPU1NCWSBPU0NJTExPU0NPUEUnLCB4ICsgMTAsIHkgKyAoY29tcGFjdCA/IDE1IDogMTkpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YyYzE0ZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgbmFycm93ID8gYFJvICR7YW5hbHlzaXMucm9zc2J5TnVtYmVyLnRvRml4ZWQoMil9YCA6IGBSbyAke2FuYWx5c2lzLnJvc3NieU51bWJlci50b0ZpeGVkKDIpfSAgUmUgJHthbmFseXNpcy5yZXlub2xkc051bWJlcn1gLFxuICAgICAgeCArIHcgLSAxMCxcbiAgICAgIHkgKyAoY29tcGFjdCA/IDE1IDogMTkpXG4gICAgKTtcblxuICAgIC8vIFNwbGl0IHBhbmVsIHZlcnRpY2FsbHk6IHRvcCA1MiUgPSBTaWRlLU9uIFJvdGF0aW5nIFRhbmsgQ3Jvc3MtU2VjdGlvbiwgYm90dG9tIDQ4JSA9IFdhdmUgT3NjaWxsb3Njb3BlXG4gICAgY29uc3QgaW5uZXJUb3AgPSB5ICsgaGVhZGVySCArIDQ7XG4gICAgY29uc3QgaW5uZXJIID0gaCAtIGhlYWRlckggLSAxMjtcbiAgICBjb25zdCBjcm9zc0ggPSBpbm5lckggKiAwLjUwO1xuICAgIGNvbnN0IHdhdmVUb3AgPSBpbm5lclRvcCArIGNyb3NzSCArIDg7XG4gICAgY29uc3Qgd2F2ZUggPSBpbm5lckggLSBjcm9zc0ggLSA4O1xuXG4gICAgLy8gLS0tIEEuIFNpZGUtT24gQ3lsaW5kcmljYWwgVGFuayBDcm9zcy1TZWN0aW9uIC0tLVxuICAgIGNvbnN0IHRhbmtXID0gTWF0aC5taW4odyAtIDM2LCBjcm9zc0ggKiAzLjEpO1xuICAgIGNvbnN0IHRhbmtYID0geCArICh3IC0gdGFua1cpICogMC41O1xuICAgIGNvbnN0IHRhbmtZID0gaW5uZXJUb3AgKyA0O1xuICAgIGNvbnN0IHRhbmtIID0gTWF0aC5tYXgoMzYsIGNyb3NzSCAtIDEyKTtcblxuICAgIC8vIFBhcmFib2xpYyBmcmVlIHN1cmZhY2UgZHVlIHRvIGNlbnRyaWZ1Z2FsIGZvcmNlIChzdGVlcGVyIHdoZW4gc3BpblJhdGUgaXMgaGlnaGVyKVxuICAgIGNvbnN0IHNwaW5Ob3JtID0gc2ltLnBhcmFtcy5zcGluUmF0ZSAvIDEwMDtcbiAgICBjb25zdCBkaXAgPSB0YW5rSCAqICgwLjA4ICsgc3Bpbk5vcm0gKiAwLjM0KTtcbiAgICBjb25zdCBzdXJmRWRnZVkgPSB0YW5rWSArIHRhbmtIICogMC4yNDtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRhbmtYLCBzdXJmRWRnZVkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHRhbmtYICsgdGFua1cgKiAwLjUsIHN1cmZFZGdlWSArIGRpcCAqIDIsIHRhbmtYICsgdGFua1csIHN1cmZFZGdlWSk7XG4gICAgY3R4LmxpbmVUbyh0YW5rWCArIHRhbmtXLCB0YW5rWSArIHRhbmtIKTtcbiAgICBjdHgubGluZVRvKHRhbmtYLCB0YW5rWSArIHRhbmtIKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjb25zdCB3YXRlckdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodGFua1gsIHRhbmtZLCB0YW5rWCArIHRhbmtXLCB0YW5rWSk7XG4gICAgd2F0ZXJHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNCwgNzcsIDgyLCAwLjcyKScpO1xuICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMC4yNCwgJ3JnYmEoMjEyLCAxNTUsIDUzLCAwLjQ1KScpO1xuICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgyNDIsIDE5MywgNzgsIDAuNjIpJyk7XG4gICAgd2F0ZXJHcmFkLmFkZENvbG9yU3RvcCgwLjc2LCAncmdiYSgyMTIsIDE1NSwgNTMsIDAuNDUpJyk7XG4gICAgd2F0ZXJHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNCwgNzcsIDgyLCAwLjcyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB3YXRlckdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFZlcnRpY2FsIFRheWxvci1Qcm91ZG1hbiBzaGVhciBjdXJ0YWlucyBpbnNpZGUgdGhlIHRhbmtcbiAgICBjb25zdCBjb2xDb3VudCA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb2xDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gaSAvIGNvbENvdW50O1xuICAgICAgY29uc3QgY3hDb2wgPSB0YW5rWCArIHRhbmtXICogZnJhYztcbiAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHNpbS50aW1lICogMyArIGkgKiAxLjQpICogKDIgKyBzaW0uc21vb3RoVHVyYnVsZW5jZSAqIDUpO1xuICAgICAgY29uc3QgdSA9IChmcmFjIC0gMC41KSAqIDI7IC8vIC0xLi4xXG4gICAgICBjb25zdCBzdXJmWSA9IHN1cmZFZGdlWSArIGRpcCAqICgxIC0gdSAqIHUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeENvbCArIHdvYmJsZSwgc3VyZlkgKyAyKTtcbiAgICAgIGN0eC5saW5lVG8oY3hDb2wgLSB3b2JibGUgKiAwLjQsIHRhbmtZICsgdGFua0ggLSAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IChpID09PSAyIHx8IGkgPT09IDQpXG4gICAgICAgID8gJ3JnYmEoMjQyLCAxOTMsIDc4LCAwLjY1KSdcbiAgICAgICAgOiAncmdiYSg3NywgMjI0LCAyMTYsIDAuMzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAoaSA9PT0gMiB8fCBpID09PSA0KSA/IDIgOiAxLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUGFyYWJvbGljIHN1cmZhY2UgaGlnaGxpZ2h0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGFua1gsIHN1cmZFZGdlWSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8odGFua1ggKyB0YW5rVyAqIDAuNSwgc3VyZkVkZ2VZICsgZGlwICogMiwgdGFua1ggKyB0YW5rVywgc3VyZkVkZ2VZKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRkZTBkOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQWNyeWxpYyB0YW5rIHdhbGxzICYgcm90YXRpbmcgYmFzZSBwbGF0ZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MiwgMTkzLCA3OCwgMC43NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRhbmtYLCB0YW5rWSk7XG4gICAgY3R4LmxpbmVUbyh0YW5rWCwgdGFua1kgKyB0YW5rSCk7XG4gICAgY3R4LmxpbmVUbyh0YW5rWCArIHRhbmtXLCB0YW5rWSArIHRhbmtIKTtcbiAgICBjdHgubGluZVRvKHRhbmtYICsgdGFua1csIHRhbmtZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBzaGVhciByaW5nIGluZGljYXRvciBiYXIgYXQgYm90dG9tIG9mIHRhbmtcbiAgICBjb25zdCBpbm5lclJpbmdXID0gdGFua1cgKiAwLjUyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDIsIDE5MywgNzgsIDAuODUpJztcbiAgICBjdHguZmlsbFJlY3QodGFua1ggKyAodGFua1cgLSBpbm5lclJpbmdXKSAqIDAuNSwgdGFua1kgKyB0YW5rSCArIDIsIGlubmVyUmluZ1csIDQpO1xuXG4gICAgLy8gLS0tIEIuIFJvc3NieSBXYXZlIE9zY2lsbG9zY29wZSBUcmFjZSAtLS1cbiAgICBjb25zdCBvc2NYID0geCArIDE0O1xuICAgIGNvbnN0IG9zY1cgPSB3IC0gMjg7XG4gICAgY29uc3Qgb3NjTWlkWSA9IHdhdmVUb3AgKyB3YXZlSCAqIDAuNTI7XG4gICAgY29uc3Qgb3NjQW1wUHggPSBNYXRoLm1heCgxMCwgd2F2ZUggKiAwLjM4KSAqICgwLjI4ICsgc2ltLnNtb290aENvaGVyZW5jZSAqIDAuNzIpO1xuXG4gICAgLy8gQ2VudGVyIGJhc2VsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTU1LCAxOTYsIDE5OSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG9zY1gsIG9zY01pZFkpO1xuICAgIGN0eC5saW5lVG8ob3NjWCArIG9zY1csIG9zY01pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRhcmdldCBnaG9zdCB3YXZlIChzdWJ0bGUgZGFzaGVkIHJlZmVyZW5jZSBpbiBjYW1wYWlnbiBtb2RlKVxuICAgIGlmIChhbmFseXNpcy50YXJnZXRTaWRlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDc3LCAyMjQsIDIxNiwgMC4zMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gOTY7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gaSAvIDk2O1xuICAgICAgICBjb25zdCB0aGV0YSA9IHUgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgdmFsID0gTWF0aC5jb3MoYW5hbHlzaXMudGFyZ2V0U2lkZXMgKiAodGhldGEgLSBzaW0ud2F2ZVBoYXNlKSk7XG4gICAgICAgIGNvbnN0IHB4ID0gb3NjWCArIHUgKiBvc2NXO1xuICAgICAgICBjb25zdCBweSA9IG9zY01pZFkgLSB2YWwgKiBNYXRoLm1heCgxMCwgd2F2ZUggKiAwLjM0KTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIExpdmUgZmx1aWQgd2F2ZSB0cmFjZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYW5hbHlzaXMuaXNMb2NrZWQgPyAnIzViZTNhOCcgOiAnI2YyYzE0ZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBhbmFseXNpcy5pc0xvY2tlZCA/ICdyZ2JhKDkxLCAyMjcsIDE2OCwgMC43KScgOiAncmdiYSgyNDIsIDE5MywgNzgsIDAuNjUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNhbXBsZXMgPSAxMTA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gaSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCB0aGV0YSA9IHUgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGZhY3RvciA9IChzaW0ucG9seWdvblJhZGl1c0ZhY3Rvcih0aGV0YSwgMC41NikgLSAxKSAvIE1hdGgubWF4KDAuMDQsIHNpbS5zbW9vdGhBbXApO1xuICAgICAgY29uc3QgcHggPSBvc2NYICsgdSAqIG9zY1c7XG4gICAgICBjb25zdCBweSA9IG9zY01pZFkgLSBmYWN0b3IgKiBvc2NBbXBQeDtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBCb3R0b20gY2FwdGlvbiBpbnNpZGUgb3NjaWxsb3Njb3BlXG4gICAgaWYgKCFjb21wYWN0KSB7XG4gICAgICBjdHguZm9udCA9ICc0MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNTUsIDE5NiwgMTk5LCAwLjc4KSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KCcwXHUwMEIwJywgb3NjWCwgd2F2ZVRvcCArIHdhdmVIIC0gMik7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYFdBVkUgVFJBQ0UgKDM2MFx1MDBCMCBBWklNVVRIKSBcdTAwQjcgQ09IRVJFTkNFICR7TWF0aC5yb3VuZChhbmFseXNpcy5jb2hlcmVuY2UgKiAxMDApfSVgLCBvc2NYICsgb3NjVyAqIDAuNSwgd2F2ZVRvcCArIHdhdmVIIC0gMik7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC5maWxsVGV4dCgnMzYwXHUwMEIwJywgb3NjWCArIG9zY1csIHdhdmVUb3AgKyB3YXZlSCAtIDIpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBwYW5lbCBjbGlwXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWlsZXN0b25lQ29uZmlnLCBTaW1QYXJhbXMsIFdhdmVBbmFseXNpcyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBGbHVpZFBhcnRpY2xlIHtcbiAgYW5nbGU6IG51bWJlcjsgICAgICAgLy8gcmFkaWFucyAwLi4yXHUwM0MwXG4gIGJhbmQ6IG51bWJlcjsgICAgICAgIC8vIDAgPSBwb2xhciBleWUsIDEgPSBpbm5lciBjb3JlLCAyID0gbWFpbiBqZXQsIDMgPSBvdXRlciBlZGRpZXMsIDQgPSBvdXRlciByaW5nXG4gIHJhZGl1c05vcm06IG51bWJlcjsgIC8vIDAuMDQuLjAuOTQgbm9ybWFsaXplZCB0YW5rIHJhZGl1c1xuICBzcGVlZE9mZnNldDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGh1ZU1peDogbnVtYmVyOyAgICAgIC8vIDAgPSBkZWVwIHRlYWwsIDEgPSBnb2xkZW4gb2NocmVcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSaXBwbGVXYXZlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBwcm9ncmVzczogbnVtYmVyOyAgICAvLyAwLi4xXG4gIHNpZGVzOiBudW1iZXI7XG4gIG9yaWdpblRpbWU6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIEZsdWlkVGFua1NpbSB7XG4gIHB1YmxpYyBwYXJhbXM6IFNpbVBhcmFtcyA9IHsgc3BpblJhdGU6IDY4LCBzaGVhcjogNzAsIHZpc2Nvc2l0eTogMzAgfTtcbiAgcHVibGljIHRpbWUgPSAwO1xuICBwdWJsaWMgdGFua0FuZ2xlID0gMDtcbiAgcHVibGljIHdhdmVQaGFzZSA9IDA7XG4gIHB1YmxpYyBwYXJ0aWNsZXM6IEZsdWlkUGFydGljbGVbXSA9IFtdO1xuICBwdWJsaWMgcmlwcGxlOiBSaXBwbGVXYXZlID0geyBhY3RpdmU6IGZhbHNlLCBwcm9ncmVzczogMCwgc2lkZXM6IDYsIG9yaWdpblRpbWU6IDAgfTtcblxuICAvLyBTbW9vdGhlZCB2aXN1YWwgc3RhdGUgZm9yIGJ1dHRlcnkgdHJhbnNpdGlvbnNcbiAgcHVibGljIHNtb290aFNpZGVzID0gNjtcbiAgcHVibGljIHNtb290aEFtcCA9IDAuMTI7XG4gIHB1YmxpYyBzbW9vdGhDb2hlcmVuY2UgPSAwLjg1O1xuICBwdWJsaWMgc21vb3RoVHVyYnVsZW5jZSA9IDAuMDU7XG4gIHB1YmxpYyBsb2NrUHJvZ3Jlc3MgPSAwO1xuICBwdWJsaWMgaXNMb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIGxvY2tlZFNpZGVzID0gMDtcblxuICBwcml2YXRlIGFjdGl2ZU1pbGVzdG9uZTogTWlsZXN0b25lQ29uZmlnIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNTYW5kYm94ID0gZmFsc2U7XG4gIHByaXZhdGUgb25Mb2NrQ2FsbGJhY2s6ICgoc2lkZXM6IG51bWJlcikgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihwYXJ0aWNsZUNvdW50ID0gODYwKSB7XG4gICAgdGhpcy5pbml0UGFydGljbGVzKHBhcnRpY2xlQ291bnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIC8vIERldGVybWluaXN0aWMgTENHIHNvIGluaXRpYWwgcGFydGljbGUgbGF5b3V0IGlzIGNvbnNpc3RlbnQgYW5kIGNsZWFuXG4gICAgbGV0IHNlZWQgPSAxMzM3NDI7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIHJldHVybiBzZWVkIC8gNDI5NDk2NzI5NjtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCByUm9sbCA9IHJhbmQoKTtcbiAgICAgIGxldCBiYW5kID0gMjtcbiAgICAgIGxldCByYWRpdXNOb3JtID0gMC41NjtcbiAgICAgIGxldCBodWVNaXggPSAwLjg7XG4gICAgICBsZXQgc2l6ZSA9IDIuMDtcblxuICAgICAgaWYgKHJSb2xsIDwgMC4xMSkge1xuICAgICAgICAvLyBQb2xhciBleWUgaHVycmljYW5lXG4gICAgICAgIGJhbmQgPSAwO1xuICAgICAgICByYWRpdXNOb3JtID0gMC4wNCArIHJhbmQoKSAqIDAuMTQ7XG4gICAgICAgIGh1ZU1peCA9IDAuOTI7XG4gICAgICAgIHNpemUgPSAxLjYgKyByYW5kKCkgKiAxLjQ7XG4gICAgICB9IGVsc2UgaWYgKHJSb2xsIDwgMC4zMCkge1xuICAgICAgICAvLyBJbm5lciByaW5nXG4gICAgICAgIGJhbmQgPSAxO1xuICAgICAgICByYWRpdXNOb3JtID0gMC4xOSArIHJhbmQoKSAqIDAuMjU7XG4gICAgICAgIGh1ZU1peCA9IDAuNTUgKyByYW5kKCkgKiAwLjM7XG4gICAgICAgIHNpemUgPSAxLjUgKyByYW5kKCkgKiAxLjQ7XG4gICAgICB9IGVsc2UgaWYgKHJSb2xsIDwgMC42NCkge1xuICAgICAgICAvLyBQcmltYXJ5IHBvbHlnb25hbCBqZXQgc3RyZWFtXG4gICAgICAgIGJhbmQgPSAyO1xuICAgICAgICByYWRpdXNOb3JtID0gMC40NSArIHJhbmQoKSAqIDAuMjA7XG4gICAgICAgIGh1ZU1peCA9IDAuNzggKyByYW5kKCkgKiAwLjIyO1xuICAgICAgICBzaXplID0gMS45ICsgcmFuZCgpICogMS44O1xuICAgICAgfSBlbHNlIGlmIChyUm9sbCA8IDAuODQpIHtcbiAgICAgICAgLy8gQ291bnRlci1yb3RhdGluZyB0ZWFsIGNvcm5lciBlZGRpZXNcbiAgICAgICAgYmFuZCA9IDM7XG4gICAgICAgIHJhZGl1c05vcm0gPSAwLjY2ICsgcmFuZCgpICogMC4xNTtcbiAgICAgICAgaHVlTWl4ID0gMC4xMiArIHJhbmQoKSAqIDAuMjg7XG4gICAgICAgIHNpemUgPSAxLjYgKyByYW5kKCkgKiAxLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPdXRlciB0YW5rIHdhbGwgYmFuZFxuICAgICAgICBiYW5kID0gNDtcbiAgICAgICAgcmFkaXVzTm9ybSA9IDAuODIgKyByYW5kKCkgKiAwLjEzO1xuICAgICAgICBodWVNaXggPSAwLjA1ICsgcmFuZCgpICogMC4yO1xuICAgICAgICBzaXplID0gMS40ICsgcmFuZCgpICogMS4yO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBiYW5kLFxuICAgICAgICByYWRpdXNOb3JtLFxuICAgICAgICBzcGVlZE9mZnNldDogMC44MiArIHJhbmQoKSAqIDAuMzYsXG4gICAgICAgIHNpemUsXG4gICAgICAgIGh1ZU1peCxcbiAgICAgICAgYWxwaGE6IDAuNDUgKyByYW5kKCkgKiAwLjVcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRUYXJnZXQobWlsZXN0b25lOiBNaWxlc3RvbmVDb25maWcgfCBudWxsLCBpc1NhbmRib3g6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1pbGVzdG9uZSA9IG1pbGVzdG9uZTtcbiAgICB0aGlzLmlzU2FuZGJveCA9IGlzU2FuZGJveDtcbiAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5pc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMubG9ja2VkU2lkZXMgPSAwO1xuICB9XG5cbiAgcHVibGljIHNldE9uTG9jayhjYjogKHNpZGVzOiBudW1iZXIpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uTG9ja0NhbGxiYWNrID0gY2I7XG4gIH1cblxuICBwdWJsaWMgc2V0UGFyYW1zKG5leHQ6IFBhcnRpYWw8U2ltUGFyYW1zPik6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgbmV4dC5zcGluUmF0ZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG5leHQuc3BpblJhdGUpKSB7XG4gICAgICB0aGlzLnBhcmFtcy5zcGluUmF0ZSA9IGNsYW1wKG5leHQuc3BpblJhdGUsIDEwLCAxMDApO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIG5leHQuc2hlYXIgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShuZXh0LnNoZWFyKSkge1xuICAgICAgdGhpcy5wYXJhbXMuc2hlYXIgPSBjbGFtcChuZXh0LnNoZWFyLCAxMCwgMTAwKTtcbiAgICB9XG4gICAgaWYgKHR5cGVvZiBuZXh0LnZpc2Nvc2l0eSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG5leHQudmlzY29zaXR5KSkge1xuICAgICAgdGhpcy5wYXJhbXMudmlzY29zaXR5ID0gY2xhbXAobmV4dC52aXNjb3NpdHksIDEwLCAxMDApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmlwcGxlKHNpZGVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZSA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgc2lkZXMsXG4gICAgICBvcmlnaW5UaW1lOiB0aGlzLnRpbWVcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGFuYWx5emUoKTogV2F2ZUFuYWx5c2lzIHtcbiAgICBjb25zdCB7IHNwaW5SYXRlLCBzaGVhciwgdmlzY29zaXR5IH0gPSB0aGlzLnBhcmFtcztcblxuICAgIC8vIERpbWVuc2lvbmxlc3MgZmx1aWQtZHluYW1pY3MgbnVtYmVycyAoZWR1Y2F0aW9uYWwgc2NhbGluZylcbiAgICBjb25zdCByb3NzYnlOdW1iZXIgPSBOdW1iZXIoKChzaGVhciAvIE1hdGgubWF4KDEyLCBzcGluUmF0ZSkpICogMC40MikudG9GaXhlZCgyKSk7XG4gICAgY29uc3QgcmV5bm9sZHNOdW1iZXIgPSBNYXRoLnJvdW5kKChzaGVhciAqIDE4KSAvIE1hdGgubWF4KDgsIHZpc2Nvc2l0eSkgKiA0NSk7XG4gICAgY29uc3QgZWttYW5OdW1iZXIgPSBOdW1iZXIoKCh2aXNjb3NpdHkgLyBNYXRoLm1heCgxNSwgc3BpblJhdGUpKSAqIDAuMDA4NSkudG9GaXhlZCg0KSk7XG5cbiAgICAvLyBDb250aW51b3VzIG5hdHVyYWwgUm9zc2J5IHdhdmVudW1iZXIgbTpcbiAgICAvLyBUdW5lZCBzbyBNMSgzMCwzNSw2MCktPjMuMCwgTTIoNTQsNTgsNDIpLT41LjAsIE0zKDY4LDcwLDMwKS0+Ni4wLCBNNCg5Miw5MiwxNiktPjguMFxuICAgIGNvbnN0IHJhd01vZGUgPSBjbGFtcChcbiAgICAgIDEuNTUgKyAwLjAzNCAqIHNwaW5SYXRlICsgMC4wMzggKiBzaGVhciAtIDAuMDE1ICogdmlzY29zaXR5LFxuICAgICAgMi4yLFxuICAgICAgOC44XG4gICAgKTtcblxuICAgIGNvbnN0IG5lYXJlc3RJbnQgPSBjbGFtcChNYXRoLnJvdW5kKHJhd01vZGUpLCAzLCA4KTtcbiAgICBjb25zdCBtb2RlRnJhY0VyciA9IE1hdGguYWJzKHJhd01vZGUgLSBuZWFyZXN0SW50KTtcblxuICAgIC8vIElkZWFsIGJhbGFuY2U6IHNoZWFyIHNob3VsZCB0cmFjayBzcGluUmF0ZSByb3VnaGx5LCBhbmQgdmlzY29zaXR5IHNob3VsZG4ndCBiZSB0b28gaGlnaCBvciB0b28gbG93XG4gICAgY29uc3QgYmFsYW5jZURpZmYgPSBNYXRoLmFicyhzaGVhciAtIHNwaW5SYXRlKTtcbiAgICBjb25zdCBiYWxhbmNlU2NvcmUgPSBjbGFtcCgxIC0gTWF0aC5tYXgoMCwgYmFsYW5jZURpZmYgLSAxNCkgLyA1MCwgMCwgMSk7XG5cbiAgICAvLyBUdXJidWxlbmNlIG9jY3VycyB3aGVuIHNoZWFyIGlzIHZlcnkgaGlnaCBidXQgdmlzY29zaXR5IGlzIHRvbyBsb3dcbiAgICBjb25zdCBpZGVhbFZpc2NGb3JNb2RlID0gY2xhbXAoOTIgLSBuZWFyZXN0SW50ICogOS41LCAxNCwgNzIpO1xuICAgIGNvbnN0IHZpc2NEaWZmID0gTWF0aC5hYnModmlzY29zaXR5IC0gaWRlYWxWaXNjRm9yTW9kZSk7XG4gICAgY29uc3QgdmlzY1Njb3JlID0gY2xhbXAoMSAtIE1hdGgubWF4KDAsIHZpc2NEaWZmIC0gMTIpIC8gNDgsIDAsIDEpO1xuXG4gICAgY29uc3QgdHVyYnVsZW5jZSA9IGNsYW1wKFxuICAgICAgKChzaGVhciAtIHZpc2Nvc2l0eSAqIDEuNDUgLSAyMikgLyA2MCkgKiAwLjg1LFxuICAgICAgMCxcbiAgICAgIDFcbiAgICApO1xuXG4gICAgLy8gT3Zlci1kYW1waW5nIHdoZW4gdmlzY29zaXR5IGlzIHZlcnkgaGlnaCByZWxhdGl2ZSB0byBzaGVhclxuICAgIGNvbnN0IGRhbXBpbmcgPSBjbGFtcCgodmlzY29zaXR5IC0gc2hlYXIgKiAwLjkgLSAyNCkgLyA0NSwgMCwgMSk7XG5cbiAgICBjb25zdCBtb2RlQ2xhcml0eSA9IGNsYW1wKDEgLSBtb2RlRnJhY0VyciAqIDIuMSwgMCwgMSk7XG4gICAgY29uc3QgY29oZXJlbmNlID0gY2xhbXAoXG4gICAgICBtb2RlQ2xhcml0eSAqIDAuNSArIGJhbGFuY2VTY29yZSAqIDAuMjUgKyB2aXNjU2NvcmUgKiAwLjI1IC0gdHVyYnVsZW5jZSAqIDAuMzUgLSBkYW1waW5nICogMC40LFxuICAgICAgMC4wOCxcbiAgICAgIDFcbiAgICApO1xuXG4gICAgY29uc3QgZGV0ZWN0ZWRTaWRlcyA9IGRhbXBpbmcgPiAwLjY1IHx8IGNvaGVyZW5jZSA8IDAuMjQgPyAwIDogbmVhcmVzdEludDtcbiAgICBjb25zdCBhbXBsaXR1ZGUgPSBjbGFtcCgoMC4wNCArIDAuMTQ1ICogY29oZXJlbmNlKSAqICgxIC0gZGFtcGluZyAqIDAuNyksIDAuMDE1LCAwLjE5KTtcblxuICAgIGxldCBtYXRjaFNjb3JlID0gY29oZXJlbmNlO1xuICAgIGxldCB0YXJnZXRTaWRlczogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGhpbnQgPSAnRXhwZXJpbWVudCBmcmVlbHkgXHUyMDE0IGhvbGQgc3RlYWR5IG9uIGFueSBwb2x5Z29uIHRvIGxvY2sgaXQhJztcblxuICAgIGlmICghdGhpcy5pc1NhbmRib3ggJiYgdGhpcy5hY3RpdmVNaWxlc3RvbmUpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmFjdGl2ZU1pbGVzdG9uZTtcbiAgICAgIHRhcmdldFNpZGVzID0gbS50YXJnZXRTaWRlcztcbiAgICAgIGNvbnN0IGRTcGluID0gTWF0aC5hYnMoc3BpblJhdGUgLSBtLnRhcmdldFBhcmFtcy5zcGluUmF0ZSkgLyBtLnRvbGVyYW5jZS5zcGluO1xuICAgICAgY29uc3QgZFNoZWFyID0gTWF0aC5hYnMoc2hlYXIgLSBtLnRhcmdldFBhcmFtcy5zaGVhcikgLyBtLnRvbGVyYW5jZS5zaGVhcjtcbiAgICAgIGNvbnN0IGRWaXNjID0gTWF0aC5hYnModmlzY29zaXR5IC0gbS50YXJnZXRQYXJhbXMudmlzY29zaXR5KSAvIG0udG9sZXJhbmNlLnZpc2Nvc2l0eTtcblxuICAgICAgY29uc3QgcGFyYW1EaXN0ID0gTWF0aC5zcXJ0KChkU3BpbiAqIGRTcGluICsgZFNoZWFyICogZFNoZWFyICsgZFZpc2MgKiBkVmlzYykgLyAzKTtcbiAgICAgIGNvbnN0IHBhcmFtU2NvcmUgPSBjbGFtcCgxIC0gTWF0aC5tYXgoMCwgcGFyYW1EaXN0IC0gMC4zNSkgKiAwLjU4LCAwLCAxKTtcbiAgICAgIGNvbnN0IHNpZGVCb251cyA9IGRldGVjdGVkU2lkZXMgPT09IHRhcmdldFNpZGVzID8gMSA6IGNsYW1wKDEgLSBNYXRoLmFicyhyYXdNb2RlIC0gdGFyZ2V0U2lkZXMpICogMC40NSwgMCwgMC42NSk7XG4gICAgICBtYXRjaFNjb3JlID0gY2xhbXAocGFyYW1TY29yZSAqIDAuNjUgKyBzaWRlQm9udXMgKiAwLjM1LCAwLCAxKTtcblxuICAgICAgLy8gUGxhaW4gSy0xMiB0dW5pbmcgZ3VpZGFuY2VcbiAgICAgIGlmICh0aGlzLmlzTG9ja2VkKSB7XG4gICAgICAgIGhpbnQgPSBgTG9ja2VkISAke3RhcmdldFNpZGVzfS1zaWRlZCBSb3NzYnkgd2F2ZSBzdGFiaWxpemVkLmA7XG4gICAgICB9IGVsc2UgaWYgKG1hdGNoU2NvcmUgPj0gMC43OCkge1xuICAgICAgICBoaW50ID0gYEhPTEQgU1RFQURZIFx1MjAxNCBMb2NraW5nICR7dGFyZ2V0U2lkZXN9LXNpZGVkIHdhdmUuLi5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaGludHM6IHN0cmluZ1tdID0gW107XG4gICAgICAgIGlmIChzcGluUmF0ZSA8IG0udGFyZ2V0UGFyYW1zLnNwaW5SYXRlIC0gbS50b2xlcmFuY2Uuc3BpbiAqIDAuNykgaGludHMucHVzaCgnUmFpc2UgU3BpbiBSYXRlJyk7XG4gICAgICAgIGVsc2UgaWYgKHNwaW5SYXRlID4gbS50YXJnZXRQYXJhbXMuc3BpblJhdGUgKyBtLnRvbGVyYW5jZS5zcGluICogMC43KSBoaW50cy5wdXNoKCdMb3dlciBTcGluIFJhdGUnKTtcblxuICAgICAgICBpZiAoc2hlYXIgPCBtLnRhcmdldFBhcmFtcy5zaGVhciAtIG0udG9sZXJhbmNlLnNoZWFyICogMC43KSBoaW50cy5wdXNoKCdSYWlzZSBTaGVhcicpO1xuICAgICAgICBlbHNlIGlmIChzaGVhciA+IG0udGFyZ2V0UGFyYW1zLnNoZWFyICsgbS50b2xlcmFuY2Uuc2hlYXIgKiAwLjcpIGhpbnRzLnB1c2goJ0xvd2VyIFNoZWFyJyk7XG5cbiAgICAgICAgaWYgKHZpc2Nvc2l0eSA8IG0udGFyZ2V0UGFyYW1zLnZpc2Nvc2l0eSAtIG0udG9sZXJhbmNlLnZpc2Nvc2l0eSAqIDAuNykgaGludHMucHVzaCgnUmFpc2UgVmlzY29zaXR5Jyk7XG4gICAgICAgIGVsc2UgaWYgKHZpc2Nvc2l0eSA+IG0udGFyZ2V0UGFyYW1zLnZpc2Nvc2l0eSArIG0udG9sZXJhbmNlLnZpc2Nvc2l0eSAqIDAuNykgaGludHMucHVzaCgnTG93ZXIgVmlzY29zaXR5Jyk7XG5cbiAgICAgICAgaGludCA9IGhpbnRzLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IGBUaXA6ICR7aGludHMuc2xpY2UoMCwgMikuam9pbignICYgJyl9YFxuICAgICAgICAgIDogYEFsbW9zdCB0aGVyZSEgRmluZS10dW5lIGZvciAke3RhcmdldFNpZGVzfSBjcmlzcCBzaWRlcy5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5pc1NhbmRib3gpIHtcbiAgICAgIGlmIChkZXRlY3RlZFNpZGVzID49IDMgJiYgY29oZXJlbmNlID49IDAuODApIHtcbiAgICAgICAgaGludCA9IGBTdGFibGUgJHtkZXRlY3RlZFNpZGVzfS1zaWRlZCBwb2x5Z29uIGRldGVjdGVkISBIb2xkIHRvIHB1bHNlIHJpcHBsZS5gO1xuICAgICAgfSBlbHNlIGlmIChkYW1waW5nID4gMC41NSkge1xuICAgICAgICBoaW50ID0gJ0ZsdWlkIGlzIHZlcnkgdGhpY2sgXHUyMDE0IGxvd2VyIFZpc2Nvc2l0eSB0byBsZXQgd2F2ZXMgZm9ybS4nO1xuICAgICAgfSBlbHNlIGlmICh0dXJidWxlbmNlID4gMC40NSkge1xuICAgICAgICBoaW50ID0gJ1R1cmJ1bGVudCBmbG93IFx1MjAxNCByYWlzZSBWaXNjb3NpdHkgc2xpZ2h0bHkgdG8gc2hhcnBlbiBlZGdlcy4nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaGludCA9ICdCYWxhbmNlIFNwaW4gUmF0ZSAmIFNoZWFyIHRvIGxvY2sgYSAzLCA0LCA1LCA2LCA3LCBvciA4LXNpZGVkIHdhdmUuJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgcmF3TW9kZSxcbiAgICAgIGRldGVjdGVkU2lkZXMsXG4gICAgICB0YXJnZXRTaWRlcyxcbiAgICAgIGNvaGVyZW5jZSxcbiAgICAgIG1hdGNoU2NvcmUsXG4gICAgICBhbXBsaXR1ZGUsXG4gICAgICB0dXJidWxlbmNlLFxuICAgICAgcm9zc2J5TnVtYmVyLFxuICAgICAgcmV5bm9sZHNOdW1iZXIsXG4gICAgICBla21hbk51bWJlcixcbiAgICAgIGxvY2tQcm9ncmVzczogdGhpcy5sb2NrUHJvZ3Jlc3MsXG4gICAgICBpc0xvY2tlZDogdGhpcy5pc0xvY2tlZCxcbiAgICAgIGhpbnRcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlciwgYWxsb3dMb2NraW5nID0gdHJ1ZSk6IFdhdmVBbmFseXNpcyB7XG4gICAgY29uc3Qgc2FmZUR0ID0gY2xhbXAoZHQsIDAsIDAuMSk7XG4gICAgdGhpcy50aW1lICs9IHNhZmVEdDtcblxuICAgIGNvbnN0IGFuYWx5c2lzID0gdGhpcy5hbmFseXplKCk7XG5cbiAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSB2aXN1YWwgc2hhcGUgcGFyYW1ldGVyc1xuICAgIGNvbnN0IGxlcnAgPSAxIC0gTWF0aC5leHAoLXNhZmVEdCAqIDYuNSk7XG4gICAgY29uc3QgdmlzdWFsVGFyZ2V0U2lkZXMgPSBhbmFseXNpcy5kZXRlY3RlZFNpZGVzID49IDMgPyBhbmFseXNpcy5kZXRlY3RlZFNpZGVzIDogYW5hbHlzaXMucmF3TW9kZTtcbiAgICB0aGlzLnNtb290aFNpZGVzICs9ICh2aXN1YWxUYXJnZXRTaWRlcyAtIHRoaXMuc21vb3RoU2lkZXMpICogbGVycDtcbiAgICB0aGlzLnNtb290aEFtcCArPSAoYW5hbHlzaXMuYW1wbGl0dWRlIC0gdGhpcy5zbW9vdGhBbXApICogbGVycDtcbiAgICB0aGlzLnNtb290aENvaGVyZW5jZSArPSAoYW5hbHlzaXMuY29oZXJlbmNlIC0gdGhpcy5zbW9vdGhDb2hlcmVuY2UpICogbGVycDtcbiAgICB0aGlzLnNtb290aFR1cmJ1bGVuY2UgKz0gKGFuYWx5c2lzLnR1cmJ1bGVuY2UgLSB0aGlzLnNtb290aFR1cmJ1bGVuY2UpICogbGVycDtcblxuICAgIC8vIFRhbmsgcm90YXRlcyBzdGVhZGlseSB3aXRoIHNwaW5SYXRlOyBSb3NzYnkgd2F2ZSBkcmlmdHMgc2xpZ2h0bHkgcmV0cm9ncmFkZVxuICAgIGNvbnN0IG9tZWdhVGFuayA9IDAuMjUgKyAodGhpcy5wYXJhbXMuc3BpblJhdGUgLyAxMDApICogMS40NTtcbiAgICB0aGlzLnRhbmtBbmdsZSA9ICh0aGlzLnRhbmtBbmdsZSArIG9tZWdhVGFuayAqIHNhZmVEdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIGNvbnN0IHdhdmVEcmlmdCA9IG9tZWdhVGFuayAqIDAuMTggKyAodGhpcy5wYXJhbXMuc2hlYXIgLyAxMDApICogMC4yMjtcbiAgICB0aGlzLndhdmVQaGFzZSA9ICh0aGlzLndhdmVQaGFzZSArIHdhdmVEcmlmdCAqIHNhZmVEdCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgLy8gQWR2ZWN0IGZsdWlkIHRyYWNlciBwYXJ0aWNsZXMgYWxvbmcgZGlmZmVyZW50aWFsIHNoZWFyIGJhbmRzXG4gICAgY29uc3Qgc2hlYXJGYWN0b3IgPSB0aGlzLnBhcmFtcy5zaGVhciAvIDEwMDtcbiAgICBjb25zdCBzcGluRmFjdG9yID0gdGhpcy5wYXJhbXMuc3BpblJhdGUgLyAxMDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgbGV0IGFuZ1ZlbCA9IDAuMzUgKyBzcGluRmFjdG9yICogMC44NTtcbiAgICAgIGlmIChwLmJhbmQgPT09IDApIHtcbiAgICAgICAgYW5nVmVsICo9IDIuMTtcbiAgICAgIH0gZWxzZSBpZiAocC5iYW5kID09PSAxKSB7XG4gICAgICAgIGFuZ1ZlbCAqPSAxLjM1ICsgc2hlYXJGYWN0b3IgKiAwLjU1O1xuICAgICAgfSBlbHNlIGlmIChwLmJhbmQgPT09IDIpIHtcbiAgICAgICAgYW5nVmVsICo9IDEuMTUgKyBzaGVhckZhY3RvciAqIDEuMjU7XG4gICAgICB9IGVsc2UgaWYgKHAuYmFuZCA9PT0gMykge1xuICAgICAgICAvLyBPdXRlciBlZGRpZXMgZHJpZnQgc2xvd2VyXG4gICAgICAgIGFuZ1ZlbCAqPSAwLjQ1ICsgKDEgLSBzaGVhckZhY3RvcikgKiAwLjM1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYW5nVmVsICo9IDAuMzI7XG4gICAgICB9XG4gICAgICBwLmFuZ2xlID0gKHAuYW5nbGUgKyBhbmdWZWwgKiBwLnNwZWVkT2Zmc2V0ICogc2FmZUR0KSAlIChNYXRoLlBJICogMik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxvY2staW4gcHJvZ3Jlc3NcbiAgICBpZiAoYWxsb3dMb2NraW5nKSB7XG4gICAgICBjb25zdCBsb2NrVGhyZXNob2xkID0gdGhpcy5pc1NhbmRib3ggPyAwLjgyIDogMC43ODtcbiAgICAgIGNvbnN0IGNhbkxvY2sgPSB0aGlzLmlzU2FuZGJveFxuICAgICAgICA/IGFuYWx5c2lzLmRldGVjdGVkU2lkZXMgPj0gMyAmJiBhbmFseXNpcy5jb2hlcmVuY2UgPj0gbG9ja1RocmVzaG9sZFxuICAgICAgICA6IGFuYWx5c2lzLm1hdGNoU2NvcmUgPj0gbG9ja1RocmVzaG9sZDtcblxuICAgICAgaWYgKGNhbkxvY2spIHtcbiAgICAgICAgaWYgKCF0aGlzLmlzTG9ja2VkIHx8ICh0aGlzLmlzU2FuZGJveCAmJiB0aGlzLmxvY2tlZFNpZGVzICE9PSBhbmFseXNpcy5kZXRlY3RlZFNpZGVzKSkge1xuICAgICAgICAgIHRoaXMubG9ja1Byb2dyZXNzID0gY2xhbXAodGhpcy5sb2NrUHJvZ3Jlc3MgKyBzYWZlRHQgKiAwLjQ4LCAwLCAxKTtcbiAgICAgICAgICBpZiAodGhpcy5sb2NrUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgdGhpcy5pc0xvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmxvY2tlZFNpZGVzID0gdGhpcy5pc1NhbmRib3hcbiAgICAgICAgICAgICAgPyBhbmFseXNpcy5kZXRlY3RlZFNpZGVzXG4gICAgICAgICAgICAgIDogKHRoaXMuYWN0aXZlTWlsZXN0b25lPy50YXJnZXRTaWRlcyA/PyBhbmFseXNpcy5kZXRlY3RlZFNpZGVzKTtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclJpcHBsZSh0aGlzLmxvY2tlZFNpZGVzKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm9uTG9ja0NhbGxiYWNrKSB7XG4gICAgICAgICAgICAgIHRoaXMub25Mb2NrQ2FsbGJhY2sodGhpcy5sb2NrZWRTaWRlcyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IGNsYW1wKHRoaXMubG9ja1Byb2dyZXNzIC0gc2FmZUR0ICogMC4zOCwgMCwgMSk7XG4gICAgICAgIGlmICh0aGlzLmlzU2FuZGJveCAmJiB0aGlzLmxvY2tQcm9ncmVzcyA8IDAuMikge1xuICAgICAgICAgIHRoaXMuaXNMb2NrZWQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgYWN0aXZlIHJpcHBsZSB3YXZlXG4gICAgaWYgKHRoaXMucmlwcGxlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5yaXBwbGUucHJvZ3Jlc3MgKz0gc2FmZUR0ICogMC41ODtcbiAgICAgIGlmICh0aGlzLnJpcHBsZS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMucmlwcGxlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJpcHBsZS5wcm9ncmVzcyA9IDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYW5hbHlzaXMubG9ja1Byb2dyZXNzID0gdGhpcy5sb2NrUHJvZ3Jlc3M7XG4gICAgYW5hbHlzaXMuaXNMb2NrZWQgPSB0aGlzLmlzTG9ja2VkO1xuICAgIHJldHVybiBhbmFseXNpcztcbiAgfVxuXG4gIC8qKlxuICAgKiBDb21wdXRlcyB0aGUgcG9seWdvbmFsIFJvc3NieSB3YXZlIHJhZGl1cyBtdWx0aXBsaWVyIGF0IGFuZ2xlIHRoZXRhLlxuICAgKi9cbiAgcHVibGljIHBvbHlnb25SYWRpdXNGYWN0b3IodGhldGE6IG51bWJlciwgcmFkaXVzTm9ybTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAvLyBFbnZlbG9wZSBwZWFrcyBhdCB0aGUgbWFpbiBqZXQgc3RyZWFtIChyYWRpdXNOb3JtIH4gMC41NikgYW5kIHRhcGVycyBhdCBwb2xlICYgd2FsbFxuICAgIGNvbnN0IGpldEVudmVsb3BlID0gTWF0aC5leHAoLU1hdGgucG93KChyYWRpdXNOb3JtIC0gMC41NikgLyAwLjI3LCAyKSk7XG4gICAgY29uc3QgbSA9IE1hdGgubWF4KDIuNSwgdGhpcy5zbW9vdGhTaWRlcyk7XG4gICAgY29uc3QgcGhhc2UgPSB0aGV0YSAtIHRoaXMud2F2ZVBoYXNlO1xuXG4gICAgLy8gMS4gU2ludXNvaWRhbCBSb3NzYnkgd2F2ZSAoZG9taW5hbnQgd2hpbGUgdHVuaW5nKVxuICAgIGNvbnN0IHdhdmUgPSBNYXRoLmNvcyhtICogcGhhc2UpO1xuXG4gICAgLy8gMi4gQXV0aGVudGljIGZsYXQtc2lkZWQgcmVndWxhciBtLWdvbiBwb2xhciBwcm9maWxlIChzaGFycGVucyBhcyBjb2hlcmVuY2UgcmlzZXMpXG4gICAgY29uc3QgbUludCA9IE1hdGgubWF4KDMsIE1hdGgucm91bmQobSkpO1xuICAgIGNvbnN0IHNlY3RvciA9IChNYXRoLlBJICogMikgLyBtSW50O1xuICAgIGNvbnN0IHdyYXBwZWQgPSAoKChwaGFzZSAlIHNlY3RvcikgKyBzZWN0b3IpICUgc2VjdG9yKSAtIHNlY3RvciAqIDAuNTtcbiAgICAvLyBTb2Z0ZW4gY29ybmVycyBzbGlnaHRseSB3aXRoIDAuODYgZmFjdG9yIHNvIGZsdWlkIHN0cmVhbWxpbmVzIHN0YXkgc21vb3RoXG4gICAgY29uc3QgcG9seUV4YWN0ID0gTWF0aC5jb3MoTWF0aC5QSSAvIG1JbnQpIC8gTWF0aC5jb3Mod3JhcHBlZCAqIDAuODYpIC0gMTtcbiAgICAvLyBOb3JtYWxpemUgcG9seWdvbiBkZXZpYXRpb24gcm91Z2hseSB0byBbLTEsIDFdXG4gICAgY29uc3QgcG9seU5vcm0gPSBwb2x5RXhhY3QgKiAobUludCA8PSA0ID8gMi40IDogbUludCA8PSA2ID8gNS4yIDogOC4yKTtcblxuICAgIGNvbnN0IHNoYXJwTWl4ID0gY2xhbXAoKHRoaXMuc21vb3RoQ29oZXJlbmNlIC0gMC4yNSkgLyAwLjY1LCAwLCAxKTtcbiAgICBjb25zdCBibGVuZGVkID0gd2F2ZSAqICgxIC0gc2hhcnBNaXggKiAwLjcyKSArIHBvbHlOb3JtICogKHNoYXJwTWl4ICogMC43Mik7XG4gICAgY29uc3QgdHVyYiA9IHRoaXMuc21vb3RoVHVyYnVsZW5jZSAqIDAuMzUgKiBNYXRoLnNpbigobSArIDIuMykgKiBwaGFzZSArIHRoaXMudGltZSAqIDQuMik7XG5cbiAgICByZXR1cm4gMSArIHRoaXMuc21vb3RoQW1wICogMC44MiAqIGpldEVudmVsb3BlICogKGJsZW5kZWQgKyB0dXJiKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBNSUxFU1RPTkVTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvY2FtcGFpZ24nO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0Q2FyZCxcbiAgRmllbGROb3RlLFxuICBHYW1lTW9kZSxcbiAgU2ltUGFyYW1zLFxuICBWaWV3TW9kZSxcbiAgV2F2ZUFuYWx5c2lzXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYWJVaUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRDYW1wYWlnbjogKCkgPT4gdm9pZDtcbiAgb25TdGFydFNhbmRib3g6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TWlsZXN0b25lOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TZWxlY3RTYW5kYm94OiAoKSA9PiB2b2lkO1xuICBvblNsaWRlckNoYW5nZTogKHBhcmFtczogUGFydGlhbDxTaW1QYXJhbXM+KSA9PiB2b2lkO1xuICBvblZpZXdDaGFuZ2U6ICh2aWV3OiBWaWV3TW9kZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ29tcGxldGU6ICgpID0+IHZvaWQ7XG4gIG9uQWR2YW5jZU5leHRNaWxlc3RvbmU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxUb2dnbGU6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblBsYXlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlVpIHtcbiAgcHJpdmF0ZSBjYjogTGFiVWlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sQ29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWNvbnNvbGUnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQta2lja2VyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTW9kZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbW9kZS1kb3QnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRGV0ZWN0ZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRldGVjdGVkJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhpbnQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTG9ja1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbG9jay1wY3QnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWV0ZXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tZXRlci1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbm90ZXNDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub3Rlcy1jb3VudCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcblxuICBwcml2YXRlIG1pbGVzdG9uZVRhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlsZXN0b25lLXRhYnMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJTcGluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1zcGluJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJTaGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItc2hlYXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclZpc2Nvc2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdmlzY29zaXR5JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTcGluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zcGluJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHZhbFNoZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zaGVhcicpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxWaXNjb3NpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXZpc2Nvc2l0eScpIGFzIEhUTUxTcGFuRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blZpZXdTcGxpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmlldy1zcGxpdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZpZXdUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpZXctdG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmlld1NpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpZXctc2lkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5vdGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ub3RlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgY29tcGxldGVkSWRzOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZU1vZGU6IEdhbWVNb2RlID0gJ2NhbXBhaWduJztcbiAgcHJpdmF0ZSBhY3RpdmVNaWxlc3RvbmVJbmRleCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBMYWJVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1jYW1wYWlnbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydENhbXBhaWduKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0U2FuZGJveCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJTcGluLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdiA9IE51bWJlcih0aGlzLnNsaWRlclNwaW4udmFsdWUpO1xuICAgICAgdGhpcy52YWxTcGluLnRleHRDb250ZW50ID0gYCR7dn0gUlBNYDtcbiAgICAgIHRoaXMuY2Iub25TbGlkZXJDaGFuZ2UoeyBzcGluUmF0ZTogdiB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlclNoZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdiA9IE51bWJlcih0aGlzLnNsaWRlclNoZWFyLnZhbHVlKTtcbiAgICAgIHRoaXMudmFsU2hlYXIudGV4dENvbnRlbnQgPSBgJHt2fSUgXHUwMzk0dmA7XG4gICAgICB0aGlzLmNiLm9uU2xpZGVyQ2hhbmdlKHsgc2hlYXI6IHYgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJWaXNjb3NpdHkuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gTnVtYmVyKHRoaXMuc2xpZGVyVmlzY29zaXR5LnZhbHVlKTtcbiAgICAgIHRoaXMudmFsVmlzY29zaXR5LnRleHRDb250ZW50ID0gYCR7dn0gY1BgO1xuICAgICAgdGhpcy5jYi5vblNsaWRlckNoYW5nZSh7IHZpc2Nvc2l0eTogdiB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmlld1NwbGl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblZpZXdDaGFuZ2UoJ3NwbGl0Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5WaWV3VG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblZpZXdDaGFuZ2UoJ3RvcCcpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVmlld1NpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uVmlld0NoYW5nZSgnc2lkZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ob3Rlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbk5vdGVzTG9nYm9vaygpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3ApIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaWJsZSk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2V0Vmlld01vZGUodmlldzogVmlld01vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blZpZXdTcGxpdC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB2aWV3ID09PSAnc3BsaXQnKTtcbiAgICB0aGlzLmJ0blZpZXdUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdmlldyA9PT0gJ3RvcCcpO1xuICAgIHRoaXMuYnRuVmlld1NpZGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdmlldyA9PT0gJ3NpZGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jU2xpZGVycyhwYXJhbXM6IFNpbVBhcmFtcyk6IHZvaWQge1xuICAgIHRoaXMuc2xpZGVyU3Bpbi52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHBhcmFtcy5zcGluUmF0ZSkpO1xuICAgIHRoaXMuc2xpZGVyU2hlYXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChwYXJhbXMuc2hlYXIpKTtcbiAgICB0aGlzLnNsaWRlclZpc2Nvc2l0eS52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHBhcmFtcy52aXNjb3NpdHkpKTtcbiAgICB0aGlzLnZhbFNwaW4udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHBhcmFtcy5zcGluUmF0ZSl9IFJQTWA7XG4gICAgdGhpcy52YWxTaGVhci50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocGFyYW1zLnNoZWFyKX0lIFx1MDM5NHZgO1xuICAgIHRoaXMudmFsVmlzY29zaXR5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYXJhbXMudmlzY29zaXR5KX0gY1BgO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU1pc3Npb25IZWFkZXIobW9kZTogR2FtZU1vZGUsIG1pbGVzdG9uZUluZGV4OiBudW1iZXIsIGNvbXBsZXRlZElkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGUgPSBtb2RlO1xuICAgIHRoaXMuYWN0aXZlTWlsZXN0b25lSW5kZXggPSBtaWxlc3RvbmVJbmRleDtcbiAgICB0aGlzLmNvbXBsZXRlZElkcyA9IGNvbXBsZXRlZElkcztcblxuICAgIGlmIChtb2RlID09PSAnc2FuZGJveCcpIHtcbiAgICAgIHRoaXMuaHVkS2lja2VyLnRleHRDb250ZW50ID0gJ0ZSRUUgTEFCIFNBTkRCT1gnO1xuICAgICAgdGhpcy5odWRNaXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSAnT3BlbiBSb3NzYnkgV2F2ZSBFeHBsb3JlciAoM1x1MjAxMzggU2lkZXMpJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbSA9IE1JTEVTVE9ORVNbbWlsZXN0b25lSW5kZXhdID8/IE1JTEVTVE9ORVNbMF07XG4gICAgICB0aGlzLmh1ZEtpY2tlci50ZXh0Q29udGVudCA9IGBNSUxFU1RPTkUgJHttLmluZGV4ICsgMX0gLyAke01JTEVTVE9ORVMubGVuZ3RofSBcdTAwQjcgJHttLmF0bW9zcGhlcmVMYWJlbH1gO1xuICAgICAgdGhpcy5odWRNaXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSBtLnRpdGxlO1xuICAgIH1cblxuICAgIHRoaXMubm90ZXNDb3VudC50ZXh0Q29udGVudCA9IGAke2NvbXBsZXRlZElkcy5sZW5ndGh9LyR7TUlMRVNUT05FUy5sZW5ndGh9YDtcbiAgICB0aGlzLnJlbmRlck1pbGVzdG9uZVRhYnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWlsZXN0b25lVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLm1pbGVzdG9uZVRhYnMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JTEVTVE9ORVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbXMtdGFiJztcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGUgPT09ICdjYW1wYWlnbicgJiYgdGhpcy5hY3RpdmVNaWxlc3RvbmVJbmRleCA9PT0gbS5pbmRleCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jb21wbGV0ZWRJZHMuaW5jbHVkZXMobS5pZCkpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2RvbmUnKTtcbiAgICAgIH1cbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG0uc2hvcnRMYWJlbDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNiLm9uU2VsZWN0TWlsZXN0b25lKG0uaW5kZXgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1pbGVzdG9uZVRhYnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICBjb25zdCBzYiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIHNiLnR5cGUgPSAnYnV0dG9uJztcbiAgICBzYi5jbGFzc05hbWUgPSBgbXMtdGFiJHt0aGlzLmFjdGl2ZU1vZGUgPT09ICdzYW5kYm94JyA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgc2IudGV4dENvbnRlbnQgPSAnRnJlZSBMYWInO1xuICAgIHNiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblNlbGVjdFNhbmRib3goKTtcbiAgICB9KTtcbiAgICB0aGlzLm1pbGVzdG9uZVRhYnMuYXBwZW5kQ2hpbGQoc2IpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRlbGVtZXRyeShhbmFseXNpczogV2F2ZUFuYWx5c2lzKTogdm9pZCB7XG4gICAgY29uc3QgbW9kZUxhYmVsID1cbiAgICAgIGFuYWx5c2lzLmRldGVjdGVkU2lkZXMgPj0gM1xuICAgICAgICA/IGBNT0RFOiAke2FuYWx5c2lzLmRldGVjdGVkU2lkZXN9LVNJREVEYFxuICAgICAgICA6ICdNT0RFOiBUUkFOU0lUSU9OQUwnO1xuICAgIHRoaXMuaHVkRGV0ZWN0ZWQudGV4dENvbnRlbnQgPSBtb2RlTGFiZWw7XG4gICAgdGhpcy5odWRNb2RlRG90LmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIGFuYWx5c2lzLmlzTG9ja2VkIHx8IGFuYWx5c2lzLmxvY2tQcm9ncmVzcyA+IDAuNyk7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKChhbmFseXNpcy5sb2NrUHJvZ3Jlc3MgPiAwLjAyID8gYW5hbHlzaXMubG9ja1Byb2dyZXNzIDogYW5hbHlzaXMubWF0Y2hTY29yZSAqIDAuNzUpICogMTAwKTtcbiAgICB0aGlzLmh1ZExvY2tQY3QudGV4dENvbnRlbnQgPSBhbmFseXNpcy5pc0xvY2tlZCA/ICdMT0NLRUQnIDogYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkTWV0ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7YW5hbHlzaXMuaXNMb2NrZWQgPyAxMDAgOiBwY3R9JWA7XG5cbiAgICB0aGlzLmh1ZEhpbnQudGV4dENvbnRlbnQgPSBhbmFseXNpcy5oaW50O1xuICAgIHRoaXMuaHVkSGludC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NraW5nJywgYW5hbHlzaXMuaXNMb2NrZWQgfHwgYW5hbHlzaXMubWF0Y2hTY29yZSA+PSAwLjc4KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTYWZlSW5zZXRzKCk6IHsgdG9wOiBudW1iZXI7IGJvdHRvbTogbnVtYmVyOyBsZWZ0OiBudW1iZXI7IHJpZ2h0OiBudW1iZXIgfSB7XG4gICAgY29uc3QgdG9wUmVjdCA9IHRoaXMudG9wQmFyLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGJvdFJlY3QgPSB0aGlzLmNvbnRyb2xDb25zb2xlLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB0b3A6IHRvcFJlY3QuaGVpZ2h0ID4gMCA/IHRvcFJlY3QuYm90dG9tIDogNjQsXG4gICAgICBib3R0b206IGJvdFJlY3QuaGVpZ2h0ID4gMCA/IHdpbmRvdy5pbm5lckhlaWdodCAtIGJvdFJlY3QudG9wIDogMTU1LFxuICAgICAgbGVmdDogMTQsXG4gICAgICByaWdodDogMTRcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICB0aGlzLmNiLm9uTW9kYWxUb2dnbGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWwoaHRtbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYi5vbk1vZGFsVG9nZ2xlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIG9wZW5UdXRvcmlhbChzdGVwSW5kZXggPSAwKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3N0ZXBJbmRleF0gPz8gVFVUT1JJQUxfU1RFUFNbMF07XG4gICAgY29uc3QgZG90cyA9IFRVVE9SSUFMX1NURVBTLm1hcChcbiAgICAgIChfLCBpZHgpID0+IGA8c3BhbiBjbGFzcz1cInN0ZXAtZG90JHtpZHggPT09IHN0ZXBJbmRleCA/ICcgYWN0aXZlJyA6ICcnfVwiPjwvc3Bhbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHN0ZXBJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtzdGVwLmtpY2tlcn08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3N0ZXAuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPlxuICAgICAgICA8c3Ryb25nPiR7c3RlcC5jYWxsb3V0VGl0bGV9Ojwvc3Ryb25nPiAke3N0ZXAuY2FsbG91dFRleHR9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPiR7ZG90c308L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjhweDtcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwidHV0LXNraXBcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1zbVwiIHR5cGU9XCJidXR0b25cIj5Ta2lwPC9idXR0b24+XG4gICAgICAgICAgJHtzdGVwSW5kZXggPiAwID8gJzxidXR0b24gaWQ9XCJ0dXQtcHJldlwiIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnkgYnRuLXNtXCIgdHlwZT1cImJ1dHRvblwiPkJhY2s8L2J1dHRvbj4nIDogJyd9XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cInR1dC1uZXh0XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ1N0YXJ0IEV4cGVyaW1lbnQnIDogJ05leHQnfTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDb21wbGV0ZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtcHJldicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKHN0ZXBJbmRleCAtIDEpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIGlmIChpc0xhc3QpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbENvbXBsZXRlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5UdXRvcmlhbChzdGVwSW5kZXggKyAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQ29uY2VwdFBvcHVwKGNvbmNlcHQ6IENvbmNlcHRDYXJkKTogdm9pZCB7XG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk5FVyBMQUIgQ09OQ0VQVCBVTkxPQ0tFRDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NvbmNlcHQudGVybX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjb25jZXB0LnBsYWluRGVmaW5pdGlvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPlxuICAgICAgICA8c3Ryb25nPldoeSBJdCBNYXR0ZXJzOjwvc3Ryb25nPiAke2NvbmNlcHQud2h5SXRNYXR0ZXJzfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6IHZhcigtLXRlYWwtZ2xvdyk7XCI+XG4gICAgICAgIDxzdHJvbmc+VHJ5IFRoaXMgaW4gdGhlIFRhbms6PC9zdHJvbmc+ICR7Y29uY2VwdC50cnlUaGlzfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxzcGFuPjwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImNvbmNlcHQtb2tcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeSBidG4tc21cIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0IFx1MjAxNCBCYWNrIHRvIExhYjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5GaWVsZE5vdGVSZXZlYWwobm90ZTogRmllbGROb3RlLCBoYXNOZXh0TWlsZXN0b25lOiBib29sZWFuLCBhbGxEb25lOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPldBVkUgTE9DS0VEIFx1MDBCNyBTQ0lFTlRJRklDIERBVEEgUkVWRUFMRUQ8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtub3RlLnRpdGxlfTwvaDI+XG4gICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6J1NwYWNlIE1vbm8nLG1vbm9zcGFjZTsgZm9udC1zaXplOjEycHg7IGNvbG9yOnZhcigtLXRlYWwtZ2xvdyk7IG1hcmdpbi10b3A6LTZweDtcIj5cbiAgICAgICAgJHtub3RlLnN1YnRpdGxlfVxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke25vdGUuc3VtbWFyeX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgUGxhbmV0YXJ5IFNjaWVuY2U6PC9zdHJvbmc+ICR7bm90ZS5yZWFsV29ybGRGYWN0fVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6IHZhcigtLXRlYWwtZ2xvdyk7XCI+XG4gICAgICAgIDxzdHJvbmc+TGFiIFRhbmsgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtub3RlLmxhYkNvbm5lY3Rpb259XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm5vdGUtc3RheVwiIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnkgYnRuLXNtXCIgdHlwZT1cImJ1dHRvblwiPktlZXAgT2JzZXJ2aW5nPC9idXR0b24+XG4gICAgICAgICR7XG4gICAgICAgICAgaGFzTmV4dE1pbGVzdG9uZVxuICAgICAgICAgICAgPyAnPGJ1dHRvbiBpZD1cIm5vdGUtbmV4dFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1zbVwiIHR5cGU9XCJidXR0b25cIj5OZXh0IE1pbGVzdG9uZSBcdTIxOTI8L2J1dHRvbj4nXG4gICAgICAgICAgICA6IGFsbERvbmVcbiAgICAgICAgICAgICAgPyAnPGJ1dHRvbiBpZD1cIm5vdGUtc2FuZGJveFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1zbVwiIHR5cGU9XCJidXR0b25cIj5FbnRlciBGcmVlIExhYiBTYW5kYm94PC9idXR0b24+J1xuICAgICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25vdGUtc3RheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub3RlLW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25BZHZhbmNlTmV4dE1pbGVzdG9uZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub3RlLXNhbmRib3gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25TZWxlY3RTYW5kYm94KCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbk5vdGVzTG9nYm9vaygpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtcyA9IE1JTEVTVE9ORVMubWFwKChtKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuY29tcGxldGVkSWRzLmluY2x1ZGVzKG0uaWQpO1xuICAgICAgaWYgKCF1bmxvY2tlZCkge1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLWl0ZW0gbG9ja2VkLW5vdGVcIj5cbiAgICAgICAgICAgIDxoND5cdUQ4M0RcdUREMTIgTWlsZXN0b25lICR7bS5pbmRleCArIDF9OiAke20udGl0bGV9PC9oND5cbiAgICAgICAgICAgIDxwPkxvY2sgYSBzdGFibGUgJHttLnRhcmdldFNpZGVzfS1zaWRlZCB3YXZlIGluIHRoZSBMYWIgQ2FtcGFpZ24gdG8gdW5sb2NrIHRoaXMgc2NpZW50aWZpYyBGaWVsZCBOb3RlLjwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLWl0ZW1cIj5cbiAgICAgICAgICA8aDQ+XHUyNzEzICR7bS5maWVsZE5vdGUudGl0bGV9PC9oND5cbiAgICAgICAgICA8cD4ke20uZmllbGROb3RlLnJlYWxXb3JsZEZhY3R9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+UExBTkVUQVJZIEZMVUlEIERZTkFNSUNTIExPR0JPT0s8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+RGlzY292ZXJlZCBGaWVsZCBOb3RlcyAoJHt0aGlzLmNvbXBsZXRlZElkcy5sZW5ndGh9LyR7TUlMRVNUT05FUy5sZW5ndGh9KTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwibm90ZXMtbGlzdFwiPiR7aXRlbXN9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxzcGFuPjwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImxvZ2Jvb2stY2xvc2VcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeSBidG4tc21cIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2UgTG9nYm9vazwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9nYm9vay1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkcyA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLWl0ZW1cIj5cbiAgICAgICAgICAgIDxoND4ke2MudGVybX08L2g0PlxuICAgICAgICAgICAgPHA+JHtjLnBsYWluRGVmaW5pdGlvbn08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5LXHUyMDEzMTIgTEFCIEZJRUxEIEdVSURFICYgR0xPU1NBUlk8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SG93IFJvdGF0aW5nIEZsdWlkIFdhdmVzIFdvcms8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cIm5vdGVzLWxpc3RcIj4ke2NhcmRzfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiZ3VpZGUtdHV0b3JpYWxcIiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1zbVwiIHR5cGU9XCJidXR0b25cIj5SZXBsYXkgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImd1aWRlLWNsb3NlXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCIgdHlwZT1cImJ1dHRvblwiPkJhY2sgdG8gTGFiPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS10dXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKDApO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpby9sYWJBdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUywgTUlMRVNUT05FUyB9IGZyb20gJy4vZGF0YS9jYW1wYWlnbic7XG5pbXBvcnQgeyBUYW5rUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci90YW5rUmVuZGVyZXInO1xuaW1wb3J0IHsgRmx1aWRUYW5rU2ltIH0gZnJvbSAnLi9zaW0vZmx1aWRTaW0nO1xuaW1wb3J0IHR5cGUgeyBHYW1lTW9kZSwgR2FtZVNjcmVlbiwgU2F2ZURhdGEsIFNpbVBhcmFtcywgVmlld01vZGUsIFdhdmVBbmFseXNpcyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiVWkgfSBmcm9tICcuL3VpL2xhYlVpJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc2F0dXJuX3BvbGFyX2hleGFnb25fc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZE1pbGVzdG9uZXM6IFtdLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB0dXRvcmlhbFNlZW46IGZhbHNlLFxuICBoaWdoU2NvcmU6IDAsXG4gIGxhc3RNaWxlc3RvbmVJbmRleDogMFxufTtcblxuY2xhc3MgU2F0dXJuSGV4YWdvbkFwcCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW06IEZsdWlkVGFua1NpbTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogVGFua1JlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSB1aTogTGFiVWk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGU6IEdhbWVNb2RlID0gJ2NhbXBhaWduJztcbiAgcHJpdmF0ZSB2aWV3TW9kZTogVmlld01vZGUgPSAnc3BsaXQnO1xuICBwcml2YXRlIG1pbGVzdG9uZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEFuYWx5c2lzOiBXYXZlQW5hbHlzaXM7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ1JldmVhbFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNzaW0tY2FudmFzJyk7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG5cbiAgICB0aGlzLnNpbSA9IG5ldyBGbHVpZFRhbmtTaW0oODYwKTtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRhbmtSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcblxuICAgIC8vIFN0YXJ0IHRpdGxlIGJhY2tkcm9wIHNob3djYXNpbmcgU2F0dXJuJ3MgaWNvbmljIDYtc2lkZWQgcG9sYXIgaGV4YWdvblxuICAgIHRoaXMuc2ltLnNldFBhcmFtcyh7IHNwaW5SYXRlOiA2OCwgc2hlYXI6IDcwLCB2aXNjb3NpdHk6IDMwIH0pO1xuICAgIHRoaXMubGFzdEFuYWx5c2lzID0gdGhpcy5zaW0uYW5hbHl6ZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBMYWJVaSh7XG4gICAgICBvblN0YXJ0Q2FtcGFpZ246ICgpID0+IHRoaXMuc3RhcnRDYW1wYWlnbihmYWxzZSksXG4gICAgICBvblN0YXJ0U2FuZGJveDogKCkgPT4gdGhpcy5zdGFydFNhbmRib3goKSxcbiAgICAgIG9uU2VsZWN0TWlsZXN0b25lOiAoaWR4KSA9PiB0aGlzLnNlbGVjdE1pbGVzdG9uZShpZHgsIHRydWUpLFxuICAgICAgb25TZWxlY3RTYW5kYm94OiAoKSA9PiB0aGlzLnN0YXJ0U2FuZGJveCgpLFxuICAgICAgb25TbGlkZXJDaGFuZ2U6IChwYXJ0aWFsKSA9PiB0aGlzLmhhbmRsZVNsaWRlcklucHV0KHBhcnRpYWwpLFxuICAgICAgb25WaWV3Q2hhbmdlOiAodmlldykgPT4gdGhpcy5zZXRWaWV3TW9kZSh2aWV3KSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkuc2V0TXV0ZUljb24obXV0ZWQpO1xuICAgICAgfSxcbiAgICAgIG9uVHV0b3JpYWxDb21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsU2VlbiA9IHRydWU7XG4gICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgdGhpcy5tYXliZVNob3dNaWxlc3RvbmVDb25jZXB0KHRoaXMubWlsZXN0b25lSW5kZXgpO1xuICAgICAgfSxcbiAgICAgIG9uQWR2YW5jZU5leHRNaWxlc3RvbmU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IE1hdGgubWluKE1JTEVTVE9ORVMubGVuZ3RoIC0gMSwgdGhpcy5taWxlc3RvbmVJbmRleCArIDEpO1xuICAgICAgICB0aGlzLnNlbGVjdE1pbGVzdG9uZShuZXh0SWR4LCB0cnVlKTtcbiAgICAgIH0sXG4gICAgICBvbk1vZGFsVG9nZ2xlOiAob3BlbikgPT4ge1xuICAgICAgICB0aGlzLm1vZGFsT3BlbiA9IG9wZW47XG4gICAgICB9LFxuICAgICAgb25QbGF5Q2xpY2s6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uc2V0T25Mb2NrKChzaWRlcykgPT4gdGhpcy5oYW5kbGVXYXZlTG9ja2VkKHNpZGVzKSk7XG4gICAgdGhpcy51aS5zZXRNdXRlSWNvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICB0aGlzLmJpbmRHbG9iYWxMaXN0ZW5lcnMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgICBjb21wbGV0ZWRNaWxlc3RvbmVzOiBBcnJheS5pc0FycmF5KGxvYWRlZC5jb21wbGV0ZWRNaWxlc3RvbmVzKVxuICAgICAgICAgICAgPyBsb2FkZWQuY29tcGxldGVkTWlsZXN0b25lcy5maWx0ZXIoKGlkKSA9PiB0eXBlb2YgaWQgPT09ICdzdHJpbmcnKVxuICAgICAgICAgICAgOiBbXSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0cylcbiAgICAgICAgICAgID8gbG9hZGVkLnNlZW5Db25jZXB0cy5maWx0ZXIoKGlkKSA9PiB0eXBlb2YgaWQgPT09ICdzdHJpbmcnKVxuICAgICAgICAgICAgOiBbXSxcbiAgICAgICAgICB0dXRvcmlhbFNlZW46IEJvb2xlYW4obG9hZGVkLnR1dG9yaWFsU2VlbiksXG4gICAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmhpZ2hTY29yZSkgPyBOdW1iZXIobG9hZGVkLmhpZ2hTY29yZSkgOiAwLFxuICAgICAgICAgIGxhc3RNaWxlc3RvbmVJbmRleDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5sYXN0TWlsZXN0b25lSW5kZXgpXG4gICAgICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKE1JTEVTVE9ORVMubGVuZ3RoIC0gMSwgTnVtYmVyKGxvYWRlZC5sYXN0TWlsZXN0b25lSW5kZXgpKSlcbiAgICAgICAgICAgIDogMFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLnNjb3JlID0gdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRNaWxlc3RvbmVzLmxlbmd0aCAqIDI1MDtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHNhZmVseSB0byBkZWZhdWx0c1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogdGhpcy5zYXZlRGF0YSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDBcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsTGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRDYW1wYWlnbihmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgdGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIHRoaXMudWkuY2xvc2VNb2RhbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlSWNvbih0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgICAgdGhpcy5zZXRWaWV3TW9kZSgnc3BsaXQnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLnNldFZpZXdNb2RlKCd0b3AnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgICB0aGlzLnNldFZpZXdNb2RlKCdzaWRlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTbGlkZXJJbnB1dCh7IHNwaW5SYXRlOiB0aGlzLnNpbS5wYXJhbXMuc3BpblJhdGUgKyAyIH0pO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTbGlkZXJJbnB1dCh7IHNwaW5SYXRlOiB0aGlzLnNpbS5wYXJhbXMuc3BpblJhdGUgLSAyIH0pO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2xpZGVySW5wdXQoeyBzaGVhcjogdGhpcy5zaW0ucGFyYW1zLnNoZWFyICsgMiB9KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2xpZGVySW5wdXQoeyBzaGVhcjogdGhpcy5zaW0ucGFyYW1zLnNoZWFyIC0gMiB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDYW1wYWlnbihza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubW9kZSA9ICdjYW1wYWlnbic7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoZmFsc2UpO1xuXG4gICAgLy8gUGljayBmaXJzdCBpbmNvbXBsZXRlIG1pbGVzdG9uZSwgb3IgMFxuICAgIGNvbnN0IGZpcnN0SW5jb21wbGV0ZSA9IE1JTEVTVE9ORVMuZmluZEluZGV4KFxuICAgICAgKG0pID0+ICF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pbGVzdG9uZXMuaW5jbHVkZXMobS5pZClcbiAgICApO1xuICAgIGNvbnN0IHN0YXJ0SWR4ID0gZmlyc3RJbmNvbXBsZXRlID49IDAgPyBmaXJzdEluY29tcGxldGUgOiAwO1xuICAgIHRoaXMuc2VsZWN0TWlsZXN0b25lKHN0YXJ0SWR4LCBmYWxzZSk7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCAmJiAhdGhpcy5zYXZlRGF0YS50dXRvcmlhbFNlZW4pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLnVpLm9wZW5UdXRvcmlhbCgwKTtcbiAgICB9IGVsc2UgaWYgKCFza2lwVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMubWF5YmVTaG93TWlsZXN0b25lQ29uY2VwdChzdGFydElkeCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0U2FuZGJveCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1vZGUgPSAnc2FuZGJveCc7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoZmFsc2UpO1xuICAgIHRoaXMudWkuY2xvc2VNb2RhbCgpO1xuICAgIHRoaXMuY2xlYXJQZW5kaW5nUmV2ZWFsKCk7XG5cbiAgICB0aGlzLnNpbS5zZXRUYXJnZXQobnVsbCwgdHJ1ZSk7XG4gICAgdGhpcy5zaW0uc2V0UGFyYW1zKHsgc3BpblJhdGU6IDY4LCBzaGVhcjogNzAsIHZpc2Nvc2l0eTogMzAgfSk7XG4gICAgdGhpcy51aS5zeW5jU2xpZGVycyh0aGlzLnNpbS5wYXJhbXMpO1xuICAgIHRoaXMudWkudXBkYXRlTWlzc2lvbkhlYWRlcignc2FuZGJveCcsIHRoaXMubWlsZXN0b25lSW5kZXgsIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlsZXN0b25lcyk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TWlsZXN0b25lKGluZGV4OiBudW1iZXIsIHNob3dDb25jZXB0SWZOZXcgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JTEVTVE9ORVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLm1vZGUgPSAnY2FtcGFpZ24nO1xuICAgIHRoaXMubWlsZXN0b25lSW5kZXggPSBjbGFtcGVkO1xuICAgIHRoaXMuc2F2ZURhdGEubGFzdE1pbGVzdG9uZUluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLmNsZWFyUGVuZGluZ1JldmVhbCgpO1xuXG4gICAgY29uc3QgbSA9IE1JTEVTVE9ORVNbY2xhbXBlZF07XG4gICAgdGhpcy5zaW0uc2V0VGFyZ2V0KG0sIGZhbHNlKTtcbiAgICB0aGlzLnNpbS5zZXRQYXJhbXMobS5zdGFydFBhcmFtcyk7XG4gICAgdGhpcy51aS5zeW5jU2xpZGVycyh0aGlzLnNpbS5wYXJhbXMpO1xuICAgIHRoaXMudWkudXBkYXRlTWlzc2lvbkhlYWRlcignY2FtcGFpZ24nLCBjbGFtcGVkLCB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pbGVzdG9uZXMpO1xuXG4gICAgaWYgKHNob3dDb25jZXB0SWZOZXcpIHtcbiAgICAgIHRoaXMubWF5YmVTaG93TWlsZXN0b25lQ29uY2VwdChjbGFtcGVkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd01pbGVzdG9uZUNvbmNlcHQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG0gPSBNSUxFU1RPTkVTW2luZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMobS5jb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgY29uY2VwdCA9IENPTkNFUFRTW20uY29uY2VwdElkXTtcbiAgICBpZiAoIWNvbmNlcHQpIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2gobS5jb25jZXB0SWQpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQb3B1cCgpO1xuICAgIHRoaXMudWkub3BlbkNvbmNlcHRQb3B1cChjb25jZXB0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWaWV3TW9kZSh2aWV3OiBWaWV3TW9kZSk6IHZvaWQge1xuICAgIHRoaXMudmlld01vZGUgPSB2aWV3O1xuICAgIHRoaXMudWkuc2V0Vmlld01vZGUodmlldyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNsaWRlcklucHV0KHBhcnRpYWw6IFBhcnRpYWw8U2ltUGFyYW1zPik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLnNpbS5zZXRQYXJhbXMocGFydGlhbCk7XG4gICAgdGhpcy51aS5zeW5jU2xpZGVycyh0aGlzLnNpbS5wYXJhbXMpO1xuICAgIGNvbnN0IG5vcm0gPVxuICAgICAgKHBhcnRpYWwuc3BpblJhdGUgPz8gcGFydGlhbC5zaGVhciA/PyBwYXJ0aWFsLnZpc2Nvc2l0eSA/PyA1MCkgLyAxMDA7XG4gICAgdGhpcy5hdWRpby5wbGF5VGljayhub3JtKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlV2F2ZUxvY2tlZChzaWRlczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5TG9ja0luKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5UmlwcGxlKCk7XG5cbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDI1KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgZGV2aWNlc1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcblxuICAgIGNvbnN0IGFscmVhZHlEb25lID0gdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRNaWxlc3RvbmVzLmluY2x1ZGVzKG0uaWQpO1xuICAgIGlmICghYWxyZWFkeURvbmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlsZXN0b25lcy5wdXNoKG0uaWQpO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfVxuXG4gICAgdGhpcy51aS51cGRhdGVNaXNzaW9uSGVhZGVyKCdjYW1wYWlnbicsIHRoaXMubWlsZXN0b25lSW5kZXgsIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlsZXN0b25lcyk7XG5cbiAgICAvLyBMZXQgdGhlIGdvbGRlbiByaXBwbGUgc2hpbW1lciBhY3Jvc3MgdGhlIHRhbmsgYmVmb3JlIG9wZW5pbmcgdGhlIEZpZWxkIE5vdGUgcmV2ZWFsXG4gICAgdGhpcy5jbGVhclBlbmRpbmdSZXZlYWwoKTtcbiAgICB0aGlzLnBlbmRpbmdSZXZlYWxUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMucGVuZGluZ1JldmVhbFRpbWVyID0gbnVsbDtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kZSAhPT0gJ2NhbXBhaWduJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWlsZXN0b25lKCk7XG4gICAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5taWxlc3RvbmVJbmRleCA8IE1JTEVTVE9ORVMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IGFsbERvbmUgPSB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pbGVzdG9uZXMubGVuZ3RoID49IE1JTEVTVE9ORVMubGVuZ3RoO1xuICAgICAgdGhpcy51aS5vcGVuRmllbGROb3RlUmV2ZWFsKG0uZmllbGROb3RlLCBoYXNOZXh0LCBhbGxEb25lKTtcbiAgICB9LCA5MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclBlbmRpbmdSZXZlYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGVuZGluZ1JldmVhbFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucGVuZGluZ1JldmVhbFRpbWVyKTtcbiAgICAgIHRoaXMucGVuZGluZ1JldmVhbFRpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKCFwYWQgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuXG4gICAgY29uc3QgZGVhZHpvbmUgPSAwLjIyO1xuICAgIGNvbnN0IGx4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiBkZWFkem9uZSA/IHBhZC5heGVzWzBdIDogMDtcbiAgICBjb25zdCBseSA9IE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gZGVhZHpvbmUgPyAtcGFkLmF4ZXNbMV0gOiAwO1xuICAgIGNvbnN0IHJ4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMl0gfHwgMCkgPiBkZWFkem9uZSA/IHBhZC5heGVzWzJdIDogMDtcblxuICAgIGlmIChseCAhPT0gMCB8fCBseSAhPT0gMCB8fCByeCAhPT0gMCkge1xuICAgICAgdGhpcy5zaW0uc2V0UGFyYW1zKHtcbiAgICAgICAgc3BpblJhdGU6IHRoaXMuc2ltLnBhcmFtcy5zcGluUmF0ZSArIGx4ICogMzggKiBkdCxcbiAgICAgICAgc2hlYXI6IHRoaXMuc2ltLnBhcmFtcy5zaGVhciArIGx5ICogMzggKiBkdCxcbiAgICAgICAgdmlzY29zaXR5OiB0aGlzLnNpbS5wYXJhbXMudmlzY29zaXR5ICsgcnggKiAzOCAqIGR0XG4gICAgICB9KTtcbiAgICAgIHRoaXMudWkuc3luY1NsaWRlcnModGhpcy5zaW0ucGFyYW1zKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhbGxvd0xvY2tpbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsT3BlbjtcbiAgICB0aGlzLmxhc3RBbmFseXNpcyA9IHRoaXMuc2ltLnN0ZXAoZHQsIGFsbG93TG9ja2luZyk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkodGhpcy5sYXN0QW5hbHlzaXMpO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZUZsdWlkSHVtKFxuICAgICAgdGhpcy5zaW0ucGFyYW1zLnNwaW5SYXRlLFxuICAgICAgdGhpcy5sYXN0QW5hbHlzaXMuY29oZXJlbmNlLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQgJiYgIXRoaXMubW9kYWxPcGVuXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgaW5zZXRzID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJ1xuICAgICAgPyB0aGlzLnVpLmdldFNhZmVJbnNldHMoKVxuICAgICAgOiB7IHRvcDogMTYsIGJvdHRvbTogMTYsIGxlZnQ6IDE2LCByaWdodDogMTYgfTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcihcbiAgICAgIHRoaXMuc2ltLFxuICAgICAgdGhpcy5sYXN0QW5hbHlzaXMsXG4gICAgICB0aGlzLnZpZXdNb2RlLFxuICAgICAgaW5zZXRzLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHRzO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzdCA9IHdpbmRvdy5nYW1lLnN0YXRlO1xuICAgIHN0LnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHN0Lm1vZGUgPSB0aGlzLm1vZGU7XG4gICAgc3Qudmlld01vZGUgPSB0aGlzLnZpZXdNb2RlO1xuICAgIHN0LnNjb3JlID0gdGhpcy5zY29yZTtcbiAgICBzdC5taWxlc3RvbmVJbmRleCA9IHRoaXMubWlsZXN0b25lSW5kZXg7XG4gICAgc3QudGFyZ2V0U2lkZXMgPSB0aGlzLmxhc3RBbmFseXNpcy50YXJnZXRTaWRlcztcbiAgICBzdC5kZXRlY3RlZFNpZGVzID0gdGhpcy5sYXN0QW5hbHlzaXMuZGV0ZWN0ZWRTaWRlcztcbiAgICBzdC5jb2hlcmVuY2UgPSBOdW1iZXIodGhpcy5sYXN0QW5hbHlzaXMuY29oZXJlbmNlLnRvRml4ZWQoMykpO1xuICAgIHN0Lm1hdGNoU2NvcmUgPSBOdW1iZXIodGhpcy5sYXN0QW5hbHlzaXMubWF0Y2hTY29yZS50b0ZpeGVkKDMpKTtcbiAgICBzdC5sb2NrUHJvZ3Jlc3MgPSBOdW1iZXIodGhpcy5sYXN0QW5hbHlzaXMubG9ja1Byb2dyZXNzLnRvRml4ZWQoMykpO1xuICAgIHN0LmlzTG9ja2VkID0gdGhpcy5sYXN0QW5hbHlzaXMuaXNMb2NrZWQ7XG4gICAgc3QuY29tcGxldGVkTWlsZXN0b25lcyA9IFsuLi50aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pbGVzdG9uZXNdO1xuICAgIHN0LnBhcmFtcyA9IHsgLi4udGhpcy5zaW0ucGFyYW1zIH07XG4gICAgc3QucGxheWVyLmFjdGl2ZSA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgICB2aWV3TW9kZTogdGhpcy52aWV3TW9kZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBtaWxlc3RvbmVJbmRleDogdGhpcy5taWxlc3RvbmVJbmRleCxcbiAgICAgICAgdGFyZ2V0U2lkZXM6IG51bGwsXG4gICAgICAgIGRldGVjdGVkU2lkZXM6IDYsXG4gICAgICAgIGNvaGVyZW5jZTogMC45LFxuICAgICAgICBtYXRjaFNjb3JlOiAwLjksXG4gICAgICAgIGxvY2tQcm9ncmVzczogMCxcbiAgICAgICAgaXNMb2NrZWQ6IGZhbHNlLFxuICAgICAgICBjb21wbGV0ZWRNaWxlc3RvbmVzOiBbXSxcbiAgICAgICAgcGFyYW1zOiB7IC4uLnRoaXMuc2ltLnBhcmFtcyB9LFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgYWN0aXZlOiBmYWxzZSB9XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZXRQYXJhbXM6IChwYXJ0aWFsOiBQYXJ0aWFsPFNpbVBhcmFtcz4pID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0UGFyYW1zKHBhcnRpYWwpO1xuICAgICAgICB0aGlzLnVpLnN5bmNTbGlkZXJzKHRoaXMuc2ltLnBhcmFtcyk7XG4gICAgICAgIHRoaXMubGFzdEFuYWx5c2lzID0gdGhpcy5zaW0uYW5hbHl6ZSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkodGhpcy5sYXN0QW5hbHlzaXMpO1xuICAgICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRDYW1wYWlnbjogKHNraXBUdXRvcmlhbCA9IHRydWUpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydENhbXBhaWduKHNraXBUdXRvcmlhbCk7XG4gICAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNhbmRib3g6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydFNhbmRib3goKTtcbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdE1pbGVzdG9uZTogKGluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RNaWxlc3RvbmUoaW5kZXgsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHNldFZpZXdNb2RlOiAodmlldzogVmlld01vZGUpID0+IHtcbiAgICAgICAgdGhpcy5zZXRWaWV3TW9kZSh2aWV3KTtcbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH07XG4gIH1cbn1cblxuZG9jdW1lbnQuZm9udHMucmVhZHkuZmluYWxseSgoKSA9PiB7XG4gIG5ldyBTYXR1cm5IZXhhZ29uQXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUO0FBb0JBLFdBQVMsNkJBQ1AsTUFDQSxTQUNNO0FBQ04sUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2Ysd0JBQWtCLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDckMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsSUFBK0IsR0FBRztBQUNwRSxZQUFJLE1BQU0sT0FBVyxtQkFBa0IsR0FBRyxDQUFDO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLHNCQUNiLE1BQ0EsU0FDZTtBQUNmLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sVUFBVSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ25DLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELFlBQU0sUUFBUTtBQUFBLFFBQ1osT0FBTyxRQUFRLElBQStCLEVBQzNDLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLE1BQU0sTUFBUyxFQUNqQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU9PLFdBQVMsaUJBQ2QsVUFDQSxVQUEyQixDQUFDLEdBQ2hCO0FBQ1osVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsY0FBYyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUN6RCxhQUFPLFFBQVEsV0FBVyxPQUFPLFdBQVc7QUFDMUMsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLFlBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGdCQUFNLHNCQUFzQixNQUFNLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBSUEscUNBQTZCLE1BQU0sT0FBTztBQUMxQyxlQUFPO0FBQUEsTUFDVCxHQUFHLE9BQU87QUFBQSxJQUNaO0FBRUEsUUFBSSxXQUFXO0FBQ2YsVUFBTSxNQUFNLE9BQU8sV0FBbUI7QUFDcEMsVUFBSSxTQUFVO0FBQ2QsVUFBSTtBQUNGLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxjQUFNLHNCQUFzQixNQUFNLE9BQU87QUFBQSxNQUMzQyxTQUFTLE9BQU87QUFDZCxnQkFBUSxNQUFNLHdCQUF3QixLQUFLO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sZUFBZSxFQUFDLFFBQVEsTUFBTSxPQUFNO0FBQzFDLFVBQU0sTUFBTyxXQUFxQztBQUNsRCxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsU0FBSztBQUFBLE1BQ0g7QUFBQSxNQUNBLE1BQU07QUFDSixZQUFJLEtBQUssb0JBQW9CLFNBQVUsTUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxTQUFLLGlCQUFpQixZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxZQUFZO0FBRTFFLFVBQU0sY0FBYyxRQUFRLGNBQWM7QUFDMUMsUUFBSSxRQUErQztBQUNuRCxRQUFJLE9BQU8sU0FBUyxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQ25ELFlBQU0sWUFBWSxLQUFLLElBQUksS0FBTSxXQUFXO0FBQzVDLGNBQVEsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsU0FBUztBQUFBLElBQzNEO0FBRUEsV0FBTyxNQUFNO0FBQ1gsaUJBQVc7QUFDWCxZQUFNLE1BQU07QUFDWixVQUFJLFVBQVUsS0FBTSxlQUFjLEtBQUs7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZNQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMxYk8sTUFBTSxXQUFOLE1BQWU7QUFBQSxJQUNaO0FBQUEsSUFDQSxjQUFjO0FBQUEsSUFDZCxTQUFnQztBQUFBLElBQ2hDLFVBQTJCO0FBQUEsSUFDM0IsWUFBcUM7QUFBQSxJQUU3QyxjQUFjO0FBQ1osV0FBSyxVQUFVLFlBQVk7QUFBQSxRQUN6QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLGFBQWE7QUFDckIsYUFBSyxjQUFjO0FBQ25CLGFBQUssS0FBSyxRQUNQLEtBQUs7QUFBQSxVQUNKLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxRQUNiLENBQUMsRUFDQSxLQUFLLE1BQU07QUFDVixlQUFLLFFBQVEsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFFBQ3ZFLENBQUM7QUFDSCxhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFlBQU0sU0FBUyxLQUFLLFFBQVE7QUFDNUIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxVQUFVLEtBQUssT0FBUTtBQUNwQyxVQUFJO0FBQ0YsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFlBQUksT0FBTztBQUNYLFlBQUksVUFBVSxRQUFRO0FBQ3RCLGVBQU8sT0FBTztBQUNkLGVBQU8sVUFBVSxRQUFRO0FBQ3pCLGFBQUssS0FBSyxRQUFRO0FBQ2xCLFlBQUksUUFBUSxNQUFNO0FBQ2xCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxNQUFNO0FBQ25CLFlBQUksTUFBTTtBQUNWLGFBQUssU0FBUztBQUNkLGFBQUssWUFBWTtBQUNqQixhQUFLLFVBQVU7QUFBQSxNQUNqQixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGVBQWUsVUFBa0IsV0FBbUIsUUFBdUI7QUFDaEYsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsT0FBTyxDQUFDLEtBQUssVUFBVSxDQUFDLEtBQUssV0FBVyxDQUFDLEtBQUssVUFBVztBQUM5RCxZQUFNLE1BQU0sSUFBSTtBQUNoQixZQUFNLGFBQWEsS0FBTSxXQUFXLE1BQU87QUFDM0MsWUFBTSxhQUFhLFVBQVUsQ0FBQyxLQUFLLFFBQVEsUUFBUSxJQUFJLFFBQVEsWUFBWSxRQUFRO0FBQ25GLFdBQUssT0FBTyxVQUFVLGdCQUFnQixZQUFZLEtBQUssSUFBSTtBQUMzRCxXQUFLLFVBQVUsVUFBVSxnQkFBZ0IsTUFBTSxZQUFZLEtBQUssS0FBSyxHQUFHO0FBQ3hFLFdBQUssUUFBUSxLQUFLLGdCQUFnQixZQUFZLEtBQUssSUFBSTtBQUFBLElBQ3pEO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLFFBQVEsUUFBUSxTQUFTLEVBQUUsUUFBUSxNQUFNLE1BQU0sR0FBSyxRQUFRLE1BQU0sVUFBVSxHQUFHLENBQUM7QUFBQSxJQUN2RjtBQUFBLElBRU8sU0FBUyxjQUFjLEdBQVc7QUFDdkMsV0FBSyxRQUFRLFFBQVEsUUFBUSxFQUFFLFFBQVEsTUFBTSxNQUFNLE9BQU8sY0FBYyxNQUFNLFVBQVUsR0FBRyxDQUFDO0FBQUEsSUFDOUY7QUFBQSxJQUVPLGFBQW1CO0FBQ3hCLFdBQUssUUFBUSxRQUFRLFVBQVUsRUFBRSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxJQUNoRTtBQUFBLElBRU8sYUFBbUI7QUFDeEIsV0FBSyxRQUFRLFFBQVEsVUFBVSxFQUFFLFFBQVEsTUFBTSxVQUFVLElBQUksQ0FBQztBQUFBLElBQ2hFO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLFFBQVEsUUFBUSxTQUFTLEVBQUUsUUFBUSxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDOUQ7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixXQUFLLFFBQVEsUUFBUSxhQUFhLEVBQUUsUUFBUSxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDbkU7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFlBQU0sUUFBUSxLQUFLLFFBQVEsV0FBVztBQUN0QyxVQUFJLEtBQUssV0FBVyxLQUFLLFFBQVEsU0FBUztBQUN4QyxhQUFLLFFBQVEsS0FBSyxnQkFBZ0IsUUFBUSxJQUFJLE1BQU0sS0FBSyxRQUFRLFFBQVEsYUFBYSxJQUFJO0FBQUEsTUFDNUY7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLLFFBQVEsUUFBUTtBQUFBLElBQzlCO0FBQUEsRUFDRjs7O0FDNUdPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQUVPLE1BQU0sV0FBd0M7QUFBQSxJQUNuRCxVQUFVO0FBQUEsTUFDUixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixpQkFBaUI7QUFBQSxNQUNqQixjQUFjO0FBQUEsTUFDZCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04saUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGlCQUFpQjtBQUFBLE1BQ2pCLGNBQWM7QUFBQSxNQUNkLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixpQkFBaUI7QUFBQSxNQUNqQixjQUFjO0FBQUEsTUFDZCxTQUFTO0FBQUEsSUFDWDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGFBQWdDO0FBQUEsSUFDM0M7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLGNBQWMsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ3ZELGFBQWEsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ3RELFdBQVcsRUFBRSxNQUFNLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ2hELFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNULElBQUk7QUFBQSxRQUNKLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULGVBQWU7QUFBQSxRQUNmLGVBQWU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxNQUNqQixhQUFhO0FBQUEsTUFDYixjQUFjLEVBQUUsVUFBVSxJQUFJLE9BQU8sSUFBSSxXQUFXLEdBQUc7QUFBQSxNQUN2RCxhQUFhLEVBQUUsVUFBVSxJQUFJLE9BQU8sSUFBSSxXQUFXLEdBQUc7QUFBQSxNQUN0RCxXQUFXLEVBQUUsTUFBTSxJQUFJLE9BQU8sSUFBSSxXQUFXLEdBQUc7QUFBQSxNQUNoRCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsUUFDVCxJQUFJO0FBQUEsUUFDSixhQUFhO0FBQUEsUUFDYixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxlQUFlO0FBQUEsUUFDZixlQUFlO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsY0FBYyxFQUFFLFVBQVUsSUFBSSxPQUFPLElBQUksV0FBVyxHQUFHO0FBQUEsTUFDdkQsYUFBYSxFQUFFLFVBQVUsSUFBSSxPQUFPLElBQUksV0FBVyxHQUFHO0FBQUEsTUFDdEQsV0FBVyxFQUFFLE1BQU0sSUFBSSxPQUFPLElBQUksV0FBVyxHQUFHO0FBQUEsTUFDaEQsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLFFBQ1QsSUFBSTtBQUFBLFFBQ0osYUFBYTtBQUFBLFFBQ2IsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsZUFBZTtBQUFBLFFBQ2YsZUFBZTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLGNBQWMsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ3ZELGFBQWEsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ3RELFdBQVcsRUFBRSxNQUFNLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRztBQUFBLE1BQ2hELFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNULElBQUk7QUFBQSxRQUNKLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULGVBQWU7QUFBQSxRQUNmLGVBQWU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMvSU8sTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBRWQsWUFBWSxRQUEyQjtBQUNyQyxXQUFLLFNBQVM7QUFDZCxZQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsVUFBSSxDQUFDLElBQUssT0FBTSxJQUFJLE1BQU0sd0JBQXdCO0FBQ2xELFdBQUssTUFBTTtBQUVYLFdBQUssVUFBVSxJQUFJLE1BQU07QUFDekIsV0FBSyxRQUFRLFNBQVMsTUFBTTtBQUMxQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssUUFBUSxNQUFNO0FBQ25CLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLE9BQU8sVUFBVTtBQUM1QyxXQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxXQUFXO0FBQzlDLFdBQUssT0FBTyxRQUFRLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ3BELFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ3RELFdBQUssSUFBSSxhQUFhLEtBQUssS0FBSyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUcsQ0FBQztBQUFBLElBQ3REO0FBQUEsSUFFTyxPQUNMLEtBQ0EsVUFDQSxVQUNBLFFBQ0EsZUFDTTtBQUNOLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxJQUFJLEtBQUs7QUFFZixVQUFJLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd4QixXQUFLLGVBQWUsS0FBSyxHQUFHLENBQUM7QUFHN0IsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLE9BQU8sSUFBSTtBQUNyQyxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksT0FBTyxLQUFLO0FBQ3RDLFlBQU0sT0FBTyxnQkFBZ0IsS0FBSyxLQUFLLElBQUksSUFBSSxPQUFPLE1BQU0sQ0FBQztBQUM3RCxZQUFNLE9BQU8sZ0JBQWdCLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksT0FBTyxTQUFTLENBQUM7QUFDNUUsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLElBQUksT0FBTyxJQUFJO0FBQzVDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxPQUFPLElBQUk7QUFFeEMsVUFBSSxpQkFBaUIsYUFBYSxPQUFPO0FBQ3ZDLGNBQU0sS0FBSyxPQUFPLFNBQVM7QUFDM0IsY0FBTSxLQUFLLE9BQU8sU0FBUztBQUMzQixjQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLFNBQVMsT0FBTyxTQUFTLE1BQU0sSUFBSSxDQUFDO0FBQ3pFLGFBQUssZ0JBQWdCLEtBQUssS0FBSyxVQUFVLElBQUksSUFBSSxRQUFRLENBQUMsYUFBYTtBQUN2RTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLGFBQWEsUUFBUTtBQUN2QixjQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVMsTUFBTSxHQUFHO0FBQzFDLGNBQU0sU0FBUyxLQUFLLElBQUksU0FBUyxNQUFNLEdBQUc7QUFDMUMsY0FBTSxLQUFLLFFBQVEsU0FBUyxVQUFVO0FBQ3RDLGNBQU0sS0FBSyxRQUFRLFNBQVMsVUFBVTtBQUN0QyxhQUFLLHFCQUFxQixLQUFLLEtBQUssVUFBVSxJQUFJLElBQUksUUFBUSxNQUFNO0FBQ3BFO0FBQUEsTUFDRjtBQUdBLFlBQU0sYUFBYSxTQUFTLFNBQVM7QUFDckMsVUFBSSxZQUFZO0FBQ2QsY0FBTSxZQUFZLFNBQVM7QUFDM0IsY0FBTSxLQUFLLE9BQU8sU0FBUztBQUMzQixjQUFNLEtBQUssT0FBTyxZQUFZO0FBQzlCLGNBQU0sU0FBUyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksU0FBUyxNQUFPLFlBQVksTUFBTSxJQUFJLENBQUM7QUFDNUUsYUFBSyxnQkFBZ0IsS0FBSyxLQUFLLFVBQVUsSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUU3RCxjQUFNLE9BQU8sT0FBTyxZQUFZO0FBQ2hDLGNBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxTQUFTLFlBQVksQ0FBQztBQUNoRCxhQUFLLHFCQUFxQixLQUFLLEtBQUssVUFBVSxNQUFNLE1BQU0sUUFBUSxJQUFJO0FBQUEsTUFDeEUsT0FBTztBQUNMLGNBQU0sTUFBTSxLQUFLLElBQUksSUFBSSxTQUFTLEtBQUs7QUFDdkMsY0FBTSxRQUFRLFNBQVM7QUFDdkIsY0FBTSxTQUFTLFNBQVMsUUFBUTtBQUVoQyxjQUFNLEtBQUssT0FBTyxRQUFRO0FBQzFCLGNBQU0sS0FBSyxPQUFPLFNBQVM7QUFDM0IsY0FBTSxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxRQUFRLE9BQU8sU0FBUyxNQUFNLElBQUksQ0FBQztBQUN4RSxhQUFLLGdCQUFnQixLQUFLLEtBQUssVUFBVSxJQUFJLElBQUksUUFBUSxJQUFJO0FBRTdELGNBQU0sT0FBTyxLQUFLLElBQUksU0FBUyxLQUFNLEtBQUssSUFBSSxLQUFLLFNBQVMsSUFBSSxDQUFDO0FBQ2pFLGNBQU0sT0FBTyxRQUFRLFNBQVMsUUFBUTtBQUN0QyxhQUFLLHFCQUFxQixLQUFLLEtBQUssVUFBVSxPQUFPLFFBQVEsS0FBSyxNQUFNLFFBQVEsSUFBSTtBQUFBLE1BQ3RGO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBZSxLQUErQixHQUFXLEdBQWlCO0FBQ2hGLFlBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksSUFBSTtBQUNwRyxXQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLFdBQUssYUFBYSxNQUFNLFNBQVM7QUFDakMsV0FBSyxhQUFhLEdBQUcsU0FBUztBQUM5QixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFdkIsVUFBSSxLQUFLLFlBQVksS0FBSyxRQUFRLGVBQWUsR0FBRztBQUNsRCxjQUFNLFdBQVcsS0FBSyxRQUFRLGVBQWUsS0FBSyxRQUFRO0FBQzFELGNBQU0sWUFBWSxJQUFJO0FBQ3RCLFlBQUksUUFBUTtBQUNaLFlBQUksUUFBUTtBQUNaLFlBQUksS0FBSztBQUNULFlBQUksS0FBSztBQUNULFlBQUksWUFBWSxVQUFVO0FBQ3hCLGtCQUFRLElBQUk7QUFDWixnQkFBTSxJQUFJLFNBQVM7QUFBQSxRQUNyQixPQUFPO0FBQ0wsa0JBQVEsSUFBSTtBQUNaLGdCQUFNLElBQUksU0FBUztBQUFBLFFBQ3JCO0FBQ0EsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksVUFBVSxLQUFLLFNBQVMsSUFBSSxJQUFJLE9BQU8sS0FBSztBQUNoRCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQ04sS0FDQSxLQUNBLFVBQ0EsSUFDQSxJQUNBLFFBQ0EsY0FBYyxNQUNSO0FBQ04sVUFBSSxLQUFLO0FBR1QsWUFBTSxPQUFPLElBQUkscUJBQXFCLElBQUksSUFBSSxTQUFTLE1BQU0sSUFBSSxJQUFJLFNBQVMsSUFBSTtBQUNsRixXQUFLLGFBQWEsR0FBRyxTQUFTLFdBQVcsNkJBQTZCLDBCQUEwQjtBQUNoRyxXQUFLLGFBQWEsR0FBRyxrQkFBa0I7QUFDdkMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLElBQUksU0FBUyxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsVUFBSSxLQUFLO0FBR1QsWUFBTSxTQUFTLFNBQVM7QUFDeEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksSUFBSSxRQUFRLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksS0FBSztBQUNULFVBQUksWUFBWSxLQUFLLElBQUksR0FBRyxTQUFTLEtBQUs7QUFDMUMsVUFBSSxjQUFjLFNBQVMsV0FBVyxZQUFZO0FBQ2xELFVBQUksT0FBTztBQUdYLFVBQUksS0FBSztBQUNULFVBQUksVUFBVSxJQUFJLEVBQUU7QUFDcEIsVUFBSSxPQUFPLElBQUksU0FBUztBQUN4QixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLElBQUssSUFBSSxLQUFNLEtBQUssS0FBSztBQUMvQixjQUFNLFFBQVEsSUFBSSxNQUFNO0FBQ3hCLGNBQU0sS0FBSyxTQUFTO0FBQ3BCLGNBQU0sS0FBSyxVQUFVLFFBQVEsUUFBUTtBQUNyQyxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksRUFBRTtBQUM3QyxZQUFJLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksRUFBRTtBQUM3QyxZQUFJLGNBQWMsUUFBUSw2QkFBNkI7QUFDdkQsWUFBSSxZQUFZLFFBQVEsTUFBTTtBQUM5QixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsVUFBSSxRQUFRO0FBR1osVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksSUFBSSxRQUFRLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdEMsVUFBSSxLQUFLO0FBR1QsWUFBTSxZQUFZLElBQUkscUJBQXFCLElBQUksSUFBSSxTQUFTLE1BQU0sSUFBSSxJQUFJLE1BQU07QUFDaEYsWUFBTSxZQUFZLE9BQU8sSUFBSSxrQkFBa0I7QUFDL0MsZ0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsZ0JBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsZ0JBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsZ0JBQVUsYUFBYSxNQUFNLHNCQUFzQixPQUFPLFlBQVksSUFBSSxHQUFHO0FBQzdFLGdCQUFVLGFBQWEsTUFBTSxTQUFTO0FBQ3RDLGdCQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsS0FBSyxRQUFRLEtBQUssUUFBUSxTQUFTLEdBQUcsU0FBUyxDQUFDO0FBRzdELFlBQU0sY0FBYztBQUFBLFFBQ2xCLEVBQUUsT0FBTyxNQUFNLE1BQU0sMEJBQTBCLFFBQVEsNEJBQTRCLElBQUksSUFBSTtBQUFBLFFBQzNGLEVBQUUsT0FBTyxNQUFNLE1BQU0sMEJBQTBCLFFBQVEsNEJBQTRCLElBQUksSUFBSTtBQUFBLFFBQzNGLEVBQUUsT0FBTyxLQUFNLE1BQU0sNEJBQTRCLFFBQVEsNEJBQTRCLElBQUksSUFBSTtBQUFBLFFBQzdGLEVBQUUsT0FBTyxNQUFNLE1BQU0sNEJBQTRCLFFBQVEsNkJBQTZCLElBQUksSUFBSTtBQUFBLFFBQzlGLEVBQUUsT0FBTyxNQUFNLE1BQU0sMkJBQTJCLFFBQVEsNEJBQTRCLElBQUksSUFBSTtBQUFBLFFBQzVGLEVBQUUsT0FBTyxNQUFNLE1BQU0sNEJBQTRCLFFBQVEsNEJBQTRCLElBQUksSUFBSTtBQUFBLE1BQy9GO0FBRUEsWUFBTSxRQUFRO0FBQ2QsaUJBQVcsUUFBUSxhQUFhO0FBQzlCLFlBQUksVUFBVTtBQUNkLGlCQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixnQkFBTSxRQUFTLElBQUksUUFBUyxLQUFLLEtBQUs7QUFDdEMsZ0JBQU0sSUFBSSxTQUFTLEtBQUssUUFBUSxJQUFJLG9CQUFvQixPQUFPLEtBQUssS0FBSztBQUN6RSxnQkFBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSTtBQUNqQyxnQkFBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSTtBQUNqQyxjQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsY0FDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQ3RCO0FBQ0EsWUFBSSxVQUFVO0FBQ2QsWUFBSSxZQUFZLEtBQUs7QUFDckIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjLEtBQUs7QUFDdkIsWUFBSSxZQUFZLEtBQUssTUFBTSxPQUFPLElBQUksa0JBQWtCO0FBQ3hELFlBQUksT0FBTztBQUFBLE1BQ2I7QUFHQSxZQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLElBQUksV0FBVyxDQUFDO0FBQ3pELFVBQUksSUFBSSxrQkFBa0IsTUFBTTtBQUM5QixjQUFNLFlBQVksS0FBSyxJQUFJLE9BQU8sSUFBSSxrQkFBa0IsT0FBTyxHQUFHO0FBQ2xFLGlCQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxnQkFBTSxRQUFRLElBQUksYUFBYyxJQUFJLE9BQU8sWUFBYSxLQUFLLEtBQUs7QUFDbEUsZ0JBQU0sVUFBVSxTQUFTO0FBQ3pCLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQ2xDLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQ2xDLGdCQUFNLEtBQUssVUFBVSxRQUFRLFlBQVk7QUFFekMsY0FBSSxLQUFLO0FBQ1QsY0FBSSxVQUFVLElBQUksRUFBRTtBQUNwQixjQUFJLE9BQU8sQ0FBQyxJQUFJLE9BQU8sTUFBTSxDQUFDO0FBQzlCLGNBQUksY0FBYyxzQkFBc0IsU0FBUztBQUNqRCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLElBQUksR0FBRyxFQUFFLEdBQUcsS0FBSyxLQUFLLEtBQUssSUFBSTtBQUNsRCxjQUFJLE9BQU87QUFDWCxjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksR0FBRyxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDeEQsY0FBSSxPQUFPO0FBQ1gsY0FBSSxRQUFRO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxRQUFRLEtBQUs7QUFDN0MsY0FBTSxJQUFJLElBQUksVUFBVSxDQUFDO0FBQ3pCLGNBQU0sVUFBVSxJQUFJLG9CQUFvQixFQUFFLE9BQU8sRUFBRSxVQUFVO0FBQzdELGNBQU0sSUFBSSxTQUFTLEVBQUUsYUFBYTtBQUNsQyxjQUFNLElBQUksS0FBSyxLQUFLLElBQUksRUFBRSxLQUFLLElBQUk7QUFDbkMsY0FBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBRW5DLGNBQU0sYUFBYSxFQUFFLFNBQVMsUUFBUyxJQUFJLE9BQU8sUUFBUSxNQUFPLFVBQVUsRUFBRSxTQUFTLElBQUksT0FBTztBQUNqRyxjQUFNLFFBQVEsU0FBUyxFQUFFLGFBQWEsSUFBSSxvQkFBb0IsWUFBWSxFQUFFLFVBQVU7QUFDdEYsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLFVBQVUsSUFBSTtBQUN2QyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksVUFBVSxJQUFJO0FBR3ZDLGNBQU0sU0FBUyxFQUFFLFNBQVM7QUFDMUIsY0FBTSxRQUFRLEVBQUUsU0FBUyxFQUFFLFNBQVMsSUFBSSxPQUFPO0FBQy9DLFlBQUksY0FBYyxTQUNkLHNCQUFzQixLQUFLLE1BQzNCLHNCQUFzQixRQUFRLElBQUk7QUFDdEMsWUFBSSxZQUFZLEVBQUUsUUFBUSxTQUFTO0FBQ25DLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFHQSxZQUFNLE9BQU8sU0FBUztBQUN0QixZQUFNLFVBQVUsSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUk7QUFDaEUsY0FBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxjQUFRLGFBQWEsTUFBTSxTQUFTO0FBQ3BDLGNBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsY0FBUSxhQUFhLEdBQUcsdUJBQXVCO0FBQy9DLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwQyxVQUFJLEtBQUs7QUFHVCxVQUFJLFNBQVMsZUFBZSxRQUFRLFNBQVMsVUFBVTtBQUNyRCxjQUFNLGVBQWUsU0FBUyxXQUFXLE9BQU8sU0FBUyxlQUFlO0FBQ3hFLGNBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sSUFBSSxXQUFXLENBQUM7QUFDakQsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjLHVCQUF1QixZQUFZO0FBQ3JELFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxpQkFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDM0IsZ0JBQU0sUUFBUSxJQUFJLFlBQWEsSUFBSSxJQUFLLEtBQUssS0FBSztBQUNsRCxnQkFBTSxJQUFJLFNBQVMsT0FBTyxJQUFJLG9CQUFvQixPQUFPLElBQUk7QUFDN0QsZ0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDbEMsZ0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDbEMsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN4QjtBQUNBLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWSxDQUFDLENBQUM7QUFHbEIsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLFFBQVEsSUFBSSxZQUFhLElBQUksSUFBSyxLQUFLLEtBQUs7QUFDbEQsZ0JBQU0sSUFBSSxTQUFTLE9BQU8sSUFBSSxvQkFBb0IsT0FBTyxJQUFJO0FBQzdELGNBQUksWUFBWSx1QkFBdUIsWUFBWTtBQUNuRCxjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzdFLGNBQUksS0FBSztBQUFBLFFBQ1g7QUFDQSxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsVUFBSSxJQUFJLE9BQU8sUUFBUTtBQUNyQixjQUFNLElBQUksSUFBSSxPQUFPO0FBQ3JCLGNBQU0sUUFBUSxVQUFVLE9BQU8sSUFBSTtBQUNuQyxjQUFNLFFBQVEsSUFBSSxNQUFNLElBQUk7QUFDNUIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjLHNCQUFzQixPQUFPLElBQUk7QUFDbkQsWUFBSSxZQUFZLEtBQUssSUFBSSxJQUFJO0FBQzdCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksT0FBTyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3JDLFlBQUksT0FBTztBQUVYLFlBQUksY0FBYyxzQkFBc0IsT0FBTyxJQUFJO0FBQ25ELFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLFFBQVEsSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDekQsWUFBSSxPQUFPO0FBQ1gsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksSUFBSSxTQUFTLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM3QyxVQUFJLE9BQU87QUFFWCxVQUFJLFFBQVE7QUFHWixVQUFJLFNBQVMsZUFBZSxNQUFNO0FBQ2hDLFlBQUksVUFBVTtBQUNkLFlBQUk7QUFBQSxVQUNGO0FBQUEsVUFDQTtBQUFBLFVBQ0EsU0FBUztBQUFBLFVBQ1QsQ0FBQyxLQUFLLEtBQUs7QUFBQSxVQUNYLENBQUMsS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksU0FBUztBQUFBLFFBQ3hDO0FBQ0EsWUFBSSxjQUFjLFNBQVMsV0FBVyxZQUFZO0FBQ2xELFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsVUFBSSxhQUFhO0FBQ2YsY0FBTSxXQUFXLFNBQVM7QUFDMUIsWUFBSSxPQUFPLE9BQU8sV0FBVyxLQUFLLEVBQUU7QUFDcEMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWTtBQUNoQixZQUFJO0FBQUEsVUFDRixXQUNJLGlCQUFjLFNBQVMsaUJBQWlCLElBQUksT0FBTyxTQUFTLGFBQWEsS0FBSyxRQUFRLEtBQ3RGLCtCQUE0QixTQUFTLGlCQUFpQixJQUFJLE9BQU8sU0FBUyxhQUFhLEtBQUssY0FBYztBQUFBLFVBQzlHO0FBQUEsVUFDQSxLQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxxQkFDTixLQUNBLEtBQ0EsVUFDQSxHQUNBLEdBQ0EsR0FDQSxHQUNNO0FBQ04sVUFBSSxLQUFLO0FBR1QsWUFBTSxJQUFJO0FBQ1YsVUFBSSxVQUFVO0FBQ2QsVUFBSSxVQUFVLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUMzQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYyxTQUFTLFdBQVcsNkJBQTZCO0FBQ25FLFVBQUksT0FBTztBQUVYLFVBQUksS0FBSztBQUNULFVBQUksVUFBVTtBQUNkLFVBQUksVUFBVSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQy9DLFVBQUksS0FBSztBQUdULFlBQU0sV0FBVztBQUNqQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLGVBQVMsS0FBSyxJQUFJLFVBQVUsS0FBSyxJQUFJLEdBQUcsTUFBTSxVQUFVO0FBQ3RELFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxJQUFJLENBQUM7QUFDaEIsWUFBSSxPQUFPLElBQUksSUFBSSxDQUFDO0FBQ3BCLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFDQSxlQUFTLEtBQUssSUFBSSxVQUFVLEtBQUssSUFBSSxHQUFHLE1BQU0sVUFBVTtBQUN0RCxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sR0FBRyxFQUFFO0FBQ2hCLFlBQUksT0FBTyxJQUFJLEdBQUcsRUFBRTtBQUNwQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBRUEsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQy9CLFlBQU0sU0FBUyxJQUFJO0FBQ25CLFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFHL0IsVUFBSSxPQUFPLE9BQU8sVUFBVSxLQUFLLEVBQUU7QUFDbkMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsU0FBUyxpQkFBaUIsc0NBQXNDLElBQUksSUFBSSxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBRTVHLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSTtBQUFBLFFBQ0YsU0FBUyxNQUFNLFNBQVMsYUFBYSxRQUFRLENBQUMsQ0FBQyxLQUFLLE1BQU0sU0FBUyxhQUFhLFFBQVEsQ0FBQyxDQUFDLFFBQVEsU0FBUyxjQUFjO0FBQUEsUUFDekgsSUFBSSxJQUFJO0FBQUEsUUFDUixLQUFLLFVBQVUsS0FBSztBQUFBLE1BQ3RCO0FBR0EsWUFBTSxXQUFXLElBQUksVUFBVTtBQUMvQixZQUFNLFNBQVMsSUFBSSxVQUFVO0FBQzdCLFlBQU0sU0FBUyxTQUFTO0FBQ3hCLFlBQU0sVUFBVSxXQUFXLFNBQVM7QUFDcEMsWUFBTSxRQUFRLFNBQVMsU0FBUztBQUdoQyxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxTQUFTLEdBQUc7QUFDM0MsWUFBTSxRQUFRLEtBQUssSUFBSSxTQUFTO0FBQ2hDLFlBQU0sUUFBUSxXQUFXO0FBQ3pCLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxTQUFTLEVBQUU7QUFHdEMsWUFBTSxXQUFXLElBQUksT0FBTyxXQUFXO0FBQ3ZDLFlBQU0sTUFBTSxTQUFTLE9BQU8sV0FBVztBQUN2QyxZQUFNLFlBQVksUUFBUSxRQUFRO0FBRWxDLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxPQUFPLFNBQVM7QUFDM0IsVUFBSSxpQkFBaUIsUUFBUSxRQUFRLEtBQUssWUFBWSxNQUFNLEdBQUcsUUFBUSxPQUFPLFNBQVM7QUFDdkYsVUFBSSxPQUFPLFFBQVEsT0FBTyxRQUFRLEtBQUs7QUFDdkMsVUFBSSxPQUFPLE9BQU8sUUFBUSxLQUFLO0FBQy9CLFVBQUksVUFBVTtBQUVkLFlBQU0sWUFBWSxJQUFJLHFCQUFxQixPQUFPLE9BQU8sUUFBUSxPQUFPLEtBQUs7QUFDN0UsZ0JBQVUsYUFBYSxHQUFHLHdCQUF3QjtBQUNsRCxnQkFBVSxhQUFhLE1BQU0sMEJBQTBCO0FBQ3ZELGdCQUFVLGFBQWEsS0FBSywwQkFBMEI7QUFDdEQsZ0JBQVUsYUFBYSxNQUFNLDBCQUEwQjtBQUN2RCxnQkFBVSxhQUFhLEdBQUcsd0JBQXdCO0FBQ2xELFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFHVCxZQUFNLFdBQVc7QUFDakIsZUFBUyxJQUFJLEdBQUcsSUFBSSxVQUFVLEtBQUs7QUFDakMsY0FBTSxPQUFPLElBQUk7QUFDakIsY0FBTSxRQUFRLFFBQVEsUUFBUTtBQUM5QixjQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksT0FBTyxJQUFJLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxtQkFBbUI7QUFDOUUsY0FBTSxLQUFLLE9BQU8sT0FBTztBQUN6QixjQUFNLFFBQVEsWUFBWSxPQUFPLElBQUksSUFBSTtBQUN6QyxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sUUFBUSxRQUFRLFFBQVEsQ0FBQztBQUNwQyxZQUFJLE9BQU8sUUFBUSxTQUFTLEtBQUssUUFBUSxRQUFRLENBQUM7QUFDbEQsWUFBSSxjQUFlLE1BQU0sS0FBSyxNQUFNLElBQ2hDLDZCQUNBO0FBQ0osWUFBSSxZQUFhLE1BQU0sS0FBSyxNQUFNLElBQUssSUFBSTtBQUMzQyxZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE9BQU8sU0FBUztBQUMzQixVQUFJLGlCQUFpQixRQUFRLFFBQVEsS0FBSyxZQUFZLE1BQU0sR0FBRyxRQUFRLE9BQU8sU0FBUztBQUN2RixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE9BQU8sS0FBSztBQUN2QixVQUFJLE9BQU8sT0FBTyxRQUFRLEtBQUs7QUFDL0IsVUFBSSxPQUFPLFFBQVEsT0FBTyxRQUFRLEtBQUs7QUFDdkMsVUFBSSxPQUFPLFFBQVEsT0FBTyxLQUFLO0FBQy9CLFVBQUksT0FBTztBQUdYLFlBQU0sYUFBYSxRQUFRO0FBQzNCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsU0FBUyxRQUFRLGNBQWMsS0FBSyxRQUFRLFFBQVEsR0FBRyxZQUFZLENBQUM7QUFHakYsWUFBTSxPQUFPLElBQUk7QUFDakIsWUFBTSxPQUFPLElBQUk7QUFDakIsWUFBTSxVQUFVLFVBQVUsUUFBUTtBQUNsQyxZQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksUUFBUSxJQUFJLEtBQUssT0FBTyxJQUFJLGtCQUFrQjtBQUc1RSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxNQUFNLE9BQU87QUFDeEIsVUFBSSxPQUFPLE9BQU8sTUFBTSxPQUFPO0FBQy9CLFVBQUksT0FBTztBQUdYLFVBQUksU0FBUyxhQUFhO0FBQ3hCLFlBQUksS0FBSztBQUNULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsWUFBSSxVQUFVO0FBQ2QsaUJBQVMsSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLO0FBQzVCLGdCQUFNLElBQUksSUFBSTtBQUNkLGdCQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUs7QUFDNUIsZ0JBQU0sTUFBTSxLQUFLLElBQUksU0FBUyxlQUFlLFFBQVEsSUFBSSxVQUFVO0FBQ25FLGdCQUFNLEtBQUssT0FBTyxJQUFJO0FBQ3RCLGdCQUFNLEtBQUssVUFBVSxNQUFNLEtBQUssSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUNwRCxjQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsY0FDekIsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLFFBQ3hCO0FBQ0EsWUFBSSxPQUFPO0FBQ1gsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFVBQUksS0FBSztBQUNULFVBQUksY0FBYyxTQUFTLFdBQVcsWUFBWTtBQUNsRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjLFNBQVMsV0FBVyw0QkFBNEI7QUFDbEUsVUFBSSxhQUFhO0FBQ2pCLFVBQUksVUFBVTtBQUNkLFlBQU0sVUFBVTtBQUNoQixlQUFTLElBQUksR0FBRyxLQUFLLFNBQVMsS0FBSztBQUNqQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sUUFBUSxJQUFJLEtBQUssS0FBSztBQUM1QixjQUFNLFVBQVUsSUFBSSxvQkFBb0IsT0FBTyxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLFNBQVM7QUFDeEYsY0FBTSxLQUFLLE9BQU8sSUFBSTtBQUN0QixjQUFNLEtBQUssVUFBVSxTQUFTO0FBQzlCLFlBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxZQUN6QixLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsTUFDeEI7QUFDQSxVQUFJLE9BQU87QUFDWCxVQUFJLFFBQVE7QUFHWixVQUFJLENBQUMsU0FBUztBQUNaLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLFNBQU0sTUFBTSxVQUFVLFFBQVEsQ0FBQztBQUM1QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLCtDQUF5QyxLQUFLLE1BQU0sU0FBUyxZQUFZLEdBQUcsQ0FBQyxLQUFLLE9BQU8sT0FBTyxLQUFLLFVBQVUsUUFBUSxDQUFDO0FBQ3JJLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsV0FBUSxPQUFPLE1BQU0sVUFBVSxRQUFRLENBQUM7QUFBQSxNQUN2RDtBQUVBLFVBQUksUUFBUTtBQUNaLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxFQUNGOzs7QUN0a0JBLFdBQVMsTUFBTSxHQUFXLEtBQWEsS0FBcUI7QUFDMUQsV0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxDQUFDLENBQUM7QUFBQSxFQUN2QztBQUVPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2pCLFNBQW9CLEVBQUUsVUFBVSxJQUFJLE9BQU8sSUFBSSxXQUFXLEdBQUc7QUFBQSxJQUM3RCxPQUFPO0FBQUEsSUFDUCxZQUFZO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixZQUE2QixDQUFDO0FBQUEsSUFDOUIsU0FBcUIsRUFBRSxRQUFRLE9BQU8sVUFBVSxHQUFHLE9BQU8sR0FBRyxZQUFZLEVBQUU7QUFBQTtBQUFBLElBRzNFLGNBQWM7QUFBQSxJQUNkLFlBQVk7QUFBQSxJQUNaLGtCQUFrQjtBQUFBLElBQ2xCLG1CQUFtQjtBQUFBLElBQ25CLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUViLGtCQUEwQztBQUFBLElBQzFDLFlBQVk7QUFBQSxJQUNaLGlCQUFtRDtBQUFBLElBRTNELFlBQVksZ0JBQWdCLEtBQUs7QUFDL0IsV0FBSyxjQUFjLGFBQWE7QUFBQSxJQUNsQztBQUFBLElBRVEsY0FBYyxPQUFxQjtBQUN6QyxXQUFLLFlBQVksQ0FBQztBQUVsQixVQUFJLE9BQU87QUFDWCxZQUFNLE9BQU8sTUFBTTtBQUNqQixlQUFRLE9BQU8sVUFBVSxlQUFnQjtBQUN6QyxlQUFPLE9BQU87QUFBQSxNQUNoQjtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sUUFBUSxLQUFLO0FBQ25CLFlBQUksT0FBTztBQUNYLFlBQUksYUFBYTtBQUNqQixZQUFJLFNBQVM7QUFDYixZQUFJLE9BQU87QUFFWCxZQUFJLFFBQVEsTUFBTTtBQUVoQixpQkFBTztBQUNQLHVCQUFhLE9BQU8sS0FBSyxJQUFJO0FBQzdCLG1CQUFTO0FBQ1QsaUJBQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxRQUN4QixXQUFXLFFBQVEsS0FBTTtBQUV2QixpQkFBTztBQUNQLHVCQUFhLE9BQU8sS0FBSyxJQUFJO0FBQzdCLG1CQUFTLE9BQU8sS0FBSyxJQUFJO0FBQ3pCLGlCQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsUUFDeEIsV0FBVyxRQUFRLE1BQU07QUFFdkIsaUJBQU87QUFDUCx1QkFBYSxPQUFPLEtBQUssSUFBSTtBQUM3QixtQkFBUyxPQUFPLEtBQUssSUFBSTtBQUN6QixpQkFBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQ3hCLFdBQVcsUUFBUSxNQUFNO0FBRXZCLGlCQUFPO0FBQ1AsdUJBQWEsT0FBTyxLQUFLLElBQUk7QUFDN0IsbUJBQVMsT0FBTyxLQUFLLElBQUk7QUFDekIsaUJBQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxRQUN4QixPQUFPO0FBRUwsaUJBQU87QUFDUCx1QkFBYSxPQUFPLEtBQUssSUFBSTtBQUM3QixtQkFBUyxPQUFPLEtBQUssSUFBSTtBQUN6QixpQkFBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQ3hCO0FBRUEsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUMxQjtBQUFBLFVBQ0E7QUFBQSxVQUNBLGFBQWEsT0FBTyxLQUFLLElBQUk7QUFBQSxVQUM3QjtBQUFBLFVBQ0E7QUFBQSxVQUNBLE9BQU8sT0FBTyxLQUFLLElBQUk7QUFBQSxRQUN6QixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQVUsV0FBbUMsV0FBMEI7QUFDNUUsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZUFBZTtBQUNwQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLFVBQVUsSUFBbUM7QUFDbEQsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sVUFBVSxNQUFnQztBQUMvQyxVQUFJLE9BQU8sS0FBSyxhQUFhLFlBQVksT0FBTyxTQUFTLEtBQUssUUFBUSxHQUFHO0FBQ3ZFLGFBQUssT0FBTyxXQUFXLE1BQU0sS0FBSyxVQUFVLElBQUksR0FBRztBQUFBLE1BQ3JEO0FBQ0EsVUFBSSxPQUFPLEtBQUssVUFBVSxZQUFZLE9BQU8sU0FBUyxLQUFLLEtBQUssR0FBRztBQUNqRSxhQUFLLE9BQU8sUUFBUSxNQUFNLEtBQUssT0FBTyxJQUFJLEdBQUc7QUFBQSxNQUMvQztBQUNBLFVBQUksT0FBTyxLQUFLLGNBQWMsWUFBWSxPQUFPLFNBQVMsS0FBSyxTQUFTLEdBQUc7QUFDekUsYUFBSyxPQUFPLFlBQVksTUFBTSxLQUFLLFdBQVcsSUFBSSxHQUFHO0FBQUEsTUFDdkQ7QUFBQSxJQUNGO0FBQUEsSUFFTyxjQUFjLE9BQXFCO0FBQ3hDLFdBQUssU0FBUztBQUFBLFFBQ1osUUFBUTtBQUFBLFFBQ1IsVUFBVTtBQUFBLFFBQ1Y7QUFBQSxRQUNBLFlBQVksS0FBSztBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBd0I7QUFDN0IsWUFBTSxFQUFFLFVBQVUsT0FBTyxVQUFVLElBQUksS0FBSztBQUc1QyxZQUFNLGVBQWUsUUFBUyxRQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsSUFBSyxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQ2hGLFlBQU0saUJBQWlCLEtBQUssTUFBTyxRQUFRLEtBQU0sS0FBSyxJQUFJLEdBQUcsU0FBUyxJQUFJLEVBQUU7QUFDNUUsWUFBTSxjQUFjLFFBQVMsWUFBWSxLQUFLLElBQUksSUFBSSxRQUFRLElBQUssT0FBUSxRQUFRLENBQUMsQ0FBQztBQUlyRixZQUFNLFVBQVU7QUFBQSxRQUNkLE9BQU8sUUFBUSxXQUFXLFFBQVEsUUFBUSxRQUFRO0FBQUEsUUFDbEQ7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUVBLFlBQU0sYUFBYSxNQUFNLEtBQUssTUFBTSxPQUFPLEdBQUcsR0FBRyxDQUFDO0FBQ2xELFlBQU0sY0FBYyxLQUFLLElBQUksVUFBVSxVQUFVO0FBR2pELFlBQU0sY0FBYyxLQUFLLElBQUksUUFBUSxRQUFRO0FBQzdDLFlBQU0sZUFBZSxNQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsY0FBYyxFQUFFLElBQUksSUFBSSxHQUFHLENBQUM7QUFHdkUsWUFBTSxtQkFBbUIsTUFBTSxLQUFLLGFBQWEsS0FBSyxJQUFJLEVBQUU7QUFDNUQsWUFBTSxXQUFXLEtBQUssSUFBSSxZQUFZLGdCQUFnQjtBQUN0RCxZQUFNLFlBQVksTUFBTSxJQUFJLEtBQUssSUFBSSxHQUFHLFdBQVcsRUFBRSxJQUFJLElBQUksR0FBRyxDQUFDO0FBRWpFLFlBQU0sYUFBYTtBQUFBLFNBQ2YsUUFBUSxZQUFZLE9BQU8sTUFBTSxLQUFNO0FBQUEsUUFDekM7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUdBLFlBQU0sVUFBVSxPQUFPLFlBQVksUUFBUSxNQUFNLE1BQU0sSUFBSSxHQUFHLENBQUM7QUFFL0QsWUFBTSxjQUFjLE1BQU0sSUFBSSxjQUFjLEtBQUssR0FBRyxDQUFDO0FBQ3JELFlBQU0sWUFBWTtBQUFBLFFBQ2hCLGNBQWMsTUFBTSxlQUFlLE9BQU8sWUFBWSxPQUFPLGFBQWEsT0FBTyxVQUFVO0FBQUEsUUFDM0Y7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUVBLFlBQU0sZ0JBQWdCLFVBQVUsUUFBUSxZQUFZLE9BQU8sSUFBSTtBQUMvRCxZQUFNLFlBQVksT0FBTyxPQUFPLFFBQVEsY0FBYyxJQUFJLFVBQVUsTUFBTSxPQUFPLElBQUk7QUFFckYsVUFBSSxhQUFhO0FBQ2pCLFVBQUksY0FBNkI7QUFDakMsVUFBSSxPQUFPO0FBRVgsVUFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLGlCQUFpQjtBQUMzQyxjQUFNLElBQUksS0FBSztBQUNmLHNCQUFjLEVBQUU7QUFDaEIsY0FBTSxRQUFRLEtBQUssSUFBSSxXQUFXLEVBQUUsYUFBYSxRQUFRLElBQUksRUFBRSxVQUFVO0FBQ3pFLGNBQU0sU0FBUyxLQUFLLElBQUksUUFBUSxFQUFFLGFBQWEsS0FBSyxJQUFJLEVBQUUsVUFBVTtBQUNwRSxjQUFNLFFBQVEsS0FBSyxJQUFJLFlBQVksRUFBRSxhQUFhLFNBQVMsSUFBSSxFQUFFLFVBQVU7QUFFM0UsY0FBTSxZQUFZLEtBQUssTUFBTSxRQUFRLFFBQVEsU0FBUyxTQUFTLFFBQVEsU0FBUyxDQUFDO0FBQ2pGLGNBQU0sYUFBYSxNQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsWUFBWSxJQUFJLElBQUksTUFBTSxHQUFHLENBQUM7QUFDdkUsY0FBTSxZQUFZLGtCQUFrQixjQUFjLElBQUksTUFBTSxJQUFJLEtBQUssSUFBSSxVQUFVLFdBQVcsSUFBSSxNQUFNLEdBQUcsSUFBSTtBQUMvRyxxQkFBYSxNQUFNLGFBQWEsT0FBTyxZQUFZLE1BQU0sR0FBRyxDQUFDO0FBRzdELFlBQUksS0FBSyxVQUFVO0FBQ2pCLGlCQUFPLFdBQVcsV0FBVztBQUFBLFFBQy9CLFdBQVcsY0FBYyxNQUFNO0FBQzdCLGlCQUFPLDhCQUF5QixXQUFXO0FBQUEsUUFDN0MsT0FBTztBQUNMLGdCQUFNLFFBQWtCLENBQUM7QUFDekIsY0FBSSxXQUFXLEVBQUUsYUFBYSxXQUFXLEVBQUUsVUFBVSxPQUFPLElBQUssT0FBTSxLQUFLLGlCQUFpQjtBQUFBLG1CQUNwRixXQUFXLEVBQUUsYUFBYSxXQUFXLEVBQUUsVUFBVSxPQUFPLElBQUssT0FBTSxLQUFLLGlCQUFpQjtBQUVsRyxjQUFJLFFBQVEsRUFBRSxhQUFhLFFBQVEsRUFBRSxVQUFVLFFBQVEsSUFBSyxPQUFNLEtBQUssYUFBYTtBQUFBLG1CQUMzRSxRQUFRLEVBQUUsYUFBYSxRQUFRLEVBQUUsVUFBVSxRQUFRLElBQUssT0FBTSxLQUFLLGFBQWE7QUFFekYsY0FBSSxZQUFZLEVBQUUsYUFBYSxZQUFZLEVBQUUsVUFBVSxZQUFZLElBQUssT0FBTSxLQUFLLGlCQUFpQjtBQUFBLG1CQUMzRixZQUFZLEVBQUUsYUFBYSxZQUFZLEVBQUUsVUFBVSxZQUFZLElBQUssT0FBTSxLQUFLLGlCQUFpQjtBQUV6RyxpQkFBTyxNQUFNLFNBQVMsSUFDbEIsUUFBUSxNQUFNLE1BQU0sR0FBRyxDQUFDLEVBQUUsS0FBSyxLQUFLLENBQUMsS0FDckMsK0JBQStCLFdBQVc7QUFBQSxRQUNoRDtBQUFBLE1BQ0YsV0FBVyxLQUFLLFdBQVc7QUFDekIsWUFBSSxpQkFBaUIsS0FBSyxhQUFhLEtBQU07QUFDM0MsaUJBQU8sVUFBVSxhQUFhO0FBQUEsUUFDaEMsV0FBVyxVQUFVLE1BQU07QUFDekIsaUJBQU87QUFBQSxRQUNULFdBQVcsYUFBYSxNQUFNO0FBQzVCLGlCQUFPO0FBQUEsUUFDVCxPQUFPO0FBQ0wsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUVBLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxjQUFjLEtBQUs7QUFBQSxRQUNuQixVQUFVLEtBQUs7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssSUFBWSxlQUFlLE1BQW9CO0FBQ3pELFlBQU0sU0FBUyxNQUFNLElBQUksR0FBRyxHQUFHO0FBQy9CLFdBQUssUUFBUTtBQUViLFlBQU0sV0FBVyxLQUFLLFFBQVE7QUFHOUIsWUFBTSxPQUFPLElBQUksS0FBSyxJQUFJLENBQUMsU0FBUyxHQUFHO0FBQ3ZDLFlBQU0sb0JBQW9CLFNBQVMsaUJBQWlCLElBQUksU0FBUyxnQkFBZ0IsU0FBUztBQUMxRixXQUFLLGdCQUFnQixvQkFBb0IsS0FBSyxlQUFlO0FBQzdELFdBQUssY0FBYyxTQUFTLFlBQVksS0FBSyxhQUFhO0FBQzFELFdBQUssb0JBQW9CLFNBQVMsWUFBWSxLQUFLLG1CQUFtQjtBQUN0RSxXQUFLLHFCQUFxQixTQUFTLGFBQWEsS0FBSyxvQkFBb0I7QUFHekUsWUFBTSxZQUFZLE9BQVEsS0FBSyxPQUFPLFdBQVcsTUFBTztBQUN4RCxXQUFLLGFBQWEsS0FBSyxZQUFZLFlBQVksV0FBVyxLQUFLLEtBQUs7QUFDcEUsWUFBTSxZQUFZLFlBQVksT0FBUSxLQUFLLE9BQU8sUUFBUSxNQUFPO0FBQ2pFLFdBQUssYUFBYSxLQUFLLFlBQVksWUFBWSxXQUFXLEtBQUssS0FBSztBQUdwRSxZQUFNLGNBQWMsS0FBSyxPQUFPLFFBQVE7QUFDeEMsWUFBTSxhQUFhLEtBQUssT0FBTyxXQUFXO0FBQzFDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxVQUFVLFFBQVEsS0FBSztBQUM5QyxjQUFNLElBQUksS0FBSyxVQUFVLENBQUM7QUFDMUIsWUFBSSxTQUFTLE9BQU8sYUFBYTtBQUNqQyxZQUFJLEVBQUUsU0FBUyxHQUFHO0FBQ2hCLG9CQUFVO0FBQUEsUUFDWixXQUFXLEVBQUUsU0FBUyxHQUFHO0FBQ3ZCLG9CQUFVLE9BQU8sY0FBYztBQUFBLFFBQ2pDLFdBQVcsRUFBRSxTQUFTLEdBQUc7QUFDdkIsb0JBQVUsT0FBTyxjQUFjO0FBQUEsUUFDakMsV0FBVyxFQUFFLFNBQVMsR0FBRztBQUV2QixvQkFBVSxRQUFRLElBQUksZUFBZTtBQUFBLFFBQ3ZDLE9BQU87QUFDTCxvQkFBVTtBQUFBLFFBQ1o7QUFDQSxVQUFFLFNBQVMsRUFBRSxRQUFRLFNBQVMsRUFBRSxjQUFjLFdBQVcsS0FBSyxLQUFLO0FBQUEsTUFDckU7QUFHQSxVQUFJLGNBQWM7QUFDaEIsY0FBTSxnQkFBZ0IsS0FBSyxZQUFZLE9BQU87QUFDOUMsY0FBTSxVQUFVLEtBQUssWUFDakIsU0FBUyxpQkFBaUIsS0FBSyxTQUFTLGFBQWEsZ0JBQ3JELFNBQVMsY0FBYztBQUUzQixZQUFJLFNBQVM7QUFDWCxjQUFJLENBQUMsS0FBSyxZQUFhLEtBQUssYUFBYSxLQUFLLGdCQUFnQixTQUFTLGVBQWdCO0FBQ3JGLGlCQUFLLGVBQWUsTUFBTSxLQUFLLGVBQWUsU0FBUyxNQUFNLEdBQUcsQ0FBQztBQUNqRSxnQkFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLG1CQUFLLFdBQVc7QUFDaEIsbUJBQUssY0FBYyxLQUFLLFlBQ3BCLFNBQVMsZ0JBQ1IsS0FBSyxpQkFBaUIsZUFBZSxTQUFTO0FBQ25ELG1CQUFLLGNBQWMsS0FBSyxXQUFXO0FBQ25DLGtCQUFJLEtBQUssZ0JBQWdCO0FBQ3ZCLHFCQUFLLGVBQWUsS0FBSyxXQUFXO0FBQUEsY0FDdEM7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssZUFBZSxNQUFNLEtBQUssZUFBZSxTQUFTLE1BQU0sR0FBRyxDQUFDO0FBQ2pFLGNBQUksS0FBSyxhQUFhLEtBQUssZUFBZSxLQUFLO0FBQzdDLGlCQUFLLFdBQVc7QUFBQSxVQUNsQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLE9BQU8sUUFBUTtBQUN0QixhQUFLLE9BQU8sWUFBWSxTQUFTO0FBQ2pDLFlBQUksS0FBSyxPQUFPLFlBQVksR0FBRztBQUM3QixlQUFLLE9BQU8sU0FBUztBQUNyQixlQUFLLE9BQU8sV0FBVztBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUVBLGVBQVMsZUFBZSxLQUFLO0FBQzdCLGVBQVMsV0FBVyxLQUFLO0FBQ3pCLGFBQU87QUFBQSxJQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFLTyxvQkFBb0IsT0FBZSxZQUE0QjtBQUVwRSxZQUFNLGNBQWMsS0FBSyxJQUFJLENBQUMsS0FBSyxLQUFLLGFBQWEsUUFBUSxNQUFNLENBQUMsQ0FBQztBQUNyRSxZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxXQUFXO0FBQ3hDLFlBQU0sUUFBUSxRQUFRLEtBQUs7QUFHM0IsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUs7QUFHL0IsWUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxDQUFDLENBQUM7QUFDdEMsWUFBTSxTQUFVLEtBQUssS0FBSyxJQUFLO0FBQy9CLFlBQU0sV0FBYSxRQUFRLFNBQVUsVUFBVSxTQUFVLFNBQVM7QUFFbEUsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxVQUFVLElBQUksSUFBSTtBQUV4RSxZQUFNLFdBQVcsYUFBYSxRQUFRLElBQUksTUFBTSxRQUFRLElBQUksTUFBTTtBQUVsRSxZQUFNLFdBQVcsT0FBTyxLQUFLLGtCQUFrQixRQUFRLE1BQU0sR0FBRyxDQUFDO0FBQ2pFLFlBQU0sVUFBVSxRQUFRLElBQUksV0FBVyxRQUFRLFlBQVksV0FBVztBQUN0RSxZQUFNLE9BQU8sS0FBSyxtQkFBbUIsT0FBTyxLQUFLLEtBQUssSUFBSSxPQUFPLFFBQVEsS0FBSyxPQUFPLEdBQUc7QUFFeEYsYUFBTyxJQUFJLEtBQUssWUFBWSxPQUFPLGVBQWUsVUFBVTtBQUFBLElBQzlEO0FBQUEsRUFDRjs7O0FDcFZPLE1BQU0sUUFBTixNQUFZO0FBQUEsSUFDVDtBQUFBLElBRUEsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUUxRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUM3RCxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDdkQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWxELGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDeEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxrQkFBa0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzVELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBRXRELGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3ZELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDckQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN4RCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFFaEQsZUFBeUIsQ0FBQztBQUFBLElBQzFCLGFBQXVCO0FBQUEsSUFDdkIsdUJBQXVCO0FBQUEsSUFFL0IsWUFBWSxXQUEyQjtBQUNyQyxXQUFLLEtBQUs7QUFDVixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsZUFBUyxlQUFlLG9CQUFvQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDN0UsYUFBSyxHQUFHLGdCQUFnQjtBQUFBLE1BQzFCLENBQUM7QUFDRCxlQUFTLGVBQWUsbUJBQW1CLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM1RSxhQUFLLEdBQUcsZUFBZTtBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxjQUFNLElBQUksT0FBTyxLQUFLLFdBQVcsS0FBSztBQUN0QyxhQUFLLFFBQVEsY0FBYyxHQUFHLENBQUM7QUFDL0IsYUFBSyxHQUFHLGVBQWUsRUFBRSxVQUFVLEVBQUUsQ0FBQztBQUFBLE1BQ3hDLENBQUM7QUFDRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxjQUFNLElBQUksT0FBTyxLQUFLLFlBQVksS0FBSztBQUN2QyxhQUFLLFNBQVMsY0FBYyxHQUFHLENBQUM7QUFDaEMsYUFBSyxHQUFHLGVBQWUsRUFBRSxPQUFPLEVBQUUsQ0FBQztBQUFBLE1BQ3JDLENBQUM7QUFDRCxXQUFLLGdCQUFnQixpQkFBaUIsU0FBUyxNQUFNO0FBQ25ELGNBQU0sSUFBSSxPQUFPLEtBQUssZ0JBQWdCLEtBQUs7QUFDM0MsYUFBSyxhQUFhLGNBQWMsR0FBRyxDQUFDO0FBQ3BDLGFBQUssR0FBRyxlQUFlLEVBQUUsV0FBVyxFQUFFLENBQUM7QUFBQSxNQUN6QyxDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxHQUFHLGFBQWEsT0FBTztBQUFBLE1BQzlCLENBQUM7QUFDRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLEdBQUcsWUFBWTtBQUNwQixhQUFLLEdBQUcsYUFBYSxLQUFLO0FBQUEsTUFDNUIsQ0FBQztBQUNELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssR0FBRyxZQUFZO0FBQ3BCLGFBQUssR0FBRyxhQUFhLE1BQU07QUFBQSxNQUM3QixDQUFDO0FBRUQsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBQ0QsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQUEsTUFDcEIsQ0FBQztBQUNELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssR0FBRyxhQUFhO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbEQsWUFBSSxFQUFFLFdBQVcsS0FBSyxlQUFlO0FBQ25DLGVBQUssV0FBVztBQUFBLFFBQ2xCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sVUFBVSxTQUF3QjtBQUN2QyxXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxPQUFPO0FBQ3JELFdBQUssT0FBTyxVQUFVLE9BQU8sVUFBVSxPQUFPO0FBQUEsSUFDaEQ7QUFBQSxJQUVPLFlBQVksT0FBc0I7QUFDdkMsV0FBSyxRQUFRLGNBQWMsUUFBUSxjQUFPO0FBQUEsSUFDNUM7QUFBQSxJQUVPLFlBQVksTUFBc0I7QUFDdkMsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLFNBQVMsT0FBTztBQUM3RCxXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsU0FBUyxLQUFLO0FBQ3pELFdBQUssWUFBWSxVQUFVLE9BQU8sVUFBVSxTQUFTLE1BQU07QUFBQSxJQUM3RDtBQUFBLElBRU8sWUFBWSxRQUF5QjtBQUMxQyxXQUFLLFdBQVcsUUFBUSxPQUFPLEtBQUssTUFBTSxPQUFPLFFBQVEsQ0FBQztBQUMxRCxXQUFLLFlBQVksUUFBUSxPQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssQ0FBQztBQUN4RCxXQUFLLGdCQUFnQixRQUFRLE9BQU8sS0FBSyxNQUFNLE9BQU8sU0FBUyxDQUFDO0FBQ2hFLFdBQUssUUFBUSxjQUFjLEdBQUcsS0FBSyxNQUFNLE9BQU8sUUFBUSxDQUFDO0FBQ3pELFdBQUssU0FBUyxjQUFjLEdBQUcsS0FBSyxNQUFNLE9BQU8sS0FBSyxDQUFDO0FBQ3ZELFdBQUssYUFBYSxjQUFjLEdBQUcsS0FBSyxNQUFNLE9BQU8sU0FBUyxDQUFDO0FBQUEsSUFDakU7QUFBQSxJQUVPLG9CQUFvQixNQUFnQixnQkFBd0IsY0FBOEI7QUFDL0YsV0FBSyxhQUFhO0FBQ2xCLFdBQUssdUJBQXVCO0FBQzVCLFdBQUssZUFBZTtBQUVwQixVQUFJLFNBQVMsV0FBVztBQUN0QixhQUFLLFVBQVUsY0FBYztBQUM3QixhQUFLLGdCQUFnQixjQUFjO0FBQUEsTUFDckMsT0FBTztBQUNMLGNBQU0sSUFBSSxXQUFXLGNBQWMsS0FBSyxXQUFXLENBQUM7QUFDcEQsYUFBSyxVQUFVLGNBQWMsYUFBYSxFQUFFLFFBQVEsQ0FBQyxNQUFNLFdBQVcsTUFBTSxTQUFNLEVBQUUsZUFBZTtBQUNuRyxhQUFLLGdCQUFnQixjQUFjLEVBQUU7QUFBQSxNQUN2QztBQUVBLFdBQUssV0FBVyxjQUFjLEdBQUcsYUFBYSxNQUFNLElBQUksV0FBVyxNQUFNO0FBQ3pFLFdBQUssb0JBQW9CO0FBQUEsSUFDM0I7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxXQUFLLGNBQWMsWUFBWTtBQUMvQixpQkFBVyxLQUFLLFlBQVk7QUFDMUIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLEtBQUssZUFBZSxjQUFjLEtBQUsseUJBQXlCLEVBQUUsT0FBTztBQUMzRSxjQUFJLFVBQVUsSUFBSSxRQUFRO0FBQUEsUUFDNUI7QUFDQSxZQUFJLEtBQUssYUFBYSxTQUFTLEVBQUUsRUFBRSxHQUFHO0FBQ3BDLGNBQUksVUFBVSxJQUFJLE1BQU07QUFBQSxRQUMxQjtBQUNBLFlBQUksY0FBYyxFQUFFO0FBQ3BCLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLEdBQUcsWUFBWTtBQUNwQixlQUFLLEdBQUcsa0JBQWtCLEVBQUUsS0FBSztBQUFBLFFBQ25DLENBQUM7QUFDRCxhQUFLLGNBQWMsWUFBWSxHQUFHO0FBQUEsTUFDcEM7QUFFQSxZQUFNLEtBQUssU0FBUyxjQUFjLFFBQVE7QUFDMUMsU0FBRyxPQUFPO0FBQ1YsU0FBRyxZQUFZLFNBQVMsS0FBSyxlQUFlLFlBQVksWUFBWSxFQUFFO0FBQ3RFLFNBQUcsY0FBYztBQUNqQixTQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDakMsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxHQUFHLGdCQUFnQjtBQUFBLE1BQzFCLENBQUM7QUFDRCxXQUFLLGNBQWMsWUFBWSxFQUFFO0FBQUEsSUFDbkM7QUFBQSxJQUVPLGdCQUFnQixVQUE4QjtBQUNuRCxZQUFNLFlBQ0osU0FBUyxpQkFBaUIsSUFDdEIsU0FBUyxTQUFTLGFBQWEsV0FDL0I7QUFDTixXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsU0FBUyxZQUFZLFNBQVMsZUFBZSxHQUFHO0FBRTNGLFlBQU0sTUFBTSxLQUFLLE9BQU8sU0FBUyxlQUFlLE9BQU8sU0FBUyxlQUFlLFNBQVMsYUFBYSxRQUFRLEdBQUc7QUFDaEgsV0FBSyxXQUFXLGNBQWMsU0FBUyxXQUFXLFdBQVcsR0FBRyxHQUFHO0FBQ25FLFdBQUssYUFBYSxNQUFNLFFBQVEsR0FBRyxTQUFTLFdBQVcsTUFBTSxHQUFHO0FBRWhFLFdBQUssUUFBUSxjQUFjLFNBQVM7QUFDcEMsV0FBSyxRQUFRLFVBQVUsT0FBTyxXQUFXLFNBQVMsWUFBWSxTQUFTLGNBQWMsSUFBSTtBQUFBLElBQzNGO0FBQUEsSUFFTyxnQkFBOEU7QUFDbkYsWUFBTSxVQUFVLEtBQUssT0FBTyxzQkFBc0I7QUFDbEQsWUFBTSxVQUFVLEtBQUssZUFBZSxzQkFBc0I7QUFDMUQsYUFBTztBQUFBLFFBQ0wsS0FBSyxRQUFRLFNBQVMsSUFBSSxRQUFRLFNBQVM7QUFBQSxRQUMzQyxRQUFRLFFBQVEsU0FBUyxJQUFJLE9BQU8sY0FBYyxRQUFRLE1BQU07QUFBQSxRQUNoRSxNQUFNO0FBQUEsUUFDTixPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUVPLGNBQXVCO0FBQzVCLGFBQU8sQ0FBQyxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVE7QUFBQSxJQUN4RDtBQUFBLElBRU8sYUFBbUI7QUFDeEIsV0FBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLFVBQUksS0FBSyxhQUFhLFVBQVUsU0FBUyxRQUFRLEdBQUc7QUFDbEQsYUFBSyxPQUFPLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDdkM7QUFDQSxXQUFLLEdBQUcsY0FBYyxLQUFLO0FBQUEsSUFDN0I7QUFBQSxJQUVRLFVBQVUsTUFBb0I7QUFDcEMsV0FBSyxVQUFVLFlBQVk7QUFDM0IsV0FBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQzVDLFdBQUssT0FBTyxVQUFVLElBQUksUUFBUTtBQUNsQyxXQUFLLEdBQUcsY0FBYyxJQUFJO0FBQUEsSUFDNUI7QUFBQSxJQUVPLGFBQWEsWUFBWSxHQUFTO0FBQ3ZDLFlBQU0sT0FBTyxlQUFlLFNBQVMsS0FBSyxlQUFlLENBQUM7QUFDMUQsWUFBTSxPQUFPLGVBQWU7QUFBQSxRQUMxQixDQUFDLEdBQUcsUUFBUSx3QkFBd0IsUUFBUSxZQUFZLFlBQVksRUFBRTtBQUFBLE1BQ3hFLEVBQUUsS0FBSyxFQUFFO0FBRVQsWUFBTSxTQUFTLGNBQWMsZUFBZSxTQUFTO0FBQ3JELFdBQUssVUFBVTtBQUFBLGtDQUNlLEtBQUssTUFBTTtBQUFBLGdDQUNiLEtBQUssS0FBSztBQUFBLDhCQUNaLEtBQUssSUFBSTtBQUFBO0FBQUEsa0JBRXJCLEtBQUssWUFBWSxjQUFjLEtBQUssV0FBVztBQUFBO0FBQUE7QUFBQSxpQ0FHaEMsSUFBSTtBQUFBO0FBQUE7QUFBQSxZQUd6QixZQUFZLElBQUksdUZBQXVGLEVBQUU7QUFBQSwrRUFDdEMsU0FBUyxxQkFBcUIsTUFBTTtBQUFBO0FBQUE7QUFBQSxLQUc5RztBQUVELGVBQVMsZUFBZSxVQUFVLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRSxhQUFLLEdBQUcsWUFBWTtBQUNwQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxHQUFHLG1CQUFtQjtBQUFBLE1BQzdCLENBQUM7QUFDRCxlQUFTLGVBQWUsVUFBVSxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxhQUFhLFlBQVksQ0FBQztBQUFBLE1BQ2pDLENBQUM7QUFDRCxlQUFTLGVBQWUsVUFBVSxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsYUFBSyxHQUFHLFlBQVk7QUFDcEIsWUFBSSxRQUFRO0FBQ1YsZUFBSyxXQUFXO0FBQ2hCLGVBQUssR0FBRyxtQkFBbUI7QUFBQSxRQUM3QixPQUFPO0FBQ0wsZUFBSyxhQUFhLFlBQVksQ0FBQztBQUFBLFFBQ2pDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8saUJBQWlCLFNBQTRCO0FBQ2xELFdBQUssVUFBVTtBQUFBO0FBQUEsZ0NBRWEsUUFBUSxJQUFJO0FBQUEsOEJBQ2QsUUFBUSxlQUFlO0FBQUE7QUFBQSwyQ0FFVixRQUFRLFlBQVk7QUFBQTtBQUFBO0FBQUEsaURBR2QsUUFBUSxPQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEtBTTNEO0FBRUQsZUFBUyxlQUFlLFlBQVksR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JFLGFBQUssR0FBRyxZQUFZO0FBQ3BCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxvQkFBb0IsTUFBaUIsa0JBQTJCLFNBQXdCO0FBQzdGLFdBQUssVUFBVTtBQUFBO0FBQUEsZ0NBRWEsS0FBSyxLQUFLO0FBQUE7QUFBQSxVQUVoQyxLQUFLLFFBQVE7QUFBQTtBQUFBLDhCQUVPLEtBQUssT0FBTztBQUFBO0FBQUEseURBRWUsS0FBSyxhQUFhO0FBQUE7QUFBQTtBQUFBLGdEQUczQixLQUFLLGFBQWE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUt4RCxtQkFDSSx1R0FDQSxVQUNFLDJHQUNBLEVBQ1I7QUFBQTtBQUFBLEtBRUg7QUFFRCxlQUFTLGVBQWUsV0FBVyxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDcEUsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUNELGVBQVMsZUFBZSxXQUFXLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxhQUFLLEdBQUcsWUFBWTtBQUNwQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxHQUFHLHVCQUF1QjtBQUFBLE1BQ2pDLENBQUM7QUFDRCxlQUFTLGVBQWUsY0FBYyxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDdkUsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssR0FBRyxnQkFBZ0I7QUFBQSxNQUMxQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sbUJBQXlCO0FBQzlCLFlBQU0sUUFBUSxXQUFXLElBQUksQ0FBQyxNQUFNO0FBQ2xDLGNBQU0sV0FBVyxLQUFLLGFBQWEsU0FBUyxFQUFFLEVBQUU7QUFDaEQsWUFBSSxDQUFDLFVBQVU7QUFDYixpQkFBTztBQUFBO0FBQUEsc0NBRWdCLEVBQUUsUUFBUSxDQUFDLEtBQUssRUFBRSxLQUFLO0FBQUEsK0JBQ3ZCLEVBQUUsV0FBVztBQUFBO0FBQUE7QUFBQSxRQUd0QztBQUNBLGVBQU87QUFBQTtBQUFBLHVCQUVLLEVBQUUsVUFBVSxLQUFLO0FBQUEsZUFDcEIsRUFBRSxVQUFVLGFBQWE7QUFBQTtBQUFBO0FBQUEsTUFHcEMsQ0FBQyxFQUFFLEtBQUssRUFBRTtBQUVWLFdBQUssVUFBVTtBQUFBO0FBQUEsd0RBRXFDLEtBQUssYUFBYSxNQUFNLElBQUksV0FBVyxNQUFNO0FBQUEsZ0NBQ3JFLEtBQUs7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEtBS2hDO0FBRUQsZUFBUyxlQUFlLGVBQWUsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hFLGFBQUssR0FBRyxZQUFZO0FBQ3BCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixZQUFNLFFBQVEsT0FBTyxPQUFPLFFBQVEsRUFDakM7QUFBQSxRQUNDLENBQUMsTUFBTTtBQUFBO0FBQUEsa0JBRUcsRUFBRSxJQUFJO0FBQUEsaUJBQ1AsRUFBRSxlQUFlO0FBQUE7QUFBQTtBQUFBLE1BRzVCLEVBQ0MsS0FBSyxFQUFFO0FBRVYsV0FBSyxVQUFVO0FBQUE7QUFBQTtBQUFBLGdDQUdhLEtBQUs7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEtBS2hDO0FBRUQsZUFBUyxlQUFlLGdCQUFnQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxHQUFHLFlBQVk7QUFDcEIsYUFBSyxhQUFhLENBQUM7QUFBQSxNQUNyQixDQUFDO0FBQ0QsZUFBUyxlQUFlLGFBQWEsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RFLGFBQUssR0FBRyxZQUFZO0FBQ3BCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FDMVpBLE1BQU0sV0FBVztBQUVqQixNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YscUJBQXFCLENBQUM7QUFBQSxJQUN0QixjQUFjLENBQUM7QUFBQSxJQUNmLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxJQUNYLG9CQUFvQjtBQUFBLEVBQ3RCO0FBRUEsTUFBTSxtQkFBTixNQUF1QjtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxTQUFxQjtBQUFBLElBQ3JCLE9BQWlCO0FBQUEsSUFDakIsV0FBcUI7QUFBQSxJQUNyQixpQkFBaUI7QUFBQSxJQUNqQixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWjtBQUFBLElBQ0EsV0FBcUIsZ0JBQWdCLFlBQVk7QUFBQSxJQUVqRCxRQUFRO0FBQUEsSUFDUixnQkFBZ0I7QUFBQSxJQUNoQixxQkFBb0M7QUFBQSxJQUNwQyxzQkFBMkM7QUFBQSxJQUVuRCxjQUFjO0FBQ1osWUFBTSxTQUFTLFNBQVMsZUFBZSxZQUFZO0FBQ25ELFVBQUksQ0FBQyxPQUFRLE9BQU0sSUFBSSxNQUFNLHFCQUFxQjtBQUNsRCxXQUFLLFNBQVM7QUFFZCxXQUFLLE1BQU0sSUFBSSxhQUFhLEdBQUc7QUFDL0IsV0FBSyxXQUFXLElBQUksYUFBYSxNQUFNO0FBQ3ZDLFdBQUssUUFBUSxJQUFJLFNBQVM7QUFHMUIsV0FBSyxJQUFJLFVBQVUsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRyxDQUFDO0FBQzdELFdBQUssZUFBZSxLQUFLLElBQUksUUFBUTtBQUVyQyxXQUFLLEtBQUssSUFBSSxNQUFNO0FBQUEsUUFDbEIsaUJBQWlCLE1BQU0sS0FBSyxjQUFjLEtBQUs7QUFBQSxRQUMvQyxnQkFBZ0IsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUN4QyxtQkFBbUIsQ0FBQyxRQUFRLEtBQUssZ0JBQWdCLEtBQUssSUFBSTtBQUFBLFFBQzFELGlCQUFpQixNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ3pDLGdCQUFnQixDQUFDLFlBQVksS0FBSyxrQkFBa0IsT0FBTztBQUFBLFFBQzNELGNBQWMsQ0FBQyxTQUFTLEtBQUssWUFBWSxJQUFJO0FBQUEsUUFDN0MsY0FBYyxNQUFNO0FBQ2xCLGVBQUssTUFBTSxlQUFlO0FBQzFCLGdCQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsZUFBSyxHQUFHLFlBQVksS0FBSztBQUFBLFFBQzNCO0FBQUEsUUFDQSxvQkFBb0IsTUFBTTtBQUN4QixlQUFLLFNBQVMsZUFBZTtBQUM3QixlQUFLLFlBQVk7QUFDakIsZUFBSywwQkFBMEIsS0FBSyxjQUFjO0FBQUEsUUFDcEQ7QUFBQSxRQUNBLHdCQUF3QixNQUFNO0FBQzVCLGdCQUFNLFVBQVUsS0FBSyxJQUFJLFdBQVcsU0FBUyxHQUFHLEtBQUssaUJBQWlCLENBQUM7QUFDdkUsZUFBSyxnQkFBZ0IsU0FBUyxJQUFJO0FBQUEsUUFDcEM7QUFBQSxRQUNBLGVBQWUsQ0FBQyxTQUFTO0FBQ3ZCLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxhQUFhLE1BQU07QUFDakIsZUFBSyxNQUFNLGVBQWU7QUFDMUIsZUFBSyxNQUFNLFVBQVU7QUFBQSxRQUN2QjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssSUFBSSxVQUFVLENBQUMsVUFBVSxLQUFLLGlCQUFpQixLQUFLLENBQUM7QUFDMUQsV0FBSyxHQUFHLFlBQVksS0FBSyxNQUFNLFFBQVEsQ0FBQztBQUV4QyxXQUFLLG9CQUFvQjtBQUN6QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLEtBQUssWUFBWTtBQUV0QixXQUFLLGdCQUFnQixZQUFZLElBQUk7QUFDckMsV0FBSyxRQUFRLHNCQUFzQixDQUFDLE9BQU8sS0FBSyxLQUFLLEVBQUUsQ0FBQztBQUFBLElBQzFEO0FBQUEsSUFFQSxNQUFjLGNBQTZCO0FBQ3pDLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTSxVQUE2QixVQUFVLFlBQVk7QUFDeEUsWUFBSSxVQUFVLE9BQU8sV0FBVyxVQUFVO0FBQ3hDLGVBQUssV0FBVztBQUFBLFlBQ2QsR0FBRyxnQkFBZ0IsWUFBWTtBQUFBLFlBQy9CLEdBQUc7QUFBQSxZQUNILHFCQUFxQixNQUFNLFFBQVEsT0FBTyxtQkFBbUIsSUFDekQsT0FBTyxvQkFBb0IsT0FBTyxDQUFDLE9BQU8sT0FBTyxPQUFPLFFBQVEsSUFDaEUsQ0FBQztBQUFBLFlBQ0wsY0FBYyxNQUFNLFFBQVEsT0FBTyxZQUFZLElBQzNDLE9BQU8sYUFBYSxPQUFPLENBQUMsT0FBTyxPQUFPLE9BQU8sUUFBUSxJQUN6RCxDQUFDO0FBQUEsWUFDTCxjQUFjLFFBQVEsT0FBTyxZQUFZO0FBQUEsWUFDekMsV0FBVyxPQUFPLFNBQVMsT0FBTyxTQUFTLElBQUksT0FBTyxPQUFPLFNBQVMsSUFBSTtBQUFBLFlBQzFFLG9CQUFvQixPQUFPLFNBQVMsT0FBTyxrQkFBa0IsSUFDekQsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLFdBQVcsU0FBUyxHQUFHLE9BQU8sT0FBTyxrQkFBa0IsQ0FBQyxDQUFDLElBQzlFO0FBQUEsVUFDTjtBQUNBLGVBQUssUUFBUSxLQUFLLFNBQVMsb0JBQW9CLFNBQVM7QUFBQSxRQUMxRDtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFFQSxXQUFLLHNCQUFzQixpQkFBaUIsT0FBTyxFQUFFLENBQUMsUUFBUSxHQUFHLEtBQUssU0FBUyxJQUFJO0FBQUEsUUFDakYsWUFBWTtBQUFBLE1BQ2QsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssU0FBUyxZQUFZLEtBQUssSUFBSSxLQUFLLFNBQVMsV0FBVyxLQUFLLEtBQUs7QUFDdEUsV0FBSyxVQUFVLFVBQVUsS0FBSyxRQUFRO0FBQUEsSUFDeEM7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxhQUFPLGlCQUFpQixVQUFVLE1BQU07QUFDdEMsYUFBSyxTQUFTLE9BQU87QUFBQSxNQUN2QixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxLQUFLLFdBQVcsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsTUFBTTtBQUNuRSxZQUFFLGVBQWU7QUFDakIsZUFBSyxjQUFjLEtBQUs7QUFDeEI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxLQUFLLFdBQVcsVUFBVztBQUUvQixZQUFJLEVBQUUsUUFBUSxZQUFZLEtBQUssR0FBRyxZQUFZLEdBQUc7QUFDL0MsZUFBSyxHQUFHLFdBQVc7QUFDbkI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxlQUFLLE1BQU0sZUFBZTtBQUMxQixlQUFLLEdBQUcsWUFBWSxLQUFLLE1BQU0sV0FBVyxDQUFDO0FBQUEsUUFDN0MsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUN4QixlQUFLLFlBQVksT0FBTztBQUFBLFFBQzFCLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDeEIsZUFBSyxZQUFZLEtBQUs7QUFBQSxRQUN4QixXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3hCLGVBQUssWUFBWSxNQUFNO0FBQUEsUUFDekIsV0FBVyxFQUFFLFFBQVEsY0FBYztBQUNqQyxlQUFLLGtCQUFrQixFQUFFLFVBQVUsS0FBSyxJQUFJLE9BQU8sV0FBVyxFQUFFLENBQUM7QUFBQSxRQUNuRSxXQUFXLEVBQUUsUUFBUSxhQUFhO0FBQ2hDLGVBQUssa0JBQWtCLEVBQUUsVUFBVSxLQUFLLElBQUksT0FBTyxXQUFXLEVBQUUsQ0FBQztBQUFBLFFBQ25FLFdBQVcsRUFBRSxRQUFRLFdBQVc7QUFDOUIsZUFBSyxrQkFBa0IsRUFBRSxPQUFPLEtBQUssSUFBSSxPQUFPLFFBQVEsRUFBRSxDQUFDO0FBQUEsUUFDN0QsV0FBVyxFQUFFLFFBQVEsYUFBYTtBQUNoQyxlQUFLLGtCQUFrQixFQUFFLE9BQU8sS0FBSyxJQUFJLE9BQU8sUUFBUSxFQUFFLENBQUM7QUFBQSxRQUM3RDtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssT0FBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN0RCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsZ0JBQWdCLE1BQU07QUFDNUMsWUFBSSxLQUFLLG9CQUFxQixNQUFLLG9CQUFvQjtBQUN2RCw2QkFBcUIsS0FBSyxLQUFLO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGNBQWMsZUFBZSxPQUFhO0FBQy9DLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssTUFBTSxVQUFVO0FBQ3JCLFdBQUssU0FBUztBQUNkLFdBQUssT0FBTztBQUNaLFdBQUssR0FBRyxVQUFVLEtBQUs7QUFHdkIsWUFBTSxrQkFBa0IsV0FBVztBQUFBLFFBQ2pDLENBQUMsTUFBTSxDQUFDLEtBQUssU0FBUyxvQkFBb0IsU0FBUyxFQUFFLEVBQUU7QUFBQSxNQUN6RDtBQUNBLFlBQU0sV0FBVyxtQkFBbUIsSUFBSSxrQkFBa0I7QUFDMUQsV0FBSyxnQkFBZ0IsVUFBVSxLQUFLO0FBRXBDLFVBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLFNBQVMsY0FBYztBQUNoRCxhQUFLLE1BQU0sVUFBVTtBQUNyQixhQUFLLEdBQUcsYUFBYSxDQUFDO0FBQUEsTUFDeEIsV0FBVyxDQUFDLGNBQWM7QUFDeEIsYUFBSywwQkFBMEIsUUFBUTtBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsV0FBSyxNQUFNLGVBQWU7QUFDMUIsV0FBSyxNQUFNLFVBQVU7QUFDckIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxPQUFPO0FBQ1osV0FBSyxHQUFHLFVBQVUsS0FBSztBQUN2QixXQUFLLEdBQUcsV0FBVztBQUNuQixXQUFLLG1CQUFtQjtBQUV4QixXQUFLLElBQUksVUFBVSxNQUFNLElBQUk7QUFDN0IsV0FBSyxJQUFJLFVBQVUsRUFBRSxVQUFVLElBQUksT0FBTyxJQUFJLFdBQVcsR0FBRyxDQUFDO0FBQzdELFdBQUssR0FBRyxZQUFZLEtBQUssSUFBSSxNQUFNO0FBQ25DLFdBQUssR0FBRyxvQkFBb0IsV0FBVyxLQUFLLGdCQUFnQixLQUFLLFNBQVMsbUJBQW1CO0FBQUEsSUFDL0Y7QUFBQSxJQUVPLGdCQUFnQixPQUFlLG1CQUFtQixNQUFZO0FBQ25FLFlBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksV0FBVyxTQUFTLEdBQUcsS0FBSyxDQUFDO0FBQ2xFLFdBQUssT0FBTztBQUNaLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssU0FBUyxxQkFBcUI7QUFDbkMsV0FBSyxtQkFBbUI7QUFFeEIsWUFBTSxJQUFJLFdBQVcsT0FBTztBQUM1QixXQUFLLElBQUksVUFBVSxHQUFHLEtBQUs7QUFDM0IsV0FBSyxJQUFJLFVBQVUsRUFBRSxXQUFXO0FBQ2hDLFdBQUssR0FBRyxZQUFZLEtBQUssSUFBSSxNQUFNO0FBQ25DLFdBQUssR0FBRyxvQkFBb0IsWUFBWSxTQUFTLEtBQUssU0FBUyxtQkFBbUI7QUFFbEYsVUFBSSxrQkFBa0I7QUFDcEIsYUFBSywwQkFBMEIsT0FBTztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLElBRVEsMEJBQTBCLE9BQXFCO0FBQ3JELFlBQU0sSUFBSSxXQUFXLEtBQUs7QUFDMUIsVUFBSSxDQUFDLEVBQUc7QUFDUixVQUFJLEtBQUssU0FBUyxhQUFhLFNBQVMsRUFBRSxTQUFTLEVBQUc7QUFDdEQsWUFBTSxVQUFVLFNBQVMsRUFBRSxTQUFTO0FBQ3BDLFVBQUksQ0FBQyxRQUFTO0FBRWQsV0FBSyxTQUFTLGFBQWEsS0FBSyxFQUFFLFNBQVM7QUFDM0MsV0FBSyxZQUFZO0FBQ2pCLFdBQUssTUFBTSxVQUFVO0FBQ3JCLFdBQUssR0FBRyxpQkFBaUIsT0FBTztBQUFBLElBQ2xDO0FBQUEsSUFFTyxZQUFZLE1BQXNCO0FBQ3ZDLFdBQUssV0FBVztBQUNoQixXQUFLLEdBQUcsWUFBWSxJQUFJO0FBQUEsSUFDMUI7QUFBQSxJQUVRLGtCQUFrQixTQUFtQztBQUMzRCxXQUFLLE1BQU0sZUFBZTtBQUMxQixXQUFLLElBQUksVUFBVSxPQUFPO0FBQzFCLFdBQUssR0FBRyxZQUFZLEtBQUssSUFBSSxNQUFNO0FBQ25DLFlBQU0sUUFDSCxRQUFRLFlBQVksUUFBUSxTQUFTLFFBQVEsYUFBYSxNQUFNO0FBQ25FLFdBQUssTUFBTSxTQUFTLElBQUk7QUFBQSxJQUMxQjtBQUFBLElBRVEsaUJBQWlCLE9BQXFCO0FBQzVDLFdBQUssTUFBTSxXQUFXO0FBQ3RCLFdBQUssTUFBTSxXQUFXO0FBRXRCLFVBQUksVUFBVSxTQUFTO0FBQ3JCLFlBQUk7QUFDRixvQkFBVSxRQUFRLEVBQUU7QUFBQSxRQUN0QixRQUFRO0FBQUEsUUFFUjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssU0FBUyxXQUFXO0FBQzNCLGFBQUssU0FBUztBQUNkLGFBQUssWUFBWTtBQUNqQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLElBQUksV0FBVyxLQUFLLGNBQWM7QUFDeEMsVUFBSSxDQUFDLEVBQUc7QUFFUixZQUFNLGNBQWMsS0FBSyxTQUFTLG9CQUFvQixTQUFTLEVBQUUsRUFBRTtBQUNuRSxVQUFJLENBQUMsYUFBYTtBQUNoQixhQUFLLFNBQVMsb0JBQW9CLEtBQUssRUFBRSxFQUFFO0FBQzNDLGFBQUssU0FBUztBQUNkLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBRUEsV0FBSyxHQUFHLG9CQUFvQixZQUFZLEtBQUssZ0JBQWdCLEtBQUssU0FBUyxtQkFBbUI7QUFHOUYsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxxQkFBcUIsT0FBTyxXQUFXLE1BQU07QUFDaEQsYUFBSyxxQkFBcUI7QUFDMUIsWUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFNBQVMsV0FBWTtBQUMzRCxhQUFLLE1BQU0sY0FBYztBQUN6QixjQUFNLFVBQVUsS0FBSyxpQkFBaUIsV0FBVyxTQUFTO0FBQzFELGNBQU0sVUFBVSxLQUFLLFNBQVMsb0JBQW9CLFVBQVUsV0FBVztBQUN2RSxhQUFLLEdBQUcsb0JBQW9CLEVBQUUsV0FBVyxTQUFTLE9BQU87QUFBQSxNQUMzRCxHQUFHLEdBQUc7QUFBQSxJQUNSO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsVUFBSSxLQUFLLHVCQUF1QixNQUFNO0FBQ3BDLGVBQU8sYUFBYSxLQUFLLGtCQUFrQjtBQUMzQyxhQUFLLHFCQUFxQjtBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxJQUFrQjtBQUNwQyxZQUFNLE9BQU8sVUFBVSxjQUFjLFVBQVUsWUFBWSxJQUFJLENBQUM7QUFDaEUsWUFBTSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQzFCLFVBQUksQ0FBQyxPQUFPLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVztBQUV6RCxZQUFNLFdBQVc7QUFDakIsWUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxXQUFXLElBQUksS0FBSyxDQUFDLElBQUk7QUFDakUsWUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxXQUFXLENBQUMsSUFBSSxLQUFLLENBQUMsSUFBSTtBQUNsRSxZQUFNLEtBQUssS0FBSyxJQUFJLElBQUksS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLFdBQVcsSUFBSSxLQUFLLENBQUMsSUFBSTtBQUVqRSxVQUFJLE9BQU8sS0FBSyxPQUFPLEtBQUssT0FBTyxHQUFHO0FBQ3BDLGFBQUssSUFBSSxVQUFVO0FBQUEsVUFDakIsVUFBVSxLQUFLLElBQUksT0FBTyxXQUFXLEtBQUssS0FBSztBQUFBLFVBQy9DLE9BQU8sS0FBSyxJQUFJLE9BQU8sUUFBUSxLQUFLLEtBQUs7QUFBQSxVQUN6QyxXQUFXLEtBQUssSUFBSSxPQUFPLFlBQVksS0FBSyxLQUFLO0FBQUEsUUFDbkQsQ0FBQztBQUNELGFBQUssR0FBRyxZQUFZLEtBQUssSUFBSSxNQUFNO0FBQUEsTUFDckM7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLElBQWtCO0FBQ3ZDLFlBQU0sZUFBZSxLQUFLLFdBQVcsYUFBYSxDQUFDLEtBQUs7QUFDeEQsV0FBSyxlQUFlLEtBQUssSUFBSSxLQUFLLElBQUksWUFBWTtBQUVsRCxVQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGFBQUssR0FBRyxnQkFBZ0IsS0FBSyxZQUFZO0FBQUEsTUFDM0M7QUFDQSxXQUFLLE1BQU07QUFBQSxRQUNULEtBQUssSUFBSSxPQUFPO0FBQUEsUUFDaEIsS0FBSyxhQUFhO0FBQUEsUUFDbEIsS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLFVBQVUsQ0FBQyxLQUFLO0FBQUEsTUFDckQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLFNBQVMsS0FBSyxXQUFXLFlBQzNCLEtBQUssR0FBRyxjQUFjLElBQ3RCLEVBQUUsS0FBSyxJQUFJLFFBQVEsSUFBSSxNQUFNLElBQUksT0FBTyxHQUFHO0FBQy9DLFdBQUssU0FBUztBQUFBLFFBQ1osS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0w7QUFBQSxRQUNBLEtBQUssV0FBVztBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLElBRVEsS0FBSyxJQUFrQjtBQUM3QixZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE9BQVEsS0FBSyxLQUFLLGlCQUFpQixHQUFJLENBQUM7QUFDM0UsV0FBSyxnQkFBZ0I7QUFFckIsVUFBSSxDQUFDLEtBQUssUUFBUTtBQUNoQixhQUFLLFlBQVksRUFBRTtBQUNuQixhQUFLLGVBQWUsRUFBRTtBQUFBLE1BQ3hCO0FBQ0EsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZ0JBQWdCO0FBRXJCLFdBQUssUUFBUSxzQkFBc0IsQ0FBQyxXQUFXLEtBQUssS0FBSyxNQUFNLENBQUM7QUFBQSxJQUNsRTtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFVBQUksQ0FBQyxPQUFPLEtBQU07QUFDbEIsWUFBTSxLQUFLLE9BQU8sS0FBSztBQUN2QixTQUFHLFNBQVMsS0FBSztBQUNqQixTQUFHLE9BQU8sS0FBSztBQUNmLFNBQUcsV0FBVyxLQUFLO0FBQ25CLFNBQUcsUUFBUSxLQUFLO0FBQ2hCLFNBQUcsaUJBQWlCLEtBQUs7QUFDekIsU0FBRyxjQUFjLEtBQUssYUFBYTtBQUNuQyxTQUFHLGdCQUFnQixLQUFLLGFBQWE7QUFDckMsU0FBRyxZQUFZLE9BQU8sS0FBSyxhQUFhLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDNUQsU0FBRyxhQUFhLE9BQU8sS0FBSyxhQUFhLFdBQVcsUUFBUSxDQUFDLENBQUM7QUFDOUQsU0FBRyxlQUFlLE9BQU8sS0FBSyxhQUFhLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFDbEUsU0FBRyxXQUFXLEtBQUssYUFBYTtBQUNoQyxTQUFHLHNCQUFzQixDQUFDLEdBQUcsS0FBSyxTQUFTLG1CQUFtQjtBQUM5RCxTQUFHLFNBQVMsRUFBRSxHQUFHLEtBQUssSUFBSSxPQUFPO0FBQ2pDLFNBQUcsT0FBTyxTQUFTLEtBQUssV0FBVztBQUFBLElBQ3JDO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsYUFBTyxPQUFPO0FBQUEsUUFDWixPQUFPO0FBQUEsVUFDTCxRQUFRLEtBQUs7QUFBQSxVQUNiLE1BQU0sS0FBSztBQUFBLFVBQ1gsVUFBVSxLQUFLO0FBQUEsVUFDZixPQUFPLEtBQUs7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLGdCQUFnQixLQUFLO0FBQUEsVUFDckIsYUFBYTtBQUFBLFVBQ2IsZUFBZTtBQUFBLFVBQ2YsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFBVTtBQUFBLFVBQ1YscUJBQXFCLENBQUM7QUFBQSxVQUN0QixRQUFRLEVBQUUsR0FBRyxLQUFLLElBQUksT0FBTztBQUFBLFVBQzdCLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLFFBQVEsTUFBTTtBQUFBLFFBQ3RDO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxlQUFlLE1BQU07QUFBQSxVQUM1QjtBQUNBLGVBQUssWUFBWTtBQUNqQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFdBQVcsQ0FBQyxZQUFnQztBQUMxQyxlQUFLLElBQUksVUFBVSxPQUFPO0FBQzFCLGVBQUssR0FBRyxZQUFZLEtBQUssSUFBSSxNQUFNO0FBQ25DLGVBQUssZUFBZSxLQUFLLElBQUksUUFBUTtBQUNyQyxjQUFJLEtBQUssV0FBVyxVQUFXLE1BQUssR0FBRyxnQkFBZ0IsS0FBSyxZQUFZO0FBQ3hFLGVBQUssWUFBWTtBQUNqQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxlQUFlLENBQUMsZUFBZSxTQUFTO0FBQ3RDLGVBQUssY0FBYyxZQUFZO0FBQy9CLGVBQUssWUFBWTtBQUNqQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxjQUFjLE1BQU07QUFDbEIsZUFBSyxhQUFhO0FBQ2xCLGVBQUssWUFBWTtBQUNqQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxpQkFBaUIsQ0FBQyxVQUFrQjtBQUNsQyxlQUFLLGdCQUFnQixPQUFPLEtBQUs7QUFDakMsZUFBSyxZQUFZO0FBQ2pCLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxRQUNBLGFBQWEsQ0FBQyxTQUFtQjtBQUMvQixlQUFLLFlBQVksSUFBSTtBQUNyQixlQUFLLFlBQVk7QUFDakIsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFdBQVMsTUFBTSxNQUFNLFFBQVEsTUFBTTtBQUNqQyxRQUFJLGlCQUFpQjtBQUFBLEVBQ3ZCLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
