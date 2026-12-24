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
  var AUDIO_FILES = {
    bgm: "assets/audio/bgm_deep_space.mp3",
    star_select: "assets/audio/sfx_star_select.wav",
    star_lock: "assets/audio/sfx_star_lock.wav",
    star_mismatch: "assets/audio/sfx_star_mismatch.wav",
    thruster: "assets/audio/sfx_thruster.wav",
    glare_alert: "assets/audio/sfx_glare_alert.wav",
    science_capture: "assets/audio/sfx_science_capture.wav",
    mission_complete: "assets/audio/sfx_mission_complete.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var SpaceAudioController = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    wheelOsc = null;
    wheelGain = null;
    wheelFilter = null;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "star_tracker_cmd_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(AUDIO_FILES);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
      this.ensureWheelHumNode();
    }
    ensureWheelHumNode() {
      if (this.wheelOsc || !this.mgr.context || !this.mgr.sfxGain) return;
      try {
        const ctx = this.mgr.context;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = 110;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 260;
        filter.Q.value = 2.4;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.mgr.sfxGain);
        osc.start();
        this.wheelOsc = osc;
        this.wheelFilter = filter;
        this.wheelGain = gain;
      } catch {
      }
    }
    /** Smoothly modulates subtle gyroscope reaction wheel hum based on combined wheel RPM */
    updateWheelHum(wheelX, wheelY, isTorquing, active) {
      if (!this.wheelOsc || !this.wheelGain || !this.wheelFilter || !this.mgr.context) return;
      const now = this.mgr.context.currentTime;
      const speedMag = Math.min(1, Math.hypot(wheelX, wheelY) / 110);
      if (!active || speedMag < 0.05 && !isTorquing) {
        this.wheelGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const targetFreq = 95 + speedMag * 210 + (isTorquing ? 35 : 0);
      const targetGain = Math.min(0.085, speedMag * 0.045 + (isTorquing ? 0.032 : 0));
      this.wheelOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      this.wheelFilter.frequency.setTargetAtTime(targetFreq * 1.8, now, 0.06);
      this.wheelGain.gain.setTargetAtTime(targetGain, now, 0.07);
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      try {
        this.wheelOsc?.stop();
      } catch {
      }
      this.wheelOsc = null;
      this.wheelGain = null;
      this.wheelFilter = null;
      this.mgr.dispose();
    }
  };

  // src/data.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestMissionUnlocked: 1,
    bestScore: 0,
    seenConcepts: [],
    completedMissions: []
  };
  var RAW_CONSTELLATIONS = [
    {
      id: "lyra_arrow",
      name: "Lyra Arrow",
      code: "CAT-01",
      description: "Tall bright right-angle wedge near galactic zero. Easy calibration anchor.",
      stars: [
        { name: "Vega-Prime", yaw: -4.2, pitch: 5.4, mag: 0.8, color: "#bfe7ff" },
        { name: "Sulafat-B", yaw: 6.3, pitch: 1.6, mag: 1.4, color: "#e2f4ff" },
        { name: "Sheliak-K", yaw: -3.4, pitch: -5.2, mag: 1.5, color: "#fff3d6" }
      ]
    },
    {
      id: "cygnus_wedge",
      name: "Cygnus Wedge",
      code: "CAT-02",
      description: "Wide obtuse triangle in the eastern sky sector with a golden apex star.",
      stars: [
        { name: "Deneb-A", yaw: 24.5, pitch: 8.2, mag: 0.9, color: "#cfe8ff" },
        { name: "Sadr-G", yaw: 34.8, pitch: 2, mag: 1.3, color: "#ffe5b4" },
        { name: "Albireo-V", yaw: 21.6, pitch: -4.6, mag: 1.6, color: "#ffd39b" }
      ]
    },
    {
      id: "vega_triad",
      name: "Vega Triad",
      code: "CAT-03",
      description: "Compact equilateral triangle in the western quadrant, clear of ecliptic dust.",
      stars: [
        { name: "Altair-N", yaw: -31, pitch: 6.4, mag: 1, color: "#d8f0ff" },
        { name: "Tarazed-M", yaw: -21.2, pitch: 5, mag: 1.5, color: "#ffe0a8" },
        { name: "Alshain-P", yaw: -26.4, pitch: -3.2, mag: 1.6, color: "#e8f4ff" }
      ]
    },
    {
      id: "draco_crest",
      name: "Draco Crest",
      code: "CAT-04",
      description: "Sharp northern triangle high above the ecliptic plane.",
      stars: [
        { name: "Eltanin-D", yaw: -6, pitch: 29, mag: 1.1, color: "#ffd6a1" },
        { name: "Rastaban-R", yaw: 5.8, pitch: 31.4, mag: 1.4, color: "#fff0cc" },
        { name: "Kuma-S", yaw: 1.2, pitch: 21.8, mag: 1.7, color: "#cde8ff" }
      ]
    },
    {
      id: "orion_spur",
      name: "Orion Spur",
      code: "CAT-05",
      description: "Diagonal southern navigation triad with a warm amber guide star.",
      stars: [
        { name: "Rigel-S", yaw: -11.5, pitch: -21, mag: 0.9, color: "#b8e1ff" },
        { name: "Saiph-T", yaw: 1.4, pitch: -27.2, mag: 1.4, color: "#dcefff" },
        { name: "Mintaka-W", yaw: -2.2, pitch: -16.4, mag: 1.5, color: "#ffe7be" }
      ]
    },
    {
      id: "perseus_arc",
      name: "Perseus Arc",
      code: "CAT-06",
      description: "Steep far-eastern guide triangle used for deep-space outer surveys.",
      stars: [
        { name: "Mirfak-X", yaw: 44, pitch: -13.5, mag: 1, color: "#fff3d1" },
        { name: "Algol-Q", yaw: 54.5, pitch: -19, mag: 1.4, color: "#cfe8ff" },
        { name: "Atik-Z", yaw: 46.2, pitch: -25.6, mag: 1.6, color: "#d8efff" }
      ]
    }
  ];
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function buildSkyCatalog() {
    const stars = [];
    const constellations = [];
    for (const raw of RAW_CONSTELLATIONS) {
      const ids = [];
      let sumY = 0;
      let sumP = 0;
      raw.stars.forEach((s, idx) => {
        const id = `${raw.id}_${idx}`;
        ids.push(id);
        sumY += s.yaw;
        sumP += s.pitch;
        stars.push({
          id,
          yaw: s.yaw,
          pitch: s.pitch,
          mag: s.mag,
          color: s.color,
          name: s.name,
          constellationId: raw.id
        });
      });
      const yaws = raw.stars.map((s) => s.yaw);
      const pitches = raw.stars.map((s) => s.pitch);
      const minY = Math.min(...yaws);
      const maxY = Math.max(...yaws);
      const minP = Math.min(...pitches);
      const maxP = Math.max(...pitches);
      const span = Math.max(maxY - minY, maxP - minP, 1);
      const previewPoints = raw.stars.map((s) => ({
        x: 0.5 + (s.yaw - (minY + maxY) / 2) / span * 0.68,
        // Invert pitch so +pitch is UP in SVG
        y: 0.5 - (s.pitch - (minP + maxP) / 2) / span * 0.68
      }));
      constellations.push({
        id: raw.id,
        name: raw.name,
        code: raw.code,
        starIds: [ids[0], ids[1], ids[2]],
        centerYaw: sumY / 3,
        centerPitch: sumP / 3,
        description: raw.description,
        previewPoints
      });
    }
    const rng = mulberry32(20261186);
    const palette = ["#cfe9ff", "#eef6ff", "#ffffff", "#fff2d6", "#ffdca8", "#b8dcff"];
    for (let i = 0; i < 155; i++) {
      const yaw = (rng() - 0.5) * 168;
      const pitch = (rng() - 0.5) * 108;
      const tooClose = stars.some(
        (s) => Math.hypot(s.yaw - yaw, s.pitch - pitch) < 2.2
      );
      if (tooClose) continue;
      const mag = 2.5 + rng() * 3;
      stars.push({
        id: `bg_${i}`,
        yaw,
        pitch,
        mag,
        color: palette[Math.floor(rng() * palette.length)]
      });
    }
    return { stars, constellations };
  }
  var MISSIONS = [
    {
      id: 1,
      code: "MSN-01",
      title: "Calibration & Icy Moon Flyby",
      briefing: "Guided ADCS onboarding: lock your attitude using the Lyra Arrow star triangle, slew with reaction wheels onto icy moon Europa-7, capture science imagery, and desaturate your wheels.",
      isTutorial: true,
      startYaw: 0.5,
      startPitch: 0.2,
      startWheelX: 22,
      startWheelY: -12,
      disturbanceTorqueX: 0,
      disturbanceTorqueY: 0,
      hasGlare: false,
      glareStartYaw: -60,
      glareStartPitch: 25,
      glareVx: 0,
      glareVy: 0,
      glareRadius: 11,
      requiredConstellationId: "lyra_arrow",
      targets: [
        {
          id: "europa_7",
          name: "Europa-7",
          subtitle: "Icy Ocean Moon",
          spriteKey: "moon_icy",
          yaw: 19.5,
          pitch: 6.5,
          angularRadius: 2.3,
          orbitSpeedYaw: 0.08,
          orbitSpeedPitch: 0.02
        }
      ]
    },
    {
      id: 2,
      code: "MSN-02",
      title: "Comet Glare Transit",
      briefing: "Comet Halcyon is sweeping across the optical sensor, washing out nearby stars. Calibrate using a clear constellation outside the glare cone, then image both Europa-7 and Titan-4.",
      isTutorial: false,
      startYaw: 25,
      startPitch: 2.5,
      startWheelX: 38,
      startWheelY: -24,
      disturbanceTorqueX: 0.45,
      disturbanceTorqueY: -0.25,
      hasGlare: true,
      glareStartYaw: 14,
      glareStartPitch: 6,
      glareVx: 1.35,
      glareVy: -0.35,
      glareRadius: 11.5,
      targets: [
        {
          id: "titan_4",
          name: "Titan-4",
          subtitle: "Hazy Methane Moon",
          spriteKey: "moon_amber",
          yaw: 36.5,
          pitch: -7.5,
          angularRadius: 2.5,
          orbitSpeedYaw: -0.14,
          orbitSpeedPitch: 0.05
        },
        {
          id: "europa_7b",
          name: "Europa-7",
          subtitle: "Icy Ocean Moon",
          spriteKey: "moon_icy",
          yaw: -14,
          pitch: 12,
          angularRadius: 2.2,
          orbitSpeedYaw: 0.16,
          orbitSpeedPitch: -0.04
        }
      ]
    },
    {
      id: 3,
      code: "MSN-03",
      title: "Deep-Space Precision Survey",
      briefing: "Solar radiation pressure is steadily spinning up your reaction wheels while comet glare crosses the sky. Maintain arcsecond lock, manage wheel momentum with brief thruster burns, and capture all 3 moons.",
      isTutorial: false,
      startYaw: -26,
      startPitch: 2,
      startWheelX: -48,
      startWheelY: 42,
      disturbanceTorqueX: -0.95,
      disturbanceTorqueY: 0.65,
      hasGlare: true,
      glareStartYaw: -38,
      glareStartPitch: -8,
      glareVx: 2.1,
      glareVy: 0.45,
      glareRadius: 12.5,
      targets: [
        {
          id: "europa_north",
          name: "Enceladus-3",
          subtitle: "Cryovolcanic Moon",
          spriteKey: "moon_icy",
          yaw: -4,
          pitch: 24.5,
          angularRadius: 2.1,
          orbitSpeedYaw: 0.18,
          orbitSpeedPitch: -0.05
        },
        {
          id: "titan_south",
          name: "Titan-4",
          subtitle: "Hazy Methane Moon",
          spriteKey: "moon_amber",
          yaw: -6.5,
          pitch: -20,
          angularRadius: 2.3,
          orbitSpeedYaw: -0.15,
          orbitSpeedPitch: 0.06
        },
        {
          id: "oberon_east",
          name: "Oberon-9",
          subtitle: "Outer Rim Moon",
          spriteKey: "moon_icy",
          yaw: 45,
          pitch: -15.5,
          angularRadius: 2,
          orbitSpeedYaw: -0.12,
          orbitSpeedPitch: 0.08
        }
      ]
    }
  ];
  var CONCEPTS = {
    star_tracker: {
      id: "star_tracker",
      title: "Star Trackers & Triangle Matching",
      badge: "OPTICAL NAVIGATION",
      summary: "How deep-space probes know which way they point without GPS or compasses.",
      plainExplanation: "Out in deep space, GPS satellites are millions of miles behind you and magnetic compasses do not work. Instead, a spacecraft takes a picture of the stars and connects 3 bright stars into a triangle. By comparing that triangle\u2019s exact angles against an onboard Star Catalog, the computer instantly figures out its exact direction!",
      realWorldFact: "Real missions like Voyager, New Horizons, and James Webb use optical star trackers that store thousands of star triangles in memory."
    },
    arcseconds: {
      id: "arcseconds",
      title: "Arcseconds (Pinpoint Aiming)",
      badge: "PRECISION TELEMETRY",
      summary: "An ultra-tiny unit of angle used to aim space telescopes.",
      plainExplanation: "A full circle has 360 degrees. Split 1 degree into 60 arcminutes, and split 1 arcminute into 60 arcseconds \u2014 that means 1 arcsecond is 1/3,600th of a degree! Locking your star triangle shrinks your aiming error down to just a few arcseconds.",
      realWorldFact: "Pointing to 1 arcsecond accuracy is like standing in New York and aiming a laser beam steadily at a dime in Philadelphia."
    },
    reaction_wheels: {
      id: "reaction_wheels",
      title: "Reaction Wheels & Counter-Torque",
      badge: "ATTITUDE CONTROL",
      summary: "Turning a spacecraft smoothly without burning a single drop of rocket fuel.",
      plainExplanation: "Imagine sitting in a spinning office chair and twisting a heavy bicycle wheel to the right \u2014 your chair spins to the left! Spacecraft use electric motors to spin heavy metal flywheels inside their body. Spinning a wheel one way gently rotates the spacecraft the opposite way using only electricity from solar panels.",
      realWorldFact: "Because reaction wheels use electricity instead of rocket fuel, probes can aim cameras for decades in deep space."
    },
    desaturation: {
      id: "desaturation",
      title: "Wheel Saturation & Thruster Desat",
      badge: "MOMENTUM MANAGEMENT",
      summary: "Why spinning wheels eventually need a short rocket pulse to slow down.",
      plainExplanation: 'Reaction wheels have a maximum safe speed (100% saturation). If a wheel spins up to its limit, it cannot spin any faster and loses the ability to turn the spacecraft in that direction! Firing a brief "Desat" thruster pulse pushes against space from the outside so the wheels can safely brake back toward 0 RPM.',
      realWorldFact: 'Flight engineers schedule regular "momentum dumps" (desaturation burns) while conserving precious propellant for the whole mission.'
    },
    optical_glare: {
      id: "optical_glare",
      title: "Optical Glare & Sensor Washout",
      badge: "SENSOR HAZARD",
      summary: "Bright comets or sunlight can temporarily blind a star tracker camera.",
      plainExplanation: "Star trackers are super-sensitive cameras designed to spot faint stars. If a bright comet or stray sunlight enters the lens, it floods the sensor with glare \u2014 just like looking near a car\u2019s headlights at night. Wait for the glare to pass or select a star triangle outside the bright zone!",
      realWorldFact: 'Real spacecraft mount angled "baffle" tubes around their star trackers and keep strict Sun-avoidance angles to prevent sensor washout.'
    },
    science_capture: {
      id: "science_capture",
      title: "Optical Science Capture",
      badge: "MISSION OBJECTIVE",
      summary: "Holding rock-steady on a passing moon to capture crisp scientific images.",
      plainExplanation: "Once your star tracker is LOCKED to arcsecond precision, center the crosshair on the target moon and keep your rotation rate near zero. Holding steady lets the long-exposure science camera gather crisp images without motion blur!",
      realWorldFact: "During flybys of distant icy moons, spacecraft rotate smoothly to track the moon across the sky like a photographer panning with a speeding car."
    }
  };
  var CONCEPT_ORDER = [
    "star_tracker",
    "arcseconds",
    "reaction_wheels",
    "science_capture",
    "desaturation",
    "optical_glare"
  ];

  // src/renderer.ts
  var StarTrackerRenderer = class {
    canvas;
    ctx;
    sprites = {
      moon_icy: null,
      moon_amber: null,
      comet_glare: null
    };
    width = 800;
    height = 600;
    dpr = 1;
    fovDegY = 25;
    // vertical FOV in degrees
    animTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.resize();
    }
    async loadSprites() {
      const loadOne = (url) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });
      const [icy, amber, comet] = await Promise.all([
        loadOne("assets/sprites/moon_icy.png"),
        loadOne("assets/sprites/moon_amber.png"),
        loadOne("assets/sprites/comet_glare.png")
      ]);
      this.sprites.moon_icy = icy;
      this.sprites.moon_amber = amber;
      this.sprites.comet_glare = comet;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(240, Math.floor(rect.width));
      this.height = Math.max(180, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.fovDegY = this.height > this.width ? 30 : 24;
    }
    degToScreen(sim, yaw, pitch) {
      const pxPerDeg = this.height / this.fovDegY;
      const x = this.width * 0.5 + (yaw - sim.yaw) * pxPerDeg;
      const y = this.height * 0.5 - (pitch - sim.pitch) * pxPerDeg;
      return { x, y };
    }
    getPxPerDeg() {
      return this.height / this.fovDegY;
    }
    /** Hit-tests pointer coordinates (CSS px relative to canvas) against visible stars */
    findStarAt(sim, cssX, cssY) {
      let best = null;
      let bestDist = 28;
      for (const star of sim.stars) {
        const p = this.degToScreen(sim, star.yaw, star.pitch);
        if (p.x < -20 || p.x > this.width + 20 || p.y < -20 || p.y > this.height + 20) continue;
        const d = Math.hypot(p.x - cssX, p.y - cssY);
        const bias = star.constellationId ? 0.78 : 1;
        if (d * bias < bestDist) {
          bestDist = d * bias;
          best = star;
        }
      }
      return best;
    }
    render(sim, dt) {
      this.animTime += dt;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const w = this.width;
      const h = this.height;
      const pxPerDeg = this.getPxPerDeg();
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.08,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.75
      );
      bgGrad.addColorStop(0, "#091529");
      bgGrad.addColorStop(0.58, "#050b18");
      bgGrad.addColorStop(1, "#02050c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      this.drawCoordinateGrid(sim, pxPerDeg);
      this.drawStars(sim, pxPerDeg);
      this.drawTriangles(sim);
      this.drawTargets(sim, pxPerDeg);
      if (sim.glare.active) {
        this.drawOpticalGlare(sim, pxPerDeg);
      }
      this.drawCenterReticle(sim);
      if (sim.screen === "playing") {
        this.drawGyroMiniWidget(sim);
      }
      this.drawSensorFrame(sim);
      ctx.restore();
    }
    drawCoordinateGrid(sim, pxPerDeg) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const halfFovX = w / (2 * pxPerDeg) + 5;
      const halfFovY = h / (2 * pxPerDeg) + 5;
      const minYaw = Math.floor((sim.yaw - halfFovX) / 5) * 5;
      const maxYaw = Math.ceil((sim.yaw + halfFovX) / 5) * 5;
      const minPitch = Math.floor((sim.pitch - halfFovY) / 5) * 5;
      const maxPitch = Math.ceil((sim.pitch + halfFovY) / 5) * 5;
      ctx.lineWidth = 1;
      ctx.font = '10px "Space Mono", monospace';
      for (let y = minYaw; y <= maxYaw; y += 5) {
        const sx = w * 0.5 + (y - sim.yaw) * pxPerDeg;
        ctx.strokeStyle = y % 15 === 0 ? "rgba(34, 211, 238, 0.13)" : "rgba(34, 211, 238, 0.055)";
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, h);
        ctx.stroke();
        if (y % 10 === 0 && sx > 36 && sx < w - 36) {
          ctx.fillStyle = "rgba(125, 211, 252, 0.42)";
          ctx.textAlign = "center";
          ctx.fillText(`${y >= 0 ? "+" : ""}${y}\xB0`, sx, h - 10);
        }
      }
      for (let p = minPitch; p <= maxPitch; p += 5) {
        const sy = h * 0.5 - (p - sim.pitch) * pxPerDeg;
        ctx.strokeStyle = p % 15 === 0 ? "rgba(34, 211, 238, 0.13)" : "rgba(34, 211, 238, 0.055)";
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(w, sy);
        ctx.stroke();
        if (p % 10 === 0 && sy > 28 && sy < h - 28) {
          ctx.fillStyle = "rgba(125, 211, 252, 0.42)";
          ctx.textAlign = "left";
          ctx.fillText(`${p >= 0 ? "+" : ""}${p}\xB0`, 10, sy - 4);
        }
      }
    }
    drawStars(sim, _pxPerDeg) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const selectedSet = new Set(sim.selectedStarIds);
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);
      const hintConst = sim.constellations.find((c) => c.id === sim.activeCatalogHintId);
      const hintStarSet = new Set(hintConst ? hintConst.starIds : []);
      for (const star of sim.stars) {
        const pos = this.degToScreen(sim, star.yaw, star.pitch);
        if (pos.x < -24 || pos.x > w + 24 || pos.y < -24 || pos.y > h + 24) continue;
        const inGlare = sim.isPointInGlare(star.yaw, star.pitch);
        const isCatalog = Boolean(star.constellationId);
        const isSelected = selectedSet.has(star.id);
        const isTutorialTarget = sim.screen === "playing" && sim.mission.isTutorial && sim.tutorialStep === 0 && hintStarSet.has(star.id);
        const radius = isCatalog ? Math.max(2.6, 4.4 - star.mag * 0.6) : Math.max(0.9, 2.5 - star.mag * 0.34);
        const twinkle = 0.88 + 0.12 * Math.sin(this.animTime * 3.1 + star.yaw * 1.7);
        const alpha = inGlare ? 0.25 : twinkle;
        if (isCatalog || star.mag < 3) {
          const haloR = radius * (isCatalog ? 4.4 : 2.8);
          const halo = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, haloR);
          halo.addColorStop(0, `rgba(190, 236, 255, ${0.42 * alpha})`);
          halo.addColorStop(1, "rgba(34, 211, 238, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (isCatalog && !inGlare && sim.screen === "playing") {
          ctx.strokeStyle = isSelected ? "#10b981" : isTutorialTarget ? `rgba(34, 211, 238, ${0.55 + 0.45 * pulse})` : "rgba(56, 189, 248, 0.34)";
          ctx.lineWidth = isSelected ? 2 : isTutorialTarget ? 1.8 : 1;
          const r = isTutorialTarget ? 13 + pulse * 4 : isSelected ? 13 : 10;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
          ctx.stroke();
          if (star.name) {
            ctx.font = '10px "Space Mono", monospace';
            ctx.fillStyle = isSelected ? "#6ee7b7" : isTutorialTarget ? "#67e8f9" : "rgba(186, 230, 253, 0.65)";
            ctx.textAlign = "left";
            ctx.fillText(star.name, pos.x + 14, pos.y - 6);
          }
        }
        if (isSelected) {
          this.drawCornerBrackets(pos.x, pos.y, 16, "#10b981", 2);
        }
      }
    }
    drawTriangles(sim) {
      const ctx = this.ctx;
      if (sim.mismatchFlashTimer > 0 && sim.mismatchStarIds.length === 3) {
        const pts = sim.mismatchStarIds.map((id) => sim.starById.get(id)).filter((s) => Boolean(s)).map((s) => this.degToScreen(sim, s.yaw, s.pitch));
        if (pts.length === 3) {
          ctx.save();
          ctx.strokeStyle = `rgba(245, 158, 11, ${Math.min(1, sim.mismatchFlashTimer * 1.4)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
      }
      if (sim.lockedConstellationId && sim.attitudeStatus === "LOCKED") {
        const locked = sim.constellations.find((c) => c.id === sim.lockedConstellationId);
        if (locked) {
          const stars = locked.starIds.map((id) => sim.starById.get(id)).filter((s) => Boolean(s));
          if (stars.length === 3) {
            const pts = stars.map((s) => this.degToScreen(sim, s.yaw, s.pitch));
            ctx.save();
            const boost = sim.matchFlashTimer > 0 ? 0.55 : 0.24;
            ctx.strokeStyle = `rgba(16, 185, 129, ${boost + 0.25})`;
            ctx.fillStyle = `rgba(16, 185, 129, ${boost * 0.16})`;
            ctx.lineWidth = sim.matchFlashTimer > 0 ? 2.4 : 1.4;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            ctx.lineTo(pts[1].x, pts[1].y);
            ctx.lineTo(pts[2].x, pts[2].y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
            let cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
            if (Math.hypot(cx - this.width * 0.5, cy - this.height * 0.5) < 42) {
              cy -= 36;
            }
            if (cx > 20 && cx < this.width - 20 && cy > 20 && cy < this.height - 20) {
              ctx.font = 'bold 11px "Space Mono", monospace';
              ctx.fillStyle = "#34d399";
              ctx.textAlign = "center";
              ctx.fillText(`LOCKED: ${locked.name.toUpperCase()}`, cx, cy);
            }
            ctx.restore();
          }
        }
      }
      if (sim.selectedStarIds.length >= 2) {
        const stars = sim.selectedStarIds.map((id) => sim.starById.get(id)).filter((s) => Boolean(s));
        const pts = stars.map((s) => this.degToScreen(sim, s.yaw, s.pitch));
        ctx.save();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        if (pts.length === 3) ctx.closePath();
        ctx.stroke();
        ctx.font = '10px "Space Mono", monospace';
        ctx.fillStyle = "#a5f3fc";
        ctx.textAlign = "center";
        const pairs = pts.length === 3 ? [[0, 1], [1, 2], [2, 0]] : [[0, 1]];
        for (const [a, b] of pairs) {
          const ang = Math.hypot(stars[a].yaw - stars[b].yaw, stars[a].pitch - stars[b].pitch);
          const mx = (pts[a].x + pts[b].x) * 0.5;
          const my = (pts[a].y + pts[b].y) * 0.5;
          ctx.fillText(`${ang.toFixed(1)}\xB0`, mx, my - 5);
        }
        ctx.restore();
      }
    }
    drawTargets(sim, pxPerDeg) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      for (const target of sim.targets) {
        const pos = this.degToScreen(sim, target.yaw, target.pitch);
        const radiusPx = Math.max(20, target.angularRadius * pxPerDeg);
        const onScreen = pos.x >= -radiusPx && pos.x <= w + radiusPx && pos.y >= -radiusPx && pos.y <= h + radiusPx;
        if (onScreen) {
          const glow = ctx.createRadialGradient(
            pos.x,
            pos.y,
            radiusPx * 0.5,
            pos.x,
            pos.y,
            radiusPx * 1.55
          );
          const glowCol = target.spriteKey === "moon_amber" ? "rgba(245, 158, 11, 0.24)" : "rgba(56, 189, 248, 0.24)";
          glow.addColorStop(0, glowCol);
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, radiusPx * 1.55, 0, Math.PI * 2);
          ctx.fill();
          const sprite = this.sprites[target.spriteKey];
          if (sprite) {
            ctx.drawImage(
              sprite,
              pos.x - radiusPx,
              pos.y - radiusPx,
              radiusPx * 2,
              radiusPx * 2
            );
          } else {
            ctx.fillStyle = target.spriteKey === "moon_amber" ? "#d97706" : "#93c5fd";
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, radiusPx * 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
          const bracketColor = target.captured ? "#10b981" : target.captureProgress > 0 ? "#34d399" : "#f59e0b";
          this.drawCornerBrackets(pos.x, pos.y, radiusPx + 12, bracketColor, 2);
          if (target.captureProgress > 0 && !target.captured) {
            ctx.save();
            ctx.strokeStyle = "#10b981";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(
              pos.x,
              pos.y,
              radiusPx + 18,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * target.captureProgress
            );
            ctx.stroke();
            ctx.restore();
          }
          ctx.font = 'bold 11px "Chakra Petch", sans-serif';
          ctx.fillStyle = bracketColor;
          ctx.textAlign = "center";
          const statusTag = target.captured ? "CAPTURED \u2713" : target.captureProgress > 0 ? `CAPTURING ${Math.round(target.captureProgress * 100)}%` : "TARGET MOON";
          ctx.fillText(target.name.toUpperCase(), pos.x, pos.y + radiusPx + 26);
          ctx.font = '10px "Space Mono", monospace';
          ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
          ctx.fillText(statusTag, pos.x, pos.y + radiusPx + 39);
        } else if (!target.captured && sim.screen === "playing") {
          const dx = pos.x - w * 0.5;
          const dy = pos.y - h * 0.5;
          const angle = Math.atan2(dy, dx);
          const padX = Math.min(w * 0.42, w * 0.5 - 46);
          const padY = Math.min(h * 0.4, h * 0.5 - 42);
          const scale = Math.min(
            Math.abs(padX / (dx || 1e-3)),
            Math.abs(padY / (dy || 1e-3))
          );
          const ex = w * 0.5 + dx * scale;
          const ey = h * 0.5 + dy * scale;
          const distDeg = Math.hypot(target.yaw - sim.yaw, target.pitch - sim.pitch);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(angle);
          ctx.fillStyle = "#f59e0b";
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-7, -7);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-7, 7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.font = 'bold 10px "Space Mono", monospace';
          ctx.fillStyle = "#fcd34d";
          ctx.textAlign = "center";
          ctx.fillText(`${target.name} ${distDeg.toFixed(0)}\xB0`, ex, ey - 13);
        }
      }
    }
    drawOpticalGlare(sim, pxPerDeg) {
      const ctx = this.ctx;
      const pos = this.degToScreen(sim, sim.glare.yaw, sim.glare.pitch);
      const radiusPx = sim.glare.radiusDeg * pxPerDeg;
      ctx.save();
      const bloom = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, radiusPx);
      bloom.addColorStop(0, "rgba(224, 247, 255, 0.92)");
      bloom.addColorStop(0.28, "rgba(103, 232, 249, 0.56)");
      bloom.addColorStop(0.68, "rgba(56, 189, 248, 0.22)");
      bloom.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radiusPx, 0, Math.PI * 2);
      ctx.fill();
      const comet = this.sprites.comet_glare;
      if (comet) {
        const angle = Math.atan2(-sim.glare.vy, sim.glare.vx);
        const cw = radiusPx * 1.45;
        const ch = cw * (comet.height / comet.width);
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);
        ctx.drawImage(comet, -cw * 0.72, -ch * 0.5, cw, ch);
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(245, 158, 11, 0.68)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radiusPx * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (pos.x > -40 && pos.x < this.width + 40 && pos.y > -40 && pos.y < this.height + 40) {
        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.fillText("\u26A0 OPTICAL GLARE ZONE", pos.x, pos.y - radiusPx * 0.88 - 8);
      }
      ctx.restore();
    }
    drawCenterReticle(sim) {
      const ctx = this.ctx;
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const isLocked = sim.attitudeStatus === "LOCKED";
      const inGlare = sim.isReticleInGlare();
      const color = inGlare ? "#f59e0b" : isLocked ? "#10b981" : "#22d3ee";
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      const outerR = Math.min(this.width, this.height) * 0.13;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.stroke();
      const armInner = 18;
      const armOuter = outerR + 18;
      ctx.beginPath();
      ctx.moveTo(cx - armOuter, cy);
      ctx.lineTo(cx - armInner, cy);
      ctx.moveTo(cx + armInner, cy);
      ctx.lineTo(cx + armOuter, cy);
      ctx.moveTo(cx, cy - armOuter);
      ctx.lineTo(cx, cy - armInner);
      ctx.moveTo(cx, cy + armInner);
      ctx.lineTo(cx, cy + armOuter);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      if (sim.screen === "playing") {
        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        const label = inGlare ? "GLARE WASHOUT" : isLocked ? `LOCKED \xB1${sim.arcsecondError.toFixed(1)}\u2033` : "UNCALIBRATED";
        ctx.fillText(label, cx, cy + outerR + 30);
      }
      ctx.restore();
    }
    drawGyroMiniWidget(sim) {
      const ctx = this.ctx;
      const r = 21;
      const pad = 16;
      const x1 = pad + r + 8;
      const x2 = x1 + r * 2 + 16;
      const y = this.height - pad - r - 18;
      ctx.save();
      ctx.fillStyle = "rgba(4, 10, 22, 0.72)";
      ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pad, y - r - 14, r * 4 + 34, r * 2 + 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 9px "Space Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText("REACTION WHEELS", pad + (r * 4 + 34) * 0.5, y - r - 3);
      this.drawSingleFlywheel(x1, y, r, sim.wheelAngleX, sim.wheelX, "YAW");
      this.drawSingleFlywheel(x2, y, r, sim.wheelAngleY, sim.wheelY, "PITCH");
      if (sim.thrusterFxTimer > 0) {
        ctx.font = 'bold 9px "Space Mono", monospace';
        ctx.fillStyle = "#38bdf8";
        ctx.textAlign = "left";
        ctx.fillText("RCS DESAT BURN", pad + r * 4 + 42, y + 3);
      }
      ctx.restore();
    }
    drawSingleFlywheel(cx, cy, r, angle, momentumPct, label) {
      const ctx = this.ctx;
      const absM = Math.abs(momentumPct);
      const col = absM >= 90 ? "#ef4444" : absM >= 65 ? "#f59e0b" : "#22d3ee";
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(angle);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.72)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
        ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.font = '9px "Space Mono", monospace';
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + r + 11);
    }
    drawSensorFrame(sim) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.strokeStyle = sim.desatActive ? "rgba(56, 189, 248, 0.65)" : "rgba(34, 211, 238, 0.25)";
      ctx.lineWidth = 2;
      const len = 18;
      const m = 8;
      ctx.beginPath();
      ctx.moveTo(m, m + len);
      ctx.lineTo(m, m);
      ctx.lineTo(m + len, m);
      ctx.moveTo(w - m - len, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, m + len);
      ctx.moveTo(m, h - m - len);
      ctx.lineTo(m, h - m);
      ctx.lineTo(m + len, h - m);
      ctx.moveTo(w - m - len, h - m);
      ctx.lineTo(w - m, h - m);
      ctx.lineTo(w - m, h - m - len);
      ctx.stroke();
      ctx.restore();
    }
    drawCornerBrackets(cx, cy, halfSize, color, lineWidth) {
      const ctx = this.ctx;
      const b = Math.max(5, halfSize * 0.35);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(cx - halfSize, cy - halfSize + b);
      ctx.lineTo(cx - halfSize, cy - halfSize);
      ctx.lineTo(cx - halfSize + b, cy - halfSize);
      ctx.moveTo(cx + halfSize - b, cy - halfSize);
      ctx.lineTo(cx + halfSize, cy - halfSize);
      ctx.lineTo(cx + halfSize, cy - halfSize + b);
      ctx.moveTo(cx - halfSize, cy + halfSize - b);
      ctx.lineTo(cx - halfSize, cy + halfSize);
      ctx.lineTo(cx - halfSize + b, cy + halfSize);
      ctx.moveTo(cx + halfSize - b, cy + halfSize);
      ctx.lineTo(cx + halfSize, cy + halfSize);
      ctx.lineTo(cx + halfSize, cy + halfSize - b);
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/simulation.ts
  var StarTrackerSim = class {
    stars;
    constellations;
    starById;
    screen = "title";
    paused = false;
    missionIndex = 0;
    mission = MISSIONS[0];
    missionTime = 0;
    score = 0;
    lives = 3;
    // Propellant/mission integrity indicator for standard GameHandle
    // Spacecraft attitude (degrees) & angular rates (deg/s)
    yaw = 0;
    pitch = 0;
    yawRate = 0;
    pitchRate = 0;
    // Reaction wheels angular momentum in [-100, +100] % (maps to -6000..+6000 RPM)
    wheelX = 0;
    wheelY = 0;
    wheelAngleX = 0;
    // visual spin radians
    wheelAngleY = 0;
    // Propellant % (0..100)
    fuel = 100;
    desatActive = false;
    desatTimer = 0;
    saturationAlertX = false;
    saturationAlertY = false;
    // Star tracker calibration
    attitudeStatus = "UNCALIBRATED";
    arcsecondError = 420;
    bestArcsecThisMission = 999;
    timeSinceLock = 0;
    selectedStarIds = [];
    lockedConstellationId = null;
    activeCatalogHintId = "lyra_arrow";
    // Visual feedback timers
    matchFlashTimer = 0;
    mismatchFlashTimer = 0;
    mismatchStarIds = [];
    thrusterFxTimer = 0;
    glareAlertCooldown = 0;
    titleDriftTime = 0;
    // Mission objects
    targets = [];
    glare = {
      active: false,
      yaw: -60,
      pitch: 20,
      radiusDeg: 11,
      vx: 0,
      vy: 0,
      intensity: 0,
      name: "Comet Halcyon"
    };
    // Interactive tutorial state (Mission 1)
    tutorialStep = 0;
    glareConceptTriggered = false;
    desatConceptTriggered = false;
    captureConceptTriggered = false;
    wheelsConceptTriggered = false;
    // Current input
    input = {
      torqueX: 0,
      torqueY: 0,
      desat: false,
      holdRate: false
    };
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      const catalog = buildSkyCatalog();
      this.stars = catalog.stars;
      this.constellations = catalog.constellations;
      this.starById = new Map(this.stars.map((s) => [s.id, s]));
      this.loadMission(1, false);
      this.screen = "title";
    }
    loadMission(missionId, startPlaying = true) {
      const idx = Math.max(0, Math.min(MISSIONS.length - 1, missionId - 1));
      this.missionIndex = idx;
      this.mission = MISSIONS[idx];
      this.missionTime = 0;
      this.yaw = this.mission.startYaw;
      this.pitch = this.mission.startPitch;
      this.yawRate = 0;
      this.pitchRate = 0;
      this.wheelX = this.mission.startWheelX;
      this.wheelY = this.mission.startWheelY;
      this.fuel = 100;
      this.desatActive = false;
      this.desatTimer = 0;
      this.saturationAlertX = false;
      this.saturationAlertY = false;
      this.attitudeStatus = "UNCALIBRATED";
      this.arcsecondError = 385;
      this.bestArcsecThisMission = 999;
      this.timeSinceLock = 0;
      this.selectedStarIds = [];
      this.lockedConstellationId = null;
      this.matchFlashTimer = 0;
      this.mismatchFlashTimer = 0;
      this.mismatchStarIds = [];
      this.thrusterFxTimer = 0;
      this.targets = this.mission.targets.map((t) => ({
        ...t,
        captureProgress: 0,
        captured: false
      }));
      this.glare = {
        active: this.mission.hasGlare,
        yaw: this.mission.glareStartYaw,
        pitch: this.mission.glareStartPitch,
        radiusDeg: this.mission.glareRadius,
        vx: this.mission.glareVx,
        vy: this.mission.glareVy,
        intensity: this.mission.hasGlare ? 1 : 0,
        name: "Comet Halcyon"
      };
      if (this.mission.requiredConstellationId) {
        this.activeCatalogHintId = this.mission.requiredConstellationId;
      } else {
        let bestId = this.constellations[0].id;
        let bestDist = Infinity;
        for (const c of this.constellations) {
          const d = Math.hypot(c.centerYaw - this.yaw, c.centerPitch - this.pitch);
          if (d < bestDist) {
            bestDist = d;
            bestId = c.id;
          }
        }
        this.activeCatalogHintId = bestId;
      }
      this.tutorialStep = this.mission.isTutorial ? 0 : 4;
      this.glareConceptTriggered = false;
      this.desatConceptTriggered = false;
      this.captureConceptTriggered = false;
      this.wheelsConceptTriggered = false;
      if (startPlaying) {
        this.screen = "playing";
        this.paused = false;
        if (this.mission.isTutorial) {
          this.callbacks.onTriggerConcept("star_tracker");
        } else if (this.mission.hasGlare) {
          this.callbacks.onTriggerConcept("optical_glare");
          this.glareConceptTriggered = true;
        }
      }
    }
    getTutorialInfo() {
      if (!this.mission.isTutorial || this.screen !== "playing") return null;
      switch (this.tutorialStep) {
        case 0:
          return {
            step: 0,
            title: "STEP 1/4: LOCK STAR TRIANGLE",
            instruction: "Click or tap the 3 glowing cyan stars of Lyra Arrow in the viewport to match the Star Catalog and lock attitude.",
            highlightElement: "canvas"
          };
        case 1:
          return {
            step: 1,
            title: "STEP 2/4: SLEW WITH REACTION WHEELS",
            instruction: "Use the Reaction Wheel Slew Pad (or WASD / Arrow Keys) to spin the internal wheels and aim at moon Europa-7.",
            highlightElement: "wheels"
          };
        case 2:
          return {
            step: 2,
            title: "STEP 3/4: OPTICAL SCIENCE CAPTURE",
            instruction: "Hold the center crosshair steady on Europa-7 until the emerald Science Capture ring reaches 100%.",
            highlightElement: "canvas"
          };
        case 3:
          return {
            step: 3,
            title: "STEP 4/4: DESATURATE REACTION WHEELS",
            instruction: "Slewing spun up your wheels! Press FIRE DESAT THRUSTERS (or Space) to brake wheel RPM below 20%.",
            highlightElement: "desat"
          };
        default:
          return null;
      }
    }
    isPointInGlare(yaw, pitch) {
      if (!this.glare.active) return false;
      const dist = Math.hypot(yaw - this.glare.yaw, pitch - this.glare.pitch);
      return dist < this.glare.radiusDeg * 0.88;
    }
    isReticleInGlare() {
      return this.isPointInGlare(this.yaw, this.pitch);
    }
    selectStar(starId) {
      if (this.screen !== "playing" || this.paused) return;
      const star = this.starById.get(starId);
      if (!star) return;
      if (this.isPointInGlare(star.yaw, star.pitch)) {
        this.callbacks.onSfx("glare_alert");
        this.callbacks.onToast(
          "Star washed out by comet glare! Pick stars outside the bright glare zone.",
          "amber"
        );
        return;
      }
      const existingIdx = this.selectedStarIds.indexOf(starId);
      if (existingIdx >= 0) {
        this.selectedStarIds.splice(existingIdx, 1);
        this.callbacks.onSfx("ui_click");
        return;
      }
      if (this.selectedStarIds.length >= 3) {
        this.selectedStarIds = [];
      }
      this.selectedStarIds.push(starId);
      this.callbacks.onSfx("star_select");
      if (this.selectedStarIds.length === 3) {
        this.evaluateSelectedTriangle();
      }
    }
    clearSelection() {
      this.selectedStarIds = [];
    }
    evaluateSelectedTriangle() {
      const selSet = new Set(this.selectedStarIds);
      const matched = this.constellations.find(
        (c) => c.starIds.every((id) => selSet.has(id))
      );
      if (matched) {
        this.attitudeStatus = "LOCKED";
        this.lockedConstellationId = matched.id;
        this.activeCatalogHintId = matched.id;
        this.timeSinceLock = 0;
        const precision = 1.6 + Math.abs(this.yawRate) * 0.25 + Math.abs(this.pitchRate) * 0.25;
        this.arcsecondError = Math.round(Math.min(8.5, precision) * 10) / 10;
        this.bestArcsecThisMission = Math.min(this.bestArcsecThisMission, this.arcsecondError);
        this.matchFlashTimer = 1.35;
        this.score += 250;
        this.callbacks.onSfx("star_lock");
        this.callbacks.onToast(
          `ATTITUDE LOCKED: ${matched.name} (${this.arcsecondError.toFixed(1)}\u2033 accuracy)`,
          "emerald"
        );
        if (this.mission.isTutorial && this.tutorialStep === 0) {
          this.tutorialStep = 1;
          this.callbacks.onTriggerConcept("arcseconds");
          if (!this.wheelsConceptTriggered) {
            this.wheelsConceptTriggered = true;
          }
        }
      } else {
        this.mismatchStarIds = [...this.selectedStarIds];
        this.mismatchFlashTimer = 0.85;
        this.selectedStarIds = [];
        this.callbacks.onSfx("star_mismatch");
        this.callbacks.onToast(
          "Triangle mismatch \u2014 match 3 stars from a Star Catalog pattern.",
          "amber"
        );
      }
    }
    triggerDesatPulse(durationSec = 0.55) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.fuel <= 0.5) {
        this.callbacks.onToast("Propellant depleted! Conserve fuel on next mission.", "red");
        return;
      }
      this.desatTimer = Math.max(this.desatTimer, durationSec);
      this.callbacks.onSfx("thruster");
    }
    zeroRates() {
      if (this.screen !== "playing" || this.paused) return;
      const transferX = Math.max(-18, Math.min(18, this.yawRate * 1.1));
      const transferY = Math.max(-18, Math.min(18, this.pitchRate * 1.1));
      this.wheelX = Math.max(-100, Math.min(100, this.wheelX + transferX));
      this.wheelY = Math.max(-100, Math.min(100, this.wheelY + transferY));
      this.yawRate *= 0.12;
      this.pitchRate *= 0.12;
      this.callbacks.onSfx("ui_click");
    }
    step(rawDt) {
      const dt = Math.min(0.05, Math.max(0, rawDt));
      if (dt <= 0) return;
      if (this.screen === "title") {
        this.titleDriftTime += dt;
        this.yaw = Math.sin(this.titleDriftTime * 0.14) * 14;
        this.pitch = Math.cos(this.titleDriftTime * 0.11) * 7;
        this.wheelAngleX += dt * 1.8;
        this.wheelAngleY -= dt * 1.2;
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      this.missionTime += dt;
      if (this.matchFlashTimer > 0) {
        this.matchFlashTimer = Math.max(0, this.matchFlashTimer - dt);
        if (this.matchFlashTimer === 0 && this.selectedStarIds.length === 3) {
          this.selectedStarIds = [];
        }
      }
      if (this.mismatchFlashTimer > 0) {
        this.mismatchFlashTimer = Math.max(0, this.mismatchFlashTimer - dt);
        if (this.mismatchFlashTimer === 0) this.mismatchStarIds = [];
      }
      if (this.glareAlertCooldown > 0) {
        this.glareAlertCooldown = Math.max(0, this.glareAlertCooldown - dt);
      }
      const reqTx = Math.max(-1, Math.min(1, this.input.torqueX));
      const reqTy = Math.max(-1, Math.min(1, this.input.torqueY));
      const maxRate = 18;
      const accelPerTorque = 24;
      const wheelLoadRate = 24;
      const satXBlocked = reqTx > 0.05 && this.wheelX <= -99.5 || reqTx < -0.05 && this.wheelX >= 99.5;
      const satYBlocked = reqTy > 0.05 && this.wheelY <= -99.5 || reqTy < -0.05 && this.wheelY >= 99.5;
      this.saturationAlertX = Math.abs(this.wheelX) >= 92;
      this.saturationAlertY = Math.abs(this.wheelY) >= 92;
      if (!satXBlocked && Math.abs(reqTx) > 0.02) {
        this.yawRate += reqTx * accelPerTorque * dt;
        this.wheelX -= reqTx * wheelLoadRate * dt;
      } else if (this.input.holdRate || Math.abs(reqTx) <= 0.02) {
        const damp = this.input.holdRate ? 8.5 : 3.4;
        this.yawRate *= Math.exp(-damp * dt);
        if (Math.abs(this.yawRate) < 0.04) this.yawRate = 0;
      }
      if (!satYBlocked && Math.abs(reqTy) > 0.02) {
        this.pitchRate += reqTy * accelPerTorque * dt;
        this.wheelY -= reqTy * wheelLoadRate * dt;
      } else if (this.input.holdRate || Math.abs(reqTy) <= 0.02) {
        const damp = this.input.holdRate ? 8.5 : 3.4;
        this.pitchRate *= Math.exp(-damp * dt);
        if (Math.abs(this.pitchRate) < 0.04) this.pitchRate = 0;
      }
      this.wheelX += this.mission.disturbanceTorqueX * dt;
      this.wheelY += this.mission.disturbanceTorqueY * dt;
      const wantsDesat = (this.input.desat || this.desatTimer > 0) && this.fuel > 0;
      if (this.desatTimer > 0) {
        this.desatTimer = Math.max(0, this.desatTimer - dt);
      }
      if (wantsDesat && (Math.abs(this.wheelX) > 1.5 || Math.abs(this.wheelY) > 1.5)) {
        this.desatActive = true;
        this.thrusterFxTimer = 0.25;
        const desatRate = 62;
        const fuelBurnRate = 8;
        if (Math.abs(this.wheelX) > 0.5) {
          const stepX = Math.sign(this.wheelX) * Math.min(Math.abs(this.wheelX), desatRate * dt);
          this.wheelX -= stepX;
        }
        if (Math.abs(this.wheelY) > 0.5) {
          const stepY = Math.sign(this.wheelY) * Math.min(Math.abs(this.wheelY), desatRate * dt);
          this.wheelY -= stepY;
        }
        this.fuel = Math.max(0, this.fuel - fuelBurnRate * dt);
      } else {
        this.desatActive = false;
        if (this.thrusterFxTimer > 0) {
          this.thrusterFxTimer = Math.max(0, this.thrusterFxTimer - dt);
        }
      }
      this.wheelX = Math.max(-100, Math.min(100, this.wheelX));
      this.wheelY = Math.max(-100, Math.min(100, this.wheelY));
      this.yawRate = Math.max(-maxRate, Math.min(maxRate, this.yawRate));
      this.pitchRate = Math.max(-maxRate, Math.min(maxRate, this.pitchRate));
      this.yaw = Math.max(-72, Math.min(72, this.yaw + this.yawRate * dt));
      this.pitch = Math.max(-46, Math.min(46, this.pitch + this.pitchRate * dt));
      this.wheelAngleX += this.wheelX / 100 * 14 * dt;
      this.wheelAngleY += this.wheelY / 100 * 14 * dt;
      if (!this.desatConceptTriggered && (Math.abs(this.wheelX) >= 72 || Math.abs(this.wheelY) >= 72)) {
        this.desatConceptTriggered = true;
        this.callbacks.onTriggerConcept("desaturation");
      }
      this.lives = this.fuel > 66 ? 3 : this.fuel > 33 ? 2 : this.fuel > 0 ? 1 : 0;
      if (this.glare.active) {
        this.glare.yaw += this.glare.vx * dt;
        this.glare.pitch += this.glare.vy * dt;
        if (this.glare.yaw > 58 || this.glare.yaw < -58) this.glare.vx *= -1;
        if (this.glare.pitch > 32 || this.glare.pitch < -32) this.glare.vy *= -1;
        if (this.isReticleInGlare()) {
          if (this.glareAlertCooldown <= 0) {
            this.glareAlertCooldown = 4.5;
            this.callbacks.onSfx("glare_alert");
          }
          if (this.attitudeStatus === "LOCKED") {
            this.arcsecondError += 9.5 * dt;
          }
        }
      }
      if (this.attitudeStatus === "LOCKED") {
        this.timeSinceLock += dt;
        const slewDrift = (Math.abs(this.yawRate) + Math.abs(this.pitchRate)) * 0.04;
        this.arcsecondError += (0.14 + slewDrift) * dt;
        if (this.arcsecondError > 38) {
          this.attitudeStatus = "DRIFTING";
          this.callbacks.onToast(
            "Gyro drift detected \u2014 match a 3-star triangle to re-lock arcsecond precision!",
            "amber"
          );
        }
      } else if (this.attitudeStatus === "DRIFTING") {
        this.arcsecondError = Math.min(480, this.arcsecondError + 2.2 * dt);
      }
      for (const target of this.targets) {
        target.yaw += target.orbitSpeedYaw * dt;
        target.pitch += target.orbitSpeedPitch * dt;
        if (target.yaw > 62 || target.yaw < -62) target.orbitSpeedYaw *= -1;
        if (target.pitch > 36 || target.pitch < -36) target.orbitSpeedPitch *= -1;
        if (target.captured) continue;
        const distToReticle = Math.hypot(target.yaw - this.yaw, target.pitch - this.pitch);
        const steady = Math.hypot(this.yawRate, this.pitchRate) < 5.5;
        const aligned = distToReticle <= target.angularRadius + 2.1;
        const calibrated = this.attitudeStatus === "LOCKED";
        const clearOfGlare = !this.isReticleInGlare();
        if (this.mission.isTutorial && this.tutorialStep === 1 && distToReticle < 6.5) {
          this.tutorialStep = 2;
          if (!this.captureConceptTriggered) {
            this.captureConceptTriggered = true;
            this.callbacks.onTriggerConcept("science_capture");
          }
        }
        if (aligned && steady && calibrated && clearOfGlare) {
          target.captureProgress = Math.min(1, target.captureProgress + dt / 2.6);
          if (target.captureProgress >= 1) {
            target.captured = true;
            const accuracyBonus = Math.round(Math.max(100, 400 - this.arcsecondError * 8));
            this.score += 300 + accuracyBonus;
            this.callbacks.onSfx("science_capture");
            this.callbacks.onToast(
              `SCIENCE CAPTURED: ${target.name} (+${300 + accuracyBonus} pts)`,
              "emerald"
            );
            if (this.mission.isTutorial && this.tutorialStep <= 2) {
              if (Math.hypot(this.wheelX, this.wheelY) < 38) {
                this.wheelX = this.wheelX >= 0 ? 48 : -48;
              }
              this.tutorialStep = 3;
              if (!this.desatConceptTriggered) {
                this.desatConceptTriggered = true;
                this.callbacks.onTriggerConcept("desaturation");
              }
            }
          }
        } else {
          target.captureProgress = Math.max(0, target.captureProgress - dt * 0.28);
        }
      }
      if (this.mission.isTutorial && this.tutorialStep === 3) {
        if (Math.abs(this.wheelX) <= 20 && Math.abs(this.wheelY) <= 20) {
          this.tutorialStep = 4;
          this.completeCurrentMission();
          return;
        }
      }
      if (!this.mission.isTutorial) {
        const allCaptured = this.targets.every((t) => t.captured);
        if (allCaptured) {
          this.completeCurrentMission();
          return;
        }
      }
      if (this.fuel <= 0 && Math.abs(this.wheelX) >= 99.5 && Math.abs(this.wheelY) >= 99.5) {
        this.screen = "gameover";
        this.callbacks.onGameOver(
          "Both reaction wheels saturated with 0% propellant remaining \u2014 spacecraft lost attitude authority."
        );
      }
    }
    completeCurrentMission() {
      const fuelBonus = Math.round(this.fuel * 4);
      const precisionBonus = Math.round(Math.max(0, 300 - this.bestArcsecThisMission * 12));
      const earned = 500 + fuelBonus + precisionBonus;
      this.score += earned;
      this.screen = "mission_complete";
      this.callbacks.onSfx("mission_complete");
      this.callbacks.onMissionComplete(this.mission, {
        missionId: this.mission.id,
        missionTitle: this.mission.title,
        scoreEarned: earned,
        totalScore: this.score,
        bestArcsec: this.bestArcsecThisMission < 900 ? this.bestArcsecThisMission : this.arcsecondError,
        fuelRemaining: Math.round(this.fuel),
        timeSeconds: Math.round(this.missionTime),
        hasNextMission: this.missionIndex + 1 < MISSIONS.length
      });
    }
    getSnapshot() {
      const targetsCaptured = this.targets.filter((t) => t.captured).length;
      return {
        screen: this.screen,
        score: Math.round(this.score),
        lives: this.lives,
        missionId: this.mission.id,
        missionTitle: this.mission.title,
        yaw: Math.round(this.yaw * 100) / 100,
        pitch: Math.round(this.pitch * 100) / 100,
        yawRate: Math.round(this.yawRate * 100) / 100,
        pitchRate: Math.round(this.pitchRate * 100) / 100,
        wheelX: Math.round(this.wheelX * 10) / 10,
        wheelY: Math.round(this.wheelY * 10) / 10,
        fuel: Math.round(this.fuel * 10) / 10,
        attitudeStatus: this.attitudeStatus,
        arcsecondError: Math.round(this.arcsecondError * 10) / 10,
        selectedStarIds: [...this.selectedStarIds],
        lockedConstellationId: this.lockedConstellationId,
        targetsCaptured,
        targetsTotal: this.targets.length,
        glareActive: this.glare.active,
        glareWashingReticle: this.isReticleInGlare(),
        tutorialStep: this.tutorialStep,
        paused: this.paused,
        player: {
          x: Math.round(this.yaw * 100) / 100,
          y: Math.round(this.pitch * 100) / 100,
          yaw: Math.round(this.yaw * 100) / 100,
          pitch: Math.round(this.pitch * 100) / 100,
          fuel: Math.round(this.fuel * 10) / 10,
          wheelX: Math.round(this.wheelX * 10) / 10,
          wheelY: Math.round(this.wheelY * 10) / 10,
          attitudeStatus: this.attitudeStatus
        }
      };
    }
  };

  // src/main.ts
  function $(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }
  var StarTrackerApp = class {
    sim;
    renderer;
    audio;
    save = structuredClone(DEFAULT_SAVE);
    selectedTitleMissionId = 1;
    conceptQueue = [];
    activeConcept = null;
    toastTimer = 0;
    // Input state
    keys = /* @__PURE__ */ new Set();
    padTorqueX = 0;
    padTorqueY = 0;
    padDesat = false;
    scriptTorqueX = null;
    scriptTorqueY = null;
    lastFrameMs = 0;
    hudThrottle = 0;
    rafId = 0;
    constructor() {
      this.audio = new SpaceAudioController();
      const canvas = $("tracker-canvas");
      this.renderer = new StarTrackerRenderer(canvas);
      this.sim = new StarTrackerSim({
        onSfx: (key) => this.audio.play(key),
        onTriggerConcept: (id) => this.enqueueConcept(id),
        onToast: (msg, tone) => this.showToast(msg, tone),
        onMissionComplete: (_m, summary) => this.handleMissionComplete(summary),
        onGameOver: (reason) => this.handleGameOver(reason)
      });
      this.bindUI();
      this.buildCatalogUI();
      this.buildGlossaryUI();
      this.renderMissionSelect();
      this.exposeWindowGame();
    }
    async init() {
      const [loadedSave] = await Promise.all([
        loadState("star_tracker_save", DEFAULT_SAVE).catch(
          () => structuredClone(DEFAULT_SAVE)
        ),
        this.renderer.loadSprites(),
        this.audio.preload(),
        document.fonts?.ready ?? Promise.resolve()
      ]);
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loadedSave && typeof loadedSave === "object" ? loadedSave : {},
        seenConcepts: Array.isArray(loadedSave?.seenConcepts) ? loadedSave.seenConcepts : [],
        completedMissions: Array.isArray(loadedSave?.completedMissions) ? loadedSave.completedMissions : []
      };
      this.renderMissionSelect();
      registerAutoSave(
        () => ({
          star_tracker_save: this.save
        }),
        { intervalMs: 15e3 }
      );
      this.renderer.resize();
      this.updateHUD();
      this.lastFrameMs = performance.now();
      this.loop(this.lastFrameMs);
    }
    bindUI() {
      window.addEventListener("resize", () => this.renderer.resize());
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        $("control-hint-mode").textContent = "TOUCH PAD";
        $("btn-desat").textContent = "FIRE DESAT THRUSTERS";
      }
      const canvas = $("tracker-canvas");
      canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const star = this.renderer.findStarAt(this.sim, x, y);
        if (star) {
          this.sim.selectStar(star.id);
          this.updateCatalogSelectionState();
        }
      });
      $("btn-start").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        this.startMission(this.selectedTitleMissionId);
      });
      $("btn-concept-ok").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        this.dismissActiveConcept();
      });
      $("btn-glossary").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        this.sim.paused = true;
        $("overlay-glossary").classList.remove("hidden");
      });
      $("btn-glossary-close").addEventListener("click", () => {
        this.audio.play("ui_click");
        $("overlay-glossary").classList.add("hidden");
        if (!this.activeConcept && this.sim.screen === "playing") {
          this.sim.paused = false;
        }
      });
      const updateMuteLabel = () => {
        $("btn-mute").textContent = this.audio.isMuted() ? "MUTED" : "AUDIO ON";
      };
      updateMuteLabel();
      $("btn-mute").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        updateMuteLabel();
      });
      $("tab-wheels").addEventListener("click", () => {
        this.audio.play("ui_click");
        $("control-deck").classList.remove("show-catalog");
        $("tab-wheels").classList.add("active");
        $("tab-catalog").classList.remove("active");
      });
      $("tab-catalog").addEventListener("click", () => {
        this.audio.play("ui_click");
        $("control-deck").classList.add("show-catalog");
        $("tab-catalog").classList.add("active");
        $("tab-wheels").classList.remove("active");
      });
      $("btn-next-mission").addEventListener("click", () => {
        this.audio.play("ui_click");
        const nextId = Math.min(MISSIONS.length, this.sim.mission.id + 1);
        this.startMission(nextId);
      });
      $("btn-replay-mission").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.startMission(this.sim.mission.id);
      });
      $("btn-retry-gameover").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.startMission(this.sim.mission.id);
      });
      const dirButtons = document.querySelectorAll(".slew-btn[data-dir]");
      const setDir = (dir, pressed) => {
        if (dir === "left") this.padTorqueX = pressed ? -1 : 0;
        if (dir === "right") this.padTorqueX = pressed ? 1 : 0;
        if (dir === "up") this.padTorqueY = pressed ? 1 : 0;
        if (dir === "down") this.padTorqueY = pressed ? -1 : 0;
      };
      dirButtons.forEach((btn) => {
        const dir = btn.dataset.dir ?? "";
        btn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          btn.setPointerCapture(e.pointerId);
          btn.classList.add("active");
          setDir(dir, true);
        });
        const release = () => {
          btn.classList.remove("active");
          setDir(dir, false);
        };
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
      });
      $("btn-zero-rate").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.zeroRates();
      });
      const desatBtn = $("btn-desat");
      desatBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        desatBtn.setPointerCapture(e.pointerId);
        desatBtn.classList.add("firing");
        this.padDesat = true;
        this.sim.triggerDesatPulse(0.45);
      });
      const endDesat = () => {
        desatBtn.classList.remove("firing");
        this.padDesat = false;
      };
      desatBtn.addEventListener("pointerup", endDesat);
      desatBtn.addEventListener("pointercancel", endDesat);
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight" || code === "Space") {
          e.preventDefault();
        }
        this.audio.unlockAndStartBgm();
        if (code === "Enter" && this.activeConcept) {
          this.dismissActiveConcept();
          return;
        }
        if (code === "Space" && !this.keys.has("Space") && this.sim.screen === "playing") {
          this.sim.triggerDesatPulse(0.45);
        }
        if ((code === "KeyH" || code === "ShiftLeft") && this.sim.screen === "playing") {
          this.sim.zeroRates();
        }
        this.keys.add(code);
      });
      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });
      window.addEventListener("blur", () => {
        this.keys.clear();
        this.padTorqueX = 0;
        this.padTorqueY = 0;
        this.padDesat = false;
      });
    }
    renderMissionSelect() {
      const list = $("mission-select-list");
      list.innerHTML = "";
      for (const m of MISSIONS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mission-option${m.id === this.selectedTitleMissionId ? " selected" : ""}`;
        const done = this.save.completedMissions.includes(m.id);
        btn.innerHTML = `
        <div>
          <div class="mission-option-title">${m.code}: ${m.title}${done ? " \u2713" : ""}</div>
          <div class="mission-option-desc">${m.isTutorial ? "Interactive Guided Tutorial" : `${m.targets.length} Moon Targets${m.hasGlare ? " \u2022 Comet Glare" : ""}`}</div>
        </div>
        <span class="mission-code">${m.id === this.selectedTitleMissionId ? "READY" : "SELECT"}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click");
          this.selectedTitleMissionId = m.id;
          this.renderMissionSelect();
        });
        list.appendChild(btn);
      }
    }
    buildCatalogUI() {
      const grid = $("catalog-grid");
      grid.innerHTML = "";
      for (const c of this.sim.constellations) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cat-item";
        btn.dataset.constId = c.id;
        const pts = c.previewPoints.map((p) => `${(p.x * 34).toFixed(1)},${(p.y * 34).toFixed(1)}`).join(" ");
        const circles = c.previewPoints.map(
          (p) => `<circle cx="${(p.x * 34).toFixed(1)}" cy="${(p.y * 34).toFixed(1)}" r="2.2" fill="#e0f2fe" />`
        ).join("");
        const sector = `${c.centerYaw >= 0 ? "E" : "W"}${Math.abs(Math.round(c.centerYaw))}\xB0 ${c.centerPitch >= 0 ? "N" : "S"}${Math.abs(Math.round(c.centerPitch))}\xB0`;
        btn.innerHTML = `
        <svg class="cat-svg" viewBox="0 0 34 34" aria-hidden="true">
          <polygon points="${pts}" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="1.2" />
          ${circles}
        </svg>
        <div class="cat-meta">
          <span class="cat-name">${c.name}</span>
          <span class="cat-sector">${sector}</span>
        </div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click");
          this.sim.activeCatalogHintId = c.id;
          this.showToast(`${c.name} (${sector}) \u2014 ${c.description}`, "cyan");
          this.updateCatalogSelectionState();
        });
        grid.appendChild(btn);
      }
      this.updateCatalogSelectionState();
    }
    updateCatalogSelectionState() {
      const items = document.querySelectorAll(".cat-item");
      items.forEach((el) => {
        const id = el.dataset.constId;
        el.classList.toggle("active", id === this.sim.activeCatalogHintId);
        el.classList.toggle(
          "locked",
          this.sim.attitudeStatus === "LOCKED" && id === this.sim.lockedConstellationId
        );
      });
    }
    buildGlossaryUI() {
      const list = $("glossary-list");
      list.innerHTML = "";
      for (const id of CONCEPT_ORDER) {
        const c = CONCEPTS[id];
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <div class="title-eyebrow" style="margin-bottom:2px;">${c.badge}</div>
        <h4>${c.title}</h4>
        <p>${c.plainExplanation}</p>
        <div class="mini-fact"><strong>Space Fact:</strong> ${c.realWorldFact}</div>
      `;
        list.appendChild(div);
      }
    }
    startMission(missionId = 1) {
      document.body.classList.remove("screen-title");
      $("overlay-title").classList.add("hidden");
      $("overlay-complete").classList.add("hidden");
      $("overlay-gameover").classList.add("hidden");
      $("overlay-glossary").classList.add("hidden");
      this.conceptQueue = [];
      this.activeConcept = null;
      $("overlay-concept").classList.add("hidden");
      this.sim.loadMission(missionId, true);
      this.renderer.resize();
      this.updateCatalogSelectionState();
      this.updateHUD();
    }
    enqueueConcept(id) {
      if (this.save.seenConcepts.includes(id)) return;
      if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
      this.conceptQueue.push(id);
      if (!this.activeConcept) {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.activeConcept = null;
        $("overlay-concept").classList.add("hidden");
        if (this.sim.screen === "playing") this.sim.paused = false;
        return;
      }
      this.activeConcept = next;
      const entry = CONCEPTS[next];
      $("concept-badge").textContent = entry.badge;
      $("concept-title").textContent = entry.title;
      $("concept-body").textContent = entry.plainExplanation;
      $("concept-fact").textContent = entry.realWorldFact;
      $("overlay-concept").classList.remove("hidden");
      this.sim.paused = true;
    }
    dismissActiveConcept() {
      if (!this.activeConcept) return;
      if (!this.save.seenConcepts.includes(this.activeConcept)) {
        this.save.seenConcepts.push(this.activeConcept);
        void saveState("star_tracker_save", this.save);
      }
      this.showNextConcept();
    }
    showToast(msg, tone = "cyan") {
      const el = $("toast");
      el.textContent = msg;
      el.className = `show ${tone}`;
      this.toastTimer = 3.4;
    }
    handleMissionComplete(summary) {
      if (!this.save.completedMissions.includes(summary.missionId)) {
        this.save.completedMissions.push(summary.missionId);
      }
      this.save.highestMissionUnlocked = Math.max(
        this.save.highestMissionUnlocked,
        Math.min(MISSIONS.length, summary.missionId + 1)
      );
      this.save.bestScore = Math.max(this.save.bestScore, summary.totalScore);
      void saveState("star_tracker_save", this.save);
      $("complete-title").textContent = `${this.sim.mission.code}: ${summary.missionTitle}`;
      $("sum-arcsec").textContent = `\xB1${summary.bestArcsec.toFixed(1)}\u2033`;
      $("sum-fuel").textContent = `${summary.fuelRemaining}%`;
      $("sum-earned").textContent = `+${summary.scoreEarned}`;
      $("sum-total").textContent = `${summary.totalScore}`;
      const nextBtn = $("btn-next-mission");
      nextBtn.style.display = summary.hasNextMission ? "block" : "none";
      $("overlay-complete").classList.remove("hidden");
      this.renderMissionSelect();
    }
    handleGameOver(reason) {
      $("gameover-reason").textContent = reason;
      $("overlay-gameover").classList.remove("hidden");
    }
    pollInputs() {
      let tx = this.padTorqueX;
      let ty = this.padTorqueY;
      let desat = this.padDesat;
      if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) tx -= 1;
      if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) tx += 1;
      if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) ty += 1;
      if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) ty -= 1;
      if (this.keys.has("Space")) desat = true;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const gp of pads) {
          if (!gp) continue;
          const ax = Math.abs(gp.axes[0] ?? 0) > 0.18 ? gp.axes[0] : 0;
          const ay = Math.abs(gp.axes[1] ?? 0) > 0.18 ? -gp.axes[1] : 0;
          tx += ax;
          ty += ay;
          if (gp.buttons[0]?.pressed) desat = true;
          if (gp.buttons[1]?.pressed) this.sim.zeroRates();
          break;
        }
      }
      if (this.scriptTorqueX !== null) tx = this.scriptTorqueX;
      if (this.scriptTorqueY !== null) ty = this.scriptTorqueY;
      this.sim.input.torqueX = Math.max(-1, Math.min(1, tx));
      this.sim.input.torqueY = Math.max(-1, Math.min(1, ty));
      this.sim.input.desat = desat;
    }
    updateBipolarBar(el, pct) {
      const abs = Math.min(100, Math.abs(pct));
      const halfW = abs * 0.5;
      if (pct >= 0) {
        el.style.left = "50%";
        el.style.width = `${halfW}%`;
      } else {
        el.style.left = `${50 - halfW}%`;
        el.style.width = `${halfW}%`;
      }
      el.style.backgroundColor = abs >= 90 ? "var(--red)" : abs >= 65 ? "var(--amber)" : "var(--emerald)";
    }
    updateHUD() {
      const s = this.sim;
      $("hud-mission-code").textContent = s.mission.code;
      $("hud-mission-title").textContent = s.mission.title;
      $("hud-score").textContent = `${Math.round(s.score)}`;
      const captured = s.targets.filter((t) => t.captured).length;
      $("hud-targets").textContent = `${captured}/${s.targets.length}`;
      const attDot = $("hud-att-dot");
      const attVal = $("hud-att-val");
      if (s.attitudeStatus === "LOCKED") {
        attDot.className = "status-dot locked";
        attVal.textContent = `LOCKED \xB1${s.arcsecondError.toFixed(1)}\u2033`;
        attVal.style.color = "#6ee7b7";
      } else if (s.attitudeStatus === "DRIFTING") {
        attDot.className = "status-dot uncalibrated";
        attVal.textContent = `DRIFT \xB1${s.arcsecondError.toFixed(0)}\u2033`;
        attVal.style.color = "#fde68a";
      } else {
        attDot.className = "status-dot uncalibrated";
        attVal.textContent = "UNCALIBRATED";
        attVal.style.color = "#fde68a";
      }
      $("tel-yaw").textContent = `${s.yaw >= 0 ? "+" : ""}${s.yaw.toFixed(1)}\xB0`;
      $("tel-pitch").textContent = `${s.pitch >= 0 ? "+" : ""}${s.pitch.toFixed(1)}\xB0`;
      $("tel-arcsec").textContent = `\xB1${s.arcsecondError.toFixed(1)}\u2033`;
      $("tel-rate").textContent = `${Math.hypot(s.yawRate, s.pitchRate).toFixed(1)}\xB0/s`;
      const rpmX = Math.round(s.wheelX / 100 * 6e3);
      const rpmY = Math.round(s.wheelY / 100 * 6e3);
      $("tel-wx-rpm").textContent = `${rpmX >= 0 ? "+" : ""}${rpmX} RPM (${Math.round(Math.abs(s.wheelX))}%)`;
      $("tel-wy-rpm").textContent = `${rpmY >= 0 ? "+" : ""}${rpmY} RPM (${Math.round(Math.abs(s.wheelY))}%)`;
      this.updateBipolarBar($("bar-wx"), s.wheelX);
      this.updateBipolarBar($("bar-wy"), s.wheelY);
      $("tel-fuel").textContent = `${Math.round(s.fuel)}%`;
      $("bar-fuel").style.width = `${Math.max(0, Math.min(100, s.fuel))}%`;
      const highSat = Math.abs(s.wheelX) >= 75 || Math.abs(s.wheelY) >= 75;
      $("btn-desat").classList.toggle("warn", highSat);
      const banner = $("tutorial-banner");
      const tut = s.getTutorialInfo();
      if (tut) {
        banner.classList.add("visible");
        $("tutorial-title").textContent = tut.title;
        $("tutorial-text").textContent = tut.instruction;
        $("card-wheels").classList.toggle("highlight-pulse", tut.highlightElement === "wheels");
        $("card-desat").classList.toggle("highlight-pulse", tut.highlightElement === "desat");
      } else if (s.screen === "playing") {
        banner.classList.add("visible");
        const nextTarget = s.targets.find((t) => !t.captured);
        $("tutorial-title").textContent = s.attitudeStatus !== "LOCKED" ? "OBJECTIVE: CALIBRATE STAR TRACKER" : `OBJECTIVE: CAPTURE ${nextTarget ? nextTarget.name.toUpperCase() : "SCIENCE"}`;
        $("tutorial-text").textContent = s.attitudeStatus !== "LOCKED" ? "Select 3 stars matching an onboard Star Catalog triangle outside any glare zone to lock arcsecond precision." : nextTarget ? `Slew reaction wheels onto ${nextTarget.name} and hold steady until Science Capture reaches 100%.` : "All targets acquired!";
        $("card-wheels").classList.remove("highlight-pulse");
        $("card-desat").classList.remove("highlight-pulse");
      } else {
        banner.classList.remove("visible");
        $("card-wheels").classList.remove("highlight-pulse");
        $("card-desat").classList.remove("highlight-pulse");
      }
      this.updateCatalogSelectionState();
    }
    loop = (nowMs) => {
      const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      this.pollInputs();
      this.sim.step(dt);
      const isTorquing = Math.abs(this.sim.input.torqueX) > 0.05 || Math.abs(this.sim.input.torqueY) > 0.05;
      this.audio.updateWheelHum(
        this.sim.wheelX,
        this.sim.wheelY,
        isTorquing,
        this.sim.screen === "playing" && !this.sim.paused
      );
      if (this.toastTimer > 0) {
        this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.toastTimer === 0) {
          $("toast").classList.remove("show");
        }
      }
      this.renderer.render(this.sim, dt);
      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.05) {
        this.hudThrottle = 0;
        this.updateHUD();
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeWindowGame() {
      const self = this;
      window.game = {
        get state() {
          return self.sim.getSnapshot();
        },
        sim(seconds) {
          const stepSize = 1 / 60;
          let remaining = Math.max(0, seconds);
          while (remaining > 0) {
            const dt = Math.min(stepSize, remaining);
            self.pollInputs();
            self.sim.step(dt);
            remaining -= dt;
          }
          self.renderer.render(self.sim, 0);
          self.updateHUD();
        },
        pause() {
          self.sim.paused = true;
        },
        resume() {
          self.sim.paused = false;
        },
        startMission(missionId = 1) {
          self.startMission(missionId);
        },
        selectStar(starId) {
          self.sim.selectStar(starId);
          self.updateHUD();
        },
        triggerDesat(seconds = 0.55) {
          self.sim.triggerDesatPulse(seconds);
        },
        setTorque(tx, ty) {
          self.scriptTorqueX = tx === 0 ? null : tx;
          self.scriptTorqueY = ty === 0 ? null : ty;
        },
        dismissConcept() {
          self.dismissActiveConcept();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
    }
  };
  var app = new StarTrackerApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc3Rhcl9zZWxlY3QnXG4gIHwgJ3N0YXJfbG9jaydcbiAgfCAnc3Rhcl9taXNtYXRjaCdcbiAgfCAndGhydXN0ZXInXG4gIHwgJ2dsYXJlX2FsZXJ0J1xuICB8ICdzY2llbmNlX2NhcHR1cmUnXG4gIHwgJ21pc3Npb25fY29tcGxldGUnXG4gIHwgJ3VpX2NsaWNrJztcblxuY29uc3QgQVVESU9fRklMRVM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZGVlcF9zcGFjZS5tcDMnLFxuICBzdGFyX3NlbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rhcl9zZWxlY3Qud2F2JyxcbiAgc3Rhcl9sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFyX2xvY2sud2F2JyxcbiAgc3Rhcl9taXNtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rhcl9taXNtYXRjaC53YXYnLFxuICB0aHJ1c3RlcjogJ2Fzc2V0cy9hdWRpby9zZnhfdGhydXN0ZXIud2F2JyxcbiAgZ2xhcmVfYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2dsYXJlX2FsZXJ0LndhdicsXG4gIHNjaWVuY2VfY2FwdHVyZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2NpZW5jZV9jYXB0dXJlLndhdicsXG4gIG1pc3Npb25fY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X21pc3Npb25fY29tcGxldGUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU3BhY2VBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aGVlbE9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3aGVlbEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2hlZWxGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3Rhcl90cmFja2VyX2NtZF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoQVVESU9fRklMRVMpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGF1ZGlvIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlV2hlZWxIdW1Ob2RlKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVdoZWVsSHVtTm9kZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53aGVlbE9zYyB8fCAhdGhpcy5tZ3IuY29udGV4dCB8fCAhdGhpcy5tZ3Iuc2Z4R2FpbikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSAxMTA7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAyNjA7XG4gICAgICBmaWx0ZXIuUS52YWx1ZSA9IDIuNDtcblxuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSAwLjA7XG5cbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLm1nci5zZnhHYWluKTtcbiAgICAgIG9zYy5zdGFydCgpO1xuXG4gICAgICB0aGlzLndoZWVsT3NjID0gb3NjO1xuICAgICAgdGhpcy53aGVlbEZpbHRlciA9IGZpbHRlcjtcbiAgICAgIHRoaXMud2hlZWxHYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBBdWRpb0NvbnRleHQgbm90IHlldCBhY3RpdmVcbiAgICB9XG4gIH1cblxuICAvKiogU21vb3RobHkgbW9kdWxhdGVzIHN1YnRsZSBneXJvc2NvcGUgcmVhY3Rpb24gd2hlZWwgaHVtIGJhc2VkIG9uIGNvbWJpbmVkIHdoZWVsIFJQTSAqL1xuICB1cGRhdGVXaGVlbEh1bSh3aGVlbFg6IG51bWJlciwgd2hlZWxZOiBudW1iZXIsIGlzVG9ycXVpbmc6IGJvb2xlYW4sIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy53aGVlbE9zYyB8fCAhdGhpcy53aGVlbEdhaW4gfHwgIXRoaXMud2hlZWxGaWx0ZXIgfHwgIXRoaXMubWdyLmNvbnRleHQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLm1nci5jb250ZXh0LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHNwZWVkTWFnID0gTWF0aC5taW4oMSwgTWF0aC5oeXBvdCh3aGVlbFgsIHdoZWVsWSkgLyAxMTApO1xuICAgIGlmICghYWN0aXZlIHx8IChzcGVlZE1hZyA8IDAuMDUgJiYgIWlzVG9ycXVpbmcpKSB7XG4gICAgICB0aGlzLndoZWVsR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMDgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRGcmVxID0gOTUgKyBzcGVlZE1hZyAqIDIxMCArIChpc1RvcnF1aW5nID8gMzUgOiAwKTtcbiAgICBjb25zdCB0YXJnZXRHYWluID0gTWF0aC5taW4oMC4wODUsIHNwZWVkTWFnICogMC4wNDUgKyAoaXNUb3JxdWluZyA/IDAuMDMyIDogMCkpO1xuICAgIHRoaXMud2hlZWxPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxLCBub3csIDAuMDYpO1xuICAgIHRoaXMud2hlZWxGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxICogMS44LCBub3csIDAuMDYpO1xuICAgIHRoaXMud2hlZWxHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4wNyk7XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLndoZWVsT3NjPy5zdG9wKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gICAgdGhpcy53aGVlbE9zYyA9IG51bGw7XG4gICAgdGhpcy53aGVlbEdhaW4gPSBudWxsO1xuICAgIHRoaXMud2hlZWxGaWx0ZXIgPSBudWxsO1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2F0YWxvZ0NvbnN0ZWxsYXRpb24sXG4gIENvbmNlcHRFbnRyeSxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgU2F2ZURhdGEsXG4gIFN0YXIsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaGVzdE1pc3Npb25VbmxvY2tlZDogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG59O1xuXG4vLyBDdXJhdGVkIGNhdGFsb2cgY29uc3RlbGxhdGlvbnMgKDMtc3RhciB0cmlhbmdsZXMgd2l0aCBkaXN0aW5jdCBnZW9tZXRyeSlcbmludGVyZmFjZSBSYXdDb25zdGVsbGF0aW9uIHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBjb2RlOiBzdHJpbmc7XG4gIGRlc2NyaXB0aW9uOiBzdHJpbmc7XG4gIHN0YXJzOiBBcnJheTx7IG5hbWU6IHN0cmluZzsgeWF3OiBudW1iZXI7IHBpdGNoOiBudW1iZXI7IG1hZzogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+O1xufVxuXG5jb25zdCBSQVdfQ09OU1RFTExBVElPTlM6IFJhd0NvbnN0ZWxsYXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnbHlyYV9hcnJvdycsXG4gICAgbmFtZTogJ0x5cmEgQXJyb3cnLFxuICAgIGNvZGU6ICdDQVQtMDEnLFxuICAgIGRlc2NyaXB0aW9uOiAnVGFsbCBicmlnaHQgcmlnaHQtYW5nbGUgd2VkZ2UgbmVhciBnYWxhY3RpYyB6ZXJvLiBFYXN5IGNhbGlicmF0aW9uIGFuY2hvci4nLFxuICAgIHN0YXJzOiBbXG4gICAgICB7IG5hbWU6ICdWZWdhLVByaW1lJywgeWF3OiAtNC4yLCBwaXRjaDogNS40LCBtYWc6IDAuOCwgY29sb3I6ICcjYmZlN2ZmJyB9LFxuICAgICAgeyBuYW1lOiAnU3VsYWZhdC1CJywgeWF3OiA2LjMsIHBpdGNoOiAxLjYsIG1hZzogMS40LCBjb2xvcjogJyNlMmY0ZmYnIH0sXG4gICAgICB7IG5hbWU6ICdTaGVsaWFrLUsnLCB5YXc6IC0zLjQsIHBpdGNoOiAtNS4yLCBtYWc6IDEuNSwgY29sb3I6ICcjZmZmM2Q2JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N5Z251c193ZWRnZScsXG4gICAgbmFtZTogJ0N5Z251cyBXZWRnZScsXG4gICAgY29kZTogJ0NBVC0wMicsXG4gICAgZGVzY3JpcHRpb246ICdXaWRlIG9idHVzZSB0cmlhbmdsZSBpbiB0aGUgZWFzdGVybiBza3kgc2VjdG9yIHdpdGggYSBnb2xkZW4gYXBleCBzdGFyLicsXG4gICAgc3RhcnM6IFtcbiAgICAgIHsgbmFtZTogJ0RlbmViLUEnLCB5YXc6IDI0LjUsIHBpdGNoOiA4LjIsIG1hZzogMC45LCBjb2xvcjogJyNjZmU4ZmYnIH0sXG4gICAgICB7IG5hbWU6ICdTYWRyLUcnLCB5YXc6IDM0LjgsIHBpdGNoOiAyLjAsIG1hZzogMS4zLCBjb2xvcjogJyNmZmU1YjQnIH0sXG4gICAgICB7IG5hbWU6ICdBbGJpcmVvLVYnLCB5YXc6IDIxLjYsIHBpdGNoOiAtNC42LCBtYWc6IDEuNiwgY29sb3I6ICcjZmZkMzliJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlZ2FfdHJpYWQnLFxuICAgIG5hbWU6ICdWZWdhIFRyaWFkJyxcbiAgICBjb2RlOiAnQ0FULTAzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBhY3QgZXF1aWxhdGVyYWwgdHJpYW5nbGUgaW4gdGhlIHdlc3Rlcm4gcXVhZHJhbnQsIGNsZWFyIG9mIGVjbGlwdGljIGR1c3QuJyxcbiAgICBzdGFyczogW1xuICAgICAgeyBuYW1lOiAnQWx0YWlyLU4nLCB5YXc6IC0zMS4wLCBwaXRjaDogNi40LCBtYWc6IDEuMCwgY29sb3I6ICcjZDhmMGZmJyB9LFxuICAgICAgeyBuYW1lOiAnVGFyYXplZC1NJywgeWF3OiAtMjEuMiwgcGl0Y2g6IDUuMCwgbWFnOiAxLjUsIGNvbG9yOiAnI2ZmZTBhOCcgfSxcbiAgICAgIHsgbmFtZTogJ0Fsc2hhaW4tUCcsIHlhdzogLTI2LjQsIHBpdGNoOiAtMy4yLCBtYWc6IDEuNiwgY29sb3I6ICcjZThmNGZmJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RyYWNvX2NyZXN0JyxcbiAgICBuYW1lOiAnRHJhY28gQ3Jlc3QnLFxuICAgIGNvZGU6ICdDQVQtMDQnLFxuICAgIGRlc2NyaXB0aW9uOiAnU2hhcnAgbm9ydGhlcm4gdHJpYW5nbGUgaGlnaCBhYm92ZSB0aGUgZWNsaXB0aWMgcGxhbmUuJyxcbiAgICBzdGFyczogW1xuICAgICAgeyBuYW1lOiAnRWx0YW5pbi1EJywgeWF3OiAtNi4wLCBwaXRjaDogMjkuMCwgbWFnOiAxLjEsIGNvbG9yOiAnI2ZmZDZhMScgfSxcbiAgICAgIHsgbmFtZTogJ1Jhc3RhYmFuLVInLCB5YXc6IDUuOCwgcGl0Y2g6IDMxLjQsIG1hZzogMS40LCBjb2xvcjogJyNmZmYwY2MnIH0sXG4gICAgICB7IG5hbWU6ICdLdW1hLVMnLCB5YXc6IDEuMiwgcGl0Y2g6IDIxLjgsIG1hZzogMS43LCBjb2xvcjogJyNjZGU4ZmYnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3Jpb25fc3B1cicsXG4gICAgbmFtZTogJ09yaW9uIFNwdXInLFxuICAgIGNvZGU6ICdDQVQtMDUnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGlhZ29uYWwgc291dGhlcm4gbmF2aWdhdGlvbiB0cmlhZCB3aXRoIGEgd2FybSBhbWJlciBndWlkZSBzdGFyLicsXG4gICAgc3RhcnM6IFtcbiAgICAgIHsgbmFtZTogJ1JpZ2VsLVMnLCB5YXc6IC0xMS41LCBwaXRjaDogLTIxLjAsIG1hZzogMC45LCBjb2xvcjogJyNiOGUxZmYnIH0sXG4gICAgICB7IG5hbWU6ICdTYWlwaC1UJywgeWF3OiAxLjQsIHBpdGNoOiAtMjcuMiwgbWFnOiAxLjQsIGNvbG9yOiAnI2RjZWZmZicgfSxcbiAgICAgIHsgbmFtZTogJ01pbnRha2EtVycsIHlhdzogLTIuMiwgcGl0Y2g6IC0xNi40LCBtYWc6IDEuNSwgY29sb3I6ICcjZmZlN2JlJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlcnNldXNfYXJjJyxcbiAgICBuYW1lOiAnUGVyc2V1cyBBcmMnLFxuICAgIGNvZGU6ICdDQVQtMDYnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RlZXAgZmFyLWVhc3Rlcm4gZ3VpZGUgdHJpYW5nbGUgdXNlZCBmb3IgZGVlcC1zcGFjZSBvdXRlciBzdXJ2ZXlzLicsXG4gICAgc3RhcnM6IFtcbiAgICAgIHsgbmFtZTogJ01pcmZhay1YJywgeWF3OiA0NC4wLCBwaXRjaDogLTEzLjUsIG1hZzogMS4wLCBjb2xvcjogJyNmZmYzZDEnIH0sXG4gICAgICB7IG5hbWU6ICdBbGdvbC1RJywgeWF3OiA1NC41LCBwaXRjaDogLTE5LjAsIG1hZzogMS40LCBjb2xvcjogJyNjZmU4ZmYnIH0sXG4gICAgICB7IG5hbWU6ICdBdGlrLVonLCB5YXc6IDQ2LjIsIHBpdGNoOiAtMjUuNiwgbWFnOiAxLjYsIGNvbG9yOiAnI2Q4ZWZmZicgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuLy8gRGV0ZXJtaW5pc3RpYyBQUk5HIHNvIHRoZSBzdGFyZmllbGQgaXMgY3Jpc3AgYW5kIHJlcHJvZHVjaWJsZVxuZnVuY3Rpb24gbXVsYmVycnkzMihzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgYSA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgYSB8PSAwO1xuICAgIGEgPSAoYSArIDB4NmQyYjc5ZjUpIHwgMDtcbiAgICBsZXQgdCA9IE1hdGguaW11bChhIF4gKGEgPj4+IDE1KSwgMSB8IGEpO1xuICAgIHQgPSAodCArIE1hdGguaW11bCh0IF4gKHQgPj4+IDcpLCA2MSB8IHQpKSBeIHQ7XG4gICAgcmV0dXJuICgodCBeICh0ID4+PiAxNCkpID4+PiAwKSAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFNreUNhdGFsb2coKToge1xuICBzdGFyczogU3RhcltdO1xuICBjb25zdGVsbGF0aW9uczogQ2F0YWxvZ0NvbnN0ZWxsYXRpb25bXTtcbn0ge1xuICBjb25zdCBzdGFyczogU3RhcltdID0gW107XG4gIGNvbnN0IGNvbnN0ZWxsYXRpb25zOiBDYXRhbG9nQ29uc3RlbGxhdGlvbltdID0gW107XG5cbiAgZm9yIChjb25zdCByYXcgb2YgUkFXX0NPTlNURUxMQVRJT05TKSB7XG4gICAgY29uc3QgaWRzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGxldCBzdW1ZID0gMDtcbiAgICBsZXQgc3VtUCA9IDA7XG5cbiAgICByYXcuc3RhcnMuZm9yRWFjaCgocywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBpZCA9IGAke3Jhdy5pZH1fJHtpZHh9YDtcbiAgICAgIGlkcy5wdXNoKGlkKTtcbiAgICAgIHN1bVkgKz0gcy55YXc7XG4gICAgICBzdW1QICs9IHMucGl0Y2g7XG4gICAgICBzdGFycy5wdXNoKHtcbiAgICAgICAgaWQsXG4gICAgICAgIHlhdzogcy55YXcsXG4gICAgICAgIHBpdGNoOiBzLnBpdGNoLFxuICAgICAgICBtYWc6IHMubWFnLFxuICAgICAgICBjb2xvcjogcy5jb2xvcixcbiAgICAgICAgbmFtZTogcy5uYW1lLFxuICAgICAgICBjb25zdGVsbGF0aW9uSWQ6IHJhdy5pZCxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ29tcHV0ZSBub3JtYWxpemVkIHByZXZpZXcgcG9pbnRzIGluIFswLjE1Li4wLjg1XSBmb3IgY3Jpc3AgU1ZHIHJlZmVyZW5jZSBjYXJkc1xuICAgIGNvbnN0IHlhd3MgPSByYXcuc3RhcnMubWFwKChzKSA9PiBzLnlhdyk7XG4gICAgY29uc3QgcGl0Y2hlcyA9IHJhdy5zdGFycy5tYXAoKHMpID0+IHMucGl0Y2gpO1xuICAgIGNvbnN0IG1pblkgPSBNYXRoLm1pbiguLi55YXdzKTtcbiAgICBjb25zdCBtYXhZID0gTWF0aC5tYXgoLi4ueWF3cyk7XG4gICAgY29uc3QgbWluUCA9IE1hdGgubWluKC4uLnBpdGNoZXMpO1xuICAgIGNvbnN0IG1heFAgPSBNYXRoLm1heCguLi5waXRjaGVzKTtcbiAgICBjb25zdCBzcGFuID0gTWF0aC5tYXgobWF4WSAtIG1pblksIG1heFAgLSBtaW5QLCAxKTtcblxuICAgIGNvbnN0IHByZXZpZXdQb2ludHMgPSByYXcuc3RhcnMubWFwKChzKSA9PiAoe1xuICAgICAgeDogMC41ICsgKChzLnlhdyAtIChtaW5ZICsgbWF4WSkgLyAyKSAvIHNwYW4pICogMC42OCxcbiAgICAgIC8vIEludmVydCBwaXRjaCBzbyArcGl0Y2ggaXMgVVAgaW4gU1ZHXG4gICAgICB5OiAwLjUgLSAoKHMucGl0Y2ggLSAobWluUCArIG1heFApIC8gMikgLyBzcGFuKSAqIDAuNjgsXG4gICAgfSkpO1xuXG4gICAgY29uc3RlbGxhdGlvbnMucHVzaCh7XG4gICAgICBpZDogcmF3LmlkLFxuICAgICAgbmFtZTogcmF3Lm5hbWUsXG4gICAgICBjb2RlOiByYXcuY29kZSxcbiAgICAgIHN0YXJJZHM6IFtpZHNbMF0sIGlkc1sxXSwgaWRzWzJdXSxcbiAgICAgIGNlbnRlcllhdzogc3VtWSAvIDMsXG4gICAgICBjZW50ZXJQaXRjaDogc3VtUCAvIDMsXG4gICAgICBkZXNjcmlwdGlvbjogcmF3LmRlc2NyaXB0aW9uLFxuICAgICAgcHJldmlld1BvaW50cyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEdlbmVyYXRlIDE1MCByZWFsaXN0aWMgYmFja2dyb3VuZCBmaWVsZCBzdGFycywga2VlcGluZyBzbGlnaHQgc2VwYXJhdGlvbiBmcm9tIGNhdGFsb2cgc3RhcnNcbiAgY29uc3Qgcm5nID0gbXVsYmVycnkzMigyMDI2MTE4Nik7XG4gIGNvbnN0IHBhbGV0dGUgPSBbJyNjZmU5ZmYnLCAnI2VlZjZmZicsICcjZmZmZmZmJywgJyNmZmYyZDYnLCAnI2ZmZGNhOCcsICcjYjhkY2ZmJ107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMTU1OyBpKyspIHtcbiAgICBjb25zdCB5YXcgPSAocm5nKCkgLSAwLjUpICogMTY4O1xuICAgIGNvbnN0IHBpdGNoID0gKHJuZygpIC0gMC41KSAqIDEwODtcbiAgICAvLyBBdm9pZCBzaXR0aW5nIHJpZ2h0IG9uIHRvcCBvZiBhIGNhdGFsb2cgc3RhclxuICAgIGNvbnN0IHRvb0Nsb3NlID0gc3RhcnMuc29tZShcbiAgICAgIChzKSA9PiBNYXRoLmh5cG90KHMueWF3IC0geWF3LCBzLnBpdGNoIC0gcGl0Y2gpIDwgMi4yXG4gICAgKTtcbiAgICBpZiAodG9vQ2xvc2UpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG1hZyA9IDIuNSArIHJuZygpICogMy4wO1xuICAgIHN0YXJzLnB1c2goe1xuICAgICAgaWQ6IGBiZ18ke2l9YCxcbiAgICAgIHlhdyxcbiAgICAgIHBpdGNoLFxuICAgICAgbWFnLFxuICAgICAgY29sb3I6IHBhbGV0dGVbTWF0aC5mbG9vcihybmcoKSAqIHBhbGV0dGUubGVuZ3RoKV0sXG4gICAgfSk7XG4gIH1cblxuICByZXR1cm4geyBzdGFycywgY29uc3RlbGxhdGlvbnMgfTtcbn1cblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnTVNOLTAxJyxcbiAgICB0aXRsZTogJ0NhbGlicmF0aW9uICYgSWN5IE1vb24gRmx5YnknLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0d1aWRlZCBBRENTIG9uYm9hcmRpbmc6IGxvY2sgeW91ciBhdHRpdHVkZSB1c2luZyB0aGUgTHlyYSBBcnJvdyBzdGFyIHRyaWFuZ2xlLCBzbGV3IHdpdGggcmVhY3Rpb24gd2hlZWxzIG9udG8gaWN5IG1vb24gRXVyb3BhLTcsIGNhcHR1cmUgc2NpZW5jZSBpbWFnZXJ5LCBhbmQgZGVzYXR1cmF0ZSB5b3VyIHdoZWVscy4nLFxuICAgIGlzVHV0b3JpYWw6IHRydWUsXG4gICAgc3RhcnRZYXc6IDAuNSxcbiAgICBzdGFydFBpdGNoOiAwLjIsXG4gICAgc3RhcnRXaGVlbFg6IDIyLFxuICAgIHN0YXJ0V2hlZWxZOiAtMTIsXG4gICAgZGlzdHVyYmFuY2VUb3JxdWVYOiAwLFxuICAgIGRpc3R1cmJhbmNlVG9ycXVlWTogMCxcbiAgICBoYXNHbGFyZTogZmFsc2UsXG4gICAgZ2xhcmVTdGFydFlhdzogLTYwLFxuICAgIGdsYXJlU3RhcnRQaXRjaDogMjUsXG4gICAgZ2xhcmVWeDogMCxcbiAgICBnbGFyZVZ5OiAwLFxuICAgIGdsYXJlUmFkaXVzOiAxMSxcbiAgICByZXF1aXJlZENvbnN0ZWxsYXRpb25JZDogJ2x5cmFfYXJyb3cnLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdldXJvcGFfNycsXG4gICAgICAgIG5hbWU6ICdFdXJvcGEtNycsXG4gICAgICAgIHN1YnRpdGxlOiAnSWN5IE9jZWFuIE1vb24nLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2ljeScsXG4gICAgICAgIHlhdzogMTkuNSxcbiAgICAgICAgcGl0Y2g6IDYuNSxcbiAgICAgICAgYW5ndWxhclJhZGl1czogMi4zLFxuICAgICAgICBvcmJpdFNwZWVkWWF3OiAwLjA4LFxuICAgICAgICBvcmJpdFNwZWVkUGl0Y2g6IDAuMDIsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnTVNOLTAyJyxcbiAgICB0aXRsZTogJ0NvbWV0IEdsYXJlIFRyYW5zaXQnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0NvbWV0IEhhbGN5b24gaXMgc3dlZXBpbmcgYWNyb3NzIHRoZSBvcHRpY2FsIHNlbnNvciwgd2FzaGluZyBvdXQgbmVhcmJ5IHN0YXJzLiBDYWxpYnJhdGUgdXNpbmcgYSBjbGVhciBjb25zdGVsbGF0aW9uIG91dHNpZGUgdGhlIGdsYXJlIGNvbmUsIHRoZW4gaW1hZ2UgYm90aCBFdXJvcGEtNyBhbmQgVGl0YW4tNC4nLFxuICAgIGlzVHV0b3JpYWw6IGZhbHNlLFxuICAgIHN0YXJ0WWF3OiAyNS4wLFxuICAgIHN0YXJ0UGl0Y2g6IDIuNSxcbiAgICBzdGFydFdoZWVsWDogMzgsXG4gICAgc3RhcnRXaGVlbFk6IC0yNCxcbiAgICBkaXN0dXJiYW5jZVRvcnF1ZVg6IDAuNDUsXG4gICAgZGlzdHVyYmFuY2VUb3JxdWVZOiAtMC4yNSxcbiAgICBoYXNHbGFyZTogdHJ1ZSxcbiAgICBnbGFyZVN0YXJ0WWF3OiAxNC4wLFxuICAgIGdsYXJlU3RhcnRQaXRjaDogNi4wLFxuICAgIGdsYXJlVng6IDEuMzUsXG4gICAgZ2xhcmVWeTogLTAuMzUsXG4gICAgZ2xhcmVSYWRpdXM6IDExLjUsXG4gICAgdGFyZ2V0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RpdGFuXzQnLFxuICAgICAgICBuYW1lOiAnVGl0YW4tNCcsXG4gICAgICAgIHN1YnRpdGxlOiAnSGF6eSBNZXRoYW5lIE1vb24nLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2FtYmVyJyxcbiAgICAgICAgeWF3OiAzNi41LFxuICAgICAgICBwaXRjaDogLTcuNSxcbiAgICAgICAgYW5ndWxhclJhZGl1czogMi41LFxuICAgICAgICBvcmJpdFNwZWVkWWF3OiAtMC4xNCxcbiAgICAgICAgb3JiaXRTcGVlZFBpdGNoOiAwLjA1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdldXJvcGFfN2InLFxuICAgICAgICBuYW1lOiAnRXVyb3BhLTcnLFxuICAgICAgICBzdWJ0aXRsZTogJ0ljeSBPY2VhbiBNb29uJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9pY3knLFxuICAgICAgICB5YXc6IC0xNC4wLFxuICAgICAgICBwaXRjaDogMTIuMCxcbiAgICAgICAgYW5ndWxhclJhZGl1czogMi4yLFxuICAgICAgICBvcmJpdFNwZWVkWWF3OiAwLjE2LFxuICAgICAgICBvcmJpdFNwZWVkUGl0Y2g6IC0wLjA0LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ01TTi0wMycsXG4gICAgdGl0bGU6ICdEZWVwLVNwYWNlIFByZWNpc2lvbiBTdXJ2ZXknLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1NvbGFyIHJhZGlhdGlvbiBwcmVzc3VyZSBpcyBzdGVhZGlseSBzcGlubmluZyB1cCB5b3VyIHJlYWN0aW9uIHdoZWVscyB3aGlsZSBjb21ldCBnbGFyZSBjcm9zc2VzIHRoZSBza3kuIE1haW50YWluIGFyY3NlY29uZCBsb2NrLCBtYW5hZ2Ugd2hlZWwgbW9tZW50dW0gd2l0aCBicmllZiB0aHJ1c3RlciBidXJucywgYW5kIGNhcHR1cmUgYWxsIDMgbW9vbnMuJyxcbiAgICBpc1R1dG9yaWFsOiBmYWxzZSxcbiAgICBzdGFydFlhdzogLTI2LjAsXG4gICAgc3RhcnRQaXRjaDogMi4wLFxuICAgIHN0YXJ0V2hlZWxYOiAtNDgsXG4gICAgc3RhcnRXaGVlbFk6IDQyLFxuICAgIGRpc3R1cmJhbmNlVG9ycXVlWDogLTAuOTUsXG4gICAgZGlzdHVyYmFuY2VUb3JxdWVZOiAwLjY1LFxuICAgIGhhc0dsYXJlOiB0cnVlLFxuICAgIGdsYXJlU3RhcnRZYXc6IC0zOC4wLFxuICAgIGdsYXJlU3RhcnRQaXRjaDogLTguMCxcbiAgICBnbGFyZVZ4OiAyLjEsXG4gICAgZ2xhcmVWeTogMC40NSxcbiAgICBnbGFyZVJhZGl1czogMTIuNSxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXVyb3BhX25vcnRoJyxcbiAgICAgICAgbmFtZTogJ0VuY2VsYWR1cy0zJyxcbiAgICAgICAgc3VidGl0bGU6ICdDcnlvdm9sY2FuaWMgTW9vbicsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25faWN5JyxcbiAgICAgICAgeWF3OiAtNC4wLFxuICAgICAgICBwaXRjaDogMjQuNSxcbiAgICAgICAgYW5ndWxhclJhZGl1czogMi4xLFxuICAgICAgICBvcmJpdFNwZWVkWWF3OiAwLjE4LFxuICAgICAgICBvcmJpdFNwZWVkUGl0Y2g6IC0wLjA1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0aXRhbl9zb3V0aCcsXG4gICAgICAgIG5hbWU6ICdUaXRhbi00JyxcbiAgICAgICAgc3VidGl0bGU6ICdIYXp5IE1ldGhhbmUgTW9vbicsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25fYW1iZXInLFxuICAgICAgICB5YXc6IC02LjUsXG4gICAgICAgIHBpdGNoOiAtMjAuMCxcbiAgICAgICAgYW5ndWxhclJhZGl1czogMi4zLFxuICAgICAgICBvcmJpdFNwZWVkWWF3OiAtMC4xNSxcbiAgICAgICAgb3JiaXRTcGVlZFBpdGNoOiAwLjA2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvYmVyb25fZWFzdCcsXG4gICAgICAgIG5hbWU6ICdPYmVyb24tOScsXG4gICAgICAgIHN1YnRpdGxlOiAnT3V0ZXIgUmltIE1vb24nLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2ljeScsXG4gICAgICAgIHlhdzogNDUuMCxcbiAgICAgICAgcGl0Y2g6IC0xNS41LFxuICAgICAgICBhbmd1bGFyUmFkaXVzOiAyLjAsXG4gICAgICAgIG9yYml0U3BlZWRZYXc6IC0wLjEyLFxuICAgICAgICBvcmJpdFNwZWVkUGl0Y2g6IDAuMDgsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0RW50cnlbJ2lkJ10sIENvbmNlcHRFbnRyeT4gPSB7XG4gIHN0YXJfdHJhY2tlcjoge1xuICAgIGlkOiAnc3Rhcl90cmFja2VyJyxcbiAgICB0aXRsZTogJ1N0YXIgVHJhY2tlcnMgJiBUcmlhbmdsZSBNYXRjaGluZycsXG4gICAgYmFkZ2U6ICdPUFRJQ0FMIE5BVklHQVRJT04nLFxuICAgIHN1bW1hcnk6ICdIb3cgZGVlcC1zcGFjZSBwcm9iZXMga25vdyB3aGljaCB3YXkgdGhleSBwb2ludCB3aXRob3V0IEdQUyBvciBjb21wYXNzZXMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ091dCBpbiBkZWVwIHNwYWNlLCBHUFMgc2F0ZWxsaXRlcyBhcmUgbWlsbGlvbnMgb2YgbWlsZXMgYmVoaW5kIHlvdSBhbmQgbWFnbmV0aWMgY29tcGFzc2VzIGRvIG5vdCB3b3JrLiBJbnN0ZWFkLCBhIHNwYWNlY3JhZnQgdGFrZXMgYSBwaWN0dXJlIG9mIHRoZSBzdGFycyBhbmQgY29ubmVjdHMgMyBicmlnaHQgc3RhcnMgaW50byBhIHRyaWFuZ2xlLiBCeSBjb21wYXJpbmcgdGhhdCB0cmlhbmdsZVx1MjAxOXMgZXhhY3QgYW5nbGVzIGFnYWluc3QgYW4gb25ib2FyZCBTdGFyIENhdGFsb2csIHRoZSBjb21wdXRlciBpbnN0YW50bHkgZmlndXJlcyBvdXQgaXRzIGV4YWN0IGRpcmVjdGlvbiEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBtaXNzaW9ucyBsaWtlIFZveWFnZXIsIE5ldyBIb3Jpem9ucywgYW5kIEphbWVzIFdlYmIgdXNlIG9wdGljYWwgc3RhciB0cmFja2VycyB0aGF0IHN0b3JlIHRob3VzYW5kcyBvZiBzdGFyIHRyaWFuZ2xlcyBpbiBtZW1vcnkuJyxcbiAgfSxcbiAgYXJjc2Vjb25kczoge1xuICAgIGlkOiAnYXJjc2Vjb25kcycsXG4gICAgdGl0bGU6ICdBcmNzZWNvbmRzIChQaW5wb2ludCBBaW1pbmcpJyxcbiAgICBiYWRnZTogJ1BSRUNJU0lPTiBURUxFTUVUUlknLFxuICAgIHN1bW1hcnk6ICdBbiB1bHRyYS10aW55IHVuaXQgb2YgYW5nbGUgdXNlZCB0byBhaW0gc3BhY2UgdGVsZXNjb3Blcy4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQSBmdWxsIGNpcmNsZSBoYXMgMzYwIGRlZ3JlZXMuIFNwbGl0IDEgZGVncmVlIGludG8gNjAgYXJjbWludXRlcywgYW5kIHNwbGl0IDEgYXJjbWludXRlIGludG8gNjAgYXJjc2Vjb25kcyBcdTIwMTQgdGhhdCBtZWFucyAxIGFyY3NlY29uZCBpcyAxLzMsNjAwdGggb2YgYSBkZWdyZWUhIExvY2tpbmcgeW91ciBzdGFyIHRyaWFuZ2xlIHNocmlua3MgeW91ciBhaW1pbmcgZXJyb3IgZG93biB0byBqdXN0IGEgZmV3IGFyY3NlY29uZHMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1BvaW50aW5nIHRvIDEgYXJjc2Vjb25kIGFjY3VyYWN5IGlzIGxpa2Ugc3RhbmRpbmcgaW4gTmV3IFlvcmsgYW5kIGFpbWluZyBhIGxhc2VyIGJlYW0gc3RlYWRpbHkgYXQgYSBkaW1lIGluIFBoaWxhZGVscGhpYS4nLFxuICB9LFxuICByZWFjdGlvbl93aGVlbHM6IHtcbiAgICBpZDogJ3JlYWN0aW9uX3doZWVscycsXG4gICAgdGl0bGU6ICdSZWFjdGlvbiBXaGVlbHMgJiBDb3VudGVyLVRvcnF1ZScsXG4gICAgYmFkZ2U6ICdBVFRJVFVERSBDT05UUk9MJyxcbiAgICBzdW1tYXJ5OiAnVHVybmluZyBhIHNwYWNlY3JhZnQgc21vb3RobHkgd2l0aG91dCBidXJuaW5nIGEgc2luZ2xlIGRyb3Agb2Ygcm9ja2V0IGZ1ZWwuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0ltYWdpbmUgc2l0dGluZyBpbiBhIHNwaW5uaW5nIG9mZmljZSBjaGFpciBhbmQgdHdpc3RpbmcgYSBoZWF2eSBiaWN5Y2xlIHdoZWVsIHRvIHRoZSByaWdodCBcdTIwMTQgeW91ciBjaGFpciBzcGlucyB0byB0aGUgbGVmdCEgU3BhY2VjcmFmdCB1c2UgZWxlY3RyaWMgbW90b3JzIHRvIHNwaW4gaGVhdnkgbWV0YWwgZmx5d2hlZWxzIGluc2lkZSB0aGVpciBib2R5LiBTcGlubmluZyBhIHdoZWVsIG9uZSB3YXkgZ2VudGx5IHJvdGF0ZXMgdGhlIHNwYWNlY3JhZnQgdGhlIG9wcG9zaXRlIHdheSB1c2luZyBvbmx5IGVsZWN0cmljaXR5IGZyb20gc29sYXIgcGFuZWxzLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdCZWNhdXNlIHJlYWN0aW9uIHdoZWVscyB1c2UgZWxlY3RyaWNpdHkgaW5zdGVhZCBvZiByb2NrZXQgZnVlbCwgcHJvYmVzIGNhbiBhaW0gY2FtZXJhcyBmb3IgZGVjYWRlcyBpbiBkZWVwIHNwYWNlLicsXG4gIH0sXG4gIGRlc2F0dXJhdGlvbjoge1xuICAgIGlkOiAnZGVzYXR1cmF0aW9uJyxcbiAgICB0aXRsZTogJ1doZWVsIFNhdHVyYXRpb24gJiBUaHJ1c3RlciBEZXNhdCcsXG4gICAgYmFkZ2U6ICdNT01FTlRVTSBNQU5BR0VNRU5UJyxcbiAgICBzdW1tYXJ5OiAnV2h5IHNwaW5uaW5nIHdoZWVscyBldmVudHVhbGx5IG5lZWQgYSBzaG9ydCByb2NrZXQgcHVsc2UgdG8gc2xvdyBkb3duLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdSZWFjdGlvbiB3aGVlbHMgaGF2ZSBhIG1heGltdW0gc2FmZSBzcGVlZCAoMTAwJSBzYXR1cmF0aW9uKS4gSWYgYSB3aGVlbCBzcGlucyB1cCB0byBpdHMgbGltaXQsIGl0IGNhbm5vdCBzcGluIGFueSBmYXN0ZXIgYW5kIGxvc2VzIHRoZSBhYmlsaXR5IHRvIHR1cm4gdGhlIHNwYWNlY3JhZnQgaW4gdGhhdCBkaXJlY3Rpb24hIEZpcmluZyBhIGJyaWVmIFwiRGVzYXRcIiB0aHJ1c3RlciBwdWxzZSBwdXNoZXMgYWdhaW5zdCBzcGFjZSBmcm9tIHRoZSBvdXRzaWRlIHNvIHRoZSB3aGVlbHMgY2FuIHNhZmVseSBicmFrZSBiYWNrIHRvd2FyZCAwIFJQTS4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnRmxpZ2h0IGVuZ2luZWVycyBzY2hlZHVsZSByZWd1bGFyIFwibW9tZW50dW0gZHVtcHNcIiAoZGVzYXR1cmF0aW9uIGJ1cm5zKSB3aGlsZSBjb25zZXJ2aW5nIHByZWNpb3VzIHByb3BlbGxhbnQgZm9yIHRoZSB3aG9sZSBtaXNzaW9uLicsXG4gIH0sXG4gIG9wdGljYWxfZ2xhcmU6IHtcbiAgICBpZDogJ29wdGljYWxfZ2xhcmUnLFxuICAgIHRpdGxlOiAnT3B0aWNhbCBHbGFyZSAmIFNlbnNvciBXYXNob3V0JyxcbiAgICBiYWRnZTogJ1NFTlNPUiBIQVpBUkQnLFxuICAgIHN1bW1hcnk6ICdCcmlnaHQgY29tZXRzIG9yIHN1bmxpZ2h0IGNhbiB0ZW1wb3JhcmlseSBibGluZCBhIHN0YXIgdHJhY2tlciBjYW1lcmEuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1N0YXIgdHJhY2tlcnMgYXJlIHN1cGVyLXNlbnNpdGl2ZSBjYW1lcmFzIGRlc2lnbmVkIHRvIHNwb3QgZmFpbnQgc3RhcnMuIElmIGEgYnJpZ2h0IGNvbWV0IG9yIHN0cmF5IHN1bmxpZ2h0IGVudGVycyB0aGUgbGVucywgaXQgZmxvb2RzIHRoZSBzZW5zb3Igd2l0aCBnbGFyZSBcdTIwMTQganVzdCBsaWtlIGxvb2tpbmcgbmVhciBhIGNhclx1MjAxOXMgaGVhZGxpZ2h0cyBhdCBuaWdodC4gV2FpdCBmb3IgdGhlIGdsYXJlIHRvIHBhc3Mgb3Igc2VsZWN0IGEgc3RhciB0cmlhbmdsZSBvdXRzaWRlIHRoZSBicmlnaHQgem9uZSEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBzcGFjZWNyYWZ0IG1vdW50IGFuZ2xlZCBcImJhZmZsZVwiIHR1YmVzIGFyb3VuZCB0aGVpciBzdGFyIHRyYWNrZXJzIGFuZCBrZWVwIHN0cmljdCBTdW4tYXZvaWRhbmNlIGFuZ2xlcyB0byBwcmV2ZW50IHNlbnNvciB3YXNob3V0LicsXG4gIH0sXG4gIHNjaWVuY2VfY2FwdHVyZToge1xuICAgIGlkOiAnc2NpZW5jZV9jYXB0dXJlJyxcbiAgICB0aXRsZTogJ09wdGljYWwgU2NpZW5jZSBDYXB0dXJlJyxcbiAgICBiYWRnZTogJ01JU1NJT04gT0JKRUNUSVZFJyxcbiAgICBzdW1tYXJ5OiAnSG9sZGluZyByb2NrLXN0ZWFkeSBvbiBhIHBhc3NpbmcgbW9vbiB0byBjYXB0dXJlIGNyaXNwIHNjaWVudGlmaWMgaW1hZ2VzLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdPbmNlIHlvdXIgc3RhciB0cmFja2VyIGlzIExPQ0tFRCB0byBhcmNzZWNvbmQgcHJlY2lzaW9uLCBjZW50ZXIgdGhlIGNyb3NzaGFpciBvbiB0aGUgdGFyZ2V0IG1vb24gYW5kIGtlZXAgeW91ciByb3RhdGlvbiByYXRlIG5lYXIgemVyby4gSG9sZGluZyBzdGVhZHkgbGV0cyB0aGUgbG9uZy1leHBvc3VyZSBzY2llbmNlIGNhbWVyYSBnYXRoZXIgY3Jpc3AgaW1hZ2VzIHdpdGhvdXQgbW90aW9uIGJsdXIhJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0R1cmluZyBmbHlieXMgb2YgZGlzdGFudCBpY3kgbW9vbnMsIHNwYWNlY3JhZnQgcm90YXRlIHNtb290aGx5IHRvIHRyYWNrIHRoZSBtb29uIGFjcm9zcyB0aGUgc2t5IGxpa2UgYSBwaG90b2dyYXBoZXIgcGFubmluZyB3aXRoIGEgc3BlZWRpbmcgY2FyLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9PUkRFUjogQ29uY2VwdEVudHJ5WydpZCddW10gPSBbXG4gICdzdGFyX3RyYWNrZXInLFxuICAnYXJjc2Vjb25kcycsXG4gICdyZWFjdGlvbl93aGVlbHMnLFxuICAnc2NpZW5jZV9jYXB0dXJlJyxcbiAgJ2Rlc2F0dXJhdGlvbicsXG4gICdvcHRpY2FsX2dsYXJlJyxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBTdGFyVHJhY2tlclNpbSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFN0YXIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTcHJpdGVCYW5rIHtcbiAgbW9vbl9pY3k6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBtb29uX2FtYmVyOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgY29tZXRfZ2xhcmU6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xufVxuXG5leHBvcnQgY2xhc3MgU3RhclRyYWNrZXJSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzcHJpdGVzOiBTcHJpdGVCYW5rID0ge1xuICAgIG1vb25faWN5OiBudWxsLFxuICAgIG1vb25fYW1iZXI6IG51bGwsXG4gICAgY29tZXRfZ2xhcmU6IG51bGwsXG4gIH07XG4gIHByaXZhdGUgd2lkdGggPSA4MDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNjAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgZm92RGVnWSA9IDI1OyAvLyB2ZXJ0aWNhbCBGT1YgaW4gZGVncmVlc1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgQ2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgYXN5bmMgbG9hZFNwcml0ZXMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZE9uZSA9ICh1cmw6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+ID0+XG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICAgICAgaW1nLm9uZXJyb3IgPSAoKSA9PiByZXNvbHZlKG51bGwpO1xuICAgICAgICBpbWcuc3JjID0gdXJsO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBbaWN5LCBhbWJlciwgY29tZXRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZE9uZSgnYXNzZXRzL3Nwcml0ZXMvbW9vbl9pY3kucG5nJyksXG4gICAgICBsb2FkT25lKCdhc3NldHMvc3ByaXRlcy9tb29uX2FtYmVyLnBuZycpLFxuICAgICAgbG9hZE9uZSgnYXNzZXRzL3Nwcml0ZXMvY29tZXRfZ2xhcmUucG5nJyksXG4gICAgXSk7XG4gICAgdGhpcy5zcHJpdGVzLm1vb25faWN5ID0gaWN5O1xuICAgIHRoaXMuc3ByaXRlcy5tb29uX2FtYmVyID0gYW1iZXI7XG4gICAgdGhpcy5zcHJpdGVzLmNvbWV0X2dsYXJlID0gY29tZXQ7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMTgwLCBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0KSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIC8vIEtlZXAgc3RhciBzcGFjaW5nIGNvbWZvcnRhYmxlIG9uIGJvdGggcG9ydHJhaXQgYW5kIGxhbmRzY2FwZSB2aWV3cG9ydHNcbiAgICB0aGlzLmZvdkRlZ1kgPSB0aGlzLmhlaWdodCA+IHRoaXMud2lkdGggPyAzMCA6IDI0O1xuICB9XG5cbiAgcHJpdmF0ZSBkZWdUb1NjcmVlbihcbiAgICBzaW06IFN0YXJUcmFja2VyU2ltLFxuICAgIHlhdzogbnVtYmVyLFxuICAgIHBpdGNoOiBudW1iZXJcbiAgKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBweFBlckRlZyA9IHRoaXMuaGVpZ2h0IC8gdGhpcy5mb3ZEZWdZO1xuICAgIGNvbnN0IHggPSB0aGlzLndpZHRoICogMC41ICsgKHlhdyAtIHNpbS55YXcpICogcHhQZXJEZWc7XG4gICAgY29uc3QgeSA9IHRoaXMuaGVpZ2h0ICogMC41IC0gKHBpdGNoIC0gc2ltLnBpdGNoKSAqIHB4UGVyRGVnO1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UHhQZXJEZWcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5oZWlnaHQgLyB0aGlzLmZvdkRlZ1k7XG4gIH1cblxuICAvKiogSGl0LXRlc3RzIHBvaW50ZXIgY29vcmRpbmF0ZXMgKENTUyBweCByZWxhdGl2ZSB0byBjYW52YXMpIGFnYWluc3QgdmlzaWJsZSBzdGFycyAqL1xuICBmaW5kU3RhckF0KHNpbTogU3RhclRyYWNrZXJTaW0sIGNzc1g6IG51bWJlciwgY3NzWTogbnVtYmVyKTogU3RhciB8IG51bGwge1xuICAgIGxldCBiZXN0OiBTdGFyIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMjg7IC8vIGdlbmVyb3VzIHRvdWNoLWZyaWVuZGx5IHJhZGl1c1xuICAgIGZvciAoY29uc3Qgc3RhciBvZiBzaW0uc3RhcnMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmRlZ1RvU2NyZWVuKHNpbSwgc3Rhci55YXcsIHN0YXIucGl0Y2gpO1xuICAgICAgaWYgKHAueCA8IC0yMCB8fCBwLnggPiB0aGlzLndpZHRoICsgMjAgfHwgcC55IDwgLTIwIHx8IHAueSA+IHRoaXMuaGVpZ2h0ICsgMjApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocC54IC0gY3NzWCwgcC55IC0gY3NzWSk7XG4gICAgICAvLyBQcmVmZXIgYnJpZ2h0ZXIgY2F0YWxvZyBzdGFycyBzbGlnaHRseSB3aGVuIG92ZXJsYXBwaW5nXG4gICAgICBjb25zdCBiaWFzID0gc3Rhci5jb25zdGVsbGF0aW9uSWQgPyAwLjc4IDogMS4wO1xuICAgICAgaWYgKGQgKiBiaWFzIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkICogYmlhcztcbiAgICAgICAgYmVzdCA9IHN0YXI7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcmVuZGVyKHNpbTogU3RhclRyYWNrZXJTaW0sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgcHhQZXJEZWcgPSB0aGlzLmdldFB4UGVyRGVnKCk7XG5cbiAgICAvLyAxLiBEZWVwLXNwYWNlIG9wdGljYWwgc2Vuc29yIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3ICogMC41LFxuICAgICAgaCAqIDAuNSxcbiAgICAgIE1hdGgubWluKHcsIGgpICogMC4wOCxcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC41LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjc1XG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDkxNTI5Jyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjU4LCAnIzA1MGIxOCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwMjA1MGMnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDIuIENlbGVzdGlhbCBSQSAvIERFQyBDb29yZGluYXRlIEdyaWQgKDVcdTAwQjAgbGluZXMpXG4gICAgdGhpcy5kcmF3Q29vcmRpbmF0ZUdyaWQoc2ltLCBweFBlckRlZyk7XG5cbiAgICAvLyAzLiBTdGFycyAoYmFja2dyb3VuZCArIGNhdGFsb2cpXG4gICAgdGhpcy5kcmF3U3RhcnMoc2ltLCBweFBlckRlZyk7XG5cbiAgICAvLyA0LiBNYXRjaGVkIG9yIFNlbGVjdGVkIDMtU3RhciBUcmlhbmdsZSBHZW9tZXRyeVxuICAgIHRoaXMuZHJhd1RyaWFuZ2xlcyhzaW0pO1xuXG4gICAgLy8gNS4gVGFyZ2V0IE1vb25zICYgT2ZmLXNjcmVlbiBEaXJlY3Rpb25hbCBQb2ludGVyc1xuICAgIHRoaXMuZHJhd1RhcmdldHMoc2ltLCBweFBlckRlZyk7XG5cbiAgICAvLyA2LiBEeW5hbWljIE9wdGljYWwgR2xhcmUgQ29tZXQgJiBXYXNob3V0IENvbmVcbiAgICBpZiAoc2ltLmdsYXJlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5kcmF3T3B0aWNhbEdsYXJlKHNpbSwgcHhQZXJEZWcpO1xuICAgIH1cblxuICAgIC8vIDcuIENlbnRyYWwgU3RhciBUcmFja2VyIE9wdGljYWwgUmV0aWNsZVxuICAgIHRoaXMuZHJhd0NlbnRlclJldGljbGUoc2ltKTtcblxuICAgIC8vIDguIENvcm5lciBSZWFjdGlvbiBXaGVlbCBHeXJvc2NvcGUgVmlzdWFsaXplciAobGl2ZSBzcGlubmluZyB3aGVlbHMhKVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZHJhd0d5cm9NaW5pV2lkZ2V0KHNpbSk7XG4gICAgfVxuXG4gICAgLy8gOS4gU3VidGxlIG9wdGljYWwgdmlnbmV0dGUgKyBjb3JuZXIgYnJhY2tldHNcbiAgICB0aGlzLmRyYXdTZW5zb3JGcmFtZShzaW0pO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nvb3JkaW5hdGVHcmlkKHNpbTogU3RhclRyYWNrZXJTaW0sIHB4UGVyRGVnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgaGFsZkZvdlggPSB3IC8gKDIgKiBweFBlckRlZykgKyA1O1xuICAgIGNvbnN0IGhhbGZGb3ZZID0gaCAvICgyICogcHhQZXJEZWcpICsgNTtcblxuICAgIGNvbnN0IG1pbllhdyA9IE1hdGguZmxvb3IoKHNpbS55YXcgLSBoYWxmRm92WCkgLyA1KSAqIDU7XG4gICAgY29uc3QgbWF4WWF3ID0gTWF0aC5jZWlsKChzaW0ueWF3ICsgaGFsZkZvdlgpIC8gNSkgKiA1O1xuICAgIGNvbnN0IG1pblBpdGNoID0gTWF0aC5mbG9vcigoc2ltLnBpdGNoIC0gaGFsZkZvdlkpIC8gNSkgKiA1O1xuICAgIGNvbnN0IG1heFBpdGNoID0gTWF0aC5jZWlsKChzaW0ucGl0Y2ggKyBoYWxmRm92WSkgLyA1KSAqIDU7XG5cbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuXG4gICAgZm9yIChsZXQgeSA9IG1pbllhdzsgeSA8PSBtYXhZYXc7IHkgKz0gNSkge1xuICAgICAgY29uc3Qgc3ggPSB3ICogMC41ICsgKHkgLSBzaW0ueWF3KSAqIHB4UGVyRGVnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0geSAlIDE1ID09PSAwID8gJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjEzKScgOiAncmdiYSgzNCwgMjExLCAyMzgsIDAuMDU1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHN4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oc3gsIGgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBpZiAoeSAlIDEwID09PSAwICYmIHN4ID4gMzYgJiYgc3ggPCB3IC0gMzYpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNDIpJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoYCR7eSA+PSAwID8gJysnIDogJyd9JHt5fVx1MDBCMGAsIHN4LCBoIC0gMTApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IHAgPSBtaW5QaXRjaDsgcCA8PSBtYXhQaXRjaDsgcCArPSA1KSB7XG4gICAgICBjb25zdCBzeSA9IGggKiAwLjUgLSAocCAtIHNpbS5waXRjaCkgKiBweFBlckRlZztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAgJSAxNSA9PT0gMCA/ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4xMyknIDogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjA1NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBzeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHN5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgaWYgKHAgJSAxMCA9PT0gMCAmJiBzeSA+IDI4ICYmIHN5IDwgaCAtIDI4KSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjQyKSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHtwID49IDAgPyAnKycgOiAnJ30ke3B9XHUwMEIwYCwgMTAsIHN5IC0gNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnMoc2ltOiBTdGFyVHJhY2tlclNpbSwgX3B4UGVyRGVnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3Qgc2VsZWN0ZWRTZXQgPSBuZXcgU2V0KHNpbS5zZWxlY3RlZFN0YXJJZHMpO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQuMik7XG5cbiAgICAvLyBIaWdobGlnaHQgaGludCBjb25zdGVsbGF0aW9uIGR1cmluZyB0dXRvcmlhbCBzdGVwIDAgKG9yIGlmIHVzZXIgY2xpY2tlZCBhIGNhdGFsb2cgY2FyZClcbiAgICBjb25zdCBoaW50Q29uc3QgPSBzaW0uY29uc3RlbGxhdGlvbnMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2ltLmFjdGl2ZUNhdGFsb2dIaW50SWQpO1xuICAgIGNvbnN0IGhpbnRTdGFyU2V0ID0gbmV3IFNldChoaW50Q29uc3QgPyBoaW50Q29uc3Quc3RhcklkcyA6IFtdKTtcblxuICAgIGZvciAoY29uc3Qgc3RhciBvZiBzaW0uc3RhcnMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZGVnVG9TY3JlZW4oc2ltLCBzdGFyLnlhdywgc3Rhci5waXRjaCk7XG4gICAgICBpZiAocG9zLnggPCAtMjQgfHwgcG9zLnggPiB3ICsgMjQgfHwgcG9zLnkgPCAtMjQgfHwgcG9zLnkgPiBoICsgMjQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpbkdsYXJlID0gc2ltLmlzUG9pbnRJbkdsYXJlKHN0YXIueWF3LCBzdGFyLnBpdGNoKTtcbiAgICAgIGNvbnN0IGlzQ2F0YWxvZyA9IEJvb2xlYW4oc3Rhci5jb25zdGVsbGF0aW9uSWQpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHNlbGVjdGVkU2V0LmhhcyhzdGFyLmlkKTtcbiAgICAgIGNvbnN0IGlzVHV0b3JpYWxUYXJnZXQgPVxuICAgICAgICBzaW0uc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICAgc2ltLm1pc3Npb24uaXNUdXRvcmlhbCAmJlxuICAgICAgICBzaW0udHV0b3JpYWxTdGVwID09PSAwICYmXG4gICAgICAgIGhpbnRTdGFyU2V0LmhhcyhzdGFyLmlkKTtcblxuICAgICAgY29uc3QgcmFkaXVzID0gaXNDYXRhbG9nXG4gICAgICAgID8gTWF0aC5tYXgoMi42LCA0LjQgLSBzdGFyLm1hZyAqIDAuNilcbiAgICAgICAgOiBNYXRoLm1heCgwLjksIDIuNSAtIHN0YXIubWFnICogMC4zNCk7XG5cbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjg4ICsgMC4xMiAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjEgKyBzdGFyLnlhdyAqIDEuNyk7XG4gICAgICBjb25zdCBhbHBoYSA9IGluR2xhcmUgPyAwLjI1IDogdHdpbmtsZTtcblxuICAgICAgLy8gU29mdCBvcHRpY2FsIGhhbG8gZm9yIGJyaWdodGVyIHN0YXJzXG4gICAgICBpZiAoaXNDYXRhbG9nIHx8IHN0YXIubWFnIDwgMy4wKSB7XG4gICAgICAgIGNvbnN0IGhhbG9SID0gcmFkaXVzICogKGlzQ2F0YWxvZyA/IDQuNCA6IDIuOCk7XG4gICAgICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocG9zLngsIHBvcy55LCAwLCBwb3MueCwgcG9zLnksIGhhbG9SKTtcbiAgICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMTkwLCAyMzYsIDI1NSwgJHswLjQyICogYWxwaGF9KWApO1xuICAgICAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzNCwgMjExLCAyMzgsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBoYWxvUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdGFyIGNvcmVcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHN0YXIuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgICAgLy8gU3VidGxlIGRpYW1vbmQgcmV0aWNsZSBhcm91bmQgY2F0YWxvZyBzdGFycyBzbyBwbGF5ZXJzIGtub3cgdGhleSBhcmUgYnJpZ2h0IG5hdiBzdGFyc1xuICAgICAgaWYgKGlzQ2F0YWxvZyAmJiAhaW5HbGFyZSAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTZWxlY3RlZFxuICAgICAgICAgID8gJyMxMGI5ODEnXG4gICAgICAgICAgOiBpc1R1dG9yaWFsVGFyZ2V0XG4gICAgICAgICAgPyBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC41NSArIDAuNDUgKiBwdWxzZX0pYFxuICAgICAgICAgIDogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM0KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMiA6IGlzVHV0b3JpYWxUYXJnZXQgPyAxLjggOiAxO1xuXG4gICAgICAgIGNvbnN0IHIgPSBpc1R1dG9yaWFsVGFyZ2V0ID8gMTMgKyBwdWxzZSAqIDQgOiBpc1NlbGVjdGVkID8gMTMgOiAxMDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gU3RhciBuYW1lIGxhYmVsIGZvciBjYXRhbG9nIHN0YXJzXG4gICAgICAgIGlmIChzdGFyLm5hbWUpIHtcbiAgICAgICAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkXG4gICAgICAgICAgICA/ICcjNmVlN2I3J1xuICAgICAgICAgICAgOiBpc1R1dG9yaWFsVGFyZ2V0XG4gICAgICAgICAgICA/ICcjNjdlOGY5J1xuICAgICAgICAgICAgOiAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjY1KSc7XG4gICAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgICBjdHguZmlsbFRleHQoc3Rhci5uYW1lLCBwb3MueCArIDE0LCBwb3MueSAtIDYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdGlvbiBicmFja2V0XG4gICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICB0aGlzLmRyYXdDb3JuZXJCcmFja2V0cyhwb3MueCwgcG9zLnksIDE2LCAnIzEwYjk4MScsIDIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyaWFuZ2xlcyhzaW06IFN0YXJUcmFja2VyU2ltKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG5cbiAgICAvLyAxLiBNaXNtYXRjaCBmbGFzaCB0cmlhbmdsZSAoYW1iZXIpXG4gICAgaWYgKHNpbS5taXNtYXRjaEZsYXNoVGltZXIgPiAwICYmIHNpbS5taXNtYXRjaFN0YXJJZHMubGVuZ3RoID09PSAzKSB7XG4gICAgICBjb25zdCBwdHMgPSBzaW0ubWlzbWF0Y2hTdGFySWRzXG4gICAgICAgIC5tYXAoKGlkKSA9PiBzaW0uc3RhckJ5SWQuZ2V0KGlkKSlcbiAgICAgICAgLmZpbHRlcigocyk6IHMgaXMgU3RhciA9PiBCb29sZWFuKHMpKVxuICAgICAgICAubWFwKChzKSA9PiB0aGlzLmRlZ1RvU2NyZWVuKHNpbSwgcy55YXcsIHMucGl0Y2gpKTtcbiAgICAgIGlmIChwdHMubGVuZ3RoID09PSAzKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0NSwgMTU4LCAxMSwgJHtNYXRoLm1pbigxLCBzaW0ubWlzbWF0Y2hGbGFzaFRpbWVyICogMS40KX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgICAgY3R4LmxpbmVUbyhwdHNbMV0ueCwgcHRzWzFdLnkpO1xuICAgICAgICBjdHgubGluZVRvKHB0c1syXS54LCBwdHNbMl0ueSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEN1cnJlbnRseSBsb2NrZWQgY29uc3RlbGxhdGlvbiBmYWludCBlbWVyYWxkIGNvbmZpcm1hdGlvblxuICAgIGlmIChzaW0ubG9ja2VkQ29uc3RlbGxhdGlvbklkICYmIHNpbS5hdHRpdHVkZVN0YXR1cyA9PT0gJ0xPQ0tFRCcpIHtcbiAgICAgIGNvbnN0IGxvY2tlZCA9IHNpbS5jb25zdGVsbGF0aW9ucy5maW5kKChjKSA9PiBjLmlkID09PSBzaW0ubG9ja2VkQ29uc3RlbGxhdGlvbklkKTtcbiAgICAgIGlmIChsb2NrZWQpIHtcbiAgICAgICAgY29uc3Qgc3RhcnMgPSBsb2NrZWQuc3Rhcklkc1xuICAgICAgICAgIC5tYXAoKGlkKSA9PiBzaW0uc3RhckJ5SWQuZ2V0KGlkKSlcbiAgICAgICAgICAuZmlsdGVyKChzKTogcyBpcyBTdGFyID0+IEJvb2xlYW4ocykpO1xuICAgICAgICBpZiAoc3RhcnMubGVuZ3RoID09PSAzKSB7XG4gICAgICAgICAgY29uc3QgcHRzID0gc3RhcnMubWFwKChzKSA9PiB0aGlzLmRlZ1RvU2NyZWVuKHNpbSwgcy55YXcsIHMucGl0Y2gpKTtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGNvbnN0IGJvb3N0ID0gc2ltLm1hdGNoRmxhc2hUaW1lciA+IDAgPyAwLjU1IDogMC4yNDtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxNiwgMTg1LCAxMjksICR7Ym9vc3QgKyAwLjI1fSlgO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxNiwgMTg1LCAxMjksICR7Ym9vc3QgKiAwLjE2fSlgO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSBzaW0ubWF0Y2hGbGFzaFRpbWVyID4gMCA/IDIuNCA6IDEuNDtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgICAgIGN0eC5saW5lVG8ocHRzWzFdLngsIHB0c1sxXS55KTtcbiAgICAgICAgICBjdHgubGluZVRvKHB0c1syXS54LCBwdHNbMl0ueSk7XG4gICAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgICAgLy8gQ29uc3RlbGxhdGlvbiBsYWJlbCBhdCBjZW50cm9pZCAob2Zmc2V0IGNsZWFyIG9mIGNlbnRlciByZXRpY2xlKVxuICAgICAgICAgIGNvbnN0IGN4ID0gKHB0c1swXS54ICsgcHRzWzFdLnggKyBwdHNbMl0ueCkgLyAzO1xuICAgICAgICAgIGxldCBjeSA9IChwdHNbMF0ueSArIHB0c1sxXS55ICsgcHRzWzJdLnkpIC8gMztcbiAgICAgICAgICBpZiAoTWF0aC5oeXBvdChjeCAtIHRoaXMud2lkdGggKiAwLjUsIGN5IC0gdGhpcy5oZWlnaHQgKiAwLjUpIDwgNDIpIHtcbiAgICAgICAgICAgIGN5IC09IDM2O1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoY3ggPiAyMCAmJiBjeCA8IHRoaXMud2lkdGggLSAyMCAmJiBjeSA+IDIwICYmIGN5IDwgdGhpcy5oZWlnaHQgLSAyMCkge1xuICAgICAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRkMzk5JztcbiAgICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICAgIGN0eC5maWxsVGV4dChgTE9DS0VEOiAke2xvY2tlZC5uYW1lLnRvVXBwZXJDYXNlKCl9YCwgY3gsIGN5KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEFjdGl2ZSB1c2VyIHNlbGVjdGlvbiBsaW5lcyArIGxpdmUgYW5ndWxhciBzZXBhcmF0aW9uIHJlYWRvdXRzXG4gICAgaWYgKHNpbS5zZWxlY3RlZFN0YXJJZHMubGVuZ3RoID49IDIpIHtcbiAgICAgIGNvbnN0IHN0YXJzID0gc2ltLnNlbGVjdGVkU3Rhcklkc1xuICAgICAgICAubWFwKChpZCkgPT4gc2ltLnN0YXJCeUlkLmdldChpZCkpXG4gICAgICAgIC5maWx0ZXIoKHMpOiBzIGlzIFN0YXIgPT4gQm9vbGVhbihzKSk7XG4gICAgICBjb25zdCBwdHMgPSBzdGFycy5tYXAoKHMpID0+IHRoaXMuZGVnVG9TY3JlZW4oc2ltLCBzLnlhdywgcy5waXRjaCkpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjdHgubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICB9XG4gICAgICBpZiAocHRzLmxlbmd0aCA9PT0gMykgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTaWRlLWxlbmd0aCBhbmd1bGFyIHNlcGFyYXRpb24gbGFiZWxzXG4gICAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTVmM2ZjJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGNvbnN0IHBhaXJzID0gcHRzLmxlbmd0aCA9PT0gMyA/IFtbMCwgMV0sIFsxLCAyXSwgWzIsIDBdXSA6IFtbMCwgMV1dO1xuICAgICAgZm9yIChjb25zdCBbYSwgYl0gb2YgcGFpcnMpIHtcbiAgICAgICAgY29uc3QgYW5nID0gTWF0aC5oeXBvdChzdGFyc1thXS55YXcgLSBzdGFyc1tiXS55YXcsIHN0YXJzW2FdLnBpdGNoIC0gc3RhcnNbYl0ucGl0Y2gpO1xuICAgICAgICBjb25zdCBteCA9IChwdHNbYV0ueCArIHB0c1tiXS54KSAqIDAuNTtcbiAgICAgICAgY29uc3QgbXkgPSAocHRzW2FdLnkgKyBwdHNbYl0ueSkgKiAwLjU7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHthbmcudG9GaXhlZCgxKX1cdTAwQjBgLCBteCwgbXkgLSA1KTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFyZ2V0cyhzaW06IFN0YXJUcmFja2VyU2ltLCBweFBlckRlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgZm9yIChjb25zdCB0YXJnZXQgb2Ygc2ltLnRhcmdldHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZGVnVG9TY3JlZW4oc2ltLCB0YXJnZXQueWF3LCB0YXJnZXQucGl0Y2gpO1xuICAgICAgY29uc3QgcmFkaXVzUHggPSBNYXRoLm1heCgyMCwgdGFyZ2V0LmFuZ3VsYXJSYWRpdXMgKiBweFBlckRlZyk7XG4gICAgICBjb25zdCBvblNjcmVlbiA9XG4gICAgICAgIHBvcy54ID49IC1yYWRpdXNQeCAmJlxuICAgICAgICBwb3MueCA8PSB3ICsgcmFkaXVzUHggJiZcbiAgICAgICAgcG9zLnkgPj0gLXJhZGl1c1B4ICYmXG4gICAgICAgIHBvcy55IDw9IGggKyByYWRpdXNQeDtcblxuICAgICAgaWYgKG9uU2NyZWVuKSB7XG4gICAgICAgIC8vIFN1YnRsZSBhdG1vc3BoZXJpYy9saW1iIGdsb3dcbiAgICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgICBwb3MueCxcbiAgICAgICAgICBwb3MueSxcbiAgICAgICAgICByYWRpdXNQeCAqIDAuNSxcbiAgICAgICAgICBwb3MueCxcbiAgICAgICAgICBwb3MueSxcbiAgICAgICAgICByYWRpdXNQeCAqIDEuNTVcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgZ2xvd0NvbCA9XG4gICAgICAgICAgdGFyZ2V0LnNwcml0ZUtleSA9PT0gJ21vb25fYW1iZXInXG4gICAgICAgICAgICA/ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4yNCknXG4gICAgICAgICAgICA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNCknO1xuICAgICAgICBnbG93LmFkZENvbG9yU3RvcCgwLCBnbG93Q29sKTtcbiAgICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJhZGl1c1B4ICogMS41NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuc3ByaXRlc1t0YXJnZXQuc3ByaXRlS2V5XTtcbiAgICAgICAgaWYgKHNwcml0ZSkge1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgICAgICBzcHJpdGUsXG4gICAgICAgICAgICBwb3MueCAtIHJhZGl1c1B4LFxuICAgICAgICAgICAgcG9zLnkgLSByYWRpdXNQeCxcbiAgICAgICAgICAgIHJhZGl1c1B4ICogMixcbiAgICAgICAgICAgIHJhZGl1c1B4ICogMlxuICAgICAgICAgICk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHRhcmdldC5zcHJpdGVLZXkgPT09ICdtb29uX2FtYmVyJyA/ICcjZDk3NzA2JyA6ICcjOTNjNWZkJztcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJhZGl1c1B4ICogMC44NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUcmFja2luZyBicmFja2V0cyBhcm91bmQgdGFyZ2V0IG1vb25cbiAgICAgICAgY29uc3QgYnJhY2tldENvbG9yID0gdGFyZ2V0LmNhcHR1cmVkXG4gICAgICAgICAgPyAnIzEwYjk4MSdcbiAgICAgICAgICA6IHRhcmdldC5jYXB0dXJlUHJvZ3Jlc3MgPiAwXG4gICAgICAgICAgPyAnIzM0ZDM5OSdcbiAgICAgICAgICA6ICcjZjU5ZTBiJztcbiAgICAgICAgdGhpcy5kcmF3Q29ybmVyQnJhY2tldHMocG9zLngsIHBvcy55LCByYWRpdXNQeCArIDEyLCBicmFja2V0Q29sb3IsIDIpO1xuXG4gICAgICAgIC8vIFNjaWVuY2UgY2FwdHVyZSBwcm9ncmVzcyBhcmNcbiAgICAgICAgaWYgKHRhcmdldC5jYXB0dXJlUHJvZ3Jlc3MgPiAwICYmICF0YXJnZXQuY2FwdHVyZWQpIHtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMTBiOTgxJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKFxuICAgICAgICAgICAgcG9zLngsXG4gICAgICAgICAgICBwb3MueSxcbiAgICAgICAgICAgIHJhZGl1c1B4ICsgMTgsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHRhcmdldC5jYXB0dXJlUHJvZ3Jlc3NcbiAgICAgICAgICApO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVGFyZ2V0IGxhYmVsIHBsYXRlXG4gICAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGJyYWNrZXRDb2xvcjtcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjb25zdCBzdGF0dXNUYWcgPSB0YXJnZXQuY2FwdHVyZWRcbiAgICAgICAgICA/ICdDQVBUVVJFRCBcdTI3MTMnXG4gICAgICAgICAgOiB0YXJnZXQuY2FwdHVyZVByb2dyZXNzID4gMFxuICAgICAgICAgID8gYENBUFRVUklORyAke01hdGgucm91bmQodGFyZ2V0LmNhcHR1cmVQcm9ncmVzcyAqIDEwMCl9JWBcbiAgICAgICAgICA6ICdUQVJHRVQgTU9PTic7XG4gICAgICAgIGN0eC5maWxsVGV4dCh0YXJnZXQubmFtZS50b1VwcGVyQ2FzZSgpLCBwb3MueCwgcG9zLnkgKyByYWRpdXNQeCArIDI2KTtcbiAgICAgICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyNiwgMjMyLCAyNDAsIDAuODIpJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHN0YXR1c1RhZywgcG9zLngsIHBvcy55ICsgcmFkaXVzUHggKyAzOSk7XG4gICAgICB9IGVsc2UgaWYgKCF0YXJnZXQuY2FwdHVyZWQgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIC8vIE9mZi1zY3JlZW4gZGlyZWN0aW9uYWwgaW5kaWNhdG9yIGFycm93IHBpbm5lZCBpbnNpZGUgc2FmZSBlZGdlIG1hcmdpblxuICAgICAgICBjb25zdCBkeCA9IHBvcy54IC0gdyAqIDAuNTtcbiAgICAgICAgY29uc3QgZHkgPSBwb3MueSAtIGggKiAwLjU7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICBjb25zdCBwYWRYID0gTWF0aC5taW4odyAqIDAuNDIsIHcgKiAwLjUgLSA0Nik7XG4gICAgICAgIGNvbnN0IHBhZFkgPSBNYXRoLm1pbihoICogMC40LCBoICogMC41IC0gNDIpO1xuICAgICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKFxuICAgICAgICAgIE1hdGguYWJzKHBhZFggLyAoZHggfHwgMC4wMDEpKSxcbiAgICAgICAgICBNYXRoLmFicyhwYWRZIC8gKGR5IHx8IDAuMDAxKSlcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgZXggPSB3ICogMC41ICsgZHggKiBzY2FsZTtcbiAgICAgICAgY29uc3QgZXkgPSBoICogMC41ICsgZHkgKiBzY2FsZTtcbiAgICAgICAgY29uc3QgZGlzdERlZyA9IE1hdGguaHlwb3QodGFyZ2V0LnlhdyAtIHNpbS55YXcsIHRhcmdldC5waXRjaCAtIHNpbS5waXRjaCk7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShleCwgZXkpO1xuICAgICAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjU5ZTBiJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDEyLCAwKTtcbiAgICAgICAgY3R4LmxpbmVUbygtNywgLTcpO1xuICAgICAgICBjdHgubGluZVRvKC00LCAwKTtcbiAgICAgICAgY3R4LmxpbmVUbygtNywgNyk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZjZDM0ZCc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGAke3RhcmdldC5uYW1lfSAke2Rpc3REZWcudG9GaXhlZCgwKX1cdTAwQjBgLCBleCwgZXkgLSAxMyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3B0aWNhbEdsYXJlKHNpbTogU3RhclRyYWNrZXJTaW0sIHB4UGVyRGVnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmRlZ1RvU2NyZWVuKHNpbSwgc2ltLmdsYXJlLnlhdywgc2ltLmdsYXJlLnBpdGNoKTtcbiAgICBjb25zdCByYWRpdXNQeCA9IHNpbS5nbGFyZS5yYWRpdXNEZWcgKiBweFBlckRlZztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gQWRkaXRpdmUgb3B0aWNhbCB3YXNob3V0IGJsb29tXG4gICAgY29uc3QgYmxvb20gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocG9zLngsIHBvcy55LCA0LCBwb3MueCwgcG9zLnksIHJhZGl1c1B4KTtcbiAgICBibG9vbS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjI0LCAyNDcsIDI1NSwgMC45MiknKTtcbiAgICBibG9vbS5hZGRDb2xvclN0b3AoMC4yOCwgJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC41NiknKTtcbiAgICBibG9vbS5hZGRDb2xvclN0b3AoMC42OCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKScpO1xuICAgIGJsb29tLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNCwgMTY1LCAyMzMsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJsb29tO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcmFkaXVzUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ29tZXQgc3ByaXRlIG9yaWVudGVkIGFsb25nIHZlbG9jaXR5IHZlY3RvciAoY29tZXRfZ2xhcmUucG5nIGhlYWQgaXMgb24gcmlnaHQsIHRhaWwgb24gbGVmdClcbiAgICBjb25zdCBjb21ldCA9IHRoaXMuc3ByaXRlcy5jb21ldF9nbGFyZTtcbiAgICBpZiAoY29tZXQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMigtc2ltLmdsYXJlLnZ5LCBzaW0uZ2xhcmUudngpO1xuICAgICAgY29uc3QgY3cgPSByYWRpdXNQeCAqIDEuNDU7XG4gICAgICBjb25zdCBjaCA9IGN3ICogKGNvbWV0LmhlaWdodCAvIGNvbWV0LndpZHRoKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSk7XG4gICAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoY29tZXQsIC1jdyAqIDAuNzIsIC1jaCAqIDAuNSwgY3csIGNoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRGFzaGVkIGFtYmVyIHNlbnNvci13YXNob3V0IGJvdW5kYXJ5XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjY4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzcsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJhZGl1c1B4ICogMC44OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgaWYgKHBvcy54ID4gLTQwICYmIHBvcy54IDwgdGhpcy53aWR0aCArIDQwICYmIHBvcy55ID4gLTQwICYmIHBvcy55IDwgdGhpcy5oZWlnaHQgKyA0MCkge1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlNjhhJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNkEwIE9QVElDQUwgR0xBUkUgWk9ORScsIHBvcy54LCBwb3MueSAtIHJhZGl1c1B4ICogMC44OCAtIDgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2VudGVyUmV0aWNsZShzaW06IFN0YXJUcmFja2VyU2ltKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgaXNMb2NrZWQgPSBzaW0uYXR0aXR1ZGVTdGF0dXMgPT09ICdMT0NLRUQnO1xuICAgIGNvbnN0IGluR2xhcmUgPSBzaW0uaXNSZXRpY2xlSW5HbGFyZSgpO1xuICAgIGNvbnN0IGNvbG9yID0gaW5HbGFyZVxuICAgICAgPyAnI2Y1OWUwYidcbiAgICAgIDogaXNMb2NrZWRcbiAgICAgID8gJyMxMGI5ODEnXG4gICAgICA6ICcjMjJkM2VlJztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcblxuICAgIC8vIE91dGVyIG9wdGljYWwgcmV0aWNsZSByaW5nXG4gICAgY29uc3Qgb3V0ZXJSID0gTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC4xMztcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgb3V0ZXJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgcHJlY2lzaW9uIGJvcmUtc2lnaHQgcmluZ1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuOTU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3NzaGFpciBhcm1zIHdpdGggZ2FwXG4gICAgY29uc3QgYXJtSW5uZXIgPSAxODtcbiAgICBjb25zdCBhcm1PdXRlciA9IG91dGVyUiArIDE4O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gYXJtT3V0ZXIsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4IC0gYXJtSW5uZXIsIGN5KTtcbiAgICBjdHgubW92ZVRvKGN4ICsgYXJtSW5uZXIsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgYXJtT3V0ZXIsIGN5KTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSAtIGFybU91dGVyKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSAtIGFybUlubmVyKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSArIGFybUlubmVyKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSArIGFybU91dGVyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgYm9yZS1zaWdodCBkb3RcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIHN0YXR1cyBwaWxsIGJlbmVhdGggcmV0aWNsZVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgIGNvbnN0IGxhYmVsID0gaW5HbGFyZVxuICAgICAgICA/ICdHTEFSRSBXQVNIT1VUJ1xuICAgICAgICA6IGlzTG9ja2VkXG4gICAgICAgID8gYExPQ0tFRCBcdTAwQjEke3NpbS5hcmNzZWNvbmRFcnJvci50b0ZpeGVkKDEpfVx1MjAzM2BcbiAgICAgICAgOiAnVU5DQUxJQlJBVEVEJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIGN5ICsgb3V0ZXJSICsgMzApO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3lyb01pbmlXaWRnZXQoc2ltOiBTdGFyVHJhY2tlclNpbSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHIgPSAyMTtcbiAgICBjb25zdCBwYWQgPSAxNjtcbiAgICBjb25zdCB4MSA9IHBhZCArIHIgKyA4O1xuICAgIGNvbnN0IHgyID0geDEgKyByICogMiArIDE2O1xuICAgIGNvbnN0IHkgPSB0aGlzLmhlaWdodCAtIHBhZCAtIHIgLSAxODtcblxuICAgIC8vIFRyYW5zbHVjZW50IGRhcmsgcGxhdGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCAxMCwgMjIsIDAuNzIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChwYWQsIHkgLSByIC0gMTQsIHIgKiA0ICsgMzQsIHIgKiAyICsgMzAsIDgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnYm9sZCA5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdSRUFDVElPTiBXSEVFTFMnLCBwYWQgKyAociAqIDQgKyAzNCkgKiAwLjUsIHkgLSByIC0gMyk7XG5cbiAgICB0aGlzLmRyYXdTaW5nbGVGbHl3aGVlbCh4MSwgeSwgciwgc2ltLndoZWVsQW5nbGVYLCBzaW0ud2hlZWxYLCAnWUFXJyk7XG4gICAgdGhpcy5kcmF3U2luZ2xlRmx5d2hlZWwoeDIsIHksIHIsIHNpbS53aGVlbEFuZ2xlWSwgc2ltLndoZWVsWSwgJ1BJVENIJyk7XG5cbiAgICBpZiAoc2ltLnRocnVzdGVyRnhUaW1lciA+IDApIHtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoJ1JDUyBERVNBVCBCVVJOJywgcGFkICsgciAqIDQgKyA0MiwgeSArIDMpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaW5nbGVGbHl3aGVlbChcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgbW9tZW50dW1QY3Q6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGFic00gPSBNYXRoLmFicyhtb21lbnR1bVBjdCk7XG4gICAgY29uc3QgY29sID0gYWJzTSA+PSA5MCA/ICcjZWY0NDQ0JyA6IGFic00gPj0gNjUgPyAnI2Y1OWUwYicgOiAnIzIyZDNlZSc7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAvLyBSaW1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2w7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgciAtIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBSb3RhdGluZyBzcG9rZXNcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjcyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgMCk7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKGEpICogKHIgLSA0KSwgTWF0aC5zaW4oYSkgKiAociAtIDQpKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIGN5ICsgciArIDExKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbnNvckZyYW1lKHNpbTogU3RhclRyYWNrZXJTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaW0uZGVzYXRBY3RpdmVcbiAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjY1KSdcbiAgICAgIDogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY29uc3QgbGVuID0gMTg7XG4gICAgY29uc3QgbSA9IDg7XG4gICAgLy8gNCBvcHRpY2FsIHNlbnNvciBmcmFtZSBjb3JuZXJzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obSwgbSArIGxlbik7XG4gICAgY3R4LmxpbmVUbyhtLCBtKTtcbiAgICBjdHgubGluZVRvKG0gKyBsZW4sIG0pO1xuXG4gICAgY3R4Lm1vdmVUbyh3IC0gbSAtIGxlbiwgbSk7XG4gICAgY3R4LmxpbmVUbyh3IC0gbSwgbSk7XG4gICAgY3R4LmxpbmVUbyh3IC0gbSwgbSArIGxlbik7XG5cbiAgICBjdHgubW92ZVRvKG0sIGggLSBtIC0gbGVuKTtcbiAgICBjdHgubGluZVRvKG0sIGggLSBtKTtcbiAgICBjdHgubGluZVRvKG0gKyBsZW4sIGggLSBtKTtcblxuICAgIGN0eC5tb3ZlVG8odyAtIG0gLSBsZW4sIGggLSBtKTtcbiAgICBjdHgubGluZVRvKHcgLSBtLCBoIC0gbSk7XG4gICAgY3R4LmxpbmVUbyh3IC0gbSwgaCAtIG0gLSBsZW4pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29ybmVyQnJhY2tldHMoXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGhhbGZTaXplOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsaW5lV2lkdGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBiID0gTWF0aC5tYXgoNSwgaGFsZlNpemUgKiAwLjM1KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIC8vIFRMXG4gICAgY3R4Lm1vdmVUbyhjeCAtIGhhbGZTaXplLCBjeSAtIGhhbGZTaXplICsgYik7XG4gICAgY3R4LmxpbmVUbyhjeCAtIGhhbGZTaXplLCBjeSAtIGhhbGZTaXplKTtcbiAgICBjdHgubGluZVRvKGN4IC0gaGFsZlNpemUgKyBiLCBjeSAtIGhhbGZTaXplKTtcbiAgICAvLyBUUlxuICAgIGN0eC5tb3ZlVG8oY3ggKyBoYWxmU2l6ZSAtIGIsIGN5IC0gaGFsZlNpemUpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBoYWxmU2l6ZSwgY3kgLSBoYWxmU2l6ZSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIGhhbGZTaXplLCBjeSAtIGhhbGZTaXplICsgYik7XG4gICAgLy8gQkxcbiAgICBjdHgubW92ZVRvKGN4IC0gaGFsZlNpemUsIGN5ICsgaGFsZlNpemUgLSBiKTtcbiAgICBjdHgubGluZVRvKGN4IC0gaGFsZlNpemUsIGN5ICsgaGFsZlNpemUpO1xuICAgIGN0eC5saW5lVG8oY3ggLSBoYWxmU2l6ZSArIGIsIGN5ICsgaGFsZlNpemUpO1xuICAgIC8vIEJSXG4gICAgY3R4Lm1vdmVUbyhjeCArIGhhbGZTaXplIC0gYiwgY3kgKyBoYWxmU2l6ZSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIGhhbGZTaXplLCBjeSArIGhhbGZTaXplKTtcbiAgICBjdHgubGluZVRvKGN4ICsgaGFsZlNpemUsIGN5ICsgaGFsZlNpemUgLSBiKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGJ1aWxkU2t5Q2F0YWxvZywgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBBdHRpdHVkZVN0YXR1cyxcbiAgQ2F0YWxvZ0NvbnN0ZWxsYXRpb24sXG4gIENvbmNlcHRJZCxcbiAgR2FtZVNuYXBzaG90LFxuICBHbGFyZUV2ZW50LFxuICBNaXNzaW9uQ29uZmlnLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltSW5wdXQsXG4gIFN0YXIsXG4gIFRhcmdldE1vb24sXG4gIFR1dG9yaWFsU3RlcEluZm8sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uU2Z4OiAoXG4gICAga2V5OlxuICAgICAgfCAnc3Rhcl9zZWxlY3QnXG4gICAgICB8ICdzdGFyX2xvY2snXG4gICAgICB8ICdzdGFyX21pc21hdGNoJ1xuICAgICAgfCAndGhydXN0ZXInXG4gICAgICB8ICdnbGFyZV9hbGVydCdcbiAgICAgIHwgJ3NjaWVuY2VfY2FwdHVyZSdcbiAgICAgIHwgJ21pc3Npb25fY29tcGxldGUnXG4gICAgICB8ICd1aV9jbGljaydcbiAgKSA9PiB2b2lkO1xuICBvblRyaWdnZXJDb25jZXB0OiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgb25Ub2FzdDogKG1lc3NhZ2U6IHN0cmluZywgdG9uZT86ICdjeWFuJyB8ICdlbWVyYWxkJyB8ICdhbWJlcicgfCAncmVkJykgPT4gdm9pZDtcbiAgb25NaXNzaW9uQ29tcGxldGU6IChtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLCBzdW1tYXJ5OiBNaXNzaW9uU3VtbWFyeSkgPT4gdm9pZDtcbiAgb25HYW1lT3ZlcjogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1pc3Npb25TdW1tYXJ5IHtcbiAgbWlzc2lvbklkOiBudW1iZXI7XG4gIG1pc3Npb25UaXRsZTogc3RyaW5nO1xuICBzY29yZUVhcm5lZDogbnVtYmVyO1xuICB0b3RhbFNjb3JlOiBudW1iZXI7XG4gIGJlc3RBcmNzZWM6IG51bWJlcjtcbiAgZnVlbFJlbWFpbmluZzogbnVtYmVyO1xuICB0aW1lU2Vjb25kczogbnVtYmVyO1xuICBoYXNOZXh0TWlzc2lvbjogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0YXJUcmFja2VyU2ltIHtcbiAgcmVhZG9ubHkgc3RhcnM6IFN0YXJbXTtcbiAgcmVhZG9ubHkgY29uc3RlbGxhdGlvbnM6IENhdGFsb2dDb25zdGVsbGF0aW9uW107XG4gIHJlYWRvbmx5IHN0YXJCeUlkOiBNYXA8c3RyaW5nLCBTdGFyPjtcblxuICBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcGF1c2VkID0gZmFsc2U7XG5cbiAgbWlzc2lvbkluZGV4ID0gMDtcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyA9IE1JU1NJT05TWzBdO1xuICBtaXNzaW9uVGltZSA9IDA7XG4gIHNjb3JlID0gMDtcbiAgbGl2ZXMgPSAzOyAvLyBQcm9wZWxsYW50L21pc3Npb24gaW50ZWdyaXR5IGluZGljYXRvciBmb3Igc3RhbmRhcmQgR2FtZUhhbmRsZVxuXG4gIC8vIFNwYWNlY3JhZnQgYXR0aXR1ZGUgKGRlZ3JlZXMpICYgYW5ndWxhciByYXRlcyAoZGVnL3MpXG4gIHlhdyA9IDA7XG4gIHBpdGNoID0gMDtcbiAgeWF3UmF0ZSA9IDA7XG4gIHBpdGNoUmF0ZSA9IDA7XG5cbiAgLy8gUmVhY3Rpb24gd2hlZWxzIGFuZ3VsYXIgbW9tZW50dW0gaW4gWy0xMDAsICsxMDBdICUgKG1hcHMgdG8gLTYwMDAuLis2MDAwIFJQTSlcbiAgd2hlZWxYID0gMDtcbiAgd2hlZWxZID0gMDtcbiAgd2hlZWxBbmdsZVggPSAwOyAvLyB2aXN1YWwgc3BpbiByYWRpYW5zXG4gIHdoZWVsQW5nbGVZID0gMDtcblxuICAvLyBQcm9wZWxsYW50ICUgKDAuLjEwMClcbiAgZnVlbCA9IDEwMDtcbiAgZGVzYXRBY3RpdmUgPSBmYWxzZTtcbiAgZGVzYXRUaW1lciA9IDA7XG4gIHNhdHVyYXRpb25BbGVydFggPSBmYWxzZTtcbiAgc2F0dXJhdGlvbkFsZXJ0WSA9IGZhbHNlO1xuXG4gIC8vIFN0YXIgdHJhY2tlciBjYWxpYnJhdGlvblxuICBhdHRpdHVkZVN0YXR1czogQXR0aXR1ZGVTdGF0dXMgPSAnVU5DQUxJQlJBVEVEJztcbiAgYXJjc2Vjb25kRXJyb3IgPSA0MjAuMDtcbiAgYmVzdEFyY3NlY1RoaXNNaXNzaW9uID0gOTk5O1xuICB0aW1lU2luY2VMb2NrID0gMDtcbiAgc2VsZWN0ZWRTdGFySWRzOiBzdHJpbmdbXSA9IFtdO1xuICBsb2NrZWRDb25zdGVsbGF0aW9uSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBhY3RpdmVDYXRhbG9nSGludElkOiBzdHJpbmcgfCBudWxsID0gJ2x5cmFfYXJyb3cnO1xuXG4gIC8vIFZpc3VhbCBmZWVkYmFjayB0aW1lcnNcbiAgbWF0Y2hGbGFzaFRpbWVyID0gMDtcbiAgbWlzbWF0Y2hGbGFzaFRpbWVyID0gMDtcbiAgbWlzbWF0Y2hTdGFySWRzOiBzdHJpbmdbXSA9IFtdO1xuICB0aHJ1c3RlckZ4VGltZXIgPSAwO1xuICBnbGFyZUFsZXJ0Q29vbGRvd24gPSAwO1xuICB0aXRsZURyaWZ0VGltZSA9IDA7XG5cbiAgLy8gTWlzc2lvbiBvYmplY3RzXG4gIHRhcmdldHM6IFRhcmdldE1vb25bXSA9IFtdO1xuICBnbGFyZTogR2xhcmVFdmVudCA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHlhdzogLTYwLFxuICAgIHBpdGNoOiAyMCxcbiAgICByYWRpdXNEZWc6IDExLFxuICAgIHZ4OiAwLFxuICAgIHZ5OiAwLFxuICAgIGludGVuc2l0eTogMCxcbiAgICBuYW1lOiAnQ29tZXQgSGFsY3lvbicsXG4gIH07XG5cbiAgLy8gSW50ZXJhY3RpdmUgdHV0b3JpYWwgc3RhdGUgKE1pc3Npb24gMSlcbiAgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSBnbGFyZUNvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkZXNhdENvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjYXB0dXJlQ29uY2VwdFRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdoZWVsc0NvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAvLyBDdXJyZW50IGlucHV0XG4gIGlucHV0OiBTaW1JbnB1dCA9IHtcbiAgICB0b3JxdWVYOiAwLFxuICAgIHRvcnF1ZVk6IDAsXG4gICAgZGVzYXQ6IGZhbHNlLFxuICAgIGhvbGRSYXRlOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgY29uc3QgY2F0YWxvZyA9IGJ1aWxkU2t5Q2F0YWxvZygpO1xuICAgIHRoaXMuc3RhcnMgPSBjYXRhbG9nLnN0YXJzO1xuICAgIHRoaXMuY29uc3RlbGxhdGlvbnMgPSBjYXRhbG9nLmNvbnN0ZWxsYXRpb25zO1xuICAgIHRoaXMuc3RhckJ5SWQgPSBuZXcgTWFwKHRoaXMuc3RhcnMubWFwKChzKSA9PiBbcy5pZCwgc10pKTtcbiAgICB0aGlzLmxvYWRNaXNzaW9uKDEsIGZhbHNlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gIH1cblxuICBsb2FkTWlzc2lvbihtaXNzaW9uSWQ6IG51bWJlciwgc3RhcnRQbGF5aW5nID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIG1pc3Npb25JZCAtIDEpKTtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IGlkeDtcbiAgICB0aGlzLm1pc3Npb24gPSBNSVNTSU9OU1tpZHhdO1xuICAgIHRoaXMubWlzc2lvblRpbWUgPSAwO1xuXG4gICAgdGhpcy55YXcgPSB0aGlzLm1pc3Npb24uc3RhcnRZYXc7XG4gICAgdGhpcy5waXRjaCA9IHRoaXMubWlzc2lvbi5zdGFydFBpdGNoO1xuICAgIHRoaXMueWF3UmF0ZSA9IDA7XG4gICAgdGhpcy5waXRjaFJhdGUgPSAwO1xuXG4gICAgdGhpcy53aGVlbFggPSB0aGlzLm1pc3Npb24uc3RhcnRXaGVlbFg7XG4gICAgdGhpcy53aGVlbFkgPSB0aGlzLm1pc3Npb24uc3RhcnRXaGVlbFk7XG4gICAgdGhpcy5mdWVsID0gMTAwO1xuICAgIHRoaXMuZGVzYXRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmRlc2F0VGltZXIgPSAwO1xuICAgIHRoaXMuc2F0dXJhdGlvbkFsZXJ0WCA9IGZhbHNlO1xuICAgIHRoaXMuc2F0dXJhdGlvbkFsZXJ0WSA9IGZhbHNlO1xuXG4gICAgdGhpcy5hdHRpdHVkZVN0YXR1cyA9ICdVTkNBTElCUkFURUQnO1xuICAgIHRoaXMuYXJjc2Vjb25kRXJyb3IgPSAzODUuMDtcbiAgICB0aGlzLmJlc3RBcmNzZWNUaGlzTWlzc2lvbiA9IDk5OTtcbiAgICB0aGlzLnRpbWVTaW5jZUxvY2sgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRTdGFySWRzID0gW107XG4gICAgdGhpcy5sb2NrZWRDb25zdGVsbGF0aW9uSWQgPSBudWxsO1xuICAgIHRoaXMubWF0Y2hGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLm1pc21hdGNoRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5taXNtYXRjaFN0YXJJZHMgPSBbXTtcbiAgICB0aGlzLnRocnVzdGVyRnhUaW1lciA9IDA7XG5cbiAgICB0aGlzLnRhcmdldHMgPSB0aGlzLm1pc3Npb24udGFyZ2V0cy5tYXAoKHQpID0+ICh7XG4gICAgICAuLi50LFxuICAgICAgY2FwdHVyZVByb2dyZXNzOiAwLFxuICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMuZ2xhcmUgPSB7XG4gICAgICBhY3RpdmU6IHRoaXMubWlzc2lvbi5oYXNHbGFyZSxcbiAgICAgIHlhdzogdGhpcy5taXNzaW9uLmdsYXJlU3RhcnRZYXcsXG4gICAgICBwaXRjaDogdGhpcy5taXNzaW9uLmdsYXJlU3RhcnRQaXRjaCxcbiAgICAgIHJhZGl1c0RlZzogdGhpcy5taXNzaW9uLmdsYXJlUmFkaXVzLFxuICAgICAgdng6IHRoaXMubWlzc2lvbi5nbGFyZVZ4LFxuICAgICAgdnk6IHRoaXMubWlzc2lvbi5nbGFyZVZ5LFxuICAgICAgaW50ZW5zaXR5OiB0aGlzLm1pc3Npb24uaGFzR2xhcmUgPyAxLjAgOiAwLjAsXG4gICAgICBuYW1lOiAnQ29tZXQgSGFsY3lvbicsXG4gICAgfTtcblxuICAgIC8vIFBpY2sgY2xvc2VzdCBjb25zdGVsbGF0aW9uIGFzIGluaXRpYWwgY2F0YWxvZyBoaW50XG4gICAgaWYgKHRoaXMubWlzc2lvbi5yZXF1aXJlZENvbnN0ZWxsYXRpb25JZCkge1xuICAgICAgdGhpcy5hY3RpdmVDYXRhbG9nSGludElkID0gdGhpcy5taXNzaW9uLnJlcXVpcmVkQ29uc3RlbGxhdGlvbklkO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgYmVzdElkID0gdGhpcy5jb25zdGVsbGF0aW9uc1swXS5pZDtcbiAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29uc3RlbGxhdGlvbnMpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoYy5jZW50ZXJZYXcgLSB0aGlzLnlhdywgYy5jZW50ZXJQaXRjaCAtIHRoaXMucGl0Y2gpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RJZCA9IGMuaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlQ2F0YWxvZ0hpbnRJZCA9IGJlc3RJZDtcbiAgICB9XG5cbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IHRoaXMubWlzc2lvbi5pc1R1dG9yaWFsID8gMCA6IDQ7XG4gICAgdGhpcy5nbGFyZUNvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRlc2F0Q29uY2VwdFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2FwdHVyZUNvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLndoZWVsc0NvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIGlmIChzdGFydFBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLm1pc3Npb24uaXNUdXRvcmlhbCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRyaWdnZXJDb25jZXB0KCdzdGFyX3RyYWNrZXInKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5taXNzaW9uLmhhc0dsYXJlKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHJpZ2dlckNvbmNlcHQoJ29wdGljYWxfZ2xhcmUnKTtcbiAgICAgICAgdGhpcy5nbGFyZUNvbmNlcHRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGdldFR1dG9yaWFsSW5mbygpOiBUdXRvcmlhbFN0ZXBJbmZvIHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLm1pc3Npb24uaXNUdXRvcmlhbCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gbnVsbDtcbiAgICBzd2l0Y2ggKHRoaXMudHV0b3JpYWxTdGVwKSB7XG4gICAgICBjYXNlIDA6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc3RlcDogMCxcbiAgICAgICAgICB0aXRsZTogJ1NURVAgMS80OiBMT0NLIFNUQVIgVFJJQU5HTEUnLFxuICAgICAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAgICAgJ0NsaWNrIG9yIHRhcCB0aGUgMyBnbG93aW5nIGN5YW4gc3RhcnMgb2YgTHlyYSBBcnJvdyBpbiB0aGUgdmlld3BvcnQgdG8gbWF0Y2ggdGhlIFN0YXIgQ2F0YWxvZyBhbmQgbG9jayBhdHRpdHVkZS4nLFxuICAgICAgICAgIGhpZ2hsaWdodEVsZW1lbnQ6ICdjYW52YXMnLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAxOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHN0ZXA6IDEsXG4gICAgICAgICAgdGl0bGU6ICdTVEVQIDIvNDogU0xFVyBXSVRIIFJFQUNUSU9OIFdIRUVMUycsXG4gICAgICAgICAgaW5zdHJ1Y3Rpb246XG4gICAgICAgICAgICAnVXNlIHRoZSBSZWFjdGlvbiBXaGVlbCBTbGV3IFBhZCAob3IgV0FTRCAvIEFycm93IEtleXMpIHRvIHNwaW4gdGhlIGludGVybmFsIHdoZWVscyBhbmQgYWltIGF0IG1vb24gRXVyb3BhLTcuJyxcbiAgICAgICAgICBoaWdobGlnaHRFbGVtZW50OiAnd2hlZWxzJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgMjpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGVwOiAyLFxuICAgICAgICAgIHRpdGxlOiAnU1RFUCAzLzQ6IE9QVElDQUwgU0NJRU5DRSBDQVBUVVJFJyxcbiAgICAgICAgICBpbnN0cnVjdGlvbjpcbiAgICAgICAgICAgICdIb2xkIHRoZSBjZW50ZXIgY3Jvc3NoYWlyIHN0ZWFkeSBvbiBFdXJvcGEtNyB1bnRpbCB0aGUgZW1lcmFsZCBTY2llbmNlIENhcHR1cmUgcmluZyByZWFjaGVzIDEwMCUuJyxcbiAgICAgICAgICBoaWdobGlnaHRFbGVtZW50OiAnY2FudmFzJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgMzpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGVwOiAzLFxuICAgICAgICAgIHRpdGxlOiAnU1RFUCA0LzQ6IERFU0FUVVJBVEUgUkVBQ1RJT04gV0hFRUxTJyxcbiAgICAgICAgICBpbnN0cnVjdGlvbjpcbiAgICAgICAgICAgICdTbGV3aW5nIHNwdW4gdXAgeW91ciB3aGVlbHMhIFByZXNzIEZJUkUgREVTQVQgVEhSVVNURVJTIChvciBTcGFjZSkgdG8gYnJha2Ugd2hlZWwgUlBNIGJlbG93IDIwJS4nLFxuICAgICAgICAgIGhpZ2hsaWdodEVsZW1lbnQ6ICdkZXNhdCcsXG4gICAgICAgIH07XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBpc1BvaW50SW5HbGFyZSh5YXc6IG51bWJlciwgcGl0Y2g6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5nbGFyZS5hY3RpdmUpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh5YXcgLSB0aGlzLmdsYXJlLnlhdywgcGl0Y2ggLSB0aGlzLmdsYXJlLnBpdGNoKTtcbiAgICByZXR1cm4gZGlzdCA8IHRoaXMuZ2xhcmUucmFkaXVzRGVnICogMC44ODtcbiAgfVxuXG4gIGlzUmV0aWNsZUluR2xhcmUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuaXNQb2ludEluR2xhcmUodGhpcy55YXcsIHRoaXMucGl0Y2gpO1xuICB9XG5cbiAgc2VsZWN0U3RhcihzdGFySWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuc3RhckJ5SWQuZ2V0KHN0YXJJZCk7XG4gICAgaWYgKCFzdGFyKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5pc1BvaW50SW5HbGFyZShzdGFyLnlhdywgc3Rhci5waXRjaCkpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Z4KCdnbGFyZV9hbGVydCcpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgICAgJ1N0YXIgd2FzaGVkIG91dCBieSBjb21ldCBnbGFyZSEgUGljayBzdGFycyBvdXRzaWRlIHRoZSBicmlnaHQgZ2xhcmUgem9uZS4nLFxuICAgICAgICAnYW1iZXInXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRvZ2dsZSBvZmYgaWYgYWxyZWFkeSBzZWxlY3RlZFxuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5zZWxlY3RlZFN0YXJJZHMuaW5kZXhPZihzdGFySWQpO1xuICAgIGlmIChleGlzdGluZ0lkeCA+PSAwKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkU3Rhcklkcy5zcGxpY2UoZXhpc3RpbmdJZHgsIDEpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZngoJ3VpX2NsaWNrJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTdGFySWRzLmxlbmd0aCA+PSAzKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkU3RhcklkcyA9IFtdO1xuICAgIH1cblxuICAgIHRoaXMuc2VsZWN0ZWRTdGFySWRzLnB1c2goc3RhcklkKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeCgnc3Rhcl9zZWxlY3QnKTtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkU3Rhcklkcy5sZW5ndGggPT09IDMpIHtcbiAgICAgIHRoaXMuZXZhbHVhdGVTZWxlY3RlZFRyaWFuZ2xlKCk7XG4gICAgfVxuICB9XG5cbiAgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXJJZHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVTZWxlY3RlZFRyaWFuZ2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbFNldCA9IG5ldyBTZXQodGhpcy5zZWxlY3RlZFN0YXJJZHMpO1xuICAgIGNvbnN0IG1hdGNoZWQgPSB0aGlzLmNvbnN0ZWxsYXRpb25zLmZpbmQoKGMpID0+XG4gICAgICBjLnN0YXJJZHMuZXZlcnkoKGlkKSA9PiBzZWxTZXQuaGFzKGlkKSlcbiAgICApO1xuXG4gICAgaWYgKG1hdGNoZWQpIHtcbiAgICAgIHRoaXMuYXR0aXR1ZGVTdGF0dXMgPSAnTE9DS0VEJztcbiAgICAgIHRoaXMubG9ja2VkQ29uc3RlbGxhdGlvbklkID0gbWF0Y2hlZC5pZDtcbiAgICAgIHRoaXMuYWN0aXZlQ2F0YWxvZ0hpbnRJZCA9IG1hdGNoZWQuaWQ7XG4gICAgICB0aGlzLnRpbWVTaW5jZUxvY2sgPSAwO1xuICAgICAgY29uc3QgcHJlY2lzaW9uID0gMS42ICsgTWF0aC5hYnModGhpcy55YXdSYXRlKSAqIDAuMjUgKyBNYXRoLmFicyh0aGlzLnBpdGNoUmF0ZSkgKiAwLjI1O1xuICAgICAgdGhpcy5hcmNzZWNvbmRFcnJvciA9IE1hdGgucm91bmQoTWF0aC5taW4oOC41LCBwcmVjaXNpb24pICogMTApIC8gMTA7XG4gICAgICB0aGlzLmJlc3RBcmNzZWNUaGlzTWlzc2lvbiA9IE1hdGgubWluKHRoaXMuYmVzdEFyY3NlY1RoaXNNaXNzaW9uLCB0aGlzLmFyY3NlY29uZEVycm9yKTtcbiAgICAgIHRoaXMubWF0Y2hGbGFzaFRpbWVyID0gMS4zNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuXG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNmeCgnc3Rhcl9sb2NrJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KFxuICAgICAgICBgQVRUSVRVREUgTE9DS0VEOiAke21hdGNoZWQubmFtZX0gKCR7dGhpcy5hcmNzZWNvbmRFcnJvci50b0ZpeGVkKDEpfVx1MjAzMyBhY2N1cmFjeSlgLFxuICAgICAgICAnZW1lcmFsZCdcbiAgICAgICk7XG5cbiAgICAgIGlmICh0aGlzLm1pc3Npb24uaXNUdXRvcmlhbCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHJpZ2dlckNvbmNlcHQoJ2FyY3NlY29uZHMnKTtcbiAgICAgICAgaWYgKCF0aGlzLndoZWVsc0NvbmNlcHRUcmlnZ2VyZWQpIHtcbiAgICAgICAgICB0aGlzLndoZWVsc0NvbmNlcHRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWlzbWF0Y2hTdGFySWRzID0gWy4uLnRoaXMuc2VsZWN0ZWRTdGFySWRzXTtcbiAgICAgIHRoaXMubWlzbWF0Y2hGbGFzaFRpbWVyID0gMC44NTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTdGFySWRzID0gW107XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNmeCgnc3Rhcl9taXNtYXRjaCcpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgICAgJ1RyaWFuZ2xlIG1pc21hdGNoIFx1MjAxNCBtYXRjaCAzIHN0YXJzIGZyb20gYSBTdGFyIENhdGFsb2cgcGF0dGVybi4nLFxuICAgICAgICAnYW1iZXInXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJEZXNhdFB1bHNlKGR1cmF0aW9uU2VjID0gMC41NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZnVlbCA8PSAwLjUpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoJ1Byb3BlbGxhbnQgZGVwbGV0ZWQhIENvbnNlcnZlIGZ1ZWwgb24gbmV4dCBtaXNzaW9uLicsICdyZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5kZXNhdFRpbWVyID0gTWF0aC5tYXgodGhpcy5kZXNhdFRpbWVyLCBkdXJhdGlvblNlYyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZngoJ3RocnVzdGVyJyk7XG4gIH1cblxuICB6ZXJvUmF0ZXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAvLyBTdG9wcGluZyBzcGFjZWNyYWZ0IHJvdGF0aW9uIHRyYW5zZmVycyBpdHMgYW5ndWxhciBtb21lbnR1bSBiYWNrIGludG8gdGhlIHdoZWVsc1xuICAgIGNvbnN0IHRyYW5zZmVyWCA9IE1hdGgubWF4KC0xOCwgTWF0aC5taW4oMTgsIHRoaXMueWF3UmF0ZSAqIDEuMSkpO1xuICAgIGNvbnN0IHRyYW5zZmVyWSA9IE1hdGgubWF4KC0xOCwgTWF0aC5taW4oMTgsIHRoaXMucGl0Y2hSYXRlICogMS4xKSk7XG4gICAgdGhpcy53aGVlbFggPSBNYXRoLm1heCgtMTAwLCBNYXRoLm1pbigxMDAsIHRoaXMud2hlZWxYICsgdHJhbnNmZXJYKSk7XG4gICAgdGhpcy53aGVlbFkgPSBNYXRoLm1heCgtMTAwLCBNYXRoLm1pbigxMDAsIHRoaXMud2hlZWxZICsgdHJhbnNmZXJZKSk7XG4gICAgdGhpcy55YXdSYXRlICo9IDAuMTI7XG4gICAgdGhpcy5waXRjaFJhdGUgKj0gMC4xMjtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeCgndWlfY2xpY2snKTtcbiAgfVxuXG4gIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgcmF3RHQpKTtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIGxpdmUgc3RhcmZpZWxkIGRyaWZ0IG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZURyaWZ0VGltZSArPSBkdDtcbiAgICAgIHRoaXMueWF3ID0gTWF0aC5zaW4odGhpcy50aXRsZURyaWZ0VGltZSAqIDAuMTQpICogMTQ7XG4gICAgICB0aGlzLnBpdGNoID0gTWF0aC5jb3ModGhpcy50aXRsZURyaWZ0VGltZSAqIDAuMTEpICogNztcbiAgICAgIHRoaXMud2hlZWxBbmdsZVggKz0gZHQgKiAxLjg7XG4gICAgICB0aGlzLndoZWVsQW5nbGVZIC09IGR0ICogMS4yO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLm1pc3Npb25UaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLm1hdGNoRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubWF0Y2hGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5tYXRjaEZsYXNoVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5tYXRjaEZsYXNoVGltZXIgPT09IDAgJiYgdGhpcy5zZWxlY3RlZFN0YXJJZHMubGVuZ3RoID09PSAzKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTdGFySWRzID0gW107XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLm1pc21hdGNoRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubWlzbWF0Y2hGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5taXNtYXRjaEZsYXNoVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5taXNtYXRjaEZsYXNoVGltZXIgPT09IDApIHRoaXMubWlzbWF0Y2hTdGFySWRzID0gW107XG4gICAgfVxuICAgIGlmICh0aGlzLmdsYXJlQWxlcnRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2xhcmVBbGVydENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nbGFyZUFsZXJ0Q29vbGRvd24gLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gMS4gUmVhY3Rpb24gV2hlZWwgQ291bnRlci1Ub3JxdWUgUGh5c2ljc1xuICAgIGNvbnN0IHJlcVR4ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIHRoaXMuaW5wdXQudG9ycXVlWCkpO1xuICAgIGNvbnN0IHJlcVR5ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIHRoaXMuaW5wdXQudG9ycXVlWSkpO1xuXG4gICAgY29uc3QgbWF4UmF0ZSA9IDE4LjA7IC8vIGRlZy9zXG4gICAgY29uc3QgYWNjZWxQZXJUb3JxdWUgPSAyNC4wOyAvLyBkZWcvc14yXG4gICAgY29uc3Qgd2hlZWxMb2FkUmF0ZSA9IDI0LjA7IC8vICUgbW9tZW50dW0gcGVyIHNlY29uZCBhdCBmdWxsIHRvcnF1ZVxuXG4gICAgLy8gQ2hlY2sgc2F0dXJhdGlvbjogc2xld2luZyAreWF3ICgrcmVxVHgpIHNwaW5zIHdoZWVsWCBpbiB0aGUgbmVnYXRpdmUgZGlyZWN0aW9uICgtd2hlZWxYKVxuICAgIGNvbnN0IHNhdFhCbG9ja2VkID1cbiAgICAgIChyZXFUeCA+IDAuMDUgJiYgdGhpcy53aGVlbFggPD0gLTk5LjUpIHx8IChyZXFUeCA8IC0wLjA1ICYmIHRoaXMud2hlZWxYID49IDk5LjUpO1xuICAgIGNvbnN0IHNhdFlCbG9ja2VkID1cbiAgICAgIChyZXFUeSA+IDAuMDUgJiYgdGhpcy53aGVlbFkgPD0gLTk5LjUpIHx8IChyZXFUeSA8IC0wLjA1ICYmIHRoaXMud2hlZWxZID49IDk5LjUpO1xuXG4gICAgdGhpcy5zYXR1cmF0aW9uQWxlcnRYID0gTWF0aC5hYnModGhpcy53aGVlbFgpID49IDkyO1xuICAgIHRoaXMuc2F0dXJhdGlvbkFsZXJ0WSA9IE1hdGguYWJzKHRoaXMud2hlZWxZKSA+PSA5MjtcblxuICAgIGlmICghc2F0WEJsb2NrZWQgJiYgTWF0aC5hYnMocmVxVHgpID4gMC4wMikge1xuICAgICAgdGhpcy55YXdSYXRlICs9IHJlcVR4ICogYWNjZWxQZXJUb3JxdWUgKiBkdDtcbiAgICAgIC8vIENvdW50ZXItdG9ycXVlOiB3aGVlbCBhY2NlbGVyYXRlcyBvcHBvc2l0ZSB0byBzcGFjZWNyYWZ0IHJvdGF0aW9uIVxuICAgICAgdGhpcy53aGVlbFggLT0gcmVxVHggKiB3aGVlbExvYWRSYXRlICogZHQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLmlucHV0LmhvbGRSYXRlIHx8IE1hdGguYWJzKHJlcVR4KSA8PSAwLjAyKSB7XG4gICAgICAvLyBTbW9vdGggaW50ZXJuYWwgc3RhYmlsaXphdGlvbiBkYW1waW5nXG4gICAgICBjb25zdCBkYW1wID0gdGhpcy5pbnB1dC5ob2xkUmF0ZSA/IDguNSA6IDMuNDtcbiAgICAgIHRoaXMueWF3UmF0ZSAqPSBNYXRoLmV4cCgtZGFtcCAqIGR0KTtcbiAgICAgIGlmIChNYXRoLmFicyh0aGlzLnlhd1JhdGUpIDwgMC4wNCkgdGhpcy55YXdSYXRlID0gMDtcbiAgICB9XG5cbiAgICBpZiAoIXNhdFlCbG9ja2VkICYmIE1hdGguYWJzKHJlcVR5KSA+IDAuMDIpIHtcbiAgICAgIHRoaXMucGl0Y2hSYXRlICs9IHJlcVR5ICogYWNjZWxQZXJUb3JxdWUgKiBkdDtcbiAgICAgIHRoaXMud2hlZWxZIC09IHJlcVR5ICogd2hlZWxMb2FkUmF0ZSAqIGR0O1xuICAgIH0gZWxzZSBpZiAodGhpcy5pbnB1dC5ob2xkUmF0ZSB8fCBNYXRoLmFicyhyZXFUeSkgPD0gMC4wMikge1xuICAgICAgY29uc3QgZGFtcCA9IHRoaXMuaW5wdXQuaG9sZFJhdGUgPyA4LjUgOiAzLjQ7XG4gICAgICB0aGlzLnBpdGNoUmF0ZSAqPSBNYXRoLmV4cCgtZGFtcCAqIGR0KTtcbiAgICAgIGlmIChNYXRoLmFicyh0aGlzLnBpdGNoUmF0ZSkgPCAwLjA0KSB0aGlzLnBpdGNoUmF0ZSA9IDA7XG4gICAgfVxuXG4gICAgLy8gRXh0ZXJuYWwgZGlzdHVyYmFuY2UgdG9ycXVlIChzb2xhciByYWRpYXRpb24gcHJlc3N1cmUgaW4gTWlzc2lvbnMgMiAmIDMpXG4gICAgdGhpcy53aGVlbFggKz0gdGhpcy5taXNzaW9uLmRpc3R1cmJhbmNlVG9ycXVlWCAqIGR0O1xuICAgIHRoaXMud2hlZWxZICs9IHRoaXMubWlzc2lvbi5kaXN0dXJiYW5jZVRvcnF1ZVkgKiBkdDtcblxuICAgIC8vIDIuIE1hbnVhbCBUaHJ1c3RlciBEZXNhdHVyYXRpb25cbiAgICBjb25zdCB3YW50c0Rlc2F0ID0gKHRoaXMuaW5wdXQuZGVzYXQgfHwgdGhpcy5kZXNhdFRpbWVyID4gMCkgJiYgdGhpcy5mdWVsID4gMDtcbiAgICBpZiAodGhpcy5kZXNhdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kZXNhdFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5kZXNhdFRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIGlmICh3YW50c0Rlc2F0ICYmIChNYXRoLmFicyh0aGlzLndoZWVsWCkgPiAxLjUgfHwgTWF0aC5hYnModGhpcy53aGVlbFkpID4gMS41KSkge1xuICAgICAgdGhpcy5kZXNhdEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnRocnVzdGVyRnhUaW1lciA9IDAuMjU7XG4gICAgICBjb25zdCBkZXNhdFJhdGUgPSA2Mi4wOyAvLyAlIHBlciBzZWNvbmRcbiAgICAgIGNvbnN0IGZ1ZWxCdXJuUmF0ZSA9IDguMDsgLy8gJSBmdWVsIHBlciBzZWNvbmRcblxuICAgICAgaWYgKE1hdGguYWJzKHRoaXMud2hlZWxYKSA+IDAuNSkge1xuICAgICAgICBjb25zdCBzdGVwWCA9IE1hdGguc2lnbih0aGlzLndoZWVsWCkgKiBNYXRoLm1pbihNYXRoLmFicyh0aGlzLndoZWVsWCksIGRlc2F0UmF0ZSAqIGR0KTtcbiAgICAgICAgdGhpcy53aGVlbFggLT0gc3RlcFg7XG4gICAgICB9XG4gICAgICBpZiAoTWF0aC5hYnModGhpcy53aGVlbFkpID4gMC41KSB7XG4gICAgICAgIGNvbnN0IHN0ZXBZID0gTWF0aC5zaWduKHRoaXMud2hlZWxZKSAqIE1hdGgubWluKE1hdGguYWJzKHRoaXMud2hlZWxZKSwgZGVzYXRSYXRlICogZHQpO1xuICAgICAgICB0aGlzLndoZWVsWSAtPSBzdGVwWTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbCAtIGZ1ZWxCdXJuUmF0ZSAqIGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXNhdEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMudGhydXN0ZXJGeFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnRocnVzdGVyRnhUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudGhydXN0ZXJGeFRpbWVyIC0gZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYW1wIHdoZWVscyBhbmQgcmF0ZXNcbiAgICB0aGlzLndoZWVsWCA9IE1hdGgubWF4KC0xMDAsIE1hdGgubWluKDEwMCwgdGhpcy53aGVlbFgpKTtcbiAgICB0aGlzLndoZWVsWSA9IE1hdGgubWF4KC0xMDAsIE1hdGgubWluKDEwMCwgdGhpcy53aGVlbFkpKTtcbiAgICB0aGlzLnlhd1JhdGUgPSBNYXRoLm1heCgtbWF4UmF0ZSwgTWF0aC5taW4obWF4UmF0ZSwgdGhpcy55YXdSYXRlKSk7XG4gICAgdGhpcy5waXRjaFJhdGUgPSBNYXRoLm1heCgtbWF4UmF0ZSwgTWF0aC5taW4obWF4UmF0ZSwgdGhpcy5waXRjaFJhdGUpKTtcblxuICAgIC8vIEludGVncmF0ZSBzcGFjZWNyYWZ0IGF0dGl0dWRlIHdpdGhpbiBza3kgYm91bmRzXG4gICAgdGhpcy55YXcgPSBNYXRoLm1heCgtNzIsIE1hdGgubWluKDcyLCB0aGlzLnlhdyArIHRoaXMueWF3UmF0ZSAqIGR0KSk7XG4gICAgdGhpcy5waXRjaCA9IE1hdGgubWF4KC00NiwgTWF0aC5taW4oNDYsIHRoaXMucGl0Y2ggKyB0aGlzLnBpdGNoUmF0ZSAqIGR0KSk7XG5cbiAgICAvLyBWaXN1YWwgd2hlZWwgcm90YXRpb24gc3BlZWQgcHJvcG9ydGlvbmFsIHRvIHdoZWVsIFJQTVxuICAgIHRoaXMud2hlZWxBbmdsZVggKz0gKHRoaXMud2hlZWxYIC8gMTAwKSAqIDE0LjAgKiBkdDtcbiAgICB0aGlzLndoZWVsQW5nbGVZICs9ICh0aGlzLndoZWVsWSAvIDEwMCkgKiAxNC4wICogZHQ7XG5cbiAgICAvLyBUcmlnZ2VyIGRlc2F0dXJhdGlvbiBlZHVjYXRpb25hbCBjb25jZXB0IHdoZW4gd2hlZWwgbW9tZW50dW0gZ2V0cyBoaWdoXG4gICAgaWYgKFxuICAgICAgIXRoaXMuZGVzYXRDb25jZXB0VHJpZ2dlcmVkICYmXG4gICAgICAoTWF0aC5hYnModGhpcy53aGVlbFgpID49IDcyIHx8IE1hdGguYWJzKHRoaXMud2hlZWxZKSA+PSA3MilcbiAgICApIHtcbiAgICAgIHRoaXMuZGVzYXRDb25jZXB0VHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHJpZ2dlckNvbmNlcHQoJ2Rlc2F0dXJhdGlvbicpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmdWVsLWJhc2VkIGxpdmVzIHJlYWRvdXQgZm9yIGNvbnRyYWN0IGNsYXJpdHlcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5mdWVsID4gNjYgPyAzIDogdGhpcy5mdWVsID4gMzMgPyAyIDogdGhpcy5mdWVsID4gMCA/IDEgOiAwO1xuXG4gICAgLy8gMy4gQXR0aXR1ZGUgRHJpZnQgJiBHbGFyZSBXYXNob3V0XG4gICAgaWYgKHRoaXMuZ2xhcmUuYWN0aXZlKSB7XG4gICAgICB0aGlzLmdsYXJlLnlhdyArPSB0aGlzLmdsYXJlLnZ4ICogZHQ7XG4gICAgICB0aGlzLmdsYXJlLnBpdGNoICs9IHRoaXMuZ2xhcmUudnkgKiBkdDtcbiAgICAgIC8vIEJvdW5jZSBnZW50bHkgYWNyb3NzIHRoZSBtaXNzaW9uIHNreSB6b25lIHNvIGdsYXJlIHJlbWFpbnMgZHluYW1pY1xuICAgICAgaWYgKHRoaXMuZ2xhcmUueWF3ID4gNTggfHwgdGhpcy5nbGFyZS55YXcgPCAtNTgpIHRoaXMuZ2xhcmUudnggKj0gLTE7XG4gICAgICBpZiAodGhpcy5nbGFyZS5waXRjaCA+IDMyIHx8IHRoaXMuZ2xhcmUucGl0Y2ggPCAtMzIpIHRoaXMuZ2xhcmUudnkgKj0gLTE7XG5cbiAgICAgIGlmICh0aGlzLmlzUmV0aWNsZUluR2xhcmUoKSkge1xuICAgICAgICBpZiAodGhpcy5nbGFyZUFsZXJ0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuZ2xhcmVBbGVydENvb2xkb3duID0gNC41O1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Z4KCdnbGFyZV9hbGVydCcpO1xuICAgICAgICB9XG4gICAgICAgIC8vIEdsYXJlIGFjY2VsZXJhdGVzIGd5cm8gZHJpZnQgaWYgc3RhcmluZyBkaXJlY3RseSBpbnRvIGl0XG4gICAgICAgIGlmICh0aGlzLmF0dGl0dWRlU3RhdHVzID09PSAnTE9DS0VEJykge1xuICAgICAgICAgIHRoaXMuYXJjc2Vjb25kRXJyb3IgKz0gOS41ICogZHQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5hdHRpdHVkZVN0YXR1cyA9PT0gJ0xPQ0tFRCcpIHtcbiAgICAgIHRoaXMudGltZVNpbmNlTG9jayArPSBkdDtcbiAgICAgIC8vIFJlYWxpc3RpYyBzbG93IGd5cm8gZHJpZnQgKH4wLjE4IGFyY3NlYy9zZWMgYmFzZSArIHRpbnkgc2xldyByYXRlIGRyaWZ0KVxuICAgICAgY29uc3Qgc2xld0RyaWZ0ID0gKE1hdGguYWJzKHRoaXMueWF3UmF0ZSkgKyBNYXRoLmFicyh0aGlzLnBpdGNoUmF0ZSkpICogMC4wNDtcbiAgICAgIHRoaXMuYXJjc2Vjb25kRXJyb3IgKz0gKDAuMTQgKyBzbGV3RHJpZnQpICogZHQ7XG4gICAgICBpZiAodGhpcy5hcmNzZWNvbmRFcnJvciA+IDM4KSB7XG4gICAgICAgIHRoaXMuYXR0aXR1ZGVTdGF0dXMgPSAnRFJJRlRJTkcnO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KFxuICAgICAgICAgICdHeXJvIGRyaWZ0IGRldGVjdGVkIFx1MjAxNCBtYXRjaCBhIDMtc3RhciB0cmlhbmdsZSB0byByZS1sb2NrIGFyY3NlY29uZCBwcmVjaXNpb24hJyxcbiAgICAgICAgICAnYW1iZXInXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmF0dGl0dWRlU3RhdHVzID09PSAnRFJJRlRJTkcnKSB7XG4gICAgICB0aGlzLmFyY3NlY29uZEVycm9yID0gTWF0aC5taW4oNDgwLCB0aGlzLmFyY3NlY29uZEVycm9yICsgMi4yICogZHQpO1xuICAgIH1cblxuICAgIC8vIDQuIFRhcmdldCBNb29ucyBPcmJpdCAmIFNjaWVuY2UgQ2FwdHVyZVxuICAgIGZvciAoY29uc3QgdGFyZ2V0IG9mIHRoaXMudGFyZ2V0cykge1xuICAgICAgdGFyZ2V0LnlhdyArPSB0YXJnZXQub3JiaXRTcGVlZFlhdyAqIGR0O1xuICAgICAgdGFyZ2V0LnBpdGNoICs9IHRhcmdldC5vcmJpdFNwZWVkUGl0Y2ggKiBkdDtcbiAgICAgIGlmICh0YXJnZXQueWF3ID4gNjIgfHwgdGFyZ2V0LnlhdyA8IC02MikgdGFyZ2V0Lm9yYml0U3BlZWRZYXcgKj0gLTE7XG4gICAgICBpZiAodGFyZ2V0LnBpdGNoID4gMzYgfHwgdGFyZ2V0LnBpdGNoIDwgLTM2KSB0YXJnZXQub3JiaXRTcGVlZFBpdGNoICo9IC0xO1xuXG4gICAgICBpZiAodGFyZ2V0LmNhcHR1cmVkKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZGlzdFRvUmV0aWNsZSA9IE1hdGguaHlwb3QodGFyZ2V0LnlhdyAtIHRoaXMueWF3LCB0YXJnZXQucGl0Y2ggLSB0aGlzLnBpdGNoKTtcbiAgICAgIGNvbnN0IHN0ZWFkeSA9IE1hdGguaHlwb3QodGhpcy55YXdSYXRlLCB0aGlzLnBpdGNoUmF0ZSkgPCA1LjU7XG4gICAgICBjb25zdCBhbGlnbmVkID0gZGlzdFRvUmV0aWNsZSA8PSB0YXJnZXQuYW5ndWxhclJhZGl1cyArIDIuMTtcbiAgICAgIGNvbnN0IGNhbGlicmF0ZWQgPSB0aGlzLmF0dGl0dWRlU3RhdHVzID09PSAnTE9DS0VEJztcbiAgICAgIGNvbnN0IGNsZWFyT2ZHbGFyZSA9ICF0aGlzLmlzUmV0aWNsZUluR2xhcmUoKTtcblxuICAgICAgLy8gQWR2YW5jZSB0dXRvcmlhbCBzdGVwIDEgLT4gMiB3aGVuIHBsYXllciBzbGV3cyBjbG9zZSB0byBFdXJvcGEtN1xuICAgICAgaWYgKHRoaXMubWlzc2lvbi5pc1R1dG9yaWFsICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGRpc3RUb1JldGljbGUgPCA2LjUpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICBpZiAoIXRoaXMuY2FwdHVyZUNvbmNlcHRUcmlnZ2VyZWQpIHtcbiAgICAgICAgICB0aGlzLmNhcHR1cmVDb25jZXB0VHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRyaWdnZXJDb25jZXB0KCdzY2llbmNlX2NhcHR1cmUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYWxpZ25lZCAmJiBzdGVhZHkgJiYgY2FsaWJyYXRlZCAmJiBjbGVhck9mR2xhcmUpIHtcbiAgICAgICAgdGFyZ2V0LmNhcHR1cmVQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRhcmdldC5jYXB0dXJlUHJvZ3Jlc3MgKyBkdCAvIDIuNik7XG4gICAgICAgIGlmICh0YXJnZXQuY2FwdHVyZVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0YXJnZXQuY2FwdHVyZWQgPSB0cnVlO1xuICAgICAgICAgIGNvbnN0IGFjY3VyYWN5Qm9udXMgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDEwMCwgNDAwIC0gdGhpcy5hcmNzZWNvbmRFcnJvciAqIDgpKTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDMwMCArIGFjY3VyYWN5Qm9udXM7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZngoJ3NjaWVuY2VfY2FwdHVyZScpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoXG4gICAgICAgICAgICBgU0NJRU5DRSBDQVBUVVJFRDogJHt0YXJnZXQubmFtZX0gKCskezMwMCArIGFjY3VyYWN5Qm9udXN9IHB0cylgLFxuICAgICAgICAgICAgJ2VtZXJhbGQnXG4gICAgICAgICAgKTtcblxuICAgICAgICAgIGlmICh0aGlzLm1pc3Npb24uaXNUdXRvcmlhbCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA8PSAyKSB7XG4gICAgICAgICAgICAvLyBFbnN1cmUgd2hlZWwgaGFzIHZpc2libGUgbW9tZW50dW0gc28gU3RlcCA0IChEZXNhdHVyYXRpb24pIGlzIG1lYW5pbmdmdWxcbiAgICAgICAgICAgIGlmIChNYXRoLmh5cG90KHRoaXMud2hlZWxYLCB0aGlzLndoZWVsWSkgPCAzOCkge1xuICAgICAgICAgICAgICB0aGlzLndoZWVsWCA9IHRoaXMud2hlZWxYID49IDAgPyA0OCA6IC00ODtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgICAgIGlmICghdGhpcy5kZXNhdENvbmNlcHRUcmlnZ2VyZWQpIHtcbiAgICAgICAgICAgICAgdGhpcy5kZXNhdENvbmNlcHRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRyaWdnZXJDb25jZXB0KCdkZXNhdHVyYXRpb24nKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldC5jYXB0dXJlUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0YXJnZXQuY2FwdHVyZVByb2dyZXNzIC0gZHQgKiAwLjI4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBUdXRvcmlhbCBTdGVwIDMgQ29tcGxldGlvbiAmIE1pc3Npb24gQ29tcGxldGlvbiBDaGVja1xuICAgIGlmICh0aGlzLm1pc3Npb24uaXNUdXRvcmlhbCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMud2hlZWxYKSA8PSAyMCAmJiBNYXRoLmFicyh0aGlzLndoZWVsWSkgPD0gMjApIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudE1pc3Npb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5taXNzaW9uLmlzVHV0b3JpYWwpIHtcbiAgICAgIGNvbnN0IGFsbENhcHR1cmVkID0gdGhpcy50YXJnZXRzLmV2ZXJ5KCh0KSA9PiB0LmNhcHR1cmVkKTtcbiAgICAgIGlmIChhbGxDYXB0dXJlZCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudE1pc3Npb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdhbWUgb3ZlciBjaGVjayBpZiBmdWVsIGhpdHMgMCBBTkQgYm90aCB3aGVlbHMgYXJlIGNvbXBsZXRlbHkgc2F0dXJhdGVkXG4gICAgaWYgKFxuICAgICAgdGhpcy5mdWVsIDw9IDAgJiZcbiAgICAgIE1hdGguYWJzKHRoaXMud2hlZWxYKSA+PSA5OS41ICYmXG4gICAgICBNYXRoLmFicyh0aGlzLndoZWVsWSkgPj0gOTkuNVxuICAgICkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25HYW1lT3ZlcihcbiAgICAgICAgJ0JvdGggcmVhY3Rpb24gd2hlZWxzIHNhdHVyYXRlZCB3aXRoIDAlIHByb3BlbGxhbnQgcmVtYWluaW5nIFx1MjAxNCBzcGFjZWNyYWZ0IGxvc3QgYXR0aXR1ZGUgYXV0aG9yaXR5LidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGZ1ZWxCb251cyA9IE1hdGgucm91bmQodGhpcy5mdWVsICogNCk7XG4gICAgY29uc3QgcHJlY2lzaW9uQm9udXMgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIDMwMCAtIHRoaXMuYmVzdEFyY3NlY1RoaXNNaXNzaW9uICogMTIpKTtcbiAgICBjb25zdCBlYXJuZWQgPSA1MDAgKyBmdWVsQm9udXMgKyBwcmVjaXNpb25Cb251cztcbiAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcbiAgICB0aGlzLnNjcmVlbiA9ICdtaXNzaW9uX2NvbXBsZXRlJztcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNmeCgnbWlzc2lvbl9jb21wbGV0ZScpO1xuXG4gICAgdGhpcy5jYWxsYmFja3Mub25NaXNzaW9uQ29tcGxldGUodGhpcy5taXNzaW9uLCB7XG4gICAgICBtaXNzaW9uSWQ6IHRoaXMubWlzc2lvbi5pZCxcbiAgICAgIG1pc3Npb25UaXRsZTogdGhpcy5taXNzaW9uLnRpdGxlLFxuICAgICAgc2NvcmVFYXJuZWQ6IGVhcm5lZCxcbiAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0QXJjc2VjOlxuICAgICAgICB0aGlzLmJlc3RBcmNzZWNUaGlzTWlzc2lvbiA8IDkwMCA/IHRoaXMuYmVzdEFyY3NlY1RoaXNNaXNzaW9uIDogdGhpcy5hcmNzZWNvbmRFcnJvcixcbiAgICAgIGZ1ZWxSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5mdWVsKSxcbiAgICAgIHRpbWVTZWNvbmRzOiBNYXRoLnJvdW5kKHRoaXMubWlzc2lvblRpbWUpLFxuICAgICAgaGFzTmV4dE1pc3Npb246IHRoaXMubWlzc2lvbkluZGV4ICsgMSA8IE1JU1NJT05TLmxlbmd0aCxcbiAgICB9KTtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgdGFyZ2V0c0NhcHR1cmVkID0gdGhpcy50YXJnZXRzLmZpbHRlcigodCkgPT4gdC5jYXB0dXJlZCkubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1pc3Npb25JZDogdGhpcy5taXNzaW9uLmlkLFxuICAgICAgbWlzc2lvblRpdGxlOiB0aGlzLm1pc3Npb24udGl0bGUsXG4gICAgICB5YXc6IE1hdGgucm91bmQodGhpcy55YXcgKiAxMDApIC8gMTAwLFxuICAgICAgcGl0Y2g6IE1hdGgucm91bmQodGhpcy5waXRjaCAqIDEwMCkgLyAxMDAsXG4gICAgICB5YXdSYXRlOiBNYXRoLnJvdW5kKHRoaXMueWF3UmF0ZSAqIDEwMCkgLyAxMDAsXG4gICAgICBwaXRjaFJhdGU6IE1hdGgucm91bmQodGhpcy5waXRjaFJhdGUgKiAxMDApIC8gMTAwLFxuICAgICAgd2hlZWxYOiBNYXRoLnJvdW5kKHRoaXMud2hlZWxYICogMTApIC8gMTAsXG4gICAgICB3aGVlbFk6IE1hdGgucm91bmQodGhpcy53aGVlbFkgKiAxMCkgLyAxMCxcbiAgICAgIGZ1ZWw6IE1hdGgucm91bmQodGhpcy5mdWVsICogMTApIC8gMTAsXG4gICAgICBhdHRpdHVkZVN0YXR1czogdGhpcy5hdHRpdHVkZVN0YXR1cyxcbiAgICAgIGFyY3NlY29uZEVycm9yOiBNYXRoLnJvdW5kKHRoaXMuYXJjc2Vjb25kRXJyb3IgKiAxMCkgLyAxMCxcbiAgICAgIHNlbGVjdGVkU3RhcklkczogWy4uLnRoaXMuc2VsZWN0ZWRTdGFySWRzXSxcbiAgICAgIGxvY2tlZENvbnN0ZWxsYXRpb25JZDogdGhpcy5sb2NrZWRDb25zdGVsbGF0aW9uSWQsXG4gICAgICB0YXJnZXRzQ2FwdHVyZWQsXG4gICAgICB0YXJnZXRzVG90YWw6IHRoaXMudGFyZ2V0cy5sZW5ndGgsXG4gICAgICBnbGFyZUFjdGl2ZTogdGhpcy5nbGFyZS5hY3RpdmUsXG4gICAgICBnbGFyZVdhc2hpbmdSZXRpY2xlOiB0aGlzLmlzUmV0aWNsZUluR2xhcmUoKSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy55YXcgKiAxMDApIC8gMTAwLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGl0Y2ggKiAxMDApIC8gMTAwLFxuICAgICAgICB5YXc6IE1hdGgucm91bmQodGhpcy55YXcgKiAxMDApIC8gMTAwLFxuICAgICAgICBwaXRjaDogTWF0aC5yb3VuZCh0aGlzLnBpdGNoICogMTAwKSAvIDEwMCxcbiAgICAgICAgZnVlbDogTWF0aC5yb3VuZCh0aGlzLmZ1ZWwgKiAxMCkgLyAxMCxcbiAgICAgICAgd2hlZWxYOiBNYXRoLnJvdW5kKHRoaXMud2hlZWxYICogMTApIC8gMTAsXG4gICAgICAgIHdoZWVsWTogTWF0aC5yb3VuZCh0aGlzLndoZWVsWSAqIDEwKSAvIDEwLFxuICAgICAgICBhdHRpdHVkZVN0YXR1czogdGhpcy5hdHRpdHVkZVN0YXR1cyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTcGFjZUF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ09OQ0VQVF9PUkRFUiwgQ09OQ0VQVFMsIERFRkFVTFRfU0FWRSwgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgU3RhclRyYWNrZXJSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgU3RhclRyYWNrZXJTaW0sIHR5cGUgTWlzc2lvblN1bW1hcnkgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uICQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsO1xufVxuXG5jbGFzcyBTdGFyVHJhY2tlckFwcCB7XG4gIHByaXZhdGUgc2ltOiBTdGFyVHJhY2tlclNpbTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogU3RhclRyYWNrZXJSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogU3BhY2VBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICBwcml2YXRlIHNlbGVjdGVkVGl0bGVNaXNzaW9uSWQgPSAxO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdElkW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBwYWRUb3JxdWVYID0gMDtcbiAgcHJpdmF0ZSBwYWRUb3JxdWVZID0gMDtcbiAgcHJpdmF0ZSBwYWREZXNhdCA9IGZhbHNlO1xuICBwcml2YXRlIHNjcmlwdFRvcnF1ZVg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNjcmlwdFRvcnF1ZVk6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIGh1ZFRocm90dGxlID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBTcGFjZUF1ZGlvQ29udHJvbGxlcigpO1xuICAgIGNvbnN0IGNhbnZhcyA9ICQoJ3RyYWNrZXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBTdGFyVHJhY2tlclJlbmRlcmVyKGNhbnZhcyk7XG5cbiAgICB0aGlzLnNpbSA9IG5ldyBTdGFyVHJhY2tlclNpbSh7XG4gICAgICBvblNmeDogKGtleSkgPT4gdGhpcy5hdWRpby5wbGF5KGtleSksXG4gICAgICBvblRyaWdnZXJDb25jZXB0OiAoaWQpID0+IHRoaXMuZW5xdWV1ZUNvbmNlcHQoaWQpLFxuICAgICAgb25Ub2FzdDogKG1zZywgdG9uZSkgPT4gdGhpcy5zaG93VG9hc3QobXNnLCB0b25lKSxcbiAgICAgIG9uTWlzc2lvbkNvbXBsZXRlOiAoX20sIHN1bW1hcnkpID0+IHRoaXMuaGFuZGxlTWlzc2lvbkNvbXBsZXRlKHN1bW1hcnkpLFxuICAgICAgb25HYW1lT3ZlcjogKHJlYXNvbikgPT4gdGhpcy5oYW5kbGVHYW1lT3ZlcihyZWFzb24pLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kVUkoKTtcbiAgICB0aGlzLmJ1aWxkQ2F0YWxvZ1VJKCk7XG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5VUkoKTtcbiAgICB0aGlzLnJlbmRlck1pc3Npb25TZWxlY3QoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0dhbWUoKTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gTG9hZCBmb250cywgc3ByaXRlcywgYXVkaW8sIGFuZCBzYXZlZCBwcm9ncmVzcyBpbiBwYXJhbGxlbFxuICAgIGNvbnN0IFtsb2FkZWRTYXZlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3N0YXJfdHJhY2tlcl9zYXZlJywgREVGQVVMVF9TQVZFKS5jYXRjaCgoKSA9PlxuICAgICAgICBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKVxuICAgICAgKSxcbiAgICAgIHRoaXMucmVuZGVyZXIubG9hZFNwcml0ZXMoKSxcbiAgICAgIHRoaXMuYXVkaW8ucHJlbG9hZCgpLFxuICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5zYXZlID0ge1xuICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAuLi4obG9hZGVkU2F2ZSAmJiB0eXBlb2YgbG9hZGVkU2F2ZSA9PT0gJ29iamVjdCcgPyBsb2FkZWRTYXZlIDoge30pLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KGxvYWRlZFNhdmU/LnNlZW5Db25jZXB0cykgPyBsb2FkZWRTYXZlLnNlZW5Db25jZXB0cyA6IFtdLFxuICAgICAgY29tcGxldGVkTWlzc2lvbnM6IEFycmF5LmlzQXJyYXkobG9hZGVkU2F2ZT8uY29tcGxldGVkTWlzc2lvbnMpXG4gICAgICAgID8gbG9hZGVkU2F2ZS5jb21wbGV0ZWRNaXNzaW9uc1xuICAgICAgICA6IFtdLFxuICAgIH07XG4gICAgdGhpcy5yZW5kZXJNaXNzaW9uU2VsZWN0KCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgc3Rhcl90cmFja2VyX3NhdmU6IHRoaXMuc2F2ZSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxNTAwMCB9XG4gICAgKTtcblxuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdEZyYW1lTXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVUkoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gQ29hcnNlLXBvaW50ZXIgY29weSB0d2VhayBmb3IgcGhvbmVzL3RhYmxldHNcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICAkKCdjb250cm9sLWhpbnQtbW9kZScpLnRleHRDb250ZW50ID0gJ1RPVUNIIFBBRCc7XG4gICAgICAkKCdidG4tZGVzYXQnKS50ZXh0Q29udGVudCA9ICdGSVJFIERFU0FUIFRIUlVTVEVSUyc7XG4gICAgfVxuXG4gICAgLy8gQ2FudmFzIHN0YXIgY2xpY2svdGFwIHNlbGVjdGlvblxuICAgIGNvbnN0IGNhbnZhcyA9ICQoJ3RyYWNrZXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCB4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3QgeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMucmVuZGVyZXIuZmluZFN0YXJBdCh0aGlzLnNpbSwgeCwgeSk7XG4gICAgICBpZiAoc3Rhcikge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RTdGFyKHN0YXIuaWQpO1xuICAgICAgICB0aGlzLnVwZGF0ZUNhdGFsb2dTZWxlY3Rpb25TdGF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVGl0bGUgbGF1bmNoIENUQVxuICAgICQoJ2J0bi1zdGFydCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24odGhpcy5zZWxlY3RlZFRpdGxlTWlzc2lvbklkKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgd2l6YXJkIGRpc21pc3NcbiAgICAkKCdidG4tY29uY2VwdC1vaycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5kaXNtaXNzQWN0aXZlQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3Nhcnkgb3Blbi9jbG9zZVxuICAgICQoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgICQoJ292ZXJsYXktZ2xvc3NhcnknKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICAkKCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICQoJ292ZXJsYXktZ2xvc3NhcnknKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0ICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW8gbXV0ZSB0b2dnbGVcbiAgICBjb25zdCB1cGRhdGVNdXRlTGFiZWwgPSAoKSA9PiB7XG4gICAgICAkKCdidG4tbXV0ZScpLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ0FVRElPIE9OJztcbiAgICB9O1xuICAgIHVwZGF0ZU11dGVMYWJlbCgpO1xuICAgICQoJ2J0bi1tdXRlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIGxhbmRzY2FwZSBXSEVFTFMgLyBDQVRBTE9HIHRhYiBzd2l0Y2hlclxuICAgICQoJ3RhYi13aGVlbHMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICQoJ2NvbnRyb2wtZGVjaycpLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3ctY2F0YWxvZycpO1xuICAgICAgJCgndGFiLXdoZWVscycpLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgJCgndGFiLWNhdGFsb2cnKS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9KTtcbiAgICAkKCd0YWItY2F0YWxvZycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgJCgnY29udHJvbC1kZWNrJykuY2xhc3NMaXN0LmFkZCgnc2hvdy1jYXRhbG9nJyk7XG4gICAgICAkKCd0YWItY2F0YWxvZycpLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgJCgndGFiLXdoZWVscycpLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH0pO1xuXG4gICAgLy8gTWlzc2lvbiBDb21wbGV0ZSBidXR0b25zXG4gICAgJCgnYnRuLW5leHQtbWlzc2lvbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgY29uc3QgbmV4dElkID0gTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoLCB0aGlzLnNpbS5taXNzaW9uLmlkICsgMSk7XG4gICAgICB0aGlzLnN0YXJ0TWlzc2lvbihuZXh0SWQpO1xuICAgIH0pO1xuICAgICQoJ2J0bi1yZXBsYXktbWlzc2lvbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24odGhpcy5zaW0ubWlzc2lvbi5pZCk7XG4gICAgfSk7XG4gICAgJCgnYnRuLXJldHJ5LWdhbWVvdmVyJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0TWlzc2lvbih0aGlzLnNpbS5taXNzaW9uLmlkKTtcbiAgICB9KTtcblxuICAgIC8vIFJlYWN0aW9uIFdoZWVsIFNsZXcgUGFkIGJ1dHRvbnMgKG1vdXNlICsgdG91Y2gpXG4gICAgY29uc3QgZGlyQnV0dG9ucyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2xldy1idG5bZGF0YS1kaXJdJyk7XG4gICAgY29uc3Qgc2V0RGlyID0gKGRpcjogc3RyaW5nLCBwcmVzc2VkOiBib29sZWFuKSA9PiB7XG4gICAgICBpZiAoZGlyID09PSAnbGVmdCcpIHRoaXMucGFkVG9ycXVlWCA9IHByZXNzZWQgPyAtMSA6IDA7XG4gICAgICBpZiAoZGlyID09PSAncmlnaHQnKSB0aGlzLnBhZFRvcnF1ZVggPSBwcmVzc2VkID8gMSA6IDA7XG4gICAgICBpZiAoZGlyID09PSAndXAnKSB0aGlzLnBhZFRvcnF1ZVkgPSBwcmVzc2VkID8gMSA6IDA7XG4gICAgICBpZiAoZGlyID09PSAnZG93bicpIHRoaXMucGFkVG9ycXVlWSA9IHByZXNzZWQgPyAtMSA6IDA7XG4gICAgfTtcblxuICAgIGRpckJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBkaXIgPSBidG4uZGF0YXNldC5kaXIgPz8gJyc7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYnRuLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICBzZXREaXIoZGlyLCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcmVsZWFzZSA9ICgpID0+IHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgICBzZXREaXIoZGlyLCBmYWxzZSk7XG4gICAgICB9O1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHJlbGVhc2UpO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCByZWxlYXNlKTtcbiAgICB9KTtcblxuICAgIC8vIEhvbGQgLyBaZXJvIFJhdGUgYnV0dG9uXG4gICAgJCgnYnRuLXplcm8tcmF0ZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uemVyb1JhdGVzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBEZXNhdCBUaHJ1c3RlciBidXR0b24gKHN1cHBvcnRzIGJvdGggdGFwIHB1bHNlIGFuZCBob2xkISlcbiAgICBjb25zdCBkZXNhdEJ0biA9ICQoJ2J0bi1kZXNhdCcpO1xuICAgIGRlc2F0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGRlc2F0QnRuLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgIGRlc2F0QnRuLmNsYXNzTGlzdC5hZGQoJ2ZpcmluZycpO1xuICAgICAgdGhpcy5wYWREZXNhdCA9IHRydWU7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyRGVzYXRQdWxzZSgwLjQ1KTtcbiAgICB9KTtcbiAgICBjb25zdCBlbmREZXNhdCA9ICgpID0+IHtcbiAgICAgIGRlc2F0QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2ZpcmluZycpO1xuICAgICAgdGhpcy5wYWREZXNhdCA9IGZhbHNlO1xuICAgIH07XG4gICAgZGVzYXRCdG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRGVzYXQpO1xuICAgIGRlc2F0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREZXNhdCk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IGNvZGUgPSBlLmNvZGU7XG4gICAgICBpZiAoXG4gICAgICAgIGNvZGUgPT09ICdBcnJvd1VwJyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dEb3duJyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dMZWZ0JyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dSaWdodCcgfHxcbiAgICAgICAgY29kZSA9PT0gJ1NwYWNlJ1xuICAgICAgKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgICAgaWYgKGNvZGUgPT09ICdFbnRlcicgJiYgdGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICAgIHRoaXMuZGlzbWlzc0FjdGl2ZUNvbmNlcHQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoY29kZSA9PT0gJ1NwYWNlJyAmJiAhdGhpcy5rZXlzLmhhcygnU3BhY2UnKSAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyRGVzYXRQdWxzZSgwLjQ1KTtcbiAgICAgIH1cbiAgICAgIGlmICgoY29kZSA9PT0gJ0tleUgnIHx8IGNvZGUgPT09ICdTaGlmdExlZnQnKSAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNpbS56ZXJvUmF0ZXMoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMua2V5cy5hZGQoY29kZSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzLmRlbGV0ZShlLmNvZGUpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JsdXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmtleXMuY2xlYXIoKTtcbiAgICAgIHRoaXMucGFkVG9ycXVlWCA9IDA7XG4gICAgICB0aGlzLnBhZFRvcnF1ZVkgPSAwO1xuICAgICAgdGhpcy5wYWREZXNhdCA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaXNzaW9uU2VsZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGxpc3QgPSAkKCdtaXNzaW9uLXNlbGVjdC1saXN0Jyk7XG4gICAgbGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG0gb2YgTUlTU0lPTlMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbWlzc2lvbi1vcHRpb24ke20uaWQgPT09IHRoaXMuc2VsZWN0ZWRUaXRsZU1pc3Npb25JZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmUuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzaW9uLW9wdGlvbi10aXRsZVwiPiR7bS5jb2RlfTogJHttLnRpdGxlfSR7ZG9uZSA/ICcgXHUyNzEzJyA6ICcnfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzaW9uLW9wdGlvbi1kZXNjXCI+JHttLmlzVHV0b3JpYWwgPyAnSW50ZXJhY3RpdmUgR3VpZGVkIFR1dG9yaWFsJyA6IGAke20udGFyZ2V0cy5sZW5ndGh9IE1vb24gVGFyZ2V0cyR7bS5oYXNHbGFyZSA/ICcgXHUyMDIyIENvbWV0IEdsYXJlJyA6ICcnfWB9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3Npb24tY29kZVwiPiR7bS5pZCA9PT0gdGhpcy5zZWxlY3RlZFRpdGxlTWlzc2lvbklkID8gJ1JFQURZJyA6ICdTRUxFQ1QnfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVGl0bGVNaXNzaW9uSWQgPSBtLmlkO1xuICAgICAgICB0aGlzLnJlbmRlck1pc3Npb25TZWxlY3QoKTtcbiAgICAgIH0pO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDYXRhbG9nVUkoKTogdm9pZCB7XG4gICAgY29uc3QgZ3JpZCA9ICQoJ2NhdGFsb2ctZ3JpZCcpO1xuICAgIGdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY29uc3RlbGxhdGlvbnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2F0LWl0ZW0nO1xuICAgICAgYnRuLmRhdGFzZXQuY29uc3RJZCA9IGMuaWQ7XG5cbiAgICAgIGNvbnN0IHB0cyA9IGMucHJldmlld1BvaW50c1xuICAgICAgICAubWFwKChwKSA9PiBgJHsocC54ICogMzQpLnRvRml4ZWQoMSl9LCR7KHAueSAqIDM0KS50b0ZpeGVkKDEpfWApXG4gICAgICAgIC5qb2luKCcgJyk7XG4gICAgICBjb25zdCBjaXJjbGVzID0gYy5wcmV2aWV3UG9pbnRzXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKHApID0+XG4gICAgICAgICAgICBgPGNpcmNsZSBjeD1cIiR7KHAueCAqIDM0KS50b0ZpeGVkKDEpfVwiIGN5PVwiJHsocC55ICogMzQpLnRvRml4ZWQoMSl9XCIgcj1cIjIuMlwiIGZpbGw9XCIjZTBmMmZlXCIgLz5gXG4gICAgICAgIClcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBzZWN0b3IgPSBgJHtjLmNlbnRlcllhdyA+PSAwID8gJ0UnIDogJ1cnfSR7TWF0aC5hYnMoTWF0aC5yb3VuZChjLmNlbnRlcllhdykpfVx1MDBCMCAke1xuICAgICAgICBjLmNlbnRlclBpdGNoID49IDAgPyAnTicgOiAnUydcbiAgICAgIH0ke01hdGguYWJzKE1hdGgucm91bmQoYy5jZW50ZXJQaXRjaCkpfVx1MDBCMGA7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzdmcgY2xhc3M9XCJjYXQtc3ZnXCIgdmlld0JveD1cIjAgMCAzNCAzNFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIiR7cHRzfVwiIGZpbGw9XCJyZ2JhKDM0LDIxMSwyMzgsMC4xNClcIiBzdHJva2U9XCIjMjJkM2VlXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIgLz5cbiAgICAgICAgICAke2NpcmNsZXN9XG4gICAgICAgIDwvc3ZnPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2F0LW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhdC1uYW1lXCI+JHtjLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2F0LXNlY3RvclwiPiR7c2VjdG9yfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5hY3RpdmVDYXRhbG9nSGludElkID0gYy5pZDtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYCR7Yy5uYW1lfSAoJHtzZWN0b3J9KSBcdTIwMTQgJHtjLmRlc2NyaXB0aW9ufWAsICdjeWFuJyk7XG4gICAgICAgIHRoaXMudXBkYXRlQ2F0YWxvZ1NlbGVjdGlvblN0YXRlKCk7XG4gICAgICB9KTtcblxuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUNhdGFsb2dTZWxlY3Rpb25TdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYXRhbG9nU2VsZWN0aW9uU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNhdC1pdGVtJyk7XG4gICAgaXRlbXMuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGlkID0gZWwuZGF0YXNldC5jb25zdElkO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWQgPT09IHRoaXMuc2ltLmFjdGl2ZUNhdGFsb2dIaW50SWQpO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICAgJ2xvY2tlZCcsXG4gICAgICAgIHRoaXMuc2ltLmF0dGl0dWRlU3RhdHVzID09PSAnTE9DS0VEJyAmJiBpZCA9PT0gdGhpcy5zaW0ubG9ja2VkQ29uc3RlbGxhdGlvbklkXG4gICAgICApO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5VUkoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9ICQoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ09OQ0VQVF9PUkRFUikge1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRTW2lkXTtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1leWVicm93XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjJweDtcIj4ke2MuYmFkZ2V9PC9kaXY+XG4gICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgPHA+JHtjLnBsYWluRXhwbGFuYXRpb259PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1mYWN0XCI+PHN0cm9uZz5TcGFjZSBGYWN0Ojwvc3Ryb25nPiAke2MucmVhbFdvcmxkRmFjdH08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgc3RhcnRNaXNzaW9uKG1pc3Npb25JZCA9IDEpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ3NjcmVlbi10aXRsZScpO1xuICAgICQoJ292ZXJsYXktdGl0bGUnKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAkKCdvdmVybGF5LWNvbXBsZXRlJykuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgJCgnb3ZlcmxheS1nYW1lb3ZlcicpLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICQoJ292ZXJsYXktZ2xvc3NhcnknKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgJCgnb3ZlcmxheS1jb25jZXB0JykuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnNpbS5sb2FkTWlzc2lvbihtaXNzaW9uSWQsIHRydWUpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy51cGRhdGVDYXRhbG9nU2VsZWN0aW9uU3RhdGUoKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnF1ZXVlQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCA9PT0gaWQgfHwgdGhpcy5jb25jZXB0UXVldWUuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChpZCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93TmV4dENvbmNlcHQoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgICAgJCgnb3ZlcmxheS1jb25jZXB0JykuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBuZXh0O1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbbmV4dF07XG4gICAgJCgnY29uY2VwdC1iYWRnZScpLnRleHRDb250ZW50ID0gZW50cnkuYmFkZ2U7XG4gICAgJCgnY29uY2VwdC10aXRsZScpLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgJCgnY29uY2VwdC1ib2R5JykudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkV4cGxhbmF0aW9uO1xuICAgICQoJ2NvbmNlcHQtZmFjdCcpLnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkRmFjdDtcbiAgICAkKCdvdmVybGF5LWNvbmNlcHQnKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgZGlzbWlzc0FjdGl2ZUNvbmNlcHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXModGhpcy5hY3RpdmVDb25jZXB0KSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKHRoaXMuYWN0aXZlQ29uY2VwdCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc3Rhcl90cmFja2VyX3NhdmUnLCB0aGlzLnNhdmUpO1xuICAgIH1cbiAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIHRvbmU6ICdjeWFuJyB8ICdlbWVyYWxkJyB8ICdhbWJlcicgfCAncmVkJyA9ICdjeWFuJyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gJCgndG9hc3QnKTtcbiAgICBlbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICBlbC5jbGFzc05hbWUgPSBgc2hvdyAke3RvbmV9YDtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAzLjQ7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3Npb25Db21wbGV0ZShzdW1tYXJ5OiBNaXNzaW9uU3VtbWFyeSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKHN1bW1hcnkubWlzc2lvbklkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLnB1c2goc3VtbWFyeS5taXNzaW9uSWQpO1xuICAgIH1cbiAgICB0aGlzLnNhdmUuaGlnaGVzdE1pc3Npb25VbmxvY2tlZCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlLmhpZ2hlc3RNaXNzaW9uVW5sb2NrZWQsXG4gICAgICBNYXRoLm1pbihNSVNTSU9OUy5sZW5ndGgsIHN1bW1hcnkubWlzc2lvbklkICsgMSlcbiAgICApO1xuICAgIHRoaXMuc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFNjb3JlLCBzdW1tYXJ5LnRvdGFsU2NvcmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdzdGFyX3RyYWNrZXJfc2F2ZScsIHRoaXMuc2F2ZSk7XG5cbiAgICAkKCdjb21wbGV0ZS10aXRsZScpLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ubWlzc2lvbi5jb2RlfTogJHtzdW1tYXJ5Lm1pc3Npb25UaXRsZX1gO1xuICAgICQoJ3N1bS1hcmNzZWMnKS50ZXh0Q29udGVudCA9IGBcdTAwQjEke3N1bW1hcnkuYmVzdEFyY3NlYy50b0ZpeGVkKDEpfVx1MjAzM2A7XG4gICAgJCgnc3VtLWZ1ZWwnKS50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuZnVlbFJlbWFpbmluZ30lYDtcbiAgICAkKCdzdW0tZWFybmVkJykudGV4dENvbnRlbnQgPSBgKyR7c3VtbWFyeS5zY29yZUVhcm5lZH1gO1xuICAgICQoJ3N1bS10b3RhbCcpLnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS50b3RhbFNjb3JlfWA7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gJCgnYnRuLW5leHQtbWlzc2lvbicpO1xuICAgIG5leHRCdG4uc3R5bGUuZGlzcGxheSA9IHN1bW1hcnkuaGFzTmV4dE1pc3Npb24gPyAnYmxvY2snIDogJ25vbmUnO1xuICAgICQoJ292ZXJsYXktY29tcGxldGUnKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlck1pc3Npb25TZWxlY3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICAkKCdnYW1lb3Zlci1yZWFzb24nKS50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICAkKCdvdmVybGF5LWdhbWVvdmVyJykuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxJbnB1dHMoKTogdm9pZCB7XG4gICAgbGV0IHR4ID0gdGhpcy5wYWRUb3JxdWVYO1xuICAgIGxldCB0eSA9IHRoaXMucGFkVG9ycXVlWTtcbiAgICBsZXQgZGVzYXQgPSB0aGlzLnBhZERlc2F0O1xuXG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ0Fycm93TGVmdCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleUEnKSkgdHggLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzLmhhcygnQXJyb3dSaWdodCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleUQnKSkgdHggKz0gMTtcbiAgICBpZiAodGhpcy5rZXlzLmhhcygnQXJyb3dVcCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleVcnKSkgdHkgKz0gMTtcbiAgICBpZiAodGhpcy5rZXlzLmhhcygnQXJyb3dEb3duJykgfHwgdGhpcy5rZXlzLmhhcygnS2V5UycpKSB0eSAtPSAxO1xuICAgIGlmICh0aGlzLmtleXMuaGFzKCdTcGFjZScpKSBkZXNhdCA9IHRydWU7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnQgKGxlZnQgc3RpY2sgPSB3aGVlbCB0b3JxdWUsIEEgPSBkZXNhdCwgQiA9IHplcm8gcmF0ZSlcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAocGFkcykge1xuICAgICAgZm9yIChjb25zdCBncCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghZ3ApIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBheCA9IE1hdGguYWJzKGdwLmF4ZXNbMF0gPz8gMCkgPiAwLjE4ID8gZ3AuYXhlc1swXSA6IDA7XG4gICAgICAgIGNvbnN0IGF5ID0gTWF0aC5hYnMoZ3AuYXhlc1sxXSA/PyAwKSA+IDAuMTggPyAtZ3AuYXhlc1sxXSA6IDA7XG4gICAgICAgIHR4ICs9IGF4O1xuICAgICAgICB0eSArPSBheTtcbiAgICAgICAgaWYgKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQpIGRlc2F0ID0gdHJ1ZTtcbiAgICAgICAgaWYgKGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQpIHRoaXMuc2ltLnplcm9SYXRlcygpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JpcHRUb3JxdWVYICE9PSBudWxsKSB0eCA9IHRoaXMuc2NyaXB0VG9ycXVlWDtcbiAgICBpZiAodGhpcy5zY3JpcHRUb3JxdWVZICE9PSBudWxsKSB0eSA9IHRoaXMuc2NyaXB0VG9ycXVlWTtcblxuICAgIHRoaXMuc2ltLmlucHV0LnRvcnF1ZVggPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgdHgpKTtcbiAgICB0aGlzLnNpbS5pbnB1dC50b3JxdWVZID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIHR5KSk7XG4gICAgdGhpcy5zaW0uaW5wdXQuZGVzYXQgPSBkZXNhdDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmlwb2xhckJhcihlbDogSFRNTEVsZW1lbnQsIHBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYWJzID0gTWF0aC5taW4oMTAwLCBNYXRoLmFicyhwY3QpKTtcbiAgICBjb25zdCBoYWxmVyA9IGFicyAqIDAuNTtcbiAgICBpZiAocGN0ID49IDApIHtcbiAgICAgIGVsLnN0eWxlLmxlZnQgPSAnNTAlJztcbiAgICAgIGVsLnN0eWxlLndpZHRoID0gYCR7aGFsZld9JWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVsLnN0eWxlLmxlZnQgPSBgJHs1MCAtIGhhbGZXfSVgO1xuICAgICAgZWwuc3R5bGUud2lkdGggPSBgJHtoYWxmV30lYDtcbiAgICB9XG4gICAgZWwuc3R5bGUuYmFja2dyb3VuZENvbG9yID1cbiAgICAgIGFicyA+PSA5MCA/ICd2YXIoLS1yZWQpJyA6IGFicyA+PSA2NSA/ICd2YXIoLS1hbWJlciknIDogJ3ZhcigtLWVtZXJhbGQpJztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbTtcbiAgICAkKCdodWQtbWlzc2lvbi1jb2RlJykudGV4dENvbnRlbnQgPSBzLm1pc3Npb24uY29kZTtcbiAgICAkKCdodWQtbWlzc2lvbi10aXRsZScpLnRleHRDb250ZW50ID0gcy5taXNzaW9uLnRpdGxlO1xuICAgICQoJ2h1ZC1zY29yZScpLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzLnNjb3JlKX1gO1xuICAgIGNvbnN0IGNhcHR1cmVkID0gcy50YXJnZXRzLmZpbHRlcigodCkgPT4gdC5jYXB0dXJlZCkubGVuZ3RoO1xuICAgICQoJ2h1ZC10YXJnZXRzJykudGV4dENvbnRlbnQgPSBgJHtjYXB0dXJlZH0vJHtzLnRhcmdldHMubGVuZ3RofWA7XG5cbiAgICBjb25zdCBhdHREb3QgPSAkKCdodWQtYXR0LWRvdCcpO1xuICAgIGNvbnN0IGF0dFZhbCA9ICQoJ2h1ZC1hdHQtdmFsJyk7XG4gICAgaWYgKHMuYXR0aXR1ZGVTdGF0dXMgPT09ICdMT0NLRUQnKSB7XG4gICAgICBhdHREb3QuY2xhc3NOYW1lID0gJ3N0YXR1cy1kb3QgbG9ja2VkJztcbiAgICAgIGF0dFZhbC50ZXh0Q29udGVudCA9IGBMT0NLRUQgXHUwMEIxJHtzLmFyY3NlY29uZEVycm9yLnRvRml4ZWQoMSl9XHUyMDMzYDtcbiAgICAgIGF0dFZhbC5zdHlsZS5jb2xvciA9ICcjNmVlN2I3JztcbiAgICB9IGVsc2UgaWYgKHMuYXR0aXR1ZGVTdGF0dXMgPT09ICdEUklGVElORycpIHtcbiAgICAgIGF0dERvdC5jbGFzc05hbWUgPSAnc3RhdHVzLWRvdCB1bmNhbGlicmF0ZWQnO1xuICAgICAgYXR0VmFsLnRleHRDb250ZW50ID0gYERSSUZUIFx1MDBCMSR7cy5hcmNzZWNvbmRFcnJvci50b0ZpeGVkKDApfVx1MjAzM2A7XG4gICAgICBhdHRWYWwuc3R5bGUuY29sb3IgPSAnI2ZkZTY4YSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF0dERvdC5jbGFzc05hbWUgPSAnc3RhdHVzLWRvdCB1bmNhbGlicmF0ZWQnO1xuICAgICAgYXR0VmFsLnRleHRDb250ZW50ID0gJ1VOQ0FMSUJSQVRFRCc7XG4gICAgICBhdHRWYWwuc3R5bGUuY29sb3IgPSAnI2ZkZTY4YSc7XG4gICAgfVxuXG4gICAgJCgndGVsLXlhdycpLnRleHRDb250ZW50ID0gYCR7cy55YXcgPj0gMCA/ICcrJyA6ICcnfSR7cy55YXcudG9GaXhlZCgxKX1cdTAwQjBgO1xuICAgICQoJ3RlbC1waXRjaCcpLnRleHRDb250ZW50ID0gYCR7cy5waXRjaCA+PSAwID8gJysnIDogJyd9JHtzLnBpdGNoLnRvRml4ZWQoMSl9XHUwMEIwYDtcbiAgICAkKCd0ZWwtYXJjc2VjJykudGV4dENvbnRlbnQgPSBgXHUwMEIxJHtzLmFyY3NlY29uZEVycm9yLnRvRml4ZWQoMSl9XHUyMDMzYDtcbiAgICAkKCd0ZWwtcmF0ZScpLnRleHRDb250ZW50ID0gYCR7TWF0aC5oeXBvdChzLnlhd1JhdGUsIHMucGl0Y2hSYXRlKS50b0ZpeGVkKDEpfVx1MDBCMC9zYDtcblxuICAgIGNvbnN0IHJwbVggPSBNYXRoLnJvdW5kKChzLndoZWVsWCAvIDEwMCkgKiA2MDAwKTtcbiAgICBjb25zdCBycG1ZID0gTWF0aC5yb3VuZCgocy53aGVlbFkgLyAxMDApICogNjAwMCk7XG4gICAgJCgndGVsLXd4LXJwbScpLnRleHRDb250ZW50ID0gYCR7cnBtWCA+PSAwID8gJysnIDogJyd9JHtycG1YfSBSUE0gKCR7TWF0aC5yb3VuZChNYXRoLmFicyhzLndoZWVsWCkpfSUpYDtcbiAgICAkKCd0ZWwtd3ktcnBtJykudGV4dENvbnRlbnQgPSBgJHtycG1ZID49IDAgPyAnKycgOiAnJ30ke3JwbVl9IFJQTSAoJHtNYXRoLnJvdW5kKE1hdGguYWJzKHMud2hlZWxZKSl9JSlgO1xuICAgIHRoaXMudXBkYXRlQmlwb2xhckJhcigkKCdiYXItd3gnKSwgcy53aGVlbFgpO1xuICAgIHRoaXMudXBkYXRlQmlwb2xhckJhcigkKCdiYXItd3knKSwgcy53aGVlbFkpO1xuXG4gICAgJCgndGVsLWZ1ZWwnKS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocy5mdWVsKX0lYDtcbiAgICAkKCdiYXItZnVlbCcpLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzLmZ1ZWwpKX0lYDtcblxuICAgIGNvbnN0IGhpZ2hTYXQgPSBNYXRoLmFicyhzLndoZWVsWCkgPj0gNzUgfHwgTWF0aC5hYnMocy53aGVlbFkpID49IDc1O1xuICAgICQoJ2J0bi1kZXNhdCcpLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBoaWdoU2F0KTtcblxuICAgIC8vIFR1dG9yaWFsIC8gb2JqZWN0aXZlIGJhbm5lclxuICAgIGNvbnN0IGJhbm5lciA9ICQoJ3R1dG9yaWFsLWJhbm5lcicpO1xuICAgIGNvbnN0IHR1dCA9IHMuZ2V0VHV0b3JpYWxJbmZvKCk7XG4gICAgaWYgKHR1dCkge1xuICAgICAgYmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgICQoJ3R1dG9yaWFsLXRpdGxlJykudGV4dENvbnRlbnQgPSB0dXQudGl0bGU7XG4gICAgICAkKCd0dXRvcmlhbC10ZXh0JykudGV4dENvbnRlbnQgPSB0dXQuaW5zdHJ1Y3Rpb247XG4gICAgICAkKCdjYXJkLXdoZWVscycpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodC1wdWxzZScsIHR1dC5oaWdobGlnaHRFbGVtZW50ID09PSAnd2hlZWxzJyk7XG4gICAgICAkKCdjYXJkLWRlc2F0JykuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0LXB1bHNlJywgdHV0LmhpZ2hsaWdodEVsZW1lbnQgPT09ICdkZXNhdCcpO1xuICAgIH0gZWxzZSBpZiAocy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgYmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIGNvbnN0IG5leHRUYXJnZXQgPSBzLnRhcmdldHMuZmluZCgodCkgPT4gIXQuY2FwdHVyZWQpO1xuICAgICAgJCgndHV0b3JpYWwtdGl0bGUnKS50ZXh0Q29udGVudCA9XG4gICAgICAgIHMuYXR0aXR1ZGVTdGF0dXMgIT09ICdMT0NLRUQnXG4gICAgICAgICAgPyAnT0JKRUNUSVZFOiBDQUxJQlJBVEUgU1RBUiBUUkFDS0VSJ1xuICAgICAgICAgIDogYE9CSkVDVElWRTogQ0FQVFVSRSAke25leHRUYXJnZXQgPyBuZXh0VGFyZ2V0Lm5hbWUudG9VcHBlckNhc2UoKSA6ICdTQ0lFTkNFJ31gO1xuICAgICAgJCgndHV0b3JpYWwtdGV4dCcpLnRleHRDb250ZW50ID1cbiAgICAgICAgcy5hdHRpdHVkZVN0YXR1cyAhPT0gJ0xPQ0tFRCdcbiAgICAgICAgICA/ICdTZWxlY3QgMyBzdGFycyBtYXRjaGluZyBhbiBvbmJvYXJkIFN0YXIgQ2F0YWxvZyB0cmlhbmdsZSBvdXRzaWRlIGFueSBnbGFyZSB6b25lIHRvIGxvY2sgYXJjc2Vjb25kIHByZWNpc2lvbi4nXG4gICAgICAgICAgOiBuZXh0VGFyZ2V0XG4gICAgICAgICAgPyBgU2xldyByZWFjdGlvbiB3aGVlbHMgb250byAke25leHRUYXJnZXQubmFtZX0gYW5kIGhvbGQgc3RlYWR5IHVudGlsIFNjaWVuY2UgQ2FwdHVyZSByZWFjaGVzIDEwMCUuYFxuICAgICAgICAgIDogJ0FsbCB0YXJnZXRzIGFjcXVpcmVkISc7XG4gICAgICAkKCdjYXJkLXdoZWVscycpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodC1wdWxzZScpO1xuICAgICAgJCgnY2FyZC1kZXNhdCcpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodC1wdWxzZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBiYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgJCgnY2FyZC13aGVlbHMnKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICAgICQoJ2NhcmQtZGVzYXQnKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUNhdGFsb2dTZWxlY3Rpb25TdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vd01zOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3dNcyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcblxuICAgIHRoaXMucG9sbElucHV0cygpO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgY29uc3QgaXNUb3JxdWluZyA9XG4gICAgICBNYXRoLmFicyh0aGlzLnNpbS5pbnB1dC50b3JxdWVYKSA+IDAuMDUgfHwgTWF0aC5hYnModGhpcy5zaW0uaW5wdXQudG9ycXVlWSkgPiAwLjA1O1xuICAgIHRoaXMuYXVkaW8udXBkYXRlV2hlZWxIdW0oXG4gICAgICB0aGlzLnNpbS53aGVlbFgsXG4gICAgICB0aGlzLnNpbS53aGVlbFksXG4gICAgICBpc1RvcnF1aW5nLFxuICAgICAgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZFxuICAgICk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy50b2FzdFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA9PT0gMCkge1xuICAgICAgICAkKCd0b2FzdCcpLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNpbSwgZHQpO1xuXG4gICAgdGhpcy5odWRUaHJvdHRsZSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRUaHJvdHRsZSA+PSAwLjA1KSB7XG4gICAgICB0aGlzLmh1ZFRocm90dGxlID0gMDtcbiAgICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICAgICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICAgICAgc2VsZi5wb2xsSW5wdXRzKCk7XG4gICAgICAgICAgc2VsZi5zaW0uc3RlcChkdCk7XG4gICAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVuZGVyZXIucmVuZGVyKHNlbGYuc2ltLCAwKTtcbiAgICAgICAgc2VsZi51cGRhdGVIVUQoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TWlzc2lvbihtaXNzaW9uSWQgPSAxKSB7XG4gICAgICAgIHNlbGYuc3RhcnRNaXNzaW9uKG1pc3Npb25JZCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0U3RhcihzdGFySWQ6IHN0cmluZykge1xuICAgICAgICBzZWxmLnNpbS5zZWxlY3RTdGFyKHN0YXJJZCk7XG4gICAgICAgIHNlbGYudXBkYXRlSFVEKCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlckRlc2F0KHNlY29uZHMgPSAwLjU1KSB7XG4gICAgICAgIHNlbGYuc2ltLnRyaWdnZXJEZXNhdFB1bHNlKHNlY29uZHMpO1xuICAgICAgfSxcbiAgICAgIHNldFRvcnF1ZSh0eDogbnVtYmVyLCB0eTogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2NyaXB0VG9ycXVlWCA9IHR4ID09PSAwID8gbnVsbCA6IHR4O1xuICAgICAgICBzZWxmLnNjcmlwdFRvcnF1ZVkgPSB0eSA9PT0gMCA/IG51bGwgOiB0eTtcbiAgICAgIH0sXG4gICAgICBkaXNtaXNzQ29uY2VwdCgpIHtcbiAgICAgICAgc2VsZi5kaXNtaXNzQWN0aXZlQ29uY2VwdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgU3RhclRyYWNrZXJBcHAoKTtcbnZvaWQgYXBwLmluaXQoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxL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LElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxFQUFFLE1BQU0sWUFBWSxLQUFLLEtBQU8sT0FBTyxLQUFLLEtBQUssR0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN2RSxFQUFFLE1BQU0sYUFBYSxLQUFLLE9BQU8sT0FBTyxHQUFLLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN4RSxFQUFFLE1BQU0sYUFBYSxLQUFLLE9BQU8sT0FBTyxNQUFNLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxNQUMzRTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxFQUFFLE1BQU0sYUFBYSxLQUFLLElBQU0sT0FBTyxJQUFNLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN4RSxFQUFFLE1BQU0sY0FBYyxLQUFLLEtBQUssT0FBTyxNQUFNLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN4RSxFQUFFLE1BQU0sVUFBVSxLQUFLLEtBQUssT0FBTyxNQUFNLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxNQUN0RTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxFQUFFLE1BQU0sV0FBVyxLQUFLLE9BQU8sT0FBTyxLQUFPLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN4RSxFQUFFLE1BQU0sV0FBVyxLQUFLLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN0RSxFQUFFLE1BQU0sYUFBYSxLQUFLLE1BQU0sT0FBTyxPQUFPLEtBQUssS0FBSyxPQUFPLFVBQVU7QUFBQSxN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
