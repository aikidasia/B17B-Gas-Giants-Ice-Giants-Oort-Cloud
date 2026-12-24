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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastThrusterAt = 0;
    lastPingAt = 0;
    lastWarnAt = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "ganymede_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/ambient_space.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playClick() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playDataPing(progress) {
      const nowMs = performance.now();
      if (nowMs - this.lastPingAt < 240) return;
      this.lastPingAt = nowMs;
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const baseFreq = 520 + progress * 420;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.09);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playWaypointComplete() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((f, idx) => {
        const start = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.32);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.34);
      });
    }
    /** Soft radio-chime static alert for Solar Flare Surge */
    playRadioAlert() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.35);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.6));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1850, now);
      filter.Q.setValueAtTime(3.2, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(1e-3, now);
      noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      noiseGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(out);
      noise.start(now);
      const chimes = [
        { freq: 880, offset: 0.05, dur: 0.22 },
        { freq: 1174.66, offset: 0.2, dur: 0.28 },
        { freq: 880, offset: 0.38, dur: 0.3 }
      ];
      for (const c of chimes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(c.freq, now + c.offset);
        gain.gain.setValueAtTime(1e-3, now + c.offset);
        gain.gain.linearRampToValueAtTime(0.16, now + c.offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + c.offset + c.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + c.offset);
        osc.stop(now + c.offset + c.dur + 0.02);
      }
    }
    playShieldReroute() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.16);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.22);
    }
    playThrusterPulse() {
      const nowMs = performance.now();
      if (nowMs - this.lastThrusterAt < 180) return;
      this.lastThrusterAt = nowMs;
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(340, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
    }
    playCoreWarning() {
      const nowMs = performance.now();
      if (nowMs - this.lastWarnAt < 2400) return;
      this.lastWarnAt = nowMs;
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(196, now);
      osc.frequency.linearRampToValueAtTime(165, now + 0.28);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.34);
    }
    playPhaseComplete() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        const t = now + i * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/education.ts
  var LAYER_INFO = {
    crust: {
      id: "crust",
      name: "Grooved Ice Crust",
      depthLabel: "Surface \u2013 150 km",
      color: "#c9e8ff",
      summary: "A bright shell of frozen water ice covered in parallel ridges and valleys carved by ancient stretching of the moon.",
      funFact: "Ganymede is wider than the planet Mercury\u2014about 5,268 km across!"
    },
    ocean: {
      id: "ocean",
      name: "Liquid Subsurface Ocean",
      depthLabel: "150 \u2013 250 km deep",
      color: "#22a7f0",
      summary: "A hidden, salty ocean of liquid water kept warm beneath the icy crust. Electrical currents in this salty ocean create subtle magnetic ripples.",
      funFact: "Scientists estimate Ganymede holds more liquid water than all of Earth\u2019s oceans combined."
    },
    ice_hp: {
      id: "ice_hp",
      name: "High-Pressure Ice (III / V / VI)",
      depthLabel: "250 \u2013 800 km deep",
      color: "#4e67b8",
      summary: "Under crushing weight, water molecules pack into exotic dense ice crystals (Ice-III, V, and VI) that actually sink instead of floating!",
      funFact: "Unlike ice cubes in a glass, high-pressure ice forms stacked alternating layers with salty liquid."
    },
    mantle: {
      id: "mantle",
      name: "Rocky Silicate Mantle",
      depthLabel: "800 \u2013 1,700 km deep",
      color: "#8c6d5a",
      summary: "A thick shell of dense rock surrounding the metallic core. Natural radioactive elements inside slowly release heat over billions of years.",
      funFact: "Jupiter\u2019s strong gravity also flexes this rock, creating extra warmth through tidal friction."
    },
    core: {
      id: "core",
      name: "Rotating Molten-Iron Core",
      depthLabel: "Center (900 km radius)",
      color: "#ff9d2e",
      summary: "A spinning heart of hot liquid iron and nickel. As it churns and rotates, it acts like a natural electric generator (a dynamo), building Ganymede\u2019s magnetic shield.",
      funFact: "Ganymede is the ONLY known moon in our Solar System that generates its own intrinsic magnetic field!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "tut_1",
      badge: "MISSION BRIEFING \u2022 1 OF 4",
      title: "Welcome to Ganymede!",
      body: "You are piloting an orbital science explorer inspired by ESA\u2019s JUICE mission. Ganymede is Jupiter\u2019s largest moon\u2014bigger than Mercury\u2014and the only moon known to generate its own magnetic bubble (magnetosphere) with mini-auroras at its poles!",
      realWorldNote: "Real-World Link: ESA\u2019s JUICE spacecraft launched in 2023 and will enter orbit around Ganymede in 2034.",
      stepIndex: 1,
      totalSteps: 4,
      isTutorial: true
    },
    {
      id: "tut_2",
      badge: "INTERIOR LAB \u2022 2 OF 4",
      title: "Power the Molten-Iron Core",
      body: "Use the Radioactive Decay and Tidal Friction sliders to keep Ganymede\u2019s core temperature in the green Optimal Zone. A steady, churning molten core powers the magnetic field and polar auroras. Too cold and the field collapses; too hot and the icy crust destabilizes!",
      realWorldNote: "Tip: Click or tap any layer of Ganymede\u2019s cross-section anytime to inspect its geology.",
      stepIndex: 2,
      totalSteps: 4,
      isTutorial: true
    },
    {
      id: "tut_3",
      badge: "ORBITAL FLIGHT \u2022 3 OF 4",
      title: "Steer & Scan Science Zones",
      body: "Guide the orbiter into glowing Science Waypoints (Aurora Ovals, Magnetopause, and Ocean Radar Passes) to collect Science Data. Use WASD / Arrow Keys or drag anywhere in space to fire thrusters. Press Stabilize Orbit (Space) to smooth your path!",
      realWorldNote: "Real-World Link: Orbiters use magnetometers and ice-penetrating radar to map hidden oceans from space.",
      stepIndex: 3,
      totalSteps: 4,
      isTutorial: true
    },
    {
      id: "tut_4",
      badge: "SPACE WEATHER \u2022 4 OF 4",
      title: "Survive Solar Flare Surges",
      body: 'Jupiter\u2019s giant magnetic field traps fierce radiation. When you hear the radio-chime alert and see pulsing amber edges, a Solar Flare Surge is coming! Reroute Shields to "Probe" to protect your spacecraft, or "Core" to reinforce Ganymede\u2019s magnetic bubble.',
      realWorldNote: "Goal: Complete all 3 Mission Survey Phases to earn full Orbital Mapping certification!",
      stepIndex: 4,
      totalSteps: 4,
      isTutorial: true
    }
  ];
  var CONTEXT_POPUPS = {
    first_waypoint: {
      id: "first_waypoint",
      badge: "SCIENCE DISCOVERY",
      title: "First Orbital Measurement!",
      body: "Great flying! Your orbiter just measured Ganymede\u2019s magnetic and subsurface signals. By tracking how Ganymede\u2019s magnetic field wobbles, scientists can prove a salty liquid ocean lies hidden beneath the ice!",
      realWorldNote: "Real-World Tool: The J-MAG magnetometer aboard JUICE measures tiny magnetic shifts caused by ocean currents."
    },
    first_aurora: {
      id: "first_aurora",
      badge: "MAGNETIC PHENOMENON",
      title: "Nested Mini-Auroras Detected!",
      body: "Those glowing ribbons at Ganymede\u2019s poles are mini-auroras\u2014just like Earth\u2019s Northern Lights, but nested inside Jupiter\u2019s giant magnetic field! Charged particles slide down Ganymede\u2019s magnetic lines and make thin oxygen gas glow.",
      realWorldNote: "Why It Matters: Because the hidden salty ocean pushes back against Jupiter\u2019s field, it keeps Ganymede\u2019s auroras from rocking as far as they otherwise would."
    },
    first_flare: {
      id: "first_flare",
      badge: "SPACE WEATHER ALERT",
      title: "Solar Flare Surge Incoming!",
      body: 'A wave of charged particles is intensifying Jupiter\u2019s magnetosphere! Switch your Shield Reroute to "Probe" to protect the orbiter\u2019s electronics\u2014and fly through the gold Flare Crest zone for bonus high-energy data!',
      realWorldNote: 'Real-World Workflow: Mission controllers place spacecraft into shielded "Safe Mode" and wrap sensitive computers in lead-lined vaults during radiation storms.'
    },
    first_imbalance: {
      id: "first_imbalance",
      badge: "GEOLOGY WARNING",
      title: "Core Thermal Imbalance!",
      body: "Ganymede\u2019s molten-iron core drifted out of its optimal temperature band! Adjust the Radioactive Decay and Tidal Friction sliders to bring Core Temp back into the green zone so the magnetic dynamo stays strong.",
      realWorldNote: "Planetary Science: Balancing internal radioactive heat with gravitational tidal flexing is how icy moons stay geologically active far from the Sun."
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Magnetosphere",
      category: "Magnetism",
      definition: "An invisible protective bubble of magnetism surrounding a planet or moon that deflects charged space radiation."
    },
    {
      term: "Intrinsic Magnetic Field",
      category: "Magnetism",
      definition: "A magnetic field generated from inside a world itself\u2014by a churning, liquid metal core\u2014rather than borrowed from a nearby planet."
    },
    {
      term: "Dynamo Effect",
      category: "Magnetism",
      definition: "The process where a spinning, convecting liquid iron core creates electric currents that power a planetary magnetic field."
    },
    {
      term: "Magnetopause",
      category: "Magnetism",
      definition: "The outer boundary where Ganymede\u2019s own magnetic bubble pushes back against Jupiter\u2019s much larger magnetic field."
    },
    {
      term: "Aurora Oval",
      category: "Magnetism",
      definition: "A glowing ring of light near a moon\u2019s north or south pole caused by charged particles colliding with thin atmospheric gases."
    },
    {
      term: "Tidal Friction",
      category: "Geology",
      definition: "Heat created when a giant planet\u2019s gravity gently stretches and squeezes a moon as it orbits, warming its rocky interior."
    },
    {
      term: "Radioactive Decay",
      category: "Geology",
      definition: "Natural energy released very slowly as unstable atoms inside deep planetary rock break down into stable elements, warming the interior."
    },
    {
      term: "High-Pressure Ice (III / V / VI)",
      category: "Geology",
      definition: "Special dense crystal forms of water ice created under immense weight deep inside giant icy moons. Unlike everyday ice, they sink in water."
    },
    {
      term: "Subsurface Ocean",
      category: "Geology",
      definition: "A hidden global layer of liquid salty water sandwiched between a moon\u2019s frozen outer crust and deeper high-pressure ice layers."
    },
    {
      term: "Solar Flare Surge",
      category: "Space Mission",
      definition: "A burst of high-energy solar particles that shakes and intensifies Jupiter\u2019s magnetosphere, increasing radiation hazards for orbiting probes."
    },
    {
      term: "JUICE Mission",
      category: "Space Mission",
      definition: "The European Space Agency\u2019s Jupiter Icy Moons Explorer\u2014the first spacecraft designed to enter orbit around a moon other than Earth\u2019s."
    }
  ];

  // src/sim/simulation.ts
  var GANYMEDE_RADIUS = 112;
  var LAYER_RADII = [
    { id: "core", inner: 0, outer: 34 },
    { id: "mantle", inner: 34, outer: 66 },
    { id: "ice_hp", inner: 66, outer: 88 },
    { id: "ocean", inner: 88, outer: 101 },
    { id: "crust", inner: 101, outer: GANYMEDE_RADIUS }
  ];
  var ORBIT_MIN_R = GANYMEDE_RADIUS + 24;
  var ORBIT_MAX_R = 320;
  var GRAVITY_MU = 145e4;
  var waypointSeq = 1;
  function createInitialState(highScore = 0) {
    const startR = 205;
    const circularSpeed = Math.sqrt(GRAVITY_MU / startR);
    const state = {
      screen: "title",
      paused: false,
      time: 0,
      score: 0,
      highScore,
      shieldMode: "balanced",
      interior: {
        radioactiveDecay: 52,
        tidalFriction: 48,
        coreTemp: 55,
        coreSpin: 0.85,
        magneticField: 78,
        auroraIntensity: 0.78,
        status: "optimal",
        tidalCyclePhase: 0,
        imbalanceTimer: 0
      },
      probe: {
        x: startR,
        y: 0,
        vx: 0,
        vy: -circularSpeed,
        angle: -Math.PI / 2,
        thrusting: false,
        stabilizing: false,
        integrity: 100,
        trail: [],
        scanningWaypointId: null
      },
      waypoints: [],
      flare: {
        phase: "calm",
        timer: 22,
        intensity: 0,
        surgeCount: 0,
        waveOffset: 0
      },
      mission: {
        phase: 1,
        phaseTitle: "Phase 1: Core Dynamo & First Pass",
        phaseGoal: "Keep Core Temp optimal & scan 3 Science Zones (0/300 Data)",
        scienceData: 0,
        targetData: 300,
        waypointsCompleted: 0,
        flaresSurvived: 0,
        discoveredLayers: []
      },
      selectedLayer: null,
      activePopup: null,
      seenPopups: [],
      tutorialStep: -1,
      statusBanner: "ORBITAL INSERTION NOMINAL \u2014 STEER INTO GLOWING SCIENCE ZONES",
      bannerTone: "info",
      bannerTimer: 5,
      edgeGlowPulse: 0,
      damageFlash: 0,
      scanBeamTarget: null
    };
    ensureWaypoints(state);
    return state;
  }
  function startNewMission(state, showTutorial) {
    const hs = state.highScore;
    const fresh = createInitialState(hs);
    Object.assign(state, fresh);
    state.screen = "playing";
    if (showTutorial) {
      state.tutorialStep = 0;
      state.activePopup = TUTORIAL_STEPS[0];
      state.paused = false;
    } else {
      state.tutorialStep = -1;
      state.activePopup = null;
      state.paused = false;
    }
  }
  function hitTestLayer(worldX, worldY) {
    const dist = Math.hypot(worldX, worldY);
    if (dist > GANYMEDE_RADIUS + 4) return null;
    for (const layer of LAYER_RADII) {
      if (dist >= layer.inner && dist <= layer.outer) {
        return layer.id;
      }
    }
    return "crust";
  }
  function setShieldMode(state, mode) {
    state.shieldMode = mode;
  }
  function triggerSolarFlareNow(state, cb) {
    if (state.flare.phase !== "calm") return;
    state.flare.phase = "warning";
    state.flare.timer = 4.2;
    state.flare.surgeCount += 1;
    state.statusBanner = "SOLAR FLARE SURGE INCOMING \u2014 REROUTE SHIELDS TO PROBE!";
    state.bannerTone = "alert";
    state.bannerTimer = 4.5;
    cb?.onRadioAlert();
    if (!state.seenPopups.includes("first_flare") && state.screen === "playing" && !state.activePopup) {
      state.seenPopups.push("first_flare");
      state.activePopup = CONTEXT_POPUPS.first_flare;
      cb?.onPopupOpened();
    }
  }
  function makeWaypoint(kind, existing) {
    const id = `wp_${waypointSeq++}`;
    let x = 0;
    let y = 0;
    let label = "";
    let shortLabel = "";
    let color = "#38e8ff";
    let dataReward = 95;
    let scoreReward = 250;
    let radius = 34;
    let isBonus = false;
    if (kind === "aurora_north") {
      const jitter = (Math.random() - 0.5) * 44;
      x = jitter;
      y = -172 - Math.random() * 24;
      label = "North Aurora Oval";
      shortLabel = "AURORA N";
      color = "#42ffb8";
      dataReward = 110;
      scoreReward = 300;
    } else if (kind === "aurora_south") {
      const jitter = (Math.random() - 0.5) * 44;
      x = jitter;
      y = 172 + Math.random() * 24;
      label = "South Aurora Oval";
      shortLabel = "AURORA S";
      color = "#42ffb8";
      dataReward = 110;
      scoreReward = 300;
    } else if (kind === "magnetopause") {
      const angle = Math.PI + (Math.random() - 0.5) * 1.1;
      const r = 248 + Math.random() * 24;
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      label = "Magnetopause Boundary";
      shortLabel = "MAGNETOPAUSE";
      color = "#58c4ff";
      dataReward = 120;
      scoreReward = 320;
    } else if (kind === "ocean_radar") {
      const angle = (Math.random() - 0.5) * 1.4;
      const r = 166 + Math.random() * 22;
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      label = "Subsurface Ocean Radar";
      shortLabel = "OCEAN RADAR";
      color = "#38d2ff";
      dataReward = 100;
      scoreReward = 280;
    } else {
      const angle = Math.PI + (Math.random() - 0.5) * 0.9;
      const r = 225;
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      label = "Flare Crest (2\xD7 Bonus)";
      shortLabel = "FLARE CREST";
      color = "#ffbe3d";
      dataReward = 180;
      scoreReward = 550;
      radius = 38;
      isBonus = true;
    }
    for (const other of existing) {
      if (Math.hypot(other.x - x, other.y - y) < 88) {
        const altAngle = Math.atan2(y, x) + 0.9;
        const r = Math.hypot(x, y);
        x = Math.cos(altAngle) * r;
        y = Math.sin(altAngle) * r;
      }
    }
    return {
      id,
      kind,
      label,
      shortLabel,
      x,
      y,
      radius,
      progress: 0,
      dataReward,
      scoreReward,
      color,
      isBonus
    };
  }
  function ensureWaypoints(state) {
    const nonBonus = state.waypoints.filter((w) => !w.isBonus);
    const desiredCount = state.mission.phase === 1 ? 2 : 3;
    const pool = [
      "aurora_north",
      "ocean_radar",
      "magnetopause",
      "aurora_south"
    ];
    while (nonBonus.length < desiredCount) {
      const existingKinds = new Set(state.waypoints.map((w) => w.kind));
      const available = pool.filter((k) => !existingKinds.has(k));
      const pick = available.length > 0 ? available[Math.floor(Math.random() * available.length)] : pool[Math.floor(Math.random() * pool.length)];
      const wp = makeWaypoint(pick, state.waypoints);
      state.waypoints.push(wp);
      nonBonus.push(wp);
    }
  }
  function updateMissionPhase(state, cb) {
    const m = state.mission;
    if (m.phase === 1 && m.scienceData >= 300) {
      m.phase = 2;
      m.phaseTitle = "Phase 2: Magnetosphere & Ocean Survey";
      m.targetData = 700;
      state.score += 400;
      state.statusBanner = "PHASE 2 UNLOCKED \u2014 MAP MAGNETOPAUSE & SURVIVE SOLAR FLARE!";
      state.bannerTone = "success";
      state.bannerTimer = 5;
      cb?.onPhaseComplete();
      ensureWaypoints(state);
      if (state.flare.phase === "calm" && state.flare.timer > 8) {
        state.flare.timer = 7.5;
      }
    } else if (m.phase === 2 && m.scienceData >= 700) {
      m.phase = 3;
      m.phaseTitle = "Phase 3: High-Energy Solar Storm Survey";
      m.targetData = 1150;
      state.score += 600;
      state.statusBanner = "FINAL PHASE \u2014 COMPLETE LUNAR ORBIT SURVEY (1150 DATA)!";
      state.bannerTone = "success";
      state.bannerTimer = 5;
      cb?.onPhaseComplete();
      if (state.flare.phase === "calm" && state.flare.timer > 6) {
        state.flare.timer = 5.5;
      }
    } else if (m.phase === 3 && m.scienceData >= 1150) {
      state.score += 1e3 + Math.round(state.probe.integrity * 5);
      if (state.score > state.highScore) {
        state.highScore = state.score;
      }
      state.screen = "victory";
      state.paused = false;
      cb?.onPhaseComplete();
    }
    if (m.phase === 1) {
      m.phaseGoal = `Balance Core & scan Science Zones (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
    } else if (m.phase === 2) {
      m.phaseGoal = `Survey Aurora, Ocean & Magnetopause (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
    } else {
      m.phaseGoal = `Survive Solar Storm & finish Survey (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
    }
  }
  function stepSimulation(state, dtRaw, input, cb) {
    const dt = Math.min(Math.max(dtRaw, 0), 0.05);
    if (dt <= 0) return;
    if (state.screen === "title") {
      state.time += dt;
      state.interior.tidalCyclePhase += dt * 0.25;
      state.edgeGlowPulse = (Math.sin(state.time * 2.1) + 1) * 0.5;
      const r = 205;
      const omega = 0.42;
      const theta = state.time * omega;
      state.probe.x = Math.cos(theta) * r;
      state.probe.y = Math.sin(theta) * r;
      state.probe.vx = -Math.sin(theta) * r * omega;
      state.probe.vy = Math.cos(theta) * r * omega;
      state.probe.angle = Math.atan2(state.probe.vy, state.probe.vx);
      state.probe.trail.push({ x: state.probe.x, y: state.probe.y });
      if (state.probe.trail.length > 55) state.probe.trail.shift();
      return;
    }
    if (state.screen !== "playing" || state.paused) return;
    state.time += dt;
    state.edgeGlowPulse = (Math.sin(state.time * 2.6) + 1) * 0.5;
    state.damageFlash = Math.max(0, state.damageFlash - dt * 2.2);
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    }
    const inter = state.interior;
    inter.tidalCyclePhase += dt * (state.mission.phase >= 2 ? 0.19 : 0.12);
    const jupiterDrift = Math.sin(inter.tidalCyclePhase) * 9.5;
    const flareHeat = state.flare.phase === "active" ? 11 * state.flare.intensity : 0;
    const targetTemp = Math.max(
      5,
      Math.min(
        100,
        inter.radioactiveDecay * 0.54 + inter.tidalFriction * 0.54 + jupiterDrift + flareHeat
      )
    );
    inter.coreTemp += (targetTemp - inter.coreTemp) * Math.min(1, dt * 1.25);
    if (inter.coreTemp < 40) {
      inter.status = "cold";
    } else if (inter.coreTemp > 70) {
      inter.status = "hot";
    } else {
      inter.status = "optimal";
    }
    const tempIdealDist = Math.abs(inter.coreTemp - 55);
    const targetSpin = inter.status === "cold" ? Math.max(0.12, 0.8 - (40 - inter.coreTemp) * 0.025) : inter.status === "hot" ? Math.max(0.45, 0.95 - (inter.coreTemp - 70) * 0.018) : Math.min(1, 0.88 + (15 - tempIdealDist) * 8e-3);
    inter.coreSpin += (targetSpin - inter.coreSpin) * Math.min(1, dt * 1.4);
    const coreShieldBoost = state.shieldMode === "core" ? 22 : state.shieldMode === "balanced" ? 8 : 0;
    const flareCompression = state.flare.phase === "active" ? 18 * state.flare.intensity : 0;
    const targetMag = Math.max(
      12,
      Math.min(100, inter.coreSpin * 86 + coreShieldBoost - flareCompression)
    );
    inter.magneticField += (targetMag - inter.magneticField) * Math.min(1, dt * 1.8);
    const targetAurora = Math.min(
      1,
      inter.magneticField / 100 * 0.85 + (state.flare.phase === "active" ? 0.35 : 0)
    );
    inter.auroraIntensity += (targetAurora - inter.auroraIntensity) * Math.min(1, dt * 2.2);
    if (inter.status !== "optimal") {
      inter.imbalanceTimer += dt;
      if (inter.imbalanceTimer > 3.2) {
        cb?.onCoreWarning();
        if (!state.seenPopups.includes("first_imbalance") && !state.activePopup) {
          state.seenPopups.push("first_imbalance");
          state.activePopup = CONTEXT_POPUPS.first_imbalance;
          cb?.onPopupOpened();
        }
      }
    } else {
      inter.imbalanceTimer = Math.max(0, inter.imbalanceTimer - dt * 2);
    }
    const flare = state.flare;
    flare.timer -= dt;
    if (flare.phase === "calm") {
      flare.intensity = Math.max(0, flare.intensity - dt * 1.2);
      if (flare.timer <= 0) {
        triggerSolarFlareNow(state, cb);
        if (state.paused) return;
      }
    } else if (flare.phase === "warning") {
      flare.intensity = Math.min(0.45, flare.intensity + dt * 0.25);
      if (flare.timer <= 0) {
        flare.phase = "active";
        flare.timer = 8.5;
        state.statusBanner = "SOLAR FLARE SURGE ACTIVE \u2014 COLLECT GOLD FLARE CREST FOR 2\xD7 DATA!";
        state.bannerTone = "alert";
        state.bannerTimer = 4;
        if (!state.waypoints.some((w) => w.kind === "flare_crest")) {
          const crest = makeWaypoint("flare_crest", state.waypoints);
          crest.expiresAt = state.time + 9;
          state.waypoints.push(crest);
        }
      }
    } else if (flare.phase === "active") {
      flare.intensity = Math.min(1, flare.intensity + dt * 1.8);
      flare.waveOffset = (flare.waveOffset + dt * 260) % 900;
      if (flare.timer <= 0) {
        flare.phase = "calm";
        flare.timer = state.mission.phase === 3 ? 16 : 23;
        state.mission.flaresSurvived += 1;
        state.score += 180;
        state.waypoints = state.waypoints.filter((w) => !w.isBonus);
        state.statusBanner = "SOLAR FLARE PASSED \u2014 MAGNETOSPHERE STABILIZING (+180 SCORE)";
        state.bannerTone = "success";
        state.bannerTimer = 3.8;
      }
    }
    const probe = state.probe;
    const dist = Math.max(1, Math.hypot(probe.x, probe.y));
    const nx = probe.x / dist;
    const ny = probe.y / dist;
    const gravAccel = GRAVITY_MU / (dist * dist);
    let ax = -nx * gravAccel;
    let ay = -ny * gravAccel;
    const thrustPower = 195;
    let thrustX = 0;
    let thrustY = 0;
    if (input.left) thrustX -= 1;
    if (input.right) thrustX += 1;
    if (input.up) thrustY -= 1;
    if (input.down) thrustY += 1;
    if (input.pointerActive && input.pointerTarget) {
      const dx = input.pointerTarget.x - probe.x;
      const dy = input.pointerTarget.y - probe.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) {
        thrustX = dx / d;
        thrustY = dy / d;
      }
    }
    const thrustMag = Math.hypot(thrustX, thrustY);
    if (thrustMag > 0.01) {
      ax += thrustX / thrustMag * thrustPower;
      ay += thrustY / thrustMag * thrustPower;
      probe.thrusting = true;
      cb?.onThruster();
    } else {
      probe.thrusting = false;
    }
    probe.stabilizing = input.stabilize;
    if (input.stabilize) {
      const targetSpeed = Math.sqrt(GRAVITY_MU / Math.max(ORBIT_MIN_R + 12, dist));
      const cross = probe.x * probe.vy - probe.y * probe.vx;
      const dir = cross >= 0 ? 1 : -1;
      const tx = -ny * dir;
      const ty = nx * dir;
      const desiredVx = tx * targetSpeed;
      const desiredVy = ty * targetSpeed;
      probe.vx += (desiredVx - probe.vx) * Math.min(1, dt * 4.5);
      probe.vy += (desiredVy - probe.vy) * Math.min(1, dt * 4.5);
    }
    probe.vx += ax * dt;
    probe.vy += ay * dt;
    const maxSpeed = 235;
    const speed = Math.hypot(probe.vx, probe.vy);
    if (speed > maxSpeed) {
      probe.vx = probe.vx / speed * maxSpeed;
      probe.vy = probe.vy / speed * maxSpeed;
    }
    probe.x += probe.vx * dt;
    probe.y += probe.vy * dt;
    const newDist = Math.hypot(probe.x, probe.y);
    if (newDist < ORBIT_MIN_R) {
      const ux = probe.x / Math.max(1, newDist);
      const uy = probe.y / Math.max(1, newDist);
      probe.x = ux * ORBIT_MIN_R;
      probe.y = uy * ORBIT_MIN_R;
      const vRad = probe.vx * ux + probe.vy * uy;
      if (vRad < 0) {
        probe.vx -= 1.5 * vRad * ux;
        probe.vy -= 1.5 * vRad * uy;
      }
      probe.integrity = Math.max(0, probe.integrity - 8 * dt * 6);
      state.damageFlash = 0.6;
      state.statusBanner = "LOW ALTITUDE WARNING \u2014 THRUST OUTWARD OR STABILIZE ORBIT!";
      state.bannerTone = "warn";
      state.bannerTimer = 2;
    } else if (newDist > ORBIT_MAX_R) {
      const ux = probe.x / newDist;
      const uy = probe.y / newDist;
      probe.x = ux * ORBIT_MAX_R;
      probe.y = uy * ORBIT_MAX_R;
      const vRad = probe.vx * ux + probe.vy * uy;
      if (vRad > 0) {
        probe.vx -= 1.2 * vRad * ux;
        probe.vy -= 1.2 * vRad * uy;
      }
    }
    if (Math.hypot(probe.vx, probe.vy) > 4) {
      probe.angle = Math.atan2(probe.vy, probe.vx);
    }
    const lastTrail = probe.trail[probe.trail.length - 1];
    if (!lastTrail || Math.hypot(probe.x - lastTrail.x, probe.y - lastTrail.y) > 7) {
      probe.trail.push({ x: probe.x, y: probe.y });
      if (probe.trail.length > 64) probe.trail.shift();
    }
    let damageRate = 0;
    if (flare.phase === "active") {
      const magnetopauseR = 165 + inter.magneticField / 100 * 115;
      const outsideBubble = newDist > magnetopauseR;
      if (state.shieldMode === "probe") {
        damageRate += outsideBubble ? 1.5 : 0;
      } else if (state.shieldMode === "balanced") {
        damageRate += outsideBubble ? 9 : 4.2;
      } else {
        damageRate += outsideBubble ? 11.5 : 5.5;
      }
    }
    if (inter.status === "hot" && newDist < 180) {
      damageRate += 3;
    }
    if (inter.magneticField < 28) {
      damageRate += 2.2;
    }
    if (damageRate > 0) {
      probe.integrity = Math.max(0, probe.integrity - damageRate * dt);
      if (damageRate >= 4) {
        state.damageFlash = Math.max(state.damageFlash, 0.35);
      }
    } else if (flare.phase === "calm" && inter.status === "optimal") {
      probe.integrity = Math.min(100, probe.integrity + 2.4 * dt);
    }
    if (probe.integrity <= 0) {
      if (state.score > state.highScore) {
        state.highScore = state.score;
      }
      state.screen = "gameover";
      return;
    }
    probe.scanningWaypointId = null;
    state.scanBeamTarget = null;
    const completedIds = [];
    for (const wp of state.waypoints) {
      if (wp.expiresAt && state.time > wp.expiresAt) {
        completedIds.push(wp.id);
        continue;
      }
      const d = Math.hypot(probe.x - wp.x, probe.y - wp.y);
      if (d <= wp.radius + 18) {
        probe.scanningWaypointId = wp.id;
        const scanRate = 0.48 + inter.magneticField / 100 * 0.22;
        wp.progress = Math.min(1, wp.progress + scanRate * dt);
        state.scanBeamTarget = { x: wp.x, y: wp.y };
        cb?.onDataPing(wp.progress);
        if (wp.progress >= 1) {
          completedIds.push(wp.id);
          const optimalBonus = inter.status === "optimal" ? 1.15 : 0.85;
          const gainedData = Math.round(wp.dataReward * optimalBonus);
          const gainedScore = Math.round(wp.scoreReward * optimalBonus);
          state.mission.scienceData += gainedData;
          state.mission.waypointsCompleted += 1;
          state.score += gainedScore;
          if (state.score > state.highScore) {
            state.highScore = state.score;
          }
          state.statusBanner = `${wp.label.toUpperCase()} SCANNED! +${gainedData} DATA \u2022 +${gainedScore} PTS`;
          state.bannerTone = "success";
          state.bannerTimer = 3.2;
          cb?.onWaypointComplete();
          if ((wp.kind === "aurora_north" || wp.kind === "aurora_south") && !state.seenPopups.includes("first_aurora") && !state.activePopup) {
            state.seenPopups.push("first_aurora");
            state.activePopup = CONTEXT_POPUPS.first_aurora;
            cb?.onPopupOpened();
          } else if (!state.seenPopups.includes("first_waypoint") && !state.activePopup) {
            state.seenPopups.push("first_waypoint");
            state.activePopup = CONTEXT_POPUPS.first_waypoint;
            cb?.onPopupOpened();
          }
          updateMissionPhase(state, cb);
        }
        break;
      } else if (wp.progress > 0) {
        wp.progress = Math.max(0, wp.progress - 0.14 * dt);
      }
    }
    if (completedIds.length > 0) {
      state.waypoints = state.waypoints.filter((w) => !completedIds.includes(w.id));
      ensureWaypoints(state);
    }
  }

  // src/render/canvasRenderer.ts
  var CanvasRenderer = class {
    canvas;
    ctx;
    stars = [];
    flareParticles = [];
    probeImg;
    probeReady = false;
    view = {
      width: 1280,
      height: 720,
      centerX: 640,
      centerY: 360,
      scale: 1
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      for (let i = 0; i < 150; i++) {
        this.stars.push({
          x: Math.sin(i * 12.9898) * 43758.5453 % 1,
          y: Math.sin(i * 78.233) * 43758.5453 % 1,
          size: 0.7 + i % 5 * 0.35,
          twinklePhase: i * 1.37,
          twinkleSpeed: 1.2 + i % 4 * 0.55,
          brightness: 0.35 + i % 7 * 0.09
        });
      }
      for (const s of this.stars) {
        s.x = Math.abs(s.x);
        s.y = Math.abs(s.y);
      }
      for (let i = 0; i < 65; i++) {
        this.flareParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: 0.35 + Math.random() * 0.5,
          vy: (Math.random() - 0.5) * 0.06,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.4 + Math.random() * 0.6,
          hue: 25 + Math.random() * 40
        });
      }
      this.probeImg = new Image();
      this.probeImg.onload = () => {
        this.probeReady = true;
      };
      this.probeImg.src = "assets/sprites/juice_probe.png";
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(320, Math.floor(rect.width || window.innerWidth));
      const cssH = Math.max(320, Math.floor(rect.height || window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isPortrait = cssH > cssW * 1.05;
      const isCompact = cssW < 760 || cssH < 520;
      const availW = cssW * (isPortrait ? 0.94 : 0.88);
      const availH = cssH * (isPortrait ? 0.6 : isCompact ? 0.72 : 0.78);
      const minDim = Math.min(availW, availH);
      const scale = Math.max(0.42, Math.min(1.25, minDim / 650));
      const centerX = cssW * (isPortrait ? 0.52 : 0.53);
      const centerY = cssH * (isPortrait ? 0.45 : isCompact ? 0.48 : 0.49);
      this.view = { width: cssW, height: cssH, centerX, centerY, scale };
    }
    screenToWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - this.view.centerX) / this.view.scale,
        y: (sy - this.view.centerY) / this.view.scale
      };
    }
    render(state, dt) {
      const { ctx } = this;
      const { width, height, centerX, centerY, scale } = this.view;
      const bgGrad = ctx.createRadialGradient(
        centerX * 0.4,
        centerY * 0.7,
        40,
        centerX,
        centerY,
        Math.max(width, height) * 0.95
      );
      bgGrad.addColorStop(0, "#0a1428");
      bgGrad.addColorStop(0.5, "#060c1a");
      bgGrad.addColorStop(1, "#02050c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      this.drawStars(state.time);
      this.drawJupiterAndField(state);
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(scale, scale);
      this.drawGanymedeMagnetosphere(state);
      this.drawOrbitGuides(state);
      this.drawGanymedeBody(state);
      this.drawMiniAuroras(state);
      if (state.screen !== "title") {
        this.drawWaypoints(state);
      }
      this.drawProbe(state);
      ctx.restore();
      this.drawSolarFlareOverlay(state, dt);
    }
    drawStars(time) {
      const { ctx } = this;
      const { width, height } = this.view;
      for (const s of this.stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.brightness * twinkle;
        ctx.fillStyle = `rgba(210, 232, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawJupiterAndField(state) {
      const { ctx } = this;
      const { width, height, centerX, centerY } = this.view;
      const jupR = Math.max(height * 0.72, 340);
      const jupX = -jupR * 0.84;
      const jupY = height * 0.5;
      ctx.save();
      const flareBoost = state.flare.intensity;
      const lineCount = 7;
      for (let i = 0; i < lineCount; i++) {
        const t = i / (lineCount - 1) * 2 - 1;
        const spreadY = height * 0.48 * t;
        const pulse = 0.1 + 0.05 * Math.sin(state.time * 1.8 + i * 0.9) + flareBoost * 0.22;
        ctx.strokeStyle = flareBoost > 0.2 ? `rgba(255, 130, 210, ${pulse.toFixed(3)})` : `rgba(148, 118, 255, ${pulse.toFixed(3)})`;
        ctx.lineWidth = 1.2 + flareBoost * 1.1;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -state.time * (22 + flareBoost * 90);
        ctx.beginPath();
        ctx.moveTo(jupX + jupR * 0.88, jupY + spreadY * 0.45);
        ctx.bezierCurveTo(
          width * 0.26,
          jupY + spreadY * 1.15,
          centerX + width * 0.22,
          centerY + spreadY * 0.95,
          width + 30,
          centerY + spreadY * 0.75
        );
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      const haloGrad = ctx.createRadialGradient(jupX, jupY, jupR * 0.92, jupX, jupY, jupR * 1.22);
      haloGrad.addColorStop(
        0,
        flareBoost > 0.25 ? "rgba(255, 145, 95, 0.34)" : "rgba(235, 168, 108, 0.22)"
      );
      haloGrad.addColorStop(1, "rgba(235, 168, 108, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(jupX, jupY, jupR * 1.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(jupX, jupY, jupR, 0, Math.PI * 2);
      ctx.clip();
      const baseGrad = ctx.createLinearGradient(jupX, jupY - jupR, jupX + jupR, jupY + jupR);
      baseGrad.addColorStop(0, "#6a4635");
      baseGrad.addColorStop(0.3, "#c89b72");
      baseGrad.addColorStop(0.55, "#a86949");
      baseGrad.addColorStop(0.8, "#d9b58e");
      baseGrad.addColorStop(1, "#4c3227");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(jupX - jupR, jupY - jupR, jupR * 2, jupR * 2);
      const bands = [
        { y: -0.52, h: 0.11, col: "rgba(130, 74, 48, 0.55)" },
        { y: -0.3, h: 0.14, col: "rgba(232, 198, 160, 0.45)" },
        { y: -0.06, h: 0.12, col: "rgba(164, 86, 52, 0.58)" },
        { y: 0.16, h: 0.15, col: "rgba(220, 182, 142, 0.4)" },
        { y: 0.39, h: 0.12, col: "rgba(116, 68, 46, 0.52)" }
      ];
      for (const b of bands) {
        ctx.fillStyle = b.col;
        ctx.fillRect(jupX, jupY + b.y * jupR, jupR * 1.05, b.h * jupR);
      }
      const rimGrad = ctx.createRadialGradient(jupX - jupR * 0.08, jupY, jupR * 0.85, jupX, jupY, jupR);
      rimGrad.addColorStop(0, "rgba(0,0,0,0)");
      rimGrad.addColorStop(0.92, "rgba(255, 224, 180, 0.18)");
      rimGrad.addColorStop(1, "rgba(255, 210, 160, 0.55)");
      ctx.fillStyle = rimGrad;
      ctx.fillRect(jupX - jupR, jupY - jupR, jupR * 2, jupR * 2);
      ctx.restore();
      if (width > 640) {
        ctx.save();
        ctx.font = '600 11px "Space Mono", monospace';
        ctx.fillStyle = "rgba(240, 198, 152, 0.62)";
        ctx.fillText("JUPITER", 12, height * 0.5 + 4);
        ctx.restore();
      }
    }
    drawGanymedeMagnetosphere(state) {
      const { ctx } = this;
      const fieldFrac = state.interior.magneticField / 100;
      const bubbleR = 165 + fieldFrac * 115;
      const pulse = 0.88 + 0.12 * Math.sin(state.time * 2.8);
      const coreBoost = state.shieldMode === "core" ? 1.2 : 1;
      const magGrad = ctx.createRadialGradient(0, 0, GANYMEDE_RADIUS * 1.02, 0, 0, bubbleR);
      magGrad.addColorStop(0, `rgba(40, 225, 255, ${(0.05 * fieldFrac).toFixed(3)})`);
      magGrad.addColorStop(0.75, `rgba(38, 210, 255, ${(0.08 * fieldFrac * coreBoost).toFixed(3)})`);
      magGrad.addColorStop(
        0.95,
        `rgba(72, 245, 225, ${(0.24 * fieldFrac * pulse * coreBoost).toFixed(3)})`
      );
      magGrad.addColorStop(1, "rgba(72, 245, 225, 0)");
      ctx.fillStyle = magGrad;
      ctx.beginPath();
      ctx.arc(0, 0, bubbleR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      const compress = 1 - state.flare.intensity * 0.14;
      ctx.strokeStyle = state.shieldMode === "core" ? `rgba(80, 255, 215, ${(0.45 + 0.3 * pulse).toFixed(3)})` : `rgba(74, 226, 255, ${(0.25 + 0.25 * fieldFrac * pulse).toFixed(3)})`;
      ctx.lineWidth = state.shieldMode === "core" ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.ellipse(8 * state.flare.intensity, 0, bubbleR * compress, bubbleR, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = state.flare.phase === "active" ? `rgba(255, 190, 95, ${(0.5 + 0.35 * pulse).toFixed(3)})` : `rgba(115, 245, 255, ${(0.28 + 0.28 * fieldFrac).toFixed(3)})`;
      ctx.lineWidth = state.flare.phase === "active" ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(8 * state.flare.intensity, 0, bubbleR * compress + 3, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
      const loops = [0.56, 0.78, 0.96];
      for (const side of [-1, 1]) {
        loops.forEach((factor, idx) => {
          const reach = (GANYMEDE_RADIUS + (bubbleR - GANYMEDE_RADIUS) * factor) * side;
          const alpha = (0.16 + 0.22 * fieldFrac) * (1 - idx * 0.16) * pulse;
          ctx.strokeStyle = `rgba(68, 240, 232, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -GANYMEDE_RADIUS * 0.9);
          ctx.bezierCurveTo(
            reach * 1.18,
            -GANYMEDE_RADIUS * 1.25,
            reach * 1.18,
            GANYMEDE_RADIUS * 1.25,
            0,
            GANYMEDE_RADIUS * 0.9
          );
          ctx.stroke();
        });
      }
      ctx.restore();
    }
    drawOrbitGuides(state) {
      const { ctx } = this;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 195, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      for (const r of [165, 225, 285]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      if (state.interior.magneticField > 35 && state.screen !== "title") {
        const bubbleR = 165 + state.interior.magneticField / 100 * 115;
        ctx.save();
        ctx.font = '600 10px "Space Mono", monospace';
        ctx.fillStyle = "rgba(102, 236, 255, 0.62)";
        ctx.textAlign = "center";
        ctx.fillText("MAGNETOPAUSE", 0, bubbleR + 14);
        ctx.restore();
      }
    }
    drawGanymedeBody(state) {
      const { ctx } = this;
      const R = GANYMEDE_RADIUS;
      const inter = state.interior;
      ctx.save();
      const atm = ctx.createRadialGradient(0, 0, R * 0.94, 0, 0, R * 1.12);
      atm.addColorStop(0, "rgba(140, 220, 255, 0.28)");
      atm.addColorStop(1, "rgba(140, 220, 255, 0)");
      ctx.fillStyle = atm;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.clip();
      const surfGrad = ctx.createRadialGradient(-R * 0.35, -R * 0.25, 10, 0, 0, R * 1.1);
      surfGrad.addColorStop(0, "#d8ecfa");
      surfGrad.addColorStop(0.55, "#9ab5cc");
      surfGrad.addColorStop(1, "#586d82");
      ctx.fillStyle = surfGrad;
      ctx.fillRect(-R, -R, R, R * 2);
      ctx.fillStyle = "rgba(72, 86, 104, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-52, -40, 36, 26, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-48, 48, 32, 22, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(230, 246, 255, 0.42)";
      ctx.lineWidth = 1.5;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-R, i * 18 - 10);
        ctx.quadraticCurveTo(-R * 0.45, i * 16 + 8, 2, i * 19 - 4);
        ctx.stroke();
      }
      const craters = [
        { x: -64, y: -12, r: 9 },
        { x: -34, y: -62, r: 6 },
        { x: -72, y: 34, r: 7 },
        { x: -28, y: 24, r: 5 }
      ];
      for (const c of craters) {
        ctx.strokeStyle = "rgba(235, 248, 255, 0.65)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(92, 112, 134, 0.35)";
        ctx.fill();
      }
      if (inter.status === "hot") {
        const heatAlpha = Math.min(0.6, (inter.coreTemp - 70) / 30);
        ctx.strokeStyle = `rgba(255, 110, 48, ${heatAlpha.toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-88, -14);
        ctx.lineTo(-42, 4);
        ctx.lineTo(-14, -8);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.clip();
      const layerStyles = {
        crust: "#cbe7fa",
        ocean: "#1b9ce5",
        ice_hp: "#4159a8",
        mantle: "#7e5f4f",
        core: inter.status === "cold" ? "#6a7c9c" : inter.status === "hot" ? "#ff5a26" : "#ff9e2c"
      };
      for (let i = LAYER_RADII.length - 1; i >= 0; i--) {
        const layer = LAYER_RADII[i];
        ctx.beginPath();
        ctx.arc(0, 0, layer.outer, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fillStyle = layerStyles[layer.id];
        ctx.fill();
        if (layer.id === "ice_hp") {
          ctx.strokeStyle = "rgba(170, 198, 255, 0.35)";
          ctx.lineWidth = 1;
          for (const rSub of [73, 81]) {
            ctx.beginPath();
            ctx.arc(0, 0, rSub, -Math.PI * 0.5, Math.PI * 0.5);
            ctx.stroke();
          }
        }
        if (layer.id === "ocean") {
          ctx.strokeStyle = "rgba(130, 236, 255, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 94.5 + Math.sin(state.time * 3) * 1.2, -Math.PI * 0.48, Math.PI * 0.48);
          ctx.stroke();
        }
        ctx.strokeStyle = state.selectedLayer === layer.id ? "#ffffff" : "rgba(12, 24, 44, 0.48)";
        ctx.lineWidth = state.selectedLayer === layer.id ? 2.5 : 1;
        ctx.beginPath();
        ctx.arc(0, 0, layer.outer, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }
      const coreR = 34;
      const coreGlow = ctx.createRadialGradient(4, 0, 4, 0, 0, coreR);
      if (inter.status === "cold") {
        coreGlow.addColorStop(0, "#9db2d1");
        coreGlow.addColorStop(1, "#4c5c78");
      } else if (inter.status === "hot") {
        coreGlow.addColorStop(0, "#fff2b0");
        coreGlow.addColorStop(0.55, "#ff6d24");
        coreGlow.addColorStop(1, "#b82510");
      } else {
        coreGlow.addColorStop(0, "#fff0a8");
        coreGlow.addColorStop(0.55, "#ff9a2e");
        coreGlow.addColorStop(1, "#c85016");
      }
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      const spinAngle = state.time * (0.6 + inter.coreSpin * 2.8);
      ctx.strokeStyle = "rgba(255, 246, 200, 0.65)";
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 3; k++) {
        const a = spinAngle + k * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(0, 0, 14 + k * 6, a, a + 0.9);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(190, 236, 255, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -R);
      ctx.lineTo(0, R);
      ctx.stroke();
      ctx.strokeStyle = "rgba(170, 232, 255, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      if (state.selectedLayer) {
        const sel = LAYER_RADII.find((l) => l.id === state.selectedLayer);
        if (sel) {
          const midR = (sel.inner + sel.outer) / 2;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = Math.max(2, sel.outer - sel.inner - 2);
          ctx.globalAlpha = 0.22 + 0.14 * Math.sin(state.time * 5);
          ctx.beginPath();
          ctx.arc(0, 0, midR, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    }
    drawMiniAuroras(state) {
      const intensity = state.interior.auroraIntensity;
      if (intensity < 0.08) return;
      const { ctx } = this;
      const R = GANYMEDE_RADIUS;
      for (const pole of [-1, 1]) {
        const baseY = pole * (R + 4);
        ctx.save();
        const halo = ctx.createRadialGradient(0, baseY, 4, 0, baseY, 54);
        halo.addColorStop(0, `rgba(64, 255, 198, ${(intensity * 0.42).toFixed(3)})`);
        halo.addColorStop(0.55, `rgba(92, 210, 255, ${(intensity * 0.18).toFixed(3)})`);
        halo.addColorStop(1, "rgba(120, 140, 255, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.ellipse(0, baseY, 56, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 3; i++) {
          const wave = Math.sin(state.time * 3.4 + i * 1.4 + pole) * 4;
          const arcW = 38 + i * 12;
          const arcH = 12 + i * 5;
          const alpha = Math.min(1, intensity * (0.85 - i * 0.18));
          const grad = ctx.createLinearGradient(-arcW, baseY, arcW, baseY);
          grad.addColorStop(0, "rgba(56, 255, 198, 0)");
          grad.addColorStop(0.25, `rgba(52, 255, 185, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(126, 236, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.75, `rgba(186, 134, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(1, "rgba(186, 134, 255, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3.8 - i * 0.7;
          ctx.beginPath();
          ctx.ellipse(
            wave * 0.4,
            baseY + pole * (i * 4.5),
            arcW,
            arcH,
            0,
            pole < 0 ? Math.PI * 0.08 : Math.PI * 1.08,
            pole < 0 ? Math.PI * 0.92 : Math.PI * 1.92
          );
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawWaypoints(state) {
      const { ctx } = this;
      for (const wp of state.waypoints) {
        const pulse = 0.85 + 0.15 * Math.sin(state.time * 4.2 + wp.x);
        const isScanning = state.probe.scanningWaypointId === wp.id;
        ctx.save();
        ctx.translate(wp.x, wp.y);
        const fillGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, wp.radius);
        fillGrad.addColorStop(0, isScanning ? "rgba(90, 255, 225, 0.32)" : "rgba(60, 220, 255, 0.14)");
        fillGrad.addColorStop(1, "rgba(60, 220, 255, 0)");
        ctx.fillStyle = fillGrad;
        ctx.beginPath();
        ctx.arc(0, 0, wp.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.rotate(state.time * (wp.isBonus ? 1.4 : 0.6));
        ctx.strokeStyle = wp.color;
        ctx.globalAlpha = isScanning ? 0.95 : 0.65 * pulse;
        ctx.lineWidth = isScanning ? 2.4 : 1.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, wp.radius * (isScanning ? 1.05 : 1), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        if (wp.progress > 0.01) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, wp.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * wp.progress);
          ctx.stroke();
        }
        ctx.fillStyle = wp.color;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 5);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.font = '700 10px "Space Mono", monospace';
        const txt = wp.progress > 0.02 ? `${wp.shortLabel} ${Math.round(wp.progress * 100)}%` : wp.shortLabel;
        const tw = ctx.measureText(txt).width + 12;
        ctx.fillStyle = "rgba(5, 14, 30, 0.82)";
        ctx.strokeStyle = wp.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-tw / 2, wp.radius + 8, tw, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#eaf6ff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, 0, wp.radius + 17);
        ctx.restore();
      }
      if (state.scanBeamTarget) {
        const p = state.probe;
        ctx.save();
        const grad = ctx.createLinearGradient(p.x, p.y, 0, 0);
        grad.addColorStop(0, "rgba(82, 255, 224, 0.72)");
        grad.addColorStop(1, "rgba(82, 255, 224, 0.08)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -state.time * 45;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(state.scanBeamTarget.x * 0.45, state.scanBeamTarget.y * 0.45);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
    drawProbe(state) {
      const { ctx } = this;
      const p = state.probe;
      if (p.trail.length > 2) {
        ctx.save();
        for (let i = 1; i < p.trail.length; i++) {
          const alpha = i / p.trail.length * 0.48;
          ctx.strokeStyle = `rgba(98, 226, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2 + i / p.trail.length * 1.4;
          ctx.beginPath();
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.stabilizing) {
        ctx.strokeStyle = "rgba(95, 255, 200, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 28 + Math.sin(state.time * 12) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (state.shieldMode === "probe") {
        const shGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 31);
        shGrad.addColorStop(0, "rgba(72, 232, 255, 0.04)");
        shGrad.addColorStop(0.8, "rgba(72, 232, 255, 0.25)");
        shGrad.addColorStop(1, "rgba(130, 250, 255, 0.7)");
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 31, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 248, 255, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.rotate(p.angle);
      if (p.thrusting) {
        const flameLen = 16 + Math.sin(state.time * 42) * 5;
        const grad = ctx.createLinearGradient(-12, 0, -12 - flameLen, 0);
        grad.addColorStop(0, "rgba(160, 250, 255, 0.95)");
        grad.addColorStop(0.5, "rgba(56, 195, 255, 0.65)");
        grad.addColorStop(1, "rgba(56, 195, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-11, -5);
        ctx.lineTo(-12 - flameLen, 0);
        ctx.lineTo(-11, 5);
        ctx.closePath();
        ctx.fill();
      }
      if (this.probeReady) {
        const sz = 46;
        ctx.drawImage(this.probeImg, -sz / 2, -sz / 2, sz, sz);
      } else {
        ctx.fillStyle = "#e8b94f";
        ctx.fillRect(-8, -6, 16, 12);
        ctx.fillStyle = "#3876c4";
        ctx.fillRect(-4, -22, 8, 16);
        ctx.fillRect(-4, 6, 8, 16);
        ctx.strokeStyle = "#d8eefc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSolarFlareOverlay(state, dt) {
      const { ctx } = this;
      const { width, height } = this.view;
      const flare = state.flare;
      if (flare.intensity > 0.05) {
        ctx.save();
        const speedMult = flare.phase === "active" ? 1.8 : 0.7;
        for (const fp of this.flareParticles) {
          if (!state.paused) {
            fp.x = (fp.x + fp.vx * speedMult * dt) % 1.05;
            fp.y = (fp.y + fp.vy * dt + 1) % 1;
          }
          const px = fp.x * width;
          const py = fp.y * height;
          const streak = 14 + flare.intensity * 26;
          ctx.strokeStyle = `hsla(${fp.hue}, 96%, 68%, ${(fp.alpha * flare.intensity * 0.72).toFixed(3)})`;
          ctx.lineWidth = fp.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(px - streak, py);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (flare.phase !== "calm" || state.damageFlash > 0.05) {
        const pulse = 0.45 + 0.55 * Math.sin(state.time * 7.5);
        const edgeAlpha = state.damageFlash > 0.05 ? state.damageFlash * 0.45 : (flare.phase === "active" ? 0.34 : 0.24) * pulse;
        const edgeColor = state.damageFlash > 0.05 ? `rgba(255, 72, 72, ${edgeAlpha.toFixed(3)})` : `rgba(255, 164, 58, ${edgeAlpha.toFixed(3)})`;
        const borderW = 36;
        ctx.save();
        const lg = ctx.createLinearGradient(0, 0, borderW, 0);
        lg.addColorStop(0, edgeColor);
        lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, borderW, height);
        const rg = ctx.createLinearGradient(width, 0, width - borderW, 0);
        rg.addColorStop(0, edgeColor);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(width - borderW, 0, borderW, height);
        const tg = ctx.createLinearGradient(0, 0, 0, borderW);
        tg.addColorStop(0, edgeColor);
        tg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = tg;
        ctx.fillRect(0, 0, width, borderW);
        const bg = ctx.createLinearGradient(0, height, 0, height - borderW);
        bg.addColorStop(0, edgeColor);
        bg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bg;
        ctx.fillRect(0, height - borderW, width, borderW);
        ctx.restore();
      }
    }
  };

  // src/ui/hudManager.ts
  var HudManager = class {
    cb;
    glossaryOpen = false;
    lastPopupId = null;
    lastScreen = "";
    lastLayer = null;
    isCoarsePointer = false;
    // Cached DOM references
    titleOverlay;
    hudRoot;
    endOverlay;
    popupOverlay;
    glossaryOverlay;
    layerCard;
    phaseBadge;
    phaseGoalEl;
    dataBarFill;
    dataText;
    scoreText;
    integrityVal;
    integrityBar;
    magVal;
    magBar;
    statusBanner;
    controlsHint;
    decaySlider;
    decayVal;
    tidalSlider;
    tidalVal;
    coreTempMarker;
    coreTempVal;
    coreStatusPill;
    shieldBtns;
    shieldDock;
    stabilizeBtn;
    muteBtn;
    popupBadge;
    popupTitle;
    popupBody;
    popupNote;
    popupNextBtn;
    popupSkipBtn;
    layerName;
    layerDepth;
    layerSummary;
    layerFact;
    layerSwatch;
    endTitle;
    endSubtitle;
    endStats;
    constructor(cb) {
      this.cb = cb;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const el = (id) => {
        const node = document.getElementById(id);
        if (!node) throw new Error(`Missing DOM element #${id}`);
        return node;
      };
      this.titleOverlay = el("title-overlay");
      this.hudRoot = el("hud-root");
      this.endOverlay = el("end-overlay");
      this.popupOverlay = el("popup-overlay");
      this.glossaryOverlay = el("glossary-overlay");
      this.layerCard = el("layer-card");
      this.phaseBadge = el("hud-phase-badge");
      this.phaseGoalEl = el("hud-phase-goal");
      this.dataBarFill = el("hud-data-fill");
      this.dataText = el("hud-data-text");
      this.scoreText = el("hud-score-text");
      this.integrityVal = el("hud-integrity-val");
      this.integrityBar = el("hud-integrity-bar");
      this.magVal = el("hud-mag-val");
      this.magBar = el("hud-mag-bar");
      this.statusBanner = el("hud-banner");
      this.controlsHint = el("hud-controls-hint");
      this.decaySlider = el("slider-decay");
      this.decayVal = el("val-decay");
      this.tidalSlider = el("slider-tidal");
      this.tidalVal = el("val-tidal");
      this.coreTempMarker = el("core-temp-marker");
      this.coreTempVal = el("core-temp-val");
      this.coreStatusPill = el("core-status-pill");
      this.shieldBtns = {
        balanced: el("shield-balanced"),
        probe: el("shield-probe"),
        core: el("shield-core")
      };
      this.shieldDock = el("shield-dock");
      this.stabilizeBtn = el("btn-stabilize");
      this.muteBtn = el("btn-mute");
      this.popupBadge = el("popup-badge");
      this.popupTitle = el("popup-title");
      this.popupBody = el("popup-body");
      this.popupNote = el("popup-note");
      this.popupNextBtn = el("btn-popup-next");
      this.popupSkipBtn = el("btn-popup-skip");
      this.layerName = el("layer-name");
      this.layerDepth = el("layer-depth");
      this.layerSummary = el("layer-summary");
      this.layerFact = el("layer-fact");
      this.layerSwatch = el("layer-swatch");
      this.endTitle = el("end-title");
      this.endSubtitle = el("end-subtitle");
      this.endStats = el("end-stats");
      this.populateGlossary();
      this.bindEvents();
      this.updateControlsHint();
    }
    populateGlossary() {
      const list = document.getElementById("glossary-list");
      if (!list) return;
      list.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${item.term}</span>
          <span class="glossary-cat cat-${item.category.toLowerCase().replace(/\s+/g, "-")}">${item.category}</span>
        </div>
        <p class="glossary-def">${item.definition}</p>
      `;
        list.appendChild(card);
      }
    }
    updateControlsHint() {
      if (this.isCoarsePointer) {
        this.controlsHint.textContent = "Drag space to steer \u2022 Tap Ganymede layers to inspect";
      } else {
        this.controlsHint.textContent = "WASD / Arrows or Drag to steer \u2022 SPACE: Stabilize \u2022 Click layers to inspect";
      }
    }
    bindEvents() {
      document.getElementById("btn-launch")?.addEventListener("click", () => {
        this.cb.onStartMission();
      });
      document.getElementById("btn-title-glossary")?.addEventListener("click", () => {
        this.setGlossaryOpen(true);
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.setGlossaryOpen(true);
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.setGlossaryOpen(false);
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.cb.onOpenTutorial();
      });
      document.getElementById("btn-retry")?.addEventListener("click", () => {
        this.cb.onRetryMission();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.syncMuteIcon(muted);
      });
      this.decaySlider.addEventListener("input", () => {
        const v = Number(this.decaySlider.value);
        this.cb.onDecayChange(v);
      });
      this.tidalSlider.addEventListener("input", () => {
        const v = Number(this.tidalSlider.value);
        this.cb.onTidalChange(v);
      });
      ["balanced", "probe", "core"].forEach((mode) => {
        this.shieldBtns[mode].addEventListener("click", () => {
          this.cb.onShieldChange(mode);
        });
      });
      const startStab = (e) => {
        e.preventDefault();
        this.cb.onStabilizeStart();
        this.stabilizeBtn.classList.add("active");
      };
      const endStab = () => {
        this.cb.onStabilizeEnd();
        this.stabilizeBtn.classList.remove("active");
      };
      this.stabilizeBtn.addEventListener("pointerdown", startStab);
      window.addEventListener("pointerup", endStab);
      window.addEventListener("pointercancel", endStab);
      this.popupNextBtn.addEventListener("click", () => {
        this.cb.onPopupNext();
      });
      this.popupSkipBtn.addEventListener("click", () => {
        this.cb.onPopupSkip();
      });
      document.getElementById("btn-layer-close")?.addEventListener("click", () => {
        this.cb.onCloseLayerInspector();
      });
    }
    setGlossaryOpen(open) {
      this.glossaryOpen = open;
      this.glossaryOverlay.classList.toggle("hidden", !open);
      if (this.lastScreen === "playing") {
        this.hudRoot.classList.toggle("hidden", open);
      }
      this.cb.onGlossaryToggle(open);
    }
    isGlossaryOpen() {
      return this.glossaryOpen;
    }
    syncMuteIcon(muted) {
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.classList.toggle("muted", muted);
    }
    sync(state) {
      if (state.screen !== this.lastScreen) {
        this.lastScreen = state.screen;
        this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
        const isEnd = state.screen === "victory" || state.screen === "gameover";
        this.hudRoot.classList.toggle("hidden", state.screen === "title" || isEnd || this.glossaryOpen);
        this.endOverlay.classList.toggle("hidden", !isEnd);
        if (isEnd) {
          if (state.screen === "victory") {
            this.endTitle.textContent = "ORBITAL SURVEY COMPLETE!";
            this.endTitle.className = "end-title victory";
            this.endSubtitle.textContent = "You balanced Ganymede\u2019s molten-iron dynamo, mapped its hidden subsurface ocean, and guided the JUICE orbiter safely through Jupiter\u2019s magnetic storms!";
          } else {
            this.endTitle.textContent = "PROBE HULL COMPROMISED";
            this.endTitle.className = "end-title gameover";
            this.endSubtitle.textContent = 'Intense radiation or low-altitude ice impact disabled the orbiter. Reroute shields to "Probe" during Solar Flare Surges and keep Core Temp in the green zone!';
          }
          this.endStats.innerHTML = `
          <div class="end-stat"><span>Science Data</span><strong>${state.mission.scienceData} MB</strong></div>
          <div class="end-stat"><span>Mission Score</span><strong>${state.score}</strong></div>
          <div class="end-stat"><span>Best Score</span><strong>${state.highScore}</strong></div>
          <div class="end-stat"><span>Zones Scanned</span><strong>${state.mission.waypointsCompleted}</strong></div>
        `;
        }
      }
      if (state.screen === "title") return;
      this.phaseBadge.textContent = `PHASE ${state.mission.phase}/3`;
      this.phaseGoalEl.textContent = state.mission.phaseGoal;
      const dataPct = Math.min(100, state.mission.scienceData / state.mission.targetData * 100);
      this.dataBarFill.style.width = `${dataPct.toFixed(1)}%`;
      this.dataText.textContent = `${state.mission.scienceData} / ${state.mission.targetData}`;
      this.scoreText.textContent = `${state.score}`;
      const integ = Math.round(state.probe.integrity);
      this.integrityVal.textContent = `${integ}%`;
      this.integrityBar.style.width = `${integ}%`;
      this.integrityBar.className = `mini-bar-fill ${integ < 35 ? "danger" : integ < 65 ? "warn" : "ok"}`;
      const mag = Math.round(state.interior.magneticField);
      this.magVal.textContent = `${mag}%`;
      this.magBar.style.width = `${mag}%`;
      this.magBar.className = `mini-bar-fill ${mag < 35 ? "danger" : "cyan"}`;
      if (state.activePopup) {
        this.statusBanner.className = "hud-banner hidden";
      } else if (state.bannerTimer > 0 && state.statusBanner) {
        this.statusBanner.textContent = state.statusBanner;
        this.statusBanner.className = `hud-banner tone-${state.bannerTone}`;
      } else if (state.flare.phase === "warning") {
        this.statusBanner.textContent = `SOLAR FLARE IN ${Math.ceil(state.flare.timer)}s \u2014 REROUTE SHIELDS!`;
        this.statusBanner.className = "hud-banner tone-alert";
      } else if (state.flare.phase === "active") {
        this.statusBanner.textContent = `SOLAR FLARE SURGE (${Math.ceil(state.flare.timer)}s) \u2014 SHIELD: ${state.shieldMode.toUpperCase()}`;
        this.statusBanner.className = "hud-banner tone-alert";
      } else {
        this.statusBanner.className = "hud-banner hidden";
      }
      if (document.activeElement !== this.decaySlider) {
        this.decaySlider.value = String(Math.round(state.interior.radioactiveDecay));
      }
      this.decayVal.textContent = `${Math.round(state.interior.radioactiveDecay)}%`;
      if (document.activeElement !== this.tidalSlider) {
        this.tidalSlider.value = String(Math.round(state.interior.tidalFriction));
      }
      this.tidalVal.textContent = `${Math.round(state.interior.tidalFriction)}%`;
      const temp = Math.round(state.interior.coreTemp);
      this.coreTempVal.textContent = `${temp}\xB0`;
      this.coreTempMarker.style.left = `${Math.max(2, Math.min(98, temp))}%`;
      if (state.interior.status === "optimal") {
        this.coreStatusPill.textContent = "OPTIMAL";
        this.coreStatusPill.className = "status-pill optimal";
      } else if (state.interior.status === "cold") {
        this.coreStatusPill.textContent = "COOLING";
        this.coreStatusPill.className = "status-pill cold";
      } else {
        this.coreStatusPill.textContent = "OVERHEAT";
        this.coreStatusPill.className = "status-pill hot";
      }
      ["balanced", "probe", "core"].forEach((m) => {
        this.shieldBtns[m].classList.toggle("selected", state.shieldMode === m);
      });
      this.shieldDock.classList.toggle("flare-alert", state.flare.phase !== "calm");
      this.stabilizeBtn.classList.toggle("active", state.probe.stabilizing);
      if (state.selectedLayer !== this.lastLayer) {
        this.lastLayer = state.selectedLayer;
        if (state.selectedLayer) {
          const info = LAYER_INFO[state.selectedLayer];
          this.layerSwatch.style.background = info.color;
          this.layerName.textContent = info.name;
          this.layerDepth.textContent = info.depthLabel;
          this.layerSummary.textContent = info.summary;
          this.layerFact.textContent = info.funFact;
          this.layerCard.classList.remove("hidden");
        } else {
          this.layerCard.classList.add("hidden");
        }
      }
      const popupId = state.activePopup?.id ?? null;
      if (popupId !== this.lastPopupId) {
        this.lastPopupId = popupId;
        if (state.activePopup) {
          const p = state.activePopup;
          this.popupBadge.textContent = p.badge;
          this.popupTitle.textContent = p.title;
          this.popupBody.textContent = p.body;
          if (p.realWorldNote) {
            this.popupNote.textContent = p.realWorldNote;
            this.popupNote.classList.remove("hidden");
          } else {
            this.popupNote.classList.add("hidden");
          }
          if (p.isTutorial) {
            const isLast = (p.stepIndex ?? 1) >= TUTORIAL_STEPS.length;
            this.popupNextBtn.textContent = isLast ? "Start Orbiting" : "Next Tip \u2192";
            this.popupSkipBtn.classList.remove("hidden");
          } else {
            this.popupNextBtn.textContent = "Got It";
            this.popupSkipBtn.classList.add("hidden");
          }
          this.popupOverlay.classList.remove("hidden");
        } else {
          this.popupOverlay.classList.add("hidden");
        }
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "ganymede_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    missionsCompleted: 0,
    tutorialCompleted: false
  };
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element");
    }
    const renderer = new CanvasRenderer(canvas);
    const sound = new SoundEngine();
    void sound.preload();
    let saveData = { ...DEFAULT_SAVE };
    try {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
        missionsCompleted: Number.isFinite(loaded?.missionsCompleted) ? Number(loaded.missionsCompleted) : 0,
        tutorialCompleted: Boolean(loaded?.tutorialCompleted)
      };
    } catch {
      saveData = { ...DEFAULT_SAVE };
    }
    const state = createInitialState(saveData.highScore);
    const input = {
      up: false,
      down: false,
      left: false,
      right: false,
      stabilize: false,
      pointerTarget: null,
      pointerActive: false
    };
    let wasPausedBeforeGlossary = false;
    let lastSavedVictory = false;
    const persistProgress = () => {
      saveData.highScore = Math.max(saveData.highScore, state.highScore);
      void saveState(SAVE_KEY, saveData);
    };
    const simCallbacks = {
      onDataPing: (progress) => sound.playDataPing(progress),
      onWaypointComplete: () => {
        sound.playWaypointComplete();
        navigator.vibrate?.(15);
        persistProgress();
      },
      onRadioAlert: () => {
        sound.playRadioAlert();
        navigator.vibrate?.([25, 40, 25]);
      },
      onThruster: () => sound.playThrusterPulse(),
      onCoreWarning: () => sound.playCoreWarning(),
      onPhaseComplete: () => {
        sound.playPhaseComplete();
        if (state.screen === "victory" && !lastSavedVictory) {
          lastSavedVictory = true;
          saveData.missionsCompleted += 1;
          persistProgress();
        }
      },
      onPopupOpened: () => sound.playClick()
    };
    const hud = new HudManager({
      onStartMission: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        lastSavedVictory = false;
        startNewMission(state, !saveData.tutorialCompleted);
        hud.sync(state);
      },
      onRetryMission: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        lastSavedVictory = false;
        startNewMission(state, false);
        hud.sync(state);
      },
      onDecayChange: (val) => {
        sound.unlockAndStartBgm();
        state.interior.radioactiveDecay = val;
      },
      onTidalChange: (val) => {
        sound.unlockAndStartBgm();
        state.interior.tidalFriction = val;
      },
      onShieldChange: (mode) => {
        sound.unlockAndStartBgm();
        sound.playShieldReroute();
        setShieldMode(state, mode);
      },
      onStabilizeStart: () => {
        sound.unlockAndStartBgm();
        input.stabilize = true;
      },
      onStabilizeEnd: () => {
        input.stabilize = false;
      },
      onToggleMute: () => {
        const muted = sound.toggleMute();
        if (!muted) sound.playClick();
        return muted;
      },
      onPopupNext: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        if (state.activePopup?.isTutorial) {
          const nextIdx = state.tutorialStep + 1;
          if (nextIdx < TUTORIAL_STEPS.length) {
            state.tutorialStep = nextIdx;
            state.activePopup = TUTORIAL_STEPS[nextIdx];
          } else {
            state.tutorialStep = -1;
            state.activePopup = null;
            state.paused = false;
            saveData.tutorialCompleted = true;
            persistProgress();
          }
        } else {
          state.activePopup = null;
          state.paused = false;
        }
        hud.sync(state);
      },
      onPopupSkip: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        state.tutorialStep = -1;
        state.activePopup = null;
        state.paused = false;
        saveData.tutorialCompleted = true;
        persistProgress();
        hud.sync(state);
      },
      onOpenTutorial: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        state.tutorialStep = 0;
        state.activePopup = TUTORIAL_STEPS[0];
        hud.sync(state);
      },
      onCloseLayerInspector: () => {
        sound.playClick();
        state.selectedLayer = null;
        hud.sync(state);
      },
      onGlossaryToggle: (open) => {
        sound.unlockAndStartBgm();
        sound.playClick();
        if (open) {
          wasPausedBeforeGlossary = state.paused;
          if (state.screen === "playing") state.paused = true;
        } else if (state.screen === "playing" && !state.activePopup) {
          state.paused = wasPausedBeforeGlossary;
        }
      }
    });
    hud.syncMuteIcon(sound.isMuted());
    const unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          ...saveData,
          highScore: Math.max(saveData.highScore, state.highScore)
        }
      }),
      { intervalMs: 12e3 }
    );
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    renderer.resize();
    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        e.preventDefault();
      }
      sound.unlockAndStartBgm();
      if (key === "w" || key === "arrowup") input.up = true;
      if (key === "s" || key === "arrowdown") input.down = true;
      if (key === "a" || key === "arrowleft") input.left = true;
      if (key === "d" || key === "arrowright") input.right = true;
      if (key === " ") input.stabilize = true;
      if (state.screen === "playing" && !state.paused) {
        if (key === "1") {
          setShieldMode(state, "balanced");
          sound.playShieldReroute();
        } else if (key === "2") {
          setShieldMode(state, "probe");
          sound.playShieldReroute();
        } else if (key === "3") {
          setShieldMode(state, "core");
          sound.playShieldReroute();
        } else if (key === "e") {
          const order = ["balanced", "probe", "core"];
          const next = order[(order.indexOf(state.shieldMode) + 1) % order.length];
          setShieldMode(state, next);
          sound.playShieldReroute();
        }
      }
      if (key === "escape" && hud.isGlossaryOpen()) {
        hud.setGlossaryOpen(false);
      }
    };
    const onKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (key === "w" || key === "arrowup") input.up = false;
      if (key === "s" || key === "arrowdown") input.down = false;
      if (key === "a" || key === "arrowleft") input.left = false;
      if (key === "d" || key === "arrowright") input.right = false;
      if (key === " ") input.stabilize = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    let activePointerId = null;
    canvas.addEventListener("pointerdown", (e) => {
      sound.unlockAndStartBgm();
      if (state.screen !== "playing" || state.paused) return;
      const world = renderer.screenToWorld(e.clientX, e.clientY);
      const layer = hitTestLayer(world.x, world.y);
      if (layer) {
        sound.playClick();
        state.selectedLayer = state.selectedLayer === layer ? null : layer;
        if (!state.mission.discoveredLayers.includes(layer)) {
          state.mission.discoveredLayers.push(layer);
          state.score += 35;
        }
        hud.sync(state);
        return;
      }
      activePointerId = e.pointerId;
      canvas.setPointerCapture?.(e.pointerId);
      input.pointerActive = true;
      input.pointerTarget = world;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        input.pointerTarget = renderer.screenToWorld(e.clientX, e.clientY);
      }
    });
    const endPointer = (e) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        activePointerId = null;
        input.pointerActive = false;
        input.pointerTarget = null;
      }
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (!gp || state.screen !== "playing" || state.paused) return;
      const dead = 0.25;
      const lx = gp.axes[0] ?? 0;
      const ly = gp.axes[1] ?? 0;
      if (Math.abs(lx) > dead || Math.abs(ly) > dead) {
        input.pointerActive = true;
        input.pointerTarget = {
          x: state.probe.x + lx * 120,
          y: state.probe.y + ly * 120
        };
      } else if (activePointerId === null) {
        input.pointerActive = false;
      }
      if (gp.buttons[0]?.pressed) {
        input.stabilize = true;
      }
    };
    const syncWindowGame = () => {
      window.game = {
        state: {
          screen: state.screen,
          score: state.score,
          lives: Math.max(0, Math.ceil(state.probe.integrity / 34)),
          player: {
            x: Math.round(state.probe.x),
            y: Math.round(state.probe.y),
            vx: Math.round(state.probe.vx),
            vy: Math.round(state.probe.vy),
            integrity: Math.round(state.probe.integrity)
          },
          scienceData: state.mission.scienceData,
          phase: state.mission.phase,
          magneticField: Math.round(state.interior.magneticField),
          coreTemp: Math.round(state.interior.coreTemp),
          flarePhase: state.flare.phase,
          shieldMode: state.shieldMode,
          paused: state.paused
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            stepSimulation(state, stepDt, input, simCallbacks);
          }
          renderer.render(state, 0.016);
          hud.sync(state);
          syncWindowGame();
        },
        pause() {
          state.paused = true;
          hud.sync(state);
        },
        resume() {
          state.paused = false;
          hud.sync(state);
        },
        triggerFlare() {
          triggerSolarFlareNow(state, simCallbacks);
          hud.sync(state);
        },
        skipTutorial() {
          state.tutorialStep = -1;
          state.activePopup = null;
          state.paused = false;
          hud.sync(state);
        }
      };
    };
    syncWindowGame();
    hud.sync(state);
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      pollGamepad();
      stepSimulation(state, dt, input, simCallbacks);
      renderer.render(state, dt);
      hud.sync(state);
      syncWindowGame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      sound.dispose();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZEVuZ2luZS50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3NpbS9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXIvY2FudmFzUmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL2h1ZE1hbmFnZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGhydXN0ZXJBdCA9IDA7XG4gIHByaXZhdGUgbGFzdFBpbmdBdCA9IDA7XG4gIHByaXZhdGUgbGFzdFdhcm5BdCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZ2FueW1lZGVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zcGFjZS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk4MCwgbm93ICsgMC4wNTUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheURhdGFQaW5nKHByb2dyZXNzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFBpbmdBdCA8IDI0MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFBpbmdBdCA9IG5vd01zO1xuXG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBiYXNlRnJlcSA9IDUyMCArIHByb2dyZXNzICogNDIwO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4xMiwgbm93ICsgMC4wOSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2F5cG9pbnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuXG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGlkeCAqIDAuMDY1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHN0YXJ0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgc3RhcnQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjMyKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFNvZnQgcmFkaW8tY2hpbWUgc3RhdGljIGFsZXJ0IGZvciBTb2xhciBGbGFyZSBTdXJnZSAqL1xuICBwdWJsaWMgcGxheVJhZGlvQWxlcnQoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyAxLiBTb2Z0IGJhbmRwYXNzLWZpbHRlcmVkIHJhZGlvIHN0YXRpYyBjcmFja2xlXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjM1KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZmZXJTaXplICogMC42KSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxODUwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDMuMiwgbm93KTtcblxuICAgIGNvbnN0IG5vaXNlR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgbm9pc2VHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgbm9pc2VHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMyk7XG4gICAgbm9pc2VHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zNCk7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3Qobm9pc2VHYWluKTtcbiAgICBub2lzZUdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyAyLiBEdWFsLXRvbmUgc3BhY2Utc3RhdGlvbiByYWRpbyBjaGltZVxuICAgIGNvbnN0IGNoaW1lcyA9IFtcbiAgICAgIHsgZnJlcTogODgwLCBvZmZzZXQ6IDAuMDUsIGR1cjogMC4yMiB9LFxuICAgICAgeyBmcmVxOiAxMTc0LjY2LCBvZmZzZXQ6IDAuMiwgZHVyOiAwLjI4IH0sXG4gICAgICB7IGZyZXE6IDg4MCwgb2Zmc2V0OiAwLjM4LCBkdXI6IDAuMyB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBjIG9mIGNoaW1lcykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGMuZnJlcSwgbm93ICsgYy5vZmZzZXQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBjLm9mZnNldCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgbm93ICsgYy5vZmZzZXQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgYy5vZmZzZXQgKyBjLmR1cik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGMub2Zmc2V0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGMub2Zmc2V0ICsgYy5kdXIgKyAwLjAyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaWVsZFJlcm91dGUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDYwLCBub3cgKyAwLjE2KTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkwMCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMik7XG5cbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlUaHJ1c3RlclB1bHNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0VGhydXN0ZXJBdCA8IDE4MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRocnVzdGVyQXQgPSBub3dNcztcblxuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE2KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDY1LCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNSk7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29yZVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RXYXJuQXQgPCAyNDAwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0V2FybkF0ID0gbm93TXM7XG5cbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTYsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNjUsIG5vdyArIDAuMjgpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zMik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjM0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGhhc2VDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODAsIDExMDguNzNdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wOTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IExheWVySWQsIFBvcHVwQ2FyZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYXllckluZm8ge1xuICBpZDogTGF5ZXJJZDtcbiAgbmFtZTogc3RyaW5nO1xuICBkZXB0aExhYmVsOiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHN1bW1hcnk6IHN0cmluZztcbiAgZnVuRmFjdDogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdsb3NzYXJ5RW50cnkge1xuICB0ZXJtOiBzdHJpbmc7XG4gIGNhdGVnb3J5OiAnTWFnbmV0aXNtJyB8ICdHZW9sb2d5JyB8ICdTcGFjZSBNaXNzaW9uJztcbiAgZGVmaW5pdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgTEFZRVJfSU5GTzogUmVjb3JkPExheWVySWQsIExheWVySW5mbz4gPSB7XG4gIGNydXN0OiB7XG4gICAgaWQ6ICdjcnVzdCcsXG4gICAgbmFtZTogJ0dyb292ZWQgSWNlIENydXN0JyxcbiAgICBkZXB0aExhYmVsOiAnU3VyZmFjZSBcdTIwMTMgMTUwIGttJyxcbiAgICBjb2xvcjogJyNjOWU4ZmYnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBicmlnaHQgc2hlbGwgb2YgZnJvemVuIHdhdGVyIGljZSBjb3ZlcmVkIGluIHBhcmFsbGVsIHJpZGdlcyBhbmQgdmFsbGV5cyBjYXJ2ZWQgYnkgYW5jaWVudCBzdHJldGNoaW5nIG9mIHRoZSBtb29uLicsXG4gICAgZnVuRmFjdDpcbiAgICAgICdHYW55bWVkZSBpcyB3aWRlciB0aGFuIHRoZSBwbGFuZXQgTWVyY3VyeVx1MjAxNGFib3V0IDUsMjY4IGttIGFjcm9zcyEnLFxuICB9LFxuICBvY2Vhbjoge1xuICAgIGlkOiAnb2NlYW4nLFxuICAgIG5hbWU6ICdMaXF1aWQgU3Vic3VyZmFjZSBPY2VhbicsXG4gICAgZGVwdGhMYWJlbDogJzE1MCBcdTIwMTMgMjUwIGttIGRlZXAnLFxuICAgIGNvbG9yOiAnIzIyYTdmMCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIGhpZGRlbiwgc2FsdHkgb2NlYW4gb2YgbGlxdWlkIHdhdGVyIGtlcHQgd2FybSBiZW5lYXRoIHRoZSBpY3kgY3J1c3QuIEVsZWN0cmljYWwgY3VycmVudHMgaW4gdGhpcyBzYWx0eSBvY2VhbiBjcmVhdGUgc3VidGxlIG1hZ25ldGljIHJpcHBsZXMuJyxcbiAgICBmdW5GYWN0OlxuICAgICAgJ1NjaWVudGlzdHMgZXN0aW1hdGUgR2FueW1lZGUgaG9sZHMgbW9yZSBsaXF1aWQgd2F0ZXIgdGhhbiBhbGwgb2YgRWFydGhcdTIwMTlzIG9jZWFucyBjb21iaW5lZC4nLFxuICB9LFxuICBpY2VfaHA6IHtcbiAgICBpZDogJ2ljZV9ocCcsXG4gICAgbmFtZTogJ0hpZ2gtUHJlc3N1cmUgSWNlIChJSUkgLyBWIC8gVkkpJyxcbiAgICBkZXB0aExhYmVsOiAnMjUwIFx1MjAxMyA4MDAga20gZGVlcCcsXG4gICAgY29sb3I6ICcjNGU2N2I4JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1VuZGVyIGNydXNoaW5nIHdlaWdodCwgd2F0ZXIgbW9sZWN1bGVzIHBhY2sgaW50byBleG90aWMgZGVuc2UgaWNlIGNyeXN0YWxzIChJY2UtSUlJLCBWLCBhbmQgVkkpIHRoYXQgYWN0dWFsbHkgc2luayBpbnN0ZWFkIG9mIGZsb2F0aW5nIScsXG4gICAgZnVuRmFjdDpcbiAgICAgICdVbmxpa2UgaWNlIGN1YmVzIGluIGEgZ2xhc3MsIGhpZ2gtcHJlc3N1cmUgaWNlIGZvcm1zIHN0YWNrZWQgYWx0ZXJuYXRpbmcgbGF5ZXJzIHdpdGggc2FsdHkgbGlxdWlkLicsXG4gIH0sXG4gIG1hbnRsZToge1xuICAgIGlkOiAnbWFudGxlJyxcbiAgICBuYW1lOiAnUm9ja3kgU2lsaWNhdGUgTWFudGxlJyxcbiAgICBkZXB0aExhYmVsOiAnODAwIFx1MjAxMyAxLDcwMCBrbSBkZWVwJyxcbiAgICBjb2xvcjogJyM4YzZkNWEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSB0aGljayBzaGVsbCBvZiBkZW5zZSByb2NrIHN1cnJvdW5kaW5nIHRoZSBtZXRhbGxpYyBjb3JlLiBOYXR1cmFsIHJhZGlvYWN0aXZlIGVsZW1lbnRzIGluc2lkZSBzbG93bHkgcmVsZWFzZSBoZWF0IG92ZXIgYmlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICBmdW5GYWN0OlxuICAgICAgJ0p1cGl0ZXJcdTIwMTlzIHN0cm9uZyBncmF2aXR5IGFsc28gZmxleGVzIHRoaXMgcm9jaywgY3JlYXRpbmcgZXh0cmEgd2FybXRoIHRocm91Z2ggdGlkYWwgZnJpY3Rpb24uJyxcbiAgfSxcbiAgY29yZToge1xuICAgIGlkOiAnY29yZScsXG4gICAgbmFtZTogJ1JvdGF0aW5nIE1vbHRlbi1Jcm9uIENvcmUnLFxuICAgIGRlcHRoTGFiZWw6ICdDZW50ZXIgKDkwMCBrbSByYWRpdXMpJyxcbiAgICBjb2xvcjogJyNmZjlkMmUnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBzcGlubmluZyBoZWFydCBvZiBob3QgbGlxdWlkIGlyb24gYW5kIG5pY2tlbC4gQXMgaXQgY2h1cm5zIGFuZCByb3RhdGVzLCBpdCBhY3RzIGxpa2UgYSBuYXR1cmFsIGVsZWN0cmljIGdlbmVyYXRvciAoYSBkeW5hbW8pLCBidWlsZGluZyBHYW55bWVkZVx1MjAxOXMgbWFnbmV0aWMgc2hpZWxkLicsXG4gICAgZnVuRmFjdDpcbiAgICAgICdHYW55bWVkZSBpcyB0aGUgT05MWSBrbm93biBtb29uIGluIG91ciBTb2xhciBTeXN0ZW0gdGhhdCBnZW5lcmF0ZXMgaXRzIG93biBpbnRyaW5zaWMgbWFnbmV0aWMgZmllbGQhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogUG9wdXBDYXJkW10gPSBbXG4gIHtcbiAgICBpZDogJ3R1dF8xJyxcbiAgICBiYWRnZTogJ01JU1NJT04gQlJJRUZJTkcgXHUyMDIyIDEgT0YgNCcsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIEdhbnltZWRlIScsXG4gICAgYm9keTogJ1lvdSBhcmUgcGlsb3RpbmcgYW4gb3JiaXRhbCBzY2llbmNlIGV4cGxvcmVyIGluc3BpcmVkIGJ5IEVTQVx1MjAxOXMgSlVJQ0UgbWlzc2lvbi4gR2FueW1lZGUgaXMgSnVwaXRlclx1MjAxOXMgbGFyZ2VzdCBtb29uXHUyMDE0YmlnZ2VyIHRoYW4gTWVyY3VyeVx1MjAxNGFuZCB0aGUgb25seSBtb29uIGtub3duIHRvIGdlbmVyYXRlIGl0cyBvd24gbWFnbmV0aWMgYnViYmxlIChtYWduZXRvc3BoZXJlKSB3aXRoIG1pbmktYXVyb3JhcyBhdCBpdHMgcG9sZXMhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogRVNBXHUyMDE5cyBKVUlDRSBzcGFjZWNyYWZ0IGxhdW5jaGVkIGluIDIwMjMgYW5kIHdpbGwgZW50ZXIgb3JiaXQgYXJvdW5kIEdhbnltZWRlIGluIDIwMzQuJyxcbiAgICBzdGVwSW5kZXg6IDEsXG4gICAgdG90YWxTdGVwczogNCxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfMicsXG4gICAgYmFkZ2U6ICdJTlRFUklPUiBMQUIgXHUyMDIyIDIgT0YgNCcsXG4gICAgdGl0bGU6ICdQb3dlciB0aGUgTW9sdGVuLUlyb24gQ29yZScsXG4gICAgYm9keTogJ1VzZSB0aGUgUmFkaW9hY3RpdmUgRGVjYXkgYW5kIFRpZGFsIEZyaWN0aW9uIHNsaWRlcnMgdG8ga2VlcCBHYW55bWVkZVx1MjAxOXMgY29yZSB0ZW1wZXJhdHVyZSBpbiB0aGUgZ3JlZW4gT3B0aW1hbCBab25lLiBBIHN0ZWFkeSwgY2h1cm5pbmcgbW9sdGVuIGNvcmUgcG93ZXJzIHRoZSBtYWduZXRpYyBmaWVsZCBhbmQgcG9sYXIgYXVyb3Jhcy4gVG9vIGNvbGQgYW5kIHRoZSBmaWVsZCBjb2xsYXBzZXM7IHRvbyBob3QgYW5kIHRoZSBpY3kgY3J1c3QgZGVzdGFiaWxpemVzIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdUaXA6IENsaWNrIG9yIHRhcCBhbnkgbGF5ZXIgb2YgR2FueW1lZGVcdTIwMTlzIGNyb3NzLXNlY3Rpb24gYW55dGltZSB0byBpbnNwZWN0IGl0cyBnZW9sb2d5LicsXG4gICAgc3RlcEluZGV4OiAyLFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzMnLFxuICAgIGJhZGdlOiAnT1JCSVRBTCBGTElHSFQgXHUyMDIyIDMgT0YgNCcsXG4gICAgdGl0bGU6ICdTdGVlciAmIFNjYW4gU2NpZW5jZSBab25lcycsXG4gICAgYm9keTogJ0d1aWRlIHRoZSBvcmJpdGVyIGludG8gZ2xvd2luZyBTY2llbmNlIFdheXBvaW50cyAoQXVyb3JhIE92YWxzLCBNYWduZXRvcGF1c2UsIGFuZCBPY2VhbiBSYWRhciBQYXNzZXMpIHRvIGNvbGxlY3QgU2NpZW5jZSBEYXRhLiBVc2UgV0FTRCAvIEFycm93IEtleXMgb3IgZHJhZyBhbnl3aGVyZSBpbiBzcGFjZSB0byBmaXJlIHRocnVzdGVycy4gUHJlc3MgU3RhYmlsaXplIE9yYml0IChTcGFjZSkgdG8gc21vb3RoIHlvdXIgcGF0aCEnLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUmVhbC1Xb3JsZCBMaW5rOiBPcmJpdGVycyB1c2UgbWFnbmV0b21ldGVycyBhbmQgaWNlLXBlbmV0cmF0aW5nIHJhZGFyIHRvIG1hcCBoaWRkZW4gb2NlYW5zIGZyb20gc3BhY2UuJyxcbiAgICBzdGVwSW5kZXg6IDMsXG4gICAgdG90YWxTdGVwczogNCxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfNCcsXG4gICAgYmFkZ2U6ICdTUEFDRSBXRUFUSEVSIFx1MjAyMiA0IE9GIDQnLFxuICAgIHRpdGxlOiAnU3Vydml2ZSBTb2xhciBGbGFyZSBTdXJnZXMnLFxuICAgIGJvZHk6ICdKdXBpdGVyXHUyMDE5cyBnaWFudCBtYWduZXRpYyBmaWVsZCB0cmFwcyBmaWVyY2UgcmFkaWF0aW9uLiBXaGVuIHlvdSBoZWFyIHRoZSByYWRpby1jaGltZSBhbGVydCBhbmQgc2VlIHB1bHNpbmcgYW1iZXIgZWRnZXMsIGEgU29sYXIgRmxhcmUgU3VyZ2UgaXMgY29taW5nISBSZXJvdXRlIFNoaWVsZHMgdG8gXCJQcm9iZVwiIHRvIHByb3RlY3QgeW91ciBzcGFjZWNyYWZ0LCBvciBcIkNvcmVcIiB0byByZWluZm9yY2UgR2FueW1lZGVcdTIwMTlzIG1hZ25ldGljIGJ1YmJsZS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnR29hbDogQ29tcGxldGUgYWxsIDMgTWlzc2lvbiBTdXJ2ZXkgUGhhc2VzIHRvIGVhcm4gZnVsbCBPcmJpdGFsIE1hcHBpbmcgY2VydGlmaWNhdGlvbiEnLFxuICAgIHN0ZXBJbmRleDogNCxcbiAgICB0b3RhbFN0ZXBzOiA0LFxuICAgIGlzVHV0b3JpYWw6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OVEVYVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIFBvcHVwQ2FyZD4gPSB7XG4gIGZpcnN0X3dheXBvaW50OiB7XG4gICAgaWQ6ICdmaXJzdF93YXlwb2ludCcsXG4gICAgYmFkZ2U6ICdTQ0lFTkNFIERJU0NPVkVSWScsXG4gICAgdGl0bGU6ICdGaXJzdCBPcmJpdGFsIE1lYXN1cmVtZW50IScsXG4gICAgYm9keTogJ0dyZWF0IGZseWluZyEgWW91ciBvcmJpdGVyIGp1c3QgbWVhc3VyZWQgR2FueW1lZGVcdTIwMTlzIG1hZ25ldGljIGFuZCBzdWJzdXJmYWNlIHNpZ25hbHMuIEJ5IHRyYWNraW5nIGhvdyBHYW55bWVkZVx1MjAxOXMgbWFnbmV0aWMgZmllbGQgd29iYmxlcywgc2NpZW50aXN0cyBjYW4gcHJvdmUgYSBzYWx0eSBsaXF1aWQgb2NlYW4gbGllcyBoaWRkZW4gYmVuZWF0aCB0aGUgaWNlIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdSZWFsLVdvcmxkIFRvb2w6IFRoZSBKLU1BRyBtYWduZXRvbWV0ZXIgYWJvYXJkIEpVSUNFIG1lYXN1cmVzIHRpbnkgbWFnbmV0aWMgc2hpZnRzIGNhdXNlZCBieSBvY2VhbiBjdXJyZW50cy4nLFxuICB9LFxuICBmaXJzdF9hdXJvcmE6IHtcbiAgICBpZDogJ2ZpcnN0X2F1cm9yYScsXG4gICAgYmFkZ2U6ICdNQUdORVRJQyBQSEVOT01FTk9OJyxcbiAgICB0aXRsZTogJ05lc3RlZCBNaW5pLUF1cm9yYXMgRGV0ZWN0ZWQhJyxcbiAgICBib2R5OiAnVGhvc2UgZ2xvd2luZyByaWJib25zIGF0IEdhbnltZWRlXHUyMDE5cyBwb2xlcyBhcmUgbWluaS1hdXJvcmFzXHUyMDE0anVzdCBsaWtlIEVhcnRoXHUyMDE5cyBOb3J0aGVybiBMaWdodHMsIGJ1dCBuZXN0ZWQgaW5zaWRlIEp1cGl0ZXJcdTIwMTlzIGdpYW50IG1hZ25ldGljIGZpZWxkISBDaGFyZ2VkIHBhcnRpY2xlcyBzbGlkZSBkb3duIEdhbnltZWRlXHUyMDE5cyBtYWduZXRpYyBsaW5lcyBhbmQgbWFrZSB0aGluIG94eWdlbiBnYXMgZ2xvdy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnV2h5IEl0IE1hdHRlcnM6IEJlY2F1c2UgdGhlIGhpZGRlbiBzYWx0eSBvY2VhbiBwdXNoZXMgYmFjayBhZ2FpbnN0IEp1cGl0ZXJcdTIwMTlzIGZpZWxkLCBpdCBrZWVwcyBHYW55bWVkZVx1MjAxOXMgYXVyb3JhcyBmcm9tIHJvY2tpbmcgYXMgZmFyIGFzIHRoZXkgb3RoZXJ3aXNlIHdvdWxkLicsXG4gIH0sXG4gIGZpcnN0X2ZsYXJlOiB7XG4gICAgaWQ6ICdmaXJzdF9mbGFyZScsXG4gICAgYmFkZ2U6ICdTUEFDRSBXRUFUSEVSIEFMRVJUJyxcbiAgICB0aXRsZTogJ1NvbGFyIEZsYXJlIFN1cmdlIEluY29taW5nIScsXG4gICAgYm9keTogJ0Egd2F2ZSBvZiBjaGFyZ2VkIHBhcnRpY2xlcyBpcyBpbnRlbnNpZnlpbmcgSnVwaXRlclx1MjAxOXMgbWFnbmV0b3NwaGVyZSEgU3dpdGNoIHlvdXIgU2hpZWxkIFJlcm91dGUgdG8gXCJQcm9iZVwiIHRvIHByb3RlY3QgdGhlIG9yYml0ZXJcdTIwMTlzIGVsZWN0cm9uaWNzXHUyMDE0YW5kIGZseSB0aHJvdWdoIHRoZSBnb2xkIEZsYXJlIENyZXN0IHpvbmUgZm9yIGJvbnVzIGhpZ2gtZW5lcmd5IGRhdGEhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwtV29ybGQgV29ya2Zsb3c6IE1pc3Npb24gY29udHJvbGxlcnMgcGxhY2Ugc3BhY2VjcmFmdCBpbnRvIHNoaWVsZGVkIFwiU2FmZSBNb2RlXCIgYW5kIHdyYXAgc2Vuc2l0aXZlIGNvbXB1dGVycyBpbiBsZWFkLWxpbmVkIHZhdWx0cyBkdXJpbmcgcmFkaWF0aW9uIHN0b3Jtcy4nLFxuICB9LFxuICBmaXJzdF9pbWJhbGFuY2U6IHtcbiAgICBpZDogJ2ZpcnN0X2ltYmFsYW5jZScsXG4gICAgYmFkZ2U6ICdHRU9MT0dZIFdBUk5JTkcnLFxuICAgIHRpdGxlOiAnQ29yZSBUaGVybWFsIEltYmFsYW5jZSEnLFxuICAgIGJvZHk6ICdHYW55bWVkZVx1MjAxOXMgbW9sdGVuLWlyb24gY29yZSBkcmlmdGVkIG91dCBvZiBpdHMgb3B0aW1hbCB0ZW1wZXJhdHVyZSBiYW5kISBBZGp1c3QgdGhlIFJhZGlvYWN0aXZlIERlY2F5IGFuZCBUaWRhbCBGcmljdGlvbiBzbGlkZXJzIHRvIGJyaW5nIENvcmUgVGVtcCBiYWNrIGludG8gdGhlIGdyZWVuIHpvbmUgc28gdGhlIG1hZ25ldGljIGR5bmFtbyBzdGF5cyBzdHJvbmcuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1BsYW5ldGFyeSBTY2llbmNlOiBCYWxhbmNpbmcgaW50ZXJuYWwgcmFkaW9hY3RpdmUgaGVhdCB3aXRoIGdyYXZpdGF0aW9uYWwgdGlkYWwgZmxleGluZyBpcyBob3cgaWN5IG1vb25zIHN0YXkgZ2VvbG9naWNhbGx5IGFjdGl2ZSBmYXIgZnJvbSB0aGUgU3VuLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdNYWduZXRvc3BoZXJlJyxcbiAgICBjYXRlZ29yeTogJ01hZ25ldGlzbScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBbiBpbnZpc2libGUgcHJvdGVjdGl2ZSBidWJibGUgb2YgbWFnbmV0aXNtIHN1cnJvdW5kaW5nIGEgcGxhbmV0IG9yIG1vb24gdGhhdCBkZWZsZWN0cyBjaGFyZ2VkIHNwYWNlIHJhZGlhdGlvbi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0ludHJpbnNpYyBNYWduZXRpYyBGaWVsZCcsXG4gICAgY2F0ZWdvcnk6ICdNYWduZXRpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBtYWduZXRpYyBmaWVsZCBnZW5lcmF0ZWQgZnJvbSBpbnNpZGUgYSB3b3JsZCBpdHNlbGZcdTIwMTRieSBhIGNodXJuaW5nLCBsaXF1aWQgbWV0YWwgY29yZVx1MjAxNHJhdGhlciB0aGFuIGJvcnJvd2VkIGZyb20gYSBuZWFyYnkgcGxhbmV0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRHluYW1vIEVmZmVjdCcsXG4gICAgY2F0ZWdvcnk6ICdNYWduZXRpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHByb2Nlc3Mgd2hlcmUgYSBzcGlubmluZywgY29udmVjdGluZyBsaXF1aWQgaXJvbiBjb3JlIGNyZWF0ZXMgZWxlY3RyaWMgY3VycmVudHMgdGhhdCBwb3dlciBhIHBsYW5ldGFyeSBtYWduZXRpYyBmaWVsZC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ01hZ25ldG9wYXVzZScsXG4gICAgY2F0ZWdvcnk6ICdNYWduZXRpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIG91dGVyIGJvdW5kYXJ5IHdoZXJlIEdhbnltZWRlXHUyMDE5cyBvd24gbWFnbmV0aWMgYnViYmxlIHB1c2hlcyBiYWNrIGFnYWluc3QgSnVwaXRlclx1MjAxOXMgbXVjaCBsYXJnZXIgbWFnbmV0aWMgZmllbGQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdBdXJvcmEgT3ZhbCcsXG4gICAgY2F0ZWdvcnk6ICdNYWduZXRpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBnbG93aW5nIHJpbmcgb2YgbGlnaHQgbmVhciBhIG1vb25cdTIwMTlzIG5vcnRoIG9yIHNvdXRoIHBvbGUgY2F1c2VkIGJ5IGNoYXJnZWQgcGFydGljbGVzIGNvbGxpZGluZyB3aXRoIHRoaW4gYXRtb3NwaGVyaWMgZ2FzZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaWRhbCBGcmljdGlvbicsXG4gICAgY2F0ZWdvcnk6ICdHZW9sb2d5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0hlYXQgY3JlYXRlZCB3aGVuIGEgZ2lhbnQgcGxhbmV0XHUyMDE5cyBncmF2aXR5IGdlbnRseSBzdHJldGNoZXMgYW5kIHNxdWVlemVzIGEgbW9vbiBhcyBpdCBvcmJpdHMsIHdhcm1pbmcgaXRzIHJvY2t5IGludGVyaW9yLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmFkaW9hY3RpdmUgRGVjYXknLFxuICAgIGNhdGVnb3J5OiAnR2VvbG9neScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdOYXR1cmFsIGVuZXJneSByZWxlYXNlZCB2ZXJ5IHNsb3dseSBhcyB1bnN0YWJsZSBhdG9tcyBpbnNpZGUgZGVlcCBwbGFuZXRhcnkgcm9jayBicmVhayBkb3duIGludG8gc3RhYmxlIGVsZW1lbnRzLCB3YXJtaW5nIHRoZSBpbnRlcmlvci4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0hpZ2gtUHJlc3N1cmUgSWNlIChJSUkgLyBWIC8gVkkpJyxcbiAgICBjYXRlZ29yeTogJ0dlb2xvZ3knLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3BlY2lhbCBkZW5zZSBjcnlzdGFsIGZvcm1zIG9mIHdhdGVyIGljZSBjcmVhdGVkIHVuZGVyIGltbWVuc2Ugd2VpZ2h0IGRlZXAgaW5zaWRlIGdpYW50IGljeSBtb29ucy4gVW5saWtlIGV2ZXJ5ZGF5IGljZSwgdGhleSBzaW5rIGluIHdhdGVyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3Vic3VyZmFjZSBPY2VhbicsXG4gICAgY2F0ZWdvcnk6ICdHZW9sb2d5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgaGlkZGVuIGdsb2JhbCBsYXllciBvZiBsaXF1aWQgc2FsdHkgd2F0ZXIgc2FuZHdpY2hlZCBiZXR3ZWVuIGEgbW9vblx1MjAxOXMgZnJvemVuIG91dGVyIGNydXN0IGFuZCBkZWVwZXIgaGlnaC1wcmVzc3VyZSBpY2UgbGF5ZXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU29sYXIgRmxhcmUgU3VyZ2UnLFxuICAgIGNhdGVnb3J5OiAnU3BhY2UgTWlzc2lvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGJ1cnN0IG9mIGhpZ2gtZW5lcmd5IHNvbGFyIHBhcnRpY2xlcyB0aGF0IHNoYWtlcyBhbmQgaW50ZW5zaWZpZXMgSnVwaXRlclx1MjAxOXMgbWFnbmV0b3NwaGVyZSwgaW5jcmVhc2luZyByYWRpYXRpb24gaGF6YXJkcyBmb3Igb3JiaXRpbmcgcHJvYmVzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnSlVJQ0UgTWlzc2lvbicsXG4gICAgY2F0ZWdvcnk6ICdTcGFjZSBNaXNzaW9uJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBFdXJvcGVhbiBTcGFjZSBBZ2VuY3lcdTIwMTlzIEp1cGl0ZXIgSWN5IE1vb25zIEV4cGxvcmVyXHUyMDE0dGhlIGZpcnN0IHNwYWNlY3JhZnQgZGVzaWduZWQgdG8gZW50ZXIgb3JiaXQgYXJvdW5kIGEgbW9vbiBvdGhlciB0aGFuIEVhcnRoXHUyMDE5cy4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDT05URVhUX1BPUFVQUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTdGF0ZSxcbiAgSW5wdXRTdGF0ZSxcbiAgTGF5ZXJJZCxcbiAgU2hpZWxkTW9kZSxcbiAgV2F5cG9pbnQsXG4gIFdheXBvaW50S2luZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0FOWU1FREVfUkFESVVTID0gMTEyO1xuZXhwb3J0IGNvbnN0IExBWUVSX1JBRElJOiB7IGlkOiBMYXllcklkOyBpbm5lcjogbnVtYmVyOyBvdXRlcjogbnVtYmVyIH1bXSA9IFtcbiAgeyBpZDogJ2NvcmUnLCBpbm5lcjogMCwgb3V0ZXI6IDM0IH0sXG4gIHsgaWQ6ICdtYW50bGUnLCBpbm5lcjogMzQsIG91dGVyOiA2NiB9LFxuICB7IGlkOiAnaWNlX2hwJywgaW5uZXI6IDY2LCBvdXRlcjogODggfSxcbiAgeyBpZDogJ29jZWFuJywgaW5uZXI6IDg4LCBvdXRlcjogMTAxIH0sXG4gIHsgaWQ6ICdjcnVzdCcsIGlubmVyOiAxMDEsIG91dGVyOiBHQU5ZTUVERV9SQURJVVMgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBPUkJJVF9NSU5fUiA9IEdBTllNRURFX1JBRElVUyArIDI0O1xuZXhwb3J0IGNvbnN0IE9SQklUX01BWF9SID0gMzIwO1xuY29uc3QgR1JBVklUWV9NVSA9IDFfNDUwXzAwMDsgLy8gdHVuZWQgZm9yIGdyYWNlZnVsIH4xMC0xNHMgY2lyY3VsYXIgb3JiaXQgYXQgcj0yMTBcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkRhdGFQaW5nOiAocHJvZ3Jlc3M6IG51bWJlcikgPT4gdm9pZDtcbiAgb25XYXlwb2ludENvbXBsZXRlOiAoKSA9PiB2b2lkO1xuICBvblJhZGlvQWxlcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVGhydXN0ZXI6ICgpID0+IHZvaWQ7XG4gIG9uQ29yZVdhcm5pbmc6ICgpID0+IHZvaWQ7XG4gIG9uUGhhc2VDb21wbGV0ZTogKCkgPT4gdm9pZDtcbiAgb25Qb3B1cE9wZW5lZDogKCkgPT4gdm9pZDtcbn1cblxubGV0IHdheXBvaW50U2VxID0gMTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxTdGF0ZShoaWdoU2NvcmUgPSAwKTogR2FtZVN0YXRlIHtcbiAgY29uc3Qgc3RhcnRSID0gMjA1O1xuICBjb25zdCBjaXJjdWxhclNwZWVkID0gTWF0aC5zcXJ0KEdSQVZJVFlfTVUgLyBzdGFydFIpO1xuXG4gIGNvbnN0IHN0YXRlOiBHYW1lU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHBhdXNlZDogZmFsc2UsXG4gICAgdGltZTogMCxcbiAgICBzY29yZTogMCxcbiAgICBoaWdoU2NvcmUsXG4gICAgc2hpZWxkTW9kZTogJ2JhbGFuY2VkJyxcbiAgICBpbnRlcmlvcjoge1xuICAgICAgcmFkaW9hY3RpdmVEZWNheTogNTIsXG4gICAgICB0aWRhbEZyaWN0aW9uOiA0OCxcbiAgICAgIGNvcmVUZW1wOiA1NSxcbiAgICAgIGNvcmVTcGluOiAwLjg1LFxuICAgICAgbWFnbmV0aWNGaWVsZDogNzgsXG4gICAgICBhdXJvcmFJbnRlbnNpdHk6IDAuNzgsXG4gICAgICBzdGF0dXM6ICdvcHRpbWFsJyxcbiAgICAgIHRpZGFsQ3ljbGVQaGFzZTogMCxcbiAgICAgIGltYmFsYW5jZVRpbWVyOiAwLFxuICAgIH0sXG4gICAgcHJvYmU6IHtcbiAgICAgIHg6IHN0YXJ0UixcbiAgICAgIHk6IDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAtY2lyY3VsYXJTcGVlZCxcbiAgICAgIGFuZ2xlOiAtTWF0aC5QSSAvIDIsXG4gICAgICB0aHJ1c3Rpbmc6IGZhbHNlLFxuICAgICAgc3RhYmlsaXppbmc6IGZhbHNlLFxuICAgICAgaW50ZWdyaXR5OiAxMDAsXG4gICAgICB0cmFpbDogW10sXG4gICAgICBzY2FubmluZ1dheXBvaW50SWQ6IG51bGwsXG4gICAgfSxcbiAgICB3YXlwb2ludHM6IFtdLFxuICAgIGZsYXJlOiB7XG4gICAgICBwaGFzZTogJ2NhbG0nLFxuICAgICAgdGltZXI6IDIyLFxuICAgICAgaW50ZW5zaXR5OiAwLFxuICAgICAgc3VyZ2VDb3VudDogMCxcbiAgICAgIHdhdmVPZmZzZXQ6IDAsXG4gICAgfSxcbiAgICBtaXNzaW9uOiB7XG4gICAgICBwaGFzZTogMSxcbiAgICAgIHBoYXNlVGl0bGU6ICdQaGFzZSAxOiBDb3JlIER5bmFtbyAmIEZpcnN0IFBhc3MnLFxuICAgICAgcGhhc2VHb2FsOiAnS2VlcCBDb3JlIFRlbXAgb3B0aW1hbCAmIHNjYW4gMyBTY2llbmNlIFpvbmVzICgwLzMwMCBEYXRhKScsXG4gICAgICBzY2llbmNlRGF0YTogMCxcbiAgICAgIHRhcmdldERhdGE6IDMwMCxcbiAgICAgIHdheXBvaW50c0NvbXBsZXRlZDogMCxcbiAgICAgIGZsYXJlc1N1cnZpdmVkOiAwLFxuICAgICAgZGlzY292ZXJlZExheWVyczogW10sXG4gICAgfSxcbiAgICBzZWxlY3RlZExheWVyOiBudWxsLFxuICAgIGFjdGl2ZVBvcHVwOiBudWxsLFxuICAgIHNlZW5Qb3B1cHM6IFtdLFxuICAgIHR1dG9yaWFsU3RlcDogLTEsXG4gICAgc3RhdHVzQmFubmVyOiAnT1JCSVRBTCBJTlNFUlRJT04gTk9NSU5BTCBcdTIwMTQgU1RFRVIgSU5UTyBHTE9XSU5HIFNDSUVOQ0UgWk9ORVMnLFxuICAgIGJhbm5lclRvbmU6ICdpbmZvJyxcbiAgICBiYW5uZXJUaW1lcjogNSxcbiAgICBlZGdlR2xvd1B1bHNlOiAwLFxuICAgIGRhbWFnZUZsYXNoOiAwLFxuICAgIHNjYW5CZWFtVGFyZ2V0OiBudWxsLFxuICB9O1xuXG4gIGVuc3VyZVdheXBvaW50cyhzdGF0ZSk7XG4gIHJldHVybiBzdGF0ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0YXJ0TmV3TWlzc2lvbihzdGF0ZTogR2FtZVN0YXRlLCBzaG93VHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgY29uc3QgaHMgPSBzdGF0ZS5oaWdoU2NvcmU7XG4gIGNvbnN0IGZyZXNoID0gY3JlYXRlSW5pdGlhbFN0YXRlKGhzKTtcbiAgT2JqZWN0LmFzc2lnbihzdGF0ZSwgZnJlc2gpO1xuICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgaWYgKHNob3dUdXRvcmlhbCkge1xuICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgc3RhdGUuYWN0aXZlUG9wdXAgPSBUVVRPUklBTF9TVEVQU1swXTtcbiAgICBzdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhpdFRlc3RMYXllcih3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIpOiBMYXllcklkIHwgbnVsbCB7XG4gIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHdvcmxkWCwgd29ybGRZKTtcbiAgaWYgKGRpc3QgPiBHQU5ZTUVERV9SQURJVVMgKyA0KSByZXR1cm4gbnVsbDtcbiAgZm9yIChjb25zdCBsYXllciBvZiBMQVlFUl9SQURJSSkge1xuICAgIGlmIChkaXN0ID49IGxheWVyLmlubmVyICYmIGRpc3QgPD0gbGF5ZXIub3V0ZXIpIHtcbiAgICAgIHJldHVybiBsYXllci5pZDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuICdjcnVzdCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRTaGllbGRNb2RlKHN0YXRlOiBHYW1lU3RhdGUsIG1vZGU6IFNoaWVsZE1vZGUpOiB2b2lkIHtcbiAgc3RhdGUuc2hpZWxkTW9kZSA9IG1vZGU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmlnZ2VyU29sYXJGbGFyZU5vdyhzdGF0ZTogR2FtZVN0YXRlLCBjYj86IFNpbUNhbGxiYWNrcyk6IHZvaWQge1xuICBpZiAoc3RhdGUuZmxhcmUucGhhc2UgIT09ICdjYWxtJykgcmV0dXJuO1xuICBzdGF0ZS5mbGFyZS5waGFzZSA9ICd3YXJuaW5nJztcbiAgc3RhdGUuZmxhcmUudGltZXIgPSA0LjI7XG4gIHN0YXRlLmZsYXJlLnN1cmdlQ291bnQgKz0gMTtcbiAgc3RhdGUuc3RhdHVzQmFubmVyID0gJ1NPTEFSIEZMQVJFIFNVUkdFIElOQ09NSU5HIFx1MjAxNCBSRVJPVVRFIFNISUVMRFMgVE8gUFJPQkUhJztcbiAgc3RhdGUuYmFubmVyVG9uZSA9ICdhbGVydCc7XG4gIHN0YXRlLmJhbm5lclRpbWVyID0gNC41O1xuICBjYj8ub25SYWRpb0FsZXJ0KCk7XG5cbiAgaWYgKCFzdGF0ZS5zZWVuUG9wdXBzLmluY2x1ZGVzKCdmaXJzdF9mbGFyZScpICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzdGF0ZS5hY3RpdmVQb3B1cCkge1xuICAgIHN0YXRlLnNlZW5Qb3B1cHMucHVzaCgnZmlyc3RfZmxhcmUnKTtcbiAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IENPTlRFWFRfUE9QVVBTLmZpcnN0X2ZsYXJlO1xuICAgIGNiPy5vblBvcHVwT3BlbmVkKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gbWFrZVdheXBvaW50KGtpbmQ6IFdheXBvaW50S2luZCwgZXhpc3Rpbmc6IFdheXBvaW50W10pOiBXYXlwb2ludCB7XG4gIGNvbnN0IGlkID0gYHdwXyR7d2F5cG9pbnRTZXErK31gO1xuICAvLyBQaWNrIGEgY2xlYW4gb3JiaXRhbCBwb3NpdGlvbiB0YWlsb3JlZCB0byB0aGUgc2NpZW50aWZpYyBwaGVub21lbm9uXG4gIGxldCB4ID0gMDtcbiAgbGV0IHkgPSAwO1xuICBsZXQgbGFiZWwgPSAnJztcbiAgbGV0IHNob3J0TGFiZWwgPSAnJztcbiAgbGV0IGNvbG9yID0gJyMzOGU4ZmYnO1xuICBsZXQgZGF0YVJld2FyZCA9IDk1O1xuICBsZXQgc2NvcmVSZXdhcmQgPSAyNTA7XG4gIGxldCByYWRpdXMgPSAzNDtcbiAgbGV0IGlzQm9udXMgPSBmYWxzZTtcblxuICBpZiAoa2luZCA9PT0gJ2F1cm9yYV9ub3J0aCcpIHtcbiAgICBjb25zdCBqaXR0ZXIgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NDtcbiAgICB4ID0gaml0dGVyO1xuICAgIHkgPSAtMTcyIC0gTWF0aC5yYW5kb20oKSAqIDI0O1xuICAgIGxhYmVsID0gJ05vcnRoIEF1cm9yYSBPdmFsJztcbiAgICBzaG9ydExhYmVsID0gJ0FVUk9SQSBOJztcbiAgICBjb2xvciA9ICcjNDJmZmI4JztcbiAgICBkYXRhUmV3YXJkID0gMTEwO1xuICAgIHNjb3JlUmV3YXJkID0gMzAwO1xuICB9IGVsc2UgaWYgKGtpbmQgPT09ICdhdXJvcmFfc291dGgnKSB7XG4gICAgY29uc3Qgaml0dGVyID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQ7XG4gICAgeCA9IGppdHRlcjtcbiAgICB5ID0gMTcyICsgTWF0aC5yYW5kb20oKSAqIDI0O1xuICAgIGxhYmVsID0gJ1NvdXRoIEF1cm9yYSBPdmFsJztcbiAgICBzaG9ydExhYmVsID0gJ0FVUk9SQSBTJztcbiAgICBjb2xvciA9ICcjNDJmZmI4JztcbiAgICBkYXRhUmV3YXJkID0gMTEwO1xuICAgIHNjb3JlUmV3YXJkID0gMzAwO1xuICB9IGVsc2UgaWYgKGtpbmQgPT09ICdtYWduZXRvcGF1c2UnKSB7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLlBJICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS4xOyAvLyBKdXBpdGVyLWZhY2luZyBib3cgc2hvY2sgc2lkZSAobGVmdClcbiAgICBjb25zdCByID0gMjQ4ICsgTWF0aC5yYW5kb20oKSAqIDI0O1xuICAgIHggPSBNYXRoLmNvcyhhbmdsZSkgKiByO1xuICAgIHkgPSBNYXRoLnNpbihhbmdsZSkgKiByO1xuICAgIGxhYmVsID0gJ01hZ25ldG9wYXVzZSBCb3VuZGFyeSc7XG4gICAgc2hvcnRMYWJlbCA9ICdNQUdORVRPUEFVU0UnO1xuICAgIGNvbG9yID0gJyM1OGM0ZmYnO1xuICAgIGRhdGFSZXdhcmQgPSAxMjA7XG4gICAgc2NvcmVSZXdhcmQgPSAzMjA7XG4gIH0gZWxzZSBpZiAoa2luZCA9PT0gJ29jZWFuX3JhZGFyJykge1xuICAgIGNvbnN0IGFuZ2xlID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS40OyAvLyBSaWdodCBjdXRhd2F5IGhlbWlzcGhlcmVcbiAgICBjb25zdCByID0gMTY2ICsgTWF0aC5yYW5kb20oKSAqIDIyO1xuICAgIHggPSBNYXRoLmNvcyhhbmdsZSkgKiByO1xuICAgIHkgPSBNYXRoLnNpbihhbmdsZSkgKiByO1xuICAgIGxhYmVsID0gJ1N1YnN1cmZhY2UgT2NlYW4gUmFkYXInO1xuICAgIHNob3J0TGFiZWwgPSAnT0NFQU4gUkFEQVInO1xuICAgIGNvbG9yID0gJyMzOGQyZmYnO1xuICAgIGRhdGFSZXdhcmQgPSAxMDA7XG4gICAgc2NvcmVSZXdhcmQgPSAyODA7XG4gIH0gZWxzZSB7XG4gICAgLy8gZmxhcmVfY3Jlc3RcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguUEkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjk7XG4gICAgY29uc3QgciA9IDIyNTtcbiAgICB4ID0gTWF0aC5jb3MoYW5nbGUpICogcjtcbiAgICB5ID0gTWF0aC5zaW4oYW5nbGUpICogcjtcbiAgICBsYWJlbCA9ICdGbGFyZSBDcmVzdCAoMlx1MDBENyBCb251cyknO1xuICAgIHNob3J0TGFiZWwgPSAnRkxBUkUgQ1JFU1QnO1xuICAgIGNvbG9yID0gJyNmZmJlM2QnO1xuICAgIGRhdGFSZXdhcmQgPSAxODA7XG4gICAgc2NvcmVSZXdhcmQgPSA1NTA7XG4gICAgcmFkaXVzID0gMzg7XG4gICAgaXNCb251cyA9IHRydWU7XG4gIH1cblxuICAvLyBBdm9pZCBvdmVybGFwcGluZyBhbiBleGlzdGluZyB3YXlwb2ludFxuICBmb3IgKGNvbnN0IG90aGVyIG9mIGV4aXN0aW5nKSB7XG4gICAgaWYgKE1hdGguaHlwb3Qob3RoZXIueCAtIHgsIG90aGVyLnkgLSB5KSA8IDg4KSB7XG4gICAgICBjb25zdCBhbHRBbmdsZSA9IE1hdGguYXRhbjIoeSwgeCkgKyAwLjk7XG4gICAgICBjb25zdCByID0gTWF0aC5oeXBvdCh4LCB5KTtcbiAgICAgIHggPSBNYXRoLmNvcyhhbHRBbmdsZSkgKiByO1xuICAgICAgeSA9IE1hdGguc2luKGFsdEFuZ2xlKSAqIHI7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBraW5kLFxuICAgIGxhYmVsLFxuICAgIHNob3J0TGFiZWwsXG4gICAgeCxcbiAgICB5LFxuICAgIHJhZGl1cyxcbiAgICBwcm9ncmVzczogMCxcbiAgICBkYXRhUmV3YXJkLFxuICAgIHNjb3JlUmV3YXJkLFxuICAgIGNvbG9yLFxuICAgIGlzQm9udXMsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGVuc3VyZVdheXBvaW50cyhzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IG5vbkJvbnVzID0gc3RhdGUud2F5cG9pbnRzLmZpbHRlcigodykgPT4gIXcuaXNCb251cyk7XG4gIGNvbnN0IGRlc2lyZWRDb3VudCA9IHN0YXRlLm1pc3Npb24ucGhhc2UgPT09IDEgPyAyIDogMztcbiAgY29uc3QgcG9vbDogV2F5cG9pbnRLaW5kW10gPSBbXG4gICAgJ2F1cm9yYV9ub3J0aCcsXG4gICAgJ29jZWFuX3JhZGFyJyxcbiAgICAnbWFnbmV0b3BhdXNlJyxcbiAgICAnYXVyb3JhX3NvdXRoJyxcbiAgXTtcblxuICB3aGlsZSAobm9uQm9udXMubGVuZ3RoIDwgZGVzaXJlZENvdW50KSB7XG4gICAgY29uc3QgZXhpc3RpbmdLaW5kcyA9IG5ldyBTZXQoc3RhdGUud2F5cG9pbnRzLm1hcCgodykgPT4gdy5raW5kKSk7XG4gICAgY29uc3QgYXZhaWxhYmxlID0gcG9vbC5maWx0ZXIoKGspID0+ICFleGlzdGluZ0tpbmRzLmhhcyhrKSk7XG4gICAgY29uc3QgcGljayA9XG4gICAgICBhdmFpbGFibGUubGVuZ3RoID4gMFxuICAgICAgICA/IGF2YWlsYWJsZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhdmFpbGFibGUubGVuZ3RoKV1cbiAgICAgICAgOiBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgY29uc3Qgd3AgPSBtYWtlV2F5cG9pbnQocGljaywgc3RhdGUud2F5cG9pbnRzKTtcbiAgICBzdGF0ZS53YXlwb2ludHMucHVzaCh3cCk7XG4gICAgbm9uQm9udXMucHVzaCh3cCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gdXBkYXRlTWlzc2lvblBoYXNlKHN0YXRlOiBHYW1lU3RhdGUsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGNvbnN0IG0gPSBzdGF0ZS5taXNzaW9uO1xuICBpZiAobS5waGFzZSA9PT0gMSAmJiBtLnNjaWVuY2VEYXRhID49IDMwMCkge1xuICAgIG0ucGhhc2UgPSAyO1xuICAgIG0ucGhhc2VUaXRsZSA9ICdQaGFzZSAyOiBNYWduZXRvc3BoZXJlICYgT2NlYW4gU3VydmV5JztcbiAgICBtLnRhcmdldERhdGEgPSA3MDA7XG4gICAgc3RhdGUuc2NvcmUgKz0gNDAwO1xuICAgIHN0YXRlLnN0YXR1c0Jhbm5lciA9ICdQSEFTRSAyIFVOTE9DS0VEIFx1MjAxNCBNQVAgTUFHTkVUT1BBVVNFICYgU1VSVklWRSBTT0xBUiBGTEFSRSEnO1xuICAgIHN0YXRlLmJhbm5lclRvbmUgPSAnc3VjY2Vzcyc7XG4gICAgc3RhdGUuYmFubmVyVGltZXIgPSA1O1xuICAgIGNiPy5vblBoYXNlQ29tcGxldGUoKTtcbiAgICBlbnN1cmVXYXlwb2ludHMoc3RhdGUpO1xuICAgIC8vIFF1ZXVlIGEgc29sYXIgZmxhcmUgc29vbiBzbyBQaGFzZSAyIGZlZWxzIGRyYW1hdGljXG4gICAgaWYgKHN0YXRlLmZsYXJlLnBoYXNlID09PSAnY2FsbScgJiYgc3RhdGUuZmxhcmUudGltZXIgPiA4KSB7XG4gICAgICBzdGF0ZS5mbGFyZS50aW1lciA9IDcuNTtcbiAgICB9XG4gIH0gZWxzZSBpZiAobS5waGFzZSA9PT0gMiAmJiBtLnNjaWVuY2VEYXRhID49IDcwMCkge1xuICAgIG0ucGhhc2UgPSAzO1xuICAgIG0ucGhhc2VUaXRsZSA9ICdQaGFzZSAzOiBIaWdoLUVuZXJneSBTb2xhciBTdG9ybSBTdXJ2ZXknO1xuICAgIG0udGFyZ2V0RGF0YSA9IDExNTA7XG4gICAgc3RhdGUuc2NvcmUgKz0gNjAwO1xuICAgIHN0YXRlLnN0YXR1c0Jhbm5lciA9ICdGSU5BTCBQSEFTRSBcdTIwMTQgQ09NUExFVEUgTFVOQVIgT1JCSVQgU1VSVkVZICgxMTUwIERBVEEpISc7XG4gICAgc3RhdGUuYmFubmVyVG9uZSA9ICdzdWNjZXNzJztcbiAgICBzdGF0ZS5iYW5uZXJUaW1lciA9IDU7XG4gICAgY2I/Lm9uUGhhc2VDb21wbGV0ZSgpO1xuICAgIGlmIChzdGF0ZS5mbGFyZS5waGFzZSA9PT0gJ2NhbG0nICYmIHN0YXRlLmZsYXJlLnRpbWVyID4gNikge1xuICAgICAgc3RhdGUuZmxhcmUudGltZXIgPSA1LjU7XG4gICAgfVxuICB9IGVsc2UgaWYgKG0ucGhhc2UgPT09IDMgJiYgbS5zY2llbmNlRGF0YSA+PSAxMTUwKSB7XG4gICAgc3RhdGUuc2NvcmUgKz0gMTAwMCArIE1hdGgucm91bmQoc3RhdGUucHJvYmUuaW50ZWdyaXR5ICogNSk7XG4gICAgaWYgKHN0YXRlLnNjb3JlID4gc3RhdGUuaGlnaFNjb3JlKSB7XG4gICAgICBzdGF0ZS5oaWdoU2NvcmUgPSBzdGF0ZS5zY29yZTtcbiAgICB9XG4gICAgc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIGNiPy5vblBoYXNlQ29tcGxldGUoKTtcbiAgfVxuXG4gIC8vIEtlZXAgZ29hbCB0ZXh0IGNyaXNwIGFuZCB1cC10by1kYXRlXG4gIGlmIChtLnBoYXNlID09PSAxKSB7XG4gICAgbS5waGFzZUdvYWwgPSBgQmFsYW5jZSBDb3JlICYgc2NhbiBTY2llbmNlIFpvbmVzICgke01hdGgubWluKG0uc2NpZW5jZURhdGEsIG0udGFyZ2V0RGF0YSl9LyR7bS50YXJnZXREYXRhfSBEYXRhKWA7XG4gIH0gZWxzZSBpZiAobS5waGFzZSA9PT0gMikge1xuICAgIG0ucGhhc2VHb2FsID0gYFN1cnZleSBBdXJvcmEsIE9jZWFuICYgTWFnbmV0b3BhdXNlICgke01hdGgubWluKG0uc2NpZW5jZURhdGEsIG0udGFyZ2V0RGF0YSl9LyR7bS50YXJnZXREYXRhfSBEYXRhKWA7XG4gIH0gZWxzZSB7XG4gICAgbS5waGFzZUdvYWwgPSBgU3Vydml2ZSBTb2xhciBTdG9ybSAmIGZpbmlzaCBTdXJ2ZXkgKCR7TWF0aC5taW4obS5zY2llbmNlRGF0YSwgbS50YXJnZXREYXRhKX0vJHttLnRhcmdldERhdGF9IERhdGEpYDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcFNpbXVsYXRpb24oXG4gIHN0YXRlOiBHYW1lU3RhdGUsXG4gIGR0UmF3OiBudW1iZXIsXG4gIGlucHV0OiBJbnB1dFN0YXRlLFxuICBjYj86IFNpbUNhbGxiYWNrcyxcbik6IHZvaWQge1xuICBjb25zdCBkdCA9IE1hdGgubWluKE1hdGgubWF4KGR0UmF3LCAwKSwgMC4wNSk7XG4gIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgLy8gT24gdGl0bGUgc2NyZWVuLCBydW4gZ2VudGxlIGxpdmUgc2hvd2Nhc2Ugb3JiaXQgd2l0aG91dCBhbGVydHMvZGFtYWdlXG4gIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBzdGF0ZS50aW1lICs9IGR0O1xuICAgIHN0YXRlLmludGVyaW9yLnRpZGFsQ3ljbGVQaGFzZSArPSBkdCAqIDAuMjU7XG4gICAgc3RhdGUuZWRnZUdsb3dQdWxzZSA9IChNYXRoLnNpbihzdGF0ZS50aW1lICogMi4xKSArIDEpICogMC41O1xuICAgIGNvbnN0IHIgPSAyMDU7XG4gICAgY29uc3Qgb21lZ2EgPSAwLjQyO1xuICAgIGNvbnN0IHRoZXRhID0gc3RhdGUudGltZSAqIG9tZWdhO1xuICAgIHN0YXRlLnByb2JlLnggPSBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgIHN0YXRlLnByb2JlLnkgPSBNYXRoLnNpbih0aGV0YSkgKiByO1xuICAgIHN0YXRlLnByb2JlLnZ4ID0gLU1hdGguc2luKHRoZXRhKSAqIHIgKiBvbWVnYTtcbiAgICBzdGF0ZS5wcm9iZS52eSA9IE1hdGguY29zKHRoZXRhKSAqIHIgKiBvbWVnYTtcbiAgICBzdGF0ZS5wcm9iZS5hbmdsZSA9IE1hdGguYXRhbjIoc3RhdGUucHJvYmUudnksIHN0YXRlLnByb2JlLnZ4KTtcbiAgICBzdGF0ZS5wcm9iZS50cmFpbC5wdXNoKHsgeDogc3RhdGUucHJvYmUueCwgeTogc3RhdGUucHJvYmUueSB9KTtcbiAgICBpZiAoc3RhdGUucHJvYmUudHJhaWwubGVuZ3RoID4gNTUpIHN0YXRlLnByb2JlLnRyYWlsLnNoaWZ0KCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuXG4gIHN0YXRlLnRpbWUgKz0gZHQ7XG4gIHN0YXRlLmVkZ2VHbG93UHVsc2UgPSAoTWF0aC5zaW4oc3RhdGUudGltZSAqIDIuNikgKyAxKSAqIDAuNTtcbiAgc3RhdGUuZGFtYWdlRmxhc2ggPSBNYXRoLm1heCgwLCBzdGF0ZS5kYW1hZ2VGbGFzaCAtIGR0ICogMi4yKTtcbiAgaWYgKHN0YXRlLmJhbm5lclRpbWVyID4gMCkge1xuICAgIHN0YXRlLmJhbm5lclRpbWVyID0gTWF0aC5tYXgoMCwgc3RhdGUuYmFubmVyVGltZXIgLSBkdCk7XG4gIH1cblxuICAvLyAxLiBJbnRlcmlvciBUaGVybWFsICYgRHluYW1vIE1vZGVsXG4gIGNvbnN0IGludGVyID0gc3RhdGUuaW50ZXJpb3I7XG4gIGludGVyLnRpZGFsQ3ljbGVQaGFzZSArPSBkdCAqIChzdGF0ZS5taXNzaW9uLnBoYXNlID49IDIgPyAwLjE5IDogMC4xMik7XG4gIC8vIFN1YnRsZSBKdXBpdGVyIG9yYml0YWwgZWNjZW50cmljaXR5IHB1bGwgKyBzb2xhciBmbGFyZSBpbmR1Y3Rpb24gaGVhdGluZ1xuICBjb25zdCBqdXBpdGVyRHJpZnQgPSBNYXRoLnNpbihpbnRlci50aWRhbEN5Y2xlUGhhc2UpICogOS41O1xuICBjb25zdCBmbGFyZUhlYXQgPSBzdGF0ZS5mbGFyZS5waGFzZSA9PT0gJ2FjdGl2ZScgPyAxMSAqIHN0YXRlLmZsYXJlLmludGVuc2l0eSA6IDA7XG4gIGNvbnN0IHRhcmdldFRlbXAgPSBNYXRoLm1heChcbiAgICA1LFxuICAgIE1hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgaW50ZXIucmFkaW9hY3RpdmVEZWNheSAqIDAuNTQgKyBpbnRlci50aWRhbEZyaWN0aW9uICogMC41NCArIGp1cGl0ZXJEcmlmdCArIGZsYXJlSGVhdCxcbiAgICApLFxuICApO1xuICBpbnRlci5jb3JlVGVtcCArPSAodGFyZ2V0VGVtcCAtIGludGVyLmNvcmVUZW1wKSAqIE1hdGgubWluKDEsIGR0ICogMS4yNSk7XG5cbiAgaWYgKGludGVyLmNvcmVUZW1wIDwgNDApIHtcbiAgICBpbnRlci5zdGF0dXMgPSAnY29sZCc7XG4gIH0gZWxzZSBpZiAoaW50ZXIuY29yZVRlbXAgPiA3MCkge1xuICAgIGludGVyLnN0YXR1cyA9ICdob3QnO1xuICB9IGVsc2Uge1xuICAgIGludGVyLnN0YXR1cyA9ICdvcHRpbWFsJztcbiAgfVxuXG4gIC8vIENvcmUgc3BpbiAmIGludHJpbnNpYyBtYWduZXRpYyBmaWVsZFxuICBjb25zdCB0ZW1wSWRlYWxEaXN0ID0gTWF0aC5hYnMoaW50ZXIuY29yZVRlbXAgLSA1NSk7XG4gIGNvbnN0IHRhcmdldFNwaW4gPVxuICAgIGludGVyLnN0YXR1cyA9PT0gJ2NvbGQnXG4gICAgICA/IE1hdGgubWF4KDAuMTIsIDAuOCAtICg0MCAtIGludGVyLmNvcmVUZW1wKSAqIDAuMDI1KVxuICAgICAgOiBpbnRlci5zdGF0dXMgPT09ICdob3QnXG4gICAgICAgID8gTWF0aC5tYXgoMC40NSwgMC45NSAtIChpbnRlci5jb3JlVGVtcCAtIDcwKSAqIDAuMDE4KVxuICAgICAgICA6IE1hdGgubWluKDEuMCwgMC44OCArICgxNSAtIHRlbXBJZGVhbERpc3QpICogMC4wMDgpO1xuXG4gIGludGVyLmNvcmVTcGluICs9ICh0YXJnZXRTcGluIC0gaW50ZXIuY29yZVNwaW4pICogTWF0aC5taW4oMSwgZHQgKiAxLjQpO1xuXG4gIGNvbnN0IGNvcmVTaGllbGRCb29zdCA9IHN0YXRlLnNoaWVsZE1vZGUgPT09ICdjb3JlJyA/IDIyIDogc3RhdGUuc2hpZWxkTW9kZSA9PT0gJ2JhbGFuY2VkJyA/IDggOiAwO1xuICBjb25zdCBmbGFyZUNvbXByZXNzaW9uID0gc3RhdGUuZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnID8gMTggKiBzdGF0ZS5mbGFyZS5pbnRlbnNpdHkgOiAwO1xuICBjb25zdCB0YXJnZXRNYWcgPSBNYXRoLm1heChcbiAgICAxMixcbiAgICBNYXRoLm1pbigxMDAsIGludGVyLmNvcmVTcGluICogODYgKyBjb3JlU2hpZWxkQm9vc3QgLSBmbGFyZUNvbXByZXNzaW9uKSxcbiAgKTtcbiAgaW50ZXIubWFnbmV0aWNGaWVsZCArPSAodGFyZ2V0TWFnIC0gaW50ZXIubWFnbmV0aWNGaWVsZCkgKiBNYXRoLm1pbigxLCBkdCAqIDEuOCk7XG5cbiAgLy8gTWluaS1hdXJvcmEgaW50ZW5zaXR5IHJpc2VzIHdpdGggbWFnbmV0aWMgZmllbGQgYW5kIGZsYXJlc1xuICBjb25zdCB0YXJnZXRBdXJvcmEgPSBNYXRoLm1pbihcbiAgICAxLFxuICAgIChpbnRlci5tYWduZXRpY0ZpZWxkIC8gMTAwKSAqIDAuODUgKyAoc3RhdGUuZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnID8gMC4zNSA6IDApLFxuICApO1xuICBpbnRlci5hdXJvcmFJbnRlbnNpdHkgKz0gKHRhcmdldEF1cm9yYSAtIGludGVyLmF1cm9yYUludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDIuMik7XG5cbiAgLy8gSW1iYWxhbmNlIHdhcm5pbmcgJiBjb250ZXh0dWFsIHBvcHVwXG4gIGlmIChpbnRlci5zdGF0dXMgIT09ICdvcHRpbWFsJykge1xuICAgIGludGVyLmltYmFsYW5jZVRpbWVyICs9IGR0O1xuICAgIGlmIChpbnRlci5pbWJhbGFuY2VUaW1lciA+IDMuMikge1xuICAgICAgY2I/Lm9uQ29yZVdhcm5pbmcoKTtcbiAgICAgIGlmICghc3RhdGUuc2VlblBvcHVwcy5pbmNsdWRlcygnZmlyc3RfaW1iYWxhbmNlJykgJiYgIXN0YXRlLmFjdGl2ZVBvcHVwKSB7XG4gICAgICAgIHN0YXRlLnNlZW5Qb3B1cHMucHVzaCgnZmlyc3RfaW1iYWxhbmNlJyk7XG4gICAgICAgIHN0YXRlLmFjdGl2ZVBvcHVwID0gQ09OVEVYVF9QT1BVUFMuZmlyc3RfaW1iYWxhbmNlO1xuICAgICAgICBjYj8ub25Qb3B1cE9wZW5lZCgpO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBpbnRlci5pbWJhbGFuY2VUaW1lciA9IE1hdGgubWF4KDAsIGludGVyLmltYmFsYW5jZVRpbWVyIC0gZHQgKiAyKTtcbiAgfVxuXG4gIC8vIDIuIFNvbGFyIEZsYXJlIFN1cmdlIEN5Y2xlXG4gIGNvbnN0IGZsYXJlID0gc3RhdGUuZmxhcmU7XG4gIGZsYXJlLnRpbWVyIC09IGR0O1xuICBpZiAoZmxhcmUucGhhc2UgPT09ICdjYWxtJykge1xuICAgIGZsYXJlLmludGVuc2l0eSA9IE1hdGgubWF4KDAsIGZsYXJlLmludGVuc2l0eSAtIGR0ICogMS4yKTtcbiAgICBpZiAoZmxhcmUudGltZXIgPD0gMCkge1xuICAgICAgdHJpZ2dlclNvbGFyRmxhcmVOb3coc3RhdGUsIGNiKTtcbiAgICAgIGlmIChzdGF0ZS5wYXVzZWQpIHJldHVybjtcbiAgICB9XG4gIH0gZWxzZSBpZiAoZmxhcmUucGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgIGZsYXJlLmludGVuc2l0eSA9IE1hdGgubWluKDAuNDUsIGZsYXJlLmludGVuc2l0eSArIGR0ICogMC4yNSk7XG4gICAgaWYgKGZsYXJlLnRpbWVyIDw9IDApIHtcbiAgICAgIGZsYXJlLnBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICBmbGFyZS50aW1lciA9IDguNTtcbiAgICAgIHN0YXRlLnN0YXR1c0Jhbm5lciA9ICdTT0xBUiBGTEFSRSBTVVJHRSBBQ1RJVkUgXHUyMDE0IENPTExFQ1QgR09MRCBGTEFSRSBDUkVTVCBGT1IgMlx1MDBENyBEQVRBISc7XG4gICAgICBzdGF0ZS5iYW5uZXJUb25lID0gJ2FsZXJ0JztcbiAgICAgIHN0YXRlLmJhbm5lclRpbWVyID0gNDtcbiAgICAgIC8vIFNwYXduIGJvbnVzIEZsYXJlIENyZXN0IHdheXBvaW50XG4gICAgICBpZiAoIXN0YXRlLndheXBvaW50cy5zb21lKCh3KSA9PiB3LmtpbmQgPT09ICdmbGFyZV9jcmVzdCcpKSB7XG4gICAgICAgIGNvbnN0IGNyZXN0ID0gbWFrZVdheXBvaW50KCdmbGFyZV9jcmVzdCcsIHN0YXRlLndheXBvaW50cyk7XG4gICAgICAgIGNyZXN0LmV4cGlyZXNBdCA9IHN0YXRlLnRpbWUgKyA5LjA7XG4gICAgICAgIHN0YXRlLndheXBvaW50cy5wdXNoKGNyZXN0KTtcbiAgICAgIH1cbiAgICB9XG4gIH0gZWxzZSBpZiAoZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnKSB7XG4gICAgZmxhcmUuaW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgZmxhcmUuaW50ZW5zaXR5ICsgZHQgKiAxLjgpO1xuICAgIGZsYXJlLndhdmVPZmZzZXQgPSAoZmxhcmUud2F2ZU9mZnNldCArIGR0ICogMjYwKSAlIDkwMDtcbiAgICBpZiAoZmxhcmUudGltZXIgPD0gMCkge1xuICAgICAgZmxhcmUucGhhc2UgPSAnY2FsbSc7XG4gICAgICBmbGFyZS50aW1lciA9IHN0YXRlLm1pc3Npb24ucGhhc2UgPT09IDMgPyAxNiA6IDIzO1xuICAgICAgc3RhdGUubWlzc2lvbi5mbGFyZXNTdXJ2aXZlZCArPSAxO1xuICAgICAgc3RhdGUuc2NvcmUgKz0gMTgwO1xuICAgICAgc3RhdGUud2F5cG9pbnRzID0gc3RhdGUud2F5cG9pbnRzLmZpbHRlcigodykgPT4gIXcuaXNCb251cyk7XG4gICAgICBzdGF0ZS5zdGF0dXNCYW5uZXIgPSAnU09MQVIgRkxBUkUgUEFTU0VEIFx1MjAxNCBNQUdORVRPU1BIRVJFIFNUQUJJTElaSU5HICgrMTgwIFNDT1JFKSc7XG4gICAgICBzdGF0ZS5iYW5uZXJUb25lID0gJ3N1Y2Nlc3MnO1xuICAgICAgc3RhdGUuYmFubmVyVGltZXIgPSAzLjg7XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gT3JiaXRhbCBQcm9iZSBTdGVlcmluZyAmIFBoeXNpY3NcbiAgY29uc3QgcHJvYmUgPSBzdGF0ZS5wcm9iZTtcbiAgY29uc3QgZGlzdCA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QocHJvYmUueCwgcHJvYmUueSkpO1xuICBjb25zdCBueCA9IHByb2JlLnggLyBkaXN0O1xuICBjb25zdCBueSA9IHByb2JlLnkgLyBkaXN0O1xuXG4gIC8vIEdyYXZpdHkgdG93YXJkIEdhbnltZWRlXG4gIGNvbnN0IGdyYXZBY2NlbCA9IEdSQVZJVFlfTVUgLyAoZGlzdCAqIGRpc3QpO1xuICBsZXQgYXggPSAtbnggKiBncmF2QWNjZWw7XG4gIGxldCBheSA9IC1ueSAqIGdyYXZBY2NlbDtcblxuICAvLyBQbGF5ZXIgdGhydXN0ZXIgaW5wdXRcbiAgY29uc3QgdGhydXN0UG93ZXIgPSAxOTU7XG4gIGxldCB0aHJ1c3RYID0gMDtcbiAgbGV0IHRocnVzdFkgPSAwO1xuXG4gIGlmIChpbnB1dC5sZWZ0KSB0aHJ1c3RYIC09IDE7XG4gIGlmIChpbnB1dC5yaWdodCkgdGhydXN0WCArPSAxO1xuICBpZiAoaW5wdXQudXApIHRocnVzdFkgLT0gMTtcbiAgaWYgKGlucHV0LmRvd24pIHRocnVzdFkgKz0gMTtcblxuICBpZiAoaW5wdXQucG9pbnRlckFjdGl2ZSAmJiBpbnB1dC5wb2ludGVyVGFyZ2V0KSB7XG4gICAgY29uc3QgZHggPSBpbnB1dC5wb2ludGVyVGFyZ2V0LnggLSBwcm9iZS54O1xuICAgIGNvbnN0IGR5ID0gaW5wdXQucG9pbnRlclRhcmdldC55IC0gcHJvYmUueTtcbiAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChkID4gMTQpIHtcbiAgICAgIHRocnVzdFggPSBkeCAvIGQ7XG4gICAgICB0aHJ1c3RZID0gZHkgLyBkO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHRocnVzdE1hZyA9IE1hdGguaHlwb3QodGhydXN0WCwgdGhydXN0WSk7XG4gIGlmICh0aHJ1c3RNYWcgPiAwLjAxKSB7XG4gICAgYXggKz0gKHRocnVzdFggLyB0aHJ1c3RNYWcpICogdGhydXN0UG93ZXI7XG4gICAgYXkgKz0gKHRocnVzdFkgLyB0aHJ1c3RNYWcpICogdGhydXN0UG93ZXI7XG4gICAgcHJvYmUudGhydXN0aW5nID0gdHJ1ZTtcbiAgICBjYj8ub25UaHJ1c3RlcigpO1xuICB9IGVsc2Uge1xuICAgIHByb2JlLnRocnVzdGluZyA9IGZhbHNlO1xuICB9XG5cbiAgLy8gU3RhYmlsaXplIE9yYml0IEFzc2lzdDogZ2VudGx5IGNpcmN1bGFyaXplcyB2ZWxvY2l0eSBhdCBjdXJyZW50IGFsdGl0dWRlXG4gIHByb2JlLnN0YWJpbGl6aW5nID0gaW5wdXQuc3RhYmlsaXplO1xuICBpZiAoaW5wdXQuc3RhYmlsaXplKSB7XG4gICAgY29uc3QgdGFyZ2V0U3BlZWQgPSBNYXRoLnNxcnQoR1JBVklUWV9NVSAvIE1hdGgubWF4KE9SQklUX01JTl9SICsgMTIsIGRpc3QpKTtcbiAgICAvLyBQaWNrIHRhbmdlbnQgZGlyZWN0aW9uIG1hdGNoaW5nIGN1cnJlbnQgYW5ndWxhciBtb21lbnR1bSBzaWduXG4gICAgY29uc3QgY3Jvc3MgPSBwcm9iZS54ICogcHJvYmUudnkgLSBwcm9iZS55ICogcHJvYmUudng7XG4gICAgY29uc3QgZGlyID0gY3Jvc3MgPj0gMCA/IDEgOiAtMTtcbiAgICBjb25zdCB0eCA9IC1ueSAqIGRpcjtcbiAgICBjb25zdCB0eSA9IG54ICogZGlyO1xuICAgIGNvbnN0IGRlc2lyZWRWeCA9IHR4ICogdGFyZ2V0U3BlZWQ7XG4gICAgY29uc3QgZGVzaXJlZFZ5ID0gdHkgKiB0YXJnZXRTcGVlZDtcbiAgICBwcm9iZS52eCArPSAoZGVzaXJlZFZ4IC0gcHJvYmUudngpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpO1xuICAgIHByb2JlLnZ5ICs9IChkZXNpcmVkVnkgLSBwcm9iZS52eSkgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gIH1cblxuICAvLyBBcHBseSBhY2NlbGVyYXRpb24gJiBsaWdodCB2ZWxvY2l0eSBjYXBcbiAgcHJvYmUudnggKz0gYXggKiBkdDtcbiAgcHJvYmUudnkgKz0gYXkgKiBkdDtcblxuICAvLyBHZW50bGUgb3JiaXRhbCBkYW1waW5nIHNvIG9yYml0cyBzdGF5IGZ1biBhbmQgbmV2ZXIgc2xpbmcgb3V0IHRvIGluZmluaXR5XG4gIGNvbnN0IG1heFNwZWVkID0gMjM1O1xuICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QocHJvYmUudngsIHByb2JlLnZ5KTtcbiAgaWYgKHNwZWVkID4gbWF4U3BlZWQpIHtcbiAgICBwcm9iZS52eCA9IChwcm9iZS52eCAvIHNwZWVkKSAqIG1heFNwZWVkO1xuICAgIHByb2JlLnZ5ID0gKHByb2JlLnZ5IC8gc3BlZWQpICogbWF4U3BlZWQ7XG4gIH1cblxuICBwcm9iZS54ICs9IHByb2JlLnZ4ICogZHQ7XG4gIHByb2JlLnkgKz0gcHJvYmUudnkgKiBkdDtcblxuICAvLyBBbHRpdHVkZSBib3VuZHM6IGdlbnRsZSBjcnVzdCBib3VuY2UgJiBvdXRlciB0ZXRoZXJcbiAgY29uc3QgbmV3RGlzdCA9IE1hdGguaHlwb3QocHJvYmUueCwgcHJvYmUueSk7XG4gIGlmIChuZXdEaXN0IDwgT1JCSVRfTUlOX1IpIHtcbiAgICBjb25zdCB1eCA9IHByb2JlLnggLyBNYXRoLm1heCgxLCBuZXdEaXN0KTtcbiAgICBjb25zdCB1eSA9IHByb2JlLnkgLyBNYXRoLm1heCgxLCBuZXdEaXN0KTtcbiAgICBwcm9iZS54ID0gdXggKiBPUkJJVF9NSU5fUjtcbiAgICBwcm9iZS55ID0gdXkgKiBPUkJJVF9NSU5fUjtcbiAgICAvLyBSZWZsZWN0IGlud2FyZCByYWRpYWwgdmVsb2NpdHkgZ2VudGx5IGFuZCBudWRnZSB1cHdhcmRcbiAgICBjb25zdCB2UmFkID0gcHJvYmUudnggKiB1eCArIHByb2JlLnZ5ICogdXk7XG4gICAgaWYgKHZSYWQgPCAwKSB7XG4gICAgICBwcm9iZS52eCAtPSAxLjUgKiB2UmFkICogdXg7XG4gICAgICBwcm9iZS52eSAtPSAxLjUgKiB2UmFkICogdXk7XG4gICAgfVxuICAgIHByb2JlLmludGVncml0eSA9IE1hdGgubWF4KDAsIHByb2JlLmludGVncml0eSAtIDggKiBkdCAqIDYpO1xuICAgIHN0YXRlLmRhbWFnZUZsYXNoID0gMC42O1xuICAgIHN0YXRlLnN0YXR1c0Jhbm5lciA9ICdMT1cgQUxUSVRVREUgV0FSTklORyBcdTIwMTQgVEhSVVNUIE9VVFdBUkQgT1IgU1RBQklMSVpFIE9SQklUISc7XG4gICAgc3RhdGUuYmFubmVyVG9uZSA9ICd3YXJuJztcbiAgICBzdGF0ZS5iYW5uZXJUaW1lciA9IDIuMDtcbiAgfSBlbHNlIGlmIChuZXdEaXN0ID4gT1JCSVRfTUFYX1IpIHtcbiAgICBjb25zdCB1eCA9IHByb2JlLnggLyBuZXdEaXN0O1xuICAgIGNvbnN0IHV5ID0gcHJvYmUueSAvIG5ld0Rpc3Q7XG4gICAgcHJvYmUueCA9IHV4ICogT1JCSVRfTUFYX1I7XG4gICAgcHJvYmUueSA9IHV5ICogT1JCSVRfTUFYX1I7XG4gICAgY29uc3QgdlJhZCA9IHByb2JlLnZ4ICogdXggKyBwcm9iZS52eSAqIHV5O1xuICAgIGlmICh2UmFkID4gMCkge1xuICAgICAgcHJvYmUudnggLT0gMS4yICogdlJhZCAqIHV4O1xuICAgICAgcHJvYmUudnkgLT0gMS4yICogdlJhZCAqIHV5O1xuICAgIH1cbiAgfVxuXG4gIGlmIChNYXRoLmh5cG90KHByb2JlLnZ4LCBwcm9iZS52eSkgPiA0KSB7XG4gICAgcHJvYmUuYW5nbGUgPSBNYXRoLmF0YW4yKHByb2JlLnZ5LCBwcm9iZS52eCk7XG4gIH1cblxuICAvLyBUcmFpbCB1cGRhdGVcbiAgY29uc3QgbGFzdFRyYWlsID0gcHJvYmUudHJhaWxbcHJvYmUudHJhaWwubGVuZ3RoIC0gMV07XG4gIGlmICghbGFzdFRyYWlsIHx8IE1hdGguaHlwb3QocHJvYmUueCAtIGxhc3RUcmFpbC54LCBwcm9iZS55IC0gbGFzdFRyYWlsLnkpID4gNykge1xuICAgIHByb2JlLnRyYWlsLnB1c2goeyB4OiBwcm9iZS54LCB5OiBwcm9iZS55IH0pO1xuICAgIGlmIChwcm9iZS50cmFpbC5sZW5ndGggPiA2NCkgcHJvYmUudHJhaWwuc2hpZnQoKTtcbiAgfVxuXG4gIC8vIDQuIFJhZGlhdGlvbiAmIFRoZXJtYWwgSHVsbCBJbnRlZ3JpdHlcbiAgbGV0IGRhbWFnZVJhdGUgPSAwO1xuICBpZiAoZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnKSB7XG4gICAgY29uc3QgbWFnbmV0b3BhdXNlUiA9IDE2NSArIChpbnRlci5tYWduZXRpY0ZpZWxkIC8gMTAwKSAqIDExNTtcbiAgICBjb25zdCBvdXRzaWRlQnViYmxlID0gbmV3RGlzdCA+IG1hZ25ldG9wYXVzZVI7XG4gICAgaWYgKHN0YXRlLnNoaWVsZE1vZGUgPT09ICdwcm9iZScpIHtcbiAgICAgIGRhbWFnZVJhdGUgKz0gb3V0c2lkZUJ1YmJsZSA/IDEuNSA6IDA7IC8vIFByb2JlIHNoaWVsZCBwcm90ZWN0cyB3ZWxsIVxuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2hpZWxkTW9kZSA9PT0gJ2JhbGFuY2VkJykge1xuICAgICAgZGFtYWdlUmF0ZSArPSBvdXRzaWRlQnViYmxlID8gOS4wIDogNC4yO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBjb3JlIG1vZGUgbGVhdmVzIHByb2JlIHNsaWdodGx5IG1vcmUgZXhwb3NlZFxuICAgICAgZGFtYWdlUmF0ZSArPSBvdXRzaWRlQnViYmxlID8gMTEuNSA6IDUuNTtcbiAgICB9XG4gIH1cbiAgaWYgKGludGVyLnN0YXR1cyA9PT0gJ2hvdCcgJiYgbmV3RGlzdCA8IDE4MCkge1xuICAgIGRhbWFnZVJhdGUgKz0gMy4wO1xuICB9XG4gIGlmIChpbnRlci5tYWduZXRpY0ZpZWxkIDwgMjgpIHtcbiAgICBkYW1hZ2VSYXRlICs9IDIuMjtcbiAgfVxuXG4gIGlmIChkYW1hZ2VSYXRlID4gMCkge1xuICAgIHByb2JlLmludGVncml0eSA9IE1hdGgubWF4KDAsIHByb2JlLmludGVncml0eSAtIGRhbWFnZVJhdGUgKiBkdCk7XG4gICAgaWYgKGRhbWFnZVJhdGUgPj0gNCkge1xuICAgICAgc3RhdGUuZGFtYWdlRmxhc2ggPSBNYXRoLm1heChzdGF0ZS5kYW1hZ2VGbGFzaCwgMC4zNSk7XG4gICAgfVxuICB9IGVsc2UgaWYgKGZsYXJlLnBoYXNlID09PSAnY2FsbScgJiYgaW50ZXIuc3RhdHVzID09PSAnb3B0aW1hbCcpIHtcbiAgICAvLyBTbG93IHNlbGYtcmVwYWlyL2Nvb2xpbmcgaW4gY2FsbSBvcHRpbWFsIGNvbmRpdGlvbnNcbiAgICBwcm9iZS5pbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHByb2JlLmludGVncml0eSArIDIuNCAqIGR0KTtcbiAgfVxuXG4gIGlmIChwcm9iZS5pbnRlZ3JpdHkgPD0gMCkge1xuICAgIGlmIChzdGF0ZS5zY29yZSA+IHN0YXRlLmhpZ2hTY29yZSkge1xuICAgICAgc3RhdGUuaGlnaFNjb3JlID0gc3RhdGUuc2NvcmU7XG4gICAgfVxuICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gNS4gV2F5cG9pbnQgU2Nhbm5pbmcgJiBTY2llbmNlIERhdGEgQ29sbGVjdGlvblxuICBwcm9iZS5zY2FubmluZ1dheXBvaW50SWQgPSBudWxsO1xuICBzdGF0ZS5zY2FuQmVhbVRhcmdldCA9IG51bGw7XG4gIGNvbnN0IGNvbXBsZXRlZElkczogc3RyaW5nW10gPSBbXTtcblxuICBmb3IgKGNvbnN0IHdwIG9mIHN0YXRlLndheXBvaW50cykge1xuICAgIGlmICh3cC5leHBpcmVzQXQgJiYgc3RhdGUudGltZSA+IHdwLmV4cGlyZXNBdCkge1xuICAgICAgY29tcGxldGVkSWRzLnB1c2god3AuaWQpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHByb2JlLnggLSB3cC54LCBwcm9iZS55IC0gd3AueSk7XG4gICAgaWYgKGQgPD0gd3AucmFkaXVzICsgMTgpIHtcbiAgICAgIHByb2JlLnNjYW5uaW5nV2F5cG9pbnRJZCA9IHdwLmlkO1xuICAgICAgLy8gU2Nhbm5pbmcgaXMgZmFzdGVyIHdoZW4gY29yZSBkeW5hbW8gaXMgc3Ryb25nXG4gICAgICBjb25zdCBzY2FuUmF0ZSA9IDAuNDggKyAoaW50ZXIubWFnbmV0aWNGaWVsZCAvIDEwMCkgKiAwLjIyO1xuICAgICAgd3AucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB3cC5wcm9ncmVzcyArIHNjYW5SYXRlICogZHQpO1xuICAgICAgc3RhdGUuc2NhbkJlYW1UYXJnZXQgPSB7IHg6IHdwLngsIHk6IHdwLnkgfTtcbiAgICAgIGNiPy5vbkRhdGFQaW5nKHdwLnByb2dyZXNzKTtcblxuICAgICAgaWYgKHdwLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgY29tcGxldGVkSWRzLnB1c2god3AuaWQpO1xuICAgICAgICBjb25zdCBvcHRpbWFsQm9udXMgPSBpbnRlci5zdGF0dXMgPT09ICdvcHRpbWFsJyA/IDEuMTUgOiAwLjg1O1xuICAgICAgICBjb25zdCBnYWluZWREYXRhID0gTWF0aC5yb3VuZCh3cC5kYXRhUmV3YXJkICogb3B0aW1hbEJvbnVzKTtcbiAgICAgICAgY29uc3QgZ2FpbmVkU2NvcmUgPSBNYXRoLnJvdW5kKHdwLnNjb3JlUmV3YXJkICogb3B0aW1hbEJvbnVzKTtcbiAgICAgICAgc3RhdGUubWlzc2lvbi5zY2llbmNlRGF0YSArPSBnYWluZWREYXRhO1xuICAgICAgICBzdGF0ZS5taXNzaW9uLndheXBvaW50c0NvbXBsZXRlZCArPSAxO1xuICAgICAgICBzdGF0ZS5zY29yZSArPSBnYWluZWRTY29yZTtcbiAgICAgICAgaWYgKHN0YXRlLnNjb3JlID4gc3RhdGUuaGlnaFNjb3JlKSB7XG4gICAgICAgICAgc3RhdGUuaGlnaFNjb3JlID0gc3RhdGUuc2NvcmU7XG4gICAgICAgIH1cbiAgICAgICAgc3RhdGUuc3RhdHVzQmFubmVyID0gYCR7d3AubGFiZWwudG9VcHBlckNhc2UoKX0gU0NBTk5FRCEgKyR7Z2FpbmVkRGF0YX0gREFUQSBcdTIwMjIgKyR7Z2FpbmVkU2NvcmV9IFBUU2A7XG4gICAgICAgIHN0YXRlLmJhbm5lclRvbmUgPSAnc3VjY2Vzcyc7XG4gICAgICAgIHN0YXRlLmJhbm5lclRpbWVyID0gMy4yO1xuICAgICAgICBjYj8ub25XYXlwb2ludENvbXBsZXRlKCk7XG5cbiAgICAgICAgLy8gQ29udGV4dHVhbCBlZHVjYXRpb25hbCBwb3B1cHMgb24gZmlyc3QgZGlzY292ZXJpZXNcbiAgICAgICAgaWYgKFxuICAgICAgICAgICh3cC5raW5kID09PSAnYXVyb3JhX25vcnRoJyB8fCB3cC5raW5kID09PSAnYXVyb3JhX3NvdXRoJykgJiZcbiAgICAgICAgICAhc3RhdGUuc2VlblBvcHVwcy5pbmNsdWRlcygnZmlyc3RfYXVyb3JhJykgJiZcbiAgICAgICAgICAhc3RhdGUuYWN0aXZlUG9wdXBcbiAgICAgICAgKSB7XG4gICAgICAgICAgc3RhdGUuc2VlblBvcHVwcy5wdXNoKCdmaXJzdF9hdXJvcmEnKTtcbiAgICAgICAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IENPTlRFWFRfUE9QVVBTLmZpcnN0X2F1cm9yYTtcbiAgICAgICAgICBjYj8ub25Qb3B1cE9wZW5lZCgpO1xuICAgICAgICB9IGVsc2UgaWYgKCFzdGF0ZS5zZWVuUG9wdXBzLmluY2x1ZGVzKCdmaXJzdF93YXlwb2ludCcpICYmICFzdGF0ZS5hY3RpdmVQb3B1cCkge1xuICAgICAgICAgIHN0YXRlLnNlZW5Qb3B1cHMucHVzaCgnZmlyc3Rfd2F5cG9pbnQnKTtcbiAgICAgICAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IENPTlRFWFRfUE9QVVBTLmZpcnN0X3dheXBvaW50O1xuICAgICAgICAgIGNiPy5vblBvcHVwT3BlbmVkKCk7XG4gICAgICAgIH1cblxuICAgICAgICB1cGRhdGVNaXNzaW9uUGhhc2Uoc3RhdGUsIGNiKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH0gZWxzZSBpZiAod3AucHJvZ3Jlc3MgPiAwKSB7XG4gICAgICB3cC5wcm9ncmVzcyA9IE1hdGgubWF4KDAsIHdwLnByb2dyZXNzIC0gMC4xNCAqIGR0KTtcbiAgICB9XG4gIH1cblxuICBpZiAoY29tcGxldGVkSWRzLmxlbmd0aCA+IDApIHtcbiAgICBzdGF0ZS53YXlwb2ludHMgPSBzdGF0ZS53YXlwb2ludHMuZmlsdGVyKCh3KSA9PiAhY29tcGxldGVkSWRzLmluY2x1ZGVzKHcuaWQpKTtcbiAgICBlbnN1cmVXYXlwb2ludHMoc3RhdGUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR0FOWU1FREVfUkFESVVTLCBMQVlFUl9SQURJSSB9IGZyb20gJy4uL3NpbS9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgRmxhcmVQYXJ0aWNsZSwgR2FtZVN0YXRlLCBMYXllcklkLCBTdGFyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFZpZXdwb3J0VHJhbnNmb3JtIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGNlbnRlclg6IG51bWJlcjtcbiAgY2VudGVyWTogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyOyAvLyB3b3JsZCB1bml0cyAtPiBDU1MgcGl4ZWxzXG59XG5cbmV4cG9ydCBjbGFzcyBDYW52YXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzdGFyczogU3RhcltdID0gW107XG4gIHByaXZhdGUgZmxhcmVQYXJ0aWNsZXM6IEZsYXJlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHByb2JlSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHByb2JlUmVhZHkgPSBmYWxzZTtcbiAgcHVibGljIHZpZXc6IFZpZXdwb3J0VHJhbnNmb3JtID0ge1xuICAgIHdpZHRoOiAxMjgwLFxuICAgIGhlaWdodDogNzIwLFxuICAgIGNlbnRlclg6IDY0MCxcbiAgICBjZW50ZXJZOiAzNjAsXG4gICAgc2NhbGU6IDEsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBzZWVkZWQtZmVlbCBzdGFyZmllbGRcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE1MDsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiAoTWF0aC5zaW4oaSAqIDEyLjk4OTgpICogNDM3NTguNTQ1MykgJSAxLFxuICAgICAgICB5OiAoTWF0aC5zaW4oaSAqIDc4LjIzMykgKiA0Mzc1OC41NDUzKSAlIDEsXG4gICAgICAgIHNpemU6IDAuNyArIChpICUgNSkgKiAwLjM1LFxuICAgICAgICB0d2lua2xlUGhhc2U6IGkgKiAxLjM3LFxuICAgICAgICB0d2lua2xlU3BlZWQ6IDEuMiArIChpICUgNCkgKiAwLjU1LFxuICAgICAgICBicmlnaHRuZXNzOiAwLjM1ICsgKGkgJSA3KSAqIDAuMDksXG4gICAgICB9KTtcbiAgICB9XG4gICAgLy8gTm9ybWFsaXplIG5lZ2F0aXZlIHNpbiBmcmFjdGlvbnMgdG8gWzAsIDFdXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIHMueCA9IE1hdGguYWJzKHMueCk7XG4gICAgICBzLnkgPSBNYXRoLmFicyhzLnkpO1xuICAgIH1cblxuICAgIC8vIFBvb2wgb2Ygc29sYXIgZmxhcmUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLmZsYXJlUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA2LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBhbHBoYTogMC40ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgaHVlOiAyNSArIE1hdGgucmFuZG9tKCkgKiA0MCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucHJvYmVJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLnByb2JlSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMucHJvYmVSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLnByb2JlSW1nLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9qdWljZV9wcm9iZS5wbmcnO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3NzVyA9IE1hdGgubWF4KDMyMCwgTWF0aC5mbG9vcihyZWN0LndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoKSk7XG4gICAgY29uc3QgY3NzSCA9IE1hdGgubWF4KDMyMCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcihjc3NXICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGNzc0ggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICAvLyBGaXQgd29ybGQgcmFkaXVzICh+MzM1IHVuaXRzKSBjb21mb3J0YWJseSBpbnNpZGUgdGhlIHNhZmUgY2VudGVyIGFyZWFcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gY3NzSCA+IGNzc1cgKiAxLjA1O1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IGNzc1cgPCA3NjAgfHwgY3NzSCA8IDUyMDtcbiAgICBjb25zdCBhdmFpbFcgPSBjc3NXICogKGlzUG9ydHJhaXQgPyAwLjk0IDogMC44OCk7XG4gICAgY29uc3QgYXZhaWxIID0gY3NzSCAqIChpc1BvcnRyYWl0ID8gMC42IDogaXNDb21wYWN0ID8gMC43MiA6IDAuNzgpO1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKTtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KDAuNDIsIE1hdGgubWluKDEuMjUsIG1pbkRpbSAvIDY1MCkpO1xuXG4gICAgLy8gU2hpZnQgY2VudGVyIHNsaWdodGx5IHJpZ2h0IG9mIEp1cGl0ZXIncyBsaW1iIGFuZCBzbGlnaHRseSBhYm92ZSBib3R0b20gY29udHJvbHNcbiAgICBjb25zdCBjZW50ZXJYID0gY3NzVyAqIChpc1BvcnRyYWl0ID8gMC41MiA6IDAuNTMpO1xuICAgIGNvbnN0IGNlbnRlclkgPSBjc3NIICogKGlzUG9ydHJhaXQgPyAwLjQ1IDogaXNDb21wYWN0ID8gMC40OCA6IDAuNDkpO1xuXG4gICAgdGhpcy52aWV3ID0geyB3aWR0aDogY3NzVywgaGVpZ2h0OiBjc3NILCBjZW50ZXJYLCBjZW50ZXJZLCBzY2FsZSB9O1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvV29ybGQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBzeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3Qgc3kgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMudmlldy5jZW50ZXJYKSAvIHRoaXMudmlldy5zY2FsZSxcbiAgICAgIHk6IChzeSAtIHRoaXMudmlldy5jZW50ZXJZKSAvIHRoaXMudmlldy5zY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogR2FtZVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBjZW50ZXJYLCBjZW50ZXJZLCBzY2FsZSB9ID0gdGhpcy52aWV3O1xuXG4gICAgLy8gMS4gRGVlcCBzcGFjZSBiYWNrZ3JvdW5kIGdyYWRpZW50XG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgY2VudGVyWCAqIDAuNCxcbiAgICAgIGNlbnRlclkgKiAwLjcsXG4gICAgICA0MCxcbiAgICAgIGNlbnRlclgsXG4gICAgICBjZW50ZXJZLFxuICAgICAgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjk1LFxuICAgICk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhMTQyOCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzA2MGMxYScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwMjA1MGMnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDIuIFN1YnRsZSBzdGFyZmllbGRcbiAgICB0aGlzLmRyYXdTdGFycyhzdGF0ZS50aW1lKTtcblxuICAgIC8vIDMuIERpc3RhbnQgSnVwaXRlciBiYW5kZWQgbGltYiAmIHN3ZWVwaW5nIG1hZ25ldG9zcGhlcmljIGZpZWxkIGxpbmVzXG4gICAgdGhpcy5kcmF3SnVwaXRlckFuZEZpZWxkKHN0YXRlKTtcblxuICAgIC8vIDQuIFdvcmxkLXNwYWNlIHJlbmRlciBhcm91bmQgR2FueW1lZGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY2VudGVyWCwgY2VudGVyWSk7XG4gICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG5cbiAgICAvLyBOZXN0ZWQgR2FueW1lZGUgTWFnbmV0b3NwaGVyZSAmIHB1bHNpbmcgZWRnZSBnbG93XG4gICAgdGhpcy5kcmF3R2FueW1lZGVNYWduZXRvc3BoZXJlKHN0YXRlKTtcblxuICAgIC8vIE9yYml0IHJlZmVyZW5jZSByaW5nc1xuICAgIHRoaXMuZHJhd09yYml0R3VpZGVzKHN0YXRlKTtcblxuICAgIC8vIEdhbnltZWRlIGJvZHk6IEdyb292ZWQgSWNlIFRlcnJhaW4gKGxlZnQpICsgTXVsdGktTGF5ZXIgQ3Jvc3MtU2VjdGlvbiAocmlnaHQpXG4gICAgdGhpcy5kcmF3R2FueW1lZGVCb2R5KHN0YXRlKTtcblxuICAgIC8vIE1pbmktQXVyb3JhcyBhdCBOb3J0aCAmIFNvdXRoIHBvbGVzXG4gICAgdGhpcy5kcmF3TWluaUF1cm9yYXMoc3RhdGUpO1xuXG4gICAgLy8gU2NpZW5jZSBXYXlwb2ludHMgJiB0ZWxlbWV0cnkgc2NhbiBiZWFtIChnYW1lcGxheSBvbmx5KVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1dheXBvaW50cyhzdGF0ZSk7XG4gICAgfVxuXG4gICAgLy8gUHJvYmUgb3JiaXRhbCB0cmFpbCAmIEpVSUNFIHByb2JlXG4gICAgdGhpcy5kcmF3UHJvYmUoc3RhdGUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDUuIFNvbGFyIEZsYXJlIFN1cmdlIHBhcnRpY2xlIHdhdmUgJiBwdWxzaW5nIHNjcmVlbiBlZGdlIGdsb3dcbiAgICB0aGlzLmRyYXdTb2xhckZsYXJlT3ZlcmxheShzdGF0ZSwgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnModGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnZpZXc7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRpbWUgKiBzLnR3aW5rbGVTcGVlZCArIHMudHdpbmtsZVBoYXNlKTtcbiAgICAgIGNvbnN0IGFscGhhID0gcy5icmlnaHRuZXNzICogdHdpbmtsZTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTAsIDIzMiwgMjU1LCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHdpZHRoLCBzLnkgKiBoZWlnaHQsIHMuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdKdXBpdGVyQW5kRmllbGQoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgY2VudGVyWCwgY2VudGVyWSB9ID0gdGhpcy52aWV3O1xuICAgIGNvbnN0IGp1cFIgPSBNYXRoLm1heChoZWlnaHQgKiAwLjcyLCAzNDApO1xuICAgIGNvbnN0IGp1cFggPSAtanVwUiAqIDAuODQ7XG4gICAgY29uc3QganVwWSA9IGhlaWdodCAqIDAuNTtcblxuICAgIC8vIFN3ZWVwaW5nIEp1cGl0ZXIgbWFnbmV0aWMgZmllbGQgbGluZXMgYWNyb3NzIGRlZXAgc3BhY2VcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGZsYXJlQm9vc3QgPSBzdGF0ZS5mbGFyZS5pbnRlbnNpdHk7XG4gICAgY29uc3QgbGluZUNvdW50ID0gNztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbmVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gKGkgLyAobGluZUNvdW50IC0gMSkpICogMiAtIDE7IC8vIC0xLi4xXG4gICAgICBjb25zdCBzcHJlYWRZID0gaGVpZ2h0ICogMC40OCAqIHQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMSArIDAuMDUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogMS44ICsgaSAqIDAuOSkgKyBmbGFyZUJvb3N0ICogMC4yMjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIGZsYXJlQm9vc3QgPiAwLjJcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgMTMwLCAyMTAsICR7cHVsc2UudG9GaXhlZCgzKX0pYFxuICAgICAgICAgIDogYHJnYmEoMTQ4LCAxMTgsIDI1NSwgJHtwdWxzZS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMiArIGZsYXJlQm9vc3QgKiAxLjE7XG4gICAgICBjdHguc2V0TGluZURhc2goWzgsIDEwXSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtc3RhdGUudGltZSAqICgyMiArIGZsYXJlQm9vc3QgKiA5MCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGp1cFggKyBqdXBSICogMC44OCwganVwWSArIHNwcmVhZFkgKiAwLjQ1KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKFxuICAgICAgICB3aWR0aCAqIDAuMjYsXG4gICAgICAgIGp1cFkgKyBzcHJlYWRZICogMS4xNSxcbiAgICAgICAgY2VudGVyWCArIHdpZHRoICogMC4yMixcbiAgICAgICAgY2VudGVyWSArIHNwcmVhZFkgKiAwLjk1LFxuICAgICAgICB3aWR0aCArIDMwLFxuICAgICAgICBjZW50ZXJZICsgc3ByZWFkWSAqIDAuNzUsXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBKdXBpdGVyIGF0bW9zcGhlcmljIG91dGVyIGhhbG9cbiAgICBjb25zdCBoYWxvR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChqdXBYLCBqdXBZLCBqdXBSICogMC45MiwganVwWCwganVwWSwganVwUiAqIDEuMjIpO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcChcbiAgICAgIDAsXG4gICAgICBmbGFyZUJvb3N0ID4gMC4yNSA/ICdyZ2JhKDI1NSwgMTQ1LCA5NSwgMC4zNCknIDogJ3JnYmEoMjM1LCAxNjgsIDEwOCwgMC4yMiknLFxuICAgICk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzNSwgMTY4LCAxMDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG9HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGp1cFgsIGp1cFksIGp1cFIgKiAxLjIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEp1cGl0ZXIgY2xpcHBlZCBiYW5kZWQgbGltYlxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoanVwWCwganVwWSwganVwUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjb25zdCBiYXNlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChqdXBYLCBqdXBZIC0ganVwUiwganVwWCArIGp1cFIsIGp1cFkgKyBqdXBSKTtcbiAgICBiYXNlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM2YTQ2MzUnKTtcbiAgICBiYXNlR3JhZC5hZGRDb2xvclN0b3AoMC4zLCAnI2M4OWI3MicpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnI2E4Njk0OScpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgwLjgsICcjZDliNThlJyk7XG4gICAgYmFzZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjNGMzMjI3Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhc2VHcmFkO1xuICAgIGN0eC5maWxsUmVjdChqdXBYIC0ganVwUiwganVwWSAtIGp1cFIsIGp1cFIgKiAyLCBqdXBSICogMik7XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBiYW5kc1xuICAgIGNvbnN0IGJhbmRzID0gW1xuICAgICAgeyB5OiAtMC41MiwgaDogMC4xMSwgY29sOiAncmdiYSgxMzAsIDc0LCA0OCwgMC41NSknIH0sXG4gICAgICB7IHk6IC0wLjMsIGg6IDAuMTQsIGNvbDogJ3JnYmEoMjMyLCAxOTgsIDE2MCwgMC40NSknIH0sXG4gICAgICB7IHk6IC0wLjA2LCBoOiAwLjEyLCBjb2w6ICdyZ2JhKDE2NCwgODYsIDUyLCAwLjU4KScgfSxcbiAgICAgIHsgeTogMC4xNiwgaDogMC4xNSwgY29sOiAncmdiYSgyMjAsIDE4MiwgMTQyLCAwLjQpJyB9LFxuICAgICAgeyB5OiAwLjM5LCBoOiAwLjEyLCBjb2w6ICdyZ2JhKDExNiwgNjgsIDQ2LCAwLjUyKScgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgYiBvZiBiYW5kcykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGIuY29sO1xuICAgICAgY3R4LmZpbGxSZWN0KGp1cFgsIGp1cFkgKyBiLnkgKiBqdXBSLCBqdXBSICogMS4wNSwgYi5oICoganVwUik7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHJpbSBsaWdodGluZyBhbG9uZyBKdXBpdGVyJ3Mgc3VubGl0IGVkZ2VcbiAgICBjb25zdCByaW1HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGp1cFggLSBqdXBSICogMC4wOCwganVwWSwganVwUiAqIDAuODUsIGp1cFgsIGp1cFksIGp1cFIpO1xuICAgIHJpbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMC45MiwgJ3JnYmEoMjU1LCAyMjQsIDE4MCwgMC4xOCknKTtcbiAgICByaW1HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDIxMCwgMTYwLCAwLjU1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByaW1HcmFkO1xuICAgIGN0eC5maWxsUmVjdChqdXBYIC0ganVwUiwganVwWSAtIGp1cFIsIGp1cFIgKiAyLCBqdXBSICogMik7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN1YnRsZSBsYWJlbCBmb3IgSnVwaXRlclxuICAgIGlmICh3aWR0aCA+IDY0MCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0MCwgMTk4LCAxNTIsIDAuNjIpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnSlVQSVRFUicsIDEyLCBoZWlnaHQgKiAwLjUgKyA0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2FueW1lZGVNYWduZXRvc3BoZXJlKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCB9ID0gdGhpcztcbiAgICBjb25zdCBmaWVsZEZyYWMgPSBzdGF0ZS5pbnRlcmlvci5tYWduZXRpY0ZpZWxkIC8gMTAwO1xuICAgIGNvbnN0IGJ1YmJsZVIgPSAxNjUgKyBmaWVsZEZyYWMgKiAxMTU7XG4gICAgY29uc3QgcHVsc2UgPSAwLjg4ICsgMC4xMiAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiAyLjgpO1xuICAgIGNvbnN0IGNvcmVCb29zdCA9IHN0YXRlLnNoaWVsZE1vZGUgPT09ICdjb3JlJyA/IDEuMiA6IDEuMDtcblxuICAgIC8vIE91dGVyIG5lc3RlZCBtYWduZXRvcGF1c2UgYnViYmxlIGdsb3dcbiAgICBjb25zdCBtYWdHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIEdBTllNRURFX1JBRElVUyAqIDEuMDIsIDAsIDAsIGJ1YmJsZVIpO1xuICAgIG1hZ0dyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDQwLCAyMjUsIDI1NSwgJHsoMC4wNSAqIGZpZWxkRnJhYykudG9GaXhlZCgzKX0pYCk7XG4gICAgbWFnR3JhZC5hZGRDb2xvclN0b3AoMC43NSwgYHJnYmEoMzgsIDIxMCwgMjU1LCAkeygwLjA4ICogZmllbGRGcmFjICogY29yZUJvb3N0KS50b0ZpeGVkKDMpfSlgKTtcbiAgICBtYWdHcmFkLmFkZENvbG9yU3RvcChcbiAgICAgIDAuOTUsXG4gICAgICBgcmdiYSg3MiwgMjQ1LCAyMjUsICR7KDAuMjQgKiBmaWVsZEZyYWMgKiBwdWxzZSAqIGNvcmVCb29zdCkudG9GaXhlZCgzKX0pYCxcbiAgICApO1xuICAgIG1hZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcyLCAyNDUsIDIyNSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbWFnR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBidWJibGVSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFB1bHNpbmcgbWFnbmV0b3BhdXNlIGJvdW5kYXJ5IHJpbmcgKGNvbXByZXNzZWQgc2xpZ2h0bHkgb24gSnVwaXRlci1mYWNpbmcgbGVmdCBzaWRlKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgY29tcHJlc3MgPSAxIC0gc3RhdGUuZmxhcmUuaW50ZW5zaXR5ICogMC4xNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgc3RhdGUuc2hpZWxkTW9kZSA9PT0gJ2NvcmUnXG4gICAgICAgID8gYHJnYmEoODAsIDI1NSwgMjE1LCAkeygwLjQ1ICsgMC4zICogcHVsc2UpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgOiBgcmdiYSg3NCwgMjI2LCAyNTUsICR7KDAuMjUgKyAwLjI1ICogZmllbGRGcmFjICogcHVsc2UpLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLnNoaWVsZE1vZGUgPT09ICdjb3JlJyA/IDIuNiA6IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoOCAqIHN0YXRlLmZsYXJlLmludGVuc2l0eSwgMCwgYnViYmxlUiAqIGNvbXByZXNzLCBidWJibGVSLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQm93LXNob2NrIGhpZ2hsaWdodCBhcmMgb24gdGhlIEp1cGl0ZXItZmFjaW5nIChsZWZ0KSBzaWRlXG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHN0YXRlLmZsYXJlLnBoYXNlID09PSAnYWN0aXZlJ1xuICAgICAgICA/IGByZ2JhKDI1NSwgMTkwLCA5NSwgJHsoMC41ICsgMC4zNSAqIHB1bHNlKS50b0ZpeGVkKDMpfSlgXG4gICAgICAgIDogYHJnYmEoMTE1LCAyNDUsIDI1NSwgJHsoMC4yOCArIDAuMjggKiBmaWVsZEZyYWMpLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLmZsYXJlLnBoYXNlID09PSAnYWN0aXZlJyA/IDMuNSA6IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg4ICogc3RhdGUuZmxhcmUuaW50ZW5zaXR5LCAwLCBidWJibGVSICogY29tcHJlc3MgKyAzLCBNYXRoLlBJICogMC42NSwgTWF0aC5QSSAqIDEuMzUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEludHJpbnNpYyBEaXBvbGUgTWFnbmV0aWMgRmllbGQgTGluZXMgKDMgbmVzdGVkIGxvb3BzIG9uIGVhY2ggc2lkZSlcbiAgICBjb25zdCBsb29wcyA9IFswLjU2LCAwLjc4LCAwLjk2XTtcbiAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgbG9vcHMuZm9yRWFjaCgoZmFjdG9yLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcmVhY2ggPSAoR0FOWU1FREVfUkFESVVTICsgKGJ1YmJsZVIgLSBHQU5ZTUVERV9SQURJVVMpICogZmFjdG9yKSAqIHNpZGU7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDAuMTYgKyAwLjIyICogZmllbGRGcmFjKSAqICgxIC0gaWR4ICogMC4xNikgKiBwdWxzZTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNjgsIDI0MCwgMjMyLCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCAtR0FOWU1FREVfUkFESVVTICogMC45KTtcbiAgICAgICAgY3R4LmJlemllckN1cnZlVG8oXG4gICAgICAgICAgcmVhY2ggKiAxLjE4LFxuICAgICAgICAgIC1HQU5ZTUVERV9SQURJVVMgKiAxLjI1LFxuICAgICAgICAgIHJlYWNoICogMS4xOCxcbiAgICAgICAgICBHQU5ZTUVERV9SQURJVVMgKiAxLjI1LFxuICAgICAgICAgIDAsXG4gICAgICAgICAgR0FOWU1FREVfUkFESVVTICogMC45LFxuICAgICAgICApO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09yYml0R3VpZGVzKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCB9ID0gdGhpcztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMTk1LCAyNTUsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDhdKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgWzE2NSwgMjI1LCAyODVdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTGFiZWwgbWFnbmV0b3BhdXNlIHN1YnRseSBiZWxvdyB0aGUgYnViYmxlIChjbGVhciBvZiB0b3AgSFVEIGJhbm5lcilcbiAgICBpZiAoc3RhdGUuaW50ZXJpb3IubWFnbmV0aWNGaWVsZCA+IDM1ICYmIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgYnViYmxlUiA9IDE2NSArIChzdGF0ZS5pbnRlcmlvci5tYWduZXRpY0ZpZWxkIC8gMTAwKSAqIDExNTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZm9udCA9ICc2MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMDIsIDIzNiwgMjU1LCAwLjYyKSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ01BR05FVE9QQVVTRScsIDAsIGJ1YmJsZVIgKyAxNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhbnltZWRlQm9keShzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY29uc3QgUiA9IEdBTllNRURFX1JBRElVUztcbiAgICBjb25zdCBpbnRlciA9IHN0YXRlLmludGVyaW9yO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIE91dGVyIHN1YnRsZSBpY3kgYXRtb3NwaGVyZSByaW1cbiAgICBjb25zdCBhdG0gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgUiAqIDAuOTQsIDAsIDAsIFIgKiAxLjEyKTtcbiAgICBhdG0uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE0MCwgMjIwLCAyNTUsIDAuMjgpJyk7XG4gICAgYXRtLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNDAsIDIyMCwgMjU1LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhdG07XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgUiAqIDEuMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gPT09IExFRlQgSEVNSVNQSEVSRTogR3Jvb3ZlZCBJY2UgVGVycmFpbiBTdXJmYWNlID09PVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgUiwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDEuNSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjb25zdCBzdXJmR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtUiAqIDAuMzUsIC1SICogMC4yNSwgMTAsIDAsIDAsIFIgKiAxLjEpO1xuICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2Q4ZWNmYScpO1xuICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzlhYjVjYycpO1xuICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzU4NmQ4MicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdXJmR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoLVIsIC1SLCBSLCBSICogMik7XG5cbiAgICAvLyBEYXJrIGNyYXRlcmVkIHJlZ2lvIHBhdGNoZXMgKGxpa2UgR2FsaWxlbyBSZWdpbylcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDg2LCAxMDQsIDAuNDUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoLTUyLCAtNDAsIDM2LCAyNiwgLTAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKC00OCwgNDgsIDMyLCAyMiwgMC40LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFNsZWVrIEdyb292ZWQgSWNlIFRlcnJhaW4gKFN1bGNpKSB2ZWN0b3IgcmlkZ2VzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMwLCAyNDYsIDI1NSwgMC40MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgZm9yIChsZXQgaSA9IC01OyBpIDw9IDU7IGkrKykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtUiwgaSAqIDE4IC0gMTApO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLVIgKiAwLjQ1LCBpICogMTYgKyA4LCAyLCBpICogMTkgLSA0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBicmlnaHQgcmF5IGNyYXRlcnNcbiAgICBjb25zdCBjcmF0ZXJzID0gW1xuICAgICAgeyB4OiAtNjQsIHk6IC0xMiwgcjogOSB9LFxuICAgICAgeyB4OiAtMzQsIHk6IC02MiwgcjogNiB9LFxuICAgICAgeyB4OiAtNzIsIHk6IDM0LCByOiA3IH0sXG4gICAgICB7IHg6IC0yOCwgeTogMjQsIHI6IDUgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgYyBvZiBjcmF0ZXJzKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzUsIDI0OCwgMjU1LCAwLjY1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjLngsIGMueSwgYy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOTIsIDExMiwgMTM0LCAwLjM1KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENydXN0IHRoZXJtYWwgZnJhY3R1cmUgd2FybmluZyBnbG93IHdoZW4gb3ZlcmhlYXRpbmdcbiAgICBpZiAoaW50ZXIuc3RhdHVzID09PSAnaG90Jykge1xuICAgICAgY29uc3QgaGVhdEFscGhhID0gTWF0aC5taW4oMC42LCAoaW50ZXIuY29yZVRlbXAgLSA3MCkgLyAzMCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDExMCwgNDgsICR7aGVhdEFscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtODgsIC0xNCk7XG4gICAgICBjdHgubGluZVRvKC00MiwgNCk7XG4gICAgICBjdHgubGluZVRvKC0xNCwgLTgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gPT09IFJJR0hUIEhFTUlTUEhFUkU6IEludGVyYWN0aXZlIDUtTGF5ZXIgQ3Jvc3MtU2VjdGlvbiA9PT1cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIFIsIC1NYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIERyYXcgZnJvbSBvdXRlcm1vc3QgdG8gaW5uZXJtb3N0XG4gICAgY29uc3QgbGF5ZXJTdHlsZXM6IFJlY29yZDxMYXllcklkLCBzdHJpbmc+ID0ge1xuICAgICAgY3J1c3Q6ICcjY2JlN2ZhJyxcbiAgICAgIG9jZWFuOiAnIzFiOWNlNScsXG4gICAgICBpY2VfaHA6ICcjNDE1OWE4JyxcbiAgICAgIG1hbnRsZTogJyM3ZTVmNGYnLFxuICAgICAgY29yZTpcbiAgICAgICAgaW50ZXIuc3RhdHVzID09PSAnY29sZCdcbiAgICAgICAgICA/ICcjNmE3YzljJ1xuICAgICAgICAgIDogaW50ZXIuc3RhdHVzID09PSAnaG90J1xuICAgICAgICAgICAgPyAnI2ZmNWEyNidcbiAgICAgICAgICAgIDogJyNmZjllMmMnLFxuICAgIH07XG5cbiAgICBmb3IgKGxldCBpID0gTEFZRVJfUkFESUkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGxheWVyID0gTEFZRVJfUkFESUlbaV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGxheWVyLm91dGVyLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSk7XG4gICAgICBjdHgubGluZVRvKDAsIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGxheWVyU3R5bGVzW2xheWVyLmlkXTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBjcnlzdGFsbGluZSBzdHJhdGEgbGluZXMgaW5zaWRlIEhpZ2gtUHJlc3N1cmUgSWNlIChJSUkgLyBWIC8gVkkpXG4gICAgICBpZiAobGF5ZXIuaWQgPT09ICdpY2VfaHAnKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE3MCwgMTk4LCAyNTUsIDAuMzUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGZvciAoY29uc3QgclN1YiBvZiBbNzMsIDgxXSkge1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKDAsIDAsIHJTdWIsIC1NYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIG9jZWFuIHdhdmUgc2hpbW1lclxuICAgICAgaWYgKGxheWVyLmlkID09PSAnb2NlYW4nKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMjM2LCAyNTUsIDAuNTUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIDk0LjUgKyBNYXRoLnNpbihzdGF0ZS50aW1lICogMykgKiAxLjIsIC1NYXRoLlBJICogMC40OCwgTWF0aC5QSSAqIDAuNDgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIExheWVyIGJvdW5kYXJ5IHJpbmdcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIHN0YXRlLnNlbGVjdGVkTGF5ZXIgPT09IGxheWVyLmlkXG4gICAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgICA6ICdyZ2JhKDEyLCAyNCwgNDQsIDAuNDgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBzdGF0ZS5zZWxlY3RlZExheWVyID09PSBsYXllci5pZCA/IDIuNSA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGxheWVyLm91dGVyLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUm90YXRpbmcgTW9sdGVuLUlyb24gQ29yZSBjb252ZWN0aW9uIGFyY3NcbiAgICBjb25zdCBjb3JlUiA9IDM0O1xuICAgIGNvbnN0IGNvcmVHbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDQsIDAsIDQsIDAsIDAsIGNvcmVSKTtcbiAgICBpZiAoaW50ZXIuc3RhdHVzID09PSAnY29sZCcpIHtcbiAgICAgIGNvcmVHbG93LmFkZENvbG9yU3RvcCgwLCAnIzlkYjJkMScpO1xuICAgICAgY29yZUdsb3cuYWRkQ29sb3JTdG9wKDEsICcjNGM1Yzc4Jyk7XG4gICAgfSBlbHNlIGlmIChpbnRlci5zdGF0dXMgPT09ICdob3QnKSB7XG4gICAgICBjb3JlR2xvdy5hZGRDb2xvclN0b3AoMCwgJyNmZmYyYjAnKTtcbiAgICAgIGNvcmVHbG93LmFkZENvbG9yU3RvcCgwLjU1LCAnI2ZmNmQyNCcpO1xuICAgICAgY29yZUdsb3cuYWRkQ29sb3JTdG9wKDEsICcjYjgyNTEwJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvcmVHbG93LmFkZENvbG9yU3RvcCgwLCAnI2ZmZjBhOCcpO1xuICAgICAgY29yZUdsb3cuYWRkQ29sb3JTdG9wKDAuNTUsICcjZmY5YTJlJyk7XG4gICAgICBjb3JlR2xvdy5hZGRDb2xvclN0b3AoMSwgJyNjODUwMTYnKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvcmVHbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIGNvcmVSLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBbmltYXRlZCBkeW5hbW8gY29udmVjdGlvbiBzd2lybHMgaW5zaWRlIHRoZSBjb3JlXG4gICAgY29uc3Qgc3BpbkFuZ2xlID0gc3RhdGUudGltZSAqICgwLjYgKyBpbnRlci5jb3JlU3BpbiAqIDIuOCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNDYsIDIwMCwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCAzOyBrKyspIHtcbiAgICAgIGNvbnN0IGEgPSBzcGluQW5nbGUgKyAoayAqIE1hdGguUEkgKiAyKSAvIDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDE0ICsgayAqIDYsIGEsIGEgKyAwLjkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDcmlzcCB2ZXJ0aWNhbCBjdXRhd2F5IGRpdmlkZXIgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5MCwgMjM2LCAyNTUsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIC1SKTtcbiAgICBjdHgubGluZVRvKDAsIFIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE91dGVyIHNwaGVyZSBjb250b3VyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTcwLCAyMzIsIDI1NSwgMC41KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IHNlbGVjdGVkIGxheWVyIHJpbmcgYWNyb3NzIHRoZSByaWdodCBjdXRhd2F5XG4gICAgaWYgKHN0YXRlLnNlbGVjdGVkTGF5ZXIpIHtcbiAgICAgIGNvbnN0IHNlbCA9IExBWUVSX1JBRElJLmZpbmQoKGwpID0+IGwuaWQgPT09IHN0YXRlLnNlbGVjdGVkTGF5ZXIpO1xuICAgICAgaWYgKHNlbCkge1xuICAgICAgICBjb25zdCBtaWRSID0gKHNlbC5pbm5lciArIHNlbC5vdXRlcikgLyAyO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCBzZWwub3V0ZXIgLSBzZWwuaW5uZXIgLSAyKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yMiArIDAuMTQgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogNSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCBtaWRSLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWluaUF1cm9yYXMoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGludGVuc2l0eSA9IHN0YXRlLmludGVyaW9yLmF1cm9yYUludGVuc2l0eTtcbiAgICBpZiAoaW50ZW5zaXR5IDwgMC4wOCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY29uc3QgUiA9IEdBTllNRURFX1JBRElVUztcblxuICAgIGZvciAoY29uc3QgcG9sZSBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBiYXNlWSA9IHBvbGUgKiAoUiArIDQpO1xuICAgICAgY3R4LnNhdmUoKTtcblxuICAgICAgLy8gU29mdCBsdW1pbm91cyBwb2xhciBhdXJvcmEgZ2xvdyBoYWxvXG4gICAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIGJhc2VZLCA0LCAwLCBiYXNlWSwgNTQpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgYHJnYmEoNjQsIDI1NSwgMTk4LCAkeyhpbnRlbnNpdHkgKiAwLjQyKS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDkyLCAyMTAsIDI1NSwgJHsoaW50ZW5zaXR5ICogMC4xOCkudG9GaXhlZCgzKX0pYCk7XG4gICAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMjAsIDE0MCwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCBiYXNlWSwgNTYsIDI0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4oc3RhdGUudGltZSAqIDMuNCArIGkgKiAxLjQgKyBwb2xlKSAqIDQ7XG4gICAgICAgIGNvbnN0IGFyY1cgPSAzOCArIGkgKiAxMjtcbiAgICAgICAgY29uc3QgYXJjSCA9IDEyICsgaSAqIDU7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgaW50ZW5zaXR5ICogKDAuODUgLSBpICogMC4xOCkpO1xuXG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoLWFyY1csIGJhc2VZLCBhcmNXLCBiYXNlWSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAyNTUsIDE5OCwgMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yNSwgYHJnYmEoNTIsIDI1NSwgMTg1LCAke2FscGhhLnRvRml4ZWQoMyl9KWApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDEyNiwgMjM2LCAyNTUsICR7YWxwaGEudG9GaXhlZCgzKX0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsIGByZ2JhKDE4NiwgMTM0LCAyNTUsICR7YWxwaGEudG9GaXhlZCgzKX0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE4NiwgMTM0LCAyNTUsIDApJyk7XG5cbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuOCAtIGkgKiAwLjc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoXG4gICAgICAgICAgd2F2ZSAqIDAuNCxcbiAgICAgICAgICBiYXNlWSArIHBvbGUgKiAoaSAqIDQuNSksXG4gICAgICAgICAgYXJjVyxcbiAgICAgICAgICBhcmNILFxuICAgICAgICAgIDAsXG4gICAgICAgICAgcG9sZSA8IDAgPyBNYXRoLlBJICogMC4wOCA6IE1hdGguUEkgKiAxLjA4LFxuICAgICAgICAgIHBvbGUgPCAwID8gTWF0aC5QSSAqIDAuOTIgOiBNYXRoLlBJICogMS45MixcbiAgICAgICAgKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXlwb2ludHMoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGZvciAoY29uc3Qgd3Agb2Ygc3RhdGUud2F5cG9pbnRzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuODUgKyAwLjE1ICogTWF0aC5zaW4oc3RhdGUudGltZSAqIDQuMiArIHdwLngpO1xuICAgICAgY29uc3QgaXNTY2FubmluZyA9IHN0YXRlLnByb2JlLnNjYW5uaW5nV2F5cG9pbnRJZCA9PT0gd3AuaWQ7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHdwLngsIHdwLnkpO1xuXG4gICAgICAvLyBTb2Z0IHpvbmUgZmlsbFxuICAgICAgY29uc3QgZmlsbEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgNCwgMCwgMCwgd3AucmFkaXVzKTtcbiAgICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBpc1NjYW5uaW5nID8gJ3JnYmEoOTAsIDI1NSwgMjI1LCAwLjMyKScgOiAncmdiYSg2MCwgMjIwLCAyNTUsIDAuMTQpJyk7XG4gICAgICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNjAsIDIyMCwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZpbGxHcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCB3cC5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFJvdGF0aW5nIGRhc2hlZCB2ZWN0b3IgdGFyZ2V0IHJpbmdcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgucm90YXRlKHN0YXRlLnRpbWUgKiAod3AuaXNCb251cyA/IDEuNCA6IDAuNikpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gd3AuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc1NjYW5uaW5nID8gMC45NSA6IDAuNjUgKiBwdWxzZTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NjYW5uaW5nID8gMi40IDogMS42O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHdwLnJhZGl1cyAqIChpc1NjYW5uaW5nID8gMS4wNSA6IDEpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gUmFkaWFsIHNjYW4gcHJvZ3Jlc3MgYXJjXG4gICAgICBpZiAod3AucHJvZ3Jlc3MgPiAwLjAxKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHdwLnJhZGl1cyArIDUsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiB3cC5wcm9ncmVzcyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2VudGVyIGRpYW1vbmQgcmV0aWNsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHdwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtNSk7XG4gICAgICBjdHgubGluZVRvKDUsIDApO1xuICAgICAgY3R4LmxpbmVUbygwLCA1KTtcbiAgICAgIGN0eC5saW5lVG8oLTUsIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQ29uY2lzZSByZWFkYWJsZSB6b25lIGxhYmVsIHdpdGggZGFyayBiYWNraW5nIHBpbGxcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY29uc3QgdHh0ID0gd3AucHJvZ3Jlc3MgPiAwLjAyID8gYCR7d3Auc2hvcnRMYWJlbH0gJHtNYXRoLnJvdW5kKHdwLnByb2dyZXNzICogMTAwKX0lYCA6IHdwLnNob3J0TGFiZWw7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0eHQpLndpZHRoICsgMTI7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTQsIDMwLCAwLjgyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB3cC5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCgtdHcgLyAyLCB3cC5yYWRpdXMgKyA4LCB0dywgMTgsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWFmNmZmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCh0eHQsIDAsIHdwLnJhZGl1cyArIDE3KTtcblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBUZWxlbWV0cnkgc2NhbiBiZWFtIGZyb20gcHJvYmUgdG8gR2FueW1lZGUgd2hlbiBzY2FubmluZ1xuICAgIGlmIChzdGF0ZS5zY2FuQmVhbVRhcmdldCkge1xuICAgICAgY29uc3QgcCA9IHN0YXRlLnByb2JlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocC54LCBwLnksIDAsIDApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoODIsIDI1NSwgMjI0LCAwLjcyKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoODIsIDI1NSwgMjI0LCAwLjA4KScpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDRdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC1zdGF0ZS50aW1lICogNDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGN0eC5saW5lVG8oc3RhdGUuc2NhbkJlYW1UYXJnZXQueCAqIDAuNDUsIHN0YXRlLnNjYW5CZWFtVGFyZ2V0LnkgKiAwLjQ1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb2JlKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCB9ID0gdGhpcztcbiAgICBjb25zdCBwID0gc3RhdGUucHJvYmU7XG5cbiAgICAvLyBTbW9vdGggZmFkaW5nIG9yYml0YWwgdHJhaWxcbiAgICBpZiAocC50cmFpbC5sZW5ndGggPiAyKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwLnRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKGkgLyBwLnRyYWlsLmxlbmd0aCkgKiAwLjQ4O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg5OCwgMjI2LCAyNTUsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMiArIChpIC8gcC50cmFpbC5sZW5ndGgpICogMS40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocC50cmFpbFtpIC0gMV0ueCwgcC50cmFpbFtpIC0gMV0ueSk7XG4gICAgICAgIGN0eC5saW5lVG8ocC50cmFpbFtpXS54LCBwLnRyYWlsW2ldLnkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG5cbiAgICAvLyBTdGFiaWxpemUgT3JiaXQgYXNzaXN0IHJpbmdcbiAgICBpZiAocC5zdGFiaWxpemluZykge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTUsIDI1NSwgMjAwLCAwLjc1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCAyOCArIE1hdGguc2luKHN0YXRlLnRpbWUgKiAxMikgKiAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIFByb2JlIFNoaWVsZCBidWJibGVcbiAgICBpZiAoc3RhdGUuc2hpZWxkTW9kZSA9PT0gJ3Byb2JlJykge1xuICAgICAgY29uc3Qgc2hHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDEyLCAwLCAwLCAzMSk7XG4gICAgICBzaEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDcyLCAyMzIsIDI1NSwgMC4wNCknKTtcbiAgICAgIHNoR3JhZC5hZGRDb2xvclN0b3AoMC44LCAncmdiYSg3MiwgMjMyLCAyNTUsIDAuMjUpJyk7XG4gICAgICBzaEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEzMCwgMjUwLCAyNTUsIDAuNyknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzaEdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDMxLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAyNDgsIDI1NSwgMC44NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucm90YXRlKHAuYW5nbGUpO1xuXG4gICAgLy8gSW9uIHRocnVzdGVyIHBsdW1lIHdoZW4gdGhydXN0aW5nXG4gICAgaWYgKHAudGhydXN0aW5nKSB7XG4gICAgICBjb25zdCBmbGFtZUxlbiA9IDE2ICsgTWF0aC5zaW4oc3RhdGUudGltZSAqIDQyKSAqIDU7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KC0xMiwgMCwgLTEyIC0gZmxhbWVMZW4sIDApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTYwLCAyNTAsIDI1NSwgMC45NSknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDE5NSwgMjU1LCAwLjY1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE5NSwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC0xMSwgLTUpO1xuICAgICAgY3R4LmxpbmVUbygtMTIgLSBmbGFtZUxlbiwgMCk7XG4gICAgICBjdHgubGluZVRvKC0xMSwgNSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgZ2VuZXJhdGVkIEpVSUNFLWluc3BpcmVkIG9yYml0ZXIgc3ByaXRlIChmYWxsYmFjayB2ZWN0b3IgaWYgbG9hZGluZylcbiAgICBpZiAodGhpcy5wcm9iZVJlYWR5KSB7XG4gICAgICBjb25zdCBzeiA9IDQ2O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnByb2JlSW1nLCAtc3ogLyAyLCAtc3ogLyAyLCBzeiwgc3opO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlOGI5NGYnO1xuICAgICAgY3R4LmZpbGxSZWN0KC04LCAtNiwgMTYsIDEyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4NzZjNCc7XG4gICAgICBjdHguZmlsbFJlY3QoLTQsIC0yMiwgOCwgMTYpO1xuICAgICAgY3R4LmZpbGxSZWN0KC00LCA2LCA4LCAxNik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Q4ZWVmYyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oOCwgMCk7XG4gICAgICBjdHgubGluZVRvKDE4LCAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U29sYXJGbGFyZU92ZXJsYXkoc3RhdGU6IEdhbWVTdGF0ZSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy52aWV3O1xuICAgIGNvbnN0IGZsYXJlID0gc3RhdGUuZmxhcmU7XG5cbiAgICAvLyBBbmltYXRlZCBjaGFyZ2VkIHBhcnRpY2xlcyBzd2VlcGluZyBmcm9tIEp1cGl0ZXIncyBzaWRlIGR1cmluZyB3YXJuaW5nL2FjdGl2ZSBmbGFyZVxuICAgIGlmIChmbGFyZS5pbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnID8gMS44IDogMC43O1xuICAgICAgZm9yIChjb25zdCBmcCBvZiB0aGlzLmZsYXJlUGFydGljbGVzKSB7XG4gICAgICAgIGlmICghc3RhdGUucGF1c2VkKSB7XG4gICAgICAgICAgZnAueCA9IChmcC54ICsgZnAudnggKiBzcGVlZE11bHQgKiBkdCkgJSAxLjA1O1xuICAgICAgICAgIGZwLnkgPSAoZnAueSArIGZwLnZ5ICogZHQgKyAxKSAlIDE7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgcHggPSBmcC54ICogd2lkdGg7XG4gICAgICAgIGNvbnN0IHB5ID0gZnAueSAqIGhlaWdodDtcbiAgICAgICAgY29uc3Qgc3RyZWFrID0gMTQgKyBmbGFyZS5pbnRlbnNpdHkgKiAyNjtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYGhzbGEoJHtmcC5odWV9LCA5NiUsIDY4JSwgJHsoZnAuYWxwaGEgKiBmbGFyZS5pbnRlbnNpdHkgKiAwLjcyKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gZnAuc2l6ZSAqIDAuNztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4IC0gc3RyZWFrLCBweSk7XG4gICAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBQdWxzaW5nIGVkZ2UgZ2xvdyBmb3IgU29sYXIgRmxhcmUgU3VyZ2Ugb3IgaHVsbCBkYW1hZ2VcbiAgICBpZiAoZmxhcmUucGhhc2UgIT09ICdjYWxtJyB8fCBzdGF0ZS5kYW1hZ2VGbGFzaCA+IDAuMDUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogNy41KTtcbiAgICAgIGNvbnN0IGVkZ2VBbHBoYSA9XG4gICAgICAgIHN0YXRlLmRhbWFnZUZsYXNoID4gMC4wNVxuICAgICAgICAgID8gc3RhdGUuZGFtYWdlRmxhc2ggKiAwLjQ1XG4gICAgICAgICAgOiAoZmxhcmUucGhhc2UgPT09ICdhY3RpdmUnID8gMC4zNCA6IDAuMjQpICogcHVsc2U7XG4gICAgICBjb25zdCBlZGdlQ29sb3IgPVxuICAgICAgICBzdGF0ZS5kYW1hZ2VGbGFzaCA+IDAuMDVcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgNzIsIDcyLCAke2VkZ2VBbHBoYS50b0ZpeGVkKDMpfSlgXG4gICAgICAgICAgOiBgcmdiYSgyNTUsIDE2NCwgNTgsICR7ZWRnZUFscGhhLnRvRml4ZWQoMyl9KWA7XG5cbiAgICAgIGNvbnN0IGJvcmRlclcgPSAzNjtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBMZWZ0IGVkZ2VcbiAgICAgIGNvbnN0IGxnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIGJvcmRlclcsIDApO1xuICAgICAgbGcuYWRkQ29sb3JTdG9wKDAsIGVkZ2VDb2xvcik7XG4gICAgICBsZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBsZztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBib3JkZXJXLCBoZWlnaHQpO1xuICAgICAgLy8gUmlnaHQgZWRnZVxuICAgICAgY29uc3QgcmcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQod2lkdGgsIDAsIHdpZHRoIC0gYm9yZGVyVywgMCk7XG4gICAgICByZy5hZGRDb2xvclN0b3AoMCwgZWRnZUNvbG9yKTtcbiAgICAgIHJnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJnO1xuICAgICAgY3R4LmZpbGxSZWN0KHdpZHRoIC0gYm9yZGVyVywgMCwgYm9yZGVyVywgaGVpZ2h0KTtcbiAgICAgIC8vIFRvcCBlZGdlXG4gICAgICBjb25zdCB0ZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBib3JkZXJXKTtcbiAgICAgIHRnLmFkZENvbG9yU3RvcCgwLCBlZGdlQ29sb3IpO1xuICAgICAgdGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGJvcmRlclcpO1xuICAgICAgLy8gQm90dG9tIGVkZ2VcbiAgICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIGhlaWdodCwgMCwgaGVpZ2h0IC0gYm9yZGVyVyk7XG4gICAgICBiZy5hZGRDb2xvclN0b3AoMCwgZWRnZUNvbG9yKTtcbiAgICAgIGJnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIGhlaWdodCAtIGJvcmRlclcsIHdpZHRoLCBib3JkZXJXKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUllfVEVSTVMsIExBWUVSX0lORk8sIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGUsIExheWVySWQsIFNoaWVsZE1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uUmV0cnlNaXNzaW9uOiAoKSA9PiB2b2lkO1xuICBvbkRlY2F5Q2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVGlkYWxDaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TaGllbGRDaGFuZ2U6IChtb2RlOiBTaGllbGRNb2RlKSA9PiB2b2lkO1xuICBvblN0YWJpbGl6ZVN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblN0YWJpbGl6ZUVuZDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblBvcHVwTmV4dDogKCkgPT4gdm9pZDtcbiAgb25Qb3B1cFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uT3BlblR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlTGF5ZXJJbnNwZWN0b3I6ICgpID0+IHZvaWQ7XG4gIG9uR2xvc3NhcnlUb2dnbGU6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkTWFuYWdlciB7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBnbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UG9wdXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJyc7XG4gIHByaXZhdGUgbGFzdExheWVyOiBMYXllcklkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF5ZXJDYXJkOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHBoYXNlQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBoYXNlR29hbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkYXRhQmFyRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGF0YVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW50ZWdyaXR5VmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHlCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hZ1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFnQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xzSGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkZWNheVNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBkZWNheVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlkYWxTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlkYWxWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvcmVUZW1wTWFya2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb3JlVGVtcFZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29yZVN0YXR1c1BpbGw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2hpZWxkQnRuczogUmVjb3JkPFNoaWVsZE1vZGUsIEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBzaGllbGREb2NrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFiaWxpemVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcG9wdXBCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cE5vdGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvcHVwTmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBTa2lwQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGxheWVyTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF5ZXJEZXB0aDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF5ZXJTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYXllckZhY3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxheWVyU3dhdGNoOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVuZFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU3RhdHM6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgY29uc3QgZWwgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiB7XG4gICAgICBjb25zdCBub2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgICAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgICByZXR1cm4gbm9kZSBhcyBUO1xuICAgIH07XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGVsKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5odWRSb290ID0gZWwoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy5lbmRPdmVybGF5ID0gZWwoJ2VuZC1vdmVybGF5Jyk7XG4gICAgdGhpcy5wb3B1cE92ZXJsYXkgPSBlbCgncG9wdXAtb3ZlcmxheScpO1xuICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5ID0gZWwoJ2dsb3NzYXJ5LW92ZXJsYXknKTtcbiAgICB0aGlzLmxheWVyQ2FyZCA9IGVsKCdsYXllci1jYXJkJyk7XG5cbiAgICB0aGlzLnBoYXNlQmFkZ2UgPSBlbCgnaHVkLXBoYXNlLWJhZGdlJyk7XG4gICAgdGhpcy5waGFzZUdvYWxFbCA9IGVsKCdodWQtcGhhc2UtZ29hbCcpO1xuICAgIHRoaXMuZGF0YUJhckZpbGwgPSBlbCgnaHVkLWRhdGEtZmlsbCcpO1xuICAgIHRoaXMuZGF0YVRleHQgPSBlbCgnaHVkLWRhdGEtdGV4dCcpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gZWwoJ2h1ZC1zY29yZS10ZXh0Jyk7XG4gICAgdGhpcy5pbnRlZ3JpdHlWYWwgPSBlbCgnaHVkLWludGVncml0eS12YWwnKTtcbiAgICB0aGlzLmludGVncml0eUJhciA9IGVsKCdodWQtaW50ZWdyaXR5LWJhcicpO1xuICAgIHRoaXMubWFnVmFsID0gZWwoJ2h1ZC1tYWctdmFsJyk7XG4gICAgdGhpcy5tYWdCYXIgPSBlbCgnaHVkLW1hZy1iYXInKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IGVsKCdodWQtYmFubmVyJyk7XG4gICAgdGhpcy5jb250cm9sc0hpbnQgPSBlbCgnaHVkLWNvbnRyb2xzLWhpbnQnKTtcblxuICAgIHRoaXMuZGVjYXlTbGlkZXIgPSBlbDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLWRlY2F5Jyk7XG4gICAgdGhpcy5kZWNheVZhbCA9IGVsKCd2YWwtZGVjYXknKTtcbiAgICB0aGlzLnRpZGFsU2xpZGVyID0gZWw8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci10aWRhbCcpO1xuICAgIHRoaXMudGlkYWxWYWwgPSBlbCgndmFsLXRpZGFsJyk7XG4gICAgdGhpcy5jb3JlVGVtcE1hcmtlciA9IGVsKCdjb3JlLXRlbXAtbWFya2VyJyk7XG4gICAgdGhpcy5jb3JlVGVtcFZhbCA9IGVsKCdjb3JlLXRlbXAtdmFsJyk7XG4gICAgdGhpcy5jb3JlU3RhdHVzUGlsbCA9IGVsKCdjb3JlLXN0YXR1cy1waWxsJyk7XG5cbiAgICB0aGlzLnNoaWVsZEJ0bnMgPSB7XG4gICAgICBiYWxhbmNlZDogZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdzaGllbGQtYmFsYW5jZWQnKSxcbiAgICAgIHByb2JlOiBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ3NoaWVsZC1wcm9iZScpLFxuICAgICAgY29yZTogZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdzaGllbGQtY29yZScpLFxuICAgIH07XG4gICAgdGhpcy5zaGllbGREb2NrID0gZWwoJ3NoaWVsZC1kb2NrJyk7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4gPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFiaWxpemUnKTtcbiAgICB0aGlzLm11dGVCdG4gPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG5cbiAgICB0aGlzLnBvcHVwQmFkZ2UgPSBlbCgncG9wdXAtYmFkZ2UnKTtcbiAgICB0aGlzLnBvcHVwVGl0bGUgPSBlbCgncG9wdXAtdGl0bGUnKTtcbiAgICB0aGlzLnBvcHVwQm9keSA9IGVsKCdwb3B1cC1ib2R5Jyk7XG4gICAgdGhpcy5wb3B1cE5vdGUgPSBlbCgncG9wdXAtbm90ZScpO1xuICAgIHRoaXMucG9wdXBOZXh0QnRuID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcG9wdXAtbmV4dCcpO1xuICAgIHRoaXMucG9wdXBTa2lwQnRuID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcG9wdXAtc2tpcCcpO1xuXG4gICAgdGhpcy5sYXllck5hbWUgPSBlbCgnbGF5ZXItbmFtZScpO1xuICAgIHRoaXMubGF5ZXJEZXB0aCA9IGVsKCdsYXllci1kZXB0aCcpO1xuICAgIHRoaXMubGF5ZXJTdW1tYXJ5ID0gZWwoJ2xheWVyLXN1bW1hcnknKTtcbiAgICB0aGlzLmxheWVyRmFjdCA9IGVsKCdsYXllci1mYWN0Jyk7XG4gICAgdGhpcy5sYXllclN3YXRjaCA9IGVsKCdsYXllci1zd2F0Y2gnKTtcblxuICAgIHRoaXMuZW5kVGl0bGUgPSBlbCgnZW5kLXRpdGxlJyk7XG4gICAgdGhpcy5lbmRTdWJ0aXRsZSA9IGVsKCdlbmQtc3VidGl0bGUnKTtcbiAgICB0aGlzLmVuZFN0YXRzID0gZWwoJ2VuZC1zdGF0cycpO1xuXG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sc0hpbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICBpZiAoIWxpc3QpIHJldHVybjtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9URVJNUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7aXRlbS50ZXJtfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LWNhdCBjYXQtJHtpdGVtLmNhdGVnb3J5LnRvTG93ZXJDYXNlKCkucmVwbGFjZSgvXFxzKy9nLCAnLScpfVwiPiR7aXRlbS5jYXRlZ29yeX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5kZWZpbml0aW9ufTwvcD5cbiAgICAgIGA7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29udHJvbHNIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzQ29hcnNlUG9pbnRlcikge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBzcGFjZSB0byBzdGVlciBcdTIwMjIgVGFwIEdhbnltZWRlIGxheWVycyB0byBpbnNwZWN0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnV0FTRCAvIEFycm93cyBvciBEcmFnIHRvIHN0ZWVyIFx1MjAyMiBTUEFDRTogU3RhYmlsaXplIFx1MjAyMiBDbGljayBsYXllcnMgdG8gaW5zcGVjdCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0R2xvc3NhcnlPcGVuKHRydWUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0R2xvc3NhcnlPcGVuKHRydWUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0R2xvc3NhcnlPcGVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25PcGVuVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUmV0cnlNaXNzaW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlSWNvbihtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRlY2F5U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdiA9IE51bWJlcih0aGlzLmRlY2F5U2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY2Iub25EZWNheUNoYW5nZSh2KTtcbiAgICB9KTtcblxuICAgIHRoaXMudGlkYWxTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gTnVtYmVyKHRoaXMudGlkYWxTbGlkZXIudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblRpZGFsQ2hhbmdlKHYpO1xuICAgIH0pO1xuXG4gICAgKFsnYmFsYW5jZWQnLCAncHJvYmUnLCAnY29yZSddIGFzIFNoaWVsZE1vZGVbXSkuZm9yRWFjaCgobW9kZSkgPT4ge1xuICAgICAgdGhpcy5zaGllbGRCdG5zW21vZGVdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uU2hpZWxkQ2hhbmdlKG1vZGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGFiaWxpemUgT3JiaXQgaG9sZCBidXR0b24gKHBvaW50ZXIgKyB0b3VjaCBmcmllbmRseSlcbiAgICBjb25zdCBzdGFydFN0YWIgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25TdGFiaWxpemVTdGFydCgpO1xuICAgICAgdGhpcy5zdGFiaWxpemVCdG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgfTtcbiAgICBjb25zdCBlbmRTdGFiID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YWJpbGl6ZUVuZCgpO1xuICAgICAgdGhpcy5zdGFiaWxpemVCdG4uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfTtcbiAgICB0aGlzLnN0YWJpbGl6ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0U3RhYik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZFN0YWIpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kU3RhYik7XG5cbiAgICB0aGlzLnBvcHVwTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Qb3B1cE5leHQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnBvcHVwU2tpcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Qb3B1cFNraXAoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF5ZXItY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xvc2VMYXllckluc3BlY3RvcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldEdsb3NzYXJ5T3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBvcGVuO1xuICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvcGVuKTtcbiAgICBpZiAodGhpcy5sYXN0U2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvcGVuKTtcbiAgICB9XG4gICAgdGhpcy5jYi5vbkdsb3NzYXJ5VG9nZ2xlKG9wZW4pO1xuICB9XG5cbiAgcHVibGljIGlzR2xvc3NhcnlPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmdsb3NzYXJ5T3BlbjtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jTXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJztcbiAgICB0aGlzLm11dGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnbXV0ZWQnLCBtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgLy8gMS4gU2NyZWVuIHRyYW5zaXRpb25zXG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gdGhpcy5sYXN0U2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgY29uc3QgaXNFbmQgPSBzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCBzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnIHx8IGlzRW5kIHx8IHRoaXMuZ2xvc3NhcnlPcGVuKTtcbiAgICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuXG4gICAgICBpZiAoaXNFbmQpIHtcbiAgICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdPUkJJVEFMIFNVUlZFWSBDT01QTEVURSEnO1xuICAgICAgICAgIHRoaXMuZW5kVGl0bGUuY2xhc3NOYW1lID0gJ2VuZC10aXRsZSB2aWN0b3J5JztcbiAgICAgICAgICB0aGlzLmVuZFN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICdZb3UgYmFsYW5jZWQgR2FueW1lZGVcdTIwMTlzIG1vbHRlbi1pcm9uIGR5bmFtbywgbWFwcGVkIGl0cyBoaWRkZW4gc3Vic3VyZmFjZSBvY2VhbiwgYW5kIGd1aWRlZCB0aGUgSlVJQ0Ugb3JiaXRlciBzYWZlbHkgdGhyb3VnaCBKdXBpdGVyXHUyMDE5cyBtYWduZXRpYyBzdG9ybXMhJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1BST0JFIEhVTEwgQ09NUFJPTUlTRUQnO1xuICAgICAgICAgIHRoaXMuZW5kVGl0bGUuY2xhc3NOYW1lID0gJ2VuZC10aXRsZSBnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5lbmRTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgICAnSW50ZW5zZSByYWRpYXRpb24gb3IgbG93LWFsdGl0dWRlIGljZSBpbXBhY3QgZGlzYWJsZWQgdGhlIG9yYml0ZXIuIFJlcm91dGUgc2hpZWxkcyB0byBcIlByb2JlXCIgZHVyaW5nIFNvbGFyIEZsYXJlIFN1cmdlcyBhbmQga2VlcCBDb3JlIFRlbXAgaW4gdGhlIGdyZWVuIHpvbmUhJztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVuZFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXRcIj48c3Bhbj5TY2llbmNlIERhdGE8L3NwYW4+PHN0cm9uZz4ke3N0YXRlLm1pc3Npb24uc2NpZW5jZURhdGF9IE1CPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0XCI+PHNwYW4+TWlzc2lvbiBTY29yZTwvc3Bhbj48c3Ryb25nPiR7c3RhdGUuc2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0XCI+PHNwYW4+QmVzdCBTY29yZTwvc3Bhbj48c3Ryb25nPiR7c3RhdGUuaGlnaFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdFwiPjxzcGFuPlpvbmVzIFNjYW5uZWQ8L3NwYW4+PHN0cm9uZz4ke3N0YXRlLm1pc3Npb24ud2F5cG9pbnRzQ29tcGxldGVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcblxuICAgIC8vIDIuIFRvcCBIVUQgdGVsZW1ldHJ5XG4gICAgdGhpcy5waGFzZUJhZGdlLnRleHRDb250ZW50ID0gYFBIQVNFICR7c3RhdGUubWlzc2lvbi5waGFzZX0vM2A7XG4gICAgdGhpcy5waGFzZUdvYWxFbC50ZXh0Q29udGVudCA9IHN0YXRlLm1pc3Npb24ucGhhc2VHb2FsO1xuICAgIGNvbnN0IGRhdGFQY3QgPSBNYXRoLm1pbigxMDAsIChzdGF0ZS5taXNzaW9uLnNjaWVuY2VEYXRhIC8gc3RhdGUubWlzc2lvbi50YXJnZXREYXRhKSAqIDEwMCk7XG4gICAgdGhpcy5kYXRhQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke2RhdGFQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmRhdGFUZXh0LnRleHRDb250ZW50ID0gYCR7c3RhdGUubWlzc2lvbi5zY2llbmNlRGF0YX0gLyAke3N0YXRlLm1pc3Npb24udGFyZ2V0RGF0YX1gO1xuICAgIHRoaXMuc2NvcmVUZXh0LnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9YDtcblxuICAgIGNvbnN0IGludGVnID0gTWF0aC5yb3VuZChzdGF0ZS5wcm9iZS5pbnRlZ3JpdHkpO1xuICAgIHRoaXMuaW50ZWdyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7aW50ZWd9JWA7XG4gICAgdGhpcy5pbnRlZ3JpdHlCYXIuc3R5bGUud2lkdGggPSBgJHtpbnRlZ30lYDtcbiAgICB0aGlzLmludGVncml0eUJhci5jbGFzc05hbWUgPSBgbWluaS1iYXItZmlsbCAke2ludGVnIDwgMzUgPyAnZGFuZ2VyJyA6IGludGVnIDwgNjUgPyAnd2FybicgOiAnb2snfWA7XG5cbiAgICBjb25zdCBtYWcgPSBNYXRoLnJvdW5kKHN0YXRlLmludGVyaW9yLm1hZ25ldGljRmllbGQpO1xuICAgIHRoaXMubWFnVmFsLnRleHRDb250ZW50ID0gYCR7bWFnfSVgO1xuICAgIHRoaXMubWFnQmFyLnN0eWxlLndpZHRoID0gYCR7bWFnfSVgO1xuICAgIHRoaXMubWFnQmFyLmNsYXNzTmFtZSA9IGBtaW5pLWJhci1maWxsICR7bWFnIDwgMzUgPyAnZGFuZ2VyJyA6ICdjeWFuJ31gO1xuXG4gICAgLy8gU3RhdHVzIEJhbm5lciAoaGlkZGVuIHdoaWxlIGNvYWNoIGNhcmQgaXMgb3BlbiB0byBhdm9pZCBjbHV0dGVyIG9uIGNvbXBhY3Qgc2NyZWVucylcbiAgICBpZiAoc3RhdGUuYWN0aXZlUG9wdXApIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICdodWQtYmFubmVyIGhpZGRlbic7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5iYW5uZXJUaW1lciA+IDAgJiYgc3RhdGUuc3RhdHVzQmFubmVyKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IHN0YXRlLnN0YXR1c0Jhbm5lcjtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9IGBodWQtYmFubmVyIHRvbmUtJHtzdGF0ZS5iYW5uZXJUb25lfWA7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5mbGFyZS5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBTT0xBUiBGTEFSRSBJTiAke01hdGguY2VpbChzdGF0ZS5mbGFyZS50aW1lcil9cyBcdTIwMTQgUkVST1VURSBTSElFTERTIWA7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnaHVkLWJhbm5lciB0b25lLWFsZXJ0JztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmZsYXJlLnBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSBgU09MQVIgRkxBUkUgU1VSR0UgKCR7TWF0aC5jZWlsKHN0YXRlLmZsYXJlLnRpbWVyKX1zKSBcdTIwMTQgU0hJRUxEOiAke3N0YXRlLnNoaWVsZE1vZGUudG9VcHBlckNhc2UoKX1gO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJ2h1ZC1iYW5uZXIgdG9uZS1hbGVydCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICdodWQtYmFubmVyIGhpZGRlbic7XG4gICAgfVxuXG4gICAgLy8gMy4gSW50ZXJpb3IgQ29yZSBDb250cm9sc1xuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLmRlY2F5U2xpZGVyKSB7XG4gICAgICB0aGlzLmRlY2F5U2xpZGVyLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuaW50ZXJpb3IucmFkaW9hY3RpdmVEZWNheSkpO1xuICAgIH1cbiAgICB0aGlzLmRlY2F5VmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5pbnRlcmlvci5yYWRpb2FjdGl2ZURlY2F5KX0lYDtcblxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnRpZGFsU2xpZGVyKSB7XG4gICAgICB0aGlzLnRpZGFsU2xpZGVyLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuaW50ZXJpb3IudGlkYWxGcmljdGlvbikpO1xuICAgIH1cbiAgICB0aGlzLnRpZGFsVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5pbnRlcmlvci50aWRhbEZyaWN0aW9uKX0lYDtcblxuICAgIGNvbnN0IHRlbXAgPSBNYXRoLnJvdW5kKHN0YXRlLmludGVyaW9yLmNvcmVUZW1wKTtcbiAgICB0aGlzLmNvcmVUZW1wVmFsLnRleHRDb250ZW50ID0gYCR7dGVtcH1cdTAwQjBgO1xuICAgIHRoaXMuY29yZVRlbXBNYXJrZXIuc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDIsIE1hdGgubWluKDk4LCB0ZW1wKSl9JWA7XG4gICAgaWYgKHN0YXRlLmludGVyaW9yLnN0YXR1cyA9PT0gJ29wdGltYWwnKSB7XG4gICAgICB0aGlzLmNvcmVTdGF0dXNQaWxsLnRleHRDb250ZW50ID0gJ09QVElNQUwnO1xuICAgICAgdGhpcy5jb3JlU3RhdHVzUGlsbC5jbGFzc05hbWUgPSAnc3RhdHVzLXBpbGwgb3B0aW1hbCc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5pbnRlcmlvci5zdGF0dXMgPT09ICdjb2xkJykge1xuICAgICAgdGhpcy5jb3JlU3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdDT09MSU5HJztcbiAgICAgIHRoaXMuY29yZVN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIGNvbGQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvcmVTdGF0dXNQaWxsLnRleHRDb250ZW50ID0gJ09WRVJIRUFUJztcbiAgICAgIHRoaXMuY29yZVN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIGhvdCc7XG4gICAgfVxuXG4gICAgLy8gNC4gU2hpZWxkIFJlcm91dGUgYnV0dG9uc1xuICAgIChbJ2JhbGFuY2VkJywgJ3Byb2JlJywgJ2NvcmUnXSBhcyBTaGllbGRNb2RlW10pLmZvckVhY2goKG0pID0+IHtcbiAgICAgIHRoaXMuc2hpZWxkQnRuc1ttXS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHN0YXRlLnNoaWVsZE1vZGUgPT09IG0pO1xuICAgIH0pO1xuICAgIHRoaXMuc2hpZWxkRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdmbGFyZS1hbGVydCcsIHN0YXRlLmZsYXJlLnBoYXNlICE9PSAnY2FsbScpO1xuICAgIHRoaXMuc3RhYmlsaXplQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLnByb2JlLnN0YWJpbGl6aW5nKTtcblxuICAgIC8vIDUuIExheWVyIEluc3BlY3RvciBDYXJkXG4gICAgaWYgKHN0YXRlLnNlbGVjdGVkTGF5ZXIgIT09IHRoaXMubGFzdExheWVyKSB7XG4gICAgICB0aGlzLmxhc3RMYXllciA9IHN0YXRlLnNlbGVjdGVkTGF5ZXI7XG4gICAgICBpZiAoc3RhdGUuc2VsZWN0ZWRMYXllcikge1xuICAgICAgICBjb25zdCBpbmZvID0gTEFZRVJfSU5GT1tzdGF0ZS5zZWxlY3RlZExheWVyXTtcbiAgICAgICAgdGhpcy5sYXllclN3YXRjaC5zdHlsZS5iYWNrZ3JvdW5kID0gaW5mby5jb2xvcjtcbiAgICAgICAgdGhpcy5sYXllck5hbWUudGV4dENvbnRlbnQgPSBpbmZvLm5hbWU7XG4gICAgICAgIHRoaXMubGF5ZXJEZXB0aC50ZXh0Q29udGVudCA9IGluZm8uZGVwdGhMYWJlbDtcbiAgICAgICAgdGhpcy5sYXllclN1bW1hcnkudGV4dENvbnRlbnQgPSBpbmZvLnN1bW1hcnk7XG4gICAgICAgIHRoaXMubGF5ZXJGYWN0LnRleHRDb250ZW50ID0gaW5mby5mdW5GYWN0O1xuICAgICAgICB0aGlzLmxheWVyQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGF5ZXJDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEVkdWNhdGlvbmFsIFBvcC1VcCBXaXphcmRcbiAgICBjb25zdCBwb3B1cElkID0gc3RhdGUuYWN0aXZlUG9wdXA/LmlkID8/IG51bGw7XG4gICAgaWYgKHBvcHVwSWQgIT09IHRoaXMubGFzdFBvcHVwSWQpIHtcbiAgICAgIHRoaXMubGFzdFBvcHVwSWQgPSBwb3B1cElkO1xuICAgICAgaWYgKHN0YXRlLmFjdGl2ZVBvcHVwKSB7XG4gICAgICAgIGNvbnN0IHAgPSBzdGF0ZS5hY3RpdmVQb3B1cDtcbiAgICAgICAgdGhpcy5wb3B1cEJhZGdlLnRleHRDb250ZW50ID0gcC5iYWRnZTtcbiAgICAgICAgdGhpcy5wb3B1cFRpdGxlLnRleHRDb250ZW50ID0gcC50aXRsZTtcbiAgICAgICAgdGhpcy5wb3B1cEJvZHkudGV4dENvbnRlbnQgPSBwLmJvZHk7XG4gICAgICAgIGlmIChwLnJlYWxXb3JsZE5vdGUpIHtcbiAgICAgICAgICB0aGlzLnBvcHVwTm90ZS50ZXh0Q29udGVudCA9IHAucmVhbFdvcmxkTm90ZTtcbiAgICAgICAgICB0aGlzLnBvcHVwTm90ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBvcHVwTm90ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocC5pc1R1dG9yaWFsKSB7XG4gICAgICAgICAgY29uc3QgaXNMYXN0ID0gKHAuc3RlcEluZGV4ID8/IDEpID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aDtcbiAgICAgICAgICB0aGlzLnBvcHVwTmV4dEJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdTdGFydCBPcmJpdGluZycgOiAnTmV4dCBUaXAgXHUyMTkyJztcbiAgICAgICAgICB0aGlzLnBvcHVwU2tpcEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBvcHVwTmV4dEJ0bi50ZXh0Q29udGVudCA9ICdHb3QgSXQnO1xuICAgICAgICAgIHRoaXMucG9wdXBTa2lwQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucG9wdXBPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wb3B1cE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgQ2FudmFzUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9jYW52YXNSZW5kZXJlcic7XG5pbXBvcnQge1xuICBjcmVhdGVJbml0aWFsU3RhdGUsXG4gIGhpdFRlc3RMYXllcixcbiAgc2V0U2hpZWxkTW9kZSxcbiAgc3RhcnROZXdNaXNzaW9uLFxuICBzdGVwU2ltdWxhdGlvbixcbiAgdHJpZ2dlclNvbGFyRmxhcmVOb3csXG4gIHR5cGUgU2ltQ2FsbGJhY2tzLFxufSBmcm9tICcuL3NpbS9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlLCBJbnB1dFN0YXRlLCBTYXZlRGF0YSwgU2hpZWxkTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkTWFuYWdlciB9IGZyb20gJy4vdWkvaHVkTWFuYWdlcic7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2dhbnltZWRlX3NhdmVfdjEnO1xuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBtaXNzaW9uc0NvbXBsZXRlZDogMCxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBidW5kbGVkIG9mZmxpbmUgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2dhbWUtY2FudmFzIGVsZW1lbnQnKTtcbiAgfVxuXG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IENhbnZhc1JlbmRlcmVyKGNhbnZhcyk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBzYXZlIGRhdGEgc2FmZWx5XG4gIGxldCBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgc2F2ZURhdGEgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi5sb2FkZWQsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmhpZ2hTY29yZSkgPyBOdW1iZXIobG9hZGVkLmhpZ2hTY29yZSkgOiAwLFxuICAgICAgbWlzc2lvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/Lm1pc3Npb25zQ29tcGxldGVkKVxuICAgICAgICA/IE51bWJlcihsb2FkZWQubWlzc2lvbnNDb21wbGV0ZWQpXG4gICAgICAgIDogMCxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKGxvYWRlZD8udHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxuXG4gIGNvbnN0IHN0YXRlOiBHYW1lU3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoc2F2ZURhdGEuaGlnaFNjb3JlKTtcbiAgY29uc3QgaW5wdXQ6IElucHV0U3RhdGUgPSB7XG4gICAgdXA6IGZhbHNlLFxuICAgIGRvd246IGZhbHNlLFxuICAgIGxlZnQ6IGZhbHNlLFxuICAgIHJpZ2h0OiBmYWxzZSxcbiAgICBzdGFiaWxpemU6IGZhbHNlLFxuICAgIHBvaW50ZXJUYXJnZXQ6IG51bGwsXG4gICAgcG9pbnRlckFjdGl2ZTogZmFsc2UsXG4gIH07XG5cbiAgbGV0IHdhc1BhdXNlZEJlZm9yZUdsb3NzYXJ5ID0gZmFsc2U7XG4gIGxldCBsYXN0U2F2ZWRWaWN0b3J5ID0gZmFsc2U7XG5cbiAgY29uc3QgcGVyc2lzdFByb2dyZXNzID0gKCk6IHZvaWQgPT4ge1xuICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmhpZ2hTY29yZSwgc3RhdGUuaGlnaFNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZURhdGEpO1xuICB9O1xuXG4gIGNvbnN0IHNpbUNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge1xuICAgIG9uRGF0YVBpbmc6IChwcm9ncmVzcykgPT4gc291bmQucGxheURhdGFQaW5nKHByb2dyZXNzKSxcbiAgICBvbldheXBvaW50Q29tcGxldGU6ICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlXYXlwb2ludENvbXBsZXRlKCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgIH0sXG4gICAgb25SYWRpb0FsZXJ0OiAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5UmFkaW9BbGVydCgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMjUsIDQwLCAyNV0pO1xuICAgIH0sXG4gICAgb25UaHJ1c3RlcjogKCkgPT4gc291bmQucGxheVRocnVzdGVyUHVsc2UoKSxcbiAgICBvbkNvcmVXYXJuaW5nOiAoKSA9PiBzb3VuZC5wbGF5Q29yZVdhcm5pbmcoKSxcbiAgICBvblBoYXNlQ29tcGxldGU6ICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlQaGFzZUNvbXBsZXRlKCk7XG4gICAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScgJiYgIWxhc3RTYXZlZFZpY3RvcnkpIHtcbiAgICAgICAgbGFzdFNhdmVkVmljdG9yeSA9IHRydWU7XG4gICAgICAgIHNhdmVEYXRhLm1pc3Npb25zQ29tcGxldGVkICs9IDE7XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25Qb3B1cE9wZW5lZDogKCkgPT4gc291bmQucGxheUNsaWNrKCksXG4gIH07XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZE1hbmFnZXIoe1xuICAgIG9uU3RhcnRNaXNzaW9uOiAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBsYXN0U2F2ZWRWaWN0b3J5ID0gZmFsc2U7XG4gICAgICBzdGFydE5ld01pc3Npb24oc3RhdGUsICFzYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgICBodWQuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvblJldHJ5TWlzc2lvbjogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgbGFzdFNhdmVkVmljdG9yeSA9IGZhbHNlO1xuICAgICAgc3RhcnROZXdNaXNzaW9uKHN0YXRlLCBmYWxzZSk7XG4gICAgICBodWQuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvbkRlY2F5Q2hhbmdlOiAodmFsKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc3RhdGUuaW50ZXJpb3IucmFkaW9hY3RpdmVEZWNheSA9IHZhbDtcbiAgICB9LFxuICAgIG9uVGlkYWxDaGFuZ2U6ICh2YWwpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzdGF0ZS5pbnRlcmlvci50aWRhbEZyaWN0aW9uID0gdmFsO1xuICAgIH0sXG4gICAgb25TaGllbGRDaGFuZ2U6IChtb2RlOiBTaGllbGRNb2RlKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheVNoaWVsZFJlcm91dGUoKTtcbiAgICAgIHNldFNoaWVsZE1vZGUoc3RhdGUsIG1vZGUpO1xuICAgIH0sXG4gICAgb25TdGFiaWxpemVTdGFydDogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlucHV0LnN0YWJpbGl6ZSA9IHRydWU7XG4gICAgfSxcbiAgICBvblN0YWJpbGl6ZUVuZDogKCkgPT4ge1xuICAgICAgaW5wdXQuc3RhYmlsaXplID0gZmFsc2U7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgaWYgKCFtdXRlZCkgc291bmQucGxheUNsaWNrKCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBvblBvcHVwTmV4dDogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHN0YXRlLmFjdGl2ZVBvcHVwPy5pc1R1dG9yaWFsKSB7XG4gICAgICAgIGNvbnN0IG5leHRJZHggPSBzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxO1xuICAgICAgICBpZiAobmV4dElkeCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IG5leHRJZHg7XG4gICAgICAgICAgc3RhdGUuYWN0aXZlUG9wdXAgPSBUVVRPUklBTF9TVEVQU1tuZXh0SWR4XTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgICAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICAgICAgc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgICAgaHVkLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25Qb3B1cFNraXA6ICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgc3RhdGUuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICBzYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uT3BlblR1dG9yaWFsOiAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgc3RhdGUuYWN0aXZlUG9wdXAgPSBUVVRPUklBTF9TVEVQU1swXTtcbiAgICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uQ2xvc2VMYXllckluc3BlY3RvcjogKCkgPT4ge1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBzdGF0ZS5zZWxlY3RlZExheWVyID0gbnVsbDtcbiAgICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uR2xvc3NhcnlUb2dnbGU6IChvcGVuKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBpZiAob3Blbikge1xuICAgICAgICB3YXNQYXVzZWRCZWZvcmVHbG9zc2FyeSA9IHN0YXRlLnBhdXNlZDtcbiAgICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc3RhdGUuYWN0aXZlUG9wdXApIHtcbiAgICAgICAgc3RhdGUucGF1c2VkID0gd2FzUGF1c2VkQmVmb3JlR2xvc3Nhcnk7XG4gICAgICB9XG4gICAgfSxcbiAgfSk7XG5cbiAgaHVkLnN5bmNNdXRlSWNvbihzb3VuZC5pc011dGVkKCkpO1xuXG4gIC8vIEF1dG8tc2F2ZSBvbiB0YWIgY2xvc2UgLyBwZXJpb2RpY1xuICBjb25zdCB1bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXToge1xuICAgICAgICAuLi5zYXZlRGF0YSxcbiAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzYXZlRGF0YS5oaWdoU2NvcmUsIHN0YXRlLmhpZ2hTY29yZSksXG4gICAgICB9LFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgKTtcblxuICAvLyBSZXNpemUgaGFuZGxpbmdcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgcmVuZGVyZXIucmVzaXplKCk7XG5cbiAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgY29uc3Qgb25LZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgIGlmIChbJ2Fycm93dXAnLCAnYXJyb3dkb3duJywgJ2Fycm93bGVmdCcsICdhcnJvd3JpZ2h0JywgJyAnXS5pbmNsdWRlcyhrZXkpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfVxuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoa2V5ID09PSAndycgfHwga2V5ID09PSAnYXJyb3d1cCcpIGlucHV0LnVwID0gdHJ1ZTtcbiAgICBpZiAoa2V5ID09PSAncycgfHwga2V5ID09PSAnYXJyb3dkb3duJykgaW5wdXQuZG93biA9IHRydWU7XG4gICAgaWYgKGtleSA9PT0gJ2EnIHx8IGtleSA9PT0gJ2Fycm93bGVmdCcpIGlucHV0LmxlZnQgPSB0cnVlO1xuICAgIGlmIChrZXkgPT09ICdkJyB8fCBrZXkgPT09ICdhcnJvd3JpZ2h0JykgaW5wdXQucmlnaHQgPSB0cnVlO1xuICAgIGlmIChrZXkgPT09ICcgJykgaW5wdXQuc3RhYmlsaXplID0gdHJ1ZTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc3RhdGUucGF1c2VkKSB7XG4gICAgICBpZiAoa2V5ID09PSAnMScpIHtcbiAgICAgICAgc2V0U2hpZWxkTW9kZShzdGF0ZSwgJ2JhbGFuY2VkJyk7XG4gICAgICAgIHNvdW5kLnBsYXlTaGllbGRSZXJvdXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzInKSB7XG4gICAgICAgIHNldFNoaWVsZE1vZGUoc3RhdGUsICdwcm9iZScpO1xuICAgICAgICBzb3VuZC5wbGF5U2hpZWxkUmVyb3V0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICczJykge1xuICAgICAgICBzZXRTaGllbGRNb2RlKHN0YXRlLCAnY29yZScpO1xuICAgICAgICBzb3VuZC5wbGF5U2hpZWxkUmVyb3V0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdlJykge1xuICAgICAgICBjb25zdCBvcmRlcjogU2hpZWxkTW9kZVtdID0gWydiYWxhbmNlZCcsICdwcm9iZScsICdjb3JlJ107XG4gICAgICAgIGNvbnN0IG5leHQgPSBvcmRlclsob3JkZXIuaW5kZXhPZihzdGF0ZS5zaGllbGRNb2RlKSArIDEpICUgb3JkZXIubGVuZ3RoXTtcbiAgICAgICAgc2V0U2hpZWxkTW9kZShzdGF0ZSwgbmV4dCk7XG4gICAgICAgIHNvdW5kLnBsYXlTaGllbGRSZXJvdXRlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gJ2VzY2FwZScgJiYgaHVkLmlzR2xvc3NhcnlPcGVuKCkpIHtcbiAgICAgIGh1ZC5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBvbktleVVwID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgIGlmIChrZXkgPT09ICd3JyB8fCBrZXkgPT09ICdhcnJvd3VwJykgaW5wdXQudXAgPSBmYWxzZTtcbiAgICBpZiAoa2V5ID09PSAncycgfHwga2V5ID09PSAnYXJyb3dkb3duJykgaW5wdXQuZG93biA9IGZhbHNlO1xuICAgIGlmIChrZXkgPT09ICdhJyB8fCBrZXkgPT09ICdhcnJvd2xlZnQnKSBpbnB1dC5sZWZ0ID0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gJ2QnIHx8IGtleSA9PT0gJ2Fycm93cmlnaHQnKSBpbnB1dC5yaWdodCA9IGZhbHNlO1xuICAgIGlmIChrZXkgPT09ICcgJykgaW5wdXQuc3RhYmlsaXplID0gZmFsc2U7XG4gIH07XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbktleURvd24pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCBvbktleVVwKTtcblxuICAvLyBEaXJlY3QgY2FudmFzIHBvaW50ZXIvdG91Y2ggY29udHJvbHM6IHRhcCBHYW55bWVkZSB0byBpbnNwZWN0IGxheWVycywgb3IgZHJhZyBpbiBzcGFjZSB0byBzdGVlciBwcm9iZSFcbiAgbGV0IGFjdGl2ZVBvaW50ZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgd29ybGQgPSByZW5kZXJlci5zY3JlZW5Ub1dvcmxkKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICBjb25zdCBsYXllciA9IGhpdFRlc3RMYXllcih3b3JsZC54LCB3b3JsZC55KTtcbiAgICBpZiAobGF5ZXIpIHtcbiAgICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgc3RhdGUuc2VsZWN0ZWRMYXllciA9IHN0YXRlLnNlbGVjdGVkTGF5ZXIgPT09IGxheWVyID8gbnVsbCA6IGxheWVyO1xuICAgICAgaWYgKCFzdGF0ZS5taXNzaW9uLmRpc2NvdmVyZWRMYXllcnMuaW5jbHVkZXMobGF5ZXIpKSB7XG4gICAgICAgIHN0YXRlLm1pc3Npb24uZGlzY292ZXJlZExheWVycy5wdXNoKGxheWVyKTtcbiAgICAgICAgc3RhdGUuc2NvcmUgKz0gMzU7XG4gICAgICB9XG4gICAgICBodWQuc3luYyhzdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gT3RoZXJ3aXNlIGVuZ2FnZSBkaXJlY3Qgb3JiaXRhbCB0aHJ1c3RlciBzdGVlcmluZyB0b3dhcmQgcG9pbnRlclxuICAgIGFjdGl2ZVBvaW50ZXJJZCA9IGUucG9pbnRlcklkO1xuICAgIGNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcbiAgICBpbnB1dC5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICBpbnB1dC5wb2ludGVyVGFyZ2V0ID0gd29ybGQ7XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBpZiAoYWN0aXZlUG9pbnRlcklkICE9PSBudWxsICYmIGUucG9pbnRlcklkID09PSBhY3RpdmVQb2ludGVySWQpIHtcbiAgICAgIGlucHV0LnBvaW50ZXJUYXJnZXQgPSByZW5kZXJlci5zY3JlZW5Ub1dvcmxkKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGVuZFBvaW50ZXIgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgaWYgKGFjdGl2ZVBvaW50ZXJJZCAhPT0gbnVsbCAmJiBlLnBvaW50ZXJJZCA9PT0gYWN0aXZlUG9pbnRlcklkKSB7XG4gICAgICBhY3RpdmVQb2ludGVySWQgPSBudWxsO1xuICAgICAgaW5wdXQucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICAgICAgaW5wdXQucG9pbnRlclRhcmdldCA9IG51bGw7XG4gICAgfVxuICB9O1xuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kUG9pbnRlcik7XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kUG9pbnRlcik7XG5cbiAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nIGhlbHBlclxuICBjb25zdCBwb2xsR2FtZXBhZCA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBncCA9IHBhZHMgJiYgcGFkc1swXTtcbiAgICBpZiAoIWdwIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRlYWQgPSAwLjI1O1xuICAgIGNvbnN0IGx4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGx5ID0gZ3AuYXhlc1sxXSA/PyAwO1xuICAgIGlmIChNYXRoLmFicyhseCkgPiBkZWFkIHx8IE1hdGguYWJzKGx5KSA+IGRlYWQpIHtcbiAgICAgIGlucHV0LnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgaW5wdXQucG9pbnRlclRhcmdldCA9IHtcbiAgICAgICAgeDogc3RhdGUucHJvYmUueCArIGx4ICogMTIwLFxuICAgICAgICB5OiBzdGF0ZS5wcm9iZS55ICsgbHkgKiAxMjAsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlUG9pbnRlcklkID09PSBudWxsKSB7XG4gICAgICBpbnB1dC5wb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICAgIGlmIChncC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICBpbnB1dC5zdGFiaWxpemUgPSB0cnVlO1xuICAgIH1cbiAgfTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLWluc3BlY3QgLyBwZi1wbGF5dGVzdFxuICBjb25zdCBzeW5jV2luZG93R2FtZSA9ICgpOiB2b2lkID0+IHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc3RhdGUucHJvYmUuaW50ZWdyaXR5IC8gMzQpKSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChzdGF0ZS5wcm9iZS54KSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHN0YXRlLnByb2JlLnkpLFxuICAgICAgICAgIHZ4OiBNYXRoLnJvdW5kKHN0YXRlLnByb2JlLnZ4KSxcbiAgICAgICAgICB2eTogTWF0aC5yb3VuZChzdGF0ZS5wcm9iZS52eSksXG4gICAgICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHN0YXRlLnByb2JlLmludGVncml0eSksXG4gICAgICAgIH0sXG4gICAgICAgIHNjaWVuY2VEYXRhOiBzdGF0ZS5taXNzaW9uLnNjaWVuY2VEYXRhLFxuICAgICAgICBwaGFzZTogc3RhdGUubWlzc2lvbi5waGFzZSxcbiAgICAgICAgbWFnbmV0aWNGaWVsZDogTWF0aC5yb3VuZChzdGF0ZS5pbnRlcmlvci5tYWduZXRpY0ZpZWxkKSxcbiAgICAgICAgY29yZVRlbXA6IE1hdGgucm91bmQoc3RhdGUuaW50ZXJpb3IuY29yZVRlbXApLFxuICAgICAgICBmbGFyZVBoYXNlOiBzdGF0ZS5mbGFyZS5waGFzZSxcbiAgICAgICAgc2hpZWxkTW9kZTogc3RhdGUuc2hpZWxkTW9kZSxcbiAgICAgICAgcGF1c2VkOiBzdGF0ZS5wYXVzZWQsXG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc3RlcFNpbXVsYXRpb24oc3RhdGUsIHN0ZXBEdCwgaW5wdXQsIHNpbUNhbGxiYWNrcyk7XG4gICAgICAgIH1cbiAgICAgICAgcmVuZGVyZXIucmVuZGVyKHN0YXRlLCAwLjAxNik7XG4gICAgICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgaHVkLnN5bmMoc3RhdGUpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyRmxhcmUoKSB7XG4gICAgICAgIHRyaWdnZXJTb2xhckZsYXJlTm93KHN0YXRlLCBzaW1DYWxsYmFja3MpO1xuICAgICAgICBodWQuc3luYyhzdGF0ZSk7XG4gICAgICB9LFxuICAgICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgICAgc3RhdGUuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgICAgICBzdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgaHVkLnN5bmMoc3RhdGUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIHN5bmNXaW5kb3dHYW1lKCk7XG4gIGh1ZC5zeW5jKHN0YXRlKTtcblxuICAvLyBNYWluIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuXG4gICAgcG9sbEdhbWVwYWQoKTtcbiAgICBzdGVwU2ltdWxhdGlvbihzdGF0ZSwgZHQsIGlucHV0LCBzaW1DYWxsYmFja3MpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzdGF0ZSwgZHQpO1xuICAgIGh1ZC5zeW5jKHN0YXRlKTtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB1bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleXVwJywgb25LZXlVcCk7XG4gICAgc291bmQuZGlzcG9zZSgpO1xuICB9KTtcbn1cblxudm9pZCBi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RTtBQUFBLElBQ0o7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxpQkFBaUI7QUFBQSxNQUNmLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLGVBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWtDO0FBQUEsSUFDN0M7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQ0U7QUFBQSxJQUNKO0FBQUEsSUFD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
