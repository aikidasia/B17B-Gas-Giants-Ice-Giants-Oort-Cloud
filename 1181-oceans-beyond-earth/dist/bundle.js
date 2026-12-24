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
  var PENTATONIC_HZ = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
  var OceanAudio = class {
    manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: "oceans_beyond_earth_muted"
    });
    unlocked = false;
    loaded = false;
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/cosmic_sonar_bgm.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        this.manager.unlock();
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.unlockAndStartBgm();
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    playClick() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playSphereStack(stepIndex) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const freq = PENTATONIC_HZ[Math.abs(stepIndex) % PENTATONIC_HZ.length];
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.22);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(bus);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.36);
      overtone.stop(now + 0.36);
    }
    playScaleFlash() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [293.66, 440, 587.33, 880];
      notes.forEach((hz, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(hz, now + idx * 0.055);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.055 + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.055 + 0.72);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.75);
      });
    }
    playSonarPing(depthFraction = 0.5) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const baseFreq = 920 - depthFraction * 440;
      [0, 0.24].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, now + offset + 0.32);
        const peak = i === 0 ? 0.16 : 0.06;
        gain.gain.setValueAtTime(1e-3, now + offset);
        gain.gain.linearRampToValueAtTime(peak, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.42);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + offset);
        osc.stop(now + offset + 0.44);
      });
    }
    playQuizCorrect() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((hz, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(hz, now + i * 0.075);
        gain.gain.setValueAtTime(1e-3, now + i * 0.075);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.075 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.075 + 0.35);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + i * 0.075);
        osc.stop(now + i * 0.075 + 0.38);
      });
    }
    playQuizHint() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.22);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.28);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    playWorldUnlock() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      [329.63, 440, 523.25, 659.25, 987.77].forEach((hz, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(hz, now + i * 0.08);
        gain.gain.setValueAtTime(1e-3, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, now + i * 0.08 + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.08 + 0.7);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.72);
      });
    }
  };

  // src/data/education.ts
  var GLOSSARY_TERMS = [
    {
      id: "subsurface-ocean",
      term: "Subsurface Ocean",
      shortDef: "A global sea of liquid water hidden beneath a thick frozen crust of solid ice.",
      kidFriendlyAnalogy: "Think of a frozen pond in winter where fish still swim underneath\u2014except the ice lid is kilometers thick!"
    },
    {
      id: "tidal-heating",
      term: "Tidal Heating",
      shortDef: "Internal warmth generated when a giant planet\u2019s gravity repeatedly stretches and squeezes a moon\u2019s interior.",
      kidFriendlyAnalogy: "Bend a paperclip back and forth quickly and feel it warm up\u2014Jupiter and Saturn flex their moons the exact same way."
    },
    {
      id: "hydrothermal-vents",
      term: "Hydrothermal Vents",
      shortDef: "Hot, mineral-rich underwater chimneys on a rocky seafloor where heated water gushes into a cold ocean.",
      kidFriendlyAnalogy: "Like underwater geysers that feed thriving ecosystems on Earth\u2019s dark ocean floor without needing any sunlight."
    },
    {
      id: "megapascals",
      term: "Megapascals (MPa)",
      shortDef: "A scientific unit for measuring intense water pressure. 1 MPa equals about 10 times Earth\u2019s sea-level air pressure.",
      kidFriendlyAnalogy: "At 100 MPa (the bottom of Earth\u2019s Mariana Trench), it feels like balancing 100 elephants on top of a single postage stamp!"
    },
    {
      id: "high-pressure-ice",
      term: "High-Pressure Ice (Ice VI)",
      shortDef: "A super-dense form of ice crushed into a solid by extreme ocean-bottom pressure, even when the water is above freezing.",
      kidFriendlyAnalogy: "Unlike ice cubes that float in your drink, this exotic ice sinks and forms a solid frozen floor below super-deep oceans."
    },
    {
      id: "cryovolcano",
      term: "Cryovolcano / Ice Plume",
      shortDef: "An icy geyser that erupts liquid water vapor, ice grains, and salts from a hidden ocean out into space.",
      kidFriendlyAnalogy: "Spacecraft can fly right through these giant icy fountains to \u201Ctaste\u201D a moon\u2019s hidden ocean without drilling!"
    },
    {
      id: "methane-lakes",
      term: "Methane & Ethane Lakes",
      shortDef: "Cold surface rivers and seas made of liquid natural gas instead of water, found on Saturn\u2019s moon Titan.",
      kidFriendlyAnalogy: "On Earth, methane is an invisible gas\u2014but Titan is so freezing cold (-179 \xB0C) that methane rains down and fills lakes."
    },
    {
      id: "radiogenic-heat",
      term: "Radiogenic Heat",
      shortDef: "Gentle warmth released over billions of years as naturally radioactive elements inside a world\u2019s rocky core decay.",
      kidFriendlyAnalogy: "A slow-burning geological hand-warmer deep inside worlds like Callisto and Pluto that keeps buried seas from freezing solid."
    },
    {
      id: "gravity-radar",
      term: "Gravity & Magnetic Induction",
      shortDef: "Spacecraft techniques that detect hidden salty oceans by measuring subtle wobbles in gravity and magnetic fields.",
      kidFriendlyAnalogy: "Like gently shaking a wrapped gift box to tell whether there is liquid sloshing around inside."
    }
  ];
  var CONCEPT_POPUPS = {
    volume: {
      id: "volume",
      kicker: "System Briefing \u2022 Water Volume Lab",
      title: "Comparing Oceans as Sapphire Spheres",
      body: "Earth\u2019s oceans cover 71% of our planet, yet they are actually a razor-thin film\u2014averaging less than 4 km deep! Distant icy moons have oceans tens to hundreds of kilometers deep.",
      analogy: "If you gathered all of Earth\u2019s ocean water into a single floating sapphire ball, it would look surprisingly small next to our planet\u2014and tiny compared to Ganymede\u2019s 25\xD7 water sphere!",
      realWorldTool: "Real astrobiologists estimate hidden ocean volumes using spacecraft gravity passes and magnetic field sensors."
    },
    depth: {
      id: "depth",
      kicker: "System Briefing \u2022 Pressure-Depth Diagram",
      title: "Diving Beneath the Ice Shell",
      body: "Drag the Sonar Probe up and down to scan from the frozen crust to the seafloor. Watch how pressure climbs in Megapascals (MPa) and check whether liquid water touches warm rock.",
      analogy: "Higher pressure isn\u2019t always from deeper water alone\u2014stronger gravity squeezes water harder, just like wearing a heavier backpack.",
      realWorldTool: "Missions like Europa Clipper use ice-penetrating radar to map ice shell thickness and locate subsurface liquid pockets."
    },
    habitability: {
      id: "habitability",
      kicker: "System Briefing \u2022 Habitability Ranking",
      title: "Water Alone Isn\u2019t Enough for Life!",
      body: "To host life, an ocean needs both Liquid Water AND an Energy Source (such as sunlight or hydrothermal vents on a rocky seafloor). Super-deep oceans can get sealed off from rock by crushed High-Pressure Ice.",
      analogy: "Water is the swimming pool, and energy + rock minerals are the battery and groceries. Rank the unlocked worlds by their total Habitability Score!",
      realWorldTool: "NASA and ESA astrobiologists score ocean worlds by combining Water Volume, Energy Flux, and Rock-Water Chemistry."
    }
  };
  var TUTORIAL_STEPS = [
    {
      kicker: "Welcome, Astrobiology Oceanographer (1 / 4)",
      title: "Inventory Every Ocean in the Solar System",
      body: "Your mission is to measure and compare hidden liquid oceans across 7 worlds\u2014from Earth\u2019s thin surface seas to Ganymede\u2019s colossal 25\xD7 subsurface ocean.",
      highlightMode: "volume",
      actionHint: "Earth is unlocked first as our 1.0\xD7 baseline reference."
    },
    {
      kicker: "Step 2 / 4 \u2022 Water Spheres Lab",
      title: "Stack Proportional Sapphire Water Spheres",
      body: 'Use the "+ Add Water Sphere" buttons to match each world\u2019s estimated ocean volume. When you hit the target, a glowing Scale Flash compares the sphere directly against Earth!',
      highlightMode: "volume",
      actionHint: "Tip: Watch the volumetric sphere grow in true 3D proportion beside Earth."
    },
    {
      kicker: "Step 3 / 4 \u2022 Pressure-Depth Sonar",
      title: "Scan Ice Crusts, Pressure & Seafloors",
      body: 'Switch to "2. Ocean Depth" and drag the Sonar Probe (or use the depth slider) to discover glowing hotspots\u2014ice thickness, Megapascal pressure, and hydrothermal vents.',
      highlightMode: "depth",
      actionHint: "Tap any gold underlined science word anytime for a plain-language definition."
    },
    {
      kicker: "Step 4 / 4 \u2022 Unlock Distant Worlds & Rank Habitability",
      title: "Pass Planetary Quizzes to Unlock New Moons",
      body: "Once you log a world\u2019s water and scan its ocean depth, take its short Habitability Quiz to unlock the next world! Wrong answers always give a friendly hint so you can try again.",
      highlightMode: "habitability",
      actionHint: "Ready to launch? Let\u2019s start with Earth\u2019s baseline ocean!"
    }
  ];

  // src/data/worlds.ts
  var WORLDS = [
    {
      id: "earth",
      order: 0,
      name: "Earth",
      parentBody: "3rd Planet from the Sun",
      tagline: "Our 1.0\xD7 baseline: a thin, sunlit surface film of liquid water.",
      spritePath: "assets/sprites/world_earth.png",
      accentColor: "#38bdf8",
      diameterKm: 12742,
      waterVolumeEarthX: 1,
      waterRangeLabel: "1.0\xD7 Earth Oceans (Baseline)",
      sphereStepX: 0.5,
      waterSummary: "Earth holds about 1.33 billion cubic kilometers of liquid ocean\u2014yet compared to Earth\u2019s massive rocky bulk, it is thinner than the skin on an apple.",
      instrumentNote: "Oceanographic satellites and deep-sea submersibles map Earth\u2019s 3.7 km average ocean depth as our universal ruler.",
      iceShellKm: 0,
      oceanDepthKm: 11,
      highPressureIceKm: 0,
      maxDepthKm: 11,
      maxPressureMpa: 110,
      earthAtmEquivalent: "~1,086 Earth atmospheres",
      pressureAnalogy: "Like 100 elephants standing on a single postage stamp at the Mariana Trench.",
      temperatureRange: "-2 \xB0C to 30 \xB0C (up to 400 \xB0C at vents)",
      seafloorContact: true,
      seafloorSummary: "Direct liquid water contact with active volcanic rocky crust and hydrothermal vents.",
      hotspots: [
        {
          id: "earth-surface",
          depthKm: 0.5,
          label: "Sunlit Photic Zone",
          detail: "Sunlight powers photosynthesis across the top 200 meters, feeding Earth\u2019s vast marine food webs."
        },
        {
          id: "earth-trench",
          depthKm: 10.5,
          label: "Mariana Trench & Vents",
          detail: "At 11 km deep (110 MPa), hydrothermal vents support rich life even in total darkness.",
          glossaryTermId: "hydrothermal-vents"
        }
      ],
      energySources: ["Abundant Sunlight", "Hydrothermal Vents", "Plate Tectonics"],
      waterScore: 34,
      energyScore: 40,
      chemistryScore: 20,
      habitabilityScore: 94,
      habitabilityNote: "Gold standard for life: sunlit surface oceans plus active hydrothermal rocky seafloors.",
      quiz: [
        {
          prompt: "Even though oceans cover 71% of Earth\u2019s surface, how thick is Earth\u2019s water layer compared to the whole planet?",
          options: [
            "A very thin surface film, averaging less than 4 km deep",
            "More than halfway to Earth\u2019s center",
            "Over 200 km deep everywhere"
          ],
          correctIndex: 0,
          hint: "Think of the skin on an apple! Earth\u2019s diameter is 12,742 km, while its oceans average only ~3.7 km deep.",
          explanation: "Correct! Earth\u2019s oceans are a thin surface film\u2014which is why several smaller icy moons can actually hold far more water."
        },
        {
          prompt: "Besides liquid water, what critical ingredient makes Earth\u2019s deep, dark ocean floor habitable?",
          options: [
            "Frozen nitrogen glaciers",
            "Energy and minerals from rocky hydrothermal vents",
            "Zero gravity at the seafloor"
          ],
          correctIndex: 1,
          hint: "Deep ocean trenches get no sunlight\u2014what underwater chimneys release heat and chemical nutrients?",
          explanation: "Spot on! Hydrothermal vents prove life can thrive in pitch-black oceans using chemical energy from warm rock."
        }
      ]
    },
    {
      id: "enceladus",
      order: 1,
      name: "Enceladus",
      parentBody: "Moon of Saturn",
      tagline: "Tiny moon, small ocean (~0.05\xD7 Earth)\u2014but blasting active hydrothermal plumes into space!",
      spritePath: "assets/sprites/world_enceladus.png",
      accentColor: "#67e8f9",
      diameterKm: 504,
      waterVolumeEarthX: 0.05,
      waterRangeLabel: "~0.01\xD7\u20130.1\xD7 Earth Oceans",
      sphereStepX: 0.025,
      waterSummary: "Enceladus could fit inside Arizona, so its global subsurface ocean holds only ~0.05\xD7 Earth\u2019s water\u2014yet it is one of the most exciting places to search for life!",
      instrumentNote: "The Cassini spacecraft flew directly through Enceladus\u2019s south-pole ice plumes and detected salts, organic molecules, and hydrogen gas.",
      iceShellKm: 20,
      oceanDepthKm: 35,
      highPressureIceKm: 0,
      maxDepthKm: 55,
      maxPressureMpa: 6,
      earthAtmEquivalent: "~60 Earth atmospheres",
      pressureAnalogy: "Gentle pressure! Because Enceladus has low gravity, its 35 km ocean has less pressure than Earth\u2019s deep sea.",
      temperatureRange: "0 \xB0C ocean (90 \xB0C+ at rocky vents)",
      seafloorContact: true,
      seafloorSummary: "Porous rocky core directly bathed in warm, tidal-heated ocean water with confirmed hydrothermal activity!",
      hotspots: [
        {
          id: "enc-plume",
          depthKm: 8,
          label: "Tiger-Stripe Cryovolcanoes",
          detail: "Cracks in the south polar ice shell vent ocean water straight into space as giant icy geysers.",
          glossaryTermId: "cryovolcano"
        },
        {
          id: "enc-vent",
          depthKm: 50,
          label: "Confirmed Hydrothermal Vents",
          detail: "Tiny silica grains and hydrogen gas detected by Cassini prove hot water is reacting with rock right now.",
          glossaryTermId: "hydrothermal-vents"
        }
      ],
      energySources: ["Strong Tidal Heating", "Active Hydrothermal Vents", "Organic Plumes"],
      waterScore: 18,
      energyScore: 38,
      chemistryScore: 20,
      habitabilityScore: 86,
      habitabilityNote: "Small water volume, but huge habitability score thanks to confirmed rock-water hydrothermal energy!",
      quiz: [
        {
          prompt: "Why is Enceladus a top astrobiology target even though it holds much less water than Earth?",
          options: [
            "It sits closer to the Sun than Earth",
            "Its ocean touches warm rock with active hydrothermal vents and sprays samples into space",
            "It has dry sandy deserts"
          ],
          correctIndex: 1,
          hint: "Remember what Cassini tasted when flying through the south-pole plumes: warm rock + chemical energy!",
          explanation: "Exactly! Life needs energy and chemistry, not just huge water volume\u2014and Enceladus has confirmed hydrothermal vents."
        },
        {
          prompt: "Why is the water pressure at the bottom of Enceladus\u2019s 35 km ocean surprisingly low (~6 MPa)?",
          options: [
            "Enceladus is tiny, so its weak gravity doesn\u2019t squeeze the water as hard",
            "Space has no pressure at all inside oceans",
            "The ocean is made of helium gas"
          ],
          correctIndex: 0,
          hint: "Pressure depends on both depth AND gravity. How strong is gravity on a 504 km wide moon?",
          explanation: "Great intuition! Weak gravity means gentler pressure, keeping the rocky seafloor open without crushing ice layers."
        }
      ]
    },
    {
      id: "europa",
      order: 2,
      name: "Europa",
      parentBody: "Moon of Jupiter",
      tagline: "Smaller than Earth\u2019s Moon, yet hiding 2\xD7\u20133\xD7 all of Earth\u2019s liquid oceans!",
      spritePath: "assets/sprites/world_europa.png",
      accentColor: "#38bdf8",
      diameterKm: 3122,
      waterVolumeEarthX: 2.5,
      waterRangeLabel: "~2\xD7\u20133\xD7 Earth Oceans",
      sphereStepX: 0.5,
      sphereBigStepX: 1,
      waterSummary: "Beneath Europa\u2019s smooth, fractured ice crust lies a salty global ocean ~100 km deep\u2014holding roughly 2.5 times more liquid water than all of Earth\u2019s oceans combined.",
      instrumentNote: "Galileo\u2019s magnetometer saw Jupiter\u2019s magnetic field bend around Europa\u2014proof of a salty, electrically conductive global ocean.",
      iceShellKm: 20,
      oceanDepthKm: 100,
      highPressureIceKm: 0,
      maxDepthKm: 120,
      maxPressureMpa: 150,
      earthAtmEquivalent: "~1,480 Earth atmospheres",
      pressureAnalogy: "Very similar to Earth\u2019s deepest ocean trenches\u2014pressures where Earth\u2019s deep-sea life thrives!",
      temperatureRange: "-2 \xB0C to 4 \xB0C (hotter near seafloor vents)",
      seafloorContact: true,
      seafloorSummary: "Salty ocean rests directly on a silicate rocky mantle flexed by Jupiter\u2019s powerful tides.",
      hotspots: [
        {
          id: "eur-crust",
          depthKm: 12,
          label: "Fractured Ice Crust",
          detail: "Reddish-brown salts well up through cracks in the 15\u201325 km ice shell, supplying oxidants from space radiation.",
          glossaryTermId: "subsurface-ocean"
        },
        {
          id: "eur-floor",
          depthKm: 112,
          label: "Tidal-Heated Rocky Seafloor",
          detail: "At ~120 km depth (150 MPa), Jupiter\u2019s gravity flexes Europa\u2019s interior, likely driving seafloor vents.",
          glossaryTermId: "tidal-heating"
        }
      ],
      energySources: ["Intense Tidal Heating", "Likely Hydrothermal Vents", "Surface Oxidants"],
      waterScore: 36,
      energyScore: 36,
      chemistryScore: 19,
      habitabilityScore: 91,
      habitabilityNote: "Premier ocean world: 2.5\xD7 Earth\u2019s water, strong tidal heating, and Earth-like seafloor pressure on bare rock.",
      quiz: [
        {
          prompt: "How does Europa hold ~2.5\xD7 more liquid water than Earth even though Europa is much smaller?",
          options: [
            "Its global ocean is ~100 km deep, compared to Earth\u2019s ~3.7 km average depth",
            "Europa is completely hollow inside",
            "Europa has tall mountains made of liquid water"
          ],
          correctIndex: 0,
          hint: "Compare the ocean depths! Earth\u2019s sea is a thin skin, while Europa\u2019s ocean plunges ~100 km down.",
          explanation: "Yes! Depth makes a massive difference\u2014a 100 km global ocean packs 2\xD7\u20133\xD7 Earth\u2019s entire water volume."
        },
        {
          prompt: "What keeps Europa\u2019s subsurface ocean from freezing solid so far from the Sun?",
          options: [
            "Sunlight shining through 20 km of ice",
            "Tidal heating from Jupiter\u2019s massive gravity flexing the moon",
            "Campfires on the icy crust"
          ],
          correctIndex: 1,
          hint: "Think of bending a paperclip back and forth\u2014Jupiter\u2019s gravity stretches and warms Europa continuously.",
          explanation: "Correct! Tidal heating from Jupiter supplies steady internal warmth to keep Europa\u2019s ocean liquid."
        }
      ]
    },
    {
      id: "ganymede",
      order: 3,
      name: "Ganymede",
      parentBody: "Largest Moon of Jupiter",
      tagline: "The Solar System\u2019s water giant\u2014holding over 25\xD7 all of Earth\u2019s liquid oceans!",
      spritePath: "assets/sprites/world_ganymede.png",
      accentColor: "#60a5fa",
      diameterKm: 5268,
      waterVolumeEarthX: 25,
      waterRangeLabel: "25\xD7+ Earth Oceans!",
      sphereStepX: 1,
      sphereBigStepX: 5,
      waterSummary: "Ganymede is larger than the planet Mercury and hides a colossal salty ocean hundreds of kilometers deep\u2014containing over 25 times all the liquid water on Earth!",
      instrumentNote: "Hubble watched Ganymede\u2019s glowing auroras rock less than expected\u2014a magnetic signature of a vast buried saltwater ocean.",
      iceShellKm: 150,
      oceanDepthKm: 250,
      highPressureIceKm: 350,
      maxDepthKm: 750,
      maxPressureMpa: 1200,
      earthAtmEquivalent: "~11,800 Earth atmospheres",
      pressureAnalogy: "So crushing at the bottom that liquid water gets squeezed into exotic solid High-Pressure Ice!",
      temperatureRange: "-10 \xB0C to 20 \xB0C (pressure-shifted)",
      seafloorContact: false,
      seafloorSummary: "Crushing pressure forms a thick layer of exotic High-Pressure Ice between the ocean and rocky core.",
      hotspots: [
        {
          id: "gan-ocean",
          depthKm: 270,
          label: "Colossal 25\xD7 Liquid Ocean",
          detail: "A staggering ocean layer holding more than 25 times Earth\u2019s total liquid water\u2014the wettest known world!",
          glossaryTermId: "subsurface-ocean"
        },
        {
          id: "gan-ice6",
          depthKm: 560,
          label: "High-Pressure Ice Barrier",
          detail: "Above ~600 MPa, water is crushed into dense Ice VI, separating much of the ocean from the rocky core.",
          glossaryTermId: "high-pressure-ice"
        }
      ],
      energySources: ["Moderate Radiogenic Heat", "Mild Tidal Heating", "Own Magnetic Field"],
      waterScore: 40,
      energyScore: 22,
      chemistryScore: 10,
      habitabilityScore: 72,
      habitabilityNote: "Unmatched 25\xD7 water volume, but High-Pressure Ice limits direct contact with warm rocky minerals.",
      quiz: [
        {
          prompt: "Roughly how much liquid water is estimated to hide inside Jupiter\u2019s moon Ganymede?",
          options: [
            "About half of Earth\u2019s oceans",
            "Over 25 times all of Earth\u2019s liquid oceans!",
            "Only a few small frozen puddles"
          ],
          correctIndex: 1,
          hint: "Look at the Scale Flash you just triggered\u2014Ganymede is the heavyweight water champion of the Solar System!",
          explanation: "Amazing, right? Ganymede alone holds over 25\xD7 Earth\u2019s liquid water!"
        },
        {
          prompt: "Why might Ganymede have a lower habitability score than Europa despite having 10\xD7 more water?",
          options: [
            "Extreme pressure crushes the bottom into High-Pressure Ice, blocking easy contact with rocky nutrients",
            "Ganymede has no water at all",
            "Ganymede orbits too close to the Sun"
          ],
          correctIndex: 0,
          hint: "Check what sits between Ganymede\u2019s deep ocean and its rocky core in the Pressure-Depth Diagram.",
          explanation: "Spot on! High-pressure ice can act like a floor separating the water from warm volcanic rock minerals."
        }
      ]
    },
    {
      id: "callisto",
      order: 4,
      name: "Callisto",
      parentBody: "Outer Moon of Jupiter",
      tagline: "An ancient, heavily cratered world hiding ~10\xD7 Earth\u2019s liquid water.",
      spritePath: "assets/sprites/world_callisto.png",
      accentColor: "#818cf8",
      diameterKm: 4821,
      waterVolumeEarthX: 10.5,
      waterRangeLabel: "~10\xD7+ Earth Oceans",
      sphereStepX: 1,
      sphereBigStepX: 5,
      waterSummary: "Callisto\u2019s ancient surface looks quiet and frozen, yet magnetic readings suggest a deep salty ocean holding over 10 times Earth\u2019s liquid water!",
      instrumentNote: "Galileo\u2019s magnetic induction measurements detected electric currents flowing in a hidden saltwater layer beneath Callisto\u2019s crust.",
      iceShellKm: 180,
      oceanDepthKm: 140,
      highPressureIceKm: 280,
      maxDepthKm: 600,
      maxPressureMpa: 820,
      earthAtmEquivalent: "~8,100 Earth atmospheres",
      pressureAnalogy: "Over 7\xD7 the pressure of Earth\u2019s deepest trench\u2014squeezing the bottom into dense ice.",
      temperatureRange: "-15 \xB0C to 0 \xB0C (ammonia-salty antifreeze)",
      seafloorContact: false,
      seafloorSummary: "Separated from a partially mixed ice-rock interior by high-pressure ice and very low tidal heating.",
      hotspots: [
        {
          id: "cal-shell",
          depthKm: 110,
          label: "Ancient Cratered Ice Lid",
          detail: "Callisto orbits outside Jupiter\u2019s strongest tidal pull, leaving its 180 km ice crust frozen and cratered for billions of years."
        },
        {
          id: "cal-rad",
          depthKm: 260,
          label: "Radiogenic-Warmed Sea",
          detail: "Slow radioactive decay in Callisto\u2019s rocky interior\u2014plus natural ammonia antifreeze\u2014keeps ~10.5\xD7 Earth\u2019s water liquid.",
          glossaryTermId: "radiogenic-heat"
        }
      ],
      energySources: ["Slow Radiogenic Heat", "Ammonia Antifreeze Chemistry"],
      waterScore: 38,
      energyScore: 14,
      chemistryScore: 10,
      habitabilityScore: 62,
      habitabilityNote: "Huge 10.5\xD7 water reservoir, but low tidal energy and a thick ice lid make it a quieter, lower-energy sea.",
      quiz: [
        {
          prompt: "Since Callisto gets very little tidal heating from Jupiter, what helps keep its ~10\xD7 ocean from freezing completely?",
          options: [
            "Slow radiogenic heat from its interior plus natural salts/ammonia acting as antifreeze",
            "Giant solar panels orbiting Callisto",
            "Warm winds from Mars"
          ],
          correctIndex: 0,
          hint: "Remember the slow geological \u201Chand-warmer\u201D inside rocky worlds: radiogenic heat!",
          explanation: "Correct! Radiogenic heat and natural antifreeze salts can sustain a deep ocean for billions of years."
        },
        {
          prompt: "How did the Galileo spacecraft discover Callisto\u2019s hidden ocean without landing?",
          options: [
            "By drilling a 180 km tunnel",
            "By measuring how Jupiter\u2019s magnetic field induced currents in Callisto\u2019s salty water",
            "By photographing fish through telescopes"
          ],
          correctIndex: 1,
          hint: "Salty liquid water conducts electricity\u2014spacecraft magnetometers can sense it from orbit!",
          explanation: "Nicely done! Magnetic induction is one of astrobiology\u2019s best remote-sensing tools for finding hidden seas."
        }
      ]
    },
    {
      id: "titan",
      order: 5,
      name: "Titan",
      parentBody: "Largest Moon of Saturn",
      tagline: "Liquid methane lakes on the surface\u2014and ~11\xD7 Earth\u2019s liquid water ocean underneath!",
      spritePath: "assets/sprites/world_titan.png",
      accentColor: "#fbbf24",
      diameterKm: 5150,
      waterVolumeEarthX: 11.5,
      waterRangeLabel: "~11\xD7+ Earth Oceans",
      sphereStepX: 1,
      sphereBigStepX: 5,
      waterSummary: "Titan is a double-ocean world! Freezing methane/ethane rivers flow on its golden surface, while a huge ~11.5\xD7 liquid water ocean hides below a thick ice crust.",
      instrumentNote: "Cassini tracked Titan\u2019s gravitational tides flexing by ~10 meters every orbit\u2014only possible if a global liquid ocean decouples the icy shell.",
      iceShellKm: 100,
      oceanDepthKm: 200,
      highPressureIceKm: 300,
      maxDepthKm: 600,
      maxPressureMpa: 900,
      earthAtmEquivalent: "~8,880 Earth atmospheres",
      pressureAnalogy: "Dense golden atmosphere above, crushing high-pressure ice ~600 km below.",
      temperatureRange: "-179 \xB0C surface / -10 \xB0C salty ocean",
      seafloorContact: false,
      seafloorSummary: "Rich organic molecules rain onto the surface, while high-pressure ice lines the deep water floor.",
      hotspots: [
        {
          id: "tit-lakes",
          depthKm: 15,
          label: "Surface Methane & Ethane Lakes",
          detail: "Titan is the only world besides Earth with rain, rivers, and lakes on its surface\u2014made of liquid methane!",
          glossaryTermId: "methane-lakes"
        },
        {
          id: "tit-ocean",
          depthKm: 210,
          label: "Buried 11.5\xD7 Water Ocean",
          detail: "Beneath ~100 km of water ice sits a salty, ammonia-rich global ocean over 11\xD7 Earth\u2019s water volume.",
          glossaryTermId: "gravity-radar"
        }
      ],
      energySources: ["Tidal Flexing", "Rich Organic Chemistry", "Thick Atmospheric Sunlight Haze"],
      waterScore: 39,
      energyScore: 25,
      chemistryScore: 17,
      habitabilityScore: 81,
      habitabilityNote: "Incredible organic chemistry plus 11.5\xD7 liquid water\u2014NASA\u2019s Dragonfly rotorcraft will explore Titan next!",
      quiz: [
        {
          prompt: "What makes Titan completely unique among all the moons in our Solar System?",
          options: [
            "It has surface lakes of liquid methane/ethane AND a hidden ~11\xD7 liquid water ocean below",
            "It is hotter than Venus",
            "It has no atmosphere at all"
          ],
          correctIndex: 0,
          hint: "Titan is a \u201Ctwo-fluid\u201D world\u2014one exotic liquid on top, and a massive water sea underneath!",
          explanation: "Exactly! Titan combines surface hydrocarbon lakes with a colossal subsurface water ocean."
        },
        {
          prompt: "How did Cassini\u2019s gravity data prove Titan has a liquid ocean beneath its ice?",
          options: [
            "Titan\u2019s icy crust flexes up and down by ~10 meters each orbit\u2014far too flexible to be solid rock",
            "Titan glows bright blue like Earth",
            "Cassini saw waves crashing through the clouds"
          ],
          correctIndex: 0,
          hint: "A solid frozen moon barely stretches, while an ice shell floating on liquid water flexes much more!",
          explanation: "Great oceanography! Measuring tidal flexing reveals hidden liquid layers deep underground."
        }
      ]
    },
    {
      id: "pluto",
      order: 6,
      name: "Pluto",
      parentBody: "Kuiper Belt Dwarf Planet",
      tagline: "Even at the frozen edge of the Solar System, ~0.8\xD7 Earth\u2019s water may still be liquid!",
      spritePath: "assets/sprites/world_pluto.png",
      accentColor: "#f472b6",
      diameterKm: 2377,
      waterVolumeEarthX: 0.8,
      waterRangeLabel: "~0.5\xD7\u20131\xD7+ Earth Oceans",
      sphereStepX: 0.2,
      waterSummary: "Over 5 billion kilometers from the Sun, Pluto surprises scientists with evidence of a deep, slushy-to-liquid subsurface ocean holding roughly 0.5\xD7 to 1\xD7 Earth\u2019s water!",
      instrumentNote: "New Horizons discovered tectonic expansion cracks and the giant Sputnik Planitia basin\u2014clues that a slowly freezing ocean is still insulating Pluto\u2019s core.",
      iceShellKm: 160,
      oceanDepthKm: 100,
      highPressureIceKm: 0,
      maxDepthKm: 260,
      maxPressureMpa: 180,
      earthAtmEquivalent: "~1,780 Earth atmospheres",
      pressureAnalogy: "Gentle enough that no high-pressure ice forms\u2014so Pluto\u2019s ocean can touch its rocky core!",
      temperatureRange: "-230 \xB0C surface / -20 \xB0C ammonia-rich ocean",
      seafloorContact: true,
      seafloorSummary: "Insulated by a thick nitrogen-methane \u201Cblanket\u201D and ammonia antifreeze, touching a rocky core.",
      hotspots: [
        {
          id: "plu-heart",
          depthKm: 30,
          label: "Sputnik Planitia Glacier Basin",
          detail: "Pluto\u2019s iconic bright heart is a convecting nitrogen-ice glacier sitting right over a thinned part of the water-ice shell."
        },
        {
          id: "plu-ocean",
          depthKm: 215,
          label: "Deep Ammonia-Rich Subsurface Ocean",
          detail: "Ammonia lowers water\u2019s freezing point while radiogenic heat keeps ~0.8\xD7 Earth\u2019s water liquid on the rocky core.",
          glossaryTermId: "radiogenic-heat"
        }
      ],
      energySources: ["Radiogenic Core Heat", "Ammonia Antifreeze", "Insulating Gas-Hydrate Layer"],
      waterScore: 30,
      energyScore: 15,
      chemistryScore: 14,
      habitabilityScore: 59,
      habitabilityNote: "Remarkable proof that liquid oceans can survive even in the freezing Kuiper Belt far from the Sun!",
      quiz: [
        {
          prompt: "What surprising discovery did New Horizons reveal about distant, freezing Pluto?",
          options: [
            "Pluto likely hides a deep subsurface ocean holding ~0.5\xD7\u20131\xD7 Earth\u2019s liquid water",
            "Pluto has warm tropical beaches",
            "Pluto is made entirely of liquid gold"
          ],
          correctIndex: 0,
          hint: "Even 5 billion km from the Sun, an insulating ice crust + ammonia antifreeze can protect a hidden sea!",
          explanation: "You nailed it! Ocean worlds can exist all the way out to the Kuiper Belt\u2014multiplying where life might exist in the universe."
        },
        {
          prompt: "What big lesson did your Solar System Water Inventory reveal about Earth?",
          options: [
            "Earth is the only place in the Solar System with liquid water",
            "Earth isn\u2019t even close to the wettest world\u2014hidden subsurface oceans hold dozens of times more water!",
            "Only planets bigger than Jupiter have water"
          ],
          correctIndex: 1,
          hint: "Compare Earth\u2019s 1\xD7 sphere against Ganymede (25\xD7), Titan (11.5\xD7), Callisto (10.5\xD7), and Europa (2.5\xD7)!",
          explanation: "Mission accomplished! Earth is precious for its sunlit surface life, yet the outer Solar System is brimming with colossal hidden oceans."
        }
      ]
    }
  ];
  var WORLD_BY_ID = WORLDS.reduce(
    (acc, world) => {
      acc[world.id] = world;
      return acc;
    },
    {}
  );
  var TOTAL_SOLAR_SYSTEM_WATER_X = WORLDS.reduce(
    (sum, w) => sum + w.waterVolumeEarthX,
    0
  );

  // src/renderer.ts
  var OceanRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    backdropImg = null;
    worldImgs = {};
    animatedWaterX = 0;
    depthColumnRect = { x: 120, y: 120, w: 220, h: 400 };
    volumeTapTarget = { x: 400, y: 360, r: 120 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initStars();
      this.loadAssets();
      this.resize();
    }
    initStars() {
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: i * 197.3 % 1,
          y: i * 313.7 % 1,
          r: 0.7 + i * 29 % 10 * 0.14,
          phase: i * 0.85,
          speed: 0.6 + i * 17 % 10 * 0.12
        });
      }
    }
    loadAssets() {
      const bg = new Image();
      bg.src = "assets/backgrounds/space_backdrop.png";
      bg.onload = () => {
        this.backdropImg = bg;
      };
      for (const world of WORLDS) {
        const img = new Image();
        img.src = world.spritePath;
        img.onload = () => {
          this.worldImgs[world.id] = img;
        };
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    /** Compute the unobstructed canvas viewport area not covered by HUD & side panel */
    getStageBounds() {
      const isPortrait = this.width <= 680;
      const isShortLandscape = this.height <= 460;
      const topPad = isShortLandscape ? 54 : isPortrait ? 64 : 74;
      const bottomPad = isShortLandscape ? 60 : isPortrait ? Math.min(this.height * 0.48, 370) : 78;
      const rightPad = isPortrait ? 14 : Math.min(355, this.width * 0.36);
      const leftPad = 16;
      const w = Math.max(200, this.width - leftPad - rightPad);
      const h = Math.max(180, this.height - topPad - bottomPad);
      return { x: leftPad, y: topPad, w, h, isPortrait };
    }
    render(state, dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawBackdrop(state.time);
      if (state.screen === "title") {
        this.drawTitleDiorama(state.time);
        return;
      }
      const world = WORLD_BY_ID[state.activeWorld];
      const progress = state.worldProgress[state.activeWorld];
      const targetWater = progress ? progress.stackedWaterX : 0;
      this.animatedWaterX += (targetWater - this.animatedWaterX) * Math.min(1, dt * 8);
      if (Math.abs(targetWater - this.animatedWaterX) < 1e-3) {
        this.animatedWaterX = targetWater;
      }
      const stage = this.getStageBounds();
      if (state.activeMode === "volume") {
        this.drawVolumeComparison(stage, world, progress, state);
      } else if (state.activeMode === "depth") {
        this.drawPressureDepthDiagram(stage, world, progress, state);
      } else {
        this.drawHabitabilityMatrix(stage, state);
      }
    }
    drawBackdrop(time) {
      const ctx = this.ctx;
      ctx.fillStyle = "#060e1f";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.backdropImg && this.backdropImg.complete && this.backdropImg.naturalWidth > 0) {
        const img = this.backdropImg;
        const scale = Math.max(this.width / img.naturalWidth, this.height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
        ctx.restore();
      }
      ctx.save();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.05)";
      ctx.lineWidth = 1;
      const grid = 64;
      for (let gx = this.width % grid / 2; gx < this.width; gx += grid) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, this.height);
        ctx.stroke();
      }
      for (let gy = this.height % grid / 2; gy < this.height; gy += grid) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(this.width, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTitleDiorama(time) {
      const ctx = this.ctx;
      const cx = this.width / 2;
      const cy = this.height / 2;
      const maxR = Math.min(this.width, this.height) * 0.44;
      ctx.save();
      [0.52, 0.74, 0.96].forEach((mult, i) => {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.14 - i * 0.03})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash(i === 1 ? [6, 8] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * mult, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      WORLDS.forEach((w, idx) => {
        const orbitR = maxR * (0.58 + idx % 3 * 0.19);
        const angle = time * (0.09 + idx * 0.015) + idx * (Math.PI * 2 / WORLDS.length);
        const px = cx + Math.cos(angle) * orbitR;
        const py = cy + Math.sin(angle) * orbitR * 0.72;
        const img = this.worldImgs[w.id];
        const size = 44 + (idx === 3 ? 14 : 0);
        if (img) {
          ctx.drawImage(img, px - size / 2, py - size / 2, size, size);
        }
        const dropR = Math.max(5, Math.min(18, Math.cbrt(w.waterVolumeEarthX) * 6.5));
        this.drawSapphireSphere(px + size * 0.48, py + size * 0.25, dropR, time + idx, false);
      });
      ctx.restore();
    }
    drawSapphireSphere(x, y, radius, time, highlightPulse = false) {
      if (radius <= 0.5) return;
      const ctx = this.ctx;
      ctx.save();
      const glow = ctx.createRadialGradient(x, y, radius * 0.55, x, y, radius * 1.48);
      glow.addColorStop(0, highlightPulse ? "rgba(125, 211, 252, 0.52)" : "rgba(56, 189, 248, 0.34)");
      glow.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();
      const bodyGrad = ctx.createRadialGradient(
        x - radius * 0.32,
        y - radius * 0.34,
        radius * 0.08,
        x,
        y,
        radius
      );
      bodyGrad.addColorStop(0, "#e0f2fe");
      bodyGrad.addColorStop(0.24, "#38bdf8");
      bodyGrad.addColorStop(0.68, "#1d4ed8");
      bodyGrad.addColorStop(1, "#0f2557");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.92, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
      ctx.lineWidth = Math.max(1, radius * 0.06);
      const waveY = y + Math.sin(time * 2.1) * radius * 0.14;
      ctx.beginPath();
      ctx.moveTo(x - radius, waveY);
      ctx.bezierCurveTo(
        x - radius * 0.3,
        waveY - radius * 0.25,
        x + radius * 0.3,
        waveY + radius * 0.25,
        x + radius,
        waveY
      );
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
      ctx.lineWidth = Math.max(1.2, Math.min(2.6, radius * 0.04));
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.beginPath();
      ctx.ellipse(
        x - radius * 0.34,
        y - radius * 0.34,
        radius * 0.18,
        radius * 0.11,
        -Math.PI / 4,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }
    drawVolumeComparison(stage, world, progress, state) {
      const ctx = this.ctx;
      const cx = stage.x + stage.w * 0.5;
      const cy = stage.y + stage.h * 0.5;
      const compact = stage.w < 460 || stage.h < 280;
      const earthX = stage.x + stage.w * 0.24;
      const targetX = stage.x + stage.w * 0.68;
      const centerY = cy + (compact ? 4 : 8);
      const earthGlobeR = Math.min(stage.w * 0.12, stage.h * 0.22, compact ? 42 : 66);
      const targetGlobeR = Math.min(stage.w * 0.14, stage.h * 0.26, compact ? 50 : 82);
      const earthWaterR = Math.max(14, Math.min(26, earthGlobeR * 0.42));
      const maxSphereR = Math.min(stage.w * 0.22, stage.h * 0.36, compact ? 68 : 108);
      const targetVolumeR = Math.max(
        7,
        Math.min(maxSphereR, earthWaterR * Math.cbrt(Math.max(0.02, world.waterVolumeEarthX)))
      );
      const currentVolumeR = this.animatedWaterX > 1e-3 ? Math.max(6, Math.min(maxSphereR, earthWaterR * Math.cbrt(this.animatedWaterX))) : 0;
      const waterCenterX = targetX + (compact ? 18 : 26);
      const waterCenterY = centerY + targetGlobeR * 0.48;
      this.volumeTapTarget = {
        x: waterCenterX,
        y: waterCenterY,
        r: Math.max(targetVolumeR + 28, 68)
      };
      ctx.save();
      const earthSphereX = earthX;
      const earthSphereY = centerY + earthGlobeR * 0.15;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(earthSphereX + earthWaterR + 10, earthSphereY + earthGlobeR * 0.72);
      ctx.lineTo(waterCenterX - Math.max(targetVolumeR, 28) - 10, waterCenterY);
      ctx.stroke();
      ctx.setLineDash([]);
      const earthImg = this.worldImgs.earth;
      if (earthImg) {
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(
          earthImg,
          earthX - earthGlobeR,
          centerY - earthGlobeR - earthWaterR * 0.9,
          earthGlobeR * 2,
          earthGlobeR * 2
        );
        ctx.restore();
      }
      this.drawSapphireSphere(earthSphereX, earthSphereY + earthGlobeR * 0.72, earthWaterR, state.time, false);
      ctx.textAlign = "center";
      ctx.fillStyle = "#bae6fd";
      ctx.font = `700 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
      ctx.fillText("EARTH BASELINE", earthX, centerY - earthGlobeR - earthWaterR * 0.9 - 10);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = `400 ${compact ? 11 : 12.5}px "Space Mono", monospace`;
      ctx.fillText("1.0\xD7 OCEAN", earthSphereX, earthSphereY + earthGlobeR * 0.72 + earthWaterR + 18);
      const worldImg = this.worldImgs[world.id];
      const worldGlobeCx = targetX - targetGlobeR * 0.78;
      const worldGlobeCy = centerY - targetGlobeR * 0.74;
      if (worldImg) {
        ctx.save();
        const rim = ctx.createRadialGradient(
          worldGlobeCx,
          worldGlobeCy,
          targetGlobeR * 0.72,
          worldGlobeCx,
          worldGlobeCy,
          targetGlobeR * 1.25
        );
        rim.addColorStop(0, "rgba(56, 189, 248, 0.25)");
        rim.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(worldGlobeCx, worldGlobeCy, targetGlobeR * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(
          worldImg,
          worldGlobeCx - targetGlobeR * 0.85,
          worldGlobeCy - targetGlobeR * 0.85,
          targetGlobeR * 1.7,
          targetGlobeR * 1.7
        );
        ctx.restore();
      }
      ctx.strokeStyle = progress.volumeLogged ? "rgba(52, 211, 153, 0.75)" : "rgba(125, 211, 252, 0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(waterCenterX, waterCenterY, targetVolumeR + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (currentVolumeR > 0) {
        this.drawSapphireSphere(
          waterCenterX,
          waterCenterY,
          currentVolumeR,
          state.time * 1.15,
          progress.volumeLogged
        );
      } else {
        ctx.fillStyle = "rgba(186, 230, 253, 0.75)";
        ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
        ctx.fillText("TAP TO STACK", waterCenterX, waterCenterY + 4);
      }
      const unitCount = Math.min(
        12,
        Math.round(progress.stackedWaterX / Math.max(0.01, world.sphereStepX))
      );
      for (let i = 0; i < unitCount; i++) {
        const a = state.time * 0.7 + i / Math.max(1, unitCount) * Math.PI * 2;
        const orbitR = targetVolumeR + 15;
        const ox = waterCenterX + Math.cos(a) * orbitR;
        const oy = waterCenterY + Math.sin(a) * orbitR;
        ctx.fillStyle = "#7dd3fc";
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.scaleFlash.active) {
        const p = Math.min(1, state.scaleFlash.elapsed / state.scaleFlash.duration);
        const easeOut = 1 - Math.pow(1 - p, 3);
        const alpha = (1 - p) * 0.95;
        [0.8, 1.35, 1.95].forEach((mult, i) => {
          const ringR = targetVolumeR + easeOut * 145 * mult;
          ctx.strokeStyle = i === 1 ? `rgba(251, 191, 36, ${(alpha * 0.9).toFixed(3)})` : `rgba(103, 232, 249, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = 3 - i * 0.6;
          ctx.beginPath();
          ctx.arc(waterCenterX, waterCenterY, ringR, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1 - p) * 2.2);
        const flashText = `SCALE FLASH \u2022 ${state.scaleFlash.label}`;
        ctx.font = `700 ${compact ? 11.5 : 13.5}px "Chakra Petch", sans-serif`;
        const textW = ctx.measureText(flashText).width;
        const pillW = Math.min(stage.w - 16, Math.max(220, textW + 34));
        const pillH = 34;
        const px = cx - pillW / 2;
        const py = stage.y + 4;
        ctx.fillStyle = "rgba(7, 24, 54, 0.94)";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.8;
        this.roundRect(ctx, px, py, pillW, pillH, 17);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "center";
        ctx.fillText(flashText, cx, py + 22, pillW - 18);
        ctx.restore();
      }
      const labelY = Math.min(stage.y + stage.h - 14, waterCenterY + targetVolumeR + 30);
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${compact ? 14 : 18}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(world.name.toUpperCase(), waterCenterX, labelY - 12);
      ctx.fillStyle = progress.volumeLogged ? "#34d399" : "#7dd3fc";
      ctx.font = `400 ${compact ? 11.5 : 13}px "Space Mono", monospace`;
      const curStr = world.waterVolumeEarthX < 1 ? `${progress.stackedWaterX.toFixed(2)}\xD7 / ${world.waterVolumeEarthX.toFixed(2)}\xD7 EARTH` : `${progress.stackedWaterX.toFixed(1)}\xD7 / ${world.waterVolumeEarthX.toFixed(1)}\xD7 EARTH`;
      ctx.fillText(curStr, waterCenterX, labelY + 6);
      ctx.restore();
    }
    drawPressureDepthDiagram(stage, world, progress, state) {
      const ctx = this.ctx;
      const compact = stage.w < 440 || stage.h < 280;
      const colW = Math.min(stage.w * 0.44, compact ? 150 : 210);
      const colH = Math.min(stage.h - (compact ? 42 : 64), 460);
      const colX = stage.x + stage.w * 0.44 - colW / 2;
      const colY = stage.y + (stage.h - colH) / 2 + 6;
      this.depthColumnRect = { x: colX, y: colY, w: colW, h: colH };
      const totalKm = Math.max(1, world.maxDepthKm);
      const iceH = world.iceShellKm / totalKm * colH;
      const oceanH = world.oceanDepthKm / totalKm * colH;
      const hpIceH = world.highPressureIceKm / totalKm * colH;
      const rockH = Math.max(24, colH - iceH - oceanH - hpIceH);
      ctx.save();
      ctx.fillStyle = "#bae6fd";
      ctx.font = `700 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(
        `${world.name.toUpperCase()} \u2014 PRESSURE-DEPTH CROSS-SECTION`,
        colX + colW / 2,
        colY - 12
      );
      ctx.save();
      this.roundRect(ctx, colX, colY, colW, colH, 14);
      ctx.clip();
      let curY = colY;
      if (iceH > 1) {
        const iceGrad = ctx.createLinearGradient(colX, curY, colX, curY + iceH);
        iceGrad.addColorStop(0, world.id === "titan" ? "#d97706" : "#e0f2fe");
        iceGrad.addColorStop(0.25, "#bae6fd");
        iceGrad.addColorStop(1, "#7dd3fc");
        ctx.fillStyle = iceGrad;
        ctx.fillRect(colX, curY, colW, iceH);
        ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(colX + colW * (0.15 + i * 0.22), curY);
          ctx.lineTo(colX + colW * (0.25 + i * 0.18), curY + iceH);
          ctx.stroke();
        }
        curY += iceH;
      }
      const oceanGrad = ctx.createLinearGradient(colX, curY, colX, curY + oceanH);
      oceanGrad.addColorStop(0, "#0284c7");
      oceanGrad.addColorStop(0.55, "#1d4ed8");
      oceanGrad.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(colX, curY, colW, oceanH);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.26)";
      ctx.lineWidth = 1.5;
      for (let row = 1; row <= 4; row++) {
        const wy = curY + oceanH * row / 5;
        ctx.beginPath();
        for (let wx = colX; wx <= colX + colW; wx += 12) {
          const dy = Math.sin((wx - colX) * 0.05 + state.time * 2 + row) * 3.5;
          if (wx === colX) ctx.moveTo(wx, wy + dy);
          else ctx.lineTo(wx, wy + dy);
        }
        ctx.stroke();
      }
      const oceanBottomY = curY + oceanH;
      curY += oceanH;
      if (hpIceH > 1) {
        const hpGrad = ctx.createLinearGradient(colX, curY, colX, curY + hpIceH);
        hpGrad.addColorStop(0, "#4338ca");
        hpGrad.addColorStop(1, "#312e81");
        ctx.fillStyle = hpGrad;
        ctx.fillRect(colX, curY, colW, hpIceH);
        ctx.strokeStyle = "rgba(165, 180, 252, 0.22)";
        ctx.lineWidth = 1;
        for (let y = curY + 12; y < curY + hpIceH; y += 22) {
          ctx.beginPath();
          ctx.moveTo(colX, y);
          ctx.lineTo(colX + colW, y);
          ctx.stroke();
        }
        curY += hpIceH;
      }
      const rockGrad = ctx.createLinearGradient(colX, curY, colX, colY + colH);
      rockGrad.addColorStop(0, "#57534e");
      rockGrad.addColorStop(1, "#292524");
      ctx.fillStyle = rockGrad;
      ctx.fillRect(colX, curY, colW, rockH + 20);
      if (world.seafloorContact) {
        const ventX = colX + colW * 0.5;
        const ventY = oceanBottomY;
        const ventGlow = ctx.createRadialGradient(ventX, ventY, 4, ventX, ventY - 12, 48);
        ventGlow.addColorStop(0, "rgba(251, 146, 60, 0.85)");
        ventGlow.addColorStop(0.5, "rgba(245, 158, 11, 0.35)");
        ventGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = ventGlow;
        ctx.beginPath();
        ctx.arc(ventX, ventY - 6, 48, 0, Math.PI * 2);
        ctx.fill();
        for (let b = 0; b < 5; b++) {
          const frac = (state.time * 0.45 + b * 0.2) % 1;
          const bx = ventX + Math.sin(state.time * 3 + b * 2) * 14;
          const by = ventY - frac * Math.min(68, oceanH * 0.65);
          ctx.fillStyle = `rgba(253, 186, 116, ${(1 - frac) * 0.8})`;
          ctx.beginPath();
          ctx.arc(bx, by, 2.5 + (1 - frac) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(103, 232, 249, 0.65)";
      ctx.lineWidth = 2;
      this.roundRect(ctx, colX, colY, colW, colH, 14);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
      const lblX = colX + colW + 12;
      if (iceH > 14) {
        ctx.fillStyle = "#bae6fd";
        ctx.fillText(`ICE SHELL (${world.iceShellKm} km)`, lblX, colY + iceH / 2 + 4);
      }
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(
        `LIQUID OCEAN (${world.oceanDepthKm} km)`,
        lblX,
        colY + iceH + oceanH / 2 + 4
      );
      if (hpIceH > 14) {
        ctx.fillStyle = "#a5b4fc";
        ctx.fillText(
          `HIGH-PRESSURE ICE`,
          lblX,
          colY + iceH + oceanH + hpIceH / 2 + 4
        );
      } else {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText(
          world.seafloorContact ? "WARM ROCKY SEAFLOOR" : "ROCKY CORE",
          lblX,
          colY + colH - 12
        );
      }
      ctx.textAlign = "right";
      ctx.font = `400 ${compact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = "#7da2c2";
      [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
        const ty = colY + f * colH;
        const km = Math.round(f * totalKm);
        ctx.fillText(`${km} km`, colX - 10, ty + 4);
        ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
        ctx.beginPath();
        ctx.moveTo(colX - 5, ty);
        ctx.lineTo(colX, ty);
        ctx.stroke();
      });
      for (const hs of world.hotspots) {
        const hy = colY + hs.depthKm / totalKm * colH;
        const hx = colX + colW * 0.5;
        const found = progress.discoveredHotspots.includes(hs.id);
        const pulse = 1 + 0.25 * Math.sin(state.time * 4);
        ctx.strokeStyle = found ? "#34d399" : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hx, hy, (found ? 9 : 11) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = found ? "#34d399" : "#fbbf24";
        ctx.beginPath();
        ctx.arc(hx, hy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const clampedDepth = Math.max(0, Math.min(totalKm, state.probeDepthKm));
      const probeY = colY + clampedDepth / totalKm * colH;
      const probeX = colX + colW * 0.5;
      ctx.strokeStyle = "rgba(103, 232, 249, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(colX, probeY);
      ctx.lineTo(colX + colW, probeY);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, probeX - 24, probeY - 11, 48, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7dd3fc";
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("PROBE", probeX, probeY + 3.5);
      for (const pulse of state.sonarPulses) {
        const p = pulse.age / pulse.maxAge;
        const r = 10 + p * 85;
        ctx.strokeStyle = `rgba(103, 232, 249, ${((1 - p) * 0.7).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawHabitabilityMatrix(stage, state) {
      const ctx = this.ctx;
      const compact = stage.w < 440 || stage.h < 280;
      const padL = compact ? 42 : 58;
      const padR = 24;
      const padT = compact ? 36 : 48;
      const padB = compact ? 38 : 50;
      const gx = stage.x + padL;
      const gy = stage.y + padT;
      const gw = Math.max(140, stage.w - padL - padR);
      const gh = Math.max(120, stage.h - padT - padB);
      ctx.save();
      ctx.fillStyle = "#bae6fd";
      ctx.font = `700 ${compact ? 12 : 15}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("ASTROBIOLOGY MATRIX: WATER VOLUME vs. ENERGY & CHEMISTRY", gx + gw / 2, gy - 14);
      ctx.fillStyle = "rgba(8, 20, 44, 0.72)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, gx, gy, gw, gh, 12);
      ctx.fill();
      ctx.stroke();
      const primeGrad = ctx.createRadialGradient(
        gx + gw * 0.75,
        gy + gh * 0.18,
        10,
        gx + gw * 0.75,
        gy + gh * 0.18,
        gw * 0.55
      );
      primeGrad.addColorStop(0, "rgba(52, 211, 153, 0.2)");
      primeGrad.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.fillStyle = primeGrad;
      ctx.fillRect(gx, gy, gw, gh);
      ctx.fillStyle = "rgba(110, 231, 183, 0.65)";
      ctx.font = `700 ${compact ? 10 : 11.5}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "right";
      ctx.fillText("HIGH HABITABILITY ZONE", gx + gw - 12, gy + 18);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(gx + gw * i / 4, gy);
        ctx.lineTo(gx + gw * i / 4, gy + gh);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(gx, gy + gh * i / 4);
        ctx.lineTo(gx + gw, gy + gh * i / 4);
        ctx.stroke();
      }
      ctx.fillStyle = "#7dd3fc";
      ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("LIQUID WATER VOLUME (LOG SCALE: 0.05\xD7 \u2192 25\xD7 EARTH)", gx + gw / 2, gy + gh + 26);
      ctx.save();
      ctx.translate(gx - (compact ? 26 : 36), gy + gh / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("ENERGY + ROCK CHEMISTRY", 0, 0);
      ctx.restore();
      const logMin = Math.log10(0.03);
      const logMax = Math.log10(35);
      for (const id of state.unlockedWorlds) {
        const w = WORLD_BY_ID[id];
        const normX = (Math.log10(Math.max(0.04, w.waterVolumeEarthX)) - logMin) / (logMax - logMin);
        const energyChem = (w.energyScore + w.chemistryScore) / 60;
        const px = gx + 22 + normX * (gw - 44);
        const py = gy + gh - 22 - energyChem * (gh - 44);
        const isSelected = id === state.activeWorld;
        const nodeR = isSelected ? compact ? 18 : 23 : compact ? 14 : 18;
        ctx.strokeStyle = isSelected ? "#fbbf24" : "#38bdf8";
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.arc(px, py, nodeR + 4, 0, Math.PI * 2);
        ctx.stroke();
        const img = this.worldImgs[id];
        if (img) {
          ctx.drawImage(img, px - nodeR, py - nodeR, nodeR * 2, nodeR * 2);
        }
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(`${w.name} (${w.habitabilityScore})`, px, py + nodeR + 16);
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  };

  // src/main.ts
  var SAVE_KEY = "oceans_beyond_earth_v1";
  function createInitialWorldProgress() {
    const map = {};
    for (const w of WORLDS) {
      map[w.id] = {
        stackedWaterX: 0,
        volumeLogged: false,
        discoveredHotspots: [],
        depthScanned: false,
        quizPassed: false
      };
    }
    return map;
  }
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      unlockedWorlds: ["earth"],
      activeWorld: "earth",
      activeMode: "volume",
      worldProgress: createInitialWorldProgress(),
      seenConcepts: [],
      tutorialDone: false,
      userRanking: ["earth"],
      rankingVerified: false,
      score: 0
    };
  }
  var OceansBeyondEarthApp = class {
    canvas;
    renderer;
    audio = new OceanAudio();
    screen = "title";
    save = createDefaultSave();
    probeDepthKm = 2;
    isDraggingProbe = false;
    lastSonarPingDepth = -999;
    time = 0;
    paused = false;
    lastRafMs = 0;
    scaleFlash = {
      active: false,
      elapsed: 0,
      duration: 2.8,
      label: ""
    };
    sonarPulses = [];
    // Modal state
    tutorialStepIndex = null;
    activeQuizWorld = null;
    activeQuizIndex = 0;
    quizFeedback = null;
    // DOM refs
    titleOverlay;
    labPanel;
    worldStrip;
    hudScore;
    hudMissionProgress;
    btnMute;
    modalBackdrop;
    modalCard;
    toastBanner;
    toastTimer = null;
    modeTabs;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.titleOverlay = document.getElementById("title-overlay");
      this.labPanel = document.getElementById("lab-panel");
      this.worldStrip = document.getElementById("world-strip");
      this.hudScore = document.getElementById("hud-score");
      this.hudMissionProgress = document.getElementById("hud-mission-progress");
      this.btnMute = document.getElementById("btn-mute");
      this.modalBackdrop = document.getElementById("modal-backdrop");
      this.modalCard = document.getElementById("modal-card");
      this.toastBanner = document.getElementById("toast-banner");
      this.modeTabs = document.querySelectorAll(".mode-tab");
      this.renderer = new OceanRenderer(this.canvas);
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateAndStart();
    }
    async hydrateAndStart() {
      this.audio.init();
      try {
        const loaded = await loadState(SAVE_KEY, {});
        this.save = this.mergeSave(loaded);
      } catch {
        this.save = createDefaultSave();
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3, key: SAVE_KEY });
      this.syncMuteLabel();
      this.renderAllUI();
      this.syncWindowState();
      this.lastRafMs = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    mergeSave(raw) {
      const def = createDefaultSave();
      if (!raw || typeof raw !== "object") return def;
      const unlocked = Array.isArray(raw.unlockedWorlds) ? raw.unlockedWorlds.filter((id) => Boolean(WORLD_BY_ID[id])) : ["earth"];
      if (!unlocked.includes("earth")) unlocked.unshift("earth");
      const activeWorld = raw.activeWorld && unlocked.includes(raw.activeWorld) ? raw.activeWorld : "earth";
      const activeMode = raw.activeMode === "depth" || raw.activeMode === "habitability" ? raw.activeMode : "volume";
      const progress = createInitialWorldProgress();
      if (raw.worldProgress && typeof raw.worldProgress === "object") {
        for (const w of WORLDS) {
          const wp = raw.worldProgress[w.id];
          if (wp && typeof wp === "object") {
            progress[w.id] = {
              stackedWaterX: Number.isFinite(wp.stackedWaterX) ? Math.max(0, wp.stackedWaterX) : 0,
              volumeLogged: Boolean(wp.volumeLogged),
              discoveredHotspots: Array.isArray(wp.discoveredHotspots) ? [...wp.discoveredHotspots] : [],
              depthScanned: Boolean(wp.depthScanned),
              quizPassed: Boolean(wp.quizPassed)
            };
          }
        }
      }
      const ranking = [];
      if (Array.isArray(raw.userRanking)) {
        for (const id of raw.userRanking) {
          if (unlocked.includes(id) && !ranking.includes(id)) ranking.push(id);
        }
      }
      for (const id of unlocked) {
        if (!ranking.includes(id)) ranking.push(id);
      }
      const safeScore = typeof raw.score === "number" && Number.isFinite(raw.score) ? Math.max(0, raw.score) : 0;
      return {
        schemaVersion: 1,
        unlockedWorlds: unlocked,
        activeWorld,
        activeMode,
        worldProgress: progress,
        seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : [],
        tutorialDone: Boolean(raw.tutorialDone),
        userRanking: ranking,
        rankingVerified: Boolean(raw.rankingVerified),
        score: safeScore
      };
    }
    persist() {
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      document.getElementById("btn-start-mission")?.addEventListener("click", () => {
        this.startMission();
      });
      document.getElementById("btn-title-glossary")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openGlossaryModal();
      });
      this.modeTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.mode;
          this.setMode(mode);
        });
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openGlossaryModal();
      });
      document.getElementById("btn-tutorial")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteLabel();
      });
      this.canvas.addEventListener("pointerdown", (e) => this.handleCanvasPointerDown(e));
      window.addEventListener("pointermove", (e) => this.handleCanvasPointerMove(e));
      window.addEventListener("pointerup", () => {
        this.isDraggingProbe = false;
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startMission();
          return;
        }
        if (this.screen !== "playing") return;
        if (!this.modalBackdrop.classList.contains("hidden")) {
          if (e.key === "Escape") this.closeModal();
          return;
        }
        if (e.key === "1") this.setMode("volume");
        if (e.key === "2") this.setMode("depth");
        if (e.key === "3") this.setMode("habitability");
        if (this.save.activeMode === "depth") {
          const w = WORLD_BY_ID[this.save.activeWorld];
          if (e.key === "ArrowDown" || e.key === "s") {
            this.setProbeDepth(this.probeDepthKm + w.maxDepthKm * 0.08, true);
          } else if (e.key === "ArrowUp" || e.key === "w") {
            this.setProbeDepth(this.probeDepthKm - w.maxDepthKm * 0.08, true);
          }
        } else if (this.save.activeMode === "volume" && (e.key === " " || e.key === "Enter")) {
          e.preventDefault();
          const w = WORLD_BY_ID[this.save.activeWorld];
          this.addWaterSphere(w.sphereStepX);
        }
      });
      document.body.addEventListener("click", (e) => {
        const target = e.target;
        const glossaryBtn = target?.closest("[data-glossary-id]");
        if (glossaryBtn) {
          const termId = glossaryBtn.dataset.glossaryId;
          if (termId) {
            this.audio.playClick();
            this.openGlossaryModal(termId);
          }
        }
      });
    }
    handleCanvasPointerDown(e) {
      if (this.screen !== "playing") return;
      if (!this.modalBackdrop.classList.contains("hidden")) return;
      this.audio.unlockAndStartBgm();
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (this.save.activeMode === "depth") {
        const col = this.renderer.depthColumnRect;
        if (x >= col.x - 30 && x <= col.x + col.w + 30 && y >= col.y - 16 && y <= col.y + col.h + 16) {
          this.isDraggingProbe = true;
          this.updateProbeFromY(y, true);
        }
      } else if (this.save.activeMode === "volume") {
        const t = this.renderer.volumeTapTarget;
        const dist = Math.hypot(x - t.x, y - t.y);
        if (dist <= t.r) {
          const w = WORLD_BY_ID[this.save.activeWorld];
          this.addWaterSphere(w.sphereStepX);
        }
      }
    }
    handleCanvasPointerMove(e) {
      if (!this.isDraggingProbe || this.save.activeMode !== "depth") return;
      const rect = this.canvas.getBoundingClientRect();
      const y = e.clientY - rect.top;
      this.updateProbeFromY(y, false);
    }
    updateProbeFromY(y, forcePing) {
      const col = this.renderer.depthColumnRect;
      const frac = Math.max(0, Math.min(1, (y - col.y) / Math.max(1, col.h)));
      const w = WORLD_BY_ID[this.save.activeWorld];
      this.setProbeDepth(frac * w.maxDepthKm, forcePing);
    }
    setProbeDepth(km, forcePing) {
      const w = WORLD_BY_ID[this.save.activeWorld];
      this.probeDepthKm = Math.max(0, Math.min(w.maxDepthKm, km));
      const frac = this.probeDepthKm / Math.max(1, w.maxDepthKm);
      if (forcePing || Math.abs(this.probeDepthKm - this.lastSonarPingDepth) >= w.maxDepthKm * 0.14) {
        this.lastSonarPingDepth = this.probeDepthKm;
        this.audio.playSonarPing(frac);
        const col = this.renderer.depthColumnRect;
        this.sonarPulses.push({
          x: col.x + col.w * 0.5,
          y: col.y + frac * col.h,
          age: 0,
          maxAge: 0.9
        });
      }
      const wp = this.save.worldProgress[w.id];
      const tolerance = Math.max(2.5, w.maxDepthKm * 0.09);
      let newlyFound = false;
      for (const hs of w.hotspots) {
        if (!wp.discoveredHotspots.includes(hs.id) && Math.abs(this.probeDepthKm - hs.depthKm) <= tolerance) {
          wp.discoveredHotspots.push(hs.id);
          this.save.score += 35;
          newlyFound = true;
          this.audio.playQuizCorrect();
          this.showToast(`Sonar Discovery: ${hs.label}! (+35 LOG)`);
        }
      }
      if (!wp.depthScanned && wp.discoveredHotspots.length >= w.hotspots.length) {
        wp.depthScanned = true;
        this.save.score += 50;
        this.showToast(`${w.name} Ocean Profile Complete! Quiz Ready!`);
        this.persist();
      } else if (newlyFound) {
        this.persist();
      }
      this.renderLabPanel();
      this.renderWorldStrip();
      this.syncWindowState();
    }
    startMission() {
      this.audio.unlockAndStartBgm();
      this.audio.playWorldUnlock();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      document.getElementById("ui-root")?.classList.remove("hud-hidden");
      this.renderAllUI();
      this.syncWindowState();
      if (!this.save.tutorialDone) {
        this.startTutorial();
      } else {
        this.maybeShowConceptPopup(this.save.activeMode);
      }
    }
    setMode(mode) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.save.activeMode = mode;
      if (mode === "depth") {
        const w = WORLD_BY_ID[this.save.activeWorld];
        this.probeDepthKm = Math.min(w.maxDepthKm * 0.15, w.maxDepthKm);
      }
      this.renderAllUI();
      this.persist();
      this.syncWindowState();
      this.maybeShowConceptPopup(mode);
    }
    selectWorld(worldId) {
      this.audio.unlockAndStartBgm();
      if (!this.save.unlockedWorlds.includes(worldId)) {
        this.audio.playQuizHint();
        this.showToast(`Complete the previous world\u2019s Habitability Quiz to unlock ${WORLD_BY_ID[worldId].name}!`);
        return;
      }
      this.audio.playClick();
      this.save.activeWorld = worldId;
      const w = WORLD_BY_ID[worldId];
      this.probeDepthKm = Math.min(w.maxDepthKm * 0.15, w.maxDepthKm);
      this.scaleFlash.active = false;
      this.renderAllUI();
      this.persist();
      this.syncWindowState();
    }
    addWaterSphere(amountX) {
      this.audio.unlockAndStartBgm();
      const w = WORLD_BY_ID[this.save.activeWorld];
      const wp = this.save.worldProgress[w.id];
      const prev = wp.stackedWaterX;
      const next = Math.min(w.waterVolumeEarthX, Math.round((prev + amountX) * 1e3) / 1e3);
      if (next <= prev && wp.volumeLogged) {
        this.triggerScaleFlash(w);
        return;
      }
      wp.stackedWaterX = next;
      const stepIdx = Math.round(next / Math.max(0.01, w.sphereStepX));
      this.audio.playSphereStack(stepIdx);
      if (next >= w.waterVolumeEarthX - 1e-3) {
        wp.stackedWaterX = w.waterVolumeEarthX;
        if (!wp.volumeLogged) {
          wp.volumeLogged = true;
          this.save.score += 60;
          this.showToast(`Logged ${w.name}: ${w.waterRangeLabel} (+60 LOG)`);
        }
        this.triggerScaleFlash(w);
        this.persist();
      }
      this.renderAllUI();
      this.syncWindowState();
    }
    resetWaterStack() {
      const w = WORLD_BY_ID[this.save.activeWorld];
      const wp = this.save.worldProgress[w.id];
      wp.stackedWaterX = 0;
      this.audio.playClick();
      this.renderLabPanel();
      this.syncWindowState();
    }
    triggerScaleFlash(w) {
      this.audio.playScaleFlash();
      this.scaleFlash = {
        active: true,
        elapsed: 0,
        duration: 2.8,
        label: `${w.name.toUpperCase()}: ${w.waterRangeLabel}`
      };
    }
    maybeShowConceptPopup(conceptId) {
      if (!this.save.tutorialDone) return;
      if (this.save.seenConcepts.includes(conceptId)) return;
      const popup = CONCEPT_POPUPS[conceptId];
      if (!popup) return;
      this.save.seenConcepts.push(conceptId);
      this.persist();
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">${popup.kicker}</div>
          <h2 class="modal-title">${popup.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>${popup.body}</p>
        <div class="hint-box"><strong>Plain-Language Picture:</strong> ${popup.analogy}</div>
        <div class="workflow-tag"><strong>Real-World Science Tool:</strong> ${popup.realWorldTool}</div>
      </div>
      <div class="modal-footer">
        <button id="modal-concept-ok" class="btn-primary" type="button">Got It \u2014 Continue Lab</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-concept-ok")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
      });
    }
    startTutorial() {
      this.tutorialStepIndex = 0;
      this.save.activeMode = "volume";
      this.renderAllUI();
    }
    renderTutorialBannerHtml() {
      if (this.tutorialStepIndex === null) return "";
      const step = TUTORIAL_STEPS[this.tutorialStepIndex];
      const isLast = this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
      return `
      <div class="tutorial-banner" role="region" aria-label="Interactive Tutorial">
        <div class="tut-kicker">${step.kicker}</div>
        <div class="tut-title">${step.title}</div>
        <div class="tut-body">${step.body}</div>
        <div class="tut-actions">
          <button id="tut-skip" class="btn-secondary" type="button">Skip</button>
          <button id="tut-next" class="btn-primary" type="button">${isLast ? "Finish Guide" : "Next \u2192"}</button>
        </div>
      </div>
    `;
    }
    bindTutorialBannerEvents() {
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        this.audio.playClick();
        this.finishTutorial();
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        this.audio.playClick();
        if (this.tutorialStepIndex === null) return;
        if (this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1) {
          this.finishTutorial();
        } else {
          this.tutorialStepIndex += 1;
          const step = TUTORIAL_STEPS[this.tutorialStepIndex];
          if (step.highlightMode) {
            this.save.activeMode = step.highlightMode;
          }
          this.renderAllUI();
        }
      });
    }
    finishTutorial() {
      this.tutorialStepIndex = null;
      this.save.tutorialDone = true;
      this.save.activeMode = "volume";
      this.renderAllUI();
      this.persist();
    }
    openQuizModal(worldId) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.activeQuizWorld = worldId;
      this.activeQuizIndex = 0;
      this.quizFeedback = null;
      this.renderQuizModal();
    }
    renderQuizModal() {
      if (!this.activeQuizWorld) return;
      const world = WORLD_BY_ID[this.activeQuizWorld];
      const q = world.quiz[this.activeQuizIndex];
      const total = world.quiz.length;
      const nextWorld = WORLDS[world.order + 1];
      const unlockCopy = nextWorld ? `Pass this quiz to unlock ${nextWorld.name}!` : "Final Frontier Quiz \u2014 Complete your Solar System Water Inventory!";
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">${world.name} Habitability Quiz \u2022 Question ${this.activeQuizIndex + 1} / ${total}</div>
          <h2 class="modal-title">${q.prompt}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="font-size:12.5px; color:#7dd3fc;">${unlockCopy}</p>
        <div class="quiz-options">
          ${q.options.map(
        (opt, idx) => `
            <button class="quiz-opt ${this.quizFeedback?.type === "correct" && idx === q.correctIndex ? "correct" : ""}" data-opt="${idx}" type="button">${opt}</button>
          `
      ).join("")}
        </div>
        ${this.quizFeedback ? `<div class="hint-box ${this.quizFeedback.type === "correct" ? "success" : ""}" style="margin-top:10px;">
                 <strong>${this.quizFeedback.type === "correct" ? "Discovery Confirmed!" : "Gentle Astrobiology Hint:"}</strong> ${this.quizFeedback.text}
               </div>` : ""}
      </div>
      <div class="modal-footer">
        <button id="quiz-close" class="btn-secondary" type="button">Back to Lab</button>
        ${this.quizFeedback?.type === "correct" ? `<button id="quiz-continue" class="btn-primary" type="button">${this.activeQuizIndex + 1 < total ? "Next Question \u2192" : nextWorld ? `Unlock ${nextWorld.name} \u2192` : "Complete Inventory \u2192"}</button>` : ""}
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("quiz-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
      });
      this.modalCard.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.quizFeedback?.type === "correct") return;
          const idx = Number(btn.dataset.opt);
          if (idx === q.correctIndex) {
            this.audio.playQuizCorrect();
            this.quizFeedback = { type: "correct", text: q.explanation };
            this.renderQuizModal();
          } else {
            this.audio.playQuizHint();
            btn.classList.add("wrong-try");
            this.quizFeedback = { type: "hint", text: q.hint };
            this.renderQuizModal();
          }
        });
      });
      document.getElementById("quiz-continue")?.addEventListener("click", () => {
        if (this.activeQuizIndex + 1 < total) {
          this.audio.playClick();
          this.activeQuizIndex += 1;
          this.quizFeedback = null;
          this.renderQuizModal();
        } else {
          this.completeWorldQuiz(world);
        }
      });
    }
    completeWorldQuiz(world) {
      const wp = this.save.worldProgress[world.id];
      if (!wp.quizPassed) {
        wp.quizPassed = true;
        this.save.score += 100;
      }
      const nextWorld = WORLDS[world.order + 1];
      this.closeModal();
      if (nextWorld) {
        if (!this.save.unlockedWorlds.includes(nextWorld.id)) {
          this.save.unlockedWorlds.push(nextWorld.id);
          this.save.userRanking.push(nextWorld.id);
          this.save.rankingVerified = false;
        }
        this.save.activeWorld = nextWorld.id;
        this.save.activeMode = "volume";
        this.audio.playWorldUnlock();
        this.showToast(`Unlocked ${nextWorld.name}! Ready to measure its hidden ocean!`);
      } else {
        this.audio.playWorldUnlock();
        this.openVictoryModal();
      }
      this.persist();
      this.renderAllUI();
      this.syncWindowState();
    }
    openVictoryModal() {
      const totalX = TOTAL_SOLAR_SYSTEM_WATER_X.toFixed(1);
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">Mission Milestone \u2022 All 7 Ocean Worlds Surveyed</div>
          <h2 class="modal-title">Solar System Water Inventory Complete!</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>Congratulations, Chief Astrobiology Oceanographer! Across these 7 worlds, you inventoried roughly <strong>${totalX}\xD7 Earth\u2019s liquid oceans</strong>\u2014and discovered that Earth holds less than 2% of the liquid water in our Solar System!</p>
        <div class="hint-box success">
          <strong>Key Scientific Takeaway:</strong> Ganymede is the wettest world (25\xD7+ Earth), while Europa and Enceladus lead the search for extraterrestrial life because tidal heating connects their liquid oceans directly to warm, mineral-rich rocky seafloors.
        </div>
        <p style="margin-top:10px;">Keep exploring any world\u2019s Pressure-Depth Diagram or refine your Habitability Ranking in Lab 3!</p>
      </div>
      <div class="modal-footer">
        <button id="victory-hab" class="btn-secondary" type="button">Open Habitability Lab</button>
        <button id="victory-ok" class="btn-primary" type="button">Keep Exploring</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("victory-ok")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
      });
      document.getElementById("victory-hab")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
        this.setMode("habitability");
      });
    }
    openGlossaryModal(focusTermId) {
      const terms = focusTermId ? [
        ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
        ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId)
      ] : GLOSSARY_TERMS;
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">K\u201312 Plain-Language Field Guide</div>
          <h2 class="modal-title">Astrobiology & Oceanography Glossary</h2>
        </div>
      </div>
      <div class="modal-body">
        <div class="glossary-grid">
          ${terms.map(
        (t) => `
            <div class="glossary-entry" style="${t.id === focusTermId ? "border-color:#fbbf24; background:rgba(245,158,11,0.14);" : ""}">
              <div class="term">${t.term}</div>
              <div class="def">${t.shortDef}</div>
              <div class="def" style="color:#fef3c7; margin-top:4px;"><em>Everyday picture:</em> ${t.kidFriendlyAnalogy}</div>
            </div>
          `
      ).join("")}
        </div>
      </div>
      <div class="modal-footer">
        <button id="glossary-close" class="btn-primary" type="button">Close Glossary</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("glossary-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
      });
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      this.activeQuizWorld = null;
      this.tutorialStepIndex = null;
    }
    moveRankingItem(index, delta) {
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= this.save.userRanking.length) return;
      this.audio.playClick();
      const arr = [...this.save.userRanking];
      const tmp = arr[index];
      arr[index] = arr[nextIdx];
      arr[nextIdx] = tmp;
      this.save.userRanking = arr;
      this.save.rankingVerified = false;
      this.renderLabPanel();
      this.persist();
    }
    verifyRanking() {
      const expected = [...this.save.unlockedWorlds].sort(
        (a, b) => WORLD_BY_ID[b].habitabilityScore - WORLD_BY_ID[a].habitabilityScore
      );
      const matches = this.save.userRanking.every((id, i) => id === expected[i]);
      if (matches) {
        this.audio.playWorldUnlock();
        if (!this.save.rankingVerified) {
          this.save.rankingVerified = true;
          this.save.score += 80;
          this.persist();
        }
        this.showToast("Perfect Habitability Ranking! Energy + Water + Rock Chemistry nailed! (+80 LOG)");
      } else {
        this.audio.playQuizHint();
        const topExpected = WORLD_BY_ID[expected[0]];
        this.showToast(
          `Close! Hint: ${topExpected.name} leads right now (${topExpected.habitabilityScore}/100) because of its strong energy + rock-water contact.`
        );
      }
      this.renderLabPanel();
      this.syncWindowState();
    }
    renderAllUI() {
      this.hudScore.textContent = String(this.save.score);
      this.hudMissionProgress.textContent = `${this.save.unlockedWorlds.length} / ${WORLDS.length} Worlds Unlocked`;
      this.modeTabs.forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.mode === this.save.activeMode);
      });
      this.renderLabPanel();
      this.renderWorldStrip();
    }
    renderWorldStrip() {
      this.worldStrip.innerHTML = WORLDS.map((w) => {
        const unlocked = this.save.unlockedWorlds.includes(w.id);
        const active = this.save.activeWorld === w.id;
        const wp = this.save.worldProgress[w.id];
        const completed = wp.volumeLogged && wp.depthScanned && wp.quizPassed;
        const sub = !unlocked ? "Locked" : completed ? "\u2713 Surveyed" : wp.volumeLogged ? `${w.waterVolumeEarthX}\xD7 H\u2082O` : "Ready";
        return `
        <button class="world-chip ${active ? "active" : ""} ${unlocked ? "" : "locked"} ${completed ? "completed" : ""}" data-world="${w.id}" type="button" role="tab" aria-selected="${active}">
          <img src="${w.spritePath}" alt="${w.name}" />
          <span>
            ${w.name}
            <span class="chip-sub">${sub}</span>
          </span>
        </button>
      `;
      }).join("");
      this.worldStrip.querySelectorAll(".world-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.world;
          this.selectWorld(id);
        });
      });
    }
    renderLabPanel() {
      const w = WORLD_BY_ID[this.save.activeWorld];
      const wp = this.save.worldProgress[w.id];
      const pct = Math.min(100, Math.round(wp.stackedWaterX / w.waterVolumeEarthX * 100));
      const tutorialHtml = this.renderTutorialBannerHtml();
      if (this.save.activeMode === "volume") {
        const stepLabel = w.sphereStepX < 1 ? `+${w.sphereStepX}\xD7 Sphere` : `+${w.sphereStepX}\xD7 Earth`;
        const bigBtn = w.sphereBigStepX ? `<button id="btn-stack-big" class="btn-secondary" type="button">+${w.sphereBigStepX}\xD7 Batch</button>` : "";
        const nextWorld = WORLDS[w.order + 1];
        const quizReady = wp.volumeLogged && wp.depthScanned;
        this.labPanel.innerHTML = `
        ${tutorialHtml}
        <div class="panel-kicker">${w.parentBody} \u2022 Water Volume Lab</div>
        <h2 class="panel-title">${w.name}</h2>
        <p class="panel-desc">${w.waterSummary}</p>

        <div class="metric-grid">
          <div class="metric-box">
            <span class="k">Target Volume</span>
            <span class="v mono">${w.waterRangeLabel.split(" ")[0]}</span>
          </div>
          <div class="metric-box">
            <span class="k">Logged Sphere</span>
            <span class="v mono">${pct}%</span>
          </div>
        </div>

        <div class="progress-bar-wrap" aria-label="Water volume logging progress">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>

        <div class="control-stack">
          <div class="control-row">
            <button id="btn-stack-step" class="btn-primary" type="button">${wp.volumeLogged ? "Trigger Scale Flash" : stepLabel}</button>
            ${bigBtn}
          </div>
          ${wp.stackedWaterX > 0 && !wp.volumeLogged ? `<button id="btn-stack-reset" class="btn-secondary btn-small" type="button">Reset Sphere</button>` : ""}
        </div>

        <div class="workflow-tag">
          <strong>Spacecraft Data:</strong> ${w.instrumentNote}
          (<button class="glossary-link" data-glossary-id="subsurface-ocean" type="button">subsurface ocean</button>)
        </div>

        <div class="control-stack">
          <div class="checklist-row ${wp.volumeLogged ? "done" : ""}">
            <span>${wp.volumeLogged ? "\u2713" : "\u25CB"}</span>
            <span>1. Match water sphere volume</span>
          </div>
          <div class="checklist-row ${wp.depthScanned ? "done" : ""}">
            <span>${wp.depthScanned ? "\u2713" : "\u25CB"}</span>
            <span>2. Scan Ocean Depth hotspots (${wp.discoveredHotspots.length}/${w.hotspots.length})</span>
          </div>
          ${!wp.depthScanned ? `<button id="btn-go-depth" class="btn-secondary" type="button">Open Ocean Depth Diagram \u2192</button>` : `<button id="btn-open-quiz" class="btn-primary ${wp.quizPassed ? "btn-success" : "btn-gold"}" type="button">${wp.quizPassed ? "Replay Habitability Quiz \u2713" : nextWorld ? `Take Quiz to Unlock ${nextWorld.name} \u2192` : "Take Final Habitability Quiz \u2192"}</button>`}
        </div>
      `;
        document.getElementById("btn-stack-step")?.addEventListener("click", () => {
          this.addWaterSphere(w.sphereStepX);
        });
        document.getElementById("btn-stack-big")?.addEventListener("click", () => {
          if (w.sphereBigStepX) this.addWaterSphere(w.sphereBigStepX);
        });
        document.getElementById("btn-stack-reset")?.addEventListener("click", () => {
          this.resetWaterStack();
        });
        document.getElementById("btn-go-depth")?.addEventListener("click", () => {
          this.setMode("depth");
        });
        document.getElementById("btn-open-quiz")?.addEventListener("click", () => {
          this.openQuizModal(w.id);
        });
        this.bindTutorialBannerEvents();
        if (quizReady && !wp.quizPassed) {
        }
        return;
      }
      if (this.save.activeMode === "depth") {
        const frac = this.probeDepthKm / Math.max(1, w.maxDepthKm);
        const currentPressureMpa = Math.round(frac * w.maxPressureMpa * 10) / 10;
        const currentAtm = Math.round(currentPressureMpa * 9.87);
        const nextWorld = WORLDS[w.order + 1];
        let currentZone = "Rocky Core";
        if (this.probeDepthKm <= w.iceShellKm && w.iceShellKm > 0) {
          currentZone = "Frozen Ice Shell";
        } else if (this.probeDepthKm <= w.iceShellKm + w.oceanDepthKm) {
          currentZone = "Liquid Ocean";
        } else if (w.highPressureIceKm > 0 && this.probeDepthKm <= w.iceShellKm + w.oceanDepthKm + w.highPressureIceKm) {
          currentZone = "High-Pressure Ice";
        }
        this.labPanel.innerHTML = `
        ${tutorialHtml}
        <div class="panel-kicker">${w.name} \u2022 Pressure-Depth Sonar</div>
        <h2 class="panel-title">Depth: <span class="mono">${Math.round(this.probeDepthKm)} km</span></h2>

        <div class="depth-slider-wrap">
          <div style="display:flex; justify-content:space-between; font-size:12px; color:#bae6fd;">
            <span>Drag Sonar Probe or Slide</span>
            <span class="mono">${currentZone}</span>
          </div>
          <input id="depth-slider" type="range" min="0" max="${w.maxDepthKm}" step="${w.maxDepthKm <= 60 ? 0.5 : 2}" value="${this.probeDepthKm}" aria-label="Sonar probe depth in kilometers" />
        </div>

        <div class="metric-grid">
          <div class="metric-box">
            <span class="k">Pressure (<button class="glossary-link" data-glossary-id="megapascals" type="button">MPa</button>)</span>
            <span class="v mono">${currentPressureMpa} MPa</span>
          </div>
          <div class="metric-box">
            <span class="k">Earth Atmospheres</span>
            <span class="v mono">~${currentAtm.toLocaleString()}\xD7</span>
          </div>
        </div>

        <p class="panel-desc">${w.pressureAnalogy}</p>

        <div class="workflow-tag">
          <strong>Seafloor:</strong> ${w.seafloorSummary}
        </div>

        <div class="control-stack">
          <div class="panel-kicker">Sonar Hotspots (${wp.discoveredHotspots.length}/${w.hotspots.length})</div>
          ${w.hotspots.map((hs) => {
          const found = wp.discoveredHotspots.includes(hs.id);
          return `
              <div class="checklist-row ${found ? "done" : ""}" style="flex-direction:column; align-items:flex-start; gap:3px;">
                <div><strong>${found ? "\u2713" : "\u25CE"} ${hs.label}</strong> <span class="mono" style="font-size:11px; color:#7dd3fc;">(${hs.depthKm} km)</span></div>
                <div style="font-size:12px; color:#bae6fd;">${found ? hs.detail : "Move the Sonar Probe to this depth to scan!"}</div>
                ${found && hs.glossaryTermId ? `<button class="glossary-link" data-glossary-id="${hs.glossaryTermId}" type="button" style="font-size:12px;">Define term \u2192</button>` : ""}
              </div>
            `;
        }).join("")}
        </div>

        ${wp.depthScanned ? `<button id="btn-depth-quiz" class="btn-primary ${wp.quizPassed ? "btn-success" : "btn-gold"}" type="button">${wp.quizPassed ? "Replay Habitability Quiz \u2713" : nextWorld ? `Take Quiz to Unlock ${nextWorld.name} \u2192` : "Take Final Quiz \u2192"}</button>` : `<button id="btn-autoscan" class="btn-secondary btn-small" type="button">Jump Probe to Next Hotspot</button>`}
      `;
        const slider = document.getElementById("depth-slider");
        slider?.addEventListener("input", () => {
          this.setProbeDepth(Number(slider.value), false);
        });
        document.getElementById("btn-autoscan")?.addEventListener("click", () => {
          const nextHs = w.hotspots.find((hs) => !wp.discoveredHotspots.includes(hs.id));
          if (nextHs) {
            this.setProbeDepth(nextHs.depthKm, true);
          }
        });
        document.getElementById("btn-depth-quiz")?.addEventListener("click", () => {
          this.openQuizModal(w.id);
        });
        this.bindTutorialBannerEvents();
        return;
      }
      const expectedOrder = [...this.save.unlockedWorlds].sort(
        (a, b) => WORLD_BY_ID[b].habitabilityScore - WORLD_BY_ID[a].habitabilityScore
      );
      this.labPanel.innerHTML = `
      ${tutorialHtml}
      <div class="panel-kicker">Astrobiology Lab \u2022 Energy + Water</div>
      <h2 class="panel-title">Habitability Ranking</h2>
      <p class="panel-desc">
        Rank your unlocked worlds from <strong>#1 Most Habitable</strong> to lowest by combining <strong>Liquid Water</strong> +
        <button class="glossary-link" data-glossary-id="tidal-heating" type="button">Energy</button> +
        <button class="glossary-link" data-glossary-id="hydrothermal-vents" type="button">Rock Contact</button>.
      </p>

      <div class="rank-list">
        ${this.save.userRanking.map((id, idx) => {
        const rw = WORLD_BY_ID[id];
        const isMatched = this.save.rankingVerified && expectedOrder[idx] === id;
        return `
            <div class="rank-item ${isMatched ? "matched" : ""}">
              <div class="rank-num mono">#${idx + 1}</div>
              <div class="rank-info">
                <div class="rank-name">${rw.name} <span class="mono" style="color:#fbbf24; font-size:12px;">(${rw.habitabilityScore}/100)</span></div>
                <div class="rank-meta">${rw.waterVolumeEarthX}\xD7 H\u2082O \u2022 ${rw.energySources[0]}</div>
              </div>
              <div class="rank-btns">
                <button class="icon-btn" data-rank-up="${idx}" ${idx === 0 ? "disabled" : ""} type="button" aria-label="Move ${rw.name} up">\u2191</button>
                <button class="icon-btn" data-rank-down="${idx}" ${idx === this.save.userRanking.length - 1 ? "disabled" : ""} type="button" aria-label="Move ${rw.name} down">\u2193</button>
              </div>
            </div>
          `;
      }).join("")}
      </div>

      <button id="btn-verify-rank" class="btn-primary ${this.save.rankingVerified ? "btn-success" : ""}" type="button">${this.save.rankingVerified ? "Ranking Verified \u2713" : "Check Habitability Ranking"}</button>

      <div class="workflow-tag">
        <strong>${w.name} Energy Budget:</strong> ${w.energySources.join(" \u2022 ")}. ${w.habitabilityNote}
      </div>
    `;
      this.labPanel.querySelectorAll("[data-rank-up]").forEach((btn) => {
        btn.addEventListener("click", () => this.moveRankingItem(Number(btn.dataset.rankUp), -1));
      });
      this.labPanel.querySelectorAll("[data-rank-down]").forEach((btn) => {
        btn.addEventListener("click", () => this.moveRankingItem(Number(btn.dataset.rankDown), 1));
      });
      document.getElementById("btn-verify-rank")?.addEventListener("click", () => {
        this.verifyRanking();
      });
      this.bindTutorialBannerEvents();
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 3400);
    }
    syncMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    step(dt) {
      if (this.paused) return;
      this.time += dt;
      if (this.scaleFlash.active) {
        this.scaleFlash.elapsed += dt;
        if (this.scaleFlash.elapsed >= this.scaleFlash.duration) {
          this.scaleFlash.active = false;
        }
      }
      for (let i = this.sonarPulses.length - 1; i >= 0; i--) {
        this.sonarPulses[i].age += dt;
        if (this.sonarPulses[i].age >= this.sonarPulses[i].maxAge) {
          this.sonarPulses.splice(i, 1);
        }
      }
    }
    loop(nowMs) {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastRafMs) / 1e3));
      this.lastRafMs = nowMs;
      this.step(dt);
      this.renderer.render(
        {
          screen: this.screen,
          activeWorld: this.save.activeWorld,
          activeMode: this.save.activeMode,
          unlockedWorlds: this.save.unlockedWorlds,
          worldProgress: this.save.worldProgress,
          probeDepthKm: this.probeDepthKm,
          scaleFlash: this.scaleFlash,
          sonarPulses: this.sonarPulses,
          time: this.time
        },
        dt
      );
      requestAnimationFrame((ts) => this.loop(ts));
    }
    syncWindowState() {
      if (!window.game) return;
      const progressVals = Object.values(this.save.worldProgress);
      window.game.state = {
        screen: this.screen,
        score: this.save.score,
        lives: 1,
        player: {
          activeWorld: this.save.activeWorld,
          activeMode: this.save.activeMode,
          unlockedCount: this.save.unlockedWorlds.length,
          loggedVolumes: progressVals.filter((p) => p.volumeLogged).length,
          scannedDepths: progressVals.filter((p) => p.depthScanned).length,
          quizzesPassed: progressVals.filter((p) => p.quizPassed).length,
          probeDepthKm: Math.round(this.probeDepthKm * 10) / 10
        }
      };
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: 0,
          lives: 1,
          player: {
            activeWorld: "earth",
            activeMode: "volume",
            unlockedCount: 1,
            loggedVolumes: 0,
            scannedDepths: 0,
            quizzesPassed: 0,
            probeDepthKm: this.probeDepthKm
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderer.render(
            {
              screen: this.screen,
              activeWorld: this.save.activeWorld,
              activeMode: this.save.activeMode,
              unlockedWorlds: this.save.unlockedWorlds,
              worldProgress: this.save.worldProgress,
              probeDepthKm: this.probeDepthKm,
              scaleFlash: this.scaleFlash,
              sonarPulses: this.sonarPulses,
              time: this.time
            },
            dt
          );
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        }
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new OceansBeyondEarthApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL2RhdGEvd29ybGRzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFBFTlRBVE9OSUNfSFogPSBbMjYxLjYzLCAyOTMuNjYsIDMyOS42MywgMzkyLjAsIDQ0MC4wLCA1MjMuMjUsIDU4Ny4zMywgNjU5LjI1LCA3ODMuOTldO1xuXG5leHBvcnQgY2xhc3MgT2NlYW5BdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnb2NlYW5zX2JleW9uZF9lYXJ0aF9tdXRlZCcsXG4gIH0pO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21pY19zb25hcl9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW8gZmlsZSBtaXNzaW5nIG9yIGJsb2NrZWQ7IHByb2NlZHVyYWwgU0ZYIHN0aWxsIHdvcmsgY2xlYW5seS5cbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1hbmFnZXIuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gIH1cblxuICBwbGF5U3BoZXJlU3RhY2soc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxID0gUEVOVEFUT05JQ19IWltNYXRoLmFicyhzdGVwSW5kZXgpICUgUEVOVEFUT05JQ19IWi5sZW5ndGhdO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvdmVydG9uZSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4wMTUsIG5vdyArIDAuMjIpO1xuXG4gICAgb3ZlcnRvbmUudHlwZSA9ICdzaW5lJztcbiAgICBvdmVydG9uZS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDIsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBvdmVydG9uZS5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuXG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3ZlcnRvbmUuc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjM2KTtcbiAgICBvdmVydG9uZS5zdG9wKG5vdyArIDAuMzYpO1xuICB9XG5cbiAgcGxheVNjYWxlRmxhc2goKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMjkzLjY2LCA0NDAuMCwgNTg3LjMzLCA4ODAuMF07XG4gICAgbm90ZXMuZm9yRWFjaCgoaHosIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpZHggPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShoeiwgbm93ICsgaWR4ICogMC4wNTUpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDU1KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBub3cgKyBpZHggKiAwLjA1NSArIDAuMDMpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDU1ICsgMC43Mik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaWR4ICogMC4wNTUpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaWR4ICogMC4wNTUgKyAwLjc1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlTb25hclBpbmcoZGVwdGhGcmFjdGlvbiA9IDAuNSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gOTIwIC0gZGVwdGhGcmFjdGlvbiAqIDQ0MDtcblxuICAgIC8vIE1haW4gcGluZyArIHN1YnRsZSBlY2hvXG4gICAgWzAsIDAuMjRdLmZvckVhY2goKG9mZnNldCwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cgKyBvZmZzZXQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMC45Niwgbm93ICsgb2Zmc2V0ICsgMC4zMik7XG5cbiAgICAgIGNvbnN0IHBlYWsgPSBpID09PSAwID8gMC4xNiA6IDAuMDY7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIG9mZnNldCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVhaywgbm93ICsgb2Zmc2V0ICsgMC4wMTIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIG9mZnNldCArIDAuNDIpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIG9mZnNldCk7XG4gICAgICBvc2Muc3RvcChub3cgKyBvZmZzZXQgKyAwLjQ0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlRdWl6Q29ycmVjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV0uZm9yRWFjaCgoaHosIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShoeiwgbm93ICsgaSAqIDAuMDc1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaSAqIDAuMDc1KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyBpICogMC4wNzUgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wNzUgKyAwLjM1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaSAqIDAuMDc1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjA3NSArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVF1aXpIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIG5vdyArIDAuMjIpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEyLCBub3cgKyAwLjAyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yOCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjMpO1xuICB9XG5cbiAgcGxheVdvcmxkVW5sb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFszMjkuNjMsIDQ0MC4wLCA1MjMuMjUsIDY1OS4yNSwgOTg3Ljc3XS5mb3JFYWNoKChoeiwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShoeiwgbm93ICsgaSAqIDAuMDgpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wOCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgbm93ICsgaSAqIDAuMDggKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wOCArIDAuNyk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjA4KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjA4ICsgMC43Mik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0UG9wdXAsIEdsb3NzYXJ5VGVybSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgaWQ6ICdzdWJzdXJmYWNlLW9jZWFuJyxcbiAgICB0ZXJtOiAnU3Vic3VyZmFjZSBPY2VhbicsXG4gICAgc2hvcnREZWY6ICdBIGdsb2JhbCBzZWEgb2YgbGlxdWlkIHdhdGVyIGhpZGRlbiBiZW5lYXRoIGEgdGhpY2sgZnJvemVuIGNydXN0IG9mIHNvbGlkIGljZS4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTpcbiAgICAgICdUaGluayBvZiBhIGZyb3plbiBwb25kIGluIHdpbnRlciB3aGVyZSBmaXNoIHN0aWxsIHN3aW0gdW5kZXJuZWF0aFx1MjAxNGV4Y2VwdCB0aGUgaWNlIGxpZCBpcyBraWxvbWV0ZXJzIHRoaWNrIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RpZGFsLWhlYXRpbmcnLFxuICAgIHRlcm06ICdUaWRhbCBIZWF0aW5nJyxcbiAgICBzaG9ydERlZjogJ0ludGVybmFsIHdhcm10aCBnZW5lcmF0ZWQgd2hlbiBhIGdpYW50IHBsYW5ldFx1MjAxOXMgZ3Jhdml0eSByZXBlYXRlZGx5IHN0cmV0Y2hlcyBhbmQgc3F1ZWV6ZXMgYSBtb29uXHUyMDE5cyBpbnRlcmlvci4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTpcbiAgICAgICdCZW5kIGEgcGFwZXJjbGlwIGJhY2sgYW5kIGZvcnRoIHF1aWNrbHkgYW5kIGZlZWwgaXQgd2FybSB1cFx1MjAxNEp1cGl0ZXIgYW5kIFNhdHVybiBmbGV4IHRoZWlyIG1vb25zIHRoZSBleGFjdCBzYW1lIHdheS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoeWRyb3RoZXJtYWwtdmVudHMnLFxuICAgIHRlcm06ICdIeWRyb3RoZXJtYWwgVmVudHMnLFxuICAgIHNob3J0RGVmOiAnSG90LCBtaW5lcmFsLXJpY2ggdW5kZXJ3YXRlciBjaGltbmV5cyBvbiBhIHJvY2t5IHNlYWZsb29yIHdoZXJlIGhlYXRlZCB3YXRlciBndXNoZXMgaW50byBhIGNvbGQgb2NlYW4uJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6XG4gICAgICAnTGlrZSB1bmRlcndhdGVyIGdleXNlcnMgdGhhdCBmZWVkIHRocml2aW5nIGVjb3N5c3RlbXMgb24gRWFydGhcdTIwMTlzIGRhcmsgb2NlYW4gZmxvb3Igd2l0aG91dCBuZWVkaW5nIGFueSBzdW5saWdodC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZWdhcGFzY2FscycsXG4gICAgdGVybTogJ01lZ2FwYXNjYWxzIChNUGEpJyxcbiAgICBzaG9ydERlZjogJ0Egc2NpZW50aWZpYyB1bml0IGZvciBtZWFzdXJpbmcgaW50ZW5zZSB3YXRlciBwcmVzc3VyZS4gMSBNUGEgZXF1YWxzIGFib3V0IDEwIHRpbWVzIEVhcnRoXHUyMDE5cyBzZWEtbGV2ZWwgYWlyIHByZXNzdXJlLicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OlxuICAgICAgJ0F0IDEwMCBNUGEgKHRoZSBib3R0b20gb2YgRWFydGhcdTIwMTlzIE1hcmlhbmEgVHJlbmNoKSwgaXQgZmVlbHMgbGlrZSBiYWxhbmNpbmcgMTAwIGVsZXBoYW50cyBvbiB0b3Agb2YgYSBzaW5nbGUgcG9zdGFnZSBzdGFtcCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoaWdoLXByZXNzdXJlLWljZScsXG4gICAgdGVybTogJ0hpZ2gtUHJlc3N1cmUgSWNlIChJY2UgVkkpJyxcbiAgICBzaG9ydERlZjogJ0Egc3VwZXItZGVuc2UgZm9ybSBvZiBpY2UgY3J1c2hlZCBpbnRvIGEgc29saWQgYnkgZXh0cmVtZSBvY2Vhbi1ib3R0b20gcHJlc3N1cmUsIGV2ZW4gd2hlbiB0aGUgd2F0ZXIgaXMgYWJvdmUgZnJlZXppbmcuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6XG4gICAgICAnVW5saWtlIGljZSBjdWJlcyB0aGF0IGZsb2F0IGluIHlvdXIgZHJpbmssIHRoaXMgZXhvdGljIGljZSBzaW5rcyBhbmQgZm9ybXMgYSBzb2xpZCBmcm96ZW4gZmxvb3IgYmVsb3cgc3VwZXItZGVlcCBvY2VhbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3J5b3ZvbGNhbm8nLFxuICAgIHRlcm06ICdDcnlvdm9sY2FubyAvIEljZSBQbHVtZScsXG4gICAgc2hvcnREZWY6ICdBbiBpY3kgZ2V5c2VyIHRoYXQgZXJ1cHRzIGxpcXVpZCB3YXRlciB2YXBvciwgaWNlIGdyYWlucywgYW5kIHNhbHRzIGZyb20gYSBoaWRkZW4gb2NlYW4gb3V0IGludG8gc3BhY2UuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6XG4gICAgICAnU3BhY2VjcmFmdCBjYW4gZmx5IHJpZ2h0IHRocm91Z2ggdGhlc2UgZ2lhbnQgaWN5IGZvdW50YWlucyB0byBcdTIwMUN0YXN0ZVx1MjAxRCBhIG1vb25cdTIwMTlzIGhpZGRlbiBvY2VhbiB3aXRob3V0IGRyaWxsaW5nIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldGhhbmUtbGFrZXMnLFxuICAgIHRlcm06ICdNZXRoYW5lICYgRXRoYW5lIExha2VzJyxcbiAgICBzaG9ydERlZjogJ0NvbGQgc3VyZmFjZSByaXZlcnMgYW5kIHNlYXMgbWFkZSBvZiBsaXF1aWQgbmF0dXJhbCBnYXMgaW5zdGVhZCBvZiB3YXRlciwgZm91bmQgb24gU2F0dXJuXHUyMDE5cyBtb29uIFRpdGFuLicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OlxuICAgICAgJ09uIEVhcnRoLCBtZXRoYW5lIGlzIGFuIGludmlzaWJsZSBnYXNcdTIwMTRidXQgVGl0YW4gaXMgc28gZnJlZXppbmcgY29sZCAoLTE3OSBcdTAwQjBDKSB0aGF0IG1ldGhhbmUgcmFpbnMgZG93biBhbmQgZmlsbHMgbGFrZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmFkaW9nZW5pYy1oZWF0JyxcbiAgICB0ZXJtOiAnUmFkaW9nZW5pYyBIZWF0JyxcbiAgICBzaG9ydERlZjogJ0dlbnRsZSB3YXJtdGggcmVsZWFzZWQgb3ZlciBiaWxsaW9ucyBvZiB5ZWFycyBhcyBuYXR1cmFsbHkgcmFkaW9hY3RpdmUgZWxlbWVudHMgaW5zaWRlIGEgd29ybGRcdTIwMTlzIHJvY2t5IGNvcmUgZGVjYXkuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6XG4gICAgICAnQSBzbG93LWJ1cm5pbmcgZ2VvbG9naWNhbCBoYW5kLXdhcm1lciBkZWVwIGluc2lkZSB3b3JsZHMgbGlrZSBDYWxsaXN0byBhbmQgUGx1dG8gdGhhdCBrZWVwcyBidXJpZWQgc2VhcyBmcm9tIGZyZWV6aW5nIHNvbGlkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYXZpdHktcmFkYXInLFxuICAgIHRlcm06ICdHcmF2aXR5ICYgTWFnbmV0aWMgSW5kdWN0aW9uJyxcbiAgICBzaG9ydERlZjogJ1NwYWNlY3JhZnQgdGVjaG5pcXVlcyB0aGF0IGRldGVjdCBoaWRkZW4gc2FsdHkgb2NlYW5zIGJ5IG1lYXN1cmluZyBzdWJ0bGUgd29iYmxlcyBpbiBncmF2aXR5IGFuZCBtYWduZXRpYyBmaWVsZHMuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6XG4gICAgICAnTGlrZSBnZW50bHkgc2hha2luZyBhIHdyYXBwZWQgZ2lmdCBib3ggdG8gdGVsbCB3aGV0aGVyIHRoZXJlIGlzIGxpcXVpZCBzbG9zaGluZyBhcm91bmQgaW5zaWRlLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIHZvbHVtZToge1xuICAgIGlkOiAndm9sdW1lJyxcbiAgICBraWNrZXI6ICdTeXN0ZW0gQnJpZWZpbmcgXHUyMDIyIFdhdGVyIFZvbHVtZSBMYWInLFxuICAgIHRpdGxlOiAnQ29tcGFyaW5nIE9jZWFucyBhcyBTYXBwaGlyZSBTcGhlcmVzJyxcbiAgICBib2R5OiAnRWFydGhcdTIwMTlzIG9jZWFucyBjb3ZlciA3MSUgb2Ygb3VyIHBsYW5ldCwgeWV0IHRoZXkgYXJlIGFjdHVhbGx5IGEgcmF6b3ItdGhpbiBmaWxtXHUyMDE0YXZlcmFnaW5nIGxlc3MgdGhhbiA0IGttIGRlZXAhIERpc3RhbnQgaWN5IG1vb25zIGhhdmUgb2NlYW5zIHRlbnMgdG8gaHVuZHJlZHMgb2Yga2lsb21ldGVycyBkZWVwLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdJZiB5b3UgZ2F0aGVyZWQgYWxsIG9mIEVhcnRoXHUyMDE5cyBvY2VhbiB3YXRlciBpbnRvIGEgc2luZ2xlIGZsb2F0aW5nIHNhcHBoaXJlIGJhbGwsIGl0IHdvdWxkIGxvb2sgc3VycHJpc2luZ2x5IHNtYWxsIG5leHQgdG8gb3VyIHBsYW5ldFx1MjAxNGFuZCB0aW55IGNvbXBhcmVkIHRvIEdhbnltZWRlXHUyMDE5cyAyNVx1MDBENyB3YXRlciBzcGhlcmUhJyxcbiAgICByZWFsV29ybGRUb29sOlxuICAgICAgJ1JlYWwgYXN0cm9iaW9sb2dpc3RzIGVzdGltYXRlIGhpZGRlbiBvY2VhbiB2b2x1bWVzIHVzaW5nIHNwYWNlY3JhZnQgZ3Jhdml0eSBwYXNzZXMgYW5kIG1hZ25ldGljIGZpZWxkIHNlbnNvcnMuJyxcbiAgfSxcbiAgZGVwdGg6IHtcbiAgICBpZDogJ2RlcHRoJyxcbiAgICBraWNrZXI6ICdTeXN0ZW0gQnJpZWZpbmcgXHUyMDIyIFByZXNzdXJlLURlcHRoIERpYWdyYW0nLFxuICAgIHRpdGxlOiAnRGl2aW5nIEJlbmVhdGggdGhlIEljZSBTaGVsbCcsXG4gICAgYm9keTogJ0RyYWcgdGhlIFNvbmFyIFByb2JlIHVwIGFuZCBkb3duIHRvIHNjYW4gZnJvbSB0aGUgZnJvemVuIGNydXN0IHRvIHRoZSBzZWFmbG9vci4gV2F0Y2ggaG93IHByZXNzdXJlIGNsaW1icyBpbiBNZWdhcGFzY2FscyAoTVBhKSBhbmQgY2hlY2sgd2hldGhlciBsaXF1aWQgd2F0ZXIgdG91Y2hlcyB3YXJtIHJvY2suJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0hpZ2hlciBwcmVzc3VyZSBpc25cdTIwMTl0IGFsd2F5cyBmcm9tIGRlZXBlciB3YXRlciBhbG9uZVx1MjAxNHN0cm9uZ2VyIGdyYXZpdHkgc3F1ZWV6ZXMgd2F0ZXIgaGFyZGVyLCBqdXN0IGxpa2Ugd2VhcmluZyBhIGhlYXZpZXIgYmFja3BhY2suJyxcbiAgICByZWFsV29ybGRUb29sOlxuICAgICAgJ01pc3Npb25zIGxpa2UgRXVyb3BhIENsaXBwZXIgdXNlIGljZS1wZW5ldHJhdGluZyByYWRhciB0byBtYXAgaWNlIHNoZWxsIHRoaWNrbmVzcyBhbmQgbG9jYXRlIHN1YnN1cmZhY2UgbGlxdWlkIHBvY2tldHMuJyxcbiAgfSxcbiAgaGFiaXRhYmlsaXR5OiB7XG4gICAgaWQ6ICdoYWJpdGFiaWxpdHknLFxuICAgIGtpY2tlcjogJ1N5c3RlbSBCcmllZmluZyBcdTIwMjIgSGFiaXRhYmlsaXR5IFJhbmtpbmcnLFxuICAgIHRpdGxlOiAnV2F0ZXIgQWxvbmUgSXNuXHUyMDE5dCBFbm91Z2ggZm9yIExpZmUhJyxcbiAgICBib2R5OiAnVG8gaG9zdCBsaWZlLCBhbiBvY2VhbiBuZWVkcyBib3RoIExpcXVpZCBXYXRlciBBTkQgYW4gRW5lcmd5IFNvdXJjZSAoc3VjaCBhcyBzdW5saWdodCBvciBoeWRyb3RoZXJtYWwgdmVudHMgb24gYSByb2NreSBzZWFmbG9vcikuIFN1cGVyLWRlZXAgb2NlYW5zIGNhbiBnZXQgc2VhbGVkIG9mZiBmcm9tIHJvY2sgYnkgY3J1c2hlZCBIaWdoLVByZXNzdXJlIEljZS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnV2F0ZXIgaXMgdGhlIHN3aW1taW5nIHBvb2wsIGFuZCBlbmVyZ3kgKyByb2NrIG1pbmVyYWxzIGFyZSB0aGUgYmF0dGVyeSBhbmQgZ3JvY2VyaWVzLiBSYW5rIHRoZSB1bmxvY2tlZCB3b3JsZHMgYnkgdGhlaXIgdG90YWwgSGFiaXRhYmlsaXR5IFNjb3JlIScsXG4gICAgcmVhbFdvcmxkVG9vbDpcbiAgICAgICdOQVNBIGFuZCBFU0EgYXN0cm9iaW9sb2dpc3RzIHNjb3JlIG9jZWFuIHdvcmxkcyBieSBjb21iaW5pbmcgV2F0ZXIgVm9sdW1lLCBFbmVyZ3kgRmx1eCwgYW5kIFJvY2stV2F0ZXIgQ2hlbWlzdHJ5LicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAga2lja2VyOiAnV2VsY29tZSwgQXN0cm9iaW9sb2d5IE9jZWFub2dyYXBoZXIgKDEgLyA0KScsXG4gICAgdGl0bGU6ICdJbnZlbnRvcnkgRXZlcnkgT2NlYW4gaW4gdGhlIFNvbGFyIFN5c3RlbScsXG4gICAgYm9keTogJ1lvdXIgbWlzc2lvbiBpcyB0byBtZWFzdXJlIGFuZCBjb21wYXJlIGhpZGRlbiBsaXF1aWQgb2NlYW5zIGFjcm9zcyA3IHdvcmxkc1x1MjAxNGZyb20gRWFydGhcdTIwMTlzIHRoaW4gc3VyZmFjZSBzZWFzIHRvIEdhbnltZWRlXHUyMDE5cyBjb2xvc3NhbCAyNVx1MDBENyBzdWJzdXJmYWNlIG9jZWFuLicsXG4gICAgaGlnaGxpZ2h0TW9kZTogJ3ZvbHVtZScsXG4gICAgYWN0aW9uSGludDogJ0VhcnRoIGlzIHVubG9ja2VkIGZpcnN0IGFzIG91ciAxLjBcdTAwRDcgYmFzZWxpbmUgcmVmZXJlbmNlLicsXG4gIH0sXG4gIHtcbiAgICBraWNrZXI6ICdTdGVwIDIgLyA0IFx1MjAyMiBXYXRlciBTcGhlcmVzIExhYicsXG4gICAgdGl0bGU6ICdTdGFjayBQcm9wb3J0aW9uYWwgU2FwcGhpcmUgV2F0ZXIgU3BoZXJlcycsXG4gICAgYm9keTogJ1VzZSB0aGUgXCIrIEFkZCBXYXRlciBTcGhlcmVcIiBidXR0b25zIHRvIG1hdGNoIGVhY2ggd29ybGRcdTIwMTlzIGVzdGltYXRlZCBvY2VhbiB2b2x1bWUuIFdoZW4geW91IGhpdCB0aGUgdGFyZ2V0LCBhIGdsb3dpbmcgU2NhbGUgRmxhc2ggY29tcGFyZXMgdGhlIHNwaGVyZSBkaXJlY3RseSBhZ2FpbnN0IEVhcnRoIScsXG4gICAgaGlnaGxpZ2h0TW9kZTogJ3ZvbHVtZScsXG4gICAgYWN0aW9uSGludDogJ1RpcDogV2F0Y2ggdGhlIHZvbHVtZXRyaWMgc3BoZXJlIGdyb3cgaW4gdHJ1ZSAzRCBwcm9wb3J0aW9uIGJlc2lkZSBFYXJ0aC4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAzIC8gNCBcdTIwMjIgUHJlc3N1cmUtRGVwdGggU29uYXInLFxuICAgIHRpdGxlOiAnU2NhbiBJY2UgQ3J1c3RzLCBQcmVzc3VyZSAmIFNlYWZsb29ycycsXG4gICAgYm9keTogJ1N3aXRjaCB0byBcIjIuIE9jZWFuIERlcHRoXCIgYW5kIGRyYWcgdGhlIFNvbmFyIFByb2JlIChvciB1c2UgdGhlIGRlcHRoIHNsaWRlcikgdG8gZGlzY292ZXIgZ2xvd2luZyBob3RzcG90c1x1MjAxNGljZSB0aGlja25lc3MsIE1lZ2FwYXNjYWwgcHJlc3N1cmUsIGFuZCBoeWRyb3RoZXJtYWwgdmVudHMuJyxcbiAgICBoaWdobGlnaHRNb2RlOiAnZGVwdGgnLFxuICAgIGFjdGlvbkhpbnQ6ICdUYXAgYW55IGdvbGQgdW5kZXJsaW5lZCBzY2llbmNlIHdvcmQgYW55dGltZSBmb3IgYSBwbGFpbi1sYW5ndWFnZSBkZWZpbml0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBraWNrZXI6ICdTdGVwIDQgLyA0IFx1MjAyMiBVbmxvY2sgRGlzdGFudCBXb3JsZHMgJiBSYW5rIEhhYml0YWJpbGl0eScsXG4gICAgdGl0bGU6ICdQYXNzIFBsYW5ldGFyeSBRdWl6emVzIHRvIFVubG9jayBOZXcgTW9vbnMnLFxuICAgIGJvZHk6ICdPbmNlIHlvdSBsb2cgYSB3b3JsZFx1MjAxOXMgd2F0ZXIgYW5kIHNjYW4gaXRzIG9jZWFuIGRlcHRoLCB0YWtlIGl0cyBzaG9ydCBIYWJpdGFiaWxpdHkgUXVpeiB0byB1bmxvY2sgdGhlIG5leHQgd29ybGQhIFdyb25nIGFuc3dlcnMgYWx3YXlzIGdpdmUgYSBmcmllbmRseSBoaW50IHNvIHlvdSBjYW4gdHJ5IGFnYWluLicsXG4gICAgaGlnaGxpZ2h0TW9kZTogJ2hhYml0YWJpbGl0eScsXG4gICAgYWN0aW9uSGludDogJ1JlYWR5IHRvIGxhdW5jaD8gTGV0XHUyMDE5cyBzdGFydCB3aXRoIEVhcnRoXHUyMDE5cyBiYXNlbGluZSBvY2VhbiEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBXb3JsZERhdGEsIFdvcmxkSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFdvcmxkRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgb3JkZXI6IDAsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBwYXJlbnRCb2R5OiAnM3JkIFBsYW5ldCBmcm9tIHRoZSBTdW4nLFxuICAgIHRhZ2xpbmU6ICdPdXIgMS4wXHUwMEQ3IGJhc2VsaW5lOiBhIHRoaW4sIHN1bmxpdCBzdXJmYWNlIGZpbG0gb2YgbGlxdWlkIHdhdGVyLicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dvcmxkX2VhcnRoLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjMzhiZGY4JyxcbiAgICBkaWFtZXRlckttOiAxMjc0MixcbiAgICB3YXRlclZvbHVtZUVhcnRoWDogMS4wLFxuICAgIHdhdGVyUmFuZ2VMYWJlbDogJzEuMFx1MDBENyBFYXJ0aCBPY2VhbnMgKEJhc2VsaW5lKScsXG4gICAgc3BoZXJlU3RlcFg6IDAuNSxcbiAgICB3YXRlclN1bW1hcnk6XG4gICAgICAnRWFydGggaG9sZHMgYWJvdXQgMS4zMyBiaWxsaW9uIGN1YmljIGtpbG9tZXRlcnMgb2YgbGlxdWlkIG9jZWFuXHUyMDE0eWV0IGNvbXBhcmVkIHRvIEVhcnRoXHUyMDE5cyBtYXNzaXZlIHJvY2t5IGJ1bGssIGl0IGlzIHRoaW5uZXIgdGhhbiB0aGUgc2tpbiBvbiBhbiBhcHBsZS4nLFxuICAgIGluc3RydW1lbnROb3RlOlxuICAgICAgJ09jZWFub2dyYXBoaWMgc2F0ZWxsaXRlcyBhbmQgZGVlcC1zZWEgc3VibWVyc2libGVzIG1hcCBFYXJ0aFx1MjAxOXMgMy43IGttIGF2ZXJhZ2Ugb2NlYW4gZGVwdGggYXMgb3VyIHVuaXZlcnNhbCBydWxlci4nLFxuICAgIGljZVNoZWxsS206IDAsXG4gICAgb2NlYW5EZXB0aEttOiAxMSxcbiAgICBoaWdoUHJlc3N1cmVJY2VLbTogMCxcbiAgICBtYXhEZXB0aEttOiAxMSxcbiAgICBtYXhQcmVzc3VyZU1wYTogMTEwLFxuICAgIGVhcnRoQXRtRXF1aXZhbGVudDogJ34xLDA4NiBFYXJ0aCBhdG1vc3BoZXJlcycsXG4gICAgcHJlc3N1cmVBbmFsb2d5OiAnTGlrZSAxMDAgZWxlcGhhbnRzIHN0YW5kaW5nIG9uIGEgc2luZ2xlIHBvc3RhZ2Ugc3RhbXAgYXQgdGhlIE1hcmlhbmEgVHJlbmNoLicsXG4gICAgdGVtcGVyYXR1cmVSYW5nZTogJy0yIFx1MDBCMEMgdG8gMzAgXHUwMEIwQyAodXAgdG8gNDAwIFx1MDBCMEMgYXQgdmVudHMpJyxcbiAgICBzZWFmbG9vckNvbnRhY3Q6IHRydWUsXG4gICAgc2VhZmxvb3JTdW1tYXJ5OiAnRGlyZWN0IGxpcXVpZCB3YXRlciBjb250YWN0IHdpdGggYWN0aXZlIHZvbGNhbmljIHJvY2t5IGNydXN0IGFuZCBoeWRyb3RoZXJtYWwgdmVudHMuJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VhcnRoLXN1cmZhY2UnLFxuICAgICAgICBkZXB0aEttOiAwLjUsXG4gICAgICAgIGxhYmVsOiAnU3VubGl0IFBob3RpYyBab25lJyxcbiAgICAgICAgZGV0YWlsOiAnU3VubGlnaHQgcG93ZXJzIHBob3Rvc3ludGhlc2lzIGFjcm9zcyB0aGUgdG9wIDIwMCBtZXRlcnMsIGZlZWRpbmcgRWFydGhcdTIwMTlzIHZhc3QgbWFyaW5lIGZvb2Qgd2Vicy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlYXJ0aC10cmVuY2gnLFxuICAgICAgICBkZXB0aEttOiAxMC41LFxuICAgICAgICBsYWJlbDogJ01hcmlhbmEgVHJlbmNoICYgVmVudHMnLFxuICAgICAgICBkZXRhaWw6ICdBdCAxMSBrbSBkZWVwICgxMTAgTVBhKSwgaHlkcm90aGVybWFsIHZlbnRzIHN1cHBvcnQgcmljaCBsaWZlIGV2ZW4gaW4gdG90YWwgZGFya25lc3MuJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdoeWRyb3RoZXJtYWwtdmVudHMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVuZXJneVNvdXJjZXM6IFsnQWJ1bmRhbnQgU3VubGlnaHQnLCAnSHlkcm90aGVybWFsIFZlbnRzJywgJ1BsYXRlIFRlY3RvbmljcyddLFxuICAgIHdhdGVyU2NvcmU6IDM0LFxuICAgIGVuZXJneVNjb3JlOiA0MCxcbiAgICBjaGVtaXN0cnlTY29yZTogMjAsXG4gICAgaGFiaXRhYmlsaXR5U2NvcmU6IDk0LFxuICAgIGhhYml0YWJpbGl0eU5vdGU6ICdHb2xkIHN0YW5kYXJkIGZvciBsaWZlOiBzdW5saXQgc3VyZmFjZSBvY2VhbnMgcGx1cyBhY3RpdmUgaHlkcm90aGVybWFsIHJvY2t5IHNlYWZsb29ycy4nLFxuICAgIHF1aXo6IFtcbiAgICAgIHtcbiAgICAgICAgcHJvbXB0OiAnRXZlbiB0aG91Z2ggb2NlYW5zIGNvdmVyIDcxJSBvZiBFYXJ0aFx1MjAxOXMgc3VyZmFjZSwgaG93IHRoaWNrIGlzIEVhcnRoXHUyMDE5cyB3YXRlciBsYXllciBjb21wYXJlZCB0byB0aGUgd2hvbGUgcGxhbmV0PycsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICAnQSB2ZXJ5IHRoaW4gc3VyZmFjZSBmaWxtLCBhdmVyYWdpbmcgbGVzcyB0aGFuIDQga20gZGVlcCcsXG4gICAgICAgICAgJ01vcmUgdGhhbiBoYWxmd2F5IHRvIEVhcnRoXHUyMDE5cyBjZW50ZXInLFxuICAgICAgICAgICdPdmVyIDIwMCBrbSBkZWVwIGV2ZXJ5d2hlcmUnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdUaGluayBvZiB0aGUgc2tpbiBvbiBhbiBhcHBsZSEgRWFydGhcdTIwMTlzIGRpYW1ldGVyIGlzIDEyLDc0MiBrbSwgd2hpbGUgaXRzIG9jZWFucyBhdmVyYWdlIG9ubHkgfjMuNyBrbSBkZWVwLicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQ29ycmVjdCEgRWFydGhcdTIwMTlzIG9jZWFucyBhcmUgYSB0aGluIHN1cmZhY2UgZmlsbVx1MjAxNHdoaWNoIGlzIHdoeSBzZXZlcmFsIHNtYWxsZXIgaWN5IG1vb25zIGNhbiBhY3R1YWxseSBob2xkIGZhciBtb3JlIHdhdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdCZXNpZGVzIGxpcXVpZCB3YXRlciwgd2hhdCBjcml0aWNhbCBpbmdyZWRpZW50IG1ha2VzIEVhcnRoXHUyMDE5cyBkZWVwLCBkYXJrIG9jZWFuIGZsb29yIGhhYml0YWJsZT8nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgJ0Zyb3plbiBuaXRyb2dlbiBnbGFjaWVycycsXG4gICAgICAgICAgJ0VuZXJneSBhbmQgbWluZXJhbHMgZnJvbSByb2NreSBoeWRyb3RoZXJtYWwgdmVudHMnLFxuICAgICAgICAgICdaZXJvIGdyYXZpdHkgYXQgdGhlIHNlYWZsb29yJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAxLFxuICAgICAgICBoaW50OiAnRGVlcCBvY2VhbiB0cmVuY2hlcyBnZXQgbm8gc3VubGlnaHRcdTIwMTR3aGF0IHVuZGVyd2F0ZXIgY2hpbW5leXMgcmVsZWFzZSBoZWF0IGFuZCBjaGVtaWNhbCBudXRyaWVudHM/JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTcG90IG9uISBIeWRyb3RoZXJtYWwgdmVudHMgcHJvdmUgbGlmZSBjYW4gdGhyaXZlIGluIHBpdGNoLWJsYWNrIG9jZWFucyB1c2luZyBjaGVtaWNhbCBlbmVyZ3kgZnJvbSB3YXJtIHJvY2suJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW5jZWxhZHVzJyxcbiAgICBvcmRlcjogMSxcbiAgICBuYW1lOiAnRW5jZWxhZHVzJyxcbiAgICBwYXJlbnRCb2R5OiAnTW9vbiBvZiBTYXR1cm4nLFxuICAgIHRhZ2xpbmU6ICdUaW55IG1vb24sIHNtYWxsIG9jZWFuICh+MC4wNVx1MDBENyBFYXJ0aClcdTIwMTRidXQgYmxhc3RpbmcgYWN0aXZlIGh5ZHJvdGhlcm1hbCBwbHVtZXMgaW50byBzcGFjZSEnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy93b3JsZF9lbmNlbGFkdXMucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyM2N2U4ZjknLFxuICAgIGRpYW1ldGVyS206IDUwNCxcbiAgICB3YXRlclZvbHVtZUVhcnRoWDogMC4wNSxcbiAgICB3YXRlclJhbmdlTGFiZWw6ICd+MC4wMVx1MDBEN1x1MjAxMzAuMVx1MDBENyBFYXJ0aCBPY2VhbnMnLFxuICAgIHNwaGVyZVN0ZXBYOiAwLjAyNSxcbiAgICB3YXRlclN1bW1hcnk6XG4gICAgICAnRW5jZWxhZHVzIGNvdWxkIGZpdCBpbnNpZGUgQXJpem9uYSwgc28gaXRzIGdsb2JhbCBzdWJzdXJmYWNlIG9jZWFuIGhvbGRzIG9ubHkgfjAuMDVcdTAwRDcgRWFydGhcdTIwMTlzIHdhdGVyXHUyMDE0eWV0IGl0IGlzIG9uZSBvZiB0aGUgbW9zdCBleGNpdGluZyBwbGFjZXMgdG8gc2VhcmNoIGZvciBsaWZlIScsXG4gICAgaW5zdHJ1bWVudE5vdGU6XG4gICAgICAnVGhlIENhc3Npbmkgc3BhY2VjcmFmdCBmbGV3IGRpcmVjdGx5IHRocm91Z2ggRW5jZWxhZHVzXHUyMDE5cyBzb3V0aC1wb2xlIGljZSBwbHVtZXMgYW5kIGRldGVjdGVkIHNhbHRzLCBvcmdhbmljIG1vbGVjdWxlcywgYW5kIGh5ZHJvZ2VuIGdhcy4nLFxuICAgIGljZVNoZWxsS206IDIwLFxuICAgIG9jZWFuRGVwdGhLbTogMzUsXG4gICAgaGlnaFByZXNzdXJlSWNlS206IDAsXG4gICAgbWF4RGVwdGhLbTogNTUsXG4gICAgbWF4UHJlc3N1cmVNcGE6IDYsXG4gICAgZWFydGhBdG1FcXVpdmFsZW50OiAnfjYwIEVhcnRoIGF0bW9zcGhlcmVzJyxcbiAgICBwcmVzc3VyZUFuYWxvZ3k6ICdHZW50bGUgcHJlc3N1cmUhIEJlY2F1c2UgRW5jZWxhZHVzIGhhcyBsb3cgZ3Jhdml0eSwgaXRzIDM1IGttIG9jZWFuIGhhcyBsZXNzIHByZXNzdXJlIHRoYW4gRWFydGhcdTIwMTlzIGRlZXAgc2VhLicsXG4gICAgdGVtcGVyYXR1cmVSYW5nZTogJzAgXHUwMEIwQyBvY2VhbiAoOTAgXHUwMEIwQysgYXQgcm9ja3kgdmVudHMpJyxcbiAgICBzZWFmbG9vckNvbnRhY3Q6IHRydWUsXG4gICAgc2VhZmxvb3JTdW1tYXJ5OiAnUG9yb3VzIHJvY2t5IGNvcmUgZGlyZWN0bHkgYmF0aGVkIGluIHdhcm0sIHRpZGFsLWhlYXRlZCBvY2VhbiB3YXRlciB3aXRoIGNvbmZpcm1lZCBoeWRyb3RoZXJtYWwgYWN0aXZpdHkhJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VuYy1wbHVtZScsXG4gICAgICAgIGRlcHRoS206IDgsXG4gICAgICAgIGxhYmVsOiAnVGlnZXItU3RyaXBlIENyeW92b2xjYW5vZXMnLFxuICAgICAgICBkZXRhaWw6ICdDcmFja3MgaW4gdGhlIHNvdXRoIHBvbGFyIGljZSBzaGVsbCB2ZW50IG9jZWFuIHdhdGVyIHN0cmFpZ2h0IGludG8gc3BhY2UgYXMgZ2lhbnQgaWN5IGdleXNlcnMuJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdjcnlvdm9sY2FubycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VuYy12ZW50JyxcbiAgICAgICAgZGVwdGhLbTogNTAsXG4gICAgICAgIGxhYmVsOiAnQ29uZmlybWVkIEh5ZHJvdGhlcm1hbCBWZW50cycsXG4gICAgICAgIGRldGFpbDogJ1Rpbnkgc2lsaWNhIGdyYWlucyBhbmQgaHlkcm9nZW4gZ2FzIGRldGVjdGVkIGJ5IENhc3NpbmkgcHJvdmUgaG90IHdhdGVyIGlzIHJlYWN0aW5nIHdpdGggcm9jayByaWdodCBub3cuJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdoeWRyb3RoZXJtYWwtdmVudHMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVuZXJneVNvdXJjZXM6IFsnU3Ryb25nIFRpZGFsIEhlYXRpbmcnLCAnQWN0aXZlIEh5ZHJvdGhlcm1hbCBWZW50cycsICdPcmdhbmljIFBsdW1lcyddLFxuICAgIHdhdGVyU2NvcmU6IDE4LFxuICAgIGVuZXJneVNjb3JlOiAzOCxcbiAgICBjaGVtaXN0cnlTY29yZTogMjAsXG4gICAgaGFiaXRhYmlsaXR5U2NvcmU6IDg2LFxuICAgIGhhYml0YWJpbGl0eU5vdGU6ICdTbWFsbCB3YXRlciB2b2x1bWUsIGJ1dCBodWdlIGhhYml0YWJpbGl0eSBzY29yZSB0aGFua3MgdG8gY29uZmlybWVkIHJvY2std2F0ZXIgaHlkcm90aGVybWFsIGVuZXJneSEnLFxuICAgIHF1aXo6IFtcbiAgICAgIHtcbiAgICAgICAgcHJvbXB0OiAnV2h5IGlzIEVuY2VsYWR1cyBhIHRvcCBhc3Ryb2Jpb2xvZ3kgdGFyZ2V0IGV2ZW4gdGhvdWdoIGl0IGhvbGRzIG11Y2ggbGVzcyB3YXRlciB0aGFuIEVhcnRoPycsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICAnSXQgc2l0cyBjbG9zZXIgdG8gdGhlIFN1biB0aGFuIEVhcnRoJyxcbiAgICAgICAgICAnSXRzIG9jZWFuIHRvdWNoZXMgd2FybSByb2NrIHdpdGggYWN0aXZlIGh5ZHJvdGhlcm1hbCB2ZW50cyBhbmQgc3ByYXlzIHNhbXBsZXMgaW50byBzcGFjZScsXG4gICAgICAgICAgJ0l0IGhhcyBkcnkgc2FuZHkgZGVzZXJ0cycsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMSxcbiAgICAgICAgaGludDogJ1JlbWVtYmVyIHdoYXQgQ2Fzc2luaSB0YXN0ZWQgd2hlbiBmbHlpbmcgdGhyb3VnaCB0aGUgc291dGgtcG9sZSBwbHVtZXM6IHdhcm0gcm9jayArIGNoZW1pY2FsIGVuZXJneSEnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0V4YWN0bHkhIExpZmUgbmVlZHMgZW5lcmd5IGFuZCBjaGVtaXN0cnksIG5vdCBqdXN0IGh1Z2Ugd2F0ZXIgdm9sdW1lXHUyMDE0YW5kIEVuY2VsYWR1cyBoYXMgY29uZmlybWVkIGh5ZHJvdGhlcm1hbCB2ZW50cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcHJvbXB0OiAnV2h5IGlzIHRoZSB3YXRlciBwcmVzc3VyZSBhdCB0aGUgYm90dG9tIG9mIEVuY2VsYWR1c1x1MjAxOXMgMzUga20gb2NlYW4gc3VycHJpc2luZ2x5IGxvdyAofjYgTVBhKT8nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgJ0VuY2VsYWR1cyBpcyB0aW55LCBzbyBpdHMgd2VhayBncmF2aXR5IGRvZXNuXHUyMDE5dCBzcXVlZXplIHRoZSB3YXRlciBhcyBoYXJkJyxcbiAgICAgICAgICAnU3BhY2UgaGFzIG5vIHByZXNzdXJlIGF0IGFsbCBpbnNpZGUgb2NlYW5zJyxcbiAgICAgICAgICAnVGhlIG9jZWFuIGlzIG1hZGUgb2YgaGVsaXVtIGdhcycsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ1ByZXNzdXJlIGRlcGVuZHMgb24gYm90aCBkZXB0aCBBTkQgZ3Jhdml0eS4gSG93IHN0cm9uZyBpcyBncmF2aXR5IG9uIGEgNTA0IGttIHdpZGUgbW9vbj8nLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0dyZWF0IGludHVpdGlvbiEgV2VhayBncmF2aXR5IG1lYW5zIGdlbnRsZXIgcHJlc3N1cmUsIGtlZXBpbmcgdGhlIHJvY2t5IHNlYWZsb29yIG9wZW4gd2l0aG91dCBjcnVzaGluZyBpY2UgbGF5ZXJzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V1cm9wYScsXG4gICAgb3JkZXI6IDIsXG4gICAgbmFtZTogJ0V1cm9wYScsXG4gICAgcGFyZW50Qm9keTogJ01vb24gb2YgSnVwaXRlcicsXG4gICAgdGFnbGluZTogJ1NtYWxsZXIgdGhhbiBFYXJ0aFx1MjAxOXMgTW9vbiwgeWV0IGhpZGluZyAyXHUwMEQ3XHUyMDEzM1x1MDBENyBhbGwgb2YgRWFydGhcdTIwMTlzIGxpcXVpZCBvY2VhbnMhJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvd29ybGRfZXVyb3BhLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjMzhiZGY4JyxcbiAgICBkaWFtZXRlckttOiAzMTIyLFxuICAgIHdhdGVyVm9sdW1lRWFydGhYOiAyLjUsXG4gICAgd2F0ZXJSYW5nZUxhYmVsOiAnfjJcdTAwRDdcdTIwMTMzXHUwMEQ3IEVhcnRoIE9jZWFucycsXG4gICAgc3BoZXJlU3RlcFg6IDAuNSxcbiAgICBzcGhlcmVCaWdTdGVwWDogMS4wLFxuICAgIHdhdGVyU3VtbWFyeTpcbiAgICAgICdCZW5lYXRoIEV1cm9wYVx1MjAxOXMgc21vb3RoLCBmcmFjdHVyZWQgaWNlIGNydXN0IGxpZXMgYSBzYWx0eSBnbG9iYWwgb2NlYW4gfjEwMCBrbSBkZWVwXHUyMDE0aG9sZGluZyByb3VnaGx5IDIuNSB0aW1lcyBtb3JlIGxpcXVpZCB3YXRlciB0aGFuIGFsbCBvZiBFYXJ0aFx1MjAxOXMgb2NlYW5zIGNvbWJpbmVkLicsXG4gICAgaW5zdHJ1bWVudE5vdGU6XG4gICAgICAnR2FsaWxlb1x1MjAxOXMgbWFnbmV0b21ldGVyIHNhdyBKdXBpdGVyXHUyMDE5cyBtYWduZXRpYyBmaWVsZCBiZW5kIGFyb3VuZCBFdXJvcGFcdTIwMTRwcm9vZiBvZiBhIHNhbHR5LCBlbGVjdHJpY2FsbHkgY29uZHVjdGl2ZSBnbG9iYWwgb2NlYW4uJyxcbiAgICBpY2VTaGVsbEttOiAyMCxcbiAgICBvY2VhbkRlcHRoS206IDEwMCxcbiAgICBoaWdoUHJlc3N1cmVJY2VLbTogMCxcbiAgICBtYXhEZXB0aEttOiAxMjAsXG4gICAgbWF4UHJlc3N1cmVNcGE6IDE1MCxcbiAgICBlYXJ0aEF0bUVxdWl2YWxlbnQ6ICd+MSw0ODAgRWFydGggYXRtb3NwaGVyZXMnLFxuICAgIHByZXNzdXJlQW5hbG9neTogJ1Zlcnkgc2ltaWxhciB0byBFYXJ0aFx1MjAxOXMgZGVlcGVzdCBvY2VhbiB0cmVuY2hlc1x1MjAxNHByZXNzdXJlcyB3aGVyZSBFYXJ0aFx1MjAxOXMgZGVlcC1zZWEgbGlmZSB0aHJpdmVzIScsXG4gICAgdGVtcGVyYXR1cmVSYW5nZTogJy0yIFx1MDBCMEMgdG8gNCBcdTAwQjBDIChob3R0ZXIgbmVhciBzZWFmbG9vciB2ZW50cyknLFxuICAgIHNlYWZsb29yQ29udGFjdDogdHJ1ZSxcbiAgICBzZWFmbG9vclN1bW1hcnk6ICdTYWx0eSBvY2VhbiByZXN0cyBkaXJlY3RseSBvbiBhIHNpbGljYXRlIHJvY2t5IG1hbnRsZSBmbGV4ZWQgYnkgSnVwaXRlclx1MjAxOXMgcG93ZXJmdWwgdGlkZXMuJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2V1ci1jcnVzdCcsXG4gICAgICAgIGRlcHRoS206IDEyLFxuICAgICAgICBsYWJlbDogJ0ZyYWN0dXJlZCBJY2UgQ3J1c3QnLFxuICAgICAgICBkZXRhaWw6ICdSZWRkaXNoLWJyb3duIHNhbHRzIHdlbGwgdXAgdGhyb3VnaCBjcmFja3MgaW4gdGhlIDE1XHUyMDEzMjUga20gaWNlIHNoZWxsLCBzdXBwbHlpbmcgb3hpZGFudHMgZnJvbSBzcGFjZSByYWRpYXRpb24uJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdzdWJzdXJmYWNlLW9jZWFuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXVyLWZsb29yJyxcbiAgICAgICAgZGVwdGhLbTogMTEyLFxuICAgICAgICBsYWJlbDogJ1RpZGFsLUhlYXRlZCBSb2NreSBTZWFmbG9vcicsXG4gICAgICAgIGRldGFpbDogJ0F0IH4xMjAga20gZGVwdGggKDE1MCBNUGEpLCBKdXBpdGVyXHUyMDE5cyBncmF2aXR5IGZsZXhlcyBFdXJvcGFcdTIwMTlzIGludGVyaW9yLCBsaWtlbHkgZHJpdmluZyBzZWFmbG9vciB2ZW50cy4nLFxuICAgICAgICBnbG9zc2FyeVRlcm1JZDogJ3RpZGFsLWhlYXRpbmcnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVuZXJneVNvdXJjZXM6IFsnSW50ZW5zZSBUaWRhbCBIZWF0aW5nJywgJ0xpa2VseSBIeWRyb3RoZXJtYWwgVmVudHMnLCAnU3VyZmFjZSBPeGlkYW50cyddLFxuICAgIHdhdGVyU2NvcmU6IDM2LFxuICAgIGVuZXJneVNjb3JlOiAzNixcbiAgICBjaGVtaXN0cnlTY29yZTogMTksXG4gICAgaGFiaXRhYmlsaXR5U2NvcmU6IDkxLFxuICAgIGhhYml0YWJpbGl0eU5vdGU6ICdQcmVtaWVyIG9jZWFuIHdvcmxkOiAyLjVcdTAwRDcgRWFydGhcdTIwMTlzIHdhdGVyLCBzdHJvbmcgdGlkYWwgaGVhdGluZywgYW5kIEVhcnRoLWxpa2Ugc2VhZmxvb3IgcHJlc3N1cmUgb24gYmFyZSByb2NrLicsXG4gICAgcXVpejogW1xuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdIb3cgZG9lcyBFdXJvcGEgaG9sZCB+Mi41XHUwMEQ3IG1vcmUgbGlxdWlkIHdhdGVyIHRoYW4gRWFydGggZXZlbiB0aG91Z2ggRXVyb3BhIGlzIG11Y2ggc21hbGxlcj8nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgJ0l0cyBnbG9iYWwgb2NlYW4gaXMgfjEwMCBrbSBkZWVwLCBjb21wYXJlZCB0byBFYXJ0aFx1MjAxOXMgfjMuNyBrbSBhdmVyYWdlIGRlcHRoJyxcbiAgICAgICAgICAnRXVyb3BhIGlzIGNvbXBsZXRlbHkgaG9sbG93IGluc2lkZScsXG4gICAgICAgICAgJ0V1cm9wYSBoYXMgdGFsbCBtb3VudGFpbnMgbWFkZSBvZiBsaXF1aWQgd2F0ZXInLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdDb21wYXJlIHRoZSBvY2VhbiBkZXB0aHMhIEVhcnRoXHUyMDE5cyBzZWEgaXMgYSB0aGluIHNraW4sIHdoaWxlIEV1cm9wYVx1MjAxOXMgb2NlYW4gcGx1bmdlcyB+MTAwIGttIGRvd24uJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdZZXMhIERlcHRoIG1ha2VzIGEgbWFzc2l2ZSBkaWZmZXJlbmNlXHUyMDE0YSAxMDAga20gZ2xvYmFsIG9jZWFuIHBhY2tzIDJcdTAwRDdcdTIwMTMzXHUwMEQ3IEVhcnRoXHUyMDE5cyBlbnRpcmUgd2F0ZXIgdm9sdW1lLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdXaGF0IGtlZXBzIEV1cm9wYVx1MjAxOXMgc3Vic3VyZmFjZSBvY2VhbiBmcm9tIGZyZWV6aW5nIHNvbGlkIHNvIGZhciBmcm9tIHRoZSBTdW4/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdTdW5saWdodCBzaGluaW5nIHRocm91Z2ggMjAga20gb2YgaWNlJyxcbiAgICAgICAgICAnVGlkYWwgaGVhdGluZyBmcm9tIEp1cGl0ZXJcdTIwMTlzIG1hc3NpdmUgZ3Jhdml0eSBmbGV4aW5nIHRoZSBtb29uJyxcbiAgICAgICAgICAnQ2FtcGZpcmVzIG9uIHRoZSBpY3kgY3J1c3QnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDEsXG4gICAgICAgIGhpbnQ6ICdUaGluayBvZiBiZW5kaW5nIGEgcGFwZXJjbGlwIGJhY2sgYW5kIGZvcnRoXHUyMDE0SnVwaXRlclx1MjAxOXMgZ3Jhdml0eSBzdHJldGNoZXMgYW5kIHdhcm1zIEV1cm9wYSBjb250aW51b3VzbHkuJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDb3JyZWN0ISBUaWRhbCBoZWF0aW5nIGZyb20gSnVwaXRlciBzdXBwbGllcyBzdGVhZHkgaW50ZXJuYWwgd2FybXRoIHRvIGtlZXAgRXVyb3BhXHUyMDE5cyBvY2VhbiBsaXF1aWQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2FueW1lZGUnLFxuICAgIG9yZGVyOiAzLFxuICAgIG5hbWU6ICdHYW55bWVkZScsXG4gICAgcGFyZW50Qm9keTogJ0xhcmdlc3QgTW9vbiBvZiBKdXBpdGVyJyxcbiAgICB0YWdsaW5lOiAnVGhlIFNvbGFyIFN5c3RlbVx1MjAxOXMgd2F0ZXIgZ2lhbnRcdTIwMTRob2xkaW5nIG92ZXIgMjVcdTAwRDcgYWxsIG9mIEVhcnRoXHUyMDE5cyBsaXF1aWQgb2NlYW5zIScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dvcmxkX2dhbnltZWRlLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjNjBhNWZhJyxcbiAgICBkaWFtZXRlckttOiA1MjY4LFxuICAgIHdhdGVyVm9sdW1lRWFydGhYOiAyNS4wLFxuICAgIHdhdGVyUmFuZ2VMYWJlbDogJzI1XHUwMEQ3KyBFYXJ0aCBPY2VhbnMhJyxcbiAgICBzcGhlcmVTdGVwWDogMS4wLFxuICAgIHNwaGVyZUJpZ1N0ZXBYOiA1LjAsXG4gICAgd2F0ZXJTdW1tYXJ5OlxuICAgICAgJ0dhbnltZWRlIGlzIGxhcmdlciB0aGFuIHRoZSBwbGFuZXQgTWVyY3VyeSBhbmQgaGlkZXMgYSBjb2xvc3NhbCBzYWx0eSBvY2VhbiBodW5kcmVkcyBvZiBraWxvbWV0ZXJzIGRlZXBcdTIwMTRjb250YWluaW5nIG92ZXIgMjUgdGltZXMgYWxsIHRoZSBsaXF1aWQgd2F0ZXIgb24gRWFydGghJyxcbiAgICBpbnN0cnVtZW50Tm90ZTpcbiAgICAgICdIdWJibGUgd2F0Y2hlZCBHYW55bWVkZVx1MjAxOXMgZ2xvd2luZyBhdXJvcmFzIHJvY2sgbGVzcyB0aGFuIGV4cGVjdGVkXHUyMDE0YSBtYWduZXRpYyBzaWduYXR1cmUgb2YgYSB2YXN0IGJ1cmllZCBzYWx0d2F0ZXIgb2NlYW4uJyxcbiAgICBpY2VTaGVsbEttOiAxNTAsXG4gICAgb2NlYW5EZXB0aEttOiAyNTAsXG4gICAgaGlnaFByZXNzdXJlSWNlS206IDM1MCxcbiAgICBtYXhEZXB0aEttOiA3NTAsXG4gICAgbWF4UHJlc3N1cmVNcGE6IDEyMDAsXG4gICAgZWFydGhBdG1FcXVpdmFsZW50OiAnfjExLDgwMCBFYXJ0aCBhdG1vc3BoZXJlcycsXG4gICAgcHJlc3N1cmVBbmFsb2d5OiAnU28gY3J1c2hpbmcgYXQgdGhlIGJvdHRvbSB0aGF0IGxpcXVpZCB3YXRlciBnZXRzIHNxdWVlemVkIGludG8gZXhvdGljIHNvbGlkIEhpZ2gtUHJlc3N1cmUgSWNlIScsXG4gICAgdGVtcGVyYXR1cmVSYW5nZTogJy0xMCBcdTAwQjBDIHRvIDIwIFx1MDBCMEMgKHByZXNzdXJlLXNoaWZ0ZWQpJyxcbiAgICBzZWFmbG9vckNvbnRhY3Q6IGZhbHNlLFxuICAgIHNlYWZsb29yU3VtbWFyeTogJ0NydXNoaW5nIHByZXNzdXJlIGZvcm1zIGEgdGhpY2sgbGF5ZXIgb2YgZXhvdGljIEhpZ2gtUHJlc3N1cmUgSWNlIGJldHdlZW4gdGhlIG9jZWFuIGFuZCByb2NreSBjb3JlLicsXG4gICAgaG90c3BvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnYW4tb2NlYW4nLFxuICAgICAgICBkZXB0aEttOiAyNzAsXG4gICAgICAgIGxhYmVsOiAnQ29sb3NzYWwgMjVcdTAwRDcgTGlxdWlkIE9jZWFuJyxcbiAgICAgICAgZGV0YWlsOiAnQSBzdGFnZ2VyaW5nIG9jZWFuIGxheWVyIGhvbGRpbmcgbW9yZSB0aGFuIDI1IHRpbWVzIEVhcnRoXHUyMDE5cyB0b3RhbCBsaXF1aWQgd2F0ZXJcdTIwMTR0aGUgd2V0dGVzdCBrbm93biB3b3JsZCEnLFxuICAgICAgICBnbG9zc2FyeVRlcm1JZDogJ3N1YnN1cmZhY2Utb2NlYW4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnYW4taWNlNicsXG4gICAgICAgIGRlcHRoS206IDU2MCxcbiAgICAgICAgbGFiZWw6ICdIaWdoLVByZXNzdXJlIEljZSBCYXJyaWVyJyxcbiAgICAgICAgZGV0YWlsOiAnQWJvdmUgfjYwMCBNUGEsIHdhdGVyIGlzIGNydXNoZWQgaW50byBkZW5zZSBJY2UgVkksIHNlcGFyYXRpbmcgbXVjaCBvZiB0aGUgb2NlYW4gZnJvbSB0aGUgcm9ja3kgY29yZS4nLFxuICAgICAgICBnbG9zc2FyeVRlcm1JZDogJ2hpZ2gtcHJlc3N1cmUtaWNlJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBlbmVyZ3lTb3VyY2VzOiBbJ01vZGVyYXRlIFJhZGlvZ2VuaWMgSGVhdCcsICdNaWxkIFRpZGFsIEhlYXRpbmcnLCAnT3duIE1hZ25ldGljIEZpZWxkJ10sXG4gICAgd2F0ZXJTY29yZTogNDAsXG4gICAgZW5lcmd5U2NvcmU6IDIyLFxuICAgIGNoZW1pc3RyeVNjb3JlOiAxMCxcbiAgICBoYWJpdGFiaWxpdHlTY29yZTogNzIsXG4gICAgaGFiaXRhYmlsaXR5Tm90ZTogJ1VubWF0Y2hlZCAyNVx1MDBENyB3YXRlciB2b2x1bWUsIGJ1dCBIaWdoLVByZXNzdXJlIEljZSBsaW1pdHMgZGlyZWN0IGNvbnRhY3Qgd2l0aCB3YXJtIHJvY2t5IG1pbmVyYWxzLicsXG4gICAgcXVpejogW1xuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdSb3VnaGx5IGhvdyBtdWNoIGxpcXVpZCB3YXRlciBpcyBlc3RpbWF0ZWQgdG8gaGlkZSBpbnNpZGUgSnVwaXRlclx1MjAxOXMgbW9vbiBHYW55bWVkZT8nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgJ0Fib3V0IGhhbGYgb2YgRWFydGhcdTIwMTlzIG9jZWFucycsXG4gICAgICAgICAgJ092ZXIgMjUgdGltZXMgYWxsIG9mIEVhcnRoXHUyMDE5cyBsaXF1aWQgb2NlYW5zIScsXG4gICAgICAgICAgJ09ubHkgYSBmZXcgc21hbGwgZnJvemVuIHB1ZGRsZXMnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDEsXG4gICAgICAgIGhpbnQ6ICdMb29rIGF0IHRoZSBTY2FsZSBGbGFzaCB5b3UganVzdCB0cmlnZ2VyZWRcdTIwMTRHYW55bWVkZSBpcyB0aGUgaGVhdnl3ZWlnaHQgd2F0ZXIgY2hhbXBpb24gb2YgdGhlIFNvbGFyIFN5c3RlbSEnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0FtYXppbmcsIHJpZ2h0PyBHYW55bWVkZSBhbG9uZSBob2xkcyBvdmVyIDI1XHUwMEQ3IEVhcnRoXHUyMDE5cyBsaXF1aWQgd2F0ZXIhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHByb21wdDogJ1doeSBtaWdodCBHYW55bWVkZSBoYXZlIGEgbG93ZXIgaGFiaXRhYmlsaXR5IHNjb3JlIHRoYW4gRXVyb3BhIGRlc3BpdGUgaGF2aW5nIDEwXHUwMEQ3IG1vcmUgd2F0ZXI/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdFeHRyZW1lIHByZXNzdXJlIGNydXNoZXMgdGhlIGJvdHRvbSBpbnRvIEhpZ2gtUHJlc3N1cmUgSWNlLCBibG9ja2luZyBlYXN5IGNvbnRhY3Qgd2l0aCByb2NreSBudXRyaWVudHMnLFxuICAgICAgICAgICdHYW55bWVkZSBoYXMgbm8gd2F0ZXIgYXQgYWxsJyxcbiAgICAgICAgICAnR2FueW1lZGUgb3JiaXRzIHRvbyBjbG9zZSB0byB0aGUgU3VuJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnQ2hlY2sgd2hhdCBzaXRzIGJldHdlZW4gR2FueW1lZGVcdTIwMTlzIGRlZXAgb2NlYW4gYW5kIGl0cyByb2NreSBjb3JlIGluIHRoZSBQcmVzc3VyZS1EZXB0aCBEaWFncmFtLicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnU3BvdCBvbiEgSGlnaC1wcmVzc3VyZSBpY2UgY2FuIGFjdCBsaWtlIGEgZmxvb3Igc2VwYXJhdGluZyB0aGUgd2F0ZXIgZnJvbSB3YXJtIHZvbGNhbmljIHJvY2sgbWluZXJhbHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FsbGlzdG8nLFxuICAgIG9yZGVyOiA0LFxuICAgIG5hbWU6ICdDYWxsaXN0bycsXG4gICAgcGFyZW50Qm9keTogJ091dGVyIE1vb24gb2YgSnVwaXRlcicsXG4gICAgdGFnbGluZTogJ0FuIGFuY2llbnQsIGhlYXZpbHkgY3JhdGVyZWQgd29ybGQgaGlkaW5nIH4xMFx1MDBENyBFYXJ0aFx1MjAxOXMgbGlxdWlkIHdhdGVyLicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dvcmxkX2NhbGxpc3RvLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjODE4Y2Y4JyxcbiAgICBkaWFtZXRlckttOiA0ODIxLFxuICAgIHdhdGVyVm9sdW1lRWFydGhYOiAxMC41LFxuICAgIHdhdGVyUmFuZ2VMYWJlbDogJ34xMFx1MDBENysgRWFydGggT2NlYW5zJyxcbiAgICBzcGhlcmVTdGVwWDogMS4wLFxuICAgIHNwaGVyZUJpZ1N0ZXBYOiA1LjAsXG4gICAgd2F0ZXJTdW1tYXJ5OlxuICAgICAgJ0NhbGxpc3RvXHUyMDE5cyBhbmNpZW50IHN1cmZhY2UgbG9va3MgcXVpZXQgYW5kIGZyb3plbiwgeWV0IG1hZ25ldGljIHJlYWRpbmdzIHN1Z2dlc3QgYSBkZWVwIHNhbHR5IG9jZWFuIGhvbGRpbmcgb3ZlciAxMCB0aW1lcyBFYXJ0aFx1MjAxOXMgbGlxdWlkIHdhdGVyIScsXG4gICAgaW5zdHJ1bWVudE5vdGU6XG4gICAgICAnR2FsaWxlb1x1MjAxOXMgbWFnbmV0aWMgaW5kdWN0aW9uIG1lYXN1cmVtZW50cyBkZXRlY3RlZCBlbGVjdHJpYyBjdXJyZW50cyBmbG93aW5nIGluIGEgaGlkZGVuIHNhbHR3YXRlciBsYXllciBiZW5lYXRoIENhbGxpc3RvXHUyMDE5cyBjcnVzdC4nLFxuICAgIGljZVNoZWxsS206IDE4MCxcbiAgICBvY2VhbkRlcHRoS206IDE0MCxcbiAgICBoaWdoUHJlc3N1cmVJY2VLbTogMjgwLFxuICAgIG1heERlcHRoS206IDYwMCxcbiAgICBtYXhQcmVzc3VyZU1wYTogODIwLFxuICAgIGVhcnRoQXRtRXF1aXZhbGVudDogJ344LDEwMCBFYXJ0aCBhdG1vc3BoZXJlcycsXG4gICAgcHJlc3N1cmVBbmFsb2d5OiAnT3ZlciA3XHUwMEQ3IHRoZSBwcmVzc3VyZSBvZiBFYXJ0aFx1MjAxOXMgZGVlcGVzdCB0cmVuY2hcdTIwMTRzcXVlZXppbmcgdGhlIGJvdHRvbSBpbnRvIGRlbnNlIGljZS4nLFxuICAgIHRlbXBlcmF0dXJlUmFuZ2U6ICctMTUgXHUwMEIwQyB0byAwIFx1MDBCMEMgKGFtbW9uaWEtc2FsdHkgYW50aWZyZWV6ZSknLFxuICAgIHNlYWZsb29yQ29udGFjdDogZmFsc2UsXG4gICAgc2VhZmxvb3JTdW1tYXJ5OiAnU2VwYXJhdGVkIGZyb20gYSBwYXJ0aWFsbHkgbWl4ZWQgaWNlLXJvY2sgaW50ZXJpb3IgYnkgaGlnaC1wcmVzc3VyZSBpY2UgYW5kIHZlcnkgbG93IHRpZGFsIGhlYXRpbmcuJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NhbC1zaGVsbCcsXG4gICAgICAgIGRlcHRoS206IDExMCxcbiAgICAgICAgbGFiZWw6ICdBbmNpZW50IENyYXRlcmVkIEljZSBMaWQnLFxuICAgICAgICBkZXRhaWw6ICdDYWxsaXN0byBvcmJpdHMgb3V0c2lkZSBKdXBpdGVyXHUyMDE5cyBzdHJvbmdlc3QgdGlkYWwgcHVsbCwgbGVhdmluZyBpdHMgMTgwIGttIGljZSBjcnVzdCBmcm96ZW4gYW5kIGNyYXRlcmVkIGZvciBiaWxsaW9ucyBvZiB5ZWFycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYWwtcmFkJyxcbiAgICAgICAgZGVwdGhLbTogMjYwLFxuICAgICAgICBsYWJlbDogJ1JhZGlvZ2VuaWMtV2FybWVkIFNlYScsXG4gICAgICAgIGRldGFpbDogJ1Nsb3cgcmFkaW9hY3RpdmUgZGVjYXkgaW4gQ2FsbGlzdG9cdTIwMTlzIHJvY2t5IGludGVyaW9yXHUyMDE0cGx1cyBuYXR1cmFsIGFtbW9uaWEgYW50aWZyZWV6ZVx1MjAxNGtlZXBzIH4xMC41XHUwMEQ3IEVhcnRoXHUyMDE5cyB3YXRlciBsaXF1aWQuJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdyYWRpb2dlbmljLWhlYXQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVuZXJneVNvdXJjZXM6IFsnU2xvdyBSYWRpb2dlbmljIEhlYXQnLCAnQW1tb25pYSBBbnRpZnJlZXplIENoZW1pc3RyeSddLFxuICAgIHdhdGVyU2NvcmU6IDM4LFxuICAgIGVuZXJneVNjb3JlOiAxNCxcbiAgICBjaGVtaXN0cnlTY29yZTogMTAsXG4gICAgaGFiaXRhYmlsaXR5U2NvcmU6IDYyLFxuICAgIGhhYml0YWJpbGl0eU5vdGU6ICdIdWdlIDEwLjVcdTAwRDcgd2F0ZXIgcmVzZXJ2b2lyLCBidXQgbG93IHRpZGFsIGVuZXJneSBhbmQgYSB0aGljayBpY2UgbGlkIG1ha2UgaXQgYSBxdWlldGVyLCBsb3dlci1lbmVyZ3kgc2VhLicsXG4gICAgcXVpejogW1xuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdTaW5jZSBDYWxsaXN0byBnZXRzIHZlcnkgbGl0dGxlIHRpZGFsIGhlYXRpbmcgZnJvbSBKdXBpdGVyLCB3aGF0IGhlbHBzIGtlZXAgaXRzIH4xMFx1MDBENyBvY2VhbiBmcm9tIGZyZWV6aW5nIGNvbXBsZXRlbHk/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdTbG93IHJhZGlvZ2VuaWMgaGVhdCBmcm9tIGl0cyBpbnRlcmlvciBwbHVzIG5hdHVyYWwgc2FsdHMvYW1tb25pYSBhY3RpbmcgYXMgYW50aWZyZWV6ZScsXG4gICAgICAgICAgJ0dpYW50IHNvbGFyIHBhbmVscyBvcmJpdGluZyBDYWxsaXN0bycsXG4gICAgICAgICAgJ1dhcm0gd2luZHMgZnJvbSBNYXJzJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnUmVtZW1iZXIgdGhlIHNsb3cgZ2VvbG9naWNhbCBcdTIwMUNoYW5kLXdhcm1lclx1MjAxRCBpbnNpZGUgcm9ja3kgd29ybGRzOiByYWRpb2dlbmljIGhlYXQhJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDb3JyZWN0ISBSYWRpb2dlbmljIGhlYXQgYW5kIG5hdHVyYWwgYW50aWZyZWV6ZSBzYWx0cyBjYW4gc3VzdGFpbiBhIGRlZXAgb2NlYW4gZm9yIGJpbGxpb25zIG9mIHllYXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdIb3cgZGlkIHRoZSBHYWxpbGVvIHNwYWNlY3JhZnQgZGlzY292ZXIgQ2FsbGlzdG9cdTIwMTlzIGhpZGRlbiBvY2VhbiB3aXRob3V0IGxhbmRpbmc/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdCeSBkcmlsbGluZyBhIDE4MCBrbSB0dW5uZWwnLFxuICAgICAgICAgICdCeSBtZWFzdXJpbmcgaG93IEp1cGl0ZXJcdTIwMTlzIG1hZ25ldGljIGZpZWxkIGluZHVjZWQgY3VycmVudHMgaW4gQ2FsbGlzdG9cdTIwMTlzIHNhbHR5IHdhdGVyJyxcbiAgICAgICAgICAnQnkgcGhvdG9ncmFwaGluZyBmaXNoIHRocm91Z2ggdGVsZXNjb3BlcycsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMSxcbiAgICAgICAgaGludDogJ1NhbHR5IGxpcXVpZCB3YXRlciBjb25kdWN0cyBlbGVjdHJpY2l0eVx1MjAxNHNwYWNlY3JhZnQgbWFnbmV0b21ldGVycyBjYW4gc2Vuc2UgaXQgZnJvbSBvcmJpdCEnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ05pY2VseSBkb25lISBNYWduZXRpYyBpbmR1Y3Rpb24gaXMgb25lIG9mIGFzdHJvYmlvbG9neVx1MjAxOXMgYmVzdCByZW1vdGUtc2Vuc2luZyB0b29scyBmb3IgZmluZGluZyBoaWRkZW4gc2Vhcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aXRhbicsXG4gICAgb3JkZXI6IDUsXG4gICAgbmFtZTogJ1RpdGFuJyxcbiAgICBwYXJlbnRCb2R5OiAnTGFyZ2VzdCBNb29uIG9mIFNhdHVybicsXG4gICAgdGFnbGluZTogJ0xpcXVpZCBtZXRoYW5lIGxha2VzIG9uIHRoZSBzdXJmYWNlXHUyMDE0YW5kIH4xMVx1MDBENyBFYXJ0aFx1MjAxOXMgbGlxdWlkIHdhdGVyIG9jZWFuIHVuZGVybmVhdGghJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvd29ybGRfdGl0YW4ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmYmJmMjQnLFxuICAgIGRpYW1ldGVyS206IDUxNTAsXG4gICAgd2F0ZXJWb2x1bWVFYXJ0aFg6IDExLjUsXG4gICAgd2F0ZXJSYW5nZUxhYmVsOiAnfjExXHUwMEQ3KyBFYXJ0aCBPY2VhbnMnLFxuICAgIHNwaGVyZVN0ZXBYOiAxLjAsXG4gICAgc3BoZXJlQmlnU3RlcFg6IDUuMCxcbiAgICB3YXRlclN1bW1hcnk6XG4gICAgICAnVGl0YW4gaXMgYSBkb3VibGUtb2NlYW4gd29ybGQhIEZyZWV6aW5nIG1ldGhhbmUvZXRoYW5lIHJpdmVycyBmbG93IG9uIGl0cyBnb2xkZW4gc3VyZmFjZSwgd2hpbGUgYSBodWdlIH4xMS41XHUwMEQ3IGxpcXVpZCB3YXRlciBvY2VhbiBoaWRlcyBiZWxvdyBhIHRoaWNrIGljZSBjcnVzdC4nLFxuICAgIGluc3RydW1lbnROb3RlOlxuICAgICAgJ0Nhc3NpbmkgdHJhY2tlZCBUaXRhblx1MjAxOXMgZ3Jhdml0YXRpb25hbCB0aWRlcyBmbGV4aW5nIGJ5IH4xMCBtZXRlcnMgZXZlcnkgb3JiaXRcdTIwMTRvbmx5IHBvc3NpYmxlIGlmIGEgZ2xvYmFsIGxpcXVpZCBvY2VhbiBkZWNvdXBsZXMgdGhlIGljeSBzaGVsbC4nLFxuICAgIGljZVNoZWxsS206IDEwMCxcbiAgICBvY2VhbkRlcHRoS206IDIwMCxcbiAgICBoaWdoUHJlc3N1cmVJY2VLbTogMzAwLFxuICAgIG1heERlcHRoS206IDYwMCxcbiAgICBtYXhQcmVzc3VyZU1wYTogOTAwLFxuICAgIGVhcnRoQXRtRXF1aXZhbGVudDogJ344LDg4MCBFYXJ0aCBhdG1vc3BoZXJlcycsXG4gICAgcHJlc3N1cmVBbmFsb2d5OiAnRGVuc2UgZ29sZGVuIGF0bW9zcGhlcmUgYWJvdmUsIGNydXNoaW5nIGhpZ2gtcHJlc3N1cmUgaWNlIH42MDAga20gYmVsb3cuJyxcbiAgICB0ZW1wZXJhdHVyZVJhbmdlOiAnLTE3OSBcdTAwQjBDIHN1cmZhY2UgLyAtMTAgXHUwMEIwQyBzYWx0eSBvY2VhbicsXG4gICAgc2VhZmxvb3JDb250YWN0OiBmYWxzZSxcbiAgICBzZWFmbG9vclN1bW1hcnk6ICdSaWNoIG9yZ2FuaWMgbW9sZWN1bGVzIHJhaW4gb250byB0aGUgc3VyZmFjZSwgd2hpbGUgaGlnaC1wcmVzc3VyZSBpY2UgbGluZXMgdGhlIGRlZXAgd2F0ZXIgZmxvb3IuJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RpdC1sYWtlcycsXG4gICAgICAgIGRlcHRoS206IDE1LFxuICAgICAgICBsYWJlbDogJ1N1cmZhY2UgTWV0aGFuZSAmIEV0aGFuZSBMYWtlcycsXG4gICAgICAgIGRldGFpbDogJ1RpdGFuIGlzIHRoZSBvbmx5IHdvcmxkIGJlc2lkZXMgRWFydGggd2l0aCByYWluLCByaXZlcnMsIGFuZCBsYWtlcyBvbiBpdHMgc3VyZmFjZVx1MjAxNG1hZGUgb2YgbGlxdWlkIG1ldGhhbmUhJyxcbiAgICAgICAgZ2xvc3NhcnlUZXJtSWQ6ICdtZXRoYW5lLWxha2VzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGl0LW9jZWFuJyxcbiAgICAgICAgZGVwdGhLbTogMjEwLFxuICAgICAgICBsYWJlbDogJ0J1cmllZCAxMS41XHUwMEQ3IFdhdGVyIE9jZWFuJyxcbiAgICAgICAgZGV0YWlsOiAnQmVuZWF0aCB+MTAwIGttIG9mIHdhdGVyIGljZSBzaXRzIGEgc2FsdHksIGFtbW9uaWEtcmljaCBnbG9iYWwgb2NlYW4gb3ZlciAxMVx1MDBENyBFYXJ0aFx1MjAxOXMgd2F0ZXIgdm9sdW1lLicsXG4gICAgICAgIGdsb3NzYXJ5VGVybUlkOiAnZ3Jhdml0eS1yYWRhcicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZW5lcmd5U291cmNlczogWydUaWRhbCBGbGV4aW5nJywgJ1JpY2ggT3JnYW5pYyBDaGVtaXN0cnknLCAnVGhpY2sgQXRtb3NwaGVyaWMgU3VubGlnaHQgSGF6ZSddLFxuICAgIHdhdGVyU2NvcmU6IDM5LFxuICAgIGVuZXJneVNjb3JlOiAyNSxcbiAgICBjaGVtaXN0cnlTY29yZTogMTcsXG4gICAgaGFiaXRhYmlsaXR5U2NvcmU6IDgxLFxuICAgIGhhYml0YWJpbGl0eU5vdGU6ICdJbmNyZWRpYmxlIG9yZ2FuaWMgY2hlbWlzdHJ5IHBsdXMgMTEuNVx1MDBENyBsaXF1aWQgd2F0ZXJcdTIwMTROQVNBXHUyMDE5cyBEcmFnb25mbHkgcm90b3JjcmFmdCB3aWxsIGV4cGxvcmUgVGl0YW4gbmV4dCEnLFxuICAgIHF1aXo6IFtcbiAgICAgIHtcbiAgICAgICAgcHJvbXB0OiAnV2hhdCBtYWtlcyBUaXRhbiBjb21wbGV0ZWx5IHVuaXF1ZSBhbW9uZyBhbGwgdGhlIG1vb25zIGluIG91ciBTb2xhciBTeXN0ZW0/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdJdCBoYXMgc3VyZmFjZSBsYWtlcyBvZiBsaXF1aWQgbWV0aGFuZS9ldGhhbmUgQU5EIGEgaGlkZGVuIH4xMVx1MDBENyBsaXF1aWQgd2F0ZXIgb2NlYW4gYmVsb3cnLFxuICAgICAgICAgICdJdCBpcyBob3R0ZXIgdGhhbiBWZW51cycsXG4gICAgICAgICAgJ0l0IGhhcyBubyBhdG1vc3BoZXJlIGF0IGFsbCcsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ1RpdGFuIGlzIGEgXHUyMDFDdHdvLWZsdWlkXHUyMDFEIHdvcmxkXHUyMDE0b25lIGV4b3RpYyBsaXF1aWQgb24gdG9wLCBhbmQgYSBtYXNzaXZlIHdhdGVyIHNlYSB1bmRlcm5lYXRoIScsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRXhhY3RseSEgVGl0YW4gY29tYmluZXMgc3VyZmFjZSBoeWRyb2NhcmJvbiBsYWtlcyB3aXRoIGEgY29sb3NzYWwgc3Vic3VyZmFjZSB3YXRlciBvY2Vhbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcHJvbXB0OiAnSG93IGRpZCBDYXNzaW5pXHUyMDE5cyBncmF2aXR5IGRhdGEgcHJvdmUgVGl0YW4gaGFzIGEgbGlxdWlkIG9jZWFuIGJlbmVhdGggaXRzIGljZT8nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgJ1RpdGFuXHUyMDE5cyBpY3kgY3J1c3QgZmxleGVzIHVwIGFuZCBkb3duIGJ5IH4xMCBtZXRlcnMgZWFjaCBvcmJpdFx1MjAxNGZhciB0b28gZmxleGlibGUgdG8gYmUgc29saWQgcm9jaycsXG4gICAgICAgICAgJ1RpdGFuIGdsb3dzIGJyaWdodCBibHVlIGxpa2UgRWFydGgnLFxuICAgICAgICAgICdDYXNzaW5pIHNhdyB3YXZlcyBjcmFzaGluZyB0aHJvdWdoIHRoZSBjbG91ZHMnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdBIHNvbGlkIGZyb3plbiBtb29uIGJhcmVseSBzdHJldGNoZXMsIHdoaWxlIGFuIGljZSBzaGVsbCBmbG9hdGluZyBvbiBsaXF1aWQgd2F0ZXIgZmxleGVzIG11Y2ggbW9yZSEnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0dyZWF0IG9jZWFub2dyYXBoeSEgTWVhc3VyaW5nIHRpZGFsIGZsZXhpbmcgcmV2ZWFscyBoaWRkZW4gbGlxdWlkIGxheWVycyBkZWVwIHVuZGVyZ3JvdW5kLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsdXRvJyxcbiAgICBvcmRlcjogNixcbiAgICBuYW1lOiAnUGx1dG8nLFxuICAgIHBhcmVudEJvZHk6ICdLdWlwZXIgQmVsdCBEd2FyZiBQbGFuZXQnLFxuICAgIHRhZ2xpbmU6ICdFdmVuIGF0IHRoZSBmcm96ZW4gZWRnZSBvZiB0aGUgU29sYXIgU3lzdGVtLCB+MC44XHUwMEQ3IEVhcnRoXHUyMDE5cyB3YXRlciBtYXkgc3RpbGwgYmUgbGlxdWlkIScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dvcmxkX3BsdXRvLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjZjQ3MmI2JyxcbiAgICBkaWFtZXRlckttOiAyMzc3LFxuICAgIHdhdGVyVm9sdW1lRWFydGhYOiAwLjgsXG4gICAgd2F0ZXJSYW5nZUxhYmVsOiAnfjAuNVx1MDBEN1x1MjAxMzFcdTAwRDcrIEVhcnRoIE9jZWFucycsXG4gICAgc3BoZXJlU3RlcFg6IDAuMixcbiAgICB3YXRlclN1bW1hcnk6XG4gICAgICAnT3ZlciA1IGJpbGxpb24ga2lsb21ldGVycyBmcm9tIHRoZSBTdW4sIFBsdXRvIHN1cnByaXNlcyBzY2llbnRpc3RzIHdpdGggZXZpZGVuY2Ugb2YgYSBkZWVwLCBzbHVzaHktdG8tbGlxdWlkIHN1YnN1cmZhY2Ugb2NlYW4gaG9sZGluZyByb3VnaGx5IDAuNVx1MDBENyB0byAxXHUwMEQ3IEVhcnRoXHUyMDE5cyB3YXRlciEnLFxuICAgIGluc3RydW1lbnROb3RlOlxuICAgICAgJ05ldyBIb3Jpem9ucyBkaXNjb3ZlcmVkIHRlY3RvbmljIGV4cGFuc2lvbiBjcmFja3MgYW5kIHRoZSBnaWFudCBTcHV0bmlrIFBsYW5pdGlhIGJhc2luXHUyMDE0Y2x1ZXMgdGhhdCBhIHNsb3dseSBmcmVlemluZyBvY2VhbiBpcyBzdGlsbCBpbnN1bGF0aW5nIFBsdXRvXHUyMDE5cyBjb3JlLicsXG4gICAgaWNlU2hlbGxLbTogMTYwLFxuICAgIG9jZWFuRGVwdGhLbTogMTAwLFxuICAgIGhpZ2hQcmVzc3VyZUljZUttOiAwLFxuICAgIG1heERlcHRoS206IDI2MCxcbiAgICBtYXhQcmVzc3VyZU1wYTogMTgwLFxuICAgIGVhcnRoQXRtRXF1aXZhbGVudDogJ34xLDc4MCBFYXJ0aCBhdG1vc3BoZXJlcycsXG4gICAgcHJlc3N1cmVBbmFsb2d5OiAnR2VudGxlIGVub3VnaCB0aGF0IG5vIGhpZ2gtcHJlc3N1cmUgaWNlIGZvcm1zXHUyMDE0c28gUGx1dG9cdTIwMTlzIG9jZWFuIGNhbiB0b3VjaCBpdHMgcm9ja3kgY29yZSEnLFxuICAgIHRlbXBlcmF0dXJlUmFuZ2U6ICctMjMwIFx1MDBCMEMgc3VyZmFjZSAvIC0yMCBcdTAwQjBDIGFtbW9uaWEtcmljaCBvY2VhbicsXG4gICAgc2VhZmxvb3JDb250YWN0OiB0cnVlLFxuICAgIHNlYWZsb29yU3VtbWFyeTogJ0luc3VsYXRlZCBieSBhIHRoaWNrIG5pdHJvZ2VuLW1ldGhhbmUgXHUyMDFDYmxhbmtldFx1MjAxRCBhbmQgYW1tb25pYSBhbnRpZnJlZXplLCB0b3VjaGluZyBhIHJvY2t5IGNvcmUuJyxcbiAgICBob3RzcG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BsdS1oZWFydCcsXG4gICAgICAgIGRlcHRoS206IDMwLFxuICAgICAgICBsYWJlbDogJ1NwdXRuaWsgUGxhbml0aWEgR2xhY2llciBCYXNpbicsXG4gICAgICAgIGRldGFpbDogJ1BsdXRvXHUyMDE5cyBpY29uaWMgYnJpZ2h0IGhlYXJ0IGlzIGEgY29udmVjdGluZyBuaXRyb2dlbi1pY2UgZ2xhY2llciBzaXR0aW5nIHJpZ2h0IG92ZXIgYSB0aGlubmVkIHBhcnQgb2YgdGhlIHdhdGVyLWljZSBzaGVsbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwbHUtb2NlYW4nLFxuICAgICAgICBkZXB0aEttOiAyMTUsXG4gICAgICAgIGxhYmVsOiAnRGVlcCBBbW1vbmlhLVJpY2ggU3Vic3VyZmFjZSBPY2VhbicsXG4gICAgICAgIGRldGFpbDogJ0FtbW9uaWEgbG93ZXJzIHdhdGVyXHUyMDE5cyBmcmVlemluZyBwb2ludCB3aGlsZSByYWRpb2dlbmljIGhlYXQga2VlcHMgfjAuOFx1MDBENyBFYXJ0aFx1MjAxOXMgd2F0ZXIgbGlxdWlkIG9uIHRoZSByb2NreSBjb3JlLicsXG4gICAgICAgIGdsb3NzYXJ5VGVybUlkOiAncmFkaW9nZW5pYy1oZWF0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBlbmVyZ3lTb3VyY2VzOiBbJ1JhZGlvZ2VuaWMgQ29yZSBIZWF0JywgJ0FtbW9uaWEgQW50aWZyZWV6ZScsICdJbnN1bGF0aW5nIEdhcy1IeWRyYXRlIExheWVyJ10sXG4gICAgd2F0ZXJTY29yZTogMzAsXG4gICAgZW5lcmd5U2NvcmU6IDE1LFxuICAgIGNoZW1pc3RyeVNjb3JlOiAxNCxcbiAgICBoYWJpdGFiaWxpdHlTY29yZTogNTksXG4gICAgaGFiaXRhYmlsaXR5Tm90ZTogJ1JlbWFya2FibGUgcHJvb2YgdGhhdCBsaXF1aWQgb2NlYW5zIGNhbiBzdXJ2aXZlIGV2ZW4gaW4gdGhlIGZyZWV6aW5nIEt1aXBlciBCZWx0IGZhciBmcm9tIHRoZSBTdW4hJyxcbiAgICBxdWl6OiBbXG4gICAgICB7XG4gICAgICAgIHByb21wdDogJ1doYXQgc3VycHJpc2luZyBkaXNjb3ZlcnkgZGlkIE5ldyBIb3Jpem9ucyByZXZlYWwgYWJvdXQgZGlzdGFudCwgZnJlZXppbmcgUGx1dG8/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdQbHV0byBsaWtlbHkgaGlkZXMgYSBkZWVwIHN1YnN1cmZhY2Ugb2NlYW4gaG9sZGluZyB+MC41XHUwMEQ3XHUyMDEzMVx1MDBENyBFYXJ0aFx1MjAxOXMgbGlxdWlkIHdhdGVyJyxcbiAgICAgICAgICAnUGx1dG8gaGFzIHdhcm0gdHJvcGljYWwgYmVhY2hlcycsXG4gICAgICAgICAgJ1BsdXRvIGlzIG1hZGUgZW50aXJlbHkgb2YgbGlxdWlkIGdvbGQnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdFdmVuIDUgYmlsbGlvbiBrbSBmcm9tIHRoZSBTdW4sIGFuIGluc3VsYXRpbmcgaWNlIGNydXN0ICsgYW1tb25pYSBhbnRpZnJlZXplIGNhbiBwcm90ZWN0IGEgaGlkZGVuIHNlYSEnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1lvdSBuYWlsZWQgaXQhIE9jZWFuIHdvcmxkcyBjYW4gZXhpc3QgYWxsIHRoZSB3YXkgb3V0IHRvIHRoZSBLdWlwZXIgQmVsdFx1MjAxNG11bHRpcGx5aW5nIHdoZXJlIGxpZmUgbWlnaHQgZXhpc3QgaW4gdGhlIHVuaXZlcnNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwcm9tcHQ6ICdXaGF0IGJpZyBsZXNzb24gZGlkIHlvdXIgU29sYXIgU3lzdGVtIFdhdGVyIEludmVudG9yeSByZXZlYWwgYWJvdXQgRWFydGg/JyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICdFYXJ0aCBpcyB0aGUgb25seSBwbGFjZSBpbiB0aGUgU29sYXIgU3lzdGVtIHdpdGggbGlxdWlkIHdhdGVyJyxcbiAgICAgICAgICAnRWFydGggaXNuXHUyMDE5dCBldmVuIGNsb3NlIHRvIHRoZSB3ZXR0ZXN0IHdvcmxkXHUyMDE0aGlkZGVuIHN1YnN1cmZhY2Ugb2NlYW5zIGhvbGQgZG96ZW5zIG9mIHRpbWVzIG1vcmUgd2F0ZXIhJyxcbiAgICAgICAgICAnT25seSBwbGFuZXRzIGJpZ2dlciB0aGFuIEp1cGl0ZXIgaGF2ZSB3YXRlcicsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMSxcbiAgICAgICAgaGludDogJ0NvbXBhcmUgRWFydGhcdTIwMTlzIDFcdTAwRDcgc3BoZXJlIGFnYWluc3QgR2FueW1lZGUgKDI1XHUwMEQ3KSwgVGl0YW4gKDExLjVcdTAwRDcpLCBDYWxsaXN0byAoMTAuNVx1MDBENyksIGFuZCBFdXJvcGEgKDIuNVx1MDBENykhJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdNaXNzaW9uIGFjY29tcGxpc2hlZCEgRWFydGggaXMgcHJlY2lvdXMgZm9yIGl0cyBzdW5saXQgc3VyZmFjZSBsaWZlLCB5ZXQgdGhlIG91dGVyIFNvbGFyIFN5c3RlbSBpcyBicmltbWluZyB3aXRoIGNvbG9zc2FsIGhpZGRlbiBvY2VhbnMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9CWV9JRDogUmVjb3JkPFdvcmxkSWQsIFdvcmxkRGF0YT4gPSBXT1JMRFMucmVkdWNlKFxuICAoYWNjLCB3b3JsZCkgPT4ge1xuICAgIGFjY1t3b3JsZC5pZF0gPSB3b3JsZDtcbiAgICByZXR1cm4gYWNjO1xuICB9LFxuICB7fSBhcyBSZWNvcmQ8V29ybGRJZCwgV29ybGREYXRhPlxuKTtcblxuZXhwb3J0IGNvbnN0IFRPVEFMX1NPTEFSX1NZU1RFTV9XQVRFUl9YID0gV09STERTLnJlZHVjZShcbiAgKHN1bSwgdykgPT4gc3VtICsgdy53YXRlclZvbHVtZUVhcnRoWCxcbiAgMFxuKTtcbiIsICJpbXBvcnQgeyBXT1JMRFMsIFdPUkxEX0JZX0lEIH0gZnJvbSAnLi9kYXRhL3dvcmxkcyc7XG5pbXBvcnQgeyBMYWJNb2RlLCBTY3JlZW5TdGF0ZSwgV29ybGREYXRhLCBXb3JsZElkLCBXb3JsZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NhbGVGbGFzaEVmZmVjdCB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgZWxhcHNlZDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBsYWJlbDogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNvbmFyUHVsc2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlckNvbnRleHRTdGF0ZSB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIGFjdGl2ZVdvcmxkOiBXb3JsZElkO1xuICBhY3RpdmVNb2RlOiBMYWJNb2RlO1xuICB1bmxvY2tlZFdvcmxkczogV29ybGRJZFtdO1xuICB3b3JsZFByb2dyZXNzOiBSZWNvcmQ8V29ybGRJZCwgV29ybGRQcm9ncmVzcz47XG4gIHByb2JlRGVwdGhLbTogbnVtYmVyO1xuICBzY2FsZUZsYXNoOiBTY2FsZUZsYXNoRWZmZWN0O1xuICBzb25hclB1bHNlczogU29uYXJQdWxzZVtdO1xuICB0aW1lOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGFyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEZXB0aENvbHVtblJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVm9sdW1lSGl0VGFyZ2V0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9jZWFuUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSBiYWNrZHJvcEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdvcmxkSW1nczogUGFydGlhbDxSZWNvcmQ8V29ybGRJZCwgSFRNTEltYWdlRWxlbWVudD4+ID0ge307XG4gIHByaXZhdGUgYW5pbWF0ZWRXYXRlclggPSAwO1xuICBwdWJsaWMgZGVwdGhDb2x1bW5SZWN0OiBEZXB0aENvbHVtblJlY3QgPSB7IHg6IDEyMCwgeTogMTIwLCB3OiAyMjAsIGg6IDQwMCB9O1xuICBwdWJsaWMgdm9sdW1lVGFwVGFyZ2V0OiBWb2x1bWVIaXRUYXJnZXQgPSB7IHg6IDQwMCwgeTogMzYwLCByOiAxMjAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5pbml0U3RhcnMoKTtcbiAgICB0aGlzLmxvYWRBc3NldHMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3RhcnMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogKGkgKiAxOTcuMykgJSAxLFxuICAgICAgICB5OiAoaSAqIDMxMy43KSAlIDEsXG4gICAgICAgIHI6IDAuNyArICgoaSAqIDI5KSAlIDEwKSAqIDAuMTQsXG4gICAgICAgIHBoYXNlOiBpICogMC44NSxcbiAgICAgICAgc3BlZWQ6IDAuNiArICgoaSAqIDE3KSAlIDEwKSAqIDAuMTIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWRBc3NldHMoKTogdm9pZCB7XG4gICAgY29uc3QgYmcgPSBuZXcgSW1hZ2UoKTtcbiAgICBiZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JhY2tkcm9wLnBuZyc7XG4gICAgYmcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iYWNrZHJvcEltZyA9IGJnO1xuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IHdvcmxkIG9mIFdPUkxEUykge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gd29ybGQuc3ByaXRlUGF0aDtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMud29ybGRJbWdzW3dvcmxkLmlkXSA9IGltZztcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIC8qKiBDb21wdXRlIHRoZSB1bm9ic3RydWN0ZWQgY2FudmFzIHZpZXdwb3J0IGFyZWEgbm90IGNvdmVyZWQgYnkgSFVEICYgc2lkZSBwYW5lbCAqL1xuICBwcml2YXRlIGdldFN0YWdlQm91bmRzKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyOyBpc1BvcnRyYWl0OiBib29sZWFuIH0ge1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB0aGlzLndpZHRoIDw9IDY4MDtcbiAgICBjb25zdCBpc1Nob3J0TGFuZHNjYXBlID0gdGhpcy5oZWlnaHQgPD0gNDYwO1xuICAgIGNvbnN0IHRvcFBhZCA9IGlzU2hvcnRMYW5kc2NhcGUgPyA1NCA6IGlzUG9ydHJhaXQgPyA2NCA6IDc0O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzU2hvcnRMYW5kc2NhcGUgPyA2MCA6IGlzUG9ydHJhaXQgPyBNYXRoLm1pbih0aGlzLmhlaWdodCAqIDAuNDgsIDM3MCkgOiA3ODtcbiAgICBjb25zdCByaWdodFBhZCA9IGlzUG9ydHJhaXQgPyAxNCA6IE1hdGgubWluKDM1NSwgdGhpcy53aWR0aCAqIDAuMzYpO1xuICAgIGNvbnN0IGxlZnRQYWQgPSAxNjtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyMDAsIHRoaXMud2lkdGggLSBsZWZ0UGFkIC0gcmlnaHRQYWQpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxODAsIHRoaXMuaGVpZ2h0IC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcbiAgICByZXR1cm4geyB4OiBsZWZ0UGFkLCB5OiB0b3BQYWQsIHcsIGgsIGlzUG9ydHJhaXQgfTtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICB0aGlzLmRyYXdCYWNrZHJvcChzdGF0ZS50aW1lKTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlRGlvcmFtYShzdGF0ZS50aW1lKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEX0JZX0lEW3N0YXRlLmFjdGl2ZVdvcmxkXTtcbiAgICBjb25zdCBwcm9ncmVzcyA9IHN0YXRlLndvcmxkUHJvZ3Jlc3Nbc3RhdGUuYWN0aXZlV29ybGRdO1xuXG4gICAgLy8gU21vb3RoIGludGVycG9sYXRpb24gZm9yIHNhcHBoaXJlIHdhdGVyIHNwaGVyZSBzaXplXG4gICAgY29uc3QgdGFyZ2V0V2F0ZXIgPSBwcm9ncmVzcyA/IHByb2dyZXNzLnN0YWNrZWRXYXRlclggOiAwO1xuICAgIHRoaXMuYW5pbWF0ZWRXYXRlclggKz0gKHRhcmdldFdhdGVyIC0gdGhpcy5hbmltYXRlZFdhdGVyWCkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgIGlmIChNYXRoLmFicyh0YXJnZXRXYXRlciAtIHRoaXMuYW5pbWF0ZWRXYXRlclgpIDwgMC4wMDEpIHtcbiAgICAgIHRoaXMuYW5pbWF0ZWRXYXRlclggPSB0YXJnZXRXYXRlcjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0U3RhZ2VCb3VuZHMoKTtcblxuICAgIGlmIChzdGF0ZS5hY3RpdmVNb2RlID09PSAndm9sdW1lJykge1xuICAgICAgdGhpcy5kcmF3Vm9sdW1lQ29tcGFyaXNvbihzdGFnZSwgd29ybGQsIHByb2dyZXNzLCBzdGF0ZSk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5hY3RpdmVNb2RlID09PSAnZGVwdGgnKSB7XG4gICAgICB0aGlzLmRyYXdQcmVzc3VyZURlcHRoRGlhZ3JhbShzdGFnZSwgd29ybGQsIHByb2dyZXNzLCBzdGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd0hhYml0YWJpbGl0eU1hdHJpeChzdGFnZSwgc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MGUxZic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmJhY2tkcm9wSW1nICYmIHRoaXMuYmFja2Ryb3BJbWcuY29tcGxldGUgJiYgdGhpcy5iYWNrZHJvcEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmJhY2tkcm9wSW1nO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gaW1nLm5hdHVyYWxXaWR0aCwgdGhpcy5oZWlnaHQgLyBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg4O1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsICh0aGlzLndpZHRoIC0gZHcpIC8gMiwgKHRoaXMuaGVpZ2h0IC0gZGgpIC8gMiwgZHcsIGRoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIHN0YXJmaWVsZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTg2LCAyMzAsIDI1MywgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB0aGlzLndpZHRoLCBzLnkgKiB0aGlzLmhlaWdodCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzY2llbnRpZmljIGNvb3JkaW5hdGUgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGdyaWQgPSA2NDtcbiAgICBmb3IgKGxldCBneCA9ICh0aGlzLndpZHRoICUgZ3JpZCkgLyAyOyBneCA8IHRoaXMud2lkdGg7IGd4ICs9IGdyaWQpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3gsIDApO1xuICAgICAgY3R4LmxpbmVUbyhneCwgdGhpcy5oZWlnaHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9ICh0aGlzLmhlaWdodCAlIGdyaWQpIC8gMjsgZ3kgPCB0aGlzLmhlaWdodDsgZ3kgKz0gZ3JpZCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBneSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlRGlvcmFtYSh0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgLyAyO1xuICAgIGNvbnN0IG1heFIgPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjQ0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBDb25jZW50cmljIG9yYml0YWwgdGVsZW1ldHJ5IHJpbmdzXG4gICAgWzAuNTIsIDAuNzQsIDAuOTZdLmZvckVhY2goKG11bHQsIGkpID0+IHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHswLjE0IC0gaSAqIDAuMDN9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LnNldExpbmVEYXNoKGkgPT09IDEgPyBbNiwgOF0gOiBbXSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgbWF4UiAqIG11bHQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9KTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gT3JiaXRpbmcgcGxhbmV0cyBhcm91bmQgdGhlIHRpdGxlIGNhcmRcbiAgICBXT1JMRFMuZm9yRWFjaCgodywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvcmJpdFIgPSBtYXhSICogKDAuNTggKyAoaWR4ICUgMykgKiAwLjE5KTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGltZSAqICgwLjA5ICsgaWR4ICogMC4wMTUpICsgaWR4ICogKChNYXRoLlBJICogMikgLyBXT1JMRFMubGVuZ3RoKTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBvcmJpdFI7XG4gICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogb3JiaXRSICogMC43MjtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMud29ybGRJbWdzW3cuaWRdO1xuICAgICAgY29uc3Qgc2l6ZSA9IDQ0ICsgKGlkeCA9PT0gMyA/IDE0IDogMCk7XG5cbiAgICAgIGlmIChpbWcpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIHB4IC0gc2l6ZSAvIDIsIHB5IC0gc2l6ZSAvIDIsIHNpemUsIHNpemUpO1xuICAgICAgfVxuICAgICAgLy8gU21hbGwgZ2xvd2luZyBzYXBwaGlyZSBkcm9wbGV0IGJlc2lkZSBlYWNoIG9yYml0aW5nIHdvcmxkXG4gICAgICBjb25zdCBkcm9wUiA9IE1hdGgubWF4KDUsIE1hdGgubWluKDE4LCBNYXRoLmNicnQody53YXRlclZvbHVtZUVhcnRoWCkgKiA2LjUpKTtcbiAgICAgIHRoaXMuZHJhd1NhcHBoaXJlU3BoZXJlKHB4ICsgc2l6ZSAqIDAuNDgsIHB5ICsgc2l6ZSAqIDAuMjUsIGRyb3BSLCB0aW1lICsgaWR4LCBmYWxzZSk7XG4gICAgfSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NhcHBoaXJlU3BoZXJlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGhpZ2hsaWdodFB1bHNlID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgaWYgKHJhZGl1cyA8PSAwLjUpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gT3V0ZXIgY3lhbiBnbG93IGhhbG9cbiAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHgsIHksIHJhZGl1cyAqIDAuNTUsIHgsIHksIHJhZGl1cyAqIDEuNDgpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGhpZ2hsaWdodFB1bHNlID8gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC41MiknIDogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM0KScpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE0LCAxNjUsIDIzMywgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMgKiAxLjQ4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE1haW4gdHJhbnNsdWNlbnQgc2FwcGhpcmUgYm9keVxuICAgIGNvbnN0IGJvZHlHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgeCAtIHJhZGl1cyAqIDAuMzIsXG4gICAgICB5IC0gcmFkaXVzICogMC4zNCxcbiAgICAgIHJhZGl1cyAqIDAuMDgsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1c1xuICAgICk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZTBmMmZlJyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDAuMjQsICcjMzhiZGY4Jyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDAuNjgsICcjMWQ0ZWQ4Jyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMGYyNTU3Jyk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gYm9keUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSBpbnRlcm5hbCBjYXVzdGljIHdhdmUgYXJjXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMgKiAwLjkyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsIHJhZGl1cyAqIDAuMDYpO1xuICAgIGNvbnN0IHdhdmVZID0geSArIE1hdGguc2luKHRpbWUgKiAyLjEpICogcmFkaXVzICogMC4xNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4IC0gcmFkaXVzLCB3YXZlWSk7XG4gICAgY3R4LmJlemllckN1cnZlVG8oXG4gICAgICB4IC0gcmFkaXVzICogMC4zLFxuICAgICAgd2F2ZVkgLSByYWRpdXMgKiAwLjI1LFxuICAgICAgeCArIHJhZGl1cyAqIDAuMyxcbiAgICAgIHdhdmVZICsgcmFkaXVzICogMC4yNSxcbiAgICAgIHggKyByYWRpdXMsXG4gICAgICB3YXZlWVxuICAgICk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDcmlzcCBnbGFzcyByaW0gJiBzcGVjdWxhciBkb3RcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjcyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEuMiwgTWF0aC5taW4oMi42LCByYWRpdXMgKiAwLjA0KSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNzUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoXG4gICAgICB4IC0gcmFkaXVzICogMC4zNCxcbiAgICAgIHkgLSByYWRpdXMgKiAwLjM0LFxuICAgICAgcmFkaXVzICogMC4xOCxcbiAgICAgIHJhZGl1cyAqIDAuMTEsXG4gICAgICAtTWF0aC5QSSAvIDQsXG4gICAgICAwLFxuICAgICAgTWF0aC5QSSAqIDJcbiAgICApO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Vm9sdW1lQ29tcGFyaXNvbihcbiAgICBzdGFnZTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXI7IGlzUG9ydHJhaXQ6IGJvb2xlYW4gfSxcbiAgICB3b3JsZDogV29ybGREYXRhLFxuICAgIHByb2dyZXNzOiBXb3JsZFByb2dyZXNzLFxuICAgIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgY3ggPSBzdGFnZS54ICsgc3RhZ2UudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHN0YWdlLnkgKyBzdGFnZS5oICogMC41O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBzdGFnZS53IDwgNDYwIHx8IHN0YWdlLmggPCAyODA7XG5cbiAgICAvLyBMZWZ0OiBFYXJ0aCAxLjB4IHJlZmVyZW5jZTsgUmlnaHQ6IFRhcmdldCBXb3JsZCArIFNhcHBoaXJlIFdhdGVyIENvbXBhcmlzb24gU3BoZXJlXG4gICAgY29uc3QgZWFydGhYID0gc3RhZ2UueCArIHN0YWdlLncgKiAwLjI0O1xuICAgIGNvbnN0IHRhcmdldFggPSBzdGFnZS54ICsgc3RhZ2UudyAqIDAuNjg7XG4gICAgY29uc3QgY2VudGVyWSA9IGN5ICsgKGNvbXBhY3QgPyA0IDogOCk7XG5cbiAgICBjb25zdCBlYXJ0aEdsb2JlUiA9IE1hdGgubWluKHN0YWdlLncgKiAwLjEyLCBzdGFnZS5oICogMC4yMiwgY29tcGFjdCA/IDQyIDogNjYpO1xuICAgIGNvbnN0IHRhcmdldEdsb2JlUiA9IE1hdGgubWluKHN0YWdlLncgKiAwLjE0LCBzdGFnZS5oICogMC4yNiwgY29tcGFjdCA/IDUwIDogODIpO1xuXG4gICAgLy8gUmVmZXJlbmNlIDF4IEVhcnRoIHdhdGVyIHNwaGVyZSByYWRpdXMgKHZvbHVtZXRyaWMgc2NhbGluZzogciB+IFZeKDEvMykpXG4gICAgY29uc3QgZWFydGhXYXRlclIgPSBNYXRoLm1heCgxNCwgTWF0aC5taW4oMjYsIGVhcnRoR2xvYmVSICogMC40MikpO1xuICAgIGNvbnN0IG1heFNwaGVyZVIgPSBNYXRoLm1pbihzdGFnZS53ICogMC4yMiwgc3RhZ2UuaCAqIDAuMzYsIGNvbXBhY3QgPyA2OCA6IDEwOCk7XG5cbiAgICBjb25zdCB0YXJnZXRWb2x1bWVSID0gTWF0aC5tYXgoXG4gICAgICA3LFxuICAgICAgTWF0aC5taW4obWF4U3BoZXJlUiwgZWFydGhXYXRlclIgKiBNYXRoLmNicnQoTWF0aC5tYXgoMC4wMiwgd29ybGQud2F0ZXJWb2x1bWVFYXJ0aFgpKSlcbiAgICApO1xuICAgIGNvbnN0IGN1cnJlbnRWb2x1bWVSID1cbiAgICAgIHRoaXMuYW5pbWF0ZWRXYXRlclggPiAwLjAwMVxuICAgICAgICA/IE1hdGgubWF4KDYsIE1hdGgubWluKG1heFNwaGVyZVIsIGVhcnRoV2F0ZXJSICogTWF0aC5jYnJ0KHRoaXMuYW5pbWF0ZWRXYXRlclgpKSlcbiAgICAgICAgOiAwO1xuXG4gICAgLy8gU2F2ZSBjYW52YXMgdGFwIHRhcmdldCBzbyBjbGlja2luZyB0aGUgcmlnaHQgc3BoZXJlIGNvbnRhaW5lciBhbHNvIHN0YWNrcyB3YXRlciFcbiAgICBjb25zdCB3YXRlckNlbnRlclggPSB0YXJnZXRYICsgKGNvbXBhY3QgPyAxOCA6IDI2KTtcbiAgICBjb25zdCB3YXRlckNlbnRlclkgPSBjZW50ZXJZICsgdGFyZ2V0R2xvYmVSICogMC40ODtcbiAgICB0aGlzLnZvbHVtZVRhcFRhcmdldCA9IHtcbiAgICAgIHg6IHdhdGVyQ2VudGVyWCxcbiAgICAgIHk6IHdhdGVyQ2VudGVyWSxcbiAgICAgIHI6IE1hdGgubWF4KHRhcmdldFZvbHVtZVIgKyAyOCwgNjgpLFxuICAgIH07XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gQ29ubmVjdGluZyBjb21wYXJpc29uIHRlbGVtZXRyeSBsaW5lIGJldHdlZW4gRWFydGgncyAxeCBzcGhlcmUgYW5kIFRhcmdldCBzcGhlcmVcbiAgICBjb25zdCBlYXJ0aFNwaGVyZVggPSBlYXJ0aFg7XG4gICAgY29uc3QgZWFydGhTcGhlcmVZID0gY2VudGVyWSArIGVhcnRoR2xvYmVSICogMC4xNTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZWFydGhTcGhlcmVYICsgZWFydGhXYXRlclIgKyAxMCwgZWFydGhTcGhlcmVZICsgZWFydGhHbG9iZVIgKiAwLjcyKTtcbiAgICBjdHgubGluZVRvKHdhdGVyQ2VudGVyWCAtIE1hdGgubWF4KHRhcmdldFZvbHVtZVIsIDI4KSAtIDEwLCB3YXRlckNlbnRlclkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gRHJhdyBFYXJ0aCBSZWZlcmVuY2UgQ2FyZCAvIEhhbG8gb24gTGVmdFxuICAgIGNvbnN0IGVhcnRoSW1nID0gdGhpcy53b3JsZEltZ3MuZWFydGg7XG4gICAgaWYgKGVhcnRoSW1nKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIGVhcnRoSW1nLFxuICAgICAgICBlYXJ0aFggLSBlYXJ0aEdsb2JlUixcbiAgICAgICAgY2VudGVyWSAtIGVhcnRoR2xvYmVSIC0gZWFydGhXYXRlclIgKiAwLjksXG4gICAgICAgIGVhcnRoR2xvYmVSICogMixcbiAgICAgICAgZWFydGhHbG9iZVIgKiAyXG4gICAgICApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBFYXJ0aCAxeCBTYXBwaGlyZSBXYXRlciBTcGhlcmUgcmlnaHQgYmVsb3cvYmVzaWRlIEVhcnRoXG4gICAgdGhpcy5kcmF3U2FwcGhpcmVTcGhlcmUoZWFydGhTcGhlcmVYLCBlYXJ0aFNwaGVyZVkgKyBlYXJ0aEdsb2JlUiAqIDAuNzIsIGVhcnRoV2F0ZXJSLCBzdGF0ZS50aW1lLCBmYWxzZSk7XG5cbiAgICAvLyBFYXJ0aCBSZWZlcmVuY2UgTGFiZWxzXG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTR9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxUZXh0KCdFQVJUSCBCQVNFTElORScsIGVhcnRoWCwgY2VudGVyWSAtIGVhcnRoR2xvYmVSIC0gZWFydGhXYXRlclIgKiAwLjkgLSAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2RkM2ZjJztcbiAgICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gMTEgOiAxMi41fXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsVGV4dCgnMS4wXHUwMEQ3IE9DRUFOJywgZWFydGhTcGhlcmVYLCBlYXJ0aFNwaGVyZVkgKyBlYXJ0aEdsb2JlUiAqIDAuNzIgKyBlYXJ0aFdhdGVyUiArIDE4KTtcblxuICAgIC8vIFRhcmdldCBXb3JsZCBHbG9iZSAob2Zmc2V0IGNsZWFubHkgdXBwZXItbGVmdCBvZiB0aGUgd2F0ZXIgc3BoZXJlKVxuICAgIGNvbnN0IHdvcmxkSW1nID0gdGhpcy53b3JsZEltZ3Nbd29ybGQuaWRdO1xuICAgIGNvbnN0IHdvcmxkR2xvYmVDeCA9IHRhcmdldFggLSB0YXJnZXRHbG9iZVIgKiAwLjc4O1xuICAgIGNvbnN0IHdvcmxkR2xvYmVDeSA9IGNlbnRlclkgLSB0YXJnZXRHbG9iZVIgKiAwLjc0O1xuICAgIGlmICh3b3JsZEltZykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIFNvZnQgYXRtb3NwaGVyaWMgcmluZ1xuICAgICAgY29uc3QgcmltID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB3b3JsZEdsb2JlQ3gsXG4gICAgICAgIHdvcmxkR2xvYmVDeSxcbiAgICAgICAgdGFyZ2V0R2xvYmVSICogMC43MixcbiAgICAgICAgd29ybGRHbG9iZUN4LFxuICAgICAgICB3b3JsZEdsb2JlQ3ksXG4gICAgICAgIHRhcmdldEdsb2JlUiAqIDEuMjVcbiAgICAgICk7XG4gICAgICByaW0uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNSknKTtcbiAgICAgIHJpbS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJpbTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMod29ybGRHbG9iZUN4LCB3b3JsZEdsb2JlQ3ksIHRhcmdldEdsb2JlUiAqIDEuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIHdvcmxkSW1nLFxuICAgICAgICB3b3JsZEdsb2JlQ3ggLSB0YXJnZXRHbG9iZVIgKiAwLjg1LFxuICAgICAgICB3b3JsZEdsb2JlQ3kgLSB0YXJnZXRHbG9iZVIgKiAwLjg1LFxuICAgICAgICB0YXJnZXRHbG9iZVIgKiAxLjcsXG4gICAgICAgIHRhcmdldEdsb2JlUiAqIDEuN1xuICAgICAgKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IFZvbHVtZSBEb3R0ZWQgQmx1ZXByaW50IFJpbmcgKHNob3dzIGhvdyBiaWcgdGhlIHNwaGVyZSB3aWxsIGdyb3cpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcHJvZ3Jlc3Mudm9sdW1lTG9nZ2VkXG4gICAgICA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC43NSknXG4gICAgICA6ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh3YXRlckNlbnRlclgsIHdhdGVyQ2VudGVyWSwgdGFyZ2V0Vm9sdW1lUiArIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIEFjdGl2ZSBHcm93aW5nIFNhcHBoaXJlIFdhdGVyIFNwaGVyZVxuICAgIGlmIChjdXJyZW50Vm9sdW1lUiA+IDApIHtcbiAgICAgIHRoaXMuZHJhd1NhcHBoaXJlU3BoZXJlKFxuICAgICAgICB3YXRlckNlbnRlclgsXG4gICAgICAgIHdhdGVyQ2VudGVyWSxcbiAgICAgICAgY3VycmVudFZvbHVtZVIsXG4gICAgICAgIHN0YXRlLnRpbWUgKiAxLjE1LFxuICAgICAgICBwcm9ncmVzcy52b2x1bWVMb2dnZWRcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjc1KSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxM31weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnVEFQIFRPIFNUQUNLJywgd2F0ZXJDZW50ZXJYLCB3YXRlckNlbnRlclkgKyA0KTtcbiAgICB9XG5cbiAgICAvLyBPcmJpdGluZyBzbWFsbCBzdGFja2VkIGRyb3BsZXRzIHJlcHJlc2VudGluZyBpbmRpdmlkdWFsIHN0YWNrZWQgdW5pdHNcbiAgICBjb25zdCB1bml0Q291bnQgPSBNYXRoLm1pbihcbiAgICAgIDEyLFxuICAgICAgTWF0aC5yb3VuZChwcm9ncmVzcy5zdGFja2VkV2F0ZXJYIC8gTWF0aC5tYXgoMC4wMSwgd29ybGQuc3BoZXJlU3RlcFgpKVxuICAgICk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB1bml0Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHN0YXRlLnRpbWUgKiAwLjcgKyAoaSAvIE1hdGgubWF4KDEsIHVuaXRDb3VudCkpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBvcmJpdFIgPSB0YXJnZXRWb2x1bWVSICsgMTU7XG4gICAgICBjb25zdCBveCA9IHdhdGVyQ2VudGVyWCArIE1hdGguY29zKGEpICogb3JiaXRSO1xuICAgICAgY29uc3Qgb3kgPSB3YXRlckNlbnRlclkgKyBNYXRoLnNpbihhKSAqIG9yYml0UjtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG94LCBveSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFNjYWxlIEZsYXNoIGdsb3dpbmcgY29uY2VudHJpYyBkYXRhIHJpbmdzXG4gICAgaWYgKHN0YXRlLnNjYWxlRmxhc2guYWN0aXZlKSB7XG4gICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgc3RhdGUuc2NhbGVGbGFzaC5lbGFwc2VkIC8gc3RhdGUuc2NhbGVGbGFzaC5kdXJhdGlvbik7XG4gICAgICBjb25zdCBlYXNlT3V0ID0gMSAtIE1hdGgucG93KDEgLSBwLCAzKTtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwKSAqIDAuOTU7XG5cbiAgICAgIFswLjgsIDEuMzUsIDEuOTVdLmZvckVhY2goKG11bHQsIGkpID0+IHtcbiAgICAgICAgY29uc3QgcmluZ1IgPSB0YXJnZXRWb2x1bWVSICsgZWFzZU91dCAqIDE0NSAqIG11bHQ7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgICAgaSA9PT0gMVxuICAgICAgICAgICAgPyBgcmdiYSgyNTEsIDE5MSwgMzYsICR7KGFscGhhICogMC45KS50b0ZpeGVkKDMpfSlgXG4gICAgICAgICAgICA6IGByZ2JhKDEwMywgMjMyLCAyNDksICR7KGFscGhhICogMC44NSkudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMgLSBpICogMC42O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMod2F0ZXJDZW50ZXJYLCB3YXRlckNlbnRlclksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTY2FsZSBGbGFzaCBCYW5uZXIgUGlsbFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDEsICgxIC0gcCkgKiAyLjIpO1xuICAgICAgY29uc3QgZmxhc2hUZXh0ID0gYFNDQUxFIEZMQVNIIFx1MjAyMiAke3N0YXRlLnNjYWxlRmxhc2gubGFiZWx9YDtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMS41IDogMTMuNX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGZsYXNoVGV4dCkud2lkdGg7XG4gICAgICBjb25zdCBwaWxsVyA9IE1hdGgubWluKHN0YWdlLncgLSAxNiwgTWF0aC5tYXgoMjIwLCB0ZXh0VyArIDM0KSk7XG4gICAgICBjb25zdCBwaWxsSCA9IDM0O1xuICAgICAgY29uc3QgcHggPSBjeCAtIHBpbGxXIC8gMjtcbiAgICAgIGNvbnN0IHB5ID0gc3RhZ2UueSArIDQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMjQsIDU0LCAwLjk0KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBweCwgcHksIHBpbGxXLCBwaWxsSCwgMTcpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmM2M3JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChmbGFzaFRleHQsIGN4LCBweSArIDIyLCBwaWxsVyAtIDE4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gV29ybGQgVGl0bGUgJiBMaXZlIFJlYWRvdXQgYmVuZWF0aCBUYXJnZXQgU3BoZXJlXG4gICAgY29uc3QgbGFiZWxZID0gTWF0aC5taW4oc3RhZ2UueSArIHN0YWdlLmggLSAxNCwgd2F0ZXJDZW50ZXJZICsgdGFyZ2V0Vm9sdW1lUiArIDMwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxNCA6IDE4fXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQod29ybGQubmFtZS50b1VwcGVyQ2FzZSgpLCB3YXRlckNlbnRlclgsIGxhYmVsWSAtIDEyKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBwcm9ncmVzcy52b2x1bWVMb2dnZWQgPyAnIzM0ZDM5OScgOiAnIzdkZDNmYyc7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDExLjUgOiAxM31weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjb25zdCBjdXJTdHIgPVxuICAgICAgd29ybGQud2F0ZXJWb2x1bWVFYXJ0aFggPCAxXG4gICAgICAgID8gYCR7cHJvZ3Jlc3Muc3RhY2tlZFdhdGVyWC50b0ZpeGVkKDIpfVx1MDBENyAvICR7d29ybGQud2F0ZXJWb2x1bWVFYXJ0aFgudG9GaXhlZCgyKX1cdTAwRDcgRUFSVEhgXG4gICAgICAgIDogYCR7cHJvZ3Jlc3Muc3RhY2tlZFdhdGVyWC50b0ZpeGVkKDEpfVx1MDBENyAvICR7d29ybGQud2F0ZXJWb2x1bWVFYXJ0aFgudG9GaXhlZCgxKX1cdTAwRDcgRUFSVEhgO1xuICAgIGN0eC5maWxsVGV4dChjdXJTdHIsIHdhdGVyQ2VudGVyWCwgbGFiZWxZICsgNik7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJlc3N1cmVEZXB0aERpYWdyYW0oXG4gICAgc3RhZ2U6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyOyBpc1BvcnRyYWl0OiBib29sZWFuIH0sXG4gICAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgICBwcm9ncmVzczogV29ybGRQcm9ncmVzcyxcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBzdGFnZS53IDwgNDQwIHx8IHN0YWdlLmggPCAyODA7XG4gICAgY29uc3QgY29sVyA9IE1hdGgubWluKHN0YWdlLncgKiAwLjQ0LCBjb21wYWN0ID8gMTUwIDogMjEwKTtcbiAgICBjb25zdCBjb2xIID0gTWF0aC5taW4oc3RhZ2UuaCAtIChjb21wYWN0ID8gNDIgOiA2NCksIDQ2MCk7XG4gICAgY29uc3QgY29sWCA9IHN0YWdlLnggKyBzdGFnZS53ICogMC40NCAtIGNvbFcgLyAyO1xuICAgIGNvbnN0IGNvbFkgPSBzdGFnZS55ICsgKHN0YWdlLmggLSBjb2xIKSAvIDIgKyA2O1xuXG4gICAgdGhpcy5kZXB0aENvbHVtblJlY3QgPSB7IHg6IGNvbFgsIHk6IGNvbFksIHc6IGNvbFcsIGg6IGNvbEggfTtcblxuICAgIGNvbnN0IHRvdGFsS20gPSBNYXRoLm1heCgxLCB3b3JsZC5tYXhEZXB0aEttKTtcbiAgICBjb25zdCBpY2VIID0gKHdvcmxkLmljZVNoZWxsS20gLyB0b3RhbEttKSAqIGNvbEg7XG4gICAgY29uc3Qgb2NlYW5IID0gKHdvcmxkLm9jZWFuRGVwdGhLbSAvIHRvdGFsS20pICogY29sSDtcbiAgICBjb25zdCBocEljZUggPSAod29ybGQuaGlnaFByZXNzdXJlSWNlS20gLyB0b3RhbEttKSAqIGNvbEg7XG4gICAgY29uc3Qgcm9ja0ggPSBNYXRoLm1heCgyNCwgY29sSCAtIGljZUggLSBvY2VhbkggLSBocEljZUgpO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIEhlYWRlciBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTR9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGAke3dvcmxkLm5hbWUudG9VcHBlckNhc2UoKX0gXHUyMDE0IFBSRVNTVVJFLURFUFRIIENST1NTLVNFQ1RJT05gLFxuICAgICAgY29sWCArIGNvbFcgLyAyLFxuICAgICAgY29sWSAtIDEyXG4gICAgKTtcblxuICAgIC8vIENsaXAgdG8gcm91bmRlZCBjcm9zcy1zZWN0aW9uIGNvbHVtblxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjb2xYLCBjb2xZLCBjb2xXLCBjb2xILCAxNCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGxldCBjdXJZID0gY29sWTtcblxuICAgIC8vIDEuIEljZSBTaGVsbCBMYXllciAoaWYgYW55KVxuICAgIGlmIChpY2VIID4gMSkge1xuICAgICAgY29uc3QgaWNlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjb2xYLCBjdXJZLCBjb2xYLCBjdXJZICsgaWNlSCk7XG4gICAgICBpY2VHcmFkLmFkZENvbG9yU3RvcCgwLCB3b3JsZC5pZCA9PT0gJ3RpdGFuJyA/ICcjZDk3NzA2JyA6ICcjZTBmMmZlJyk7XG4gICAgICBpY2VHcmFkLmFkZENvbG9yU3RvcCgwLjI1LCAnI2JhZTZmZCcpO1xuICAgICAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyM3ZGQzZmMnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpY2VHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KGNvbFgsIGN1clksIGNvbFcsIGljZUgpO1xuXG4gICAgICAvLyBTdWJ0bGUgZGlhZ29uYWwgZnJhY3R1cmUgbGluZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuMjIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY29sWCArIGNvbFcgKiAoMC4xNSArIGkgKiAwLjIyKSwgY3VyWSk7XG4gICAgICAgIGN0eC5saW5lVG8oY29sWCArIGNvbFcgKiAoMC4yNSArIGkgKiAwLjE4KSwgY3VyWSArIGljZUgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdXJZICs9IGljZUg7XG4gICAgfVxuXG4gICAgLy8gMi4gTGlxdWlkIFN1YnN1cmZhY2UgLyBTdXJmYWNlIE9jZWFuIExheWVyXG4gICAgY29uc3Qgb2NlYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGNvbFgsIGN1clksIGNvbFgsIGN1clkgKyBvY2VhbkgpO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwMjg0YzcnKTtcbiAgICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMWQ0ZWQ4Jyk7XG4gICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAnIzFlM2E4YScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBvY2VhbkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGNvbFgsIGN1clksIGNvbFcsIG9jZWFuSCk7XG5cbiAgICAvLyBBbmltYXRlZCBvY2VhbiBjdXJyZW50IHdhdmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4yNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgZm9yIChsZXQgcm93ID0gMTsgcm93IDw9IDQ7IHJvdysrKSB7XG4gICAgICBjb25zdCB3eSA9IGN1clkgKyAob2NlYW5IICogcm93KSAvIDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB3eCA9IGNvbFg7IHd4IDw9IGNvbFggKyBjb2xXOyB3eCArPSAxMikge1xuICAgICAgICBjb25zdCBkeSA9IE1hdGguc2luKCh3eCAtIGNvbFgpICogMC4wNSArIHN0YXRlLnRpbWUgKiAyICsgcm93KSAqIDMuNTtcbiAgICAgICAgaWYgKHd4ID09PSBjb2xYKSBjdHgubW92ZVRvKHd4LCB3eSArIGR5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHd4LCB3eSArIGR5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY29uc3Qgb2NlYW5Cb3R0b21ZID0gY3VyWSArIG9jZWFuSDtcbiAgICBjdXJZICs9IG9jZWFuSDtcblxuICAgIC8vIDMuIEhpZ2gtUHJlc3N1cmUgSWNlIExheWVyIChpZiBwcmVzZW50KVxuICAgIGlmIChocEljZUggPiAxKSB7XG4gICAgICBjb25zdCBocEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY29sWCwgY3VyWSwgY29sWCwgY3VyWSArIGhwSWNlSCk7XG4gICAgICBocEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjNDMzOGNhJyk7XG4gICAgICBocEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMzEyZTgxJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaHBHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KGNvbFgsIGN1clksIGNvbFcsIGhwSWNlSCk7XG5cbiAgICAgIC8vIENyeXN0YWxsaW5lIGhleC9kaWFtb25kIGhhdGNoXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjUsIDE4MCwgMjUyLCAwLjIyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGZvciAobGV0IHkgPSBjdXJZICsgMTI7IHkgPCBjdXJZICsgaHBJY2VIOyB5ICs9IDIyKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjb2xYLCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhjb2xYICsgY29sVywgeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN1clkgKz0gaHBJY2VIO1xuICAgIH1cblxuICAgIC8vIDQuIFJvY2t5IENvcmUgLyBTZWFmbG9vciBCYXNlXG4gICAgY29uc3Qgcm9ja0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY29sWCwgY3VyWSwgY29sWCwgY29sWSArIGNvbEgpO1xuICAgIHJvY2tHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzU3NTM0ZScpO1xuICAgIHJvY2tHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzI5MjUyNCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByb2NrR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY29sWCwgY3VyWSwgY29sVywgcm9ja0ggKyAyMCk7XG5cbiAgICAvLyBIeWRyb3RoZXJtYWwgdmVudCBnbG93IGlmIHNlYWZsb29yQ29udGFjdCBpcyB0cnVlXG4gICAgaWYgKHdvcmxkLnNlYWZsb29yQ29udGFjdCkge1xuICAgICAgY29uc3QgdmVudFggPSBjb2xYICsgY29sVyAqIDAuNTtcbiAgICAgIGNvbnN0IHZlbnRZID0gb2NlYW5Cb3R0b21ZO1xuICAgICAgY29uc3QgdmVudEdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodmVudFgsIHZlbnRZLCA0LCB2ZW50WCwgdmVudFkgLSAxMiwgNDgpO1xuICAgICAgdmVudEdsb3cuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1MSwgMTQ2LCA2MCwgMC44NSknKTtcbiAgICAgIHZlbnRHbG93LmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4zNSknKTtcbiAgICAgIHZlbnRHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE1OCwgMTEsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdmVudEdsb3c7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHZlbnRYLCB2ZW50WSAtIDYsIDQ4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSaXNpbmcgd2FybSBtaW5lcmFsIGJ1YmJsZXNcbiAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgNTsgYisrKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSAoc3RhdGUudGltZSAqIDAuNDUgKyBiICogMC4yKSAlIDE7XG4gICAgICAgIGNvbnN0IGJ4ID0gdmVudFggKyBNYXRoLnNpbihzdGF0ZS50aW1lICogMyArIGIgKiAyKSAqIDE0O1xuICAgICAgICBjb25zdCBieSA9IHZlbnRZIC0gZnJhYyAqIE1hdGgubWluKDY4LCBvY2VhbkggKiAwLjY1KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1MywgMTg2LCAxMTYsICR7KDEgLSBmcmFjKSAqIDAuOH0pYDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGJ4LCBieSwgMi41ICsgKDEgLSBmcmFjKSAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBlbmQgY2xpcFxuXG4gICAgLy8gQ29sdW1uIEZyYW1lIEJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEwMywgMjMyLCAyNDksIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGNvbFgsIGNvbFksIGNvbFcsIGNvbEgsIDE0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMYXllciBTaWRlIExhYmVscyAoUmlnaHQgb2YgY29sdW1uKVxuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwLjUgOiAxMn1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCBsYmxYID0gY29sWCArIGNvbFcgKyAxMjtcblxuICAgIGlmIChpY2VIID4gMTQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgICBjdHguZmlsbFRleHQoYElDRSBTSEVMTCAoJHt3b3JsZC5pY2VTaGVsbEttfSBrbSlgLCBsYmxYLCBjb2xZICsgaWNlSCAvIDIgKyA0KTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgTElRVUlEIE9DRUFOICgke3dvcmxkLm9jZWFuRGVwdGhLbX0ga20pYCxcbiAgICAgIGxibFgsXG4gICAgICBjb2xZICsgaWNlSCArIG9jZWFuSCAvIDIgKyA0XG4gICAgKTtcbiAgICBpZiAoaHBJY2VIID4gMTQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2E1YjRmYyc7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIGBISUdILVBSRVNTVVJFIElDRWAsXG4gICAgICAgIGxibFgsXG4gICAgICAgIGNvbFkgKyBpY2VIICsgb2NlYW5IICsgaHBJY2VIIC8gMiArIDRcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIHdvcmxkLnNlYWZsb29yQ29udGFjdCA/ICdXQVJNIFJPQ0tZIFNFQUZMT09SJyA6ICdST0NLWSBDT1JFJyxcbiAgICAgICAgbGJsWCxcbiAgICAgICAgY29sWSArIGNvbEggLSAxMlxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBEZXB0aCBTY2FsZSBUaWNrcyAoTGVmdCBvZiBjb2x1bW4pXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2RhMmMyJztcbiAgICBbMCwgMC4yNSwgMC41LCAwLjc1LCAxXS5mb3JFYWNoKChmKSA9PiB7XG4gICAgICBjb25zdCB0eSA9IGNvbFkgKyBmICogY29sSDtcbiAgICAgIGNvbnN0IGttID0gTWF0aC5yb3VuZChmICogdG90YWxLbSk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7a219IGttYCwgY29sWCAtIDEwLCB0eSArIDQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4zNSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjb2xYIC0gNSwgdHkpO1xuICAgICAgY3R4LmxpbmVUbyhjb2xYLCB0eSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBEcmF3IFNvbmFyIEhvdHNwb3RzXG4gICAgZm9yIChjb25zdCBocyBvZiB3b3JsZC5ob3RzcG90cykge1xuICAgICAgY29uc3QgaHkgPSBjb2xZICsgKGhzLmRlcHRoS20gLyB0b3RhbEttKSAqIGNvbEg7XG4gICAgICBjb25zdCBoeCA9IGNvbFggKyBjb2xXICogMC41O1xuICAgICAgY29uc3QgZm91bmQgPSBwcm9ncmVzcy5kaXNjb3ZlcmVkSG90c3BvdHMuaW5jbHVkZXMoaHMuaWQpO1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4yNSAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiA0KTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZm91bmQgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaHgsIGh5LCAoZm91bmQgPyA5IDogMTEpICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZvdW5kID8gJyMzNGQzOTknIDogJyNmYmJmMjQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhoeCwgaHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBEcmFnZ2FibGUgU29uYXIgUHJvYmVcbiAgICBjb25zdCBjbGFtcGVkRGVwdGggPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0b3RhbEttLCBzdGF0ZS5wcm9iZURlcHRoS20pKTtcbiAgICBjb25zdCBwcm9iZVkgPSBjb2xZICsgKGNsYW1wZWREZXB0aCAvIHRvdGFsS20pICogY29sSDtcbiAgICBjb25zdCBwcm9iZVggPSBjb2xYICsgY29sVyAqIDAuNTtcblxuICAgIC8vIEhvcml6b250YWwgbGFzZXIgc2NhbiBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY29sWCwgcHJvYmVZKTtcbiAgICBjdHgubGluZVRvKGNvbFggKyBjb2xXLCBwcm9iZVkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFByb2JlIGNhcHN1bGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcHJvYmVYIC0gMjQsIHByb2JlWSAtIDExLCA0OCwgMjIsIDExKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnUFJPQkUnLCBwcm9iZVgsIHByb2JlWSArIDMuNSk7XG5cbiAgICAvLyBFeHBhbmRpbmcgU29uYXIgUHVsc2VzXG4gICAgZm9yIChjb25zdCBwdWxzZSBvZiBzdGF0ZS5zb25hclB1bHNlcykge1xuICAgICAgY29uc3QgcCA9IHB1bHNlLmFnZSAvIHB1bHNlLm1heEFnZTtcbiAgICAgIGNvbnN0IHIgPSAxMCArIHAgKiA4NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDEwMywgMjMyLCAyNDksICR7KCgxIC0gcCkgKiAwLjcpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHVsc2UueCwgcHVsc2UueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIYWJpdGFiaWxpdHlNYXRyaXgoXG4gICAgc3RhZ2U6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyOyBpc1BvcnRyYWl0OiBib29sZWFuIH0sXG4gICAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjb21wYWN0ID0gc3RhZ2UudyA8IDQ0MCB8fCBzdGFnZS5oIDwgMjgwO1xuICAgIGNvbnN0IHBhZEwgPSBjb21wYWN0ID8gNDIgOiA1ODtcbiAgICBjb25zdCBwYWRSID0gMjQ7XG4gICAgY29uc3QgcGFkVCA9IGNvbXBhY3QgPyAzNiA6IDQ4O1xuICAgIGNvbnN0IHBhZEIgPSBjb21wYWN0ID8gMzggOiA1MDtcblxuICAgIGNvbnN0IGd4ID0gc3RhZ2UueCArIHBhZEw7XG4gICAgY29uc3QgZ3kgPSBzdGFnZS55ICsgcGFkVDtcbiAgICBjb25zdCBndyA9IE1hdGgubWF4KDE0MCwgc3RhZ2UudyAtIHBhZEwgLSBwYWRSKTtcbiAgICBjb25zdCBnaCA9IE1hdGgubWF4KDEyMCwgc3RhZ2UuaCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBUaXRsZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTV9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnQVNUUk9CSU9MT0dZIE1BVFJJWDogV0FURVIgVk9MVU1FIHZzLiBFTkVSR1kgJiBDSEVNSVNUUlknLCBneCArIGd3IC8gMiwgZ3kgLSAxNCk7XG5cbiAgICAvLyBQbG90IEJveFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCAyMCwgNDQsIDAuNzIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgZ3gsIGd5LCBndywgZ2gsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFF1YWRyYW50IGhpZ2hsaWdodCAoVG9wLVJpZ2h0ID0gUHJpbWUgTGlmZSBab25lKVxuICAgIGNvbnN0IHByaW1lR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGd4ICsgZ3cgKiAwLjc1LFxuICAgICAgZ3kgKyBnaCAqIDAuMTgsXG4gICAgICAxMCxcbiAgICAgIGd4ICsgZ3cgKiAwLjc1LFxuICAgICAgZ3kgKyBnaCAqIDAuMTgsXG4gICAgICBndyAqIDAuNTVcbiAgICApO1xuICAgIHByaW1lR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjIpJyk7XG4gICAgcHJpbWVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1MiwgMjExLCAxNTMsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHByaW1lR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoZ3gsIGd5LCBndywgZ2gpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuNjUpJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMS41fXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnSElHSCBIQUJJVEFCSUxJVFkgWk9ORScsIGd4ICsgZ3cgLSAxMiwgZ3kgKyAxOCk7XG5cbiAgICAvLyBHcmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCA0OyBpKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3ggKyAoZ3cgKiBpKSAvIDQsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oZ3ggKyAoZ3cgKiBpKSAvIDQsIGd5ICsgZ2gpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgZ3kgKyAoZ2ggKiBpKSAvIDQpO1xuICAgICAgY3R4LmxpbmVUbyhneCArIGd3LCBneSArIChnaCAqIGkpIC8gNCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQXhpcyBMYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMC41IDogMTJ9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnTElRVUlEIFdBVEVSIFZPTFVNRSAoTE9HIFNDQUxFOiAwLjA1XHUwMEQ3IFx1MjE5MiAyNVx1MDBENyBFQVJUSCknLCBneCArIGd3IC8gMiwgZ3kgKyBnaCArIDI2KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShneCAtIChjb21wYWN0ID8gMjYgOiAzNiksIGd5ICsgZ2ggLyAyKTtcbiAgICBjdHgucm90YXRlKC1NYXRoLlBJIC8gMik7XG4gICAgY3R4LmZpbGxUZXh0KCdFTkVSR1kgKyBST0NLIENIRU1JU1RSWScsIDAsIDApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBQbG90IHVubG9ja2VkIHdvcmxkc1xuICAgIGNvbnN0IGxvZ01pbiA9IE1hdGgubG9nMTAoMC4wMyk7XG4gICAgY29uc3QgbG9nTWF4ID0gTWF0aC5sb2cxMCgzNSk7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIHN0YXRlLnVubG9ja2VkV29ybGRzKSB7XG4gICAgICBjb25zdCB3ID0gV09STERfQllfSURbaWRdO1xuICAgICAgY29uc3Qgbm9ybVggPSAoTWF0aC5sb2cxMChNYXRoLm1heCgwLjA0LCB3LndhdGVyVm9sdW1lRWFydGhYKSkgLSBsb2dNaW4pIC8gKGxvZ01heCAtIGxvZ01pbik7XG4gICAgICBjb25zdCBlbmVyZ3lDaGVtID0gKHcuZW5lcmd5U2NvcmUgKyB3LmNoZW1pc3RyeVNjb3JlKSAvIDYwOyAvLyAwLi4xXG4gICAgICBjb25zdCBweCA9IGd4ICsgMjIgKyBub3JtWCAqIChndyAtIDQ0KTtcbiAgICAgIGNvbnN0IHB5ID0gZ3kgKyBnaCAtIDIyIC0gZW5lcmd5Q2hlbSAqIChnaCAtIDQ0KTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBpZCA9PT0gc3RhdGUuYWN0aXZlV29ybGQ7XG4gICAgICBjb25zdCBub2RlUiA9IGlzU2VsZWN0ZWQgPyAoY29tcGFjdCA/IDE4IDogMjMpIDogKGNvbXBhY3QgPyAxNCA6IDE4KTtcblxuICAgICAgLy8gR2xvdyByaW5nXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmYmJmMjQnIDogJyMzOGJkZjgnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyAyLjUgOiAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgbm9kZVIgKyA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNvbnN0IGltZyA9IHRoaXMud29ybGRJbWdzW2lkXTtcbiAgICAgIGlmIChpbWcpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIHB4IC0gbm9kZVIsIHB5IC0gbm9kZVIsIG5vZGVSICogMiwgbm9kZVIgKiAyKTtcbiAgICAgIH1cblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMC41IDogMTJ9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dy5uYW1lfSAoJHt3LmhhYml0YWJpbGl0eVNjb3JlfSlgLCBweCwgcHkgKyBub2RlUiArIDE2KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByciA9IE1hdGgubWluKHIsIHcgLyAyLCBoIC8gMik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJyLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcnIpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCBycik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE9jZWFuQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfUE9QVVBTLCBHTE9TU0FSWV9URVJNUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7IFRPVEFMX1NPTEFSX1NZU1RFTV9XQVRFUl9YLCBXT1JMRFMsIFdPUkxEX0JZX0lEIH0gZnJvbSAnLi9kYXRhL3dvcmxkcyc7XG5pbXBvcnQgeyBPY2VhblJlbmRlcmVyLCBTY2FsZUZsYXNoRWZmZWN0LCBTb25hclB1bHNlIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQge1xuICBMYWJNb2RlLFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFdvcmxkRGF0YSxcbiAgV29ybGRJZCxcbiAgV29ybGRQcm9ncmVzcyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ29jZWFuc19iZXlvbmRfZWFydGhfdjEnO1xuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsV29ybGRQcm9ncmVzcygpOiBSZWNvcmQ8V29ybGRJZCwgV29ybGRQcm9ncmVzcz4ge1xuICBjb25zdCBtYXAgPSB7fSBhcyBSZWNvcmQ8V29ybGRJZCwgV29ybGRQcm9ncmVzcz47XG4gIGZvciAoY29uc3QgdyBvZiBXT1JMRFMpIHtcbiAgICBtYXBbdy5pZF0gPSB7XG4gICAgICBzdGFja2VkV2F0ZXJYOiAwLFxuICAgICAgdm9sdW1lTG9nZ2VkOiBmYWxzZSxcbiAgICAgIGRpc2NvdmVyZWRIb3RzcG90czogW10sXG4gICAgICBkZXB0aFNjYW5uZWQ6IGZhbHNlLFxuICAgICAgcXVpelBhc3NlZDogZmFsc2UsXG4gICAgfTtcbiAgfVxuICByZXR1cm4gbWFwO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVEZWZhdWx0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZFdvcmxkczogWydlYXJ0aCddLFxuICAgIGFjdGl2ZVdvcmxkOiAnZWFydGgnLFxuICAgIGFjdGl2ZU1vZGU6ICd2b2x1bWUnLFxuICAgIHdvcmxkUHJvZ3Jlc3M6IGNyZWF0ZUluaXRpYWxXb3JsZFByb2dyZXNzKCksXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuICAgIHVzZXJSYW5raW5nOiBbJ2VhcnRoJ10sXG4gICAgcmFua2luZ1ZlcmlmaWVkOiBmYWxzZSxcbiAgICBzY29yZTogMCxcbiAgfTtcbn1cblxuY2xhc3MgT2NlYW5zQmV5b25kRWFydGhBcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IE9jZWFuUmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgT2NlYW5BdWRpbygpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBwcml2YXRlIHByb2JlRGVwdGhLbSA9IDI7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1Byb2JlID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNvbmFyUGluZ0RlcHRoID0gLTk5OTtcblxuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG4gIHByaXZhdGUgc2NhbGVGbGFzaDogU2NhbGVGbGFzaEVmZmVjdCA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIGVsYXBzZWQ6IDAsXG4gICAgZHVyYXRpb246IDIuOCxcbiAgICBsYWJlbDogJycsXG4gIH07XG4gIHByaXZhdGUgc29uYXJQdWxzZXM6IFNvbmFyUHVsc2VbXSA9IFtdO1xuXG4gIC8vIE1vZGFsIHN0YXRlXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZVF1aXpXb3JsZDogV29ybGRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZVF1aXpJbmRleCA9IDA7XG4gIHByaXZhdGUgcXVpekZlZWRiYWNrOiB7IHR5cGU6ICdoaW50JyB8ICdjb3JyZWN0JzsgdGV4dDogc3RyaW5nIH0gfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGFiUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdvcmxkU3RyaXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uUHJvZ3Jlc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vZGVUYWJzOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmxhYlBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMud29ybGRTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC1zdHJpcCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5odWRNaXNzaW9uUHJvZ3Jlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tcHJvZ3Jlc3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLm1vZGVUYWJzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2RlLXRhYicpO1xuXG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBPY2VhblJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5oeWRyYXRlQW5kU3RhcnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZUFuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8uaW5pdCgpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCB7fSk7XG4gICAgICB0aGlzLnNhdmUgPSB0aGlzLm1lcmdlU2F2ZShsb2FkZWQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcbiAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcblxuICAgIHRoaXMubGFzdFJhZk1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIG1lcmdlU2F2ZShyYXc6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCB8IHVuZGVmaW5lZCk6IFNhdmVEYXRhIHtcbiAgICBjb25zdCBkZWYgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gZGVmO1xuXG4gICAgY29uc3QgdW5sb2NrZWQ6IFdvcmxkSWRbXSA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkV29ybGRzKVxuICAgICAgPyByYXcudW5sb2NrZWRXb3JsZHMuZmlsdGVyKChpZCk6IGlkIGlzIFdvcmxkSWQgPT4gQm9vbGVhbihXT1JMRF9CWV9JRFtpZCBhcyBXb3JsZElkXSkpXG4gICAgICA6IFsnZWFydGgnXTtcbiAgICBpZiAoIXVubG9ja2VkLmluY2x1ZGVzKCdlYXJ0aCcpKSB1bmxvY2tlZC51bnNoaWZ0KCdlYXJ0aCcpO1xuXG4gICAgY29uc3QgYWN0aXZlV29ybGQ6IFdvcmxkSWQgPVxuICAgICAgcmF3LmFjdGl2ZVdvcmxkICYmIHVubG9ja2VkLmluY2x1ZGVzKHJhdy5hY3RpdmVXb3JsZCkgPyByYXcuYWN0aXZlV29ybGQgOiAnZWFydGgnO1xuICAgIGNvbnN0IGFjdGl2ZU1vZGU6IExhYk1vZGUgPVxuICAgICAgcmF3LmFjdGl2ZU1vZGUgPT09ICdkZXB0aCcgfHwgcmF3LmFjdGl2ZU1vZGUgPT09ICdoYWJpdGFiaWxpdHknID8gcmF3LmFjdGl2ZU1vZGUgOiAndm9sdW1lJztcblxuICAgIGNvbnN0IHByb2dyZXNzID0gY3JlYXRlSW5pdGlhbFdvcmxkUHJvZ3Jlc3MoKTtcbiAgICBpZiAocmF3LndvcmxkUHJvZ3Jlc3MgJiYgdHlwZW9mIHJhdy53b3JsZFByb2dyZXNzID09PSAnb2JqZWN0Jykge1xuICAgICAgZm9yIChjb25zdCB3IG9mIFdPUkxEUykge1xuICAgICAgICBjb25zdCB3cCA9IHJhdy53b3JsZFByb2dyZXNzW3cuaWRdO1xuICAgICAgICBpZiAod3AgJiYgdHlwZW9mIHdwID09PSAnb2JqZWN0Jykge1xuICAgICAgICAgIHByb2dyZXNzW3cuaWRdID0ge1xuICAgICAgICAgICAgc3RhY2tlZFdhdGVyWDogTnVtYmVyLmlzRmluaXRlKHdwLnN0YWNrZWRXYXRlclgpID8gTWF0aC5tYXgoMCwgd3Auc3RhY2tlZFdhdGVyWCkgOiAwLFxuICAgICAgICAgICAgdm9sdW1lTG9nZ2VkOiBCb29sZWFuKHdwLnZvbHVtZUxvZ2dlZCksXG4gICAgICAgICAgICBkaXNjb3ZlcmVkSG90c3BvdHM6IEFycmF5LmlzQXJyYXkod3AuZGlzY292ZXJlZEhvdHNwb3RzKSA/IFsuLi53cC5kaXNjb3ZlcmVkSG90c3BvdHNdIDogW10sXG4gICAgICAgICAgICBkZXB0aFNjYW5uZWQ6IEJvb2xlYW4od3AuZGVwdGhTY2FubmVkKSxcbiAgICAgICAgICAgIHF1aXpQYXNzZWQ6IEJvb2xlYW4od3AucXVpelBhc3NlZCksXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHJhbmtpbmc6IFdvcmxkSWRbXSA9IFtdO1xuICAgIGlmIChBcnJheS5pc0FycmF5KHJhdy51c2VyUmFua2luZykpIHtcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgcmF3LnVzZXJSYW5raW5nKSB7XG4gICAgICAgIGlmICh1bmxvY2tlZC5pbmNsdWRlcyhpZCkgJiYgIXJhbmtpbmcuaW5jbHVkZXMoaWQpKSByYW5raW5nLnB1c2goaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGlkIG9mIHVubG9ja2VkKSB7XG4gICAgICBpZiAoIXJhbmtpbmcuaW5jbHVkZXMoaWQpKSByYW5raW5nLnB1c2goaWQpO1xuICAgIH1cblxuICAgIGNvbnN0IHNhZmVTY29yZSA9IHR5cGVvZiByYXcuc2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LnNjb3JlKSA6IDA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHVubG9ja2VkV29ybGRzOiB1bmxvY2tlZCxcbiAgICAgIGFjdGl2ZVdvcmxkLFxuICAgICAgYWN0aXZlTW9kZSxcbiAgICAgIHdvcmxkUHJvZ3Jlc3M6IHByb2dyZXNzLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gWy4uLnJhdy5zZWVuQ29uY2VwdHNdIDogW10sXG4gICAgICB0dXRvcmlhbERvbmU6IEJvb2xlYW4ocmF3LnR1dG9yaWFsRG9uZSksXG4gICAgICB1c2VyUmFua2luZzogcmFua2luZyxcbiAgICAgIHJhbmtpbmdWZXJpZmllZDogQm9vbGVhbihyYXcucmFua2luZ1ZlcmlmaWVkKSxcbiAgICAgIHNjb3JlOiBzYWZlU2NvcmUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdCgpOiB2b2lkIHtcbiAgICBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge1xuICAgICAgLy8gSWdub3JlIHRyYW5zaWVudCBzdG9yYWdlIHdyaXRlIGVycm9yc1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbWlzc2lvbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kZVRhYnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vZGUgPSBidG4uZGF0YXNldC5tb2RlIGFzIExhYk1vZGU7XG4gICAgICAgIHRoaXMuc2V0TW9kZShtb2RlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIENhbnZhcyBkaXJlY3QgaW50ZXJhY3Rpb246IHRhcCB3YXRlciBzcGhlcmUgdG8gc3RhY2ssIG9yIGRyYWcgU29uYXIgUHJvYmUgaW4gZGVwdGggbW9kZVxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMuaGFuZGxlQ2FudmFzUG9pbnRlckRvd24oZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB0aGlzLmhhbmRsZUNhbnZhc1BvaW50ZXJNb3ZlKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nUHJvYmUgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIGFjY2Vzc2liaWxpdHkgJiBxdWljayBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNldE1vZGUoJ3ZvbHVtZScpO1xuICAgICAgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2V0TW9kZSgnZGVwdGgnKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNldE1vZGUoJ2hhYml0YWJpbGl0eScpO1xuICAgICAgaWYgKHRoaXMuc2F2ZS5hY3RpdmVNb2RlID09PSAnZGVwdGgnKSB7XG4gICAgICAgIGNvbnN0IHcgPSBXT1JMRF9CWV9JRFt0aGlzLnNhdmUuYWN0aXZlV29ybGRdO1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycpIHtcbiAgICAgICAgICB0aGlzLnNldFByb2JlRGVwdGgodGhpcy5wcm9iZURlcHRoS20gKyB3Lm1heERlcHRoS20gKiAwLjA4LCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycpIHtcbiAgICAgICAgICB0aGlzLnNldFByb2JlRGVwdGgodGhpcy5wcm9iZURlcHRoS20gLSB3Lm1heERlcHRoS20gKiAwLjA4LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnNhdmUuYWN0aXZlTW9kZSA9PT0gJ3ZvbHVtZScgJiYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgY29uc3QgdyA9IFdPUkxEX0JZX0lEW3RoaXMuc2F2ZS5hY3RpdmVXb3JsZF07XG4gICAgICAgIHRoaXMuYWRkV2F0ZXJTcGhlcmUody5zcGhlcmVTdGVwWCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEZWxlZ2F0ZSBnbG9zc2FyeSBsaW5rIGNsaWNrcyBpbnNpZGUgcGFuZWwgJiBtb2RhbHNcbiAgICBkb2N1bWVudC5ib2R5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IGdsb3NzYXJ5QnRuID0gdGFyZ2V0Py5jbG9zZXN0PEhUTUxFbGVtZW50PignW2RhdGEtZ2xvc3NhcnktaWRdJyk7XG4gICAgICBpZiAoZ2xvc3NhcnlCdG4pIHtcbiAgICAgICAgY29uc3QgdGVybUlkID0gZ2xvc3NhcnlCdG4uZGF0YXNldC5nbG9zc2FyeUlkO1xuICAgICAgICBpZiAodGVybUlkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKHRlcm1JZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2FudmFzUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuXG4gICAgaWYgKHRoaXMuc2F2ZS5hY3RpdmVNb2RlID09PSAnZGVwdGgnKSB7XG4gICAgICBjb25zdCBjb2wgPSB0aGlzLnJlbmRlcmVyLmRlcHRoQ29sdW1uUmVjdDtcbiAgICAgIGlmICh4ID49IGNvbC54IC0gMzAgJiYgeCA8PSBjb2wueCArIGNvbC53ICsgMzAgJiYgeSA+PSBjb2wueSAtIDE2ICYmIHkgPD0gY29sLnkgKyBjb2wuaCArIDE2KSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ1Byb2JlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVQcm9iZUZyb21ZKHksIHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zYXZlLmFjdGl2ZU1vZGUgPT09ICd2b2x1bWUnKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5yZW5kZXJlci52b2x1bWVUYXBUYXJnZXQ7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gdC54LCB5IC0gdC55KTtcbiAgICAgIGlmIChkaXN0IDw9IHQucikge1xuICAgICAgICBjb25zdCB3ID0gV09STERfQllfSURbdGhpcy5zYXZlLmFjdGl2ZVdvcmxkXTtcbiAgICAgICAgdGhpcy5hZGRXYXRlclNwaGVyZSh3LnNwaGVyZVN0ZXBYKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhbnZhc1BvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0RyYWdnaW5nUHJvYmUgfHwgdGhpcy5zYXZlLmFjdGl2ZU1vZGUgIT09ICdkZXB0aCcpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIHRoaXMudXBkYXRlUHJvYmVGcm9tWSh5LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByb2JlRnJvbVkoeTogbnVtYmVyLCBmb3JjZVBpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjb2wgPSB0aGlzLnJlbmRlcmVyLmRlcHRoQ29sdW1uUmVjdDtcbiAgICBjb25zdCBmcmFjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHkgLSBjb2wueSkgLyBNYXRoLm1heCgxLCBjb2wuaCkpKTtcbiAgICBjb25zdCB3ID0gV09STERfQllfSURbdGhpcy5zYXZlLmFjdGl2ZVdvcmxkXTtcbiAgICB0aGlzLnNldFByb2JlRGVwdGgoZnJhYyAqIHcubWF4RGVwdGhLbSwgZm9yY2VQaW5nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UHJvYmVEZXB0aChrbTogbnVtYmVyLCBmb3JjZVBpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gV09STERfQllfSURbdGhpcy5zYXZlLmFjdGl2ZVdvcmxkXTtcbiAgICB0aGlzLnByb2JlRGVwdGhLbSA9IE1hdGgubWF4KDAsIE1hdGgubWluKHcubWF4RGVwdGhLbSwga20pKTtcbiAgICBjb25zdCBmcmFjID0gdGhpcy5wcm9iZURlcHRoS20gLyBNYXRoLm1heCgxLCB3Lm1heERlcHRoS20pO1xuXG4gICAgaWYgKGZvcmNlUGluZyB8fCBNYXRoLmFicyh0aGlzLnByb2JlRGVwdGhLbSAtIHRoaXMubGFzdFNvbmFyUGluZ0RlcHRoKSA+PSB3Lm1heERlcHRoS20gKiAwLjE0KSB7XG4gICAgICB0aGlzLmxhc3RTb25hclBpbmdEZXB0aCA9IHRoaXMucHJvYmVEZXB0aEttO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U29uYXJQaW5nKGZyYWMpO1xuICAgICAgY29uc3QgY29sID0gdGhpcy5yZW5kZXJlci5kZXB0aENvbHVtblJlY3Q7XG4gICAgICB0aGlzLnNvbmFyUHVsc2VzLnB1c2goe1xuICAgICAgICB4OiBjb2wueCArIGNvbC53ICogMC41LFxuICAgICAgICB5OiBjb2wueSArIGZyYWMgKiBjb2wuaCxcbiAgICAgICAgYWdlOiAwLFxuICAgICAgICBtYXhBZ2U6IDAuOSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGhvdHNwb3QgZGlzY292ZXJ5XG4gICAgY29uc3Qgd3AgPSB0aGlzLnNhdmUud29ybGRQcm9ncmVzc1t3LmlkXTtcbiAgICBjb25zdCB0b2xlcmFuY2UgPSBNYXRoLm1heCgyLjUsIHcubWF4RGVwdGhLbSAqIDAuMDkpO1xuICAgIGxldCBuZXdseUZvdW5kID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBocyBvZiB3LmhvdHNwb3RzKSB7XG4gICAgICBpZiAoIXdwLmRpc2NvdmVyZWRIb3RzcG90cy5pbmNsdWRlcyhocy5pZCkgJiYgTWF0aC5hYnModGhpcy5wcm9iZURlcHRoS20gLSBocy5kZXB0aEttKSA8PSB0b2xlcmFuY2UpIHtcbiAgICAgICAgd3AuZGlzY292ZXJlZEhvdHNwb3RzLnB1c2goaHMuaWQpO1xuICAgICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMzU7XG4gICAgICAgIG5ld2x5Rm91bmQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlRdWl6Q29ycmVjdCgpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgU29uYXIgRGlzY292ZXJ5OiAke2hzLmxhYmVsfSEgKCszNSBMT0cpYCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF3cC5kZXB0aFNjYW5uZWQgJiYgd3AuZGlzY292ZXJlZEhvdHNwb3RzLmxlbmd0aCA+PSB3LmhvdHNwb3RzLmxlbmd0aCkge1xuICAgICAgd3AuZGVwdGhTY2FubmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGAke3cubmFtZX0gT2NlYW4gUHJvZmlsZSBDb21wbGV0ZSEgUXVpeiBSZWFkeSFgKTtcbiAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIH0gZWxzZSBpZiAobmV3bHlGb3VuZCkge1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJMYWJQYW5lbCgpO1xuICAgIHRoaXMucmVuZGVyV29ybGRTdHJpcCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5V29ybGRVbmxvY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpPy5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHRQb3B1cCh0aGlzLnNhdmUuYWN0aXZlTW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRNb2RlKG1vZGU6IExhYk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNhdmUuYWN0aXZlTW9kZSA9IG1vZGU7XG4gICAgaWYgKG1vZGUgPT09ICdkZXB0aCcpIHtcbiAgICAgIGNvbnN0IHcgPSBXT1JMRF9CWV9JRFt0aGlzLnNhdmUuYWN0aXZlV29ybGRdO1xuICAgICAgdGhpcy5wcm9iZURlcHRoS20gPSBNYXRoLm1pbih3Lm1heERlcHRoS20gKiAwLjE1LCB3Lm1heERlcHRoS20pO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHRQb3B1cChtb2RlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0V29ybGQod29ybGRJZDogV29ybGRJZCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFdvcmxkcy5pbmNsdWRlcyh3b3JsZElkKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UXVpekhpbnQoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBDb21wbGV0ZSB0aGUgcHJldmlvdXMgd29ybGRcdTIwMTlzIEhhYml0YWJpbGl0eSBRdWl6IHRvIHVubG9jayAke1dPUkxEX0JZX0lEW3dvcmxkSWRdLm5hbWV9IWApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2F2ZS5hY3RpdmVXb3JsZCA9IHdvcmxkSWQ7XG4gICAgY29uc3QgdyA9IFdPUkxEX0JZX0lEW3dvcmxkSWRdO1xuICAgIHRoaXMucHJvYmVEZXB0aEttID0gTWF0aC5taW4ody5tYXhEZXB0aEttICogMC4xNSwgdy5tYXhEZXB0aEttKTtcbiAgICB0aGlzLnNjYWxlRmxhc2guYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkZFdhdGVyU3BoZXJlKGFtb3VudFg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCB3ID0gV09STERfQllfSURbdGhpcy5zYXZlLmFjdGl2ZVdvcmxkXTtcbiAgICBjb25zdCB3cCA9IHRoaXMuc2F2ZS53b3JsZFByb2dyZXNzW3cuaWRdO1xuXG4gICAgY29uc3QgcHJldiA9IHdwLnN0YWNrZWRXYXRlclg7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWluKHcud2F0ZXJWb2x1bWVFYXJ0aFgsIE1hdGgucm91bmQoKHByZXYgKyBhbW91bnRYKSAqIDEwMDApIC8gMTAwMCk7XG4gICAgaWYgKG5leHQgPD0gcHJldiAmJiB3cC52b2x1bWVMb2dnZWQpIHtcbiAgICAgIHRoaXMudHJpZ2dlclNjYWxlRmxhc2godyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgd3Auc3RhY2tlZFdhdGVyWCA9IG5leHQ7XG4gICAgY29uc3Qgc3RlcElkeCA9IE1hdGgucm91bmQobmV4dCAvIE1hdGgubWF4KDAuMDEsIHcuc3BoZXJlU3RlcFgpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTcGhlcmVTdGFjayhzdGVwSWR4KTtcblxuICAgIGlmIChuZXh0ID49IHcud2F0ZXJWb2x1bWVFYXJ0aFggLSAwLjAwMSkge1xuICAgICAgd3Auc3RhY2tlZFdhdGVyWCA9IHcud2F0ZXJWb2x1bWVFYXJ0aFg7XG4gICAgICBpZiAoIXdwLnZvbHVtZUxvZ2dlZCkge1xuICAgICAgICB3cC52b2x1bWVMb2dnZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gNjA7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBMb2dnZWQgJHt3Lm5hbWV9OiAke3cud2F0ZXJSYW5nZUxhYmVsfSAoKzYwIExPRylgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJpZ2dlclNjYWxlRmxhc2godyk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRXYXRlclN0YWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBXT1JMRF9CWV9JRFt0aGlzLnNhdmUuYWN0aXZlV29ybGRdO1xuICAgIGNvbnN0IHdwID0gdGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3Nbdy5pZF07XG4gICAgd3Auc3RhY2tlZFdhdGVyWCA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnJlbmRlckxhYlBhbmVsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNjYWxlRmxhc2godzogV29ybGREYXRhKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2NhbGVGbGFzaCgpO1xuICAgIHRoaXMuc2NhbGVGbGFzaCA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBkdXJhdGlvbjogMi44LFxuICAgICAgbGFiZWw6IGAke3cubmFtZS50b1VwcGVyQ2FzZSgpfTogJHt3LndhdGVyUmFuZ2VMYWJlbH1gLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHRQb3B1cChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBwb3B1cCA9IENPTkNFUFRfUE9QVVBTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFwb3B1cCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWtpY2tlclwiPiR7cG9wdXAua2lja2VyfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtwb3B1cC50aXRsZX08L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHA+JHtwb3B1cC5ib2R5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtYm94XCI+PHN0cm9uZz5QbGFpbi1MYW5ndWFnZSBQaWN0dXJlOjwvc3Ryb25nPiAke3BvcHVwLmFuYWxvZ3l9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JrZmxvdy10YWdcIj48c3Ryb25nPlJlYWwtV29ybGQgU2NpZW5jZSBUb29sOjwvc3Ryb25nPiAke3BvcHVwLnJlYWxXb3JsZFRvb2x9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNvbmNlcHQtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCBcdTIwMTQgQ29udGludWUgTGFiPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLnNhdmUuYWN0aXZlTW9kZSA9ICd2b2x1bWUnO1xuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxCYW5uZXJIdG1sKCk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPT09IG51bGwpIHJldHVybiAnJztcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFubmVyXCIgcm9sZT1cInJlZ2lvblwiIGFyaWEtbGFiZWw9XCJJbnRlcmFjdGl2ZSBUdXRvcmlhbFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWtpY2tlclwiPiR7c3RlcC5raWNrZXJ9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtYm9keVwiPiR7c3RlcC5ib2R5fTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWFjdGlvbnNcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwidHV0LXNraXBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+JHtpc0xhc3QgPyAnRmluaXNoIEd1aWRlJyA6ICdOZXh0IFx1MjE5Mid9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFR1dG9yaWFsQmFubmVyRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSBudWxsKSByZXR1cm47XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggKz0gMTtcbiAgICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgICAgICBpZiAoc3RlcC5oaWdobGlnaHRNb2RlKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmFjdGl2ZU1vZGUgPSBzdGVwLmhpZ2hsaWdodE1vZGU7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLnNhdmUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICB0aGlzLnNhdmUuYWN0aXZlTW9kZSA9ICd2b2x1bWUnO1xuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgICB0aGlzLnBlcnNpc3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblF1aXpNb2RhbCh3b3JsZElkOiBXb3JsZElkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5hY3RpdmVRdWl6V29ybGQgPSB3b3JsZElkO1xuICAgIHRoaXMuYWN0aXZlUXVpekluZGV4ID0gMDtcbiAgICB0aGlzLnF1aXpGZWVkYmFjayA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJRdWl6TW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUXVpek1vZGFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVRdWl6V29ybGQpIHJldHVybjtcbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEX0JZX0lEW3RoaXMuYWN0aXZlUXVpeldvcmxkXTtcbiAgICBjb25zdCBxID0gd29ybGQucXVpelt0aGlzLmFjdGl2ZVF1aXpJbmRleF07XG4gICAgY29uc3QgdG90YWwgPSB3b3JsZC5xdWl6Lmxlbmd0aDtcblxuICAgIGNvbnN0IG5leHRXb3JsZCA9IFdPUkxEU1t3b3JsZC5vcmRlciArIDFdO1xuICAgIGNvbnN0IHVubG9ja0NvcHkgPSBuZXh0V29ybGRcbiAgICAgID8gYFBhc3MgdGhpcyBxdWl6IHRvIHVubG9jayAke25leHRXb3JsZC5uYW1lfSFgXG4gICAgICA6ICdGaW5hbCBGcm9udGllciBRdWl6IFx1MjAxNCBDb21wbGV0ZSB5b3VyIFNvbGFyIFN5c3RlbSBXYXRlciBJbnZlbnRvcnkhJztcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwta2lja2VyXCI+JHt3b3JsZC5uYW1lfSBIYWJpdGFiaWxpdHkgUXVpeiBcdTIwMjIgUXVlc3Rpb24gJHt0aGlzLmFjdGl2ZVF1aXpJbmRleCArIDF9IC8gJHt0b3RhbH08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7cS5wcm9tcHR9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDsgY29sb3I6IzdkZDNmYztcIj4ke3VubG9ja0NvcHl9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1vcHRpb25zXCI+XG4gICAgICAgICAgJHtxLm9wdGlvbnNcbiAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgIChvcHQsIGlkeCkgPT4gYFxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInF1aXotb3B0ICR7XG4gICAgICAgICAgICAgIHRoaXMucXVpekZlZWRiYWNrPy50eXBlID09PSAnY29ycmVjdCcgJiYgaWR4ID09PSBxLmNvcnJlY3RJbmRleCA/ICdjb3JyZWN0JyA6ICcnXG4gICAgICAgICAgICB9XCIgZGF0YS1vcHQ9XCIke2lkeH1cIiB0eXBlPVwiYnV0dG9uXCI+JHtvcHR9PC9idXR0b24+XG4gICAgICAgICAgYFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICB0aGlzLnF1aXpGZWVkYmFja1xuICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImhpbnQtYm94ICR7dGhpcy5xdWl6RmVlZGJhY2sudHlwZSA9PT0gJ2NvcnJlY3QnID8gJ3N1Y2Nlc3MnIDogJyd9XCIgc3R5bGU9XCJtYXJnaW4tdG9wOjEwcHg7XCI+XG4gICAgICAgICAgICAgICAgIDxzdHJvbmc+JHt0aGlzLnF1aXpGZWVkYmFjay50eXBlID09PSAnY29ycmVjdCcgPyAnRGlzY292ZXJ5IENvbmZpcm1lZCEnIDogJ0dlbnRsZSBBc3Ryb2Jpb2xvZ3kgSGludDonfTwvc3Ryb25nPiAke3RoaXMucXVpekZlZWRiYWNrLnRleHR9XG4gICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwicXVpei1jbG9zZVwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrIHRvIExhYjwvYnV0dG9uPlxuICAgICAgICAke1xuICAgICAgICAgIHRoaXMucXVpekZlZWRiYWNrPy50eXBlID09PSAnY29ycmVjdCdcbiAgICAgICAgICAgID8gYDxidXR0b24gaWQ9XCJxdWl6LWNvbnRpbnVlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj4ke1xuICAgICAgICAgICAgICAgIHRoaXMuYWN0aXZlUXVpekluZGV4ICsgMSA8IHRvdGFsXG4gICAgICAgICAgICAgICAgICA/ICdOZXh0IFF1ZXN0aW9uIFx1MjE5MidcbiAgICAgICAgICAgICAgICAgIDogbmV4dFdvcmxkXG4gICAgICAgICAgICAgICAgICAgID8gYFVubG9jayAke25leHRXb3JsZC5uYW1lfSBcdTIxOTJgXG4gICAgICAgICAgICAgICAgICAgIDogJ0NvbXBsZXRlIEludmVudG9yeSBcdTIxOTInXG4gICAgICAgICAgICAgIH08L2J1dHRvbj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVpei1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucXVpei1vcHQnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucXVpekZlZWRiYWNrPy50eXBlID09PSAnY29ycmVjdCcpIHJldHVybjtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lm9wdCk7XG4gICAgICAgIGlmIChpZHggPT09IHEuY29ycmVjdEluZGV4KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UXVpekNvcnJlY3QoKTtcbiAgICAgICAgICB0aGlzLnF1aXpGZWVkYmFjayA9IHsgdHlwZTogJ2NvcnJlY3QnLCB0ZXh0OiBxLmV4cGxhbmF0aW9uIH07XG4gICAgICAgICAgdGhpcy5yZW5kZXJRdWl6TW9kYWwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlRdWl6SGludCgpO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy10cnknKTtcbiAgICAgICAgICB0aGlzLnF1aXpGZWVkYmFjayA9IHsgdHlwZTogJ2hpbnQnLCB0ZXh0OiBxLmhpbnQgfTtcbiAgICAgICAgICB0aGlzLnJlbmRlclF1aXpNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWl6LWNvbnRpbnVlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlUXVpekluZGV4ICsgMSA8IHRvdGFsKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuYWN0aXZlUXVpekluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMucXVpekZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXJRdWl6TW9kYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVXb3JsZFF1aXood29ybGQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVdvcmxkUXVpeih3b3JsZDogV29ybGREYXRhKTogdm9pZCB7XG4gICAgY29uc3Qgd3AgPSB0aGlzLnNhdmUud29ybGRQcm9ncmVzc1t3b3JsZC5pZF07XG4gICAgaWYgKCF3cC5xdWl6UGFzc2VkKSB7XG4gICAgICB3cC5xdWl6UGFzc2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSAxMDA7XG4gICAgfVxuXG4gICAgY29uc3QgbmV4dFdvcmxkID0gV09STERTW3dvcmxkLm9yZGVyICsgMV07XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG5cbiAgICBpZiAobmV4dFdvcmxkKSB7XG4gICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFdvcmxkcy5pbmNsdWRlcyhuZXh0V29ybGQuaWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFdvcmxkcy5wdXNoKG5leHRXb3JsZC5pZCk7XG4gICAgICAgIHRoaXMuc2F2ZS51c2VyUmFua2luZy5wdXNoKG5leHRXb3JsZC5pZCk7XG4gICAgICAgIHRoaXMuc2F2ZS5yYW5raW5nVmVyaWZpZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2F2ZS5hY3RpdmVXb3JsZCA9IG5leHRXb3JsZC5pZDtcbiAgICAgIHRoaXMuc2F2ZS5hY3RpdmVNb2RlID0gJ3ZvbHVtZSc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXb3JsZFVubG9jaygpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFVubG9ja2VkICR7bmV4dFdvcmxkLm5hbWV9ISBSZWFkeSB0byBtZWFzdXJlIGl0cyBoaWRkZW4gb2NlYW4hYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVdvcmxkVW5sb2NrKCk7XG4gICAgICB0aGlzLm9wZW5WaWN0b3J5TW9kYWwoKTtcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblZpY3RvcnlNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB0b3RhbFggPSBUT1RBTF9TT0xBUl9TWVNURU1fV0FURVJfWC50b0ZpeGVkKDEpO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwta2lja2VyXCI+TWlzc2lvbiBNaWxlc3RvbmUgXHUyMDIyIEFsbCA3IE9jZWFuIFdvcmxkcyBTdXJ2ZXllZDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+U29sYXIgU3lzdGVtIFdhdGVyIEludmVudG9yeSBDb21wbGV0ZSE8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHA+Q29uZ3JhdHVsYXRpb25zLCBDaGllZiBBc3Ryb2Jpb2xvZ3kgT2NlYW5vZ3JhcGhlciEgQWNyb3NzIHRoZXNlIDcgd29ybGRzLCB5b3UgaW52ZW50b3JpZWQgcm91Z2hseSA8c3Ryb25nPiR7dG90YWxYfVx1MDBENyBFYXJ0aFx1MjAxOXMgbGlxdWlkIG9jZWFuczwvc3Ryb25nPlx1MjAxNGFuZCBkaXNjb3ZlcmVkIHRoYXQgRWFydGggaG9sZHMgbGVzcyB0aGFuIDIlIG9mIHRoZSBsaXF1aWQgd2F0ZXIgaW4gb3VyIFNvbGFyIFN5c3RlbSE8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJoaW50LWJveCBzdWNjZXNzXCI+XG4gICAgICAgICAgPHN0cm9uZz5LZXkgU2NpZW50aWZpYyBUYWtlYXdheTo8L3N0cm9uZz4gR2FueW1lZGUgaXMgdGhlIHdldHRlc3Qgd29ybGQgKDI1XHUwMEQ3KyBFYXJ0aCksIHdoaWxlIEV1cm9wYSBhbmQgRW5jZWxhZHVzIGxlYWQgdGhlIHNlYXJjaCBmb3IgZXh0cmF0ZXJyZXN0cmlhbCBsaWZlIGJlY2F1c2UgdGlkYWwgaGVhdGluZyBjb25uZWN0cyB0aGVpciBsaXF1aWQgb2NlYW5zIGRpcmVjdGx5IHRvIHdhcm0sIG1pbmVyYWwtcmljaCByb2NreSBzZWFmbG9vcnMuXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6MTBweDtcIj5LZWVwIGV4cGxvcmluZyBhbnkgd29ybGRcdTIwMTlzIFByZXNzdXJlLURlcHRoIERpYWdyYW0gb3IgcmVmaW5lIHlvdXIgSGFiaXRhYmlsaXR5IFJhbmtpbmcgaW4gTGFiIDMhPC9wPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJ2aWN0b3J5LWhhYlwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5PcGVuIEhhYml0YWJpbGl0eSBMYWI8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cInZpY3Rvcnktb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPktlZXAgRXhwbG9yaW5nPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWhhYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2V0TW9kZSgnaGFiaXRhYmlsaXR5Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeU1vZGFsKGZvY3VzVGVybUlkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGVybXMgPSBmb2N1c1Rlcm1JZFxuICAgICAgPyBbXG4gICAgICAgICAgLi4uR0xPU1NBUllfVEVSTVMuZmlsdGVyKCh0KSA9PiB0LmlkID09PSBmb2N1c1Rlcm1JZCksXG4gICAgICAgICAgLi4uR0xPU1NBUllfVEVSTVMuZmlsdGVyKCh0KSA9PiB0LmlkICE9PSBmb2N1c1Rlcm1JZCksXG4gICAgICAgIF1cbiAgICAgIDogR0xPU1NBUllfVEVSTVM7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWtpY2tlclwiPktcdTIwMTMxMiBQbGFpbi1MYW5ndWFnZSBGaWVsZCBHdWlkZTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+QXN0cm9iaW9sb2d5ICYgT2NlYW5vZ3JhcGh5IEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1ncmlkXCI+XG4gICAgICAgICAgJHt0ZXJtc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKHQpID0+IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1lbnRyeVwiIHN0eWxlPVwiJHtcbiAgICAgICAgICAgICAgdC5pZCA9PT0gZm9jdXNUZXJtSWQgPyAnYm9yZGVyLWNvbG9yOiNmYmJmMjQ7IGJhY2tncm91bmQ6cmdiYSgyNDUsMTU4LDExLDAuMTQpOycgOiAnJ1xuICAgICAgICAgICAgfVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybVwiPiR7dC50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVmXCI+JHt0LnNob3J0RGVmfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVmXCIgc3R5bGU9XCJjb2xvcjojZmVmM2M3OyBtYXJnaW4tdG9wOjRweDtcIj48ZW0+RXZlcnlkYXkgcGljdHVyZTo8L2VtPiAke3Qua2lkRnJpZW5kbHlBbmFsb2d5fTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiZ2xvc3NhcnktY2xvc2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlIEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVRdWl6V29ybGQgPSBudWxsO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlUmFua2luZ0l0ZW0oaW5kZXg6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZHggPSBpbmRleCArIGRlbHRhO1xuICAgIGlmIChuZXh0SWR4IDwgMCB8fCBuZXh0SWR4ID49IHRoaXMuc2F2ZS51c2VyUmFua2luZy5sZW5ndGgpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGNvbnN0IGFyciA9IFsuLi50aGlzLnNhdmUudXNlclJhbmtpbmddO1xuICAgIGNvbnN0IHRtcCA9IGFycltpbmRleF07XG4gICAgYXJyW2luZGV4XSA9IGFycltuZXh0SWR4XTtcbiAgICBhcnJbbmV4dElkeF0gPSB0bXA7XG4gICAgdGhpcy5zYXZlLnVzZXJSYW5raW5nID0gYXJyO1xuICAgIHRoaXMuc2F2ZS5yYW5raW5nVmVyaWZpZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlbmRlckxhYlBhbmVsKCk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gIH1cblxuICBwcml2YXRlIHZlcmlmeVJhbmtpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgZXhwZWN0ZWQgPSBbLi4udGhpcy5zYXZlLnVubG9ja2VkV29ybGRzXS5zb3J0KFxuICAgICAgKGEsIGIpID0+IFdPUkxEX0JZX0lEW2JdLmhhYml0YWJpbGl0eVNjb3JlIC0gV09STERfQllfSURbYV0uaGFiaXRhYmlsaXR5U2NvcmVcbiAgICApO1xuICAgIGNvbnN0IG1hdGNoZXMgPSB0aGlzLnNhdmUudXNlclJhbmtpbmcuZXZlcnkoKGlkLCBpKSA9PiBpZCA9PT0gZXhwZWN0ZWRbaV0pO1xuICAgIGlmIChtYXRjaGVzKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXb3JsZFVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLnNhdmUucmFua2luZ1ZlcmlmaWVkKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5yYW5raW5nVmVyaWZpZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gODA7XG4gICAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaG93VG9hc3QoJ1BlcmZlY3QgSGFiaXRhYmlsaXR5IFJhbmtpbmchIEVuZXJneSArIFdhdGVyICsgUm9jayBDaGVtaXN0cnkgbmFpbGVkISAoKzgwIExPRyknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UXVpekhpbnQoKTtcbiAgICAgIGNvbnN0IHRvcEV4cGVjdGVkID0gV09STERfQllfSURbZXhwZWN0ZWRbMF1dO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBDbG9zZSEgSGludDogJHt0b3BFeHBlY3RlZC5uYW1lfSBsZWFkcyByaWdodCBub3cgKCR7dG9wRXhwZWN0ZWQuaGFiaXRhYmlsaXR5U2NvcmV9LzEwMCkgYmVjYXVzZSBvZiBpdHMgc3Ryb25nIGVuZXJneSArIHJvY2std2F0ZXIgY29udGFjdC5gXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckxhYlBhbmVsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsVUkoKTogdm9pZCB7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuc2NvcmUpO1xuICAgIHRoaXMuaHVkTWlzc2lvblByb2dyZXNzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLnVubG9ja2VkV29ybGRzLmxlbmd0aH0gLyAke1dPUkxEUy5sZW5ndGh9IFdvcmxkcyBVbmxvY2tlZGA7XG5cbiAgICB0aGlzLm1vZGVUYWJzLmZvckVhY2goKHRhYikgPT4ge1xuICAgICAgdGFiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhYi5kYXRhc2V0Lm1vZGUgPT09IHRoaXMuc2F2ZS5hY3RpdmVNb2RlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVyTGFiUGFuZWwoKTtcbiAgICB0aGlzLnJlbmRlcldvcmxkU3RyaXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGRTdHJpcCgpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkU3RyaXAuaW5uZXJIVE1MID0gV09STERTLm1hcCgodykgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRXb3JsZHMuaW5jbHVkZXMody5pZCk7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNhdmUuYWN0aXZlV29ybGQgPT09IHcuaWQ7XG4gICAgICBjb25zdCB3cCA9IHRoaXMuc2F2ZS53b3JsZFByb2dyZXNzW3cuaWRdO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gd3Audm9sdW1lTG9nZ2VkICYmIHdwLmRlcHRoU2Nhbm5lZCAmJiB3cC5xdWl6UGFzc2VkO1xuXG4gICAgICBjb25zdCBzdWIgPSAhdW5sb2NrZWRcbiAgICAgICAgPyAnTG9ja2VkJ1xuICAgICAgICA6IGNvbXBsZXRlZFxuICAgICAgICAgID8gJ1x1MjcxMyBTdXJ2ZXllZCdcbiAgICAgICAgICA6IHdwLnZvbHVtZUxvZ2dlZFxuICAgICAgICAgICAgPyBgJHt3LndhdGVyVm9sdW1lRWFydGhYfVx1MDBENyBIXHUyMDgyT2BcbiAgICAgICAgICAgIDogJ1JlYWR5JztcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIndvcmxkLWNoaXAgJHthY3RpdmUgPyAnYWN0aXZlJyA6ICcnfSAke3VubG9ja2VkID8gJycgOiAnbG9ja2VkJ30gJHtcbiAgICAgICAgY29tcGxldGVkID8gJ2NvbXBsZXRlZCcgOiAnJ1xuICAgICAgfVwiIGRhdGEtd29ybGQ9XCIke3cuaWR9XCIgdHlwZT1cImJ1dHRvblwiIHJvbGU9XCJ0YWJcIiBhcmlhLXNlbGVjdGVkPVwiJHthY3RpdmV9XCI+XG4gICAgICAgICAgPGltZyBzcmM9XCIke3cuc3ByaXRlUGF0aH1cIiBhbHQ9XCIke3cubmFtZX1cIiAvPlxuICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgJHt3Lm5hbWV9XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtc3ViXCI+JHtzdWJ9PC9zcGFuPlxuICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy53b3JsZFN0cmlwLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcud29ybGQtY2hpcCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LndvcmxkIGFzIFdvcmxkSWQ7XG4gICAgICAgIHRoaXMuc2VsZWN0V29ybGQoaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxhYlBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBXT1JMRF9CWV9JRFt0aGlzLnNhdmUuYWN0aXZlV29ybGRdO1xuICAgIGNvbnN0IHdwID0gdGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3Nbdy5pZF07XG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKCh3cC5zdGFja2VkV2F0ZXJYIC8gdy53YXRlclZvbHVtZUVhcnRoWCkgKiAxMDApKTtcblxuICAgIGNvbnN0IHR1dG9yaWFsSHRtbCA9IHRoaXMucmVuZGVyVHV0b3JpYWxCYW5uZXJIdG1sKCk7XG5cbiAgICBpZiAodGhpcy5zYXZlLmFjdGl2ZU1vZGUgPT09ICd2b2x1bWUnKSB7XG4gICAgICBjb25zdCBzdGVwTGFiZWwgPSB3LnNwaGVyZVN0ZXBYIDwgMSA/IGArJHt3LnNwaGVyZVN0ZXBYfVx1MDBENyBTcGhlcmVgIDogYCske3cuc3BoZXJlU3RlcFh9XHUwMEQ3IEVhcnRoYDtcbiAgICAgIGNvbnN0IGJpZ0J0biA9IHcuc3BoZXJlQmlnU3RlcFhcbiAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi1zdGFjay1iaWdcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+KyR7dy5zcGhlcmVCaWdTdGVwWH1cdTAwRDcgQmF0Y2g8L2J1dHRvbj5gXG4gICAgICAgIDogJyc7XG5cbiAgICAgIGNvbnN0IG5leHRXb3JsZCA9IFdPUkxEU1t3Lm9yZGVyICsgMV07XG4gICAgICBjb25zdCBxdWl6UmVhZHkgPSB3cC52b2x1bWVMb2dnZWQgJiYgd3AuZGVwdGhTY2FubmVkO1xuXG4gICAgICB0aGlzLmxhYlBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgJHt0dXRvcmlhbEh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1raWNrZXJcIj4ke3cucGFyZW50Qm9keX0gXHUyMDIyIFdhdGVyIFZvbHVtZSBMYWI8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwicGFuZWwtdGl0bGVcIj4ke3cubmFtZX08L2gyPlxuICAgICAgICA8cCBjbGFzcz1cInBhbmVsLWRlc2NcIj4ke3cud2F0ZXJTdW1tYXJ5fTwvcD5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJveFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJrXCI+VGFyZ2V0IFZvbHVtZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidiBtb25vXCI+JHt3LndhdGVyUmFuZ2VMYWJlbC5zcGxpdCgnICcpWzBdfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJveFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJrXCI+TG9nZ2VkIFNwaGVyZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidiBtb25vXCI+JHtwY3R9JTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyZXNzLWJhci13cmFwXCIgYXJpYS1sYWJlbD1cIldhdGVyIHZvbHVtZSBsb2dnaW5nIHByb2dyZXNzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyZXNzLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLXN0YWNrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtcm93XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN0YWNrLXN0ZXBcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7XG4gICAgICAgICAgICAgIHdwLnZvbHVtZUxvZ2dlZCA/ICdUcmlnZ2VyIFNjYWxlIEZsYXNoJyA6IHN0ZXBMYWJlbFxuICAgICAgICAgICAgfTwvYnV0dG9uPlxuICAgICAgICAgICAgJHtiaWdCdG59XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHdwLnN0YWNrZWRXYXRlclggPiAwICYmICF3cC52b2x1bWVMb2dnZWRcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi1zdGFjay1yZXNldFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeSBidG4tc21hbGxcIiB0eXBlPVwiYnV0dG9uXCI+UmVzZXQgU3BoZXJlPC9idXR0b24+YFxuICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwid29ya2Zsb3ctdGFnXCI+XG4gICAgICAgICAgPHN0cm9uZz5TcGFjZWNyYWZ0IERhdGE6PC9zdHJvbmc+ICR7dy5pbnN0cnVtZW50Tm90ZX1cbiAgICAgICAgICAoPGJ1dHRvbiBjbGFzcz1cImdsb3NzYXJ5LWxpbmtcIiBkYXRhLWdsb3NzYXJ5LWlkPVwic3Vic3VyZmFjZS1vY2VhblwiIHR5cGU9XCJidXR0b25cIj5zdWJzdXJmYWNlIG9jZWFuPC9idXR0b24+KVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1zdGFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja2xpc3Qtcm93ICR7d3Audm9sdW1lTG9nZ2VkID8gJ2RvbmUnIDogJyd9XCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3dwLnZvbHVtZUxvZ2dlZCA/ICdcdTI3MTMnIDogJ1x1MjVDQid9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+MS4gTWF0Y2ggd2F0ZXIgc3BoZXJlIHZvbHVtZTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hlY2tsaXN0LXJvdyAke3dwLmRlcHRoU2Nhbm5lZCA/ICdkb25lJyA6ICcnfVwiPlxuICAgICAgICAgICAgPHNwYW4+JHt3cC5kZXB0aFNjYW5uZWQgPyAnXHUyNzEzJyA6ICdcdTI1Q0InfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPjIuIFNjYW4gT2NlYW4gRGVwdGggaG90c3BvdHMgKCR7d3AuZGlzY292ZXJlZEhvdHNwb3RzLmxlbmd0aH0vJHt3LmhvdHNwb3RzLmxlbmd0aH0pPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICAhd3AuZGVwdGhTY2FubmVkXG4gICAgICAgICAgICAgID8gYDxidXR0b24gaWQ9XCJidG4tZ28tZGVwdGhcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+T3BlbiBPY2VhbiBEZXB0aCBEaWFncmFtIFx1MjE5MjwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBpZD1cImJ0bi1vcGVuLXF1aXpcIiBjbGFzcz1cImJ0bi1wcmltYXJ5ICR7d3AucXVpelBhc3NlZCA/ICdidG4tc3VjY2VzcycgOiAnYnRuLWdvbGQnfVwiIHR5cGU9XCJidXR0b25cIj4ke1xuICAgICAgICAgICAgICAgICAgd3AucXVpelBhc3NlZFxuICAgICAgICAgICAgICAgICAgICA/ICdSZXBsYXkgSGFiaXRhYmlsaXR5IFF1aXogXHUyNzEzJ1xuICAgICAgICAgICAgICAgICAgICA6IG5leHRXb3JsZFxuICAgICAgICAgICAgICAgICAgICAgID8gYFRha2UgUXVpeiB0byBVbmxvY2sgJHtuZXh0V29ybGQubmFtZX0gXHUyMTkyYFxuICAgICAgICAgICAgICAgICAgICAgIDogJ1Rha2UgRmluYWwgSGFiaXRhYmlsaXR5IFF1aXogXHUyMTkyJ1xuICAgICAgICAgICAgICAgIH08L2J1dHRvbj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhY2stc3RlcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hZGRXYXRlclNwaGVyZSh3LnNwaGVyZVN0ZXBYKTtcbiAgICAgIH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFjay1iaWcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh3LnNwaGVyZUJpZ1N0ZXBYKSB0aGlzLmFkZFdhdGVyU3BoZXJlKHcuc3BoZXJlQmlnU3RlcFgpO1xuICAgICAgfSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YWNrLXJlc2V0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnJlc2V0V2F0ZXJTdGFjaygpO1xuICAgICAgfSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdvLWRlcHRoJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNldE1vZGUoJ2RlcHRoJyk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3Blbi1xdWl6Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm9wZW5RdWl6TW9kYWwody5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmluZFR1dG9yaWFsQmFubmVyRXZlbnRzKCk7XG4gICAgICBpZiAocXVpelJlYWR5ICYmICF3cC5xdWl6UGFzc2VkKSB7XG4gICAgICAgIC8vIFF1aXogYnV0dG9uIGlzIGFscmVhZHkgaGlnaGxpZ2h0ZWQgaW4gZ29sZFxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNhdmUuYWN0aXZlTW9kZSA9PT0gJ2RlcHRoJykge1xuICAgICAgY29uc3QgZnJhYyA9IHRoaXMucHJvYmVEZXB0aEttIC8gTWF0aC5tYXgoMSwgdy5tYXhEZXB0aEttKTtcbiAgICAgIGNvbnN0IGN1cnJlbnRQcmVzc3VyZU1wYSA9IE1hdGgucm91bmQoZnJhYyAqIHcubWF4UHJlc3N1cmVNcGEgKiAxMCkgLyAxMDtcbiAgICAgIGNvbnN0IGN1cnJlbnRBdG0gPSBNYXRoLnJvdW5kKGN1cnJlbnRQcmVzc3VyZU1wYSAqIDkuODcpO1xuICAgICAgY29uc3QgbmV4dFdvcmxkID0gV09STERTW3cub3JkZXIgKyAxXTtcblxuICAgICAgbGV0IGN1cnJlbnRab25lID0gJ1JvY2t5IENvcmUnO1xuICAgICAgaWYgKHRoaXMucHJvYmVEZXB0aEttIDw9IHcuaWNlU2hlbGxLbSAmJiB3LmljZVNoZWxsS20gPiAwKSB7XG4gICAgICAgIGN1cnJlbnRab25lID0gJ0Zyb3plbiBJY2UgU2hlbGwnO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnByb2JlRGVwdGhLbSA8PSB3LmljZVNoZWxsS20gKyB3Lm9jZWFuRGVwdGhLbSkge1xuICAgICAgICBjdXJyZW50Wm9uZSA9ICdMaXF1aWQgT2NlYW4nO1xuICAgICAgfSBlbHNlIGlmICh3LmhpZ2hQcmVzc3VyZUljZUttID4gMCAmJiB0aGlzLnByb2JlRGVwdGhLbSA8PSB3LmljZVNoZWxsS20gKyB3Lm9jZWFuRGVwdGhLbSArIHcuaGlnaFByZXNzdXJlSWNlS20pIHtcbiAgICAgICAgY3VycmVudFpvbmUgPSAnSGlnaC1QcmVzc3VyZSBJY2UnO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmxhYlBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgJHt0dXRvcmlhbEh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1raWNrZXJcIj4ke3cubmFtZX0gXHUyMDIyIFByZXNzdXJlLURlcHRoIFNvbmFyPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cInBhbmVsLXRpdGxlXCI+RGVwdGg6IDxzcGFuIGNsYXNzPVwibW9ub1wiPiR7TWF0aC5yb3VuZCh0aGlzLnByb2JlRGVwdGhLbSl9IGttPC9zcGFuPjwvaDI+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRlcHRoLXNsaWRlci13cmFwXCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47IGZvbnQtc2l6ZToxMnB4OyBjb2xvcjojYmFlNmZkO1wiPlxuICAgICAgICAgICAgPHNwYW4+RHJhZyBTb25hciBQcm9iZSBvciBTbGlkZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9ub1wiPiR7Y3VycmVudFpvbmV9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cImRlcHRoLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIke3cubWF4RGVwdGhLbX1cIiBzdGVwPVwiJHtcbiAgICAgICAgdy5tYXhEZXB0aEttIDw9IDYwID8gMC41IDogMlxuICAgICAgfVwiIHZhbHVlPVwiJHt0aGlzLnByb2JlRGVwdGhLbX1cIiBhcmlhLWxhYmVsPVwiU29uYXIgcHJvYmUgZGVwdGggaW4ga2lsb21ldGVyc1wiIC8+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtZ3JpZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYm94XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImtcIj5QcmVzc3VyZSAoPGJ1dHRvbiBjbGFzcz1cImdsb3NzYXJ5LWxpbmtcIiBkYXRhLWdsb3NzYXJ5LWlkPVwibWVnYXBhc2NhbHNcIiB0eXBlPVwiYnV0dG9uXCI+TVBhPC9idXR0b24+KTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidiBtb25vXCI+JHtjdXJyZW50UHJlc3N1cmVNcGF9IE1QYTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJveFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJrXCI+RWFydGggQXRtb3NwaGVyZXM8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInYgbW9ub1wiPn4ke2N1cnJlbnRBdG0udG9Mb2NhbGVTdHJpbmcoKX1cdTAwRDc8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxwIGNsYXNzPVwicGFuZWwtZGVzY1wiPiR7dy5wcmVzc3VyZUFuYWxvZ3l9PC9wPlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JrZmxvdy10YWdcIj5cbiAgICAgICAgICA8c3Ryb25nPlNlYWZsb29yOjwvc3Ryb25nPiAke3cuc2VhZmxvb3JTdW1tYXJ5fVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1zdGFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1raWNrZXJcIj5Tb25hciBIb3RzcG90cyAoJHt3cC5kaXNjb3ZlcmVkSG90c3BvdHMubGVuZ3RofS8ke3cuaG90c3BvdHMubGVuZ3RofSk8L2Rpdj5cbiAgICAgICAgICAke3cuaG90c3BvdHNcbiAgICAgICAgICAgIC5tYXAoKGhzKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IGZvdW5kID0gd3AuZGlzY292ZXJlZEhvdHNwb3RzLmluY2x1ZGVzKGhzLmlkKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrbGlzdC1yb3cgJHtmb3VuZCA/ICdkb25lJyA6ICcnfVwiIHN0eWxlPVwiZmxleC1kaXJlY3Rpb246Y29sdW1uOyBhbGlnbi1pdGVtczpmbGV4LXN0YXJ0OyBnYXA6M3B4O1wiPlxuICAgICAgICAgICAgICAgIDxkaXY+PHN0cm9uZz4ke2ZvdW5kID8gJ1x1MjcxMycgOiAnXHUyNUNFJ30gJHtocy5sYWJlbH08L3N0cm9uZz4gPHNwYW4gY2xhc3M9XCJtb25vXCIgc3R5bGU9XCJmb250LXNpemU6MTFweDsgY29sb3I6IzdkZDNmYztcIj4oJHtocy5kZXB0aEttfSBrbSk8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4OyBjb2xvcjojYmFlNmZkO1wiPiR7XG4gICAgICAgICAgICAgICAgICBmb3VuZCA/IGhzLmRldGFpbCA6ICdNb3ZlIHRoZSBTb25hciBQcm9iZSB0byB0aGlzIGRlcHRoIHRvIHNjYW4hJ1xuICAgICAgICAgICAgICAgIH08L2Rpdj5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgZm91bmQgJiYgaHMuZ2xvc3NhcnlUZXJtSWRcbiAgICAgICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImdsb3NzYXJ5LWxpbmtcIiBkYXRhLWdsb3NzYXJ5LWlkPVwiJHtocy5nbG9zc2FyeVRlcm1JZH1cIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJmb250LXNpemU6MTJweDtcIj5EZWZpbmUgdGVybSBcdTIxOTI8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYDtcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgICR7XG4gICAgICAgICAgd3AuZGVwdGhTY2FubmVkXG4gICAgICAgICAgICA/IGA8YnV0dG9uIGlkPVwiYnRuLWRlcHRoLXF1aXpcIiBjbGFzcz1cImJ0bi1wcmltYXJ5ICR7d3AucXVpelBhc3NlZCA/ICdidG4tc3VjY2VzcycgOiAnYnRuLWdvbGQnfVwiIHR5cGU9XCJidXR0b25cIj4ke1xuICAgICAgICAgICAgICAgIHdwLnF1aXpQYXNzZWRcbiAgICAgICAgICAgICAgICAgID8gJ1JlcGxheSBIYWJpdGFiaWxpdHkgUXVpeiBcdTI3MTMnXG4gICAgICAgICAgICAgICAgICA6IG5leHRXb3JsZFxuICAgICAgICAgICAgICAgICAgICA/IGBUYWtlIFF1aXogdG8gVW5sb2NrICR7bmV4dFdvcmxkLm5hbWV9IFx1MjE5MmBcbiAgICAgICAgICAgICAgICAgICAgOiAnVGFrZSBGaW5hbCBRdWl6IFx1MjE5MidcbiAgICAgICAgICAgICAgfTwvYnV0dG9uPmBcbiAgICAgICAgICAgIDogYDxidXR0b24gaWQ9XCJidG4tYXV0b3NjYW5cIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnkgYnRuLXNtYWxsXCIgdHlwZT1cImJ1dHRvblwiPkp1bXAgUHJvYmUgdG8gTmV4dCBIb3RzcG90PC9idXR0b24+YFxuICAgICAgICB9XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVwdGgtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgICBzbGlkZXI/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNldFByb2JlRGVwdGgoTnVtYmVyKHNsaWRlci52YWx1ZSksIGZhbHNlKTtcbiAgICAgIH0pO1xuXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWF1dG9zY2FuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBuZXh0SHMgPSB3LmhvdHNwb3RzLmZpbmQoKGhzKSA9PiAhd3AuZGlzY292ZXJlZEhvdHNwb3RzLmluY2x1ZGVzKGhzLmlkKSk7XG4gICAgICAgIGlmIChuZXh0SHMpIHtcbiAgICAgICAgICB0aGlzLnNldFByb2JlRGVwdGgobmV4dEhzLmRlcHRoS20sIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZXB0aC1xdWl6Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm9wZW5RdWl6TW9kYWwody5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmluZFR1dG9yaWFsQmFubmVyRXZlbnRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTW9kZSAzOiBIYWJpdGFiaWxpdHkgUmFua2luZyAoRW5lcmd5ICsgV2F0ZXIpXG4gICAgY29uc3QgZXhwZWN0ZWRPcmRlciA9IFsuLi50aGlzLnNhdmUudW5sb2NrZWRXb3JsZHNdLnNvcnQoXG4gICAgICAoYSwgYikgPT4gV09STERfQllfSURbYl0uaGFiaXRhYmlsaXR5U2NvcmUgLSBXT1JMRF9CWV9JRFthXS5oYWJpdGFiaWxpdHlTY29yZVxuICAgICk7XG5cbiAgICB0aGlzLmxhYlBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgICR7dHV0b3JpYWxIdG1sfVxuICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWtpY2tlclwiPkFzdHJvYmlvbG9neSBMYWIgXHUyMDIyIEVuZXJneSArIFdhdGVyPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJwYW5lbC10aXRsZVwiPkhhYml0YWJpbGl0eSBSYW5raW5nPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwicGFuZWwtZGVzY1wiPlxuICAgICAgICBSYW5rIHlvdXIgdW5sb2NrZWQgd29ybGRzIGZyb20gPHN0cm9uZz4jMSBNb3N0IEhhYml0YWJsZTwvc3Ryb25nPiB0byBsb3dlc3QgYnkgY29tYmluaW5nIDxzdHJvbmc+TGlxdWlkIFdhdGVyPC9zdHJvbmc+ICtcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImdsb3NzYXJ5LWxpbmtcIiBkYXRhLWdsb3NzYXJ5LWlkPVwidGlkYWwtaGVhdGluZ1wiIHR5cGU9XCJidXR0b25cIj5FbmVyZ3k8L2J1dHRvbj4gK1xuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ2xvc3NhcnktbGlua1wiIGRhdGEtZ2xvc3NhcnktaWQ9XCJoeWRyb3RoZXJtYWwtdmVudHNcIiB0eXBlPVwiYnV0dG9uXCI+Um9jayBDb250YWN0PC9idXR0b24+LlxuICAgICAgPC9wPlxuXG4gICAgICA8ZGl2IGNsYXNzPVwicmFuay1saXN0XCI+XG4gICAgICAgICR7dGhpcy5zYXZlLnVzZXJSYW5raW5nXG4gICAgICAgICAgLm1hcCgoaWQsIGlkeCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgcncgPSBXT1JMRF9CWV9JRFtpZF07XG4gICAgICAgICAgICBjb25zdCBpc01hdGNoZWQgPSB0aGlzLnNhdmUucmFua2luZ1ZlcmlmaWVkICYmIGV4cGVjdGVkT3JkZXJbaWR4XSA9PT0gaWQ7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmstaXRlbSAke2lzTWF0Y2hlZCA/ICdtYXRjaGVkJyA6ICcnfVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmFuay1udW0gbW9ub1wiPiMke2lkeCArIDF9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYW5rLWluZm9cIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmFuay1uYW1lXCI+JHtydy5uYW1lfSA8c3BhbiBjbGFzcz1cIm1vbm9cIiBzdHlsZT1cImNvbG9yOiNmYmJmMjQ7IGZvbnQtc2l6ZToxMnB4O1wiPigke3J3LmhhYml0YWJpbGl0eVNjb3JlfS8xMDApPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYW5rLW1ldGFcIj4ke3J3LndhdGVyVm9sdW1lRWFydGhYfVx1MDBENyBIXHUyMDgyTyBcdTIwMjIgJHtydy5lbmVyZ3lTb3VyY2VzWzBdfTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmstYnRuc1wiPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtcmFuay11cD1cIiR7aWR4fVwiICR7aWR4ID09PSAwID8gJ2Rpc2FibGVkJyA6ICcnfSB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIk1vdmUgJHtydy5uYW1lfSB1cFwiPlx1MjE5MTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtcmFuay1kb3duPVwiJHtpZHh9XCIgJHtcbiAgICAgICAgICAgICAgaWR4ID09PSB0aGlzLnNhdmUudXNlclJhbmtpbmcubGVuZ3RoIC0gMSA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgICAgfSB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIk1vdmUgJHtydy5uYW1lfSBkb3duXCI+XHUyMTkzPC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8YnV0dG9uIGlkPVwiYnRuLXZlcmlmeS1yYW5rXCIgY2xhc3M9XCJidG4tcHJpbWFyeSAke1xuICAgICAgICB0aGlzLnNhdmUucmFua2luZ1ZlcmlmaWVkID8gJ2J0bi1zdWNjZXNzJyA6ICcnXG4gICAgICB9XCIgdHlwZT1cImJ1dHRvblwiPiR7XG4gICAgICB0aGlzLnNhdmUucmFua2luZ1ZlcmlmaWVkID8gJ1JhbmtpbmcgVmVyaWZpZWQgXHUyNzEzJyA6ICdDaGVjayBIYWJpdGFiaWxpdHkgUmFua2luZydcbiAgICB9PC9idXR0b24+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJ3b3JrZmxvdy10YWdcIj5cbiAgICAgICAgPHN0cm9uZz4ke3cubmFtZX0gRW5lcmd5IEJ1ZGdldDo8L3N0cm9uZz4gJHt3LmVuZXJneVNvdXJjZXMuam9pbignIFx1MjAyMiAnKX0uICR7dy5oYWJpdGFiaWxpdHlOb3RlfVxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubGFiUGFuZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXJhbmstdXBdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm1vdmVSYW5raW5nSXRlbShOdW1iZXIoYnRuLmRhdGFzZXQucmFua1VwKSwgLTEpKTtcbiAgICB9KTtcbiAgICB0aGlzLmxhYlBhbmVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1yYW5rLWRvd25dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm1vdmVSYW5raW5nSXRlbShOdW1iZXIoYnRuLmRhdGFzZXQucmFua0Rvd24pLCAxKSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZXJpZnktcmFuaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmVyaWZ5UmFua2luZygpO1xuICAgIH0pO1xuICAgIHRoaXMuYmluZFR1dG9yaWFsQmFubmVyRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zY2FsZUZsYXNoLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zY2FsZUZsYXNoLmVsYXBzZWQgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zY2FsZUZsYXNoLmVsYXBzZWQgPj0gdGhpcy5zY2FsZUZsYXNoLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuc2NhbGVGbGFzaC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zb25hclB1bHNlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5zb25hclB1bHNlc1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zb25hclB1bHNlc1tpXS5hZ2UgPj0gdGhpcy5zb25hclB1bHNlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5zb25hclB1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0UmFmTXMgPSBub3dNcztcblxuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoXG4gICAgICB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIGFjdGl2ZVdvcmxkOiB0aGlzLnNhdmUuYWN0aXZlV29ybGQsXG4gICAgICAgIGFjdGl2ZU1vZGU6IHRoaXMuc2F2ZS5hY3RpdmVNb2RlLFxuICAgICAgICB1bmxvY2tlZFdvcmxkczogdGhpcy5zYXZlLnVubG9ja2VkV29ybGRzLFxuICAgICAgICB3b3JsZFByb2dyZXNzOiB0aGlzLnNhdmUud29ybGRQcm9ncmVzcyxcbiAgICAgICAgcHJvYmVEZXB0aEttOiB0aGlzLnByb2JlRGVwdGhLbSxcbiAgICAgICAgc2NhbGVGbGFzaDogdGhpcy5zY2FsZUZsYXNoLFxuICAgICAgICBzb25hclB1bHNlczogdGhpcy5zb25hclB1bHNlcyxcbiAgICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgfSxcbiAgICAgIGR0XG4gICAgKTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHByb2dyZXNzVmFscyA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3MpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVXb3JsZDogdGhpcy5zYXZlLmFjdGl2ZVdvcmxkLFxuICAgICAgICBhY3RpdmVNb2RlOiB0aGlzLnNhdmUuYWN0aXZlTW9kZSxcbiAgICAgICAgdW5sb2NrZWRDb3VudDogdGhpcy5zYXZlLnVubG9ja2VkV29ybGRzLmxlbmd0aCxcbiAgICAgICAgbG9nZ2VkVm9sdW1lczogcHJvZ3Jlc3NWYWxzLmZpbHRlcigocCkgPT4gcC52b2x1bWVMb2dnZWQpLmxlbmd0aCxcbiAgICAgICAgc2Nhbm5lZERlcHRoczogcHJvZ3Jlc3NWYWxzLmZpbHRlcigocCkgPT4gcC5kZXB0aFNjYW5uZWQpLmxlbmd0aCxcbiAgICAgICAgcXVpenplc1Bhc3NlZDogcHJvZ3Jlc3NWYWxzLmZpbHRlcigocCkgPT4gcC5xdWl6UGFzc2VkKS5sZW5ndGgsXG4gICAgICAgIHByb2JlRGVwdGhLbTogTWF0aC5yb3VuZCh0aGlzLnByb2JlRGVwdGhLbSAqIDEwKSAvIDEwLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgYWN0aXZlV29ybGQ6ICdlYXJ0aCcsXG4gICAgICAgICAgYWN0aXZlTW9kZTogJ3ZvbHVtZScsXG4gICAgICAgICAgdW5sb2NrZWRDb3VudDogMSxcbiAgICAgICAgICBsb2dnZWRWb2x1bWVzOiAwLFxuICAgICAgICAgIHNjYW5uZWREZXB0aHM6IDAsXG4gICAgICAgICAgcXVpenplc1Bhc3NlZDogMCxcbiAgICAgICAgICBwcm9iZURlcHRoS206IHRoaXMucHJvYmVEZXB0aEttLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgICAgIGFjdGl2ZVdvcmxkOiB0aGlzLnNhdmUuYWN0aXZlV29ybGQsXG4gICAgICAgICAgICBhY3RpdmVNb2RlOiB0aGlzLnNhdmUuYWN0aXZlTW9kZSxcbiAgICAgICAgICAgIHVubG9ja2VkV29ybGRzOiB0aGlzLnNhdmUudW5sb2NrZWRXb3JsZHMsXG4gICAgICAgICAgICB3b3JsZFByb2dyZXNzOiB0aGlzLnNhdmUud29ybGRQcm9ncmVzcyxcbiAgICAgICAgICAgIHByb2JlRGVwdGhLbTogdGhpcy5wcm9iZURlcHRoS20sXG4gICAgICAgICAgICBzY2FsZUZsYXNoOiB0aGlzLnNjYWxlRmxhc2gsXG4gICAgICAgICAgICBzb25hclB1bHNlczogdGhpcy5zb25hclB1bHNlcyxcbiAgICAgICAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGR0XG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBPY2VhbnNCZXlvbmRFYXJ0aEFwcCgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFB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
