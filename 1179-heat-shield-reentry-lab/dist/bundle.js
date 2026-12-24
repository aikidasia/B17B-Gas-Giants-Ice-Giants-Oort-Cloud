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
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    // Continuous plasma & atmospheric rumble nodes (connected to manager.sfxGain)
    plasmaNoise = null;
    plasmaFilter = null;
    plasmaGain = null;
    rumbleOsc = null;
    rumbleGain = null;
    lastWarningMs = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.75,
        muteStorageKey: "heatshield_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      const res = await this.manager.load({
        bgm: "assets/audio/bgm_orbital_lab.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
      this.ensurePlasmaLoop();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    ensurePlasmaLoop() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.plasmaGain) return;
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 320;
      filter.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.value = 1e-4;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(sfxBus);
      noise.start();
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = 46;
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = "lowpass";
      rumbleFilter.frequency.value = 115;
      const rGain = ctx.createGain();
      rGain.gain.value = 1e-4;
      osc.connect(rumbleFilter);
      rumbleFilter.connect(rGain);
      rGain.connect(sfxBus);
      osc.start();
      this.plasmaNoise = noise;
      this.plasmaFilter = filter;
      this.plasmaGain = gain;
      this.rumbleOsc = osc;
      this.rumbleGain = rGain;
    }
    updatePlasmaAudio(intensity, gLoadNorm, active) {
      const ctx = this.manager.context;
      if (!ctx || !this.plasmaGain || !this.plasmaFilter || !this.rumbleGain || !this.rumbleOsc) {
        return;
      }
      const now = ctx.currentTime;
      const clampedHeat = active ? Math.max(0, Math.min(1.4, intensity)) : 0;
      const clampedG = active ? Math.max(0, Math.min(1.2, gLoadNorm)) : 0;
      const targetNoiseGain = clampedHeat > 0.02 ? Math.min(0.45, clampedHeat * 0.34) : 1e-4;
      const targetFreq = 260 + clampedHeat * 1450;
      const targetRumbleGain = clampedG > 0.03 ? Math.min(0.24, clampedG * 0.2) : 1e-4;
      const targetRumbleHz = 38 + clampedG * 34;
      this.plasmaGain.gain.setTargetAtTime(targetNoiseGain, now, 0.08);
      this.plasmaFilter.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.rumbleGain.gain.setTargetAtTime(targetRumbleGain, now, 0.08);
      this.rumbleOsc.frequency.setTargetAtTime(targetRumbleHz, now, 0.1);
    }
    playClick(pitch = 680) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.055);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playLaunch() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const notes = [392, 523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.11, t0);
        gain.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.28);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      });
    }
    playWarning(urgent = false) {
      const nowMs = performance.now();
      const gap = urgent ? 340 : 650;
      if (nowMs - this.lastWarningMs < gap) return;
      this.lastWarningMs = nowMs;
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(urgent ? 980 : 760, now);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.11);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playChuteDeploy() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.26);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.28);
    }
    playSuccess() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const chord = [440, 554.37, 659.25, 880];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t0 = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.12, t0);
        gain.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.65);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + 0.7);
      });
    }
    playFail() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime;
      const notes = [310, 240, 165];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 600;
        const t0 = now + i * 0.13;
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t0 + 0.24);
        gain.gain.setValueAtTime(0.11, t0);
        gain.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.28);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      });
    }
    dispose() {
      try {
        this.plasmaNoise?.stop();
        this.rumbleOsc?.stop();
      } catch {
      }
      this.manager.dispose();
    }
  };

  // src/planets.ts
  var PLANET_ORDER = ["earth", "mars", "titan", "venus", "jupiter"];
  var PLANETS = {
    earth: {
      id: "earth",
      name: "Earth",
      subtitle: "Lunar Return Capsule",
      difficulty: "1 \xB7 Training",
      briefing: "Guide a sample-return capsule home at 11.1 km/s. Earth has a balanced nitrogen-oxygen atmosphere with a forgiving entry corridor.",
      realWorldNote: "Apollo and Orion capsules enter Earth\u2019s atmosphere around 11 km/s\u2014over 30 times the speed of sound\u2014relying on an ablative heat shield.",
      radiusKm: 6371,
      surfaceGravity: 9.81,
      rho0: 1.225,
      scaleHeightKm: 8.5,
      entryAltKm: 120,
      deployAltKm: 10,
      maxDeploySpeedMs: 420,
      entrySpeedKmS: 11.1,
      angleMinDeg: -14,
      angleMaxDeg: -2,
      angleDefaultDeg: -6.8,
      corridorHintMinDeg: -8.6,
      corridorHintMaxDeg: -5.4,
      shieldMinMm: 20,
      shieldMaxMm: 120,
      shieldDefaultMm: 52,
      minimalistShieldMm: 46,
      baseMassKg: 420,
      shieldAreaM2: 3.1,
      cd: 1.45,
      liftToDrag: 0.22,
      maxG: 14,
      convectiveCoeff: 48e-5,
      radiativeCoeff: 0.14,
      ablationHeatJPerKg: 95e5,
      shieldDensityKgM3: 1450,
      successLabel: "Safe Ocean Splashdown",
      surfaceColor: "#0e355a",
      surfaceEdgeColor: "#3ec6ff",
      horizonGlow: "rgba(56, 200, 255, 0.42)",
      bands: [
        { name: "EXOSPHERE", minAltKm: 90, maxAltKm: 120, color: "rgba(42, 118, 224, 0.14)", labelColor: "#76baff" },
        { name: "MESOSPHERE", minAltKm: 50, maxAltKm: 90, color: "rgba(50, 156, 245, 0.24)", labelColor: "#8ad0ff" },
        { name: "STRATOSPHERE", minAltKm: 18, maxAltKm: 50, color: "rgba(66, 192, 255, 0.34)", labelColor: "#ace2ff" },
        { name: "LOWER ATMOSPHERE", minAltKm: 0, maxAltKm: 18, color: "rgba(110, 222, 255, 0.48)", labelColor: "#d4f4ff" }
      ]
    },
    mars: {
      id: "mars",
      name: "Mars",
      subtitle: "Thin-Air Lander",
      difficulty: "2 \xB7 Precision",
      briefing: "Mars\u2019s atmosphere is 100\xD7 thinner than Earth\u2019s! Aim too shallow and you skip into space; aim too steep or carry too much shield mass and you will hit the ground too fast for parachutes.",
      realWorldNote: "NASA calls Mars landing the \u201CSeven Minutes of Terror\u201D\u2014there is just enough air to heat the shield, yet barely enough to slow down before impact.",
      radiusKm: 3390,
      surfaceGravity: 3.71,
      rho0: 0.02,
      scaleHeightKm: 11.1,
      entryAltKm: 125,
      deployAltKm: 10,
      maxDeploySpeedMs: 560,
      entrySpeedKmS: 6,
      angleMinDeg: -22,
      angleMaxDeg: -5,
      angleDefaultDeg: -13,
      corridorHintMinDeg: -15.5,
      corridorHintMaxDeg: -10.8,
      shieldMinMm: 10,
      shieldMaxMm: 80,
      shieldDefaultMm: 28,
      minimalistShieldMm: 22,
      baseMassKg: 260,
      shieldAreaM2: 4.8,
      cd: 1.55,
      liftToDrag: 0.16,
      maxG: 16,
      convectiveCoeff: 92e-5,
      radiativeCoeff: 0.08,
      ablationHeatJPerKg: 55e5,
      shieldDensityKgM3: 1450,
      successLabel: "Safe Crater Touchdown",
      surfaceColor: "#5c2618",
      surfaceEdgeColor: "#e8784a",
      horizonGlow: "rgba(240, 118, 68, 0.36)",
      bands: [
        { name: "EXOSPHERE", minAltKm: 90, maxAltKm: 125, color: "rgba(196, 86, 52, 0.10)", labelColor: "#f09e7e" },
        { name: "UPPER CO\u2082", minAltKm: 45, maxAltKm: 90, color: "rgba(216, 102, 60, 0.18)", labelColor: "#f5b396" },
        { name: "DUST HAZE", minAltKm: 15, maxAltKm: 45, color: "rgba(232, 124, 76, 0.28)", labelColor: "#ffc8ad" },
        { name: "LOWER CANYON AIR", minAltKm: 0, maxAltKm: 15, color: "rgba(244, 152, 98, 0.42)", labelColor: "#ffe0cc" }
      ]
    },
    titan: {
      id: "titan",
      name: "Titan",
      subtitle: "Methane Haze Probe",
      difficulty: "3 \xB7 Endurance",
      briefing: "Saturn\u2019s largest moon has low gravity and a huge, puffy nitrogen-methane atmosphere. Deceleration is long and gentle, creating a sustained heat soak.",
      realWorldNote: "In 2005, the Huygens probe descended gently through Titan\u2019s thick orange haze for over two hours after a smooth atmospheric braking pass.",
      radiusKm: 2575,
      surfaceGravity: 1.35,
      rho0: 5.3,
      scaleHeightKm: 21,
      entryAltKm: 360,
      deployAltKm: 115,
      maxDeploySpeedMs: 420,
      entrySpeedKmS: 6.5,
      angleMinDeg: -38,
      angleMaxDeg: -10,
      angleDefaultDeg: -23.5,
      corridorHintMinDeg: -27.5,
      corridorHintMaxDeg: -19.5,
      shieldMinMm: 15,
      shieldMaxMm: 95,
      shieldDefaultMm: 42,
      minimalistShieldMm: 34,
      baseMassKg: 310,
      shieldAreaM2: 3.4,
      cd: 1.5,
      liftToDrag: 0.16,
      maxG: 15,
      convectiveCoeff: 88e-5,
      radiativeCoeff: 0.16,
      ablationHeatJPerKg: 72e5,
      shieldDensityKgM3: 1450,
      successLabel: "Safe Hydrocarbon Landing",
      surfaceColor: "#4c3818",
      surfaceEdgeColor: "#f2b84b",
      horizonGlow: "rgba(245, 185, 72, 0.4)",
      bands: [
        { name: "HIGH NITROGEN", minAltKm: 270, maxAltKm: 360, color: "rgba(218, 148, 42, 0.12)", labelColor: "#f5cc7a" },
        { name: "DETACHED HAZE", minAltKm: 180, maxAltKm: 270, color: "rgba(228, 162, 52, 0.22)", labelColor: "#fad891" },
        { name: "THOLIN SMOG", minAltKm: 90, maxAltKm: 180, color: "rgba(240, 178, 66, 0.34)", labelColor: "#ffe5ad" },
        { name: "DENSE METHANE", minAltKm: 0, maxAltKm: 90, color: "rgba(248, 198, 92, 0.48)", labelColor: "#fff0cc" }
      ]
    },
    venus: {
      id: "venus",
      name: "Venus",
      subtitle: "Crushing CO\u2082 Diver",
      difficulty: "4 \xB7 High Heat",
      briefing: "Venus wraps itself in a super-dense carbon dioxide blanket. Entering at 11.5 km/s produces fierce braking G-forces and blistering radiative heat.",
      realWorldNote: "Pioneer Venus probes endured intense heating and high deceleration before descending beneath sulfuric acid clouds into crushing surface pressure.",
      radiusKm: 6052,
      surfaceGravity: 8.87,
      rho0: 28,
      scaleHeightKm: 15.9,
      entryAltKm: 260,
      deployAltKm: 68,
      maxDeploySpeedMs: 440,
      entrySpeedKmS: 11.5,
      angleMinDeg: -16,
      angleMaxDeg: -3,
      angleDefaultDeg: -8.2,
      corridorHintMinDeg: -10.2,
      corridorHintMaxDeg: -6.5,
      shieldMinMm: 30,
      shieldMaxMm: 160,
      shieldDefaultMm: 86,
      minimalistShieldMm: 72,
      baseMassKg: 380,
      shieldAreaM2: 2.5,
      cd: 1.4,
      liftToDrag: 0.18,
      maxG: 28,
      convectiveCoeff: 52e-5,
      radiativeCoeff: 0.45,
      ablationHeatJPerKg: 105e5,
      shieldDensityKgM3: 1450,
      successLabel: "Cloud-Deck Probe Deployed",
      surfaceColor: "#563916",
      surfaceEdgeColor: "#ffcb6b",
      horizonGlow: "rgba(255, 196, 84, 0.44)",
      bands: [
        { name: "EXOSPHERE", minAltKm: 195, maxAltKm: 260, color: "rgba(235, 178, 62, 0.14)", labelColor: "#ffe099" },
        { name: "UPPER HAZE", minAltKm: 130, maxAltKm: 195, color: "rgba(245, 188, 68, 0.24)", labelColor: "#ffe6ad" },
        { name: "ACID CLOUD DECK", minAltKm: 65, maxAltKm: 130, color: "rgba(255, 200, 82, 0.36)", labelColor: "#ffefc2" },
        { name: "CRUSHING CO\u2082", minAltKm: 0, maxAltKm: 65, color: "rgba(255, 168, 64, 0.52)", labelColor: "#ffe3b8" }
      ]
    },
    jupiter: {
      id: "jupiter",
      name: "Jupiter",
      subtitle: "47.8 km/s Deep Probe",
      difficulty: "5 \xB7 Extreme",
      briefing: "The ultimate aerothermodynamics test! Slam into Jupiter\u2019s hydrogen-helium sky at 47.8 km/s\u2014enduring ~230 g\u2019s and blazing hotter than the Sun\u2019s surface behind a thick carbon-phenolic shield.",
      realWorldNote: "In 1995, the Galileo atmospheric probe hit Jupiter at 47.8 km/s, survived ~230 g\u2019s, and vaporized over half of its carbon-phenolic heat shield in under two minutes!",
      radiusKm: 69911,
      surfaceGravity: 24.79,
      rho0: 0.65,
      scaleHeightKm: 27,
      entryAltKm: 320,
      deployAltKm: 60,
      maxDeploySpeedMs: 560,
      entrySpeedKmS: 47.8,
      angleMinDeg: -14,
      angleMaxDeg: -2,
      angleDefaultDeg: -8.4,
      corridorHintMinDeg: -9.3,
      corridorHintMaxDeg: -7.2,
      shieldMinMm: 60,
      shieldMaxMm: 220,
      shieldDefaultMm: 168,
      minimalistShieldMm: 142,
      baseMassKg: 210,
      shieldAreaM2: 1.25,
      cd: 1.38,
      liftToDrag: 0.16,
      maxG: 265,
      convectiveCoeff: 132e-6,
      radiativeCoeff: 0.85,
      ablationHeatJPerKg: 285e5,
      shieldDensityKgM3: 1450,
      successLabel: "Deep Cloud Telemetry Locked",
      surfaceColor: "#543322",
      surfaceEdgeColor: "#e89b68",
      horizonGlow: "rgba(244, 152, 92, 0.44)",
      bands: [
        { name: "THERMOSPHERE", minAltKm: 240, maxAltKm: 320, color: "rgba(176, 122, 232, 0.14)", labelColor: "#d4b4ff" },
        { name: "STRATOSPHERE", minAltKm: 160, maxAltKm: 240, color: "rgba(224, 134, 92, 0.24)", labelColor: "#f7c1a3" },
        { name: "AMMONIA CLOUDS", minAltKm: 80, maxAltKm: 160, color: "rgba(236, 156, 104, 0.36)", labelColor: "#ffd7bd" },
        { name: "DEEP H\u2082 / He", minAltKm: 0, maxAltKm: 80, color: "rgba(204, 114, 72, 0.50)", labelColor: "#ffdfc9" }
      ]
    }
  };

  // src/physics.ts
  function computeShieldMassKg(planet, shieldMm) {
    const thicknessM = Math.max(0, shieldMm) / 1e3;
    return planet.shieldAreaM2 * thicknessM * planet.shieldDensityKgM3;
  }
  function computeTotalMassKg(planet, shieldMm) {
    return planet.baseMassKg + computeShieldMassKg(planet, shieldMm);
  }
  function createFlightSimulation(planet, entryAngleDeg, initialShieldMm) {
    const gamma = entryAngleDeg * Math.PI / 180;
    const sim = {
      planet,
      entryAngleDeg,
      initialShieldMm,
      t: 0,
      altKm: planet.entryAltKm,
      v: planet.entrySpeedKmS * 1e3,
      gamma,
      theta: 0,
      shieldMm: initialShieldMm,
      surfaceTempK: 260,
      heatFluxMW: 0,
      gLoad: 0,
      plasmaIntensity: 0,
      radiativeRatio: 0,
      chuteDeployed: false,
      chuteTimer: 0,
      outcome: "pending",
      peakG: 0,
      peakTempK: 260,
      peakHeatFluxMW: 0,
      peakHeatTimeS: 0,
      peakGTimeS: 0,
      frames: [],
      lastRecordT: -1
    };
    recordFrame(sim);
    return sim;
  }
  function recordFrame(sim) {
    sim.frames.push({
      t: sim.t,
      altKm: sim.altKm,
      speedKmS: sim.v / 1e3,
      gammaDeg: sim.gamma * 180 / Math.PI,
      thetaRad: sim.theta,
      gLoad: sim.gLoad,
      heatFluxMW: sim.heatFluxMW,
      surfaceTempK: sim.surfaceTempK,
      shieldMm: sim.shieldMm,
      shieldPct: sim.initialShieldMm > 0 ? sim.shieldMm / sim.initialShieldMm * 100 : 0,
      plasmaIntensity: sim.plasmaIntensity,
      radiativeRatio: sim.radiativeRatio,
      chuteDeployed: sim.chuteDeployed
    });
    sim.lastRecordT = sim.t;
  }
  function stepFlightSimulation(sim, dtSim) {
    if (sim.outcome !== "pending") return;
    const subStep = 0.04;
    let remaining = Math.min(dtSim, 2);
    while (remaining > 1e-6 && sim.outcome === "pending") {
      const h = Math.min(subStep, remaining);
      integrateSubStep(sim, h);
      remaining -= h;
    }
    if (sim.t - sim.lastRecordT >= 0.25 || sim.outcome !== "pending") {
      recordFrame(sim);
    }
  }
  function integrateSubStep(sim, dt) {
    const p = sim.planet;
    const rPlanetM = p.radiusKm * 1e3;
    const r = rPlanetM + sim.altKm * 1e3;
    if (sim.chuteDeployed) {
      sim.chuteTimer += dt;
      sim.t += dt;
      sim.v = Math.max(18, sim.v * Math.exp(-0.55 * dt));
      sim.gamma += (-Math.PI * 0.48 - sim.gamma) * Math.min(1, dt * 1.4);
      sim.altKm = Math.max(0, sim.altKm - sim.v * dt / 1e3);
      sim.theta += sim.v * Math.cos(sim.gamma) * dt / r;
      sim.gLoad = Math.max(1, sim.gLoad * Math.exp(-1.5 * dt));
      sim.heatFluxMW *= Math.exp(-2.2 * dt);
      sim.surfaceTempK = 280 + (sim.surfaceTempK - 280) * Math.exp(-1.2 * dt);
      sim.plasmaIntensity *= Math.exp(-3 * dt);
      if (sim.chuteTimer >= 8 || sim.altKm <= p.deployAltKm * 0.45) {
        sim.outcome = "safe_landing";
      }
      return;
    }
    const rho = p.rho0 * Math.exp(-Math.max(0, sim.altKm) / p.scaleHeightKm);
    const currentMass = computeTotalMassKg(p, sim.shieldMm);
    const qDyn = 0.5 * rho * sim.v * sim.v;
    const dragAccel = qDyn * p.cd * p.shieldAreaM2 / currentMass;
    const liftAccel = dragAccel * p.liftToDrag;
    const gLocal = p.surfaceGravity * Math.pow(rPlanetM / r, 2);
    const qConvMW = p.convectiveCoeff * Math.sqrt(Math.max(0, rho)) * Math.pow(sim.v, 3) / 1e6;
    const vNorm = sim.v / 1e4;
    const qRadMW = p.radiativeCoeff * Math.pow(Math.max(0, rho) * 120, 0.62) * Math.pow(vNorm, 4.2) * 2.6;
    const totalHeatFluxMW = qConvMW + qRadMW;
    const targetTempK = 260 + 2050 * Math.pow(Math.max(0, totalHeatFluxMW), 0.295);
    const tempAlpha = Math.min(1, dt * 1.8);
    sim.surfaceTempK += (targetTempK - sim.surfaceTempK) * tempAlpha;
    sim.heatFluxMW = totalHeatFluxMW;
    sim.gLoad = dragAccel / 9.81;
    const fluxScale = p.id === "jupiter" ? 95 : p.id === "venus" ? 18 : 6.5;
    sim.plasmaIntensity = Math.min(1.6, Math.pow(totalHeatFluxMW / fluxScale, 0.65));
    sim.radiativeRatio = totalHeatFluxMW > 0.2 ? Math.min(1, qRadMW / (totalHeatFluxMW + 1e-3)) : 0;
    const ablationThresholdMW = 0.3;
    if (totalHeatFluxMW > ablationThresholdMW) {
      const netFluxW = (totalHeatFluxMW - ablationThresholdMW) * 1e6;
      const massLossRate = netFluxW / p.ablationHeatJPerKg;
      const recessionMmS = massLossRate / p.shieldDensityKgM3 * 1e3;
      sim.shieldMm = Math.max(0, sim.shieldMm - recessionMmS * dt);
    }
    if (sim.gLoad > sim.peakG) {
      sim.peakG = sim.gLoad;
      sim.peakGTimeS = sim.t;
    }
    if (sim.surfaceTempK > sim.peakTempK) {
      sim.peakTempK = sim.surfaceTempK;
    }
    if (totalHeatFluxMW > sim.peakHeatFluxMW) {
      sim.peakHeatFluxMW = totalHeatFluxMW;
      sim.peakHeatTimeS = sim.t;
    }
    const dv = (-dragAccel - gLocal * Math.sin(sim.gamma)) * dt;
    const dgamma = (liftAccel + (sim.v * sim.v / r - gLocal) * Math.cos(sim.gamma)) / Math.max(sim.v, 25) * dt;
    const dr = sim.v * Math.sin(sim.gamma) * dt;
    const dtheta = sim.v * Math.cos(sim.gamma) * dt / r;
    sim.v = Math.max(15, sim.v + dv);
    sim.gamma = Math.max(-Math.PI * 0.49, Math.min(Math.PI * 0.45, sim.gamma + dgamma));
    sim.altKm = Math.max(0, sim.altKm + dr / 1e3);
    sim.theta += dtheta;
    sim.t += dt;
    if (sim.shieldMm <= 1e-3) {
      sim.shieldMm = 0;
      sim.outcome = "burn_up";
      return;
    }
    if (sim.gLoad > p.maxG) {
      sim.outcome = "structural_g";
      return;
    }
    if (sim.t > 5 && sim.gamma > 0.01 && sim.altKm > p.entryAltKm + 6) {
      sim.outcome = "skip_out";
      return;
    }
    if (sim.altKm <= p.deployAltKm) {
      if (sim.v <= p.maxDeploySpeedMs) {
        sim.chuteDeployed = true;
        sim.chuteTimer = 0;
      } else {
        sim.outcome = "impact_fast";
        return;
      }
    } else if (sim.t > 20 && sim.v <= p.maxDeploySpeedMs * 0.9 && sim.altKm <= p.entryAltKm * 0.58 && sim.gamma < -0.05) {
      sim.chuteDeployed = true;
      sim.chuteTimer = 0;
    }
    if (sim.t > 650) {
      if (sim.gamma >= 0 && sim.altKm > p.entryAltKm * 0.75) {
        sim.outcome = "skip_out";
      } else {
        sim.chuteDeployed = true;
      }
    }
  }
  function predictTrajectoryArc(planet, entryAngleDeg, shieldMm) {
    const sim = createFlightSimulation(planet, entryAngleDeg, shieldMm);
    const points = [{ altKm: sim.altKm, thetaRad: sim.theta }];
    let steps = 0;
    while (sim.outcome === "pending" && steps < 420) {
      stepFlightSimulation(sim, 0.8);
      points.push({ altKm: sim.altKm, thetaRad: sim.theta });
      steps++;
    }
    return { points, outcome: sim.outcome };
  }
  function buildMissionReport(sim, alreadyCompleted) {
    const p = sim.planet;
    const finalShieldPct = sim.initialShieldMm > 0 ? sim.shieldMm / sim.initialShieldMm * 100 : 0;
    const ablatedMm = Math.max(0, sim.initialShieldMm - sim.shieldMm);
    const shieldMassAblatedKg = computeShieldMassKg(p, ablatedMm);
    let outcomeTitle = "";
    let outcomeExplanation = "";
    switch (sim.outcome) {
      case "safe_landing":
        outcomeTitle = p.successLabel;
        outcomeExplanation = `Nominal atmospheric entry! Your probe braked safely through ${p.name}\u2019s sky with ${finalShieldPct.toFixed(0)}% heat shield remaining.`;
        break;
      case "skip_out":
        outcomeTitle = "Skip-Out Into Space";
        outcomeExplanation = `Your entry angle (${sim.entryAngleDeg.toFixed(1)}\xB0) was too shallow. Upper-atmosphere lift and planetary curvature bounced the probe back into space. Try a steeper (more negative) angle!`;
        break;
      case "burn_up":
        outcomeTitle = "Heat-Shield Burn-Through";
        outcomeExplanation = `The carbon-phenolic shield ablated completely at ${sim.altKm.toFixed(1)} km altitude. Increase shield thickness or use a shallower angle to reduce peak heat flux!`;
        break;
      case "structural_g":
        outcomeTitle = "Structural G-Load Failure";
        outcomeExplanation = `Deceleration spiked to ${sim.peakG.toFixed(1)} g (limit: ${p.maxG} g). Diving too steeply into dense air slammed the brakes too hard\u2014try a shallower entry angle!`;
        break;
      case "impact_fast":
        outcomeTitle = "Too Fast for Parachute";
        outcomeExplanation = `The probe reached ${p.deployAltKm} km altitude still moving at ${(sim.v / 1e3).toFixed(2)} km/s! On ${p.name}, try a shallower corridor for longer air braking or trim excess heat-shield mass.`;
        break;
      default:
        outcomeTitle = "Telemetry Incomplete";
        outcomeExplanation = "Simulation ended before mission resolution.";
        break;
    }
    const badgesEarned = [];
    let scoreAwarded = 0;
    let newlyUnlockedPlanet = null;
    if (sim.outcome === "safe_landing") {
      badgesEarned.push("mission_cleared");
      scoreAwarded += 500;
      if (sim.peakG <= p.maxG * 0.72) {
        badgesEarned.push("corridor_ace");
        scoreAwarded += 250;
      }
      if (finalShieldPct >= 25) {
        badgesEarned.push("thermal_survivor");
        scoreAwarded += 250;
      }
      if (sim.initialShieldMm <= p.minimalistShieldMm) {
        badgesEarned.push("minimalist_shield");
        scoreAwarded += 300;
      }
      const idx = PLANET_ORDER.indexOf(p.id);
      scoreAwarded += idx * 200 + Math.round(finalShieldPct * 2);
      if (!alreadyCompleted.includes(p.id)) {
        const nextIdx = idx + 1;
        if (nextIdx < PLANET_ORDER.length) {
          const nextId = PLANET_ORDER[nextIdx];
          if (!alreadyCompleted.includes(nextId)) {
            newlyUnlockedPlanet = nextId;
          }
        }
      }
    } else {
      scoreAwarded = 50;
    }
    return {
      planetId: p.id,
      outcome: sim.outcome,
      outcomeTitle,
      outcomeExplanation,
      entryAngleDeg: sim.entryAngleDeg,
      initialShieldMm: sim.initialShieldMm,
      finalShieldMm: sim.shieldMm,
      finalShieldPct,
      shieldMassAblatedKg,
      peakG: sim.peakG,
      peakTempK: sim.peakTempK,
      peakHeatFluxMW: sim.peakHeatFluxMW,
      peakHeatTimeS: sim.peakHeatTimeS,
      peakGTimeS: sim.peakGTimeS,
      flightDurationS: sim.t,
      badgesEarned,
      scoreAwarded,
      newlyUnlockedPlanet
    };
  }

  // src/renderer.ts
  var ReentryRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    particles = [];
    animTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initStars();
      this.resize();
    }
    initStars() {
      this.stars = [];
      let seed = 4217;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 150; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.6 + rand() * 1.5,
          alpha: 0.25 + rand() * 0.7,
          twinklePhase: rand() * Math.PI * 2
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clearParticles() {
      this.particles = [];
    }
    spawnBreakupBurst(x, y) {
      for (let i = 0; i < 42; i++) {
        const ang = Math.PI * 2 * i / 42 + (Math.random() - 0.5) * 0.3;
        const spd = 40 + Math.random() * 180;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.7,
          size: 2 + Math.random() * 4,
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#ff7a29" : "#ff385c"
        });
      }
    }
    render(state, dtReal) {
      this.animTime += dtReal;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#040711");
      bgGrad.addColorStop(0.55, "#071022");
      bgGrad.addColorStop(1, "#0b1830");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      const activeFrame = this.getActiveFrame(state);
      let shakeX = 0;
      let shakeY = 0;
      if (activeFrame && (state.phase === "flight" || state.phase === "replay") && !activeFrame.chuteDeployed) {
        const gNorm = Math.min(1, activeFrame.gLoad / Math.max(10, state.planet.maxG * 0.7));
        const amp = gNorm * gNorm * 4.5;
        shakeX = (Math.sin(this.animTime * 68) + Math.cos(this.animTime * 47)) * amp * 0.5;
        shakeY = (Math.cos(this.animTime * 59) + Math.sin(this.animTime * 83)) * amp * 0.5;
      }
      ctx.save();
      ctx.translate(shakeX, shakeY);
      this.drawStars(ctx, w, h, activeFrame ? activeFrame.thetaRad : 0);
      this.drawVectorGrid(ctx, w, h);
      const geom = this.computeLimbGeometry(w, h, state.planet);
      this.drawPlanetaryLimb(ctx, geom, state.planet);
      if (state.isTitle) {
        this.drawTitleDemoProbe(ctx, geom, state.planet, state.titleDemoTime);
      } else if (state.phase === "prep") {
        this.drawPrepCorridor(ctx, geom, state);
        const startPos = this.projectPoint(geom, state.planet.entryAltKm, 0, state.planet);
        const gammaRad = state.entryAngleDeg * Math.PI / 180;
        const heading = this.getScreenHeading(geom, 0, gammaRad);
        this.drawProbe(
          ctx,
          startPos.x,
          startPos.y,
          heading,
          state.shieldMm / state.planet.shieldMaxMm,
          1,
          0,
          0,
          false,
          false
        );
      } else if (activeFrame) {
        const trail = state.phase === "replay" ? state.replayTrail : state.sim ? state.sim.frames : [];
        this.drawFlightTrail(ctx, geom, state.planet, trail);
        const pos = this.projectPoint(geom, activeFrame.altKm, activeFrame.thetaRad, state.planet);
        const heading = this.getScreenHeading(
          geom,
          activeFrame.thetaRad,
          activeFrame.gammaDeg * Math.PI / 180
        );
        if ((state.phase === "flight" || state.phase === "replay") && activeFrame.plasmaIntensity > 0.08 && !activeFrame.chuteDeployed) {
          this.spawnPlasmaParticles(
            pos.x,
            pos.y,
            heading,
            activeFrame.plasmaIntensity,
            activeFrame.radiativeRatio,
            dtReal
          );
        }
        this.updateAndDrawParticles(ctx, dtReal);
        const destroyed = state.phase === "report" && (state.sim?.outcome === "burn_up" || state.sim?.outcome === "structural_g");
        if (!destroyed) {
          this.drawProbe(
            ctx,
            pos.x,
            pos.y,
            heading,
            Math.max(0.12, activeFrame.shieldMm / state.planet.shieldMaxMm),
            activeFrame.shieldPct / 100,
            activeFrame.plasmaIntensity,
            activeFrame.radiativeRatio,
            activeFrame.chuteDeployed,
            activeFrame.surfaceTempK > 1600
          );
        }
        if (state.phase === "replay") {
          this.drawReplayAnnotations(ctx, geom, state, activeFrame);
        }
        if (w >= 540 && h >= 360) {
          this.drawMiniTrajectory(ctx, w, h, state.planet, trail, activeFrame);
        }
      }
      ctx.restore();
    }
    getActiveFrame(state) {
      if (state.phase === "replay") return state.replayFrame;
      if (!state.sim || state.sim.frames.length === 0) return null;
      return state.sim.frames[state.sim.frames.length - 1];
    }
    computeLimbGeometry(w, h, planet) {
      const isPortrait = h > w * 1.05;
      const surfaceRadius = Math.max(w, h) * (isPortrait ? 1.15 : 1.45);
      const atmThicknessPx = Math.min(h * (isPortrait ? 0.36 : 0.48), 320);
      const centerX = w * 0.52;
      const surfaceTopY = isPortrait ? h * 0.72 : h * 0.8;
      const centerY = surfaceTopY + surfaceRadius;
      const startAngle = -Math.PI * 0.5 - (isPortrait ? 0.25 : 0.28);
      const arcSpan = isPortrait ? 0.5 : 0.56;
      const expectedThetaSpan = planet.id === "jupiter" ? 0.032 : planet.id === "titan" ? 0.22 : 0.14;
      return {
        centerX,
        centerY,
        surfaceRadius,
        atmThicknessPx,
        startAngle,
        arcSpan,
        expectedThetaSpan
      };
    }
    projectPoint(geom, altKm, thetaRad, planet) {
      const normAlt = Math.max(-0.08, Math.min(1.45, altKm / planet.entryAltKm));
      const rPx = geom.surfaceRadius + normAlt * geom.atmThicknessPx;
      const normTheta = Math.min(1.35, thetaRad / geom.expectedThetaSpan);
      const limbAngle = geom.startAngle + normTheta * geom.arcSpan;
      return {
        x: geom.centerX + Math.cos(limbAngle) * rPx,
        y: geom.centerY + Math.sin(limbAngle) * rPx,
        limbAngle
      };
    }
    getScreenHeading(geom, thetaRad, gammaRad) {
      const normTheta = Math.min(1.35, thetaRad / geom.expectedThetaSpan);
      const limbAngle = geom.startAngle + normTheta * geom.arcSpan;
      const tangent = limbAngle + Math.PI * 0.5;
      return tangent - gammaRad * 1.45;
    }
    drawStars(ctx, w, h, thetaRad) {
      const drift = thetaRad * 320 % w;
      for (const s of this.stars) {
        let sx = (s.x * w - drift) % w;
        if (sx < 0) sx += w;
        const sy = s.y * h * 0.85;
        const twinkle = 0.7 + 0.3 * Math.sin(this.animTime * 2.1 + s.twinklePhase);
        ctx.fillStyle = `rgba(210, 232, 255, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawVectorGrid(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 200, 255, 0.045)";
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPlanetaryLimb(ctx, geom, planet) {
      const { centerX, centerY, surfaceRadius, atmThicknessPx } = geom;
      const outerRadius = surfaceRadius + atmThicknessPx * 1.08;
      const halo = ctx.createRadialGradient(
        centerX,
        centerY,
        surfaceRadius * 0.98,
        centerX,
        centerY,
        outerRadius
      );
      halo.addColorStop(0, planet.horizonGlow);
      halo.addColorStop(0.55, planet.bands[1]?.color ?? "rgba(56,190,255,0.16)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
      ctx.fill();
      for (const band of planet.bands) {
        const rInner = surfaceRadius + band.minAltKm / planet.entryAltKm * atmThicknessPx;
        const rOuter = surfaceRadius + band.maxAltKm / planet.entryAltKm * atmThicknessPx;
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, rOuter, -Math.PI, 0);
        ctx.arc(centerX, centerY, rInner, 0, -Math.PI, true);
        ctx.closePath();
        ctx.fillStyle = band.color;
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, centerY, rOuter, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
        if (this.width >= 520) {
          const midR = (rInner + rOuter) * 0.5;
          const labelAngle = geom.startAngle + geom.arcSpan * 0.88;
          const lx = centerX + Math.cos(labelAngle) * midR;
          const ly = centerY + Math.sin(labelAngle) * midR;
          if (lx < this.width - 70 && ly > 72 && ly < this.height - 24) {
            ctx.save();
            ctx.font = '10px "SpaceMono", monospace';
            ctx.fillStyle = band.labelColor;
            ctx.textAlign = "right";
            ctx.fillText(`${band.name} \xB7 ${band.maxAltKm} km`, lx + 42, ly + 3);
            ctx.restore();
          }
        }
      }
      const bodyGrad = ctx.createRadialGradient(
        centerX,
        centerY - surfaceRadius * 0.15,
        surfaceRadius * 0.65,
        centerX,
        centerY,
        surfaceRadius
      );
      bodyGrad.addColorStop(0, "#090d16");
      bodyGrad.addColorStop(0.85, planet.surfaceColor);
      bodyGrad.addColorStop(1, planet.surfaceEdgeColor);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, surfaceRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = planet.surfaceEdgeColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = planet.surfaceEdgeColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(centerX, centerY, surfaceRadius, -Math.PI * 0.9, -Math.PI * 0.1);
      ctx.stroke();
      ctx.restore();
    }
    drawPrepCorridor(ctx, geom, state) {
      const start = this.projectPoint(geom, state.planet.entryAltKm, 0, state.planet);
      const baseTangent = geom.startAngle + Math.PI * 0.5;
      const minAng = baseTangent - state.planet.corridorHintMinDeg * Math.PI / 180 * 1.45;
      const maxAng = baseTangent - state.planet.corridorHintMaxDeg * Math.PI / 180 * 1.45;
      const fanLen = Math.min(this.width * 0.34, 240);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.arc(start.x, start.y, fanLen, maxAng, minAng);
      ctx.closePath();
      const fanGrad = ctx.createLinearGradient(
        start.x,
        start.y,
        start.x + Math.cos((minAng + maxAng) * 0.5) * fanLen,
        start.y + Math.sin((minAng + maxAng) * 0.5) * fanLen
      );
      fanGrad.addColorStop(0, "rgba(46, 240, 168, 0.24)");
      fanGrad.addColorStop(1, "rgba(46, 240, 168, 0.02)");
      ctx.fillStyle = fanGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(46, 240, 168, 0.55)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(start.x + Math.cos(maxAng) * fanLen, start.y + Math.sin(maxAng) * fanLen);
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(start.x + Math.cos(minAng) * fanLen, start.y + Math.sin(minAng) * fanLen);
      ctx.stroke();
      const midA = (minAng + maxAng) * 0.5;
      ctx.font = 'bold 11px "SpaceMono", monospace';
      ctx.fillStyle = "#4ff7b8";
      ctx.textAlign = "left";
      ctx.fillText(
        "TARGET CORRIDOR",
        start.x + Math.cos(midA) * (fanLen * 0.56),
        start.y + Math.sin(midA) * (fanLen * 0.56) - 6
      );
      ctx.restore();
      if (state.previewPoints.length > 2) {
        ctx.save();
        const inHint = state.entryAngleDeg >= state.planet.corridorHintMinDeg && state.entryAngleDeg <= state.planet.corridorHintMaxDeg;
        ctx.strokeStyle = inHint ? "rgba(56, 232, 255, 0.85)" : "rgba(255, 168, 72, 0.8)";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        const limit = Math.min(state.previewPoints.length, 75);
        for (let i = 0; i < limit; i++) {
          const pt = this.projectPoint(
            geom,
            state.previewPoints[i].altKm,
            state.previewPoints[i].thetaRad,
            state.planet
          );
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
    drawFlightTrail(ctx, geom, planet, trail) {
      if (trail.length < 2) return;
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const a = this.projectPoint(geom, trail[i - 1].altKm, trail[i - 1].thetaRad, planet);
        const b = this.projectPoint(geom, trail[i].altKm, trail[i].thetaRad, planet);
        const heat = trail[i].plasmaIntensity;
        const rad = trail[i].radiativeRatio;
        ctx.strokeStyle = this.getPlasmaColor(heat, rad, 0.82);
        ctx.lineWidth = 2 + Math.min(4.5, heat * 3.2);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    getPlasmaColor(intensity, radiativeRatio, alpha = 1) {
      if (intensity < 0.08) return `rgba(56, 232, 255, ${alpha})`;
      if (radiativeRatio > 0.35 && intensity > 0.65) {
        return `rgba(175, 130, 255, ${alpha})`;
      }
      if (intensity > 0.85) return `rgba(255, 245, 224, ${alpha})`;
      if (intensity > 0.4) return `rgba(255, 146, 48, ${alpha})`;
      return `rgba(255, 198, 92, ${alpha})`;
    }
    spawnPlasmaParticles(x, y, heading, intensity, radiativeRatio, dt) {
      const count = Math.min(8, Math.ceil(intensity * 5 * (dt * 60)));
      const backX = -Math.cos(heading);
      const backY = -Math.sin(heading);
      const perpX = -backY;
      const perpY = backX;
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 180) break;
        const spread = (Math.random() - 0.5) * 18;
        const spd = 85 + Math.random() * 140 * Math.max(0.5, intensity);
        const color = radiativeRatio > 0.4 && Math.random() < 0.45 ? "#96e8ff" : Math.random() < 0.35 ? "#ffffff" : Math.random() < 0.6 ? "#ff9338" : "#ff4e2b";
        this.particles.push({
          x: x + perpX * spread + backX * 4,
          y: y + perpY * spread + backY * 4,
          vx: backX * spd + perpX * (Math.random() - 0.5) * 35,
          vy: backY * spd + perpY * (Math.random() - 0.5) * 35,
          life: 0,
          maxLife: 0.22 + Math.random() * 0.34,
          size: 1.4 + Math.random() * 2.4,
          color
        });
      }
    }
    updateAndDrawParticles(ctx, dt) {
      ctx.save();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const t = 1 - p.life / p.maxLife;
        ctx.globalAlpha = t * 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawProbe(ctx, x, y, heading, shieldVisualThickness, shieldHealthNorm, plasmaIntensity, radiativeRatio, chuteDeployed, glowingNose) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(heading);
      if (chuteDeployed) {
        ctx.save();
        ctx.strokeStyle = "rgba(215, 238, 255, 0.78)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-48, -16);
        ctx.moveTo(-14, 0);
        ctx.lineTo(-48, 0);
        ctx.moveTo(-14, 0);
        ctx.lineTo(-48, 16);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 118, 56, 0.92)";
        ctx.strokeStyle = "#fff3e6";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-48, 0, 18, Math.PI * 0.5, -Math.PI * 0.5, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (plasmaIntensity > 0.05 && !chuteDeployed) {
        const shockScale = 1 + Math.min(1.4, plasmaIntensity * 0.85);
        const pulse = 1 + Math.sin(this.animTime * 42) * 0.04;
        const rx = 18 * shockScale * pulse;
        const ry = 22 * shockScale * pulse;
        if (radiativeRatio > 0.25 && plasmaIntensity > 0.35) {
          const radAura = ctx.createRadialGradient(14, 0, 4, 10, 0, ry * 1.95);
          radAura.addColorStop(0, `rgba(180, 245, 255, ${Math.min(0.85, plasmaIntensity * 0.65)})`);
          radAura.addColorStop(0.42, `rgba(148, 98, 255, ${Math.min(0.62, plasmaIntensity * 0.45)})`);
          radAura.addColorStop(1, "rgba(60, 20, 140, 0)");
          ctx.fillStyle = radAura;
          ctx.beginPath();
          ctx.ellipse(8, 0, rx * 1.7, ry * 1.85, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const glow = ctx.createRadialGradient(14, 0, 2, 10, 0, ry * 1.45);
        glow.addColorStop(0, `rgba(255, 255, 245, ${Math.min(0.95, plasmaIntensity * 0.9)})`);
        glow.addColorStop(0.35, `rgba(255, 160, 48, ${Math.min(0.85, plasmaIntensity * 0.72)})`);
        glow.addColorStop(0.72, `rgba(255, 72, 24, ${Math.min(0.45, plasmaIntensity * 0.35)})`);
        glow.addColorStop(1, "rgba(255, 40, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(10, 0, rx * 1.2, ry * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = radiativeRatio > 0.4 && plasmaIntensity > 0.6 ? "#a8f6ff" : plasmaIntensity > 0.75 ? "#fff7e6" : "#ffad42";
        ctx.lineWidth = 2.2 + Math.min(2.2, plasmaIntensity * 1.5);
        ctx.shadowColor = radiativeRatio > 0.4 ? "#80e8ff" : "#ff8a2a";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(-26 * shockScale * 0.7, -ry * 1.25);
        ctx.quadraticCurveTo(22 + rx * 0.45, 0, -26 * shockScale * 0.7, ry * 1.25);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#c8d6e8";
      ctx.strokeStyle = "#38e8ff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-14, -7);
      ctx.lineTo(6, -12);
      ctx.lineTo(6, 12);
      ctx.lineTo(-14, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1b2c44";
      ctx.fillRect(-9, -5.5, 9, 11);
      ctx.fillStyle = "#38e8ff";
      ctx.fillRect(-6, -2, 3, 4);
      const capThickness = 3.5 + shieldVisualThickness * 6.5;
      ctx.beginPath();
      ctx.moveTo(5, -13);
      ctx.quadraticCurveTo(10 + capThickness, 0, 5, 13);
      ctx.lineTo(5 - Math.min(3, capThickness * 0.3), 12);
      ctx.quadraticCurveTo(8, 0, 5 - Math.min(3, capThickness * 0.3), -12);
      ctx.closePath();
      if (glowingNose) {
        ctx.fillStyle = shieldHealthNorm < 0.25 ? "#ff4646" : "#ffab44";
      } else {
        ctx.fillStyle = "#6c4f3d";
      }
      ctx.fill();
      ctx.strokeStyle = glowingNose ? "#fff1d0" : "#d6a47c";
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }
    drawTitleDemoProbe(ctx, geom, planet, t) {
      const loop = t % 9 / 9;
      const altKm = planet.entryAltKm * (1.05 - loop * 0.85);
      const theta = geom.expectedThetaSpan * (0.04 + loop * 0.82);
      const pos = this.projectPoint(geom, altKm, theta, planet);
      const heading = this.getScreenHeading(geom, theta, -0.16);
      const heat = Math.sin(loop * Math.PI) * 1.15;
      this.spawnPlasmaParticles(pos.x, pos.y, heading, heat, 0.35, 1 / 60);
      this.updateAndDrawParticles(ctx, 1 / 60);
      this.drawProbe(ctx, pos.x, pos.y, heading, 0.72, 0.8, heat, 0.35, false, heat > 0.3);
    }
    drawReplayAnnotations(ctx, geom, state, current) {
      const drawPin = (frame, label, color, offsetY) => {
        if (!frame || current.t < frame.t - 0.5) return;
        const pt = this.projectPoint(geom, frame.altKm, frame.thetaRad, state.planet);
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + 18, pt.y + offsetY);
        ctx.stroke();
        ctx.font = 'bold 11px "SpaceMono", monospace';
        const w = ctx.measureText(label).width + 14;
        const bx = Math.min(this.width - w - 12, pt.x + 18);
        const by = Math.max(76, pt.y + offsetY - 12);
        ctx.fillStyle = "rgba(7, 14, 28, 0.88)";
        ctx.fillRect(bx, by, w, 22);
        ctx.strokeRect(bx, by, w, 22);
        ctx.fillStyle = color;
        ctx.fillText(label, bx + 7, by + 15);
        ctx.restore();
      };
      drawPin(
        state.peakHeatFrame,
        `PEAK HEAT ${Math.round(state.peakHeatFrame?.surfaceTempK ?? 0).toLocaleString()} K`,
        "#ff9838",
        -34
      );
      drawPin(
        state.peakGFrame,
        `PEAK G ${(state.peakGFrame?.gLoad ?? 0).toFixed(1)} g`,
        "#38e8ff",
        28
      );
    }
    drawMiniTrajectory(ctx, w, _h, planet, trail, current) {
      const boxW = 174;
      const boxH = 84;
      const x0 = w - boxW - 16;
      const y0 = 68;
      ctx.save();
      ctx.fillStyle = "rgba(6, 13, 26, 0.82)";
      ctx.strokeStyle = "rgba(56, 232, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.fillRect(x0, y0, boxW, boxH);
      ctx.strokeRect(x0, y0, boxW, boxH);
      ctx.font = 'bold 9px "SpaceMono", monospace';
      ctx.fillStyle = "#8ad8ff";
      ctx.fillText("TRAJECTORY ARC", x0 + 8, y0 + 13);
      const baseY = y0 + boxH - 12;
      const topY = y0 + 22;
      ctx.strokeStyle = planet.surfaceEdgeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0 + 8, baseY);
      ctx.quadraticCurveTo(x0 + boxW * 0.5, baseY - 6, x0 + boxW - 8, baseY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0 + 8, topY);
      ctx.lineTo(x0 + boxW - 8, topY);
      ctx.stroke();
      ctx.setLineDash([]);
      const maxTheta = Math.max(
        0.03,
        trail.reduce((m, f) => Math.max(m, f.thetaRad), 0.03)
      );
      if (trail.length > 1) {
        ctx.strokeStyle = "#38e8ff";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const px = x0 + 10 + trail[i].thetaRad / maxTheta * (boxW - 22);
          const normAlt = Math.max(0, Math.min(1.15, trail[i].altKm / planet.entryAltKm));
          const py = baseY - normAlt * (baseY - topY);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      const curX = x0 + 10 + current.thetaRad / maxTheta * (boxW - 22);
      const curY = baseY - Math.max(0, Math.min(1.15, current.altKm / planet.entryAltKm)) * (baseY - topY);
      ctx.fillStyle = "#ff9838";
      ctx.beginPath();
      ctx.arc(curX, curY, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Entry Engineer!",
      body: "Space probes arrive at planets moving tens of thousands of kilometers per hour. Instead of burning rocket fuel to brake, we use the planet\u2019s own atmosphere to slow down!",
      tip: "Start with Earth to learn the controls, then unlock Mars, Titan, Venus, and the extreme 47.8 km/s Jupiter entry.",
      highlight: "mission"
    },
    {
      title: "1. Choose the Entry Corridor",
      body: "The Entry Angle sets how steeply your probe dives into the atmosphere. Too shallow and the probe bounces off into space (\u201CSkip-Out\u201D). Too steep and the air slams into it too hard!",
      tip: "Use the dashed green corridor arc on screen as your engineering guide.",
      highlight: "angle"
    },
    {
      title: "2. Size the Ablative Heat Shield",
      body: "A carbon-phenolic heat shield protects the probe by slowly charring and vaporizing (\u201Cablating\u201D) to carry scorching heat away. Thicker shields last longer, but extra weight makes the probe harder to slow down.",
      tip: "Match shield thickness to the planet\u2019s speed\u2014Jupiter needs a much thicker shield than Mars!",
      highlight: "shield"
    },
    {
      title: "3. Launch & Inspect Telemetry",
      body: "Watch your live Altitude, Velocity, G-Force, Plasma Temperature, and Shield Remaining during entry. After landing (or a fiery test!), review the Telemetry Report and play the Slow-Motion Replay.",
      tip: "Click LAUNCH PROBE whenever you are ready to run your first atmospheric entry!",
      highlight: "launch"
    }
  ];
  var CONCEPTS = {
    entry_corridor: {
      id: "entry_corridor",
      title: "Entry Corridor",
      tagline: "The narrow \u201CGoldilocks\u201D zone in the sky",
      explanation: "Every planet has a safe slice of angles for entering its atmosphere. Aim too shallow and the probe skips back into space; aim too steep and intense air pressure crushes or melts the craft.",
      realLife: "For Apollo astronauts returning from the Moon, hitting Earth\u2019s entry corridor was like aiming a paper airplane through a 40-kilometer window from 384,000 kilometers away."
    },
    bow_shock: {
      id: "bow_shock",
      title: "Plasma Bow Shock",
      tagline: "A glowing cushion of superheated gas",
      explanation: "A blunt heat shield pushes a detached shock wave of compressed air ahead of the probe. The air gets so hot its atoms strip apart into glowing plasma\u2014keeping most of the heat slightly off the surface!",
      realLife: "Engineers deliberately use round, blunt noses instead of pointy cones so the bow shock stands off the vehicle and carries heat around the sides."
    },
    ablation: {
      id: "ablation",
      title: "Heat-Shield Ablation",
      tagline: "Sacrificing layers to stay cool inside",
      explanation: "An ablative shield (like carbon-phenolic resin) intentionally chars, melts, and vaporizes layer by layer. The escaping gas absorbs huge amounts of thermal energy and blows it away into the wake.",
      realLife: "Even when the outside plasma glows hotter than lava\u2014or hotter than the Sun on Jupiter\u2014the instruments just centimeters behind the ablative shield stay near room temperature."
    },
    g_force: {
      id: "g_force",
      title: "Aerodynamic G-Force",
      tagline: "How hard the atmosphere slams the brakes",
      explanation: "1 g is the normal pull of Earth\u2019s gravity. During atmospheric braking, air drag pushes back so hard that a probe can feel 10 g\u2019s on Earth or over 200 g\u2019s on Jupiter\u2014meaning everything inside temporarily weighs 200 times more!",
      realLife: "Crewed capsules stay below ~8\u201312 g\u2019s to protect astronauts, while sturdy robotic probes like Galileo at Jupiter are built to survive 230 g\u2019s."
    },
    skip_reentry: {
      id: "skip_reentry",
      title: "Skip-Out Trajectory",
      tagline: "Bouncing off the atmosphere like a flat stone",
      explanation: "When a fast probe enters at too shallow an angle, the planet curves away underneath it while upper-atmosphere lift pushes it upward. The probe skips back out into deep space!",
      realLife: "Controlled \u201Cskip-entry\u201D maneuvers are actually used by modern capsules to extend landing range\u2014but an accidental skip-out can strand a probe in orbit."
    },
    radiative_heating: {
      id: "radiative_heating",
      title: "Radiative Shock Heating",
      tagline: "Blinding plasma light hotter than the Sun",
      explanation: "At extreme speeds (like Venus or Jupiter at 47.8 km/s), the violet-cyan plasma bow shock glows so fiercely that pure light radiation cooks the heat shield faster than hot air contact alone!",
      realLife: "At Jupiter, radiative heating turned the shock layer hotter than the surface of the Sun (~15,000 K), requiring heavy carbon-phenolic shielding."
    }
  };
  var BADGES = {
    mission_cleared: {
      id: "mission_cleared",
      name: "Safe Entry",
      description: "Completed atmospheric entry without skipping out or failing.",
      icon: "\u2605"
    },
    corridor_ace: {
      id: "corridor_ace",
      name: "Corridor Ace",
      description: "Kept peak deceleration comfortably below 72% of structural G-limit.",
      icon: "\u25CE"
    },
    thermal_survivor: {
      id: "thermal_survivor",
      name: "Thermal Survivor",
      description: "Landed with at least 25% of the ablative heat shield intact.",
      icon: "\u25C6"
    },
    minimalist_shield: {
      id: "minimalist_shield",
      name: "Minimalist Shield",
      description: "Succeeded with a lean, mass-saving heat shield design.",
      icon: "\u26A1"
    }
  };

  // src/ui.ts
  var LabUI = class {
    cb;
    tutorialStep = 0;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    prepPanel = document.getElementById("prep-panel");
    flightHud = document.getElementById("flight-hud");
    reportModal = document.getElementById("report-modal");
    tutorialModal = document.getElementById("tutorial-modal");
    conceptModal = document.getElementById("concept-modal");
    missionModal = document.getElementById("mission-modal");
    sliderAngle = document.getElementById("slider-angle");
    sliderShield = document.getElementById("slider-shield");
    valAngle = document.getElementById("val-angle");
    valShield = document.getElementById("val-shield");
    hintAngleStatus = document.getElementById("hint-angle-status");
    hintShieldMass = document.getElementById("hint-shield-mass");
    btnSpeed1x = document.getElementById("btn-speed-1x");
    btnSpeed2x = document.getElementById("btn-speed-2x");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    flightTimeBtns = document.getElementById("flight-time-btns");
    replayControls = document.getElementById("replay-controls");
    nextPlanetId = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
      this.renderGlossary();
    }
    bindEvents() {
      document.getElementById("btn-start").addEventListener("click", () => this.cb.onStartGame());
      this.sliderAngle.addEventListener("input", () => {
        this.cb.onAngleChange(parseFloat(this.sliderAngle.value));
      });
      document.getElementById("btn-angle-dec").addEventListener("click", () => {
        const next = Math.max(
          parseFloat(this.sliderAngle.min),
          Math.round((parseFloat(this.sliderAngle.value) - 0.2) * 10) / 10
        );
        this.sliderAngle.value = String(next);
        this.cb.onAngleChange(next);
      });
      document.getElementById("btn-angle-inc").addEventListener("click", () => {
        const next = Math.min(
          parseFloat(this.sliderAngle.max),
          Math.round((parseFloat(this.sliderAngle.value) + 0.2) * 10) / 10
        );
        this.sliderAngle.value = String(next);
        this.cb.onAngleChange(next);
      });
      this.sliderShield.addEventListener("input", () => {
        this.cb.onShieldChange(parseFloat(this.sliderShield.value));
      });
      document.getElementById("btn-shield-dec").addEventListener("click", () => {
        const next = Math.max(
          parseFloat(this.sliderShield.min),
          Math.round(parseFloat(this.sliderShield.value) - 4)
        );
        this.sliderShield.value = String(next);
        this.cb.onShieldChange(next);
      });
      document.getElementById("btn-shield-inc").addEventListener("click", () => {
        const next = Math.min(
          parseFloat(this.sliderShield.max),
          Math.round(parseFloat(this.sliderShield.value) + 4)
        );
        this.sliderShield.value = String(next);
        this.cb.onShieldChange(next);
      });
      document.getElementById("btn-launch").addEventListener("click", () => this.cb.onLaunch());
      this.btnSpeed1x.addEventListener("click", () => this.cb.onTimeScale(1));
      this.btnSpeed2x.addEventListener("click", () => this.cb.onTimeScale(2));
      this.btnPause.addEventListener("click", () => this.cb.onTogglePause());
      document.getElementById("btn-abort").addEventListener("click", () => this.cb.onAbortToPrep());
      document.getElementById("btn-replay-restart").addEventListener("click", () => this.cb.onStartReplay());
      document.getElementById("btn-replay-done").addEventListener("click", () => this.cb.onFinishReplay());
      document.getElementById("btn-rep-replay").addEventListener("click", () => this.cb.onStartReplay());
      document.getElementById("btn-rep-retry").addEventListener("click", () => this.cb.onRetryMission());
      document.getElementById("btn-rep-next").addEventListener("click", () => {
        if (this.nextPlanetId) this.cb.onNextPlanet(this.nextPlanetId);
      });
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.hideTutorial();
        this.cb.onTutorialComplete();
      });
      document.getElementById("btn-tut-next").addEventListener("click", () => {
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep++;
          this.renderTutorialStep();
        } else {
          this.hideTutorial();
          this.cb.onTutorialComplete();
        }
      });
      document.getElementById("btn-con-ok").addEventListener("click", () => {
        this.hideConcept();
        this.cb.onConceptDismiss();
      });
      document.getElementById("btn-missions").addEventListener("click", () => {
        this.openMissionModal("missions");
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.openMissionModal("glossary");
      });
      document.getElementById("btn-modal-close").addEventListener("click", () => {
        this.missionModal.classList.add("hidden");
      });
      document.getElementById("tab-missions").addEventListener("click", () => {
        this.switchModalTab("missions");
      });
      document.getElementById("tab-glossary").addEventListener("click", () => {
        this.switchModalTab("glossary");
      });
      document.getElementById("btn-replay-tutorial").addEventListener("click", () => {
        this.missionModal.classList.add("hidden");
        this.showTutorial();
      });
      document.getElementById("btn-sandbox-toggle").addEventListener("click", () => {
        this.cb.onToggleSandbox();
      });
    }
    setScreen(isTitle, phase) {
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.prepPanel.classList.toggle("hidden", isTitle || phase !== "prep");
      this.flightHud.classList.toggle("hidden", isTitle || phase !== "flight" && phase !== "replay");
      this.reportModal.classList.toggle("hidden", isTitle || phase !== "report");
      this.flightTimeBtns.classList.toggle("hidden", phase !== "flight");
      this.replayControls.classList.toggle("hidden", phase !== "replay");
    }
    syncPrepUI(planet, angleDeg, shieldMm, totalScore) {
      document.getElementById("hud-planet-name").textContent = planet.name.toUpperCase();
      document.getElementById("hud-planet-speed").textContent = `${planet.entrySpeedKmS.toFixed(1)} km/s`;
      document.getElementById("hud-score").textContent = `SCORE ${totalScore.toLocaleString()}`;
      document.getElementById("prep-mission-title").textContent = `${planet.name} \xB7 ${planet.subtitle}`;
      document.getElementById("prep-mission-brief").textContent = planet.briefing;
      document.getElementById("prep-planet-meta").textContent = `ENTRY ${planet.entrySpeedKmS} km/s \xB7 LIMIT ${planet.maxG} g \xB7 g\u2080 ${planet.surfaceGravity} m/s\xB2`;
      this.sliderAngle.min = String(planet.angleMinDeg);
      this.sliderAngle.max = String(planet.angleMaxDeg);
      this.sliderAngle.value = String(angleDeg);
      this.valAngle.textContent = `${angleDeg.toFixed(1)}\xB0`;
      if (angleDeg > planet.corridorHintMaxDeg) {
        this.hintAngleStatus.textContent = "SHALLOW \xB7 SKIP-OUT RISK";
        this.hintAngleStatus.className = "status-tag status-warn";
      } else if (angleDeg < planet.corridorHintMinDeg) {
        this.hintAngleStatus.textContent = "STEEP \xB7 HIGH HEAT / G";
        this.hintAngleStatus.className = "status-tag status-danger";
      } else {
        this.hintAngleStatus.textContent = "IN TARGET CORRIDOR";
        this.hintAngleStatus.className = "status-tag status-ok";
      }
      this.sliderShield.min = String(planet.shieldMinMm);
      this.sliderShield.max = String(planet.shieldMaxMm);
      this.sliderShield.value = String(shieldMm);
      this.valShield.textContent = `${Math.round(shieldMm)} mm`;
      const totalMass = Math.round(computeTotalMassKg(planet, shieldMm));
      this.hintShieldMass.textContent = `TOTAL MASS: ${totalMass} kg`;
    }
    updateFlightHUD(planet, frame, timeScale, paused) {
      document.getElementById("g-alt").textContent = `${frame.altKm.toFixed(1)} km`;
      document.getElementById("g-vel").textContent = `${frame.speedKmS.toFixed(2)} km/s`;
      document.getElementById("g-load").textContent = `${frame.gLoad.toFixed(1)} g`;
      document.getElementById("g-shield").textContent = `${Math.max(0, Math.round(frame.shieldPct))}%`;
      const tempK = Math.round(frame.surfaceTempK);
      const tempC = Math.round(frame.surfaceTempK - 273.15);
      document.getElementById("g-temp").textContent = `${tempK.toLocaleString()} K`;
      document.getElementById("g-temp-c").textContent = `${tempC.toLocaleString()} \xB0C`;
      const gRatio = Math.min(100, frame.gLoad / planet.maxG * 100);
      const barG = document.getElementById("bar-g");
      barG.style.width = `${gRatio}%`;
      barG.className = `gauge-fill ${gRatio > 80 ? "red" : gRatio > 55 ? "amber" : "cyan"}`;
      const barShield = document.getElementById("bar-shield");
      barShield.style.width = `${Math.max(0, Math.min(100, frame.shieldPct))}%`;
      barShield.className = `gauge-fill ${frame.shieldPct < 22 ? "red" : frame.shieldPct < 50 ? "amber" : "green"}`;
      const mins = Math.floor(frame.t / 60);
      const secs = Math.floor(frame.t % 60);
      document.getElementById("g-met").textContent = `T+ ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      this.btnSpeed1x.classList.toggle("active", !paused && timeScale === 1);
      this.btnSpeed2x.classList.toggle("active", !paused && timeScale === 2);
      this.btnPause.classList.toggle("active", paused);
      this.btnPause.textContent = paused ? "RESUME" : "PAUSE";
    }
    showReport(report, save) {
      const isSuccess = report.outcome === "safe_landing";
      const statusBar = document.getElementById("rep-status-bar");
      statusBar.textContent = isSuccess ? "MISSION SUCCESS \xB7 TELEMETRY VERIFIED" : "ENTRY ANOMALY \xB7 TELEMETRY LOG";
      statusBar.className = `report-status-bar ${isSuccess ? "success" : "fail"}`;
      document.getElementById("rep-title").textContent = report.outcomeTitle;
      document.getElementById("rep-explanation").textContent = report.outcomeExplanation;
      document.getElementById("rep-peak-g").textContent = `${report.peakG.toFixed(1)} g`;
      document.getElementById("rep-peak-temp").textContent = `${Math.round(report.peakTempK).toLocaleString()} K`;
      document.getElementById("rep-peak-flux").textContent = `${report.peakHeatFluxMW.toFixed(1)} MW/m\xB2`;
      document.getElementById("rep-ablated").textContent = `${report.shieldMassAblatedKg.toFixed(1)} kg`;
      document.getElementById("rep-shield-rem").textContent = `${Math.round(report.finalShieldPct)}%`;
      document.getElementById("rep-score").textContent = `+${report.scoreAwarded}`;
      const badgesRow = document.getElementById("rep-badges-row");
      badgesRow.innerHTML = "";
      if (report.badgesEarned.length === 0) {
        badgesRow.innerHTML = '<span class="micro-note">No mastery badges this run\u2014adjust angle or shield and retry!</span>';
      } else {
        for (const bid of report.badgesEarned) {
          const info = BADGES[bid];
          const el = document.createElement("div");
          el.className = "badge-pill";
          el.title = info.description;
          el.textContent = `${info.icon} ${info.name}`;
          badgesRow.appendChild(el);
        }
      }
      const unlockBanner = document.getElementById("rep-unlock-banner");
      const idx = PLANET_ORDER.indexOf(report.planetId);
      const nextId = idx + 1 < PLANET_ORDER.length ? PLANET_ORDER[idx + 1] : null;
      const nextUnlocked = nextId !== null && (save.sandboxUnlockAll || save.completedPlanets.includes(report.planetId) || report.newlyUnlockedPlanet === nextId);
      if (report.newlyUnlockedPlanet) {
        unlockBanner.textContent = `NEW MISSION UNLOCKED: ${PLANETS[report.newlyUnlockedPlanet].name.toUpperCase()} (${PLANETS[report.newlyUnlockedPlanet].entrySpeedKmS} km/s)`;
        unlockBanner.classList.remove("hidden");
      } else {
        unlockBanner.classList.add("hidden");
      }
      const btnNext = document.getElementById("btn-rep-next");
      if (isSuccess && nextId && nextUnlocked) {
        this.nextPlanetId = nextId;
        btnNext.textContent = `NEXT: ${PLANETS[nextId].name.toUpperCase()} \u2192`;
        btnNext.classList.remove("hidden");
      } else {
        this.nextPlanetId = null;
        btnNext.classList.add("hidden");
      }
    }
    renderMissionCards(currentId, save) {
      const grid = document.getElementById("mission-cards-grid");
      grid.innerHTML = "";
      const sandboxBtn = document.getElementById("btn-sandbox-toggle");
      sandboxBtn.textContent = `UNLOCK ALL: ${save.sandboxUnlockAll ? "ON" : "OFF"}`;
      sandboxBtn.classList.toggle("active", save.sandboxUnlockAll);
      PLANET_ORDER.forEach((id, index) => {
        const p = PLANETS[id];
        const unlocked = index === 0 || save.sandboxUnlockAll || save.completedPlanets.includes(PLANET_ORDER[index - 1]) || save.completedPlanets.includes(id);
        const badges = save.badgesByPlanet[id] ?? [];
        const card = document.createElement("button");
        card.type = "button";
        card.className = `mission-card${id === currentId ? " selected" : ""}${unlocked ? "" : " locked"}`;
        card.disabled = !unlocked;
        card.innerHTML = `
        <div class="mission-card-top">
          <span>${p.name}</span>
          <span>${unlocked ? badges.length > 0 ? "\u2605".repeat(badges.length) : "READY" : "LOCKED"}</span>
        </div>
        <div class="mission-card-sub">${p.subtitle} \xB7 ${p.entrySpeedKmS} km/s</div>
        <div class="mission-card-meta">${p.difficulty} \xB7 Max ${p.maxG} g</div>
      `;
        if (unlocked) {
          card.addEventListener("click", () => {
            this.missionModal.classList.add("hidden");
            this.cb.onSelectPlanet(id);
          });
        }
        grid.appendChild(card);
      });
    }
    renderGlossary() {
      const list = document.getElementById("panel-glossary");
      list.innerHTML = "";
      for (const c of Object.values(CONCEPTS)) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <h3>${c.title} \u2014 ${c.tagline}</h3>
        <p>${c.explanation}</p>
        <p style="margin-top:6px;color:#9aeaff;"><strong>Real-World Science:</strong> ${c.realLife}</p>
      `;
        list.appendChild(item);
      }
    }
    showTutorial() {
      this.tutorialStep = 0;
      this.renderTutorialStep();
      this.tutorialModal.classList.remove("hidden");
    }
    hideTutorial() {
      this.tutorialModal.classList.add("hidden");
      document.getElementById("ctrl-angle-block")?.classList.remove("tutorial-pulse");
      document.getElementById("ctrl-shield-block")?.classList.remove("tutorial-pulse");
    }
    isTutorialOpen() {
      return !this.tutorialModal.classList.contains("hidden");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      document.getElementById("tut-step-counter").textContent = `ENGINEERING BRIEFING \xB7 STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
      document.getElementById("tut-title").textContent = step.title;
      document.getElementById("tut-body").textContent = step.body;
      document.getElementById("tut-tip").textContent = `TIP: ${step.tip}`;
      document.getElementById("btn-tut-next").textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "START MISSION" : "NEXT \u2192";
      document.getElementById("ctrl-angle-block")?.classList.toggle("tutorial-pulse", step.highlight === "angle");
      document.getElementById("ctrl-shield-block")?.classList.toggle("tutorial-pulse", step.highlight === "shield");
    }
    showConcept(id) {
      const c = CONCEPTS[id];
      document.getElementById("con-title").textContent = c.title;
      document.getElementById("con-tagline").textContent = c.tagline;
      document.getElementById("con-body").textContent = c.explanation;
      document.getElementById("con-reallife").textContent = `Real-World Science: ${c.realLife}`;
      this.conceptModal.classList.remove("hidden");
    }
    hideConcept() {
      this.conceptModal.classList.add("hidden");
    }
    isConceptOpen() {
      return !this.conceptModal.classList.contains("hidden");
    }
    openMissionModal(tab) {
      this.switchModalTab(tab);
      this.missionModal.classList.remove("hidden");
    }
    closeMissionModal() {
      this.missionModal.classList.add("hidden");
    }
    switchModalTab(tab) {
      const isMissions = tab === "missions";
      document.getElementById("mission-modal-heading").textContent = isMissions ? "PLANETARY MISSIONS" : "AEROTHERMODYNAMICS GLOSSARY";
      document.getElementById("tab-missions").classList.toggle("active", isMissions);
      document.getElementById("tab-glossary").classList.toggle("active", !isMissions);
      document.getElementById("panel-missions").classList.toggle("hidden", !isMissions);
      document.getElementById("panel-glossary").classList.toggle("hidden", isMissions);
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
  };

  // src/main.ts
  var SAVE_KEY = "heatshield_reentry_lab_v1";
  var SIM_BASE_RATE = 14;
  var REPLAY_SPEED_RATIO = 0.35;
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedPlanets: [],
    badgesByPlanet: {},
    bestScoreByPlanet: {},
    seenConcepts: [],
    tutorialCompleted: false,
    sandboxUnlockAll: false,
    totalScore: 0
  };
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
    const obj = raw;
    const validPlanets = new Set(PLANET_ORDER);
    const completedPlanets = Array.isArray(obj.completedPlanets) ? obj.completedPlanets.filter((p) => validPlanets.has(p)) : [];
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...obj,
      completedPlanets,
      badgesByPlanet: obj.badgesByPlanet && typeof obj.badgesByPlanet === "object" ? obj.badgesByPlanet : {},
      bestScoreByPlanet: obj.bestScoreByPlanet && typeof obj.bestScoreByPlanet === "object" ? obj.bestScoreByPlanet : {},
      seenConcepts: Array.isArray(obj.seenConcepts) ? obj.seenConcepts : [],
      tutorialCompleted: Boolean(obj.tutorialCompleted),
      sandboxUnlockAll: Boolean(obj.sandboxUnlockAll),
      totalScore: Number.isFinite(obj.totalScore) ? Number(obj.totalScore) : 0
    };
  }
  var ReentryLabGame = class {
    renderer;
    audio;
    ui;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    phase = "prep";
    planetId = "earth";
    entryAngleDeg = PLANETS.earth.angleDefaultDeg;
    shieldMm = PLANETS.earth.shieldDefaultMm;
    timeScale = 1;
    paused = false;
    sim = null;
    previewPoints = [];
    lastReport = null;
    // Replay state
    replayTimeS = 0;
    replayFrame = null;
    replayTrail = [];
    peakHeatFrame = null;
    peakGFrame = null;
    // Concept pop-up queue
    activeConcept = null;
    chuteSoundPlayed = false;
    titleDemoTime = 0;
    lastRafMs = 0;
    constructor() {
      const canvas = document.getElementById("sim-canvas");
      this.renderer = new ReentryRenderer(canvas);
      this.audio = new LabAudio();
      this.ui = new LabUI({
        onStartGame: () => this.startGame(),
        onSelectPlanet: (id) => this.selectPlanet(id),
        onAngleChange: (deg) => this.setAngle(deg),
        onShieldChange: (mm) => this.setShield(mm),
        onLaunch: () => this.launch(),
        onTimeScale: (scale) => this.setTimeScale(scale),
        onTogglePause: () => this.togglePause(),
        onAbortToPrep: () => this.resetToPrep(),
        onStartReplay: () => this.startReplay(),
        onFinishReplay: () => this.finishReplayToReport(),
        onRetryMission: () => this.resetToPrep(),
        onNextPlanet: (id) => this.selectPlanet(id),
        onToggleMute: () => this.toggleMute(),
        onTutorialComplete: () => this.completeTutorial(),
        onConceptDismiss: () => this.dismissConcept(),
        onToggleSandbox: () => this.toggleSandbox()
      });
      window.addEventListener("resize", () => this.renderer.resize());
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
      this.updatePreview();
      this.syncAllUI();
      this.exposeWindowGame();
    }
    async init() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.save = hydrateSave(loaded);
      this.syncAllUI();
      registerAutoSave(() => this.save, { key: SAVE_KEY, intervalMs: 12e3 });
      await this.audio.init();
      this.ui.updateMuteButton(this.audio.isMuted());
      this.lastRafMs = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    handleKeyDown(e) {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== "playing") return;
      if (e.key === "m" || e.key === "M") {
        this.toggleMute();
      } else if (this.phase === "prep" && (e.key === "ArrowLeft" || e.key === "a" || e.key === "A")) {
        e.preventDefault();
        this.setAngle(Math.round((this.entryAngleDeg - 0.3) * 10) / 10);
      } else if (this.phase === "prep" && (e.key === "ArrowRight" || e.key === "d" || e.key === "D")) {
        e.preventDefault();
        this.setAngle(Math.round((this.entryAngleDeg + 0.3) * 10) / 10);
      } else if (this.phase === "prep" && (e.key === "ArrowUp" || e.key === "w" || e.key === "W")) {
        e.preventDefault();
        this.setShield(Math.round(this.shieldMm + 4));
      } else if (this.phase === "prep" && (e.key === "ArrowDown" || e.key === "s" || e.key === "S")) {
        e.preventDefault();
        this.setShield(Math.round(this.shieldMm - 4));
      } else if (e.key === " " && this.phase === "prep") {
        e.preventDefault();
        this.completeTutorial();
        this.launch();
      } else if (e.key === " " && this.phase === "flight" && !this.activeConcept) {
        e.preventDefault();
        this.togglePause();
      } else if (e.key === "1" && this.phase === "flight") {
        this.setTimeScale(1);
      } else if (e.key === "2" && this.phase === "flight") {
        this.setTimeScale(2);
      } else if ((e.key === "r" || e.key === "R") && (this.phase === "flight" || this.phase === "report")) {
        this.resetToPrep();
      }
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick(740);
      this.screen = "playing";
      this.phase = "prep";
      this.syncAllUI();
      if (!this.save.tutorialCompleted) {
        this.ui.showTutorial();
      }
    }
    selectPlanet(id) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick(640);
      this.planetId = id;
      const p = PLANETS[id];
      this.entryAngleDeg = p.angleDefaultDeg;
      this.shieldMm = p.shieldDefaultMm;
      this.phase = "prep";
      this.screen = "playing";
      this.sim = null;
      this.lastReport = null;
      this.paused = false;
      this.renderer.clearParticles();
      this.audio.updatePlasmaAudio(0, 0, false);
      this.updatePreview();
      this.syncAllUI();
    }
    setAngle(angleDeg) {
      const p = PLANETS[this.planetId];
      this.entryAngleDeg = Math.max(p.angleMinDeg, Math.min(p.angleMaxDeg, angleDeg));
      this.updatePreview();
      this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
    }
    setShield(shieldMm) {
      const p = PLANETS[this.planetId];
      this.shieldMm = Math.max(p.shieldMinMm, Math.min(p.shieldMaxMm, shieldMm));
      this.updatePreview();
      this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
    }
    launch() {
      this.audio.unlockAndStartBgm();
      this.ui.hideTutorial();
      this.ui.closeMissionModal();
      const p = PLANETS[this.planetId];
      this.sim = createFlightSimulation(p, this.entryAngleDeg, this.shieldMm);
      this.phase = "flight";
      this.screen = "playing";
      this.paused = false;
      this.timeScale = 1;
      this.chuteSoundPlayed = false;
      this.renderer.clearParticles();
      this.audio.playLaunch();
      this.syncAllUI();
    }
    setTimeScale(scale) {
      this.timeScale = scale;
      this.paused = false;
      this.audio.playClick(scale === 2 ? 840 : 660);
    }
    togglePause() {
      this.paused = !this.paused;
      this.audio.playClick(540);
      if (this.paused) {
        this.audio.updatePlasmaAudio(0, 0, false);
      }
    }
    resetToPrep() {
      this.audio.playClick(560);
      this.phase = "prep";
      this.screen = "playing";
      this.paused = false;
      this.activeConcept = null;
      this.ui.hideConcept();
      this.renderer.clearParticles();
      this.audio.updatePlasmaAudio(0, 0, false);
      this.updatePreview();
      this.syncAllUI();
    }
    startReplay() {
      if (!this.sim || this.sim.frames.length < 2) return;
      this.audio.playClick(720);
      this.phase = "replay";
      this.screen = "playing";
      this.paused = false;
      this.replayTimeS = 0;
      this.replayTrail = [this.sim.frames[0]];
      this.replayFrame = this.sim.frames[0];
      this.renderer.clearParticles();
      let pHeat = this.sim.frames[0];
      let pG = this.sim.frames[0];
      for (const f of this.sim.frames) {
        if (f.surfaceTempK > pHeat.surfaceTempK) pHeat = f;
        if (f.gLoad > pG.gLoad) pG = f;
      }
      this.peakHeatFrame = pHeat;
      this.peakGFrame = pG;
      this.syncAllUI();
    }
    finishReplayToReport() {
      this.audio.playClick(620);
      this.audio.updatePlasmaAudio(0, 0, false);
      this.phase = "report";
      this.screen = "gameover";
      this.syncAllUI();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteButton(muted);
    }
    completeTutorial() {
      this.save.tutorialCompleted = true;
      void saveState(SAVE_KEY, this.save);
    }
    dismissConcept() {
      this.activeConcept = null;
      this.paused = false;
      this.audio.playClick(720);
    }
    toggleSandbox() {
      this.save.sandboxUnlockAll = !this.save.sandboxUnlockAll;
      this.audio.playClick(700);
      this.ui.renderMissionCards(this.planetId, this.save);
      void saveState(SAVE_KEY, this.save);
    }
    maybeTriggerConcept(id) {
      if (this.activeConcept || this.save.seenConcepts.includes(id)) return;
      this.save.seenConcepts.push(id);
      this.activeConcept = id;
      this.paused = true;
      this.audio.updatePlasmaAudio(0, 0, false);
      this.ui.showConcept(id);
      void saveState(SAVE_KEY, this.save);
    }
    updatePreview() {
      const p = PLANETS[this.planetId];
      const res = predictTrajectoryArc(p, this.entryAngleDeg, this.shieldMm);
      this.previewPoints = res.points;
    }
    syncAllUI() {
      const p = PLANETS[this.planetId];
      this.ui.setScreen(this.screen === "title", this.phase);
      this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
      this.ui.renderMissionCards(this.planetId, this.save);
      if (this.phase === "report" && this.lastReport) {
        this.ui.showReport(this.lastReport, this.save);
      }
    }
    onMissionResolved() {
      if (!this.sim) return;
      this.audio.updatePlasmaAudio(0, 0, false);
      if (this.sim.outcome === "safe_landing") {
        this.audio.playSuccess();
      } else {
        this.audio.playFail();
        if (this.sim.outcome === "burn_up" || this.sim.outcome === "structural_g") {
          const canvas = document.getElementById("sim-canvas");
          this.renderer.spawnBreakupBurst(canvas.clientWidth * 0.55, canvas.clientHeight * 0.55);
        }
        if (this.sim.outcome === "skip_out") {
          if (!this.save.seenConcepts.includes("skip_reentry")) {
            this.save.seenConcepts.push("skip_reentry");
          }
        }
      }
      const report = buildMissionReport(this.sim, this.save.completedPlanets);
      this.lastReport = report;
      if (report.outcome === "safe_landing") {
        if (!this.save.completedPlanets.includes(report.planetId)) {
          this.save.completedPlanets.push(report.planetId);
        }
        const existingBadges = new Set(this.save.badgesByPlanet[report.planetId] ?? []);
        for (const b of report.badgesEarned) existingBadges.add(b);
        this.save.badgesByPlanet[report.planetId] = Array.from(existingBadges);
      }
      const prevBest = this.save.bestScoreByPlanet[report.planetId] ?? 0;
      if (report.scoreAwarded > prevBest) {
        this.save.totalScore += report.scoreAwarded - prevBest;
        this.save.bestScoreByPlanet[report.planetId] = report.scoreAwarded;
      }
      void saveState(SAVE_KEY, this.save);
      this.phase = "report";
      this.screen = "gameover";
      this.syncAllUI();
    }
    step(dtReal) {
      const dt = Math.min(0.05, Math.max(1e-3, dtReal));
      if (this.screen === "title") {
        this.titleDemoTime += dt;
      } else if (this.phase === "flight" && this.sim && !this.paused) {
        const dtSim = dt * SIM_BASE_RATE * this.timeScale;
        const prevChute = this.sim.chuteDeployed;
        stepFlightSimulation(this.sim, dtSim);
        const frame = this.sim.frames[this.sim.frames.length - 1];
        const p = this.sim.planet;
        const gNorm = frame.gLoad / p.maxG;
        this.audio.updatePlasmaAudio(frame.plasmaIntensity, gNorm, !frame.chuteDeployed);
        if (!prevChute && this.sim.chuteDeployed && !this.chuteSoundPlayed) {
          this.chuteSoundPlayed = true;
          this.audio.playChuteDeploy();
        }
        if (gNorm > 0.78 || frame.shieldPct < 20) {
          this.audio.playWarning(gNorm > 0.9 || frame.shieldPct < 10);
        }
        if (frame.plasmaIntensity > 0.28) {
          this.maybeTriggerConcept("bow_shock");
        } else if (frame.shieldPct < 96) {
          this.maybeTriggerConcept("ablation");
        } else if (frame.gLoad > 5.5) {
          this.maybeTriggerConcept("g_force");
        } else if (frame.surfaceTempK > 5800 && frame.radiativeRatio > 0.35) {
          this.maybeTriggerConcept("radiative_heating");
        }
        this.ui.updateFlightHUD(p, frame, this.timeScale, this.paused);
        if (this.sim.outcome !== "pending") {
          this.onMissionResolved();
        }
      } else if (this.phase === "replay" && this.sim && !this.paused) {
        const frames = this.sim.frames;
        const totalT = frames[frames.length - 1].t;
        this.replayTimeS += dt * SIM_BASE_RATE * REPLAY_SPEED_RATIO;
        if (this.replayTimeS >= totalT) {
          this.replayTimeS = totalT;
          this.replayFrame = frames[frames.length - 1];
          this.replayTrail = frames;
          this.audio.updatePlasmaAudio(0, 0, false);
          this.ui.updateFlightHUD(this.sim.planet, this.replayFrame, 1, false);
        } else {
          let idx = 0;
          while (idx < frames.length - 1 && frames[idx + 1].t <= this.replayTimeS) {
            idx++;
          }
          this.replayFrame = frames[idx];
          this.replayTrail = frames.slice(0, idx + 1);
          const gNorm = this.replayFrame.gLoad / this.sim.planet.maxG;
          this.audio.updatePlasmaAudio(
            this.replayFrame.plasmaIntensity * 0.7,
            gNorm * 0.7,
            !this.replayFrame.chuteDeployed
          );
          this.ui.updateFlightHUD(this.sim.planet, this.replayFrame, 1, false);
        }
      }
      this.renderer.render(
        {
          planet: PLANETS[this.planetId],
          phase: this.phase,
          entryAngleDeg: this.entryAngleDeg,
          shieldMm: this.shieldMm,
          sim: this.sim,
          previewPoints: this.previewPoints,
          replayFrame: this.replayFrame,
          replayTrail: this.replayTrail,
          peakHeatFrame: this.peakHeatFrame,
          peakGFrame: this.peakGFrame,
          titleDemoTime: this.titleDemoTime,
          isTitle: this.screen === "title"
        },
        dt
      );
    }
    loop(nowMs) {
      const dt = (nowMs - this.lastRafMs) / 1e3;
      this.lastRafMs = nowMs;
      this.step(dt);
      requestAnimationFrame((t) => this.loop(t));
    }
    exposeWindowGame() {
      const self = this;
      window.game = {
        get state() {
          const p = PLANETS[self.planetId];
          const frame = self.phase === "replay" ? self.replayFrame : self.sim && self.sim.frames.length > 0 ? self.sim.frames[self.sim.frames.length - 1] : null;
          return {
            screen: self.screen,
            phase: self.phase,
            score: self.save.totalScore,
            lives: frame ? Math.max(0, Math.round(frame.shieldPct)) : 100,
            planetId: self.planetId,
            entryAngleDeg: self.entryAngleDeg,
            shieldMm: self.shieldMm,
            timeScale: self.timeScale,
            paused: self.paused,
            outcome: self.sim?.outcome ?? "pending",
            player: {
              altKm: frame ? frame.altKm : p.entryAltKm,
              speedKmS: frame ? frame.speedKmS : p.entrySpeedKmS,
              gLoad: frame ? frame.gLoad : 0,
              shieldPct: frame ? frame.shieldPct : 100,
              surfaceTempK: frame ? frame.surfaceTempK : 260,
              gammaDeg: frame ? frame.gammaDeg : self.entryAngleDeg
            },
            completedCount: self.save.completedPlanets.length,
            tutorialOpen: self.ui.isTutorialOpen(),
            activeConcept: self.activeConcept
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startMission() {
          self.startGame();
        },
        selectPlanet(id) {
          self.selectPlanet(id);
        },
        setConfig(angleDeg, shieldMm) {
          self.setAngle(angleDeg);
          self.setShield(shieldMm);
        },
        launch() {
          self.launch();
        },
        startReplay() {
          self.startReplay();
        },
        resetPrep() {
          self.resetToPrep();
        },
        dismissOverlay() {
          self.ui.hideTutorial();
          self.completeTutorial();
          if (self.activeConcept) {
            self.ui.hideConcept();
            self.dismissConcept();
          }
        }
      };
    }
  };
  var game = new ReentryLabGame();
  void game.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhbmV0cy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIC8vIENvbnRpbnVvdXMgcGxhc21hICYgYXRtb3NwaGVyaWMgcnVtYmxlIG5vZGVzIChjb25uZWN0ZWQgdG8gbWFuYWdlci5zZnhHYWluKVxuICBwcml2YXRlIHBsYXNtYU5vaXNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFzbWFGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFzbWFHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJ1bWJsZU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBydW1ibGVHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RXYXJuaW5nTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC43NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaGVhdHNoaWVsZF9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9vcmJpdGFsX2xhYi5tcDMnLFxuICAgIH0pO1xuICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZVBsYXNtYUxvb3AoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUGxhc21hTG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBzZnhCdXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4QnVzIHx8IHRoaXMucGxhc21hR2FpbikgcmV0dXJuO1xuXG4gICAgLy8gQ3JlYXRlIDItc2Vjb25kIGZpbHRlcmVkIHBpbmstaXNoIG5vaXNlIGJ1ZmZlciBmb3IgcGxhc21hIGhpc3MgJiBhdG1vc3BoZXJpYyByb2FyXG4gICAgY29uc3Qgc2FtcGxlUmF0ZSA9IGN0eC5zYW1wbGVSYXRlO1xuICAgIGNvbnN0IGxlbmd0aCA9IHNhbXBsZVJhdGUgKiAyO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuZ3RoLCBzYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGxldCBiMCA9IDA7XG4gICAgbGV0IGIxID0gMDtcbiAgICBsZXQgYjIgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHdoaXRlID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgICAgYjAgPSAwLjk5NzY1ICogYjAgKyB3aGl0ZSAqIDAuMDk5MDQ2O1xuICAgICAgYjEgPSAwLjk2MyAqIGIxICsgd2hpdGUgKiAwLjI5NjUxNjQ7XG4gICAgICBiMiA9IDAuNTcgKiBiMiArIHdoaXRlICogMS4wNTI2OTEzO1xuICAgICAgZGF0YVtpXSA9IChiMCArIGIxICsgYjIgKyB3aGl0ZSAqIDAuMTg0OCkgKiAwLjE2O1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICBub2lzZS5sb29wID0gdHJ1ZTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDMyMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuMTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDAwMTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4QnVzKTtcbiAgICBub2lzZS5zdGFydCgpO1xuXG4gICAgLy8gTG93IGF0bW9zcGhlcmljIHN0cnVjdHVyYWwgcnVtYmxlIG9zY2lsbGF0b3JcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnZhbHVlID0gNDY7XG5cbiAgICBjb25zdCBydW1ibGVGaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgcnVtYmxlRmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgcnVtYmxlRmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDExNTtcblxuICAgIGNvbnN0IHJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICByR2Fpbi5nYWluLnZhbHVlID0gMC4wMDAxO1xuXG4gICAgb3NjLmNvbm5lY3QocnVtYmxlRmlsdGVyKTtcbiAgICBydW1ibGVGaWx0ZXIuY29ubmVjdChyR2Fpbik7XG4gICAgckdhaW4uY29ubmVjdChzZnhCdXMpO1xuICAgIG9zYy5zdGFydCgpO1xuXG4gICAgdGhpcy5wbGFzbWFOb2lzZSA9IG5vaXNlO1xuICAgIHRoaXMucGxhc21hRmlsdGVyID0gZmlsdGVyO1xuICAgIHRoaXMucGxhc21hR2FpbiA9IGdhaW47XG4gICAgdGhpcy5ydW1ibGVPc2MgPSBvc2M7XG4gICAgdGhpcy5ydW1ibGVHYWluID0gckdhaW47XG4gIH1cblxuICB1cGRhdGVQbGFzbWFBdWRpbyhpbnRlbnNpdHk6IG51bWJlciwgZ0xvYWROb3JtOiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8ICF0aGlzLnBsYXNtYUdhaW4gfHwgIXRoaXMucGxhc21hRmlsdGVyIHx8ICF0aGlzLnJ1bWJsZUdhaW4gfHwgIXRoaXMucnVtYmxlT3NjKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjbGFtcGVkSGVhdCA9IGFjdGl2ZSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDEuNCwgaW50ZW5zaXR5KSkgOiAwO1xuICAgIGNvbnN0IGNsYW1wZWRHID0gYWN0aXZlID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMS4yLCBnTG9hZE5vcm0pKSA6IDA7XG5cbiAgICBjb25zdCB0YXJnZXROb2lzZUdhaW4gPSBjbGFtcGVkSGVhdCA+IDAuMDIgPyBNYXRoLm1pbigwLjQ1LCBjbGFtcGVkSGVhdCAqIDAuMzQpIDogMC4wMDAxO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSAyNjAgKyBjbGFtcGVkSGVhdCAqIDE0NTA7XG4gICAgY29uc3QgdGFyZ2V0UnVtYmxlR2FpbiA9IGNsYW1wZWRHID4gMC4wMyA/IE1hdGgubWluKDAuMjQsIGNsYW1wZWRHICogMC4yKSA6IDAuMDAwMTtcbiAgICBjb25zdCB0YXJnZXRSdW1ibGVIeiA9IDM4ICsgY2xhbXBlZEcgKiAzNDtcblxuICAgIHRoaXMucGxhc21hR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXROb2lzZUdhaW4sIG5vdywgMC4wOCk7XG4gICAgdGhpcy5wbGFzbWFGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxLCBub3csIDAuMDgpO1xuICAgIHRoaXMucnVtYmxlR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRSdW1ibGVHYWluLCBub3csIDAuMDgpO1xuICAgIHRoaXMucnVtYmxlT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0UnVtYmxlSHosIG5vdywgMC4xKTtcbiAgfVxuXG4gIHBsYXlDbGljayhwaXRjaCA9IDY4MCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShwaXRjaCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUocGl0Y2ggKiAxLjI1LCBub3cgKyAwLjA0NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA1NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwbGF5TGF1bmNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMzkyLCA1MjMuMjUsIDY1OS4yNSwgNzgzLjk5XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdDAgKyAwLjI4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVdhcm5pbmcodXJnZW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IGdhcCA9IHVyZ2VudCA/IDM0MCA6IDY1MDtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RXYXJuaW5nTXMgPCBnYXApIHJldHVybjtcbiAgICB0aGlzLmxhc3RXYXJuaW5nTXMgPSBub3dNcztcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUodXJnZW50ID8gOTgwIDogNzYwLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA2NSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMTEpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTIpO1xuICB9XG5cbiAgcGxheUNodXRlRGVwbG95KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODAsIG5vdyArIDAuMjIpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4yNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yOCk7XG4gIH1cblxuICBwbGF5U3VjY2VzcygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpICogMC4wODtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdDAgKyAwLjY1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjcpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUZhaWwoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFszMTAsIDI0MCwgMTY1XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2MDA7XG4gICAgICBjb25zdCB0MCA9IG5vdyArIGkgKiAwLjEzO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0MCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDAuODUsIHQwICsgMC4yNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0MCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5wbGFzbWFOb2lzZT8uc3RvcCgpO1xuICAgICAgdGhpcy5ydW1ibGVPc2M/LnN0b3AoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhbHJlYWR5LXN0b3BwZWQgbm9kZXNcbiAgICB9XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFBsYW5ldENvbmZpZywgUGxhbmV0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBMQU5FVF9PUkRFUjogUGxhbmV0SWRbXSA9IFsnZWFydGgnLCAnbWFycycsICd0aXRhbicsICd2ZW51cycsICdqdXBpdGVyJ107XG5cbmV4cG9ydCBjb25zdCBQTEFORVRTOiBSZWNvcmQ8UGxhbmV0SWQsIFBsYW5ldENvbmZpZz4gPSB7XG4gIGVhcnRoOiB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBzdWJ0aXRsZTogJ0x1bmFyIFJldHVybiBDYXBzdWxlJyxcbiAgICBkaWZmaWN1bHR5OiAnMSBcdTAwQjcgVHJhaW5pbmcnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0d1aWRlIGEgc2FtcGxlLXJldHVybiBjYXBzdWxlIGhvbWUgYXQgMTEuMSBrbS9zLiBFYXJ0aCBoYXMgYSBiYWxhbmNlZCBuaXRyb2dlbi1veHlnZW4gYXRtb3NwaGVyZSB3aXRoIGEgZm9yZ2l2aW5nIGVudHJ5IGNvcnJpZG9yLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdBcG9sbG8gYW5kIE9yaW9uIGNhcHN1bGVzIGVudGVyIEVhcnRoXHUyMDE5cyBhdG1vc3BoZXJlIGFyb3VuZCAxMSBrbS9zXHUyMDE0b3ZlciAzMCB0aW1lcyB0aGUgc3BlZWQgb2Ygc291bmRcdTIwMTRyZWx5aW5nIG9uIGFuIGFibGF0aXZlIGhlYXQgc2hpZWxkLicsXG4gICAgcmFkaXVzS206IDYzNzEsXG4gICAgc3VyZmFjZUdyYXZpdHk6IDkuODEsXG4gICAgcmhvMDogMS4yMjUsXG4gICAgc2NhbGVIZWlnaHRLbTogOC41LFxuICAgIGVudHJ5QWx0S206IDEyMCxcbiAgICBkZXBsb3lBbHRLbTogMTAsXG4gICAgbWF4RGVwbG95U3BlZWRNczogNDIwLFxuICAgIGVudHJ5U3BlZWRLbVM6IDExLjEsXG4gICAgYW5nbGVNaW5EZWc6IC0xNCxcbiAgICBhbmdsZU1heERlZzogLTIsXG4gICAgYW5nbGVEZWZhdWx0RGVnOiAtNi44LFxuICAgIGNvcnJpZG9ySGludE1pbkRlZzogLTguNixcbiAgICBjb3JyaWRvckhpbnRNYXhEZWc6IC01LjQsXG4gICAgc2hpZWxkTWluTW06IDIwLFxuICAgIHNoaWVsZE1heE1tOiAxMjAsXG4gICAgc2hpZWxkRGVmYXVsdE1tOiA1MixcbiAgICBtaW5pbWFsaXN0U2hpZWxkTW06IDQ2LFxuICAgIGJhc2VNYXNzS2c6IDQyMCxcbiAgICBzaGllbGRBcmVhTTI6IDMuMSxcbiAgICBjZDogMS40NSxcbiAgICBsaWZ0VG9EcmFnOiAwLjIyLFxuICAgIG1heEc6IDE0LFxuICAgIGNvbnZlY3RpdmVDb2VmZjogNC44ZS00LFxuICAgIHJhZGlhdGl2ZUNvZWZmOiAwLjE0LFxuICAgIGFibGF0aW9uSGVhdEpQZXJLZzogOS41ZTYsXG4gICAgc2hpZWxkRGVuc2l0eUtnTTM6IDE0NTAsXG4gICAgc3VjY2Vzc0xhYmVsOiAnU2FmZSBPY2VhbiBTcGxhc2hkb3duJyxcbiAgICBzdXJmYWNlQ29sb3I6ICcjMGUzNTVhJyxcbiAgICBzdXJmYWNlRWRnZUNvbG9yOiAnIzNlYzZmZicsXG4gICAgaG9yaXpvbkdsb3c6ICdyZ2JhKDU2LCAyMDAsIDI1NSwgMC40MiknLFxuICAgIGJhbmRzOiBbXG4gICAgICB7IG5hbWU6ICdFWE9TUEhFUkUnLCBtaW5BbHRLbTogOTAsIG1heEFsdEttOiAxMjAsIGNvbG9yOiAncmdiYSg0MiwgMTE4LCAyMjQsIDAuMTQpJywgbGFiZWxDb2xvcjogJyM3NmJhZmYnIH0sXG4gICAgICB7IG5hbWU6ICdNRVNPU1BIRVJFJywgbWluQWx0S206IDUwLCBtYXhBbHRLbTogOTAsIGNvbG9yOiAncmdiYSg1MCwgMTU2LCAyNDUsIDAuMjQpJywgbGFiZWxDb2xvcjogJyM4YWQwZmYnIH0sXG4gICAgICB7IG5hbWU6ICdTVFJBVE9TUEhFUkUnLCBtaW5BbHRLbTogMTgsIG1heEFsdEttOiA1MCwgY29sb3I6ICdyZ2JhKDY2LCAxOTIsIDI1NSwgMC4zNCknLCBsYWJlbENvbG9yOiAnI2FjZTJmZicgfSxcbiAgICAgIHsgbmFtZTogJ0xPV0VSIEFUTU9TUEhFUkUnLCBtaW5BbHRLbTogMCwgbWF4QWx0S206IDE4LCBjb2xvcjogJ3JnYmEoMTEwLCAyMjIsIDI1NSwgMC40OCknLCBsYWJlbENvbG9yOiAnI2Q0ZjRmZicgfSxcbiAgICBdLFxuICB9LFxuXG4gIG1hcnM6IHtcbiAgICBpZDogJ21hcnMnLFxuICAgIG5hbWU6ICdNYXJzJyxcbiAgICBzdWJ0aXRsZTogJ1RoaW4tQWlyIExhbmRlcicsXG4gICAgZGlmZmljdWx0eTogJzIgXHUwMEI3IFByZWNpc2lvbicsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnTWFyc1x1MjAxOXMgYXRtb3NwaGVyZSBpcyAxMDBcdTAwRDcgdGhpbm5lciB0aGFuIEVhcnRoXHUyMDE5cyEgQWltIHRvbyBzaGFsbG93IGFuZCB5b3Ugc2tpcCBpbnRvIHNwYWNlOyBhaW0gdG9vIHN0ZWVwIG9yIGNhcnJ5IHRvbyBtdWNoIHNoaWVsZCBtYXNzIGFuZCB5b3Ugd2lsbCBoaXQgdGhlIGdyb3VuZCB0b28gZmFzdCBmb3IgcGFyYWNodXRlcy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnTkFTQSBjYWxscyBNYXJzIGxhbmRpbmcgdGhlIFx1MjAxQ1NldmVuIE1pbnV0ZXMgb2YgVGVycm9yXHUyMDFEXHUyMDE0dGhlcmUgaXMganVzdCBlbm91Z2ggYWlyIHRvIGhlYXQgdGhlIHNoaWVsZCwgeWV0IGJhcmVseSBlbm91Z2ggdG8gc2xvdyBkb3duIGJlZm9yZSBpbXBhY3QuJyxcbiAgICByYWRpdXNLbTogMzM5MCxcbiAgICBzdXJmYWNlR3Jhdml0eTogMy43MSxcbiAgICByaG8wOiAwLjAyLFxuICAgIHNjYWxlSGVpZ2h0S206IDExLjEsXG4gICAgZW50cnlBbHRLbTogMTI1LFxuICAgIGRlcGxveUFsdEttOiAxMCxcbiAgICBtYXhEZXBsb3lTcGVlZE1zOiA1NjAsXG4gICAgZW50cnlTcGVlZEttUzogNi4wLFxuICAgIGFuZ2xlTWluRGVnOiAtMjIsXG4gICAgYW5nbGVNYXhEZWc6IC01LFxuICAgIGFuZ2xlRGVmYXVsdERlZzogLTEzLjAsXG4gICAgY29ycmlkb3JIaW50TWluRGVnOiAtMTUuNSxcbiAgICBjb3JyaWRvckhpbnRNYXhEZWc6IC0xMC44LFxuICAgIHNoaWVsZE1pbk1tOiAxMCxcbiAgICBzaGllbGRNYXhNbTogODAsXG4gICAgc2hpZWxkRGVmYXVsdE1tOiAyOCxcbiAgICBtaW5pbWFsaXN0U2hpZWxkTW06IDIyLFxuICAgIGJhc2VNYXNzS2c6IDI2MCxcbiAgICBzaGllbGRBcmVhTTI6IDQuOCxcbiAgICBjZDogMS41NSxcbiAgICBsaWZ0VG9EcmFnOiAwLjE2LFxuICAgIG1heEc6IDE2LFxuICAgIGNvbnZlY3RpdmVDb2VmZjogOS4yZS00LFxuICAgIHJhZGlhdGl2ZUNvZWZmOiAwLjA4LFxuICAgIGFibGF0aW9uSGVhdEpQZXJLZzogNS41ZTYsXG4gICAgc2hpZWxkRGVuc2l0eUtnTTM6IDE0NTAsXG4gICAgc3VjY2Vzc0xhYmVsOiAnU2FmZSBDcmF0ZXIgVG91Y2hkb3duJyxcbiAgICBzdXJmYWNlQ29sb3I6ICcjNWMyNjE4JyxcbiAgICBzdXJmYWNlRWRnZUNvbG9yOiAnI2U4Nzg0YScsXG4gICAgaG9yaXpvbkdsb3c6ICdyZ2JhKDI0MCwgMTE4LCA2OCwgMC4zNiknLFxuICAgIGJhbmRzOiBbXG4gICAgICB7IG5hbWU6ICdFWE9TUEhFUkUnLCBtaW5BbHRLbTogOTAsIG1heEFsdEttOiAxMjUsIGNvbG9yOiAncmdiYSgxOTYsIDg2LCA1MiwgMC4xMCknLCBsYWJlbENvbG9yOiAnI2YwOWU3ZScgfSxcbiAgICAgIHsgbmFtZTogJ1VQUEVSIENPXHUyMDgyJywgbWluQWx0S206IDQ1LCBtYXhBbHRLbTogOTAsIGNvbG9yOiAncmdiYSgyMTYsIDEwMiwgNjAsIDAuMTgpJywgbGFiZWxDb2xvcjogJyNmNWIzOTYnIH0sXG4gICAgICB7IG5hbWU6ICdEVVNUIEhBWkUnLCBtaW5BbHRLbTogMTUsIG1heEFsdEttOiA0NSwgY29sb3I6ICdyZ2JhKDIzMiwgMTI0LCA3NiwgMC4yOCknLCBsYWJlbENvbG9yOiAnI2ZmYzhhZCcgfSxcbiAgICAgIHsgbmFtZTogJ0xPV0VSIENBTllPTiBBSVInLCBtaW5BbHRLbTogMCwgbWF4QWx0S206IDE1LCBjb2xvcjogJ3JnYmEoMjQ0LCAxNTIsIDk4LCAwLjQyKScsIGxhYmVsQ29sb3I6ICcjZmZlMGNjJyB9LFxuICAgIF0sXG4gIH0sXG5cbiAgdGl0YW46IHtcbiAgICBpZDogJ3RpdGFuJyxcbiAgICBuYW1lOiAnVGl0YW4nLFxuICAgIHN1YnRpdGxlOiAnTWV0aGFuZSBIYXplIFByb2JlJyxcbiAgICBkaWZmaWN1bHR5OiAnMyBcdTAwQjcgRW5kdXJhbmNlJyxcbiAgICBicmllZmluZzpcbiAgICAgICdTYXR1cm5cdTIwMTlzIGxhcmdlc3QgbW9vbiBoYXMgbG93IGdyYXZpdHkgYW5kIGEgaHVnZSwgcHVmZnkgbml0cm9nZW4tbWV0aGFuZSBhdG1vc3BoZXJlLiBEZWNlbGVyYXRpb24gaXMgbG9uZyBhbmQgZ2VudGxlLCBjcmVhdGluZyBhIHN1c3RhaW5lZCBoZWF0IHNvYWsuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0luIDIwMDUsIHRoZSBIdXlnZW5zIHByb2JlIGRlc2NlbmRlZCBnZW50bHkgdGhyb3VnaCBUaXRhblx1MjAxOXMgdGhpY2sgb3JhbmdlIGhhemUgZm9yIG92ZXIgdHdvIGhvdXJzIGFmdGVyIGEgc21vb3RoIGF0bW9zcGhlcmljIGJyYWtpbmcgcGFzcy4nLFxuICAgIHJhZGl1c0ttOiAyNTc1LFxuICAgIHN1cmZhY2VHcmF2aXR5OiAxLjM1LFxuICAgIHJobzA6IDUuMyxcbiAgICBzY2FsZUhlaWdodEttOiAyMS4wLFxuICAgIGVudHJ5QWx0S206IDM2MCxcbiAgICBkZXBsb3lBbHRLbTogMTE1LFxuICAgIG1heERlcGxveVNwZWVkTXM6IDQyMCxcbiAgICBlbnRyeVNwZWVkS21TOiA2LjUsXG4gICAgYW5nbGVNaW5EZWc6IC0zOCxcbiAgICBhbmdsZU1heERlZzogLTEwLFxuICAgIGFuZ2xlRGVmYXVsdERlZzogLTIzLjUsXG4gICAgY29ycmlkb3JIaW50TWluRGVnOiAtMjcuNSxcbiAgICBjb3JyaWRvckhpbnRNYXhEZWc6IC0xOS41LFxuICAgIHNoaWVsZE1pbk1tOiAxNSxcbiAgICBzaGllbGRNYXhNbTogOTUsXG4gICAgc2hpZWxkRGVmYXVsdE1tOiA0MixcbiAgICBtaW5pbWFsaXN0U2hpZWxkTW06IDM0LFxuICAgIGJhc2VNYXNzS2c6IDMxMCxcbiAgICBzaGllbGRBcmVhTTI6IDMuNCxcbiAgICBjZDogMS41LFxuICAgIGxpZnRUb0RyYWc6IDAuMTYsXG4gICAgbWF4RzogMTUsXG4gICAgY29udmVjdGl2ZUNvZWZmOiA4LjhlLTQsXG4gICAgcmFkaWF0aXZlQ29lZmY6IDAuMTYsXG4gICAgYWJsYXRpb25IZWF0SlBlcktnOiA3LjJlNixcbiAgICBzaGllbGREZW5zaXR5S2dNMzogMTQ1MCxcbiAgICBzdWNjZXNzTGFiZWw6ICdTYWZlIEh5ZHJvY2FyYm9uIExhbmRpbmcnLFxuICAgIHN1cmZhY2VDb2xvcjogJyM0YzM4MTgnLFxuICAgIHN1cmZhY2VFZGdlQ29sb3I6ICcjZjJiODRiJyxcbiAgICBob3Jpem9uR2xvdzogJ3JnYmEoMjQ1LCAxODUsIDcyLCAwLjQpJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBuYW1lOiAnSElHSCBOSVRST0dFTicsIG1pbkFsdEttOiAyNzAsIG1heEFsdEttOiAzNjAsIGNvbG9yOiAncmdiYSgyMTgsIDE0OCwgNDIsIDAuMTIpJywgbGFiZWxDb2xvcjogJyNmNWNjN2EnIH0sXG4gICAgICB7IG5hbWU6ICdERVRBQ0hFRCBIQVpFJywgbWluQWx0S206IDE4MCwgbWF4QWx0S206IDI3MCwgY29sb3I6ICdyZ2JhKDIyOCwgMTYyLCA1MiwgMC4yMiknLCBsYWJlbENvbG9yOiAnI2ZhZDg5MScgfSxcbiAgICAgIHsgbmFtZTogJ1RIT0xJTiBTTU9HJywgbWluQWx0S206IDkwLCBtYXhBbHRLbTogMTgwLCBjb2xvcjogJ3JnYmEoMjQwLCAxNzgsIDY2LCAwLjM0KScsIGxhYmVsQ29sb3I6ICcjZmZlNWFkJyB9LFxuICAgICAgeyBuYW1lOiAnREVOU0UgTUVUSEFORScsIG1pbkFsdEttOiAwLCBtYXhBbHRLbTogOTAsIGNvbG9yOiAncmdiYSgyNDgsIDE5OCwgOTIsIDAuNDgpJywgbGFiZWxDb2xvcjogJyNmZmYwY2MnIH0sXG4gICAgXSxcbiAgfSxcblxuICB2ZW51czoge1xuICAgIGlkOiAndmVudXMnLFxuICAgIG5hbWU6ICdWZW51cycsXG4gICAgc3VidGl0bGU6ICdDcnVzaGluZyBDT1x1MjA4MiBEaXZlcicsXG4gICAgZGlmZmljdWx0eTogJzQgXHUwMEI3IEhpZ2ggSGVhdCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnVmVudXMgd3JhcHMgaXRzZWxmIGluIGEgc3VwZXItZGVuc2UgY2FyYm9uIGRpb3hpZGUgYmxhbmtldC4gRW50ZXJpbmcgYXQgMTEuNSBrbS9zIHByb2R1Y2VzIGZpZXJjZSBicmFraW5nIEctZm9yY2VzIGFuZCBibGlzdGVyaW5nIHJhZGlhdGl2ZSBoZWF0LicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdQaW9uZWVyIFZlbnVzIHByb2JlcyBlbmR1cmVkIGludGVuc2UgaGVhdGluZyBhbmQgaGlnaCBkZWNlbGVyYXRpb24gYmVmb3JlIGRlc2NlbmRpbmcgYmVuZWF0aCBzdWxmdXJpYyBhY2lkIGNsb3VkcyBpbnRvIGNydXNoaW5nIHN1cmZhY2UgcHJlc3N1cmUuJyxcbiAgICByYWRpdXNLbTogNjA1MixcbiAgICBzdXJmYWNlR3Jhdml0eTogOC44NyxcbiAgICByaG8wOiAyOC4wLFxuICAgIHNjYWxlSGVpZ2h0S206IDE1LjksXG4gICAgZW50cnlBbHRLbTogMjYwLFxuICAgIGRlcGxveUFsdEttOiA2OCxcbiAgICBtYXhEZXBsb3lTcGVlZE1zOiA0NDAsXG4gICAgZW50cnlTcGVlZEttUzogMTEuNSxcbiAgICBhbmdsZU1pbkRlZzogLTE2LFxuICAgIGFuZ2xlTWF4RGVnOiAtMyxcbiAgICBhbmdsZURlZmF1bHREZWc6IC04LjIsXG4gICAgY29ycmlkb3JIaW50TWluRGVnOiAtMTAuMixcbiAgICBjb3JyaWRvckhpbnRNYXhEZWc6IC02LjUsXG4gICAgc2hpZWxkTWluTW06IDMwLFxuICAgIHNoaWVsZE1heE1tOiAxNjAsXG4gICAgc2hpZWxkRGVmYXVsdE1tOiA4NixcbiAgICBtaW5pbWFsaXN0U2hpZWxkTW06IDcyLFxuICAgIGJhc2VNYXNzS2c6IDM4MCxcbiAgICBzaGllbGRBcmVhTTI6IDIuNSxcbiAgICBjZDogMS40LFxuICAgIGxpZnRUb0RyYWc6IDAuMTgsXG4gICAgbWF4RzogMjgsXG4gICAgY29udmVjdGl2ZUNvZWZmOiA1LjJlLTQsXG4gICAgcmFkaWF0aXZlQ29lZmY6IDAuNDUsXG4gICAgYWJsYXRpb25IZWF0SlBlcktnOiAxLjA1ZTcsXG4gICAgc2hpZWxkRGVuc2l0eUtnTTM6IDE0NTAsXG4gICAgc3VjY2Vzc0xhYmVsOiAnQ2xvdWQtRGVjayBQcm9iZSBEZXBsb3llZCcsXG4gICAgc3VyZmFjZUNvbG9yOiAnIzU2MzkxNicsXG4gICAgc3VyZmFjZUVkZ2VDb2xvcjogJyNmZmNiNmInLFxuICAgIGhvcml6b25HbG93OiAncmdiYSgyNTUsIDE5NiwgODQsIDAuNDQpJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBuYW1lOiAnRVhPU1BIRVJFJywgbWluQWx0S206IDE5NSwgbWF4QWx0S206IDI2MCwgY29sb3I6ICdyZ2JhKDIzNSwgMTc4LCA2MiwgMC4xNCknLCBsYWJlbENvbG9yOiAnI2ZmZTA5OScgfSxcbiAgICAgIHsgbmFtZTogJ1VQUEVSIEhBWkUnLCBtaW5BbHRLbTogMTMwLCBtYXhBbHRLbTogMTk1LCBjb2xvcjogJ3JnYmEoMjQ1LCAxODgsIDY4LCAwLjI0KScsIGxhYmVsQ29sb3I6ICcjZmZlNmFkJyB9LFxuICAgICAgeyBuYW1lOiAnQUNJRCBDTE9VRCBERUNLJywgbWluQWx0S206IDY1LCBtYXhBbHRLbTogMTMwLCBjb2xvcjogJ3JnYmEoMjU1LCAyMDAsIDgyLCAwLjM2KScsIGxhYmVsQ29sb3I6ICcjZmZlZmMyJyB9LFxuICAgICAgeyBuYW1lOiAnQ1JVU0hJTkcgQ09cdTIwODInLCBtaW5BbHRLbTogMCwgbWF4QWx0S206IDY1LCBjb2xvcjogJ3JnYmEoMjU1LCAxNjgsIDY0LCAwLjUyKScsIGxhYmVsQ29sb3I6ICcjZmZlM2I4JyB9LFxuICAgIF0sXG4gIH0sXG5cbiAganVwaXRlcjoge1xuICAgIGlkOiAnanVwaXRlcicsXG4gICAgbmFtZTogJ0p1cGl0ZXInLFxuICAgIHN1YnRpdGxlOiAnNDcuOCBrbS9zIERlZXAgUHJvYmUnLFxuICAgIGRpZmZpY3VsdHk6ICc1IFx1MDBCNyBFeHRyZW1lJyxcbiAgICBicmllZmluZzpcbiAgICAgICdUaGUgdWx0aW1hdGUgYWVyb3RoZXJtb2R5bmFtaWNzIHRlc3QhIFNsYW0gaW50byBKdXBpdGVyXHUyMDE5cyBoeWRyb2dlbi1oZWxpdW0gc2t5IGF0IDQ3Ljgga20vc1x1MjAxNGVuZHVyaW5nIH4yMzAgZ1x1MjAxOXMgYW5kIGJsYXppbmcgaG90dGVyIHRoYW4gdGhlIFN1blx1MjAxOXMgc3VyZmFjZSBiZWhpbmQgYSB0aGljayBjYXJib24tcGhlbm9saWMgc2hpZWxkLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdJbiAxOTk1LCB0aGUgR2FsaWxlbyBhdG1vc3BoZXJpYyBwcm9iZSBoaXQgSnVwaXRlciBhdCA0Ny44IGttL3MsIHN1cnZpdmVkIH4yMzAgZ1x1MjAxOXMsIGFuZCB2YXBvcml6ZWQgb3ZlciBoYWxmIG9mIGl0cyBjYXJib24tcGhlbm9saWMgaGVhdCBzaGllbGQgaW4gdW5kZXIgdHdvIG1pbnV0ZXMhJyxcbiAgICByYWRpdXNLbTogNjk5MTEsXG4gICAgc3VyZmFjZUdyYXZpdHk6IDI0Ljc5LFxuICAgIHJobzA6IDAuNjUsXG4gICAgc2NhbGVIZWlnaHRLbTogMjcuMCxcbiAgICBlbnRyeUFsdEttOiAzMjAsXG4gICAgZGVwbG95QWx0S206IDYwLFxuICAgIG1heERlcGxveVNwZWVkTXM6IDU2MCxcbiAgICBlbnRyeVNwZWVkS21TOiA0Ny44LFxuICAgIGFuZ2xlTWluRGVnOiAtMTQsXG4gICAgYW5nbGVNYXhEZWc6IC0yLFxuICAgIGFuZ2xlRGVmYXVsdERlZzogLTguNCxcbiAgICBjb3JyaWRvckhpbnRNaW5EZWc6IC05LjMsXG4gICAgY29ycmlkb3JIaW50TWF4RGVnOiAtNy4yLFxuICAgIHNoaWVsZE1pbk1tOiA2MCxcbiAgICBzaGllbGRNYXhNbTogMjIwLFxuICAgIHNoaWVsZERlZmF1bHRNbTogMTY4LFxuICAgIG1pbmltYWxpc3RTaGllbGRNbTogMTQyLFxuICAgIGJhc2VNYXNzS2c6IDIxMCxcbiAgICBzaGllbGRBcmVhTTI6IDEuMjUsXG4gICAgY2Q6IDEuMzgsXG4gICAgbGlmdFRvRHJhZzogMC4xNixcbiAgICBtYXhHOiAyNjUsXG4gICAgY29udmVjdGl2ZUNvZWZmOiAxLjMyZS00LFxuICAgIHJhZGlhdGl2ZUNvZWZmOiAwLjg1LFxuICAgIGFibGF0aW9uSGVhdEpQZXJLZzogMi44NWU3LFxuICAgIHNoaWVsZERlbnNpdHlLZ00zOiAxNDUwLFxuICAgIHN1Y2Nlc3NMYWJlbDogJ0RlZXAgQ2xvdWQgVGVsZW1ldHJ5IExvY2tlZCcsXG4gICAgc3VyZmFjZUNvbG9yOiAnIzU0MzMyMicsXG4gICAgc3VyZmFjZUVkZ2VDb2xvcjogJyNlODliNjgnLFxuICAgIGhvcml6b25HbG93OiAncmdiYSgyNDQsIDE1MiwgOTIsIDAuNDQpJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBuYW1lOiAnVEhFUk1PU1BIRVJFJywgbWluQWx0S206IDI0MCwgbWF4QWx0S206IDMyMCwgY29sb3I6ICdyZ2JhKDE3NiwgMTIyLCAyMzIsIDAuMTQpJywgbGFiZWxDb2xvcjogJyNkNGI0ZmYnIH0sXG4gICAgICB7IG5hbWU6ICdTVFJBVE9TUEhFUkUnLCBtaW5BbHRLbTogMTYwLCBtYXhBbHRLbTogMjQwLCBjb2xvcjogJ3JnYmEoMjI0LCAxMzQsIDkyLCAwLjI0KScsIGxhYmVsQ29sb3I6ICcjZjdjMWEzJyB9LFxuICAgICAgeyBuYW1lOiAnQU1NT05JQSBDTE9VRFMnLCBtaW5BbHRLbTogODAsIG1heEFsdEttOiAxNjAsIGNvbG9yOiAncmdiYSgyMzYsIDE1NiwgMTA0LCAwLjM2KScsIGxhYmVsQ29sb3I6ICcjZmZkN2JkJyB9LFxuICAgICAgeyBuYW1lOiAnREVFUCBIXHUyMDgyIC8gSGUnLCBtaW5BbHRLbTogMCwgbWF4QWx0S206IDgwLCBjb2xvcjogJ3JnYmEoMjA0LCAxMTQsIDcyLCAwLjUwKScsIGxhYmVsQ29sb3I6ICcjZmZkZmM5JyB9LFxuICAgIF0sXG4gIH0sXG59O1xuIiwgImltcG9ydCB7IFBMQU5FVF9PUkRFUiwgUExBTkVUUyB9IGZyb20gJy4vcGxhbmV0cyc7XG5pbXBvcnQge1xuICBCYWRnZUlkLFxuICBNaXNzaW9uT3V0Y29tZSxcbiAgTWlzc2lvblJlcG9ydCxcbiAgUGxhbmV0Q29uZmlnLFxuICBQbGFuZXRJZCxcbiAgVGVsZW1ldHJ5RnJhbWUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEZsaWdodFNpbXVsYXRpb24ge1xuICBwbGFuZXQ6IFBsYW5ldENvbmZpZztcbiAgZW50cnlBbmdsZURlZzogbnVtYmVyO1xuICBpbml0aWFsU2hpZWxkTW06IG51bWJlcjtcbiAgdDogbnVtYmVyOyAvLyBtaXNzaW9uIGVsYXBzZWQgc2Vjb25kc1xuICBhbHRLbTogbnVtYmVyO1xuICB2OiBudW1iZXI7IC8vIG0vc1xuICBnYW1tYTogbnVtYmVyOyAvLyByYWRpYW5zXG4gIHRoZXRhOiBudW1iZXI7IC8vIHJhZGlhbnMgYWxvbmcgbGltYlxuICBzaGllbGRNbTogbnVtYmVyO1xuICBzdXJmYWNlVGVtcEs6IG51bWJlcjtcbiAgaGVhdEZsdXhNVzogbnVtYmVyO1xuICBnTG9hZDogbnVtYmVyO1xuICBwbGFzbWFJbnRlbnNpdHk6IG51bWJlcjtcbiAgcmFkaWF0aXZlUmF0aW86IG51bWJlcjtcbiAgY2h1dGVEZXBsb3llZDogYm9vbGVhbjtcbiAgY2h1dGVUaW1lcjogbnVtYmVyO1xuICBvdXRjb21lOiBNaXNzaW9uT3V0Y29tZTtcbiAgcGVha0c6IG51bWJlcjtcbiAgcGVha1RlbXBLOiBudW1iZXI7XG4gIHBlYWtIZWF0Rmx1eE1XOiBudW1iZXI7XG4gIHBlYWtIZWF0VGltZVM6IG51bWJlcjtcbiAgcGVha0dUaW1lUzogbnVtYmVyO1xuICBmcmFtZXM6IFRlbGVtZXRyeUZyYW1lW107XG4gIGxhc3RSZWNvcmRUOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU2hpZWxkTWFzc0tnKHBsYW5ldDogUGxhbmV0Q29uZmlnLCBzaGllbGRNbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdGhpY2tuZXNzTSA9IE1hdGgubWF4KDAsIHNoaWVsZE1tKSAvIDEwMDA7XG4gIHJldHVybiBwbGFuZXQuc2hpZWxkQXJlYU0yICogdGhpY2tuZXNzTSAqIHBsYW5ldC5zaGllbGREZW5zaXR5S2dNMztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUb3RhbE1hc3NLZyhwbGFuZXQ6IFBsYW5ldENvbmZpZywgc2hpZWxkTW06IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBwbGFuZXQuYmFzZU1hc3NLZyArIGNvbXB1dGVTaGllbGRNYXNzS2cocGxhbmV0LCBzaGllbGRNbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGbGlnaHRTaW11bGF0aW9uKFxuICBwbGFuZXQ6IFBsYW5ldENvbmZpZyxcbiAgZW50cnlBbmdsZURlZzogbnVtYmVyLFxuICBpbml0aWFsU2hpZWxkTW06IG51bWJlcixcbik6IEZsaWdodFNpbXVsYXRpb24ge1xuICBjb25zdCBnYW1tYSA9IChlbnRyeUFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gIGNvbnN0IHNpbTogRmxpZ2h0U2ltdWxhdGlvbiA9IHtcbiAgICBwbGFuZXQsXG4gICAgZW50cnlBbmdsZURlZyxcbiAgICBpbml0aWFsU2hpZWxkTW0sXG4gICAgdDogMCxcbiAgICBhbHRLbTogcGxhbmV0LmVudHJ5QWx0S20sXG4gICAgdjogcGxhbmV0LmVudHJ5U3BlZWRLbVMgKiAxMDAwLFxuICAgIGdhbW1hLFxuICAgIHRoZXRhOiAwLFxuICAgIHNoaWVsZE1tOiBpbml0aWFsU2hpZWxkTW0sXG4gICAgc3VyZmFjZVRlbXBLOiAyNjAsXG4gICAgaGVhdEZsdXhNVzogMCxcbiAgICBnTG9hZDogMCxcbiAgICBwbGFzbWFJbnRlbnNpdHk6IDAsXG4gICAgcmFkaWF0aXZlUmF0aW86IDAsXG4gICAgY2h1dGVEZXBsb3llZDogZmFsc2UsXG4gICAgY2h1dGVUaW1lcjogMCxcbiAgICBvdXRjb21lOiAncGVuZGluZycsXG4gICAgcGVha0c6IDAsXG4gICAgcGVha1RlbXBLOiAyNjAsXG4gICAgcGVha0hlYXRGbHV4TVc6IDAsXG4gICAgcGVha0hlYXRUaW1lUzogMCxcbiAgICBwZWFrR1RpbWVTOiAwLFxuICAgIGZyYW1lczogW10sXG4gICAgbGFzdFJlY29yZFQ6IC0xLFxuICB9O1xuICByZWNvcmRGcmFtZShzaW0pO1xuICByZXR1cm4gc2ltO1xufVxuXG5mdW5jdGlvbiByZWNvcmRGcmFtZShzaW06IEZsaWdodFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgc2ltLmZyYW1lcy5wdXNoKHtcbiAgICB0OiBzaW0udCxcbiAgICBhbHRLbTogc2ltLmFsdEttLFxuICAgIHNwZWVkS21TOiBzaW0udiAvIDEwMDAsXG4gICAgZ2FtbWFEZWc6IChzaW0uZ2FtbWEgKiAxODApIC8gTWF0aC5QSSxcbiAgICB0aGV0YVJhZDogc2ltLnRoZXRhLFxuICAgIGdMb2FkOiBzaW0uZ0xvYWQsXG4gICAgaGVhdEZsdXhNVzogc2ltLmhlYXRGbHV4TVcsXG4gICAgc3VyZmFjZVRlbXBLOiBzaW0uc3VyZmFjZVRlbXBLLFxuICAgIHNoaWVsZE1tOiBzaW0uc2hpZWxkTW0sXG4gICAgc2hpZWxkUGN0OiBzaW0uaW5pdGlhbFNoaWVsZE1tID4gMCA/IChzaW0uc2hpZWxkTW0gLyBzaW0uaW5pdGlhbFNoaWVsZE1tKSAqIDEwMCA6IDAsXG4gICAgcGxhc21hSW50ZW5zaXR5OiBzaW0ucGxhc21hSW50ZW5zaXR5LFxuICAgIHJhZGlhdGl2ZVJhdGlvOiBzaW0ucmFkaWF0aXZlUmF0aW8sXG4gICAgY2h1dGVEZXBsb3llZDogc2ltLmNodXRlRGVwbG95ZWQsXG4gIH0pO1xuICBzaW0ubGFzdFJlY29yZFQgPSBzaW0udDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBGbGlnaHRTaW11bGF0aW9uKHNpbTogRmxpZ2h0U2ltdWxhdGlvbiwgZHRTaW06IG51bWJlcik6IHZvaWQge1xuICBpZiAoc2ltLm91dGNvbWUgIT09ICdwZW5kaW5nJykgcmV0dXJuO1xuXG4gIGNvbnN0IHN1YlN0ZXAgPSAwLjA0O1xuICBsZXQgcmVtYWluaW5nID0gTWF0aC5taW4oZHRTaW0sIDIuMCk7XG4gIHdoaWxlIChyZW1haW5pbmcgPiAxZS02ICYmIHNpbS5vdXRjb21lID09PSAncGVuZGluZycpIHtcbiAgICBjb25zdCBoID0gTWF0aC5taW4oc3ViU3RlcCwgcmVtYWluaW5nKTtcbiAgICBpbnRlZ3JhdGVTdWJTdGVwKHNpbSwgaCk7XG4gICAgcmVtYWluaW5nIC09IGg7XG4gIH1cblxuICBpZiAoc2ltLnQgLSBzaW0ubGFzdFJlY29yZFQgPj0gMC4yNSB8fCBzaW0ub3V0Y29tZSAhPT0gJ3BlbmRpbmcnKSB7XG4gICAgcmVjb3JkRnJhbWUoc2ltKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBpbnRlZ3JhdGVTdWJTdGVwKHNpbTogRmxpZ2h0U2ltdWxhdGlvbiwgZHQ6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBwID0gc2ltLnBsYW5ldDtcbiAgY29uc3QgclBsYW5ldE0gPSBwLnJhZGl1c0ttICogMTAwMDtcbiAgY29uc3QgciA9IHJQbGFuZXRNICsgc2ltLmFsdEttICogMTAwMDtcblxuICBpZiAoc2ltLmNodXRlRGVwbG95ZWQpIHtcbiAgICBzaW0uY2h1dGVUaW1lciArPSBkdDtcbiAgICBzaW0udCArPSBkdDtcbiAgICAvLyBHZW50bGUgcGFyYWNodXRlIGRlc2NlbnQgdG93YXJkIHNhZmUgc3BsYXNoZG93bi9sYW5kaW5nXG4gICAgc2ltLnYgPSBNYXRoLm1heCgxOCwgc2ltLnYgKiBNYXRoLmV4cCgtMC41NSAqIGR0KSk7XG4gICAgc2ltLmdhbW1hICs9ICgoLU1hdGguUEkgKiAwLjQ4KSAtIHNpbS5nYW1tYSkgKiBNYXRoLm1pbigxLCBkdCAqIDEuNCk7XG4gICAgc2ltLmFsdEttID0gTWF0aC5tYXgoMCwgc2ltLmFsdEttIC0gKHNpbS52ICogZHQpIC8gMTAwMCk7XG4gICAgc2ltLnRoZXRhICs9IChzaW0udiAqIE1hdGguY29zKHNpbS5nYW1tYSkgKiBkdCkgLyByO1xuICAgIHNpbS5nTG9hZCA9IE1hdGgubWF4KDEuMCwgc2ltLmdMb2FkICogTWF0aC5leHAoLTEuNSAqIGR0KSk7XG4gICAgc2ltLmhlYXRGbHV4TVcgKj0gTWF0aC5leHAoLTIuMiAqIGR0KTtcbiAgICBzaW0uc3VyZmFjZVRlbXBLID0gMjgwICsgKHNpbS5zdXJmYWNlVGVtcEsgLSAyODApICogTWF0aC5leHAoLTEuMiAqIGR0KTtcbiAgICBzaW0ucGxhc21hSW50ZW5zaXR5ICo9IE1hdGguZXhwKC0zLjAgKiBkdCk7XG4gICAgaWYgKHNpbS5jaHV0ZVRpbWVyID49IDguMCB8fCBzaW0uYWx0S20gPD0gcC5kZXBsb3lBbHRLbSAqIDAuNDUpIHtcbiAgICAgIHNpbS5vdXRjb21lID0gJ3NhZmVfbGFuZGluZyc7XG4gICAgfVxuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHJobyA9IHAucmhvMCAqIE1hdGguZXhwKC1NYXRoLm1heCgwLCBzaW0uYWx0S20pIC8gcC5zY2FsZUhlaWdodEttKTtcbiAgY29uc3QgY3VycmVudE1hc3MgPSBjb21wdXRlVG90YWxNYXNzS2cocCwgc2ltLnNoaWVsZE1tKTtcbiAgY29uc3QgcUR5biA9IDAuNSAqIHJobyAqIHNpbS52ICogc2ltLnY7XG4gIGNvbnN0IGRyYWdBY2NlbCA9IChxRHluICogcC5jZCAqIHAuc2hpZWxkQXJlYU0yKSAvIGN1cnJlbnRNYXNzO1xuICBjb25zdCBsaWZ0QWNjZWwgPSBkcmFnQWNjZWwgKiBwLmxpZnRUb0RyYWc7XG4gIGNvbnN0IGdMb2NhbCA9IHAuc3VyZmFjZUdyYXZpdHkgKiBNYXRoLnBvdyhyUGxhbmV0TSAvIHIsIDIpO1xuXG4gIC8vIENvbnZlY3RpdmUgKFN1dHRvbi1HcmF2ZXMpICsgUmFkaWF0aXZlIGhlYXRpbmcgaW4gTVcvbV4yXG4gIGNvbnN0IHFDb252TVcgPSAocC5jb252ZWN0aXZlQ29lZmYgKiBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgcmhvKSkgKiBNYXRoLnBvdyhzaW0udiwgMykpIC8gMWU2O1xuICBjb25zdCB2Tm9ybSA9IHNpbS52IC8gMTAwMDA7XG4gIGNvbnN0IHFSYWRNVyA9XG4gICAgcC5yYWRpYXRpdmVDb2VmZiAqXG4gICAgTWF0aC5wb3coTWF0aC5tYXgoMCwgcmhvKSAqIDEyMCwgMC42MikgKlxuICAgIE1hdGgucG93KHZOb3JtLCA0LjIpICpcbiAgICAyLjY7XG4gIGNvbnN0IHRvdGFsSGVhdEZsdXhNVyA9IHFDb252TVcgKyBxUmFkTVc7XG5cbiAgY29uc3QgdGFyZ2V0VGVtcEsgPSAyNjAgKyAyMDUwICogTWF0aC5wb3coTWF0aC5tYXgoMCwgdG90YWxIZWF0Rmx1eE1XKSwgMC4yOTUpO1xuICBjb25zdCB0ZW1wQWxwaGEgPSBNYXRoLm1pbigxLCBkdCAqIDEuOCk7XG4gIHNpbS5zdXJmYWNlVGVtcEsgKz0gKHRhcmdldFRlbXBLIC0gc2ltLnN1cmZhY2VUZW1wSykgKiB0ZW1wQWxwaGE7XG4gIHNpbS5oZWF0Rmx1eE1XID0gdG90YWxIZWF0Rmx1eE1XO1xuICBzaW0uZ0xvYWQgPSBkcmFnQWNjZWwgLyA5LjgxO1xuXG4gIC8vIFZpc3VhbCBwbGFzbWEgaW50ZW5zaXR5ICgwLi4xLjUpIGFuZCByYWRpYXRpdmUgY29sb3Igc2hpZnQgKDAuLjEpXG4gIGNvbnN0IGZsdXhTY2FsZSA9IHAuaWQgPT09ICdqdXBpdGVyJyA/IDk1IDogcC5pZCA9PT0gJ3ZlbnVzJyA/IDE4IDogNi41O1xuICBzaW0ucGxhc21hSW50ZW5zaXR5ID0gTWF0aC5taW4oMS42LCBNYXRoLnBvdyh0b3RhbEhlYXRGbHV4TVcgLyBmbHV4U2NhbGUsIDAuNjUpKTtcbiAgc2ltLnJhZGlhdGl2ZVJhdGlvID1cbiAgICB0b3RhbEhlYXRGbHV4TVcgPiAwLjIgPyBNYXRoLm1pbigxLCBxUmFkTVcgLyAodG90YWxIZWF0Rmx1eE1XICsgMC4wMDEpKSA6IDA7XG5cbiAgLy8gQWJsYXRpb24gKHJlY2Vzc2lvbiBvZiBjYXJib24tcGhlbm9saWMgaGVhdCBzaGllbGQpXG4gIGNvbnN0IGFibGF0aW9uVGhyZXNob2xkTVcgPSAwLjM7XG4gIGlmICh0b3RhbEhlYXRGbHV4TVcgPiBhYmxhdGlvblRocmVzaG9sZE1XKSB7XG4gICAgY29uc3QgbmV0Rmx1eFcgPSAodG90YWxIZWF0Rmx1eE1XIC0gYWJsYXRpb25UaHJlc2hvbGRNVykgKiAxZTY7XG4gICAgY29uc3QgbWFzc0xvc3NSYXRlID0gbmV0Rmx1eFcgLyBwLmFibGF0aW9uSGVhdEpQZXJLZzsgLy8ga2cvKG1eMipzKVxuICAgIGNvbnN0IHJlY2Vzc2lvbk1tUyA9IChtYXNzTG9zc1JhdGUgLyBwLnNoaWVsZERlbnNpdHlLZ00zKSAqIDEwMDA7XG4gICAgc2ltLnNoaWVsZE1tID0gTWF0aC5tYXgoMCwgc2ltLnNoaWVsZE1tIC0gcmVjZXNzaW9uTW1TICogZHQpO1xuICB9XG5cbiAgLy8gVHJhY2sgcGVha3NcbiAgaWYgKHNpbS5nTG9hZCA+IHNpbS5wZWFrRykge1xuICAgIHNpbS5wZWFrRyA9IHNpbS5nTG9hZDtcbiAgICBzaW0ucGVha0dUaW1lUyA9IHNpbS50O1xuICB9XG4gIGlmIChzaW0uc3VyZmFjZVRlbXBLID4gc2ltLnBlYWtUZW1wSykge1xuICAgIHNpbS5wZWFrVGVtcEsgPSBzaW0uc3VyZmFjZVRlbXBLO1xuICB9XG4gIGlmICh0b3RhbEhlYXRGbHV4TVcgPiBzaW0ucGVha0hlYXRGbHV4TVcpIHtcbiAgICBzaW0ucGVha0hlYXRGbHV4TVcgPSB0b3RhbEhlYXRGbHV4TVc7XG4gICAgc2ltLnBlYWtIZWF0VGltZVMgPSBzaW0udDtcbiAgfVxuXG4gIC8vIFBsYW5hciBjdXJ2ZWQtcGxhbmV0IGVxdWF0aW9ucyBvZiBtb3Rpb25cbiAgY29uc3QgZHYgPSAoLWRyYWdBY2NlbCAtIGdMb2NhbCAqIE1hdGguc2luKHNpbS5nYW1tYSkpICogZHQ7XG4gIGNvbnN0IGRnYW1tYSA9XG4gICAgKChsaWZ0QWNjZWwgKyAoc2ltLnYgKiBzaW0udiAvIHIgLSBnTG9jYWwpICogTWF0aC5jb3Moc2ltLmdhbW1hKSkgL1xuICAgICAgTWF0aC5tYXgoc2ltLnYsIDI1KSkgKlxuICAgIGR0O1xuICBjb25zdCBkciA9IHNpbS52ICogTWF0aC5zaW4oc2ltLmdhbW1hKSAqIGR0O1xuICBjb25zdCBkdGhldGEgPSAoc2ltLnYgKiBNYXRoLmNvcyhzaW0uZ2FtbWEpICogZHQpIC8gcjtcblxuICBzaW0udiA9IE1hdGgubWF4KDE1LCBzaW0udiArIGR2KTtcbiAgc2ltLmdhbW1hID0gTWF0aC5tYXgoLU1hdGguUEkgKiAwLjQ5LCBNYXRoLm1pbihNYXRoLlBJICogMC40NSwgc2ltLmdhbW1hICsgZGdhbW1hKSk7XG4gIHNpbS5hbHRLbSA9IE1hdGgubWF4KDAsIHNpbS5hbHRLbSArIGRyIC8gMTAwMCk7XG4gIHNpbS50aGV0YSArPSBkdGhldGE7XG4gIHNpbS50ICs9IGR0O1xuXG4gIC8vIE91dGNvbWUgY2hlY2tzXG4gIGlmIChzaW0uc2hpZWxkTW0gPD0gMC4wMDEpIHtcbiAgICBzaW0uc2hpZWxkTW0gPSAwO1xuICAgIHNpbS5vdXRjb21lID0gJ2J1cm5fdXAnO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChzaW0uZ0xvYWQgPiBwLm1heEcpIHtcbiAgICBzaW0ub3V0Y29tZSA9ICdzdHJ1Y3R1cmFsX2cnO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChzaW0udCA+IDUgJiYgc2ltLmdhbW1hID4gMC4wMSAmJiBzaW0uYWx0S20gPiBwLmVudHJ5QWx0S20gKyA2KSB7XG4gICAgc2ltLm91dGNvbWUgPSAnc2tpcF9vdXQnO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChzaW0uYWx0S20gPD0gcC5kZXBsb3lBbHRLbSkge1xuICAgIGlmIChzaW0udiA8PSBwLm1heERlcGxveVNwZWVkTXMpIHtcbiAgICAgIHNpbS5jaHV0ZURlcGxveWVkID0gdHJ1ZTtcbiAgICAgIHNpbS5jaHV0ZVRpbWVyID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgc2ltLm91dGNvbWUgPSAnaW1wYWN0X2Zhc3QnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBlbHNlIGlmIChcbiAgICBzaW0udCA+IDIwICYmXG4gICAgc2ltLnYgPD0gcC5tYXhEZXBsb3lTcGVlZE1zICogMC45ICYmXG4gICAgc2ltLmFsdEttIDw9IHAuZW50cnlBbHRLbSAqIDAuNTggJiZcbiAgICBzaW0uZ2FtbWEgPCAtMC4wNVxuICApIHtcbiAgICAvLyBIeXBlcnNvbmljIGJyYWtpbmcgY29tcGxldGUgXHUyMDE0IGRlcGxveSBkcm9ndWUgJiBtYWluIHBhcmFjaHV0ZSBjbGVhbmx5XG4gICAgc2ltLmNodXRlRGVwbG95ZWQgPSB0cnVlO1xuICAgIHNpbS5jaHV0ZVRpbWVyID0gMDtcbiAgfVxuXG4gIC8vIEZhaWxzYWZlIG1heCBmbGlnaHQgdGltZSAoaW4gY2FzZSBvZiB1bHRyYS1zbG93IGhpZ2gtYWx0aXR1ZGUgbG9mdGluZylcbiAgaWYgKHNpbS50ID4gNjUwKSB7XG4gICAgaWYgKHNpbS5nYW1tYSA+PSAwICYmIHNpbS5hbHRLbSA+IHAuZW50cnlBbHRLbSAqIDAuNzUpIHtcbiAgICAgIHNpbS5vdXRjb21lID0gJ3NraXBfb3V0JztcbiAgICB9IGVsc2Uge1xuICAgICAgc2ltLmNodXRlRGVwbG95ZWQgPSB0cnVlO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIFByZXZpZXdQb2ludCB7XG4gIGFsdEttOiBudW1iZXI7XG4gIHRoZXRhUmFkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwcmVkaWN0VHJhamVjdG9yeUFyYyhcbiAgcGxhbmV0OiBQbGFuZXRDb25maWcsXG4gIGVudHJ5QW5nbGVEZWc6IG51bWJlcixcbiAgc2hpZWxkTW06IG51bWJlcixcbik6IHsgcG9pbnRzOiBQcmV2aWV3UG9pbnRbXTsgb3V0Y29tZTogTWlzc2lvbk91dGNvbWUgfSB7XG4gIGNvbnN0IHNpbSA9IGNyZWF0ZUZsaWdodFNpbXVsYXRpb24ocGxhbmV0LCBlbnRyeUFuZ2xlRGVnLCBzaGllbGRNbSk7XG4gIGNvbnN0IHBvaW50czogUHJldmlld1BvaW50W10gPSBbeyBhbHRLbTogc2ltLmFsdEttLCB0aGV0YVJhZDogc2ltLnRoZXRhIH1dO1xuICBsZXQgc3RlcHMgPSAwO1xuICB3aGlsZSAoc2ltLm91dGNvbWUgPT09ICdwZW5kaW5nJyAmJiBzdGVwcyA8IDQyMCkge1xuICAgIHN0ZXBGbGlnaHRTaW11bGF0aW9uKHNpbSwgMC44KTtcbiAgICBwb2ludHMucHVzaCh7IGFsdEttOiBzaW0uYWx0S20sIHRoZXRhUmFkOiBzaW0udGhldGEgfSk7XG4gICAgc3RlcHMrKztcbiAgfVxuICByZXR1cm4geyBwb2ludHMsIG91dGNvbWU6IHNpbS5vdXRjb21lIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZE1pc3Npb25SZXBvcnQoXG4gIHNpbTogRmxpZ2h0U2ltdWxhdGlvbixcbiAgYWxyZWFkeUNvbXBsZXRlZDogUGxhbmV0SWRbXSxcbik6IE1pc3Npb25SZXBvcnQge1xuICBjb25zdCBwID0gc2ltLnBsYW5ldDtcbiAgY29uc3QgZmluYWxTaGllbGRQY3QgPVxuICAgIHNpbS5pbml0aWFsU2hpZWxkTW0gPiAwID8gKHNpbS5zaGllbGRNbSAvIHNpbS5pbml0aWFsU2hpZWxkTW0pICogMTAwIDogMDtcbiAgY29uc3QgYWJsYXRlZE1tID0gTWF0aC5tYXgoMCwgc2ltLmluaXRpYWxTaGllbGRNbSAtIHNpbS5zaGllbGRNbSk7XG4gIGNvbnN0IHNoaWVsZE1hc3NBYmxhdGVkS2cgPSBjb21wdXRlU2hpZWxkTWFzc0tnKHAsIGFibGF0ZWRNbSk7XG5cbiAgbGV0IG91dGNvbWVUaXRsZSA9ICcnO1xuICBsZXQgb3V0Y29tZUV4cGxhbmF0aW9uID0gJyc7XG5cbiAgc3dpdGNoIChzaW0ub3V0Y29tZSkge1xuICAgIGNhc2UgJ3NhZmVfbGFuZGluZyc6XG4gICAgICBvdXRjb21lVGl0bGUgPSBwLnN1Y2Nlc3NMYWJlbDtcbiAgICAgIG91dGNvbWVFeHBsYW5hdGlvbiA9IGBOb21pbmFsIGF0bW9zcGhlcmljIGVudHJ5ISBZb3VyIHByb2JlIGJyYWtlZCBzYWZlbHkgdGhyb3VnaCAke3AubmFtZX1cdTIwMTlzIHNreSB3aXRoICR7ZmluYWxTaGllbGRQY3QudG9GaXhlZCgwKX0lIGhlYXQgc2hpZWxkIHJlbWFpbmluZy5gO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnc2tpcF9vdXQnOlxuICAgICAgb3V0Y29tZVRpdGxlID0gJ1NraXAtT3V0IEludG8gU3BhY2UnO1xuICAgICAgb3V0Y29tZUV4cGxhbmF0aW9uID0gYFlvdXIgZW50cnkgYW5nbGUgKCR7c2ltLmVudHJ5QW5nbGVEZWcudG9GaXhlZCgxKX1cdTAwQjApIHdhcyB0b28gc2hhbGxvdy4gVXBwZXItYXRtb3NwaGVyZSBsaWZ0IGFuZCBwbGFuZXRhcnkgY3VydmF0dXJlIGJvdW5jZWQgdGhlIHByb2JlIGJhY2sgaW50byBzcGFjZS4gVHJ5IGEgc3RlZXBlciAobW9yZSBuZWdhdGl2ZSkgYW5nbGUhYDtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2J1cm5fdXAnOlxuICAgICAgb3V0Y29tZVRpdGxlID0gJ0hlYXQtU2hpZWxkIEJ1cm4tVGhyb3VnaCc7XG4gICAgICBvdXRjb21lRXhwbGFuYXRpb24gPSBgVGhlIGNhcmJvbi1waGVub2xpYyBzaGllbGQgYWJsYXRlZCBjb21wbGV0ZWx5IGF0ICR7c2ltLmFsdEttLnRvRml4ZWQoMSl9IGttIGFsdGl0dWRlLiBJbmNyZWFzZSBzaGllbGQgdGhpY2tuZXNzIG9yIHVzZSBhIHNoYWxsb3dlciBhbmdsZSB0byByZWR1Y2UgcGVhayBoZWF0IGZsdXghYDtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3N0cnVjdHVyYWxfZyc6XG4gICAgICBvdXRjb21lVGl0bGUgPSAnU3RydWN0dXJhbCBHLUxvYWQgRmFpbHVyZSc7XG4gICAgICBvdXRjb21lRXhwbGFuYXRpb24gPSBgRGVjZWxlcmF0aW9uIHNwaWtlZCB0byAke3NpbS5wZWFrRy50b0ZpeGVkKDEpfSBnIChsaW1pdDogJHtwLm1heEd9IGcpLiBEaXZpbmcgdG9vIHN0ZWVwbHkgaW50byBkZW5zZSBhaXIgc2xhbW1lZCB0aGUgYnJha2VzIHRvbyBoYXJkXHUyMDE0dHJ5IGEgc2hhbGxvd2VyIGVudHJ5IGFuZ2xlIWA7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdpbXBhY3RfZmFzdCc6XG4gICAgICBvdXRjb21lVGl0bGUgPSAnVG9vIEZhc3QgZm9yIFBhcmFjaHV0ZSc7XG4gICAgICBvdXRjb21lRXhwbGFuYXRpb24gPSBgVGhlIHByb2JlIHJlYWNoZWQgJHtwLmRlcGxveUFsdEttfSBrbSBhbHRpdHVkZSBzdGlsbCBtb3ZpbmcgYXQgJHsoc2ltLnYgLyAxMDAwKS50b0ZpeGVkKDIpfSBrbS9zISBPbiAke3AubmFtZX0sIHRyeSBhIHNoYWxsb3dlciBjb3JyaWRvciBmb3IgbG9uZ2VyIGFpciBicmFraW5nIG9yIHRyaW0gZXhjZXNzIGhlYXQtc2hpZWxkIG1hc3MuYDtcbiAgICAgIGJyZWFrO1xuICAgIGRlZmF1bHQ6XG4gICAgICBvdXRjb21lVGl0bGUgPSAnVGVsZW1ldHJ5IEluY29tcGxldGUnO1xuICAgICAgb3V0Y29tZUV4cGxhbmF0aW9uID0gJ1NpbXVsYXRpb24gZW5kZWQgYmVmb3JlIG1pc3Npb24gcmVzb2x1dGlvbi4nO1xuICAgICAgYnJlYWs7XG4gIH1cblxuICBjb25zdCBiYWRnZXNFYXJuZWQ6IEJhZGdlSWRbXSA9IFtdO1xuICBsZXQgc2NvcmVBd2FyZGVkID0gMDtcbiAgbGV0IG5ld2x5VW5sb2NrZWRQbGFuZXQ6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG5cbiAgaWYgKHNpbS5vdXRjb21lID09PSAnc2FmZV9sYW5kaW5nJykge1xuICAgIGJhZGdlc0Vhcm5lZC5wdXNoKCdtaXNzaW9uX2NsZWFyZWQnKTtcbiAgICBzY29yZUF3YXJkZWQgKz0gNTAwO1xuXG4gICAgaWYgKHNpbS5wZWFrRyA8PSBwLm1heEcgKiAwLjcyKSB7XG4gICAgICBiYWRnZXNFYXJuZWQucHVzaCgnY29ycmlkb3JfYWNlJyk7XG4gICAgICBzY29yZUF3YXJkZWQgKz0gMjUwO1xuICAgIH1cbiAgICBpZiAoZmluYWxTaGllbGRQY3QgPj0gMjUpIHtcbiAgICAgIGJhZGdlc0Vhcm5lZC5wdXNoKCd0aGVybWFsX3N1cnZpdm9yJyk7XG4gICAgICBzY29yZUF3YXJkZWQgKz0gMjUwO1xuICAgIH1cbiAgICBpZiAoc2ltLmluaXRpYWxTaGllbGRNbSA8PSBwLm1pbmltYWxpc3RTaGllbGRNbSkge1xuICAgICAgYmFkZ2VzRWFybmVkLnB1c2goJ21pbmltYWxpc3Rfc2hpZWxkJyk7XG4gICAgICBzY29yZUF3YXJkZWQgKz0gMzAwO1xuICAgIH1cblxuICAgIC8vIEJvbnVzIGZvciBlZmZpY2llbmN5ICYgcGxhbmV0IGRpZmZpY3VsdHlcbiAgICBjb25zdCBpZHggPSBQTEFORVRfT1JERVIuaW5kZXhPZihwLmlkKTtcbiAgICBzY29yZUF3YXJkZWQgKz0gaWR4ICogMjAwICsgTWF0aC5yb3VuZChmaW5hbFNoaWVsZFBjdCAqIDIpO1xuXG4gICAgaWYgKCFhbHJlYWR5Q29tcGxldGVkLmluY2x1ZGVzKHAuaWQpKSB7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gaWR4ICsgMTtcbiAgICAgIGlmIChuZXh0SWR4IDwgUExBTkVUX09SREVSLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBuZXh0SWQgPSBQTEFORVRfT1JERVJbbmV4dElkeF07XG4gICAgICAgIGlmICghYWxyZWFkeUNvbXBsZXRlZC5pbmNsdWRlcyhuZXh0SWQpKSB7XG4gICAgICAgICAgbmV3bHlVbmxvY2tlZFBsYW5ldCA9IG5leHRJZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBTbWFsbCB0ZWxlbWV0cnkgc2NpZW5jZSBjcmVkaXQgZXZlbiBvbiBmYWlsZWQgdGVzdHMgc28gc3R1ZGVudHMgZmVlbCBlbmNvdXJhZ2VkIHRvIGl0ZXJhdGUhXG4gICAgc2NvcmVBd2FyZGVkID0gNTA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHBsYW5ldElkOiBwLmlkLFxuICAgIG91dGNvbWU6IHNpbS5vdXRjb21lLFxuICAgIG91dGNvbWVUaXRsZSxcbiAgICBvdXRjb21lRXhwbGFuYXRpb24sXG4gICAgZW50cnlBbmdsZURlZzogc2ltLmVudHJ5QW5nbGVEZWcsXG4gICAgaW5pdGlhbFNoaWVsZE1tOiBzaW0uaW5pdGlhbFNoaWVsZE1tLFxuICAgIGZpbmFsU2hpZWxkTW06IHNpbS5zaGllbGRNbSxcbiAgICBmaW5hbFNoaWVsZFBjdCxcbiAgICBzaGllbGRNYXNzQWJsYXRlZEtnLFxuICAgIHBlYWtHOiBzaW0ucGVha0csXG4gICAgcGVha1RlbXBLOiBzaW0ucGVha1RlbXBLLFxuICAgIHBlYWtIZWF0Rmx1eE1XOiBzaW0ucGVha0hlYXRGbHV4TVcsXG4gICAgcGVha0hlYXRUaW1lUzogc2ltLnBlYWtIZWF0VGltZVMsXG4gICAgcGVha0dUaW1lUzogc2ltLnBlYWtHVGltZVMsXG4gICAgZmxpZ2h0RHVyYXRpb25TOiBzaW0udCxcbiAgICBiYWRnZXNFYXJuZWQsXG4gICAgc2NvcmVBd2FyZGVkLFxuICAgIG5ld2x5VW5sb2NrZWRQbGFuZXQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQbGFuZXQoaWQ6IFBsYW5ldElkKTogUGxhbmV0Q29uZmlnIHtcbiAgcmV0dXJuIFBMQU5FVFNbaWRdO1xufVxuIiwgImltcG9ydCB7IEZsaWdodFNpbXVsYXRpb24sIFByZXZpZXdQb2ludCB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgeyBQbGFuZXRDb25maWcsIFNpbVBoYXNlLCBUZWxlbWV0cnlGcmFtZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHR3aW5rbGVQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGxhc21hUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICBwbGFuZXQ6IFBsYW5ldENvbmZpZztcbiAgcGhhc2U6IFNpbVBoYXNlO1xuICBlbnRyeUFuZ2xlRGVnOiBudW1iZXI7XG4gIHNoaWVsZE1tOiBudW1iZXI7XG4gIHNpbTogRmxpZ2h0U2ltdWxhdGlvbiB8IG51bGw7XG4gIHByZXZpZXdQb2ludHM6IFByZXZpZXdQb2ludFtdO1xuICByZXBsYXlGcmFtZTogVGVsZW1ldHJ5RnJhbWUgfCBudWxsO1xuICByZXBsYXlUcmFpbDogVGVsZW1ldHJ5RnJhbWVbXTtcbiAgcGVha0hlYXRGcmFtZTogVGVsZW1ldHJ5RnJhbWUgfCBudWxsO1xuICBwZWFrR0ZyYW1lOiBUZWxlbWV0cnlGcmFtZSB8IG51bGw7XG4gIHRpdGxlRGVtb1RpbWU6IG51bWJlcjtcbiAgaXNUaXRsZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFJlZW50cnlSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGxhc21hUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5pbml0U3RhcnMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3RhcnMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIC8vIERldGVybWluaXN0aWMgc2VlZGVkIHN0YXJmaWVsZFxuICAgIGxldCBzZWVkID0gNDIxNztcbiAgICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgICAgc2VlZCA9IChzZWVkICogMTY4MDcpICUgMjE0NzQ4MzY0NztcbiAgICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgICB9O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTUwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IHJhbmQoKSxcbiAgICAgICAgeTogcmFuZCgpLFxuICAgICAgICByOiAwLjYgKyByYW5kKCkgKiAxLjUsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgcmFuZCgpICogMC43LFxuICAgICAgICB0d2lua2xlUGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBjbGVhclBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICB9XG5cbiAgc3Bhd25CcmVha3VwQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gNDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM7XG4gICAgICBjb25zdCBzcGQgPSA0MCArIE1hdGgucmFuZG9tKCkgKiAxODA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAnI2ZmZmZmZicgOiBpICUgMiA9PT0gMCA/ICcjZmY3YTI5JyA6ICcjZmYzODVjJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLCBkdFJlYWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHRSZWFsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIEJhY2tncm91bmQgZGVlcCBzcGFjZSBmaWxsXG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNDA3MTEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMDcxMDIyJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBiMTgzMCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHNjcmVlbiBzaGFrZSBmcm9tIGFjdGl2ZSBHLWxvYWRcbiAgICBjb25zdCBhY3RpdmVGcmFtZSA9IHRoaXMuZ2V0QWN0aXZlRnJhbWUoc3RhdGUpO1xuICAgIGxldCBzaGFrZVggPSAwO1xuICAgIGxldCBzaGFrZVkgPSAwO1xuICAgIGlmIChcbiAgICAgIGFjdGl2ZUZyYW1lICYmXG4gICAgICAoc3RhdGUucGhhc2UgPT09ICdmbGlnaHQnIHx8IHN0YXRlLnBoYXNlID09PSAncmVwbGF5JykgJiZcbiAgICAgICFhY3RpdmVGcmFtZS5jaHV0ZURlcGxveWVkXG4gICAgKSB7XG4gICAgICBjb25zdCBnTm9ybSA9IE1hdGgubWluKDEsIGFjdGl2ZUZyYW1lLmdMb2FkIC8gTWF0aC5tYXgoMTAsIHN0YXRlLnBsYW5ldC5tYXhHICogMC43KSk7XG4gICAgICBjb25zdCBhbXAgPSBnTm9ybSAqIGdOb3JtICogNC41O1xuICAgICAgc2hha2VYID0gKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2OCkgKyBNYXRoLmNvcyh0aGlzLmFuaW1UaW1lICogNDcpKSAqIGFtcCAqIDAuNTtcbiAgICAgIHNoYWtlWSA9IChNYXRoLmNvcyh0aGlzLmFuaW1UaW1lICogNTkpICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDgzKSkgKiBhbXAgKiAwLjU7XG4gICAgfVxuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHNoYWtlWCwgc2hha2VZKTtcblxuICAgIHRoaXMuZHJhd1N0YXJzKGN0eCwgdywgaCwgYWN0aXZlRnJhbWUgPyBhY3RpdmVGcmFtZS50aGV0YVJhZCA6IDApO1xuICAgIHRoaXMuZHJhd1ZlY3RvckdyaWQoY3R4LCB3LCBoKTtcblxuICAgIC8vIEdlb21ldHJ5IGZvciBjdXJ2ZWQgcGxhbmV0YXJ5IGxpbWJcbiAgICBjb25zdCBnZW9tID0gdGhpcy5jb21wdXRlTGltYkdlb21ldHJ5KHcsIGgsIHN0YXRlLnBsYW5ldCk7XG5cbiAgICB0aGlzLmRyYXdQbGFuZXRhcnlMaW1iKGN0eCwgZ2VvbSwgc3RhdGUucGxhbmV0KTtcblxuICAgIGlmIChzdGF0ZS5pc1RpdGxlKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZURlbW9Qcm9iZShjdHgsIGdlb20sIHN0YXRlLnBsYW5ldCwgc3RhdGUudGl0bGVEZW1vVGltZSk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3ByZXAnKSB7XG4gICAgICB0aGlzLmRyYXdQcmVwQ29ycmlkb3IoY3R4LCBnZW9tLCBzdGF0ZSk7XG4gICAgICBjb25zdCBzdGFydFBvcyA9IHRoaXMucHJvamVjdFBvaW50KGdlb20sIHN0YXRlLnBsYW5ldC5lbnRyeUFsdEttLCAwLCBzdGF0ZS5wbGFuZXQpO1xuICAgICAgY29uc3QgZ2FtbWFSYWQgPSAoc3RhdGUuZW50cnlBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgaGVhZGluZyA9IHRoaXMuZ2V0U2NyZWVuSGVhZGluZyhnZW9tLCAwLCBnYW1tYVJhZCk7XG4gICAgICB0aGlzLmRyYXdQcm9iZShcbiAgICAgICAgY3R4LFxuICAgICAgICBzdGFydFBvcy54LFxuICAgICAgICBzdGFydFBvcy55LFxuICAgICAgICBoZWFkaW5nLFxuICAgICAgICBzdGF0ZS5zaGllbGRNbSAvIHN0YXRlLnBsYW5ldC5zaGllbGRNYXhNbSxcbiAgICAgICAgMS4wLFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgZmFsc2UsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlRnJhbWUpIHtcbiAgICAgIGNvbnN0IHRyYWlsID1cbiAgICAgICAgc3RhdGUucGhhc2UgPT09ICdyZXBsYXknXG4gICAgICAgICAgPyBzdGF0ZS5yZXBsYXlUcmFpbFxuICAgICAgICAgIDogc3RhdGUuc2ltXG4gICAgICAgICAgICA/IHN0YXRlLnNpbS5mcmFtZXNcbiAgICAgICAgICAgIDogW107XG4gICAgICB0aGlzLmRyYXdGbGlnaHRUcmFpbChjdHgsIGdlb20sIHN0YXRlLnBsYW5ldCwgdHJhaWwpO1xuXG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnByb2plY3RQb2ludChnZW9tLCBhY3RpdmVGcmFtZS5hbHRLbSwgYWN0aXZlRnJhbWUudGhldGFSYWQsIHN0YXRlLnBsYW5ldCk7XG4gICAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5nZXRTY3JlZW5IZWFkaW5nKFxuICAgICAgICBnZW9tLFxuICAgICAgICBhY3RpdmVGcmFtZS50aGV0YVJhZCxcbiAgICAgICAgKGFjdGl2ZUZyYW1lLmdhbW1hRGVnICogTWF0aC5QSSkgLyAxODAsXG4gICAgICApO1xuXG4gICAgICAvLyBVcGRhdGUgJiBzcGF3biBwbGFzbWEgd2FrZSBwYXJ0aWNsZXNcbiAgICAgIGlmIChcbiAgICAgICAgKHN0YXRlLnBoYXNlID09PSAnZmxpZ2h0JyB8fCBzdGF0ZS5waGFzZSA9PT0gJ3JlcGxheScpICYmXG4gICAgICAgIGFjdGl2ZUZyYW1lLnBsYXNtYUludGVuc2l0eSA+IDAuMDggJiZcbiAgICAgICAgIWFjdGl2ZUZyYW1lLmNodXRlRGVwbG95ZWRcbiAgICAgICkge1xuICAgICAgICB0aGlzLnNwYXduUGxhc21hUGFydGljbGVzKFxuICAgICAgICAgIHBvcy54LFxuICAgICAgICAgIHBvcy55LFxuICAgICAgICAgIGhlYWRpbmcsXG4gICAgICAgICAgYWN0aXZlRnJhbWUucGxhc21hSW50ZW5zaXR5LFxuICAgICAgICAgIGFjdGl2ZUZyYW1lLnJhZGlhdGl2ZVJhdGlvLFxuICAgICAgICAgIGR0UmVhbCxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlQW5kRHJhd1BhcnRpY2xlcyhjdHgsIGR0UmVhbCk7XG5cbiAgICAgIGNvbnN0IGRlc3Ryb3llZCA9XG4gICAgICAgIHN0YXRlLnBoYXNlID09PSAncmVwb3J0JyAmJlxuICAgICAgICAoc3RhdGUuc2ltPy5vdXRjb21lID09PSAnYnVybl91cCcgfHwgc3RhdGUuc2ltPy5vdXRjb21lID09PSAnc3RydWN0dXJhbF9nJyk7XG5cbiAgICAgIGlmICghZGVzdHJveWVkKSB7XG4gICAgICAgIHRoaXMuZHJhd1Byb2JlKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBwb3MueCxcbiAgICAgICAgICBwb3MueSxcbiAgICAgICAgICBoZWFkaW5nLFxuICAgICAgICAgIE1hdGgubWF4KDAuMTIsIGFjdGl2ZUZyYW1lLnNoaWVsZE1tIC8gc3RhdGUucGxhbmV0LnNoaWVsZE1heE1tKSxcbiAgICAgICAgICBhY3RpdmVGcmFtZS5zaGllbGRQY3QgLyAxMDAsXG4gICAgICAgICAgYWN0aXZlRnJhbWUucGxhc21hSW50ZW5zaXR5LFxuICAgICAgICAgIGFjdGl2ZUZyYW1lLnJhZGlhdGl2ZVJhdGlvLFxuICAgICAgICAgIGFjdGl2ZUZyYW1lLmNodXRlRGVwbG95ZWQsXG4gICAgICAgICAgYWN0aXZlRnJhbWUuc3VyZmFjZVRlbXBLID4gMTYwMCxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVwbGF5IGFubm90YXRpb25zIGZvciBQZWFrIEhlYXRpbmcgYW5kIFBlYWsgR1xuICAgICAgaWYgKHN0YXRlLnBoYXNlID09PSAncmVwbGF5Jykge1xuICAgICAgICB0aGlzLmRyYXdSZXBsYXlBbm5vdGF0aW9ucyhjdHgsIGdlb20sIHN0YXRlLCBhY3RpdmVGcmFtZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExpdmUgbWluaS10cmFqZWN0b3J5IGFyYyBpbnNldCAodG9wLXJpZ2h0IG9uIGRlc2t0b3AvbGFuZHNjYXBlLCBoaWRkZW4gaWYgdmVyeSBjcmFtcGVkKVxuICAgICAgaWYgKHcgPj0gNTQwICYmIGggPj0gMzYwKSB7XG4gICAgICAgIHRoaXMuZHJhd01pbmlUcmFqZWN0b3J5KGN0eCwgdywgaCwgc3RhdGUucGxhbmV0LCB0cmFpbCwgYWN0aXZlRnJhbWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUZyYW1lKHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiBUZWxlbWV0cnlGcmFtZSB8IG51bGwge1xuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3JlcGxheScpIHJldHVybiBzdGF0ZS5yZXBsYXlGcmFtZTtcbiAgICBpZiAoIXN0YXRlLnNpbSB8fCBzdGF0ZS5zaW0uZnJhbWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHN0YXRlLnNpbS5mcmFtZXNbc3RhdGUuc2ltLmZyYW1lcy5sZW5ndGggLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxpbWJHZW9tZXRyeSh3OiBudW1iZXIsIGg6IG51bWJlciwgcGxhbmV0OiBQbGFuZXRDb25maWcpIHtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuICAgIC8vIFBsYWNlIGN1cnZlZCBwbGFuZXRhcnkgbGltYiBjbGVhbmx5IGJlbG93IGNlbnRlciBzbyB1cHBlciB2aWV3cG9ydCBzaG93cyBzcGFjZSAmIGVudHJ5IGFyY1xuICAgIGNvbnN0IHN1cmZhY2VSYWRpdXMgPSBNYXRoLm1heCh3LCBoKSAqIChpc1BvcnRyYWl0ID8gMS4xNSA6IDEuNDUpO1xuICAgIGNvbnN0IGF0bVRoaWNrbmVzc1B4ID0gTWF0aC5taW4oaCAqIChpc1BvcnRyYWl0ID8gMC4zNiA6IDAuNDgpLCAzMjApO1xuICAgIGNvbnN0IGNlbnRlclggPSB3ICogMC41MjtcbiAgICBjb25zdCBzdXJmYWNlVG9wWSA9IGlzUG9ydHJhaXQgPyBoICogMC43MiA6IGggKiAwLjgwO1xuICAgIGNvbnN0IGNlbnRlclkgPSBzdXJmYWNlVG9wWSArIHN1cmZhY2VSYWRpdXM7XG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IC1NYXRoLlBJICogMC41IC0gKGlzUG9ydHJhaXQgPyAwLjI1IDogMC4yOCk7XG4gICAgY29uc3QgYXJjU3BhbiA9IGlzUG9ydHJhaXQgPyAwLjUwIDogMC41NjtcbiAgICAvLyBTY2FsZSBhbmd1bGFyIHRyYXZlbCB0aGV0YSBzbyBlYWNoIHBsYW5ldCdzIGVudHJ5IHNwYW5zIGdyYWNlZnVsbHkgYWNyb3NzIHRoZSBzY3JlZW5cbiAgICBjb25zdCBleHBlY3RlZFRoZXRhU3BhbiA9XG4gICAgICBwbGFuZXQuaWQgPT09ICdqdXBpdGVyJyA/IDAuMDMyIDogcGxhbmV0LmlkID09PSAndGl0YW4nID8gMC4yMiA6IDAuMTQ7XG5cbiAgICByZXR1cm4ge1xuICAgICAgY2VudGVyWCxcbiAgICAgIGNlbnRlclksXG4gICAgICBzdXJmYWNlUmFkaXVzLFxuICAgICAgYXRtVGhpY2tuZXNzUHgsXG4gICAgICBzdGFydEFuZ2xlLFxuICAgICAgYXJjU3BhbixcbiAgICAgIGV4cGVjdGVkVGhldGFTcGFuLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHByb2plY3RQb2ludChcbiAgICBnZW9tOiBSZXR1cm5UeXBlPFJlZW50cnlSZW5kZXJlclsnY29tcHV0ZUxpbWJHZW9tZXRyeSddPixcbiAgICBhbHRLbTogbnVtYmVyLFxuICAgIHRoZXRhUmFkOiBudW1iZXIsXG4gICAgcGxhbmV0OiBQbGFuZXRDb25maWcsXG4gICk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGxpbWJBbmdsZTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG5vcm1BbHQgPSBNYXRoLm1heCgtMC4wOCwgTWF0aC5taW4oMS40NSwgYWx0S20gLyBwbGFuZXQuZW50cnlBbHRLbSkpO1xuICAgIGNvbnN0IHJQeCA9IGdlb20uc3VyZmFjZVJhZGl1cyArIG5vcm1BbHQgKiBnZW9tLmF0bVRoaWNrbmVzc1B4O1xuICAgIGNvbnN0IG5vcm1UaGV0YSA9IE1hdGgubWluKDEuMzUsIHRoZXRhUmFkIC8gZ2VvbS5leHBlY3RlZFRoZXRhU3Bhbik7XG4gICAgY29uc3QgbGltYkFuZ2xlID0gZ2VvbS5zdGFydEFuZ2xlICsgbm9ybVRoZXRhICogZ2VvbS5hcmNTcGFuO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBnZW9tLmNlbnRlclggKyBNYXRoLmNvcyhsaW1iQW5nbGUpICogclB4LFxuICAgICAgeTogZ2VvbS5jZW50ZXJZICsgTWF0aC5zaW4obGltYkFuZ2xlKSAqIHJQeCxcbiAgICAgIGxpbWJBbmdsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTY3JlZW5IZWFkaW5nKFxuICAgIGdlb206IFJldHVyblR5cGU8UmVlbnRyeVJlbmRlcmVyWydjb21wdXRlTGltYkdlb21ldHJ5J10+LFxuICAgIHRoZXRhUmFkOiBudW1iZXIsXG4gICAgZ2FtbWFSYWQ6IG51bWJlcixcbiAgKTogbnVtYmVyIHtcbiAgICBjb25zdCBub3JtVGhldGEgPSBNYXRoLm1pbigxLjM1LCB0aGV0YVJhZCAvIGdlb20uZXhwZWN0ZWRUaGV0YVNwYW4pO1xuICAgIGNvbnN0IGxpbWJBbmdsZSA9IGdlb20uc3RhcnRBbmdsZSArIG5vcm1UaGV0YSAqIGdlb20uYXJjU3BhbjtcbiAgICAvLyBUYW5nZW50IGFsb25nIHRoZSBsaW1iIGNsb2Nrd2lzZSBpcyBsaW1iQW5nbGUgKyBQSS8yOyBuZWdhdGl2ZSBnYW1tYSBkaXZlcyBpbndhcmQgdG93YXJkIHBsYW5ldCBjZW50ZXJcbiAgICBjb25zdCB0YW5nZW50ID0gbGltYkFuZ2xlICsgTWF0aC5QSSAqIDAuNTtcbiAgICAvLyBWaXN1YWwgZXhhZ2dlcmF0aW9uIG9mIGRpdmUgYW5nbGUgc2xpZ2h0bHkgc28gZW50cnkgYW5nbGUgZGlmZmVyZW5jZXMgYXJlIGltbWVkaWF0ZWx5IGxlZ2libGVcbiAgICByZXR1cm4gdGFuZ2VudCAtIGdhbW1hUmFkICogMS40NTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlciwgdGhldGFSYWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRyaWZ0ID0gKHRoZXRhUmFkICogMzIwKSAlIHc7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGxldCBzeCA9IChzLnggKiB3IC0gZHJpZnQpICUgdztcbiAgICAgIGlmIChzeCA8IDApIHN4ICs9IHc7XG4gICAgICBjb25zdCBzeSA9IHMueSAqIGggKiAwLjg1O1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNyArIDAuMyAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjEgKyBzLnR3aW5rbGVQaGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjEwLCAyMzIsIDI1NSwgJHsocy5hbHBoYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ZlY3RvckdyaWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjAwLCAyNTUsIDAuMDQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDY0O1xuICAgIGZvciAobGV0IHggPSBzdGVwOyB4IDwgdzsgeCArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IHN0ZXA7IHkgPCBoOyB5ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0YXJ5TGltYihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBnZW9tOiBSZXR1cm5UeXBlPFJlZW50cnlSZW5kZXJlclsnY29tcHV0ZUxpbWJHZW9tZXRyeSddPixcbiAgICBwbGFuZXQ6IFBsYW5ldENvbmZpZyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjZW50ZXJYLCBjZW50ZXJZLCBzdXJmYWNlUmFkaXVzLCBhdG1UaGlja25lc3NQeCB9ID0gZ2VvbTtcblxuICAgIC8vIE91dGVyIGF0bW9zcGhlcmljIGhhbG8gZ2xvd1xuICAgIGNvbnN0IG91dGVyUmFkaXVzID0gc3VyZmFjZVJhZGl1cyArIGF0bVRoaWNrbmVzc1B4ICogMS4wODtcbiAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgY2VudGVyWCxcbiAgICAgIGNlbnRlclksXG4gICAgICBzdXJmYWNlUmFkaXVzICogMC45OCxcbiAgICAgIGNlbnRlclgsXG4gICAgICBjZW50ZXJZLFxuICAgICAgb3V0ZXJSYWRpdXMsXG4gICAgKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgwLCBwbGFuZXQuaG9yaXpvbkdsb3cpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuNTUsIHBsYW5ldC5iYW5kc1sxXT8uY29sb3IgPz8gJ3JnYmEoNTYsMTkwLDI1NSwwLjE2KScpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY2VudGVyWCwgY2VudGVyWSwgb3V0ZXJSYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gRGlzdGluY3QgbGF5ZXJlZCBhdG1vc3BoZXJpYyBiYW5kc1xuICAgIGZvciAoY29uc3QgYmFuZCBvZiBwbGFuZXQuYmFuZHMpIHtcbiAgICAgIGNvbnN0IHJJbm5lciA9IHN1cmZhY2VSYWRpdXMgKyAoYmFuZC5taW5BbHRLbSAvIHBsYW5ldC5lbnRyeUFsdEttKSAqIGF0bVRoaWNrbmVzc1B4O1xuICAgICAgY29uc3Qgck91dGVyID0gc3VyZmFjZVJhZGl1cyArIChiYW5kLm1heEFsdEttIC8gcGxhbmV0LmVudHJ5QWx0S20pICogYXRtVGhpY2tuZXNzUHg7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGNlbnRlclgsIGNlbnRlclksIHJPdXRlciwgLU1hdGguUEksIDApO1xuICAgICAgY3R4LmFyYyhjZW50ZXJYLCBjZW50ZXJZLCBySW5uZXIsIDAsIC1NYXRoLlBJLCB0cnVlKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiYW5kLmNvbG9yO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU3VidGxlIHZlY3RvciBhcmMgbGluZSBhdCB0b3Agb2YgZWFjaCBiYW5kXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE0KSc7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDddKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjZW50ZXJYLCBjZW50ZXJZLCByT3V0ZXIsIC1NYXRoLlBJICogMC44NSwgLU1hdGguUEkgKiAwLjE1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIENyaXNwIGJhbmQgbGFiZWwgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGxpbWJcbiAgICAgIGlmICh0aGlzLndpZHRoID49IDUyMCkge1xuICAgICAgICBjb25zdCBtaWRSID0gKHJJbm5lciArIHJPdXRlcikgKiAwLjU7XG4gICAgICAgIGNvbnN0IGxhYmVsQW5nbGUgPSBnZW9tLnN0YXJ0QW5nbGUgKyBnZW9tLmFyY1NwYW4gKiAwLjg4O1xuICAgICAgICBjb25zdCBseCA9IGNlbnRlclggKyBNYXRoLmNvcyhsYWJlbEFuZ2xlKSAqIG1pZFI7XG4gICAgICAgIGNvbnN0IGx5ID0gY2VudGVyWSArIE1hdGguc2luKGxhYmVsQW5nbGUpICogbWlkUjtcbiAgICAgICAgaWYgKGx4IDwgdGhpcy53aWR0aCAtIDcwICYmIGx5ID4gNzIgJiYgbHkgPCB0aGlzLmhlaWdodCAtIDI0KSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmQubGFiZWxDb2xvcjtcbiAgICAgICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgICAgICBjdHguZmlsbFRleHQoYCR7YmFuZC5uYW1lfSBcdTAwQjcgJHtiYW5kLm1heEFsdEttfSBrbWAsIGx4ICsgNDIsIGx5ICsgMyk7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBsYW5ldCBib2R5IGZpbGxcbiAgICBjb25zdCBib2R5R3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGNlbnRlclgsXG4gICAgICBjZW50ZXJZIC0gc3VyZmFjZVJhZGl1cyAqIDAuMTUsXG4gICAgICBzdXJmYWNlUmFkaXVzICogMC42NSxcbiAgICAgIGNlbnRlclgsXG4gICAgICBjZW50ZXJZLFxuICAgICAgc3VyZmFjZVJhZGl1cyxcbiAgICApO1xuICAgIGJvZHlHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzA5MGQxNicpO1xuICAgIGJvZHlHcmFkLmFkZENvbG9yU3RvcCgwLjg1LCBwbGFuZXQuc3VyZmFjZUNvbG9yKTtcbiAgICBib2R5R3JhZC5hZGRDb2xvclN0b3AoMSwgcGxhbmV0LnN1cmZhY2VFZGdlQ29sb3IpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBib2R5R3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjZW50ZXJYLCBjZW50ZXJZLCBzdXJmYWNlUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEdsb3dpbmcgdmVjdG9yIGhvcml6b24gcmltXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwbGFuZXQuc3VyZmFjZUVkZ2VDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IHBsYW5ldC5zdXJmYWNlRWRnZUNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY2VudGVyWCwgY2VudGVyWSwgc3VyZmFjZVJhZGl1cywgLU1hdGguUEkgKiAwLjksIC1NYXRoLlBJICogMC4xKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ByZXBDb3JyaWRvcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBnZW9tOiBSZXR1cm5UeXBlPFJlZW50cnlSZW5kZXJlclsnY29tcHV0ZUxpbWJHZW9tZXRyeSddPixcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMucHJvamVjdFBvaW50KGdlb20sIHN0YXRlLnBsYW5ldC5lbnRyeUFsdEttLCAwLCBzdGF0ZS5wbGFuZXQpO1xuICAgIGNvbnN0IGJhc2VUYW5nZW50ID0gZ2VvbS5zdGFydEFuZ2xlICsgTWF0aC5QSSAqIDAuNTtcbiAgICBjb25zdCBtaW5BbmcgPSBiYXNlVGFuZ2VudCAtICgoc3RhdGUucGxhbmV0LmNvcnJpZG9ySGludE1pbkRlZyAqIE1hdGguUEkpIC8gMTgwKSAqIDEuNDU7XG4gICAgY29uc3QgbWF4QW5nID0gYmFzZVRhbmdlbnQgLSAoKHN0YXRlLnBsYW5ldC5jb3JyaWRvckhpbnRNYXhEZWcgKiBNYXRoLlBJKSAvIDE4MCkgKiAxLjQ1O1xuICAgIGNvbnN0IGZhbkxlbiA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjM0LCAyNDApO1xuXG4gICAgLy8gRHJhdyBzYWZlIGNvcnJpZG9yIHdlZGdlIGZhblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc3RhcnQueCwgc3RhcnQueSk7XG4gICAgY3R4LmFyYyhzdGFydC54LCBzdGFydC55LCBmYW5MZW4sIG1heEFuZywgbWluQW5nKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY29uc3QgZmFuR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChcbiAgICAgIHN0YXJ0LngsXG4gICAgICBzdGFydC55LFxuICAgICAgc3RhcnQueCArIE1hdGguY29zKChtaW5BbmcgKyBtYXhBbmcpICogMC41KSAqIGZhbkxlbixcbiAgICAgIHN0YXJ0LnkgKyBNYXRoLnNpbigobWluQW5nICsgbWF4QW5nKSAqIDAuNSkgKiBmYW5MZW4sXG4gICAgKTtcbiAgICBmYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg0NiwgMjQwLCAxNjgsIDAuMjQpJyk7XG4gICAgZmFuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDYsIDI0MCwgMTY4LCAwLjAyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmYW5HcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NiwgMjQwLCAxNjgsIDAuNTUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN0YXJ0LngsIHN0YXJ0LnkpO1xuICAgIGN0eC5saW5lVG8oc3RhcnQueCArIE1hdGguY29zKG1heEFuZykgKiBmYW5MZW4sIHN0YXJ0LnkgKyBNYXRoLnNpbihtYXhBbmcpICogZmFuTGVuKTtcbiAgICBjdHgubW92ZVRvKHN0YXJ0LngsIHN0YXJ0LnkpO1xuICAgIGN0eC5saW5lVG8oc3RhcnQueCArIE1hdGguY29zKG1pbkFuZykgKiBmYW5MZW4sIHN0YXJ0LnkgKyBNYXRoLnNpbihtaW5BbmcpICogZmFuTGVuKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3JyaWRvciBsYWJlbFxuICAgIGNvbnN0IG1pZEEgPSAobWluQW5nICsgbWF4QW5nKSAqIDAuNTtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0ZmY3YjgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgJ1RBUkdFVCBDT1JSSURPUicsXG4gICAgICBzdGFydC54ICsgTWF0aC5jb3MobWlkQSkgKiAoZmFuTGVuICogMC41NiksXG4gICAgICBzdGFydC55ICsgTWF0aC5zaW4obWlkQSkgKiAoZmFuTGVuICogMC41NikgLSA2LFxuICAgICk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFByZWRpY3RlZCB0cmFqZWN0b3J5IGFyYyAoZmlyc3QgcG9ydGlvbiBkYXNoZWQgc28gaXQgZ3VpZGVzIHdpdGhvdXQgZ2l2aW5nIGF3YXkgZXhhY3QgYnVybi11cClcbiAgICBpZiAoc3RhdGUucHJldmlld1BvaW50cy5sZW5ndGggPiAyKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY29uc3QgaW5IaW50ID1cbiAgICAgICAgc3RhdGUuZW50cnlBbmdsZURlZyA+PSBzdGF0ZS5wbGFuZXQuY29ycmlkb3JIaW50TWluRGVnICYmXG4gICAgICAgIHN0YXRlLmVudHJ5QW5nbGVEZWcgPD0gc3RhdGUucGxhbmV0LmNvcnJpZG9ySGludE1heERlZztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluSGludCA/ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC44NSknIDogJ3JnYmEoMjU1LCAxNjgsIDcyLCAwLjgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBsaW1pdCA9IE1hdGgubWluKHN0YXRlLnByZXZpZXdQb2ludHMubGVuZ3RoLCA3NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbWl0OyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLnByb2plY3RQb2ludChcbiAgICAgICAgICBnZW9tLFxuICAgICAgICAgIHN0YXRlLnByZXZpZXdQb2ludHNbaV0uYWx0S20sXG4gICAgICAgICAgc3RhdGUucHJldmlld1BvaW50c1tpXS50aGV0YVJhZCxcbiAgICAgICAgICBzdGF0ZS5wbGFuZXQsXG4gICAgICAgICk7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZsaWdodFRyYWlsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGdlb206IFJldHVyblR5cGU8UmVlbnRyeVJlbmRlcmVyWydjb21wdXRlTGltYkdlb21ldHJ5J10+LFxuICAgIHBsYW5ldDogUGxhbmV0Q29uZmlnLFxuICAgIHRyYWlsOiBUZWxlbWV0cnlGcmFtZVtdLFxuICApOiB2b2lkIHtcbiAgICBpZiAodHJhaWwubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnByb2plY3RQb2ludChnZW9tLCB0cmFpbFtpIC0gMV0uYWx0S20sIHRyYWlsW2kgLSAxXS50aGV0YVJhZCwgcGxhbmV0KTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnByb2plY3RQb2ludChnZW9tLCB0cmFpbFtpXS5hbHRLbSwgdHJhaWxbaV0udGhldGFSYWQsIHBsYW5ldCk7XG4gICAgICBjb25zdCBoZWF0ID0gdHJhaWxbaV0ucGxhc21hSW50ZW5zaXR5O1xuICAgICAgY29uc3QgcmFkID0gdHJhaWxbaV0ucmFkaWF0aXZlUmF0aW87XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLmdldFBsYXNtYUNvbG9yKGhlYXQsIHJhZCwgMC44Mik7XG4gICAgICBjdHgubGluZVdpZHRoID0gMiArIE1hdGgubWluKDQuNSwgaGVhdCAqIDMuMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgIGN0eC5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbGFzbWFDb2xvcihpbnRlbnNpdHk6IG51bWJlciwgcmFkaWF0aXZlUmF0aW86IG51bWJlciwgYWxwaGEgPSAxKTogc3RyaW5nIHtcbiAgICBpZiAoaW50ZW5zaXR5IDwgMC4wOCkgcmV0dXJuIGByZ2JhKDU2LCAyMzIsIDI1NSwgJHthbHBoYX0pYDtcbiAgICBpZiAocmFkaWF0aXZlUmF0aW8gPiAwLjM1ICYmIGludGVuc2l0eSA+IDAuNjUpIHtcbiAgICAgIHJldHVybiBgcmdiYSgxNzUsIDEzMCwgMjU1LCAke2FscGhhfSlgO1xuICAgIH1cbiAgICBpZiAoaW50ZW5zaXR5ID4gMC44NSkgcmV0dXJuIGByZ2JhKDI1NSwgMjQ1LCAyMjQsICR7YWxwaGF9KWA7XG4gICAgaWYgKGludGVuc2l0eSA+IDAuNCkgcmV0dXJuIGByZ2JhKDI1NSwgMTQ2LCA0OCwgJHthbHBoYX0pYDtcbiAgICByZXR1cm4gYHJnYmEoMjU1LCAxOTgsIDkyLCAke2FscGhhfSlgO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBsYXNtYVBhcnRpY2xlcyhcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGhlYWRpbmc6IG51bWJlcixcbiAgICBpbnRlbnNpdHk6IG51bWJlcixcbiAgICByYWRpYXRpdmVSYXRpbzogbnVtYmVyLFxuICAgIGR0OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5taW4oOCwgTWF0aC5jZWlsKGludGVuc2l0eSAqIDUgKiAoZHQgKiA2MCkpKTtcbiAgICBjb25zdCBiYWNrWCA9IC1NYXRoLmNvcyhoZWFkaW5nKTtcbiAgICBjb25zdCBiYWNrWSA9IC1NYXRoLnNpbihoZWFkaW5nKTtcbiAgICBjb25zdCBwZXJwWCA9IC1iYWNrWTtcbiAgICBjb25zdCBwZXJwWSA9IGJhY2tYO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTgwKSBicmVhaztcbiAgICAgIGNvbnN0IHNwcmVhZCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4O1xuICAgICAgY29uc3Qgc3BkID0gODUgKyBNYXRoLnJhbmRvbSgpICogMTQwICogTWF0aC5tYXgoMC41LCBpbnRlbnNpdHkpO1xuICAgICAgY29uc3QgY29sb3IgPVxuICAgICAgICByYWRpYXRpdmVSYXRpbyA+IDAuNCAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NVxuICAgICAgICAgID8gJyM5NmU4ZmYnXG4gICAgICAgICAgOiBNYXRoLnJhbmRvbSgpIDwgMC4zNVxuICAgICAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgICAgIDogTWF0aC5yYW5kb20oKSA8IDAuNlxuICAgICAgICAgICAgICA/ICcjZmY5MzM4J1xuICAgICAgICAgICAgICA6ICcjZmY0ZTJiJztcblxuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyBwZXJwWCAqIHNwcmVhZCArIGJhY2tYICogNCxcbiAgICAgICAgeTogeSArIHBlcnBZICogc3ByZWFkICsgYmFja1kgKiA0LFxuICAgICAgICB2eDogYmFja1ggKiBzcGQgKyBwZXJwWCAqIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICB2eTogYmFja1kgKiBzcGQgKyBwZXJwWSAqIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMzQsXG4gICAgICAgIHNpemU6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbmREcmF3UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdCAqIDAuOTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplICogdCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb2JlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgaGVhZGluZzogbnVtYmVyLFxuICAgIHNoaWVsZFZpc3VhbFRoaWNrbmVzczogbnVtYmVyLCAvLyAwLi4xIHJlbGF0aXZlIHRvIG1heFxuICAgIHNoaWVsZEhlYWx0aE5vcm06IG51bWJlciwgLy8gMC4uMSByZW1haW5pbmcgJVxuICAgIHBsYXNtYUludGVuc2l0eTogbnVtYmVyLFxuICAgIHJhZGlhdGl2ZVJhdGlvOiBudW1iZXIsXG4gICAgY2h1dGVEZXBsb3llZDogYm9vbGVhbixcbiAgICBnbG93aW5nTm9zZTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgIGN0eC5yb3RhdGUoaGVhZGluZyk7XG5cbiAgICAvLyBQYXJhY2h1dGUgY2Fub3B5IGlmIGRlcGxveWVkXG4gICAgaWYgKGNodXRlRGVwbG95ZWQpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTUsIDIzOCwgMjU1LCAwLjc4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtMTQsIDApO1xuICAgICAgY3R4LmxpbmVUbygtNDgsIC0xNik7XG4gICAgICBjdHgubW92ZVRvKC0xNCwgMCk7XG4gICAgICBjdHgubGluZVRvKC00OCwgMCk7XG4gICAgICBjdHgubW92ZVRvKC0xNCwgMCk7XG4gICAgICBjdHgubGluZVRvKC00OCwgMTYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxMTgsIDU2LCAwLjkyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZjNlNic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygtNDgsIDAsIDE4LCBNYXRoLlBJICogMC41LCAtTWF0aC5QSSAqIDAuNSwgZmFsc2UpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhbWF0aWMgZGV0YWNoZWQgUGxhc21hIEJvdy1TaG9jayBhaGVhZCBvZiBoZWF0IHNoaWVsZCAoK3ggaXMgbm9zZSBkaXJlY3Rpb24pXG4gICAgaWYgKHBsYXNtYUludGVuc2l0eSA+IDAuMDUgJiYgIWNodXRlRGVwbG95ZWQpIHtcbiAgICAgIGNvbnN0IHNob2NrU2NhbGUgPSAxICsgTWF0aC5taW4oMS40LCBwbGFzbWFJbnRlbnNpdHkgKiAwLjg1KTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0MikgKiAwLjA0O1xuICAgICAgY29uc3QgcnggPSAxOCAqIHNob2NrU2NhbGUgKiBwdWxzZTtcbiAgICAgIGNvbnN0IHJ5ID0gMjIgKiBzaG9ja1NjYWxlICogcHVsc2U7XG5cbiAgICAgIC8vIE91dGVyIHJhZGlhdGl2ZSBpb25pemVkIHZpb2xldC9jeWFuIGF1cmEgb24gZXh0cmVtZSBlbnRyaWVzXG4gICAgICBpZiAocmFkaWF0aXZlUmF0aW8gPiAwLjI1ICYmIHBsYXNtYUludGVuc2l0eSA+IDAuMzUpIHtcbiAgICAgICAgY29uc3QgcmFkQXVyYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNCwgMCwgNCwgMTAsIDAsIHJ5ICogMS45NSk7XG4gICAgICAgIHJhZEF1cmEuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDE4MCwgMjQ1LCAyNTUsICR7TWF0aC5taW4oMC44NSwgcGxhc21hSW50ZW5zaXR5ICogMC42NSl9KWApO1xuICAgICAgICByYWRBdXJhLmFkZENvbG9yU3RvcCgwLjQyLCBgcmdiYSgxNDgsIDk4LCAyNTUsICR7TWF0aC5taW4oMC42MiwgcGxhc21hSW50ZW5zaXR5ICogMC40NSl9KWApO1xuICAgICAgICByYWRBdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2MCwgMjAsIDE0MCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHJhZEF1cmE7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoOCwgMCwgcnggKiAxLjcsIHJ5ICogMS44NSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIGNvbnZlY3RpdmUgcGxhc21hIGdsb3cgZW52ZWxvcGVcbiAgICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTQsIDAsIDIsIDEwLCAwLCByeSAqIDEuNDUpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyNTUsIDI0NSwgJHtNYXRoLm1pbigwLjk1LCBwbGFzbWFJbnRlbnNpdHkgKiAwLjkpfSlgKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuMzUsIGByZ2JhKDI1NSwgMTYwLCA0OCwgJHtNYXRoLm1pbigwLjg1LCBwbGFzbWFJbnRlbnNpdHkgKiAwLjcyKX0pYCk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgwLjcyLCBgcmdiYSgyNTUsIDcyLCAyNCwgJHtNYXRoLm1pbigwLjQ1LCBwbGFzbWFJbnRlbnNpdHkgKiAwLjM1KX0pYCk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDQwLCAwLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMCwgMCwgcnggKiAxLjIsIHJ5ICogMS40LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDcmlzcCBkZXRhY2hlZCBoeXBlcmJvbGljIHZlY3RvciBib3ctc2hvY2sgd2F2ZSBsaW5lXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgcmFkaWF0aXZlUmF0aW8gPiAwLjQgJiYgcGxhc21hSW50ZW5zaXR5ID4gMC42XG4gICAgICAgICAgPyAnI2E4ZjZmZidcbiAgICAgICAgICA6IHBsYXNtYUludGVuc2l0eSA+IDAuNzVcbiAgICAgICAgICAgID8gJyNmZmY3ZTYnXG4gICAgICAgICAgICA6ICcjZmZhZDQyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjIgKyBNYXRoLm1pbigyLjIsIHBsYXNtYUludGVuc2l0eSAqIDEuNSk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSByYWRpYXRpdmVSYXRpbyA+IDAuNCA/ICcjODBlOGZmJyA6ICcjZmY4YTJhJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC0yNiAqIHNob2NrU2NhbGUgKiAwLjcsIC1yeSAqIDEuMjUpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMjIgKyByeCAqIDAuNDUsIDAsIC0yNiAqIHNob2NrU2NhbGUgKiAwLjcsIHJ5ICogMS4yNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNwYWNlY3JhZnQgYmFja3NoZWxsIChhZXJvc3BhY2Ugc2lsdmVyLXNsYXRlIGNvbmUpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYzhkNmU4JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZThmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtMTQsIC03KTtcbiAgICBjdHgubGluZVRvKDYsIC0xMik7XG4gICAgY3R4LmxpbmVUbyg2LCAxMik7XG4gICAgY3R4LmxpbmVUbygtMTQsIDcpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEludGVybmFsIGluc3RydW1lbnRhdGlvbiBkZXRhaWwgYmFuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiMmM0NCc7XG4gICAgY3R4LmZpbGxSZWN0KC05LCAtNS41LCA5LCAxMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhlOGZmJztcbiAgICBjdHguZmlsbFJlY3QoLTYsIC0yLCAzLCA0KTtcblxuICAgIC8vIEFibGF0aXZlIENhcmJvbi1QaGVub2xpYyBIZWF0IFNoaWVsZCBjYXAgKHRoaWNrbmVzcyB2aXNpYmx5IHNjYWxlcyEpXG4gICAgY29uc3QgY2FwVGhpY2tuZXNzID0gMy41ICsgc2hpZWxkVmlzdWFsVGhpY2tuZXNzICogNi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDUsIC0xMyk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTAgKyBjYXBUaGlja25lc3MsIDAsIDUsIDEzKTtcbiAgICBjdHgubGluZVRvKDUgLSBNYXRoLm1pbigzLCBjYXBUaGlja25lc3MgKiAwLjMpLCAxMik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oOCwgMCwgNSAtIE1hdGgubWluKDMsIGNhcFRoaWNrbmVzcyAqIDAuMyksIC0xMik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgaWYgKGdsb3dpbmdOb3NlKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2hpZWxkSGVhbHRoTm9ybSA8IDAuMjUgPyAnI2ZmNDY0NicgOiAnI2ZmYWI0NCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZjNGYzZCc7XG4gICAgfVxuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gZ2xvd2luZ05vc2UgPyAnI2ZmZjFkMCcgOiAnI2Q2YTQ3Yyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVEZW1vUHJvYmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZ2VvbTogUmV0dXJuVHlwZTxSZWVudHJ5UmVuZGVyZXJbJ2NvbXB1dGVMaW1iR2VvbWV0cnknXT4sXG4gICAgcGxhbmV0OiBQbGFuZXRDb25maWcsXG4gICAgdDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsb29wID0gKHQgJSA5KSAvIDk7XG4gICAgY29uc3QgYWx0S20gPSBwbGFuZXQuZW50cnlBbHRLbSAqICgxLjA1IC0gbG9vcCAqIDAuODUpO1xuICAgIGNvbnN0IHRoZXRhID0gZ2VvbS5leHBlY3RlZFRoZXRhU3BhbiAqICgwLjA0ICsgbG9vcCAqIDAuODIpO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMucHJvamVjdFBvaW50KGdlb20sIGFsdEttLCB0aGV0YSwgcGxhbmV0KTtcbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5nZXRTY3JlZW5IZWFkaW5nKGdlb20sIHRoZXRhLCAtMC4xNik7XG4gICAgY29uc3QgaGVhdCA9IE1hdGguc2luKGxvb3AgKiBNYXRoLlBJKSAqIDEuMTU7XG4gICAgdGhpcy5zcGF3blBsYXNtYVBhcnRpY2xlcyhwb3MueCwgcG9zLnksIGhlYWRpbmcsIGhlYXQsIDAuMzUsIDEgLyA2MCk7XG4gICAgdGhpcy51cGRhdGVBbmREcmF3UGFydGljbGVzKGN0eCwgMSAvIDYwKTtcbiAgICB0aGlzLmRyYXdQcm9iZShjdHgsIHBvcy54LCBwb3MueSwgaGVhZGluZywgMC43MiwgMC44LCBoZWF0LCAwLjM1LCBmYWxzZSwgaGVhdCA+IDAuMyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZXBsYXlBbm5vdGF0aW9ucyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBnZW9tOiBSZXR1cm5UeXBlPFJlZW50cnlSZW5kZXJlclsnY29tcHV0ZUxpbWJHZW9tZXRyeSddPixcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICAgIGN1cnJlbnQ6IFRlbGVtZXRyeUZyYW1lLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkcmF3UGluID0gKGZyYW1lOiBUZWxlbWV0cnlGcmFtZSB8IG51bGwsIGxhYmVsOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIG9mZnNldFk6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCFmcmFtZSB8fCBjdXJyZW50LnQgPCBmcmFtZS50IC0gMC41KSByZXR1cm47XG4gICAgICBjb25zdCBwdCA9IHRoaXMucHJvamVjdFBvaW50KGdlb20sIGZyYW1lLmFsdEttLCBmcmFtZS50aGV0YVJhZCwgc3RhdGUucGxhbmV0KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB0LngsIHB0LnksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgY3R4LmxpbmVUbyhwdC54ICsgMTgsIHB0LnkgKyBvZmZzZXRZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDE0O1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1pbih0aGlzLndpZHRoIC0gdyAtIDEyLCBwdC54ICsgMTgpO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1heCg3NiwgcHQueSArIG9mZnNldFkgLSAxMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTQsIDI4LCAwLjg4KSc7XG4gICAgICBjdHguZmlsbFJlY3QoYngsIGJ5LCB3LCAyMik7XG4gICAgICBjdHguc3Ryb2tlUmVjdChieCwgYnksIHcsIDIyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgYnggKyA3LCBieSArIDE1KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfTtcblxuICAgIGRyYXdQaW4oXG4gICAgICBzdGF0ZS5wZWFrSGVhdEZyYW1lLFxuICAgICAgYFBFQUsgSEVBVCAke01hdGgucm91bmQoc3RhdGUucGVha0hlYXRGcmFtZT8uc3VyZmFjZVRlbXBLID8/IDApLnRvTG9jYWxlU3RyaW5nKCl9IEtgLFxuICAgICAgJyNmZjk4MzgnLFxuICAgICAgLTM0LFxuICAgICk7XG4gICAgZHJhd1BpbihcbiAgICAgIHN0YXRlLnBlYWtHRnJhbWUsXG4gICAgICBgUEVBSyBHICR7KHN0YXRlLnBlYWtHRnJhbWU/LmdMb2FkID8/IDApLnRvRml4ZWQoMSl9IGdgLFxuICAgICAgJyMzOGU4ZmYnLFxuICAgICAgMjgsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01pbmlUcmFqZWN0b3J5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBfaDogbnVtYmVyLFxuICAgIHBsYW5ldDogUGxhbmV0Q29uZmlnLFxuICAgIHRyYWlsOiBUZWxlbWV0cnlGcmFtZVtdLFxuICAgIGN1cnJlbnQ6IFRlbGVtZXRyeUZyYW1lLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBib3hXID0gMTc0O1xuICAgIGNvbnN0IGJveEggPSA4NDtcbiAgICBjb25zdCB4MCA9IHcgLSBib3hXIC0gMTY7XG4gICAgY29uc3QgeTAgPSA2ODtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDEzLCAyNiwgMC44MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5maWxsUmVjdCh4MCwgeTAsIGJveFcsIGJveEgpO1xuICAgIGN0eC5zdHJva2VSZWN0KHgwLCB5MCwgYm94VywgYm94SCk7XG5cbiAgICBjdHguZm9udCA9ICdib2xkIDlweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhhZDhmZic7XG4gICAgY3R4LmZpbGxUZXh0KCdUUkFKRUNUT1JZIEFSQycsIHgwICsgOCwgeTAgKyAxMyk7XG5cbiAgICAvLyBIb3Jpem9uIGxpbmVcbiAgICBjb25zdCBiYXNlWSA9IHkwICsgYm94SCAtIDEyO1xuICAgIGNvbnN0IHRvcFkgPSB5MCArIDIyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHBsYW5ldC5zdXJmYWNlRWRnZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeDAgKyA4LCBiYXNlWSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeDAgKyBib3hXICogMC41LCBiYXNlWSAtIDYsIHgwICsgYm94VyAtIDgsIGJhc2VZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFbnRyeSBhbHRpdHVkZSBkYXNoZWQgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuMTgpJztcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4MCArIDgsIHRvcFkpO1xuICAgIGN0eC5saW5lVG8oeDAgKyBib3hXIC0gOCwgdG9wWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBQbG90IHRyYWlsXG4gICAgY29uc3QgbWF4VGhldGEgPSBNYXRoLm1heChcbiAgICAgIDAuMDMsXG4gICAgICB0cmFpbC5yZWR1Y2UoKG0sIGYpID0+IE1hdGgubWF4KG0sIGYudGhldGFSYWQpLCAwLjAzKSxcbiAgICApO1xuICAgIGlmICh0cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZThmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBweCA9IHgwICsgMTAgKyAodHJhaWxbaV0udGhldGFSYWQgLyBtYXhUaGV0YSkgKiAoYm94VyAtIDIyKTtcbiAgICAgICAgY29uc3Qgbm9ybUFsdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEuMTUsIHRyYWlsW2ldLmFsdEttIC8gcGxhbmV0LmVudHJ5QWx0S20pKTtcbiAgICAgICAgY29uc3QgcHkgPSBiYXNlWSAtIG5vcm1BbHQgKiAoYmFzZVkgLSB0b3BZKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ3VycmVudCBwcm9iZSBkb3RcbiAgICBjb25zdCBjdXJYID0geDAgKyAxMCArIChjdXJyZW50LnRoZXRhUmFkIC8gbWF4VGhldGEpICogKGJveFcgLSAyMik7XG4gICAgY29uc3QgY3VyWSA9XG4gICAgICBiYXNlWSAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEuMTUsIGN1cnJlbnQuYWx0S20gLyBwbGFuZXQuZW50cnlBbHRLbSkpICogKGJhc2VZIC0gdG9wWSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY5ODM4JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjdXJYLCBjdXJZLCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCYWRnZUlkLCBDb25jZXB0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXAge1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHRpcDogc3RyaW5nO1xuICBoaWdobGlnaHQ6ICdtaXNzaW9uJyB8ICdhbmdsZScgfCAnc2hpZWxkJyB8ICdsYXVuY2gnO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lLCBFbnRyeSBFbmdpbmVlciEnLFxuICAgIGJvZHk6ICdTcGFjZSBwcm9iZXMgYXJyaXZlIGF0IHBsYW5ldHMgbW92aW5nIHRlbnMgb2YgdGhvdXNhbmRzIG9mIGtpbG9tZXRlcnMgcGVyIGhvdXIuIEluc3RlYWQgb2YgYnVybmluZyByb2NrZXQgZnVlbCB0byBicmFrZSwgd2UgdXNlIHRoZSBwbGFuZXRcdTIwMTlzIG93biBhdG1vc3BoZXJlIHRvIHNsb3cgZG93biEnLFxuICAgIHRpcDogJ1N0YXJ0IHdpdGggRWFydGggdG8gbGVhcm4gdGhlIGNvbnRyb2xzLCB0aGVuIHVubG9jayBNYXJzLCBUaXRhbiwgVmVudXMsIGFuZCB0aGUgZXh0cmVtZSA0Ny44IGttL3MgSnVwaXRlciBlbnRyeS4nLFxuICAgIGhpZ2hsaWdodDogJ21pc3Npb24nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICcxLiBDaG9vc2UgdGhlIEVudHJ5IENvcnJpZG9yJyxcbiAgICBib2R5OiAnVGhlIEVudHJ5IEFuZ2xlIHNldHMgaG93IHN0ZWVwbHkgeW91ciBwcm9iZSBkaXZlcyBpbnRvIHRoZSBhdG1vc3BoZXJlLiBUb28gc2hhbGxvdyBhbmQgdGhlIHByb2JlIGJvdW5jZXMgb2ZmIGludG8gc3BhY2UgKFx1MjAxQ1NraXAtT3V0XHUyMDFEKS4gVG9vIHN0ZWVwIGFuZCB0aGUgYWlyIHNsYW1zIGludG8gaXQgdG9vIGhhcmQhJyxcbiAgICB0aXA6ICdVc2UgdGhlIGRhc2hlZCBncmVlbiBjb3JyaWRvciBhcmMgb24gc2NyZWVuIGFzIHlvdXIgZW5naW5lZXJpbmcgZ3VpZGUuJyxcbiAgICBoaWdobGlnaHQ6ICdhbmdsZScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIFNpemUgdGhlIEFibGF0aXZlIEhlYXQgU2hpZWxkJyxcbiAgICBib2R5OiAnQSBjYXJib24tcGhlbm9saWMgaGVhdCBzaGllbGQgcHJvdGVjdHMgdGhlIHByb2JlIGJ5IHNsb3dseSBjaGFycmluZyBhbmQgdmFwb3JpemluZyAoXHUyMDFDYWJsYXRpbmdcdTIwMUQpIHRvIGNhcnJ5IHNjb3JjaGluZyBoZWF0IGF3YXkuIFRoaWNrZXIgc2hpZWxkcyBsYXN0IGxvbmdlciwgYnV0IGV4dHJhIHdlaWdodCBtYWtlcyB0aGUgcHJvYmUgaGFyZGVyIHRvIHNsb3cgZG93bi4nLFxuICAgIHRpcDogJ01hdGNoIHNoaWVsZCB0aGlja25lc3MgdG8gdGhlIHBsYW5ldFx1MjAxOXMgc3BlZWRcdTIwMTRKdXBpdGVyIG5lZWRzIGEgbXVjaCB0aGlja2VyIHNoaWVsZCB0aGFuIE1hcnMhJyxcbiAgICBoaWdobGlnaHQ6ICdzaGllbGQnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBMYXVuY2ggJiBJbnNwZWN0IFRlbGVtZXRyeScsXG4gICAgYm9keTogJ1dhdGNoIHlvdXIgbGl2ZSBBbHRpdHVkZSwgVmVsb2NpdHksIEctRm9yY2UsIFBsYXNtYSBUZW1wZXJhdHVyZSwgYW5kIFNoaWVsZCBSZW1haW5pbmcgZHVyaW5nIGVudHJ5LiBBZnRlciBsYW5kaW5nIChvciBhIGZpZXJ5IHRlc3QhKSwgcmV2aWV3IHRoZSBUZWxlbWV0cnkgUmVwb3J0IGFuZCBwbGF5IHRoZSBTbG93LU1vdGlvbiBSZXBsYXkuJyxcbiAgICB0aXA6ICdDbGljayBMQVVOQ0ggUFJPQkUgd2hlbmV2ZXIgeW91IGFyZSByZWFkeSB0byBydW4geW91ciBmaXJzdCBhdG1vc3BoZXJpYyBlbnRyeSEnLFxuICAgIGhpZ2hsaWdodDogJ2xhdW5jaCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHRJbmZvIHtcbiAgaWQ6IENvbmNlcHRJZDtcbiAgdGl0bGU6IHN0cmluZztcbiAgdGFnbGluZTogc3RyaW5nO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xuICByZWFsTGlmZTogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRJbmZvPiA9IHtcbiAgZW50cnlfY29ycmlkb3I6IHtcbiAgICBpZDogJ2VudHJ5X2NvcnJpZG9yJyxcbiAgICB0aXRsZTogJ0VudHJ5IENvcnJpZG9yJyxcbiAgICB0YWdsaW5lOiAnVGhlIG5hcnJvdyBcdTIwMUNHb2xkaWxvY2tzXHUyMDFEIHpvbmUgaW4gdGhlIHNreScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnRXZlcnkgcGxhbmV0IGhhcyBhIHNhZmUgc2xpY2Ugb2YgYW5nbGVzIGZvciBlbnRlcmluZyBpdHMgYXRtb3NwaGVyZS4gQWltIHRvbyBzaGFsbG93IGFuZCB0aGUgcHJvYmUgc2tpcHMgYmFjayBpbnRvIHNwYWNlOyBhaW0gdG9vIHN0ZWVwIGFuZCBpbnRlbnNlIGFpciBwcmVzc3VyZSBjcnVzaGVzIG9yIG1lbHRzIHRoZSBjcmFmdC4nLFxuICAgIHJlYWxMaWZlOlxuICAgICAgJ0ZvciBBcG9sbG8gYXN0cm9uYXV0cyByZXR1cm5pbmcgZnJvbSB0aGUgTW9vbiwgaGl0dGluZyBFYXJ0aFx1MjAxOXMgZW50cnkgY29ycmlkb3Igd2FzIGxpa2UgYWltaW5nIGEgcGFwZXIgYWlycGxhbmUgdGhyb3VnaCBhIDQwLWtpbG9tZXRlciB3aW5kb3cgZnJvbSAzODQsMDAwIGtpbG9tZXRlcnMgYXdheS4nLFxuICB9LFxuICBib3dfc2hvY2s6IHtcbiAgICBpZDogJ2Jvd19zaG9jaycsXG4gICAgdGl0bGU6ICdQbGFzbWEgQm93IFNob2NrJyxcbiAgICB0YWdsaW5lOiAnQSBnbG93aW5nIGN1c2hpb24gb2Ygc3VwZXJoZWF0ZWQgZ2FzJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdBIGJsdW50IGhlYXQgc2hpZWxkIHB1c2hlcyBhIGRldGFjaGVkIHNob2NrIHdhdmUgb2YgY29tcHJlc3NlZCBhaXIgYWhlYWQgb2YgdGhlIHByb2JlLiBUaGUgYWlyIGdldHMgc28gaG90IGl0cyBhdG9tcyBzdHJpcCBhcGFydCBpbnRvIGdsb3dpbmcgcGxhc21hXHUyMDE0a2VlcGluZyBtb3N0IG9mIHRoZSBoZWF0IHNsaWdodGx5IG9mZiB0aGUgc3VyZmFjZSEnLFxuICAgIHJlYWxMaWZlOlxuICAgICAgJ0VuZ2luZWVycyBkZWxpYmVyYXRlbHkgdXNlIHJvdW5kLCBibHVudCBub3NlcyBpbnN0ZWFkIG9mIHBvaW50eSBjb25lcyBzbyB0aGUgYm93IHNob2NrIHN0YW5kcyBvZmYgdGhlIHZlaGljbGUgYW5kIGNhcnJpZXMgaGVhdCBhcm91bmQgdGhlIHNpZGVzLicsXG4gIH0sXG4gIGFibGF0aW9uOiB7XG4gICAgaWQ6ICdhYmxhdGlvbicsXG4gICAgdGl0bGU6ICdIZWF0LVNoaWVsZCBBYmxhdGlvbicsXG4gICAgdGFnbGluZTogJ1NhY3JpZmljaW5nIGxheWVycyB0byBzdGF5IGNvb2wgaW5zaWRlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdBbiBhYmxhdGl2ZSBzaGllbGQgKGxpa2UgY2FyYm9uLXBoZW5vbGljIHJlc2luKSBpbnRlbnRpb25hbGx5IGNoYXJzLCBtZWx0cywgYW5kIHZhcG9yaXplcyBsYXllciBieSBsYXllci4gVGhlIGVzY2FwaW5nIGdhcyBhYnNvcmJzIGh1Z2UgYW1vdW50cyBvZiB0aGVybWFsIGVuZXJneSBhbmQgYmxvd3MgaXQgYXdheSBpbnRvIHRoZSB3YWtlLicsXG4gICAgcmVhbExpZmU6XG4gICAgICAnRXZlbiB3aGVuIHRoZSBvdXRzaWRlIHBsYXNtYSBnbG93cyBob3R0ZXIgdGhhbiBsYXZhXHUyMDE0b3IgaG90dGVyIHRoYW4gdGhlIFN1biBvbiBKdXBpdGVyXHUyMDE0dGhlIGluc3RydW1lbnRzIGp1c3QgY2VudGltZXRlcnMgYmVoaW5kIHRoZSBhYmxhdGl2ZSBzaGllbGQgc3RheSBuZWFyIHJvb20gdGVtcGVyYXR1cmUuJyxcbiAgfSxcbiAgZ19mb3JjZToge1xuICAgIGlkOiAnZ19mb3JjZScsXG4gICAgdGl0bGU6ICdBZXJvZHluYW1pYyBHLUZvcmNlJyxcbiAgICB0YWdsaW5lOiAnSG93IGhhcmQgdGhlIGF0bW9zcGhlcmUgc2xhbXMgdGhlIGJyYWtlcycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnMSBnIGlzIHRoZSBub3JtYWwgcHVsbCBvZiBFYXJ0aFx1MjAxOXMgZ3Jhdml0eS4gRHVyaW5nIGF0bW9zcGhlcmljIGJyYWtpbmcsIGFpciBkcmFnIHB1c2hlcyBiYWNrIHNvIGhhcmQgdGhhdCBhIHByb2JlIGNhbiBmZWVsIDEwIGdcdTIwMTlzIG9uIEVhcnRoIG9yIG92ZXIgMjAwIGdcdTIwMTlzIG9uIEp1cGl0ZXJcdTIwMTRtZWFuaW5nIGV2ZXJ5dGhpbmcgaW5zaWRlIHRlbXBvcmFyaWx5IHdlaWdocyAyMDAgdGltZXMgbW9yZSEnLFxuICAgIHJlYWxMaWZlOlxuICAgICAgJ0NyZXdlZCBjYXBzdWxlcyBzdGF5IGJlbG93IH44XHUyMDEzMTIgZ1x1MjAxOXMgdG8gcHJvdGVjdCBhc3Ryb25hdXRzLCB3aGlsZSBzdHVyZHkgcm9ib3RpYyBwcm9iZXMgbGlrZSBHYWxpbGVvIGF0IEp1cGl0ZXIgYXJlIGJ1aWx0IHRvIHN1cnZpdmUgMjMwIGdcdTIwMTlzLicsXG4gIH0sXG4gIHNraXBfcmVlbnRyeToge1xuICAgIGlkOiAnc2tpcF9yZWVudHJ5JyxcbiAgICB0aXRsZTogJ1NraXAtT3V0IFRyYWplY3RvcnknLFxuICAgIHRhZ2xpbmU6ICdCb3VuY2luZyBvZmYgdGhlIGF0bW9zcGhlcmUgbGlrZSBhIGZsYXQgc3RvbmUnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1doZW4gYSBmYXN0IHByb2JlIGVudGVycyBhdCB0b28gc2hhbGxvdyBhbiBhbmdsZSwgdGhlIHBsYW5ldCBjdXJ2ZXMgYXdheSB1bmRlcm5lYXRoIGl0IHdoaWxlIHVwcGVyLWF0bW9zcGhlcmUgbGlmdCBwdXNoZXMgaXQgdXB3YXJkLiBUaGUgcHJvYmUgc2tpcHMgYmFjayBvdXQgaW50byBkZWVwIHNwYWNlIScsXG4gICAgcmVhbExpZmU6XG4gICAgICAnQ29udHJvbGxlZCBcdTIwMUNza2lwLWVudHJ5XHUyMDFEIG1hbmV1dmVycyBhcmUgYWN0dWFsbHkgdXNlZCBieSBtb2Rlcm4gY2Fwc3VsZXMgdG8gZXh0ZW5kIGxhbmRpbmcgcmFuZ2VcdTIwMTRidXQgYW4gYWNjaWRlbnRhbCBza2lwLW91dCBjYW4gc3RyYW5kIGEgcHJvYmUgaW4gb3JiaXQuJyxcbiAgfSxcbiAgcmFkaWF0aXZlX2hlYXRpbmc6IHtcbiAgICBpZDogJ3JhZGlhdGl2ZV9oZWF0aW5nJyxcbiAgICB0aXRsZTogJ1JhZGlhdGl2ZSBTaG9jayBIZWF0aW5nJyxcbiAgICB0YWdsaW5lOiAnQmxpbmRpbmcgcGxhc21hIGxpZ2h0IGhvdHRlciB0aGFuIHRoZSBTdW4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0F0IGV4dHJlbWUgc3BlZWRzIChsaWtlIFZlbnVzIG9yIEp1cGl0ZXIgYXQgNDcuOCBrbS9zKSwgdGhlIHZpb2xldC1jeWFuIHBsYXNtYSBib3cgc2hvY2sgZ2xvd3Mgc28gZmllcmNlbHkgdGhhdCBwdXJlIGxpZ2h0IHJhZGlhdGlvbiBjb29rcyB0aGUgaGVhdCBzaGllbGQgZmFzdGVyIHRoYW4gaG90IGFpciBjb250YWN0IGFsb25lIScsXG4gICAgcmVhbExpZmU6XG4gICAgICAnQXQgSnVwaXRlciwgcmFkaWF0aXZlIGhlYXRpbmcgdHVybmVkIHRoZSBzaG9jayBsYXllciBob3R0ZXIgdGhhbiB0aGUgc3VyZmFjZSBvZiB0aGUgU3VuICh+MTUsMDAwIEspLCByZXF1aXJpbmcgaGVhdnkgY2FyYm9uLXBoZW5vbGljIHNoaWVsZGluZy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBCYWRnZUluZm8ge1xuICBpZDogQmFkZ2VJZDtcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBpY29uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBCQURHRVM6IFJlY29yZDxCYWRnZUlkLCBCYWRnZUluZm8+ID0ge1xuICBtaXNzaW9uX2NsZWFyZWQ6IHtcbiAgICBpZDogJ21pc3Npb25fY2xlYXJlZCcsXG4gICAgbmFtZTogJ1NhZmUgRW50cnknLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29tcGxldGVkIGF0bW9zcGhlcmljIGVudHJ5IHdpdGhvdXQgc2tpcHBpbmcgb3V0IG9yIGZhaWxpbmcuJyxcbiAgICBpY29uOiAnXHUyNjA1JyxcbiAgfSxcbiAgY29ycmlkb3JfYWNlOiB7XG4gICAgaWQ6ICdjb3JyaWRvcl9hY2UnLFxuICAgIG5hbWU6ICdDb3JyaWRvciBBY2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnS2VwdCBwZWFrIGRlY2VsZXJhdGlvbiBjb21mb3J0YWJseSBiZWxvdyA3MiUgb2Ygc3RydWN0dXJhbCBHLWxpbWl0LicsXG4gICAgaWNvbjogJ1x1MjVDRScsXG4gIH0sXG4gIHRoZXJtYWxfc3Vydml2b3I6IHtcbiAgICBpZDogJ3RoZXJtYWxfc3Vydml2b3InLFxuICAgIG5hbWU6ICdUaGVybWFsIFN1cnZpdm9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xhbmRlZCB3aXRoIGF0IGxlYXN0IDI1JSBvZiB0aGUgYWJsYXRpdmUgaGVhdCBzaGllbGQgaW50YWN0LicsXG4gICAgaWNvbjogJ1x1MjVDNicsXG4gIH0sXG4gIG1pbmltYWxpc3Rfc2hpZWxkOiB7XG4gICAgaWQ6ICdtaW5pbWFsaXN0X3NoaWVsZCcsXG4gICAgbmFtZTogJ01pbmltYWxpc3QgU2hpZWxkJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N1Y2NlZWRlZCB3aXRoIGEgbGVhbiwgbWFzcy1zYXZpbmcgaGVhdCBzaGllbGQgZGVzaWduLicsXG4gICAgaWNvbjogJ1x1MjZBMScsXG4gIH0sXG59O1xuIiwgImltcG9ydCB7IEJBREdFUywgQ09OQ0VQVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgY29tcHV0ZVRvdGFsTWFzc0tnIH0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IFBMQU5FVF9PUkRFUiwgUExBTkVUUyB9IGZyb20gJy4vcGxhbmV0cyc7XG5pbXBvcnQge1xuICBDb25jZXB0SWQsXG4gIE1pc3Npb25SZXBvcnQsXG4gIFBsYW5ldENvbmZpZyxcbiAgUGxhbmV0SWQsXG4gIFNhdmVEYXRhLFxuICBTaW1QaGFzZSxcbiAgVGVsZW1ldHJ5RnJhbWUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UGxhbmV0OiAoaWQ6IFBsYW5ldElkKSA9PiB2b2lkO1xuICBvbkFuZ2xlQ2hhbmdlOiAoYW5nbGVEZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TaGllbGRDaGFuZ2U6IChzaGllbGRNbTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxhdW5jaDogKCkgPT4gdm9pZDtcbiAgb25UaW1lU2NhbGU6IChzY2FsZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB2b2lkO1xuICBvbkFib3J0VG9QcmVwOiAoKSA9PiB2b2lkO1xuICBvblN0YXJ0UmVwbGF5OiAoKSA9PiB2b2lkO1xuICBvbkZpbmlzaFJlcGxheTogKCkgPT4gdm9pZDtcbiAgb25SZXRyeU1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uTmV4dFBsYW5ldDogKGlkOiBQbGFuZXRJZCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ29tcGxldGU6ICgpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdERpc21pc3M6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU2FuZGJveDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlVJIHtcbiAgcHJpdmF0ZSBjYjogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIHByZXBQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVwLXBhbmVsJykhO1xuICBwcml2YXRlIGZsaWdodEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGlnaHQtaHVkJykhO1xuICBwcml2YXRlIHJlcG9ydE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1tb2RhbCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLW1vZGFsJykhO1xuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIG1pc3Npb25Nb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLW1vZGFsJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWFuZ2xlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJTaGllbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXNoaWVsZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFuZ2xlJykhO1xuICBwcml2YXRlIHZhbFNoaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2hpZWxkJykhO1xuICBwcml2YXRlIGhpbnRBbmdsZVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LWFuZ2xlLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBoaW50U2hpZWxkTWFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXNoaWVsZC1tYXNzJykhO1xuXG4gIHByaXZhdGUgYnRuU3BlZWQxeCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMXgnKSE7XG4gIHByaXZhdGUgYnRuU3BlZWQyeCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMngnKSE7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgZmxpZ2h0VGltZUJ0bnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxpZ2h0LXRpbWUtYnRucycpITtcbiAgcHJpdmF0ZSByZXBsYXlDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBsYXktY29udHJvbHMnKSE7XG5cbiAgcHJpdmF0ZSBuZXh0UGxhbmV0SWQ6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5zbGlkZXJBbmdsZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25BbmdsZUNoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFuZ2xlLWRlYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heChcbiAgICAgICAgcGFyc2VGbG9hdCh0aGlzLnNsaWRlckFuZ2xlLm1pbiksXG4gICAgICAgIE1hdGgucm91bmQoKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSkgLSAwLjIpICogMTApIC8gMTAsXG4gICAgICApO1xuICAgICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIHRoaXMuY2Iub25BbmdsZUNoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFuZ2xlLWluYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1pbihcbiAgICAgICAgcGFyc2VGbG9hdCh0aGlzLnNsaWRlckFuZ2xlLm1heCksXG4gICAgICAgIE1hdGgucm91bmQoKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSkgKyAwLjIpICogMTApIC8gMTAsXG4gICAgICApO1xuICAgICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIHRoaXMuY2Iub25BbmdsZUNoYW5nZShuZXh0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyU2hpZWxkLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblNoaWVsZENoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyU2hpZWxkLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaGllbGQtZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KFxuICAgICAgICBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyU2hpZWxkLm1pbiksXG4gICAgICAgIE1hdGgucm91bmQocGFyc2VGbG9hdCh0aGlzLnNsaWRlclNoaWVsZC52YWx1ZSkgLSA0KSxcbiAgICAgICk7XG4gICAgICB0aGlzLnNsaWRlclNoaWVsZC52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIHRoaXMuY2Iub25TaGllbGRDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaGllbGQtaW5jJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWluKFxuICAgICAgICBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyU2hpZWxkLm1heCksXG4gICAgICAgIE1hdGgucm91bmQocGFyc2VGbG9hdCh0aGlzLnNsaWRlclNoaWVsZC52YWx1ZSkgKyA0KSxcbiAgICAgICk7XG4gICAgICB0aGlzLnNsaWRlclNoaWVsZC52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIHRoaXMuY2Iub25TaGllbGRDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25MYXVuY2goKSk7XG4gICAgdGhpcy5idG5TcGVlZDF4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRpbWVTY2FsZSgxKSk7XG4gICAgdGhpcy5idG5TcGVlZDJ4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRpbWVTY2FsZSgyKSk7XG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVQYXVzZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFib3J0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkFib3J0VG9QcmVwKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktcmVzdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydFJlcGxheSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1kb25lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkZpbmlzaFJlcGxheSgpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwLXJlcGxheScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydFJlcGxheSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcC1yZXRyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXRyeU1pc3Npb24oKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXAtbmV4dCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm5leHRQbGFuZXRJZCkgdGhpcy5jYi5vbk5leHRQbGFuZXQodGhpcy5uZXh0UGxhbmV0SWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICAvLyBUdXRvcmlhbCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZVR1dG9yaWFsKCk7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDb21wbGV0ZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhpZGVUdXRvcmlhbCgpO1xuICAgICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDb21wbGV0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ29uY2VwdCBwb3AtdXBcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbi1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZUNvbmNlcHQoKTtcbiAgICAgIHRoaXMuY2Iub25Db25jZXB0RGlzbWlzcygpO1xuICAgIH0pO1xuXG4gICAgLy8gTWlzc2lvbiAvIEdsb3NzYXJ5IG1vZGFsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1taXNzaW9ucycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3Blbk1pc3Npb25Nb2RhbCgnbWlzc2lvbnMnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuTWlzc2lvbk1vZGFsKCdnbG9zc2FyeScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kYWwtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1pc3Npb25Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLW1pc3Npb25zJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zd2l0Y2hNb2RhbFRhYignbWlzc2lvbnMnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zd2l0Y2hNb2RhbFRhYignZ2xvc3NhcnknKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS10dXRvcmlhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubWlzc2lvbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaG93VHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhbmRib3gtdG9nZ2xlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZVNhbmRib3goKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNldFNjcmVlbihpc1RpdGxlOiBib29sZWFuLCBwaGFzZTogU2ltUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5wcmVwUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSB8fCBwaGFzZSAhPT0gJ3ByZXAnKTtcbiAgICB0aGlzLmZsaWdodEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlIHx8IChwaGFzZSAhPT0gJ2ZsaWdodCcgJiYgcGhhc2UgIT09ICdyZXBsYXknKSk7XG4gICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlIHx8IHBoYXNlICE9PSAncmVwb3J0Jyk7XG5cbiAgICB0aGlzLmZsaWdodFRpbWVCdG5zLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnZmxpZ2h0Jyk7XG4gICAgdGhpcy5yZXBsYXlDb250cm9scy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3JlcGxheScpO1xuICB9XG5cbiAgc3luY1ByZXBVSShwbGFuZXQ6IFBsYW5ldENvbmZpZywgYW5nbGVEZWc6IG51bWJlciwgc2hpZWxkTW06IG51bWJlciwgdG90YWxTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wbGFuZXQtbmFtZScpIS50ZXh0Q29udGVudCA9IHBsYW5ldC5uYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wbGFuZXQtc3BlZWQnKSEudGV4dENvbnRlbnQgPSBgJHtwbGFuZXQuZW50cnlTcGVlZEttUy50b0ZpeGVkKDEpfSBrbS9zYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhLnRleHRDb250ZW50ID0gYFNDT1JFICR7dG90YWxTY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlcC1taXNzaW9uLXRpdGxlJykhLnRleHRDb250ZW50ID0gYCR7cGxhbmV0Lm5hbWV9IFx1MDBCNyAke3BsYW5ldC5zdWJ0aXRsZX1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVwLW1pc3Npb24tYnJpZWYnKSEudGV4dENvbnRlbnQgPSBwbGFuZXQuYnJpZWZpbmc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXAtcGxhbmV0LW1ldGEnKSEudGV4dENvbnRlbnQgPVxuICAgICAgYEVOVFJZICR7cGxhbmV0LmVudHJ5U3BlZWRLbVN9IGttL3MgXHUwMEI3IExJTUlUICR7cGxhbmV0Lm1heEd9IGcgXHUwMEI3IGdcdTIwODAgJHtwbGFuZXQuc3VyZmFjZUdyYXZpdHl9IG0vc1x1MDBCMmA7XG5cbiAgICB0aGlzLnNsaWRlckFuZ2xlLm1pbiA9IFN0cmluZyhwbGFuZXQuYW5nbGVNaW5EZWcpO1xuICAgIHRoaXMuc2xpZGVyQW5nbGUubWF4ID0gU3RyaW5nKHBsYW5ldC5hbmdsZU1heERlZyk7XG4gICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyhhbmdsZURlZyk7XG4gICAgdGhpcy52YWxBbmdsZS50ZXh0Q29udGVudCA9IGAke2FuZ2xlRGVnLnRvRml4ZWQoMSl9XHUwMEIwYDtcblxuICAgIGlmIChhbmdsZURlZyA+IHBsYW5ldC5jb3JyaWRvckhpbnRNYXhEZWcpIHtcbiAgICAgIHRoaXMuaGludEFuZ2xlU3RhdHVzLnRleHRDb250ZW50ID0gJ1NIQUxMT1cgXHUwMEI3IFNLSVAtT1VUIFJJU0snO1xuICAgICAgdGhpcy5oaW50QW5nbGVTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy10YWcgc3RhdHVzLXdhcm4nO1xuICAgIH0gZWxzZSBpZiAoYW5nbGVEZWcgPCBwbGFuZXQuY29ycmlkb3JIaW50TWluRGVnKSB7XG4gICAgICB0aGlzLmhpbnRBbmdsZVN0YXR1cy50ZXh0Q29udGVudCA9ICdTVEVFUCBcdTAwQjcgSElHSCBIRUFUIC8gRyc7XG4gICAgICB0aGlzLmhpbnRBbmdsZVN0YXR1cy5jbGFzc05hbWUgPSAnc3RhdHVzLXRhZyBzdGF0dXMtZGFuZ2VyJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaW50QW5nbGVTdGF0dXMudGV4dENvbnRlbnQgPSAnSU4gVEFSR0VUIENPUlJJRE9SJztcbiAgICAgIHRoaXMuaGludEFuZ2xlU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtdGFnIHN0YXR1cy1vayc7XG4gICAgfVxuXG4gICAgdGhpcy5zbGlkZXJTaGllbGQubWluID0gU3RyaW5nKHBsYW5ldC5zaGllbGRNaW5NbSk7XG4gICAgdGhpcy5zbGlkZXJTaGllbGQubWF4ID0gU3RyaW5nKHBsYW5ldC5zaGllbGRNYXhNbSk7XG4gICAgdGhpcy5zbGlkZXJTaGllbGQudmFsdWUgPSBTdHJpbmcoc2hpZWxkTW0pO1xuICAgIHRoaXMudmFsU2hpZWxkLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzaGllbGRNbSl9IG1tYDtcblxuICAgIGNvbnN0IHRvdGFsTWFzcyA9IE1hdGgucm91bmQoY29tcHV0ZVRvdGFsTWFzc0tnKHBsYW5ldCwgc2hpZWxkTW0pKTtcbiAgICB0aGlzLmhpbnRTaGllbGRNYXNzLnRleHRDb250ZW50ID0gYFRPVEFMIE1BU1M6ICR7dG90YWxNYXNzfSBrZ2A7XG4gIH1cblxuICB1cGRhdGVGbGlnaHRIVUQoXG4gICAgcGxhbmV0OiBQbGFuZXRDb25maWcsXG4gICAgZnJhbWU6IFRlbGVtZXRyeUZyYW1lLFxuICAgIHRpbWVTY2FsZTogbnVtYmVyLFxuICAgIHBhdXNlZDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ctYWx0JykhLnRleHRDb250ZW50ID0gYCR7ZnJhbWUuYWx0S20udG9GaXhlZCgxKX0ga21gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLXZlbCcpIS50ZXh0Q29udGVudCA9IGAke2ZyYW1lLnNwZWVkS21TLnRvRml4ZWQoMil9IGttL3NgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLWxvYWQnKSEudGV4dENvbnRlbnQgPSBgJHtmcmFtZS5nTG9hZC50b0ZpeGVkKDEpfSBnYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZy1zaGllbGQnKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGZyYW1lLnNoaWVsZFBjdCkpfSVgO1xuXG4gICAgY29uc3QgdGVtcEsgPSBNYXRoLnJvdW5kKGZyYW1lLnN1cmZhY2VUZW1wSyk7XG4gICAgY29uc3QgdGVtcEMgPSBNYXRoLnJvdW5kKGZyYW1lLnN1cmZhY2VUZW1wSyAtIDI3My4xNSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ctdGVtcCcpIS50ZXh0Q29udGVudCA9IGAke3RlbXBLLnRvTG9jYWxlU3RyaW5nKCl9IEtgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLXRlbXAtYycpIS50ZXh0Q29udGVudCA9IGAke3RlbXBDLnRvTG9jYWxlU3RyaW5nKCl9IFx1MDBCMENgO1xuXG4gICAgY29uc3QgZ1JhdGlvID0gTWF0aC5taW4oMTAwLCAoZnJhbWUuZ0xvYWQgLyBwbGFuZXQubWF4RykgKiAxMDApO1xuICAgIGNvbnN0IGJhckcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWcnKSE7XG4gICAgYmFyRy5zdHlsZS53aWR0aCA9IGAke2dSYXRpb30lYDtcbiAgICBiYXJHLmNsYXNzTmFtZSA9IGBnYXVnZS1maWxsICR7Z1JhdGlvID4gODAgPyAncmVkJyA6IGdSYXRpbyA+IDU1ID8gJ2FtYmVyJyA6ICdjeWFuJ31gO1xuXG4gICAgY29uc3QgYmFyU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1zaGllbGQnKSE7XG4gICAgYmFyU2hpZWxkLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBmcmFtZS5zaGllbGRQY3QpKX0lYDtcbiAgICBiYXJTaGllbGQuY2xhc3NOYW1lID0gYGdhdWdlLWZpbGwgJHtcbiAgICAgIGZyYW1lLnNoaWVsZFBjdCA8IDIyID8gJ3JlZCcgOiBmcmFtZS5zaGllbGRQY3QgPCA1MCA/ICdhbWJlcicgOiAnZ3JlZW4nXG4gICAgfWA7XG5cbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihmcmFtZS50IC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmZsb29yKGZyYW1lLnQgJSA2MCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ctbWV0JykhLnRleHRDb250ZW50ID1cbiAgICAgIGBUKyAke1N0cmluZyhtaW5zKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzZWNzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG5cbiAgICB0aGlzLmJ0blNwZWVkMXguY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXBhdXNlZCAmJiB0aW1lU2NhbGUgPT09IDEpO1xuICAgIHRoaXMuYnRuU3BlZWQyeC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhcGF1c2VkICYmIHRpbWVTY2FsZSA9PT0gMik7XG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwYXVzZWQpO1xuICAgIHRoaXMuYnRuUGF1c2UudGV4dENvbnRlbnQgPSBwYXVzZWQgPyAnUkVTVU1FJyA6ICdQQVVTRSc7XG4gIH1cblxuICBzaG93UmVwb3J0KHJlcG9ydDogTWlzc2lvblJlcG9ydCwgc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBpc1N1Y2Nlc3MgPSByZXBvcnQub3V0Y29tZSA9PT0gJ3NhZmVfbGFuZGluZyc7XG4gICAgY29uc3Qgc3RhdHVzQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1zdGF0dXMtYmFyJykhO1xuICAgIHN0YXR1c0Jhci50ZXh0Q29udGVudCA9IGlzU3VjY2VzcyA/ICdNSVNTSU9OIFNVQ0NFU1MgXHUwMEI3IFRFTEVNRVRSWSBWRVJJRklFRCcgOiAnRU5UUlkgQU5PTUFMWSBcdTAwQjcgVEVMRU1FVFJZIExPRyc7XG4gICAgc3RhdHVzQmFyLmNsYXNzTmFtZSA9IGByZXBvcnQtc3RhdHVzLWJhciAke2lzU3VjY2VzcyA/ICdzdWNjZXNzJyA6ICdmYWlsJ31gO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC10aXRsZScpIS50ZXh0Q29udGVudCA9IHJlcG9ydC5vdXRjb21lVGl0bGU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1leHBsYW5hdGlvbicpIS50ZXh0Q29udGVudCA9IHJlcG9ydC5vdXRjb21lRXhwbGFuYXRpb247XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1wZWFrLWcnKSEudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQucGVha0cudG9GaXhlZCgxKX0gZ2A7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1wZWFrLXRlbXAnKSEudGV4dENvbnRlbnQgPVxuICAgICAgYCR7TWF0aC5yb3VuZChyZXBvcnQucGVha1RlbXBLKS50b0xvY2FsZVN0cmluZygpfSBLYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXBlYWstZmx1eCcpIS50ZXh0Q29udGVudCA9IGAke3JlcG9ydC5wZWFrSGVhdEZsdXhNVy50b0ZpeGVkKDEpfSBNVy9tXHUwMEIyYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLWFibGF0ZWQnKSEudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQuc2hpZWxkTWFzc0FibGF0ZWRLZy50b0ZpeGVkKDEpfSBrZ2A7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1zaGllbGQtcmVtJykhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChyZXBvcnQuZmluYWxTaGllbGRQY3QpfSVgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtc2NvcmUnKSEudGV4dENvbnRlbnQgPSBgKyR7cmVwb3J0LnNjb3JlQXdhcmRlZH1gO1xuXG4gICAgY29uc3QgYmFkZ2VzUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1iYWRnZXMtcm93JykhO1xuICAgIGJhZGdlc1Jvdy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAocmVwb3J0LmJhZGdlc0Vhcm5lZC5sZW5ndGggPT09IDApIHtcbiAgICAgIGJhZGdlc1Jvdy5pbm5lckhUTUwgPVxuICAgICAgICAnPHNwYW4gY2xhc3M9XCJtaWNyby1ub3RlXCI+Tm8gbWFzdGVyeSBiYWRnZXMgdGhpcyBydW5cdTIwMTRhZGp1c3QgYW5nbGUgb3Igc2hpZWxkIGFuZCByZXRyeSE8L3NwYW4+JztcbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCBiaWQgb2YgcmVwb3J0LmJhZGdlc0Vhcm5lZCkge1xuICAgICAgICBjb25zdCBpbmZvID0gQkFER0VTW2JpZF07XG4gICAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGVsLmNsYXNzTmFtZSA9ICdiYWRnZS1waWxsJztcbiAgICAgICAgZWwudGl0bGUgPSBpbmZvLmRlc2NyaXB0aW9uO1xuICAgICAgICBlbC50ZXh0Q29udGVudCA9IGAke2luZm8uaWNvbn0gJHtpbmZvLm5hbWV9YDtcbiAgICAgICAgYmFkZ2VzUm93LmFwcGVuZENoaWxkKGVsKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB1bmxvY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXVubG9jay1iYW5uZXInKSE7XG4gICAgY29uc3QgaWR4ID0gUExBTkVUX09SREVSLmluZGV4T2YocmVwb3J0LnBsYW5ldElkKTtcbiAgICBjb25zdCBuZXh0SWQgPSBpZHggKyAxIDwgUExBTkVUX09SREVSLmxlbmd0aCA/IFBMQU5FVF9PUkRFUltpZHggKyAxXSA6IG51bGw7XG4gICAgY29uc3QgbmV4dFVubG9ja2VkID1cbiAgICAgIG5leHRJZCAhPT0gbnVsbCAmJlxuICAgICAgKHNhdmUuc2FuZGJveFVubG9ja0FsbCB8fFxuICAgICAgICBzYXZlLmNvbXBsZXRlZFBsYW5ldHMuaW5jbHVkZXMocmVwb3J0LnBsYW5ldElkKSB8fFxuICAgICAgICByZXBvcnQubmV3bHlVbmxvY2tlZFBsYW5ldCA9PT0gbmV4dElkKTtcblxuICAgIGlmIChyZXBvcnQubmV3bHlVbmxvY2tlZFBsYW5ldCkge1xuICAgICAgdW5sb2NrQmFubmVyLnRleHRDb250ZW50ID0gYE5FVyBNSVNTSU9OIFVOTE9DS0VEOiAke1BMQU5FVFNbcmVwb3J0Lm5ld2x5VW5sb2NrZWRQbGFuZXRdLm5hbWUudG9VcHBlckNhc2UoKX0gKCR7UExBTkVUU1tyZXBvcnQubmV3bHlVbmxvY2tlZFBsYW5ldF0uZW50cnlTcGVlZEttU30ga20vcylgO1xuICAgICAgdW5sb2NrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB1bmxvY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYnRuTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwLW5leHQnKSE7XG4gICAgaWYgKGlzU3VjY2VzcyAmJiBuZXh0SWQgJiYgbmV4dFVubG9ja2VkKSB7XG4gICAgICB0aGlzLm5leHRQbGFuZXRJZCA9IG5leHRJZDtcbiAgICAgIGJ0bk5leHQudGV4dENvbnRlbnQgPSBgTkVYVDogJHtQTEFORVRTW25leHRJZF0ubmFtZS50b1VwcGVyQ2FzZSgpfSBcdTIxOTJgO1xuICAgICAgYnRuTmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXh0UGxhbmV0SWQgPSBudWxsO1xuICAgICAgYnRuTmV4dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICByZW5kZXJNaXNzaW9uQ2FyZHMoY3VycmVudElkOiBQbGFuZXRJZCwgc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tY2FyZHMtZ3JpZCcpITtcbiAgICBncmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3Qgc2FuZGJveEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2FuZGJveC10b2dnbGUnKSE7XG4gICAgc2FuZGJveEJ0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgQUxMOiAke3NhdmUuc2FuZGJveFVubG9ja0FsbCA/ICdPTicgOiAnT0ZGJ31gO1xuICAgIHNhbmRib3hCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc2F2ZS5zYW5kYm94VW5sb2NrQWxsKTtcblxuICAgIFBMQU5FVF9PUkRFUi5mb3JFYWNoKChpZCwgaW5kZXgpID0+IHtcbiAgICAgIGNvbnN0IHAgPSBQTEFORVRTW2lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID1cbiAgICAgICAgaW5kZXggPT09IDAgfHxcbiAgICAgICAgc2F2ZS5zYW5kYm94VW5sb2NrQWxsIHx8XG4gICAgICAgIHNhdmUuY29tcGxldGVkUGxhbmV0cy5pbmNsdWRlcyhQTEFORVRfT1JERVJbaW5kZXggLSAxXSkgfHxcbiAgICAgICAgc2F2ZS5jb21wbGV0ZWRQbGFuZXRzLmluY2x1ZGVzKGlkKTtcbiAgICAgIGNvbnN0IGJhZGdlcyA9IHNhdmUuYmFkZ2VzQnlQbGFuZXRbaWRdID8/IFtdO1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYG1pc3Npb24tY2FyZCR7aWQgPT09IGN1cnJlbnRJZCA/ICcgc2VsZWN0ZWQnIDogJyd9JHt1bmxvY2tlZCA/ICcnIDogJyBsb2NrZWQnfWA7XG4gICAgICBjYXJkLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzaW9uLWNhcmQtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHtwLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPiR7dW5sb2NrZWQgPyAoYmFkZ2VzLmxlbmd0aCA+IDAgPyAnXHUyNjA1Jy5yZXBlYXQoYmFkZ2VzLmxlbmd0aCkgOiAnUkVBRFknKSA6ICdMT0NLRUQnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzaW9uLWNhcmQtc3ViXCI+JHtwLnN1YnRpdGxlfSBcdTAwQjcgJHtwLmVudHJ5U3BlZWRLbVN9IGttL3M8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1pc3Npb24tY2FyZC1tZXRhXCI+JHtwLmRpZmZpY3VsdHl9IFx1MDBCNyBNYXggJHtwLm1heEd9IGc8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLm1pc3Npb25Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLmNiLm9uU2VsZWN0UGxhbmV0KGlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWdsb3NzYXJ5JykhO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpKSB7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8aDM+JHtjLnRpdGxlfSBcdTIwMTQgJHtjLnRhZ2xpbmV9PC9oMz5cbiAgICAgICAgPHA+JHtjLmV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtjb2xvcjojOWFlYWZmO1wiPjxzdHJvbmc+UmVhbC1Xb3JsZCBTY2llbmNlOjwvc3Ryb25nPiAke2MucmVhbExpZmV9PC9wPlxuICAgICAgYDtcbiAgICAgIGxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICB9XG5cbiAgc2hvd1R1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtYW5nbGUtYmxvY2snKT8uY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtcHVsc2UnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1zaGllbGQtYmxvY2snKT8uY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtcHVsc2UnKTtcbiAgfVxuXG4gIGlzVHV0b3JpYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1jb3VudGVyJykhLnRleHRDb250ZW50ID1cbiAgICAgIGBFTkdJTkVFUklORyBCUklFRklORyBcdTAwQjcgU1RFUCAke3RoaXMudHV0b3JpYWxTdGVwICsgMX0gT0YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRpdGxlJykhLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSEudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXAnKSEudGV4dENvbnRlbnQgPSBgVElQOiAke3N0ZXAudGlwfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTVEFSVCBNSVNTSU9OJyA6ICdORVhUIFx1MjE5Mic7XG5cbiAgICBkb2N1bWVudFxuICAgICAgLmdldEVsZW1lbnRCeUlkKCdjdHJsLWFuZ2xlLWJsb2NrJylcbiAgICAgID8uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBzdGVwLmhpZ2hsaWdodCA9PT0gJ2FuZ2xlJyk7XG4gICAgZG9jdW1lbnRcbiAgICAgIC5nZXRFbGVtZW50QnlJZCgnY3RybC1zaGllbGQtYmxvY2snKVxuICAgICAgPy5jbGFzc0xpc3QudG9nZ2xlKCd0dXRvcmlhbC1wdWxzZScsIHN0ZXAuaGlnaGxpZ2h0ID09PSAnc2hpZWxkJyk7XG4gIH1cblxuICBzaG93Q29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IENPTkNFUFRTW2lkXTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uLXRpdGxlJykhLnRleHRDb250ZW50ID0gYy50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uLXRhZ2xpbmUnKSEudGV4dENvbnRlbnQgPSBjLnRhZ2xpbmU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nvbi1ib2R5JykhLnRleHRDb250ZW50ID0gYy5leHBsYW5hdGlvbjtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uLXJlYWxsaWZlJykhLnRleHRDb250ZW50ID0gYFJlYWwtV29ybGQgU2NpZW5jZTogJHtjLnJlYWxMaWZlfWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBoaWRlQ29uY2VwdCgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGlzQ29uY2VwdE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgb3Blbk1pc3Npb25Nb2RhbCh0YWI6ICdtaXNzaW9ucycgfCAnZ2xvc3NhcnknKTogdm9pZCB7XG4gICAgdGhpcy5zd2l0Y2hNb2RhbFRhYih0YWIpO1xuICAgIHRoaXMubWlzc2lvbk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgY2xvc2VNaXNzaW9uTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHN3aXRjaE1vZGFsVGFiKHRhYjogJ21pc3Npb25zJyB8ICdnbG9zc2FyeScpOiB2b2lkIHtcbiAgICBjb25zdCBpc01pc3Npb25zID0gdGFiID09PSAnbWlzc2lvbnMnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLW1vZGFsLWhlYWRpbmcnKSEudGV4dENvbnRlbnQgPSBpc01pc3Npb25zXG4gICAgICA/ICdQTEFORVRBUlkgTUlTU0lPTlMnXG4gICAgICA6ICdBRVJPVEhFUk1PRFlOQU1JQ1MgR0xPU1NBUlknO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItbWlzc2lvbnMnKSEuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNNaXNzaW9ucyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1nbG9zc2FyeScpIS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhaXNNaXNzaW9ucyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLW1pc3Npb25zJykhLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc01pc3Npb25zKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtZ2xvc3NhcnknKSEuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNNaXNzaW9ucyk7XG4gIH1cblxuICB1cGRhdGVNdXRlQnV0dG9uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgYnVpbGRNaXNzaW9uUmVwb3J0LFxuICBjcmVhdGVGbGlnaHRTaW11bGF0aW9uLFxuICBGbGlnaHRTaW11bGF0aW9uLFxuICBwcmVkaWN0VHJhamVjdG9yeUFyYyxcbiAgUHJldmlld1BvaW50LFxuICBzdGVwRmxpZ2h0U2ltdWxhdGlvbixcbn0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IFBMQU5FVF9PUkRFUiwgUExBTkVUUyB9IGZyb20gJy4vcGxhbmV0cyc7XG5pbXBvcnQgeyBSZWVudHJ5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIENvbmNlcHRJZCxcbiAgR2FtZVNjcmVlbixcbiAgTWlzc2lvblJlcG9ydCxcbiAgUGxhbmV0SWQsXG4gIFNhdmVEYXRhLFxuICBTaW1QaGFzZSxcbiAgVGVsZW1ldHJ5RnJhbWUsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiVUkgfSBmcm9tICcuL3VpJztcblxuY29uc3QgU0FWRV9LRVkgPSAnaGVhdHNoaWVsZF9yZWVudHJ5X2xhYl92MSc7XG5jb25zdCBTSU1fQkFTRV9SQVRFID0gMTQuMDsgLy8gc2ltIHNlY29uZHMgcGVyIHJlYWwgc2Vjb25kIGF0IDF4XG5jb25zdCBSRVBMQVlfU1BFRURfUkFUSU8gPSAwLjM1OyAvLyBzbG93LW1vdGlvbiByZXBsYXkgc3BlZWQgcmVsYXRpdmUgdG8gMXggcGxheWJhY2tcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY29tcGxldGVkUGxhbmV0czogW10sXG4gIGJhZGdlc0J5UGxhbmV0OiB7fSxcbiAgYmVzdFNjb3JlQnlQbGFuZXQ6IHt9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIHNhbmRib3hVbmxvY2tBbGw6IGZhbHNlLFxuICB0b3RhbFNjb3JlOiAwLFxufTtcblxuZnVuY3Rpb24gaHlkcmF0ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IHZhbGlkUGxhbmV0cyA9IG5ldyBTZXQ8UGxhbmV0SWQ+KFBMQU5FVF9PUkRFUik7XG4gIGNvbnN0IGNvbXBsZXRlZFBsYW5ldHMgPSBBcnJheS5pc0FycmF5KG9iai5jb21wbGV0ZWRQbGFuZXRzKVxuICAgID8gb2JqLmNvbXBsZXRlZFBsYW5ldHMuZmlsdGVyKChwKTogcCBpcyBQbGFuZXRJZCA9PiB2YWxpZFBsYW5ldHMuaGFzKHAgYXMgUGxhbmV0SWQpKVxuICAgIDogW107XG4gIHJldHVybiB7XG4gICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgLi4ub2JqLFxuICAgIGNvbXBsZXRlZFBsYW5ldHMsXG4gICAgYmFkZ2VzQnlQbGFuZXQ6XG4gICAgICBvYmouYmFkZ2VzQnlQbGFuZXQgJiYgdHlwZW9mIG9iai5iYWRnZXNCeVBsYW5ldCA9PT0gJ29iamVjdCcgPyBvYmouYmFkZ2VzQnlQbGFuZXQgOiB7fSxcbiAgICBiZXN0U2NvcmVCeVBsYW5ldDpcbiAgICAgIG9iai5iZXN0U2NvcmVCeVBsYW5ldCAmJiB0eXBlb2Ygb2JqLmJlc3RTY29yZUJ5UGxhbmV0ID09PSAnb2JqZWN0J1xuICAgICAgICA/IG9iai5iZXN0U2NvcmVCeVBsYW5ldFxuICAgICAgICA6IHt9LFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShvYmouc2VlbkNvbmNlcHRzKSA/IG9iai5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihvYmoudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIHNhbmRib3hVbmxvY2tBbGw6IEJvb2xlYW4ob2JqLnNhbmRib3hVbmxvY2tBbGwpLFxuICAgIHRvdGFsU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmoudG90YWxTY29yZSkgPyBOdW1iZXIob2JqLnRvdGFsU2NvcmUpIDogMCxcbiAgfTtcbn1cblxuY2xhc3MgUmVlbnRyeUxhYkdhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBSZWVudHJ5UmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIHVpOiBMYWJVSTtcblxuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogU2ltUGhhc2UgPSAncHJlcCc7XG4gIHByaXZhdGUgcGxhbmV0SWQ6IFBsYW5ldElkID0gJ2VhcnRoJztcbiAgcHJpdmF0ZSBlbnRyeUFuZ2xlRGVnID0gUExBTkVUUy5lYXJ0aC5hbmdsZURlZmF1bHREZWc7XG4gIHByaXZhdGUgc2hpZWxkTW0gPSBQTEFORVRTLmVhcnRoLnNoaWVsZERlZmF1bHRNbTtcbiAgcHJpdmF0ZSB0aW1lU2NhbGUgPSAxO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2ltOiBGbGlnaHRTaW11bGF0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJldmlld1BvaW50czogUHJldmlld1BvaW50W10gPSBbXTtcbiAgcHJpdmF0ZSBsYXN0UmVwb3J0OiBNaXNzaW9uUmVwb3J0IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUmVwbGF5IHN0YXRlXG4gIHByaXZhdGUgcmVwbGF5VGltZVMgPSAwO1xuICBwcml2YXRlIHJlcGxheUZyYW1lOiBUZWxlbWV0cnlGcmFtZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlcGxheVRyYWlsOiBUZWxlbWV0cnlGcmFtZVtdID0gW107XG4gIHByaXZhdGUgcGVha0hlYXRGcmFtZTogVGVsZW1ldHJ5RnJhbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZWFrR0ZyYW1lOiBUZWxlbWV0cnlGcmFtZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENvbmNlcHQgcG9wLXVwIHF1ZXVlXG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2h1dGVTb3VuZFBsYXllZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgdGl0bGVEZW1vVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFJhZk1zID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgUmVlbnRyeVJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBMYWJVSSh7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2VsZWN0UGxhbmV0OiAoaWQpID0+IHRoaXMuc2VsZWN0UGxhbmV0KGlkKSxcbiAgICAgIG9uQW5nbGVDaGFuZ2U6IChkZWcpID0+IHRoaXMuc2V0QW5nbGUoZGVnKSxcbiAgICAgIG9uU2hpZWxkQ2hhbmdlOiAobW0pID0+IHRoaXMuc2V0U2hpZWxkKG1tKSxcbiAgICAgIG9uTGF1bmNoOiAoKSA9PiB0aGlzLmxhdW5jaCgpLFxuICAgICAgb25UaW1lU2NhbGU6IChzY2FsZSkgPT4gdGhpcy5zZXRUaW1lU2NhbGUoc2NhbGUpLFxuICAgICAgb25Ub2dnbGVQYXVzZTogKCkgPT4gdGhpcy50b2dnbGVQYXVzZSgpLFxuICAgICAgb25BYm9ydFRvUHJlcDogKCkgPT4gdGhpcy5yZXNldFRvUHJlcCgpLFxuICAgICAgb25TdGFydFJlcGxheTogKCkgPT4gdGhpcy5zdGFydFJlcGxheSgpLFxuICAgICAgb25GaW5pc2hSZXBsYXk6ICgpID0+IHRoaXMuZmluaXNoUmVwbGF5VG9SZXBvcnQoKSxcbiAgICAgIG9uUmV0cnlNaXNzaW9uOiAoKSA9PiB0aGlzLnJlc2V0VG9QcmVwKCksXG4gICAgICBvbk5leHRQbGFuZXQ6IChpZCkgPT4gdGhpcy5zZWxlY3RQbGFuZXQoaWQpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uVHV0b3JpYWxDb21wbGV0ZTogKCkgPT4gdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCksXG4gICAgICBvbkNvbmNlcHREaXNtaXNzOiAoKSA9PiB0aGlzLmRpc21pc3NDb25jZXB0KCksXG4gICAgICBvblRvZ2dsZVNhbmRib3g6ICgpID0+IHRoaXMudG9nZ2xlU2FuZGJveCgpLFxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKSk7XG5cbiAgICB0aGlzLnVwZGF0ZVByZXZpZXcoKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93R2FtZSgpO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBmb250cyB3aWxsIHN0aWxsIHJlbmRlciBjbGVhbmx5XG4gICAgfVxuXG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPHVua25vd24+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZSA9IGh5ZHJhdGVTYXZlKGxvYWRlZCk7XG4gICAgdGhpcy5zeW5jQWxsVUkoKTtcblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlLCB7IGtleTogU0FWRV9LRVksIGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgYXdhaXQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdGhpcy51aS51cGRhdGVNdXRlQnV0dG9uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIHRoaXMubGFzdFJhZk1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncHJlcCcgJiYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNldEFuZ2xlKE1hdGgucm91bmQoKHRoaXMuZW50cnlBbmdsZURlZyAtIDAuMykgKiAxMCkgLyAxMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncHJlcCcgJiYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zZXRBbmdsZShNYXRoLnJvdW5kKCh0aGlzLmVudHJ5QW5nbGVEZWcgKyAwLjMpICogMTApIC8gMTApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3ByZXAnICYmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc2V0U2hpZWxkKE1hdGgucm91bmQodGhpcy5zaGllbGRNbSArIDQpKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwcmVwJyAmJiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc2V0U2hpZWxkKE1hdGgucm91bmQodGhpcy5zaGllbGRNbSAtIDQpKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgJiYgdGhpcy5waGFzZSA9PT0gJ3ByZXAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICAgIHRoaXMubGF1bmNoKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnICYmIHRoaXMucGhhc2UgPT09ICdmbGlnaHQnICYmICF0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScgJiYgdGhpcy5waGFzZSA9PT0gJ2ZsaWdodCcpIHtcbiAgICAgIHRoaXMuc2V0VGltZVNjYWxlKDEpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJyAmJiB0aGlzLnBoYXNlID09PSAnZmxpZ2h0Jykge1xuICAgICAgdGhpcy5zZXRUaW1lU2NhbGUoMik7XG4gICAgfSBlbHNlIGlmICgoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSAmJiAodGhpcy5waGFzZSA9PT0gJ2ZsaWdodCcgfHwgdGhpcy5waGFzZSA9PT0gJ3JlcG9ydCcpKSB7XG4gICAgICB0aGlzLnJlc2V0VG9QcmVwKCk7XG4gICAgfVxuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg3NDApO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGhhc2UgPSAncHJlcCc7XG4gICAgdGhpcy5zeW5jQWxsVUkoKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBzZWxlY3RQbGFuZXQoaWQ6IFBsYW5ldElkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDY0MCk7XG4gICAgdGhpcy5wbGFuZXRJZCA9IGlkO1xuICAgIGNvbnN0IHAgPSBQTEFORVRTW2lkXTtcbiAgICB0aGlzLmVudHJ5QW5nbGVEZWcgPSBwLmFuZ2xlRGVmYXVsdERlZztcbiAgICB0aGlzLnNoaWVsZE1tID0gcC5zaGllbGREZWZhdWx0TW07XG4gICAgdGhpcy5waGFzZSA9ICdwcmVwJztcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNpbSA9IG51bGw7XG4gICAgdGhpcy5sYXN0UmVwb3J0ID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyZXIuY2xlYXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZVBsYXNtYUF1ZGlvKDAsIDAsIGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZVByZXZpZXcoKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICB9XG5cbiAgc2V0QW5nbGUoYW5nbGVEZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBQTEFORVRTW3RoaXMucGxhbmV0SWRdO1xuICAgIHRoaXMuZW50cnlBbmdsZURlZyA9IE1hdGgubWF4KHAuYW5nbGVNaW5EZWcsIE1hdGgubWluKHAuYW5nbGVNYXhEZWcsIGFuZ2xlRGVnKSk7XG4gICAgdGhpcy51cGRhdGVQcmV2aWV3KCk7XG4gICAgdGhpcy51aS5zeW5jUHJlcFVJKHAsIHRoaXMuZW50cnlBbmdsZURlZywgdGhpcy5zaGllbGRNbSwgdGhpcy5zYXZlLnRvdGFsU2NvcmUpO1xuICB9XG5cbiAgc2V0U2hpZWxkKHNoaWVsZE1tOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gUExBTkVUU1t0aGlzLnBsYW5ldElkXTtcbiAgICB0aGlzLnNoaWVsZE1tID0gTWF0aC5tYXgocC5zaGllbGRNaW5NbSwgTWF0aC5taW4ocC5zaGllbGRNYXhNbSwgc2hpZWxkTW0pKTtcbiAgICB0aGlzLnVwZGF0ZVByZXZpZXcoKTtcbiAgICB0aGlzLnVpLnN5bmNQcmVwVUkocCwgdGhpcy5lbnRyeUFuZ2xlRGVnLCB0aGlzLnNoaWVsZE1tLCB0aGlzLnNhdmUudG90YWxTY29yZSk7XG4gIH1cblxuICBsYXVuY2goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMudWkuaGlkZVR1dG9yaWFsKCk7XG4gICAgdGhpcy51aS5jbG9zZU1pc3Npb25Nb2RhbCgpO1xuXG4gICAgY29uc3QgcCA9IFBMQU5FVFNbdGhpcy5wbGFuZXRJZF07XG4gICAgdGhpcy5zaW0gPSBjcmVhdGVGbGlnaHRTaW11bGF0aW9uKHAsIHRoaXMuZW50cnlBbmdsZURlZywgdGhpcy5zaGllbGRNbSk7XG4gICAgdGhpcy5waGFzZSA9ICdmbGlnaHQnO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50aW1lU2NhbGUgPSAxO1xuICAgIHRoaXMuY2h1dGVTb3VuZFBsYXllZCA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyZXIuY2xlYXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlMYXVuY2goKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICB9XG5cbiAgc2V0VGltZVNjYWxlKHNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVTY2FsZSA9IHNjYWxlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soc2NhbGUgPT09IDIgPyA4NDAgOiA2NjApO1xuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNTQwKTtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlUGxhc21hQXVkaW8oMCwgMCwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHJlc2V0VG9QcmVwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDU2MCk7XG4gICAgdGhpcy5waGFzZSA9ICdwcmVwJztcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy51aS5oaWRlQ29uY2VwdCgpO1xuICAgIHRoaXMucmVuZGVyZXIuY2xlYXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZVBsYXNtYUF1ZGlvKDAsIDAsIGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZVByZXZpZXcoKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICB9XG5cbiAgc3RhcnRSZXBsYXkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSB8fCB0aGlzLnNpbS5mcmFtZXMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDcyMCk7XG4gICAgdGhpcy5waGFzZSA9ICdyZXBsYXknO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5yZXBsYXlUaW1lUyA9IDA7XG4gICAgdGhpcy5yZXBsYXlUcmFpbCA9IFt0aGlzLnNpbS5mcmFtZXNbMF1dO1xuICAgIHRoaXMucmVwbGF5RnJhbWUgPSB0aGlzLnNpbS5mcmFtZXNbMF07XG4gICAgdGhpcy5yZW5kZXJlci5jbGVhclBhcnRpY2xlcygpO1xuXG4gICAgLy8gRmluZCBwZWFrIGhlYXQgYW5kIHBlYWsgRyBmcmFtZXMgZm9yIHJlcGxheSBjYWxsb3V0c1xuICAgIGxldCBwSGVhdCA9IHRoaXMuc2ltLmZyYW1lc1swXTtcbiAgICBsZXQgcEcgPSB0aGlzLnNpbS5mcmFtZXNbMF07XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuc2ltLmZyYW1lcykge1xuICAgICAgaWYgKGYuc3VyZmFjZVRlbXBLID4gcEhlYXQuc3VyZmFjZVRlbXBLKSBwSGVhdCA9IGY7XG4gICAgICBpZiAoZi5nTG9hZCA+IHBHLmdMb2FkKSBwRyA9IGY7XG4gICAgfVxuICAgIHRoaXMucGVha0hlYXRGcmFtZSA9IHBIZWF0O1xuICAgIHRoaXMucGVha0dGcmFtZSA9IHBHO1xuICAgIHRoaXMuc3luY0FsbFVJKCk7XG4gIH1cblxuICBmaW5pc2hSZXBsYXlUb1JlcG9ydCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg2MjApO1xuICAgIHRoaXMuYXVkaW8udXBkYXRlUGxhc21hQXVkaW8oMCwgMCwgZmFsc2UpO1xuICAgIHRoaXMucGhhc2UgPSAncmVwb3J0JztcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zeW5jQWxsVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDcyMCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVNhbmRib3goKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLnNhbmRib3hVbmxvY2tBbGwgPSAhdGhpcy5zYXZlLnNhbmRib3hVbmxvY2tBbGw7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNzAwKTtcbiAgICB0aGlzLnVpLnJlbmRlck1pc3Npb25DYXJkcyh0aGlzLnBsYW5ldElkLCB0aGlzLnNhdmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXliZVRyaWdnZXJDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0IHx8IHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBpZDtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby51cGRhdGVQbGFzbWFBdWRpbygwLCAwLCBmYWxzZSk7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdChpZCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByZXZpZXcoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IFBMQU5FVFNbdGhpcy5wbGFuZXRJZF07XG4gICAgY29uc3QgcmVzID0gcHJlZGljdFRyYWplY3RvcnlBcmMocCwgdGhpcy5lbnRyeUFuZ2xlRGVnLCB0aGlzLnNoaWVsZE1tKTtcbiAgICB0aGlzLnByZXZpZXdQb2ludHMgPSByZXMucG9pbnRzO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQWxsVUkoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IFBMQU5FVFNbdGhpcy5wbGFuZXRJZF07XG4gICAgdGhpcy51aS5zZXRTY3JlZW4odGhpcy5zY3JlZW4gPT09ICd0aXRsZScsIHRoaXMucGhhc2UpO1xuICAgIHRoaXMudWkuc3luY1ByZXBVSShwLCB0aGlzLmVudHJ5QW5nbGVEZWcsIHRoaXMuc2hpZWxkTW0sIHRoaXMuc2F2ZS50b3RhbFNjb3JlKTtcbiAgICB0aGlzLnVpLnJlbmRlck1pc3Npb25DYXJkcyh0aGlzLnBsYW5ldElkLCB0aGlzLnNhdmUpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVwb3J0JyAmJiB0aGlzLmxhc3RSZXBvcnQpIHtcbiAgICAgIHRoaXMudWkuc2hvd1JlcG9ydCh0aGlzLmxhc3RSZXBvcnQsIHRoaXMuc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbk1pc3Npb25SZXNvbHZlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51cGRhdGVQbGFzbWFBdWRpbygwLCAwLCBmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5zaW0ub3V0Y29tZSA9PT0gJ3NhZmVfbGFuZGluZycpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmFpbCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLm91dGNvbWUgPT09ICdidXJuX3VwJyB8fCB0aGlzLnNpbS5vdXRjb21lID09PSAnc3RydWN0dXJhbF9nJykge1xuICAgICAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnJlYWt1cEJ1cnN0KGNhbnZhcy5jbGllbnRXaWR0aCAqIDAuNTUsIGNhbnZhcy5jbGllbnRIZWlnaHQgKiAwLjU1KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5vdXRjb21lID09PSAnc2tpcF9vdXQnKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgc2tpcCByZWVudHJ5IGNvbmNlcHQgZXhwbGFuYXRpb24gd2hlbiBmaXJzdCBlbmNvdW50ZXJlZFxuICAgICAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3NraXBfcmVlbnRyeScpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKCdza2lwX3JlZW50cnknKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHJlcG9ydCA9IGJ1aWxkTWlzc2lvblJlcG9ydCh0aGlzLnNpbSwgdGhpcy5zYXZlLmNvbXBsZXRlZFBsYW5ldHMpO1xuICAgIHRoaXMubGFzdFJlcG9ydCA9IHJlcG9ydDtcblxuICAgIC8vIFBlcnNpc3QgcHJvZ3Jlc3MgJiBiYWRnZXNcbiAgICBpZiAocmVwb3J0Lm91dGNvbWUgPT09ICdzYWZlX2xhbmRpbmcnKSB7XG4gICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRQbGFuZXRzLmluY2x1ZGVzKHJlcG9ydC5wbGFuZXRJZCkpIHtcbiAgICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZFBsYW5ldHMucHVzaChyZXBvcnQucGxhbmV0SWQpO1xuICAgICAgfVxuICAgICAgY29uc3QgZXhpc3RpbmdCYWRnZXMgPSBuZXcgU2V0KHRoaXMuc2F2ZS5iYWRnZXNCeVBsYW5ldFtyZXBvcnQucGxhbmV0SWRdID8/IFtdKTtcbiAgICAgIGZvciAoY29uc3QgYiBvZiByZXBvcnQuYmFkZ2VzRWFybmVkKSBleGlzdGluZ0JhZGdlcy5hZGQoYik7XG4gICAgICB0aGlzLnNhdmUuYmFkZ2VzQnlQbGFuZXRbcmVwb3J0LnBsYW5ldElkXSA9IEFycmF5LmZyb20oZXhpc3RpbmdCYWRnZXMpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5zYXZlLmJlc3RTY29yZUJ5UGxhbmV0W3JlcG9ydC5wbGFuZXRJZF0gPz8gMDtcbiAgICBpZiAocmVwb3J0LnNjb3JlQXdhcmRlZCA+IHByZXZCZXN0KSB7XG4gICAgICB0aGlzLnNhdmUudG90YWxTY29yZSArPSByZXBvcnQuc2NvcmVBd2FyZGVkIC0gcHJldkJlc3Q7XG4gICAgICB0aGlzLnNhdmUuYmVzdFNjb3JlQnlQbGFuZXRbcmVwb3J0LnBsYW5ldElkXSA9IHJlcG9ydC5zY29yZUF3YXJkZWQ7XG4gICAgfVxuXG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3JlcG9ydCc7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3luY0FsbFVJKCk7XG4gIH1cblxuICBzdGVwKGR0UmVhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgZHRSZWFsKSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVEZW1vVGltZSArPSBkdDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmbGlnaHQnICYmIHRoaXMuc2ltICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgY29uc3QgZHRTaW0gPSBkdCAqIFNJTV9CQVNFX1JBVEUgKiB0aGlzLnRpbWVTY2FsZTtcbiAgICAgIGNvbnN0IHByZXZDaHV0ZSA9IHRoaXMuc2ltLmNodXRlRGVwbG95ZWQ7XG4gICAgICBzdGVwRmxpZ2h0U2ltdWxhdGlvbih0aGlzLnNpbSwgZHRTaW0pO1xuXG4gICAgICBjb25zdCBmcmFtZSA9IHRoaXMuc2ltLmZyYW1lc1t0aGlzLnNpbS5mcmFtZXMubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBwID0gdGhpcy5zaW0ucGxhbmV0O1xuXG4gICAgICAvLyBBdWRpbyBmZWVkYmFja1xuICAgICAgY29uc3QgZ05vcm0gPSBmcmFtZS5nTG9hZCAvIHAubWF4RztcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlUGxhc21hQXVkaW8oZnJhbWUucGxhc21hSW50ZW5zaXR5LCBnTm9ybSwgIWZyYW1lLmNodXRlRGVwbG95ZWQpO1xuXG4gICAgICBpZiAoIXByZXZDaHV0ZSAmJiB0aGlzLnNpbS5jaHV0ZURlcGxveWVkICYmICF0aGlzLmNodXRlU291bmRQbGF5ZWQpIHtcbiAgICAgICAgdGhpcy5jaHV0ZVNvdW5kUGxheWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2h1dGVEZXBsb3koKTtcbiAgICAgIH1cbiAgICAgIGlmIChnTm9ybSA+IDAuNzggfHwgZnJhbWUuc2hpZWxkUGN0IDwgMjApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZyhnTm9ybSA+IDAuOSB8fCBmcmFtZS5zaGllbGRQY3QgPCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbnRleHR1YWwgSy0xMiBjb25jZXB0IHBvcC11cHMgKG9ubHkgb25jZSBwZXIgY29uY2VwdClcbiAgICAgIGlmIChmcmFtZS5wbGFzbWFJbnRlbnNpdHkgPiAwLjI4KSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnYm93X3Nob2NrJyk7XG4gICAgICB9IGVsc2UgaWYgKGZyYW1lLnNoaWVsZFBjdCA8IDk2KSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnYWJsYXRpb24nKTtcbiAgICAgIH0gZWxzZSBpZiAoZnJhbWUuZ0xvYWQgPiA1LjUpIHtcbiAgICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdnX2ZvcmNlJyk7XG4gICAgICB9IGVsc2UgaWYgKGZyYW1lLnN1cmZhY2VUZW1wSyA+IDU4MDAgJiYgZnJhbWUucmFkaWF0aXZlUmF0aW8gPiAwLjM1KSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgncmFkaWF0aXZlX2hlYXRpbmcnKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy51aS51cGRhdGVGbGlnaHRIVUQocCwgZnJhbWUsIHRoaXMudGltZVNjYWxlLCB0aGlzLnBhdXNlZCk7XG5cbiAgICAgIGlmICh0aGlzLnNpbS5vdXRjb21lICE9PSAncGVuZGluZycpIHtcbiAgICAgICAgdGhpcy5vbk1pc3Npb25SZXNvbHZlZCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3JlcGxheScgJiYgdGhpcy5zaW0gJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBjb25zdCBmcmFtZXMgPSB0aGlzLnNpbS5mcmFtZXM7XG4gICAgICBjb25zdCB0b3RhbFQgPSBmcmFtZXNbZnJhbWVzLmxlbmd0aCAtIDFdLnQ7XG4gICAgICB0aGlzLnJlcGxheVRpbWVTICs9IGR0ICogU0lNX0JBU0VfUkFURSAqIFJFUExBWV9TUEVFRF9SQVRJTztcblxuICAgICAgaWYgKHRoaXMucmVwbGF5VGltZVMgPj0gdG90YWxUKSB7XG4gICAgICAgIHRoaXMucmVwbGF5VGltZVMgPSB0b3RhbFQ7XG4gICAgICAgIHRoaXMucmVwbGF5RnJhbWUgPSBmcmFtZXNbZnJhbWVzLmxlbmd0aCAtIDFdO1xuICAgICAgICB0aGlzLnJlcGxheVRyYWlsID0gZnJhbWVzO1xuICAgICAgICB0aGlzLmF1ZGlvLnVwZGF0ZVBsYXNtYUF1ZGlvKDAsIDAsIGZhbHNlKTtcbiAgICAgICAgdGhpcy51aS51cGRhdGVGbGlnaHRIVUQodGhpcy5zaW0ucGxhbmV0LCB0aGlzLnJlcGxheUZyYW1lLCAxLCBmYWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgaWR4ID0gMDtcbiAgICAgICAgd2hpbGUgKGlkeCA8IGZyYW1lcy5sZW5ndGggLSAxICYmIGZyYW1lc1tpZHggKyAxXS50IDw9IHRoaXMucmVwbGF5VGltZVMpIHtcbiAgICAgICAgICBpZHgrKztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlcGxheUZyYW1lID0gZnJhbWVzW2lkeF07XG4gICAgICAgIHRoaXMucmVwbGF5VHJhaWwgPSBmcmFtZXMuc2xpY2UoMCwgaWR4ICsgMSk7XG4gICAgICAgIGNvbnN0IGdOb3JtID0gdGhpcy5yZXBsYXlGcmFtZS5nTG9hZCAvIHRoaXMuc2ltLnBsYW5ldC5tYXhHO1xuICAgICAgICB0aGlzLmF1ZGlvLnVwZGF0ZVBsYXNtYUF1ZGlvKFxuICAgICAgICAgIHRoaXMucmVwbGF5RnJhbWUucGxhc21hSW50ZW5zaXR5ICogMC43LFxuICAgICAgICAgIGdOb3JtICogMC43LFxuICAgICAgICAgICF0aGlzLnJlcGxheUZyYW1lLmNodXRlRGVwbG95ZWQsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlRmxpZ2h0SFVEKHRoaXMuc2ltLnBsYW5ldCwgdGhpcy5yZXBsYXlGcmFtZSwgMSwgZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKFxuICAgICAge1xuICAgICAgICBwbGFuZXQ6IFBMQU5FVFNbdGhpcy5wbGFuZXRJZF0sXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBlbnRyeUFuZ2xlRGVnOiB0aGlzLmVudHJ5QW5nbGVEZWcsXG4gICAgICAgIHNoaWVsZE1tOiB0aGlzLnNoaWVsZE1tLFxuICAgICAgICBzaW06IHRoaXMuc2ltLFxuICAgICAgICBwcmV2aWV3UG9pbnRzOiB0aGlzLnByZXZpZXdQb2ludHMsXG4gICAgICAgIHJlcGxheUZyYW1lOiB0aGlzLnJlcGxheUZyYW1lLFxuICAgICAgICByZXBsYXlUcmFpbDogdGhpcy5yZXBsYXlUcmFpbCxcbiAgICAgICAgcGVha0hlYXRGcmFtZTogdGhpcy5wZWFrSGVhdEZyYW1lLFxuICAgICAgICBwZWFrR0ZyYW1lOiB0aGlzLnBlYWtHRnJhbWUsXG4gICAgICAgIHRpdGxlRGVtb1RpbWU6IHRoaXMudGl0bGVEZW1vVGltZSxcbiAgICAgICAgaXNUaXRsZTogdGhpcy5zY3JlZW4gPT09ICd0aXRsZScsXG4gICAgICB9LFxuICAgICAgZHQsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0dhbWUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHAgPSBQTEFORVRTW3NlbGYucGxhbmV0SWRdO1xuICAgICAgICBjb25zdCBmcmFtZSA9XG4gICAgICAgICAgc2VsZi5waGFzZSA9PT0gJ3JlcGxheSdcbiAgICAgICAgICAgID8gc2VsZi5yZXBsYXlGcmFtZVxuICAgICAgICAgICAgOiBzZWxmLnNpbSAmJiBzZWxmLnNpbS5mcmFtZXMubGVuZ3RoID4gMFxuICAgICAgICAgICAgICA/IHNlbGYuc2ltLmZyYW1lc1tzZWxmLnNpbS5mcmFtZXMubGVuZ3RoIC0gMV1cbiAgICAgICAgICAgICAgOiBudWxsO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgcGhhc2U6IHNlbGYucGhhc2UsXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2F2ZS50b3RhbFNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBmcmFtZSA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQoZnJhbWUuc2hpZWxkUGN0KSkgOiAxMDAsXG4gICAgICAgICAgcGxhbmV0SWQ6IHNlbGYucGxhbmV0SWQsXG4gICAgICAgICAgZW50cnlBbmdsZURlZzogc2VsZi5lbnRyeUFuZ2xlRGVnLFxuICAgICAgICAgIHNoaWVsZE1tOiBzZWxmLnNoaWVsZE1tLFxuICAgICAgICAgIHRpbWVTY2FsZTogc2VsZi50aW1lU2NhbGUsXG4gICAgICAgICAgcGF1c2VkOiBzZWxmLnBhdXNlZCxcbiAgICAgICAgICBvdXRjb21lOiBzZWxmLnNpbT8ub3V0Y29tZSA/PyAncGVuZGluZycsXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICBhbHRLbTogZnJhbWUgPyBmcmFtZS5hbHRLbSA6IHAuZW50cnlBbHRLbSxcbiAgICAgICAgICAgIHNwZWVkS21TOiBmcmFtZSA/IGZyYW1lLnNwZWVkS21TIDogcC5lbnRyeVNwZWVkS21TLFxuICAgICAgICAgICAgZ0xvYWQ6IGZyYW1lID8gZnJhbWUuZ0xvYWQgOiAwLFxuICAgICAgICAgICAgc2hpZWxkUGN0OiBmcmFtZSA/IGZyYW1lLnNoaWVsZFBjdCA6IDEwMCxcbiAgICAgICAgICAgIHN1cmZhY2VUZW1wSzogZnJhbWUgPyBmcmFtZS5zdXJmYWNlVGVtcEsgOiAyNjAsXG4gICAgICAgICAgICBnYW1tYURlZzogZnJhbWUgPyBmcmFtZS5nYW1tYURlZyA6IHNlbGYuZW50cnlBbmdsZURlZyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGNvbXBsZXRlZENvdW50OiBzZWxmLnNhdmUuY29tcGxldGVkUGxhbmV0cy5sZW5ndGgsXG4gICAgICAgICAgdHV0b3JpYWxPcGVuOiBzZWxmLnVpLmlzVHV0b3JpYWxPcGVuKCksXG4gICAgICAgICAgYWN0aXZlQ29uY2VwdDogc2VsZi5hY3RpdmVDb25jZXB0LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gMzApKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb24oKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0UGxhbmV0KGlkOiBQbGFuZXRJZCkge1xuICAgICAgICBzZWxmLnNlbGVjdFBsYW5ldChpZCk7XG4gICAgICB9LFxuICAgICAgc2V0Q29uZmlnKGFuZ2xlRGVnOiBudW1iZXIsIHNoaWVsZE1tOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZXRBbmdsZShhbmdsZURlZyk7XG4gICAgICAgIHNlbGYuc2V0U2hpZWxkKHNoaWVsZE1tKTtcbiAgICAgIH0sXG4gICAgICBsYXVuY2goKSB7XG4gICAgICAgIHNlbGYubGF1bmNoKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRSZXBsYXkoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRSZXBsYXkoKTtcbiAgICAgIH0sXG4gICAgICByZXNldFByZXAoKSB7XG4gICAgICAgIHNlbGYucmVzZXRUb1ByZXAoKTtcbiAgICAgIH0sXG4gICAgICBkaXNtaXNzT3ZlcmxheSgpIHtcbiAgICAgICAgc2VsZi51aS5oaWRlVHV0b3JpYWwoKTtcbiAgICAgICAgc2VsZi5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICAgIGlmIChzZWxmLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgICBzZWxmLnVpLmhpZGVDb25jZXB0KCk7XG4gICAgICAgICAgc2VsZi5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBSZWVudHJ5TGFiR2FtZSgpO1xudm9pZCBnYW1lLmluaXQoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1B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
