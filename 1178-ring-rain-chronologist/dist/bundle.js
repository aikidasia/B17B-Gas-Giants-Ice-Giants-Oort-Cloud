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
  var CHIME_SCALE = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51];
  var ChronologistAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    chimeStep = 0;
    lastWarnTime = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "ring_rain_chronologist_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({ bgm: "assets/audio/cosmic_bgm.mp3" });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    /** Resonant crystalline chime on moonlet/comet capture */
    playCaptureChime(isComet = false) {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const baseFreq = CHIME_SCALE[this.chimeStep % CHIME_SCALE.length];
      this.chimeStep = (this.chimeStep + 1) % CHIME_SCALE.length;
      const notes = isComet ? [baseFreq, baseFreq * 1.25, baseFreq * 1.5] : [baseFreq, baseFreq * 1.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(1e-4, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + i * 0.045 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + i * 0.045 + (isComet ? 0.95 : 0.65));
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 1);
      });
    }
    /** Soft sparkling whoosh when deflecting rocky space debris */
    playDebrisDeflect() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const dur = 0.22;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + dur);
      filter.Q.value = 2.2;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(1e-3, now);
      nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(bus);
      noise.start(now);
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1046.5, now);
      osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.16);
      oGain.gain.setValueAtTime(0.08, now);
      oGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
      osc.connect(oGain);
      oGain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    /** Dull rocky shatter when debris destroys an incoming moonlet */
    playShatter() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.26);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.28);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    /** Resonant harmonic Shepherd Pulse */
    playShepherdPulse() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [293.66, 440, 587.33, 739.99];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.03);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.9);
        gain.gain.setValueAtTime(1e-4, now + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.03 + 0.08);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 1);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + i * 0.03);
        osc.stop(now + 1.05);
      });
    }
    /** Gentle low warning pulse when ring mass is critically low */
    playLowWarning() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastWarnTime < 2.2) return;
      this.lastWarnTime = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(174.61, now + 0.35);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.42);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.45);
    }
    /** Uplifting celestial arpeggio when completing a planet's Golden Window */
    playPlanetComplete() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const arp = [440, 587.33, 739.99, 880, 1174.66];
      arp.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(1e-4, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.13, now + i * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + i * 0.09 + 1.1);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 1.15);
      });
    }
    playUiClick() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.08);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  };

  // src/planets.ts
  var CONCEPT_ROCHE_LIMIT = {
    id: "roche_limit",
    badge: "GRAVITY & ORBITS",
    title: "The Roche Limit & Moonlet Capture",
    body: "When an icy moonlet or comet drifts inside a planet's Roche Limit, the planet's gravity pulls stronger on the near side than the far side. That tidal stretch breaks the ice into billions of sparkling ring particles!",
    keyTerm: "Roche Limit",
    keyTermDef: "The closest distance an icy moon can orbit before a planet's gravity gently crumbles it into a bright ring.",
    factStat: "Saturn's main rings sit almost entirely inside its Roche Limit."
  };
  var PLANETS = {
    saturn: {
      id: "saturn",
      name: "Saturn",
      subtitle: "The Young Icy Jewel",
      index: 0,
      bodyColors: ["#f7e3b5", "#d9b574", "#7a5c36"],
      bandColor: "rgba(255, 240, 200, 0.22)",
      atmosphereGlow: "rgba(250, 215, 138, 0.36)",
      auroraColor: "#67f3ff",
      ringInnerColor: "#8df4ff",
      ringOuterColor: "#ffd98a",
      ringGlowColor: "rgba(130, 240, 255, 0.65)",
      magneticArcColor: "#6cf0ff",
      axialTiltDeg: -18,
      ringEccentricity: 0.36,
      startMass: 54,
      baseErosionPerSec: 3.4,
      rainTonsPerSec: 10,
      ringBrightnessLabel: "99% Pure Water Ice",
      ringAgeLabel: "100\u2013200 Myr Young",
      lifespanRangeLabel: "~100\u2013300 Myr",
      goalMyr: 200,
      myrPerSecGolden: 5,
      moonletInterval: 2.5,
      debrisInterval: 4.4,
      debrisSpeed: 0.17,
      moonletSpeed: 0.13,
      magneticSurgePeriod: 0,
      lifespanBarPct: 86,
      summaryFact: "Saturn's rings are dazzling because they are unusually young and made of nearly pure reflective water ice\u2014we live in their brief golden window!",
      introCard: {
        id: "saturn_intro",
        badge: "CASSINI DISCOVERY",
        title: "Welcome, Planetary-Ring Chronologist!",
        body: "NASA's Cassini spacecraft discovered that Saturn's iconic rings are actively raining up to 10 tons of icy water per second down magnetic field lines into the planet. Keep Saturn's ring mass inside the Golden Window so its bright rings shine!",
        keyTerm: "Ring Rain",
        keyTermDef: "Charged water-ice particles pulled off a planet's rings along magnetic field arcs into the planet's upper atmosphere.",
        factStat: "Ring Rain Rate: ~10 tons of water ice every second"
      }
    },
    jupiter: {
      id: "jupiter",
      name: "Jupiter",
      subtitle: "The Faint Gossamer Halo",
      index: 1,
      bodyColors: ["#f2c29b", "#c97b54", "#5c3428"],
      bandColor: "rgba(255, 210, 175, 0.28)",
      atmosphereGlow: "rgba(244, 152, 104, 0.34)",
      auroraColor: "#90c8ff",
      ringInnerColor: "#f7c58e",
      ringOuterColor: "#d98a5b",
      ringGlowColor: "rgba(247, 184, 120, 0.5)",
      magneticArcColor: "#7ebdff",
      axialTiltDeg: -6,
      ringEccentricity: 0.34,
      startMass: 52,
      baseErosionPerSec: 4.5,
      rainTonsPerSec: 22.5,
      ringBrightnessLabel: "Faint Silicate Dust",
      ringAgeLabel: "Constantly Recycled",
      lifespanRangeLabel: "~10\u201350 Myr",
      goalMyr: 50,
      myrPerSecGolden: 1.35,
      moonletInterval: 2.15,
      debrisInterval: 3.3,
      debrisSpeed: 0.22,
      moonletSpeed: 0.15,
      magneticSurgePeriod: 0,
      lifespanBarPct: 26,
      summaryFact: "Jupiter's immense magnetosphere and fast rocky micrometeoroids strip ring dust rapidly, leaving only faint gossamer rings compared to Saturn.",
      introCard: {
        id: "jupiter_intro",
        badge: "PLANET 2 \u2022 JUPITER",
        title: "Jupiter's Faint Dusty Rings",
        body: "Jupiter is the largest planet with a colossal magnetic field! Its rings are faint and dusty rather than icy, replenished by tiny dust clouds kicked off inner moons\u2014and eroded much faster by intense magnetic pull.",
        keyTerm: "Magnetosphere",
        keyTermDef: "The giant invisible magnetic bubble around a planet that funnels charged particles along curved lines into the poles.",
        factStat: "Stronger magnetic pull = faster erosion & swifter debris"
      }
    },
    uranus: {
      id: "uranus",
      name: "Uranus",
      subtitle: "The Sideways Ice Giant",
      index: 2,
      bodyColors: ["#b8f7f5", "#6bc4cc", "#275c6e"],
      bandColor: "rgba(210, 255, 255, 0.18)",
      atmosphereGlow: "rgba(128, 236, 245, 0.36)",
      auroraColor: "#a8ffea",
      ringInnerColor: "#8ef5ec",
      ringOuterColor: "#72b6e6",
      ringGlowColor: "rgba(140, 240, 245, 0.55)",
      magneticArcColor: "#8fffe8",
      axialTiltDeg: 78,
      // Sideways 98° tilt!
      ringEccentricity: 0.36,
      startMass: 54,
      baseErosionPerSec: 4.8,
      rainTonsPerSec: 14.2,
      ringBrightnessLabel: "Dark Narrow Ice-Rock",
      ringAgeLabel: "~600 Myr Max",
      lifespanRangeLabel: "~100\u2013250 Myr",
      goalMyr: 180,
      myrPerSecGolden: 4.6,
      moonletInterval: 2,
      debrisInterval: 2.9,
      debrisSpeed: 0.24,
      moonletSpeed: 0.16,
      magneticSurgePeriod: 14,
      lifespanBarPct: 68,
      summaryFact: "Uranus rolls on its side at a 98\xB0 axial tilt, giving it narrow, vertical-looking rings held tightly by tiny shepherd moons.",
      introCard: {
        id: "uranus_intro",
        badge: "PLANET 3 \u2022 URANUS",
        title: "Uranus's 98\xB0 Sideways Tilt",
        body: "An ancient giant impact tipped Uranus onto its side! Its narrow, dark rings and tilted magnetic arcs stand nearly upright as it orbits the Sun. Watch for debris crossing perpendicular lanes!",
        keyTerm: "Axial Tilt",
        keyTermDef: "The angle a planet's spin axis leans. Uranus tilts 98\xB0, making its rings loop vertically from our viewpoint.",
        factStat: "13 narrow, charcoal-dark rings shaped by Shepherd Moons"
      }
    },
    neptune: {
      id: "neptune",
      name: "Neptune",
      subtitle: "The Clumpy Ring Arcs",
      index: 3,
      bodyColors: ["#7cb5ff", "#3567d4", "#132463"],
      bandColor: "rgba(165, 208, 255, 0.22)",
      atmosphereGlow: "rgba(90, 155, 255, 0.42)",
      auroraColor: "#b39cff",
      ringInnerColor: "#73d4ff",
      ringOuterColor: "#a68eff",
      ringGlowColor: "rgba(130, 170, 255, 0.6)",
      magneticArcColor: "#a69eff",
      axialTiltDeg: -28,
      ringEccentricity: 0.35,
      hasClumpyArcs: true,
      startMass: 54,
      baseErosionPerSec: 5.2,
      rainTonsPerSec: 18.8,
      ringBrightnessLabel: "Segmented Clumpy Arcs",
      ringAgeLabel: "Unstable & Shifting",
      lifespanRangeLabel: "~50\u2013150 Myr",
      goalMyr: 120,
      myrPerSecGolden: 3.1,
      moonletInterval: 1.85,
      debrisInterval: 2.6,
      debrisSpeed: 0.26,
      moonletSpeed: 0.17,
      magneticSurgePeriod: 10,
      lifespanBarPct: 48,
      summaryFact: "Neptune's Adams Ring forms bright clumpy arcs corralled by moon Galatea, showing how fragile and temporary planetary rings really are.",
      introCard: {
        id: "neptune_intro",
        badge: "PLANET 4 \u2022 NEPTUNE",
        title: "Neptune's Clumpy Ring Arcs",
        body: "Neptune's outer ring breaks into bright, clumpy segments called Ring Arcs! Periodic Magnetic Storms surge its ring rain\u2014use your Shepherd Pulse when storms peak to protect the Golden Window.",
        keyTerm: "Ring Arcs",
        keyTermDef: "Bright, uneven clumps of dust and ice bunched together in a ring by the gravity of a nearby moon.",
        factStat: "Watch for Magnetic Storm Surges pulsing along the arcs!"
      }
    }
  };
  var PLANET_ORDER = ["saturn", "jupiter", "uranus", "neptune"];

  // src/renderer.ts
  var CosmicRenderer = class {
    canvas;
    ctx;
    stars = [];
    width = 1280;
    height = 720;
    cx = 640;
    cy = 360;
    worldRadius = 300;
    dpr = 1;
    constructor(canvas2) {
      this.canvas = canvas2;
      const ctx = canvas2.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
      this.initStars();
      this.resize();
    }
    initStars() {
      const tints = ["#ffffff", "#ccecff", "#ffe8be", "#b8c8ff"];
      for (let i = 0; i < 150; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.8,
          tint: tints[i % tints.length]
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const isPortrait = this.height > this.width;
      this.cx = this.width * 0.5;
      this.cy = isPortrait ? this.height * 0.47 : this.height * 0.47;
      const availW = this.width * 0.92;
      const availH = this.height * (isPortrait ? 0.62 : 0.76);
      this.worldRadius = Math.max(120, Math.min(availW, availH) * 0.47);
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.cx) / this.worldRadius,
        y: (sy - this.cy) / this.worldRadius
      };
    }
    worldToScreen(wx, wy) {
      return {
        x: this.cx + wx * this.worldRadius,
        y: this.cy + wy * this.worldRadius
      };
    }
    render(sim2) {
      const ctx = this.ctx;
      const p = sim2.planet;
      const t = sim2.elapsedTime;
      const prevCy = this.cy;
      if (sim2.screen === "title") {
        this.cy = this.height * (this.height > this.width ? 0.28 : 0.29);
      }
      this.drawCosmicBackdrop(ctx, p, t, sim2.surgeIntensity);
      this.drawRocheLimitGuide(ctx, sim2);
      const tiltRad = p.axialTiltDeg * Math.PI / 180;
      const massNorm = Math.max(0.08, Math.min(1, sim2.ringMass / 100));
      const zone = sim2.getBalanceZone();
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.rotate(tiltRad);
      this.drawRingHalf(ctx, p, massNorm, zone, t, true);
      ctx.restore();
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.rotate(tiltRad);
      this.drawPlanetDisc(ctx, p, t, sim2.surgeIntensity);
      ctx.restore();
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.rotate(tiltRad);
      this.drawRingHalf(ctx, p, massNorm, zone, t, false);
      ctx.restore();
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.rotate(tiltRad);
      this.drawMagneticArcsAndRain(ctx, sim2, p, t);
      ctx.restore();
      this.drawShockwaves(ctx, sim2);
      this.drawCaptureBeams(ctx, sim2);
      for (const m of sim2.moonlets) {
        this.drawMoonlet(ctx, m, t);
      }
      this.drawDebrisWarnings(ctx, sim2);
      for (const deb of sim2.debris) {
        this.drawDebris(ctx, deb, t);
      }
      this.drawSparks(ctx, sim2);
      this.drawFloatingLabels(ctx, sim2);
      if (sim2.reticle.active && sim2.screen === "playing") {
        this.drawReticle(ctx, sim2.reticle.x, sim2.reticle.y, t);
      }
    }
    drawCosmicBackdrop(ctx, p, t, surge) {
      const bg = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.worldRadius * 0.1,
        this.cx,
        this.cy,
        Math.max(this.width, this.height) * 0.85
      );
      bg.addColorStop(0, "#101b42");
      bg.addColorStop(0.45, "#090f29");
      bg.addColorStop(1, "#040714");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const neb = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.worldRadius * 0.08,
        this.cx,
        this.cy,
        this.worldRadius * 1.15
      );
      neb.addColorStop(0, p.atmosphereGlow);
      neb.addColorStop(0.55, surge > 0.1 ? "rgba(130, 120, 255, 0.14)" : "rgba(60, 120, 210, 0.07)");
      neb.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawRocheLimitGuide(ctx, sim2) {
      const r = this.worldRadius * 0.54;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.strokeStyle = sim2.getBalanceZone() === "golden" ? "rgba(132, 245, 255, 0.16)" : sim2.getBalanceZone() === "eroding" ? "rgba(155, 160, 255, 0.14)" : "rgba(255, 175, 110, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 9]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(160, 220, 255, 0.34)";
      ctx.textAlign = "center";
      ctx.fillText("ROCHE CAPTURE ZONE", 0, r + 14);
      ctx.restore();
    }
    drawPlanetDisc(ctx, p, t, surge) {
      const r = this.worldRadius * 0.19;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(0, 0, r * 0.85, 0, 0, r * 1.55);
      halo.addColorStop(0, p.atmosphereGlow);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.32, r * 0.12, 0, 0, r);
      grad.addColorStop(0, p.bodyColors[0]);
      grad.addColorStop(0.55, p.bodyColors[1]);
      grad.addColorStop(1, p.bodyColors[2]);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = p.bandColor;
      const bandOffsets = [-0.52, -0.22, 0.08, 0.36, 0.6];
      for (let i = 0; i < bandOffsets.length; i++) {
        const y = bandOffsets[i] * r + Math.sin(t * 0.4 + i) * 1.5;
        const h = r * (0.11 + i % 2 * 0.04);
        ctx.fillRect(-r * 1.1, y, r * 2.2, h);
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, -Math.PI * 0.85, -Math.PI * 0.1);
      ctx.stroke();
      const auroraAlpha = 0.45 + 0.3 * Math.sin(t * 3.1) + surge * 0.25;
      ctx.globalCompositeOperation = "lighter";
      for (const sign of [-1, 1]) {
        ctx.strokeStyle = p.auroraColor;
        ctx.globalAlpha = Math.min(1, auroraAlpha);
        ctx.lineWidth = 2.4 + surge * 1.8;
        ctx.beginPath();
        ctx.ellipse(0, sign * r * 0.84, r * 0.32, r * 0.1, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRingHalf(ctx, p, massNorm, zone, t, isBack) {
      const rxInner = this.worldRadius * 0.26;
      const rxOuter = this.worldRadius * (0.34 + 0.16 * massNorm);
      const ecc = p.ringEccentricity;
      const startAngle = isBack ? Math.PI : 0;
      const endAngle = isBack ? Math.PI * 2 : Math.PI;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const bands = 6;
      const baseAlpha = zone === "eroding" ? 0.22 + massNorm * 0.45 : 0.42 + massNorm * 0.48;
      const shimmer = 0.92 + 0.08 * Math.sin(t * 2.6);
      for (let i = 0; i < bands; i++) {
        const f = i / (bands - 1);
        if (i === 3) continue;
        const rx = rxInner + (rxOuter - rxInner) * f;
        const ry = rx * ecc;
        const bandWidth = (rxOuter - rxInner) * 0.22;
        ctx.strokeStyle = zone === "overloaded" ? i % 2 === 0 ? "#ffb56b" : "#ff7da8" : i < 3 ? p.ringInnerColor : p.ringOuterColor;
        ctx.lineWidth = Math.max(2, bandWidth);
        ctx.globalAlpha = Math.min(0.85, baseAlpha * shimmer * (0.55 + 0.45 * (1 - Math.abs(f - 0.45))));
        if (p.hasClumpyArcs && i >= 4) {
          const arcShift = t * 0.25;
          ctx.setLineDash([rx * 0.35, rx * 0.28, rx * 0.2, rx * 0.45]);
          ctx.lineDashOffset = -arcShift * 40;
        } else {
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawMagneticArcsAndRain(ctx, sim2, p, t) {
      const rPlanet = this.worldRadius * 0.19;
      const ringAnchorRadii = [-0.41, -0.34, -0.28, 0.28, 0.34, 0.41];
      const surgeBoost = sim2.surgeIntensity;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < ringAnchorRadii.length; i++) {
        const startX = ringAnchorRadii[i] * this.worldRadius;
        const side = Math.sign(startX);
        const archX = startX * 1.18;
        for (const poleSign of [-1, 1]) {
          const endX = side * rPlanet * 0.18;
          const endY = poleSign * rPlanet * 0.85;
          const ctrlY = poleSign * Math.abs(startX) * 0.86;
          ctx.strokeStyle = p.magneticArcColor;
          ctx.lineWidth = 1.1 + surgeBoost * 1.1;
          ctx.globalAlpha = 0.14 + surgeBoost * 0.2 + 0.05 * Math.sin(t * 2 + i);
          ctx.beginPath();
          ctx.moveTo(startX, 0);
          ctx.quadraticCurveTo(archX * 0.72, ctrlY, endX, endY);
          ctx.stroke();
        }
      }
      for (const rp of sim2.rainParticles) {
        const startX = ringAnchorRadii[rp.arcIndex % ringAnchorRadii.length] * this.worldRadius;
        const side = Math.sign(startX);
        const poleSign = rp.northPole ? -1 : 1;
        const endX = side * rPlanet * 0.18;
        const endY = poleSign * rPlanet * 0.85;
        const ctrlX = startX * 1.18 * 0.72;
        const ctrlY = poleSign * Math.abs(startX) * 0.86;
        const u = rp.t;
        const inv = 1 - u;
        const px = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
        const py = inv * inv * 0 + 2 * inv * u * ctrlY + u * u * endY;
        const uTail = Math.max(0, u - 0.07);
        const invT = 1 - uTail;
        const tx = invT * invT * startX + 2 * invT * uTail * ctrlX + uTail * uTail * endX;
        const ty = invT * invT * 0 + 2 * invT * uTail * ctrlY + uTail * uTail * endY;
        const fade = Math.sin(u * Math.PI);
        ctx.globalAlpha = rp.alpha * fade * (0.75 + surgeBoost * 0.25);
        ctx.strokeStyle = p.ringInnerColor;
        ctx.lineWidth = rp.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, rp.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawCaptureBeams(ctx, sim2) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const m of sim2.moonlets) {
        if (!m.captured) continue;
        const pos = this.worldToScreen(m.x, m.y);
        const grad = ctx.createLinearGradient(this.cx, this.cy, pos.x, pos.y);
        grad.addColorStop(0, "rgba(130, 245, 255, 0.05)");
        grad.addColorStop(0.5, "rgba(130, 245, 255, 0.35)");
        grad.addColorStop(1, m.isComet ? "rgba(255, 226, 143, 0.8)" : "rgba(142, 245, 255, 0.8)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawMoonlet(ctx, m, t) {
      const pos = this.worldToScreen(m.x, m.y);
      const r = m.radius * this.worldRadius;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (m.trail.length > 2) {
        for (let i = 1; i < m.trail.length; i++) {
          const prev = this.worldToScreen(m.trail[i - 1].x, m.trail[i - 1].y);
          const curr = this.worldToScreen(m.trail[i].x, m.trail[i].y);
          const f = i / m.trail.length;
          ctx.strokeStyle = m.isComet ? "#ffe28f" : "#7ef4ff";
          ctx.globalAlpha = f * 0.45;
          ctx.lineWidth = r * f * 0.9;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }
      const pulse = 1 + 0.16 * Math.sin(m.pulsePhase);
      const glow = ctx.createRadialGradient(pos.x, pos.y, r * 0.2, pos.x, pos.y, r * 2.4 * pulse);
      glow.addColorStop(0, m.isComet ? "rgba(255, 232, 160, 0.9)" : "rgba(140, 248, 255, 0.85)");
      glow.addColorStop(0.5, m.isComet ? "rgba(255, 195, 95, 0.28)" : "rgba(90, 220, 255, 0.25)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 2.4 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(t * 0.9 + m.id);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = m.isComet ? "#ffe28f" : "#8ef5ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i++) {
        const a = i / sides * Math.PI * 2;
        const rad = i % 2 === 0 ? r * 0.95 : r * 0.65;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (m.tutorialTarget && !m.captured) {
        ctx.rotate(-(t * 0.9 + m.id));
        const tPulse = 1 + 0.22 * Math.sin(t * 6);
        ctx.strokeStyle = "#ffe590";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1 * tPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const verb = window.matchMedia?.("(pointer: coarse)").matches ? "TAP" : "CLICK";
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#ffe590";
        ctx.textAlign = "center";
        ctx.fillText(`${verb} TO CAPTURE`, 0, -r * 2.6);
      }
      ctx.restore();
    }
    drawDebrisWarnings(ctx, sim2) {
      ctx.save();
      for (const deb of sim2.debris) {
        if (deb.deflected) continue;
        for (const m of sim2.moonlets) {
          const d = Math.hypot(m.x - deb.x, m.y - deb.y);
          if (d < 0.42) {
            const p1 = this.worldToScreen(deb.x, deb.y);
            const p2 = this.worldToScreen(m.x, m.y);
            ctx.strokeStyle = "rgba(255, 130, 100, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 5]);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawDebris(ctx, deb, t) {
      const pos = this.worldToScreen(deb.x, deb.y);
      const r = deb.radius * this.worldRadius;
      ctx.save();
      ctx.globalAlpha = deb.alpha;
      ctx.translate(pos.x, pos.y);
      if (!deb.deflected) {
        const pulse = 1 + 0.14 * Math.sin(t * 6 + deb.id);
        ctx.strokeStyle = "rgba(255, 128, 92, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.48 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(deb.angle);
      ctx.fillStyle = "#47363e";
      ctx.strokeStyle = "#ff9973";
      ctx.lineWidth = 2;
      ctx.beginPath();
      deb.vertices.forEach((v, idx) => {
        const px = Math.cos(v.a) * r * v.r;
        const py = Math.sin(v.a) * r * v.r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (deb.tutorialTarget && !deb.deflected) {
        ctx.rotate(-deb.angle);
        const tPulse = 1 + 0.22 * Math.sin(t * 6);
        ctx.strokeStyle = "#ff9973";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1 * tPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const verb = window.matchMedia?.("(pointer: coarse)").matches ? "TAP" : "CLICK";
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#ffb08e";
        ctx.textAlign = "center";
        ctx.fillText(`${verb} TO DEFLECT`, 0, -r * 2.6);
      }
      ctx.restore();
    }
    drawShockwaves(ctx, sim2) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const sw of sim2.shockwaves) {
        const pos = this.worldToScreen(sw.x, sw.y);
        const p = sw.life / sw.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.lineWidth * (1 - p * 0.5);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, sw.radius * this.worldRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSparks(ctx, sim2) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const s of sim2.sparks) {
        const pos = this.worldToScreen(s.x, s.y);
        const p = s.life / s.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, s.size * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawFloatingLabels(ctx, sim2) {
      ctx.save();
      ctx.font = 'bold 14px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      for (const lb of sim2.labels) {
        const pos = this.worldToScreen(lb.x, lb.y);
        const p = lb.life / lb.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(p, 1.8));
        ctx.fillStyle = "rgba(5, 10, 26, 0.72)";
        ctx.fillText(lb.text, pos.x + 1, pos.y + 1);
        ctx.fillStyle = lb.color;
        ctx.fillText(lb.text, pos.x, pos.y);
      }
      ctx.restore();
    }
    drawReticle(ctx, wx, wy, t) {
      const pos = this.worldToScreen(wx, wy);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(t * 1.2);
      ctx.strokeStyle = "#9bf6ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
        ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  // src/simulation.ts
  var GOLDEN_MIN = 35;
  var GOLDEN_MAX = 75;
  var SHEPHERD_COOLDOWN = 7.5;
  var RingSimulation = class {
    screen = "title";
    planetId = "saturn";
    planet = PLANETS.saturn;
    ringMass = 54;
    lifespanMyr = 0;
    score = 0;
    lives = 1;
    streak = 0;
    capturesCount = 0;
    deflectsCount = 0;
    timeLapse = false;
    paused = false;
    planetComplete = false;
    // Tutorial: 0 = done/inactive, 1..4 = active Saturn walkthrough steps
    tutorialStep = 0;
    tutorialDone = false;
    seenConcepts = /* @__PURE__ */ new Set();
    activeCard = null;
    unlockedPlanets = ["saturn"];
    completedPlanets = [];
    bestScore = 0;
    // Dynamic gameplay entities
    moonlets = [];
    debris = [];
    rainParticles = [];
    sparks = [];
    shockwaves = [];
    labels = [];
    // Reticle for keyboard / gamepad play
    reticle = { x: 0.45, y: 0, active: false };
    draggedMoonletId = null;
    // Timers & state
    elapsedTime = 0;
    surgeIntensity = 0;
    // 0..1 magnetic storm surge
    shepherdCooldown = 0;
    moonletTimer = 1.2;
    debrisTimer = 3;
    nextEntityId = 1;
    audio;
    callbacks;
    constructor(audio2, callbacks) {
      this.audio = audio2;
      this.callbacks = callbacks;
      this.initRainParticles();
    }
    hydrateSave(save) {
      const validUnlocked = save.unlockedPlanets.filter((p) => p in PLANETS);
      this.unlockedPlanets = validUnlocked.length > 0 ? Array.from(/* @__PURE__ */ new Set(["saturn", ...validUnlocked])) : ["saturn"];
      this.completedPlanets = save.completedPlanets.filter((p) => p in PLANETS);
      this.bestScore = Number.isFinite(save.bestScore) ? Math.max(0, save.bestScore) : 0;
      this.tutorialDone = Boolean(save.tutorialDone);
      this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        unlockedPlanets: [...this.unlockedPlanets],
        completedPlanets: [...this.completedPlanets],
        bestScore: Math.max(this.bestScore, Math.floor(this.score)),
        tutorialDone: this.tutorialDone,
        seenConcepts: Array.from(this.seenConcepts)
      };
    }
    initRainParticles() {
      this.rainParticles = [];
      const total = 46;
      for (let i = 0; i < total; i++) {
        this.rainParticles.push({
          arcIndex: i % 6,
          t: Math.random(),
          speed: 0.22 + Math.random() * 0.24,
          size: 1.6 + Math.random() * 2.2,
          northPole: i % 2 === 0,
          alpha: 0.55 + Math.random() * 0.45
        });
      }
    }
    getBalanceZone() {
      if (this.ringMass < GOLDEN_MIN) return "eroding";
      if (this.ringMass > GOLDEN_MAX) return "overloaded";
      return "golden";
    }
    getCurrentRainTons() {
      const surgeMult = 1 + this.surgeIntensity * 0.85;
      const overloadMult = this.ringMass > GOLDEN_MAX ? 1.35 : 1;
      return this.planet.rainTonsPerSec * surgeMult * overloadMult;
    }
    getShepherdReadyRatio() {
      return Math.max(0, Math.min(1, 1 - this.shepherdCooldown / SHEPHERD_COOLDOWN));
    }
    startNewGame(planetId = "saturn") {
      this.screen = "playing";
      this.score = 0;
      this.lives = 1;
      this.loadPlanet(planetId, !this.tutorialDone && planetId === "saturn");
    }
    loadPlanet(planetId, startTutorial = false) {
      this.planetId = planetId;
      this.planet = PLANETS[planetId];
      this.ringMass = this.planet.startMass;
      this.lifespanMyr = 0;
      this.streak = 0;
      this.capturesCount = 0;
      this.deflectsCount = 0;
      this.planetComplete = false;
      this.paused = false;
      this.timeLapse = false;
      this.shepherdCooldown = 0;
      this.surgeIntensity = 0;
      this.moonlets = [];
      this.debris = [];
      this.sparks = [];
      this.shockwaves = [];
      this.labels = [];
      this.draggedMoonletId = null;
      this.moonletTimer = 0.9;
      this.debrisTimer = 2.8;
      this.screen = "playing";
      if (startTutorial && planetId === "saturn") {
        this.tutorialStep = 1;
        this.activeCard = null;
        this.callbacks.onCardChanged(null);
      } else {
        this.tutorialStep = 0;
        if (!this.seenConcepts.has(this.planet.introCard.id)) {
          this.showConceptCard(this.planet.introCard);
        } else {
          this.activeCard = null;
          this.callbacks.onCardChanged(null);
        }
        this.spawnMoonlet(false);
      }
      this.callbacks.onHudUpdate();
    }
    advanceTutorialStep() {
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.moonlets = [];
        this.debris = [];
        this.spawnTutorialMoonlet(0.76, -0.14);
      } else if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.moonlets = [];
        this.debris = [];
        this.spawnTutorialMoonlet(-0.74, -0.16);
        this.spawnTutorialDebris(-0.56, 0.24, -0.02, -0.08);
      } else if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
      } else if (this.tutorialStep === 4) {
        this.finishTutorial();
      }
      this.callbacks.onHudUpdate();
    }
    skipTutorial() {
      this.finishTutorial();
    }
    finishTutorial() {
      this.tutorialStep = 0;
      this.tutorialDone = true;
      this.seenConcepts.add(this.planet.introCard.id);
      this.moonletTimer = 0.7;
      this.debrisTimer = 2.4;
      if (this.moonlets.length === 0) {
        this.spawnMoonlet(false);
      }
      this.callbacks.onSaveRequested();
      this.callbacks.onHudUpdate();
    }
    showConceptCard(card) {
      this.activeCard = card;
      this.seenConcepts.add(card.id);
      this.callbacks.onCardChanged(card);
      this.callbacks.onHudUpdate();
    }
    dismissCard() {
      if (!this.activeCard) return;
      this.activeCard = null;
      this.callbacks.onCardChanged(null);
      this.callbacks.onHudUpdate();
    }
    toggleTimeLapse() {
      this.timeLapse = !this.timeLapse;
      this.callbacks.onHudUpdate();
      return this.timeLapse;
    }
    togglePause() {
      if (this.screen !== "playing" || this.planetComplete) return this.paused;
      this.paused = !this.paused;
      this.callbacks.onHudUpdate();
      return this.paused;
    }
    triggerShepherdPulse() {
      if (this.screen !== "playing" || this.paused || this.activeCard || this.planetComplete) {
        return false;
      }
      if (this.shepherdCooldown > 0) return false;
      this.shepherdCooldown = SHEPHERD_COOLDOWN;
      this.audio.playShepherdPulse();
      this.shockwaves.push({
        x: 0,
        y: 0,
        radius: 0.24,
        maxRadius: 0.92,
        life: 0,
        maxLife: 0.75,
        color: "#7bf5ff",
        lineWidth: 4
      });
      let affected = 0;
      for (const m of this.moonlets) {
        const d = Math.hypot(m.x, m.y);
        if (!m.captured && d < 0.88) {
          m.captured = true;
          affected++;
        }
      }
      for (const deb of this.debris) {
        const d = Math.hypot(deb.x, deb.y);
        if (!deb.deflected && d < 0.82) {
          this.deflectDebrisEntity(deb, true);
          affected++;
        }
      }
      if (this.ringMass > GOLDEN_MAX) {
        this.ringMass = Math.max(62, this.ringMass - 14);
        this.addFloatingLabel(0, -0.35, "Ring Stabilized!", "#ffd98a");
      } else if (affected > 0) {
        this.addFloatingLabel(0, -0.35, "Shepherd Pulse!", "#7bf5ff");
      } else {
        this.addFloatingLabel(0, -0.35, "Harmonic Wave", "#9beeff");
      }
      this.callbacks.onHudUpdate();
      return true;
    }
    /** Handle click/tap in normalized world coordinates */
    handlePointerDown(wx, wy) {
      if (this.screen !== "playing" || this.paused || this.activeCard || this.planetComplete) {
        return { hit: "none" };
      }
      if (this.tutorialStep === 1 || this.tutorialStep === 4) {
        return { hit: "none" };
      }
      let closestDebris = null;
      let closestDebrisDist = 0.14;
      for (const deb of this.debris) {
        if (deb.deflected) continue;
        const d = Math.hypot(deb.x - wx, deb.y - wy);
        if (d < closestDebrisDist) {
          closestDebrisDist = d;
          closestDebris = deb;
        }
      }
      let closestMoonlet = null;
      let closestMoonletDist = 0.15;
      for (const m of this.moonlets) {
        if (m.captured) continue;
        const d = Math.hypot(m.x - wx, m.y - wy);
        if (d < closestMoonletDist) {
          closestMoonletDist = d;
          closestMoonlet = m;
        }
      }
      if (this.tutorialStep === 3 && closestDebris) {
        this.deflectDebrisEntity(closestDebris, false);
        return { hit: "debris", id: closestDebris.id };
      }
      if (closestDebris && (!closestMoonlet || closestDebrisDist <= closestMoonletDist + 0.02)) {
        this.deflectDebrisEntity(closestDebris, false);
        return { hit: "debris", id: closestDebris.id };
      }
      if (closestMoonlet) {
        closestMoonlet.captured = true;
        closestMoonlet.dragged = true;
        this.draggedMoonletId = closestMoonlet.id;
        this.spawnSparks(closestMoonlet.x, closestMoonlet.y, "#8ef5ff", 8);
        this.shockwaves.push({
          x: closestMoonlet.x,
          y: closestMoonlet.y,
          radius: 0.03,
          maxRadius: 0.14,
          life: 0,
          maxLife: 0.35,
          color: "#8ef5ff",
          lineWidth: 2
        });
        this.audio.playUiClick();
        return { hit: "moonlet", id: closestMoonlet.id };
      }
      return { hit: "none" };
    }
    handlePointerMove(wx, wy) {
      if (this.draggedMoonletId === null) return;
      const m = this.moonlets.find((item) => item.id === this.draggedMoonletId);
      if (!m) {
        this.draggedMoonletId = null;
        return;
      }
      m.x += (wx - m.x) * 0.45;
      m.y += (wy - m.y) * 0.45;
    }
    handlePointerUp() {
      if (this.draggedMoonletId !== null) {
        const m = this.moonlets.find((item) => item.id === this.draggedMoonletId);
        if (m) m.dragged = false;
        this.draggedMoonletId = null;
      }
    }
    deflectDebrisEntity(deb, silent) {
      deb.deflected = true;
      const angle = Math.atan2(deb.y, deb.x);
      deb.vx = Math.cos(angle) * 0.95;
      deb.vy = Math.sin(angle) * 0.95;
      deb.spin *= 4;
      this.deflectsCount++;
      this.score += 35;
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      if (!silent) {
        this.audio.playDebrisDeflect();
      }
      this.spawnSparks(deb.x, deb.y, "#ffba75", 14);
      this.shockwaves.push({
        x: deb.x,
        y: deb.y,
        radius: 0.03,
        maxRadius: 0.16,
        life: 0,
        maxLife: 0.38,
        color: "#ffba75",
        lineWidth: 2.5
      });
      this.addFloatingLabel(deb.x, deb.y - 0.05, "Deflected! +35", "#ffd294");
      if (this.tutorialStep === 3 && deb.tutorialTarget) {
        for (const m of this.moonlets) {
          m.captured = true;
        }
        this.advanceTutorialStep();
      }
    }
    spawnTutorialMoonlet(x, y) {
      const dist = Math.hypot(x, y);
      const speed = 0.055;
      this.moonlets.push({
        id: this.nextEntityId++,
        x,
        y,
        vx: -x / dist * speed,
        vy: -y / dist * speed,
        radius: 0.044,
        massGain: 15,
        captured: false,
        dragged: false,
        isComet: true,
        pulsePhase: 0,
        trail: [],
        tutorialTarget: true
      });
    }
    spawnTutorialDebris(x, y, vx, vy) {
      this.debris.push({
        id: this.nextEntityId++,
        x,
        y,
        vx,
        vy,
        radius: 0.044,
        angle: 0,
        spin: 1.4,
        vertices: this.makeDebrisPolygon(),
        deflected: false,
        alpha: 1,
        tutorialTarget: true
      });
    }
    spawnMoonlet(isCometForced) {
      const angle = Math.random() * Math.PI * 2;
      const spawnDist = 1.02;
      const x = Math.cos(angle) * spawnDist;
      const y = Math.sin(angle) * spawnDist;
      const tangentOffset = (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.25);
      const dirAngle = angle + Math.PI + tangentOffset;
      const isComet = isCometForced ?? Math.random() < 0.26;
      const speed = this.planet.moonletSpeed * (isComet ? 1.18 : 0.9 + Math.random() * 0.25);
      this.moonlets.push({
        id: this.nextEntityId++,
        x,
        y,
        vx: Math.cos(dirAngle) * speed,
        vy: Math.sin(dirAngle) * speed,
        radius: isComet ? 0.042 : 0.035,
        massGain: isComet ? 20 : 13,
        captured: false,
        dragged: false,
        isComet,
        pulsePhase: Math.random() * Math.PI * 2,
        trail: []
      });
    }
    spawnDebris() {
      let x;
      let y;
      let vx;
      let vy;
      const targetMoonlet = this.moonlets.find((m) => !m.captured && Math.hypot(m.x, m.y) > 0.55);
      const speed = this.planet.debrisSpeed * (0.88 + Math.random() * 0.25);
      if (targetMoonlet && Math.random() < 0.6) {
        const mAngle = Math.atan2(targetMoonlet.y, targetMoonlet.x);
        const side = Math.random() < 0.5 ? 1 : -1;
        const spawnAngle = mAngle + side * (0.7 + Math.random() * 0.4);
        x = Math.cos(spawnAngle) * 1.04;
        y = Math.sin(spawnAngle) * 1.04;
        const aimX = targetMoonlet.x + targetMoonlet.vx * 1.3;
        const aimY = targetMoonlet.y + targetMoonlet.vy * 1.3;
        const d = Math.hypot(aimX - x, aimY - y) || 1;
        vx = (aimX - x) / d * speed;
        vy = (aimY - y) / d * speed;
      } else {
        const angle = Math.random() * Math.PI * 2;
        x = Math.cos(angle) * 1.05;
        y = Math.sin(angle) * 1.05;
        const aimAngle = angle + Math.PI + (Math.random() < 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.35);
        vx = Math.cos(aimAngle) * speed;
        vy = Math.sin(aimAngle) * speed;
      }
      this.debris.push({
        id: this.nextEntityId++,
        x,
        y,
        vx,
        vy,
        radius: 0.036 + Math.random() * 0.01,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 1.5),
        vertices: this.makeDebrisPolygon(),
        deflected: false,
        alpha: 1
      });
    }
    makeDebrisPolygon() {
      const verts = [];
      const count = 7;
      for (let i = 0; i < count; i++) {
        verts.push({
          a: i / count * Math.PI * 2,
          r: 0.72 + Math.random() * 0.36
        });
      }
      return verts;
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 0.08 + Math.random() * 0.28;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 1.8 + Math.random() * 2.5,
          color
        });
      }
    }
    addFloatingLabel(x, y, text, color) {
      this.labels.push({
        x,
        y,
        text,
        color,
        life: 0,
        maxLife: 1.15
      });
    }
    /** Fixed-step update (safe for both real-time rAF and deterministic sim()) */
    update(rawDt) {
      const dt = Math.min(rawDt, 0.05);
      this.elapsedTime += dt;
      const rainSpeedScale = this.screen === "playing" && !this.paused && !this.activeCard && !this.planetComplete ? (this.timeLapse ? 2.2 : 1) * (1 + this.surgeIntensity * 0.7) : 0.55;
      for (const rp of this.rainParticles) {
        rp.t += rp.speed * rainSpeedScale * dt;
        if (rp.t >= 1) {
          rp.t -= 1;
          rp.arcIndex = Math.floor(Math.random() * 6);
          rp.northPole = Math.random() < 0.5;
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy *= 0.96;
        if (s.life >= s.maxLife) this.sparks.splice(i, 1);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life += dt;
        const p = sw.life / sw.maxLife;
        sw.radius = sw.maxRadius * (1 - Math.pow(1 - p, 2.2));
        if (sw.life >= sw.maxLife) this.shockwaves.splice(i, 1);
      }
      for (let i = this.labels.length - 1; i >= 0; i--) {
        const lb = this.labels[i];
        lb.life += dt;
        lb.y -= 0.08 * dt;
        if (lb.life >= lb.maxLife) this.labels.splice(i, 1);
      }
      if (this.screen !== "playing" || this.paused || this.activeCard || this.planetComplete) {
        return;
      }
      const simScale = this.timeLapse && this.tutorialStep === 0 ? 2.5 : 1;
      const sdt = dt * simScale;
      if (this.shepherdCooldown > 0) {
        this.shepherdCooldown = Math.max(0, this.shepherdCooldown - sdt);
      }
      if (this.planet.magneticSurgePeriod > 0 && this.tutorialStep === 0) {
        const phase = this.elapsedTime % this.planet.magneticSurgePeriod / this.planet.magneticSurgePeriod;
        this.surgeIntensity = phase > 0.72 ? Math.sin((phase - 0.72) / 0.28 * Math.PI) : 0;
      } else {
        this.surgeIntensity = 0;
      }
      if (this.tutorialStep === 0) {
        const surgeMult = 1 + this.surgeIntensity * 0.8;
        const overloadExtra = this.ringMass > GOLDEN_MAX ? 1.45 : 1;
        const erosion = this.planet.baseErosionPerSec * surgeMult * overloadExtra * sdt;
        this.ringMass = Math.max(0, Math.min(100, this.ringMass - erosion));
        const zone = this.getBalanceZone();
        if (zone === "golden") {
          this.lifespanMyr = Math.min(this.planet.goalMyr, this.lifespanMyr + this.planet.myrPerSecGolden * sdt);
          this.score += 12 * sdt;
          this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
        } else if (zone === "eroding" && this.ringMass < 24) {
          this.audio.playLowWarning();
        }
        if (this.lifespanMyr >= this.planet.goalMyr) {
          this.completeCurrentPlanet();
          return;
        }
        if (this.ringMass <= 0.1) {
          this.ringMass = 0;
          this.lives = 0;
          this.screen = "gameover";
          this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
          this.callbacks.onSaveRequested();
          this.callbacks.onGameOver();
          return;
        }
        this.moonletTimer -= sdt;
        if (this.moonletTimer <= 0 && this.moonlets.length < 5) {
          this.spawnMoonlet();
          this.moonletTimer = this.planet.moonletInterval * (0.85 + Math.random() * 0.35);
        }
        this.debrisTimer -= sdt;
        if (this.debrisTimer <= 0 && this.debris.length < 4) {
          this.spawnDebris();
          this.debrisTimer = this.planet.debrisInterval * (0.85 + Math.random() * 0.35);
        }
      } else {
        this.ringMass = Math.max(38, this.ringMass - 0.6 * dt);
      }
      for (let i = this.moonlets.length - 1; i >= 0; i--) {
        const m = this.moonlets[i];
        m.pulsePhase += dt * 4.2;
        if (m.captured && !m.dragged) {
          const dist2 = Math.hypot(m.x, m.y) || 1e-3;
          const pullSpeed = 0.72;
          m.vx = -m.x / dist2 * pullSpeed;
          m.vy = -m.y / dist2 * pullSpeed;
        }
        if (!m.dragged) {
          m.x += m.vx * sdt;
          m.y += m.vy * sdt;
        }
        m.trail.push({ x: m.x, y: m.y });
        if (m.trail.length > 14) m.trail.shift();
        const dist = Math.hypot(m.x, m.y);
        if (dist <= 0.44 && (m.captured || dist <= 0.36)) {
          this.absorbMoonlet(m);
          this.moonlets.splice(i, 1);
          continue;
        }
        if (dist > 1.35) {
          if (this.tutorialStep === 2 && m.tutorialTarget) {
            m.x = 0.78;
            m.y = -0.12;
            m.trail = [];
          } else {
            this.moonlets.splice(i, 1);
          }
        }
      }
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const deb = this.debris[i];
        deb.x += deb.vx * sdt;
        deb.y += deb.vy * sdt;
        deb.angle += deb.spin * sdt;
        if (deb.deflected) {
          deb.alpha = Math.max(0, deb.alpha - dt * 2.2);
          if (deb.alpha <= 0.02) {
            this.debris.splice(i, 1);
          }
          continue;
        }
        let shattered = false;
        for (let j = this.moonlets.length - 1; j >= 0; j--) {
          const m = this.moonlets[j];
          const d = Math.hypot(m.x - deb.x, m.y - deb.y);
          if (d < m.radius + deb.radius * 0.95) {
            this.spawnSparks(m.x, m.y, "#ff8570", 16);
            this.addFloatingLabel(m.x, m.y - 0.04, "Moonlet Shattered!", "#ff9580");
            this.audio.playShatter();
            this.streak = 0;
            if (this.tutorialStep === 3 && deb.tutorialTarget) {
              this.moonlets = [];
              this.debris = [];
              this.spawnTutorialMoonlet(-0.74, -0.16);
              this.spawnTutorialDebris(-0.56, 0.24, -0.02, -0.08);
              return;
            }
            this.moonlets.splice(j, 1);
            shattered = true;
            break;
          }
        }
        if (shattered) {
          deb.deflected = true;
          continue;
        }
        const dist = Math.hypot(deb.x, deb.y);
        if (dist < 0.34) {
          this.ringMass = Math.max(0, this.ringMass - 6);
          this.spawnSparks(deb.x, deb.y, "#ff8570", 12);
          this.addFloatingLabel(deb.x, deb.y - 0.05, "-6% Ring Impact", "#ff9580");
          this.audio.playShatter();
          this.debris.splice(i, 1);
          continue;
        }
        if (dist > 1.38) {
          if (this.tutorialStep === 3 && deb.tutorialTarget) {
            deb.x = -0.56;
            deb.y = 0.24;
          } else {
            this.debris.splice(i, 1);
          }
        }
      }
    }
    absorbMoonlet(m) {
      this.ringMass = Math.min(100, this.ringMass + m.massGain);
      this.capturesCount++;
      this.streak++;
      const bonus = (m.isComet ? 120 : 75) + Math.min(this.streak, 6) * 15;
      this.score += bonus;
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.audio.playCaptureChime(m.isComet);
      this.spawnSparks(m.x, m.y, m.isComet ? "#ffe28f" : "#8ef5ff", m.isComet ? 20 : 14);
      this.shockwaves.push({
        x: m.x,
        y: m.y,
        radius: 0.04,
        maxRadius: 0.22,
        life: 0,
        maxLife: 0.5,
        color: m.isComet ? "#ffe28f" : "#8ef5ff",
        lineWidth: 2.5
      });
      this.addFloatingLabel(
        m.x,
        m.y - 0.05,
        `+${m.massGain}% Ice  +${bonus}`,
        m.isComet ? "#ffe28f" : "#8ef5ff"
      );
      if (this.tutorialStep === 2 && m.tutorialTarget) {
        this.advanceTutorialStep();
        return;
      }
      if (this.tutorialStep === 0 && this.capturesCount === 3 && !this.seenConcepts.has(CONCEPT_ROCHE_LIMIT.id)) {
        this.showConceptCard(CONCEPT_ROCHE_LIMIT);
      }
    }
    completeCurrentPlanet() {
      this.planetComplete = true;
      this.score += 500;
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.audio.playPlanetComplete();
      if (!this.completedPlanets.includes(this.planetId)) {
        this.completedPlanets.push(this.planetId);
      }
      const nextIdx = PLANET_ORDER.indexOf(this.planetId) + 1;
      if (nextIdx < PLANET_ORDER.length) {
        const nextId = PLANET_ORDER[nextIdx];
        if (!this.unlockedPlanets.includes(nextId)) {
          this.unlockedPlanets.push(nextId);
        }
      }
      this.callbacks.onSaveRequested();
      this.callbacks.onPlanetComplete(this.planet);
      this.callbacks.onHudUpdate();
    }
    getNextPlanetId() {
      const idx = PLANET_ORDER.indexOf(this.planetId);
      return idx >= 0 && idx + 1 < PLANET_ORDER.length ? PLANET_ORDER[idx + 1] : null;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        lives: this.lives,
        player: { x: Number(this.reticle.x.toFixed(3)), y: Number(this.reticle.y.toFixed(3)) },
        planet: this.planetId,
        ringMass: Number(this.ringMass.toFixed(1)),
        balanceZone: this.getBalanceZone(),
        lifespanMyr: Number(this.lifespanMyr.toFixed(1)),
        goalMyr: this.planet.goalMyr,
        timeLapse: this.timeLapse,
        paused: this.paused,
        tutorialStep: this.tutorialStep,
        activeCardId: this.activeCard?.id ?? null,
        planetComplete: this.planetComplete,
        unlockedPlanets: [...this.unlockedPlanets],
        completedPlanets: [...this.completedPlanets],
        moonletsCount: this.moonlets.length,
        debrisCount: this.debris.length,
        shepherdReady: Number(this.getShepherdReadyRatio().toFixed(2))
      };
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedPlanets: ["saturn"],
    completedPlanets: [],
    bestScore: 0,
    tutorialDone: false,
    seenConcepts: []
  };
  var isTouchDevice = () => typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
  var canvas = document.getElementById("game-canvas");
  var hudEl = document.getElementById("hud");
  var titleOverlay = document.getElementById("title-overlay");
  var titleControlsHint = document.getElementById("title-controls-hint");
  var btnStart = document.getElementById("btn-start");
  var planetTabsEl = document.getElementById("planet-tabs");
  var planetSubtitleEl = document.getElementById("planet-subtitle");
  var clockValueEl = document.getElementById("clock-value");
  var clockFillEl = document.getElementById("clock-fill");
  var specRainEl = document.getElementById("spec-rain");
  var hudScoreEl = document.getElementById("hud-score");
  var btnTimeLapse = document.getElementById("btn-timelapse");
  var btnChart = document.getElementById("btn-chart");
  var btnPause = document.getElementById("btn-pause");
  var btnMute = document.getElementById("btn-mute");
  var fulcrumStatusEl = document.getElementById("fulcrum-status");
  var fulcrumNeedleEl = document.getElementById("fulcrum-needle");
  var btnShepherd = document.getElementById("btn-shepherd");
  var shepherdFillEl = document.getElementById("shepherd-fill");
  var shepherdSubEl = document.getElementById("shepherd-sub");
  var tutorialWrap = document.getElementById("tutorial-wrap");
  var tutorialBadge = document.getElementById("tutorial-badge");
  var tutorialText = document.getElementById("tutorial-text");
  var tutorialHint = document.getElementById("tutorial-hint");
  var btnTutorialNext = document.getElementById("btn-tutorial-next");
  var btnSkipTutorial = document.getElementById("btn-skip-tutorial");
  var conceptModal = document.getElementById("concept-modal");
  var conceptBadge = document.getElementById("concept-badge");
  var conceptTitle = document.getElementById("concept-title");
  var conceptBody = document.getElementById("concept-body");
  var conceptTerm = document.getElementById("concept-term");
  var conceptTermDef = document.getElementById("concept-term-def");
  var conceptStat = document.getElementById("concept-stat");
  var btnConceptOk = document.getElementById("btn-concept-ok");
  var observatoryModal = document.getElementById("observatory-modal");
  var obsBadge = document.getElementById("obs-badge");
  var obsTitle = document.getElementById("obs-title");
  var obsSummary = document.getElementById("obs-summary");
  var obsChart = document.getElementById("obs-chart");
  var btnObsSecondary = document.getElementById("btn-obs-secondary");
  var btnObsPrimary = document.getElementById("btn-obs-primary");
  var gameoverModal = document.getElementById("gameover-modal");
  var gameoverBody = document.getElementById("gameover-body");
  var gameoverStats = document.getElementById("gameover-stats");
  var btnRetry = document.getElementById("btn-retry");
  var audio = new ChronologistAudio();
  var renderer = new CosmicRenderer(canvas);
  var observatoryOpenFromChartBtn = false;
  var sim = new RingSimulation(audio, {
    onHudUpdate: () => updateHud(),
    onCardChanged: (card) => renderConceptCard(card),
    onPlanetComplete: (planet) => showObservatoryModal(true, planet),
    onGameOver: () => showGameOver(),
    onSaveRequested: () => {
      void saveState("chronologist_save", sim.buildSaveData());
    }
  });
  titleControlsHint.textContent = isTouchDevice() ? "Tap glowing ice moonlets to capture them \u2022 Tap jagged rocks to deflect debris \u2022 Use Shepherd Pulse to stabilize!" : "Click or drag glowing ice moonlets to capture \u2022 Click jagged rocks to deflect \u2022 Press SPACE for Shepherd Pulse";
  function renderPlanetTabs() {
    planetTabsEl.innerHTML = "";
    for (const id of PLANET_ORDER) {
      const cfg = PLANETS[id];
      const unlocked = sim.unlockedPlanets.includes(id);
      const completed = sim.completedPlanets.includes(id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `planet-tab${sim.planetId === id ? " active" : ""}`;
      btn.disabled = !unlocked;
      btn.textContent = `${cfg.name}${completed ? " \u2605" : unlocked ? "" : " \u{1F512}"}`;
      btn.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.playUiClick();
        observatoryModal.classList.add("hidden");
        gameoverModal.classList.add("hidden");
        sim.loadPlanet(id, false);
      });
      planetTabsEl.appendChild(btn);
    }
  }
  function renderConceptCard(card) {
    if (!card) {
      conceptModal.classList.add("hidden");
      return;
    }
    conceptBadge.textContent = card.badge;
    conceptTitle.textContent = card.title;
    conceptBody.textContent = card.body;
    conceptTerm.textContent = card.keyTerm;
    conceptTermDef.textContent = card.keyTermDef;
    conceptStat.textContent = card.factStat;
    conceptModal.classList.remove("hidden");
  }
  function renderTutorialBanner() {
    if (sim.screen !== "playing" || sim.tutorialStep === 0 || sim.activeCard) {
      tutorialWrap.classList.add("hidden");
      return;
    }
    tutorialWrap.classList.remove("hidden");
    tutorialBadge.textContent = `GUIDED WALKTHROUGH \u2022 STEP ${sim.tutorialStep} OF 4`;
    const touch = isTouchDevice();
    const verb = touch ? "Tap" : "Click";
    if (sim.tutorialStep === 1) {
      tutorialText.textContent = "Look at the glowing cyan ice particles curving down Saturn's magnetic arcs into its poles. That's Magnetic Ring Rain\u2014it slowly drains the Ring Mass Balance Fulcrum below!";
      tutorialHint.textContent = "Keep the diamond needle inside the Golden Window (35\u201375%).";
      btnTutorialNext.textContent = "Next";
      btnTutorialNext.classList.remove("hidden");
    } else if (sim.tutorialStep === 2) {
      tutorialText.textContent = `An icy moonlet is drifting toward Saturn! ${verb} the glowing crystal on the right to pull it into the Roche Zone and replenish Saturn's ring mass.`;
      tutorialHint.textContent = `${verb} the highlighted moonlet on screen to continue.`;
      btnTutorialNext.classList.add("hidden");
    } else if (sim.tutorialStep === 3) {
      tutorialText.textContent = `Watch out\u2014rocky Space Debris can shatter incoming ice moonlets! ${verb} the jagged rock with the orange target ring to deflect it safely away.`;
      tutorialHint.textContent = `${verb} the highlighted rock to protect the moonlet.`;
      btnTutorialNext.classList.add("hidden");
    } else if (sim.tutorialStep === 4) {
      tutorialText.textContent = "Great work! While your ring stays in the Golden Window, the Lifespan Clock advances in millions of years (Myr). Use Shepherd Pulse whenever you need a helping wave!";
      tutorialHint.textContent = "Reach 200 Myr on Saturn to unlock Jupiter.";
      btnTutorialNext.textContent = "Begin Chronology";
      btnTutorialNext.classList.remove("hidden");
    }
  }
  function buildLifespanChart() {
    obsChart.innerHTML = "";
    for (const id of PLANET_ORDER) {
      const cfg = PLANETS[id];
      const done = sim.completedPlanets.includes(id);
      const row = document.createElement("div");
      row.className = "chart-row";
      row.innerHTML = `
      <div class="chart-row-head">
        <strong>${cfg.name} ${done ? "\u2605" : ""} \u2014 ${cfg.ringBrightnessLabel}</strong>
        <span class="mono-val">${cfg.lifespanRangeLabel}</span>
      </div>
      <div class="chart-bar-bg">
        <div class="chart-bar-fill" style="width:${cfg.lifespanBarPct}%; background:linear-gradient(90deg, ${cfg.ringInnerColor}, ${cfg.ringOuterColor});"></div>
      </div>
      <div class="chart-note">${cfg.summaryFact}</div>
    `;
      obsChart.appendChild(row);
    }
  }
  function showObservatoryModal(isCompletion, completedPlanet) {
    observatoryOpenFromChartBtn = !isCompletion;
    buildLifespanChart();
    if (isCompletion && completedPlanet) {
      const nextId = sim.getNextPlanetId();
      obsBadge.textContent = `${completedPlanet.name.toUpperCase()} GOLDEN WINDOW COMPLETE`;
      obsTitle.textContent = nextId ? `${completedPlanet.name}'s Rings Shone Bright!` : "All Four Outer Gas Giants Chronologized!";
      obsSummary.textContent = completedPlanet.summaryFact;
      btnObsSecondary.textContent = "Replay Planet";
      btnObsPrimary.textContent = nextId ? `Explore ${PLANETS[nextId].name}` : "Replay Saturn";
      btnObsPrimary.classList.remove("hidden");
    } else {
      obsBadge.textContent = "CHRONOLOGIST OBSERVATORY";
      obsTitle.textContent = "Why Saturn's Rings Are Uniquely Bright";
      obsSummary.textContent = "Compare how long each gas giant's rings survive against magnetic ring rain and space debris. Saturn happens to be in its bright, icy golden window right now!";
      btnObsSecondary.textContent = "Resume";
      btnObsPrimary.classList.add("hidden");
    }
    observatoryModal.classList.remove("hidden");
  }
  function showGameOver() {
    gameoverBody.textContent = `Magnetic ring rain pulled away the last of ${sim.planet.name}'s icy ring particles. Capture incoming moonlets and deflect rocky debris to keep the balance needle inside the Golden Window!`;
    gameoverStats.textContent = `Lifespan Sustained: ${sim.lifespanMyr.toFixed(0)} / ${sim.planet.goalMyr} Myr  \u2022  Score: ${Math.floor(sim.score)}  \u2022  Best: ${sim.bestScore}`;
    gameoverModal.classList.remove("hidden");
  }
  function updateHud() {
    const playing = sim.screen === "playing";
    hudEl.classList.toggle("hidden", !playing);
    titleOverlay.classList.toggle("hidden", sim.screen !== "title");
    if (!playing) {
      tutorialWrap.classList.add("hidden");
      return;
    }
    renderPlanetTabs();
    renderTutorialBanner();
    planetSubtitleEl.textContent = `${sim.planet.name.toUpperCase()} \u2022 LIFESPAN CLOCK`;
    clockValueEl.textContent = `${Math.floor(sim.lifespanMyr)} / ${sim.planet.goalMyr} Myr`;
    clockFillEl.style.width = `${Math.min(100, sim.lifespanMyr / sim.planet.goalMyr * 100)}%`;
    const rainTons = sim.getCurrentRainTons();
    specRainEl.textContent = `${rainTons.toFixed(1)} t/s${sim.surgeIntensity > 0.2 ? " \u25B2" : ""}`;
    specRainEl.classList.toggle("surge", sim.surgeIntensity > 0.2);
    hudScoreEl.textContent = `${Math.floor(sim.score)}`;
    const zone = sim.getBalanceZone();
    fulcrumNeedleEl.style.left = `${Math.max(2, Math.min(98, sim.ringMass))}%`;
    fulcrumStatusEl.className = `fulcrum-status ${zone}`;
    fulcrumStatusEl.textContent = zone === "golden" ? `GOLDEN WINDOW (${Math.round(sim.ringMass)}%)` : zone === "eroding" ? `ERODING FAST (${Math.round(sim.ringMass)}%)` : `OVERLOADED (${Math.round(sim.ringMass)}%)`;
    const readyRatio = sim.getShepherdReadyRatio();
    const isReady = readyRatio >= 0.999;
    shepherdFillEl.style.width = `${readyRatio * 100}%`;
    btnShepherd.classList.toggle("ready", isReady);
    btnShepherd.disabled = !isReady;
    shepherdSubEl.textContent = isReady ? isTouchDevice() ? "TAP TO PULSE" : "READY \u2022 SPACE" : `RECHARGING ${Math.ceil(sim.shepherdCooldown)}s`;
    btnTimeLapse.textContent = sim.timeLapse ? "2.5x" : "1x";
    btnTimeLapse.classList.toggle("active", sim.timeLapse);
    btnPause.textContent = sim.paused ? "Resume" : "Pause";
    btnPause.classList.toggle("active", sim.paused);
    btnMute.textContent = audio.isMuted() ? "Muted" : "Audio";
    btnMute.classList.toggle("active", audio.isMuted());
  }
  btnStart.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.startNewGame("saturn");
  });
  btnTutorialNext.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.advanceTutorialStep();
  });
  btnSkipTutorial.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.skipTutorial();
  });
  btnConceptOk.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.dismissCard();
  });
  btnShepherd.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    sim.triggerShepherdPulse();
  });
  btnTimeLapse.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.toggleTimeLapse();
  });
  btnChart.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    if (!sim.paused) sim.paused = true;
    showObservatoryModal(false);
    updateHud();
  });
  btnPause.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.togglePause();
  });
  btnMute.addEventListener("click", () => {
    audio.toggleMute();
    updateHud();
  });
  btnObsSecondary.addEventListener("click", () => {
    audio.playUiClick();
    observatoryModal.classList.add("hidden");
    if (observatoryOpenFromChartBtn) {
      sim.paused = false;
      updateHud();
    } else {
      sim.loadPlanet(sim.planetId, false);
    }
  });
  btnObsPrimary.addEventListener("click", () => {
    audio.playUiClick();
    observatoryModal.classList.add("hidden");
    const next = sim.getNextPlanetId();
    sim.loadPlanet(next ?? "saturn", false);
  });
  btnRetry.addEventListener("click", () => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    gameoverModal.classList.add("hidden");
    sim.loadPlanet(sim.planetId, false);
  });
  canvas.addEventListener("pointerdown", (e) => {
    audio.unlockAndStartBgm();
    sim.reticle.active = false;
    const rect = canvas.getBoundingClientRect();
    const w = renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    sim.handlePointerDown(w.x, w.y);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (sim.draggedMoonletId === null) return;
    const rect = canvas.getBoundingClientRect();
    const w = renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    sim.handlePointerMove(w.x, w.y);
  });
  window.addEventListener("pointerup", () => sim.handlePointerUp());
  window.addEventListener("pointercancel", () => sim.handlePointerUp());
  var keysDown = /* @__PURE__ */ new Set();
  window.addEventListener("keydown", (e) => {
    keysDown.add(e.code);
    if (e.code === "Space" || e.code === "Enter") {
      if (sim.screen === "title") {
        e.preventDefault();
        audio.unlockAndStartBgm();
        sim.startNewGame("saturn");
        return;
      }
      if (sim.activeCard) {
        e.preventDefault();
        sim.dismissCard();
        return;
      }
      if (sim.tutorialStep === 1 || sim.tutorialStep === 4) {
        e.preventDefault();
        sim.advanceTutorialStep();
        return;
      }
      if (sim.screen === "playing" && !sim.paused && !sim.planetComplete) {
        e.preventDefault();
        if (sim.reticle.active) {
          const res = sim.handlePointerDown(sim.reticle.x, sim.reticle.y);
          if (res.hit === "none") sim.triggerShepherdPulse();
        } else {
          sim.triggerShepherdPulse();
        }
      }
    } else if (e.code === "KeyT" && sim.screen === "playing") {
      sim.toggleTimeLapse();
    } else if ((e.code === "KeyP" || e.code === "Escape") && sim.screen === "playing") {
      if (!observatoryModal.classList.contains("hidden")) {
        observatoryModal.classList.add("hidden");
        sim.paused = false;
        updateHud();
      } else if (sim.activeCard) {
        sim.dismissCard();
      } else {
        sim.togglePause();
      }
    } else if (e.code === "KeyM") {
      audio.toggleMute();
      updateHud();
    } else if (e.code.startsWith("Digit") && sim.screen === "playing") {
      const idx = Number(e.code.replace("Digit", "")) - 1;
      const pid = PLANET_ORDER[idx];
      if (pid && sim.unlockedPlanets.includes(pid)) {
        sim.loadPlanet(pid, false);
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    keysDown.delete(e.code);
  });
  var prevGamepadAction = false;
  function pollKeyboardAndGamepad(dt) {
    if (sim.screen !== "playing" || sim.paused || sim.activeCard) return;
    let dx = 0;
    let dy = 0;
    if (keysDown.has("ArrowLeft") || keysDown.has("KeyA")) dx -= 1;
    if (keysDown.has("ArrowRight") || keysDown.has("KeyD")) dx += 1;
    if (keysDown.has("ArrowUp") || keysDown.has("KeyW")) dy -= 1;
    if (keysDown.has("ArrowDown") || keysDown.has("KeyS")) dy += 1;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    let gpAction = false;
    if (pad) {
      const ax0 = pad.axes[0] || 0;
      const ax1 = pad.axes[1] || 0;
      if (Math.abs(ax0) > 0.2) dx += ax0;
      if (Math.abs(ax1) > 0.2) dy += ax1;
      gpAction = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
    }
    if (dx !== 0 || dy !== 0) {
      sim.reticle.active = true;
      const mag = Math.hypot(dx, dy) || 1;
      const speed = 1.05;
      sim.reticle.x = Math.max(-0.98, Math.min(0.98, sim.reticle.x + dx / mag * speed * dt));
      sim.reticle.y = Math.max(-0.98, Math.min(0.98, sim.reticle.y + dy / mag * speed * dt));
    }
    if (gpAction && !prevGamepadAction) {
      const res = sim.handlePointerDown(sim.reticle.x, sim.reticle.y);
      if (res.hit === "none") sim.triggerShepherdPulse();
    }
    prevGamepadAction = gpAction;
  }
  var onResize = () => renderer.resize();
  window.addEventListener("resize", onResize);
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        sim.update(step);
      }
      updateHud();
      renderer.render(sim);
    },
    pause() {
      sim.paused = true;
      updateHud();
    },
    resume() {
      sim.paused = false;
      updateHud();
    },
    selectPlanet(id) {
      if (id in PLANETS) {
        if (!sim.unlockedPlanets.includes(id)) sim.unlockedPlanets.push(id);
        sim.loadPlanet(id, false);
      }
    },
    skipTutorial() {
      sim.skipTutorial();
    },
    dismissCard() {
      sim.dismissCard();
    }
  };
  var lastTime = performance.now();
  var hudAccum = 0;
  function frame(now) {
    const dt = Math.min((now - lastTime) / 1e3, 0.05);
    lastTime = now;
    pollKeyboardAndGamepad(dt);
    sim.update(dt);
    renderer.render(sim);
    hudAccum += dt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      if (sim.screen === "playing") updateHud();
    }
    requestAnimationFrame(frame);
  }
  async function bootstrap() {
    await Promise.all([
      document.fonts?.ready.catch(() => void 0),
      audio.init(),
      loadState("chronologist_save", DEFAULT_SAVE).then((saved) => {
        if (saved && typeof saved === "object") {
          sim.hydrateSave({ ...DEFAULT_SAVE, ...saved });
        }
      })
    ]);
    registerAutoSave(() => ({ chronologist_save: sim.buildSaveData() }), { intervalMs: 12e3 });
    updateHud();
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhbmV0cy50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuLy8gRCBMeWRpYW4gY2VsZXN0aWFsIHBlbnRhdG9uaWMvbW9kYWwgZnJlcXVlbmNpZXMgZm9yIHBvZXRpYyBjaGltZXNcbmNvbnN0IENISU1FX1NDQUxFID0gWzU4Ny4zMywgNjU5LjI1LCA3MzkuOTksIDg4MC4wLCA5ODcuNzcsIDExNzQuNjYsIDEzMTguNTFdO1xuXG5leHBvcnQgY2xhc3MgQ2hyb25vbG9naXN0QXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjaGltZVN0ZXAgPSAwO1xuICBwcml2YXRlIGxhc3RXYXJuVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JpbmdfcmFpbl9jaHJvbm9sb2dpc3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vY29zbWljX2JnbS5tcDMnIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5IGlmIGF1ZGlvIGxvYWQgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgLyoqIFJlc29uYW50IGNyeXN0YWxsaW5lIGNoaW1lIG9uIG1vb25sZXQvY29tZXQgY2FwdHVyZSAqL1xuICBwbGF5Q2FwdHVyZUNoaW1lKGlzQ29tZXQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gQ0hJTUVfU0NBTEVbdGhpcy5jaGltZVN0ZXAgJSBDSElNRV9TQ0FMRS5sZW5ndGhdO1xuICAgIHRoaXMuY2hpbWVTdGVwID0gKHRoaXMuY2hpbWVTdGVwICsgMSkgJSBDSElNRV9TQ0FMRS5sZW5ndGg7XG5cbiAgICBjb25zdCBub3RlcyA9IGlzQ29tZXQgPyBbYmFzZUZyZXEsIGJhc2VGcmVxICogMS4yNSwgYmFzZUZyZXEgKiAxLjVdIDogW2Jhc2VGcmVxLCBiYXNlRnJlcSAqIDEuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpID09PSAwID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaSAqIDAuMDQ1KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaSAqIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGkgPT09IDAgPyAwLjE2IDogMC4wOSwgbm93ICsgaSAqIDAuMDQ1ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGkgKiAwLjA0NSArIChpc0NvbWV0ID8gMC45NSA6IDAuNjUpKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNDUpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaSAqIDAuMDQ1ICsgMS4wKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHNwYXJrbGluZyB3aG9vc2ggd2hlbiBkZWZsZWN0aW5nIHJvY2t5IHNwYWNlIGRlYnJpcyAqL1xuICBwbGF5RGVicmlzRGVmbGVjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBGaWx0ZXJlZCBub2lzZSB3aG9vc2hcbiAgICBjb25zdCBkdXIgPSAwLjIyO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIGR1ciksIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGF0YS5sZW5ndGg7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gZGF0YS5sZW5ndGgpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWY7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAwLCBub3cgKyBkdXIpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMi4yO1xuXG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDMpO1xuICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuR2Fpbik7XG4gICAgbkdhaW4uY29ubmVjdChidXMpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyBDcmlzcCBzcGFya2xlIHBpbmdcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEwNDYuNSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTU2Ny45OCwgbm93ICsgMC4xNik7XG4gICAgb0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cpO1xuICAgIG9HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMjIpO1xuICAgIG9zYy5jb25uZWN0KG9HYWluKTtcbiAgICBvR2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNCk7XG4gIH1cblxuICAvKiogRHVsbCByb2NreSBzaGF0dGVyIHdoZW4gZGVicmlzIGRlc3Ryb3lzIGFuIGluY29taW5nIG1vb25sZXQgKi9cbiAgcGxheVNoYXR0ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMTAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc1LCBub3cgKyAwLjI2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMjgpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gIH1cblxuICAvKiogUmVzb25hbnQgaGFybW9uaWMgU2hlcGhlcmQgUHVsc2UgKi9cbiAgcGxheVNoZXBoZXJkUHVsc2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmQgPSBbMjkzLjY2LCA0NDAuMCwgNTg3LjMzLCA3MzkuOTldOyAvLyBEIG1ham9yIDkgc2hpbW1lclxuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cgKyBpICogMC4wMyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDEuMDE1LCBub3cgKyAwLjkpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpICogMC4wMyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCBub3cgKyBpICogMC4wMyArIDAuMDgpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAxLjApO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjAzKTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDEuMDUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEdlbnRsZSBsb3cgd2FybmluZyBwdWxzZSB3aGVuIHJpbmcgbWFzcyBpcyBjcml0aWNhbGx5IGxvdyAqL1xuICBwbGF5TG93V2FybmluZygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0V2FyblRpbWUgPCAyLjIpIHJldHVybjtcbiAgICB0aGlzLmxhc3RXYXJuVGltZSA9IG5vdztcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE3NC42MSwgbm93ICsgMC4zNSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIG5vdyArIDAuMDUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC40Mik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjQ1KTtcbiAgfVxuXG4gIC8qKiBVcGxpZnRpbmcgY2VsZXN0aWFsIGFycGVnZ2lvIHdoZW4gY29tcGxldGluZyBhIHBsYW5ldCdzIEdvbGRlbiBXaW5kb3cgKi9cbiAgcGxheVBsYW5ldENvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGFycCA9IFs0NDAsIDU4Ny4zMywgNzM5Ljk5LCA4ODAsIDExNzQuNjZdO1xuICAgIGFycC5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaSAqIDAuMDkpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaSAqIDAuMDkpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMywgbm93ICsgaSAqIDAuMDkgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaSAqIDAuMDkgKyAxLjEpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wOSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpICogMC4wOSArIDEuMTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODgwLCBub3cgKyAwLjA2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDgpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdENhcmQsIFBsYW5ldENvbmZpZywgUGxhbmV0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfUk9DSEVfTElNSVQ6IENvbmNlcHRDYXJkID0ge1xuICBpZDogJ3JvY2hlX2xpbWl0JyxcbiAgYmFkZ2U6ICdHUkFWSVRZICYgT1JCSVRTJyxcbiAgdGl0bGU6ICdUaGUgUm9jaGUgTGltaXQgJiBNb29ubGV0IENhcHR1cmUnLFxuICBib2R5OiAnV2hlbiBhbiBpY3kgbW9vbmxldCBvciBjb21ldCBkcmlmdHMgaW5zaWRlIGEgcGxhbmV0XFwncyBSb2NoZSBMaW1pdCwgdGhlIHBsYW5ldFxcJ3MgZ3Jhdml0eSBwdWxscyBzdHJvbmdlciBvbiB0aGUgbmVhciBzaWRlIHRoYW4gdGhlIGZhciBzaWRlLiBUaGF0IHRpZGFsIHN0cmV0Y2ggYnJlYWtzIHRoZSBpY2UgaW50byBiaWxsaW9ucyBvZiBzcGFya2xpbmcgcmluZyBwYXJ0aWNsZXMhJyxcbiAga2V5VGVybTogJ1JvY2hlIExpbWl0JyxcbiAga2V5VGVybURlZjogJ1RoZSBjbG9zZXN0IGRpc3RhbmNlIGFuIGljeSBtb29uIGNhbiBvcmJpdCBiZWZvcmUgYSBwbGFuZXRcXCdzIGdyYXZpdHkgZ2VudGx5IGNydW1ibGVzIGl0IGludG8gYSBicmlnaHQgcmluZy4nLFxuICBmYWN0U3RhdDogJ1NhdHVyblxcJ3MgbWFpbiByaW5ncyBzaXQgYWxtb3N0IGVudGlyZWx5IGluc2lkZSBpdHMgUm9jaGUgTGltaXQuJ1xufTtcblxuZXhwb3J0IGNvbnN0IFBMQU5FVFM6IFJlY29yZDxQbGFuZXRJZCwgUGxhbmV0Q29uZmlnPiA9IHtcbiAgc2F0dXJuOiB7XG4gICAgaWQ6ICdzYXR1cm4nLFxuICAgIG5hbWU6ICdTYXR1cm4nLFxuICAgIHN1YnRpdGxlOiAnVGhlIFlvdW5nIEljeSBKZXdlbCcsXG4gICAgaW5kZXg6IDAsXG4gICAgYm9keUNvbG9yczogWycjZjdlM2I1JywgJyNkOWI1NzQnLCAnIzdhNWMzNiddLFxuICAgIGJhbmRDb2xvcjogJ3JnYmEoMjU1LCAyNDAsIDIwMCwgMC4yMiknLFxuICAgIGF0bW9zcGhlcmVHbG93OiAncmdiYSgyNTAsIDIxNSwgMTM4LCAwLjM2KScsXG4gICAgYXVyb3JhQ29sb3I6ICcjNjdmM2ZmJyxcbiAgICByaW5nSW5uZXJDb2xvcjogJyM4ZGY0ZmYnLFxuICAgIHJpbmdPdXRlckNvbG9yOiAnI2ZmZDk4YScsXG4gICAgcmluZ0dsb3dDb2xvcjogJ3JnYmEoMTMwLCAyNDAsIDI1NSwgMC42NSknLFxuICAgIG1hZ25ldGljQXJjQ29sb3I6ICcjNmNmMGZmJyxcbiAgICBheGlhbFRpbHREZWc6IC0xOCxcbiAgICByaW5nRWNjZW50cmljaXR5OiAwLjM2LFxuICAgIHN0YXJ0TWFzczogNTQsXG4gICAgYmFzZUVyb3Npb25QZXJTZWM6IDMuNCxcbiAgICByYWluVG9uc1BlclNlYzogMTAuMCxcbiAgICByaW5nQnJpZ2h0bmVzc0xhYmVsOiAnOTklIFB1cmUgV2F0ZXIgSWNlJyxcbiAgICByaW5nQWdlTGFiZWw6ICcxMDBcdTIwMTMyMDAgTXlyIFlvdW5nJyxcbiAgICBsaWZlc3BhblJhbmdlTGFiZWw6ICd+MTAwXHUyMDEzMzAwIE15cicsXG4gICAgZ29hbE15cjogMjAwLFxuICAgIG15clBlclNlY0dvbGRlbjogNS4wLFxuICAgIG1vb25sZXRJbnRlcnZhbDogMi41LFxuICAgIGRlYnJpc0ludGVydmFsOiA0LjQsXG4gICAgZGVicmlzU3BlZWQ6IDAuMTcsXG4gICAgbW9vbmxldFNwZWVkOiAwLjEzLFxuICAgIG1hZ25ldGljU3VyZ2VQZXJpb2Q6IDAsXG4gICAgbGlmZXNwYW5CYXJQY3Q6IDg2LFxuICAgIHN1bW1hcnlGYWN0OiAnU2F0dXJuXFwncyByaW5ncyBhcmUgZGF6emxpbmcgYmVjYXVzZSB0aGV5IGFyZSB1bnVzdWFsbHkgeW91bmcgYW5kIG1hZGUgb2YgbmVhcmx5IHB1cmUgcmVmbGVjdGl2ZSB3YXRlciBpY2VcdTIwMTR3ZSBsaXZlIGluIHRoZWlyIGJyaWVmIGdvbGRlbiB3aW5kb3chJyxcbiAgICBpbnRyb0NhcmQ6IHtcbiAgICAgIGlkOiAnc2F0dXJuX2ludHJvJyxcbiAgICAgIGJhZGdlOiAnQ0FTU0lOSSBESVNDT1ZFUlknLFxuICAgICAgdGl0bGU6ICdXZWxjb21lLCBQbGFuZXRhcnktUmluZyBDaHJvbm9sb2dpc3QhJyxcbiAgICAgIGJvZHk6ICdOQVNBXFwncyBDYXNzaW5pIHNwYWNlY3JhZnQgZGlzY292ZXJlZCB0aGF0IFNhdHVyblxcJ3MgaWNvbmljIHJpbmdzIGFyZSBhY3RpdmVseSByYWluaW5nIHVwIHRvIDEwIHRvbnMgb2YgaWN5IHdhdGVyIHBlciBzZWNvbmQgZG93biBtYWduZXRpYyBmaWVsZCBsaW5lcyBpbnRvIHRoZSBwbGFuZXQuIEtlZXAgU2F0dXJuXFwncyByaW5nIG1hc3MgaW5zaWRlIHRoZSBHb2xkZW4gV2luZG93IHNvIGl0cyBicmlnaHQgcmluZ3Mgc2hpbmUhJyxcbiAgICAgIGtleVRlcm06ICdSaW5nIFJhaW4nLFxuICAgICAga2V5VGVybURlZjogJ0NoYXJnZWQgd2F0ZXItaWNlIHBhcnRpY2xlcyBwdWxsZWQgb2ZmIGEgcGxhbmV0XFwncyByaW5ncyBhbG9uZyBtYWduZXRpYyBmaWVsZCBhcmNzIGludG8gdGhlIHBsYW5ldFxcJ3MgdXBwZXIgYXRtb3NwaGVyZS4nLFxuICAgICAgZmFjdFN0YXQ6ICdSaW5nIFJhaW4gUmF0ZTogfjEwIHRvbnMgb2Ygd2F0ZXIgaWNlIGV2ZXJ5IHNlY29uZCdcbiAgICB9XG4gIH0sXG4gIGp1cGl0ZXI6IHtcbiAgICBpZDogJ2p1cGl0ZXInLFxuICAgIG5hbWU6ICdKdXBpdGVyJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBGYWludCBHb3NzYW1lciBIYWxvJyxcbiAgICBpbmRleDogMSxcbiAgICBib2R5Q29sb3JzOiBbJyNmMmMyOWInLCAnI2M5N2I1NCcsICcjNWMzNDI4J10sXG4gICAgYmFuZENvbG9yOiAncmdiYSgyNTUsIDIxMCwgMTc1LCAwLjI4KScsXG4gICAgYXRtb3NwaGVyZUdsb3c6ICdyZ2JhKDI0NCwgMTUyLCAxMDQsIDAuMzQpJyxcbiAgICBhdXJvcmFDb2xvcjogJyM5MGM4ZmYnLFxuICAgIHJpbmdJbm5lckNvbG9yOiAnI2Y3YzU4ZScsXG4gICAgcmluZ091dGVyQ29sb3I6ICcjZDk4YTViJyxcbiAgICByaW5nR2xvd0NvbG9yOiAncmdiYSgyNDcsIDE4NCwgMTIwLCAwLjUpJyxcbiAgICBtYWduZXRpY0FyY0NvbG9yOiAnIzdlYmRmZicsXG4gICAgYXhpYWxUaWx0RGVnOiAtNixcbiAgICByaW5nRWNjZW50cmljaXR5OiAwLjM0LFxuICAgIHN0YXJ0TWFzczogNTIsXG4gICAgYmFzZUVyb3Npb25QZXJTZWM6IDQuNSxcbiAgICByYWluVG9uc1BlclNlYzogMjIuNSxcbiAgICByaW5nQnJpZ2h0bmVzc0xhYmVsOiAnRmFpbnQgU2lsaWNhdGUgRHVzdCcsXG4gICAgcmluZ0FnZUxhYmVsOiAnQ29uc3RhbnRseSBSZWN5Y2xlZCcsXG4gICAgbGlmZXNwYW5SYW5nZUxhYmVsOiAnfjEwXHUyMDEzNTAgTXlyJyxcbiAgICBnb2FsTXlyOiA1MCxcbiAgICBteXJQZXJTZWNHb2xkZW46IDEuMzUsXG4gICAgbW9vbmxldEludGVydmFsOiAyLjE1LFxuICAgIGRlYnJpc0ludGVydmFsOiAzLjMsXG4gICAgZGVicmlzU3BlZWQ6IDAuMjIsXG4gICAgbW9vbmxldFNwZWVkOiAwLjE1LFxuICAgIG1hZ25ldGljU3VyZ2VQZXJpb2Q6IDAsXG4gICAgbGlmZXNwYW5CYXJQY3Q6IDI2LFxuICAgIHN1bW1hcnlGYWN0OiAnSnVwaXRlclxcJ3MgaW1tZW5zZSBtYWduZXRvc3BoZXJlIGFuZCBmYXN0IHJvY2t5IG1pY3JvbWV0ZW9yb2lkcyBzdHJpcCByaW5nIGR1c3QgcmFwaWRseSwgbGVhdmluZyBvbmx5IGZhaW50IGdvc3NhbWVyIHJpbmdzIGNvbXBhcmVkIHRvIFNhdHVybi4nLFxuICAgIGludHJvQ2FyZDoge1xuICAgICAgaWQ6ICdqdXBpdGVyX2ludHJvJyxcbiAgICAgIGJhZGdlOiAnUExBTkVUIDIgXHUyMDIyIEpVUElURVInLFxuICAgICAgdGl0bGU6ICdKdXBpdGVyXFwncyBGYWludCBEdXN0eSBSaW5ncycsXG4gICAgICBib2R5OiAnSnVwaXRlciBpcyB0aGUgbGFyZ2VzdCBwbGFuZXQgd2l0aCBhIGNvbG9zc2FsIG1hZ25ldGljIGZpZWxkISBJdHMgcmluZ3MgYXJlIGZhaW50IGFuZCBkdXN0eSByYXRoZXIgdGhhbiBpY3ksIHJlcGxlbmlzaGVkIGJ5IHRpbnkgZHVzdCBjbG91ZHMga2lja2VkIG9mZiBpbm5lciBtb29uc1x1MjAxNGFuZCBlcm9kZWQgbXVjaCBmYXN0ZXIgYnkgaW50ZW5zZSBtYWduZXRpYyBwdWxsLicsXG4gICAgICBrZXlUZXJtOiAnTWFnbmV0b3NwaGVyZScsXG4gICAgICBrZXlUZXJtRGVmOiAnVGhlIGdpYW50IGludmlzaWJsZSBtYWduZXRpYyBidWJibGUgYXJvdW5kIGEgcGxhbmV0IHRoYXQgZnVubmVscyBjaGFyZ2VkIHBhcnRpY2xlcyBhbG9uZyBjdXJ2ZWQgbGluZXMgaW50byB0aGUgcG9sZXMuJyxcbiAgICAgIGZhY3RTdGF0OiAnU3Ryb25nZXIgbWFnbmV0aWMgcHVsbCA9IGZhc3RlciBlcm9zaW9uICYgc3dpZnRlciBkZWJyaXMnXG4gICAgfVxuICB9LFxuICB1cmFudXM6IHtcbiAgICBpZDogJ3VyYW51cycsXG4gICAgbmFtZTogJ1VyYW51cycsXG4gICAgc3VidGl0bGU6ICdUaGUgU2lkZXdheXMgSWNlIEdpYW50JyxcbiAgICBpbmRleDogMixcbiAgICBib2R5Q29sb3JzOiBbJyNiOGY3ZjUnLCAnIzZiYzRjYycsICcjMjc1YzZlJ10sXG4gICAgYmFuZENvbG9yOiAncmdiYSgyMTAsIDI1NSwgMjU1LCAwLjE4KScsXG4gICAgYXRtb3NwaGVyZUdsb3c6ICdyZ2JhKDEyOCwgMjM2LCAyNDUsIDAuMzYpJyxcbiAgICBhdXJvcmFDb2xvcjogJyNhOGZmZWEnLFxuICAgIHJpbmdJbm5lckNvbG9yOiAnIzhlZjVlYycsXG4gICAgcmluZ091dGVyQ29sb3I6ICcjNzJiNmU2JyxcbiAgICByaW5nR2xvd0NvbG9yOiAncmdiYSgxNDAsIDI0MCwgMjQ1LCAwLjU1KScsXG4gICAgbWFnbmV0aWNBcmNDb2xvcjogJyM4ZmZmZTgnLFxuICAgIGF4aWFsVGlsdERlZzogNzgsIC8vIFNpZGV3YXlzIDk4XHUwMEIwIHRpbHQhXG4gICAgcmluZ0VjY2VudHJpY2l0eTogMC4zNixcbiAgICBzdGFydE1hc3M6IDU0LFxuICAgIGJhc2VFcm9zaW9uUGVyU2VjOiA0LjgsXG4gICAgcmFpblRvbnNQZXJTZWM6IDE0LjIsXG4gICAgcmluZ0JyaWdodG5lc3NMYWJlbDogJ0RhcmsgTmFycm93IEljZS1Sb2NrJyxcbiAgICByaW5nQWdlTGFiZWw6ICd+NjAwIE15ciBNYXgnLFxuICAgIGxpZmVzcGFuUmFuZ2VMYWJlbDogJ34xMDBcdTIwMTMyNTAgTXlyJyxcbiAgICBnb2FsTXlyOiAxODAsXG4gICAgbXlyUGVyU2VjR29sZGVuOiA0LjYsXG4gICAgbW9vbmxldEludGVydmFsOiAyLjAsXG4gICAgZGVicmlzSW50ZXJ2YWw6IDIuOSxcbiAgICBkZWJyaXNTcGVlZDogMC4yNCxcbiAgICBtb29ubGV0U3BlZWQ6IDAuMTYsXG4gICAgbWFnbmV0aWNTdXJnZVBlcmlvZDogMTQsXG4gICAgbGlmZXNwYW5CYXJQY3Q6IDY4LFxuICAgIHN1bW1hcnlGYWN0OiAnVXJhbnVzIHJvbGxzIG9uIGl0cyBzaWRlIGF0IGEgOThcdTAwQjAgYXhpYWwgdGlsdCwgZ2l2aW5nIGl0IG5hcnJvdywgdmVydGljYWwtbG9va2luZyByaW5ncyBoZWxkIHRpZ2h0bHkgYnkgdGlueSBzaGVwaGVyZCBtb29ucy4nLFxuICAgIGludHJvQ2FyZDoge1xuICAgICAgaWQ6ICd1cmFudXNfaW50cm8nLFxuICAgICAgYmFkZ2U6ICdQTEFORVQgMyBcdTIwMjIgVVJBTlVTJyxcbiAgICAgIHRpdGxlOiAnVXJhbnVzXFwncyA5OFx1MDBCMCBTaWRld2F5cyBUaWx0JyxcbiAgICAgIGJvZHk6ICdBbiBhbmNpZW50IGdpYW50IGltcGFjdCB0aXBwZWQgVXJhbnVzIG9udG8gaXRzIHNpZGUhIEl0cyBuYXJyb3csIGRhcmsgcmluZ3MgYW5kIHRpbHRlZCBtYWduZXRpYyBhcmNzIHN0YW5kIG5lYXJseSB1cHJpZ2h0IGFzIGl0IG9yYml0cyB0aGUgU3VuLiBXYXRjaCBmb3IgZGVicmlzIGNyb3NzaW5nIHBlcnBlbmRpY3VsYXIgbGFuZXMhJyxcbiAgICAgIGtleVRlcm06ICdBeGlhbCBUaWx0JyxcbiAgICAgIGtleVRlcm1EZWY6ICdUaGUgYW5nbGUgYSBwbGFuZXRcXCdzIHNwaW4gYXhpcyBsZWFucy4gVXJhbnVzIHRpbHRzIDk4XHUwMEIwLCBtYWtpbmcgaXRzIHJpbmdzIGxvb3AgdmVydGljYWxseSBmcm9tIG91ciB2aWV3cG9pbnQuJyxcbiAgICAgIGZhY3RTdGF0OiAnMTMgbmFycm93LCBjaGFyY29hbC1kYXJrIHJpbmdzIHNoYXBlZCBieSBTaGVwaGVyZCBNb29ucydcbiAgICB9XG4gIH0sXG4gIG5lcHR1bmU6IHtcbiAgICBpZDogJ25lcHR1bmUnLFxuICAgIG5hbWU6ICdOZXB0dW5lJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBDbHVtcHkgUmluZyBBcmNzJyxcbiAgICBpbmRleDogMyxcbiAgICBib2R5Q29sb3JzOiBbJyM3Y2I1ZmYnLCAnIzM1NjdkNCcsICcjMTMyNDYzJ10sXG4gICAgYmFuZENvbG9yOiAncmdiYSgxNjUsIDIwOCwgMjU1LCAwLjIyKScsXG4gICAgYXRtb3NwaGVyZUdsb3c6ICdyZ2JhKDkwLCAxNTUsIDI1NSwgMC40MiknLFxuICAgIGF1cm9yYUNvbG9yOiAnI2IzOWNmZicsXG4gICAgcmluZ0lubmVyQ29sb3I6ICcjNzNkNGZmJyxcbiAgICByaW5nT3V0ZXJDb2xvcjogJyNhNjhlZmYnLFxuICAgIHJpbmdHbG93Q29sb3I6ICdyZ2JhKDEzMCwgMTcwLCAyNTUsIDAuNiknLFxuICAgIG1hZ25ldGljQXJjQ29sb3I6ICcjYTY5ZWZmJyxcbiAgICBheGlhbFRpbHREZWc6IC0yOCxcbiAgICByaW5nRWNjZW50cmljaXR5OiAwLjM1LFxuICAgIGhhc0NsdW1weUFyY3M6IHRydWUsXG4gICAgc3RhcnRNYXNzOiA1NCxcbiAgICBiYXNlRXJvc2lvblBlclNlYzogNS4yLFxuICAgIHJhaW5Ub25zUGVyU2VjOiAxOC44LFxuICAgIHJpbmdCcmlnaHRuZXNzTGFiZWw6ICdTZWdtZW50ZWQgQ2x1bXB5IEFyY3MnLFxuICAgIHJpbmdBZ2VMYWJlbDogJ1Vuc3RhYmxlICYgU2hpZnRpbmcnLFxuICAgIGxpZmVzcGFuUmFuZ2VMYWJlbDogJ341MFx1MjAxMzE1MCBNeXInLFxuICAgIGdvYWxNeXI6IDEyMCxcbiAgICBteXJQZXJTZWNHb2xkZW46IDMuMSxcbiAgICBtb29ubGV0SW50ZXJ2YWw6IDEuODUsXG4gICAgZGVicmlzSW50ZXJ2YWw6IDIuNixcbiAgICBkZWJyaXNTcGVlZDogMC4yNixcbiAgICBtb29ubGV0U3BlZWQ6IDAuMTcsXG4gICAgbWFnbmV0aWNTdXJnZVBlcmlvZDogMTAsXG4gICAgbGlmZXNwYW5CYXJQY3Q6IDQ4LFxuICAgIHN1bW1hcnlGYWN0OiAnTmVwdHVuZVxcJ3MgQWRhbXMgUmluZyBmb3JtcyBicmlnaHQgY2x1bXB5IGFyY3MgY29ycmFsbGVkIGJ5IG1vb24gR2FsYXRlYSwgc2hvd2luZyBob3cgZnJhZ2lsZSBhbmQgdGVtcG9yYXJ5IHBsYW5ldGFyeSByaW5ncyByZWFsbHkgYXJlLicsXG4gICAgaW50cm9DYXJkOiB7XG4gICAgICBpZDogJ25lcHR1bmVfaW50cm8nLFxuICAgICAgYmFkZ2U6ICdQTEFORVQgNCBcdTIwMjIgTkVQVFVORScsXG4gICAgICB0aXRsZTogJ05lcHR1bmVcXCdzIENsdW1weSBSaW5nIEFyY3MnLFxuICAgICAgYm9keTogJ05lcHR1bmVcXCdzIG91dGVyIHJpbmcgYnJlYWtzIGludG8gYnJpZ2h0LCBjbHVtcHkgc2VnbWVudHMgY2FsbGVkIFJpbmcgQXJjcyEgUGVyaW9kaWMgTWFnbmV0aWMgU3Rvcm1zIHN1cmdlIGl0cyByaW5nIHJhaW5cdTIwMTR1c2UgeW91ciBTaGVwaGVyZCBQdWxzZSB3aGVuIHN0b3JtcyBwZWFrIHRvIHByb3RlY3QgdGhlIEdvbGRlbiBXaW5kb3cuJyxcbiAgICAgIGtleVRlcm06ICdSaW5nIEFyY3MnLFxuICAgICAga2V5VGVybURlZjogJ0JyaWdodCwgdW5ldmVuIGNsdW1wcyBvZiBkdXN0IGFuZCBpY2UgYnVuY2hlZCB0b2dldGhlciBpbiBhIHJpbmcgYnkgdGhlIGdyYXZpdHkgb2YgYSBuZWFyYnkgbW9vbi4nLFxuICAgICAgZmFjdFN0YXQ6ICdXYXRjaCBmb3IgTWFnbmV0aWMgU3Rvcm0gU3VyZ2VzIHB1bHNpbmcgYWxvbmcgdGhlIGFyY3MhJ1xuICAgIH1cbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IFBMQU5FVF9PUkRFUjogUGxhbmV0SWRbXSA9IFsnc2F0dXJuJywgJ2p1cGl0ZXInLCAndXJhbnVzJywgJ25lcHR1bmUnXTtcbiIsICJpbXBvcnQgeyBHT0xERU5fTUFYLCBHT0xERU5fTUlOLCBSaW5nU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBJY2VNb29ubGV0LCBQbGFuZXRDb25maWcsIFNwYWNlRGVicmlzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdGFyIHtcbiAgeDogbnVtYmVyOyAvLyAwLi4xXG4gIHk6IG51bWJlcjsgLy8gMC4uMVxuICByOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHRpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIENvc21pY1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcblxuICB3aWR0aCA9IDEyODA7XG4gIGhlaWdodCA9IDcyMDtcbiAgY3ggPSA2NDA7XG4gIGN5ID0gMzYwO1xuICB3b3JsZFJhZGl1cyA9IDMwMDtcbiAgZHByID0gMTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGFycygpOiB2b2lkIHtcbiAgICBjb25zdCB0aW50cyA9IFsnI2ZmZmZmZicsICcjY2NlY2ZmJywgJyNmZmU4YmUnLCAnI2I4YzhmZiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTUwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICB0aW50OiB0aW50c1tpICUgdGludHMubGVuZ3RoXVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgZnJhbWluZzoga2VlcCBwbGFuZXQgY2VudGVyZWQgY29tZm9ydGFibHkgYmV0d2VlbiB0b3AgJiBib3R0b20gSFVEIGJhcnNcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy5oZWlnaHQgPiB0aGlzLndpZHRoO1xuICAgIHRoaXMuY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIHRoaXMuY3kgPSBpc1BvcnRyYWl0ID8gdGhpcy5oZWlnaHQgKiAwLjQ3IDogdGhpcy5oZWlnaHQgKiAwLjQ3O1xuICAgIGNvbnN0IGF2YWlsVyA9IHRoaXMud2lkdGggKiAwLjkyO1xuICAgIGNvbnN0IGF2YWlsSCA9IHRoaXMuaGVpZ2h0ICogKGlzUG9ydHJhaXQgPyAwLjYyIDogMC43Nik7XG4gICAgdGhpcy53b3JsZFJhZGl1cyA9IE1hdGgubWF4KDEyMCwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40Nyk7XG4gIH1cblxuICBzY3JlZW5Ub1dvcmxkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLmN4KSAvIHRoaXMud29ybGRSYWRpdXMsXG4gICAgICB5OiAoc3kgLSB0aGlzLmN5KSAvIHRoaXMud29ybGRSYWRpdXNcbiAgICB9O1xuICB9XG5cbiAgd29ybGRUb1NjcmVlbih3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCArIHd4ICogdGhpcy53b3JsZFJhZGl1cyxcbiAgICAgIHk6IHRoaXMuY3kgKyB3eSAqIHRoaXMud29ybGRSYWRpdXNcbiAgICB9O1xuICB9XG5cbiAgcmVuZGVyKHNpbTogUmluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBwID0gc2ltLnBsYW5ldDtcbiAgICBjb25zdCB0ID0gc2ltLmVsYXBzZWRUaW1lO1xuXG4gICAgLy8gU2hvd2Nhc2UgU2F0dXJuIG1hamVzdGljYWxseSBhYm92ZSB0aGUgbG93ZXIgdGl0bGUgY2FyZCBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgY29uc3QgcHJldkN5ID0gdGhpcy5jeTtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5jeSA9IHRoaXMuaGVpZ2h0ICogKHRoaXMuaGVpZ2h0ID4gdGhpcy53aWR0aCA/IDAuMjggOiAwLjI5KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdDb3NtaWNCYWNrZHJvcChjdHgsIHAsIHQsIHNpbS5zdXJnZUludGVuc2l0eSk7XG4gICAgdGhpcy5kcmF3Um9jaGVMaW1pdEd1aWRlKGN0eCwgc2ltKTtcblxuICAgIGNvbnN0IHRpbHRSYWQgPSAocC5heGlhbFRpbHREZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBtYXNzTm9ybSA9IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDEsIHNpbS5yaW5nTWFzcyAvIDEwMCkpO1xuICAgIGNvbnN0IHpvbmUgPSBzaW0uZ2V0QmFsYW5jZVpvbmUoKTtcblxuICAgIC8vIDEuIEJhY2sgaGFsZiBvZiBnbG93aW5nIHBsYW5ldGFyeSByaW5nc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuICAgIHRoaXMuZHJhd1JpbmdIYWxmKGN0eCwgcCwgbWFzc05vcm0sIHpvbmUsIHQsIHRydWUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBMdW1pbm91cyBwbGFuZXQgZGlzYyB3aXRoIGF0bW9zcGhlcmljIHJpbSAmIHBvbGFyIGF1cm9yYVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuICAgIHRoaXMuZHJhd1BsYW5ldERpc2MoY3R4LCBwLCB0LCBzaW0uc3VyZ2VJbnRlbnNpdHkpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBGcm9udCBoYWxmIG9mIGdsb3dpbmcgcGxhbmV0YXJ5IHJpbmdzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgIGN0eC5yb3RhdGUodGlsdFJhZCk7XG4gICAgdGhpcy5kcmF3UmluZ0hhbGYoY3R4LCBwLCBtYXNzTm9ybSwgem9uZSwgdCwgZmFsc2UpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBNYWduZXRpYyBmaWVsZCBhcmNzICYgc2hpbW1lcmluZyBpY2UtcmFpbiBwYXJ0aWNsZXMgY3VydmluZyBpbnRvIHRoZSBwb2xlcyFcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgY3R4LnJvdGF0ZSh0aWx0UmFkKTtcbiAgICB0aGlzLmRyYXdNYWduZXRpY0FyY3NBbmRSYWluKGN0eCwgc2ltLCBwLCB0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gNS4gU2hvY2t3YXZlcyAoU2hlcGhlcmQgUHVsc2UsIGNhcHR1cmVzLCBkZWZsZWN0aW9ucylcbiAgICB0aGlzLmRyYXdTaG9ja3dhdmVzKGN0eCwgc2ltKTtcblxuICAgIC8vIDYuIENhcHR1cmUgdGV0aGVyIGJlYW1zIGZvciBjYXB0dXJlZCBtb29ubGV0c1xuICAgIHRoaXMuZHJhd0NhcHR1cmVCZWFtcyhjdHgsIHNpbSk7XG5cbiAgICAvLyA3LiBJbmNvbWluZyBJY2UgTW9vbmxldHMgJiBDb21ldHNcbiAgICBmb3IgKGNvbnN0IG0gb2Ygc2ltLm1vb25sZXRzKSB7XG4gICAgICB0aGlzLmRyYXdNb29ubGV0KGN0eCwgbSwgdCk7XG4gICAgfVxuXG4gICAgLy8gOC4gU3BhY2UgRGVicmlzIEhhemFyZHMgKyBjb2xsaXNpb24gd2FybmluZyBsaW5lc1xuICAgIHRoaXMuZHJhd0RlYnJpc1dhcm5pbmdzKGN0eCwgc2ltKTtcbiAgICBmb3IgKGNvbnN0IGRlYiBvZiBzaW0uZGVicmlzKSB7XG4gICAgICB0aGlzLmRyYXdEZWJyaXMoY3R4LCBkZWIsIHQpO1xuICAgIH1cblxuICAgIC8vIDkuIFNwYXJrbGUgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3U3BhcmtzKGN0eCwgc2ltKTtcblxuICAgIC8vIDEwLiBGbG9hdGluZyBmZWVkYmFjayBsYWJlbHNcbiAgICB0aGlzLmRyYXdGbG9hdGluZ0xhYmVscyhjdHgsIHNpbSk7XG5cbiAgICAvLyAxMS4gS2V5Ym9hcmQvZ2FtZXBhZCByZXRpY2xlIGlmIGFjdGl2ZVxuICAgIGlmIChzaW0ucmV0aWNsZS5hY3RpdmUgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmRyYXdSZXRpY2xlKGN0eCwgc2ltLnJldGljbGUueCwgc2ltLnJldGljbGUueSwgdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29zbWljQmFja2Ryb3AoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcDogUGxhbmV0Q29uZmlnLFxuICAgIHQ6IG51bWJlcixcbiAgICBzdXJnZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIERlZXAgY29zbWljIGluZGlnby9uYXZ5IHJhZGlhbCBncmFkaWVudFxuICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy5jeCxcbiAgICAgIHRoaXMuY3ksXG4gICAgICB0aGlzLndvcmxkUmFkaXVzICogMC4xLFxuICAgICAgdGhpcy5jeCxcbiAgICAgIHRoaXMuY3ksXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMCwgJyMxMDFiNDInKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMC40NSwgJyMwOTBmMjknKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMSwgJyMwNDA3MTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBwb2V0aWMgbmVidWxhIGdsb3cgYmVoaW5kIHRoZSBwbGFuZXRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgY29uc3QgbmViID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy5jeCxcbiAgICAgIHRoaXMuY3ksXG4gICAgICB0aGlzLndvcmxkUmFkaXVzICogMC4wOCxcbiAgICAgIHRoaXMuY3gsXG4gICAgICB0aGlzLmN5LFxuICAgICAgdGhpcy53b3JsZFJhZGl1cyAqIDEuMTVcbiAgICApO1xuICAgIG5lYi5hZGRDb2xvclN0b3AoMCwgcC5hdG1vc3BoZXJlR2xvdyk7XG4gICAgbmViLmFkZENvbG9yU3RvcCgwLjU1LCBzdXJnZSA+IDAuMSA/ICdyZ2JhKDEzMCwgMTIwLCAyNTUsIDAuMTQpJyA6ICdyZ2JhKDYwLCAxMjAsIDIxMCwgMC4wNyknKTtcbiAgICBuZWIuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG5lYjtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUd2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC42NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0ICogcy5zcGVlZCArIHMucGhhc2UpKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMudGludDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdGhpcy53aWR0aCwgcy55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvY2hlTGltaXRHdWlkZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBSaW5nU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLndvcmxkUmFkaXVzICogMC41NDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHNpbS5nZXRCYWxhbmNlWm9uZSgpID09PSAnZ29sZGVuJ1xuICAgICAgICA/ICdyZ2JhKDEzMiwgMjQ1LCAyNTUsIDAuMTYpJ1xuICAgICAgICA6IHNpbS5nZXRCYWxhbmNlWm9uZSgpID09PSAnZXJvZGluZydcbiAgICAgICAgICA/ICdyZ2JhKDE1NSwgMTYwLCAyNTUsIDAuMTQpJ1xuICAgICAgICAgIDogJ3JnYmEoMjU1LCAxNzUsIDExMCwgMC4yKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDldKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBTdWJ0bGUgZGllZ2V0aWMgXCJST0NIRSBaT05FXCIgbGFiZWwgb24gdGhlIGxvd2VyIGFyY1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2MCwgMjIwLCAyNTUsIDAuMzQpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdST0NIRSBDQVBUVVJFIFpPTkUnLCAwLCByICsgMTQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGFuZXREaXNjKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHA6IFBsYW5ldENvbmZpZyxcbiAgICB0OiBudW1iZXIsXG4gICAgc3VyZ2U6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy53b3JsZFJhZGl1cyAqIDAuMTk7XG5cbiAgICAvLyBPdXRlciBhdG1vc3BoZXJpYyBoYWxvXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgciAqIDAuODUsIDAsIDAsIHIgKiAxLjU1KTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgwLCBwLmF0bW9zcGhlcmVHbG93KTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIgKiAxLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUGxhbmV0IGJvZHkgc3BoZXJlIGdyYWRpZW50XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtciAqIDAuMzQsIC1yICogMC4zMiwgciAqIDAuMTIsIDAsIDAsIHIpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHAuYm9keUNvbG9yc1swXSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgcC5ib2R5Q29sb3JzWzFdKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBwLmJvZHlDb2xvcnNbMl0pO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gU29mdCByb3RhdGluZyBlcXVhdG9yaWFsIGNsb3VkIGJhbmRzXG4gICAgY3R4LmZpbGxTdHlsZSA9IHAuYmFuZENvbG9yO1xuICAgIGNvbnN0IGJhbmRPZmZzZXRzID0gWy0wLjUyLCAtMC4yMiwgMC4wOCwgMC4zNiwgMC42XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRPZmZzZXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gYmFuZE9mZnNldHNbaV0gKiByICsgTWF0aC5zaW4odCAqIDAuNCArIGkpICogMS41O1xuICAgICAgY29uc3QgaCA9IHIgKiAoMC4xMSArIChpICUgMikgKiAwLjA0KTtcbiAgICAgIGN0eC5maWxsUmVjdCgtciAqIDEuMSwgeSwgciAqIDIuMiwgaCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgaWxsdW1pbmF0ZWQgbGltYiBjcmVzY2VudFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByIC0gMSwgLU1hdGguUEkgKiAwLjg1LCAtTWF0aC5QSSAqIDAuMSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUG9sYXIgQXVyb3JhIG92YWxzIChnbG93aW5nIGJyaWdodGVyIHdoZW4gbWFnbmV0aWMgcmluZyByYWluIHN1cmdlcyEpXG4gICAgY29uc3QgYXVyb3JhQWxwaGEgPSAwLjQ1ICsgMC4zICogTWF0aC5zaW4odCAqIDMuMSkgKyBzdXJnZSAqIDAuMjU7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcbiAgICBmb3IgKGNvbnN0IHNpZ24gb2YgWy0xLCAxXSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5hdXJvcmFDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDEsIGF1cm9yYUFscGhhKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQgKyBzdXJnZSAqIDEuODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIHNpZ24gKiByICogMC44NCwgciAqIDAuMzIsIHIgKiAwLjEsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdIYWxmKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHA6IFBsYW5ldENvbmZpZyxcbiAgICBtYXNzTm9ybTogbnVtYmVyLFxuICAgIHpvbmU6ICdlcm9kaW5nJyB8ICdnb2xkZW4nIHwgJ292ZXJsb2FkZWQnLFxuICAgIHQ6IG51bWJlcixcbiAgICBpc0JhY2s6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcnhJbm5lciA9IHRoaXMud29ybGRSYWRpdXMgKiAwLjI2O1xuICAgIGNvbnN0IHJ4T3V0ZXIgPSB0aGlzLndvcmxkUmFkaXVzICogKDAuMzQgKyAwLjE2ICogbWFzc05vcm0pO1xuICAgIGNvbnN0IGVjYyA9IHAucmluZ0VjY2VudHJpY2l0eTtcbiAgICBjb25zdCBzdGFydEFuZ2xlID0gaXNCYWNrID8gTWF0aC5QSSA6IDA7XG4gICAgY29uc3QgZW5kQW5nbGUgPSBpc0JhY2sgPyBNYXRoLlBJICogMiA6IE1hdGguUEk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBjb25zdCBiYW5kcyA9IDY7XG4gICAgY29uc3QgYmFzZUFscGhhID0gem9uZSA9PT0gJ2Vyb2RpbmcnID8gMC4yMiArIG1hc3NOb3JtICogMC40NSA6IDAuNDIgKyBtYXNzTm9ybSAqIDAuNDg7XG4gICAgY29uc3Qgc2hpbW1lciA9IDAuOTIgKyAwLjA4ICogTWF0aC5zaW4odCAqIDIuNik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGYgPSBpIC8gKGJhbmRzIC0gMSk7XG4gICAgICAvLyBDYXNzaW5pLXN0eWxlIHN1YnRsZSBkaXZpc2lvbiBnYXBcbiAgICAgIGlmIChpID09PSAzKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcnggPSByeElubmVyICsgKHJ4T3V0ZXIgLSByeElubmVyKSAqIGY7XG4gICAgICBjb25zdCByeSA9IHJ4ICogZWNjO1xuICAgICAgY29uc3QgYmFuZFdpZHRoID0gKHJ4T3V0ZXIgLSByeElubmVyKSAqIDAuMjI7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIHpvbmUgPT09ICdvdmVybG9hZGVkJ1xuICAgICAgICAgID8gaSAlIDIgPT09IDBcbiAgICAgICAgICAgID8gJyNmZmI1NmInXG4gICAgICAgICAgICA6ICcjZmY3ZGE4J1xuICAgICAgICAgIDogaSA8IDNcbiAgICAgICAgICAgID8gcC5yaW5nSW5uZXJDb2xvclxuICAgICAgICAgICAgOiBwLnJpbmdPdXRlckNvbG9yO1xuXG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMiwgYmFuZFdpZHRoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDAuODUsIGJhc2VBbHBoYSAqIHNoaW1tZXIgKiAoMC41NSArIDAuNDUgKiAoMSAtIE1hdGguYWJzKGYgLSAwLjQ1KSkpKTtcblxuICAgICAgaWYgKHAuaGFzQ2x1bXB5QXJjcyAmJiBpID49IDQpIHtcbiAgICAgICAgLy8gTmVwdHVuZSdzIEFkYW1zIHJpbmcgY2x1bXB5IHNlZ21lbnRzXG4gICAgICAgIGNvbnN0IGFyY1NoaWZ0ID0gdCAqIDAuMjU7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbcnggKiAwLjM1LCByeCAqIDAuMjgsIHJ4ICogMC4yLCByeCAqIDAuNDVdKTtcbiAgICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLWFyY1NoaWZ0ICogNDA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCAwLCByeCwgcnksIDAsIHN0YXJ0QW5nbGUsIGVuZEFuZ2xlKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNYWduZXRpY0FyY3NBbmRSYWluKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogUmluZ1NpbXVsYXRpb24sXG4gICAgcDogUGxhbmV0Q29uZmlnLFxuICAgIHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByUGxhbmV0ID0gdGhpcy53b3JsZFJhZGl1cyAqIDAuMTk7XG4gICAgY29uc3QgcmluZ0FuY2hvclJhZGlpID0gWy0wLjQxLCAtMC4zNCwgLTAuMjgsIDAuMjgsIDAuMzQsIDAuNDFdO1xuICAgIGNvbnN0IHN1cmdlQm9vc3QgPSBzaW0uc3VyZ2VJbnRlbnNpdHk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICAvLyBEcmF3IGRpcG9sZSBtYWduZXRpYyBmaWVsZCBhcmNzIGN1cnZpbmcgZnJvbSB0aGUgcmluZyBwbGFuZSBpbnRvIHRoZSBub3J0aCAmIHNvdXRoIHBvbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByaW5nQW5jaG9yUmFkaWkubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHJpbmdBbmNob3JSYWRpaVtpXSAqIHRoaXMud29ybGRSYWRpdXM7XG4gICAgICBjb25zdCBzaWRlID0gTWF0aC5zaWduKHN0YXJ0WCk7XG4gICAgICBjb25zdCBhcmNoWCA9IHN0YXJ0WCAqIDEuMTg7XG5cbiAgICAgIGZvciAoY29uc3QgcG9sZVNpZ24gb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBlbmRYID0gc2lkZSAqIHJQbGFuZXQgKiAwLjE4O1xuICAgICAgICBjb25zdCBlbmRZID0gcG9sZVNpZ24gKiByUGxhbmV0ICogMC44NTtcbiAgICAgICAgY29uc3QgY3RybFkgPSBwb2xlU2lnbiAqIE1hdGguYWJzKHN0YXJ0WCkgKiAwLjg2O1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAubWFnbmV0aWNBcmNDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMSArIHN1cmdlQm9vc3QgKiAxLjE7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMTQgKyBzdXJnZUJvb3N0ICogMC4yICsgMC4wNSAqIE1hdGguc2luKHQgKiAyICsgaSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzdGFydFgsIDApO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhhcmNoWCAqIDAuNzIsIGN0cmxZLCBlbmRYLCBlbmRZKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc2hpbW1lcmluZyBpY2UtcmFpbiBwYXJ0aWNsZXMgZmxvd2luZyBhbG9uZyB0aG9zZSBleGFjdCBxdWFkcmF0aWMgYmV6aWVyIGN1cnZlcyFcbiAgICBmb3IgKGNvbnN0IHJwIG9mIHNpbS5yYWluUGFydGljbGVzKSB7XG4gICAgICBjb25zdCBzdGFydFggPSByaW5nQW5jaG9yUmFkaWlbcnAuYXJjSW5kZXggJSByaW5nQW5jaG9yUmFkaWkubGVuZ3RoXSAqIHRoaXMud29ybGRSYWRpdXM7XG4gICAgICBjb25zdCBzaWRlID0gTWF0aC5zaWduKHN0YXJ0WCk7XG4gICAgICBjb25zdCBwb2xlU2lnbiA9IHJwLm5vcnRoUG9sZSA/IC0xIDogMTtcbiAgICAgIGNvbnN0IGVuZFggPSBzaWRlICogclBsYW5ldCAqIDAuMTg7XG4gICAgICBjb25zdCBlbmRZID0gcG9sZVNpZ24gKiByUGxhbmV0ICogMC44NTtcbiAgICAgIGNvbnN0IGN0cmxYID0gc3RhcnRYICogMS4xOCAqIDAuNzI7XG4gICAgICBjb25zdCBjdHJsWSA9IHBvbGVTaWduICogTWF0aC5hYnMoc3RhcnRYKSAqIDAuODY7XG5cbiAgICAgIGNvbnN0IHUgPSBycC50O1xuICAgICAgY29uc3QgaW52ID0gMSAtIHU7XG4gICAgICBjb25zdCBweCA9IGludiAqIGludiAqIHN0YXJ0WCArIDIgKiBpbnYgKiB1ICogY3RybFggKyB1ICogdSAqIGVuZFg7XG4gICAgICBjb25zdCBweSA9IGludiAqIGludiAqIDAgKyAyICogaW52ICogdSAqIGN0cmxZICsgdSAqIHUgKiBlbmRZO1xuXG4gICAgICAvLyBUYWlsIHBvaW50IHNsaWdodGx5IGJlaGluZCB1XG4gICAgICBjb25zdCB1VGFpbCA9IE1hdGgubWF4KDAsIHUgLSAwLjA3KTtcbiAgICAgIGNvbnN0IGludlQgPSAxIC0gdVRhaWw7XG4gICAgICBjb25zdCB0eCA9IGludlQgKiBpbnZUICogc3RhcnRYICsgMiAqIGludlQgKiB1VGFpbCAqIGN0cmxYICsgdVRhaWwgKiB1VGFpbCAqIGVuZFg7XG4gICAgICBjb25zdCB0eSA9IGludlQgKiBpbnZUICogMCArIDIgKiBpbnZUICogdVRhaWwgKiBjdHJsWSArIHVUYWlsICogdVRhaWwgKiBlbmRZO1xuXG4gICAgICBjb25zdCBmYWRlID0gTWF0aC5zaW4odSAqIE1hdGguUEkpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcnAuYWxwaGEgKiBmYWRlICogKDAuNzUgKyBzdXJnZUJvb3N0ICogMC4yNSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLnJpbmdJbm5lckNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHJwLnNpemUgKiAwLjg1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0eCwgdHkpO1xuICAgICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHJwLnNpemUgKiAwLjY1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYXB0dXJlQmVhbXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogUmluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBtIG9mIHNpbS5tb29ubGV0cykge1xuICAgICAgaWYgKCFtLmNhcHR1cmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihtLngsIG0ueSk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHRoaXMuY3gsIHRoaXMuY3ksIHBvcy54LCBwb3MueSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxMzAsIDI0NSwgMjU1LCAwLjA1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgxMzAsIDI0NSwgMjU1LCAwLjM1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgbS5pc0NvbWV0ID8gJ3JnYmEoMjU1LCAyMjYsIDE0MywgMC44KScgOiAncmdiYSgxNDIsIDI0NSwgMjU1LCAwLjgpJyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgICBjdHgubGluZVRvKHBvcy54LCBwb3MueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb29ubGV0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBtOiBJY2VNb29ubGV0LCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLndvcmxkVG9TY3JlZW4obS54LCBtLnkpO1xuICAgIGNvbnN0IHIgPSBtLnJhZGl1cyAqIHRoaXMud29ybGRSYWRpdXM7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICAvLyBMdW1pbm91cyBjb21ldCAvIGljZSB0cmFpbFxuICAgIGlmIChtLnRyYWlsLmxlbmd0aCA+IDIpIHtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgbS50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy53b3JsZFRvU2NyZWVuKG0udHJhaWxbaSAtIDFdLngsIG0udHJhaWxbaSAtIDFdLnkpO1xuICAgICAgICBjb25zdCBjdXJyID0gdGhpcy53b3JsZFRvU2NyZWVuKG0udHJhaWxbaV0ueCwgbS50cmFpbFtpXS55KTtcbiAgICAgICAgY29uc3QgZiA9IGkgLyBtLnRyYWlsLmxlbmd0aDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbS5pc0NvbWV0ID8gJyNmZmUyOGYnIDogJyM3ZWY0ZmYnO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBmICogMC40NTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHIgKiBmICogMC45O1xuICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhwcmV2LngsIHByZXYueSk7XG4gICAgICAgIGN0eC5saW5lVG8oY3Vyci54LCBjdXJyLnkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgcHVsc2luZyBjYXB0dXJlIGhhbG9cbiAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjE2ICogTWF0aC5zaW4obS5wdWxzZVBoYXNlKTtcbiAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBvcy54LCBwb3MueSwgciAqIDAuMiwgcG9zLngsIHBvcy55LCByICogMi40ICogcHVsc2UpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIG0uaXNDb21ldCA/ICdyZ2JhKDI1NSwgMjMyLCAxNjAsIDAuOSknIDogJ3JnYmEoMTQwLCAyNDgsIDI1NSwgMC44NSknKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLjUsIG0uaXNDb21ldCA/ICdyZ2JhKDI1NSwgMTk1LCA5NSwgMC4yOCknIDogJ3JnYmEoOTAsIDIyMCwgMjU1LCAwLjI1KScpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHIgKiAyLjQgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBGYWNldGVkIGljZSBjcnlzdGFsIGNvcmVcbiAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSk7XG4gICAgY3R4LnJvdGF0ZSh0ICogMC45ICsgbS5pZCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtLmlzQ29tZXQgPyAnI2ZmZTI4ZicgOiAnIzhlZjVmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNpZGVzID0gNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNpZGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIHNpZGVzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcmFkID0gaSAlIDIgPT09IDAgPyByICogMC45NSA6IHIgKiAwLjY1O1xuICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhKSAqIHJhZDtcbiAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4oYSkgKiByYWQ7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFR1dG9yaWFsIHRhcmdldCBpbmRpY2F0b3IgcmluZ1xuICAgIGlmIChtLnR1dG9yaWFsVGFyZ2V0ICYmICFtLmNhcHR1cmVkKSB7XG4gICAgICBjdHgucm90YXRlKC0odCAqIDAuOSArIG0uaWQpKTtcbiAgICAgIGNvbnN0IHRQdWxzZSA9IDEgKyAwLjIyICogTWF0aC5zaW4odCAqIDYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmU1OTAnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogMi4xICogdFB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjb25zdCB2ZXJiID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8gJ1RBUCcgOiAnQ0xJQ0snO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlNTkwJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChgJHt2ZXJifSBUTyBDQVBUVVJFYCwgMCwgLXIgKiAyLjYpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWJyaXNXYXJuaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBSaW5nU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBkZWIgb2Ygc2ltLmRlYnJpcykge1xuICAgICAgaWYgKGRlYi5kZWZsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgZm9yIChjb25zdCBtIG9mIHNpbS5tb29ubGV0cykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChtLnggLSBkZWIueCwgbS55IC0gZGViLnkpO1xuICAgICAgICBpZiAoZCA8IDAuNDIpIHtcbiAgICAgICAgICBjb25zdCBwMSA9IHRoaXMud29ybGRUb1NjcmVlbihkZWIueCwgZGViLnkpO1xuICAgICAgICAgIGNvbnN0IHAyID0gdGhpcy53b3JsZFRvU2NyZWVuKG0ueCwgbS55KTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDEzMCwgMTAwLCAwLjQ1KSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDVdKTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgICBjdHgubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWJyaXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGRlYjogU3BhY2VEZWJyaXMsIHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihkZWIueCwgZGViLnkpO1xuICAgIGNvbnN0IHIgPSBkZWIucmFkaXVzICogdGhpcy53b3JsZFJhZGl1cztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gZGViLmFscGhhO1xuICAgIGN0eC50cmFuc2xhdGUocG9zLngsIHBvcy55KTtcblxuICAgIC8vIFN1YnRsZSBkYW5nZXIgaGFsb1xuICAgIGlmICghZGViLmRlZmxlY3RlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4xNCAqIE1hdGguc2luKHQgKiA2ICsgZGViLmlkKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTI4LCA5MiwgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDEuNDggKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yb3RhdGUoZGViLmFuZ2xlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzM2M2UnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmY5OTczJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZGViLnZlcnRpY2VzLmZvckVhY2goKHYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyh2LmEpICogciAqIHYucjtcbiAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4odi5hKSAqIHIgKiB2LnI7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAoZGViLnR1dG9yaWFsVGFyZ2V0ICYmICFkZWIuZGVmbGVjdGVkKSB7XG4gICAgICBjdHgucm90YXRlKC1kZWIuYW5nbGUpO1xuICAgICAgY29uc3QgdFB1bHNlID0gMSArIDAuMjIgKiBNYXRoLnNpbih0ICogNik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmOTk3Myc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIgKiAyLjEgKiB0UHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGNvbnN0IHZlcmIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPyAnVEFQJyA6ICdDTElDSyc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDEycHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmIwOGUnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3ZlcmJ9IFRPIERFRkxFQ1RgLCAwLCAtciAqIDIuNik7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nob2Nrd2F2ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogUmluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBzdyBvZiBzaW0uc2hvY2t3YXZlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKHN3LngsIHN3LnkpO1xuICAgICAgY29uc3QgcCA9IHN3LmxpZmUgLyBzdy5tYXhMaWZlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3cuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gc3cubGluZVdpZHRoICogKDEgLSBwICogMC41KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBzdy5yYWRpdXMgKiB0aGlzLndvcmxkUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGFya3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogUmluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBzIG9mIHNpbS5zcGFya3MpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzLngsIHMueSk7XG4gICAgICBjb25zdCBwID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcy5zaXplICogKDEgLSBwICogMC40KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zsb2F0aW5nTGFiZWxzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IFJpbmdTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICdib2xkIDE0cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAoY29uc3QgbGIgb2Ygc2ltLmxhYmVscykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKGxiLngsIGxiLnkpO1xuICAgICAgY29uc3QgcCA9IGxiLmxpZmUgLyBsYi5tYXhMaWZlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgMSAtIE1hdGgucG93KHAsIDEuOCkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDEwLCAyNiwgMC43MiknO1xuICAgICAgY3R4LmZpbGxUZXh0KGxiLnRleHQsIHBvcy54ICsgMSwgcG9zLnkgKyAxKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBsYi5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChsYi50ZXh0LCBwb3MueCwgcG9zLnkpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmV0aWNsZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgd3g6IG51bWJlciwgd3k6IG51bWJlciwgdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKHd4LCB3eSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSk7XG4gICAgY3R4LnJvdGF0ZSh0ICogMS4yKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzliZjZmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiAxMSwgTWF0aC5zaW4oYSkgKiAxMSk7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKGEpICogMjIsIE1hdGguc2luKGEpICogMjIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2hyb25vbG9naXN0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfUk9DSEVfTElNSVQsIFBMQU5FVF9PUkRFUiwgUExBTkVUUyB9IGZyb20gJy4vcGxhbmV0cyc7XG5pbXBvcnQge1xuICBCYWxhbmNlWm9uZSxcbiAgQ29uY2VwdENhcmQsXG4gIEZsb2F0aW5nTGFiZWwsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBJY2VNb29ubGV0LFxuICBQbGFuZXRDb25maWcsXG4gIFBsYW5ldElkLFxuICBSYWluUGFydGljbGUsXG4gIFNhdmVEYXRhLFxuICBTaG9ja3dhdmUsXG4gIFNwYWNlRGVicmlzLFxuICBTcGFya1BhcnRpY2xlXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR09MREVOX01JTiA9IDM1O1xuZXhwb3J0IGNvbnN0IEdPTERFTl9NQVggPSA3NTtcbmV4cG9ydCBjb25zdCBTSEVQSEVSRF9DT09MRE9XTiA9IDcuNTtcblxuZXhwb3J0IGludGVyZmFjZSBTaW11bGF0aW9uQ2FsbGJhY2tzIHtcbiAgb25IdWRVcGRhdGU6ICgpID0+IHZvaWQ7XG4gIG9uQ2FyZENoYW5nZWQ6IChjYXJkOiBDb25jZXB0Q2FyZCB8IG51bGwpID0+IHZvaWQ7XG4gIG9uUGxhbmV0Q29tcGxldGU6IChwbGFuZXQ6IFBsYW5ldENvbmZpZykgPT4gdm9pZDtcbiAgb25HYW1lT3ZlcjogKCkgPT4gdm9pZDtcbiAgb25TYXZlUmVxdWVzdGVkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUmluZ1NpbXVsYXRpb24ge1xuICBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwbGFuZXRJZDogUGxhbmV0SWQgPSAnc2F0dXJuJztcbiAgcGxhbmV0OiBQbGFuZXRDb25maWcgPSBQTEFORVRTLnNhdHVybjtcblxuICByaW5nTWFzcyA9IDU0O1xuICBsaWZlc3Bhbk15ciA9IDA7XG4gIHNjb3JlID0gMDtcbiAgbGl2ZXMgPSAxO1xuICBzdHJlYWsgPSAwO1xuICBjYXB0dXJlc0NvdW50ID0gMDtcbiAgZGVmbGVjdHNDb3VudCA9IDA7XG4gIHRpbWVMYXBzZSA9IGZhbHNlO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgcGxhbmV0Q29tcGxldGUgPSBmYWxzZTtcblxuICAvLyBUdXRvcmlhbDogMCA9IGRvbmUvaW5hY3RpdmUsIDEuLjQgPSBhY3RpdmUgU2F0dXJuIHdhbGt0aHJvdWdoIHN0ZXBzXG4gIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuICBzZWVuQ29uY2VwdHM6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuICBhY3RpdmVDYXJkOiBDb25jZXB0Q2FyZCB8IG51bGwgPSBudWxsO1xuXG4gIHVubG9ja2VkUGxhbmV0czogUGxhbmV0SWRbXSA9IFsnc2F0dXJuJ107XG4gIGNvbXBsZXRlZFBsYW5ldHM6IFBsYW5ldElkW10gPSBbXTtcbiAgYmVzdFNjb3JlID0gMDtcblxuICAvLyBEeW5hbWljIGdhbWVwbGF5IGVudGl0aWVzXG4gIG1vb25sZXRzOiBJY2VNb29ubGV0W10gPSBbXTtcbiAgZGVicmlzOiBTcGFjZURlYnJpc1tdID0gW107XG4gIHJhaW5QYXJ0aWNsZXM6IFJhaW5QYXJ0aWNsZVtdID0gW107XG4gIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVtdID0gW107XG4gIGxhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG5cbiAgLy8gUmV0aWNsZSBmb3Iga2V5Ym9hcmQgLyBnYW1lcGFkIHBsYXlcbiAgcmV0aWNsZSA9IHsgeDogMC40NSwgeTogMCwgYWN0aXZlOiBmYWxzZSB9O1xuICBkcmFnZ2VkTW9vbmxldElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBUaW1lcnMgJiBzdGF0ZVxuICBlbGFwc2VkVGltZSA9IDA7XG4gIHN1cmdlSW50ZW5zaXR5ID0gMDsgLy8gMC4uMSBtYWduZXRpYyBzdG9ybSBzdXJnZVxuICBzaGVwaGVyZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBtb29ubGV0VGltZXIgPSAxLjI7XG4gIHByaXZhdGUgZGVicmlzVGltZXIgPSAzLjA7XG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcblxuICBwcml2YXRlIGF1ZGlvOiBDaHJvbm9sb2dpc3RBdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbXVsYXRpb25DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoYXVkaW86IENocm9ub2xvZ2lzdEF1ZGlvLCBjYWxsYmFja3M6IFNpbXVsYXRpb25DYWxsYmFja3MpIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pbml0UmFpblBhcnRpY2xlcygpO1xuICB9XG5cbiAgaHlkcmF0ZVNhdmUoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICBjb25zdCB2YWxpZFVubG9ja2VkID0gc2F2ZS51bmxvY2tlZFBsYW5ldHMuZmlsdGVyKChwKTogcCBpcyBQbGFuZXRJZCA9PiBwIGluIFBMQU5FVFMpO1xuICAgIHRoaXMudW5sb2NrZWRQbGFuZXRzID0gdmFsaWRVbmxvY2tlZC5sZW5ndGggPiAwID8gQXJyYXkuZnJvbShuZXcgU2V0KFsnc2F0dXJuJywgLi4udmFsaWRVbmxvY2tlZF0pKSA6IFsnc2F0dXJuJ107XG4gICAgdGhpcy5jb21wbGV0ZWRQbGFuZXRzID0gc2F2ZS5jb21wbGV0ZWRQbGFuZXRzLmZpbHRlcigocCk6IHAgaXMgUGxhbmV0SWQgPT4gcCBpbiBQTEFORVRTKTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBzYXZlLmJlc3RTY29yZSkgOiAwO1xuICAgIHRoaXMudHV0b3JpYWxEb25lID0gQm9vbGVhbihzYXZlLnR1dG9yaWFsRG9uZSk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMgPSBuZXcgU2V0KEFycmF5LmlzQXJyYXkoc2F2ZS5zZWVuQ29uY2VwdHMpID8gc2F2ZS5zZWVuQ29uY2VwdHMgOiBbXSk7XG4gIH1cblxuICBidWlsZFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHVubG9ja2VkUGxhbmV0czogWy4uLnRoaXMudW5sb2NrZWRQbGFuZXRzXSxcbiAgICAgIGNvbXBsZXRlZFBsYW5ldHM6IFsuLi50aGlzLmNvbXBsZXRlZFBsYW5ldHNdLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSksXG4gICAgICB0dXRvcmlhbERvbmU6IHRoaXMudHV0b3JpYWxEb25lLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGluaXRSYWluUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucmFpblBhcnRpY2xlcyA9IFtdO1xuICAgIGNvbnN0IHRvdGFsID0gNDY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbDsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5QYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIGFyY0luZGV4OiBpICUgNixcbiAgICAgICAgdDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC4yNCxcbiAgICAgICAgc2l6ZTogMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgbm9ydGhQb2xlOiBpICUgMiA9PT0gMCxcbiAgICAgICAgYWxwaGE6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgZ2V0QmFsYW5jZVpvbmUoKTogQmFsYW5jZVpvbmUge1xuICAgIGlmICh0aGlzLnJpbmdNYXNzIDwgR09MREVOX01JTikgcmV0dXJuICdlcm9kaW5nJztcbiAgICBpZiAodGhpcy5yaW5nTWFzcyA+IEdPTERFTl9NQVgpIHJldHVybiAnb3ZlcmxvYWRlZCc7XG4gICAgcmV0dXJuICdnb2xkZW4nO1xuICB9XG5cbiAgZ2V0Q3VycmVudFJhaW5Ub25zKCk6IG51bWJlciB7XG4gICAgY29uc3Qgc3VyZ2VNdWx0ID0gMSArIHRoaXMuc3VyZ2VJbnRlbnNpdHkgKiAwLjg1O1xuICAgIGNvbnN0IG92ZXJsb2FkTXVsdCA9IHRoaXMucmluZ01hc3MgPiBHT0xERU5fTUFYID8gMS4zNSA6IDEuMDtcbiAgICByZXR1cm4gdGhpcy5wbGFuZXQucmFpblRvbnNQZXJTZWMgKiBzdXJnZU11bHQgKiBvdmVybG9hZE11bHQ7XG4gIH1cblxuICBnZXRTaGVwaGVyZFJlYWR5UmF0aW8oKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIHRoaXMuc2hlcGhlcmRDb29sZG93biAvIFNIRVBIRVJEX0NPT0xET1dOKSk7XG4gIH1cblxuICBzdGFydE5ld0dhbWUocGxhbmV0SWQ6IFBsYW5ldElkID0gJ3NhdHVybicpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMTtcbiAgICB0aGlzLmxvYWRQbGFuZXQocGxhbmV0SWQsICF0aGlzLnR1dG9yaWFsRG9uZSAmJiBwbGFuZXRJZCA9PT0gJ3NhdHVybicpO1xuICB9XG5cbiAgbG9hZFBsYW5ldChwbGFuZXRJZDogUGxhbmV0SWQsIHN0YXJ0VHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMucGxhbmV0SWQgPSBwbGFuZXRJZDtcbiAgICB0aGlzLnBsYW5ldCA9IFBMQU5FVFNbcGxhbmV0SWRdO1xuICAgIHRoaXMucmluZ01hc3MgPSB0aGlzLnBsYW5ldC5zdGFydE1hc3M7XG4gICAgdGhpcy5saWZlc3Bhbk15ciA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuY2FwdHVyZXNDb3VudCA9IDA7XG4gICAgdGhpcy5kZWZsZWN0c0NvdW50ID0gMDtcbiAgICB0aGlzLnBsYW5ldENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRpbWVMYXBzZSA9IGZhbHNlO1xuICAgIHRoaXMuc2hlcGhlcmRDb29sZG93biA9IDA7XG4gICAgdGhpcy5zdXJnZUludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5tb29ubGV0cyA9IFtdO1xuICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLmxhYmVscyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dlZE1vb25sZXRJZCA9IG51bGw7XG4gICAgdGhpcy5tb29ubGV0VGltZXIgPSAwLjk7XG4gICAgdGhpcy5kZWJyaXNUaW1lciA9IDIuODtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIGlmIChzdGFydFR1dG9yaWFsICYmIHBsYW5ldElkID09PSAnc2F0dXJuJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgdGhpcy5hY3RpdmVDYXJkID0gbnVsbDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2FyZENoYW5nZWQobnVsbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIGlmICghdGhpcy5zZWVuQ29uY2VwdHMuaGFzKHRoaXMucGxhbmV0LmludHJvQ2FyZC5pZCkpIHtcbiAgICAgICAgdGhpcy5zaG93Q29uY2VwdENhcmQodGhpcy5wbGFuZXQuaW50cm9DYXJkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWN0aXZlQ2FyZCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2FyZENoYW5nZWQobnVsbCk7XG4gICAgICB9XG4gICAgICAvLyBTcGF3biBvbmUgZnJpZW5kbHkgc3RhcnRlciBtb29ubGV0IGltbWVkaWF0ZWx5IHNvIHRoZSBzY3JlZW4gZmVlbHMgYWxpdmVcbiAgICAgIHRoaXMuc3Bhd25Nb29ubGV0KGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUoKTtcbiAgfVxuXG4gIGFkdmFuY2VUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICB0aGlzLm1vb25sZXRzID0gW107XG4gICAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgICAgLy8gU3Bhd24gYSBjbGVhciBndWlkZWQgaWNlIG1vb25sZXQgb24gdGhlIHJpZ2h0IHNpZGVcbiAgICAgIHRoaXMuc3Bhd25UdXRvcmlhbE1vb25sZXQoMC43NiwgLTAuMTQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMubW9vbmxldHMgPSBbXTtcbiAgICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgICAvLyBTcGF3biBhIG1vb25sZXQgYW5kIGEgcm9ja3kgZGVicmlzIGhhemFyZCBoZWFkaW5nIHRvIGludGVyY2VwdCBpdFxuICAgICAgdGhpcy5zcGF3blR1dG9yaWFsTW9vbmxldCgtMC43NCwgLTAuMTYpO1xuICAgICAgdGhpcy5zcGF3blR1dG9yaWFsRGVicmlzKC0wLjU2LCAwLjI0LCAtMC4wMiwgLTAuMDgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSA0KSB7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCh0aGlzLnBsYW5ldC5pbnRyb0NhcmQuaWQpO1xuICAgIHRoaXMubW9vbmxldFRpbWVyID0gMC43O1xuICAgIHRoaXMuZGVicmlzVGltZXIgPSAyLjQ7XG4gICAgaWYgKHRoaXMubW9vbmxldHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduTW9vbmxldChmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZVJlcXVlc3RlZCgpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBzaG93Q29uY2VwdENhcmQoY2FyZDogQ29uY2VwdENhcmQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNhcmQgPSBjYXJkO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjYXJkLmlkKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkNhcmRDaGFuZ2VkKGNhcmQpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBkaXNtaXNzQ2FyZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlQ2FyZCA9IG51bGw7XG4gICAgdGhpcy5jYWxsYmFja3Mub25DYXJkQ2hhbmdlZChudWxsKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgdG9nZ2xlVGltZUxhcHNlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudGltZUxhcHNlID0gIXRoaXMudGltZUxhcHNlO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gICAgcmV0dXJuIHRoaXMudGltZUxhcHNlO1xuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wbGFuZXRDb21wbGV0ZSkgcmV0dXJuIHRoaXMucGF1c2VkO1xuICAgIHRoaXMucGF1c2VkID0gIXRoaXMucGF1c2VkO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkO1xuICB9XG5cbiAgdHJpZ2dlclNoZXBoZXJkUHVsc2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5hY3RpdmVDYXJkIHx8IHRoaXMucGxhbmV0Q29tcGxldGUpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2hlcGhlcmRDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2hlcGhlcmRDb29sZG93biA9IFNIRVBIRVJEX0NPT0xET1dOO1xuICAgIHRoaXMuYXVkaW8ucGxheVNoZXBoZXJkUHVsc2UoKTtcblxuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgcmFkaXVzOiAwLjI0LFxuICAgICAgbWF4UmFkaXVzOiAwLjkyLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICBjb2xvcjogJyM3YmY1ZmYnLFxuICAgICAgbGluZVdpZHRoOiA0XG4gICAgfSk7XG5cbiAgICBsZXQgYWZmZWN0ZWQgPSAwO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vb25sZXRzKSB7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChtLngsIG0ueSk7XG4gICAgICBpZiAoIW0uY2FwdHVyZWQgJiYgZCA8IDAuODgpIHtcbiAgICAgICAgbS5jYXB0dXJlZCA9IHRydWU7XG4gICAgICAgIGFmZmVjdGVkKys7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgZGViIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkZWIueCwgZGViLnkpO1xuICAgICAgaWYgKCFkZWIuZGVmbGVjdGVkICYmIGQgPCAwLjgyKSB7XG4gICAgICAgIHRoaXMuZGVmbGVjdERlYnJpc0VudGl0eShkZWIsIHRydWUpO1xuICAgICAgICBhZmZlY3RlZCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnJpbmdNYXNzID4gR09MREVOX01BWCkge1xuICAgICAgdGhpcy5yaW5nTWFzcyA9IE1hdGgubWF4KDYyLCB0aGlzLnJpbmdNYXNzIC0gMTQpO1xuICAgICAgdGhpcy5hZGRGbG9hdGluZ0xhYmVsKDAsIC0wLjM1LCAnUmluZyBTdGFiaWxpemVkIScsICcjZmZkOThhJyk7XG4gICAgfSBlbHNlIGlmIChhZmZlY3RlZCA+IDApIHtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdMYWJlbCgwLCAtMC4zNSwgJ1NoZXBoZXJkIFB1bHNlIScsICcjN2JmNWZmJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdMYWJlbCgwLCAtMC4zNSwgJ0hhcm1vbmljIFdhdmUnLCAnIzliZWVmZicpO1xuICAgIH1cblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uSHVkVXBkYXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKiogSGFuZGxlIGNsaWNrL3RhcCBpbiBub3JtYWxpemVkIHdvcmxkIGNvb3JkaW5hdGVzICovXG4gIGhhbmRsZVBvaW50ZXJEb3duKHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB7IGhpdDogJ21vb25sZXQnIHwgJ2RlYnJpcycgfCAnbm9uZSc7IGlkPzogbnVtYmVyIH0ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMuYWN0aXZlQ2FyZCB8fCB0aGlzLnBsYW5ldENvbXBsZXRlKSB7XG4gICAgICByZXR1cm4geyBoaXQ6ICdub25lJyB9O1xuICAgIH1cblxuICAgIC8vIER1cmluZyB0dXRvcmlhbCBzdGVwIDEgb3IgNCwgdGFwcGluZyBjYW52YXMgZG9lcyBub3QgYWNjaWRlbnRhbGx5IG1pc2ZpcmVcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHtcbiAgICAgIHJldHVybiB7IGhpdDogJ25vbmUnIH07XG4gICAgfVxuXG4gICAgLy8gMS4gQ2hlY2sgU3BhY2UgRGVicmlzIGZpcnN0IGlmIGNsb3NlIChwcm90ZWN0aW5nIG1vb25sZXRzIGZlZWxzIGNyaXNwKVxuICAgIGxldCBjbG9zZXN0RGVicmlzOiBTcGFjZURlYnJpcyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBjbG9zZXN0RGVicmlzRGlzdCA9IDAuMTQ7XG4gICAgZm9yIChjb25zdCBkZWIgb2YgdGhpcy5kZWJyaXMpIHtcbiAgICAgIGlmIChkZWIuZGVmbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGRlYi54IC0gd3gsIGRlYi55IC0gd3kpO1xuICAgICAgaWYgKGQgPCBjbG9zZXN0RGVicmlzRGlzdCkge1xuICAgICAgICBjbG9zZXN0RGVicmlzRGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3REZWJyaXMgPSBkZWI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgSWNlIE1vb25sZXRzXG4gICAgbGV0IGNsb3Nlc3RNb29ubGV0OiBJY2VNb29ubGV0IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGNsb3Nlc3RNb29ubGV0RGlzdCA9IDAuMTU7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbmxldHMpIHtcbiAgICAgIGlmIChtLmNhcHR1cmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG0ueCAtIHd4LCBtLnkgLSB3eSk7XG4gICAgICBpZiAoZCA8IGNsb3Nlc3RNb29ubGV0RGlzdCkge1xuICAgICAgICBjbG9zZXN0TW9vbmxldERpc3QgPSBkO1xuICAgICAgICBjbG9zZXN0TW9vbmxldCA9IG07XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW4gdHV0b3JpYWwgc3RlcCAzLCBwcmlvcml0aXplIGRlYnJpcyB0YXJnZXRcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgJiYgY2xvc2VzdERlYnJpcykge1xuICAgICAgdGhpcy5kZWZsZWN0RGVicmlzRW50aXR5KGNsb3Nlc3REZWJyaXMsIGZhbHNlKTtcbiAgICAgIHJldHVybiB7IGhpdDogJ2RlYnJpcycsIGlkOiBjbG9zZXN0RGVicmlzLmlkIH07XG4gICAgfVxuXG4gICAgaWYgKGNsb3Nlc3REZWJyaXMgJiYgKCFjbG9zZXN0TW9vbmxldCB8fCBjbG9zZXN0RGVicmlzRGlzdCA8PSBjbG9zZXN0TW9vbmxldERpc3QgKyAwLjAyKSkge1xuICAgICAgdGhpcy5kZWZsZWN0RGVicmlzRW50aXR5KGNsb3Nlc3REZWJyaXMsIGZhbHNlKTtcbiAgICAgIHJldHVybiB7IGhpdDogJ2RlYnJpcycsIGlkOiBjbG9zZXN0RGVicmlzLmlkIH07XG4gICAgfVxuXG4gICAgaWYgKGNsb3Nlc3RNb29ubGV0KSB7XG4gICAgICBjbG9zZXN0TW9vbmxldC5jYXB0dXJlZCA9IHRydWU7XG4gICAgICBjbG9zZXN0TW9vbmxldC5kcmFnZ2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ2dlZE1vb25sZXRJZCA9IGNsb3Nlc3RNb29ubGV0LmlkO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhjbG9zZXN0TW9vbmxldC54LCBjbG9zZXN0TW9vbmxldC55LCAnIzhlZjVmZicsIDgpO1xuICAgICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgICB4OiBjbG9zZXN0TW9vbmxldC54LFxuICAgICAgICB5OiBjbG9zZXN0TW9vbmxldC55LFxuICAgICAgICByYWRpdXM6IDAuMDMsXG4gICAgICAgIG1heFJhZGl1czogMC4xNCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4zNSxcbiAgICAgICAgY29sb3I6ICcjOGVmNWZmJyxcbiAgICAgICAgbGluZVdpZHRoOiAyXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHJldHVybiB7IGhpdDogJ21vb25sZXQnLCBpZDogY2xvc2VzdE1vb25sZXQuaWQgfTtcbiAgICB9XG5cbiAgICByZXR1cm4geyBoaXQ6ICdub25lJyB9O1xuICB9XG5cbiAgaGFuZGxlUG9pbnRlck1vdmUod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdnZWRNb29ubGV0SWQgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBtID0gdGhpcy5tb29ubGV0cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSB0aGlzLmRyYWdnZWRNb29ubGV0SWQpO1xuICAgIGlmICghbSkge1xuICAgICAgdGhpcy5kcmFnZ2VkTW9vbmxldElkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gU21vb3RobHkgc3RlZXIgZHJhZ2dlZCBtb29ubGV0IHRvd2FyZCBwb2ludGVyXG4gICAgbS54ICs9ICh3eCAtIG0ueCkgKiAwLjQ1O1xuICAgIG0ueSArPSAod3kgLSBtLnkpICogMC40NTtcbiAgfVxuXG4gIGhhbmRsZVBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnZ2VkTW9vbmxldElkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb29ubGV0cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSB0aGlzLmRyYWdnZWRNb29ubGV0SWQpO1xuICAgICAgaWYgKG0pIG0uZHJhZ2dlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnZ2VkTW9vbmxldElkID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRlZmxlY3REZWJyaXNFbnRpdHkoZGViOiBTcGFjZURlYnJpcywgc2lsZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgZGViLmRlZmxlY3RlZCA9IHRydWU7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGRlYi55LCBkZWIueCk7XG4gICAgZGViLnZ4ID0gTWF0aC5jb3MoYW5nbGUpICogMC45NTtcbiAgICBkZWIudnkgPSBNYXRoLnNpbihhbmdsZSkgKiAwLjk1O1xuICAgIGRlYi5zcGluICo9IDQ7XG4gICAgdGhpcy5kZWZsZWN0c0NvdW50Kys7XG4gICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBNYXRoLmZsb29yKHRoaXMuc2NvcmUpKTtcblxuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEZWJyaXNEZWZsZWN0KCk7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25TcGFya3MoZGViLngsIGRlYi55LCAnI2ZmYmE3NScsIDE0KTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiBkZWIueCxcbiAgICAgIHk6IGRlYi55LFxuICAgICAgcmFkaXVzOiAwLjAzLFxuICAgICAgbWF4UmFkaXVzOiAwLjE2LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuMzgsXG4gICAgICBjb2xvcjogJyNmZmJhNzUnLFxuICAgICAgbGluZVdpZHRoOiAyLjVcbiAgICB9KTtcbiAgICB0aGlzLmFkZEZsb2F0aW5nTGFiZWwoZGViLngsIGRlYi55IC0gMC4wNSwgJ0RlZmxlY3RlZCEgKzM1JywgJyNmZmQyOTQnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMyAmJiBkZWIudHV0b3JpYWxUYXJnZXQpIHtcbiAgICAgIC8vIEFsc28gYXV0by1jYXB0dXJlIHRoZSBzYXZlZCBtb29ubGV0IHNvIHRoZSBwbGF5ZXIgc2VlcyBpdCByZWFjaCB0aGUgcmluZ1xuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbmxldHMpIHtcbiAgICAgICAgbS5jYXB0dXJlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbFN0ZXAoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduVHV0b3JpYWxNb29ubGV0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeCwgeSk7XG4gICAgY29uc3Qgc3BlZWQgPSAwLjA1NTtcbiAgICB0aGlzLm1vb25sZXRzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiAoLXggLyBkaXN0KSAqIHNwZWVkLFxuICAgICAgdnk6ICgteSAvIGRpc3QpICogc3BlZWQsXG4gICAgICByYWRpdXM6IDAuMDQ0LFxuICAgICAgbWFzc0dhaW46IDE1LFxuICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgICAgZHJhZ2dlZDogZmFsc2UsXG4gICAgICBpc0NvbWV0OiB0cnVlLFxuICAgICAgcHVsc2VQaGFzZTogMCxcbiAgICAgIHRyYWlsOiBbXSxcbiAgICAgIHR1dG9yaWFsVGFyZ2V0OiB0cnVlXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVHV0b3JpYWxEZWJyaXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIHZ4OiBudW1iZXIsIHZ5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgcmFkaXVzOiAwLjA0NCxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgc3BpbjogMS40LFxuICAgICAgdmVydGljZXM6IHRoaXMubWFrZURlYnJpc1BvbHlnb24oKSxcbiAgICAgIGRlZmxlY3RlZDogZmFsc2UsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIHR1dG9yaWFsVGFyZ2V0OiB0cnVlXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTW9vbmxldChpc0NvbWV0Rm9yY2VkPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHNwYXduRGlzdCA9IDEuMDI7XG4gICAgY29uc3QgeCA9IE1hdGguY29zKGFuZ2xlKSAqIHNwYXduRGlzdDtcbiAgICBjb25zdCB5ID0gTWF0aC5zaW4oYW5nbGUpICogc3Bhd25EaXN0O1xuXG4gICAgLy8gU2xpZ2h0IHRhbmdlbnRpYWwgb3JiaXRhbCBkcmlmdCBzbyBpdCBhcmNzIHBhc3QgdGhlIFJvY2hlIHpvbmUgdW5sZXNzIGNhcHR1cmVkXG4gICAgY29uc3QgdGFuZ2VudE9mZnNldCA9IChNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xKSAqICgwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUpO1xuICAgIGNvbnN0IGRpckFuZ2xlID0gYW5nbGUgKyBNYXRoLlBJICsgdGFuZ2VudE9mZnNldDtcbiAgICBjb25zdCBpc0NvbWV0ID0gaXNDb21ldEZvcmNlZCA/PyBNYXRoLnJhbmRvbSgpIDwgMC4yNjtcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMucGxhbmV0Lm1vb25sZXRTcGVlZCAqIChpc0NvbWV0ID8gMS4xOCA6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjI1KTtcblxuICAgIHRoaXMubW9vbmxldHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IE1hdGguY29zKGRpckFuZ2xlKSAqIHNwZWVkLFxuICAgICAgdnk6IE1hdGguc2luKGRpckFuZ2xlKSAqIHNwZWVkLFxuICAgICAgcmFkaXVzOiBpc0NvbWV0ID8gMC4wNDIgOiAwLjAzNSxcbiAgICAgIG1hc3NHYWluOiBpc0NvbWV0ID8gMjAgOiAxMyxcbiAgICAgIGNhcHR1cmVkOiBmYWxzZSxcbiAgICAgIGRyYWdnZWQ6IGZhbHNlLFxuICAgICAgaXNDb21ldCxcbiAgICAgIHB1bHNlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHRyYWlsOiBbXVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRlYnJpcygpOiB2b2lkIHtcbiAgICAvLyBPY2Nhc2lvbmFsbHkgYWltIGFjcm9zcyBhbiBleGlzdGluZyBtb29ubGV0J3MgcGF0aCB0byBjcmVhdGUgZnVuIGludGVyY2VwdGlvbiBtb21lbnRzXG4gICAgbGV0IHg6IG51bWJlcjtcbiAgICBsZXQgeTogbnVtYmVyO1xuICAgIGxldCB2eDogbnVtYmVyO1xuICAgIGxldCB2eTogbnVtYmVyO1xuXG4gICAgY29uc3QgdGFyZ2V0TW9vbmxldCA9IHRoaXMubW9vbmxldHMuZmluZCgobSkgPT4gIW0uY2FwdHVyZWQgJiYgTWF0aC5oeXBvdChtLngsIG0ueSkgPiAwLjU1KTtcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMucGxhbmV0LmRlYnJpc1NwZWVkICogKDAuODggKyBNYXRoLnJhbmRvbSgpICogMC4yNSk7XG5cbiAgICBpZiAodGFyZ2V0TW9vbmxldCAmJiBNYXRoLnJhbmRvbSgpIDwgMC42KSB7XG4gICAgICBjb25zdCBtQW5nbGUgPSBNYXRoLmF0YW4yKHRhcmdldE1vb25sZXQueSwgdGFyZ2V0TW9vbmxldC54KTtcbiAgICAgIGNvbnN0IHNpZGUgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xO1xuICAgICAgY29uc3Qgc3Bhd25BbmdsZSA9IG1BbmdsZSArIHNpZGUgKiAoMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNCk7XG4gICAgICB4ID0gTWF0aC5jb3Moc3Bhd25BbmdsZSkgKiAxLjA0O1xuICAgICAgeSA9IE1hdGguc2luKHNwYXduQW5nbGUpICogMS4wNDtcbiAgICAgIC8vIEFpbSB0b3dhcmQgYSBwb2ludCBhaGVhZCBvZiB0aGUgbW9vbmxldFxuICAgICAgY29uc3QgYWltWCA9IHRhcmdldE1vb25sZXQueCArIHRhcmdldE1vb25sZXQudnggKiAxLjM7XG4gICAgICBjb25zdCBhaW1ZID0gdGFyZ2V0TW9vbmxldC55ICsgdGFyZ2V0TW9vbmxldC52eSAqIDEuMztcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGFpbVggLSB4LCBhaW1ZIC0geSkgfHwgMTtcbiAgICAgIHZ4ID0gKChhaW1YIC0geCkgLyBkKSAqIHNwZWVkO1xuICAgICAgdnkgPSAoKGFpbVkgLSB5KSAvIGQpICogc3BlZWQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgeCA9IE1hdGguY29zKGFuZ2xlKSAqIDEuMDU7XG4gICAgICB5ID0gTWF0aC5zaW4oYW5nbGUpICogMS4wNTtcbiAgICAgIGNvbnN0IGFpbUFuZ2xlID0gYW5nbGUgKyBNYXRoLlBJICsgKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTEpICogKDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSk7XG4gICAgICB2eCA9IE1hdGguY29zKGFpbUFuZ2xlKSAqIHNwZWVkO1xuICAgICAgdnkgPSBNYXRoLnNpbihhaW1BbmdsZSkgKiBzcGVlZDtcbiAgICB9XG5cbiAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgcmFkaXVzOiAwLjAzNiArIE1hdGgucmFuZG9tKCkgKiAwLjAxLFxuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHNwaW46IChNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxKSAqICgxLjEgKyBNYXRoLnJhbmRvbSgpICogMS41KSxcbiAgICAgIHZlcnRpY2VzOiB0aGlzLm1ha2VEZWJyaXNQb2x5Z29uKCksXG4gICAgICBkZWZsZWN0ZWQ6IGZhbHNlLFxuICAgICAgYWxwaGE6IDFcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZURlYnJpc1BvbHlnb24oKTogQXJyYXk8eyBhOiBudW1iZXI7IHI6IG51bWJlciB9PiB7XG4gICAgY29uc3QgdmVydHM6IEFycmF5PHsgYTogbnVtYmVyOyByOiBudW1iZXIgfT4gPSBbXTtcbiAgICBjb25zdCBjb3VudCA9IDc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB2ZXJ0cy5wdXNoKHtcbiAgICAgICAgYTogKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgcjogMC43MiArIE1hdGgucmFuZG9tKCkgKiAwLjM2XG4gICAgICB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHZlcnRzO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHMgPSAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjg7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogcyxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogcyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZEZsb2F0aW5nTGFiZWwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubGFiZWxzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4xNVxuICAgIH0pO1xuICB9XG5cbiAgLyoqIEZpeGVkLXN0ZXAgdXBkYXRlIChzYWZlIGZvciBib3RoIHJlYWwtdGltZSByQUYgYW5kIGRldGVybWluaXN0aWMgc2ltKCkpICovXG4gIHVwZGF0ZShyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIEFsd2F5cyBhbmltYXRlIGdlbnRsZSBtYWduZXRpYyByYWluICYgYW1iaWVudCBzcGFya2xlcyAoaW5jbHVkaW5nIG9uIHRpdGxlIHNjcmVlbilcbiAgICBjb25zdCByYWluU3BlZWRTY2FsZSA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCAmJiAhdGhpcy5hY3RpdmVDYXJkICYmICF0aGlzLnBsYW5ldENvbXBsZXRlXG4gICAgICAgID8gKHRoaXMudGltZUxhcHNlID8gMi4yIDogMS4wKSAqICgxICsgdGhpcy5zdXJnZUludGVuc2l0eSAqIDAuNylcbiAgICAgICAgOiAwLjU1O1xuXG4gICAgZm9yIChjb25zdCBycCBvZiB0aGlzLnJhaW5QYXJ0aWNsZXMpIHtcbiAgICAgIHJwLnQgKz0gcnAuc3BlZWQgKiByYWluU3BlZWRTY2FsZSAqIGR0O1xuICAgICAgaWYgKHJwLnQgPj0gMSkge1xuICAgICAgICBycC50IC09IDE7XG4gICAgICAgIHJwLmFyY0luZGV4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNik7XG4gICAgICAgIHJwLm5vcnRoUG9sZSA9IE1hdGgucmFuZG9tKCkgPCAwLjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHZpc3VhbCBzcGFya3MsIHNob2Nrd2F2ZXMsIGFuZCBmbG9hdGluZyBsYWJlbHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk2O1xuICAgICAgcy52eSAqPSAwLjk2O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5saWZlICs9IGR0O1xuICAgICAgY29uc3QgcCA9IHN3LmxpZmUgLyBzdy5tYXhMaWZlO1xuICAgICAgc3cucmFkaXVzID0gc3cubWF4UmFkaXVzICogKDEgLSBNYXRoLnBvdygxIC0gcCwgMi4yKSk7XG4gICAgICBpZiAoc3cubGlmZSA+PSBzdy5tYXhMaWZlKSB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYWJlbHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGxiID0gdGhpcy5sYWJlbHNbaV07XG4gICAgICBsYi5saWZlICs9IGR0O1xuICAgICAgbGIueSAtPSAwLjA4ICogZHQ7XG4gICAgICBpZiAobGIubGlmZSA+PSBsYi5tYXhMaWZlKSB0aGlzLmxhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5hY3RpdmVDYXJkIHx8IHRoaXMucGxhbmV0Q29tcGxldGUpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzaW1TY2FsZSA9IHRoaXMudGltZUxhcHNlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwID8gMi41IDogMS4wO1xuICAgIGNvbnN0IHNkdCA9IGR0ICogc2ltU2NhbGU7XG5cbiAgICAvLyBTaGVwaGVyZCBwdWxzZSBjb29sZG93blxuICAgIGlmICh0aGlzLnNoZXBoZXJkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnNoZXBoZXJkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNoZXBoZXJkQ29vbGRvd24gLSBzZHQpO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIG1hZ25ldGljIHN0b3JtIHN1cmdlcyAoVXJhbnVzIC8gTmVwdHVuZSlcbiAgICBpZiAodGhpcy5wbGFuZXQubWFnbmV0aWNTdXJnZVBlcmlvZCA+IDAgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIGNvbnN0IHBoYXNlID0gKHRoaXMuZWxhcHNlZFRpbWUgJSB0aGlzLnBsYW5ldC5tYWduZXRpY1N1cmdlUGVyaW9kKSAvIHRoaXMucGxhbmV0Lm1hZ25ldGljU3VyZ2VQZXJpb2Q7XG4gICAgICB0aGlzLnN1cmdlSW50ZW5zaXR5ID0gcGhhc2UgPiAwLjcyID8gTWF0aC5zaW4oKChwaGFzZSAtIDAuNzIpIC8gMC4yOCkgKiBNYXRoLlBJKSA6IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VyZ2VJbnRlbnNpdHkgPSAwO1xuICAgIH1cblxuICAgIC8vIFJpbmcgTWFzcyBlcm9zaW9uIHZpYSBNYWduZXRpYyBSaW5nIFJhaW5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIGNvbnN0IHN1cmdlTXVsdCA9IDEgKyB0aGlzLnN1cmdlSW50ZW5zaXR5ICogMC44O1xuICAgICAgY29uc3Qgb3ZlcmxvYWRFeHRyYSA9IHRoaXMucmluZ01hc3MgPiBHT0xERU5fTUFYID8gMS40NSA6IDEuMDtcbiAgICAgIGNvbnN0IGVyb3Npb24gPSB0aGlzLnBsYW5ldC5iYXNlRXJvc2lvblBlclNlYyAqIHN1cmdlTXVsdCAqIG92ZXJsb2FkRXh0cmEgKiBzZHQ7XG4gICAgICB0aGlzLnJpbmdNYXNzID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLnJpbmdNYXNzIC0gZXJvc2lvbikpO1xuXG4gICAgICAvLyBMaWZlc3BhbiBDbG9jayBwcm9ncmVzc2lvbiB3aGVuIGJhbGFuY2VkIGluIEdvbGRlbiBXaW5kb3chXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5nZXRCYWxhbmNlWm9uZSgpO1xuICAgICAgaWYgKHpvbmUgPT09ICdnb2xkZW4nKSB7XG4gICAgICAgIHRoaXMubGlmZXNwYW5NeXIgPSBNYXRoLm1pbih0aGlzLnBsYW5ldC5nb2FsTXlyLCB0aGlzLmxpZmVzcGFuTXlyICsgdGhpcy5wbGFuZXQubXlyUGVyU2VjR29sZGVuICogc2R0KTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMiAqIHNkdDtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG4gICAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICdlcm9kaW5nJyAmJiB0aGlzLnJpbmdNYXNzIDwgMjQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TG93V2FybmluZygpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayB3aW4gY29uZGl0aW9uIChwbGFuZXQgR29sZGVuIFdpbmRvdyBzdXN0YWluZWQhKVxuICAgICAgaWYgKHRoaXMubGlmZXNwYW5NeXIgPj0gdGhpcy5wbGFuZXQuZ29hbE15cikge1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudFBsYW5ldCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGxvc3MgY29uZGl0aW9uIChyaW5nIGNvbXBsZXRlbHkgZGlzc29sdmVkIGludG8gcmluZyByYWluKVxuICAgICAgaWYgKHRoaXMucmluZ01hc3MgPD0gMC4xKSB7XG4gICAgICAgIHRoaXMucmluZ01hc3MgPSAwO1xuICAgICAgICB0aGlzLmxpdmVzID0gMDtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBNYXRoLmZsb29yKHRoaXMuc2NvcmUpKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TYXZlUmVxdWVzdGVkKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR2FtZU92ZXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBTcGF3bmluZyBtb29ubGV0cyBhbmQgZGVicmlzXG4gICAgICB0aGlzLm1vb25sZXRUaW1lciAtPSBzZHQ7XG4gICAgICBpZiAodGhpcy5tb29ubGV0VGltZXIgPD0gMCAmJiB0aGlzLm1vb25sZXRzLmxlbmd0aCA8IDUpIHtcbiAgICAgICAgdGhpcy5zcGF3bk1vb25sZXQoKTtcbiAgICAgICAgdGhpcy5tb29ubGV0VGltZXIgPSB0aGlzLnBsYW5ldC5tb29ubGV0SW50ZXJ2YWwgKiAoMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kZWJyaXNUaW1lciAtPSBzZHQ7XG4gICAgICBpZiAodGhpcy5kZWJyaXNUaW1lciA8PSAwICYmIHRoaXMuZGVicmlzLmxlbmd0aCA8IDQpIHtcbiAgICAgICAgdGhpcy5zcGF3bkRlYnJpcygpO1xuICAgICAgICB0aGlzLmRlYnJpc1RpbWVyID0gdGhpcy5wbGFuZXQuZGVicmlzSW50ZXJ2YWwgKiAoMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIHR1dG9yaWFsIGVyb3Npb24gc28gcGxheWVyIHNlZXMgdGhlIG1ldGVyIG1vdmUgd2l0aG91dCBsb3NpbmdcbiAgICAgIHRoaXMucmluZ01hc3MgPSBNYXRoLm1heCgzOCwgdGhpcy5yaW5nTWFzcyAtIDAuNiAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgSWNlIE1vb25sZXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW9vbmxldHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vb25sZXRzW2ldO1xuICAgICAgbS5wdWxzZVBoYXNlICs9IGR0ICogNC4yO1xuXG4gICAgICBpZiAobS5jYXB0dXJlZCAmJiAhbS5kcmFnZ2VkKSB7XG4gICAgICAgIC8vIFB1bGwgc21vb3RobHkgdG93YXJkIHRoZSByaW5nIFJvY2hlIGNhcHR1cmUgem9uZVxuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChtLngsIG0ueSkgfHwgMC4wMDE7XG4gICAgICAgIGNvbnN0IHB1bGxTcGVlZCA9IDAuNzI7XG4gICAgICAgIG0udnggPSAoLW0ueCAvIGRpc3QpICogcHVsbFNwZWVkO1xuICAgICAgICBtLnZ5ID0gKC1tLnkgLyBkaXN0KSAqIHB1bGxTcGVlZDtcbiAgICAgIH1cblxuICAgICAgaWYgKCFtLmRyYWdnZWQpIHtcbiAgICAgICAgbS54ICs9IG0udnggKiBzZHQ7XG4gICAgICAgIG0ueSArPSBtLnZ5ICogc2R0O1xuICAgICAgfVxuXG4gICAgICAvLyBSZWNvcmQgbHVtaW5vdXMgdHJhaWxcbiAgICAgIG0udHJhaWwucHVzaCh7IHg6IG0ueCwgeTogbS55IH0pO1xuICAgICAgaWYgKG0udHJhaWwubGVuZ3RoID4gMTQpIG0udHJhaWwuc2hpZnQoKTtcblxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QobS54LCBtLnkpO1xuXG4gICAgICAvLyBSZWFjaGVkIHRoZSByaW5nIFJvY2hlIHpvbmUhXG4gICAgICBpZiAoZGlzdCA8PSAwLjQ0ICYmIChtLmNhcHR1cmVkIHx8IGRpc3QgPD0gMC4zNikpIHtcbiAgICAgICAgdGhpcy5hYnNvcmJNb29ubGV0KG0pO1xuICAgICAgICB0aGlzLm1vb25sZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIERyaWZ0ZWQgb2ZmIHNjcmVlblxuICAgICAgaWYgKGRpc3QgPiAxLjM1KSB7XG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiBtLnR1dG9yaWFsVGFyZ2V0KSB7XG4gICAgICAgICAgLy8gUmVzcGF3biB0dXRvcmlhbCBtb29ubGV0IGlmIGl0IGRyaWZ0ZWQgYXdheVxuICAgICAgICAgIG0ueCA9IDAuNzg7XG4gICAgICAgICAgbS55ID0gLTAuMTI7XG4gICAgICAgICAgbS50cmFpbCA9IFtdO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubW9vbmxldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFNwYWNlIERlYnJpc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZGViID0gdGhpcy5kZWJyaXNbaV07XG4gICAgICBkZWIueCArPSBkZWIudnggKiBzZHQ7XG4gICAgICBkZWIueSArPSBkZWIudnkgKiBzZHQ7XG4gICAgICBkZWIuYW5nbGUgKz0gZGViLnNwaW4gKiBzZHQ7XG5cbiAgICAgIGlmIChkZWIuZGVmbGVjdGVkKSB7XG4gICAgICAgIGRlYi5hbHBoYSA9IE1hdGgubWF4KDAsIGRlYi5hbHBoYSAtIGR0ICogMi4yKTtcbiAgICAgICAgaWYgKGRlYi5hbHBoYSA8PSAwLjAyKSB7XG4gICAgICAgICAgdGhpcy5kZWJyaXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjb2xsaXNpb24gd2l0aCB1bi1jYXB0dXJlZCBvciBjYXB0dXJlZCBpY2UgbW9vbmxldHNcbiAgICAgIGxldCBzaGF0dGVyZWQgPSBmYWxzZTtcbiAgICAgIGZvciAobGV0IGogPSB0aGlzLm1vb25sZXRzLmxlbmd0aCAtIDE7IGogPj0gMDsgai0tKSB7XG4gICAgICAgIGNvbnN0IG0gPSB0aGlzLm1vb25sZXRzW2pdO1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChtLnggLSBkZWIueCwgbS55IC0gZGViLnkpO1xuICAgICAgICBpZiAoZCA8IG0ucmFkaXVzICsgZGViLnJhZGl1cyAqIDAuOTUpIHtcbiAgICAgICAgICAvLyBEZWJyaXMgc2hhdHRlcnMgdGhlIGljZSBtb29ubGV0IVxuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MobS54LCBtLnksICcjZmY4NTcwJywgMTYpO1xuICAgICAgICAgIHRoaXMuYWRkRmxvYXRpbmdMYWJlbChtLngsIG0ueSAtIDAuMDQsICdNb29ubGV0IFNoYXR0ZXJlZCEnLCAnI2ZmOTU4MCcpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNoYXR0ZXIoKTtcbiAgICAgICAgICB0aGlzLnN0cmVhayA9IDA7XG5cbiAgICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgJiYgZGViLnR1dG9yaWFsVGFyZ2V0KSB7XG4gICAgICAgICAgICAvLyBSZXNldCBzdGVwIDMga2luZGx5IHNvIHRoZSBzdHVkZW50IGdldHMgdG8gZGVmbGVjdCBpdCFcbiAgICAgICAgICAgIHRoaXMubW9vbmxldHMgPSBbXTtcbiAgICAgICAgICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgICAgICAgICB0aGlzLnNwYXduVHV0b3JpYWxNb29ubGV0KC0wLjc0LCAtMC4xNik7XG4gICAgICAgICAgICB0aGlzLnNwYXduVHV0b3JpYWxEZWJyaXMoLTAuNTYsIDAuMjQsIC0wLjAyLCAtMC4wOCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5tb29ubGV0cy5zcGxpY2UoaiwgMSk7XG4gICAgICAgICAgc2hhdHRlcmVkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2hhdHRlcmVkKSB7XG4gICAgICAgIGRlYi5kZWZsZWN0ZWQgPSB0cnVlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZGViLngsIGRlYi55KTtcbiAgICAgIC8vIElmIGRlYnJpcyBoaXRzIGlubmVyIHJpbmcgZGlyZWN0bHksIGtub2NrIG9mZiBhIGxpdHRsZSBtYXNzXG4gICAgICBpZiAoZGlzdCA8IDAuMzQpIHtcbiAgICAgICAgdGhpcy5yaW5nTWFzcyA9IE1hdGgubWF4KDAsIHRoaXMucmluZ01hc3MgLSA2KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhkZWIueCwgZGViLnksICcjZmY4NTcwJywgMTIpO1xuICAgICAgICB0aGlzLmFkZEZsb2F0aW5nTGFiZWwoZGViLngsIGRlYi55IC0gMC4wNSwgJy02JSBSaW5nIEltcGFjdCcsICcjZmY5NTgwJyk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNoYXR0ZXIoKTtcbiAgICAgICAgdGhpcy5kZWJyaXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGRpc3QgPiAxLjM4KSB7XG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMyAmJiBkZWIudHV0b3JpYWxUYXJnZXQpIHtcbiAgICAgICAgICBkZWIueCA9IC0wLjU2O1xuICAgICAgICAgIGRlYi55ID0gMC4yNDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmRlYnJpcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFic29yYk1vb25sZXQobTogSWNlTW9vbmxldCk6IHZvaWQge1xuICAgIHRoaXMucmluZ01hc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMucmluZ01hc3MgKyBtLm1hc3NHYWluKTtcbiAgICB0aGlzLmNhcHR1cmVzQ291bnQrKztcbiAgICB0aGlzLnN0cmVhaysrO1xuICAgIGNvbnN0IGJvbnVzID0gKG0uaXNDb21ldCA/IDEyMCA6IDc1KSArIE1hdGgubWluKHRoaXMuc3RyZWFrLCA2KSAqIDE1O1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlDYXB0dXJlQ2hpbWUobS5pc0NvbWV0KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKG0ueCwgbS55LCBtLmlzQ29tZXQgPyAnI2ZmZTI4ZicgOiAnIzhlZjVmZicsIG0uaXNDb21ldCA/IDIwIDogMTQpO1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IG0ueCxcbiAgICAgIHk6IG0ueSxcbiAgICAgIHJhZGl1czogMC4wNCxcbiAgICAgIG1heFJhZGl1czogMC4yMixcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjUsXG4gICAgICBjb2xvcjogbS5pc0NvbWV0ID8gJyNmZmUyOGYnIDogJyM4ZWY1ZmYnLFxuICAgICAgbGluZVdpZHRoOiAyLjVcbiAgICB9KTtcbiAgICB0aGlzLmFkZEZsb2F0aW5nTGFiZWwoXG4gICAgICBtLngsXG4gICAgICBtLnkgLSAwLjA1LFxuICAgICAgYCske20ubWFzc0dhaW59JSBJY2UgICske2JvbnVzfWAsXG4gICAgICBtLmlzQ29tZXQgPyAnI2ZmZTI4ZicgOiAnIzhlZjVmZidcbiAgICApO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmIG0udHV0b3JpYWxUYXJnZXQpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsU3RlcCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgUm9jaGUgTGltaXQgY29uY2VwdCBjYXJkIG9uY2UgYWZ0ZXIgM3JkIGNhcHR1cmUgb24gU2F0dXJuXG4gICAgaWYgKFxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiZcbiAgICAgIHRoaXMuY2FwdHVyZXNDb3VudCA9PT0gMyAmJlxuICAgICAgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhDT05DRVBUX1JPQ0hFX0xJTUlULmlkKVxuICAgICkge1xuICAgICAgdGhpcy5zaG93Q29uY2VwdENhcmQoQ09OQ0VQVF9ST0NIRV9MSU1JVCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRQbGFuZXQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGFuZXRDb21wbGV0ZSA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSA1MDA7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG4gICAgdGhpcy5hdWRpby5wbGF5UGxhbmV0Q29tcGxldGUoKTtcblxuICAgIGlmICghdGhpcy5jb21wbGV0ZWRQbGFuZXRzLmluY2x1ZGVzKHRoaXMucGxhbmV0SWQpKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZFBsYW5ldHMucHVzaCh0aGlzLnBsYW5ldElkKTtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0SWR4ID0gUExBTkVUX09SREVSLmluZGV4T2YodGhpcy5wbGFuZXRJZCkgKyAxO1xuICAgIGlmIChuZXh0SWR4IDwgUExBTkVUX09SREVSLmxlbmd0aCkge1xuICAgICAgY29uc3QgbmV4dElkID0gUExBTkVUX09SREVSW25leHRJZHhdO1xuICAgICAgaWYgKCF0aGlzLnVubG9ja2VkUGxhbmV0cy5pbmNsdWRlcyhuZXh0SWQpKSB7XG4gICAgICAgIHRoaXMudW5sb2NrZWRQbGFuZXRzLnB1c2gobmV4dElkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVSZXF1ZXN0ZWQoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBsYW5ldENvbXBsZXRlKHRoaXMucGxhbmV0KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgZ2V0TmV4dFBsYW5ldElkKCk6IFBsYW5ldElkIHwgbnVsbCB7XG4gICAgY29uc3QgaWR4ID0gUExBTkVUX09SREVSLmluZGV4T2YodGhpcy5wbGFuZXRJZCk7XG4gICAgcmV0dXJuIGlkeCA+PSAwICYmIGlkeCArIDEgPCBQTEFORVRfT1JERVIubGVuZ3RoID8gUExBTkVUX09SREVSW2lkeCArIDFdIDogbnVsbDtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBwbGF5ZXI6IHsgeDogTnVtYmVyKHRoaXMucmV0aWNsZS54LnRvRml4ZWQoMykpLCB5OiBOdW1iZXIodGhpcy5yZXRpY2xlLnkudG9GaXhlZCgzKSkgfSxcbiAgICAgIHBsYW5ldDogdGhpcy5wbGFuZXRJZCxcbiAgICAgIHJpbmdNYXNzOiBOdW1iZXIodGhpcy5yaW5nTWFzcy50b0ZpeGVkKDEpKSxcbiAgICAgIGJhbGFuY2Vab25lOiB0aGlzLmdldEJhbGFuY2Vab25lKCksXG4gICAgICBsaWZlc3Bhbk15cjogTnVtYmVyKHRoaXMubGlmZXNwYW5NeXIudG9GaXhlZCgxKSksXG4gICAgICBnb2FsTXlyOiB0aGlzLnBsYW5ldC5nb2FsTXlyLFxuICAgICAgdGltZUxhcHNlOiB0aGlzLnRpbWVMYXBzZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYWN0aXZlQ2FyZElkOiB0aGlzLmFjdGl2ZUNhcmQ/LmlkID8/IG51bGwsXG4gICAgICBwbGFuZXRDb21wbGV0ZTogdGhpcy5wbGFuZXRDb21wbGV0ZSxcbiAgICAgIHVubG9ja2VkUGxhbmV0czogWy4uLnRoaXMudW5sb2NrZWRQbGFuZXRzXSxcbiAgICAgIGNvbXBsZXRlZFBsYW5ldHM6IFsuLi50aGlzLmNvbXBsZXRlZFBsYW5ldHNdLFxuICAgICAgbW9vbmxldHNDb3VudDogdGhpcy5tb29ubGV0cy5sZW5ndGgsXG4gICAgICBkZWJyaXNDb3VudDogdGhpcy5kZWJyaXMubGVuZ3RoLFxuICAgICAgc2hlcGhlcmRSZWFkeTogTnVtYmVyKHRoaXMuZ2V0U2hlcGhlcmRSZWFkeVJhdGlvKCkudG9GaXhlZCgyKSlcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENocm9ub2xvZ2lzdEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBQTEFORVRfT1JERVIsIFBMQU5FVFMgfSBmcm9tICcuL3BsYW5ldHMnO1xuaW1wb3J0IHsgQ29zbWljUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IFJpbmdTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IENvbmNlcHRDYXJkLCBQbGFuZXRDb25maWcsIFBsYW5ldElkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFBsYW5ldHM6IFsnc2F0dXJuJ10sXG4gIGNvbXBsZXRlZFBsYW5ldHM6IFtdLFxuICBiZXN0U2NvcmU6IDAsXG4gIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gIHNlZW5Db25jZXB0czogW11cbn07XG5cbmNvbnN0IGlzVG91Y2hEZXZpY2UgPSAoKSA9PlxuICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG5cbmNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgaHVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuY29uc3QgdGl0bGVDb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IHBsYW5ldFRhYnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuZXQtdGFicycpIGFzIEhUTUxEaXZFbGVtZW50O1xuY29uc3QgcGxhbmV0U3VidGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuZXQtc3VidGl0bGUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5jb25zdCBjbG9ja1ZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stdmFsdWUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5jb25zdCBjbG9ja0ZpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbG9jay1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCBzcGVjUmFpbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtcmFpbicpIGFzIEhUTUxTcGFuRWxlbWVudDtcbmNvbnN0IGh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG5jb25zdCBidG5UaW1lTGFwc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpbWVsYXBzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuQ2hhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNoYXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgZnVsY3J1bVN0YXR1c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1bGNydW0tc3RhdHVzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuY29uc3QgZnVsY3J1bU5lZWRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1bGNydW0tbmVlZGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCBidG5TaGVwaGVyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hlcGhlcmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IHNoZXBoZXJkRmlsbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoZXBoZXJkLWZpbGwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbmNvbnN0IHNoZXBoZXJkU3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hlcGhlcmQtc3ViJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG5jb25zdCB0dXRvcmlhbFdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtd3JhcCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuY29uc3QgdHV0b3JpYWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYWRnZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbmNvbnN0IHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCB0dXRvcmlhbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtaGludCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbmNvbnN0IGJ0blR1dG9yaWFsTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuU2tpcFR1dG9yaWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbmNvbnN0IGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuY29uc3QgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG5jb25zdCBjb25jZXB0VGVybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRlcm0nKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGNvbmNlcHRUZXJtRGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGVybS1kZWYnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5jb25zdCBjb25jZXB0U3RhdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN0YXQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbmNvbnN0IGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBvYnNlcnZhdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29ic2VydmF0b3J5LW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5jb25zdCBvYnNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYnMtYmFkZ2UnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5jb25zdCBvYnNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYnMtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG5jb25zdCBvYnNTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29icy1zdW1tYXJ5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG5jb25zdCBvYnNDaGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYnMtY2hhcnQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbmNvbnN0IGJ0bk9ic1NlY29uZGFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb2JzLXNlY29uZGFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuT2JzUHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb2JzLXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgZ2FtZW92ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuY29uc3QgZ2FtZW92ZXJCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLWJvZHknKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudDtcbmNvbnN0IGdhbWVvdmVyU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItc3RhdHMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbmNvbnN0IGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBhdWRpbyA9IG5ldyBDaHJvbm9sb2dpc3RBdWRpbygpO1xuY29uc3QgcmVuZGVyZXIgPSBuZXcgQ29zbWljUmVuZGVyZXIoY2FudmFzKTtcblxubGV0IG9ic2VydmF0b3J5T3BlbkZyb21DaGFydEJ0biA9IGZhbHNlO1xuXG5jb25zdCBzaW0gPSBuZXcgUmluZ1NpbXVsYXRpb24oYXVkaW8sIHtcbiAgb25IdWRVcGRhdGU6ICgpID0+IHVwZGF0ZUh1ZCgpLFxuICBvbkNhcmRDaGFuZ2VkOiAoY2FyZCkgPT4gcmVuZGVyQ29uY2VwdENhcmQoY2FyZCksXG4gIG9uUGxhbmV0Q29tcGxldGU6IChwbGFuZXQpID0+IHNob3dPYnNlcnZhdG9yeU1vZGFsKHRydWUsIHBsYW5ldCksXG4gIG9uR2FtZU92ZXI6ICgpID0+IHNob3dHYW1lT3ZlcigpLFxuICBvblNhdmVSZXF1ZXN0ZWQ6ICgpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnY2hyb25vbG9naXN0X3NhdmUnLCBzaW0uYnVpbGRTYXZlRGF0YSgpKTtcbiAgfVxufSk7XG5cbi8vIERldmljZS1hd2FyZSBjb250cm9sIGhpbnQgb24gdGl0bGUgc2NyZWVuXG50aXRsZUNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9IGlzVG91Y2hEZXZpY2UoKVxuICA/ICdUYXAgZ2xvd2luZyBpY2UgbW9vbmxldHMgdG8gY2FwdHVyZSB0aGVtIFx1MjAyMiBUYXAgamFnZ2VkIHJvY2tzIHRvIGRlZmxlY3QgZGVicmlzIFx1MjAyMiBVc2UgU2hlcGhlcmQgUHVsc2UgdG8gc3RhYmlsaXplISdcbiAgOiAnQ2xpY2sgb3IgZHJhZyBnbG93aW5nIGljZSBtb29ubGV0cyB0byBjYXB0dXJlIFx1MjAyMiBDbGljayBqYWdnZWQgcm9ja3MgdG8gZGVmbGVjdCBcdTIwMjIgUHJlc3MgU1BBQ0UgZm9yIFNoZXBoZXJkIFB1bHNlJztcblxuZnVuY3Rpb24gcmVuZGVyUGxhbmV0VGFicygpOiB2b2lkIHtcbiAgcGxhbmV0VGFic0VsLmlubmVySFRNTCA9ICcnO1xuICBmb3IgKGNvbnN0IGlkIG9mIFBMQU5FVF9PUkRFUikge1xuICAgIGNvbnN0IGNmZyA9IFBMQU5FVFNbaWRdO1xuICAgIGNvbnN0IHVubG9ja2VkID0gc2ltLnVubG9ja2VkUGxhbmV0cy5pbmNsdWRlcyhpZCk7XG4gICAgY29uc3QgY29tcGxldGVkID0gc2ltLmNvbXBsZXRlZFBsYW5ldHMuaW5jbHVkZXMoaWQpO1xuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgYnRuLmNsYXNzTmFtZSA9IGBwbGFuZXQtdGFiJHtzaW0ucGxhbmV0SWQgPT09IGlkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgYnRuLnRleHRDb250ZW50ID0gYCR7Y2ZnLm5hbWV9JHtjb21wbGV0ZWQgPyAnIFx1MjYwNScgOiB1bmxvY2tlZCA/ICcnIDogJyBcdUQ4M0RcdUREMTInfWA7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBvYnNlcnZhdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHNpbS5sb2FkUGxhbmV0KGlkLCBmYWxzZSk7XG4gICAgfSk7XG4gICAgcGxhbmV0VGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyQ29uY2VwdENhcmQoY2FyZDogQ29uY2VwdENhcmQgfCBudWxsKTogdm9pZCB7XG4gIGlmICghY2FyZCkge1xuICAgIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICByZXR1cm47XG4gIH1cbiAgY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gY2FyZC5iYWRnZTtcbiAgY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gIGNvbmNlcHRUZXJtLnRleHRDb250ZW50ID0gY2FyZC5rZXlUZXJtO1xuICBjb25jZXB0VGVybURlZi50ZXh0Q29udGVudCA9IGNhcmQua2V5VGVybURlZjtcbiAgY29uY2VwdFN0YXQudGV4dENvbnRlbnQgPSBjYXJkLmZhY3RTdGF0O1xuICBjb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG59XG5cbmZ1bmN0aW9uIHJlbmRlclR1dG9yaWFsQmFubmVyKCk6IHZvaWQge1xuICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS50dXRvcmlhbFN0ZXAgPT09IDAgfHwgc2ltLmFjdGl2ZUNhcmQpIHtcbiAgICB0dXRvcmlhbFdyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHR1dG9yaWFsV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgdHV0b3JpYWxCYWRnZS50ZXh0Q29udGVudCA9IGBHVUlERUQgV0FMS1RIUk9VR0ggXHUyMDIyIFNURVAgJHtzaW0udHV0b3JpYWxTdGVwfSBPRiA0YDtcblxuICBjb25zdCB0b3VjaCA9IGlzVG91Y2hEZXZpY2UoKTtcbiAgY29uc3QgdmVyYiA9IHRvdWNoID8gJ1RhcCcgOiAnQ2xpY2snO1xuXG4gIGlmIChzaW0udHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgdHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICdMb29rIGF0IHRoZSBnbG93aW5nIGN5YW4gaWNlIHBhcnRpY2xlcyBjdXJ2aW5nIGRvd24gU2F0dXJuXFwncyBtYWduZXRpYyBhcmNzIGludG8gaXRzIHBvbGVzLiBUaGF0XFwncyBNYWduZXRpYyBSaW5nIFJhaW5cdTIwMTRpdCBzbG93bHkgZHJhaW5zIHRoZSBSaW5nIE1hc3MgQmFsYW5jZSBGdWxjcnVtIGJlbG93ISc7XG4gICAgdHV0b3JpYWxIaW50LnRleHRDb250ZW50ID0gJ0tlZXAgdGhlIGRpYW1vbmQgbmVlZGxlIGluc2lkZSB0aGUgR29sZGVuIFdpbmRvdyAoMzVcdTIwMTM3NSUpLic7XG4gICAgYnRuVHV0b3JpYWxOZXh0LnRleHRDb250ZW50ID0gJ05leHQnO1xuICAgIGJ0blR1dG9yaWFsTmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSBlbHNlIGlmIChzaW0udHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgdHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID0gYEFuIGljeSBtb29ubGV0IGlzIGRyaWZ0aW5nIHRvd2FyZCBTYXR1cm4hICR7dmVyYn0gdGhlIGdsb3dpbmcgY3J5c3RhbCBvbiB0aGUgcmlnaHQgdG8gcHVsbCBpdCBpbnRvIHRoZSBSb2NoZSBab25lIGFuZCByZXBsZW5pc2ggU2F0dXJuXFwncyByaW5nIG1hc3MuYDtcbiAgICB0dXRvcmlhbEhpbnQudGV4dENvbnRlbnQgPSBgJHt2ZXJifSB0aGUgaGlnaGxpZ2h0ZWQgbW9vbmxldCBvbiBzY3JlZW4gdG8gY29udGludWUuYDtcbiAgICBidG5UdXRvcmlhbE5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH0gZWxzZSBpZiAoc2ltLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgIHR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IGBXYXRjaCBvdXRcdTIwMTRyb2NreSBTcGFjZSBEZWJyaXMgY2FuIHNoYXR0ZXIgaW5jb21pbmcgaWNlIG1vb25sZXRzISAke3ZlcmJ9IHRoZSBqYWdnZWQgcm9jayB3aXRoIHRoZSBvcmFuZ2UgdGFyZ2V0IHJpbmcgdG8gZGVmbGVjdCBpdCBzYWZlbHkgYXdheS5gO1xuICAgIHR1dG9yaWFsSGludC50ZXh0Q29udGVudCA9IGAke3ZlcmJ9IHRoZSBoaWdobGlnaHRlZCByb2NrIHRvIHByb3RlY3QgdGhlIG1vb25sZXQuYDtcbiAgICBidG5UdXRvcmlhbE5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH0gZWxzZSBpZiAoc2ltLnR1dG9yaWFsU3RlcCA9PT0gNCkge1xuICAgIHR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAnR3JlYXQgd29yayEgV2hpbGUgeW91ciByaW5nIHN0YXlzIGluIHRoZSBHb2xkZW4gV2luZG93LCB0aGUgTGlmZXNwYW4gQ2xvY2sgYWR2YW5jZXMgaW4gbWlsbGlvbnMgb2YgeWVhcnMgKE15cikuIFVzZSBTaGVwaGVyZCBQdWxzZSB3aGVuZXZlciB5b3UgbmVlZCBhIGhlbHBpbmcgd2F2ZSEnO1xuICAgIHR1dG9yaWFsSGludC50ZXh0Q29udGVudCA9ICdSZWFjaCAyMDAgTXlyIG9uIFNhdHVybiB0byB1bmxvY2sgSnVwaXRlci4nO1xuICAgIGJ0blR1dG9yaWFsTmV4dC50ZXh0Q29udGVudCA9ICdCZWdpbiBDaHJvbm9sb2d5JztcbiAgICBidG5UdXRvcmlhbE5leHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cblxuZnVuY3Rpb24gYnVpbGRMaWZlc3BhbkNoYXJ0KCk6IHZvaWQge1xuICBvYnNDaGFydC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCBpZCBvZiBQTEFORVRfT1JERVIpIHtcbiAgICBjb25zdCBjZmcgPSBQTEFORVRTW2lkXTtcbiAgICBjb25zdCBkb25lID0gc2ltLmNvbXBsZXRlZFBsYW5ldHMuaW5jbHVkZXMoaWQpO1xuICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHJvdy5jbGFzc05hbWUgPSAnY2hhcnQtcm93JztcbiAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNoYXJ0LXJvdy1oZWFkXCI+XG4gICAgICAgIDxzdHJvbmc+JHtjZmcubmFtZX0gJHtkb25lID8gJ1x1MjYwNScgOiAnJ30gXHUyMDE0ICR7Y2ZnLnJpbmdCcmlnaHRuZXNzTGFiZWx9PC9zdHJvbmc+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibW9uby12YWxcIj4ke2NmZy5saWZlc3BhblJhbmdlTGFiZWx9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hhcnQtYmFyLWJnXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGFydC1iYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtjZmcubGlmZXNwYW5CYXJQY3R9JTsgYmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoOTBkZWcsICR7Y2ZnLnJpbmdJbm5lckNvbG9yfSwgJHtjZmcucmluZ091dGVyQ29sb3J9KTtcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNoYXJ0LW5vdGVcIj4ke2NmZy5zdW1tYXJ5RmFjdH08L2Rpdj5cbiAgICBgO1xuICAgIG9ic0NoYXJ0LmFwcGVuZENoaWxkKHJvdyk7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2hvd09ic2VydmF0b3J5TW9kYWwoaXNDb21wbGV0aW9uOiBib29sZWFuLCBjb21wbGV0ZWRQbGFuZXQ/OiBQbGFuZXRDb25maWcpOiB2b2lkIHtcbiAgb2JzZXJ2YXRvcnlPcGVuRnJvbUNoYXJ0QnRuID0gIWlzQ29tcGxldGlvbjtcbiAgYnVpbGRMaWZlc3BhbkNoYXJ0KCk7XG5cbiAgaWYgKGlzQ29tcGxldGlvbiAmJiBjb21wbGV0ZWRQbGFuZXQpIHtcbiAgICBjb25zdCBuZXh0SWQgPSBzaW0uZ2V0TmV4dFBsYW5ldElkKCk7XG4gICAgb2JzQmFkZ2UudGV4dENvbnRlbnQgPSBgJHtjb21wbGV0ZWRQbGFuZXQubmFtZS50b1VwcGVyQ2FzZSgpfSBHT0xERU4gV0lORE9XIENPTVBMRVRFYDtcbiAgICBvYnNUaXRsZS50ZXh0Q29udGVudCA9IG5leHRJZFxuICAgICAgPyBgJHtjb21wbGV0ZWRQbGFuZXQubmFtZX0ncyBSaW5ncyBTaG9uZSBCcmlnaHQhYFxuICAgICAgOiAnQWxsIEZvdXIgT3V0ZXIgR2FzIEdpYW50cyBDaHJvbm9sb2dpemVkISc7XG4gICAgb2JzU3VtbWFyeS50ZXh0Q29udGVudCA9IGNvbXBsZXRlZFBsYW5ldC5zdW1tYXJ5RmFjdDtcbiAgICBidG5PYnNTZWNvbmRhcnkudGV4dENvbnRlbnQgPSAnUmVwbGF5IFBsYW5ldCc7XG4gICAgYnRuT2JzUHJpbWFyeS50ZXh0Q29udGVudCA9IG5leHRJZCA/IGBFeHBsb3JlICR7UExBTkVUU1tuZXh0SWRdLm5hbWV9YCA6ICdSZXBsYXkgU2F0dXJuJztcbiAgICBidG5PYnNQcmltYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9IGVsc2Uge1xuICAgIG9ic0JhZGdlLnRleHRDb250ZW50ID0gJ0NIUk9OT0xPR0lTVCBPQlNFUlZBVE9SWSc7XG4gICAgb2JzVGl0bGUudGV4dENvbnRlbnQgPSAnV2h5IFNhdHVyblxcJ3MgUmluZ3MgQXJlIFVuaXF1ZWx5IEJyaWdodCc7XG4gICAgb2JzU3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAnQ29tcGFyZSBob3cgbG9uZyBlYWNoIGdhcyBnaWFudFxcJ3MgcmluZ3Mgc3Vydml2ZSBhZ2FpbnN0IG1hZ25ldGljIHJpbmcgcmFpbiBhbmQgc3BhY2UgZGVicmlzLiBTYXR1cm4gaGFwcGVucyB0byBiZSBpbiBpdHMgYnJpZ2h0LCBpY3kgZ29sZGVuIHdpbmRvdyByaWdodCBub3chJztcbiAgICBidG5PYnNTZWNvbmRhcnkudGV4dENvbnRlbnQgPSAnUmVzdW1lJztcbiAgICBidG5PYnNQcmltYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgb2JzZXJ2YXRvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbn1cblxuZnVuY3Rpb24gc2hvd0dhbWVPdmVyKCk6IHZvaWQge1xuICBnYW1lb3ZlckJvZHkudGV4dENvbnRlbnQgPSBgTWFnbmV0aWMgcmluZyByYWluIHB1bGxlZCBhd2F5IHRoZSBsYXN0IG9mICR7c2ltLnBsYW5ldC5uYW1lfSdzIGljeSByaW5nIHBhcnRpY2xlcy4gQ2FwdHVyZSBpbmNvbWluZyBtb29ubGV0cyBhbmQgZGVmbGVjdCByb2NreSBkZWJyaXMgdG8ga2VlcCB0aGUgYmFsYW5jZSBuZWVkbGUgaW5zaWRlIHRoZSBHb2xkZW4gV2luZG93IWA7XG4gIGdhbWVvdmVyU3RhdHMudGV4dENvbnRlbnQgPSBgTGlmZXNwYW4gU3VzdGFpbmVkOiAke3NpbS5saWZlc3Bhbk15ci50b0ZpeGVkKDApfSAvICR7c2ltLnBsYW5ldC5nb2FsTXlyfSBNeXIgIFx1MjAyMiAgU2NvcmU6ICR7TWF0aC5mbG9vcihzaW0uc2NvcmUpfSAgXHUyMDIyICBCZXN0OiAke3NpbS5iZXN0U2NvcmV9YDtcbiAgZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbn1cblxuZnVuY3Rpb24gdXBkYXRlSHVkKCk6IHZvaWQge1xuICBjb25zdCBwbGF5aW5nID0gc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICBodWRFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcGxheWluZyk7XG4gIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzaW0uc2NyZWVuICE9PSAndGl0bGUnKTtcblxuICBpZiAoIXBsYXlpbmcpIHtcbiAgICB0dXRvcmlhbFdyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgcmVuZGVyUGxhbmV0VGFicygpO1xuICByZW5kZXJUdXRvcmlhbEJhbm5lcigpO1xuXG4gIHBsYW5ldFN1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBgJHtzaW0ucGxhbmV0Lm5hbWUudG9VcHBlckNhc2UoKX0gXHUyMDIyIExJRkVTUEFOIENMT0NLYDtcbiAgY2xvY2tWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzaW0ubGlmZXNwYW5NeXIpfSAvICR7c2ltLnBsYW5ldC5nb2FsTXlyfSBNeXJgO1xuICBjbG9ja0ZpbGxFbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKHNpbS5saWZlc3Bhbk15ciAvIHNpbS5wbGFuZXQuZ29hbE15cikgKiAxMDApfSVgO1xuXG4gIGNvbnN0IHJhaW5Ub25zID0gc2ltLmdldEN1cnJlbnRSYWluVG9ucygpO1xuICBzcGVjUmFpbkVsLnRleHRDb250ZW50ID0gYCR7cmFpblRvbnMudG9GaXhlZCgxKX0gdC9zJHtzaW0uc3VyZ2VJbnRlbnNpdHkgPiAwLjIgPyAnIFx1MjVCMicgOiAnJ31gO1xuICBzcGVjUmFpbkVsLmNsYXNzTGlzdC50b2dnbGUoJ3N1cmdlJywgc2ltLnN1cmdlSW50ZW5zaXR5ID4gMC4yKTtcbiAgaHVkU2NvcmVFbC50ZXh0Q29udGVudCA9IGAke01hdGguZmxvb3Ioc2ltLnNjb3JlKX1gO1xuXG4gIC8vIEJhbGFuY2UgU2NhbGUgRnVsY3J1bVxuICBjb25zdCB6b25lID0gc2ltLmdldEJhbGFuY2Vab25lKCk7XG4gIGZ1bGNydW1OZWVkbGVFbC5zdHlsZS5sZWZ0ID0gYCR7TWF0aC5tYXgoMiwgTWF0aC5taW4oOTgsIHNpbS5yaW5nTWFzcykpfSVgO1xuICBmdWxjcnVtU3RhdHVzRWwuY2xhc3NOYW1lID0gYGZ1bGNydW0tc3RhdHVzICR7em9uZX1gO1xuICBmdWxjcnVtU3RhdHVzRWwudGV4dENvbnRlbnQgPVxuICAgIHpvbmUgPT09ICdnb2xkZW4nXG4gICAgICA/IGBHT0xERU4gV0lORE9XICgke01hdGgucm91bmQoc2ltLnJpbmdNYXNzKX0lKWBcbiAgICAgIDogem9uZSA9PT0gJ2Vyb2RpbmcnXG4gICAgICAgID8gYEVST0RJTkcgRkFTVCAoJHtNYXRoLnJvdW5kKHNpbS5yaW5nTWFzcyl9JSlgXG4gICAgICAgIDogYE9WRVJMT0FERUQgKCR7TWF0aC5yb3VuZChzaW0ucmluZ01hc3MpfSUpYDtcblxuICAvLyBTaGVwaGVyZCBQdWxzZSBidXR0b25cbiAgY29uc3QgcmVhZHlSYXRpbyA9IHNpbS5nZXRTaGVwaGVyZFJlYWR5UmF0aW8oKTtcbiAgY29uc3QgaXNSZWFkeSA9IHJlYWR5UmF0aW8gPj0gMC45OTk7XG4gIHNoZXBoZXJkRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7cmVhZHlSYXRpbyAqIDEwMH0lYDtcbiAgYnRuU2hlcGhlcmQuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBpc1JlYWR5KTtcbiAgYnRuU2hlcGhlcmQuZGlzYWJsZWQgPSAhaXNSZWFkeTtcbiAgc2hlcGhlcmRTdWJFbC50ZXh0Q29udGVudCA9IGlzUmVhZHlcbiAgICA/IGlzVG91Y2hEZXZpY2UoKVxuICAgICAgPyAnVEFQIFRPIFBVTFNFJ1xuICAgICAgOiAnUkVBRFkgXHUyMDIyIFNQQUNFJ1xuICAgIDogYFJFQ0hBUkdJTkcgJHtNYXRoLmNlaWwoc2ltLnNoZXBoZXJkQ29vbGRvd24pfXNgO1xuXG4gIGJ0blRpbWVMYXBzZS50ZXh0Q29udGVudCA9IHNpbS50aW1lTGFwc2UgPyAnMi41eCcgOiAnMXgnO1xuICBidG5UaW1lTGFwc2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc2ltLnRpbWVMYXBzZSk7XG4gIGJ0blBhdXNlLnRleHRDb250ZW50ID0gc2ltLnBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc2ltLnBhdXNlZCk7XG4gIGJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBhdWRpby5pc011dGVkKCkpO1xufVxuXG4vLyAtLS0gQlVUVE9OIExJU1RFTkVSUyAtLS1cbmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBzaW0uc3RhcnROZXdHYW1lKCdzYXR1cm4nKTtcbn0pO1xuXG5idG5UdXRvcmlhbE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gIHNpbS5hZHZhbmNlVHV0b3JpYWxTdGVwKCk7XG59KTtcblxuYnRuU2tpcFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBzaW0uc2tpcFR1dG9yaWFsKCk7XG59KTtcblxuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBzaW0uZGlzbWlzc0NhcmQoKTtcbn0pO1xuXG5idG5TaGVwaGVyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgc2ltLnRyaWdnZXJTaGVwaGVyZFB1bHNlKCk7XG59KTtcblxuYnRuVGltZUxhcHNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBzaW0udG9nZ2xlVGltZUxhcHNlKCk7XG59KTtcblxuYnRuQ2hhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gIGlmICghc2ltLnBhdXNlZCkgc2ltLnBhdXNlZCA9IHRydWU7XG4gIHNob3dPYnNlcnZhdG9yeU1vZGFsKGZhbHNlKTtcbiAgdXBkYXRlSHVkKCk7XG59KTtcblxuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gIHNpbS50b2dnbGVQYXVzZSgpO1xufSk7XG5cbmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgdXBkYXRlSHVkKCk7XG59KTtcblxuYnRuT2JzU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBvYnNlcnZhdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBpZiAob2JzZXJ2YXRvcnlPcGVuRnJvbUNoYXJ0QnRuKSB7XG4gICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIHVwZGF0ZUh1ZCgpO1xuICB9IGVsc2Uge1xuICAgIHNpbS5sb2FkUGxhbmV0KHNpbS5wbGFuZXRJZCwgZmFsc2UpO1xuICB9XG59KTtcblxuYnRuT2JzUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgb2JzZXJ2YXRvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgY29uc3QgbmV4dCA9IHNpbS5nZXROZXh0UGxhbmV0SWQoKTtcbiAgc2ltLmxvYWRQbGFuZXQobmV4dCA/PyAnc2F0dXJuJywgZmFsc2UpO1xufSk7XG5cbmJ0blJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBhdWRpby5wbGF5VWlDbGljaygpO1xuICBnYW1lb3Zlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBzaW0ubG9hZFBsYW5ldChzaW0ucGxhbmV0SWQsIGZhbHNlKTtcbn0pO1xuXG4vLyAtLS0gQ0FOVkFTIFBPSU5URVIgLyBUT1VDSCBDT05UUk9MUyAtLS1cbmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIHNpbS5yZXRpY2xlLmFjdGl2ZSA9IGZhbHNlO1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zdCB3ID0gcmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChlLmNsaWVudFggLSByZWN0LmxlZnQsIGUuY2xpZW50WSAtIHJlY3QudG9wKTtcbiAgc2ltLmhhbmRsZVBvaW50ZXJEb3duKHcueCwgdy55KTtcbn0pO1xuXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICBpZiAoc2ltLmRyYWdnZWRNb29ubGV0SWQgPT09IG51bGwpIHJldHVybjtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgY29uc3QgdyA9IHJlbmRlcmVyLnNjcmVlblRvV29ybGQoZS5jbGllbnRYIC0gcmVjdC5sZWZ0LCBlLmNsaWVudFkgLSByZWN0LnRvcCk7XG4gIHNpbS5oYW5kbGVQb2ludGVyTW92ZSh3LngsIHcueSk7XG59KTtcblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHNpbS5oYW5kbGVQb2ludGVyVXAoKSk7XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHNpbS5oYW5kbGVQb2ludGVyVXAoKSk7XG5cbi8vIC0tLSBLRVlCT0FSRCAmIEhBUkRXQVJFIEdBTUVQQUQgU1VQUE9SVCAtLS1cbmNvbnN0IGtleXNEb3duID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAga2V5c0Rvd24uYWRkKGUuY29kZSk7XG5cbiAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zdGFydE5ld0dhbWUoJ3NhdHVybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLmFjdGl2ZUNhcmQpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5kaXNtaXNzQ2FyZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnR1dG9yaWFsU3RlcCA9PT0gMSB8fCBzaW0udHV0b3JpYWxTdGVwID09PSA0KSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0uYWR2YW5jZVR1dG9yaWFsU3RlcCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzaW0ucGF1c2VkICYmICFzaW0ucGxhbmV0Q29tcGxldGUpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzaW0ucmV0aWNsZS5hY3RpdmUpIHtcbiAgICAgICAgY29uc3QgcmVzID0gc2ltLmhhbmRsZVBvaW50ZXJEb3duKHNpbS5yZXRpY2xlLngsIHNpbS5yZXRpY2xlLnkpO1xuICAgICAgICBpZiAocmVzLmhpdCA9PT0gJ25vbmUnKSBzaW0udHJpZ2dlclNoZXBoZXJkUHVsc2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNpbS50cmlnZ2VyU2hlcGhlcmRQdWxzZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlUJyAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBzaW0udG9nZ2xlVGltZUxhcHNlKCk7XG4gIH0gZWxzZSBpZiAoKGUuY29kZSA9PT0gJ0tleVAnIHx8IGUuY29kZSA9PT0gJ0VzY2FwZScpICYmIHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgIGlmICghb2JzZXJ2YXRvcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICBvYnNlcnZhdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIGlmIChzaW0uYWN0aXZlQ2FyZCkge1xuICAgICAgc2ltLmRpc21pc3NDYXJkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH1cbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB1cGRhdGVIdWQoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUuc3RhcnRzV2l0aCgnRGlnaXQnKSAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5jb2RlLnJlcGxhY2UoJ0RpZ2l0JywgJycpKSAtIDE7XG4gICAgY29uc3QgcGlkID0gUExBTkVUX09SREVSW2lkeF07XG4gICAgaWYgKHBpZCAmJiBzaW0udW5sb2NrZWRQbGFuZXRzLmluY2x1ZGVzKHBpZCkpIHtcbiAgICAgIHNpbS5sb2FkUGxhbmV0KHBpZCwgZmFsc2UpO1xuICAgIH1cbiAgfVxufSk7XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gIGtleXNEb3duLmRlbGV0ZShlLmNvZGUpO1xufSk7XG5cbmxldCBwcmV2R2FtZXBhZEFjdGlvbiA9IGZhbHNlO1xuXG5mdW5jdGlvbiBwb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzaW0ucGF1c2VkIHx8IHNpbS5hY3RpdmVDYXJkKSByZXR1cm47XG5cbiAgbGV0IGR4ID0gMDtcbiAgbGV0IGR5ID0gMDtcbiAgaWYgKGtleXNEb3duLmhhcygnQXJyb3dMZWZ0JykgfHwga2V5c0Rvd24uaGFzKCdLZXlBJykpIGR4IC09IDE7XG4gIGlmIChrZXlzRG93bi5oYXMoJ0Fycm93UmlnaHQnKSB8fCBrZXlzRG93bi5oYXMoJ0tleUQnKSkgZHggKz0gMTtcbiAgaWYgKGtleXNEb3duLmhhcygnQXJyb3dVcCcpIHx8IGtleXNEb3duLmhhcygnS2V5VycpKSBkeSAtPSAxO1xuICBpZiAoa2V5c0Rvd24uaGFzKCdBcnJvd0Rvd24nKSB8fCBrZXlzRG93bi5oYXMoJ0tleVMnKSkgZHkgKz0gMTtcblxuICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgbGV0IGdwQWN0aW9uID0gZmFsc2U7XG4gIGlmIChwYWQpIHtcbiAgICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSB8fCAwO1xuICAgIGNvbnN0IGF4MSA9IHBhZC5heGVzWzFdIHx8IDA7XG4gICAgaWYgKE1hdGguYWJzKGF4MCkgPiAwLjIpIGR4ICs9IGF4MDtcbiAgICBpZiAoTWF0aC5hYnMoYXgxKSA+IDAuMikgZHkgKz0gYXgxO1xuICAgIGdwQWN0aW9uID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG4gIH1cblxuICBpZiAoZHggIT09IDAgfHwgZHkgIT09IDApIHtcbiAgICBzaW0ucmV0aWNsZS5hY3RpdmUgPSB0cnVlO1xuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIGNvbnN0IHNwZWVkID0gMS4wNTtcbiAgICBzaW0ucmV0aWNsZS54ID0gTWF0aC5tYXgoLTAuOTgsIE1hdGgubWluKDAuOTgsIHNpbS5yZXRpY2xlLnggKyAoZHggLyBtYWcpICogc3BlZWQgKiBkdCkpO1xuICAgIHNpbS5yZXRpY2xlLnkgPSBNYXRoLm1heCgtMC45OCwgTWF0aC5taW4oMC45OCwgc2ltLnJldGljbGUueSArIChkeSAvIG1hZykgKiBzcGVlZCAqIGR0KSk7XG4gIH1cblxuICBpZiAoZ3BBY3Rpb24gJiYgIXByZXZHYW1lcGFkQWN0aW9uKSB7XG4gICAgY29uc3QgcmVzID0gc2ltLmhhbmRsZVBvaW50ZXJEb3duKHNpbS5yZXRpY2xlLngsIHNpbS5yZXRpY2xlLnkpO1xuICAgIGlmIChyZXMuaGl0ID09PSAnbm9uZScpIHNpbS50cmlnZ2VyU2hlcGhlcmRQdWxzZSgpO1xuICB9XG4gIHByZXZHYW1lcGFkQWN0aW9uID0gZ3BBY3Rpb247XG59XG5cbi8vIC0tLSBSRVNJWkUgSEFORExFUiAtLS1cbmNvbnN0IG9uUmVzaXplID0gKCkgPT4gcmVuZGVyZXIucmVzaXplKCk7XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4vLyAtLS0gREVURVJNSU5JU1RJQyB3aW5kb3cuZ2FtZSBIQU5ETEUgLS0tXG53aW5kb3cuZ2FtZSA9IHtcbiAgZ2V0IHN0YXRlKCkge1xuICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBzaW0udXBkYXRlKHN0ZXApO1xuICAgIH1cbiAgICB1cGRhdGVIdWQoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgdXBkYXRlSHVkKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgdXBkYXRlSHVkKCk7XG4gIH0sXG4gIHNlbGVjdFBsYW5ldChpZDogUGxhbmV0SWQpIHtcbiAgICBpZiAoaWQgaW4gUExBTkVUUykge1xuICAgICAgaWYgKCFzaW0udW5sb2NrZWRQbGFuZXRzLmluY2x1ZGVzKGlkKSkgc2ltLnVubG9ja2VkUGxhbmV0cy5wdXNoKGlkKTtcbiAgICAgIHNpbS5sb2FkUGxhbmV0KGlkLCBmYWxzZSk7XG4gICAgfVxuICB9LFxuICBza2lwVHV0b3JpYWwoKSB7XG4gICAgc2ltLnNraXBUdXRvcmlhbCgpO1xuICB9LFxuICBkaXNtaXNzQ2FyZCgpIHtcbiAgICBzaW0uZGlzbWlzc0NhcmQoKTtcbiAgfVxufTtcblxuLy8gLS0tIEJPT1RTVFJBUCAmIE1BSU4gTE9PUCAtLS1cbmxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xubGV0IGh1ZEFjY3VtID0gMDtcblxuZnVuY3Rpb24gZnJhbWUobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRpbWUpIC8gMTAwMCwgMC4wNSk7XG4gIGxhc3RUaW1lID0gbm93O1xuXG4gIHBvbGxLZXlib2FyZEFuZEdhbWVwYWQoZHQpO1xuICBzaW0udXBkYXRlKGR0KTtcbiAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG5cbiAgaHVkQWNjdW0gKz0gZHQ7XG4gIGlmIChodWRBY2N1bSA+PSAwLjA4KSB7XG4gICAgaHVkQWNjdW0gPSAwO1xuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCksXG4gICAgYXVkaW8uaW5pdCgpLFxuICAgIGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2Nocm9ub2xvZ2lzdF9zYXZlJywgREVGQVVMVF9TQVZFKS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgc2ltLmh5ZHJhdGVTYXZlKHsgLi4uREVGQVVMVF9TQVZFLCAuLi5zYXZlZCB9KTtcbiAgICAgIH1cbiAgICB9KVxuICBdKTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGNocm9ub2xvZ2lzdF9zYXZlOiBzaW0uYnVpbGRTYXZlRGF0YSgpIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuICB1cGRhdGVIdWQoKTtcbiAgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdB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LGdCQUFVO0FBQ1YsZUFBUyxPQUFPLEdBQUc7QUFBQSxJQUNyQjtBQUFBLElBQ0EsUUFBUTtBQUNOLFVBQUksU0FBUztBQUNiLGdCQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsU0FBUztBQUNQLFVBQUksU0FBUztBQUNiLGdCQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsYUFBYSxJQUFjO0FBQ3pCLFVBQUksTUFBTSxTQUFTO0FBQ2pCLFlBQUksQ0FBQyxJQUFJLGdCQUFnQixTQUFTLEVBQUUsRUFBRyxLQUFJLGdCQUFnQixLQUFLLEVBQUU7QUFDbEUsWUFBSSxXQUFXLElBQUksS0FBSztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBQ0EsZUFBZTtBQUNiLFVBQUksYUFBYTtBQUFBLElBQ25CO0FBQUEsSUFDQSxjQUFjO0FBQ1osVUFBSSxZQUFZO0FBQUEsSUFDbEI7QUFBQSxFQUNGO0FBR0EsTUFBSSxXQUFXLFlBQVksSUFBSTtBQUMvQixNQUFJLFdBQVc7QUFFZixXQUFTLE1BQU0sS0FBbUI7QUFDaEMsVUFBTSxLQUFLLEtBQUssS0FBSyxNQUFNLFlBQVksS0FBTSxJQUFJO0FBQ2pELGVBQVc7QUFFWCwyQkFBdUIsRUFBRTtBQUN6QixRQUFJLE9BQU8sRUFBRTtBQUNiLGFBQVMsT0FBTyxHQUFHO0FBRW5CLGdCQUFZO0FBQ1osUUFBSSxZQUFZLE1BQU07QUFDcEIsaUJBQVc7QUFDWCxVQUFJLElBQUksV0FBVyxVQUFXLFdBQVU7QUFBQSxJQUMxQztBQUVBLDBCQUFzQixLQUFLO0FBQUEsRUFDN0I7QUFFQSxpQkFBZSxZQUEyQjtBQUN4QyxVQUFNLFFBQVEsSUFBSTtBQUFBLE1BQ2hCLFNBQVMsT0FBTyxNQUFNLE1BQU0sTUFBTSxNQUFTO0FBQUEsTUFDM0MsTUFBTSxLQUFLO0FBQUEsTUFDWCxVQUFvQixxQkFBcUIsWUFBWSxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ3JFLFlBQUksU0FBUyxPQUFPLFVBQVUsVUFBVTtBQUN0QyxjQUFJLFlBQVksRUFBRSxHQUFHLGNBQWMsR0FBRyxNQUFNLENBQUM7QUFBQSxRQUMvQztBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0gsQ0FBQztBQUVELHFCQUFpQixPQUFPLEVBQUUsbUJBQW1CLElBQUksY0FBYyxFQUFFLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUMxRixjQUFVO0FBQ1YsZUFBVyxZQUFZLElBQUk7QUFDM0IsMEJBQXNCLEtBQUs7QUFBQSxFQUM3QjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiY2FudmFzIiwgInNpbSIsICJhdWRpbyIsICJkaXN0Il0KfQo=
