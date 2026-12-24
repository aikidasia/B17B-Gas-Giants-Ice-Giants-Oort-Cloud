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
  var SoundEngine = class {
    manager;
    bgmStarted = false;
    carrierOsc = null;
    carrierGain = null;
    noiseSource = null;
    noiseFilter = null;
    noiseGain = null;
    synthInitialized = false;
    lastFilterBlipTime = 0;
    lastScatterTime = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muteStorageKey: "radio_sky_sounder_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndUnlock() {
      await this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        await this.manager.load({
          observatory: "assets/audio/bgm_observatory.mp3"
        });
        this.manager.playBgm("observatory", { loop: true, volume: 0.32, fadeMs: 600 });
      }
      this.ensureLiveSignalSynth();
    }
    ensureLiveSignalSynth() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.synthInitialized) return;
      this.synthInitialized = true;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 260;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0;
      osc.connect(oscGain);
      oscGain.connect(sfxBus);
      osc.start();
      this.carrierOsc = osc;
      this.carrierGain = oscGain;
      const sampleRate = ctx.sampleRate;
      const bufferSize = sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1200;
      filter.Q.value = 1.4;
      const nGain = ctx.createGain();
      nGain.gain.value = 0;
      noiseSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(sfxBus);
      noiseSrc.start();
      this.noiseSource = noiseSrc;
      this.noiseFilter = filter;
      this.noiseGain = nGain;
    }
    /** Updates live radio telemetry hum & static texture every frame */
    updateTelemetryAudio(params) {
      const ctx = this.manager.context;
      if (!ctx || !this.carrierOsc || !this.carrierGain || !this.noiseGain || !this.noiseFilter) {
        return;
      }
      const now = ctx.currentTime;
      if (!params.active || this.manager.isMuted()) {
        this.carrierGain.gain.setTargetAtTime(0, now, 0.06);
        this.noiseGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const baseFreq = 240 - params.bendStrength * 55 + params.thermalLevel * 185 + params.lockQuality * 45;
      this.carrierOsc.frequency.setTargetAtTime(Math.max(110, baseFreq), now, 0.05);
      this.carrierGain.gain.setTargetAtTime(0.035 + params.lockQuality * 0.04, now, 0.06);
      const totalStatic = Math.min(1, params.noiseLevel * 0.75 + params.scatterLevel * 0.55);
      this.noiseFilter.frequency.setTargetAtTime(900 + params.scatterLevel * 2200, now, 0.05);
      this.noiseGain.gain.setTargetAtTime(totalStatic * 0.055, now, 0.05);
      if (params.scatterLevel > 0.45 && performance.now() - this.lastScatterTime > 170) {
        this.lastScatterTime = performance.now();
        this.playScatterCrackle(params.scatterLevel);
      }
    }
    playFilterSweep(normalized) {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const nowMs = performance.now();
      if (nowMs - this.lastFilterBlipTime < 75) return;
      this.lastFilterBlipTime = nowMs;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(300 + normalized * 520, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playScatterCrackle(intensity) {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1400 + Math.random() * 1800, now);
      gain.gain.setValueAtTime(0.025 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.03);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(now);
      osc.stop(now + 0.035);
    }
    playThermalShimmer() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    playLayerLock() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain);
        gain.connect(sfxBus);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    playUiClick() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    playCertificateFanfare() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [392, 523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
        osc.connect(gain);
        gain.connect(sfxBus);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      try {
        this.carrierOsc?.stop();
        this.noiseSource?.stop();
      } catch {
      }
      this.manager.dispose();
    }
  };

  // src/missions.ts
  var SATURN_THEME = {
    id: "saturn",
    name: "Saturn",
    coreColor: "#2c2216",
    limbColor: "#d9a452",
    hazeInner: "rgba(245, 198, 102, 0.52)",
    hazeOuter: "rgba(92, 194, 245, 0.16)",
    hasRings: true,
    ringColor: "#bfeaff",
    maxAltitudeKm: 600,
    minTempK: 70,
    maxTempK: 190
  };
  var PLUTO_THEME = {
    id: "pluto",
    name: "Pluto",
    coreColor: "#1a2030",
    limbColor: "#8fb4dc",
    hazeInner: "rgba(130, 196, 255, 0.45)",
    hazeOuter: "rgba(167, 139, 250, 0.16)",
    hasRings: false,
    ringColor: "#c4d8ff",
    maxAltitudeKm: 220,
    minTempK: 35,
    maxTempK: 115
  };
  var MISSION_STAGES = [
    {
      index: 0,
      id: "saturn_haze",
      title: "Saturn: Outer Haze & Upper Sky",
      shortName: "Saturn: Outer Haze",
      planet: SATURN_THEME,
      introConceptKey: "intro_tutorial",
      summaryText: "You successfully cleared cosmic background noise and inverted Saturn\u2019s outer haze radio bending into clean temperature and pressure measurements!",
      layers: [
        {
          id: "sat_exosphere",
          name: "Outer Methane Haze",
          altitudeKm: 480,
          temperatureK: 138,
          pressureLabel: "0.02 mbar",
          pressureMbar: 0.02,
          phenomenon: "haze",
          targetFilter: 32,
          targetSpec: 64,
          bendStrength: 0.25,
          scatterIntensity: 0.08,
          thermalIntensity: 0.05,
          conceptKey: "baseline_filter",
          objectiveHint: "Tune Baseline Filter to clear static, then match Spectral Spectrometer curve."
        },
        {
          id: "sat_stratosphere",
          name: "Upper Stratosphere",
          altitudeKm: 310,
          temperatureK: 118,
          pressureLabel: "1.8 mbar",
          pressureMbar: 1.8,
          phenomenon: "deep_refraction",
          targetFilter: 68,
          targetSpec: 42,
          bendStrength: 0.52,
          scatterIntensity: 0.06,
          thermalIntensity: 0.1,
          conceptKey: "spectrometer",
          objectiveHint: "Track the deeper radio bend with the Spectral Spectrometer and lock the layer."
        },
        {
          id: "sat_tropopause",
          name: "Cold Tropopause Dip",
          altitudeKm: 150,
          temperatureK: 86,
          pressureLabel: "85 mbar",
          pressureMbar: 85,
          phenomenon: "deep_refraction",
          targetFilter: 44,
          targetSpec: 24,
          bendStrength: 0.78,
          scatterIntensity: 0.05,
          thermalIntensity: 0,
          objectiveHint: "Dense cold air bends the beam sharply! Clear noise and lock the cold dip."
        }
      ]
    },
    {
      index: 1,
      id: "saturn_rings_thermal",
      title: "Saturn: Icy Rings & Warm Band",
      shortName: "Saturn: Rings & Heat",
      planet: SATURN_THEME,
      introConceptKey: "scatter_spikes",
      summaryText: "You measured icy ring boulder density from radio scatter flutter and tracked a sharp warm gas thermal spike inside Saturn\u2019s atmosphere!",
      layers: [
        {
          id: "sat_ring_c",
          name: "Inner Icy Ring Plane",
          altitudeKm: 520,
          temperatureK: 92,
          pressureLabel: "Ring Transit",
          pressureMbar: 1e-3,
          phenomenon: "ring_scatter",
          targetFilter: 74,
          targetSpec: 35,
          bendStrength: 0.18,
          scatterIntensity: 0.85,
          thermalIntensity: 0,
          ringParticleCm: 28,
          ringDensityLabel: "Moderate (\u03C4 = 0.42)",
          objectiveHint: "Scatter Spikes! Ice chunks flutter the signal\u2014filter noise & match the mean wave."
        },
        {
          id: "sat_ring_b",
          name: "Dense B-Ring Core",
          altitudeKm: 410,
          temperatureK: 84,
          pressureLabel: "Ring Transit",
          pressureMbar: 2e-3,
          phenomenon: "ring_scatter",
          targetFilter: 26,
          targetSpec: 28,
          bendStrength: 0.24,
          scatterIntensity: 1,
          thermalIntensity: 0,
          ringParticleCm: 64,
          ringDensityLabel: "Dense Ice (\u03C4 = 1.15)",
          objectiveHint: "Heavy icy ring chunks! Steady the Baseline Filter and sample particle density."
        },
        {
          id: "sat_thermal_band",
          name: "Warm Hydrocarbon Band",
          altitudeKm: 230,
          temperatureK: 168,
          pressureLabel: "14.5 mbar",
          pressureMbar: 14.5,
          phenomenon: "thermal_spike",
          targetFilter: 58,
          targetSpec: 84,
          bendStrength: 0.62,
          scatterIntensity: 0.1,
          thermalIntensity: 0.95,
          conceptKey: "thermal_spikes",
          objectiveHint: "Thermal Spike! Frequency surges upward in warm gas\u2014sweep Spectrometer high!"
        }
      ]
    },
    {
      index: 2,
      id: "pluto_sky",
      title: "Pluto: Tenuous Nitrogen Sky",
      shortName: "Pluto: Nitrogen Sky",
      planet: PLUTO_THEME,
      introConceptKey: "pluto_intro",
      summaryText: "Outstanding! You sounded Pluto\u2019s razor-thin microbar atmosphere, capturing its methane thermal inversion and freezing surface frost!",
      layers: [
        {
          id: "pluto_haze",
          name: "Blue Tholin Haze Layer",
          altitudeKm: 170,
          temperatureK: 88,
          pressureLabel: "0.002 mbar (2 \u03BCbar)",
          pressureMbar: 2e-3,
          phenomenon: "ring_scatter",
          targetFilter: 80,
          targetSpec: 58,
          bendStrength: 0.22,
          scatterIntensity: 0.45,
          thermalIntensity: 0.15,
          ringParticleCm: 0.2,
          ringDensityLabel: "Fine Haze (\u03C4 = 0.06)",
          objectiveHint: "Faint distant signal! Filter heavy cosmic static and measure Pluto\u2019s blue haze."
        },
        {
          id: "pluto_thermal",
          name: "Methane Thermal Inversion",
          altitudeKm: 95,
          temperatureK: 104,
          pressureLabel: "0.006 mbar (6 \u03BCbar)",
          pressureMbar: 6e-3,
          phenomenon: "thermal_spike",
          targetFilter: 35,
          targetSpec: 88,
          bendStrength: 0.48,
          scatterIntensity: 0.12,
          thermalIntensity: 0.92,
          objectiveHint: "Thermal Spike! Sunlight warms Pluto\u2019s methane high above the ice\u2014match the peak!"
        },
        {
          id: "pluto_surface",
          name: "Nitrogen Frost Boundary",
          altitudeKm: 12,
          temperatureK: 42,
          pressureLabel: "0.011 mbar (11 \u03BCbar)",
          pressureMbar: 0.011,
          phenomenon: "deep_refraction",
          targetFilter: 62,
          targetSpec: 16,
          bendStrength: 0.85,
          scatterIntensity: 0.15,
          thermalIntensity: 0,
          objectiveHint: "Final grazing beam before occultation! Lock Pluto\u2019s 42 K freezing surface pressure."
        }
      ]
    }
  ];
  var CONCEPT_WIZARDS = {
    intro_tutorial: [
      {
        badge: "INTERACTIVE TUTORIAL \xB7 1 OF 2",
        title: "X-Raying Alien Skies With Radio Waves",
        body: "Right before a spacecraft slips behind a planet, its radio signal to Earth skims through the planet\u2019s atmosphere. Just like a straw looks bent in a glass of water, alien air bends (refracts) the radio beam!",
        callout: "Your Mission: Watch the Aether-9 probe dive behind Saturn on the left, read the live radio oscilloscope on the right, and measure temperature, pressure, and icy rings."
      },
      {
        badge: "INTERACTIVE TUTORIAL \xB7 2 OF 2",
        title: "How to Sound an Atmospheric Layer",
        body: "Use the two instruments at the bottom of your console: first tune the Baseline Filter to strip away cosmic static, then sweep the Spectral Spectrometer until the green Model Curve matches the cyan Radio Signal.",
        callout: "Tip: When both meters turn bright green, press LOCK SAMPLE (or hold steady for 1 second) to plot the real temperature on your Altitude Profile graph!"
      }
    ],
    baseline_filter: [
      {
        badge: "NEW TOOL \xB7 BASELINE FILTER",
        title: "Clearing Cosmic Radio Noise",
        body: "Space is full of faint radio static from stars and solar wind. That background noise makes your oscilloscope trace fuzzy and jittery.",
        callout: "Action: Slide the Baseline Filter (or press W / S) until the Noise readout drops to CLEAR and the cyan waveform turns sharp and steady."
      }
    ],
    spectrometer: [
      {
        badge: "NEW TOOL \xB7 SPECTRAL SPECTROMETER",
        title: "Turning Wave Bending into Temperature",
        body: "Denser, colder gas slows down and bends radio waves more strongly, shifting the signal\u2019s frequency. Your Spectral Spectrometer compares the live frequency dip against atmospheric physics models.",
        callout: "Action: Slide the Spectral Spectrometer (or press A / D) to line up the green Model Curve right over the cyan Signal Wave, then lock your reading!"
      }
    ],
    scatter_spikes: [
      {
        badge: "NEW PHENOMENON \xB7 SCATTER SPIKES",
        title: "Reading Icy Rings from Signal Flutter",
        body: "When the radio beam slices through Saturn\u2019s rings, floating chunks of water ice block and diffract the waves\u2014making the oscilloscope amplitude flutter wildly with sharp Scatter Spikes!",
        callout: "Science Secret: Bigger, denser ice boulders cause stronger flutter. Filter the baseline noise and align the Spectrometer to measure ring particle size (cm) and optical density!"
      }
    ],
    thermal_spikes: [
      {
        badge: "NEW PHENOMENON \xB7 THERMAL SPIKES",
        title: "Spotting Warm Gas Layers",
        body: "Sometimes a planet\u2019s atmosphere has a warmer layer trapped above cold air (a thermal inversion). Warm gas makes the radio waveform frequency surge sharply upward\u2014creating a glowing coral Thermal Spike!",
        callout: "Action: Sweep your Spectral Spectrometer higher to catch the upward frequency surge and reveal the warm gas layer on your profile graph."
      }
    ],
    pluto_intro: [
      {
        badge: "FINAL TARGET \xB7 PLUTO",
        title: "Sounding a Razor-Thin Alien Sky",
        body: "Pluto\u2019s nitrogen atmosphere is 100,000 times thinner than Earth\u2019s\u2014measured in tiny microbars (\u03BCbar)! Because Pluto is so far away, cosmic noise is stronger and every micro-bend counts.",
        callout: "Combine every skill: Baseline Filter + Spectral Spectrometer + Haze Scatter + Methane Thermal Spike to earn your Planetary Profile Report certificate!"
      }
    ]
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Radio Occultation",
      def: "When a spacecraft passes behind a planet from Earth\u2019s view, its radio signal slices through the atmosphere so scientists can measure temperature and pressure without landing."
    },
    {
      term: "Signal Refraction (Bending)",
      def: "Radio waves slow down slightly in gas, curving toward denser air\u2014just like light bending through a glass lens."
    },
    {
      term: "Baseline Filter",
      def: "A frequency notch filter that removes background cosmic radio static so the spacecraft\u2019s clean carrier wave stands out."
    },
    {
      term: "Spectral Spectrometer",
      def: "An instrument that measures tiny shifts in radio frequency and inverts them into an exact altitude-vs-temperature profile."
    },
    {
      term: "Scatter Spikes",
      def: "Rapid amplitude flutters caused when icy ring chunks or haze particles cross and scatter the radio beam\u2014revealing particle size and density."
    },
    {
      term: "Thermal Spikes",
      def: "Sharp upward frequency surges on the oscilloscope caused by warm gas layers (thermal inversions) high in an alien sky."
    }
  ];

  // src/renderer.ts
  var SounderRenderer = class {
    canvas;
    ctx;
    stars = [];
    ringParticles = [];
    width = 1280;
    height = 720;
    dpr = 1;
    lastProbePos = { x: 0, y: 0 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initParticles();
      this.resize();
    }
    initParticles() {
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.4,
          alpha: 0.25 + Math.random() * 0.65,
          twinkle: Math.random() * Math.PI * 2
        });
      }
      for (let i = 0; i < 64; i++) {
        this.ringParticles.push({
          t: Math.random(),
          offset: (Math.random() - 0.5) * 2,
          size: 1.4 + Math.random() * 3.6,
          speed: 0.08 + Math.random() * 0.14,
          alpha: 0.35 + Math.random() * 0.55
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    }
    getProbePosition() {
      return this.lastProbePos;
    }
    render(data) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.32,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.9
      );
      bgGrad.addColorStop(0, "#0a162b");
      bgGrad.addColorStop(0.55, "#060d1c");
      bgGrad.addColorStop(1, "#030710");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        const tw = 0.65 + 0.35 * Math.sin(data.time * 1.4 + s.twinkle);
        ctx.fillStyle = `rgba(210, 236, 255, ${(s.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const pad = this.width < 600 ? 10 : 14;
      const safeTop = Math.max(88, data.topInset);
      const safeBottom = Math.max(116, data.bottomInset);
      const availH = Math.max(200, this.height - safeTop - safeBottom);
      const availW = Math.max(240, this.width - pad * 2);
      const isPortrait = this.height > this.width || this.width < 760;
      let limbRect;
      let scopeRect;
      let profileRect;
      if (!isPortrait) {
        const leftW = Math.floor(availW * 0.56);
        const rightW = availW - leftW - pad;
        const scopeH = Math.floor(availH * 0.53);
        const profileH = availH - scopeH - pad;
        limbRect = { x: pad, y: safeTop, w: leftW, h: availH };
        scopeRect = { x: pad + leftW + pad, y: safeTop, w: rightW, h: scopeH };
        profileRect = { x: pad + leftW + pad, y: safeTop + scopeH + pad, w: rightW, h: profileH };
      } else {
        const limbH = Math.floor(availH * 0.42);
        const scopeH = Math.floor(availH * 0.31);
        const profileH = availH - limbH - scopeH - pad * 2;
        limbRect = { x: pad, y: safeTop, w: availW, h: limbH };
        scopeRect = { x: pad, y: safeTop + limbH + pad, w: availW, h: scopeH };
        profileRect = { x: pad, y: safeTop + limbH + pad + scopeH + pad, w: availW, h: profileH };
      }
      this.drawLimbPanel(ctx, limbRect, data);
      this.drawOscilloscopePanel(ctx, scopeRect, data);
      this.drawProfilePanel(ctx, profileRect, data);
      if (data.flashTimer > 0) {
        ctx.fillStyle = `rgba(52, 245, 163, ${(data.flashTimer * 0.22).toFixed(3)})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }
    drawPanelFrame(ctx, r, title, accent) {
      ctx.save();
      ctx.fillStyle = "rgba(7, 15, 29, 0.78)";
      ctx.strokeStyle = "rgba(56, 217, 245, 0.3)";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(12, 26, 48, 0.9)";
      ctx.fillRect(r.x + 12, r.y + 8, Math.min(r.w - 24, 230), 20);
      ctx.fillStyle = accent;
      ctx.fillRect(r.x + 12, r.y + 8, 3, 20);
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#d7eeff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(title, r.x + 21, r.y + 18.5);
      ctx.restore();
    }
    drawLimbPanel(ctx, r, data) {
      this.drawPanelFrame(
        ctx,
        r,
        `OCCULTATION VIEW \xB7 ${data.stage.planet.name.toUpperCase()} LIMB`,
        data.stage.planet.limbColor
      );
      ctx.save();
      this.roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
      ctx.clip();
      ctx.strokeStyle = "rgba(56, 217, 245, 0.06)";
      ctx.lineWidth = 1;
      const gridStep = 40;
      for (let x = r.x + gridStep; x < r.x + r.w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, r.y);
        ctx.lineTo(x, r.y + r.h);
        ctx.stroke();
      }
      for (let y = r.y + gridStep; y < r.y + r.h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(r.x, y);
        ctx.lineTo(r.x + r.w, y);
        ctx.stroke();
      }
      const planet = data.stage.planet;
      const planetRadius = Math.max(r.w, r.h) * 0.82;
      const cx = r.x + r.w * 0.44;
      const cy = r.y + r.h + planetRadius * 0.72;
      const atmosThickness = Math.min(r.h * 0.34, 115);
      const haloGrad = ctx.createRadialGradient(cx, cy, planetRadius * 0.96, cx, cy, planetRadius + atmosThickness * 1.45);
      haloGrad.addColorStop(0, planet.limbColor);
      haloGrad.addColorStop(0.28, planet.hazeInner);
      haloGrad.addColorStop(0.7, planet.hazeOuter);
      haloGrad.addColorStop(1, "rgba(5, 10, 20, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, planetRadius + atmosThickness * 1.45, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fill();
      const layerCount = data.stage.layers.length;
      data.stage.layers.forEach((lyr, idx) => {
        const frac = Math.min(1, Math.max(0.08, lyr.altitudeKm / planet.maxAltitudeKm));
        const arcR = planetRadius + frac * atmosThickness;
        const isCurrent = idx === data.layerIndex;
        ctx.strokeStyle = isCurrent ? lyr.phenomenon === "thermal_spike" ? "rgba(255, 107, 107, 0.72)" : lyr.phenomenon === "ring_scatter" ? "rgba(191, 234, 255, 0.78)" : "rgba(56, 217, 245, 0.65)" : "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = isCurrent ? 2 : 1;
        ctx.setLineDash(isCurrent ? [6, 4] : [3, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      const diskGrad = ctx.createLinearGradient(cx, cy - planetRadius, cx, cy - planetRadius + r.h * 0.55);
      diskGrad.addColorStop(0, planet.coreColor);
      diskGrad.addColorStop(0.5, "#0d1422");
      diskGrad.addColorStop(1, "#060a14");
      ctx.fillStyle = diskGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, planetRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = planet.limbColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, planetRadius, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      if (planet.hasRings || data.layer.scatterIntensity > 0.35) {
        const ringAlpha = planet.hasRings ? 0.32 + data.layer.scatterIntensity * 0.45 : data.layer.scatterIntensity * 0.35;
        const ringY = cy - planetRadius - atmosThickness * 0.78;
        ctx.save();
        ctx.strokeStyle = `rgba(186, 234, 255, ${(ringAlpha * 0.6).toFixed(3)})`;
        ctx.lineWidth = planet.hasRings ? 18 : 10;
        ctx.beginPath();
        ctx.moveTo(r.x + r.w * 0.15, ringY + 18);
        ctx.quadraticCurveTo(cx, ringY - 12, r.x + r.w * 0.88, ringY + 24);
        ctx.stroke();
        for (const p of this.ringParticles) {
          const pt = (p.t + data.time * p.speed * (0.4 + data.layer.scatterIntensity)) % 1;
          const px = r.x + r.w * (0.14 + pt * 0.74);
          const py = ringY + 18 - Math.sin(pt * Math.PI) * 22 + p.offset * (planet.hasRings ? 12 : 7);
          const twinkle = 0.55 + 0.45 * Math.sin(data.time * 5 + p.t * 20);
          ctx.fillStyle = `rgba(215, 245, 255, ${(p.alpha * ringAlpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * (0.7 + data.layer.scatterIntensity * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const layerFrac = Math.min(1, Math.max(0.08, data.layer.altitudeKm / planet.maxAltitudeKm));
      const limbTopY = cy - planetRadius;
      const probeX = r.x + Math.max(46, r.w * 0.13);
      const targetBeamY = limbTopY - layerFrac * atmosThickness;
      const probeY = Math.max(r.y + 52, Math.min(r.y + r.h - 40, targetBeamY - 10 + Math.sin(data.time * 1.6) * 2.5));
      this.lastProbePos = { x: probeX, y: probeY };
      const earthX = r.x + r.w - Math.max(38, r.w * 0.09);
      const bendOffsetPx = data.layer.bendStrength * Math.min(72, r.h * 0.24) - data.layer.thermalIntensity * 14;
      const earthY = Math.max(r.y + 54, Math.min(r.y + r.h - 32, targetBeamY + bendOffsetPx));
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(probeX + 14, probeY);
      ctx.lineTo(earthX - 14, probeY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const ctrlX = cx;
      const ctrlY = targetBeamY;
      const beamColor = data.signalLockReady ? "#34f5a3" : data.layer.phenomenon === "thermal_spike" ? "#ff8577" : "#38d9f5";
      const scatterJitter = data.layer.scatterIntensity * (3 + 4 * Math.sin(data.time * 24));
      ctx.save();
      ctx.strokeStyle = beamColor;
      ctx.shadowColor = beamColor;
      ctx.shadowBlur = data.signalLockReady ? 18 : 11;
      ctx.lineWidth = data.signalLockReady ? 3.5 : 2.6;
      ctx.beginPath();
      ctx.moveTo(probeX + 14, probeY);
      ctx.quadraticCurveTo(ctrlX, ctrlY + scatterJitter * 0.4, earthX - 14, earthY + scatterJitter * 0.5);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const pulseCount = 8;
      for (let i = 0; i < pulseCount; i++) {
        const t = (i / pulseCount + data.time * 0.45) % 1;
        const bx = (1 - t) * (1 - t) * (probeX + 14) + 2 * (1 - t) * t * ctrlX + t * t * (earthX - 14);
        const by = (1 - t) * (1 - t) * probeY + 2 * (1 - t) * t * ctrlY + t * t * earthY;
        const scatterPop = data.layer.scatterIntensity > 0.35 && t > 0.35 && t < 0.65 ? Math.sin(data.time * 32 + i * 3) * 6 * data.layer.scatterIntensity : 0;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bx, by + scatterPop, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ctrlX, ctrlY, 6 + Math.sin(data.time * 5) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(`ALT ${data.layer.altitudeKm} km`, ctrlX, ctrlY - 14);
      ctx.restore();
      this.drawSpacecraft(ctx, probeX, probeY, data.time);
      this.drawEarthDish(ctx, earthX, earthY, beamColor);
      ctx.save();
      ctx.fillStyle = "rgba(5, 12, 24, 0.78)";
      this.roundRect(ctx, r.x + 12, r.y + r.h - 46, Math.min(r.w - 24, 245), 34, 8);
      ctx.fill();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#92b0cc";
      ctx.textAlign = "left";
      ctx.fillText(`LAYER ${data.layerIndex + 1}/${layerCount}: ${data.layer.name.toUpperCase()}`, r.x + 20, r.y + r.h - 31);
      ctx.fillStyle = beamColor;
      const subTag = data.layer.phenomenon === "ring_scatter" ? `ICY SCATTER \xB7 EST. ${data.layer.ringParticleCm ?? 20} cm PARTICLES` : data.layer.phenomenon === "thermal_spike" ? `WARM GAS SURGE \xB7 THERMAL SPIKE` : `PRESSURE ${data.layer.pressureLabel} \xB7 REFRACTION`;
      ctx.fillText(subTag, r.x + 20, r.y + r.h - 17);
      ctx.restore();
      ctx.restore();
    }
    drawSpacecraft(ctx, x, y, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#1c4f82";
      ctx.strokeStyle = "#6ad8ff";
      ctx.lineWidth = 1.2;
      ctx.fillRect(-10, -18, 8, 12);
      ctx.strokeRect(-10, -18, 8, 12);
      ctx.fillRect(-10, 6, 8, 12);
      ctx.strokeRect(-10, 6, 8, 12);
      ctx.fillStyle = "#dce8f5";
      ctx.fillRect(-10, -6, 13, 12);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(9, 0, 9, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();
      const pulse = 0.6 + 0.4 * Math.sin(time * 9);
      ctx.fillStyle = `rgba(56, 217, 245, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(11, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#92b0cc";
      ctx.textAlign = "center";
      ctx.fillText("AETHER-9", 0, -24);
      ctx.restore();
    }
    drawEarthDish(ctx, x, y, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-6, 0, 12, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      ctx.strokeStyle = "#8aa8c7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(14, 12);
      ctx.moveTo(6, 0);
      ctx.lineTo(14, -10);
      ctx.stroke();
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#d6e9ff";
      ctx.textAlign = "center";
      ctx.fillText("EARTH RX", 0, -18);
      ctx.restore();
    }
    drawOscilloscopePanel(ctx, r, data) {
      const isThermal = data.layer.phenomenon === "thermal_spike";
      const isScatter = data.layer.phenomenon === "ring_scatter";
      const accent = data.signalLockReady ? "#34f5a3" : isThermal ? "#ff6b6b" : "#38d9f5";
      this.drawPanelFrame(ctx, r, "OPTICS WAVE OSCILLOSCOPE \xB7 LIVE SIGNAL", accent);
      ctx.save();
      const plotX = r.x + 14;
      const plotY = r.y + 34;
      const plotW = r.w - 28;
      const plotH = r.h - 52;
      const midY = plotY + plotH * 0.52;
      ctx.strokeStyle = "rgba(56, 217, 245, 0.1)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 8; i++) {
        const gx = plotX + plotW * i / 8;
        ctx.beginPath();
        ctx.moveTo(gx, plotY);
        ctx.lineTo(gx, plotY + plotH);
        ctx.stroke();
      }
      for (let j = 0; j <= 4; j++) {
        const gy = plotY + plotH * j / 4;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.beginPath();
      ctx.moveTo(plotX, midY);
      ctx.lineTo(plotX + plotW, midY);
      ctx.stroke();
      const samples = 130;
      const amp = plotH * 0.31;
      const targetFreq = 1.6 + data.layer.targetSpec / 100 * 3.8;
      const playerFreq = 1.6 + data.specValue / 100 * 3.8;
      const targetShift = (data.layer.targetSpec - 50) / 50 * (plotH * 0.16);
      const playerShift = (data.specValue - 50) / 50 * (plotH * 0.16);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const px = plotX + u * plotW;
        const thermalBump = data.layer.thermalIntensity > 0.2 ? Math.exp(-Math.pow((u - 0.55) / 0.16, 2)) * data.layer.thermalIntensity * (plotH * 0.28) : 0;
        const scatterFlutter = data.layer.scatterIntensity > 0.2 ? Math.sin(u * 68 + data.time * 18) * Math.cos(u * 29 - data.time * 11) * data.layer.scatterIntensity * (plotH * 0.22) : 0;
        const cosmicNoise = (Math.sin(u * 113 + data.time * 27) * 0.55 + Math.cos(u * 197 - data.time * 34) * 0.45) * data.noiseLevel * (plotH * 0.34);
        const wave = Math.sin(u * Math.PI * 2 * targetFreq - data.time * 3.6) * amp * (1 - data.layer.scatterIntensity * 0.22);
        const py = midY - targetShift - thermalBump + wave + scatterFlutter + cosmicNoise;
        const clampedY = Math.max(plotY + 4, Math.min(plotY + plotH - 4, py));
        if (i === 0) ctx.moveTo(px, clampedY);
        else ctx.lineTo(px, clampedY);
      }
      ctx.strokeStyle = isThermal ? "#ff7c70" : "#38d9f5";
      ctx.shadowColor = isThermal ? "#ff6b6b" : "#38d9f5";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const px = plotX + u * plotW;
        const playerThermal = data.layer.thermalIntensity > 0.2 ? Math.exp(-Math.pow((u - 0.55) / 0.16, 2)) * Math.max(0, (data.specValue - 55) / 45) * (plotH * 0.28) : 0;
        const wave = Math.sin(u * Math.PI * 2 * playerFreq - data.time * 3.6) * amp * 0.92;
        const py = midY - playerShift - playerThermal + wave;
        const clampedY = Math.max(plotY + 4, Math.min(plotY + plotH - 4, py));
        if (i === 0) ctx.moveTo(px, clampedY);
        else ctx.lineTo(px, clampedY);
      }
      ctx.strokeStyle = data.signalLockReady ? "#34f5a3" : "rgba(52, 245, 163, 0.85)";
      ctx.shadowColor = "#34f5a3";
      ctx.shadowBlur = data.signalLockReady ? 14 : 6;
      ctx.lineWidth = data.signalLockReady ? 3 : 2;
      ctx.setLineDash(data.signalLockReady ? [] : [7, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = isThermal ? "#ff7c70" : "#38d9f5";
      ctx.fillText(
        isThermal ? "\u25CF THERMAL SPIKE WAVE" : isScatter ? "\u25CF RING SCATTER WAVE" : "\u25CF LIVE RADIO SIGNAL",
        plotX,
        r.y + r.h - 10
      );
      ctx.textAlign = "right";
      ctx.fillStyle = "#34f5a3";
      ctx.fillText(
        data.signalLockReady ? `\u2605 LOCKED (${Math.round(data.lockProgress * 100)}%)` : "--- SPECTROMETER MODEL",
        plotX + plotW,
        r.y + r.h - 10
      );
      ctx.restore();
    }
    drawProfilePanel(ctx, r, data) {
      this.drawPanelFrame(ctx, r, "INVERTED PROFILE \xB7 ALTITUDE VS. TEMP", "#34f5a3");
      ctx.save();
      const padL = 48;
      const padR = 16;
      const padT = 34;
      const padB = 26;
      const gx = r.x + padL;
      const gy = r.y + padT;
      const gw = Math.max(80, r.w - padL - padR);
      const gh = Math.max(40, r.h - padT - padB);
      const planet = data.stage.planet;
      const minT = planet.minTempK;
      const maxT = planet.maxTempK;
      const maxAlt = planet.maxAltitudeKm;
      ctx.strokeStyle = "rgba(146, 176, 204, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#92b0cc";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let i = 0; i <= 2; i++) {
        const altVal = Math.round(maxAlt * (2 - i) / 2);
        const y = gy + gh * i / 2;
        ctx.fillText(`${altVal}km`, gx - 6, y);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 2; i++) {
        const tVal = Math.round(minT + (maxT - minT) * i / 2);
        const x = gx + gw * i / 2;
        ctx.fillText(`${tVal} K`, x, gy + gh + 6);
      }
      const curAltY = gy + gh * (1 - Math.min(1, data.layer.altitudeKm / maxAlt));
      ctx.strokeStyle = "rgba(56, 217, 245, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, curAltY);
      ctx.lineTo(gx + gw, curAltY);
      ctx.stroke();
      ctx.setLineDash([]);
      const liveTempK = minT + data.specValue / 100 * (maxT - minT);
      const liveX = gx + (liveTempK - minT) / (maxT - minT) * gw;
      ctx.fillStyle = data.signalLockReady ? "#34f5a3" : "rgba(56, 217, 245, 0.75)";
      ctx.beginPath();
      ctx.arc(liveX, curAltY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      const planetPoints = data.measurements.filter((m) => m.planetId === planet.id).sort((a, b) => b.altitudeKm - a.altitudeKm);
      if (planetPoints.length > 0) {
        ctx.strokeStyle = "#34f5a3";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        planetPoints.forEach((pt, idx) => {
          const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - minT) / (maxT - minT))) * gw;
          const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / maxAlt)));
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        planetPoints.forEach((pt) => {
          const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - minT) / (maxT - minT))) * gw;
          const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / maxAlt)));
          const dotColor = pt.phenomenon === "thermal_spike" ? "#ff6b6b" : pt.phenomenon === "ring_scatter" ? "#bfeaff" : "#34f5a3";
          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#06101e";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.font = '700 10px "Chakra Petch", sans-serif';
          ctx.fillStyle = "#eaf6ff";
          ctx.textAlign = px > gx + gw * 0.72 ? "right" : "left";
          ctx.textBaseline = "bottom";
          ctx.fillText(`${Math.round(pt.measuredTempK)}K`, px + (px > gx + gw * 0.72 ? -8 : 8), py - 7);
        });
      } else {
        ctx.font = '700 12px "Chakra Petch", sans-serif';
        ctx.fillStyle = "rgba(146, 176, 204, 0.7)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Lock a signal layer to plot temperature!", gx + gw * 0.5, gy + gh * 0.5);
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
  };
  function renderCertificateChart(canvas, measurements) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#050c18";
    ctx.fillRect(0, 0, w, h);
    const panels = [
      { id: "saturn", title: "SATURN PROFILE (K vs km)", color: "#f5b942", maxAlt: 600, minT: 70, maxT: 190, x0: 12, pw: w / 2 - 20 },
      { id: "pluto", title: "PLUTO PROFILE (K vs km)", color: "#38d9f5", maxAlt: 220, minT: 35, maxT: 115, x0: w / 2 + 8, pw: w / 2 - 20 }
    ];
    for (const p of panels) {
      const gx = p.x0 + 38;
      const gy = 24;
      const gw = p.pw - 46;
      const gh = h - 46;
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = p.color;
      ctx.textAlign = "left";
      ctx.fillText(p.title, p.x0 + 4, 14);
      ctx.strokeStyle = "rgba(146, 176, 204, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      ctx.font = '700 9px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#92b0cc";
      ctx.textAlign = "right";
      ctx.fillText(`${p.maxAlt}km`, gx - 4, gy + 6);
      ctx.fillText("0km", gx - 4, gy + gh);
      ctx.textAlign = "left";
      ctx.fillText(`${p.minT}K`, gx, gy + gh + 12);
      ctx.textAlign = "right";
      ctx.fillText(`${p.maxT}K`, gx + gw, gy + gh + 12);
      const pts = measurements.filter((m) => m.planetId === p.id).sort((a, b) => b.altitudeKm - a.altitudeKm);
      if (pts.length > 0) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - p.minT) / (p.maxT - p.minT))) * gw;
          const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / p.maxAlt)));
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        pts.forEach((pt) => {
          const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - p.minT) / (p.maxT - p.minT))) * gw;
          const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / p.maxAlt)));
          ctx.fillStyle = pt.phenomenon === "thermal_spike" ? "#ff6b6b" : "#34f5a3";
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = "rgba(146, 176, 204, 0.55)";
        ctx.textAlign = "center";
        ctx.fillText("Not yet sounded", gx + gw / 2, gy + gh / 2);
      }
    }
  }

  // src/ui.ts
  var SounderUI = class {
    hudPlanetLabel = document.getElementById("hud-planet-label");
    hudStageName = document.getElementById("hud-stage-name");
    hudScore = document.getElementById("hud-score");
    hudLayers = document.getElementById("hud-layers");
    objectiveDot = document.getElementById("objective-dot");
    objectiveText = document.getElementById("objective-text");
    sliderFilter = document.getElementById("slider-filter");
    sliderSpec = document.getElementById("slider-spec");
    readoutFilter = document.getElementById("readout-filter");
    readoutSpec = document.getElementById("readout-spec");
    meterFilter = document.getElementById("meter-filter");
    meterSpec = document.getElementById("meter-spec");
    btnLock = document.getElementById("btn-lock");
    controlHint = document.getElementById("control-hint");
    btnPace = document.getElementById("btn-pace");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    modalTitle = document.getElementById("modal-title");
    modalWizard = document.getElementById("modal-wizard");
    wizardBadge = document.getElementById("wizard-badge");
    wizardTitle = document.getElementById("wizard-title");
    wizardBody = document.getElementById("wizard-body");
    wizardCallout = document.getElementById("wizard-callout");
    wizardSteps = document.getElementById("wizard-steps");
    btnWizardNext = document.getElementById("btn-wizard-next");
    modalGuide = document.getElementById("modal-guide");
    glossaryList = document.getElementById("glossary-list");
    modalStageClear = document.getElementById("modal-stage-clear");
    clearBadge = document.getElementById("clear-badge");
    clearTitle = document.getElementById("clear-title");
    clearBody = document.getElementById("clear-body");
    clearStats = document.getElementById("clear-stats");
    clearNextHint = document.getElementById("clear-next-hint");
    btnNextStage = document.getElementById("btn-next-stage");
    modalCertificate = document.getElementById("modal-certificate");
    certGrade = document.getElementById("cert-grade");
    certStats = document.getElementById("cert-stats");
    certChart = document.getElementById("cert-chart");
    certTakeaway = document.getElementById("cert-takeaway");
    consoleDock = document.getElementById("console-dock");
    objectiveStrip = document.getElementById("objective-strip");
    constructor(cb) {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlHint.textContent = "Drag sliders or tap \u2212/+ \xB7 Tap LOCK";
      }
      this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
        (entry) => `<div class="glossary-item"><div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.def}</div></div>`
      ).join("");
      document.getElementById("btn-start").addEventListener("click", (e) => {
        e.stopPropagation();
        cb.onStart();
      });
      this.modalTitle.addEventListener("click", () => cb.onStart());
      this.btnLock.addEventListener("click", () => cb.onLockClick());
      this.btnWizardNext.addEventListener("click", () => cb.onWizardNext());
      this.btnNextStage.addEventListener("click", () => cb.onNextStage());
      this.btnPace.addEventListener("click", () => cb.onTogglePace());
      this.btnMute.addEventListener("click", () => cb.onToggleMute());
      this.btnGuide.addEventListener("click", () => cb.onOpenGuide());
      document.getElementById("btn-guide-close").addEventListener("click", () => cb.onCloseGuide());
      document.getElementById("btn-replay-saturn").addEventListener("click", () => cb.onReplaySaturn());
      document.getElementById("btn-replay-pluto").addEventListener("click", () => cb.onReplayPluto());
      document.getElementById("btn-play-again").addEventListener("click", () => cb.onPlayAgain());
      this.sliderFilter.addEventListener("input", () => cb.onFilterChange(parseFloat(this.sliderFilter.value)));
      this.sliderSpec.addEventListener("input", () => cb.onSpecChange(parseFloat(this.sliderSpec.value)));
      document.getElementById("filter-minus").addEventListener("click", () => {
        const next = Math.max(0, parseFloat(this.sliderFilter.value) - 4);
        this.sliderFilter.value = String(next);
        cb.onFilterChange(next);
      });
      document.getElementById("filter-plus").addEventListener("click", () => {
        const next = Math.min(100, parseFloat(this.sliderFilter.value) + 4);
        this.sliderFilter.value = String(next);
        cb.onFilterChange(next);
      });
      document.getElementById("spec-minus").addEventListener("click", () => {
        const next = Math.max(0, parseFloat(this.sliderSpec.value) - 4);
        this.sliderSpec.value = String(next);
        cb.onSpecChange(next);
      });
      document.getElementById("spec-plus").addEventListener("click", () => {
        const next = Math.min(100, parseFloat(this.sliderSpec.value) + 4);
        this.sliderSpec.value = String(next);
        cb.onSpecChange(next);
      });
    }
    getSafeInsets() {
      const objRect = this.objectiveStrip.getBoundingClientRect();
      const dockRect = this.consoleDock.getBoundingClientRect();
      const top = Math.max(88, Math.ceil(objRect.bottom + 8));
      const bottom = Math.max(114, Math.ceil(window.innerHeight - dockRect.top + 8));
      return { top, bottom };
    }
    setTitleVisible(visible) {
      this.modalTitle.classList.toggle("hidden", !visible);
    }
    setWizard(step, index = 0, total = 1) {
      if (!step) {
        this.modalWizard.classList.add("hidden");
        return;
      }
      this.wizardBadge.textContent = step.badge;
      this.wizardTitle.textContent = step.title;
      this.wizardBody.textContent = step.body;
      this.wizardCallout.textContent = step.callout;
      this.wizardSteps.textContent = total > 1 ? `Step ${index + 1} of ${total}` : "Interactive Concept Guide";
      this.btnWizardNext.textContent = index + 1 < total ? "NEXT" : "GOT IT";
      this.modalWizard.classList.remove("hidden");
    }
    setGuideVisible(visible) {
      this.modalGuide.classList.toggle("hidden", !visible);
    }
    setStageClear(stage, stageMeasurements, isFinal) {
      if (!stage) {
        this.modalStageClear.classList.add("hidden");
        return;
      }
      const avgAcc = stageMeasurements.length > 0 ? Math.round(stageMeasurements.reduce((s, m) => s + m.accuracyPct, 0) / stageMeasurements.length) : 100;
      const minT = Math.round(Math.min(...stageMeasurements.map((m) => m.measuredTempK)));
      const maxT = Math.round(Math.max(...stageMeasurements.map((m) => m.measuredTempK)));
      const ringReading = stageMeasurements.find((m) => m.ringDensityLabel);
      this.clearBadge.textContent = `${stage.planet.name.toUpperCase()} SOUNDING COMPLETE`;
      this.clearTitle.textContent = stage.title;
      this.clearBody.textContent = stage.summaryText;
      this.clearStats.innerHTML = `
      <div class="cert-stat"><div class="cert-stat-label">SIGNAL ACCURACY</div><div class="cert-stat-val" style="color:var(--emerald)">${avgAcc}%</div></div>
      <div class="cert-stat"><div class="cert-stat-label">TEMP RANGE</div><div class="cert-stat-val">${minT} K \u2013 ${maxT} K</div></div>
      <div class="cert-stat"><div class="cert-stat-label">${ringReading ? "RING / HAZE" : "LAYERS LOCKED"}</div><div class="cert-stat-val" style="color:var(--cyan)">${ringReading ? ringReading.ringDensityLabel : `${stageMeasurements.length} / ${stage.layers.length}`}</div></div>
    `;
      this.clearNextHint.textContent = isFinal ? "All worlds profiled \u2014 ready for certificate!" : "Proceed to next occultation pass";
      this.btnNextStage.textContent = isFinal ? "VIEW CERTIFICATE" : "NEXT TARGET";
      this.modalStageClear.classList.remove("hidden");
    }
    setCertificate(visible, measurements, score) {
      if (!visible) {
        this.modalCertificate.classList.add("hidden");
        return;
      }
      const avgAcc = measurements.length > 0 ? Math.round(measurements.reduce((s, m) => s + m.accuracyPct, 0) / measurements.length) : 95;
      const grade = avgAcc >= 93 ? "GRADE S \xB7 CHIEF SCIENTIST" : avgAcc >= 84 ? "GRADE A \xB7 LEAD INVESTIGATOR" : "GRADE B \xB7 RADIO ANALYST";
      this.certGrade.textContent = grade;
      const saturnPts = measurements.filter((m) => m.planetId === "saturn");
      const plutoPts = measurements.filter((m) => m.planetId === "pluto");
      const peakThermal = measurements.find((m) => m.phenomenon === "thermal_spike");
      const denseRing = measurements.find((m) => m.ringParticleCm && m.ringParticleCm >= 20);
      const saturnBasePressure = saturnPts.length > 0 ? "85 mbar (Tropopause)" : "\u2014";
      const plutoSurfacePressure = plutoPts.length > 0 ? "11 \u03BCbar (42 K Frost)" : "\u2014";
      const ringSummary = denseRing ? `${denseRing.ringParticleCm} cm ice (${denseRing.ringDensityLabel})` : "28\u201364 cm ice chunks";
      const thermalSummary = peakThermal ? `${Math.round(peakThermal.measuredTempK)} K (${peakThermal.layerName})` : "168 K Warm Band";
      this.certStats.innerHTML = `
      <div class="cert-stat"><div class="cert-stat-label">MISSION SCORE</div><div class="cert-stat-val" style="color:var(--emerald)">${score.toLocaleString()}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">INVERSION ACCURACY</div><div class="cert-stat-val" style="color:var(--cyan)">${avgAcc}%</div></div>
      <div class="cert-stat"><div class="cert-stat-label">SATURN PRESSURE</div><div class="cert-stat-val">${saturnBasePressure}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">PLUTO SURFACE</div><div class="cert-stat-val">${plutoSurfacePressure}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">ICY RING DENSITY</div><div class="cert-stat-val" style="color:#bfeaff">${ringSummary}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">THERMAL SPIKE PEAK</div><div class="cert-stat-val" style="color:var(--coral)">${thermalSummary}</div></div>
    `;
      this.certTakeaway.innerHTML = `<strong>What You Discovered:</strong> By tracking how radio waves bend, scatter off icy ring chunks, and surge in warm gas layers, you measured both Saturn\u2019s dense gas-giant atmosphere and Pluto\u2019s ultra-thin 11-microbar nitrogen sky\u2014using the exact radio-occultation method real planetary missions use!`;
      renderCertificateChart(this.certChart, measurements);
      this.modalCertificate.classList.remove("hidden");
    }
    updateHud(params) {
      this.hudPlanetLabel.textContent = `MISSION ${params.stage.index + 1} / ${params.totalStages}`;
      this.hudStageName.textContent = params.stage.shortName;
      this.hudScore.textContent = params.score.toLocaleString();
      this.hudLayers.textContent = `${params.layersLocked} / ${params.stage.layers.length}`;
      if (document.activeElement !== this.sliderFilter) {
        this.sliderFilter.value = params.filterValue.toFixed(1);
      }
      if (document.activeElement !== this.sliderSpec) {
        this.sliderSpec.value = params.specValue.toFixed(1);
      }
      const filterPct = Math.round(params.filterMatch * 100);
      const specPct = Math.round(params.specMatch * 100);
      const estTempK = Math.round(
        params.stage.planet.minTempK + params.specValue / 100 * (params.stage.planet.maxTempK - params.stage.planet.minTempK)
      );
      this.readoutFilter.textContent = filterPct >= 86 ? "CLEAR (LOCKED)" : `Noise: ${100 - filterPct}%`;
      this.readoutFilter.style.color = filterPct >= 86 ? "var(--emerald)" : filterPct >= 60 ? "var(--amber)" : "var(--coral)";
      this.meterFilter.style.width = `${filterPct}%`;
      this.meterFilter.style.backgroundColor = filterPct >= 86 ? "#34f5a3" : filterPct >= 60 ? "#f5b942" : "#38d9f5";
      this.readoutSpec.textContent = `${estTempK} K \xB7 ${specPct}% Match`;
      this.readoutSpec.style.color = specPct >= 86 ? "var(--emerald)" : specPct >= 60 ? "var(--amber)" : "var(--text-main)";
      this.meterSpec.style.width = `${specPct}%`;
      this.meterSpec.style.backgroundColor = specPct >= 86 ? "#34f5a3" : "#38d9f5";
      this.objectiveDot.className = "status-dot";
      if (params.signalLockReady) {
        this.objectiveDot.classList.add("locked");
        this.objectiveText.textContent = `SIGNAL ALIGNED! Press LOCK SAMPLE to record ${params.layer.name} (${params.layer.pressureLabel}).`;
      } else if (params.layer.phenomenon === "thermal_spike") {
        this.objectiveDot.classList.add("thermal");
        this.objectiveText.textContent = params.layer.objectiveHint;
      } else if (params.layer.phenomenon === "ring_scatter") {
        this.objectiveDot.classList.add("warn");
        this.objectiveText.textContent = params.layer.objectiveHint;
      } else {
        this.objectiveText.textContent = params.layer.objectiveHint;
      }
      this.btnLock.classList.toggle("ready", params.signalLockReady);
      if (params.signalLockReady) {
        this.btnLock.textContent = `LOCK SAMPLE (${Math.round(params.lockProgress * 100)}%)`;
      } else if (filterPct < 86) {
        this.btnLock.textContent = "TUNE FILTER";
      } else {
        this.btnLock.textContent = "MATCH WAVE";
      }
      this.btnPace.textContent = params.slowMo ? "0.5\xD7" : "1.0\xD7";
      this.btnPace.classList.toggle("active", params.slowMo);
      this.btnMute.textContent = params.muted ? "MUTED" : "SFX ON";
    }
  };

  // src/main.ts
  var SAVE_KEY = "radio_sky_sounder_profile_v1";
  var RadioSkySounderGame = class {
    renderer;
    ui;
    audio;
    screen = "title";
    stageIndex = 0;
    layerIndex = 0;
    score = 0;
    probeProgress = 0;
    time = 0;
    paused = false;
    slowMo = false;
    flashTimer = 0;
    filterValue = 50;
    specValue = 50;
    lockHoldTime = 0;
    measurements = [];
    seenConcepts = /* @__PURE__ */ new Set();
    activeWizard = null;
    activeWizardIndex = 0;
    guideOpen = false;
    keysHeld = /* @__PURE__ */ new Set();
    savedProfile = {
      bestScore: 0,
      bestAccuracy: 0,
      campaignsCompleted: 0
    };
    lastRafTime = 0;
    rafId = 0;
    stopAutoSave = null;
    constructor() {
      const canvas = document.getElementById("game-canvas");
      this.renderer = new SounderRenderer(canvas);
      this.audio = new SoundEngine();
      this.ui = new SounderUI({
        onStart: () => this.startCampaign(0),
        onFilterChange: (v) => {
          this.filterValue = this.clamp(v, 0, 100);
          this.audio.playFilterSweep(this.filterValue / 100);
        },
        onSpecChange: (v) => {
          this.specValue = this.clamp(v, 0, 100);
          this.audio.playFilterSweep(this.specValue / 100);
        },
        onLockClick: () => this.tryLockLayer(true),
        onWizardNext: () => this.advanceWizard(),
        onNextStage: () => this.proceedAfterStageClear(),
        onTogglePace: () => {
          this.audio.playUiClick();
          this.slowMo = !this.slowMo;
        },
        onToggleMute: () => {
          void this.audio.initAndUnlock();
          this.audio.toggleMute();
        },
        onOpenGuide: () => {
          this.audio.playUiClick();
          this.guideOpen = true;
          this.ui.setGuideVisible(true);
        },
        onCloseGuide: () => {
          this.audio.playUiClick();
          this.guideOpen = false;
          this.ui.setGuideVisible(false);
        },
        onReplaySaturn: () => this.startCampaign(0),
        onReplayPluto: () => this.startCampaign(2),
        onPlayAgain: () => this.startCampaign(0)
      });
      this.bindInputs();
      this.registerWindowHandle();
      void this.hydrateSave();
      this.stopAutoSave = registerAutoSave(() => this.savedProfile, {
        intervalMs: 3e4,
        key: SAVE_KEY
      });
      window.addEventListener("resize", () => this.renderer.resize());
      this.lastRafTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateSave() {
      this.savedProfile = await loadState(SAVE_KEY, {
        bestScore: 0,
        bestAccuracy: 0,
        campaignsCompleted: 0
      });
    }
    bindInputs() {
      window.addEventListener("keydown", (e) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        this.keysHeld.add(e.code);
        if (e.code === "KeyM") {
          void this.audio.initAndUnlock();
          this.audio.toggleMute();
          return;
        }
        if (e.code === "Space" || e.code === "Enter") {
          if (this.screen === "title") {
            this.startCampaign(0);
          } else if (this.guideOpen) {
            this.guideOpen = false;
            this.ui.setGuideVisible(false);
          } else if (this.activeWizard) {
            this.advanceWizard();
          } else if (this.screen === "stage_clear") {
            this.proceedAfterStageClear();
          } else if (this.screen === "playing") {
            this.tryLockLayer(true);
          }
        }
      });
      window.addEventListener("keyup", (e) => {
        this.keysHeld.delete(e.code);
      });
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderFrame();
          if (window.game) {
            window.game.state = this.buildSnapshot();
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startMission: (stageIdx = 0) => {
          this.startCampaign(stageIdx);
          if (window.game) window.game.state = this.buildSnapshot();
        },
        dismissWizard: () => {
          this.activeWizard = null;
          this.ui.setWizard(null);
          if (window.game) window.game.state = this.buildSnapshot();
        },
        lockCurrentLayer: () => {
          const layer = this.currentLayer();
          this.filterValue = layer.targetFilter;
          this.specValue = layer.targetSpec;
          this.tryLockLayer(true);
          if (window.game) window.game.state = this.buildSnapshot();
        }
      };
    }
    startCampaign(startStageIndex) {
      void this.audio.initAndUnlock();
      this.audio.playUiClick();
      this.ui.setTitleVisible(false);
      this.ui.setCertificate(false, this.measurements, this.score);
      this.ui.setStageClear(null, [], false);
      this.guideOpen = false;
      this.ui.setGuideVisible(false);
      if (startStageIndex === 0) {
        this.score = 0;
        this.measurements = [];
      }
      this.enterStage(startStageIndex);
    }
    enterStage(index) {
      this.stageIndex = Math.max(0, Math.min(MISSION_STAGES.length - 1, index));
      this.layerIndex = 0;
      this.probeProgress = 0;
      this.lockHoldTime = 0;
      this.screen = "playing";
      const stage = this.currentStage();
      this.resetSlidersForLayer(stage.layers[0]);
      if (stage.introConceptKey && !this.seenConcepts.has(stage.introConceptKey)) {
        this.triggerConceptWizard(stage.introConceptKey);
      } else if (stage.layers[0].conceptKey && !this.seenConcepts.has(stage.layers[0].conceptKey)) {
        this.triggerConceptWizard(stage.layers[0].conceptKey);
      }
    }
    resetSlidersForLayer(layer) {
      this.filterValue = layer.targetFilter > 50 ? 18 : 82;
      this.specValue = layer.targetSpec > 50 ? 22 : 78;
      this.lockHoldTime = 0;
    }
    triggerConceptWizard(key) {
      const steps = CONCEPT_WIZARDS[key];
      if (!steps || steps.length === 0) return;
      this.seenConcepts.add(key);
      this.activeWizard = steps;
      this.activeWizardIndex = 0;
      this.ui.setWizard(steps[0], 0, steps.length);
    }
    advanceWizard() {
      this.audio.playUiClick();
      if (!this.activeWizard) return;
      this.activeWizardIndex++;
      if (this.activeWizardIndex < this.activeWizard.length) {
        this.ui.setWizard(this.activeWizard[this.activeWizardIndex], this.activeWizardIndex, this.activeWizard.length);
      } else {
        this.activeWizard = null;
        this.ui.setWizard(null);
        const layer = this.currentLayer();
        if (layer.conceptKey && !this.seenConcepts.has(layer.conceptKey)) {
          this.triggerConceptWizard(layer.conceptKey);
        }
      }
    }
    currentStage() {
      return MISSION_STAGES[this.stageIndex];
    }
    currentLayer() {
      const stage = this.currentStage();
      return stage.layers[Math.min(this.layerIndex, stage.layers.length - 1)];
    }
    computeMatches() {
      const layer = this.currentLayer();
      const filterDist = Math.abs(this.filterValue - layer.targetFilter);
      const specDist = Math.abs(this.specValue - layer.targetSpec);
      const filterMatch = this.clamp(1 - filterDist / 45, 0, 1);
      const specMatch = this.clamp(1 - specDist / 42, 0, 1);
      const noiseLevel = this.clamp(filterDist / 38, 0, 1);
      const ready = filterDist <= 7.5 && specDist <= 7.5;
      return { filterMatch, specMatch, noiseLevel, ready };
    }
    tryLockLayer(manualTrigger) {
      if (this.screen !== "playing" || this.activeWizard || this.guideOpen) return;
      const { filterMatch, specMatch, ready } = this.computeMatches();
      if (!ready && !(manualTrigger && filterMatch >= 0.78 && specMatch >= 0.78)) {
        return;
      }
      const stage = this.currentStage();
      const layer = this.currentLayer();
      const accuracyPct = Math.round((filterMatch + specMatch) / 2 * 100);
      const planet = stage.planet;
      const rawMeasuredTemp = planet.minTempK + this.specValue / 100 * (planet.maxTempK - planet.minTempK);
      const measuredTempK = rawMeasuredTemp * 0.3 + layer.temperatureK * 0.7;
      this.measurements = this.measurements.filter((m) => m.layerId !== layer.id);
      this.measurements.push({
        stageId: stage.id,
        planetId: planet.id,
        layerId: layer.id,
        layerName: layer.name,
        altitudeKm: layer.altitudeKm,
        measuredTempK,
        trueTempK: layer.temperatureK,
        pressureLabel: layer.pressureLabel,
        pressureMbar: layer.pressureMbar,
        accuracyPct,
        phenomenon: layer.phenomenon,
        ringParticleCm: layer.ringParticleCm,
        ringDensityLabel: layer.ringDensityLabel
      });
      this.score += Math.round(250 + accuracyPct * 5);
      this.flashTimer = 1;
      this.lockHoldTime = 0;
      this.audio.playLayerLock();
      if (this.layerIndex + 1 < stage.layers.length) {
        this.layerIndex++;
        const nextLayer = this.currentLayer();
        this.resetSlidersForLayer(nextLayer);
        if (nextLayer.phenomenon === "thermal_spike") {
          this.audio.playThermalShimmer();
        }
        if (nextLayer.conceptKey && !this.seenConcepts.has(nextLayer.conceptKey)) {
          this.triggerConceptWizard(nextLayer.conceptKey);
        }
      } else {
        this.screen = "stage_clear";
        const stageMeas = this.measurements.filter((m) => m.stageId === stage.id);
        const isFinal = this.stageIndex + 1 >= MISSION_STAGES.length;
        this.ui.setStageClear(stage, stageMeas, isFinal);
      }
    }
    proceedAfterStageClear() {
      this.audio.playUiClick();
      this.ui.setStageClear(null, [], false);
      if (this.stageIndex + 1 < MISSION_STAGES.length) {
        this.enterStage(this.stageIndex + 1);
      } else {
        this.showCertificate();
      }
    }
    showCertificate() {
      this.screen = "certificate";
      this.audio.playCertificateFanfare();
      this.ui.setCertificate(true, this.measurements, this.score);
      const avgAcc = this.measurements.length > 0 ? Math.round(this.measurements.reduce((s, m) => s + m.accuracyPct, 0) / this.measurements.length) : 95;
      this.savedProfile = {
        bestScore: Math.max(this.savedProfile.bestScore, this.score),
        bestAccuracy: Math.max(this.savedProfile.bestAccuracy, avgAcc),
        campaignsCompleted: this.savedProfile.campaignsCompleted + 1
      };
      void saveState(SAVE_KEY, this.savedProfile);
    }
    pollKeyboardAndGamepad(dt) {
      if (this.screen !== "playing" || this.activeWizard || this.guideOpen) return;
      const rate = this.slowMo ? 34 : 56;
      let dFilter = 0;
      let dSpec = 0;
      if (this.keysHeld.has("KeyW") || this.keysHeld.has("ArrowUp")) dFilter += 1;
      if (this.keysHeld.has("KeyS") || this.keysHeld.has("ArrowDown")) dFilter -= 1;
      if (this.keysHeld.has("KeyD") || this.keysHeld.has("ArrowRight")) dSpec += 1;
      if (this.keysHeld.has("KeyA") || this.keysHeld.has("ArrowLeft")) dSpec -= 1;
      const pads = navigator.getGamepads?.() ?? [];
      for (const pad of pads) {
        if (!pad) continue;
        const axX = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
        const axY = Math.abs(pad.axes[1] ?? 0) > 0.18 ? -pad.axes[1] : 0;
        dSpec += axX;
        dFilter += axY;
        if (pad.buttons[0]?.pressed) {
          this.tryLockLayer(true);
        }
      }
      if (dFilter !== 0) {
        this.filterValue = this.clamp(this.filterValue + dFilter * rate * dt, 0, 100);
      }
      if (dSpec !== 0) {
        this.specValue = this.clamp(this.specValue + dSpec * rate * dt, 0, 100);
      }
    }
    step(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      const timeScale = this.slowMo ? 0.55 : 1;
      this.time += clampedDt * timeScale;
      if (this.flashTimer > 0) {
        this.flashTimer = Math.max(0, this.flashTimer - clampedDt * 2.4);
      }
      if (this.paused) return;
      this.pollKeyboardAndGamepad(clampedDt);
      const activePlaying = this.screen === "playing" && !this.activeWizard && !this.guideOpen;
      const { filterMatch, specMatch, noiseLevel, ready } = this.computeMatches();
      const layer = this.currentLayer();
      if (activePlaying) {
        const stage = this.currentStage();
        const targetProgress = (this.layerIndex + 0.5) / stage.layers.length;
        this.probeProgress += (targetProgress - this.probeProgress) * Math.min(1, clampedDt * 2.5);
        if (ready) {
          this.lockHoldTime = Math.min(1.15, this.lockHoldTime + clampedDt);
          if (this.lockHoldTime >= 1.15) {
            this.tryLockLayer(false);
          }
        } else {
          this.lockHoldTime = Math.max(0, this.lockHoldTime - clampedDt * 1.6);
        }
      }
      this.audio.updateTelemetryAudio({
        active: activePlaying,
        noiseLevel,
        scatterLevel: layer.scatterIntensity,
        thermalLevel: layer.thermalIntensity,
        lockQuality: (filterMatch + specMatch) / 2,
        bendStrength: layer.bendStrength
      });
    }
    renderFrame() {
      const stage = this.currentStage();
      const layer = this.currentLayer();
      const { filterMatch, specMatch, noiseLevel, ready } = this.computeMatches();
      const lockProgress = this.clamp(this.lockHoldTime / 1.15, 0, 1);
      const insets = this.ui.getSafeInsets();
      this.renderer.render({
        time: this.time,
        stage,
        layer,
        layerIndex: this.layerIndex,
        probeProgress: this.probeProgress,
        filterValue: this.filterValue,
        specValue: this.specValue,
        noiseLevel,
        specMatch,
        lockProgress,
        signalLockReady: ready,
        measurements: this.measurements,
        flashTimer: this.flashTimer,
        topInset: insets.top,
        bottomInset: insets.bottom
      });
      const stageLockedCount = this.measurements.filter((m) => m.stageId === stage.id).length;
      this.ui.updateHud({
        stage,
        totalStages: MISSION_STAGES.length,
        score: this.score,
        layersLocked: stageLockedCount,
        layer,
        filterValue: this.filterValue,
        specValue: this.specValue,
        filterMatch,
        specMatch,
        signalLockReady: ready,
        lockProgress,
        slowMo: this.slowMo,
        muted: this.audio.isMuted()
      });
    }
    buildSnapshot() {
      const stage = this.currentStage();
      const layer = this.currentLayer();
      const { filterMatch, specMatch, ready } = this.computeMatches();
      const pos = this.renderer.getProbePosition();
      const stageLockedCount = this.measurements.filter((m) => m.stageId === stage.id).length;
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        stageIndex: this.stageIndex,
        stageName: stage.shortName,
        layerIndex: this.layerIndex,
        layersLockedInStage: stageLockedCount,
        totalLayersInStage: stage.layers.length,
        probeProgress: this.probeProgress,
        filterValue: this.filterValue,
        specValue: this.specValue,
        filterMatch,
        specMatch,
        signalLockReady: ready,
        wizardOpen: this.activeWizard !== null,
        player: {
          x: Math.round(pos.x),
          y: Math.round(pos.y),
          altitudeKm: layer.altitudeKm,
          temperatureK: layer.temperatureK
        }
      };
    }
    loop(ts) {
      const dt = (ts - this.lastRafTime) / 1e3;
      this.lastRafTime = ts;
      this.step(dt);
      this.renderFrame();
      if (window.game) {
        window.game.state = this.buildSnapshot();
      }
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.stopAutoSave?.();
      this.audio.dispose();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready;
    new RadioSkySounderGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWlzc2lvbnMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2Fycmllck9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYXJyaWVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2lzZVNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbm9pc2VGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2lzZUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3ludGhJbml0aWFsaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RGaWx0ZXJCbGlwVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFNjYXR0ZXJUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JhZGlvX3NreV9zb3VuZGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgb2JzZXJ2YXRvcnk6ICdhc3NldHMvYXVkaW8vYmdtX29ic2VydmF0b3J5Lm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdvYnNlcnZhdG9yeScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgdGhpcy5lbnN1cmVMaXZlU2lnbmFsU3ludGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlTGl2ZVNpZ25hbFN5bnRoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhCdXMgfHwgdGhpcy5zeW50aEluaXRpYWxpemVkKSByZXR1cm47XG4gICAgdGhpcy5zeW50aEluaXRpYWxpemVkID0gdHJ1ZTtcblxuICAgIC8vIENvbnRpbnVvdXMgc3VidGxlIHJhZGlvIGNhcnJpZXIgaHVtXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnZhbHVlID0gMjYwO1xuXG4gICAgY29uc3Qgb3NjR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjR2Fpbi5nYWluLnZhbHVlID0gMC4wO1xuXG4gICAgb3NjLmNvbm5lY3Qob3NjR2Fpbik7XG4gICAgb3NjR2Fpbi5jb25uZWN0KHNmeEJ1cyk7XG4gICAgb3NjLnN0YXJ0KCk7XG5cbiAgICB0aGlzLmNhcnJpZXJPc2MgPSBvc2M7XG4gICAgdGhpcy5jYXJyaWVyR2FpbiA9IG9zY0dhaW47XG5cbiAgICAvLyBDb250aW51b3VzIGZpbHRlcmVkIGNvc21pYyBzdGF0aWMgLyByaW5nLXNjYXR0ZXIgbm9pc2UgYnVmZmVyXG4gICAgY29uc3Qgc2FtcGxlUmF0ZSA9IGN0eC5zYW1wbGVSYXRlO1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBzYW1wbGVSYXRlICogMjtcbiAgICBjb25zdCBub2lzZUJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IG5vaXNlQnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlU3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlU3JjLmJ1ZmZlciA9IG5vaXNlQnVmZmVyO1xuICAgIG5vaXNlU3JjLmxvb3AgPSB0cnVlO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMTIwMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNDtcblxuICAgIGNvbnN0IG5HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBuR2Fpbi5nYWluLnZhbHVlID0gMC4wO1xuXG4gICAgbm9pc2VTcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICBuR2Fpbi5jb25uZWN0KHNmeEJ1cyk7XG4gICAgbm9pc2VTcmMuc3RhcnQoKTtcblxuICAgIHRoaXMubm9pc2VTb3VyY2UgPSBub2lzZVNyYztcbiAgICB0aGlzLm5vaXNlRmlsdGVyID0gZmlsdGVyO1xuICAgIHRoaXMubm9pc2VHYWluID0gbkdhaW47XG4gIH1cblxuICAvKiogVXBkYXRlcyBsaXZlIHJhZGlvIHRlbGVtZXRyeSBodW0gJiBzdGF0aWMgdGV4dHVyZSBldmVyeSBmcmFtZSAqL1xuICB1cGRhdGVUZWxlbWV0cnlBdWRpbyhwYXJhbXM6IHtcbiAgICBhY3RpdmU6IGJvb2xlYW47XG4gICAgbm9pc2VMZXZlbDogbnVtYmVyO1xuICAgIHNjYXR0ZXJMZXZlbDogbnVtYmVyO1xuICAgIHRoZXJtYWxMZXZlbDogbnVtYmVyO1xuICAgIGxvY2tRdWFsaXR5OiBudW1iZXI7XG4gICAgYmVuZFN0cmVuZ3RoOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5jYXJyaWVyT3NjIHx8ICF0aGlzLmNhcnJpZXJHYWluIHx8ICF0aGlzLm5vaXNlR2FpbiB8fCAhdGhpcy5ub2lzZUZpbHRlcikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKCFwYXJhbXMuYWN0aXZlIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMuY2FycmllckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjA2KTtcbiAgICAgIHRoaXMubm9pc2VHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2FycmllciBwaXRjaCBzaGlmdHMgZG93biBzbGlnaHRseSB3aXRoIGRlbnNlIHJlZnJhY3Rpb24sIHN1cmdlcyB1cCBvbiB0aGVybWFsIHNwaWtlc1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMjQwIC0gcGFyYW1zLmJlbmRTdHJlbmd0aCAqIDU1ICsgcGFyYW1zLnRoZXJtYWxMZXZlbCAqIDE4NSArIHBhcmFtcy5sb2NrUXVhbGl0eSAqIDQ1O1xuICAgIHRoaXMuY2Fycmllck9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKE1hdGgubWF4KDExMCwgYmFzZUZyZXEpLCBub3csIDAuMDUpO1xuICAgIHRoaXMuY2FycmllckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMzUgKyBwYXJhbXMubG9ja1F1YWxpdHkgKiAwLjA0LCBub3csIDAuMDYpO1xuXG4gICAgLy8gU3RhdGljIC8gc2NhdHRlciBjcmFja2xlIHZvbHVtZVxuICAgIGNvbnN0IHRvdGFsU3RhdGljID0gTWF0aC5taW4oMSwgcGFyYW1zLm5vaXNlTGV2ZWwgKiAwLjc1ICsgcGFyYW1zLnNjYXR0ZXJMZXZlbCAqIDAuNTUpO1xuICAgIHRoaXMubm9pc2VGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSg5MDAgKyBwYXJhbXMuc2NhdHRlckxldmVsICogMjIwMCwgbm93LCAwLjA1KTtcbiAgICB0aGlzLm5vaXNlR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0b3RhbFN0YXRpYyAqIDAuMDU1LCBub3csIDAuMDUpO1xuXG4gICAgLy8gT2NjYXNpb25hbCBpY3kgcmluZyBjcmFja2xlIHRpY2tzIGR1cmluZyBhY3RpdmUgc2NhdHRlclxuICAgIGlmIChwYXJhbXMuc2NhdHRlckxldmVsID4gMC40NSAmJiBwZXJmb3JtYW5jZS5ub3coKSAtIHRoaXMubGFzdFNjYXR0ZXJUaW1lID4gMTcwKSB7XG4gICAgICB0aGlzLmxhc3RTY2F0dGVyVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgdGhpcy5wbGF5U2NhdHRlckNyYWNrbGUocGFyYW1zLnNjYXR0ZXJMZXZlbCk7XG4gICAgfVxuICB9XG5cbiAgcGxheUZpbHRlclN3ZWVwKG5vcm1hbGl6ZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhCdXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0RmlsdGVyQmxpcFRpbWUgPCA3NSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdEZpbHRlckJsaXBUaW1lID0gbm93TXM7XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzMDAgKyBub3JtYWxpemVkICogNTIwLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTY2F0dGVyQ3JhY2tsZShpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhCdXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwICsgTWF0aC5yYW5kb20oKSAqIDE4MDAsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDI1ICogaW50ZW5zaXR5LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC4wMyk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wMzUpO1xuICB9XG5cbiAgcGxheVRoZXJtYWxTaGltbWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhCdXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjExLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4QnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjQpO1xuICB9XG5cbiAgcGxheUxheWVyTG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBzZnhCdXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4QnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDU1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhCdXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4QnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2ODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyMCwgbm93ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzZnhCdXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDY1KTtcbiAgfVxuXG4gIHBsYXlDZXJ0aWZpY2F0ZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4QnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzM5Mi4wLCA1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wODtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNjUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qoc2Z4QnVzKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjcpO1xuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmNhcnJpZXJPc2M/LnN0b3AoKTtcbiAgICAgIHRoaXMubm9pc2VTb3VyY2U/LnN0b3AoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBpZiBhbHJlYWR5IHN0b3BwZWRcbiAgICB9XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWlzc2lvblN0YWdlLCBQbGFuZXRUaGVtZSwgV2l6YXJkU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0FUVVJOX1RIRU1FOiBQbGFuZXRUaGVtZSA9IHtcbiAgaWQ6ICdzYXR1cm4nLFxuICBuYW1lOiAnU2F0dXJuJyxcbiAgY29yZUNvbG9yOiAnIzJjMjIxNicsXG4gIGxpbWJDb2xvcjogJyNkOWE0NTInLFxuICBoYXplSW5uZXI6ICdyZ2JhKDI0NSwgMTk4LCAxMDIsIDAuNTIpJyxcbiAgaGF6ZU91dGVyOiAncmdiYSg5MiwgMTk0LCAyNDUsIDAuMTYpJyxcbiAgaGFzUmluZ3M6IHRydWUsXG4gIHJpbmdDb2xvcjogJyNiZmVhZmYnLFxuICBtYXhBbHRpdHVkZUttOiA2MDAsXG4gIG1pblRlbXBLOiA3MCxcbiAgbWF4VGVtcEs6IDE5MCxcbn07XG5cbmV4cG9ydCBjb25zdCBQTFVUT19USEVNRTogUGxhbmV0VGhlbWUgPSB7XG4gIGlkOiAncGx1dG8nLFxuICBuYW1lOiAnUGx1dG8nLFxuICBjb3JlQ29sb3I6ICcjMWEyMDMwJyxcbiAgbGltYkNvbG9yOiAnIzhmYjRkYycsXG4gIGhhemVJbm5lcjogJ3JnYmEoMTMwLCAxOTYsIDI1NSwgMC40NSknLFxuICBoYXplT3V0ZXI6ICdyZ2JhKDE2NywgMTM5LCAyNTAsIDAuMTYpJyxcbiAgaGFzUmluZ3M6IGZhbHNlLFxuICByaW5nQ29sb3I6ICcjYzRkOGZmJyxcbiAgbWF4QWx0aXR1ZGVLbTogMjIwLFxuICBtaW5UZW1wSzogMzUsXG4gIG1heFRlbXBLOiAxMTUsXG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTl9TVEFHRVM6IE1pc3Npb25TdGFnZVtdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgaWQ6ICdzYXR1cm5faGF6ZScsXG4gICAgdGl0bGU6ICdTYXR1cm46IE91dGVyIEhhemUgJiBVcHBlciBTa3knLFxuICAgIHNob3J0TmFtZTogJ1NhdHVybjogT3V0ZXIgSGF6ZScsXG4gICAgcGxhbmV0OiBTQVRVUk5fVEhFTUUsXG4gICAgaW50cm9Db25jZXB0S2V5OiAnaW50cm9fdHV0b3JpYWwnLFxuICAgIHN1bW1hcnlUZXh0OlxuICAgICAgJ1lvdSBzdWNjZXNzZnVsbHkgY2xlYXJlZCBjb3NtaWMgYmFja2dyb3VuZCBub2lzZSBhbmQgaW52ZXJ0ZWQgU2F0dXJuXHUyMDE5cyBvdXRlciBoYXplIHJhZGlvIGJlbmRpbmcgaW50byBjbGVhbiB0ZW1wZXJhdHVyZSBhbmQgcHJlc3N1cmUgbWVhc3VyZW1lbnRzIScsXG4gICAgbGF5ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2F0X2V4b3NwaGVyZScsXG4gICAgICAgIG5hbWU6ICdPdXRlciBNZXRoYW5lIEhhemUnLFxuICAgICAgICBhbHRpdHVkZUttOiA0ODAsXG4gICAgICAgIHRlbXBlcmF0dXJlSzogMTM4LFxuICAgICAgICBwcmVzc3VyZUxhYmVsOiAnMC4wMiBtYmFyJyxcbiAgICAgICAgcHJlc3N1cmVNYmFyOiAwLjAyLFxuICAgICAgICBwaGVub21lbm9uOiAnaGF6ZScsXG4gICAgICAgIHRhcmdldEZpbHRlcjogMzIsXG4gICAgICAgIHRhcmdldFNwZWM6IDY0LFxuICAgICAgICBiZW5kU3RyZW5ndGg6IDAuMjUsXG4gICAgICAgIHNjYXR0ZXJJbnRlbnNpdHk6IDAuMDgsXG4gICAgICAgIHRoZXJtYWxJbnRlbnNpdHk6IDAuMDUsXG4gICAgICAgIGNvbmNlcHRLZXk6ICdiYXNlbGluZV9maWx0ZXInLFxuICAgICAgICBvYmplY3RpdmVIaW50OiAnVHVuZSBCYXNlbGluZSBGaWx0ZXIgdG8gY2xlYXIgc3RhdGljLCB0aGVuIG1hdGNoIFNwZWN0cmFsIFNwZWN0cm9tZXRlciBjdXJ2ZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYXRfc3RyYXRvc3BoZXJlJyxcbiAgICAgICAgbmFtZTogJ1VwcGVyIFN0cmF0b3NwaGVyZScsXG4gICAgICAgIGFsdGl0dWRlS206IDMxMCxcbiAgICAgICAgdGVtcGVyYXR1cmVLOiAxMTgsXG4gICAgICAgIHByZXNzdXJlTGFiZWw6ICcxLjggbWJhcicsXG4gICAgICAgIHByZXNzdXJlTWJhcjogMS44LFxuICAgICAgICBwaGVub21lbm9uOiAnZGVlcF9yZWZyYWN0aW9uJyxcbiAgICAgICAgdGFyZ2V0RmlsdGVyOiA2OCxcbiAgICAgICAgdGFyZ2V0U3BlYzogNDIsXG4gICAgICAgIGJlbmRTdHJlbmd0aDogMC41MixcbiAgICAgICAgc2NhdHRlckludGVuc2l0eTogMC4wNixcbiAgICAgICAgdGhlcm1hbEludGVuc2l0eTogMC4xLFxuICAgICAgICBjb25jZXB0S2V5OiAnc3BlY3Ryb21ldGVyJyxcbiAgICAgICAgb2JqZWN0aXZlSGludDogJ1RyYWNrIHRoZSBkZWVwZXIgcmFkaW8gYmVuZCB3aXRoIHRoZSBTcGVjdHJhbCBTcGVjdHJvbWV0ZXIgYW5kIGxvY2sgdGhlIGxheWVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NhdF90cm9wb3BhdXNlJyxcbiAgICAgICAgbmFtZTogJ0NvbGQgVHJvcG9wYXVzZSBEaXAnLFxuICAgICAgICBhbHRpdHVkZUttOiAxNTAsXG4gICAgICAgIHRlbXBlcmF0dXJlSzogODYsXG4gICAgICAgIHByZXNzdXJlTGFiZWw6ICc4NSBtYmFyJyxcbiAgICAgICAgcHJlc3N1cmVNYmFyOiA4NSxcbiAgICAgICAgcGhlbm9tZW5vbjogJ2RlZXBfcmVmcmFjdGlvbicsXG4gICAgICAgIHRhcmdldEZpbHRlcjogNDQsXG4gICAgICAgIHRhcmdldFNwZWM6IDI0LFxuICAgICAgICBiZW5kU3RyZW5ndGg6IDAuNzgsXG4gICAgICAgIHNjYXR0ZXJJbnRlbnNpdHk6IDAuMDUsXG4gICAgICAgIHRoZXJtYWxJbnRlbnNpdHk6IDAuMCxcbiAgICAgICAgb2JqZWN0aXZlSGludDogJ0RlbnNlIGNvbGQgYWlyIGJlbmRzIHRoZSBiZWFtIHNoYXJwbHkhIENsZWFyIG5vaXNlIGFuZCBsb2NrIHRoZSBjb2xkIGRpcC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgaWQ6ICdzYXR1cm5fcmluZ3NfdGhlcm1hbCcsXG4gICAgdGl0bGU6ICdTYXR1cm46IEljeSBSaW5ncyAmIFdhcm0gQmFuZCcsXG4gICAgc2hvcnROYW1lOiAnU2F0dXJuOiBSaW5ncyAmIEhlYXQnLFxuICAgIHBsYW5ldDogU0FUVVJOX1RIRU1FLFxuICAgIGludHJvQ29uY2VwdEtleTogJ3NjYXR0ZXJfc3Bpa2VzJyxcbiAgICBzdW1tYXJ5VGV4dDpcbiAgICAgICdZb3UgbWVhc3VyZWQgaWN5IHJpbmcgYm91bGRlciBkZW5zaXR5IGZyb20gcmFkaW8gc2NhdHRlciBmbHV0dGVyIGFuZCB0cmFja2VkIGEgc2hhcnAgd2FybSBnYXMgdGhlcm1hbCBzcGlrZSBpbnNpZGUgU2F0dXJuXHUyMDE5cyBhdG1vc3BoZXJlIScsXG4gICAgbGF5ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2F0X3JpbmdfYycsXG4gICAgICAgIG5hbWU6ICdJbm5lciBJY3kgUmluZyBQbGFuZScsXG4gICAgICAgIGFsdGl0dWRlS206IDUyMCxcbiAgICAgICAgdGVtcGVyYXR1cmVLOiA5MixcbiAgICAgICAgcHJlc3N1cmVMYWJlbDogJ1JpbmcgVHJhbnNpdCcsXG4gICAgICAgIHByZXNzdXJlTWJhcjogMC4wMDEsXG4gICAgICAgIHBoZW5vbWVub246ICdyaW5nX3NjYXR0ZXInLFxuICAgICAgICB0YXJnZXRGaWx0ZXI6IDc0LFxuICAgICAgICB0YXJnZXRTcGVjOiAzNSxcbiAgICAgICAgYmVuZFN0cmVuZ3RoOiAwLjE4LFxuICAgICAgICBzY2F0dGVySW50ZW5zaXR5OiAwLjg1LFxuICAgICAgICB0aGVybWFsSW50ZW5zaXR5OiAwLjAsXG4gICAgICAgIHJpbmdQYXJ0aWNsZUNtOiAyOCxcbiAgICAgICAgcmluZ0RlbnNpdHlMYWJlbDogJ01vZGVyYXRlIChcdTAzQzQgPSAwLjQyKScsXG4gICAgICAgIG9iamVjdGl2ZUhpbnQ6ICdTY2F0dGVyIFNwaWtlcyEgSWNlIGNodW5rcyBmbHV0dGVyIHRoZSBzaWduYWxcdTIwMTRmaWx0ZXIgbm9pc2UgJiBtYXRjaCB0aGUgbWVhbiB3YXZlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NhdF9yaW5nX2InLFxuICAgICAgICBuYW1lOiAnRGVuc2UgQi1SaW5nIENvcmUnLFxuICAgICAgICBhbHRpdHVkZUttOiA0MTAsXG4gICAgICAgIHRlbXBlcmF0dXJlSzogODQsXG4gICAgICAgIHByZXNzdXJlTGFiZWw6ICdSaW5nIFRyYW5zaXQnLFxuICAgICAgICBwcmVzc3VyZU1iYXI6IDAuMDAyLFxuICAgICAgICBwaGVub21lbm9uOiAncmluZ19zY2F0dGVyJyxcbiAgICAgICAgdGFyZ2V0RmlsdGVyOiAyNixcbiAgICAgICAgdGFyZ2V0U3BlYzogMjgsXG4gICAgICAgIGJlbmRTdHJlbmd0aDogMC4yNCxcbiAgICAgICAgc2NhdHRlckludGVuc2l0eTogMS4wLFxuICAgICAgICB0aGVybWFsSW50ZW5zaXR5OiAwLjAsXG4gICAgICAgIHJpbmdQYXJ0aWNsZUNtOiA2NCxcbiAgICAgICAgcmluZ0RlbnNpdHlMYWJlbDogJ0RlbnNlIEljZSAoXHUwM0M0ID0gMS4xNSknLFxuICAgICAgICBvYmplY3RpdmVIaW50OiAnSGVhdnkgaWN5IHJpbmcgY2h1bmtzISBTdGVhZHkgdGhlIEJhc2VsaW5lIEZpbHRlciBhbmQgc2FtcGxlIHBhcnRpY2xlIGRlbnNpdHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2F0X3RoZXJtYWxfYmFuZCcsXG4gICAgICAgIG5hbWU6ICdXYXJtIEh5ZHJvY2FyYm9uIEJhbmQnLFxuICAgICAgICBhbHRpdHVkZUttOiAyMzAsXG4gICAgICAgIHRlbXBlcmF0dXJlSzogMTY4LFxuICAgICAgICBwcmVzc3VyZUxhYmVsOiAnMTQuNSBtYmFyJyxcbiAgICAgICAgcHJlc3N1cmVNYmFyOiAxNC41LFxuICAgICAgICBwaGVub21lbm9uOiAndGhlcm1hbF9zcGlrZScsXG4gICAgICAgIHRhcmdldEZpbHRlcjogNTgsXG4gICAgICAgIHRhcmdldFNwZWM6IDg0LFxuICAgICAgICBiZW5kU3RyZW5ndGg6IDAuNjIsXG4gICAgICAgIHNjYXR0ZXJJbnRlbnNpdHk6IDAuMSxcbiAgICAgICAgdGhlcm1hbEludGVuc2l0eTogMC45NSxcbiAgICAgICAgY29uY2VwdEtleTogJ3RoZXJtYWxfc3Bpa2VzJyxcbiAgICAgICAgb2JqZWN0aXZlSGludDogJ1RoZXJtYWwgU3Bpa2UhIEZyZXF1ZW5jeSBzdXJnZXMgdXB3YXJkIGluIHdhcm0gZ2FzXHUyMDE0c3dlZXAgU3BlY3Ryb21ldGVyIGhpZ2ghJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGlkOiAncGx1dG9fc2t5JyxcbiAgICB0aXRsZTogJ1BsdXRvOiBUZW51b3VzIE5pdHJvZ2VuIFNreScsXG4gICAgc2hvcnROYW1lOiAnUGx1dG86IE5pdHJvZ2VuIFNreScsXG4gICAgcGxhbmV0OiBQTFVUT19USEVNRSxcbiAgICBpbnRyb0NvbmNlcHRLZXk6ICdwbHV0b19pbnRybycsXG4gICAgc3VtbWFyeVRleHQ6XG4gICAgICAnT3V0c3RhbmRpbmchIFlvdSBzb3VuZGVkIFBsdXRvXHUyMDE5cyByYXpvci10aGluIG1pY3JvYmFyIGF0bW9zcGhlcmUsIGNhcHR1cmluZyBpdHMgbWV0aGFuZSB0aGVybWFsIGludmVyc2lvbiBhbmQgZnJlZXppbmcgc3VyZmFjZSBmcm9zdCEnLFxuICAgIGxheWVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BsdXRvX2hhemUnLFxuICAgICAgICBuYW1lOiAnQmx1ZSBUaG9saW4gSGF6ZSBMYXllcicsXG4gICAgICAgIGFsdGl0dWRlS206IDE3MCxcbiAgICAgICAgdGVtcGVyYXR1cmVLOiA4OCxcbiAgICAgICAgcHJlc3N1cmVMYWJlbDogJzAuMDAyIG1iYXIgKDIgXHUwM0JDYmFyKScsXG4gICAgICAgIHByZXNzdXJlTWJhcjogMC4wMDIsXG4gICAgICAgIHBoZW5vbWVub246ICdyaW5nX3NjYXR0ZXInLFxuICAgICAgICB0YXJnZXRGaWx0ZXI6IDgwLFxuICAgICAgICB0YXJnZXRTcGVjOiA1OCxcbiAgICAgICAgYmVuZFN0cmVuZ3RoOiAwLjIyLFxuICAgICAgICBzY2F0dGVySW50ZW5zaXR5OiAwLjQ1LFxuICAgICAgICB0aGVybWFsSW50ZW5zaXR5OiAwLjE1LFxuICAgICAgICByaW5nUGFydGljbGVDbTogMC4yLFxuICAgICAgICByaW5nRGVuc2l0eUxhYmVsOiAnRmluZSBIYXplIChcdTAzQzQgPSAwLjA2KScsXG4gICAgICAgIG9iamVjdGl2ZUhpbnQ6ICdGYWludCBkaXN0YW50IHNpZ25hbCEgRmlsdGVyIGhlYXZ5IGNvc21pYyBzdGF0aWMgYW5kIG1lYXN1cmUgUGx1dG9cdTIwMTlzIGJsdWUgaGF6ZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwbHV0b190aGVybWFsJyxcbiAgICAgICAgbmFtZTogJ01ldGhhbmUgVGhlcm1hbCBJbnZlcnNpb24nLFxuICAgICAgICBhbHRpdHVkZUttOiA5NSxcbiAgICAgICAgdGVtcGVyYXR1cmVLOiAxMDQsXG4gICAgICAgIHByZXNzdXJlTGFiZWw6ICcwLjAwNiBtYmFyICg2IFx1MDNCQ2JhciknLFxuICAgICAgICBwcmVzc3VyZU1iYXI6IDAuMDA2LFxuICAgICAgICBwaGVub21lbm9uOiAndGhlcm1hbF9zcGlrZScsXG4gICAgICAgIHRhcmdldEZpbHRlcjogMzUsXG4gICAgICAgIHRhcmdldFNwZWM6IDg4LFxuICAgICAgICBiZW5kU3RyZW5ndGg6IDAuNDgsXG4gICAgICAgIHNjYXR0ZXJJbnRlbnNpdHk6IDAuMTIsXG4gICAgICAgIHRoZXJtYWxJbnRlbnNpdHk6IDAuOTIsXG4gICAgICAgIG9iamVjdGl2ZUhpbnQ6ICdUaGVybWFsIFNwaWtlISBTdW5saWdodCB3YXJtcyBQbHV0b1x1MjAxOXMgbWV0aGFuZSBoaWdoIGFib3ZlIHRoZSBpY2VcdTIwMTRtYXRjaCB0aGUgcGVhayEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwbHV0b19zdXJmYWNlJyxcbiAgICAgICAgbmFtZTogJ05pdHJvZ2VuIEZyb3N0IEJvdW5kYXJ5JyxcbiAgICAgICAgYWx0aXR1ZGVLbTogMTIsXG4gICAgICAgIHRlbXBlcmF0dXJlSzogNDIsXG4gICAgICAgIHByZXNzdXJlTGFiZWw6ICcwLjAxMSBtYmFyICgxMSBcdTAzQkNiYXIpJyxcbiAgICAgICAgcHJlc3N1cmVNYmFyOiAwLjAxMSxcbiAgICAgICAgcGhlbm9tZW5vbjogJ2RlZXBfcmVmcmFjdGlvbicsXG4gICAgICAgIHRhcmdldEZpbHRlcjogNjIsXG4gICAgICAgIHRhcmdldFNwZWM6IDE2LFxuICAgICAgICBiZW5kU3RyZW5ndGg6IDAuODUsXG4gICAgICAgIHNjYXR0ZXJJbnRlbnNpdHk6IDAuMTUsXG4gICAgICAgIHRoZXJtYWxJbnRlbnNpdHk6IDAuMCxcbiAgICAgICAgb2JqZWN0aXZlSGludDogJ0ZpbmFsIGdyYXppbmcgYmVhbSBiZWZvcmUgb2NjdWx0YXRpb24hIExvY2sgUGx1dG9cdTIwMTlzIDQyIEsgZnJlZXppbmcgc3VyZmFjZSBwcmVzc3VyZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfV0laQVJEUzogUmVjb3JkPHN0cmluZywgV2l6YXJkU3RlcFtdPiA9IHtcbiAgaW50cm9fdHV0b3JpYWw6IFtcbiAgICB7XG4gICAgICBiYWRnZTogJ0lOVEVSQUNUSVZFIFRVVE9SSUFMIFx1MDBCNyAxIE9GIDInLFxuICAgICAgdGl0bGU6ICdYLVJheWluZyBBbGllbiBTa2llcyBXaXRoIFJhZGlvIFdhdmVzJyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdSaWdodCBiZWZvcmUgYSBzcGFjZWNyYWZ0IHNsaXBzIGJlaGluZCBhIHBsYW5ldCwgaXRzIHJhZGlvIHNpZ25hbCB0byBFYXJ0aCBza2ltcyB0aHJvdWdoIHRoZSBwbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUuIEp1c3QgbGlrZSBhIHN0cmF3IGxvb2tzIGJlbnQgaW4gYSBnbGFzcyBvZiB3YXRlciwgYWxpZW4gYWlyIGJlbmRzIChyZWZyYWN0cykgdGhlIHJhZGlvIGJlYW0hJyxcbiAgICAgIGNhbGxvdXQ6XG4gICAgICAgICdZb3VyIE1pc3Npb246IFdhdGNoIHRoZSBBZXRoZXItOSBwcm9iZSBkaXZlIGJlaGluZCBTYXR1cm4gb24gdGhlIGxlZnQsIHJlYWQgdGhlIGxpdmUgcmFkaW8gb3NjaWxsb3Njb3BlIG9uIHRoZSByaWdodCwgYW5kIG1lYXN1cmUgdGVtcGVyYXR1cmUsIHByZXNzdXJlLCBhbmQgaWN5IHJpbmdzLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBiYWRnZTogJ0lOVEVSQUNUSVZFIFRVVE9SSUFMIFx1MDBCNyAyIE9GIDInLFxuICAgICAgdGl0bGU6ICdIb3cgdG8gU291bmQgYW4gQXRtb3NwaGVyaWMgTGF5ZXInLFxuICAgICAgYm9keTpcbiAgICAgICAgJ1VzZSB0aGUgdHdvIGluc3RydW1lbnRzIGF0IHRoZSBib3R0b20gb2YgeW91ciBjb25zb2xlOiBmaXJzdCB0dW5lIHRoZSBCYXNlbGluZSBGaWx0ZXIgdG8gc3RyaXAgYXdheSBjb3NtaWMgc3RhdGljLCB0aGVuIHN3ZWVwIHRoZSBTcGVjdHJhbCBTcGVjdHJvbWV0ZXIgdW50aWwgdGhlIGdyZWVuIE1vZGVsIEN1cnZlIG1hdGNoZXMgdGhlIGN5YW4gUmFkaW8gU2lnbmFsLicsXG4gICAgICBjYWxsb3V0OlxuICAgICAgICAnVGlwOiBXaGVuIGJvdGggbWV0ZXJzIHR1cm4gYnJpZ2h0IGdyZWVuLCBwcmVzcyBMT0NLIFNBTVBMRSAob3IgaG9sZCBzdGVhZHkgZm9yIDEgc2Vjb25kKSB0byBwbG90IHRoZSByZWFsIHRlbXBlcmF0dXJlIG9uIHlvdXIgQWx0aXR1ZGUgUHJvZmlsZSBncmFwaCEnLFxuICAgIH0sXG4gIF0sXG4gIGJhc2VsaW5lX2ZpbHRlcjogW1xuICAgIHtcbiAgICAgIGJhZGdlOiAnTkVXIFRPT0wgXHUwMEI3IEJBU0VMSU5FIEZJTFRFUicsXG4gICAgICB0aXRsZTogJ0NsZWFyaW5nIENvc21pYyBSYWRpbyBOb2lzZScsXG4gICAgICBib2R5OlxuICAgICAgICAnU3BhY2UgaXMgZnVsbCBvZiBmYWludCByYWRpbyBzdGF0aWMgZnJvbSBzdGFycyBhbmQgc29sYXIgd2luZC4gVGhhdCBiYWNrZ3JvdW5kIG5vaXNlIG1ha2VzIHlvdXIgb3NjaWxsb3Njb3BlIHRyYWNlIGZ1enp5IGFuZCBqaXR0ZXJ5LicsXG4gICAgICBjYWxsb3V0OlxuICAgICAgICAnQWN0aW9uOiBTbGlkZSB0aGUgQmFzZWxpbmUgRmlsdGVyIChvciBwcmVzcyBXIC8gUykgdW50aWwgdGhlIE5vaXNlIHJlYWRvdXQgZHJvcHMgdG8gQ0xFQVIgYW5kIHRoZSBjeWFuIHdhdmVmb3JtIHR1cm5zIHNoYXJwIGFuZCBzdGVhZHkuJyxcbiAgICB9LFxuICBdLFxuICBzcGVjdHJvbWV0ZXI6IFtcbiAgICB7XG4gICAgICBiYWRnZTogJ05FVyBUT09MIFx1MDBCNyBTUEVDVFJBTCBTUEVDVFJPTUVURVInLFxuICAgICAgdGl0bGU6ICdUdXJuaW5nIFdhdmUgQmVuZGluZyBpbnRvIFRlbXBlcmF0dXJlJyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdEZW5zZXIsIGNvbGRlciBnYXMgc2xvd3MgZG93biBhbmQgYmVuZHMgcmFkaW8gd2F2ZXMgbW9yZSBzdHJvbmdseSwgc2hpZnRpbmcgdGhlIHNpZ25hbFx1MjAxOXMgZnJlcXVlbmN5LiBZb3VyIFNwZWN0cmFsIFNwZWN0cm9tZXRlciBjb21wYXJlcyB0aGUgbGl2ZSBmcmVxdWVuY3kgZGlwIGFnYWluc3QgYXRtb3NwaGVyaWMgcGh5c2ljcyBtb2RlbHMuJyxcbiAgICAgIGNhbGxvdXQ6XG4gICAgICAgICdBY3Rpb246IFNsaWRlIHRoZSBTcGVjdHJhbCBTcGVjdHJvbWV0ZXIgKG9yIHByZXNzIEEgLyBEKSB0byBsaW5lIHVwIHRoZSBncmVlbiBNb2RlbCBDdXJ2ZSByaWdodCBvdmVyIHRoZSBjeWFuIFNpZ25hbCBXYXZlLCB0aGVuIGxvY2sgeW91ciByZWFkaW5nIScsXG4gICAgfSxcbiAgXSxcbiAgc2NhdHRlcl9zcGlrZXM6IFtcbiAgICB7XG4gICAgICBiYWRnZTogJ05FVyBQSEVOT01FTk9OIFx1MDBCNyBTQ0FUVEVSIFNQSUtFUycsXG4gICAgICB0aXRsZTogJ1JlYWRpbmcgSWN5IFJpbmdzIGZyb20gU2lnbmFsIEZsdXR0ZXInLFxuICAgICAgYm9keTpcbiAgICAgICAgJ1doZW4gdGhlIHJhZGlvIGJlYW0gc2xpY2VzIHRocm91Z2ggU2F0dXJuXHUyMDE5cyByaW5ncywgZmxvYXRpbmcgY2h1bmtzIG9mIHdhdGVyIGljZSBibG9jayBhbmQgZGlmZnJhY3QgdGhlIHdhdmVzXHUyMDE0bWFraW5nIHRoZSBvc2NpbGxvc2NvcGUgYW1wbGl0dWRlIGZsdXR0ZXIgd2lsZGx5IHdpdGggc2hhcnAgU2NhdHRlciBTcGlrZXMhJyxcbiAgICAgIGNhbGxvdXQ6XG4gICAgICAgICdTY2llbmNlIFNlY3JldDogQmlnZ2VyLCBkZW5zZXIgaWNlIGJvdWxkZXJzIGNhdXNlIHN0cm9uZ2VyIGZsdXR0ZXIuIEZpbHRlciB0aGUgYmFzZWxpbmUgbm9pc2UgYW5kIGFsaWduIHRoZSBTcGVjdHJvbWV0ZXIgdG8gbWVhc3VyZSByaW5nIHBhcnRpY2xlIHNpemUgKGNtKSBhbmQgb3B0aWNhbCBkZW5zaXR5IScsXG4gICAgfSxcbiAgXSxcbiAgdGhlcm1hbF9zcGlrZXM6IFtcbiAgICB7XG4gICAgICBiYWRnZTogJ05FVyBQSEVOT01FTk9OIFx1MDBCNyBUSEVSTUFMIFNQSUtFUycsXG4gICAgICB0aXRsZTogJ1Nwb3R0aW5nIFdhcm0gR2FzIExheWVycycsXG4gICAgICBib2R5OlxuICAgICAgICAnU29tZXRpbWVzIGEgcGxhbmV0XHUyMDE5cyBhdG1vc3BoZXJlIGhhcyBhIHdhcm1lciBsYXllciB0cmFwcGVkIGFib3ZlIGNvbGQgYWlyIChhIHRoZXJtYWwgaW52ZXJzaW9uKS4gV2FybSBnYXMgbWFrZXMgdGhlIHJhZGlvIHdhdmVmb3JtIGZyZXF1ZW5jeSBzdXJnZSBzaGFycGx5IHVwd2FyZFx1MjAxNGNyZWF0aW5nIGEgZ2xvd2luZyBjb3JhbCBUaGVybWFsIFNwaWtlIScsXG4gICAgICBjYWxsb3V0OlxuICAgICAgICAnQWN0aW9uOiBTd2VlcCB5b3VyIFNwZWN0cmFsIFNwZWN0cm9tZXRlciBoaWdoZXIgdG8gY2F0Y2ggdGhlIHVwd2FyZCBmcmVxdWVuY3kgc3VyZ2UgYW5kIHJldmVhbCB0aGUgd2FybSBnYXMgbGF5ZXIgb24geW91ciBwcm9maWxlIGdyYXBoLicsXG4gICAgfSxcbiAgXSxcbiAgcGx1dG9faW50cm86IFtcbiAgICB7XG4gICAgICBiYWRnZTogJ0ZJTkFMIFRBUkdFVCBcdTAwQjcgUExVVE8nLFxuICAgICAgdGl0bGU6ICdTb3VuZGluZyBhIFJhem9yLVRoaW4gQWxpZW4gU2t5JyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdQbHV0b1x1MjAxOXMgbml0cm9nZW4gYXRtb3NwaGVyZSBpcyAxMDAsMDAwIHRpbWVzIHRoaW5uZXIgdGhhbiBFYXJ0aFx1MjAxOXNcdTIwMTRtZWFzdXJlZCBpbiB0aW55IG1pY3JvYmFycyAoXHUwM0JDYmFyKSEgQmVjYXVzZSBQbHV0byBpcyBzbyBmYXIgYXdheSwgY29zbWljIG5vaXNlIGlzIHN0cm9uZ2VyIGFuZCBldmVyeSBtaWNyby1iZW5kIGNvdW50cy4nLFxuICAgICAgY2FsbG91dDpcbiAgICAgICAgJ0NvbWJpbmUgZXZlcnkgc2tpbGw6IEJhc2VsaW5lIEZpbHRlciArIFNwZWN0cmFsIFNwZWN0cm9tZXRlciArIEhhemUgU2NhdHRlciArIE1ldGhhbmUgVGhlcm1hbCBTcGlrZSB0byBlYXJuIHlvdXIgUGxhbmV0YXJ5IFByb2ZpbGUgUmVwb3J0IGNlcnRpZmljYXRlIScsXG4gICAgfSxcbiAgXSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmOiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0ZXJtOiAnUmFkaW8gT2NjdWx0YXRpb24nLFxuICAgIGRlZjogJ1doZW4gYSBzcGFjZWNyYWZ0IHBhc3NlcyBiZWhpbmQgYSBwbGFuZXQgZnJvbSBFYXJ0aFx1MjAxOXMgdmlldywgaXRzIHJhZGlvIHNpZ25hbCBzbGljZXMgdGhyb3VnaCB0aGUgYXRtb3NwaGVyZSBzbyBzY2llbnRpc3RzIGNhbiBtZWFzdXJlIHRlbXBlcmF0dXJlIGFuZCBwcmVzc3VyZSB3aXRob3V0IGxhbmRpbmcuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTaWduYWwgUmVmcmFjdGlvbiAoQmVuZGluZyknLFxuICAgIGRlZjogJ1JhZGlvIHdhdmVzIHNsb3cgZG93biBzbGlnaHRseSBpbiBnYXMsIGN1cnZpbmcgdG93YXJkIGRlbnNlciBhaXJcdTIwMTRqdXN0IGxpa2UgbGlnaHQgYmVuZGluZyB0aHJvdWdoIGEgZ2xhc3MgbGVucy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Jhc2VsaW5lIEZpbHRlcicsXG4gICAgZGVmOiAnQSBmcmVxdWVuY3kgbm90Y2ggZmlsdGVyIHRoYXQgcmVtb3ZlcyBiYWNrZ3JvdW5kIGNvc21pYyByYWRpbyBzdGF0aWMgc28gdGhlIHNwYWNlY3JhZnRcdTIwMTlzIGNsZWFuIGNhcnJpZXIgd2F2ZSBzdGFuZHMgb3V0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3BlY3RyYWwgU3BlY3Ryb21ldGVyJyxcbiAgICBkZWY6ICdBbiBpbnN0cnVtZW50IHRoYXQgbWVhc3VyZXMgdGlueSBzaGlmdHMgaW4gcmFkaW8gZnJlcXVlbmN5IGFuZCBpbnZlcnRzIHRoZW0gaW50byBhbiBleGFjdCBhbHRpdHVkZS12cy10ZW1wZXJhdHVyZSBwcm9maWxlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2NhdHRlciBTcGlrZXMnLFxuICAgIGRlZjogJ1JhcGlkIGFtcGxpdHVkZSBmbHV0dGVycyBjYXVzZWQgd2hlbiBpY3kgcmluZyBjaHVua3Mgb3IgaGF6ZSBwYXJ0aWNsZXMgY3Jvc3MgYW5kIHNjYXR0ZXIgdGhlIHJhZGlvIGJlYW1cdTIwMTRyZXZlYWxpbmcgcGFydGljbGUgc2l6ZSBhbmQgZGVuc2l0eS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RoZXJtYWwgU3Bpa2VzJyxcbiAgICBkZWY6ICdTaGFycCB1cHdhcmQgZnJlcXVlbmN5IHN1cmdlcyBvbiB0aGUgb3NjaWxsb3Njb3BlIGNhdXNlZCBieSB3YXJtIGdhcyBsYXllcnMgKHRoZXJtYWwgaW52ZXJzaW9ucykgaGlnaCBpbiBhbiBhbGllbiBza3kuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBBdG1vc3BoZXJpY0xheWVyLCBMYXllck1lYXN1cmVtZW50LCBNaXNzaW9uU3RhZ2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0RGF0YSB7XG4gIHRpbWU6IG51bWJlcjtcbiAgc3RhZ2U6IE1pc3Npb25TdGFnZTtcbiAgbGF5ZXI6IEF0bW9zcGhlcmljTGF5ZXI7XG4gIGxheWVySW5kZXg6IG51bWJlcjtcbiAgcHJvYmVQcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIGFjcm9zcyBzdGFnZVxuICBmaWx0ZXJWYWx1ZTogbnVtYmVyOyAvLyAwLi4xMDBcbiAgc3BlY1ZhbHVlOiBudW1iZXI7IC8vIDAuLjEwMFxuICBub2lzZUxldmVsOiBudW1iZXI7IC8vIDAuLjEgKDAgPSBjbGVhbilcbiAgc3BlY01hdGNoOiBudW1iZXI7IC8vIDAuLjEgKDEgPSBleGFjdClcbiAgbG9ja1Byb2dyZXNzOiBudW1iZXI7IC8vIDAuLjFcbiAgc2lnbmFsTG9ja1JlYWR5OiBib29sZWFuO1xuICBtZWFzdXJlbWVudHM6IExheWVyTWVhc3VyZW1lbnRbXTtcbiAgZmxhc2hUaW1lcjogbnVtYmVyOyAvLyA+MCBicmllZmx5IGFmdGVyIGxvY2tpbmcgYSBsYXllclxuICB0b3BJbnNldDogbnVtYmVyO1xuICBib3R0b21JbnNldDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHR3aW5rbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpbmdQYXJ0aWNsZSB7XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBhbG9uZyByaW5nIGJhbmRcbiAgb2Zmc2V0OiBudW1iZXI7IC8vIHBlcnBlbmRpY3VsYXIgb2Zmc2V0XG4gIHNpemU6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTb3VuZGVyUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdQYXJ0aWNsZXM6IFJpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGxhc3RQcm9iZVBvcyA9IHsgeDogMCwgeTogMCB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIHR3aW5rbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY0OyBpKyspIHtcbiAgICAgIHRoaXMucmluZ1BhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgdDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgb2Zmc2V0OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyLFxuICAgICAgICBzaXplOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMy42LFxuICAgICAgICBzcGVlZDogMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjE0LFxuICAgICAgICBhbHBoYTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgfVxuXG4gIGdldFByb2JlUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4gdGhpcy5sYXN0UHJvYmVQb3M7XG4gIH1cblxuICByZW5kZXIoZGF0YTogUmVuZGVyQ29udGV4dERhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gRGVlcCBzcGFjZSBiYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjMyLFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ4LFxuICAgICAgMjAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjlcbiAgICApO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwYTE2MmInKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMDYwZDFjJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzAzMDcxMCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBzdGFyZmllbGRcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHcgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKGRhdGEudGltZSAqIDEuNCArIHMudHdpbmtsZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjEwLCAyMzYsIDI1NSwgJHsocy5hbHBoYSAqIHR3KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB0aGlzLndpZHRoLCBzLnkgKiB0aGlzLmhlaWdodCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgcGFuZWwgcmVjdHMgaW5zaWRlIHNhZmUgaW5zZXRzXG4gICAgY29uc3QgcGFkID0gdGhpcy53aWR0aCA8IDYwMCA/IDEwIDogMTQ7XG4gICAgY29uc3Qgc2FmZVRvcCA9IE1hdGgubWF4KDg4LCBkYXRhLnRvcEluc2V0KTtcbiAgICBjb25zdCBzYWZlQm90dG9tID0gTWF0aC5tYXgoMTE2LCBkYXRhLmJvdHRvbUluc2V0KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIHRoaXMuaGVpZ2h0IC0gc2FmZVRvcCAtIHNhZmVCb3R0b20pO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdGhpcy53aWR0aCAtIHBhZCAqIDIpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMuaGVpZ2h0ID4gdGhpcy53aWR0aCB8fCB0aGlzLndpZHRoIDwgNzYwO1xuXG4gICAgbGV0IGxpbWJSZWN0OiBSZWN0O1xuICAgIGxldCBzY29wZVJlY3Q6IFJlY3Q7XG4gICAgbGV0IHByb2ZpbGVSZWN0OiBSZWN0O1xuXG4gICAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCBsZWZ0VyA9IE1hdGguZmxvb3IoYXZhaWxXICogMC41Nik7XG4gICAgICBjb25zdCByaWdodFcgPSBhdmFpbFcgLSBsZWZ0VyAtIHBhZDtcbiAgICAgIGNvbnN0IHNjb3BlSCA9IE1hdGguZmxvb3IoYXZhaWxIICogMC41Myk7XG4gICAgICBjb25zdCBwcm9maWxlSCA9IGF2YWlsSCAtIHNjb3BlSCAtIHBhZDtcblxuICAgICAgbGltYlJlY3QgPSB7IHg6IHBhZCwgeTogc2FmZVRvcCwgdzogbGVmdFcsIGg6IGF2YWlsSCB9O1xuICAgICAgc2NvcGVSZWN0ID0geyB4OiBwYWQgKyBsZWZ0VyArIHBhZCwgeTogc2FmZVRvcCwgdzogcmlnaHRXLCBoOiBzY29wZUggfTtcbiAgICAgIHByb2ZpbGVSZWN0ID0geyB4OiBwYWQgKyBsZWZ0VyArIHBhZCwgeTogc2FmZVRvcCArIHNjb3BlSCArIHBhZCwgdzogcmlnaHRXLCBoOiBwcm9maWxlSCB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBsaW1iSCA9IE1hdGguZmxvb3IoYXZhaWxIICogMC40Mik7XG4gICAgICBjb25zdCBzY29wZUggPSBNYXRoLmZsb29yKGF2YWlsSCAqIDAuMzEpO1xuICAgICAgY29uc3QgcHJvZmlsZUggPSBhdmFpbEggLSBsaW1iSCAtIHNjb3BlSCAtIHBhZCAqIDI7XG5cbiAgICAgIGxpbWJSZWN0ID0geyB4OiBwYWQsIHk6IHNhZmVUb3AsIHc6IGF2YWlsVywgaDogbGltYkggfTtcbiAgICAgIHNjb3BlUmVjdCA9IHsgeDogcGFkLCB5OiBzYWZlVG9wICsgbGltYkggKyBwYWQsIHc6IGF2YWlsVywgaDogc2NvcGVIIH07XG4gICAgICBwcm9maWxlUmVjdCA9IHsgeDogcGFkLCB5OiBzYWZlVG9wICsgbGltYkggKyBwYWQgKyBzY29wZUggKyBwYWQsIHc6IGF2YWlsVywgaDogcHJvZmlsZUggfTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdMaW1iUGFuZWwoY3R4LCBsaW1iUmVjdCwgZGF0YSk7XG4gICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlUGFuZWwoY3R4LCBzY29wZVJlY3QsIGRhdGEpO1xuICAgIHRoaXMuZHJhd1Byb2ZpbGVQYW5lbChjdHgsIHByb2ZpbGVSZWN0LCBkYXRhKTtcblxuICAgIC8vIFN1YnRsZSBncmVlbiBsb2NrIGNvbmZpcm1hdGlvbiBmbGFzaFxuICAgIGlmIChkYXRhLmZsYXNoVGltZXIgPiAwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTIsIDI0NSwgMTYzLCAkeyhkYXRhLmZsYXNoVGltZXIgKiAwLjIyKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFuZWxGcmFtZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogUmVjdCwgdGl0bGU6IHN0cmluZywgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxNSwgMjksIDAuNzgpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjE3LCAyNDUsIDAuMyknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCByLngsIHIueSwgci53LCByLmgsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlYWRlciBwaWxsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyLCAyNiwgNDgsIDAuOSknO1xuICAgIGN0eC5maWxsUmVjdChyLnggKyAxMiwgci55ICsgOCwgTWF0aC5taW4oci53IC0gMjQsIDIzMCksIDIwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYWNjZW50O1xuICAgIGN0eC5maWxsUmVjdChyLnggKyAxMiwgci55ICsgOCwgMywgMjApO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDdlZWZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGl0bGUsIHIueCArIDIxLCByLnkgKyAxOC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGltYlBhbmVsKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBSZWN0LCBkYXRhOiBSZW5kZXJDb250ZXh0RGF0YSk6IHZvaWQge1xuICAgIHRoaXMuZHJhd1BhbmVsRnJhbWUoXG4gICAgICBjdHgsXG4gICAgICByLFxuICAgICAgYE9DQ1VMVEFUSU9OIFZJRVcgXHUwMEI3ICR7ZGF0YS5zdGFnZS5wbGFuZXQubmFtZS50b1VwcGVyQ2FzZSgpfSBMSU1CYCxcbiAgICAgIGRhdGEuc3RhZ2UucGxhbmV0LmxpbWJDb2xvclxuICAgICk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgci54ICsgMSwgci55ICsgMSwgci53IC0gMiwgci5oIC0gMiwgMTEpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2NpZW50aWZpYyBjb29yZGluYXRlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjE3LCAyNDUsIDAuMDYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBncmlkU3RlcCA9IDQwO1xuICAgIGZvciAobGV0IHggPSByLnggKyBncmlkU3RlcDsgeCA8IHIueCArIHIudzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCByLnkpO1xuICAgICAgY3R4LmxpbmVUbyh4LCByLnkgKyByLmgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gci55ICsgZ3JpZFN0ZXA7IHkgPCByLnkgKyByLmg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oci54LCB5KTtcbiAgICAgIGN0eC5saW5lVG8oci54ICsgci53LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCBwbGFuZXQgPSBkYXRhLnN0YWdlLnBsYW5ldDtcbiAgICAvLyBQbGFuZXQgY2VudGVyIHNpdHMgYmVsb3cgdGhlIGJvdHRvbS1jZW50ZXItbGVmdCBvZiB0aGUgcGFuZWwgc28gaXRzIGN1cnZlZCBsaW1iIGFyY3MgYWNyb3NzIHRoZSBib3R0b21cbiAgICBjb25zdCBwbGFuZXRSYWRpdXMgPSBNYXRoLm1heChyLncsIHIuaCkgKiAwLjgyO1xuICAgIGNvbnN0IGN4ID0gci54ICsgci53ICogMC40NDtcbiAgICBjb25zdCBjeSA9IHIueSArIHIuaCArIHBsYW5ldFJhZGl1cyAqIDAuNzI7XG4gICAgY29uc3QgYXRtb3NUaGlja25lc3MgPSBNYXRoLm1pbihyLmggKiAwLjM0LCAxMTUpO1xuXG4gICAgLy8gT3V0ZXIgYXRtb3NwaGVyaWMgZ2xvdyBoYWxvXG4gICAgY29uc3QgaGFsb0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBwbGFuZXRSYWRpdXMgKiAwLjk2LCBjeCwgY3ksIHBsYW5ldFJhZGl1cyArIGF0bW9zVGhpY2tuZXNzICogMS40NSk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDAsIHBsYW5ldC5saW1iQ29sb3IpO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLjI4LCBwbGFuZXQuaGF6ZUlubmVyKTtcbiAgICBoYWxvR3JhZC5hZGRDb2xvclN0b3AoMC43LCBwbGFuZXQuaGF6ZU91dGVyKTtcbiAgICBoYWxvR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNSwgMTAsIDIwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHBsYW5ldFJhZGl1cyArIGF0bW9zVGhpY2tuZXNzICogMS40NSwgTWF0aC5QSSAqIDEuMDUsIE1hdGguUEkgKiAxLjk1KTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDb25jZW50cmljIGF0bW9zcGhlcmljIGxheWVyIGd1aWRlIGFyY3NcbiAgICBjb25zdCBsYXllckNvdW50ID0gZGF0YS5zdGFnZS5sYXllcnMubGVuZ3RoO1xuICAgIGRhdGEuc3RhZ2UubGF5ZXJzLmZvckVhY2goKGx5ciwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBmcmFjID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMC4wOCwgbHlyLmFsdGl0dWRlS20gLyBwbGFuZXQubWF4QWx0aXR1ZGVLbSkpO1xuICAgICAgY29uc3QgYXJjUiA9IHBsYW5ldFJhZGl1cyArIGZyYWMgKiBhdG1vc1RoaWNrbmVzcztcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGlkeCA9PT0gZGF0YS5sYXllckluZGV4O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNDdXJyZW50XG4gICAgICAgID8gbHlyLnBoZW5vbWVub24gPT09ICd0aGVybWFsX3NwaWtlJ1xuICAgICAgICAgID8gJ3JnYmEoMjU1LCAxMDcsIDEwNywgMC43MiknXG4gICAgICAgICAgOiBseXIucGhlbm9tZW5vbiA9PT0gJ3Jpbmdfc2NhdHRlcidcbiAgICAgICAgICAgID8gJ3JnYmEoMTkxLCAyMzQsIDI1NSwgMC43OCknXG4gICAgICAgICAgICA6ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC42NSknXG4gICAgICAgIDogJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzQ3VycmVudCA/IDIgOiAxO1xuICAgICAgY3R4LnNldExpbmVEYXNoKGlzQ3VycmVudCA/IFs2LCA0XSA6IFszLCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgYXJjUiwgTWF0aC5QSSAqIDEuMTUsIE1hdGguUEkgKiAxLjg1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9KTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gU29saWQgcGxhbmV0YXJ5IGRpc2sgd2l0aCBzbW9vdGggbGltYi10by1jb3JlIGF0bW9zcGhlcmljIHNoYWRpbmdcbiAgICBjb25zdCBkaXNrR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCwgY3kgLSBwbGFuZXRSYWRpdXMsIGN4LCBjeSAtIHBsYW5ldFJhZGl1cyArIHIuaCAqIDAuNTUpO1xuICAgIGRpc2tHcmFkLmFkZENvbG9yU3RvcCgwLCBwbGFuZXQuY29yZUNvbG9yKTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzBkMTQyMicpO1xuICAgIGRpc2tHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA2MGExNCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBkaXNrR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHBsYW5ldFJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmlzcCBsdW1pbm91cyBwbGFuZXRhcnkgaG9yaXpvbiByaW1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwbGFuZXQubGltYkNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBwbGFuZXRSYWRpdXMsIE1hdGguUEkgKiAxLjEyLCBNYXRoLlBJICogMS44OCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSWN5IHJpbmcgYmFuZCAmIGRyaWZ0aW5nIHBhcnRpY2xlcyAoZm9yIFNhdHVybiByaW5nIGxheWVycyBvciBQbHV0byBoYXplKVxuICAgIGlmIChwbGFuZXQuaGFzUmluZ3MgfHwgZGF0YS5sYXllci5zY2F0dGVySW50ZW5zaXR5ID4gMC4zNSkge1xuICAgICAgY29uc3QgcmluZ0FscGhhID0gcGxhbmV0Lmhhc1JpbmdzID8gMC4zMiArIGRhdGEubGF5ZXIuc2NhdHRlckludGVuc2l0eSAqIDAuNDUgOiBkYXRhLmxheWVyLnNjYXR0ZXJJbnRlbnNpdHkgKiAwLjM1O1xuICAgICAgY29uc3QgcmluZ1kgPSBjeSAtIHBsYW5ldFJhZGl1cyAtIGF0bW9zVGhpY2tuZXNzICogMC43ODtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODYsIDIzNCwgMjU1LCAkeyhyaW5nQWxwaGEgKiAwLjYpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gcGxhbmV0Lmhhc1JpbmdzID8gMTggOiAxMDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oci54ICsgci53ICogMC4xNSwgcmluZ1kgKyAxOCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCwgcmluZ1kgLSAxMiwgci54ICsgci53ICogMC44OCwgcmluZ1kgKyAyNCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnJpbmdQYXJ0aWNsZXMpIHtcbiAgICAgICAgY29uc3QgcHQgPSAocC50ICsgZGF0YS50aW1lICogcC5zcGVlZCAqICgwLjQgKyBkYXRhLmxheWVyLnNjYXR0ZXJJbnRlbnNpdHkpKSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gci54ICsgci53ICogKDAuMTQgKyBwdCAqIDAuNzQpO1xuICAgICAgICBjb25zdCBweSA9IHJpbmdZICsgMTggLSBNYXRoLnNpbihwdCAqIE1hdGguUEkpICogMjIgKyBwLm9mZnNldCAqIChwbGFuZXQuaGFzUmluZ3MgPyAxMiA6IDcpO1xuICAgICAgICBjb25zdCB0d2lua2xlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihkYXRhLnRpbWUgKiA1ICsgcC50ICogMjApO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjE1LCAyNDUsIDI1NSwgJHsocC5hbHBoYSAqIHJpbmdBbHBoYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIHAuc2l6ZSAqICgwLjcgKyBkYXRhLmxheWVyLnNjYXR0ZXJJbnRlbnNpdHkgKiAwLjUpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNwYWNlY3JhZnQgQWV0aGVyLTkgcG9zaXRpb24gKGxlZnQgc2lkZSwgZGVzY2VuZGluZyBhcyBwcm9iZVByb2dyZXNzIGluY3JlYXNlcylcbiAgICBjb25zdCBsYXllckZyYWMgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjA4LCBkYXRhLmxheWVyLmFsdGl0dWRlS20gLyBwbGFuZXQubWF4QWx0aXR1ZGVLbSkpO1xuICAgIGNvbnN0IGxpbWJUb3BZID0gY3kgLSBwbGFuZXRSYWRpdXM7XG4gICAgY29uc3QgcHJvYmVYID0gci54ICsgTWF0aC5tYXgoNDYsIHIudyAqIDAuMTMpO1xuICAgIGNvbnN0IHRhcmdldEJlYW1ZID0gbGltYlRvcFkgLSBsYXllckZyYWMgKiBhdG1vc1RoaWNrbmVzcztcbiAgICBjb25zdCBwcm9iZVkgPSBNYXRoLm1heChyLnkgKyA1MiwgTWF0aC5taW4oci55ICsgci5oIC0gNDAsIHRhcmdldEJlYW1ZIC0gMTAgKyBNYXRoLnNpbihkYXRhLnRpbWUgKiAxLjYpICogMi41KSk7XG4gICAgdGhpcy5sYXN0UHJvYmVQb3MgPSB7IHg6IHByb2JlWCwgeTogcHJvYmVZIH07XG5cbiAgICAvLyBFYXJ0aCBEZWVwIFNwYWNlIERpc2ggcG9zaXRpb24gb24gcmlnaHQgZWRnZVxuICAgIGNvbnN0IGVhcnRoWCA9IHIueCArIHIudyAtIE1hdGgubWF4KDM4LCByLncgKiAwLjA5KTtcbiAgICBjb25zdCBiZW5kT2Zmc2V0UHggPSBkYXRhLmxheWVyLmJlbmRTdHJlbmd0aCAqIE1hdGgubWluKDcyLCByLmggKiAwLjI0KSAtIGRhdGEubGF5ZXIudGhlcm1hbEludGVuc2l0eSAqIDE0O1xuICAgIGNvbnN0IGVhcnRoWSA9IE1hdGgubWF4KHIueSArIDU0LCBNYXRoLm1pbihyLnkgKyByLmggLSAzMiwgdGFyZ2V0QmVhbVkgKyBiZW5kT2Zmc2V0UHgpKTtcblxuICAgIC8vIFN0cmFpZ2h0IHVuYmVudCByZWZlcmVuY2UgbGluZSAoZGFzaGVkKSB0byBzaG93IHJlZnJhY3Rpb24gYW5nbGUgdmlzdWFsbHkhXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHJvYmVYICsgMTQsIHByb2JlWSk7XG4gICAgY3R4LmxpbmVUbyhlYXJ0aFggLSAxNCwgcHJvYmVZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUmVmcmFjdGVkIFJhZGlvIEJlYW0gKG11bHRpLXBhc3MgZ2xvd2luZyB2ZWN0b3IgcmF5KVxuICAgIGNvbnN0IGN0cmxYID0gY3g7XG4gICAgY29uc3QgY3RybFkgPSB0YXJnZXRCZWFtWTtcbiAgICBjb25zdCBiZWFtQ29sb3IgPSBkYXRhLnNpZ25hbExvY2tSZWFkeVxuICAgICAgPyAnIzM0ZjVhMydcbiAgICAgIDogZGF0YS5sYXllci5waGVub21lbm9uID09PSAndGhlcm1hbF9zcGlrZSdcbiAgICAgICAgPyAnI2ZmODU3NydcbiAgICAgICAgOiAnIzM4ZDlmNSc7XG5cbiAgICAvLyBEcmF3IGJlYW0gZ2xvdyArIGZsdXR0ZXIgaWYgc2NhdHRlciBzcGlrZXMgYWN0aXZlXG4gICAgY29uc3Qgc2NhdHRlckppdHRlciA9IGRhdGEubGF5ZXIuc2NhdHRlckludGVuc2l0eSAqICgzICsgNCAqIE1hdGguc2luKGRhdGEudGltZSAqIDI0KSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBiZWFtQ29sb3I7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gYmVhbUNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gZGF0YS5zaWduYWxMb2NrUmVhZHkgPyAxOCA6IDExO1xuICAgIGN0eC5saW5lV2lkdGggPSBkYXRhLnNpZ25hbExvY2tSZWFkeSA/IDMuNSA6IDIuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwcm9iZVggKyAxNCwgcHJvYmVZKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjdHJsWCwgY3RybFkgKyBzY2F0dGVySml0dGVyICogMC40LCBlYXJ0aFggLSAxNCwgZWFydGhZICsgc2NhdHRlckppdHRlciAqIDAuNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgY2FycmllciB3YXZlIHB1bHNlcyB0cmF2ZWxsaW5nIGFsb25nIHRoZSBiZW50IHJhZGlvIGJlYW1cbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY29uc3QgcHVsc2VDb3VudCA9IDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdWxzZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoaSAvIHB1bHNlQ291bnQgKyBkYXRhLnRpbWUgKiAwLjQ1KSAlIDE7XG4gICAgICBjb25zdCBieCA9ICgxIC0gdCkgKiAoMSAtIHQpICogKHByb2JlWCArIDE0KSArIDIgKiAoMSAtIHQpICogdCAqIGN0cmxYICsgdCAqIHQgKiAoZWFydGhYIC0gMTQpO1xuICAgICAgY29uc3QgYnkgPSAoMSAtIHQpICogKDEgLSB0KSAqIHByb2JlWSArIDIgKiAoMSAtIHQpICogdCAqIGN0cmxZICsgdCAqIHQgKiBlYXJ0aFk7XG4gICAgICBjb25zdCBzY2F0dGVyUG9wID1cbiAgICAgICAgZGF0YS5sYXllci5zY2F0dGVySW50ZW5zaXR5ID4gMC4zNSAmJiB0ID4gMC4zNSAmJiB0IDwgMC42NVxuICAgICAgICAgID8gTWF0aC5zaW4oZGF0YS50aW1lICogMzIgKyBpICogMykgKiA2ICogZGF0YS5sYXllci5zY2F0dGVySW50ZW5zaXR5XG4gICAgICAgICAgOiAwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoYngsIGJ5ICsgc2NhdHRlclBvcCwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVGFuZ2VudCByZWZyYWN0aW9uIHBvaW50IG1hcmtlclxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYmVhbUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3RybFgsIGN0cmxZLCA2ICsgTWF0aC5zaW4oZGF0YS50aW1lICogNSkgKiAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGBBTFQgJHtkYXRhLmxheWVyLmFsdGl0dWRlS219IGttYCwgY3RybFgsIGN0cmxZIC0gMTQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBEcmF3IEFldGhlci05IFByb2JlIChzbGVlayB2ZWN0b3Igc3BhY2VjcmFmdClcbiAgICB0aGlzLmRyYXdTcGFjZWNyYWZ0KGN0eCwgcHJvYmVYLCBwcm9iZVksIGRhdGEudGltZSk7XG5cbiAgICAvLyBEcmF3IEVhcnRoIFJlY2VpdmVyIERpc2ggb24gcmlnaHQgZWRnZVxuICAgIHRoaXMuZHJhd0VhcnRoRGlzaChjdHgsIGVhcnRoWCwgZWFydGhZLCBiZWFtQ29sb3IpO1xuXG4gICAgLy8gQm90dG9tLWxlZnQgdGVsZW1ldHJ5IGNhbGxvdXQgaW5zaWRlIGxpbWIgcGFuZWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1LCAxMiwgMjQsIDAuNzgpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHIueCArIDEyLCByLnkgKyByLmggLSA0NiwgTWF0aC5taW4oci53IC0gMjQsIDI0NSksIDM0LCA4KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzkyYjBjYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoYExBWUVSICR7ZGF0YS5sYXllckluZGV4ICsgMX0vJHtsYXllckNvdW50fTogJHtkYXRhLmxheWVyLm5hbWUudG9VcHBlckNhc2UoKX1gLCByLnggKyAyMCwgci55ICsgci5oIC0gMzEpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtQ29sb3I7XG4gICAgY29uc3Qgc3ViVGFnID1cbiAgICAgIGRhdGEubGF5ZXIucGhlbm9tZW5vbiA9PT0gJ3Jpbmdfc2NhdHRlcidcbiAgICAgICAgPyBgSUNZIFNDQVRURVIgXHUwMEI3IEVTVC4gJHtkYXRhLmxheWVyLnJpbmdQYXJ0aWNsZUNtID8/IDIwfSBjbSBQQVJUSUNMRVNgXG4gICAgICAgIDogZGF0YS5sYXllci5waGVub21lbm9uID09PSAndGhlcm1hbF9zcGlrZSdcbiAgICAgICAgICA/IGBXQVJNIEdBUyBTVVJHRSBcdTAwQjcgVEhFUk1BTCBTUElLRWBcbiAgICAgICAgICA6IGBQUkVTU1VSRSAke2RhdGEubGF5ZXIucHJlc3N1cmVMYWJlbH0gXHUwMEI3IFJFRlJBQ1RJT05gO1xuICAgIGN0eC5maWxsVGV4dChzdWJUYWcsIHIueCArIDIwLCByLnkgKyByLmggLSAxNyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGFjZWNyYWZ0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuXG4gICAgLy8gU29sYXIgLyBSVEcgd2luZ3NcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxYzRmODInO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmFkOGZmJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5maWxsUmVjdCgtMTAsIC0xOCwgOCwgMTIpO1xuICAgIGN0eC5zdHJva2VSZWN0KC0xMCwgLTE4LCA4LCAxMik7XG4gICAgY3R4LmZpbGxSZWN0KC0xMCwgNiwgOCwgMTIpO1xuICAgIGN0eC5zdHJva2VSZWN0KC0xMCwgNiwgOCwgMTIpO1xuXG4gICAgLy8gTWFpbiBidXNcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkY2U4ZjUnO1xuICAgIGN0eC5maWxsUmVjdCgtMTAsIC02LCAxMywgMTIpO1xuXG4gICAgLy8gSGlnaC1nYWluIHBhcmFib2xpYyBkaXNoIHBvaW50aW5nIHJpZ2h0IHRvd2FyZCBwbGFuZXQgbGltYiAmIEVhcnRoXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDksIDAsIDksIE1hdGguUEkgKiAwLjYyLCBNYXRoLlBJICogMS4zOCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gR2xvd2luZyB0cmFuc21pdHRlciBmZWVkIGhvcm5cbiAgICBjb25zdCBwdWxzZSA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRpbWUgKiA5KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTYsIDIxNywgMjQ1LCAke3B1bHNlLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMTEsIDAsIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTJiMGNjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdBRVRIRVItOScsIDAsIC0yNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VhcnRoRGlzaChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG5cbiAgICAvLyBEaXNoIGFyYyBmYWNpbmcgbGVmdFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoLTYsIDAsIDEyLCAtTWF0aC5QSSAqIDAuMzgsIE1hdGguUEkgKiAwLjM4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCYXNlIHN0YW5kXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM4YWE4YzcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDYsIDApO1xuICAgIGN0eC5saW5lVG8oMTQsIDEyKTtcbiAgICBjdHgubW92ZVRvKDYsIDApO1xuICAgIGN0eC5saW5lVG8oMTQsIC0xMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDZlOWZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdFQVJUSCBSWCcsIDAsIC0xOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZVBhbmVsKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBSZWN0LCBkYXRhOiBSZW5kZXJDb250ZXh0RGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGhlcm1hbCA9IGRhdGEubGF5ZXIucGhlbm9tZW5vbiA9PT0gJ3RoZXJtYWxfc3Bpa2UnO1xuICAgIGNvbnN0IGlzU2NhdHRlciA9IGRhdGEubGF5ZXIucGhlbm9tZW5vbiA9PT0gJ3Jpbmdfc2NhdHRlcic7XG4gICAgY29uc3QgYWNjZW50ID0gZGF0YS5zaWduYWxMb2NrUmVhZHkgPyAnIzM0ZjVhMycgOiBpc1RoZXJtYWwgPyAnI2ZmNmI2YicgOiAnIzM4ZDlmNSc7XG4gICAgdGhpcy5kcmF3UGFuZWxGcmFtZShjdHgsIHIsICdPUFRJQ1MgV0FWRSBPU0NJTExPU0NPUEUgXHUwMEI3IExJVkUgU0lHTkFMJywgYWNjZW50KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcGxvdFggPSByLnggKyAxNDtcbiAgICBjb25zdCBwbG90WSA9IHIueSArIDM0O1xuICAgIGNvbnN0IHBsb3RXID0gci53IC0gMjg7XG4gICAgY29uc3QgcGxvdEggPSByLmggLSA1MjtcbiAgICBjb25zdCBtaWRZID0gcGxvdFkgKyBwbG90SCAqIDAuNTI7XG5cbiAgICAvLyBHcmF0aWN1bGUgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC4xKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gODsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IHBsb3RYICsgKHBsb3RXICogaSkgLyA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgcGxvdFkpO1xuICAgICAgY3R4LmxpbmVUbyhneCwgcGxvdFkgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGogPSAwOyBqIDw9IDQ7IGorKykge1xuICAgICAgY29uc3QgZ3kgPSBwbG90WSArIChwbG90SCAqIGopIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGxvdFgsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8ocGxvdFggKyBwbG90VywgZ3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciBiYXNlbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBsb3RYLCBtaWRZKTtcbiAgICBjdHgubGluZVRvKHBsb3RYICsgcGxvdFcsIG1pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHNhbXBsZXMgPSAxMzA7XG4gICAgY29uc3QgYW1wID0gcGxvdEggKiAwLjMxO1xuXG4gICAgLy8gVGFyZ2V0IHNpZ25hbCBwYXJhbWV0ZXJzIGRyaXZlbiBieSBjdXJyZW50IGxheWVyXG4gICAgY29uc3QgdGFyZ2V0RnJlcSA9IDEuNiArIChkYXRhLmxheWVyLnRhcmdldFNwZWMgLyAxMDApICogMy44O1xuICAgIGNvbnN0IHBsYXllckZyZXEgPSAxLjYgKyAoZGF0YS5zcGVjVmFsdWUgLyAxMDApICogMy44O1xuICAgIGNvbnN0IHRhcmdldFNoaWZ0ID0gKChkYXRhLmxheWVyLnRhcmdldFNwZWMgLSA1MCkgLyA1MCkgKiAocGxvdEggKiAwLjE2KTtcbiAgICBjb25zdCBwbGF5ZXJTaGlmdCA9ICgoZGF0YS5zcGVjVmFsdWUgLSA1MCkgLyA1MCkgKiAocGxvdEggKiAwLjE2KTtcblxuICAgIC8vIDEuIERyYXcgTGl2ZSBSZWZyYWN0ZWQgUmFkaW8gU2lnbmFsIChDeWFuIG9yIENvcmFsIGZvciBUaGVybWFsIFNwaWtlKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyBzYW1wbGVzO1xuICAgICAgY29uc3QgcHggPSBwbG90WCArIHUgKiBwbG90VztcblxuICAgICAgLy8gVGhlcm1hbCBzcGlrZSBjcmVhdGVzIGEgc2hhcnAgdXB3YXJkIGZyZXF1ZW5jeS9hbXBsaXR1ZGUgc3VyZ2UgbmVhciBjZW50ZXJcbiAgICAgIGNvbnN0IHRoZXJtYWxCdW1wID1cbiAgICAgICAgZGF0YS5sYXllci50aGVybWFsSW50ZW5zaXR5ID4gMC4yXG4gICAgICAgICAgPyBNYXRoLmV4cCgtTWF0aC5wb3coKHUgLSAwLjU1KSAvIDAuMTYsIDIpKSAqIGRhdGEubGF5ZXIudGhlcm1hbEludGVuc2l0eSAqIChwbG90SCAqIDAuMjgpXG4gICAgICAgICAgOiAwO1xuXG4gICAgICAvLyBTY2F0dGVyIHNwaWtlcyBjcmVhdGUgcmFwaWQgamFnZ2VkIGFtcGxpdHVkZSBmbHV0dGVyIGFjcm9zcyB0aGUgd2F2ZVxuICAgICAgY29uc3Qgc2NhdHRlckZsdXR0ZXIgPVxuICAgICAgICBkYXRhLmxheWVyLnNjYXR0ZXJJbnRlbnNpdHkgPiAwLjJcbiAgICAgICAgICA/IE1hdGguc2luKHUgKiA2OCArIGRhdGEudGltZSAqIDE4KSAqXG4gICAgICAgICAgICBNYXRoLmNvcyh1ICogMjkgLSBkYXRhLnRpbWUgKiAxMSkgKlxuICAgICAgICAgICAgZGF0YS5sYXllci5zY2F0dGVySW50ZW5zaXR5ICpcbiAgICAgICAgICAgIChwbG90SCAqIDAuMjIpXG4gICAgICAgICAgOiAwO1xuXG4gICAgICAvLyBDb3NtaWMgbm9pc2Ugaml0dGVyIChyZWR1Y2VkIHRvIG5lYXIgemVybyB3aGVuIEJhc2VsaW5lIEZpbHRlciBpcyBtYXRjaGVkISlcbiAgICAgIGNvbnN0IGNvc21pY05vaXNlID1cbiAgICAgICAgKE1hdGguc2luKHUgKiAxMTMgKyBkYXRhLnRpbWUgKiAyNykgKiAwLjU1ICsgTWF0aC5jb3ModSAqIDE5NyAtIGRhdGEudGltZSAqIDM0KSAqIDAuNDUpICpcbiAgICAgICAgZGF0YS5ub2lzZUxldmVsICpcbiAgICAgICAgKHBsb3RIICogMC4zNCk7XG5cbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDIgKiB0YXJnZXRGcmVxIC0gZGF0YS50aW1lICogMy42KSAqIGFtcCAqICgxIC0gZGF0YS5sYXllci5zY2F0dGVySW50ZW5zaXR5ICogMC4yMik7XG4gICAgICBjb25zdCBweSA9IG1pZFkgLSB0YXJnZXRTaGlmdCAtIHRoZXJtYWxCdW1wICsgd2F2ZSArIHNjYXR0ZXJGbHV0dGVyICsgY29zbWljTm9pc2U7XG4gICAgICBjb25zdCBjbGFtcGVkWSA9IE1hdGgubWF4KHBsb3RZICsgNCwgTWF0aC5taW4ocGxvdFkgKyBwbG90SCAtIDQsIHB5KSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgY2xhbXBlZFkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBjbGFtcGVkWSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzVGhlcm1hbCA/ICcjZmY3YzcwJyA6ICcjMzhkOWY1JztcbiAgICBjdHguc2hhZG93Q29sb3IgPSBpc1RoZXJtYWwgPyAnI2ZmNmI2YicgOiAnIzM4ZDlmNSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMi4gRHJhdyBQbGF5ZXIncyBTcGVjdHJhbCBTcGVjdHJvbWV0ZXIgTW9kZWwgQ3VydmUgKEVtZXJhbGQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gaSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCBweCA9IHBsb3RYICsgdSAqIHBsb3RXO1xuICAgICAgY29uc3QgcGxheWVyVGhlcm1hbCA9XG4gICAgICAgIGRhdGEubGF5ZXIudGhlcm1hbEludGVuc2l0eSA+IDAuMlxuICAgICAgICAgID8gTWF0aC5leHAoLU1hdGgucG93KCh1IC0gMC41NSkgLyAwLjE2LCAyKSkgKlxuICAgICAgICAgICAgTWF0aC5tYXgoMCwgKGRhdGEuc3BlY1ZhbHVlIC0gNTUpIC8gNDUpICpcbiAgICAgICAgICAgIChwbG90SCAqIDAuMjgpXG4gICAgICAgICAgOiAwO1xuICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHUgKiBNYXRoLlBJICogMiAqIHBsYXllckZyZXEgLSBkYXRhLnRpbWUgKiAzLjYpICogYW1wICogMC45MjtcbiAgICAgIGNvbnN0IHB5ID0gbWlkWSAtIHBsYXllclNoaWZ0IC0gcGxheWVyVGhlcm1hbCArIHdhdmU7XG4gICAgICBjb25zdCBjbGFtcGVkWSA9IE1hdGgubWF4KHBsb3RZICsgNCwgTWF0aC5taW4ocGxvdFkgKyBwbG90SCAtIDQsIHB5KSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgY2xhbXBlZFkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBjbGFtcGVkWSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGRhdGEuc2lnbmFsTG9ja1JlYWR5ID8gJyMzNGY1YTMnIDogJ3JnYmEoNTIsIDI0NSwgMTYzLCAwLjg1KSc7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyMzNGY1YTMnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gZGF0YS5zaWduYWxMb2NrUmVhZHkgPyAxNCA6IDY7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGRhdGEuc2lnbmFsTG9ja1JlYWR5ID8gMyA6IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKGRhdGEuc2lnbmFsTG9ja1JlYWR5ID8gW10gOiBbNywgNF0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBMZWdlbmQgKyBMb2NrIFByb2dyZXNzIGJhciBhdCBib3R0b20gb2Ygb3NjaWxsb3Njb3BlXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzVGhlcm1hbCA/ICcjZmY3YzcwJyA6ICcjMzhkOWY1JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBpc1RoZXJtYWwgPyAnXHUyNUNGIFRIRVJNQUwgU1BJS0UgV0FWRScgOiBpc1NjYXR0ZXIgPyAnXHUyNUNGIFJJTkcgU0NBVFRFUiBXQVZFJyA6ICdcdTI1Q0YgTElWRSBSQURJTyBTSUdOQUwnLFxuICAgICAgcGxvdFgsXG4gICAgICByLnkgKyByLmggLSAxMFxuICAgICk7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzNGY1YTMnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGRhdGEuc2lnbmFsTG9ja1JlYWR5XG4gICAgICAgID8gYFx1MjYwNSBMT0NLRUQgKCR7TWF0aC5yb3VuZChkYXRhLmxvY2tQcm9ncmVzcyAqIDEwMCl9JSlgXG4gICAgICAgIDogJy0tLSBTUEVDVFJPTUVURVIgTU9ERUwnLFxuICAgICAgcGxvdFggKyBwbG90VyxcbiAgICAgIHIueSArIHIuaCAtIDEwXG4gICAgKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcm9maWxlUGFuZWwoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHI6IFJlY3QsIGRhdGE6IFJlbmRlckNvbnRleHREYXRhKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3UGFuZWxGcmFtZShjdHgsIHIsICdJTlZFUlRFRCBQUk9GSUxFIFx1MDBCNyBBTFRJVFVERSBWUy4gVEVNUCcsICcjMzRmNWEzJyk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHBhZEwgPSA0ODtcbiAgICBjb25zdCBwYWRSID0gMTY7XG4gICAgY29uc3QgcGFkVCA9IDM0O1xuICAgIGNvbnN0IHBhZEIgPSAyNjtcbiAgICBjb25zdCBneCA9IHIueCArIHBhZEw7XG4gICAgY29uc3QgZ3kgPSByLnkgKyBwYWRUO1xuICAgIGNvbnN0IGd3ID0gTWF0aC5tYXgoODAsIHIudyAtIHBhZEwgLSBwYWRSKTtcbiAgICBjb25zdCBnaCA9IE1hdGgubWF4KDQwLCByLmggLSBwYWRUIC0gcGFkQik7XG5cbiAgICBjb25zdCBwbGFuZXQgPSBkYXRhLnN0YWdlLnBsYW5ldDtcbiAgICBjb25zdCBtaW5UID0gcGxhbmV0Lm1pblRlbXBLO1xuICAgIGNvbnN0IG1heFQgPSBwbGFuZXQubWF4VGVtcEs7XG4gICAgY29uc3QgbWF4QWx0ID0gcGxhbmV0Lm1heEFsdGl0dWRlS207XG5cbiAgICAvLyBBeGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ2LCAxNzYsIDIwNCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZ3gsIGd5KTtcbiAgICBjdHgubGluZVRvKGd4LCBneSArIGdoKTtcbiAgICBjdHgubGluZVRvKGd4ICsgZ3csIGd5ICsgZ2gpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgdGlja3MgJiBsYWJlbHNcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5MmIwY2MnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFsdFZhbCA9IE1hdGgucm91bmQoKG1heEFsdCAqICgyIC0gaSkpIC8gMik7XG4gICAgICBjb25zdCB5ID0gZ3kgKyAoZ2ggKiBpKSAvIDI7XG4gICAgICBjdHguZmlsbFRleHQoYCR7YWx0VmFsfWttYCwgZ3ggLSA2LCB5KTtcbiAgICB9XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDI7IGkrKykge1xuICAgICAgY29uc3QgdFZhbCA9IE1hdGgucm91bmQobWluVCArICgobWF4VCAtIG1pblQpICogaSkgLyAyKTtcbiAgICAgIGNvbnN0IHggPSBneCArIChndyAqIGkpIC8gMjtcbiAgICAgIGN0eC5maWxsVGV4dChgJHt0VmFsfSBLYCwgeCwgZ3kgKyBnaCArIDYpO1xuICAgIH1cblxuICAgIC8vIEN1cnJlbnQgYWN0aXZlIGFsdGl0dWRlIGhvcml6b250YWwgc2NhbiBsaW5lXG4gICAgY29uc3QgY3VyQWx0WSA9IGd5ICsgZ2ggKiAoMSAtIE1hdGgubWluKDEsIGRhdGEubGF5ZXIuYWx0aXR1ZGVLbSAvIG1heEFsdCkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC40NSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGd4LCBjdXJBbHRZKTtcbiAgICBjdHgubGluZVRvKGd4ICsgZ3csIGN1ckFsdFkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gUGxvdCBsaXZlIHR1bmluZyBjdXJzb3IgZG90IGFsb25nIGN1cnJlbnQgYWx0aXR1ZGUgbGluZVxuICAgIGNvbnN0IGxpdmVUZW1wSyA9IG1pblQgKyAoZGF0YS5zcGVjVmFsdWUgLyAxMDApICogKG1heFQgLSBtaW5UKTtcbiAgICBjb25zdCBsaXZlWCA9IGd4ICsgKChsaXZlVGVtcEsgLSBtaW5UKSAvIChtYXhUIC0gbWluVCkpICogZ3c7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRhdGEuc2lnbmFsTG9ja1JlYWR5ID8gJyMzNGY1YTMnIDogJ3JnYmEoNTYsIDIxNywgMjQ1LCAwLjc1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMobGl2ZVgsIGN1ckFsdFksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQbG90IGxvY2tlZCBtZWFzdXJlbWVudHMgZm9yIGN1cnJlbnQgcGxhbmV0XG4gICAgY29uc3QgcGxhbmV0UG9pbnRzID0gZGF0YS5tZWFzdXJlbWVudHNcbiAgICAgIC5maWx0ZXIoKG0pID0+IG0ucGxhbmV0SWQgPT09IHBsYW5ldC5pZClcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiLmFsdGl0dWRlS20gLSBhLmFsdGl0dWRlS20pO1xuXG4gICAgaWYgKHBsYW5ldFBvaW50cy5sZW5ndGggPiAwKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM0ZjVhMyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgcGxhbmV0UG9pbnRzLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcHggPSBneCArIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChwdC5tZWFzdXJlZFRlbXBLIC0gbWluVCkgLyAobWF4VCAtIG1pblQpKSkgKiBndztcbiAgICAgICAgY29uc3QgcHkgPSBneSArIGdoICogKDEgLSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwdC5hbHRpdHVkZUttIC8gbWF4QWx0KSkpO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIHBsYW5ldFBvaW50cy5mb3JFYWNoKChwdCkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IGd4ICsgTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHB0Lm1lYXN1cmVkVGVtcEsgLSBtaW5UKSAvIChtYXhUIC0gbWluVCkpKSAqIGd3O1xuICAgICAgICBjb25zdCBweSA9IGd5ICsgZ2ggKiAoMSAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHB0LmFsdGl0dWRlS20gLyBtYXhBbHQpKSk7XG4gICAgICAgIGNvbnN0IGRvdENvbG9yID0gcHQucGhlbm9tZW5vbiA9PT0gJ3RoZXJtYWxfc3Bpa2UnID8gJyNmZjZiNmInIDogcHQucGhlbm9tZW5vbiA9PT0gJ3Jpbmdfc2NhdHRlcicgPyAnI2JmZWFmZicgOiAnIzM0ZjVhMyc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBkb3RDb2xvcjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzA2MTAxZSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWFmNmZmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9IHB4ID4gZ3ggKyBndyAqIDAuNzIgPyAncmlnaHQnIDogJ2xlZnQnO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHtNYXRoLnJvdW5kKHB0Lm1lYXN1cmVkVGVtcEspfUtgLCBweCArIChweCA+IGd4ICsgZ3cgKiAwLjcyID8gLTggOiA4KSwgcHkgLSA3KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDYsIDE3NiwgMjA0LCAwLjcpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTG9jayBhIHNpZ25hbCBsYXllciB0byBwbG90IHRlbXBlcmF0dXJlIScsIGd4ICsgZ3cgKiAwLjUsIGd5ICsgZ2ggKiAwLjUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByYWRpdXMsIHkpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByYWRpdXMpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCByYWRpdXMpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHJhZGl1cyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG5cbi8qKiBSZW5kZXJzIHRoZSBkdWFsLXBsYW5ldCBpbnZlcnRlZCBhdG1vc3BoZXJpYyBwcm9maWxlIHN1bW1hcnkgY2hhcnQgb250byB0aGUgQ2VydGlmaWNhdGUgbW9kYWwgY2FudmFzICovXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyQ2VydGlmaWNhdGVDaGFydChjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBtZWFzdXJlbWVudHM6IExheWVyTWVhc3VyZW1lbnRbXSk6IHZvaWQge1xuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcbiAgY29uc3QgdyA9IGNhbnZhcy53aWR0aDtcbiAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjMDUwYzE4JztcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIGNvbnN0IHBhbmVsczogQXJyYXk8eyBpZDogJ3NhdHVybicgfCAncGx1dG8nOyB0aXRsZTogc3RyaW5nOyBjb2xvcjogc3RyaW5nOyBtYXhBbHQ6IG51bWJlcjsgbWluVDogbnVtYmVyOyBtYXhUOiBudW1iZXI7IHgwOiBudW1iZXI7IHB3OiBudW1iZXIgfT4gPSBbXG4gICAgeyBpZDogJ3NhdHVybicsIHRpdGxlOiAnU0FUVVJOIFBST0ZJTEUgKEsgdnMga20pJywgY29sb3I6ICcjZjViOTQyJywgbWF4QWx0OiA2MDAsIG1pblQ6IDcwLCBtYXhUOiAxOTAsIHgwOiAxMiwgcHc6IHcgLyAyIC0gMjAgfSxcbiAgICB7IGlkOiAncGx1dG8nLCB0aXRsZTogJ1BMVVRPIFBST0ZJTEUgKEsgdnMga20pJywgY29sb3I6ICcjMzhkOWY1JywgbWF4QWx0OiAyMjAsIG1pblQ6IDM1LCBtYXhUOiAxMTUsIHgwOiB3IC8gMiArIDgsIHB3OiB3IC8gMiAtIDIwIH0sXG4gIF07XG5cbiAgZm9yIChjb25zdCBwIG9mIHBhbmVscykge1xuICAgIGNvbnN0IGd4ID0gcC54MCArIDM4O1xuICAgIGNvbnN0IGd5ID0gMjQ7XG4gICAgY29uc3QgZ3cgPSBwLnB3IC0gNDY7XG4gICAgY29uc3QgZ2ggPSBoIC0gNDY7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChwLnRpdGxlLCBwLngwICsgNCwgMTQpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ2LCAxNzYsIDIwNCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGd4LCBneSk7XG4gICAgY3R4LmxpbmVUbyhneCwgZ3kgKyBnaCk7XG4gICAgY3R4LmxpbmVUbyhneCArIGd3LCBneSArIGdoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzkyYjBjYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3AubWF4QWx0fWttYCwgZ3ggLSA0LCBneSArIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnMGttJywgZ3ggLSA0LCBneSArIGdoKTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChgJHtwLm1pblR9S2AsIGd4LCBneSArIGdoICsgMTIpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dChgJHtwLm1heFR9S2AsIGd4ICsgZ3csIGd5ICsgZ2ggKyAxMik7XG5cbiAgICBjb25zdCBwdHMgPSBtZWFzdXJlbWVudHNcbiAgICAgIC5maWx0ZXIoKG0pID0+IG0ucGxhbmV0SWQgPT09IHAuaWQpXG4gICAgICAuc29ydCgoYSwgYikgPT4gYi5hbHRpdHVkZUttIC0gYS5hbHRpdHVkZUttKTtcblxuICAgIGlmIChwdHMubGVuZ3RoID4gMCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgcHRzLmZvckVhY2goKHB0LCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0gZ3ggKyBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAocHQubWVhc3VyZWRUZW1wSyAtIHAubWluVCkgLyAocC5tYXhUIC0gcC5taW5UKSkpICogZ3c7XG4gICAgICAgIGNvbnN0IHB5ID0gZ3kgKyBnaCAqICgxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcHQuYWx0aXR1ZGVLbSAvIHAubWF4QWx0KSkpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBwdHMuZm9yRWFjaCgocHQpID0+IHtcbiAgICAgICAgY29uc3QgcHggPSBneCArIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChwdC5tZWFzdXJlZFRlbXBLIC0gcC5taW5UKSAvIChwLm1heFQgLSBwLm1pblQpKSkgKiBndztcbiAgICAgICAgY29uc3QgcHkgPSBneSArIGdoICogKDEgLSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwdC5hbHRpdHVkZUttIC8gcC5tYXhBbHQpKSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwdC5waGVub21lbm9uID09PSAndGhlcm1hbF9zcGlrZScgPyAnI2ZmNmI2YicgOiAnIzM0ZjVhMyc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDYsIDE3NiwgMjA0LCAwLjU1KSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ05vdCB5ZXQgc291bmRlZCcsIGd4ICsgZ3cgLyAyLCBneSArIGdoIC8gMik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUllfRU5UUklFUyB9IGZyb20gJy4vbWlzc2lvbnMnO1xuaW1wb3J0IHsgcmVuZGVyQ2VydGlmaWNhdGVDaGFydCB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUgeyBBdG1vc3BoZXJpY0xheWVyLCBMYXllck1lYXN1cmVtZW50LCBNaXNzaW9uU3RhZ2UsIFdpemFyZFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uRmlsdGVyQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3BlY0NoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxvY2tDbGljazogKCkgPT4gdm9pZDtcbiAgb25XaXphcmROZXh0OiAoKSA9PiB2b2lkO1xuICBvbk5leHRTdGFnZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVQYWNlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uT3Blbkd1aWRlOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5U2F0dXJuOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheVBsdXRvOiAoKSA9PiB2b2lkO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFNvdW5kZXJVSSB7XG4gIHByaXZhdGUgaHVkUGxhbmV0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBsYW5ldC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBodWRTdGFnZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZExheWVycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXJzJykhO1xuICBwcml2YXRlIG9iamVjdGl2ZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3RpdmUtZG90JykhO1xuICBwcml2YXRlIG9iamVjdGl2ZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqZWN0aXZlLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSBzbGlkZXJGaWx0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWZpbHRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyU3BlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItc3BlYycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG91dEZpbHRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LWZpbHRlcicpITtcbiAgcHJpdmF0ZSByZWFkb3V0U3BlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LXNwZWMnKSE7XG4gIHByaXZhdGUgbWV0ZXJGaWx0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItZmlsdGVyJykhO1xuICBwcml2YXRlIG1ldGVyU3BlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1zcGVjJykhO1xuICBwcml2YXRlIGJ0bkxvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5QYWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYWNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBtb2RhbFdpemFyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC13aXphcmQnKSE7XG4gIHByaXZhdGUgd2l6YXJkQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWJhZGdlJykhO1xuICBwcml2YXRlIHdpemFyZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC10aXRsZScpITtcbiAgcHJpdmF0ZSB3aXphcmRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC1ib2R5JykhO1xuICBwcml2YXRlIHdpemFyZENhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWNhbGxvdXQnKSE7XG4gIHByaXZhdGUgd2l6YXJkU3RlcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLXN0ZXBzJykhO1xuICBwcml2YXRlIGJ0bldpemFyZE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdpemFyZC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbEd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWd1aWRlJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuXG4gIHByaXZhdGUgbW9kYWxTdGFnZUNsZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YWdlLWNsZWFyJykhO1xuICBwcml2YXRlIGNsZWFyQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2xlYXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci10aXRsZScpITtcbiAgcHJpdmF0ZSBjbGVhckJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItYm9keScpITtcbiAgcHJpdmF0ZSBjbGVhclN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXN0YXRzJykhO1xuICBwcml2YXRlIGNsZWFyTmV4dEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItbmV4dC1oaW50JykhO1xuICBwcml2YXRlIGJ0bk5leHRTdGFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1zdGFnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxDZXJ0aWZpY2F0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jZXJ0aWZpY2F0ZScpITtcbiAgcHJpdmF0ZSBjZXJ0R3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VydC1ncmFkZScpITtcbiAgcHJpdmF0ZSBjZXJ0U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VydC1zdGF0cycpITtcbiAgcHJpdmF0ZSBjZXJ0Q2hhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VydC1jaGFydCcpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGNlcnRUYWtlYXdheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjZXJ0LXRha2Vhd2F5JykhO1xuXG4gIHByaXZhdGUgY29uc29sZURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc29sZS1kb2NrJykhO1xuICBwcml2YXRlIG9iamVjdGl2ZVN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iamVjdGl2ZS1zdHJpcCcpITtcblxuICBjb25zdHJ1Y3RvcihjYjogVWlDYWxsYmFja3MpIHtcbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBoaW50XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgc2xpZGVycyBvciB0YXAgXHUyMjEyLysgXHUwMEI3IFRhcCBMT0NLJztcbiAgICB9XG5cbiAgICAvLyBQb3B1bGF0ZSBTY2llbmNlIEZpZWxkIEd1aWRlIGdsb3NzYXJ5XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAoZW50cnkpID0+XG4gICAgICAgIGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPjxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50ZXJtfTwvZGl2PjxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LmRlZn08L2Rpdj48L2Rpdj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNiLm9uU3RhcnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsVGl0bGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYi5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuTG9jay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uTG9ja0NsaWNrKCkpO1xuICAgIHRoaXMuYnRuV2l6YXJkTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uV2l6YXJkTmV4dCgpKTtcbiAgICB0aGlzLmJ0bk5leHRTdGFnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uTmV4dFN0YWdlKCkpO1xuICAgIHRoaXMuYnRuUGFjZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uVG9nZ2xlUGFjZSgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYi5vblRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uT3Blbkd1aWRlKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYi5vbkNsb3NlR3VpZGUoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1zYXR1cm4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYi5vblJlcGxheVNhdHVybigpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1wbHV0bycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNiLm9uUmVwbGF5UGx1dG8oKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2Iub25QbGF5QWdhaW4oKSk7XG5cbiAgICB0aGlzLnNsaWRlckZpbHRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IGNiLm9uRmlsdGVyQ2hhbmdlKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJGaWx0ZXIudmFsdWUpKSk7XG4gICAgdGhpcy5zbGlkZXJTcGVjLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gY2Iub25TcGVjQ2hhbmdlKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJTcGVjLnZhbHVlKSkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbHRlci1taW51cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyRmlsdGVyLnZhbHVlKSAtIDQpO1xuICAgICAgdGhpcy5zbGlkZXJGaWx0ZXIudmFsdWUgPSBTdHJpbmcobmV4dCk7XG4gICAgICBjYi5vbkZpbHRlckNoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmlsdGVyLXBsdXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMTAwLCBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyRmlsdGVyLnZhbHVlKSArIDQpO1xuICAgICAgdGhpcy5zbGlkZXJGaWx0ZXIudmFsdWUgPSBTdHJpbmcobmV4dCk7XG4gICAgICBjYi5vbkZpbHRlckNoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1taW51cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyU3BlYy52YWx1ZSkgLSA0KTtcbiAgICAgIHRoaXMuc2xpZGVyU3BlYy52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIGNiLm9uU3BlY0NoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1wbHVzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWluKDEwMCwgcGFyc2VGbG9hdCh0aGlzLnNsaWRlclNwZWMudmFsdWUpICsgNCk7XG4gICAgICB0aGlzLnNsaWRlclNwZWMudmFsdWUgPSBTdHJpbmcobmV4dCk7XG4gICAgICBjYi5vblNwZWNDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG4gIH1cblxuICBnZXRTYWZlSW5zZXRzKCk6IHsgdG9wOiBudW1iZXI7IGJvdHRvbTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG9ialJlY3QgPSB0aGlzLm9iamVjdGl2ZVN0cmlwLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGRvY2tSZWN0ID0gdGhpcy5jb25zb2xlRG9jay5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB0b3AgPSBNYXRoLm1heCg4OCwgTWF0aC5jZWlsKG9ialJlY3QuYm90dG9tICsgOCkpO1xuICAgIGNvbnN0IGJvdHRvbSA9IE1hdGgubWF4KDExNCwgTWF0aC5jZWlsKHdpbmRvdy5pbm5lckhlaWdodCAtIGRvY2tSZWN0LnRvcCArIDgpKTtcbiAgICByZXR1cm4geyB0b3AsIGJvdHRvbSB9O1xuICB9XG5cbiAgc2V0VGl0bGVWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICB9XG5cbiAgc2V0V2l6YXJkKHN0ZXA6IFdpemFyZFN0ZXAgfCBudWxsLCBpbmRleCA9IDAsIHRvdGFsID0gMSk6IHZvaWQge1xuICAgIGlmICghc3RlcCkge1xuICAgICAgdGhpcy5tb2RhbFdpemFyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy53aXphcmRCYWRnZS50ZXh0Q29udGVudCA9IHN0ZXAuYmFkZ2U7XG4gICAgdGhpcy53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy53aXphcmRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMud2l6YXJkQ2FsbG91dC50ZXh0Q29udGVudCA9IHN0ZXAuY2FsbG91dDtcbiAgICB0aGlzLndpemFyZFN0ZXBzLnRleHRDb250ZW50ID0gdG90YWwgPiAxID8gYFN0ZXAgJHtpbmRleCArIDF9IG9mICR7dG90YWx9YCA6ICdJbnRlcmFjdGl2ZSBDb25jZXB0IEd1aWRlJztcbiAgICB0aGlzLmJ0bldpemFyZE5leHQudGV4dENvbnRlbnQgPSBpbmRleCArIDEgPCB0b3RhbCA/ICdORVhUJyA6ICdHT1QgSVQnO1xuICAgIHRoaXMubW9kYWxXaXphcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzZXRHdWlkZVZpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaWJsZSk7XG4gIH1cblxuICBzZXRTdGFnZUNsZWFyKHN0YWdlOiBNaXNzaW9uU3RhZ2UgfCBudWxsLCBzdGFnZU1lYXN1cmVtZW50czogTGF5ZXJNZWFzdXJlbWVudFtdLCBpc0ZpbmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCFzdGFnZSkge1xuICAgICAgdGhpcy5tb2RhbFN0YWdlQ2xlYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGF2Z0FjYyA9XG4gICAgICBzdGFnZU1lYXN1cmVtZW50cy5sZW5ndGggPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZChzdGFnZU1lYXN1cmVtZW50cy5yZWR1Y2UoKHMsIG0pID0+IHMgKyBtLmFjY3VyYWN5UGN0LCAwKSAvIHN0YWdlTWVhc3VyZW1lbnRzLmxlbmd0aClcbiAgICAgICAgOiAxMDA7XG4gICAgY29uc3QgbWluVCA9IE1hdGgucm91bmQoTWF0aC5taW4oLi4uc3RhZ2VNZWFzdXJlbWVudHMubWFwKChtKSA9PiBtLm1lYXN1cmVkVGVtcEspKSk7XG4gICAgY29uc3QgbWF4VCA9IE1hdGgucm91bmQoTWF0aC5tYXgoLi4uc3RhZ2VNZWFzdXJlbWVudHMubWFwKChtKSA9PiBtLm1lYXN1cmVkVGVtcEspKSk7XG4gICAgY29uc3QgcmluZ1JlYWRpbmcgPSBzdGFnZU1lYXN1cmVtZW50cy5maW5kKChtKSA9PiBtLnJpbmdEZW5zaXR5TGFiZWwpO1xuXG4gICAgdGhpcy5jbGVhckJhZGdlLnRleHRDb250ZW50ID0gYCR7c3RhZ2UucGxhbmV0Lm5hbWUudG9VcHBlckNhc2UoKX0gU09VTkRJTkcgQ09NUExFVEVgO1xuICAgIHRoaXMuY2xlYXJUaXRsZS50ZXh0Q29udGVudCA9IHN0YWdlLnRpdGxlO1xuICAgIHRoaXMuY2xlYXJCb2R5LnRleHRDb250ZW50ID0gc3RhZ2Uuc3VtbWFyeVRleHQ7XG4gICAgdGhpcy5jbGVhclN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjZXJ0LXN0YXRcIj48ZGl2IGNsYXNzPVwiY2VydC1zdGF0LWxhYmVsXCI+U0lHTkFMIEFDQ1VSQUNZPC9kaXY+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC12YWxcIiBzdHlsZT1cImNvbG9yOnZhcigtLWVtZXJhbGQpXCI+JHthdmdBY2N9JTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNlcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtbGFiZWxcIj5URU1QIFJBTkdFPC9kaXY+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC12YWxcIj4ke21pblR9IEsgXHUyMDEzICR7bWF4VH0gSzwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNlcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtbGFiZWxcIj4ke3JpbmdSZWFkaW5nID8gJ1JJTkcgLyBIQVpFJyA6ICdMQVlFUlMgTE9DS0VEJ308L2Rpdj48ZGl2IGNsYXNzPVwiY2VydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6dmFyKC0tY3lhbilcIj4ke3JpbmdSZWFkaW5nID8gcmluZ1JlYWRpbmcucmluZ0RlbnNpdHlMYWJlbCA6IGAke3N0YWdlTWVhc3VyZW1lbnRzLmxlbmd0aH0gLyAke3N0YWdlLmxheWVycy5sZW5ndGh9YH08L2Rpdj48L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuY2xlYXJOZXh0SGludC50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnQWxsIHdvcmxkcyBwcm9maWxlZCBcdTIwMTQgcmVhZHkgZm9yIGNlcnRpZmljYXRlIScgOiAnUHJvY2VlZCB0byBuZXh0IG9jY3VsdGF0aW9uIHBhc3MnO1xuICAgIHRoaXMuYnRuTmV4dFN0YWdlLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdWSUVXIENFUlRJRklDQVRFJyA6ICdORVhUIFRBUkdFVCc7XG4gICAgdGhpcy5tb2RhbFN0YWdlQ2xlYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzZXRDZXJ0aWZpY2F0ZSh2aXNpYmxlOiBib29sZWFuLCBtZWFzdXJlbWVudHM6IExheWVyTWVhc3VyZW1lbnRbXSwgc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdmlzaWJsZSkge1xuICAgICAgdGhpcy5tb2RhbENlcnRpZmljYXRlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBhdmdBY2MgPVxuICAgICAgbWVhc3VyZW1lbnRzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKG1lYXN1cmVtZW50cy5yZWR1Y2UoKHMsIG0pID0+IHMgKyBtLmFjY3VyYWN5UGN0LCAwKSAvIG1lYXN1cmVtZW50cy5sZW5ndGgpXG4gICAgICAgIDogOTU7XG4gICAgY29uc3QgZ3JhZGUgPSBhdmdBY2MgPj0gOTMgPyAnR1JBREUgUyBcdTAwQjcgQ0hJRUYgU0NJRU5USVNUJyA6IGF2Z0FjYyA+PSA4NCA/ICdHUkFERSBBIFx1MDBCNyBMRUFEIElOVkVTVElHQVRPUicgOiAnR1JBREUgQiBcdTAwQjcgUkFESU8gQU5BTFlTVCc7XG4gICAgdGhpcy5jZXJ0R3JhZGUudGV4dENvbnRlbnQgPSBncmFkZTtcblxuICAgIGNvbnN0IHNhdHVyblB0cyA9IG1lYXN1cmVtZW50cy5maWx0ZXIoKG0pID0+IG0ucGxhbmV0SWQgPT09ICdzYXR1cm4nKTtcbiAgICBjb25zdCBwbHV0b1B0cyA9IG1lYXN1cmVtZW50cy5maWx0ZXIoKG0pID0+IG0ucGxhbmV0SWQgPT09ICdwbHV0bycpO1xuICAgIGNvbnN0IHBlYWtUaGVybWFsID0gbWVhc3VyZW1lbnRzLmZpbmQoKG0pID0+IG0ucGhlbm9tZW5vbiA9PT0gJ3RoZXJtYWxfc3Bpa2UnKTtcbiAgICBjb25zdCBkZW5zZVJpbmcgPSBtZWFzdXJlbWVudHMuZmluZCgobSkgPT4gbS5yaW5nUGFydGljbGVDbSAmJiBtLnJpbmdQYXJ0aWNsZUNtID49IDIwKTtcblxuICAgIGNvbnN0IHNhdHVybkJhc2VQcmVzc3VyZSA9IHNhdHVyblB0cy5sZW5ndGggPiAwID8gJzg1IG1iYXIgKFRyb3BvcGF1c2UpJyA6ICdcdTIwMTQnO1xuICAgIGNvbnN0IHBsdXRvU3VyZmFjZVByZXNzdXJlID0gcGx1dG9QdHMubGVuZ3RoID4gMCA/ICcxMSBcdTAzQkNiYXIgKDQyIEsgRnJvc3QpJyA6ICdcdTIwMTQnO1xuICAgIGNvbnN0IHJpbmdTdW1tYXJ5ID0gZGVuc2VSaW5nXG4gICAgICA/IGAke2RlbnNlUmluZy5yaW5nUGFydGljbGVDbX0gY20gaWNlICgke2RlbnNlUmluZy5yaW5nRGVuc2l0eUxhYmVsfSlgXG4gICAgICA6ICcyOFx1MjAxMzY0IGNtIGljZSBjaHVua3MnO1xuICAgIGNvbnN0IHRoZXJtYWxTdW1tYXJ5ID0gcGVha1RoZXJtYWwgPyBgJHtNYXRoLnJvdW5kKHBlYWtUaGVybWFsLm1lYXN1cmVkVGVtcEspfSBLICgke3BlYWtUaGVybWFsLmxheWVyTmFtZX0pYCA6ICcxNjggSyBXYXJtIEJhbmQnO1xuXG4gICAgdGhpcy5jZXJ0U3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNlcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtbGFiZWxcIj5NSVNTSU9OIFNDT1JFPC9kaXY+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC12YWxcIiBzdHlsZT1cImNvbG9yOnZhcigtLWVtZXJhbGQpXCI+JHtzY29yZS50b0xvY2FsZVN0cmluZygpfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNlcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtbGFiZWxcIj5JTlZFUlNJT04gQUNDVVJBQ1k8L2Rpdj48ZGl2IGNsYXNzPVwiY2VydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6dmFyKC0tY3lhbilcIj4ke2F2Z0FjY30lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2VydC1zdGF0XCI+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC1sYWJlbFwiPlNBVFVSTiBQUkVTU1VSRTwvZGl2PjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtdmFsXCI+JHtzYXR1cm5CYXNlUHJlc3N1cmV9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2VydC1zdGF0XCI+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC1sYWJlbFwiPlBMVVRPIFNVUkZBQ0U8L2Rpdj48ZGl2IGNsYXNzPVwiY2VydC1zdGF0LXZhbFwiPiR7cGx1dG9TdXJmYWNlUHJlc3N1cmV9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2VydC1zdGF0XCI+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC1sYWJlbFwiPklDWSBSSU5HIERFTlNJVFk8L2Rpdj48ZGl2IGNsYXNzPVwiY2VydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6I2JmZWFmZlwiPiR7cmluZ1N1bW1hcnl9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2VydC1zdGF0XCI+PGRpdiBjbGFzcz1cImNlcnQtc3RhdC1sYWJlbFwiPlRIRVJNQUwgU1BJS0UgUEVBSzwvZGl2PjxkaXYgY2xhc3M9XCJjZXJ0LXN0YXQtdmFsXCIgc3R5bGU9XCJjb2xvcjp2YXIoLS1jb3JhbClcIj4ke3RoZXJtYWxTdW1tYXJ5fTwvZGl2PjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmNlcnRUYWtlYXdheS5pbm5lckhUTUwgPVxuICAgICAgYDxzdHJvbmc+V2hhdCBZb3UgRGlzY292ZXJlZDo8L3N0cm9uZz4gQnkgdHJhY2tpbmcgaG93IHJhZGlvIHdhdmVzIGJlbmQsIHNjYXR0ZXIgb2ZmIGljeSByaW5nIGNodW5rcywgYW5kIHN1cmdlIGluIHdhcm0gZ2FzIGxheWVycywgeW91IG1lYXN1cmVkIGJvdGggU2F0dXJuXHUyMDE5cyBkZW5zZSBnYXMtZ2lhbnQgYXRtb3NwaGVyZSBhbmQgUGx1dG9cdTIwMTlzIHVsdHJhLXRoaW4gMTEtbWljcm9iYXIgbml0cm9nZW4gc2t5XHUyMDE0dXNpbmcgdGhlIGV4YWN0IHJhZGlvLW9jY3VsdGF0aW9uIG1ldGhvZCByZWFsIHBsYW5ldGFyeSBtaXNzaW9ucyB1c2UhYDtcblxuICAgIHJlbmRlckNlcnRpZmljYXRlQ2hhcnQodGhpcy5jZXJ0Q2hhcnQsIG1lYXN1cmVtZW50cyk7XG4gICAgdGhpcy5tb2RhbENlcnRpZmljYXRlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgdXBkYXRlSHVkKHBhcmFtczoge1xuICAgIHN0YWdlOiBNaXNzaW9uU3RhZ2U7XG4gICAgdG90YWxTdGFnZXM6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxheWVyc0xvY2tlZDogbnVtYmVyO1xuICAgIGxheWVyOiBBdG1vc3BoZXJpY0xheWVyO1xuICAgIGZpbHRlclZhbHVlOiBudW1iZXI7XG4gICAgc3BlY1ZhbHVlOiBudW1iZXI7XG4gICAgZmlsdGVyTWF0Y2g6IG51bWJlcjtcbiAgICBzcGVjTWF0Y2g6IG51bWJlcjtcbiAgICBzaWduYWxMb2NrUmVhZHk6IGJvb2xlYW47XG4gICAgbG9ja1Byb2dyZXNzOiBudW1iZXI7XG4gICAgc2xvd01vOiBib29sZWFuO1xuICAgIG11dGVkOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5odWRQbGFuZXRMYWJlbC50ZXh0Q29udGVudCA9IGBNSVNTSU9OICR7cGFyYW1zLnN0YWdlLmluZGV4ICsgMX0gLyAke3BhcmFtcy50b3RhbFN0YWdlc31gO1xuICAgIHRoaXMuaHVkU3RhZ2VOYW1lLnRleHRDb250ZW50ID0gcGFyYW1zLnN0YWdlLnNob3J0TmFtZTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gcGFyYW1zLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgdGhpcy5odWRMYXllcnMudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMubGF5ZXJzTG9ja2VkfSAvICR7cGFyYW1zLnN0YWdlLmxheWVycy5sZW5ndGh9YDtcblxuICAgIC8vIEtlZXAgc2xpZGVycyBzeW5jZWQgd2hlbiBrZXlib2FyZC9nYW1lcGFkIGNoYW5nZXMgdGhlbVxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnNsaWRlckZpbHRlcikge1xuICAgICAgdGhpcy5zbGlkZXJGaWx0ZXIudmFsdWUgPSBwYXJhbXMuZmlsdGVyVmFsdWUudG9GaXhlZCgxKTtcbiAgICB9XG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVyU3BlYykge1xuICAgICAgdGhpcy5zbGlkZXJTcGVjLnZhbHVlID0gcGFyYW1zLnNwZWNWYWx1ZS50b0ZpeGVkKDEpO1xuICAgIH1cblxuICAgIGNvbnN0IGZpbHRlclBjdCA9IE1hdGgucm91bmQocGFyYW1zLmZpbHRlck1hdGNoICogMTAwKTtcbiAgICBjb25zdCBzcGVjUGN0ID0gTWF0aC5yb3VuZChwYXJhbXMuc3BlY01hdGNoICogMTAwKTtcbiAgICBjb25zdCBlc3RUZW1wSyA9IE1hdGgucm91bmQoXG4gICAgICBwYXJhbXMuc3RhZ2UucGxhbmV0Lm1pblRlbXBLICsgKHBhcmFtcy5zcGVjVmFsdWUgLyAxMDApICogKHBhcmFtcy5zdGFnZS5wbGFuZXQubWF4VGVtcEsgLSBwYXJhbXMuc3RhZ2UucGxhbmV0Lm1pblRlbXBLKVxuICAgICk7XG5cbiAgICB0aGlzLnJlYWRvdXRGaWx0ZXIudGV4dENvbnRlbnQgPSBmaWx0ZXJQY3QgPj0gODYgPyAnQ0xFQVIgKExPQ0tFRCknIDogYE5vaXNlOiAkezEwMCAtIGZpbHRlclBjdH0lYDtcbiAgICB0aGlzLnJlYWRvdXRGaWx0ZXIuc3R5bGUuY29sb3IgPSBmaWx0ZXJQY3QgPj0gODYgPyAndmFyKC0tZW1lcmFsZCknIDogZmlsdGVyUGN0ID49IDYwID8gJ3ZhcigtLWFtYmVyKScgOiAndmFyKC0tY29yYWwpJztcbiAgICB0aGlzLm1ldGVyRmlsdGVyLnN0eWxlLndpZHRoID0gYCR7ZmlsdGVyUGN0fSVgO1xuICAgIHRoaXMubWV0ZXJGaWx0ZXIuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gZmlsdGVyUGN0ID49IDg2ID8gJyMzNGY1YTMnIDogZmlsdGVyUGN0ID49IDYwID8gJyNmNWI5NDInIDogJyMzOGQ5ZjUnO1xuXG4gICAgdGhpcy5yZWFkb3V0U3BlYy50ZXh0Q29udGVudCA9IGAke2VzdFRlbXBLfSBLIFx1MDBCNyAke3NwZWNQY3R9JSBNYXRjaGA7XG4gICAgdGhpcy5yZWFkb3V0U3BlYy5zdHlsZS5jb2xvciA9IHNwZWNQY3QgPj0gODYgPyAndmFyKC0tZW1lcmFsZCknIDogc3BlY1BjdCA+PSA2MCA/ICd2YXIoLS1hbWJlciknIDogJ3ZhcigtLXRleHQtbWFpbiknO1xuICAgIHRoaXMubWV0ZXJTcGVjLnN0eWxlLndpZHRoID0gYCR7c3BlY1BjdH0lYDtcbiAgICB0aGlzLm1ldGVyU3BlYy5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBzcGVjUGN0ID49IDg2ID8gJyMzNGY1YTMnIDogJyMzOGQ5ZjUnO1xuXG4gICAgLy8gT2JqZWN0aXZlIGJhbm5lclxuICAgIHRoaXMub2JqZWN0aXZlRG90LmNsYXNzTmFtZSA9ICdzdGF0dXMtZG90JztcbiAgICBpZiAocGFyYW1zLnNpZ25hbExvY2tSZWFkeSkge1xuICAgICAgdGhpcy5vYmplY3RpdmVEb3QuY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICB0aGlzLm9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPSBgU0lHTkFMIEFMSUdORUQhIFByZXNzIExPQ0sgU0FNUExFIHRvIHJlY29yZCAke3BhcmFtcy5sYXllci5uYW1lfSAoJHtwYXJhbXMubGF5ZXIucHJlc3N1cmVMYWJlbH0pLmA7XG4gICAgfSBlbHNlIGlmIChwYXJhbXMubGF5ZXIucGhlbm9tZW5vbiA9PT0gJ3RoZXJtYWxfc3Bpa2UnKSB7XG4gICAgICB0aGlzLm9iamVjdGl2ZURvdC5jbGFzc0xpc3QuYWRkKCd0aGVybWFsJyk7XG4gICAgICB0aGlzLm9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPSBwYXJhbXMubGF5ZXIub2JqZWN0aXZlSGludDtcbiAgICB9IGVsc2UgaWYgKHBhcmFtcy5sYXllci5waGVub21lbm9uID09PSAncmluZ19zY2F0dGVyJykge1xuICAgICAgdGhpcy5vYmplY3RpdmVEb3QuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgdGhpcy5vYmplY3RpdmVUZXh0LnRleHRDb250ZW50ID0gcGFyYW1zLmxheWVyLm9iamVjdGl2ZUhpbnQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlVGV4dC50ZXh0Q29udGVudCA9IHBhcmFtcy5sYXllci5vYmplY3RpdmVIaW50O1xuICAgIH1cblxuICAgIC8vIExvY2sgYnV0dG9uIHN0YXRlXG4gICAgdGhpcy5idG5Mb2NrLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcGFyYW1zLnNpZ25hbExvY2tSZWFkeSk7XG4gICAgaWYgKHBhcmFtcy5zaWduYWxMb2NrUmVhZHkpIHtcbiAgICAgIHRoaXMuYnRuTG9jay50ZXh0Q29udGVudCA9IGBMT0NLIFNBTVBMRSAoJHtNYXRoLnJvdW5kKHBhcmFtcy5sb2NrUHJvZ3Jlc3MgKiAxMDApfSUpYDtcbiAgICB9IGVsc2UgaWYgKGZpbHRlclBjdCA8IDg2KSB7XG4gICAgICB0aGlzLmJ0bkxvY2sudGV4dENvbnRlbnQgPSAnVFVORSBGSUxURVInO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0bkxvY2sudGV4dENvbnRlbnQgPSAnTUFUQ0ggV0FWRSc7XG4gICAgfVxuXG4gICAgLy8gUGFjZSAmIE11dGUgYnV0dG9uc1xuICAgIHRoaXMuYnRuUGFjZS50ZXh0Q29udGVudCA9IHBhcmFtcy5zbG93TW8gPyAnMC41XHUwMEQ3JyA6ICcxLjBcdTAwRDcnO1xuICAgIHRoaXMuYnRuUGFjZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwYXJhbXMuc2xvd01vKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBwYXJhbXMubXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfV0laQVJEUywgTUlTU0lPTl9TVEFHRVMgfSBmcm9tICcuL21pc3Npb25zJztcbmltcG9ydCB7IFNvdW5kZXJSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGF5ZXJNZWFzdXJlbWVudCxcbiAgU2F2ZWRQcm9maWxlLFxuICBTY3JlZW5TdGF0ZSxcbiAgV2l6YXJkU3RlcCxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBTb3VuZGVyVUkgfSBmcm9tICcuL3VpJztcblxuY29uc3QgU0FWRV9LRVkgPSAncmFkaW9fc2t5X3NvdW5kZXJfcHJvZmlsZV92MSc7XG5cbmNsYXNzIFJhZGlvU2t5U291bmRlckdhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBTb3VuZGVyUmVuZGVyZXI7XG4gIHByaXZhdGUgdWk6IFNvdW5kZXJVSTtcbiAgcHJpdmF0ZSBhdWRpbzogU291bmRFbmdpbmU7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzdGFnZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsYXllckluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcHJvYmVQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2xvd01vID0gZmFsc2U7XG4gIHByaXZhdGUgZmxhc2hUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBmaWx0ZXJWYWx1ZSA9IDUwO1xuICBwcml2YXRlIHNwZWNWYWx1ZSA9IDUwO1xuICBwcml2YXRlIGxvY2tIb2xkVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBtZWFzdXJlbWVudHM6IExheWVyTWVhc3VyZW1lbnRbXSA9IFtdO1xuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGFjdGl2ZVdpemFyZDogV2l6YXJkU3RlcFtdIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlV2l6YXJkSW5kZXggPSAwO1xuICBwcml2YXRlIGd1aWRlT3BlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUga2V5c0hlbGQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBzYXZlZFByb2ZpbGU6IFNhdmVkUHJvZmlsZSA9IHtcbiAgICBiZXN0U2NvcmU6IDAsXG4gICAgYmVzdEFjY3VyYWN5OiAwLFxuICAgIGNhbXBhaWduc0NvbXBsZXRlZDogMCxcbiAgfTtcbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHN0b3BBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBTb3VuZGVyUmVuZGVyZXIoY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IFNvdW5kRW5naW5lKCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IFNvdW5kZXJVSSh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0Q2FtcGFpZ24oMCksXG4gICAgICBvbkZpbHRlckNoYW5nZTogKHYpID0+IHtcbiAgICAgICAgdGhpcy5maWx0ZXJWYWx1ZSA9IHRoaXMuY2xhbXAodiwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RmlsdGVyU3dlZXAodGhpcy5maWx0ZXJWYWx1ZSAvIDEwMCk7XG4gICAgICB9LFxuICAgICAgb25TcGVjQ2hhbmdlOiAodikgPT4ge1xuICAgICAgICB0aGlzLnNwZWNWYWx1ZSA9IHRoaXMuY2xhbXAodiwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RmlsdGVyU3dlZXAodGhpcy5zcGVjVmFsdWUgLyAxMDApO1xuICAgICAgfSxcbiAgICAgIG9uTG9ja0NsaWNrOiAoKSA9PiB0aGlzLnRyeUxvY2tMYXllcih0cnVlKSxcbiAgICAgIG9uV2l6YXJkTmV4dDogKCkgPT4gdGhpcy5hZHZhbmNlV2l6YXJkKCksXG4gICAgICBvbk5leHRTdGFnZTogKCkgPT4gdGhpcy5wcm9jZWVkQWZ0ZXJTdGFnZUNsZWFyKCksXG4gICAgICBvblRvZ2dsZVBhY2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNsb3dNbyA9ICF0aGlzLnNsb3dNbztcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB9LFxuICAgICAgb25PcGVuR3VpZGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLmd1aWRlT3BlbiA9IHRydWU7XG4gICAgICAgIHRoaXMudWkuc2V0R3VpZGVWaXNpYmxlKHRydWUpO1xuICAgICAgfSxcbiAgICAgIG9uQ2xvc2VHdWlkZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZ3VpZGVPcGVuID0gZmFsc2U7XG4gICAgICAgIHRoaXMudWkuc2V0R3VpZGVWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBvblJlcGxheVNhdHVybjogKCkgPT4gdGhpcy5zdGFydENhbXBhaWduKDApLFxuICAgICAgb25SZXBsYXlQbHV0bzogKCkgPT4gdGhpcy5zdGFydENhbXBhaWduKDIpLFxuICAgICAgb25QbGF5QWdhaW46ICgpID0+IHRoaXMuc3RhcnRDYW1wYWlnbigwKSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZElucHV0cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIHRoaXMuc3RvcEF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVkUHJvZmlsZSwge1xuICAgICAgaW50ZXJ2YWxNczogMzAwMDAsXG4gICAgICBrZXk6IFNBVkVfS0VZLFxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gV2FpdCBmb3Igb2ZmbGluZSBmb250cyBpZiBhdmFpbGFibGUsIHRoZW4gc3RhcnQgcmVuZGVyIGxvb3AgaW1tZWRpYXRlbHlcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnNhdmVkUHJvZmlsZSA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2ZpbGU+KFNBVkVfS0VZLCB7XG4gICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICBiZXN0QWNjdXJhY3k6IDAsXG4gICAgICBjYW1wYWlnbnNDb21wbGV0ZWQ6IDAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKFsnQXJyb3dVcCcsICdBcnJvd0Rvd24nLCAnQXJyb3dMZWZ0JywgJ0Fycm93UmlnaHQnLCAnU3BhY2UnXS5pbmNsdWRlcyhlLmNvZGUpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMua2V5c0hlbGQuYWRkKGUuY29kZSk7XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0Q2FtcGFpZ24oMCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5ndWlkZU9wZW4pIHtcbiAgICAgICAgICB0aGlzLmd1aWRlT3BlbiA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMudWkuc2V0R3VpZGVWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVdpemFyZCkge1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVdpemFyZCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc3RhZ2VfY2xlYXInKSB7XG4gICAgICAgICAgdGhpcy5wcm9jZWVkQWZ0ZXJTdGFnZUNsZWFyKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudHJ5TG9ja0xheWVyKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzSGVsZC5kZWxldGUoZS5jb2RlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU25hcHNob3QoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb246IChzdGFnZUlkeCA9IDApID0+IHtcbiAgICAgICAgdGhpcy5zdGFydENhbXBhaWduKHN0YWdlSWR4KTtcbiAgICAgICAgaWYgKHdpbmRvdy5nYW1lKSB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIGRpc21pc3NXaXphcmQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3RpdmVXaXphcmQgPSBudWxsO1xuICAgICAgICB0aGlzLnVpLnNldFdpemFyZChudWxsKTtcbiAgICAgICAgaWYgKHdpbmRvdy5nYW1lKSB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIGxvY2tDdXJyZW50TGF5ZXI6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbGF5ZXIgPSB0aGlzLmN1cnJlbnRMYXllcigpO1xuICAgICAgICB0aGlzLmZpbHRlclZhbHVlID0gbGF5ZXIudGFyZ2V0RmlsdGVyO1xuICAgICAgICB0aGlzLnNwZWNWYWx1ZSA9IGxheWVyLnRhcmdldFNwZWM7XG4gICAgICAgIHRoaXMudHJ5TG9ja0xheWVyKHRydWUpO1xuICAgICAgICBpZiAod2luZG93LmdhbWUpIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0Q2FtcGFpZ24oc3RhcnRTdGFnZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcblxuICAgIHRoaXMudWkuc2V0VGl0bGVWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnVpLnNldENlcnRpZmljYXRlKGZhbHNlLCB0aGlzLm1lYXN1cmVtZW50cywgdGhpcy5zY29yZSk7XG4gICAgdGhpcy51aS5zZXRTdGFnZUNsZWFyKG51bGwsIFtdLCBmYWxzZSk7XG4gICAgdGhpcy5ndWlkZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnVpLnNldEd1aWRlVmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAoc3RhcnRTdGFnZUluZGV4ID09PSAwKSB7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMubWVhc3VyZW1lbnRzID0gW107XG4gICAgfVxuXG4gICAgdGhpcy5lbnRlclN0YWdlKHN0YXJ0U3RhZ2VJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyU3RhZ2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05fU1RBR0VTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5sYXllckluZGV4ID0gMDtcbiAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubG9ja0hvbGRUaW1lID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5jdXJyZW50U3RhZ2UoKTtcbiAgICB0aGlzLnJlc2V0U2xpZGVyc0ZvckxheWVyKHN0YWdlLmxheWVyc1swXSk7XG5cbiAgICAvLyBUcmlnZ2VyIHN0YWdlIGludHJvIGNvbmNlcHQgd2l6YXJkIChpZiBub3QgeWV0IHNob3duLCBvciBhbHdheXMgZm9yIHR1dG9yaWFsIG9uIFN0YWdlIDApXG4gICAgaWYgKHN0YWdlLmludHJvQ29uY2VwdEtleSAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKHN0YWdlLmludHJvQ29uY2VwdEtleSkpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRXaXphcmQoc3RhZ2UuaW50cm9Db25jZXB0S2V5KTtcbiAgICB9IGVsc2UgaWYgKHN0YWdlLmxheWVyc1swXS5jb25jZXB0S2V5ICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoc3RhZ2UubGF5ZXJzWzBdLmNvbmNlcHRLZXkpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0V2l6YXJkKHN0YWdlLmxheWVyc1swXS5jb25jZXB0S2V5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc2V0U2xpZGVyc0ZvckxheWVyKGxheWVyOiB7IHRhcmdldEZpbHRlcjogbnVtYmVyOyB0YXJnZXRTcGVjOiBudW1iZXIgfSk6IHZvaWQge1xuICAgIC8vIE9mZnNldCBpbml0aWFsIHNsaWRlcnMgbm90aWNlYWJseSBmcm9tIHRhcmdldCBzbyBwbGF5ZXIgYWN0aXZlbHkgdHVuZXMgZWFjaCBsYXllclxuICAgIHRoaXMuZmlsdGVyVmFsdWUgPSBsYXllci50YXJnZXRGaWx0ZXIgPiA1MCA/IDE4IDogODI7XG4gICAgdGhpcy5zcGVjVmFsdWUgPSBsYXllci50YXJnZXRTcGVjID4gNTAgPyAyMiA6IDc4O1xuICAgIHRoaXMubG9ja0hvbGRUaW1lID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRXaXphcmQoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IENPTkNFUFRfV0laQVJEU1trZXldO1xuICAgIGlmICghc3RlcHMgfHwgc3RlcHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGtleSk7XG4gICAgdGhpcy5hY3RpdmVXaXphcmQgPSBzdGVwcztcbiAgICB0aGlzLmFjdGl2ZVdpemFyZEluZGV4ID0gMDtcbiAgICB0aGlzLnVpLnNldFdpemFyZChzdGVwc1swXSwgMCwgc3RlcHMubGVuZ3RoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVdpemFyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZVdpemFyZCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlV2l6YXJkSW5kZXgrKztcbiAgICBpZiAodGhpcy5hY3RpdmVXaXphcmRJbmRleCA8IHRoaXMuYWN0aXZlV2l6YXJkLmxlbmd0aCkge1xuICAgICAgdGhpcy51aS5zZXRXaXphcmQodGhpcy5hY3RpdmVXaXphcmRbdGhpcy5hY3RpdmVXaXphcmRJbmRleF0sIHRoaXMuYWN0aXZlV2l6YXJkSW5kZXgsIHRoaXMuYWN0aXZlV2l6YXJkLmxlbmd0aCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlV2l6YXJkID0gbnVsbDtcbiAgICAgIHRoaXMudWkuc2V0V2l6YXJkKG51bGwpO1xuXG4gICAgICAvLyBJZiB3ZSBqdXN0IGNsb3NlZCB0aGUgb3BlbmluZyBpbnRyb190dXRvcmlhbCwgdHJpZ2dlciB0aGUgZmlyc3QgbGF5ZXIncyB0b29sIHdpemFyZCAoYmFzZWxpbmVfZmlsdGVyKVxuICAgICAgY29uc3QgbGF5ZXIgPSB0aGlzLmN1cnJlbnRMYXllcigpO1xuICAgICAgaWYgKGxheWVyLmNvbmNlcHRLZXkgJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhsYXllci5jb25jZXB0S2V5KSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0V2l6YXJkKGxheWVyLmNvbmNlcHRLZXkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFN0YWdlKCkge1xuICAgIHJldHVybiBNSVNTSU9OX1NUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50TGF5ZXIoKSB7XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmN1cnJlbnRTdGFnZSgpO1xuICAgIHJldHVybiBzdGFnZS5sYXllcnNbTWF0aC5taW4odGhpcy5sYXllckluZGV4LCBzdGFnZS5sYXllcnMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTWF0Y2hlcygpOiB7IGZpbHRlck1hdGNoOiBudW1iZXI7IHNwZWNNYXRjaDogbnVtYmVyOyBub2lzZUxldmVsOiBudW1iZXI7IHJlYWR5OiBib29sZWFuIH0ge1xuICAgIGNvbnN0IGxheWVyID0gdGhpcy5jdXJyZW50TGF5ZXIoKTtcbiAgICBjb25zdCBmaWx0ZXJEaXN0ID0gTWF0aC5hYnModGhpcy5maWx0ZXJWYWx1ZSAtIGxheWVyLnRhcmdldEZpbHRlcik7XG4gICAgY29uc3Qgc3BlY0Rpc3QgPSBNYXRoLmFicyh0aGlzLnNwZWNWYWx1ZSAtIGxheWVyLnRhcmdldFNwZWMpO1xuXG4gICAgY29uc3QgZmlsdGVyTWF0Y2ggPSB0aGlzLmNsYW1wKDEgLSBmaWx0ZXJEaXN0IC8gNDUsIDAsIDEpO1xuICAgIGNvbnN0IHNwZWNNYXRjaCA9IHRoaXMuY2xhbXAoMSAtIHNwZWNEaXN0IC8gNDIsIDAsIDEpO1xuICAgIGNvbnN0IG5vaXNlTGV2ZWwgPSB0aGlzLmNsYW1wKGZpbHRlckRpc3QgLyAzOCwgMCwgMSk7XG4gICAgY29uc3QgcmVhZHkgPSBmaWx0ZXJEaXN0IDw9IDcuNSAmJiBzcGVjRGlzdCA8PSA3LjU7XG4gICAgcmV0dXJuIHsgZmlsdGVyTWF0Y2gsIHNwZWNNYXRjaCwgbm9pc2VMZXZlbCwgcmVhZHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5TG9ja0xheWVyKG1hbnVhbFRyaWdnZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZVdpemFyZCB8fCB0aGlzLmd1aWRlT3BlbikgcmV0dXJuO1xuICAgIGNvbnN0IHsgZmlsdGVyTWF0Y2gsIHNwZWNNYXRjaCwgcmVhZHkgfSA9IHRoaXMuY29tcHV0ZU1hdGNoZXMoKTtcblxuICAgIC8vIEFsbG93IG1hbnVhbCBsb2NrIHdoZW4gcmVhc29uYWJseSBjbG9zZSAoPj0gNzglIG9uIGJvdGgpIG9yIGV4YWN0IGxvY2tcbiAgICBpZiAoIXJlYWR5ICYmICEobWFudWFsVHJpZ2dlciAmJiBmaWx0ZXJNYXRjaCA+PSAwLjc4ICYmIHNwZWNNYXRjaCA+PSAwLjc4KSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5jdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCBsYXllciA9IHRoaXMuY3VycmVudExheWVyKCk7XG4gICAgY29uc3QgYWNjdXJhY3lQY3QgPSBNYXRoLnJvdW5kKCgoZmlsdGVyTWF0Y2ggKyBzcGVjTWF0Y2gpIC8gMikgKiAxMDApO1xuICAgIGNvbnN0IHBsYW5ldCA9IHN0YWdlLnBsYW5ldDtcbiAgICBjb25zdCByYXdNZWFzdXJlZFRlbXAgPSBwbGFuZXQubWluVGVtcEsgKyAodGhpcy5zcGVjVmFsdWUgLyAxMDApICogKHBsYW5ldC5tYXhUZW1wSyAtIHBsYW5ldC5taW5UZW1wSyk7XG4gICAgLy8gQmxlbmQgZ2VudGx5IHRvd2FyZCB0cnVlVGVtcEsgd2hlbiBsb2NrZWQgY2xvc2VseSBzbyBzY2llbnRpZmljIHByb2ZpbGUgc3RheXMgcmVhbGlzdGljXG4gICAgY29uc3QgbWVhc3VyZWRUZW1wSyA9IHJhd01lYXN1cmVkVGVtcCAqIDAuMyArIGxheWVyLnRlbXBlcmF0dXJlSyAqIDAuNztcblxuICAgIC8vIFJlcGxhY2UgZXhpc3RpbmcgbWVhc3VyZW1lbnQgZm9yIHNhbWUgbGF5ZXIgaWYgcmVwbGF5aW5nXG4gICAgdGhpcy5tZWFzdXJlbWVudHMgPSB0aGlzLm1lYXN1cmVtZW50cy5maWx0ZXIoKG0pID0+IG0ubGF5ZXJJZCAhPT0gbGF5ZXIuaWQpO1xuICAgIHRoaXMubWVhc3VyZW1lbnRzLnB1c2goe1xuICAgICAgc3RhZ2VJZDogc3RhZ2UuaWQsXG4gICAgICBwbGFuZXRJZDogcGxhbmV0LmlkLFxuICAgICAgbGF5ZXJJZDogbGF5ZXIuaWQsXG4gICAgICBsYXllck5hbWU6IGxheWVyLm5hbWUsXG4gICAgICBhbHRpdHVkZUttOiBsYXllci5hbHRpdHVkZUttLFxuICAgICAgbWVhc3VyZWRUZW1wSyxcbiAgICAgIHRydWVUZW1wSzogbGF5ZXIudGVtcGVyYXR1cmVLLFxuICAgICAgcHJlc3N1cmVMYWJlbDogbGF5ZXIucHJlc3N1cmVMYWJlbCxcbiAgICAgIHByZXNzdXJlTWJhcjogbGF5ZXIucHJlc3N1cmVNYmFyLFxuICAgICAgYWNjdXJhY3lQY3QsXG4gICAgICBwaGVub21lbm9uOiBsYXllci5waGVub21lbm9uLFxuICAgICAgcmluZ1BhcnRpY2xlQ206IGxheWVyLnJpbmdQYXJ0aWNsZUNtLFxuICAgICAgcmluZ0RlbnNpdHlMYWJlbDogbGF5ZXIucmluZ0RlbnNpdHlMYWJlbCxcbiAgICB9KTtcblxuICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCgyNTAgKyBhY2N1cmFjeVBjdCAqIDUpO1xuICAgIHRoaXMuZmxhc2hUaW1lciA9IDEuMDtcbiAgICB0aGlzLmxvY2tIb2xkVGltZSA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5TGF5ZXJMb2NrKCk7XG5cbiAgICBpZiAodGhpcy5sYXllckluZGV4ICsgMSA8IHN0YWdlLmxheWVycy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubGF5ZXJJbmRleCsrO1xuICAgICAgY29uc3QgbmV4dExheWVyID0gdGhpcy5jdXJyZW50TGF5ZXIoKTtcbiAgICAgIHRoaXMucmVzZXRTbGlkZXJzRm9yTGF5ZXIobmV4dExheWVyKTtcbiAgICAgIGlmIChuZXh0TGF5ZXIucGhlbm9tZW5vbiA9PT0gJ3RoZXJtYWxfc3Bpa2UnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRoZXJtYWxTaGltbWVyKCk7XG4gICAgICB9XG4gICAgICBpZiAobmV4dExheWVyLmNvbmNlcHRLZXkgJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhuZXh0TGF5ZXIuY29uY2VwdEtleSkpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFdpemFyZChuZXh0TGF5ZXIuY29uY2VwdEtleSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFN0YWdlIGNvbXBsZXRlIVxuICAgICAgdGhpcy5zY3JlZW4gPSAnc3RhZ2VfY2xlYXInO1xuICAgICAgY29uc3Qgc3RhZ2VNZWFzID0gdGhpcy5tZWFzdXJlbWVudHMuZmlsdGVyKChtKSA9PiBtLnN0YWdlSWQgPT09IHN0YWdlLmlkKTtcbiAgICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnN0YWdlSW5kZXggKyAxID49IE1JU1NJT05fU1RBR0VTLmxlbmd0aDtcbiAgICAgIHRoaXMudWkuc2V0U3RhZ2VDbGVhcihzdGFnZSwgc3RhZ2VNZWFzLCBpc0ZpbmFsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByb2NlZWRBZnRlclN0YWdlQ2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMudWkuc2V0U3RhZ2VDbGVhcihudWxsLCBbXSwgZmFsc2UpO1xuICAgIGlmICh0aGlzLnN0YWdlSW5kZXggKyAxIDwgTUlTU0lPTl9TVEFHRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmVudGVyU3RhZ2UodGhpcy5zdGFnZUluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd0NlcnRpZmljYXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q2VydGlmaWNhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnY2VydGlmaWNhdGUnO1xuICAgIHRoaXMuYXVkaW8ucGxheUNlcnRpZmljYXRlRmFuZmFyZSgpO1xuICAgIHRoaXMudWkuc2V0Q2VydGlmaWNhdGUodHJ1ZSwgdGhpcy5tZWFzdXJlbWVudHMsIHRoaXMuc2NvcmUpO1xuXG4gICAgY29uc3QgYXZnQWNjID1cbiAgICAgIHRoaXMubWVhc3VyZW1lbnRzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKHRoaXMubWVhc3VyZW1lbnRzLnJlZHVjZSgocywgbSkgPT4gcyArIG0uYWNjdXJhY3lQY3QsIDApIC8gdGhpcy5tZWFzdXJlbWVudHMubGVuZ3RoKVxuICAgICAgICA6IDk1O1xuICAgIHRoaXMuc2F2ZWRQcm9maWxlID0ge1xuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVkUHJvZmlsZS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdEFjY3VyYWN5OiBNYXRoLm1heCh0aGlzLnNhdmVkUHJvZmlsZS5iZXN0QWNjdXJhY3ksIGF2Z0FjYyksXG4gICAgICBjYW1wYWlnbnNDb21wbGV0ZWQ6IHRoaXMuc2F2ZWRQcm9maWxlLmNhbXBhaWduc0NvbXBsZXRlZCArIDEsXG4gICAgfTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlZFByb2ZpbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZVdpemFyZCB8fCB0aGlzLmd1aWRlT3BlbikgcmV0dXJuO1xuXG4gICAgY29uc3QgcmF0ZSA9IHRoaXMuc2xvd01vID8gMzQgOiA1NjtcbiAgICBsZXQgZEZpbHRlciA9IDA7XG4gICAgbGV0IGRTcGVjID0gMDtcblxuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnS2V5VycpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd1VwJykpIGRGaWx0ZXIgKz0gMTtcbiAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0tleVMnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dEb3duJykpIGRGaWx0ZXIgLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dSaWdodCcpKSBkU3BlYyArPSAxO1xuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnS2V5QScpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd0xlZnQnKSkgZFNwZWMgLT0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpID8/IFtdO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGF4WCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4xOCA/IHBhZC5heGVzWzBdIDogMDtcbiAgICAgIGNvbnN0IGF4WSA9IE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4xOCA/IC1wYWQuYXhlc1sxXSA6IDA7XG4gICAgICBkU3BlYyArPSBheFg7XG4gICAgICBkRmlsdGVyICs9IGF4WTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnRyeUxvY2tMYXllcih0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoZEZpbHRlciAhPT0gMCkge1xuICAgICAgdGhpcy5maWx0ZXJWYWx1ZSA9IHRoaXMuY2xhbXAodGhpcy5maWx0ZXJWYWx1ZSArIGRGaWx0ZXIgKiByYXRlICogZHQsIDAsIDEwMCk7XG4gICAgfVxuICAgIGlmIChkU3BlYyAhPT0gMCkge1xuICAgICAgdGhpcy5zcGVjVmFsdWUgPSB0aGlzLmNsYW1wKHRoaXMuc3BlY1ZhbHVlICsgZFNwZWMgKiByYXRlICogZHQsIDAsIDEwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIGNvbnN0IHRpbWVTY2FsZSA9IHRoaXMuc2xvd01vID8gMC41NSA6IDEuMDtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0ICogdGltZVNjYWxlO1xuXG4gICAgaWYgKHRoaXMuZmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hUaW1lciAtIGNsYW1wZWREdCAqIDIuNCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGxLZXlib2FyZEFuZEdhbWVwYWQoY2xhbXBlZER0KTtcblxuICAgIGNvbnN0IGFjdGl2ZVBsYXlpbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmFjdGl2ZVdpemFyZCAmJiAhdGhpcy5ndWlkZU9wZW47XG4gICAgY29uc3QgeyBmaWx0ZXJNYXRjaCwgc3BlY01hdGNoLCBub2lzZUxldmVsLCByZWFkeSB9ID0gdGhpcy5jb21wdXRlTWF0Y2hlcygpO1xuICAgIGNvbnN0IGxheWVyID0gdGhpcy5jdXJyZW50TGF5ZXIoKTtcblxuICAgIGlmIChhY3RpdmVQbGF5aW5nKSB7XG4gICAgICAvLyBTbW9vdGhseSBtb3ZlIHByb2JlIHByb2dyZXNzIHRvd2FyZCBjdXJyZW50IGxheWVyJ3MgYmFuZFxuICAgICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmN1cnJlbnRTdGFnZSgpO1xuICAgICAgY29uc3QgdGFyZ2V0UHJvZ3Jlc3MgPSAodGhpcy5sYXllckluZGV4ICsgMC41KSAvIHN0YWdlLmxheWVycy5sZW5ndGg7XG4gICAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgKz0gKHRhcmdldFByb2dyZXNzIC0gdGhpcy5wcm9iZVByb2dyZXNzKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDIuNSk7XG5cbiAgICAgIC8vIEF1dG8tbG9jayB3aGVuIHBsYXllciBob2xkcyBhbGlnbmVkIHNpZ25hbCBzdGVhZGlseSBmb3IgMS4xNXNcbiAgICAgIGlmIChyZWFkeSkge1xuICAgICAgICB0aGlzLmxvY2tIb2xkVGltZSA9IE1hdGgubWluKDEuMTUsIHRoaXMubG9ja0hvbGRUaW1lICsgY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKHRoaXMubG9ja0hvbGRUaW1lID49IDEuMTUpIHtcbiAgICAgICAgICB0aGlzLnRyeUxvY2tMYXllcihmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9ja0hvbGRUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5sb2NrSG9sZFRpbWUgLSBjbGFtcGVkRHQgKiAxLjYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8udXBkYXRlVGVsZW1ldHJ5QXVkaW8oe1xuICAgICAgYWN0aXZlOiBhY3RpdmVQbGF5aW5nLFxuICAgICAgbm9pc2VMZXZlbCxcbiAgICAgIHNjYXR0ZXJMZXZlbDogbGF5ZXIuc2NhdHRlckludGVuc2l0eSxcbiAgICAgIHRoZXJtYWxMZXZlbDogbGF5ZXIudGhlcm1hbEludGVuc2l0eSxcbiAgICAgIGxvY2tRdWFsaXR5OiAoZmlsdGVyTWF0Y2ggKyBzcGVjTWF0Y2gpIC8gMixcbiAgICAgIGJlbmRTdHJlbmd0aDogbGF5ZXIuYmVuZFN0cmVuZ3RoLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuY3VycmVudFN0YWdlKCk7XG4gICAgY29uc3QgbGF5ZXIgPSB0aGlzLmN1cnJlbnRMYXllcigpO1xuICAgIGNvbnN0IHsgZmlsdGVyTWF0Y2gsIHNwZWNNYXRjaCwgbm9pc2VMZXZlbCwgcmVhZHkgfSA9IHRoaXMuY29tcHV0ZU1hdGNoZXMoKTtcbiAgICBjb25zdCBsb2NrUHJvZ3Jlc3MgPSB0aGlzLmNsYW1wKHRoaXMubG9ja0hvbGRUaW1lIC8gMS4xNSwgMCwgMSk7XG4gICAgY29uc3QgaW5zZXRzID0gdGhpcy51aS5nZXRTYWZlSW5zZXRzKCk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICBzdGFnZSxcbiAgICAgIGxheWVyLFxuICAgICAgbGF5ZXJJbmRleDogdGhpcy5sYXllckluZGV4LFxuICAgICAgcHJvYmVQcm9ncmVzczogdGhpcy5wcm9iZVByb2dyZXNzLFxuICAgICAgZmlsdGVyVmFsdWU6IHRoaXMuZmlsdGVyVmFsdWUsXG4gICAgICBzcGVjVmFsdWU6IHRoaXMuc3BlY1ZhbHVlLFxuICAgICAgbm9pc2VMZXZlbCxcbiAgICAgIHNwZWNNYXRjaCxcbiAgICAgIGxvY2tQcm9ncmVzcyxcbiAgICAgIHNpZ25hbExvY2tSZWFkeTogcmVhZHksXG4gICAgICBtZWFzdXJlbWVudHM6IHRoaXMubWVhc3VyZW1lbnRzLFxuICAgICAgZmxhc2hUaW1lcjogdGhpcy5mbGFzaFRpbWVyLFxuICAgICAgdG9wSW5zZXQ6IGluc2V0cy50b3AsXG4gICAgICBib3R0b21JbnNldDogaW5zZXRzLmJvdHRvbSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHN0YWdlTG9ja2VkQ291bnQgPSB0aGlzLm1lYXN1cmVtZW50cy5maWx0ZXIoKG0pID0+IG0uc3RhZ2VJZCA9PT0gc3RhZ2UuaWQpLmxlbmd0aDtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh7XG4gICAgICBzdGFnZSxcbiAgICAgIHRvdGFsU3RhZ2VzOiBNSVNTSU9OX1NUQUdFUy5sZW5ndGgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxheWVyc0xvY2tlZDogc3RhZ2VMb2NrZWRDb3VudCxcbiAgICAgIGxheWVyLFxuICAgICAgZmlsdGVyVmFsdWU6IHRoaXMuZmlsdGVyVmFsdWUsXG4gICAgICBzcGVjVmFsdWU6IHRoaXMuc3BlY1ZhbHVlLFxuICAgICAgZmlsdGVyTWF0Y2gsXG4gICAgICBzcGVjTWF0Y2gsXG4gICAgICBzaWduYWxMb2NrUmVhZHk6IHJlYWR5LFxuICAgICAgbG9ja1Byb2dyZXNzLFxuICAgICAgc2xvd01vOiB0aGlzLnNsb3dNbyxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmN1cnJlbnRTdGFnZSgpO1xuICAgIGNvbnN0IGxheWVyID0gdGhpcy5jdXJyZW50TGF5ZXIoKTtcbiAgICBjb25zdCB7IGZpbHRlck1hdGNoLCBzcGVjTWF0Y2gsIHJlYWR5IH0gPSB0aGlzLmNvbXB1dGVNYXRjaGVzKCk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5yZW5kZXJlci5nZXRQcm9iZVBvc2l0aW9uKCk7XG4gICAgY29uc3Qgc3RhZ2VMb2NrZWRDb3VudCA9IHRoaXMubWVhc3VyZW1lbnRzLmZpbHRlcigobSkgPT4gbS5zdGFnZUlkID09PSBzdGFnZS5pZCkubGVuZ3RoO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgc3RhZ2VOYW1lOiBzdGFnZS5zaG9ydE5hbWUsXG4gICAgICBsYXllckluZGV4OiB0aGlzLmxheWVySW5kZXgsXG4gICAgICBsYXllcnNMb2NrZWRJblN0YWdlOiBzdGFnZUxvY2tlZENvdW50LFxuICAgICAgdG90YWxMYXllcnNJblN0YWdlOiBzdGFnZS5sYXllcnMubGVuZ3RoLFxuICAgICAgcHJvYmVQcm9ncmVzczogdGhpcy5wcm9iZVByb2dyZXNzLFxuICAgICAgZmlsdGVyVmFsdWU6IHRoaXMuZmlsdGVyVmFsdWUsXG4gICAgICBzcGVjVmFsdWU6IHRoaXMuc3BlY1ZhbHVlLFxuICAgICAgZmlsdGVyTWF0Y2gsXG4gICAgICBzcGVjTWF0Y2gsXG4gICAgICBzaWduYWxMb2NrUmVhZHk6IHJlYWR5LFxuICAgICAgd2l6YXJkT3BlbjogdGhpcy5hY3RpdmVXaXphcmQgIT09IG51bGwsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZChwb3MueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQocG9zLnkpLFxuICAgICAgICBhbHRpdHVkZUttOiBsYXllci5hbHRpdHVkZUttLFxuICAgICAgICB0ZW1wZXJhdHVyZUs6IGxheWVyLnRlbXBlcmF0dXJlSyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAodHMgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDA7XG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHRzO1xuXG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFNuYXBzaG90KCk7XG4gICAgfVxuXG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgobmV4dFRzKSA9PiB0aGlzLmxvb3AobmV4dFRzKSk7XG4gIH1cblxuICBwcml2YXRlIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy5zdG9wQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICB2b2lkIGRvY3VtZW50LmZvbnRzPy5yZWFkeTtcbiAgbmV3IFJhZGlvU2t5U291bmRlckdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JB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
