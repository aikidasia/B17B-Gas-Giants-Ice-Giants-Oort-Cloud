// src/game.ts
import * as THREE3 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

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
var SoundSystem = class {
  audio;
  bgmStarted = false;
  winchOsc = null;
  winchGain = null;
  creakCooldown = 0;
  beepCooldown = 0;
  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "skylight_cave_mapper_muted",
      defaultSfxMinGapMs: 40
    });
  }
  async preload() {
    await this.audio.load({
      ambient: "assets/audio/ambient_cavern.mp3"
    });
  }
  unlock() {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm("ambient", { loop: true, volume: 0.36, fadeMs: 900 });
    }
    this.ensureWinchNode();
  }
  isMuted() {
    return this.audio.isMuted();
  }
  toggleMute() {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlock();
    }
    return muted;
  }
  ensureWinchNode() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || this.winchOsc) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 72;
    filter.type = "lowpass";
    filter.frequency.value = 260;
    gain.gain.value = 1e-4;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    osc.start();
    this.winchOsc = osc;
    this.winchGain = gain;
  }
  updateContinuous(dt, winchDir, tension, playing) {
    const ctx = this.audio.context;
    if (!ctx || ctx.state !== "running" || !this.winchOsc || !this.winchGain) return;
    const now = ctx.currentTime;
    const targetGain = playing && winchDir !== 0 ? 0.075 : 1e-4;
    const targetFreq = winchDir > 0 ? 96 : winchDir < 0 ? 64 : 72;
    this.winchGain.gain.setTargetAtTime(targetGain, now, 0.06);
    this.winchOsc.frequency.setTargetAtTime(targetFreq + tension * 0.45, now, 0.08);
    if (!playing) return;
    this.creakCooldown = Math.max(0, this.creakCooldown - dt);
    this.beepCooldown = Math.max(0, this.beepCooldown - dt);
    if (tension >= 68) {
      const severity = Math.min(1, (tension - 68) / 32);
      if (this.creakCooldown <= 0) {
        this.playMetalCreak(severity);
        this.creakCooldown = 1.15 - severity * 0.55;
      }
      if (this.beepCooldown <= 0) {
        this.playTensionBeep(severity);
        this.beepCooldown = 0.85 - severity * 0.5;
      }
    }
  }
  playMetalCreak(severity) {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    const base = 190 + severity * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.34);
    filter.type = "bandpass";
    filter.frequency.value = 620 + severity * 400;
    filter.Q.value = 6.5;
    gain.gain.setValueAtTime(1e-3, now);
    gain.gain.linearRampToValueAtTime(0.11 + severity * 0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.38);
  }
  playTensionBeep(severity) {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880 + severity * 340, now);
    gain.gain.setValueAtTime(1e-3, now);
    gain.gain.linearRampToValueAtTime(0.09 + severity * 0.06, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.13);
  }
  playLidarPing() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(1180, now);
    osc1.frequency.exponentialRampToValueAtTime(520, now + 0.42);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(1760, now);
    osc2.frequency.exponentialRampToValueAtTime(880, now + 0.32);
    gain.gain.setValueAtTime(1e-3, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.55);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(bus);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.56);
    osc2.stop(now + 0.56);
  }
  playPowerNodeDrop() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const notes = [330, 495, 660];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(1e-3, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.07 + 0.28);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.3);
    });
  }
  playStabilityTick(progress) {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420 + progress * 460, now);
    gain.gain.setValueAtTime(1e-3, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.1);
  }
  playStabilityComplete() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(1e-3, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.06 + 0.55);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.58);
    });
  }
  playImpact() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.28);
  }
  playTetherSnap() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.5);
  }
  playMissionComplete() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(1e-3, now + i * 0.11);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.11 + 0.65);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.7);
    });
  }
  playUiClick() {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.07);
  }
  dispose() {
    try {
      this.winchOsc?.stop();
    } catch {
    }
    this.winchOsc = null;
    this.winchGain = null;
    this.audio.dispose();
  }
};

// src/cavern.ts
import * as THREE from "three";
var CavernWorld = class {
  group = new THREE.Group();
  ledges = [];
  lidarPoints;
  lidarData;
  dustParticles;
  skyMesh;
  config;
  pointGeom;
  pointMat;
  dustGeom;
  dustMat;
  disposables = [];
  constructor(config, basaltTextures) {
    this.config = config;
    this.skyMesh = this.buildSkyDome();
    this.group.add(this.skyMesh);
    this.group.add(this.buildStarfield());
    const rockMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.rockTint),
      map: basaltTextures.map,
      normalMap: basaltTextures.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: basaltTextures.roughnessMap,
      roughness: 0.9,
      metalness: 0.06
    });
    this.disposables.push(rockMat);
    const blockTransforms = [];
    const lidarSamples = [];
    const seedRng = this.createRng(config.id === "moon" ? 1185 : 2049);
    const baseColor = new THREE.Color(config.rockTint);
    const varyColor = (brightness) => {
      const c = baseColor.clone();
      c.multiplyScalar(brightness);
      return c;
    };
    const R = config.shaftRadius;
    const D = config.shaftDepth;
    const cavLen = config.cavernLength;
    const cavW = config.cavernWidth;
    const cavH = config.cavernHeight;
    const rimOuter = 32;
    const tile = 3.6;
    for (let x = -rimOuter; x <= rimOuter; x += tile) {
      for (let z = -rimOuter; z <= rimOuter; z += tile) {
        const dist = Math.hypot(x, z);
        if (dist < R - 0.6) continue;
        const h = dist < R + 4 ? 1.8 + seedRng() * 0.7 : 2.2 + seedRng() * 2.2;
        const yCenter = -h * 0.5 + (dist > R + 6 ? seedRng() * 0.9 : 0);
        blockTransforms.push({
          pos: new THREE.Vector3(x, yCenter, z),
          scale: new THREE.Vector3(tile + 0.15, h, tile + 0.15),
          color: varyColor(0.85 + seedRng() * 0.25)
        });
      }
    }
    blockTransforms.push({
      pos: new THREE.Vector3(0, -0.5, R + 3.5),
      scale: new THREE.Vector3(9.5, 1, 9),
      color: varyColor(1.05)
    });
    const ringSteps = 18;
    const layerH = 3.2;
    for (let y = -1.6; y >= -D + 1.5; y -= layerH) {
      for (let i = 0; i < ringSteps; i++) {
        const ang = i / ringSteps * Math.PI * 2;
        const inCavernOpening = y < -D + cavH + 0.5 && Math.sin(ang) < -0.45 && Math.abs(Math.cos(ang)) < 0.78;
        if (inCavernOpening) continue;
        const radialJitter = (seedRng() - 0.5) * 1.1;
        const wallR = R + 1.3 + radialJitter;
        const bx = Math.cos(ang) * wallR;
        const bz = Math.sin(ang) * wallR;
        const bw = 2.9 + seedRng() * 1;
        const bd = 2.9 + seedRng() * 1;
        blockTransforms.push({
          pos: new THREE.Vector3(bx, y, bz),
          scale: new THREE.Vector3(bw, layerH + 0.25, bd),
          color: varyColor(0.62 + seedRng() * 0.32)
        });
        const inwardX = Math.cos(ang) * (wallR - bw * 0.45);
        const inwardZ = Math.sin(ang) * (wallR - bd * 0.45);
        for (let s = 0; s < 3; s++) {
          lidarSamples.push({
            x: inwardX + (seedRng() - 0.5) * 1.4,
            y: y + (seedRng() - 0.5) * (layerH * 0.85),
            z: inwardZ + (seedRng() - 0.5) * 1.4,
            isRoof: false
          });
        }
      }
    }
    const ledgeCount = config.id === "moon" ? 4 : 6;
    for (let i = 0; i < ledgeCount; i++) {
      const ly = -7 - i / ledgeCount * (D - 15);
      const ang = (i * 2.15 + 0.4) % (Math.PI * 2);
      const lx = Math.cos(ang) * (R - 1.3);
      const lz = Math.sin(ang) * (R - 1.3);
      const sx = 3.2;
      const sy = 1.4;
      const sz = 3.2;
      blockTransforms.push({
        pos: new THREE.Vector3(lx, ly, lz),
        scale: new THREE.Vector3(sx, sy, sz),
        color: varyColor(0.75 + seedRng() * 0.2)
      });
      this.ledges.push({
        minX: lx - sx * 0.5,
        maxX: lx + sx * 0.5,
        minY: ly - sy * 0.5,
        maxY: ly + sy * 0.5,
        minZ: lz - sz * 0.5,
        maxZ: lz + sz * 0.5
      });
      for (let s = 0; s < 6; s++) {
        lidarSamples.push({
          x: lx + (seedRng() - 0.5) * sx,
          y: ly + sy * 0.52,
          z: lz + (seedRng() - 0.5) * sz,
          isRoof: false
        });
      }
    }
    const floorY = -D;
    blockTransforms.push({
      pos: new THREE.Vector3(0, floorY - 1.2, 0),
      scale: new THREE.Vector3(R * 2.6, 2.4, R * 2.6),
      color: varyColor(0.72)
    });
    const zStart = -R + 1;
    const zEnd = -R - cavLen;
    const stepZ = 3.6;
    const halfW = cavW * 0.5;
    for (let z = zStart; z >= zEnd; z -= stepZ) {
      blockTransforms.push({
        pos: new THREE.Vector3(0, floorY - 1.2, z),
        scale: new THREE.Vector3(cavW + 4.5, 2.4, stepZ + 0.2),
        color: varyColor(0.68 + seedRng() * 0.14)
      });
      for (let s = 0; s < 5; s++) {
        lidarSamples.push({
          x: (seedRng() - 0.5) * (cavW - 2),
          y: floorY + 0.08,
          z: z + (seedRng() - 0.5) * stepZ,
          isRoof: false
        });
      }
      for (const side of [-1, 1]) {
        for (let tier = 0; tier < 3; tier++) {
          const inset = tier === 2 ? 1.4 : tier === 1 ? 0.4 : 0;
          const wx = side * (halfW + 1.1 - inset + (seedRng() - 0.5) * 0.7);
          const wy = floorY + 2 + tier * 3.5;
          blockTransforms.push({
            pos: new THREE.Vector3(wx, wy, z),
            scale: new THREE.Vector3(3, 3.8, stepZ + 0.25),
            color: varyColor(0.55 + seedRng() * 0.28)
          });
          for (let s = 0; s < 4; s++) {
            lidarSamples.push({
              x: wx - side * 1.55,
              y: wy + (seedRng() - 0.5) * 3,
              z: z + (seedRng() - 0.5) * stepZ,
              isRoof: false
            });
          }
        }
      }
      for (let archX = -halfW + 1.8; archX <= halfW - 1.8; archX += 3.4) {
        const archLift = Math.cos(archX / halfW * (Math.PI * 0.42)) * 2.1;
        const ry = floorY + cavH + archLift + (seedRng() - 0.5) * 0.5;
        blockTransforms.push({
          pos: new THREE.Vector3(archX, ry, z),
          scale: new THREE.Vector3(3.7, 2.4, stepZ + 0.25),
          color: varyColor(0.52 + seedRng() * 0.24)
        });
        for (let s = 0; s < 4; s++) {
          lidarSamples.push({
            x: archX + (seedRng() - 0.5) * 3.2,
            y: ry - 1.25,
            z: z + (seedRng() - 0.5) * stepZ,
            isRoof: true
          });
        }
      }
    }
    for (let x = -halfW; x <= halfW; x += 3.4) {
      for (let y = floorY + 2; y <= floorY + cavH + 2; y += 3.6) {
        blockTransforms.push({
          pos: new THREE.Vector3(x, y, zEnd - 2.2),
          scale: new THREE.Vector3(3.8, 3.9, 3),
          color: varyColor(0.54 + seedRng() * 0.22)
        });
        lidarSamples.push({
          x: x + (seedRng() - 0.5) * 2.5,
          y: y + (seedRng() - 0.5) * 2.5,
          z: zEnd - 0.65,
          isRoof: false
        });
      }
    }
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const instancedBasalt = new THREE.InstancedMesh(boxGeo, rockMat, blockTransforms.length);
    instancedBasalt.castShadow = true;
    instancedBasalt.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < blockTransforms.length; i++) {
      const b = blockTransforms[i];
      dummy.position.copy(b.pos);
      dummy.scale.copy(b.scale);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      instancedBasalt.setMatrixAt(i, dummy.matrix);
      instancedBasalt.setColorAt(i, b.color);
    }
    instancedBasalt.instanceMatrix.needsUpdate = true;
    if (instancedBasalt.instanceColor) instancedBasalt.instanceColor.needsUpdate = true;
    this.group.add(instancedBasalt);
    this.disposables.push(boxGeo);
    const count = lidarSamples.length;
    const positions = new Float32Array(count * 3);
    const revealed = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const isRoofPoint = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      const p = lidarSamples[i];
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      revealed[i] = 0;
      colors[i * 3] = 0.18;
      colors[i * 3 + 1] = 0.92;
      colors[i * 3 + 2] = 1;
      isRoofPoint[i] = p.isRoof ? 1 : 0;
    }
    this.lidarData = {
      positions,
      revealed,
      colors,
      count,
      revealedCount: 0,
      isRoofPoint
    };
    this.pointGeom = new THREE.BufferGeometry();
    this.pointGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.pointGeom.setAttribute("aRevealed", new THREE.BufferAttribute(revealed, 1));
    this.pointGeom.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    this.pointMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      },
      vertexShader: `
        attribute float aRevealed;
        attribute vec3 aColor;
        varying float vRevealed;
        varying vec3 vColor;
        uniform float uTime;
        uniform float uPixelRatio;
        void main() {
          vRevealed = aRevealed;
          vColor = aColor;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.88 + 0.12 * sin(uTime * 2.4 + position.x * 0.7 + position.y * 0.5);
          gl_PointSize = aRevealed > 0.01 ? clamp((155.0 / max(-mvPos.z, 1.0)) * uPixelRatio * pulse, 2.5, 13.0) : 0.0;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vRevealed;
        varying vec3 vColor;
        void main() {
          if (vRevealed <= 0.01) discard;
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float core = smoothstep(1.0, 0.15, d);
          gl_FragColor = vec4(vColor * 1.45, core * vRevealed * 0.92);
        }
      `
    });
    this.lidarPoints = new THREE.Points(this.pointGeom, this.pointMat);
    this.lidarPoints.frustumCulled = false;
    this.group.add(this.lidarPoints);
    this.disposables.push(this.pointGeom, this.pointMat);
    const dustCount = 260;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const inCavern = i > 110;
      if (inCavern) {
        dustPos[i * 3] = (seedRng() - 0.5) * (cavW - 2);
        dustPos[i * 3 + 1] = floorY + 0.5 + seedRng() * (cavH - 1);
        dustPos[i * 3 + 2] = -R - seedRng() * cavLen;
      } else {
        const a = seedRng() * Math.PI * 2;
        const r = seedRng() * (R - 1.2);
        dustPos[i * 3] = Math.cos(a) * r;
        dustPos[i * 3 + 1] = -seedRng() * D;
        dustPos[i * 3 + 2] = Math.sin(a) * r;
      }
    }
    this.dustGeom = new THREE.BufferGeometry();
    this.dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: config.id === "mars" ? 14260856 : 10405350,
      size: 0.14,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.dustParticles = new THREE.Points(this.dustGeom, this.dustMat);
    this.group.add(this.dustParticles);
    this.disposables.push(this.dustGeom, this.dustMat);
  }
  buildSkyDome() {
    const skyGeo = new THREE.SphereGeometry(160, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color(this.config.skyZenith) },
        uHorizon: { value: new THREE.Color(this.config.skyHorizon) },
        uGround: { value: new THREE.Color(this.config.skyGround) }
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(mat3(modelMatrix) * position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, -1.0, 1.0);
          vec3 col = h >= 0.0
            ? mix(uHorizon, uZenith, pow(max(h, 1e-4), 0.55))
            : mix(uHorizon, uGround, pow(max(-h, 1e-4), 0.45));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    this.disposables.push(skyGeo, skyMat);
    return new THREE.Mesh(skyGeo, skyMat);
  }
  buildStarfield() {
    const count = 320;
    const pos = new Float32Array(count * 3);
    const rng = this.createRng(777);
    for (let i = 0; i < count; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = rng() * Math.PI * 0.44;
      const rad = 135;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      pos[i * 3 + 1] = Math.cos(phi) * rad + 5;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: this.config.id === "moon" ? 14413567 : 16768962,
      size: 0.75,
      transparent: true,
      opacity: this.config.id === "moon" ? 0.85 : 0.45,
      depthWrite: false
    });
    this.disposables.push(geo, mat);
    return new THREE.Points(geo, mat);
  }
  createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  update(time) {
    this.pointMat.uniforms.uTime.value = time;
    this.dustParticles.position.y = Math.sin(time * 0.35) * 0.25;
  }
  /** Reveal LiDAR points within radius of origin; returns number of newly revealed points. */
  revealLidarAround(origin, radius) {
    const { positions, revealed, count } = this.lidarData;
    const r2 = radius * radius;
    let newlyRevealed = 0;
    for (let i = 0; i < count; i++) {
      if (revealed[i] >= 0.99) continue;
      const dx = positions[i * 3] - origin.x;
      const dy = positions[i * 3 + 1] - origin.y;
      const dz = positions[i * 3 + 2] - origin.z;
      if (dx * dx + dy * dy + dz * dz <= r2) {
        revealed[i] = 1;
        newlyRevealed++;
      }
    }
    if (newlyRevealed > 0) {
      this.lidarData.revealedCount += newlyRevealed;
      const attr = this.pointGeom.getAttribute("aRevealed");
      attr.needsUpdate = true;
    }
    return newlyRevealed;
  }
  /** Highlight verified roof points above a stability zone in glowing emerald green. */
  markRoofVerified(zoneX, zoneZ, radius) {
    const { positions, revealed, colors, isRoofPoint, count } = this.lidarData;
    const r2 = (radius + 5.5) * (radius + 5.5);
    let newlyRevealed = 0;
    for (let i = 0; i < count; i++) {
      if (!isRoofPoint[i]) continue;
      const dx = positions[i * 3] - zoneX;
      const dz = positions[i * 3 + 2] - zoneZ;
      if (dx * dx + dz * dz <= r2) {
        if (revealed[i] < 0.99) {
          revealed[i] = 1;
          newlyRevealed++;
        }
        colors[i * 3] = 0.25;
        colors[i * 3 + 1] = 1;
        colors[i * 3 + 2] = 0.62;
      }
    }
    this.lidarData.revealedCount += newlyRevealed;
    this.pointGeom.getAttribute("aRevealed").needsUpdate = true;
    this.pointGeom.getAttribute("aColor").needsUpdate = true;
  }
  getCoveragePercent() {
    if (this.lidarData.count === 0) return 0;
    return Math.min(100, Math.round(this.lidarData.revealedCount / (this.lidarData.count * 0.82) * 100));
  }
  /** Resolve rover position against shaft walls, cavern walls, floor, and basalt ledges. Returns true if snagged/collided. */
  resolveCollision(pos, radius) {
    const R = this.config.shaftRadius - radius - 0.55;
    const D = this.config.shaftDepth;
    const halfW = this.config.cavernWidth * 0.5 - radius - 0.9;
    const cavMinZ = -this.config.shaftRadius - this.config.cavernLength + radius + 1.2;
    let hitWall = false;
    let grounded = false;
    if (pos.y <= -D) {
      pos.y = -D;
      grounded = true;
    }
    if (pos.y > 0.1) {
      pos.y = 0.1;
    }
    const inCavernBand = pos.y <= -D + this.config.cavernHeight - 1.5 && pos.z < -2.2;
    if (inCavernBand) {
      if (pos.x < -halfW) {
        pos.x = -halfW;
        hitWall = true;
      } else if (pos.x > halfW) {
        pos.x = halfW;
        hitWall = true;
      }
      if (pos.z < cavMinZ) {
        pos.z = cavMinZ;
        hitWall = true;
      }
      const maxCavY = -D + this.config.cavernHeight - 1.4;
      if (pos.z < -R && pos.y > maxCavY) {
        pos.y = maxCavY;
        hitWall = true;
      }
    } else {
      const dist = Math.hypot(pos.x, pos.z);
      if (dist > R) {
        const scale = R / dist;
        pos.x *= scale;
        pos.z *= scale;
        hitWall = true;
      }
    }
    for (const ledge of this.ledges) {
      const cx = Math.max(ledge.minX, Math.min(pos.x, ledge.maxX));
      const cy = Math.max(ledge.minY, Math.min(pos.y + 0.55, ledge.maxY));
      const cz = Math.max(ledge.minZ, Math.min(pos.z, ledge.maxZ));
      const dx = pos.x - cx;
      const dy = pos.y + 0.55 - cy;
      const dz = pos.z - cz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < radius * radius) {
        hitWall = true;
        if (pos.y >= ledge.maxY - 0.5) {
          pos.y = ledge.maxY;
          grounded = true;
        } else {
          const pushX = pos.x - (ledge.minX + ledge.maxX) * 0.5;
          const pushZ = pos.z - (ledge.minZ + ledge.maxZ) * 0.5;
          const len = Math.hypot(pushX, pushZ) || 1;
          pos.x += pushX / len * 0.14;
          pos.z += pushZ / len * 0.14;
        }
      }
    }
    return { hitWall, grounded };
  }
  dispose() {
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables = [];
  }
};

// src/missions.ts
var MISSIONS = {
  moon: {
    id: "moon",
    name: "Mare Tranquillitatis",
    siteLabel: "MOON \u2022 MARE TRANQUILLITATIS",
    gravityScale: 0.72,
    shaftDepth: 34,
    shaftRadius: 7.4,
    cavernLength: 32,
    cavernWidth: 16,
    cavernHeight: 11.5,
    targetCoverage: 55,
    startingNodes: 3,
    debrisInterval: 6.5,
    skyZenith: "#050914",
    skyHorizon: "#16243d",
    skyGround: "#0d111a",
    fogColor: "#101d33",
    fogDensity: 0.013,
    rockTint: "#a6b6cc",
    sunColor: "#f0f6ff",
    hemiSky: "#98bde8",
    hemiGround: "#3d4f6b",
    stabilityZones: [
      { id: "moon_arch_1", label: "Entry Arch", x: 0, y: -34, z: -12, radius: 3.4 },
      { id: "moon_vault_2", label: "Deep Lava Vault", x: 2.5, y: -34, z: -25, radius: 3.6 }
    ],
    magneticPockets: [
      { x: -3.2, y: -31.5, z: -17.5, radius: 4.2 }
    ]
  },
  mars: {
    id: "mars",
    name: "Arsia Mons",
    siteLabel: "MARS \u2022 ARSIA MONS",
    gravityScale: 1,
    shaftDepth: 42,
    shaftRadius: 7,
    cavernLength: 40,
    cavernWidth: 16.5,
    cavernHeight: 12,
    targetCoverage: 65,
    startingNodes: 4,
    debrisInterval: 4.8,
    skyZenith: "#381a14",
    skyHorizon: "#bd6949",
    skyGround: "#2e1a15",
    fogColor: "#291714",
    fogDensity: 0.014,
    rockTint: "#cf856b",
    sunColor: "#ffe0c2",
    hemiSky: "#dea082",
    hemiGround: "#54352c",
    stabilityZones: [
      { id: "mars_arch_1", label: "North Tube Arch", x: -2.2, y: -42, z: -12, radius: 3.4 },
      { id: "mars_arch_2", label: "Basalt Bridge", x: 3, y: -42, z: -23, radius: 3.4 },
      { id: "mars_vault_3", label: "Arsia Deep Chamber", x: -1.5, y: -42, z: -34, radius: 3.6 }
    ],
    magneticPockets: [
      { x: 2.8, y: -39.5, z: -16, radius: 4.2 },
      { x: -3.4, y: -39.5, z: -28, radius: 4.5 }
    ]
  }
};
var SCIENCE_CARDS = {
  skylight: {
    id: "skylight",
    category: "Planetary Geology",
    title: "Volcanic Skylight",
    body: "A skylight is a giant natural hole in the roof of an underground lava tube. When ancient molten lava drained away, parts of the cooled rock ceiling collapsed, opening a vertical shaft into a hidden cavern.",
    realWorldFact: "Real Fact: The Mare Tranquillitatis pit on the Moon stays near a steady 17\xB0C (63\xB0F) inside, while the sunny surface swings from +127\xB0C to -173\xB0C!"
  },
  basalt: {
    id: "basalt",
    category: "Volcanic Rock",
    title: "Basalt Lava Tubes",
    body: "Basalt is dark, heavy rock formed when runny volcanic lava cools and hardens. Thick basalt ceilings act like natural stone shields above underground caves.",
    realWorldFact: "Real Fact: Just a few meters of solid basalt roof blocks 100% of dangerous solar radiation and micrometeorites, making lava tubes prime spots for future astronaut habitats."
  },
  lidar: {
    id: "lidar",
    category: "Robotics & Sensing",
    title: "LiDAR Point-Cloud Mapping",
    body: 'LiDAR stands for "Light Detection and Ranging." Your rover and drone fire safe laser pulses at the dark cave walls and time how fast the light bounces back to build a glowing 3D map made of thousands of dots.',
    realWorldFact: "Real Fact: Scientists use LiDAR on Earth to map hidden rainforest ruins and caves, and space engineers test cave-mapping LiDAR drones for future Moon and Mars missions."
  },
  tension: {
    id: "tension",
    category: "Engineering & Physics",
    title: "Tether Tension & Rappelling",
    body: "Your micro-rover hangs from a strong cable anchored to the surface lander. Moving too fast, snagging on jagged ledges, or getting hit by falling rocks pulls hard on the cable\u2014raising Tether Tension.",
    realWorldFact: "Real Fact: Tethered cliff-rappelling rovers (like NASA/JPL concepts) use the cable for both climbing safety and sending power and high-speed data back up to the lander."
  },
  magnetic: {
    id: "magnetic",
    category: "Planetary Physics",
    title: "Magnetic Crustal Pockets",
    body: "Certain ancient volcanic rocks froze magnetic fields inside them billions of years ago. Passing near a strong magnetic pocket can tug on metal gear, cause sensor static, and make your rover use extra battery power.",
    realWorldFact: 'Real Fact: Neither the Moon nor Mars has a global magnetic field like Earth today, but orbiters discovered localized "crustal magnetic anomalies" locked inside ancient rocks!'
  },
  power_node: {
    id: "power_node",
    category: "Mission Logistics",
    title: "Portable Power Nodes",
    body: "Deep inside a skylight, sunlight cannot reach solar panels. Dropping a Portable Power Node leaves a glowing battery relay on the cave floor that recharges your rover and stabilizes your systems nearby.",
    realWorldFact: "Real Fact: Real planetary cave missions plan to drop small relay beacons along the tunnel floor so robots can stay powered and keep radio contact around rocky corners."
  },
  stability: {
    id: "stability",
    category: "Habitat Engineering",
    title: "Roof Stability Verification",
    body: "Before astronauts can ever build an underground base, robots must scan the lava tube ceiling for cracks or weak spots. Hold Scan inside a glowing beacon zone to map the roof arches above you.",
    realWorldFact: "Real Fact: Lower gravity on the Moon (1/6th of Earth) and Mars (3/8ths of Earth) lets natural lava tubes grow much wider than on Earth\u2014big enough to fit entire city blocks!"
  }
};
var TUTORIAL_STEPS = [
  {
    id: "descend",
    label: "Tutorial \u2022 Step 1 of 4",
    desktopText: "Hold SHIFT to lower the rover down into the volcanic skylight shaft (use WASD to steer).",
    touchText: "Hold LOWER on the right to rappel down the skylight shaft (drag left pad to steer)."
  },
  {
    id: "lidar",
    label: "Tutorial \u2022 Step 2 of 4",
    desktopText: "Press E (or click LiDAR Scan) to fire a glowing cyan pulse and map the dark basalt walls!",
    touchText: "Tap LiDAR Scan to fire a glowing cyan pulse and map the dark basalt walls!"
  },
  {
    id: "power_node",
    label: "Tutorial \u2022 Step 3 of 4",
    desktopText: "Watch Tether Tension! Pause if it turns orange. Press F (or Drop Node) to place a Power Node.",
    touchText: "Watch Tether Tension! Pause if it turns orange. Tap Drop Node to place a Power Node."
  },
  {
    id: "stability",
    label: "Tutorial \u2022 Step 4 of 4",
    desktopText: "Drive to a glowing gold Stability Beacon on the cave floor and HOLD E to verify the roof!",
    touchText: "Drive to a glowing gold Stability Beacon on the cave floor and HOLD LiDAR Scan to verify the roof!"
  }
];

// src/hud.ts
var HudController = class {
  cb;
  selectedMission = "moon";
  isCoarse = window.matchMedia("(pointer: coarse)").matches;
  // DOM refs
  hudTop = document.getElementById("hud-top");
  hudBottom = document.getElementById("hud-bottom");
  siteNameEl = document.getElementById("hud-site-name");
  objectiveEl = document.getElementById("hud-objective");
  depthEl = document.getElementById("hud-depth");
  coverageEl = document.getElementById("hud-coverage");
  stabilityEl = document.getElementById("hud-stability");
  tensionValEl = document.getElementById("hud-tension-val");
  tensionBarEl = document.getElementById("hud-tension-bar");
  batteryValEl = document.getElementById("hud-battery-val");
  batteryBarEl = document.getElementById("hud-battery-bar");
  nodesValEl = document.getElementById("hud-nodes-val");
  alertEl = document.getElementById("alert-banner");
  tutorialStrip = document.getElementById("tutorial-strip");
  tutLabelEl = document.getElementById("tut-step-label");
  tutTextEl = document.getElementById("tut-step-text");
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  btnMute = document.getElementById("btn-mute");
  btnGuide = document.getElementById("btn-guide");
  scienceOverlay = document.getElementById("science-overlay");
  scienceTag = document.getElementById("science-tag");
  scienceTitle = document.getElementById("science-title");
  scienceBody = document.getElementById("science-body");
  scienceFact = document.getElementById("science-fact");
  resultOverlay = document.getElementById("result-overlay");
  resultKicker = document.getElementById("result-kicker");
  resultTitle = document.getElementById("result-title");
  resultSummary = document.getElementById("result-summary");
  resCoverage = document.getElementById("res-coverage");
  resStability = document.getElementById("res-stability");
  resScore = document.getElementById("res-score");
  btnResultPrimary = document.getElementById("btn-result-primary");
  touchPad = document.getElementById("touch-pad");
  touchKnob = document.getElementById("touch-knob");
  touchWinch = document.getElementById("touch-winch");
  activeTouchId = null;
  constructor(cb) {
    this.cb = cb;
    this.bindEvents();
  }
  bindEvents() {
    document.querySelectorAll(".mission-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.mission;
        if (!id) return;
        this.setSelectedMission(id);
        this.cb.onSelectMission(id);
      });
    });
    this.btnStart.addEventListener("click", () => {
      if (this.btnStart.disabled) return;
      this.cb.onStartMission(this.selectedMission);
    });
    this.btnMute.addEventListener("click", () => {
      const muted = this.cb.onToggleMute();
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    });
    this.btnGuide.addEventListener("click", () => {
      this.cb.onOpenGuide();
    });
    document.getElementById("btn-science-ok").addEventListener("click", () => {
      this.hideScienceCard();
      this.cb.onCloseScience();
    });
    document.getElementById("btn-tut-skip").addEventListener("click", () => {
      this.tutorialStrip.classList.add("hidden");
      this.cb.onSkipTutorial();
    });
    const btnScan = document.getElementById("btn-scan");
    btnScan.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btnScan.classList.add("active");
      this.cb.onScanPress();
    });
    const endScan = () => {
      btnScan.classList.remove("active");
      this.cb.onScanRelease();
    };
    btnScan.addEventListener("pointerup", endScan);
    btnScan.addEventListener("pointerleave", endScan);
    btnScan.addEventListener("pointercancel", endScan);
    document.getElementById("btn-node").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.cb.onDropNode();
    });
    const bindWinchBtn = (id, dir) => {
      const el = document.getElementById(id);
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        el.classList.add("active");
        this.cb.onWinchInput(dir);
      });
      const stop = () => {
        el.classList.remove("active");
        this.cb.onWinchInput(0);
      };
      el.addEventListener("pointerup", stop);
      el.addEventListener("pointerleave", stop);
      el.addEventListener("pointercancel", stop);
    };
    bindWinchBtn("btn-reel-up", 1);
    bindWinchBtn("btn-reel-down", -1);
    this.touchPad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.activeTouchId = e.pointerId;
      this.touchPad.setPointerCapture(e.pointerId);
      this.updateTouchKnob(e.clientX, e.clientY);
    });
    this.touchPad.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this.activeTouchId) return;
      this.updateTouchKnob(e.clientX, e.clientY);
    });
    const endPad = (e) => {
      if (e.pointerId !== this.activeTouchId) return;
      this.activeTouchId = null;
      this.touchKnob.style.transform = "translate(0px, 0px)";
      this.cb.onTouchMove(0, 0);
    };
    this.touchPad.addEventListener("pointerup", endPad);
    this.touchPad.addEventListener("pointercancel", endPad);
    this.btnResultPrimary.addEventListener("click", () => {
      this.cb.onResultPrimary();
    });
    document.getElementById("btn-result-menu").addEventListener("click", () => {
      this.cb.onResultMenu();
    });
  }
  updateTouchKnob(clientX, clientY) {
    const rect = this.touchPad.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = dx / dist * maxR;
      dy = dy / dist * maxR;
    }
    this.touchKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.cb.onTouchMove(dx / maxR, dy / maxR);
  }
  setReady() {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute("data-gate", "ready");
    this.btnStart.textContent = "Launch Expedition";
  }
  setSelectedMission(id) {
    this.selectedMission = id;
    document.querySelectorAll(".mission-option").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.mission === id);
    });
  }
  showTitle() {
    this.titleOverlay.classList.remove("hidden");
    this.resultOverlay.classList.add("hidden");
    this.scienceOverlay.classList.add("hidden");
    this.hudTop.classList.add("hidden");
    this.hudBottom.classList.add("hidden");
    this.tutorialStrip.classList.add("hidden");
    this.alertEl.classList.remove("visible");
    this.touchPad.classList.remove("active-touch");
    this.touchWinch.classList.remove("active-touch");
  }
  showPlaying(missionId) {
    this.titleOverlay.classList.add("hidden");
    this.resultOverlay.classList.add("hidden");
    this.hudTop.classList.remove("hidden");
    this.hudBottom.classList.remove("hidden");
    this.siteNameEl.textContent = MISSIONS[missionId].siteLabel;
    this.touchPad.classList.add("active-touch");
    this.touchWinch.classList.add("active-touch");
  }
  updateTutorial(stepIndex) {
    if (stepIndex === null || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialStrip.classList.add("hidden");
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutLabelEl.textContent = step.label;
    this.tutTextEl.textContent = this.isCoarse ? step.touchText : step.desktopText;
    this.tutorialStrip.classList.remove("hidden");
  }
  showScienceCard(conceptId) {
    const card = SCIENCE_CARDS[conceptId];
    if (!card) return;
    this.scienceTag.textContent = `Field Guide \u2022 ${card.category}`;
    this.scienceTitle.textContent = card.title;
    this.scienceBody.textContent = card.body;
    this.scienceFact.textContent = card.realWorldFact;
    this.scienceOverlay.classList.remove("hidden");
  }
  hideScienceCard() {
    this.scienceOverlay.classList.add("hidden");
  }
  showResult(opts) {
    this.hudTop.classList.add("hidden");
    this.hudBottom.classList.add("hidden");
    this.tutorialStrip.classList.add("hidden");
    this.touchPad.classList.remove("active-touch");
    this.touchWinch.classList.remove("active-touch");
    if (opts.victory) {
      this.resultKicker.textContent = "Expedition Success";
      this.resultTitle.textContent = `${MISSIONS[opts.mission].name} Mapped!`;
      this.resultSummary.textContent = "Your tethered rover returned safely to the surface lander with a verified 3D LiDAR lava tube map ready for future astronaut habitat planning.";
      this.btnResultPrimary.textContent = opts.mission === "moon" ? "Deploy to Mars (Arsia Mons)" : "Replay Mission";
    } else {
      this.resultKicker.textContent = "Tether Failure";
      this.resultTitle.textContent = "Tether Cable Snapped!";
      this.resultSummary.textContent = opts.reason || "Tether tension reached 100%. Ease off speed around ledges and dodge falling debris to keep the cable safe.";
      this.btnResultPrimary.textContent = "Retry From Checkpoint";
    }
    this.resCoverage.textContent = `${opts.coverage}%`;
    this.resStability.textContent = `${opts.stabilityDone}/${opts.stabilityTotal}`;
    this.resScore.textContent = `${opts.score}`;
    this.resultOverlay.classList.remove("hidden");
  }
  updateHud(state) {
    this.objectiveEl.textContent = state.objective;
    this.depthEl.textContent = `${state.depth.toFixed(1)}m`;
    this.coverageEl.textContent = `${state.coverage}% / ${state.targetCoverage}%`;
    this.coverageEl.classList.toggle("done", state.coverage >= state.targetCoverage);
    this.stabilityEl.textContent = `${state.stabilityDone}/${state.stabilityTotal}`;
    this.stabilityEl.classList.toggle("done", state.stabilityDone >= state.stabilityTotal);
    const t = Math.round(state.tension);
    this.tensionValEl.textContent = `${t}%`;
    this.tensionBarEl.style.width = `${t}%`;
    this.tensionBarEl.className = "meter-fill " + (t >= 70 ? "tension-crit" : t >= 42 ? "tension-warn" : "tension-ok");
    const b = Math.round(state.battery);
    this.batteryValEl.textContent = `${b}%`;
    this.batteryBarEl.style.width = `${b}%`;
    this.batteryBarEl.className = "meter-fill " + (b <= 25 ? "battery-low" : "battery-ok");
    this.nodesValEl.textContent = `${state.nodesLeft}`;
    let alertMsg = "";
    let alertClass = "";
    if (state.tension >= 70) {
      alertMsg = "WARNING: High Tether Tension! Pause or reel slowly to ease cable.";
      alertClass = "danger";
    } else if (state.inStabilityZone) {
      const pct = Math.round(state.stabilityProgress * 100);
      alertMsg = pct > 0 ? `Scanning Roof Stability... ${pct}%` : this.isCoarse ? "HOLD LiDAR Scan to verify lava tube roof stability!" : "HOLD E (or LiDAR Scan) to verify lava tube roof stability!";
      alertClass = "";
    } else if (state.inMagneticPocket) {
      alertMsg = "MAGNETIC POCKET: Sensor interference & increased power drain!";
      alertClass = "mag";
    } else if (state.nearPowerNode) {
      alertMsg = "POWER NODE LINKED: Recharging battery & stabilizing tether";
      alertClass = "";
    } else if (state.battery <= 22) {
      alertMsg = "LOW POWER: Drop a Power Node (F) or return to a placed node!";
      alertClass = "warn";
    } else if (state.readyToReturn) {
      alertMsg = "All cave data collected! Hold SPACE / Reel Up to return to the surface lander.";
      alertClass = "";
    }
    if (alertMsg) {
      this.alertEl.textContent = alertMsg;
      this.alertEl.className = `visible ${alertClass}`;
    } else {
      this.alertEl.classList.remove("visible");
    }
  }
};

// src/shaderWarmup.ts
import * as THREE2 from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE2.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE2.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE2.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE2.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/game.ts
var DEFAULT_SAVE = {
  schemaVersion: 1,
  completedMissions: [],
  highScore: 0,
  seenConcepts: [],
  tutorialCompleted: false
};
var ALL_CONCEPTS = [
  "skylight",
  "lidar",
  "basalt",
  "tension",
  "power_node",
  "magnetic",
  "stability"
];
var SkylightGame = class {
  canvas;
  renderer;
  scene;
  camera;
  composer;
  bloomPass;
  timer = new THREE3.Timer();
  rafId = 0;
  sound = new SoundSystem();
  hud;
  save = structuredClone(DEFAULT_SAVE);
  unsubscribeAutoSave = null;
  // Lights (kept constant in scene graph)
  hemiLight;
  dirLight;
  roverLight;
  droneLight;
  // Loaded templates
  roverTemplate = null;
  droneTemplate = null;
  landerTemplate = null;
  nodeTemplate = null;
  basaltTextures;
  // Active mission objects
  missionId = "moon";
  config = MISSIONS.moon;
  cavern = null;
  dynamicGroup = new THREE3.Group();
  landerMesh = null;
  landerBeaconPos = new THREE3.Vector3();
  winchAnchorPos = new THREE3.Vector3();
  roverGroup = new THREE3.Group();
  roverPos = new THREE3.Vector3(0, -1.5, 0);
  roverVel = new THREE3.Vector3();
  roverYaw = Math.PI;
  // facing -Z into cavern
  roverLidarHead = null;
  roverWheels = [];
  droneGroup = new THREE3.Group();
  dronePos = new THREE3.Vector3(1.5, -0.5, 0);
  // Tether visual (dynamic segmented 3D tube-like strip using InstancedMesh links)
  tetherLinks;
  tetherMat;
  tetherSegments = 26;
  // Stability scan beam visual
  roofBeamMesh;
  roofBeamMat;
  // Return beacon column from lander
  returnBeaconMesh;
  returnBeaconMat;
  // Pooled effects & hazards
  pulses = [];
  debrisPool = [];
  stabilityZones = [];
  magneticPockets = [];
  powerNodes = [];
  // Gameplay state
  screen = "title";
  paused = false;
  manualPause = false;
  modalPause = false;
  simTime = 0;
  score = 0;
  lives = 3;
  tension = 0;
  battery = 100;
  nodesLeft = 3;
  debrisTimer = 4;
  scanCooldown = 0;
  stabilityTickTimer = 0;
  lastResultVictory = false;
  checkpointPos = new THREE3.Vector3(0, -1.5, 0);
  // Educational state
  tutorialStep = 0;
  guideCursor = 0;
  // Camera orbit
  camYaw = 0;
  camPitch = 0.42;
  camDist = 11.5;
  draggingCam = false;
  dragLastX = 0;
  dragLastY = 0;
  pointerDownX = 0;
  pointerDownY = 0;
  pointerDownTime = 0;
  cameraShake = 0;
  // Input state
  keys = /* @__PURE__ */ new Set();
  touchMove = { x: 0, y: 0 };
  touchWinchDir = 0;
  scanHeld = false;
  gamepadScanPrev = false;
  gamepadNodePrev = false;
  // Temp vectors
  tmpVecA = new THREE3.Vector3();
  tmpVecB = new THREE3.Vector3();
  tmpMat = new THREE3.Matrix4();
  tmpQuat = new THREE3.Quaternion();
  tmpScale = new THREE3.Vector3();
  upVec = new THREE3.Vector3(0, 1, 0);
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE3.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.scene = new THREE3.Scene();
    this.scene.fog = new THREE3.FogExp2(this.config.fogColor, this.config.fogDensity);
    this.scene.add(this.dynamicGroup);
    this.camera = new THREE3.PerspectiveCamera(56, 16 / 9, 0.25, 280);
    this.camera.position.set(0, 8, 16);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE3.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5), 0.3, 0.42, 0.88);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.hemiLight = new THREE3.HemisphereLight(this.config.hemiSky, this.config.hemiGround, 1.85);
    this.scene.add(this.hemiLight);
    this.dirLight = new THREE3.DirectionalLight(this.config.sunColor, 3.2);
    this.dirLight.position.set(16, 42, 18);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 4;
    this.dirLight.shadow.camera.far = 110;
    this.dirLight.shadow.camera.left = -24;
    this.dirLight.shadow.camera.right = 24;
    this.dirLight.shadow.camera.top = 24;
    this.dirLight.shadow.camera.bottom = -24;
    this.dirLight.shadow.bias = -5e-4;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);
    this.roverLight = new THREE3.PointLight(16769717, 68, 30, 1.5);
    this.scene.add(this.roverLight);
    this.droneLight = new THREE3.PointLight(3727615, 32, 20, 1.5);
    this.scene.add(this.droneLight);
    this.hud = new HudController({
      onSelectMission: (id) => {
        this.sound.unlock();
        this.sound.playUiClick();
        if (this.missionId !== id) {
          this.loadMissionScene(id);
        }
      },
      onStartMission: (id) => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.startMission(id);
      },
      onToggleMute: () => this.sound.toggleMute(),
      onOpenGuide: () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.openNextGuideCard();
      },
      onCloseScience: () => {
        this.sound.playUiClick();
        this.modalPause = false;
      },
      onSkipTutorial: () => {
        this.sound.playUiClick();
        this.tutorialStep = null;
        this.save.tutorialCompleted = true;
        void this.persistProgress();
      },
      onScanPress: () => {
        this.sound.unlock();
        this.scanHeld = true;
        this.triggerScan();
      },
      onScanRelease: () => {
        this.scanHeld = false;
      },
      onDropNode: () => {
        this.sound.unlock();
        this.dropPowerNode();
      },
      onWinchInput: (dir) => {
        this.sound.unlock();
        this.touchWinchDir = dir;
      },
      onTouchMove: (x, y) => {
        this.touchMove.x = x;
        this.touchMove.y = y;
      },
      onResultPrimary: () => {
        this.sound.unlock();
        this.sound.playUiClick();
        if (this.lastResultVictory) {
          const nextMission = this.missionId === "moon" ? "mars" : "moon";
          this.hud.setSelectedMission(nextMission);
          this.startMission(nextMission);
        } else {
          this.retryFromCheckpoint();
        }
      },
      onResultMenu: () => {
        this.sound.playUiClick();
        this.screen = "title";
        this.hud.showTitle();
      }
    });
    this.initPersistentEffects();
    this.bindInputs();
    this.handleResize();
  }
  async init() {
    const loaded = await loadState("skylight_save_v1", DEFAULT_SAVE);
    if (loaded && typeof loaded === "object") {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        completedMissions: Array.isArray(loaded.completedMissions) ? loaded.completedMissions : [],
        seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
        highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
        tutorialCompleted: Boolean(loaded.tutorialCompleted)
      };
    }
    this.unsubscribeAutoSave = registerAutoSave(() => ({ skylight_save_v1: this.save }), {
      intervalMs: 12e3
    });
    await Promise.all([this.loadAssets(), this.sound.preload()]);
    this.loadMissionScene("moon");
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: [
        this.basaltTextures.map,
        this.basaltTextures.normalMap,
        this.basaltTextures.roughnessMap
      ]
    });
    this.hud.setReady();
    this.hud.showTitle();
    this.registerWindowHandle();
    this.startLoop();
  }
  async loadAssets() {
    const texLoader = new THREE3.TextureLoader();
    const loadTex = (url, isColor) => new Promise((resolve) => {
      texLoader.load(url, (tex) => {
        tex.wrapS = THREE3.RepeatWrapping;
        tex.wrapT = THREE3.RepeatWrapping;
        tex.repeat.set(1.2, 1.2);
        if (isColor) tex.colorSpace = THREE3.SRGBColorSpace;
        resolve(tex);
      });
    });
    const gltfLoader = new GLTFLoader();
    const loadGlb = (url) => new Promise((resolve) => {
      gltfLoader.load(url, (gltf) => {
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE3.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        resolve(gltf.scene);
      });
    });
    const [map, normalMap, roughnessMap, rover, drone, lander, powerNode] = await Promise.all([
      loadTex("assets/textures/basalt_albedo.png", true),
      loadTex("assets/textures/basalt_normal.png", false),
      loadTex("assets/textures/basalt_roughness.png", false),
      loadGlb("assets/models/rover.glb"),
      loadGlb("assets/models/drone.glb"),
      loadGlb("assets/models/lander.glb"),
      loadGlb("assets/models/power_node.glb")
    ]);
    this.basaltTextures = { map, normalMap, roughnessMap };
    this.roverTemplate = rover;
    this.droneTemplate = drone;
    this.landerTemplate = lander;
    this.nodeTemplate = powerNode;
  }
  initPersistentEffects() {
    const linkGeo = new THREE3.CylinderGeometry(0.055, 0.055, 1, 6);
    this.tetherMat = new THREE3.MeshStandardMaterial({
      color: 7137535,
      emissive: 1476778,
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.7
    });
    this.tetherLinks = new THREE3.InstancedMesh(linkGeo, this.tetherMat, this.tetherSegments);
    this.tetherLinks.frustumCulled = false;
    this.scene.add(this.tetherLinks);
    const pulseGeo = new THREE3.SphereGeometry(1, 24, 16);
    for (let i = 0; i < 3; i++) {
      const mat = new THREE3.MeshBasicMaterial({
        color: 3727615,
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      });
      const mesh = new THREE3.Mesh(pulseGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.pulses.push({
        mesh,
        mat,
        active: false,
        age: 0,
        maxAge: 1.15,
        maxRadius: 18,
        origin: new THREE3.Vector3(),
        lastRevealR: 0
      });
    }
    const beamGeo = new THREE3.CylinderGeometry(0.35, 1.4, 12, 12, 1, true);
    beamGeo.translate(0, 6, 0);
    this.roofBeamMat = new THREE3.MeshBasicMaterial({
      color: 4388251,
      transparent: true,
      opacity: 0.35,
      side: THREE3.DoubleSide,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.roofBeamMesh = new THREE3.Mesh(beamGeo, this.roofBeamMat);
    this.roofBeamMesh.visible = false;
    this.scene.add(this.roofBeamMesh);
    const retGeo = new THREE3.CylinderGeometry(0.8, 1.8, 46, 12, 1, true);
    this.returnBeaconMat = new THREE3.MeshBasicMaterial({
      color: 16762967,
      transparent: true,
      opacity: 0.22,
      side: THREE3.DoubleSide,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.returnBeaconMesh = new THREE3.Mesh(retGeo, this.returnBeaconMat);
    this.returnBeaconMesh.visible = false;
    this.scene.add(this.returnBeaconMesh);
    const rockGeo = new THREE3.DodecahedronGeometry(0.72, 0);
    const rockMat = new THREE3.MeshStandardMaterial({
      color: 6050636,
      roughness: 0.92,
      metalness: 0.05
    });
    const warnBeamGeo = new THREE3.CylinderGeometry(0.18, 0.42, 36, 8, 1, true);
    const warnRingGeo = new THREE3.RingGeometry(0.65, 1.05, 20);
    warnRingGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE3.Mesh(rockGeo, rockMat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      const wbMat = new THREE3.MeshBasicMaterial({
        color: 16752451,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      });
      const warningBeam = new THREE3.Mesh(warnBeamGeo, wbMat);
      warningBeam.visible = false;
      this.scene.add(warningBeam);
      const wrMat = new THREE3.MeshBasicMaterial({
        color: 16734056,
        transparent: true,
        opacity: 0.72,
        side: THREE3.DoubleSide,
        depthWrite: false
      });
      const warningRing = new THREE3.Mesh(warnRingGeo, wrMat);
      warningRing.visible = false;
      this.scene.add(warningRing);
      this.debrisPool.push({
        mesh,
        warningBeam,
        warningRing,
        active: false,
        phase: "telegraph",
        timer: 0,
        x: 0,
        y: 0,
        z: 0,
        vy: 0,
        rotSpeed: new THREE3.Vector3(2.2, 1.7, 2.5)
      });
    }
    this.scene.add(this.roverGroup);
    this.scene.add(this.droneGroup);
  }
  loadMissionScene(id) {
    this.missionId = id;
    this.config = MISSIONS[id];
    if (this.cavern) {
      this.scene.remove(this.cavern.group);
      this.cavern.dispose();
      this.cavern = null;
    }
    while (this.dynamicGroup.children.length > 0) {
      this.dynamicGroup.remove(this.dynamicGroup.children[0]);
    }
    this.stabilityZones = [];
    this.magneticPockets = [];
    this.powerNodes = [];
    const fog = this.scene.fog;
    fog.color.set(this.config.fogColor);
    fog.density = this.config.fogDensity;
    this.hemiLight.color.set(this.config.hemiSky);
    this.hemiLight.groundColor.set(this.config.hemiGround);
    this.dirLight.color.set(this.config.sunColor);
    this.cavern = new CavernWorld(this.config, this.basaltTextures);
    this.scene.add(this.cavern.group);
    if (this.landerTemplate) {
      this.landerMesh = this.landerTemplate.clone(true);
      const rimZ = this.config.shaftRadius + 3.4;
      this.landerMesh.position.set(0, 0, rimZ);
      this.dynamicGroup.add(this.landerMesh);
      this.winchAnchorPos.set(0, 2.15, rimZ - 3.45);
      this.landerBeaconPos.set(0, -this.config.shaftDepth * 0.5, 0);
    }
    if (this.roverGroup.children.length === 0 && this.roverTemplate) {
      const rClone = this.roverTemplate.clone(true);
      this.roverGroup.add(rClone);
      this.roverLidarHead = rClone.getObjectByName("LidarHead") ?? null;
      this.roverWheels = [];
      for (let i = 0; i < 4; i++) {
        const w = rClone.getObjectByName(`Wheel_${i}`);
        if (w) this.roverWheels.push(w);
      }
    }
    if (this.droneGroup.children.length === 0 && this.droneTemplate) {
      this.droneGroup.add(this.droneTemplate.clone(true));
    }
    const pillarGeo = new THREE3.CylinderGeometry(0.45, 0.45, 9.5, 12, 1, true);
    pillarGeo.translate(0, 4.75, 0);
    const ringGeo = new THREE3.RingGeometry(2.3, 2.9, 28);
    ringGeo.rotateX(-Math.PI / 2);
    for (const zc of this.config.stabilityZones) {
      const pillarMat = new THREE3.MeshBasicMaterial({
        color: 16762967,
        transparent: true,
        opacity: 0.34,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      });
      const ringMat = new THREE3.MeshBasicMaterial({
        color: 16762967,
        transparent: true,
        opacity: 0.78,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      });
      const pillarMesh = new THREE3.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(zc.x, zc.y + 0.05, zc.z);
      const ringMesh = new THREE3.Mesh(ringGeo, ringMat);
      ringMesh.position.set(zc.x, zc.y + 0.08, zc.z);
      this.dynamicGroup.add(pillarMesh, ringMesh);
      this.stabilityZones.push({
        id: zc.id,
        label: zc.label,
        pos: new THREE3.Vector3(zc.x, zc.y, zc.z),
        radius: zc.radius,
        verified: false,
        progress: 0,
        pillarMesh,
        ringMesh,
        pillarMat,
        ringMat
      });
    }
    const coreGeo = new THREE3.OctahedronGeometry(0.95, 1);
    const orbRingGeo = new THREE3.TorusGeometry(2.4, 0.08, 8, 28);
    for (const mp of this.config.magneticPockets) {
      const grp = new THREE3.Group();
      grp.position.set(mp.x, mp.y, mp.z);
      const coreMat = new THREE3.MeshStandardMaterial({
        color: 10179040,
        emissive: 11032055,
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.72,
        roughness: 0.2
      });
      const core = new THREE3.Mesh(coreGeo, coreMat);
      grp.add(core);
      const ringMatA = new THREE3.MeshBasicMaterial({
        color: 12616956,
        transparent: true,
        opacity: 0.55,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      });
      const ringMatB = new THREE3.MeshBasicMaterial({
        color: 16758861,
        transparent: true,
        opacity: 0.45,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      });
      const ringA = new THREE3.Mesh(orbRingGeo, ringMatA);
      const ringB = new THREE3.Mesh(orbRingGeo, ringMatB);
      ringB.rotation.x = Math.PI * 0.5;
      grp.add(ringA, ringB);
      this.dynamicGroup.add(grp);
      this.magneticPockets.push({
        pos: new THREE3.Vector3(mp.x, mp.y, mp.z),
        radius: mp.radius,
        group: grp,
        ringA,
        ringB
      });
    }
    this.resetMissionState();
  }
  resetMissionState() {
    this.roverPos.set(0, -1.6, 1.4);
    this.roverVel.set(0, 0, 0);
    this.roverYaw = Math.PI;
    this.checkpointPos.copy(this.roverPos);
    this.dronePos.set(1.6, -0.4, 1.4);
    this.tension = 0;
    this.battery = 100;
    this.score = 0;
    this.lives = 3;
    this.nodesLeft = this.config.startingNodes;
    this.debrisTimer = this.config.debrisInterval;
    this.scanCooldown = 0;
    this.camYaw = 0;
    this.camPitch = 0.42;
    for (const p of this.pulses) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const d of this.debrisPool) {
      d.active = false;
      d.mesh.visible = false;
      d.warningBeam.visible = false;
      d.warningRing.visible = false;
    }
    this.roofBeamMesh.visible = false;
    this.returnBeaconMesh.visible = false;
    this.syncVisualTransforms(0.016);
  }
  startMission(id = this.missionId) {
    this.loadMissionScene(id);
    this.screen = "playing";
    this.paused = false;
    this.modalPause = false;
    this.manualPause = false;
    this.tutorialStep = this.save.tutorialCompleted ? null : 0;
    this.hud.showPlaying(id);
    this.hud.updateTutorial(this.tutorialStep);
    this.hud.updateHud(this.getSnapshot());
    this.cavern?.revealLidarAround(new THREE3.Vector3(0, -4, 0), 8.5);
    this.maybeTriggerScienceCard("skylight");
  }
  retryFromCheckpoint() {
    this.roverPos.copy(this.checkpointPos);
    this.roverVel.set(0, 0, 0);
    this.tension = 12;
    this.battery = Math.max(this.battery, 65);
    this.screen = "playing";
    this.modalPause = false;
    this.hud.showPlaying(this.missionId);
    this.hud.updateTutorial(this.tutorialStep);
    this.hud.updateHud(this.getSnapshot());
  }
  maybeTriggerScienceCard(concept) {
    if (this.save.seenConcepts.includes(concept)) return;
    this.save.seenConcepts.push(concept);
    void this.persistProgress();
    if (this.screen === "playing") {
      this.modalPause = true;
      this.hud.showScienceCard(concept);
    }
  }
  openNextGuideCard() {
    const pool = this.save.seenConcepts.length > 0 ? this.save.seenConcepts : ALL_CONCEPTS;
    const concept = pool[this.guideCursor % pool.length];
    this.guideCursor++;
    this.modalPause = true;
    this.hud.showScienceCard(concept);
  }
  async persistProgress() {
    await saveState("skylight_save_v1", this.save);
  }
  triggerScan() {
    if (this.screen !== "playing" || this.paused || this.modalPause) return;
    if (this.scanCooldown > 0 || this.battery < 3) return;
    const pulse = this.pulses.find((p) => !p.active);
    if (!pulse) return;
    this.scanCooldown = 0.75;
    this.battery = Math.max(0, this.battery - 2.5);
    pulse.active = true;
    pulse.age = 0;
    pulse.lastRevealR = 0;
    pulse.origin.copy(this.roverPos).add(new THREE3.Vector3(0, 0.9, 0));
    pulse.mesh.position.copy(pulse.origin);
    pulse.mesh.scale.setScalar(0.5);
    pulse.mesh.visible = true;
    pulse.mat.opacity = 0.7;
    this.sound.playLidarPing();
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.hud.updateTutorial(this.tutorialStep);
    }
    this.maybeTriggerScienceCard("lidar");
  }
  dropPowerNode() {
    if (this.screen !== "playing" || this.paused || this.modalPause) return;
    if (this.nodesLeft <= 0 || !this.nodeTemplate) return;
    this.nodesLeft--;
    const nodePos = new THREE3.Vector3(this.roverPos.x, this.roverPos.y, this.roverPos.z);
    if (nodePos.y < -this.config.shaftDepth + 2.2) {
      nodePos.y = -this.config.shaftDepth;
    }
    const mesh = this.nodeTemplate.clone(true);
    mesh.position.copy(nodePos);
    this.dynamicGroup.add(mesh);
    const ringGeo = new THREE3.RingGeometry(4.8, 5.2, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE3.MeshBasicMaterial({
      color: 3727615,
      transparent: true,
      opacity: 0.45,
      side: THREE3.DoubleSide,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    const ring = new THREE3.Mesh(ringGeo, ringMat);
    ring.position.set(nodePos.x, nodePos.y + 0.08, nodePos.z);
    this.dynamicGroup.add(ring);
    this.powerNodes.push({ mesh, ring, pos: nodePos });
    this.score += 75;
    this.sound.playPowerNodeDrop();
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.hud.updateTutorial(this.tutorialStep);
    }
    this.maybeTriggerScienceCard("power_node");
  }
  spawnDebris() {
    const slot = this.debrisPool.find((d) => !d.active);
    if (!slot) return;
    const inShaft = Math.hypot(this.roverPos.x, this.roverPos.z) < this.config.shaftRadius;
    let tx = (Math.random() - 0.5) * (this.config.shaftRadius * 1.1);
    let tz = (Math.random() - 0.5) * (this.config.shaftRadius * 1.1);
    if (inShaft && Math.random() < 0.65) {
      tx = this.roverPos.x + (Math.random() - 0.5) * 3.2;
      tz = this.roverPos.z + (Math.random() - 0.5) * 3.2;
    }
    slot.active = true;
    slot.phase = "telegraph";
    slot.timer = 1.6;
    slot.x = tx;
    slot.z = tz;
    slot.y = 1.5;
    slot.vy = 0;
    slot.warningBeam.position.set(tx, -16, tz);
    slot.warningBeam.visible = true;
    slot.warningRing.position.set(tx, Math.max(-this.config.shaftDepth + 0.12, this.roverPos.y + 0.08), tz);
    slot.warningRing.visible = true;
    slot.mesh.visible = false;
  }
  bindInputs() {
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        if (this.screen === "playing") e.preventDefault();
      }
      this.keys.add(e.code);
      if (e.code === "KeyE" && !e.repeat) {
        this.sound.unlock();
        this.scanHeld = true;
        this.triggerScan();
      } else if (e.code === "KeyF" && !e.repeat) {
        this.sound.unlock();
        this.dropPowerNode();
      } else if (e.code === "Enter" && this.modalPause) {
        this.hud.hideScienceCard();
        this.modalPause = false;
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
      if (e.code === "KeyE") {
        this.scanHeld = false;
      }
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      this.sound.unlock();
      if (this.screen !== "playing") return;
      this.draggingCam = true;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
      this.pointerDownTime = performance.now();
    });
    window.addEventListener("pointermove", (e) => {
      if (!this.draggingCam) return;
      const dx = e.clientX - this.dragLastX;
      const dy = e.clientY - this.dragLastY;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.camYaw -= dx * 55e-4;
      this.camPitch = Math.max(0.14, Math.min(1.15, this.camPitch + dy * 45e-4));
    });
    window.addEventListener("pointerup", (e) => {
      if (!this.draggingCam) return;
      this.draggingCam = false;
      const moved = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
      const elapsed = performance.now() - this.pointerDownTime;
      if (moved < 8 && elapsed < 260 && this.screen === "playing" && !this.modalPause) {
        this.triggerScan();
      }
    });
    this.canvas.addEventListener(
      "wheel",
      (e) => {
        this.camDist = Math.max(6.5, Math.min(18, this.camDist + e.deltaY * 8e-3));
      },
      { passive: true }
    );
    window.addEventListener("resize", () => this.handleResize());
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.paused = false;
    });
  }
  pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return { moveX: 0, moveY: 0, winch: 0 };
    const dz = (v) => Math.abs(v) > 0.16 ? v : 0;
    const moveX = dz(pad.axes[0] || 0);
    const moveY = dz(pad.axes[1] || 0);
    const camX = dz(pad.axes[2] || 0);
    if (camX !== 0) this.camYaw -= camX * 0.03;
    let winch = 0;
    if (pad.buttons[5]?.pressed || pad.buttons[0]?.pressed) winch += 1;
    if (pad.buttons[4]?.pressed || pad.buttons[1]?.pressed) winch -= 1;
    const scanBtn = Boolean(pad.buttons[2]?.pressed);
    if (scanBtn && !this.gamepadScanPrev) this.triggerScan();
    if (scanBtn) this.scanHeld = true;
    else if (this.gamepadScanPrev) this.scanHeld = false;
    this.gamepadScanPrev = scanBtn;
    const nodeBtn = Boolean(pad.buttons[3]?.pressed);
    if (nodeBtn && !this.gamepadNodePrev) this.dropPowerNode();
    this.gamepadNodePrev = nodeBtn;
    return { moveX, moveY, winch };
  }
  stepSimulation(dt) {
    this.simTime += dt;
    this.cavern?.update(this.simTime);
    for (const mp of this.magneticPockets) {
      mp.ringA.rotation.y += dt * 1.4;
      mp.ringA.rotation.x += dt * 0.7;
      mp.ringB.rotation.z -= dt * 1.6;
    }
    for (const sz of this.stabilityZones) {
      sz.ringMesh.rotation.z += dt * 0.65;
    }
    if (this.screen !== "playing" || this.paused || this.manualPause || this.modalPause) {
      this.sound.updateContinuous(dt, 0, 0, false);
      this.updateCamera(dt);
      return;
    }
    const gp = this.pollGamepad();
    let inX = this.touchMove.x + gp.moveX;
    let inZ = this.touchMove.y + gp.moveY;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) inX -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) inX += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) inZ -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) inZ += 1;
    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) {
      inX /= inLen;
      inZ /= inLen;
    }
    let winchDir = this.touchWinchDir + gp.winch;
    if (this.keys.has("Space") || this.keys.has("KeyR") || this.keys.has("PageUp")) winchDir += 1;
    if (this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.keys.has("KeyQ") || this.keys.has("PageDown")) {
      winchDir -= 1;
    }
    winchDir = Math.max(-1, Math.min(1, winchDir));
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const worldMoveX = inX * cosY + inZ * sinY;
    const worldMoveZ = -inX * sinY + inZ * cosY;
    const powerFactor = this.battery > 1 ? 1 : 0.35;
    const horizSpeed = 7.4 * powerFactor;
    const winchSpeed = 7.2 * powerFactor;
    const targetVx = worldMoveX * horizSpeed;
    const targetVz = worldMoveZ * horizSpeed;
    const targetVy = winchDir * winchSpeed;
    const accel = 7.5;
    this.roverVel.x += (targetVx - this.roverVel.x) * Math.min(1, accel * dt);
    this.roverVel.z += (targetVz - this.roverVel.z) * Math.min(1, accel * dt);
    this.roverVel.y += (targetVy - this.roverVel.y) * Math.min(1, accel * dt);
    let inMagnetic = false;
    for (const mp of this.magneticPockets) {
      const dist = this.roverPos.distanceTo(mp.pos);
      if (dist < mp.radius) {
        inMagnetic = true;
        const pull = (1 - dist / mp.radius) * 4.2;
        this.tmpVecA.subVectors(mp.pos, this.roverPos).normalize();
        this.roverVel.x += this.tmpVecA.x * pull * dt;
        this.roverVel.z += this.tmpVecA.z * pull * dt;
        this.maybeTriggerScienceCard("magnetic");
      }
    }
    this.roverPos.addScaledVector(this.roverVel, dt);
    const col = this.cavern ? this.cavern.resolveCollision(this.roverPos, 0.95) : { hitWall: false, grounded: false };
    if (Math.hypot(this.roverVel.x, this.roverVel.z) > 0.35) {
      const targetYaw = Math.atan2(-this.roverVel.x, -this.roverVel.z);
      let diff = targetYaw - this.roverYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.roverYaw += diff * Math.min(1, 8 * dt);
    }
    if (this.roverPos.y <= -this.config.shaftDepth + 1.2 && Math.abs(this.roverPos.z) < this.config.shaftRadius + 2) {
      this.checkpointPos.set(0, -this.config.shaftDepth, -2.5);
    } else if (this.roverPos.y <= -this.config.shaftDepth * 0.5 && this.checkpointPos.y > -this.config.shaftDepth * 0.45) {
      this.checkpointPos.set(this.roverPos.x, this.roverPos.y, this.roverPos.z);
    }
    let nearNode = false;
    for (const node of this.powerNodes) {
      if (this.roverPos.distanceTo(node.pos) <= 6.2) {
        nearNode = true;
        break;
      }
    }
    const movingMag = Math.hypot(this.roverVel.x, this.roverVel.y, this.roverVel.z);
    if (nearNode || this.roverPos.y > -2.8) {
      this.battery = Math.min(100, this.battery + 24 * dt);
    } else {
      const drain = (0.85 + movingMag * 0.22 + (inMagnetic ? 3.8 : 0)) * dt;
      this.battery = Math.max(0, this.battery - drain);
      if (this.battery < 45) {
        this.maybeTriggerScienceCard("power_node");
      }
    }
    const speedStress = Math.max(0, movingMag - 5.2) * 3.8;
    const snagStress = col.hitWall && movingMag > 1.2 ? 20 : 0;
    const deepHorizontalDrag = this.roverPos.z < -this.config.shaftRadius - 4 && movingMag > 3.5 ? 4.5 : 0;
    if (speedStress + snagStress + deepHorizontalDrag > 0) {
      this.tension = Math.min(100, this.tension + (speedStress + snagStress + deepHorizontalDrag) * dt);
    } else {
      const coolRate = nearNode ? 22 : movingMag < 1.2 ? 17 : 8.5;
      this.tension = Math.max(0, this.tension - coolRate * dt);
    }
    if (this.tension >= 40) {
      this.maybeTriggerScienceCard("tension");
    }
    if (this.tension >= 100) {
      this.handleTetherSnap();
      return;
    }
    if (-this.roverPos.y >= 5.5) {
      this.maybeTriggerScienceCard("skylight");
    }
    if (this.tutorialStep === 0 && -this.roverPos.y >= 7.5) {
      this.tutorialStep = 1;
      this.hud.updateTutorial(this.tutorialStep);
    }
    this.scanCooldown = Math.max(0, this.scanCooldown - dt);
    for (const p of this.pulses) {
      if (!p.active) continue;
      p.age += dt;
      const t = p.age / p.maxAge;
      if (t >= 1) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const radius = 0.8 + t * p.maxRadius;
      p.mesh.scale.setScalar(radius);
      p.mat.opacity = (1 - t) * 0.65;
      if (radius - p.lastRevealR >= 1.8) {
        p.lastRevealR = radius;
        const gained = this.cavern?.revealLidarAround(p.origin, radius) ?? 0;
        if (gained > 0) {
          this.score += gained * 2;
          if (this.cavern && this.cavern.getCoveragePercent() >= 12) {
            this.maybeTriggerScienceCard("basalt");
          }
        }
      }
    }
    this.debrisTimer -= dt;
    if (this.debrisTimer <= 0) {
      this.debrisTimer = this.config.debrisInterval * (0.8 + Math.random() * 0.4);
      if (-this.roverPos.y > 4 && -this.roverPos.y < this.config.shaftDepth - 1) {
        this.spawnDebris();
      }
    }
    for (const d of this.debrisPool) {
      if (!d.active) continue;
      if (d.phase === "telegraph") {
        d.timer -= dt;
        d.warningRing.scale.setScalar(0.85 + Math.sin(this.simTime * 14) * 0.15);
        if (d.timer <= 0) {
          d.phase = "falling";
          d.mesh.position.set(d.x, d.y, d.z);
          d.mesh.visible = true;
          d.warningBeam.visible = false;
        }
      } else {
        d.vy -= 18 * this.config.gravityScale * dt;
        d.y += d.vy * dt;
        d.mesh.position.set(d.x, d.y, d.z);
        d.mesh.rotation.x += d.rotSpeed.x * dt;
        d.mesh.rotation.y += d.rotSpeed.y * dt;
        if (d.mesh.position.distanceTo(this.roverPos) < 1.55) {
          this.tension = Math.min(100, this.tension + 34);
          this.cameraShake = 0.35;
          this.sound.playImpact();
          d.active = false;
          d.mesh.visible = false;
          d.warningRing.visible = false;
          this.maybeTriggerScienceCard("tension");
          if (this.tension >= 100) {
            this.handleTetherSnap();
            return;
          }
          continue;
        }
        if (d.y <= -this.config.shaftDepth) {
          d.active = false;
          d.mesh.visible = false;
          d.warningRing.visible = false;
        }
      }
    }
    let activeZone = null;
    for (const sz of this.stabilityZones) {
      if (sz.verified) continue;
      const distXZ = Math.hypot(this.roverPos.x - sz.pos.x, this.roverPos.z - sz.pos.z);
      const distY = Math.abs(this.roverPos.y - sz.pos.y);
      if (distXZ <= sz.radius && distY <= 3) {
        activeZone = sz;
        this.maybeTriggerScienceCard("stability");
        break;
      }
    }
    if (activeZone && this.scanHeld) {
      activeZone.progress = Math.min(1, activeZone.progress + dt * 0.48);
      this.roofBeamMesh.visible = true;
      this.roofBeamMesh.position.set(this.roverPos.x, this.roverPos.y + 0.9, this.roverPos.z);
      this.roofBeamMesh.rotation.y += dt * 2.8;
      this.stabilityTickTimer -= dt;
      if (this.stabilityTickTimer <= 0) {
        this.stabilityTickTimer = 0.22;
        this.sound.playStabilityTick(activeZone.progress);
      }
      if (activeZone.progress >= 1) {
        activeZone.verified = true;
        activeZone.pillarMat.color.setHex(4388251);
        activeZone.ringMat.color.setHex(4388251);
        activeZone.pillarMat.opacity = 0.22;
        this.roofBeamMesh.visible = false;
        this.score += 350;
        this.cavern?.markRoofVerified(activeZone.pos.x, activeZone.pos.z, activeZone.radius);
        this.sound.playStabilityComplete();
        if (this.tutorialStep === 3) {
          this.tutorialStep = null;
          this.save.tutorialCompleted = true;
          this.hud.updateTutorial(null);
          void this.persistProgress();
        }
      }
    } else {
      this.roofBeamMesh.visible = false;
      for (const sz of this.stabilityZones) {
        if (!sz.verified && sz !== activeZone) {
          sz.progress = Math.max(0, sz.progress - dt * 0.3);
        }
      }
    }
    const snap = this.getSnapshot();
    this.returnBeaconMesh.visible = snap.readyToReturn;
    if (snap.readyToReturn) {
      this.returnBeaconMesh.position.set(0, -this.config.shaftDepth * 0.5, 0);
      this.returnBeaconMat.opacity = 0.16 + Math.sin(this.simTime * 3.5) * 0.06;
      if (snap.depth <= 2.6) {
        this.handleMissionComplete();
        return;
      }
    }
    this.sound.updateContinuous(dt, winchDir, this.tension, true);
    this.syncVisualTransforms(dt);
    this.updateCamera(dt);
    this.hud.updateHud(this.getSnapshot());
  }
  syncVisualTransforms(dt) {
    this.roverGroup.position.copy(this.roverPos);
    this.roverGroup.rotation.y = this.roverYaw;
    if (this.roverLidarHead) {
      this.roverLidarHead.rotation.y += dt * 1.9;
    }
    const wheelSpin = Math.hypot(this.roverVel.x, this.roverVel.z) * dt * 2.5;
    for (const w of this.roverWheels) {
      w.rotation.x -= wheelSpin;
    }
    this.roverLight.position.set(
      this.roverPos.x - Math.sin(this.roverYaw) * 1.9,
      this.roverPos.y + 0.9,
      this.roverPos.z - Math.cos(this.roverYaw) * 1.9
    );
    const orbitAngle = this.simTime * 1.15;
    const targetDroneX = this.roverPos.x + Math.cos(orbitAngle) * 1.75;
    const targetDroneY = this.roverPos.y + 1.85 + Math.sin(this.simTime * 2.6) * 0.22;
    const targetDroneZ = this.roverPos.z + Math.sin(orbitAngle) * 1.75;
    this.dronePos.lerp(this.tmpVecA.set(targetDroneX, targetDroneY, targetDroneZ), Math.min(1, dt * 4.5));
    this.droneGroup.position.copy(this.dronePos);
    this.droneGroup.rotation.y = -orbitAngle;
    this.droneLight.position.copy(this.dronePos);
    this.dirLight.target.position.copy(this.roverPos);
    const start = this.winchAnchorPos;
    const end = this.tmpVecB.set(this.roverPos.x, this.roverPos.y + 0.65, this.roverPos.z);
    if (this.tension >= 70) {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 18);
      this.tetherMat.color.setRGB(1, 0.22 + pulse * 0.2, 0.28);
      this.tetherMat.emissive.setRGB(0.95, 0.15, 0.2);
      this.tetherMat.emissiveIntensity = 1.6;
    } else if (this.tension >= 42) {
      this.tetherMat.color.setHex(16760397);
      this.tetherMat.emissive.setHex(14251782);
      this.tetherMat.emissiveIntensity = 1.15;
    } else {
      this.tetherMat.color.setHex(7137535);
      this.tetherMat.emissive.setHex(1476778);
      this.tetherMat.emissiveIntensity = 0.85;
    }
    const sagAmount = Math.max(0.05, (1 - this.tension / 100) * 1.4);
    const vibrate = this.tension > 60 ? (this.tension - 60) / 40 * 0.08 : 0;
    let prev = start.clone();
    for (let i = 1; i <= this.tetherSegments; i++) {
      const t = i / this.tetherSegments;
      const cur = new THREE3.Vector3().lerpVectors(start, end, t);
      const sag = Math.sin(t * Math.PI) * sagAmount;
      cur.y -= sag * 0.45;
      cur.z += sag * 0.25;
      if (vibrate > 0) {
        cur.x += Math.sin(this.simTime * 42 + i * 1.3) * vibrate;
      }
      const mid = this.tmpVecA.addVectors(prev, cur).multiplyScalar(0.5);
      const diff = new THREE3.Vector3().subVectors(cur, prev);
      const len = Math.max(0.01, diff.length());
      this.tmpQuat.setFromUnitVectors(this.upVec, diff.normalize());
      this.tmpScale.set(1, len + 0.03, 1);
      this.tmpMat.compose(mid, this.tmpQuat, this.tmpScale);
      this.tetherLinks.setMatrixAt(i - 1, this.tmpMat);
      prev = cur;
    }
    this.tetherLinks.instanceMatrix.needsUpdate = true;
  }
  updateCamera(dt) {
    if (this.screen === "title") {
      const ang = 0.55 + Math.sin(this.simTime * 0.22) * 0.45;
      const camX = Math.sin(ang) * 15.5;
      const camZ = Math.cos(ang) * 15.5 + 3.5;
      this.camera.position.set(camX, 5.2, camZ);
      this.camera.lookAt(0, 0.8, 3.5);
      return;
    }
    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist + 1.8;
    let targetX = this.roverPos.x + Math.sin(this.camYaw) * horiz;
    let targetY = this.roverPos.y + vert;
    let targetZ = this.roverPos.z + Math.cos(this.camYaw) * horiz;
    if (this.roverPos.z < -this.config.shaftRadius + 1) {
      const maxCamY = -this.config.shaftDepth + this.config.cavernHeight - 1.2;
      targetY = Math.min(targetY, maxCamY);
    }
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt);
      targetX += (Math.random() - 0.5) * this.cameraShake * 1.4;
      targetY += (Math.random() - 0.5) * this.cameraShake * 1.4;
    }
    this.camera.position.lerp(this.tmpVecA.set(targetX, targetY, targetZ), Math.min(1, dt * 6.5));
    this.camera.lookAt(this.roverPos.x, this.roverPos.y + 0.9, this.roverPos.z);
  }
  handleTetherSnap() {
    this.lives = Math.max(0, this.lives - 1);
    this.screen = "gameover";
    this.lastResultVictory = false;
    this.sound.playTetherSnap();
    this.sound.updateContinuous(0.016, 0, 0, false);
    const snap = this.getSnapshot();
    this.hud.showResult({
      victory: false,
      mission: this.missionId,
      coverage: snap.coverage,
      stabilityDone: snap.stabilityDone,
      stabilityTotal: snap.stabilityTotal,
      score: this.score
    });
  }
  handleMissionComplete() {
    this.screen = "gameover";
    this.lastResultVictory = true;
    this.score += 500 + Math.round(this.battery * 4);
    this.sound.playMissionComplete();
    this.sound.updateContinuous(0.016, 0, 0, false);
    if (!this.save.completedMissions.includes(this.missionId)) {
      this.save.completedMissions.push(this.missionId);
    }
    this.save.highScore = Math.max(this.save.highScore, this.score);
    void this.persistProgress();
    const snap = this.getSnapshot();
    this.hud.showResult({
      victory: true,
      mission: this.missionId,
      coverage: snap.coverage,
      stabilityDone: snap.stabilityDone,
      stabilityTotal: snap.stabilityTotal,
      score: this.score
    });
  }
  getSnapshot() {
    const coverage = this.cavern?.getCoveragePercent() ?? 0;
    const stabilityDone = this.stabilityZones.filter((z) => z.verified).length;
    const stabilityTotal = this.stabilityZones.length;
    const readyToReturn = coverage >= this.config.targetCoverage && stabilityDone >= stabilityTotal;
    let inStabilityZone = false;
    let stabilityProgress = 0;
    for (const sz of this.stabilityZones) {
      if (sz.verified) continue;
      if (Math.hypot(this.roverPos.x - sz.pos.x, this.roverPos.z - sz.pos.z) <= sz.radius && Math.abs(this.roverPos.y - sz.pos.y) <= 3) {
        inStabilityZone = true;
        stabilityProgress = sz.progress;
        break;
      }
    }
    let inMagneticPocket = false;
    for (const mp of this.magneticPockets) {
      if (this.roverPos.distanceTo(mp.pos) < mp.radius) {
        inMagneticPocket = true;
        break;
      }
    }
    let nearPowerNode = false;
    for (const n of this.powerNodes) {
      if (this.roverPos.distanceTo(n.pos) <= 6.2) {
        nearPowerNode = true;
        break;
      }
    }
    let objective = `Map cave with LiDAR (${coverage}/${this.config.targetCoverage}%) & verify ${stabilityTotal} roof zones`;
    if (readyToReturn) {
      objective = "Reel back up to the surface lander to complete mission!";
    } else if (coverage >= this.config.targetCoverage) {
      objective = `Verify remaining Roof Stability zones (${stabilityDone}/${stabilityTotal})`;
    } else if (stabilityDone >= stabilityTotal) {
      objective = `Increase LiDAR Map Coverage to ${this.config.targetCoverage}% (${coverage}%)`;
    }
    return {
      screen: this.screen,
      mission: this.missionId,
      score: this.score,
      lives: this.lives,
      depth: Math.max(0, -this.roverPos.y),
      tension: this.tension,
      battery: this.battery,
      coverage,
      targetCoverage: this.config.targetCoverage,
      stabilityDone,
      stabilityTotal,
      nodesLeft: this.nodesLeft,
      objective,
      readyToReturn,
      inStabilityZone,
      stabilityProgress,
      inMagneticPocket,
      nearPowerNode,
      paused: this.paused || this.manualPause || this.modalPause,
      player: {
        x: Math.round(this.roverPos.x * 100) / 100,
        y: Math.round(this.roverPos.y * 100) / 100,
        z: Math.round(this.roverPos.z * 100) / 100
      }
    };
  }
  handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.floor(w * 0.5), Math.floor(h * 0.5));
  }
  startLoop() {
    const tick = (now) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(now);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      this.stepSimulation(dt);
      this.composer.render();
    };
    this.rafId = requestAnimationFrame(tick);
  }
  registerWindowHandle() {
    const self = this;
    const handle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(1 / 60);
        }
      },
      pause() {
        self.manualPause = true;
      },
      resume() {
        self.manualPause = false;
        self.modalPause = false;
        self.hud.hideScienceCard();
      },
      startMission(id) {
        self.startMission(id ?? self.missionId);
      },
      triggerScan() {
        self.triggerScan();
      },
      dropPowerNode() {
        self.dropPowerNode();
      },
      teleportToZone(index) {
        const z = self.stabilityZones[index];
        if (!z) return;
        self.roverPos.set(z.pos.x, z.pos.y, z.pos.z);
        self.syncVisualTransforms(0.016);
      },
      teleportToSurface() {
        self.roverPos.set(0, -1.5, 0);
        self.syncVisualTransforms(0.016);
      }
    };
    window.game = handle;
  }
  dispose() {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.cavern?.dispose();
    this.sound.dispose();
    this.renderer.dispose();
  }
};

// src/main.ts
async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Missing #game-canvas element");
  }
  const game = new SkylightGame(canvas);
  await game.init();
}
void bootstrap();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2dhbWUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2F2ZXJuLnRzIiwgIi4uL3NyYy9taXNzaW9ucy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9zaGFkZXJXYXJtdXAudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IEdMVEZMb2FkZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvbG9hZGVycy9HTFRGTG9hZGVyLmpzJztcbmltcG9ydCB7IEVmZmVjdENvbXBvc2VyIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL0VmZmVjdENvbXBvc2VyLmpzJztcbmltcG9ydCB7IFJlbmRlclBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvUmVuZGVyUGFzcy5qcyc7XG5pbXBvcnQgeyBVbnJlYWxCbG9vbVBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvVW5yZWFsQmxvb21QYXNzLmpzJztcbmltcG9ydCB7IE91dHB1dFBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvT3V0cHV0UGFzcy5qcyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG5pbXBvcnQgeyBTb3VuZFN5c3RlbSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ2F2ZXJuV29ybGQgfSBmcm9tICcuL2NhdmVybic7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuL21pc3Npb25zJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuL3NoYWRlcldhcm11cCc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNaXNzaW9uQ29uZmlnLFxuICBNaXNzaW9uSWQsXG4gIFNhdmVQcm9ncmVzcyxcbiAgU2NpZW5jZUNvbmNlcHRJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBGYWxsaW5nRGVicmlzIHtcbiAgbWVzaDogVEhSRUUuTWVzaDtcbiAgd2FybmluZ0JlYW06IFRIUkVFLk1lc2g7XG4gIHdhcm5pbmdSaW5nOiBUSFJFRS5NZXNoO1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIHBoYXNlOiAndGVsZWdyYXBoJyB8ICdmYWxsaW5nJztcbiAgdGltZXI6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHo6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90U3BlZWQ6IFRIUkVFLlZlY3RvcjM7XG59XG5cbmludGVyZmFjZSBMaWRhclB1bHNlIHtcbiAgbWVzaDogVEhSRUUuTWVzaDtcbiAgbWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBvcmlnaW46IFRIUkVFLlZlY3RvcjM7XG4gIGxhc3RSZXZlYWxSOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGFiaWxpdHlab25lUnVudGltZSB7XG4gIGlkOiBzdHJpbmc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHBvczogVEhSRUUuVmVjdG9yMztcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHZlcmlmaWVkOiBib29sZWFuO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBwaWxsYXJNZXNoOiBUSFJFRS5NZXNoO1xuICByaW5nTWVzaDogVEhSRUUuTWVzaDtcbiAgcGlsbGFyTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcmluZ01hdDogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG59XG5cbmludGVyZmFjZSBNYWduZXRpY1BvY2tldFJ1bnRpbWUge1xuICBwb3M6IFRIUkVFLlZlY3RvcjM7XG4gIHJhZGl1czogbnVtYmVyO1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHJpbmdBOiBUSFJFRS5NZXNoO1xuICByaW5nQjogVEhSRUUuTWVzaDtcbn1cblxuaW50ZXJmYWNlIFBsYWNlZFBvd2VyTm9kZSB7XG4gIG1lc2g6IFRIUkVFLk9iamVjdDNEO1xuICByaW5nOiBUSFJFRS5NZXNoO1xuICBwb3M6IFRIUkVFLlZlY3RvcjM7XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIGhpZ2hTY29yZTogMCxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgQUxMX0NPTkNFUFRTOiBTY2llbmNlQ29uY2VwdElkW10gPSBbXG4gICdza3lsaWdodCcsXG4gICdsaWRhcicsXG4gICdiYXNhbHQnLFxuICAndGVuc2lvbicsXG4gICdwb3dlcl9ub2RlJyxcbiAgJ21hZ25ldGljJyxcbiAgJ3N0YWJpbGl0eScsXG5dO1xuXG5leHBvcnQgY2xhc3MgU2t5bGlnaHRHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwcml2YXRlIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHJpdmF0ZSBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICBwcml2YXRlIGNvbXBvc2VyOiBFZmZlY3RDb21wb3NlcjtcbiAgcHJpdmF0ZSBibG9vbVBhc3M6IFVucmVhbEJsb29tUGFzcztcbiAgcHJpdmF0ZSB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kU3lzdGVtKCk7XG4gIHByaXZhdGUgaHVkOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmU6IFNhdmVQcm9ncmVzcyA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExpZ2h0cyAoa2VwdCBjb25zdGFudCBpbiBzY2VuZSBncmFwaClcbiAgcHJpdmF0ZSBoZW1pTGlnaHQ6IFRIUkVFLkhlbWlzcGhlcmVMaWdodDtcbiAgcHJpdmF0ZSBkaXJMaWdodDogVEhSRUUuRGlyZWN0aW9uYWxMaWdodDtcbiAgcHJpdmF0ZSByb3ZlckxpZ2h0OiBUSFJFRS5Qb2ludExpZ2h0O1xuICBwcml2YXRlIGRyb25lTGlnaHQ6IFRIUkVFLlBvaW50TGlnaHQ7XG5cbiAgLy8gTG9hZGVkIHRlbXBsYXRlc1xuICBwcml2YXRlIHJvdmVyVGVtcGxhdGU6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJvbmVUZW1wbGF0ZTogVEhSRUUuR3JvdXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYW5kZXJUZW1wbGF0ZTogVEhSRUUuR3JvdXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2RlVGVtcGxhdGU6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmFzYWx0VGV4dHVyZXMhOiB7IG1hcDogVEhSRUUuVGV4dHVyZTsgbm9ybWFsTWFwOiBUSFJFRS5UZXh0dXJlOyByb3VnaG5lc3NNYXA6IFRIUkVFLlRleHR1cmUgfTtcblxuICAvLyBBY3RpdmUgbWlzc2lvbiBvYmplY3RzXG4gIHByaXZhdGUgbWlzc2lvbklkOiBNaXNzaW9uSWQgPSAnbW9vbic7XG4gIHByaXZhdGUgY29uZmlnOiBNaXNzaW9uQ29uZmlnID0gTUlTU0lPTlMubW9vbjtcbiAgcHJpdmF0ZSBjYXZlcm46IENhdmVybldvcmxkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHluYW1pY0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG5cbiAgcHJpdmF0ZSBsYW5kZXJNZXNoOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhbmRlckJlYWNvblBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gIHByaXZhdGUgd2luY2hBbmNob3JQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuXG4gIHByaXZhdGUgcm92ZXJHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBwcml2YXRlIHJvdmVyUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgLTEuNSwgMCk7XG4gIHByaXZhdGUgcm92ZXJWZWwgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHJvdmVyWWF3ID0gTWF0aC5QSTsgLy8gZmFjaW5nIC1aIGludG8gY2F2ZXJuXG4gIHByaXZhdGUgcm92ZXJMaWRhckhlYWQ6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcm92ZXJXaGVlbHM6IFRIUkVFLk9iamVjdDNEW10gPSBbXTtcblxuICBwcml2YXRlIGRyb25lR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBkcm9uZVBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDEuNSwgLTAuNSwgMCk7XG5cbiAgLy8gVGV0aGVyIHZpc3VhbCAoZHluYW1pYyBzZWdtZW50ZWQgM0QgdHViZS1saWtlIHN0cmlwIHVzaW5nIEluc3RhbmNlZE1lc2ggbGlua3MpXG4gIHByaXZhdGUgdGV0aGVyTGlua3MhOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIHRldGhlck1hdCE6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBwcml2YXRlIHJlYWRvbmx5IHRldGhlclNlZ21lbnRzID0gMjY7XG5cbiAgLy8gU3RhYmlsaXR5IHNjYW4gYmVhbSB2aXN1YWxcbiAgcHJpdmF0ZSByb29mQmVhbU1lc2ghOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIHJvb2ZCZWFtTWF0ITogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG5cbiAgLy8gUmV0dXJuIGJlYWNvbiBjb2x1bW4gZnJvbSBsYW5kZXJcbiAgcHJpdmF0ZSByZXR1cm5CZWFjb25NZXNoITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSByZXR1cm5CZWFjb25NYXQhOiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcblxuICAvLyBQb29sZWQgZWZmZWN0cyAmIGhhemFyZHNcbiAgcHJpdmF0ZSBwdWxzZXM6IExpZGFyUHVsc2VbXSA9IFtdO1xuICBwcml2YXRlIGRlYnJpc1Bvb2w6IEZhbGxpbmdEZWJyaXNbXSA9IFtdO1xuICBwcml2YXRlIHN0YWJpbGl0eVpvbmVzOiBTdGFiaWxpdHlab25lUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgbWFnbmV0aWNQb2NrZXRzOiBNYWduZXRpY1BvY2tldFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIHBvd2VyTm9kZXM6IFBsYWNlZFBvd2VyTm9kZVtdID0gW107XG5cbiAgLy8gR2FtZXBsYXkgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1hbnVhbFBhdXNlID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxQYXVzZSA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgdGVuc2lvbiA9IDA7XG4gIHByaXZhdGUgYmF0dGVyeSA9IDEwMDtcbiAgcHJpdmF0ZSBub2Rlc0xlZnQgPSAzO1xuICBwcml2YXRlIGRlYnJpc1RpbWVyID0gNC4wO1xuICBwcml2YXRlIHNjYW5Db29sZG93biA9IDA7XG4gIHByaXZhdGUgc3RhYmlsaXR5VGlja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmVzdWx0VmljdG9yeSA9IGZhbHNlO1xuICBwcml2YXRlIGNoZWNrcG9pbnRQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAtMS41LCAwKTtcblxuICAvLyBFZHVjYXRpb25hbCBzdGF0ZVxuICBwcml2YXRlIHR1dG9yaWFsU3RlcDogbnVtYmVyIHwgbnVsbCA9IDA7XG4gIHByaXZhdGUgZ3VpZGVDdXJzb3IgPSAwO1xuXG4gIC8vIENhbWVyYSBvcmJpdFxuICBwcml2YXRlIGNhbVlhdyA9IDA7XG4gIHByaXZhdGUgY2FtUGl0Y2ggPSAwLjQyO1xuICBwcml2YXRlIGNhbURpc3QgPSAxMS41O1xuICBwcml2YXRlIGRyYWdnaW5nQ2FtID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0xhc3RYID0gMDtcbiAgcHJpdmF0ZSBkcmFnTGFzdFkgPSAwO1xuICBwcml2YXRlIHBvaW50ZXJEb3duWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlckRvd25ZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blRpbWUgPSAwO1xuICBwcml2YXRlIGNhbWVyYVNoYWtlID0gMDtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB0b3VjaE1vdmUgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSB0b3VjaFdpbmNoRGlyID0gMDtcbiAgcHJpdmF0ZSBzY2FuSGVsZCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRTY2FuUHJldiA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWROb2RlUHJldiA9IGZhbHNlO1xuXG4gIC8vIFRlbXAgdmVjdG9yc1xuICBwcml2YXRlIHRtcFZlY0EgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHRtcFZlY0IgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHRtcE1hdCA9IG5ldyBUSFJFRS5NYXRyaXg0KCk7XG4gIHByaXZhdGUgdG1wUXVhdCA9IG5ldyBUSFJFRS5RdWF0ZXJuaW9uKCk7XG4gIHByaXZhdGUgdG1wU2NhbGUgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHVwVmVjID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMSwgMCk7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuXG4gICAgLy8gUmVuZGVyZXIgc2V0dXBcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoeyBjYW52YXMsIGFudGlhbGlhczogdHJ1ZSwgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDEuNSkpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BZ1hUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjA4O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICAvLyBTY2VuZSAmIEZvZ1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKHRoaXMuY29uZmlnLmZvZ0NvbG9yLCB0aGlzLmNvbmZpZy5mb2dEZW5zaXR5KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmR5bmFtaWNHcm91cCk7XG5cbiAgICAvLyBDYW1lcmFcbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg1NiwgMTYgLyA5LCAwLjI1LCAyODApO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCgwLCA4LCAxNik7XG5cbiAgICAvLyBDb21wb3NlciB3aXRoIGRpc2NpcGxpbmVkIHNlbGVjdGl2ZSBibG9vbVxuICAgIHRoaXMuY29tcG9zZXIgPSBuZXcgRWZmZWN0Q29tcG9zZXIodGhpcy5yZW5kZXJlcik7XG4gICAgdGhpcy5jb21wb3Nlci5hZGRQYXNzKG5ldyBSZW5kZXJQYXNzKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKSk7XG4gICAgdGhpcy5ibG9vbVBhc3MgPSBuZXcgVW5yZWFsQmxvb21QYXNzKG5ldyBUSFJFRS5WZWN0b3IyKHdpbmRvdy5pbm5lcldpZHRoICogMC41LCB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjUpLCAwLjMwLCAwLjQyLCAwLjg4KTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3ModGhpcy5ibG9vbVBhc3MpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhuZXcgT3V0cHV0UGFzcygpKTtcblxuICAgIC8vIENvbnN0YW50IGxpZ2h0IHJpZyAoNCB0b3RhbCBsaWdodHMsIGFsd2F5cyB2aXNpYmxlKVxuICAgIHRoaXMuaGVtaUxpZ2h0ID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCh0aGlzLmNvbmZpZy5oZW1pU2t5LCB0aGlzLmNvbmZpZy5oZW1pR3JvdW5kLCAxLjg1KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmhlbWlMaWdodCk7XG5cbiAgICB0aGlzLmRpckxpZ2h0ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQodGhpcy5jb25maWcuc3VuQ29sb3IsIDMuMik7XG4gICAgdGhpcy5kaXJMaWdodC5wb3NpdGlvbi5zZXQoMTYsIDQyLCAxOCk7XG4gICAgdGhpcy5kaXJMaWdodC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEubmVhciA9IDQ7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmZhciA9IDExMDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEubGVmdCA9IC0yNDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEucmlnaHQgPSAyNDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEudG9wID0gMjQ7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC0yNDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpckxpZ2h0KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpckxpZ2h0LnRhcmdldCk7XG5cbiAgICAvLyBSb3ZlciB3YXJtIGhlYWRsaWdodCBmaWxsXG4gICAgdGhpcy5yb3ZlckxpZ2h0ID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoMHhmZmUyYjUsIDY4LCAzMCwgMS41KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnJvdmVyTGlnaHQpO1xuXG4gICAgLy8gRHJvbmUgZ2xvd2luZyBjeWFuIHNjYW5uZXIgZmlsbFxuICAgIHRoaXMuZHJvbmVMaWdodCA9IG5ldyBUSFJFRS5Qb2ludExpZ2h0KDB4MzhlMGZmLCAzMiwgMjAsIDEuNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kcm9uZUxpZ2h0KTtcblxuICAgIC8vIEhVRCBDb250cm9sbGVyXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblNlbGVjdE1pc3Npb246IChpZCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIGlmICh0aGlzLm1pc3Npb25JZCAhPT0gaWQpIHtcbiAgICAgICAgICB0aGlzLmxvYWRNaXNzaW9uU2NlbmUoaWQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25TdGFydE1pc3Npb246IChpZCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKGlkKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25PcGVuR3VpZGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLm9wZW5OZXh0R3VpZGVDYXJkKCk7XG4gICAgICB9LFxuICAgICAgb25DbG9zZVNjaWVuY2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLm1vZGFsUGF1c2UgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBvblNraXBUdXRvcmlhbDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gbnVsbDtcbiAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgdm9pZCB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgfSxcbiAgICAgIG9uU2NhblByZXNzOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2NhbkhlbGQgPSB0cnVlO1xuICAgICAgICB0aGlzLnRyaWdnZXJTY2FuKCk7XG4gICAgICB9LFxuICAgICAgb25TY2FuUmVsZWFzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjYW5IZWxkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgb25Ecm9wTm9kZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLmRyb3BQb3dlck5vZGUoKTtcbiAgICAgIH0sXG4gICAgICBvbldpbmNoSW5wdXQ6IChkaXIpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgICAgdGhpcy50b3VjaFdpbmNoRGlyID0gZGlyO1xuICAgICAgfSxcbiAgICAgIG9uVG91Y2hNb3ZlOiAoeCwgeSkgPT4ge1xuICAgICAgICB0aGlzLnRvdWNoTW92ZS54ID0geDtcbiAgICAgICAgdGhpcy50b3VjaE1vdmUueSA9IHk7XG4gICAgICB9LFxuICAgICAgb25SZXN1bHRQcmltYXJ5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgICAgaWYgKHRoaXMubGFzdFJlc3VsdFZpY3RvcnkpIHtcbiAgICAgICAgICBjb25zdCBuZXh0TWlzc2lvbjogTWlzc2lvbklkID0gdGhpcy5taXNzaW9uSWQgPT09ICdtb29uJyA/ICdtYXJzJyA6ICdtb29uJztcbiAgICAgICAgICB0aGlzLmh1ZC5zZXRTZWxlY3RlZE1pc3Npb24obmV4dE1pc3Npb24pO1xuICAgICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKG5leHRNaXNzaW9uKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJldHJ5RnJvbUNoZWNrcG9pbnQoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uUmVzdWx0TWVudTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5pbml0UGVyc2lzdGVudEVmZmVjdHMoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBMb2FkIHBlcnNpc3RlbnQgcHJvZ3Jlc3Mgc2FmZWx5XG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVQcm9ncmVzcz4oJ3NreWxpZ2h0X3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgY29tcGxldGVkTWlzc2lvbnM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZE1pc3Npb25zKSA/IGxvYWRlZC5jb21wbGV0ZWRNaXNzaW9ucyA6IFtdLFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0cykgPyBsb2FkZWQuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKGxvYWRlZC50dXRvcmlhbENvbXBsZXRlZCksXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgc2t5bGlnaHRfc2F2ZV92MTogdGhpcy5zYXZlIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICB9KTtcblxuICAgIC8vIExvYWQgdGV4dHVyZXMsIEdMQiBtb2RlbHMsIGFuZCBhbWJpZW50IGF1ZGlvIGluIHBhcmFsbGVsXG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW3RoaXMubG9hZEFzc2V0cygpLCB0aGlzLnNvdW5kLnByZWxvYWQoKV0pO1xuXG4gICAgLy8gQnVpbGQgaW5pdGlhbCBNb29uIG1pc3Npb24gYmFja2Ryb3AgZm9yIGxpdmUgYW5pbWF0ZWQgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5sb2FkTWlzc2lvblNjZW5lKCdtb29uJyk7XG5cbiAgICAvLyBXYXJtIHVwIFdlYkdMMiBzaGFkZXJzIGJlZm9yZSBlbmFibGluZyBTdGFydCBDVEFcbiAgICBhd2FpdCB3YXJtdXBTaGFkZXJzKHtcbiAgICAgIHJlbmRlcmVyOiB0aGlzLnJlbmRlcmVyLFxuICAgICAgc2NlbmU6IHRoaXMuc2NlbmUsXG4gICAgICBjYW1lcmE6IHRoaXMuY2FtZXJhLFxuICAgICAgY29tcG9zZXI6IHRoaXMuY29tcG9zZXIsXG4gICAgICB0ZXh0dXJlczogW1xuICAgICAgICB0aGlzLmJhc2FsdFRleHR1cmVzLm1hcCxcbiAgICAgICAgdGhpcy5iYXNhbHRUZXh0dXJlcy5ub3JtYWxNYXAsXG4gICAgICAgIHRoaXMuYmFzYWx0VGV4dHVyZXMucm91Z2huZXNzTWFwLFxuICAgICAgXSxcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRBc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgICBjb25zdCBsb2FkVGV4ID0gKHVybDogc3RyaW5nLCBpc0NvbG9yOiBib29sZWFuKSA9PlxuICAgICAgbmV3IFByb21pc2U8VEhSRUUuVGV4dHVyZT4oKHJlc29sdmUpID0+IHtcbiAgICAgICAgdGV4TG9hZGVyLmxvYWQodXJsLCAodGV4KSA9PiB7XG4gICAgICAgICAgdGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgICAgICAgdGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgICAgICAgdGV4LnJlcGVhdC5zZXQoMS4yLCAxLjIpO1xuICAgICAgICAgIGlmIChpc0NvbG9yKSB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgICAgICAgIHJlc29sdmUodGV4KTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgIGNvbnN0IGdsdGZMb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IGxvYWRHbGIgPSAodXJsOiBzdHJpbmcpID0+XG4gICAgICBuZXcgUHJvbWlzZTxUSFJFRS5Hcm91cD4oKHJlc29sdmUpID0+IHtcbiAgICAgICAgZ2x0ZkxvYWRlci5sb2FkKHVybCwgKGdsdGYpID0+IHtcbiAgICAgICAgICBnbHRmLnNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgICAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgICAgICAgIG9iai5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgICAgb2JqLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJlc29sdmUoZ2x0Zi5zY2VuZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBbbWFwLCBub3JtYWxNYXAsIHJvdWdobmVzc01hcCwgcm92ZXIsIGRyb25lLCBsYW5kZXIsIHBvd2VyTm9kZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkVGV4KCdhc3NldHMvdGV4dHVyZXMvYmFzYWx0X2FsYmVkby5wbmcnLCB0cnVlKSxcbiAgICAgIGxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9iYXNhbHRfbm9ybWFsLnBuZycsIGZhbHNlKSxcbiAgICAgIGxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9iYXNhbHRfcm91Z2huZXNzLnBuZycsIGZhbHNlKSxcbiAgICAgIGxvYWRHbGIoJ2Fzc2V0cy9tb2RlbHMvcm92ZXIuZ2xiJyksXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL2Ryb25lLmdsYicpLFxuICAgICAgbG9hZEdsYignYXNzZXRzL21vZGVscy9sYW5kZXIuZ2xiJyksXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL3Bvd2VyX25vZGUuZ2xiJyksXG4gICAgXSk7XG5cbiAgICB0aGlzLmJhc2FsdFRleHR1cmVzID0geyBtYXAsIG5vcm1hbE1hcCwgcm91Z2huZXNzTWFwIH07XG4gICAgdGhpcy5yb3ZlclRlbXBsYXRlID0gcm92ZXI7XG4gICAgdGhpcy5kcm9uZVRlbXBsYXRlID0gZHJvbmU7XG4gICAgdGhpcy5sYW5kZXJUZW1wbGF0ZSA9IGxhbmRlcjtcbiAgICB0aGlzLm5vZGVUZW1wbGF0ZSA9IHBvd2VyTm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFBlcnNpc3RlbnRFZmZlY3RzKCk6IHZvaWQge1xuICAgIC8vIDEuIFRldGhlciBjYWJsZSAoaW5zdGFuY2VkIGN5bGluZHJpY2FsIGxpbmtzKVxuICAgIGNvbnN0IGxpbmtHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjA1NSwgMC4wNTUsIDEuMCwgNik7XG4gICAgdGhpcy50ZXRoZXJNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NmNlOGZmLFxuICAgICAgZW1pc3NpdmU6IDB4MTY4OGFhLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuOSxcbiAgICAgIHJvdWdobmVzczogMC4zNSxcbiAgICAgIG1ldGFsbmVzczogMC43LFxuICAgIH0pO1xuICAgIHRoaXMudGV0aGVyTGlua3MgPSBuZXcgVEhSRUUuSW5zdGFuY2VkTWVzaChsaW5rR2VvLCB0aGlzLnRldGhlck1hdCwgdGhpcy50ZXRoZXJTZWdtZW50cyk7XG4gICAgdGhpcy50ZXRoZXJMaW5rcy5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy50ZXRoZXJMaW5rcyk7XG5cbiAgICAvLyAyLiBQb29sZWQgTGlEQVIgcHVsc2Ugc3BoZXJlcyAoMyBjb25jdXJyZW50KVxuICAgIGNvbnN0IHB1bHNlR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDEsIDI0LCAxNik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweDM4ZTBmZixcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuMCxcbiAgICAgICAgd2lyZWZyYW1lOiB0cnVlLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChwdWxzZUdlbywgbWF0KTtcbiAgICAgIG1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2VuZS5hZGQobWVzaCk7XG4gICAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgICAgbWVzaCxcbiAgICAgICAgbWF0LFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIG1heEFnZTogMS4xNSxcbiAgICAgICAgbWF4UmFkaXVzOiAxOCxcbiAgICAgICAgb3JpZ2luOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICBsYXN0UmV2ZWFsUjogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMuIFJvb2YgU3RhYmlsaXR5IHVwd2FyZCBzY2FuIGJlYW1cbiAgICBjb25zdCBiZWFtR2VvID0gbmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC4zNSwgMS40LCAxMiwgMTIsIDEsIHRydWUpO1xuICAgIGJlYW1HZW8udHJhbnNsYXRlKDAsIDYsIDApO1xuICAgIHRoaXMucm9vZkJlYW1NYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NDJmNTliLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjM1LFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgfSk7XG4gICAgdGhpcy5yb29mQmVhbU1lc2ggPSBuZXcgVEhSRUUuTWVzaChiZWFtR2VvLCB0aGlzLnJvb2ZCZWFtTWF0KTtcbiAgICB0aGlzLnJvb2ZCZWFtTWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5yb29mQmVhbU1lc2gpO1xuXG4gICAgLy8gNC4gUmV0dXJuIHRvIExhbmRlciBndWlkYW5jZSBiZWFtXG4gICAgY29uc3QgcmV0R2VvID0gbmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC44LCAxLjgsIDQ2LCAxMiwgMSwgdHJ1ZSk7XG4gICAgdGhpcy5yZXR1cm5CZWFjb25NYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZmZjODU3LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjIyLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgfSk7XG4gICAgdGhpcy5yZXR1cm5CZWFjb25NZXNoID0gbmV3IFRIUkVFLk1lc2gocmV0R2VvLCB0aGlzLnJldHVybkJlYWNvbk1hdCk7XG4gICAgdGhpcy5yZXR1cm5CZWFjb25NZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnJldHVybkJlYWNvbk1lc2gpO1xuXG4gICAgLy8gNS4gRmFsbGluZyBkZWJyaXMgcG9vbCAoNCByb2NrcyB3aXRoIGR1c3QgdGVsZWdyYXBoIGJlYW0gKyB0YXJnZXQgcmluZylcbiAgICBjb25zdCByb2NrR2VvID0gbmV3IFRIUkVFLkRvZGVjYWhlZHJvbkdlb21ldHJ5KDAuNzIsIDApO1xuICAgIGNvbnN0IHJvY2tNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NWM1MzRjLFxuICAgICAgcm91Z2huZXNzOiAwLjkyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgIH0pO1xuICAgIGNvbnN0IHdhcm5CZWFtR2VvID0gbmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC4xOCwgMC40MiwgMzYsIDgsIDEsIHRydWUpO1xuICAgIGNvbnN0IHdhcm5SaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjY1LCAxLjA1LCAyMCk7XG4gICAgd2FyblJpbmdHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChyb2NrR2VvLCByb2NrTWF0KTtcbiAgICAgIG1lc2guY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICBtZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKG1lc2gpO1xuXG4gICAgICBjb25zdCB3Yk1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmOWY0MyxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuMjgsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgd2FybmluZ0JlYW0gPSBuZXcgVEhSRUUuTWVzaCh3YXJuQmVhbUdlbywgd2JNYXQpO1xuICAgICAgd2FybmluZ0JlYW0udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2VuZS5hZGQod2FybmluZ0JlYW0pO1xuXG4gICAgICBjb25zdCB3ck1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmNTc2OCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuNzIsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCB3YXJuaW5nUmluZyA9IG5ldyBUSFJFRS5NZXNoKHdhcm5SaW5nR2VvLCB3ck1hdCk7XG4gICAgICB3YXJuaW5nUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjZW5lLmFkZCh3YXJuaW5nUmluZyk7XG5cbiAgICAgIHRoaXMuZGVicmlzUG9vbC5wdXNoKHtcbiAgICAgICAgbWVzaCxcbiAgICAgICAgd2FybmluZ0JlYW0sXG4gICAgICAgIHdhcm5pbmdSaW5nLFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgICBwaGFzZTogJ3RlbGVncmFwaCcsXG4gICAgICAgIHRpbWVyOiAwLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICB6OiAwLFxuICAgICAgICB2eTogMCxcbiAgICAgICAgcm90U3BlZWQ6IG5ldyBUSFJFRS5WZWN0b3IzKDIuMiwgMS43LCAyLjUpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQWRkIFJvdmVyICYgRHJvbmUgZ3JvdXBzIHRvIHNjZW5lXG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5yb3Zlckdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRyb25lR3JvdXApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWlzc2lvblNjZW5lKGlkOiBNaXNzaW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JZCA9IGlkO1xuICAgIHRoaXMuY29uZmlnID0gTUlTU0lPTlNbaWRdO1xuXG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgY2F2ZXJuICYgZHluYW1pYyBtaXNzaW9uIHByb3BzXG4gICAgaWYgKHRoaXMuY2F2ZXJuKSB7XG4gICAgICB0aGlzLnNjZW5lLnJlbW92ZSh0aGlzLmNhdmVybi5ncm91cCk7XG4gICAgICB0aGlzLmNhdmVybi5kaXNwb3NlKCk7XG4gICAgICB0aGlzLmNhdmVybiA9IG51bGw7XG4gICAgfVxuICAgIHdoaWxlICh0aGlzLmR5bmFtaWNHcm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmR5bmFtaWNHcm91cC5yZW1vdmUodGhpcy5keW5hbWljR3JvdXAuY2hpbGRyZW5bMF0pO1xuICAgIH1cbiAgICB0aGlzLnN0YWJpbGl0eVpvbmVzID0gW107XG4gICAgdGhpcy5tYWduZXRpY1BvY2tldHMgPSBbXTtcbiAgICB0aGlzLnBvd2VyTm9kZXMgPSBbXTtcblxuICAgIC8vIFVwZGF0ZSBsaWdodGluZyAmIGZvZyB0byBtYXRjaCBNb29uIG9yIE1hcnNcbiAgICBjb25zdCBmb2cgPSB0aGlzLnNjZW5lLmZvZyBhcyBUSFJFRS5Gb2dFeHAyO1xuICAgIGZvZy5jb2xvci5zZXQodGhpcy5jb25maWcuZm9nQ29sb3IpO1xuICAgIGZvZy5kZW5zaXR5ID0gdGhpcy5jb25maWcuZm9nRGVuc2l0eTtcbiAgICB0aGlzLmhlbWlMaWdodC5jb2xvci5zZXQodGhpcy5jb25maWcuaGVtaVNreSk7XG4gICAgdGhpcy5oZW1pTGlnaHQuZ3JvdW5kQ29sb3Iuc2V0KHRoaXMuY29uZmlnLmhlbWlHcm91bmQpO1xuICAgIHRoaXMuZGlyTGlnaHQuY29sb3Iuc2V0KHRoaXMuY29uZmlnLnN1bkNvbG9yKTtcblxuICAgIC8vIEJ1aWxkIGJhc2FsdCBza3lsaWdodCBzaGFmdCAmIGxhdmEgdHViZSBjYXZlcm5cbiAgICB0aGlzLmNhdmVybiA9IG5ldyBDYXZlcm5Xb3JsZCh0aGlzLmNvbmZpZywgdGhpcy5iYXNhbHRUZXh0dXJlcyk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5jYXZlcm4uZ3JvdXApO1xuXG4gICAgLy8gUGxhY2UgU3VyZmFjZSBMYW5kZXIgb24gdGhlIHJpbSBlZGdlIHdpdGggd2luY2ggYm9vbSBleHRlbmRpbmcgb3ZlciBzaGFmdFxuICAgIGlmICh0aGlzLmxhbmRlclRlbXBsYXRlKSB7XG4gICAgICB0aGlzLmxhbmRlck1lc2ggPSB0aGlzLmxhbmRlclRlbXBsYXRlLmNsb25lKHRydWUpO1xuICAgICAgY29uc3QgcmltWiA9IHRoaXMuY29uZmlnLnNoYWZ0UmFkaXVzICsgMy40O1xuICAgICAgdGhpcy5sYW5kZXJNZXNoLnBvc2l0aW9uLnNldCgwLCAwLCByaW1aKTtcbiAgICAgIHRoaXMuZHluYW1pY0dyb3VwLmFkZCh0aGlzLmxhbmRlck1lc2gpO1xuICAgICAgdGhpcy53aW5jaEFuY2hvclBvcy5zZXQoMCwgMi4xNSwgcmltWiAtIDMuNDUpO1xuICAgICAgdGhpcy5sYW5kZXJCZWFjb25Qb3Muc2V0KDAsIC10aGlzLmNvbmZpZy5zaGFmdERlcHRoICogMC41LCAwKTtcbiAgICB9XG5cbiAgICAvLyBNb3VudCBSb3ZlciAmIERyb25lIG1lc2hlcyBpZiBub3QgbW91bnRlZCB5ZXRcbiAgICBpZiAodGhpcy5yb3Zlckdyb3VwLmNoaWxkcmVuLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnJvdmVyVGVtcGxhdGUpIHtcbiAgICAgIGNvbnN0IHJDbG9uZSA9IHRoaXMucm92ZXJUZW1wbGF0ZS5jbG9uZSh0cnVlKTtcbiAgICAgIHRoaXMucm92ZXJHcm91cC5hZGQockNsb25lKTtcbiAgICAgIHRoaXMucm92ZXJMaWRhckhlYWQgPSByQ2xvbmUuZ2V0T2JqZWN0QnlOYW1lKCdMaWRhckhlYWQnKSA/PyBudWxsO1xuICAgICAgdGhpcy5yb3ZlcldoZWVscyA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3QgdyA9IHJDbG9uZS5nZXRPYmplY3RCeU5hbWUoYFdoZWVsXyR7aX1gKTtcbiAgICAgICAgaWYgKHcpIHRoaXMucm92ZXJXaGVlbHMucHVzaCh3KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuZHJvbmVHcm91cC5jaGlsZHJlbi5sZW5ndGggPT09IDAgJiYgdGhpcy5kcm9uZVRlbXBsYXRlKSB7XG4gICAgICB0aGlzLmRyb25lR3JvdXAuYWRkKHRoaXMuZHJvbmVUZW1wbGF0ZS5jbG9uZSh0cnVlKSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIFN0YWJpbGl0eSBTY2FuIFpvbmVzIG9uIHRoZSBjYXZlcm4gZmxvb3JcbiAgICBjb25zdCBwaWxsYXJHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjQ1LCAwLjQ1LCA5LjUsIDEyLCAxLCB0cnVlKTtcbiAgICBwaWxsYXJHZW8udHJhbnNsYXRlKDAsIDQuNzUsIDApO1xuICAgIGNvbnN0IHJpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDIuMywgMi45LCAyOCk7XG4gICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG5cbiAgICBmb3IgKGNvbnN0IHpjIG9mIHRoaXMuY29uZmlnLnN0YWJpbGl0eVpvbmVzKSB7XG4gICAgICBjb25zdCBwaWxsYXJNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmM4NTcsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjM0LFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmM4NTcsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjc4LFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHBpbGxhck1lc2ggPSBuZXcgVEhSRUUuTWVzaChwaWxsYXJHZW8sIHBpbGxhck1hdCk7XG4gICAgICBwaWxsYXJNZXNoLnBvc2l0aW9uLnNldCh6Yy54LCB6Yy55ICsgMC4wNSwgemMueik7XG4gICAgICBjb25zdCByaW5nTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgICAgcmluZ01lc2gucG9zaXRpb24uc2V0KHpjLngsIHpjLnkgKyAwLjA4LCB6Yy56KTtcbiAgICAgIHRoaXMuZHluYW1pY0dyb3VwLmFkZChwaWxsYXJNZXNoLCByaW5nTWVzaCk7XG5cbiAgICAgIHRoaXMuc3RhYmlsaXR5Wm9uZXMucHVzaCh7XG4gICAgICAgIGlkOiB6Yy5pZCxcbiAgICAgICAgbGFiZWw6IHpjLmxhYmVsLFxuICAgICAgICBwb3M6IG5ldyBUSFJFRS5WZWN0b3IzKHpjLngsIHpjLnksIHpjLnopLFxuICAgICAgICByYWRpdXM6IHpjLnJhZGl1cyxcbiAgICAgICAgdmVyaWZpZWQ6IGZhbHNlLFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgcGlsbGFyTWVzaCxcbiAgICAgICAgcmluZ01lc2gsXG4gICAgICAgIHBpbGxhck1hdCxcbiAgICAgICAgcmluZ01hdCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBNYWduZXRpYyBQb2NrZXRzIGluIHRoZSBjYXZlcm5cbiAgICBjb25zdCBjb3JlR2VvID0gbmV3IFRIUkVFLk9jdGFoZWRyb25HZW9tZXRyeSgwLjk1LCAxKTtcbiAgICBjb25zdCBvcmJSaW5nR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMi40LCAwLjA4LCA4LCAyOCk7XG4gICAgZm9yIChjb25zdCBtcCBvZiB0aGlzLmNvbmZpZy5tYWduZXRpY1BvY2tldHMpIHtcbiAgICAgIGNvbnN0IGdycCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgZ3JwLnBvc2l0aW9uLnNldChtcC54LCBtcC55LCBtcC56KTtcblxuICAgICAgY29uc3QgY29yZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweDliNTFlMCxcbiAgICAgICAgZW1pc3NpdmU6IDB4YTg1NWY3LFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMS44LFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC43MixcbiAgICAgICAgcm91Z2huZXNzOiAwLjIsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGNvcmUgPSBuZXcgVEhSRUUuTWVzaChjb3JlR2VvLCBjb3JlTWF0KTtcbiAgICAgIGdycC5hZGQoY29yZSk7XG5cbiAgICAgIGNvbnN0IHJpbmdNYXRBID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4YzA4NGZjLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC41NSxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCByaW5nTWF0QiA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmYjg0ZCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuNDUsXG4gICAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcmluZ0EgPSBuZXcgVEhSRUUuTWVzaChvcmJSaW5nR2VvLCByaW5nTWF0QSk7XG4gICAgICBjb25zdCByaW5nQiA9IG5ldyBUSFJFRS5NZXNoKG9yYlJpbmdHZW8sIHJpbmdNYXRCKTtcbiAgICAgIHJpbmdCLnJvdGF0aW9uLnggPSBNYXRoLlBJICogMC41O1xuICAgICAgZ3JwLmFkZChyaW5nQSwgcmluZ0IpO1xuXG4gICAgICB0aGlzLmR5bmFtaWNHcm91cC5hZGQoZ3JwKTtcbiAgICAgIHRoaXMubWFnbmV0aWNQb2NrZXRzLnB1c2goe1xuICAgICAgICBwb3M6IG5ldyBUSFJFRS5WZWN0b3IzKG1wLngsIG1wLnksIG1wLnopLFxuICAgICAgICByYWRpdXM6IG1wLnJhZGl1cyxcbiAgICAgICAgZ3JvdXA6IGdycCxcbiAgICAgICAgcmluZ0EsXG4gICAgICAgIHJpbmdCLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgcm92ZXIgJiBzdGF0ZVxuICAgIHRoaXMucmVzZXRNaXNzaW9uU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRNaXNzaW9uU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yb3ZlclBvcy5zZXQoMCwgLTEuNiwgMS40KTtcbiAgICB0aGlzLnJvdmVyVmVsLnNldCgwLCAwLCAwKTtcbiAgICB0aGlzLnJvdmVyWWF3ID0gTWF0aC5QSTtcbiAgICB0aGlzLmNoZWNrcG9pbnRQb3MuY29weSh0aGlzLnJvdmVyUG9zKTtcblxuICAgIHRoaXMuZHJvbmVQb3Muc2V0KDEuNiwgLTAuNCwgMS40KTtcbiAgICB0aGlzLnRlbnNpb24gPSAwO1xuICAgIHRoaXMuYmF0dGVyeSA9IDEwMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLm5vZGVzTGVmdCA9IHRoaXMuY29uZmlnLnN0YXJ0aW5nTm9kZXM7XG4gICAgdGhpcy5kZWJyaXNUaW1lciA9IHRoaXMuY29uZmlnLmRlYnJpc0ludGVydmFsO1xuICAgIHRoaXMuc2NhbkNvb2xkb3duID0gMDtcbiAgICB0aGlzLmNhbVlhdyA9IDA7XG4gICAgdGhpcy5jYW1QaXRjaCA9IDAuNDI7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wdWxzZXMpIHtcbiAgICAgIHAuYWN0aXZlID0gZmFsc2U7XG4gICAgICBwLm1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXNQb29sKSB7XG4gICAgICBkLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgZC5tZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIGQud2FybmluZ0JlYW0udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgZC53YXJuaW5nUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMucm9vZkJlYW1NZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnJldHVybkJlYWNvbk1lc2gudmlzaWJsZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5zeW5jVmlzdWFsVHJhbnNmb3JtcygwLjAxNik7XG4gIH1cblxuICBzdGFydE1pc3Npb24oaWQ6IE1pc3Npb25JZCA9IHRoaXMubWlzc2lvbklkKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkTWlzc2lvblNjZW5lKGlkKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxQYXVzZSA9IGZhbHNlO1xuICAgIHRoaXMubWFudWFsUGF1c2UgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA/IG51bGwgOiAwO1xuXG4gICAgdGhpcy5odWQuc2hvd1BsYXlpbmcoaWQpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5nZXRTbmFwc2hvdCgpKTtcblxuICAgIC8vIEluaXRpYWwgd2VsY29tZSBzY2FuIHJldmVhbCByaWdodCBhcm91bmQgdGhlIHNreWxpZ2h0IG9wZW5pbmcgc28gc2NlbmUgZ2xvd3MgbmljZWx5XG4gICAgdGhpcy5jYXZlcm4/LnJldmVhbExpZGFyQXJvdW5kKG5ldyBUSFJFRS5WZWN0b3IzKDAsIC00LCAwKSwgOC41KTtcbiAgICB0aGlzLm1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKCdza3lsaWdodCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXRyeUZyb21DaGVja3BvaW50KCk6IHZvaWQge1xuICAgIHRoaXMucm92ZXJQb3MuY29weSh0aGlzLmNoZWNrcG9pbnRQb3MpO1xuICAgIHRoaXMucm92ZXJWZWwuc2V0KDAsIDAsIDApO1xuICAgIHRoaXMudGVuc2lvbiA9IDEyO1xuICAgIHRoaXMuYmF0dGVyeSA9IE1hdGgubWF4KHRoaXMuYmF0dGVyeSwgNjUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubW9kYWxQYXVzZSA9IGZhbHNlO1xuICAgIHRoaXMuaHVkLnNob3dQbGF5aW5nKHRoaXMubWlzc2lvbklkKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gICAgdGhpcy5odWQudXBkYXRlSHVkKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIG1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKGNvbmNlcHQ6IFNjaWVuY2VDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0KSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0KTtcbiAgICB2b2lkIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubW9kYWxQYXVzZSA9IHRydWU7XG4gICAgICB0aGlzLmh1ZC5zaG93U2NpZW5jZUNhcmQoY29uY2VwdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTmV4dEd1aWRlQ2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwb29sID0gdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5sZW5ndGggPiAwID8gdGhpcy5zYXZlLnNlZW5Db25jZXB0cyA6IEFMTF9DT05DRVBUUztcbiAgICBjb25zdCBjb25jZXB0ID0gcG9vbFt0aGlzLmd1aWRlQ3Vyc29yICUgcG9vbC5sZW5ndGhdO1xuICAgIHRoaXMuZ3VpZGVDdXJzb3IrKztcbiAgICB0aGlzLm1vZGFsUGF1c2UgPSB0cnVlO1xuICAgIHRoaXMuaHVkLnNob3dTY2llbmNlQ2FyZChjb25jZXB0KTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcGVyc2lzdFByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHNhdmVTdGF0ZSgnc2t5bGlnaHRfc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gIH1cblxuICB0cmlnZ2VyU2NhbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLm1vZGFsUGF1c2UpIHJldHVybjtcbiAgICBpZiAodGhpcy5zY2FuQ29vbGRvd24gPiAwIHx8IHRoaXMuYmF0dGVyeSA8IDMpIHJldHVybjtcblxuICAgIGNvbnN0IHB1bHNlID0gdGhpcy5wdWxzZXMuZmluZCgocCkgPT4gIXAuYWN0aXZlKTtcbiAgICBpZiAoIXB1bHNlKSByZXR1cm47XG5cbiAgICB0aGlzLnNjYW5Db29sZG93biA9IDAuNzU7XG4gICAgdGhpcy5iYXR0ZXJ5ID0gTWF0aC5tYXgoMCwgdGhpcy5iYXR0ZXJ5IC0gMi41KTtcbiAgICBwdWxzZS5hY3RpdmUgPSB0cnVlO1xuICAgIHB1bHNlLmFnZSA9IDA7XG4gICAgcHVsc2UubGFzdFJldmVhbFIgPSAwO1xuICAgIHB1bHNlLm9yaWdpbi5jb3B5KHRoaXMucm92ZXJQb3MpLmFkZChuZXcgVEhSRUUuVmVjdG9yMygwLCAwLjksIDApKTtcbiAgICBwdWxzZS5tZXNoLnBvc2l0aW9uLmNvcHkocHVsc2Uub3JpZ2luKTtcbiAgICBwdWxzZS5tZXNoLnNjYWxlLnNldFNjYWxhcigwLjUpO1xuICAgIHB1bHNlLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgcHVsc2UubWF0Lm9wYWNpdHkgPSAwLjc7XG5cbiAgICB0aGlzLnNvdW5kLnBsYXlMaWRhclBpbmcoKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5odWQudXBkYXRlVHV0b3JpYWwodGhpcy50dXRvcmlhbFN0ZXApO1xuICAgIH1cbiAgICB0aGlzLm1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKCdsaWRhcicpO1xuICB9XG5cbiAgZHJvcFBvd2VyTm9kZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLm1vZGFsUGF1c2UpIHJldHVybjtcbiAgICBpZiAodGhpcy5ub2Rlc0xlZnQgPD0gMCB8fCAhdGhpcy5ub2RlVGVtcGxhdGUpIHJldHVybjtcblxuICAgIHRoaXMubm9kZXNMZWZ0LS07XG4gICAgY29uc3Qgbm9kZVBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKHRoaXMucm92ZXJQb3MueCwgdGhpcy5yb3ZlclBvcy55LCB0aGlzLnJvdmVyUG9zLnopO1xuICAgIC8vIFNuYXAgZG93biB0byBjYXZlcm4gZmxvb3IgaWYgY2xvc2UgdG8gZmxvb3JcbiAgICBpZiAobm9kZVBvcy55IDwgLXRoaXMuY29uZmlnLnNoYWZ0RGVwdGggKyAyLjIpIHtcbiAgICAgIG5vZGVQb3MueSA9IC10aGlzLmNvbmZpZy5zaGFmdERlcHRoO1xuICAgIH1cblxuICAgIGNvbnN0IG1lc2ggPSB0aGlzLm5vZGVUZW1wbGF0ZS5jbG9uZSh0cnVlKTtcbiAgICBtZXNoLnBvc2l0aW9uLmNvcHkobm9kZVBvcyk7XG4gICAgdGhpcy5keW5hbWljR3JvdXAuYWRkKG1lc2gpO1xuXG4gICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoNC44LCA1LjIsIDMyKTtcbiAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCByaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDM4ZTBmZixcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC40NSxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgIH0pO1xuICAgIGNvbnN0IHJpbmcgPSBuZXcgVEhSRUUuTWVzaChyaW5nR2VvLCByaW5nTWF0KTtcbiAgICByaW5nLnBvc2l0aW9uLnNldChub2RlUG9zLngsIG5vZGVQb3MueSArIDAuMDgsIG5vZGVQb3Mueik7XG4gICAgdGhpcy5keW5hbWljR3JvdXAuYWRkKHJpbmcpO1xuXG4gICAgdGhpcy5wb3dlck5vZGVzLnB1c2goeyBtZXNoLCByaW5nLCBwb3M6IG5vZGVQb3MgfSk7XG4gICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICB0aGlzLnNvdW5kLnBsYXlQb3dlck5vZGVEcm9wKCk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gICAgdGhpcy5tYXliZVRyaWdnZXJTY2llbmNlQ2FyZCgncG93ZXJfbm9kZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRlYnJpcygpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5kZWJyaXNQb29sLmZpbmQoKGQpID0+ICFkLmFjdGl2ZSk7XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG5cbiAgICAvLyBBaW0gcm91Z2hseSBuZWFyIHJvdmVyIGlmIHJvdmVyIGlzIGluc2lkZSBzaGFmdCwgb3RoZXJ3aXNlIHJhbmRvbSBpbnNpZGUgc2hhZnRcbiAgICBjb25zdCBpblNoYWZ0ID0gTWF0aC5oeXBvdCh0aGlzLnJvdmVyUG9zLngsIHRoaXMucm92ZXJQb3MueikgPCB0aGlzLmNvbmZpZy5zaGFmdFJhZGl1cztcbiAgICBsZXQgdHggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAodGhpcy5jb25maWcuc2hhZnRSYWRpdXMgKiAxLjEpO1xuICAgIGxldCB0eiA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqICh0aGlzLmNvbmZpZy5zaGFmdFJhZGl1cyAqIDEuMSk7XG4gICAgaWYgKGluU2hhZnQgJiYgTWF0aC5yYW5kb20oKSA8IDAuNjUpIHtcbiAgICAgIHR4ID0gdGhpcy5yb3ZlclBvcy54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMy4yO1xuICAgICAgdHogPSB0aGlzLnJvdmVyUG9zLnogKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzLjI7XG4gICAgfVxuXG4gICAgc2xvdC5hY3RpdmUgPSB0cnVlO1xuICAgIHNsb3QucGhhc2UgPSAndGVsZWdyYXBoJztcbiAgICBzbG90LnRpbWVyID0gMS42O1xuICAgIHNsb3QueCA9IHR4O1xuICAgIHNsb3QueiA9IHR6O1xuICAgIHNsb3QueSA9IDEuNTtcbiAgICBzbG90LnZ5ID0gMDtcblxuICAgIHNsb3Qud2FybmluZ0JlYW0ucG9zaXRpb24uc2V0KHR4LCAtMTYsIHR6KTtcbiAgICBzbG90Lndhcm5pbmdCZWFtLnZpc2libGUgPSB0cnVlO1xuICAgIHNsb3Qud2FybmluZ1JpbmcucG9zaXRpb24uc2V0KHR4LCBNYXRoLm1heCgtdGhpcy5jb25maWcuc2hhZnREZXB0aCArIDAuMTIsIHRoaXMucm92ZXJQb3MueSArIDAuMDgpLCB0eik7XG4gICAgc2xvdC53YXJuaW5nUmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICBzbG90Lm1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChbJ0Fycm93VXAnLCAnQXJyb3dEb3duJywgJ0Fycm93TGVmdCcsICdBcnJvd1JpZ2h0JywgJ1NwYWNlJ10uaW5jbHVkZXMoZS5jb2RlKSkge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5rZXlzLmFkZChlLmNvZGUpO1xuXG4gICAgICBpZiAoZS5jb2RlID09PSAnS2V5RScgJiYgIWUucmVwZWF0KSB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2NhbkhlbGQgPSB0cnVlO1xuICAgICAgICB0aGlzLnRyaWdnZXJTY2FuKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUYnICYmICFlLnJlcGVhdCkge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLmRyb3BQb3dlck5vZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIHRoaXMubW9kYWxQYXVzZSkge1xuICAgICAgICB0aGlzLmh1ZC5oaWRlU2NpZW5jZUNhcmQoKTtcbiAgICAgICAgdGhpcy5tb2RhbFBhdXNlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzLmRlbGV0ZShlLmNvZGUpO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleUUnKSB7XG4gICAgICAgIHRoaXMuc2NhbkhlbGQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFBvaW50ZXIgZHJhZyBmb3IgY2FtZXJhIG9yYml0ICsgcXVpY2sgY2xpY2sgdG8gdHJpZ2dlciBMaURBUiBzY2FuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nQ2FtID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0xhc3RYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5kcmFnTGFzdFkgPSBlLmNsaWVudFk7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duWCA9IGUuY2xpZW50WDtcbiAgICAgIHRoaXMucG9pbnRlckRvd25ZID0gZS5jbGllbnRZO1xuICAgICAgdGhpcy5wb2ludGVyRG93blRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDYW0pIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnTGFzdFg7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ0xhc3RZO1xuICAgICAgdGhpcy5kcmFnTGFzdFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdMYXN0WSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMuY2FtWWF3IC09IGR4ICogMC4wMDU1O1xuICAgICAgdGhpcy5jYW1QaXRjaCA9IE1hdGgubWF4KDAuMTQsIE1hdGgubWluKDEuMTUsIHRoaXMuY2FtUGl0Y2ggKyBkeSAqIDAuMDA0NSkpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDYW0pIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ2dpbmdDYW0gPSBmYWxzZTtcbiAgICAgIGNvbnN0IG1vdmVkID0gTWF0aC5oeXBvdChlLmNsaWVudFggLSB0aGlzLnBvaW50ZXJEb3duWCwgZS5jbGllbnRZIC0gdGhpcy5wb2ludGVyRG93blkpO1xuICAgICAgY29uc3QgZWxhcHNlZCA9IHBlcmZvcm1hbmNlLm5vdygpIC0gdGhpcy5wb2ludGVyRG93blRpbWU7XG4gICAgICBpZiAobW92ZWQgPCA4ICYmIGVsYXBzZWQgPCAyNjAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5tb2RhbFBhdXNlKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNjYW4oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAnd2hlZWwnLFxuICAgICAgKGUpID0+IHtcbiAgICAgICAgdGhpcy5jYW1EaXN0ID0gTWF0aC5tYXgoNi41LCBNYXRoLm1pbigxOCwgdGhpcy5jYW1EaXN0ICsgZS5kZWx0YVkgKiAwLjAwOCkpO1xuICAgICAgfSxcbiAgICAgIHsgcGFzc2l2ZTogdHJ1ZSB9XG4gICAgKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHsgbW92ZVg6IG51bWJlcjsgbW92ZVk6IG51bWJlcjsgd2luY2g6IG51bWJlciB9IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm4geyBtb3ZlWDogMCwgbW92ZVk6IDAsIHdpbmNoOiAwIH07XG5cbiAgICBjb25zdCBkeiA9ICh2OiBudW1iZXIpID0+IChNYXRoLmFicyh2KSA+IDAuMTYgPyB2IDogMCk7XG4gICAgY29uc3QgbW92ZVggPSBkeihwYWQuYXhlc1swXSB8fCAwKTtcbiAgICBjb25zdCBtb3ZlWSA9IGR6KHBhZC5heGVzWzFdIHx8IDApO1xuICAgIGNvbnN0IGNhbVggPSBkeihwYWQuYXhlc1syXSB8fCAwKTtcbiAgICBpZiAoY2FtWCAhPT0gMCkgdGhpcy5jYW1ZYXcgLT0gY2FtWCAqIDAuMDM7XG5cbiAgICBsZXQgd2luY2ggPSAwO1xuICAgIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgd2luY2ggKz0gMTsgLy8gUkIgb3IgQSAtPiBSZWVsIHVwXG4gICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB3aW5jaCAtPSAxOyAvLyBMQiBvciBCIC0+IExvd2VyXG5cbiAgICBjb25zdCBzY2FuQnRuID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7IC8vIFhcbiAgICBpZiAoc2NhbkJ0biAmJiAhdGhpcy5nYW1lcGFkU2NhblByZXYpIHRoaXMudHJpZ2dlclNjYW4oKTtcbiAgICBpZiAoc2NhbkJ0bikgdGhpcy5zY2FuSGVsZCA9IHRydWU7XG4gICAgZWxzZSBpZiAodGhpcy5nYW1lcGFkU2NhblByZXYpIHRoaXMuc2NhbkhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLmdhbWVwYWRTY2FuUHJldiA9IHNjYW5CdG47XG5cbiAgICBjb25zdCBub2RlQnRuID0gQm9vbGVhbihwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCk7IC8vIFlcbiAgICBpZiAobm9kZUJ0biAmJiAhdGhpcy5nYW1lcGFkTm9kZVByZXYpIHRoaXMuZHJvcFBvd2VyTm9kZSgpO1xuICAgIHRoaXMuZ2FtZXBhZE5vZGVQcmV2ID0gbm9kZUJ0bjtcblxuICAgIHJldHVybiB7IG1vdmVYLCBtb3ZlWSwgd2luY2ggfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICB0aGlzLmNhdmVybj8udXBkYXRlKHRoaXMuc2ltVGltZSk7XG5cbiAgICAvLyBBbmltYXRlIG1hZ25ldGljIHBvY2tldHMgJiBzdGFiaWxpdHkgYmVhY29ucyBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIGZvciAoY29uc3QgbXAgb2YgdGhpcy5tYWduZXRpY1BvY2tldHMpIHtcbiAgICAgIG1wLnJpbmdBLnJvdGF0aW9uLnkgKz0gZHQgKiAxLjQ7XG4gICAgICBtcC5yaW5nQS5yb3RhdGlvbi54ICs9IGR0ICogMC43O1xuICAgICAgbXAucmluZ0Iucm90YXRpb24ueiAtPSBkdCAqIDEuNjtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzeiBvZiB0aGlzLnN0YWJpbGl0eVpvbmVzKSB7XG4gICAgICBzei5yaW5nTWVzaC5yb3RhdGlvbi56ICs9IGR0ICogMC42NTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLm1hbnVhbFBhdXNlIHx8IHRoaXMubW9kYWxQYXVzZSkge1xuICAgICAgdGhpcy5zb3VuZC51cGRhdGVDb250aW51b3VzKGR0LCAwLCAwLCBmYWxzZSk7XG4gICAgICB0aGlzLnVwZGF0ZUNhbWVyYShkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gR2F0aGVyIGlucHV0XG4gICAgY29uc3QgZ3AgPSB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgbGV0IGluWCA9IHRoaXMudG91Y2hNb3ZlLnggKyBncC5tb3ZlWDtcbiAgICBsZXQgaW5aID0gdGhpcy50b3VjaE1vdmUueSArIGdwLm1vdmVZO1xuICAgIGlmICh0aGlzLmtleXMuaGFzKCdLZXlBJykgfHwgdGhpcy5rZXlzLmhhcygnQXJyb3dMZWZ0JykpIGluWCAtPSAxO1xuICAgIGlmICh0aGlzLmtleXMuaGFzKCdLZXlEJykgfHwgdGhpcy5rZXlzLmhhcygnQXJyb3dSaWdodCcpKSBpblggKz0gMTtcbiAgICBpZiAodGhpcy5rZXlzLmhhcygnS2V5VycpIHx8IHRoaXMua2V5cy5oYXMoJ0Fycm93VXAnKSkgaW5aIC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ0tleVMnKSB8fCB0aGlzLmtleXMuaGFzKCdBcnJvd0Rvd24nKSkgaW5aICs9IDE7XG5cbiAgICBjb25zdCBpbkxlbiA9IE1hdGguaHlwb3QoaW5YLCBpblopO1xuICAgIGlmIChpbkxlbiA+IDEpIHtcbiAgICAgIGluWCAvPSBpbkxlbjtcbiAgICAgIGluWiAvPSBpbkxlbjtcbiAgICB9XG5cbiAgICBsZXQgd2luY2hEaXIgPSB0aGlzLnRvdWNoV2luY2hEaXIgKyBncC53aW5jaDtcbiAgICBpZiAodGhpcy5rZXlzLmhhcygnU3BhY2UnKSB8fCB0aGlzLmtleXMuaGFzKCdLZXlSJykgfHwgdGhpcy5rZXlzLmhhcygnUGFnZVVwJykpIHdpbmNoRGlyICs9IDE7XG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ1NoaWZ0TGVmdCcpIHx8IHRoaXMua2V5cy5oYXMoJ1NoaWZ0UmlnaHQnKSB8fCB0aGlzLmtleXMuaGFzKCdLZXlRJykgfHwgdGhpcy5rZXlzLmhhcygnUGFnZURvd24nKSkge1xuICAgICAgd2luY2hEaXIgLT0gMTtcbiAgICB9XG4gICAgd2luY2hEaXIgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgd2luY2hEaXIpKTtcblxuICAgIC8vIFRyYW5zZm9ybSBob3Jpem9udGFsIGlucHV0IHJlbGF0aXZlIHRvIGNhbWVyYSB5YXdcbiAgICBjb25zdCBzaW5ZID0gTWF0aC5zaW4odGhpcy5jYW1ZYXcpO1xuICAgIGNvbnN0IGNvc1kgPSBNYXRoLmNvcyh0aGlzLmNhbVlhdyk7XG4gICAgY29uc3Qgd29ybGRNb3ZlWCA9IGluWCAqIGNvc1kgKyBpblogKiBzaW5ZO1xuICAgIGNvbnN0IHdvcmxkTW92ZVogPSAtaW5YICogc2luWSArIGluWiAqIGNvc1k7XG5cbiAgICBjb25zdCBwb3dlckZhY3RvciA9IHRoaXMuYmF0dGVyeSA+IDEgPyAxLjAgOiAwLjM1O1xuICAgIGNvbnN0IGhvcml6U3BlZWQgPSA3LjQgKiBwb3dlckZhY3RvcjtcbiAgICBjb25zdCB3aW5jaFNwZWVkID0gNy4yICogcG93ZXJGYWN0b3I7XG5cbiAgICBjb25zdCB0YXJnZXRWeCA9IHdvcmxkTW92ZVggKiBob3JpelNwZWVkO1xuICAgIGNvbnN0IHRhcmdldFZ6ID0gd29ybGRNb3ZlWiAqIGhvcml6U3BlZWQ7XG4gICAgY29uc3QgdGFyZ2V0VnkgPSB3aW5jaERpciAqIHdpbmNoU3BlZWQ7XG5cbiAgICBjb25zdCBhY2NlbCA9IDcuNTtcbiAgICB0aGlzLnJvdmVyVmVsLnggKz0gKHRhcmdldFZ4IC0gdGhpcy5yb3ZlclZlbC54KSAqIE1hdGgubWluKDEsIGFjY2VsICogZHQpO1xuICAgIHRoaXMucm92ZXJWZWwueiArPSAodGFyZ2V0VnogLSB0aGlzLnJvdmVyVmVsLnopICogTWF0aC5taW4oMSwgYWNjZWwgKiBkdCk7XG4gICAgdGhpcy5yb3ZlclZlbC55ICs9ICh0YXJnZXRWeSAtIHRoaXMucm92ZXJWZWwueSkgKiBNYXRoLm1pbigxLCBhY2NlbCAqIGR0KTtcblxuICAgIC8vIE1hZ25ldGljIHBvY2tldCB0dWcgJiBleHRyYSBiYXR0ZXJ5IGRyYWluXG4gICAgbGV0IGluTWFnbmV0aWMgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IG1wIG9mIHRoaXMubWFnbmV0aWNQb2NrZXRzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gdGhpcy5yb3ZlclBvcy5kaXN0YW5jZVRvKG1wLnBvcyk7XG4gICAgICBpZiAoZGlzdCA8IG1wLnJhZGl1cykge1xuICAgICAgICBpbk1hZ25ldGljID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgcHVsbCA9ICgxIC0gZGlzdCAvIG1wLnJhZGl1cykgKiA0LjI7XG4gICAgICAgIHRoaXMudG1wVmVjQS5zdWJWZWN0b3JzKG1wLnBvcywgdGhpcy5yb3ZlclBvcykubm9ybWFsaXplKCk7XG4gICAgICAgIHRoaXMucm92ZXJWZWwueCArPSB0aGlzLnRtcFZlY0EueCAqIHB1bGwgKiBkdDtcbiAgICAgICAgdGhpcy5yb3ZlclZlbC56ICs9IHRoaXMudG1wVmVjQS56ICogcHVsbCAqIGR0O1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKCdtYWduZXRpYycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwcGx5IG1vdGlvbiAmIHJlc29sdmUgY2F2ZXJuIGNvbGxpc2lvblxuICAgIHRoaXMucm92ZXJQb3MuYWRkU2NhbGVkVmVjdG9yKHRoaXMucm92ZXJWZWwsIGR0KTtcbiAgICBjb25zdCBjb2wgPSB0aGlzLmNhdmVybiA/IHRoaXMuY2F2ZXJuLnJlc29sdmVDb2xsaXNpb24odGhpcy5yb3ZlclBvcywgMC45NSkgOiB7IGhpdFdhbGw6IGZhbHNlLCBncm91bmRlZDogZmFsc2UgfTtcblxuICAgIGlmIChNYXRoLmh5cG90KHRoaXMucm92ZXJWZWwueCwgdGhpcy5yb3ZlclZlbC56KSA+IDAuMzUpIHtcbiAgICAgIGNvbnN0IHRhcmdldFlhdyA9IE1hdGguYXRhbjIoLXRoaXMucm92ZXJWZWwueCwgLXRoaXMucm92ZXJWZWwueik7XG4gICAgICBsZXQgZGlmZiA9IHRhcmdldFlhdyAtIHRoaXMucm92ZXJZYXc7XG4gICAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5yb3ZlcllhdyArPSBkaWZmICogTWF0aC5taW4oMSwgOCAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBDaGVja3BvaW50IHVwZGF0ZSB3aGVuIHJlYWNoaW5nIGNhdmVybiBmbG9vciBzYWZlbHlcbiAgICBpZiAodGhpcy5yb3ZlclBvcy55IDw9IC10aGlzLmNvbmZpZy5zaGFmdERlcHRoICsgMS4yICYmIE1hdGguYWJzKHRoaXMucm92ZXJQb3MueikgPCB0aGlzLmNvbmZpZy5zaGFmdFJhZGl1cyArIDIpIHtcbiAgICAgIHRoaXMuY2hlY2twb2ludFBvcy5zZXQoMCwgLXRoaXMuY29uZmlnLnNoYWZ0RGVwdGgsIC0yLjUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5yb3ZlclBvcy55IDw9IC10aGlzLmNvbmZpZy5zaGFmdERlcHRoICogMC41ICYmIHRoaXMuY2hlY2twb2ludFBvcy55ID4gLXRoaXMuY29uZmlnLnNoYWZ0RGVwdGggKiAwLjQ1KSB7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRQb3Muc2V0KHRoaXMucm92ZXJQb3MueCwgdGhpcy5yb3ZlclBvcy55LCB0aGlzLnJvdmVyUG9zLnopO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFBvd2VyIE5vZGUgcHJveGltaXR5XG4gICAgbGV0IG5lYXJOb2RlID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMucG93ZXJOb2Rlcykge1xuICAgICAgaWYgKHRoaXMucm92ZXJQb3MuZGlzdGFuY2VUbyhub2RlLnBvcykgPD0gNi4yKSB7XG4gICAgICAgIG5lYXJOb2RlID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQmF0dGVyeSBkeW5hbWljc1xuICAgIGNvbnN0IG1vdmluZ01hZyA9IE1hdGguaHlwb3QodGhpcy5yb3ZlclZlbC54LCB0aGlzLnJvdmVyVmVsLnksIHRoaXMucm92ZXJWZWwueik7XG4gICAgaWYgKG5lYXJOb2RlIHx8IHRoaXMucm92ZXJQb3MueSA+IC0yLjgpIHtcbiAgICAgIHRoaXMuYmF0dGVyeSA9IE1hdGgubWluKDEwMCwgdGhpcy5iYXR0ZXJ5ICsgMjQgKiBkdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRyYWluID0gKDAuODUgKyBtb3ZpbmdNYWcgKiAwLjIyICsgKGluTWFnbmV0aWMgPyAzLjggOiAwKSkgKiBkdDtcbiAgICAgIHRoaXMuYmF0dGVyeSA9IE1hdGgubWF4KDAsIHRoaXMuYmF0dGVyeSAtIGRyYWluKTtcbiAgICAgIGlmICh0aGlzLmJhdHRlcnkgPCA0NSkge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKCdwb3dlcl9ub2RlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGV0aGVyIFRlbnNpb24gZHluYW1pY3NcbiAgICBjb25zdCBzcGVlZFN0cmVzcyA9IE1hdGgubWF4KDAsIG1vdmluZ01hZyAtIDUuMikgKiAzLjg7XG4gICAgY29uc3Qgc25hZ1N0cmVzcyA9IGNvbC5oaXRXYWxsICYmIG1vdmluZ01hZyA+IDEuMiA/IDIwLjAgOiAwO1xuICAgIGNvbnN0IGRlZXBIb3Jpem9udGFsRHJhZyA9XG4gICAgICB0aGlzLnJvdmVyUG9zLnogPCAtdGhpcy5jb25maWcuc2hhZnRSYWRpdXMgLSA0ICYmIG1vdmluZ01hZyA+IDMuNSA/IDQuNSA6IDA7XG5cbiAgICBpZiAoc3BlZWRTdHJlc3MgKyBzbmFnU3RyZXNzICsgZGVlcEhvcml6b250YWxEcmFnID4gMCkge1xuICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnRlbnNpb24gKyAoc3BlZWRTdHJlc3MgKyBzbmFnU3RyZXNzICsgZGVlcEhvcml6b250YWxEcmFnKSAqIGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRWFzZSB0ZW5zaW9uIHdoZW4gcGF1c2VkIG9yIG1vdmluZyBnZW50bHlcbiAgICAgIGNvbnN0IGNvb2xSYXRlID0gbmVhck5vZGUgPyAyMiA6IG1vdmluZ01hZyA8IDEuMiA/IDE3IDogOC41O1xuICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5tYXgoMCwgdGhpcy50ZW5zaW9uIC0gY29vbFJhdGUgKiBkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGVuc2lvbiA+PSA0MCkge1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJTY2llbmNlQ2FyZCgndGVuc2lvbicpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRlbnNpb24gPj0gMTAwKSB7XG4gICAgICB0aGlzLmhhbmRsZVRldGhlclNuYXAoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBFZHVjYXRpb25hbCBza3lsaWdodCB0cmlnZ2VyICYgdHV0b3JpYWwgcHJvZ3Jlc3Npb24gY2hlY2tzXG4gICAgaWYgKC10aGlzLnJvdmVyUG9zLnkgPj0gNS41KSB7XG4gICAgICB0aGlzLm1heWJlVHJpZ2dlclNjaWVuY2VDYXJkKCdza3lsaWdodCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgLXRoaXMucm92ZXJQb3MueSA+PSA3LjUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgTGlEQVIgcHVsc2Ugc3BoZXJlc1xuICAgIHRoaXMuc2NhbkNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zY2FuQ29vbGRvd24gLSBkdCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHVsc2VzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgY29uc3QgdCA9IHAuYWdlIC8gcC5tYXhBZ2U7XG4gICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgIHAuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHAubWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcmFkaXVzID0gMC44ICsgdCAqIHAubWF4UmFkaXVzO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcihyYWRpdXMpO1xuICAgICAgcC5tYXQub3BhY2l0eSA9ICgxIC0gdCkgKiAwLjY1O1xuICAgICAgaWYgKHJhZGl1cyAtIHAubGFzdFJldmVhbFIgPj0gMS44KSB7XG4gICAgICAgIHAubGFzdFJldmVhbFIgPSByYWRpdXM7XG4gICAgICAgIGNvbnN0IGdhaW5lZCA9IHRoaXMuY2F2ZXJuPy5yZXZlYWxMaWRhckFyb3VuZChwLm9yaWdpbiwgcmFkaXVzKSA/PyAwO1xuICAgICAgICBpZiAoZ2FpbmVkID4gMCkge1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkICogMjtcbiAgICAgICAgICBpZiAodGhpcy5jYXZlcm4gJiYgdGhpcy5jYXZlcm4uZ2V0Q292ZXJhZ2VQZXJjZW50KCkgPj0gMTIpIHtcbiAgICAgICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyU2NpZW5jZUNhcmQoJ2Jhc2FsdCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZhbGxpbmcgZGVicmlzIHNwYXduZXIgJiB1cGRhdGVcbiAgICB0aGlzLmRlYnJpc1RpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmRlYnJpc1RpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuZGVicmlzVGltZXIgPSB0aGlzLmNvbmZpZy5kZWJyaXNJbnRlcnZhbCAqICgwLjggKyBNYXRoLnJhbmRvbSgpICogMC40KTtcbiAgICAgIGlmICgtdGhpcy5yb3ZlclBvcy55ID4gNCAmJiAtdGhpcy5yb3ZlclBvcy55IDwgdGhpcy5jb25maWcuc2hhZnREZXB0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5zcGF3bkRlYnJpcygpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpc1Bvb2wpIHtcbiAgICAgIGlmICghZC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgaWYgKGQucGhhc2UgPT09ICd0ZWxlZ3JhcGgnKSB7XG4gICAgICAgIGQudGltZXIgLT0gZHQ7XG4gICAgICAgIGQud2FybmluZ1Jpbmcuc2NhbGUuc2V0U2NhbGFyKDAuODUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNCkgKiAwLjE1KTtcbiAgICAgICAgaWYgKGQudGltZXIgPD0gMCkge1xuICAgICAgICAgIGQucGhhc2UgPSAnZmFsbGluZyc7XG4gICAgICAgICAgZC5tZXNoLnBvc2l0aW9uLnNldChkLngsIGQueSwgZC56KTtcbiAgICAgICAgICBkLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICAgICAgZC53YXJuaW5nQmVhbS52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGQudnkgLT0gMTggKiB0aGlzLmNvbmZpZy5ncmF2aXR5U2NhbGUgKiBkdDtcbiAgICAgICAgZC55ICs9IGQudnkgKiBkdDtcbiAgICAgICAgZC5tZXNoLnBvc2l0aW9uLnNldChkLngsIGQueSwgZC56KTtcbiAgICAgICAgZC5tZXNoLnJvdGF0aW9uLnggKz0gZC5yb3RTcGVlZC54ICogZHQ7XG4gICAgICAgIGQubWVzaC5yb3RhdGlvbi55ICs9IGQucm90U3BlZWQueSAqIGR0O1xuXG4gICAgICAgIC8vIENoZWNrIHJvdmVyIGhpdFxuICAgICAgICBpZiAoZC5tZXNoLnBvc2l0aW9uLmRpc3RhbmNlVG8odGhpcy5yb3ZlclBvcykgPCAxLjU1KSB7XG4gICAgICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnRlbnNpb24gKyAzNCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFTaGFrZSA9IDAuMzU7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5SW1wYWN0KCk7XG4gICAgICAgICAgZC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBkLm1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICAgIGQud2FybmluZ1JpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyU2NpZW5jZUNhcmQoJ3RlbnNpb24nKTtcbiAgICAgICAgICBpZiAodGhpcy50ZW5zaW9uID49IDEwMCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVUZXRoZXJTbmFwKCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGQueSA8PSAtdGhpcy5jb25maWcuc2hhZnREZXB0aCkge1xuICAgICAgICAgIGQuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgZC5tZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgICBkLndhcm5pbmdSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0YWJpbGl0eSBab25lIGNoZWNraW5nICYgUm9vZiBTY2FuIGhvbGQgbWVjaGFuaWNcbiAgICBsZXQgYWN0aXZlWm9uZTogU3RhYmlsaXR5Wm9uZVJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IHN6IG9mIHRoaXMuc3RhYmlsaXR5Wm9uZXMpIHtcbiAgICAgIGlmIChzei52ZXJpZmllZCkgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0WFogPSBNYXRoLmh5cG90KHRoaXMucm92ZXJQb3MueCAtIHN6LnBvcy54LCB0aGlzLnJvdmVyUG9zLnogLSBzei5wb3Mueik7XG4gICAgICBjb25zdCBkaXN0WSA9IE1hdGguYWJzKHRoaXMucm92ZXJQb3MueSAtIHN6LnBvcy55KTtcbiAgICAgIGlmIChkaXN0WFogPD0gc3oucmFkaXVzICYmIGRpc3RZIDw9IDMuMCkge1xuICAgICAgICBhY3RpdmVab25lID0gc3o7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyU2NpZW5jZUNhcmQoJ3N0YWJpbGl0eScpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYWN0aXZlWm9uZSAmJiB0aGlzLnNjYW5IZWxkKSB7XG4gICAgICBhY3RpdmVab25lLnByb2dyZXNzID0gTWF0aC5taW4oMSwgYWN0aXZlWm9uZS5wcm9ncmVzcyArIGR0ICogMC40OCk7XG4gICAgICB0aGlzLnJvb2ZCZWFtTWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIHRoaXMucm9vZkJlYW1NZXNoLnBvc2l0aW9uLnNldCh0aGlzLnJvdmVyUG9zLngsIHRoaXMucm92ZXJQb3MueSArIDAuOSwgdGhpcy5yb3ZlclBvcy56KTtcbiAgICAgIHRoaXMucm9vZkJlYW1NZXNoLnJvdGF0aW9uLnkgKz0gZHQgKiAyLjg7XG5cbiAgICAgIHRoaXMuc3RhYmlsaXR5VGlja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhYmlsaXR5VGlja1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdGFiaWxpdHlUaWNrVGltZXIgPSAwLjIyO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTdGFiaWxpdHlUaWNrKGFjdGl2ZVpvbmUucHJvZ3Jlc3MpO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aXZlWm9uZS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIGFjdGl2ZVpvbmUudmVyaWZpZWQgPSB0cnVlO1xuICAgICAgICBhY3RpdmVab25lLnBpbGxhck1hdC5jb2xvci5zZXRIZXgoMHg0MmY1OWIpO1xuICAgICAgICBhY3RpdmVab25lLnJpbmdNYXQuY29sb3Iuc2V0SGV4KDB4NDJmNTliKTtcbiAgICAgICAgYWN0aXZlWm9uZS5waWxsYXJNYXQub3BhY2l0eSA9IDAuMjI7XG4gICAgICAgIHRoaXMucm9vZkJlYW1NZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAzNTA7XG4gICAgICAgIHRoaXMuY2F2ZXJuPy5tYXJrUm9vZlZlcmlmaWVkKGFjdGl2ZVpvbmUucG9zLngsIGFjdGl2ZVpvbmUucG9zLnosIGFjdGl2ZVpvbmUucmFkaXVzKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U3RhYmlsaXR5Q29tcGxldGUoKTtcblxuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmh1ZC51cGRhdGVUdXRvcmlhbChudWxsKTtcbiAgICAgICAgICB2b2lkIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yb29mQmVhbU1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBzeiBvZiB0aGlzLnN0YWJpbGl0eVpvbmVzKSB7XG4gICAgICAgIGlmICghc3oudmVyaWZpZWQgJiYgc3ogIT09IGFjdGl2ZVpvbmUpIHtcbiAgICAgICAgICBzei5wcm9ncmVzcyA9IE1hdGgubWF4KDAsIHN6LnByb2dyZXNzIC0gZHQgKiAwLjMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgcmVhZHkgdG8gcmV0dXJuIHRvIGxhbmRlclxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5yZXR1cm5CZWFjb25NZXNoLnZpc2libGUgPSBzbmFwLnJlYWR5VG9SZXR1cm47XG4gICAgaWYgKHNuYXAucmVhZHlUb1JldHVybikge1xuICAgICAgdGhpcy5yZXR1cm5CZWFjb25NZXNoLnBvc2l0aW9uLnNldCgwLCAtdGhpcy5jb25maWcuc2hhZnREZXB0aCAqIDAuNSwgMCk7XG4gICAgICB0aGlzLnJldHVybkJlYWNvbk1hdC5vcGFjaXR5ID0gMC4xNiArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuNSkgKiAwLjA2O1xuXG4gICAgICBpZiAoc25hcC5kZXB0aCA8PSAyLjYpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzaW9uQ29tcGxldGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhdWRpbyAmIHZpc3VhbHNcbiAgICB0aGlzLnNvdW5kLnVwZGF0ZUNvbnRpbnVvdXMoZHQsIHdpbmNoRGlyLCB0aGlzLnRlbnNpb24sIHRydWUpO1xuICAgIHRoaXMuc3luY1Zpc3VhbFRyYW5zZm9ybXMoZHQpO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhKGR0KTtcbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Zpc3VhbFRyYW5zZm9ybXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFJvdmVyIHRyYW5zZm9ybVxuICAgIHRoaXMucm92ZXJHcm91cC5wb3NpdGlvbi5jb3B5KHRoaXMucm92ZXJQb3MpO1xuICAgIHRoaXMucm92ZXJHcm91cC5yb3RhdGlvbi55ID0gdGhpcy5yb3ZlcllhdztcbiAgICBpZiAodGhpcy5yb3ZlckxpZGFySGVhZCkge1xuICAgICAgdGhpcy5yb3ZlckxpZGFySGVhZC5yb3RhdGlvbi55ICs9IGR0ICogMS45O1xuICAgIH1cbiAgICBjb25zdCB3aGVlbFNwaW4gPSBNYXRoLmh5cG90KHRoaXMucm92ZXJWZWwueCwgdGhpcy5yb3ZlclZlbC56KSAqIGR0ICogMi41O1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLnJvdmVyV2hlZWxzKSB7XG4gICAgICB3LnJvdGF0aW9uLnggLT0gd2hlZWxTcGluO1xuICAgIH1cblxuICAgIC8vIFJvdmVyIHdhcm0gaGVhZGxpZ2h0IHBvc2l0aW9uIChwcm9qZWN0ZWQgYWhlYWQgb2Ygcm92ZXIgbm9zZSlcbiAgICB0aGlzLnJvdmVyTGlnaHQucG9zaXRpb24uc2V0KFxuICAgICAgdGhpcy5yb3ZlclBvcy54IC0gTWF0aC5zaW4odGhpcy5yb3ZlcllhdykgKiAxLjksXG4gICAgICB0aGlzLnJvdmVyUG9zLnkgKyAwLjksXG4gICAgICB0aGlzLnJvdmVyUG9zLnogLSBNYXRoLmNvcyh0aGlzLnJvdmVyWWF3KSAqIDEuOVxuICAgICk7XG5cbiAgICAvLyBDb21wYW5pb24gTGlEQVIgRHJvbmUgc21vb3RobHkgaG92ZXJzICYgb3JiaXRzIG5lYXIgdGhlIHJvdmVyXG4gICAgY29uc3Qgb3JiaXRBbmdsZSA9IHRoaXMuc2ltVGltZSAqIDEuMTU7XG4gICAgY29uc3QgdGFyZ2V0RHJvbmVYID0gdGhpcy5yb3ZlclBvcy54ICsgTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiAxLjc1O1xuICAgIGNvbnN0IHRhcmdldERyb25lWSA9IHRoaXMucm92ZXJQb3MueSArIDEuODUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjYpICogMC4yMjtcbiAgICBjb25zdCB0YXJnZXREcm9uZVogPSB0aGlzLnJvdmVyUG9zLnogKyBNYXRoLnNpbihvcmJpdEFuZ2xlKSAqIDEuNzU7XG4gICAgdGhpcy5kcm9uZVBvcy5sZXJwKHRoaXMudG1wVmVjQS5zZXQodGFyZ2V0RHJvbmVYLCB0YXJnZXREcm9uZVksIHRhcmdldERyb25lWiksIE1hdGgubWluKDEsIGR0ICogNC41KSk7XG4gICAgdGhpcy5kcm9uZUdyb3VwLnBvc2l0aW9uLmNvcHkodGhpcy5kcm9uZVBvcyk7XG4gICAgdGhpcy5kcm9uZUdyb3VwLnJvdGF0aW9uLnkgPSAtb3JiaXRBbmdsZTtcbiAgICB0aGlzLmRyb25lTGlnaHQucG9zaXRpb24uY29weSh0aGlzLmRyb25lUG9zKTtcblxuICAgIC8vIFVwZGF0ZSBzaGFkb3cgbGlnaHQgdGFyZ2V0IHRvIGZvbGxvdyByb3ZlciBzbW9vdGhseVxuICAgIHRoaXMuZGlyTGlnaHQudGFyZ2V0LnBvc2l0aW9uLmNvcHkodGhpcy5yb3ZlclBvcyk7XG5cbiAgICAvLyBVcGRhdGUgM0QgVGV0aGVyIENhYmxlIGZyb20gTGFuZGVyIFdpbmNoIEJvb20gVGlwIHRvIFJvdmVyIFJlYXIgQW5jaG9yXG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLndpbmNoQW5jaG9yUG9zO1xuICAgIGNvbnN0IGVuZCA9IHRoaXMudG1wVmVjQi5zZXQodGhpcy5yb3ZlclBvcy54LCB0aGlzLnJvdmVyUG9zLnkgKyAwLjY1LCB0aGlzLnJvdmVyUG9zLnopO1xuXG4gICAgLy8gQ29sb3IgdGV0aGVyIGJ5IHRlbnNpb25cbiAgICBpZiAodGhpcy50ZW5zaW9uID49IDcwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE4KTtcbiAgICAgIHRoaXMudGV0aGVyTWF0LmNvbG9yLnNldFJHQigxLjAsIDAuMjIgKyBwdWxzZSAqIDAuMiwgMC4yOCk7XG4gICAgICB0aGlzLnRldGhlck1hdC5lbWlzc2l2ZS5zZXRSR0IoMC45NSwgMC4xNSwgMC4yKTtcbiAgICAgIHRoaXMudGV0aGVyTWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMS42O1xuICAgIH0gZWxzZSBpZiAodGhpcy50ZW5zaW9uID49IDQyKSB7XG4gICAgICB0aGlzLnRldGhlck1hdC5jb2xvci5zZXRIZXgoMHhmZmJlNGQpO1xuICAgICAgdGhpcy50ZXRoZXJNYXQuZW1pc3NpdmUuc2V0SGV4KDB4ZDk3NzA2KTtcbiAgICAgIHRoaXMudGV0aGVyTWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMS4xNTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZXRoZXJNYXQuY29sb3Iuc2V0SGV4KDB4NmNlOGZmKTtcbiAgICAgIHRoaXMudGV0aGVyTWF0LmVtaXNzaXZlLnNldEhleCgweDE2ODhhYSk7XG4gICAgICB0aGlzLnRldGhlck1hdC5lbWlzc2l2ZUludGVuc2l0eSA9IDAuODU7XG4gICAgfVxuXG4gICAgY29uc3Qgc2FnQW1vdW50ID0gTWF0aC5tYXgoMC4wNSwgKDEgLSB0aGlzLnRlbnNpb24gLyAxMDApICogMS40KTtcbiAgICBjb25zdCB2aWJyYXRlID0gdGhpcy50ZW5zaW9uID4gNjAgPyAoKHRoaXMudGVuc2lvbiAtIDYwKSAvIDQwKSAqIDAuMDggOiAwO1xuXG4gICAgbGV0IHByZXYgPSBzdGFydC5jbG9uZSgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHRoaXMudGV0aGVyU2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyB0aGlzLnRldGhlclNlZ21lbnRzO1xuICAgICAgY29uc3QgY3VyID0gbmV3IFRIUkVFLlZlY3RvcjMoKS5sZXJwVmVjdG9ycyhzdGFydCwgZW5kLCB0KTtcbiAgICAgIC8vIENhdGVuYXJ5IHNhZyArIHNsaWdodCB0ZW5zaW9uIHZpYnJhdGlvblxuICAgICAgY29uc3Qgc2FnID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogc2FnQW1vdW50O1xuICAgICAgY3VyLnkgLT0gc2FnICogMC40NTtcbiAgICAgIGN1ci56ICs9IHNhZyAqIDAuMjU7XG4gICAgICBpZiAodmlicmF0ZSA+IDApIHtcbiAgICAgICAgY3VyLnggKz0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNDIgKyBpICogMS4zKSAqIHZpYnJhdGU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG1pZCA9IHRoaXMudG1wVmVjQS5hZGRWZWN0b3JzKHByZXYsIGN1cikubXVsdGlwbHlTY2FsYXIoMC41KTtcbiAgICAgIGNvbnN0IGRpZmYgPSBuZXcgVEhSRUUuVmVjdG9yMygpLnN1YlZlY3RvcnMoY3VyLCBwcmV2KTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDAuMDEsIGRpZmYubGVuZ3RoKCkpO1xuICAgICAgdGhpcy50bXBRdWF0LnNldEZyb21Vbml0VmVjdG9ycyh0aGlzLnVwVmVjLCBkaWZmLm5vcm1hbGl6ZSgpKTtcbiAgICAgIHRoaXMudG1wU2NhbGUuc2V0KDEsIGxlbiArIDAuMDMsIDEpO1xuICAgICAgdGhpcy50bXBNYXQuY29tcG9zZShtaWQsIHRoaXMudG1wUXVhdCwgdGhpcy50bXBTY2FsZSk7XG4gICAgICB0aGlzLnRldGhlckxpbmtzLnNldE1hdHJpeEF0KGkgLSAxLCB0aGlzLnRtcE1hdCk7XG4gICAgICBwcmV2ID0gY3VyO1xuICAgIH1cbiAgICB0aGlzLnRldGhlckxpbmtzLmluc3RhbmNlTWF0cml4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIFNjZW5pYyBsb3ctYW5nbGUgb3JiaXRpbmcgY2FtZXJhIHNob3djYXNpbmcgdGhlIFN1cmZhY2UgTGFuZGVyLCBza3lsaWdodCBwaXQsIGFuZCBzdGFyZmllbGRcbiAgICAgIGNvbnN0IGFuZyA9IDAuNTUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjIyKSAqIDAuNDU7XG4gICAgICBjb25zdCBjYW1YID0gTWF0aC5zaW4oYW5nKSAqIDE1LjU7XG4gICAgICBjb25zdCBjYW1aID0gTWF0aC5jb3MoYW5nKSAqIDE1LjUgKyAzLjU7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoY2FtWCwgNS4yLCBjYW1aKTtcbiAgICAgIHRoaXMuY2FtZXJhLmxvb2tBdCgwLCAwLjgsIDMuNSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaG9yaXogPSBNYXRoLmNvcyh0aGlzLmNhbVBpdGNoKSAqIHRoaXMuY2FtRGlzdDtcbiAgICBjb25zdCB2ZXJ0ID0gTWF0aC5zaW4odGhpcy5jYW1QaXRjaCkgKiB0aGlzLmNhbURpc3QgKyAxLjg7XG4gICAgbGV0IHRhcmdldFggPSB0aGlzLnJvdmVyUG9zLnggKyBNYXRoLnNpbih0aGlzLmNhbVlhdykgKiBob3JpejtcbiAgICBsZXQgdGFyZ2V0WSA9IHRoaXMucm92ZXJQb3MueSArIHZlcnQ7XG4gICAgbGV0IHRhcmdldFogPSB0aGlzLnJvdmVyUG9zLnogKyBNYXRoLmNvcyh0aGlzLmNhbVlhdykgKiBob3JpejtcblxuICAgIC8vIEtlZXAgY2FtZXJhIGluc2lkZSBjYXZlcm4gY2VpbGluZyB3aGVuIGRlZXAgaW5zaWRlIGxhdmEgdHViZVxuICAgIGlmICh0aGlzLnJvdmVyUG9zLnogPCAtdGhpcy5jb25maWcuc2hhZnRSYWRpdXMgKyAxKSB7XG4gICAgICBjb25zdCBtYXhDYW1ZID0gLXRoaXMuY29uZmlnLnNoYWZ0RGVwdGggKyB0aGlzLmNvbmZpZy5jYXZlcm5IZWlnaHQgLSAxLjI7XG4gICAgICB0YXJnZXRZID0gTWF0aC5taW4odGFyZ2V0WSwgbWF4Q2FtWSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2FtZXJhU2hha2UgPiAwKSB7XG4gICAgICB0aGlzLmNhbWVyYVNoYWtlID0gTWF0aC5tYXgoMCwgdGhpcy5jYW1lcmFTaGFrZSAtIGR0KTtcbiAgICAgIHRhcmdldFggKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5jYW1lcmFTaGFrZSAqIDEuNDtcbiAgICAgIHRhcmdldFkgKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5jYW1lcmFTaGFrZSAqIDEuNDtcbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5sZXJwKHRoaXMudG1wVmVjQS5zZXQodGFyZ2V0WCwgdGFyZ2V0WSwgdGFyZ2V0WiksIE1hdGgubWluKDEsIGR0ICogNi41KSk7XG4gICAgdGhpcy5jYW1lcmEubG9va0F0KHRoaXMucm92ZXJQb3MueCwgdGhpcy5yb3ZlclBvcy55ICsgMC45LCB0aGlzLnJvdmVyUG9zLnopO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUZXRoZXJTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMubGFzdFJlc3VsdFZpY3RvcnkgPSBmYWxzZTtcbiAgICB0aGlzLnNvdW5kLnBsYXlUZXRoZXJTbmFwKCk7XG4gICAgdGhpcy5zb3VuZC51cGRhdGVDb250aW51b3VzKDAuMDE2LCAwLCAwLCBmYWxzZSk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkLnNob3dSZXN1bHQoe1xuICAgICAgdmljdG9yeTogZmFsc2UsXG4gICAgICBtaXNzaW9uOiB0aGlzLm1pc3Npb25JZCxcbiAgICAgIGNvdmVyYWdlOiBzbmFwLmNvdmVyYWdlLFxuICAgICAgc3RhYmlsaXR5RG9uZTogc25hcC5zdGFiaWxpdHlEb25lLFxuICAgICAgc3RhYmlsaXR5VG90YWw6IHNuYXAuc3RhYmlsaXR5VG90YWwsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzc2lvbkNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmxhc3RSZXN1bHRWaWN0b3J5ID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDUwMCArIE1hdGgucm91bmQodGhpcy5iYXR0ZXJ5ICogNCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5TWlzc2lvbkNvbXBsZXRlKCk7XG4gICAgdGhpcy5zb3VuZC51cGRhdGVDb250aW51b3VzKDAuMDE2LCAwLCAwLCBmYWxzZSk7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyh0aGlzLm1pc3Npb25JZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5wdXNoKHRoaXMubWlzc2lvbklkKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHZvaWQgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5odWQuc2hvd1Jlc3VsdCh7XG4gICAgICB2aWN0b3J5OiB0cnVlLFxuICAgICAgbWlzc2lvbjogdGhpcy5taXNzaW9uSWQsXG4gICAgICBjb3ZlcmFnZTogc25hcC5jb3ZlcmFnZSxcbiAgICAgIHN0YWJpbGl0eURvbmU6IHNuYXAuc3RhYmlsaXR5RG9uZSxcbiAgICAgIHN0YWJpbGl0eVRvdGFsOiBzbmFwLnN0YWJpbGl0eVRvdGFsLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgfSk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgY292ZXJhZ2UgPSB0aGlzLmNhdmVybj8uZ2V0Q292ZXJhZ2VQZXJjZW50KCkgPz8gMDtcbiAgICBjb25zdCBzdGFiaWxpdHlEb25lID0gdGhpcy5zdGFiaWxpdHlab25lcy5maWx0ZXIoKHopID0+IHoudmVyaWZpZWQpLmxlbmd0aDtcbiAgICBjb25zdCBzdGFiaWxpdHlUb3RhbCA9IHRoaXMuc3RhYmlsaXR5Wm9uZXMubGVuZ3RoO1xuICAgIGNvbnN0IHJlYWR5VG9SZXR1cm4gPSBjb3ZlcmFnZSA+PSB0aGlzLmNvbmZpZy50YXJnZXRDb3ZlcmFnZSAmJiBzdGFiaWxpdHlEb25lID49IHN0YWJpbGl0eVRvdGFsO1xuXG4gICAgbGV0IGluU3RhYmlsaXR5Wm9uZSA9IGZhbHNlO1xuICAgIGxldCBzdGFiaWxpdHlQcm9ncmVzcyA9IDA7XG4gICAgZm9yIChjb25zdCBzeiBvZiB0aGlzLnN0YWJpbGl0eVpvbmVzKSB7XG4gICAgICBpZiAoc3oudmVyaWZpZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKFxuICAgICAgICBNYXRoLmh5cG90KHRoaXMucm92ZXJQb3MueCAtIHN6LnBvcy54LCB0aGlzLnJvdmVyUG9zLnogLSBzei5wb3MueikgPD0gc3oucmFkaXVzICYmXG4gICAgICAgIE1hdGguYWJzKHRoaXMucm92ZXJQb3MueSAtIHN6LnBvcy55KSA8PSAzLjBcbiAgICAgICkge1xuICAgICAgICBpblN0YWJpbGl0eVpvbmUgPSB0cnVlO1xuICAgICAgICBzdGFiaWxpdHlQcm9ncmVzcyA9IHN6LnByb2dyZXNzO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgaW5NYWduZXRpY1BvY2tldCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgbXAgb2YgdGhpcy5tYWduZXRpY1BvY2tldHMpIHtcbiAgICAgIGlmICh0aGlzLnJvdmVyUG9zLmRpc3RhbmNlVG8obXAucG9zKSA8IG1wLnJhZGl1cykge1xuICAgICAgICBpbk1hZ25ldGljUG9ja2V0ID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IG5lYXJQb3dlck5vZGUgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5wb3dlck5vZGVzKSB7XG4gICAgICBpZiAodGhpcy5yb3ZlclBvcy5kaXN0YW5jZVRvKG4ucG9zKSA8PSA2LjIpIHtcbiAgICAgICAgbmVhclBvd2VyTm9kZSA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCBvYmplY3RpdmUgPSBgTWFwIGNhdmUgd2l0aCBMaURBUiAoJHtjb3ZlcmFnZX0vJHt0aGlzLmNvbmZpZy50YXJnZXRDb3ZlcmFnZX0lKSAmIHZlcmlmeSAke3N0YWJpbGl0eVRvdGFsfSByb29mIHpvbmVzYDtcbiAgICBpZiAocmVhZHlUb1JldHVybikge1xuICAgICAgb2JqZWN0aXZlID0gJ1JlZWwgYmFjayB1cCB0byB0aGUgc3VyZmFjZSBsYW5kZXIgdG8gY29tcGxldGUgbWlzc2lvbiEnO1xuICAgIH0gZWxzZSBpZiAoY292ZXJhZ2UgPj0gdGhpcy5jb25maWcudGFyZ2V0Q292ZXJhZ2UpIHtcbiAgICAgIG9iamVjdGl2ZSA9IGBWZXJpZnkgcmVtYWluaW5nIFJvb2YgU3RhYmlsaXR5IHpvbmVzICgke3N0YWJpbGl0eURvbmV9LyR7c3RhYmlsaXR5VG90YWx9KWA7XG4gICAgfSBlbHNlIGlmIChzdGFiaWxpdHlEb25lID49IHN0YWJpbGl0eVRvdGFsKSB7XG4gICAgICBvYmplY3RpdmUgPSBgSW5jcmVhc2UgTGlEQVIgTWFwIENvdmVyYWdlIHRvICR7dGhpcy5jb25maWcudGFyZ2V0Q292ZXJhZ2V9JSAoJHtjb3ZlcmFnZX0lKWA7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBtaXNzaW9uOiB0aGlzLm1pc3Npb25JZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBkZXB0aDogTWF0aC5tYXgoMCwgLXRoaXMucm92ZXJQb3MueSksXG4gICAgICB0ZW5zaW9uOiB0aGlzLnRlbnNpb24sXG4gICAgICBiYXR0ZXJ5OiB0aGlzLmJhdHRlcnksXG4gICAgICBjb3ZlcmFnZSxcbiAgICAgIHRhcmdldENvdmVyYWdlOiB0aGlzLmNvbmZpZy50YXJnZXRDb3ZlcmFnZSxcbiAgICAgIHN0YWJpbGl0eURvbmUsXG4gICAgICBzdGFiaWxpdHlUb3RhbCxcbiAgICAgIG5vZGVzTGVmdDogdGhpcy5ub2Rlc0xlZnQsXG4gICAgICBvYmplY3RpdmUsXG4gICAgICByZWFkeVRvUmV0dXJuLFxuICAgICAgaW5TdGFiaWxpdHlab25lLFxuICAgICAgc3RhYmlsaXR5UHJvZ3Jlc3MsXG4gICAgICBpbk1hZ25ldGljUG9ja2V0LFxuICAgICAgbmVhclBvd2VyTm9kZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQgfHwgdGhpcy5tYW51YWxQYXVzZSB8fCB0aGlzLm1vZGFsUGF1c2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnJvdmVyUG9zLnggKiAxMDApIC8gMTAwLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucm92ZXJQb3MueSAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHo6IE1hdGgucm91bmQodGhpcy5yb3ZlclBvcy56ICogMTAwKSAvIDEwMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEudXBkYXRlUHJvamVjdGlvbk1hdHJpeCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gICAgdGhpcy5jb21wb3Nlci5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuYmxvb21QYXNzLnNldFNpemUoTWF0aC5mbG9vcih3ICogMC41KSwgTWF0aC5mbG9vcihoICogMC41KSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgICAgdGhpcy50aW1lci51cGRhdGUobm93KTtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGhpcy50aW1lci5nZXREZWx0YSgpLCAwLjA1KTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgdGhpcy5jb21wb3Nlci5yZW5kZXIoKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbigxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYubWFudWFsUGF1c2UgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5tYW51YWxQYXVzZSA9IGZhbHNlO1xuICAgICAgICBzZWxmLm1vZGFsUGF1c2UgPSBmYWxzZTtcbiAgICAgICAgc2VsZi5odWQuaGlkZVNjaWVuY2VDYXJkKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uKGlkPzogTWlzc2lvbklkKSB7XG4gICAgICAgIHNlbGYuc3RhcnRNaXNzaW9uKGlkID8/IHNlbGYubWlzc2lvbklkKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyU2NhbigpIHtcbiAgICAgICAgc2VsZi50cmlnZ2VyU2NhbigpO1xuICAgICAgfSxcbiAgICAgIGRyb3BQb3dlck5vZGUoKSB7XG4gICAgICAgIHNlbGYuZHJvcFBvd2VyTm9kZSgpO1xuICAgICAgfSxcbiAgICAgIHRlbGVwb3J0VG9ab25lKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgY29uc3QgeiA9IHNlbGYuc3RhYmlsaXR5Wm9uZXNbaW5kZXhdO1xuICAgICAgICBpZiAoIXopIHJldHVybjtcbiAgICAgICAgc2VsZi5yb3ZlclBvcy5zZXQoei5wb3MueCwgei5wb3MueSwgei5wb3Mueik7XG4gICAgICAgIHNlbGYuc3luY1Zpc3VhbFRyYW5zZm9ybXMoMC4wMTYpO1xuICAgICAgfSxcbiAgICAgIHRlbGVwb3J0VG9TdXJmYWNlKCkge1xuICAgICAgICBzZWxmLnJvdmVyUG9zLnNldCgwLCAtMS41LCAwKTtcbiAgICAgICAgc2VsZi5zeW5jVmlzdWFsVHJhbnNmb3JtcygwLjAxNik7XG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy5jYXZlcm4/LmRpc3Bvc2UoKTtcbiAgICB0aGlzLnNvdW5kLmRpc3Bvc2UoKTtcbiAgICB0aGlzLnJlbmRlcmVyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kU3lzdGVtIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aW5jaE9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3aW5jaEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3JlYWtDb29sZG93biA9IDA7XG4gIHByaXZhdGUgYmVlcENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdza3lsaWdodF9jYXZlX21hcHBlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYW1iaWVudDogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X2NhdmVybi5tcDMnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2FtYmllbnQnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlV2luY2hOb2RlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSB7XG4gICAgICB0aGlzLnVubG9jaygpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVdpbmNoTm9kZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy53aW5jaE9zYykgcmV0dXJuO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDcyO1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDI2MDtcblxuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDAwMTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KCk7XG5cbiAgICB0aGlzLndpbmNoT3NjID0gb3NjO1xuICAgIHRoaXMud2luY2hHYWluID0gZ2FpbjtcbiAgfVxuXG4gIHVwZGF0ZUNvbnRpbnVvdXMoZHQ6IG51bWJlciwgd2luY2hEaXI6IG51bWJlciwgdGVuc2lvbjogbnVtYmVyLCBwbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnIHx8ICF0aGlzLndpbmNoT3NjIHx8ICF0aGlzLndpbmNoR2FpbikgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEdhaW4gPSBwbGF5aW5nICYmIHdpbmNoRGlyICE9PSAwID8gMC4wNzUgOiAwLjAwMDE7XG4gICAgY29uc3QgdGFyZ2V0RnJlcSA9IHdpbmNoRGlyID4gMCA/IDk2IDogd2luY2hEaXIgPCAwID8gNjQgOiA3MjtcbiAgICB0aGlzLndpbmNoR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMDYpO1xuICAgIHRoaXMud2luY2hPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxICsgdGVuc2lvbiAqIDAuNDUsIG5vdywgMC4wOCk7XG5cbiAgICBpZiAoIXBsYXlpbmcpIHJldHVybjtcblxuICAgIHRoaXMuY3JlYWtDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuY3JlYWtDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLmJlZXBDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuYmVlcENvb2xkb3duIC0gZHQpO1xuXG4gICAgaWYgKHRlbnNpb24gPj0gNjgpIHtcbiAgICAgIGNvbnN0IHNldmVyaXR5ID0gTWF0aC5taW4oMSwgKHRlbnNpb24gLSA2OCkgLyAzMik7XG4gICAgICBpZiAodGhpcy5jcmVha0Nvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5wbGF5TWV0YWxDcmVhayhzZXZlcml0eSk7XG4gICAgICAgIHRoaXMuY3JlYWtDb29sZG93biA9IDEuMTUgLSBzZXZlcml0eSAqIDAuNTU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5iZWVwQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnBsYXlUZW5zaW9uQmVlcChzZXZlcml0eSk7XG4gICAgICAgIHRoaXMuYmVlcENvb2xkb3duID0gMC44NSAtIHNldmVyaXR5ICogMC41O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheU1ldGFsQ3JlYWsoc2V2ZXJpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIGNvbnN0IGJhc2UgPSAxOTAgKyBzZXZlcml0eSAqIDE0MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2UsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2UgKiAxLjQ4LCBub3cgKyAwLjE0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZSAqIDAuNzIsIG5vdyArIDAuMzQpO1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2MjAgKyBzZXZlcml0eSAqIDQwMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDYuNTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSArIHNldmVyaXR5ICogMC4wOCwgbm93ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjM4KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVRlbnNpb25CZWVwKHNldmVyaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAgKyBzZXZlcml0eSAqIDM0MCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOSArIHNldmVyaXR5ICogMC4wNiwgbm93ICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjExKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTMpO1xuICB9XG5cbiAgcGxheUxpZGFyUGluZygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBDcmlzcCBoaWdoLXRlY2ggc29uYXIgcGluZyArIGhhcm1vbmljIHNoaW1tZXJcbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYzEudHlwZSA9ICdzaW5lJztcbiAgICBvc2MxLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTgwLCBub3cpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTIwLCBub3cgKyAwLjQyKTtcblxuICAgIG9zYzIudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTc2MCwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDg4MCwgbm93ICsgMC4zMik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41NSk7XG5cbiAgICBvc2MxLmNvbm5lY3QoZ2Fpbik7XG4gICAgb3NjMi5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuXG4gICAgb3NjMS5zdGFydChub3cpO1xuICAgIG9zYzIuc3RhcnQobm93KTtcbiAgICBvc2MxLnN0b3Aobm93ICsgMC41Nik7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuNTYpO1xuICB9XG5cbiAgcGxheVBvd2VyTm9kZURyb3AoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMzMwLCA0OTUsIDY2MF07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cgKyBpICogMC4wNyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGkgKiAwLjA3KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyBpICogMC4wNyArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wNyArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpICogMC4wNyArIDAuMyk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5U3RhYmlsaXR5VGljayhwcm9ncmVzczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCArIHByb2dyZXNzICogNDYwLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNywgbm93ICsgMC4wMSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDkpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMSk7XG4gIH1cblxuICBwbGF5U3RhYmlsaXR5Q29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmQgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGkgKiAwLjA2KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaSAqIDAuMDYpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTUsIG5vdyArIGkgKiAwLjA2ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaSAqIDAuMDYgKyAwLjU1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaSAqIDAuMDYpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaSAqIDAuMDYgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlJbXBhY3QoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM4LCBub3cgKyAwLjI0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yOCk7XG4gIH1cblxuICBwbGF5VGV0aGVyU25hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTUsIG5vdyArIDAuNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjUpO1xuICB9XG5cbiAgcGxheU1pc3Npb25Db21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cgKyBpICogMC4xMSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGkgKiAwLjExKTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyBpICogMC4xMSArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGkgKiAwLjExICsgMC42NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjExKTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjExICsgMC43KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2ODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyMCwgbm93ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy53aW5jaE9zYz8uc3RvcCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHRoaXMud2luY2hPc2MgPSBudWxsO1xuICAgIHRoaXMud2luY2hHYWluID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgTWlzc2lvbkNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExlZGdlQm94IHtcbiAgbWluWDogbnVtYmVyO1xuICBtYXhYOiBudW1iZXI7XG4gIG1pblk6IG51bWJlcjtcbiAgbWF4WTogbnVtYmVyO1xuICBtaW5aOiBudW1iZXI7XG4gIG1heFo6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMaWRhclBvaW50RGF0YSB7XG4gIHBvc2l0aW9uczogRmxvYXQzMkFycmF5O1xuICByZXZlYWxlZDogRmxvYXQzMkFycmF5O1xuICBjb2xvcnM6IEZsb2F0MzJBcnJheTtcbiAgY291bnQ6IG51bWJlcjtcbiAgcmV2ZWFsZWRDb3VudDogbnVtYmVyO1xuICBpc1Jvb2ZQb2ludDogVWludDhBcnJheTtcbn1cblxuZXhwb3J0IGNsYXNzIENhdmVybldvcmxkIHtcbiAgcHVibGljIHJlYWRvbmx5IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHB1YmxpYyByZWFkb25seSBsZWRnZXM6IExlZGdlQm94W10gPSBbXTtcbiAgcHVibGljIHJlYWRvbmx5IGxpZGFyUG9pbnRzOiBUSFJFRS5Qb2ludHM7XG4gIHB1YmxpYyByZWFkb25seSBsaWRhckRhdGE6IExpZGFyUG9pbnREYXRhO1xuICBwdWJsaWMgcmVhZG9ubHkgZHVzdFBhcnRpY2xlczogVEhSRUUuUG9pbnRzO1xuICBwdWJsaWMgcmVhZG9ubHkgc2t5TWVzaDogVEhSRUUuTWVzaDtcblxuICBwcml2YXRlIGNvbmZpZzogTWlzc2lvbkNvbmZpZztcbiAgcHJpdmF0ZSBwb2ludEdlb206IFRIUkVFLkJ1ZmZlckdlb21ldHJ5O1xuICBwcml2YXRlIHBvaW50TWF0OiBUSFJFRS5TaGFkZXJNYXRlcmlhbDtcbiAgcHJpdmF0ZSBkdXN0R2VvbTogVEhSRUUuQnVmZmVyR2VvbWV0cnk7XG4gIHByaXZhdGUgZHVzdE1hdDogVEhSRUUuUG9pbnRzTWF0ZXJpYWw7XG4gIHByaXZhdGUgZGlzcG9zYWJsZXM6IEFycmF5PHsgZGlzcG9zZSgpOiB2b2lkIH0+ID0gW107XG5cbiAgY29uc3RydWN0b3IoXG4gICAgY29uZmlnOiBNaXNzaW9uQ29uZmlnLFxuICAgIGJhc2FsdFRleHR1cmVzOiB7IG1hcDogVEhSRUUuVGV4dHVyZTsgbm9ybWFsTWFwOiBUSFJFRS5UZXh0dXJlOyByb3VnaG5lc3NNYXA6IFRIUkVFLlRleHR1cmUgfVxuICApIHtcbiAgICB0aGlzLmNvbmZpZyA9IGNvbmZpZztcblxuICAgIC8vIDEuIEF0bW9zcGhlcmljIEdyYWRpZW50IFNreSBEb21lICsgU3RhcnNcbiAgICB0aGlzLnNreU1lc2ggPSB0aGlzLmJ1aWxkU2t5RG9tZSgpO1xuICAgIHRoaXMuZ3JvdXAuYWRkKHRoaXMuc2t5TWVzaCk7XG4gICAgdGhpcy5ncm91cC5hZGQodGhpcy5idWlsZFN0YXJmaWVsZCgpKTtcblxuICAgIC8vIDIuIEJhc2FsdCBNYXRlcmlhbCAodGlsZWFibGUgUEJSIG1hcHMgd2l0aCBwbGFuZXQgdGludClcbiAgICBjb25zdCByb2NrTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoY29uZmlnLnJvY2tUaW50KSxcbiAgICAgIG1hcDogYmFzYWx0VGV4dHVyZXMubWFwLFxuICAgICAgbm9ybWFsTWFwOiBiYXNhbHRUZXh0dXJlcy5ub3JtYWxNYXAsXG4gICAgICBub3JtYWxTY2FsZTogbmV3IFRIUkVFLlZlY3RvcjIoMS4xLCAxLjEpLFxuICAgICAgcm91Z2huZXNzTWFwOiBiYXNhbHRUZXh0dXJlcy5yb3VnaG5lc3NNYXAsXG4gICAgICByb3VnaG5lc3M6IDAuOSxcbiAgICAgIG1ldGFsbmVzczogMC4wNixcbiAgICB9KTtcbiAgICB0aGlzLmRpc3Bvc2FibGVzLnB1c2gocm9ja01hdCk7XG5cbiAgICAvLyBCdWlsZCBpbnN0YW5jZWQgdm94ZWwvYmxvY2t5IGJhc2FsdCBnZW9tZXRyeSBmb3Igc3VyZmFjZSByaW0sIHNoYWZ0IHdhbGxzLCBsZWRnZXMsIGFuZCBsYXZhIHR1YmUgY2F2ZXJuXG4gICAgY29uc3QgYmxvY2tUcmFuc2Zvcm1zOiBBcnJheTx7IHBvczogVEhSRUUuVmVjdG9yMzsgc2NhbGU6IFRIUkVFLlZlY3RvcjM7IGNvbG9yOiBUSFJFRS5Db2xvciB9PiA9IFtdO1xuICAgIGNvbnN0IGxpZGFyU2FtcGxlczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgejogbnVtYmVyOyBpc1Jvb2Y6IGJvb2xlYW4gfT4gPSBbXTtcblxuICAgIGNvbnN0IHNlZWRSbmcgPSB0aGlzLmNyZWF0ZVJuZyhjb25maWcuaWQgPT09ICdtb29uJyA/IDExODUgOiAyMDQ5KTtcblxuICAgIGNvbnN0IGJhc2VDb2xvciA9IG5ldyBUSFJFRS5Db2xvcihjb25maWcucm9ja1RpbnQpO1xuICAgIGNvbnN0IHZhcnlDb2xvciA9IChicmlnaHRuZXNzOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGMgPSBiYXNlQ29sb3IuY2xvbmUoKTtcbiAgICAgIGMubXVsdGlwbHlTY2FsYXIoYnJpZ2h0bmVzcyk7XG4gICAgICByZXR1cm4gYztcbiAgICB9O1xuXG4gICAgY29uc3QgUiA9IGNvbmZpZy5zaGFmdFJhZGl1cztcbiAgICBjb25zdCBEID0gY29uZmlnLnNoYWZ0RGVwdGg7XG4gICAgY29uc3QgY2F2TGVuID0gY29uZmlnLmNhdmVybkxlbmd0aDtcbiAgICBjb25zdCBjYXZXID0gY29uZmlnLmNhdmVybldpZHRoO1xuICAgIGNvbnN0IGNhdkggPSBjb25maWcuY2F2ZXJuSGVpZ2h0O1xuXG4gICAgLy8gQSkgU3VyZmFjZSBwbGF0ZWF1IGFyb3VuZCB0aGUgc2t5bGlnaHQgb3BlbmluZyAoeSA9IDApXG4gICAgY29uc3QgcmltT3V0ZXIgPSAzMjtcbiAgICBjb25zdCB0aWxlID0gMy42O1xuICAgIGZvciAobGV0IHggPSAtcmltT3V0ZXI7IHggPD0gcmltT3V0ZXI7IHggKz0gdGlsZSkge1xuICAgICAgZm9yIChsZXQgeiA9IC1yaW1PdXRlcjsgeiA8PSByaW1PdXRlcjsgeiArPSB0aWxlKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHgsIHopO1xuICAgICAgICBpZiAoZGlzdCA8IFIgLSAwLjYpIGNvbnRpbnVlOyAvLyBvcGVuIHNreWxpZ2h0IHBpdCFcbiAgICAgICAgY29uc3QgaCA9IGRpc3QgPCBSICsgNCA/IDEuOCArIHNlZWRSbmcoKSAqIDAuNyA6IDIuMiArIHNlZWRSbmcoKSAqIDIuMjtcbiAgICAgICAgY29uc3QgeUNlbnRlciA9IC1oICogMC41ICsgKGRpc3QgPiBSICsgNiA/IHNlZWRSbmcoKSAqIDAuOSA6IDApO1xuICAgICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgICAgcG9zOiBuZXcgVEhSRUUuVmVjdG9yMyh4LCB5Q2VudGVyLCB6KSxcbiAgICAgICAgICBzY2FsZTogbmV3IFRIUkVFLlZlY3RvcjModGlsZSArIDAuMTUsIGgsIHRpbGUgKyAwLjE1KSxcbiAgICAgICAgICBjb2xvcjogdmFyeUNvbG9yKDAuODUgKyBzZWVkUm5nKCkgKiAwLjI1KSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmxhdCByZWluZm9yY2VkIGxhbmRlciBwYWQgYXQgKDAsIDAsIFIgKyAzLjIpIHNvIGxhbmRlciBzaXRzIGNsZWFubHkgZ3JvdW5kZWRcbiAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICBwb3M6IG5ldyBUSFJFRS5WZWN0b3IzKDAsIC0wLjUsIFIgKyAzLjUpLFxuICAgICAgc2NhbGU6IG5ldyBUSFJFRS5WZWN0b3IzKDkuNSwgMS4wLCA5LjApLFxuICAgICAgY29sb3I6IHZhcnlDb2xvcigxLjA1KSxcbiAgICB9KTtcblxuICAgIC8vIEIpIFZlcnRpY2FsIGJhc2FsdCBzaGFmdCB3YWxscyAoYmxvY2t5IGNvbHVtbmFyIGJhc2FsdCByaW5ncyBmcm9tIHkgPSAtMSBkb3duIHRvIC1EKVxuICAgIGNvbnN0IHJpbmdTdGVwcyA9IDE4O1xuICAgIGNvbnN0IGxheWVySCA9IDMuMjtcbiAgICBmb3IgKGxldCB5ID0gLTEuNjsgeSA+PSAtRCArIDEuNTsgeSAtPSBsYXllckgpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmluZ1N0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyByaW5nU3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIC8vIExlYXZlIG9wZW5pbmcgdG93YXJkIC1aIGF0IGJvdHRvbSBmb3IgdGhlIGxhdmEgdHViZSBlbnRyYW5jZSFcbiAgICAgICAgY29uc3QgaW5DYXZlcm5PcGVuaW5nID0geSA8IC1EICsgY2F2SCArIDAuNSAmJiBNYXRoLnNpbihhbmcpIDwgLTAuNDUgJiYgTWF0aC5hYnMoTWF0aC5jb3MoYW5nKSkgPCAwLjc4O1xuICAgICAgICBpZiAoaW5DYXZlcm5PcGVuaW5nKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCByYWRpYWxKaXR0ZXIgPSAoc2VlZFJuZygpIC0gMC41KSAqIDEuMTtcbiAgICAgICAgY29uc3Qgd2FsbFIgPSBSICsgMS4zICsgcmFkaWFsSml0dGVyO1xuICAgICAgICBjb25zdCBieCA9IE1hdGguY29zKGFuZykgKiB3YWxsUjtcbiAgICAgICAgY29uc3QgYnogPSBNYXRoLnNpbihhbmcpICogd2FsbFI7XG4gICAgICAgIGNvbnN0IGJ3ID0gMi45ICsgc2VlZFJuZygpICogMS4wO1xuICAgICAgICBjb25zdCBiZCA9IDIuOSArIHNlZWRSbmcoKSAqIDEuMDtcblxuICAgICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgICAgcG9zOiBuZXcgVEhSRUUuVmVjdG9yMyhieCwgeSwgYnopLFxuICAgICAgICAgIHNjYWxlOiBuZXcgVEhSRUUuVmVjdG9yMyhidywgbGF5ZXJIICsgMC4yNSwgYmQpLFxuICAgICAgICAgIGNvbG9yOiB2YXJ5Q29sb3IoMC42MiArIHNlZWRSbmcoKSAqIDAuMzIpLFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBBZGQgTGlEQVIgc3VyZmFjZSBzYW1wbGUgcG9pbnRzIG9uIHRoZSBpbndhcmQgZmFjZSBvZiBzaGFmdCBibG9ja3NcbiAgICAgICAgY29uc3QgaW53YXJkWCA9IE1hdGguY29zKGFuZykgKiAod2FsbFIgLSBidyAqIDAuNDUpO1xuICAgICAgICBjb25zdCBpbndhcmRaID0gTWF0aC5zaW4oYW5nKSAqICh3YWxsUiAtIGJkICogMC40NSk7XG4gICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgMzsgcysrKSB7XG4gICAgICAgICAgbGlkYXJTYW1wbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogaW53YXJkWCArIChzZWVkUm5nKCkgLSAwLjUpICogMS40LFxuICAgICAgICAgICAgeTogeSArIChzZWVkUm5nKCkgLSAwLjUpICogKGxheWVySCAqIDAuODUpLFxuICAgICAgICAgICAgejogaW53YXJkWiArIChzZWVkUm5nKCkgLSAwLjUpICogMS40LFxuICAgICAgICAgICAgaXNSb29mOiBmYWxzZSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEMpIE92ZXJoYW5naW5nIGJhc2FsdCBsZWRnZXMgaW5zaWRlIHRoZSBzaGFmdCAoZm9yIGludGVyZXN0aW5nIHJhcHBlbGxpbmcgJiBzbmFnIGF2b2lkYW5jZSlcbiAgICBjb25zdCBsZWRnZUNvdW50ID0gY29uZmlnLmlkID09PSAnbW9vbicgPyA0IDogNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlZGdlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbHkgPSAtNyAtIChpIC8gbGVkZ2VDb3VudCkgKiAoRCAtIDE1KTtcbiAgICAgIGNvbnN0IGFuZyA9IChpICogMi4xNSArIDAuNCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgbHggPSBNYXRoLmNvcyhhbmcpICogKFIgLSAxLjMpO1xuICAgICAgY29uc3QgbHogPSBNYXRoLnNpbihhbmcpICogKFIgLSAxLjMpO1xuICAgICAgY29uc3Qgc3ggPSAzLjI7XG4gICAgICBjb25zdCBzeSA9IDEuNDtcbiAgICAgIGNvbnN0IHN6ID0gMy4yO1xuICAgICAgYmxvY2tUcmFuc2Zvcm1zLnB1c2goe1xuICAgICAgICBwb3M6IG5ldyBUSFJFRS5WZWN0b3IzKGx4LCBseSwgbHopLFxuICAgICAgICBzY2FsZTogbmV3IFRIUkVFLlZlY3RvcjMoc3gsIHN5LCBzeiksXG4gICAgICAgIGNvbG9yOiB2YXJ5Q29sb3IoMC43NSArIHNlZWRSbmcoKSAqIDAuMiksXG4gICAgICB9KTtcbiAgICAgIHRoaXMubGVkZ2VzLnB1c2goe1xuICAgICAgICBtaW5YOiBseCAtIHN4ICogMC41LFxuICAgICAgICBtYXhYOiBseCArIHN4ICogMC41LFxuICAgICAgICBtaW5ZOiBseSAtIHN5ICogMC41LFxuICAgICAgICBtYXhZOiBseSArIHN5ICogMC41LFxuICAgICAgICBtaW5aOiBseiAtIHN6ICogMC41LFxuICAgICAgICBtYXhaOiBseiArIHN6ICogMC41LFxuICAgICAgfSk7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IDY7IHMrKykge1xuICAgICAgICBsaWRhclNhbXBsZXMucHVzaCh7XG4gICAgICAgICAgeDogbHggKyAoc2VlZFJuZygpIC0gMC41KSAqIHN4LFxuICAgICAgICAgIHk6IGx5ICsgc3kgKiAwLjUyLFxuICAgICAgICAgIHo6IGx6ICsgKHNlZWRSbmcoKSAtIDAuNSkgKiBzeixcbiAgICAgICAgICBpc1Jvb2Y6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEKSBTaGFmdCBib3R0b20gZmxvb3IgJiBzdWJ0ZXJyYW5lYW4gTGF2YSBUdWJlIENhdmVybiBleHRlbmRpbmcgYWxvbmcgLVpcbiAgICBjb25zdCBmbG9vclkgPSAtRDtcbiAgICAvLyBTaGFmdCBmbG9vclxuICAgIGJsb2NrVHJhbnNmb3Jtcy5wdXNoKHtcbiAgICAgIHBvczogbmV3IFRIUkVFLlZlY3RvcjMoMCwgZmxvb3JZIC0gMS4yLCAwKSxcbiAgICAgIHNjYWxlOiBuZXcgVEhSRUUuVmVjdG9yMyhSICogMi42LCAyLjQsIFIgKiAyLjYpLFxuICAgICAgY29sb3I6IHZhcnlDb2xvcigwLjcyKSxcbiAgICB9KTtcblxuICAgIC8vIExhdmEgVHViZSBDYXZlcm4gc2VjdGlvbnMgZnJvbSB6ID0gLVIgKyAxIHRvIHogPSAtUiAtIGNhdkxlblxuICAgIGNvbnN0IHpTdGFydCA9IC1SICsgMTtcbiAgICBjb25zdCB6RW5kID0gLVIgLSBjYXZMZW47XG4gICAgY29uc3Qgc3RlcFogPSAzLjY7XG4gICAgY29uc3QgaGFsZlcgPSBjYXZXICogMC41O1xuXG4gICAgZm9yIChsZXQgeiA9IHpTdGFydDsgeiA+PSB6RW5kOyB6IC09IHN0ZXBaKSB7XG4gICAgICAvLyBGbG9vciBzbGFiXG4gICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgIHBvczogbmV3IFRIUkVFLlZlY3RvcjMoMCwgZmxvb3JZIC0gMS4yLCB6KSxcbiAgICAgICAgc2NhbGU6IG5ldyBUSFJFRS5WZWN0b3IzKGNhdlcgKyA0LjUsIDIuNCwgc3RlcFogKyAwLjIpLFxuICAgICAgICBjb2xvcjogdmFyeUNvbG9yKDAuNjggKyBzZWVkUm5nKCkgKiAwLjE0KSxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBGbG9vciBMaURBUiBwb2ludHNcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgNTsgcysrKSB7XG4gICAgICAgIGxpZGFyU2FtcGxlcy5wdXNoKHtcbiAgICAgICAgICB4OiAoc2VlZFJuZygpIC0gMC41KSAqIChjYXZXIC0gMi4wKSxcbiAgICAgICAgICB5OiBmbG9vclkgKyAwLjA4LFxuICAgICAgICAgIHo6IHogKyAoc2VlZFJuZygpIC0gMC41KSAqIHN0ZXBaLFxuICAgICAgICAgIGlzUm9vZjogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMZWZ0ICYgUmlnaHQgY2F2ZXJuIHZveGVsIHdhbGxzICgzIHN0YWNrZWQgdGllcnMpXG4gICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgICBmb3IgKGxldCB0aWVyID0gMDsgdGllciA8IDM7IHRpZXIrKykge1xuICAgICAgICAgIGNvbnN0IGluc2V0ID0gdGllciA9PT0gMiA/IDEuNCA6IHRpZXIgPT09IDEgPyAwLjQgOiAwO1xuICAgICAgICAgIGNvbnN0IHd4ID0gc2lkZSAqIChoYWxmVyArIDEuMSAtIGluc2V0ICsgKHNlZWRSbmcoKSAtIDAuNSkgKiAwLjcpO1xuICAgICAgICAgIGNvbnN0IHd5ID0gZmxvb3JZICsgMi4wICsgdGllciAqIDMuNTtcbiAgICAgICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgICAgICBwb3M6IG5ldyBUSFJFRS5WZWN0b3IzKHd4LCB3eSwgeiksXG4gICAgICAgICAgICBzY2FsZTogbmV3IFRIUkVFLlZlY3RvcjMoMy4wLCAzLjgsIHN0ZXBaICsgMC4yNSksXG4gICAgICAgICAgICBjb2xvcjogdmFyeUNvbG9yKDAuNTUgKyBzZWVkUm5nKCkgKiAwLjI4KSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBmb3IgKGxldCBzID0gMDsgcyA8IDQ7IHMrKykge1xuICAgICAgICAgICAgbGlkYXJTYW1wbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiB3eCAtIHNpZGUgKiAxLjU1LFxuICAgICAgICAgICAgICB5OiB3eSArIChzZWVkUm5nKCkgLSAwLjUpICogMy4wLFxuICAgICAgICAgICAgICB6OiB6ICsgKHNlZWRSbmcoKSAtIDAuNSkgKiBzdGVwWixcbiAgICAgICAgICAgICAgaXNSb29mOiBmYWxzZSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBWYXVsdGVkIGJhc2FsdCBjZWlsaW5nIGFyY2ggYmxvY2tzXG4gICAgICBmb3IgKGxldCBhcmNoWCA9IC1oYWxmVyArIDEuODsgYXJjaFggPD0gaGFsZlcgLSAxLjg7IGFyY2hYICs9IDMuNCkge1xuICAgICAgICBjb25zdCBhcmNoTGlmdCA9IE1hdGguY29zKChhcmNoWCAvIGhhbGZXKSAqIChNYXRoLlBJICogMC40MikpICogMi4xO1xuICAgICAgICBjb25zdCByeSA9IGZsb29yWSArIGNhdkggKyBhcmNoTGlmdCArIChzZWVkUm5nKCkgLSAwLjUpICogMC41O1xuICAgICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgICAgcG9zOiBuZXcgVEhSRUUuVmVjdG9yMyhhcmNoWCwgcnksIHopLFxuICAgICAgICAgIHNjYWxlOiBuZXcgVEhSRUUuVmVjdG9yMygzLjcsIDIuNCwgc3RlcFogKyAwLjI1KSxcbiAgICAgICAgICBjb2xvcjogdmFyeUNvbG9yKDAuNTIgKyBzZWVkUm5nKCkgKiAwLjI0KSxcbiAgICAgICAgfSk7XG4gICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgNDsgcysrKSB7XG4gICAgICAgICAgbGlkYXJTYW1wbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogYXJjaFggKyAoc2VlZFJuZygpIC0gMC41KSAqIDMuMixcbiAgICAgICAgICAgIHk6IHJ5IC0gMS4yNSxcbiAgICAgICAgICAgIHo6IHogKyAoc2VlZFJuZygpIC0gMC41KSAqIHN0ZXBaLFxuICAgICAgICAgICAgaXNSb29mOiB0cnVlLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQmFjayB3YWxsIHNlYWxpbmcgdGhlIGVuZCBvZiB0aGUgbGF2YSB0dWJlXG4gICAgZm9yIChsZXQgeCA9IC1oYWxmVzsgeCA8PSBoYWxmVzsgeCArPSAzLjQpIHtcbiAgICAgIGZvciAobGV0IHkgPSBmbG9vclkgKyAyOyB5IDw9IGZsb29yWSArIGNhdkggKyAyOyB5ICs9IDMuNikge1xuICAgICAgICBibG9ja1RyYW5zZm9ybXMucHVzaCh7XG4gICAgICAgICAgcG9zOiBuZXcgVEhSRUUuVmVjdG9yMyh4LCB5LCB6RW5kIC0gMi4yKSxcbiAgICAgICAgICBzY2FsZTogbmV3IFRIUkVFLlZlY3RvcjMoMy44LCAzLjksIDMuMCksXG4gICAgICAgICAgY29sb3I6IHZhcnlDb2xvcigwLjU0ICsgc2VlZFJuZygpICogMC4yMiksXG4gICAgICAgIH0pO1xuICAgICAgICBsaWRhclNhbXBsZXMucHVzaCh7XG4gICAgICAgICAgeDogeCArIChzZWVkUm5nKCkgLSAwLjUpICogMi41LFxuICAgICAgICAgIHk6IHkgKyAoc2VlZFJuZygpIC0gMC41KSAqIDIuNSxcbiAgICAgICAgICB6OiB6RW5kIC0gMC42NSxcbiAgICAgICAgICBpc1Jvb2Y6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWlsZCBzaW5nbGUgSW5zdGFuY2VkTWVzaCBmb3IgYWxsIGJhc2FsdCBibG9ja3NcbiAgICBjb25zdCBib3hHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMSwgMSwgMSk7XG4gICAgY29uc3QgaW5zdGFuY2VkQmFzYWx0ID0gbmV3IFRIUkVFLkluc3RhbmNlZE1lc2goYm94R2VvLCByb2NrTWF0LCBibG9ja1RyYW5zZm9ybXMubGVuZ3RoKTtcbiAgICBpbnN0YW5jZWRCYXNhbHQuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgaW5zdGFuY2VkQmFzYWx0LnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGNvbnN0IGR1bW15ID0gbmV3IFRIUkVFLk9iamVjdDNEKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBibG9ja1RyYW5zZm9ybXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGIgPSBibG9ja1RyYW5zZm9ybXNbaV07XG4gICAgICBkdW1teS5wb3NpdGlvbi5jb3B5KGIucG9zKTtcbiAgICAgIGR1bW15LnNjYWxlLmNvcHkoYi5zY2FsZSk7XG4gICAgICBkdW1teS5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICBkdW1teS51cGRhdGVNYXRyaXgoKTtcbiAgICAgIGluc3RhbmNlZEJhc2FsdC5zZXRNYXRyaXhBdChpLCBkdW1teS5tYXRyaXgpO1xuICAgICAgaW5zdGFuY2VkQmFzYWx0LnNldENvbG9yQXQoaSwgYi5jb2xvcik7XG4gICAgfVxuICAgIGluc3RhbmNlZEJhc2FsdC5pbnN0YW5jZU1hdHJpeC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgaWYgKGluc3RhbmNlZEJhc2FsdC5pbnN0YW5jZUNvbG9yKSBpbnN0YW5jZWRCYXNhbHQuaW5zdGFuY2VDb2xvci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgdGhpcy5ncm91cC5hZGQoaW5zdGFuY2VkQmFzYWx0KTtcbiAgICB0aGlzLmRpc3Bvc2FibGVzLnB1c2goYm94R2VvKTtcblxuICAgIC8vIDMuIEJ1aWxkIGdsb3dpbmcgY3lhbiBMaURBUiBQb2ludC1DbG91ZCBQb2ludHMgbWVzaFxuICAgIGNvbnN0IGNvdW50ID0gbGlkYXJTYW1wbGVzLmxlbmd0aDtcbiAgICBjb25zdCBwb3NpdGlvbnMgPSBuZXcgRmxvYXQzMkFycmF5KGNvdW50ICogMyk7XG4gICAgY29uc3QgcmV2ZWFsZWQgPSBuZXcgRmxvYXQzMkFycmF5KGNvdW50KTtcbiAgICBjb25zdCBjb2xvcnMgPSBuZXcgRmxvYXQzMkFycmF5KGNvdW50ICogMyk7XG4gICAgY29uc3QgaXNSb29mUG9pbnQgPSBuZXcgVWludDhBcnJheShjb3VudCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSBsaWRhclNhbXBsZXNbaV07XG4gICAgICBwb3NpdGlvbnNbaSAqIDNdID0gcC54O1xuICAgICAgcG9zaXRpb25zW2kgKiAzICsgMV0gPSBwLnk7XG4gICAgICBwb3NpdGlvbnNbaSAqIDMgKyAyXSA9IHAuejtcbiAgICAgIHJldmVhbGVkW2ldID0gMC4wO1xuICAgICAgLy8gRGVmYXVsdCBnbG93aW5nIGN5YW5cbiAgICAgIGNvbG9yc1tpICogM10gPSAwLjE4O1xuICAgICAgY29sb3JzW2kgKiAzICsgMV0gPSAwLjkyO1xuICAgICAgY29sb3JzW2kgKiAzICsgMl0gPSAxLjA7XG4gICAgICBpc1Jvb2ZQb2ludFtpXSA9IHAuaXNSb29mID8gMSA6IDA7XG4gICAgfVxuXG4gICAgdGhpcy5saWRhckRhdGEgPSB7XG4gICAgICBwb3NpdGlvbnMsXG4gICAgICByZXZlYWxlZCxcbiAgICAgIGNvbG9ycyxcbiAgICAgIGNvdW50LFxuICAgICAgcmV2ZWFsZWRDb3VudDogMCxcbiAgICAgIGlzUm9vZlBvaW50LFxuICAgIH07XG5cbiAgICB0aGlzLnBvaW50R2VvbSA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICAgIHRoaXMucG9pbnRHZW9tLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHBvc2l0aW9ucywgMykpO1xuICAgIHRoaXMucG9pbnRHZW9tLnNldEF0dHJpYnV0ZSgnYVJldmVhbGVkJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShyZXZlYWxlZCwgMSkpO1xuICAgIHRoaXMucG9pbnRHZW9tLnNldEF0dHJpYnV0ZSgnYUNvbG9yJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShjb2xvcnMsIDMpKTtcblxuICAgIHRoaXMucG9pbnRNYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgdW5pZm9ybXM6IHtcbiAgICAgICAgdVRpbWU6IHsgdmFsdWU6IDAgfSxcbiAgICAgICAgdVBpeGVsUmF0aW86IHsgdmFsdWU6IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpIH0sXG4gICAgICB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIGF0dHJpYnV0ZSBmbG9hdCBhUmV2ZWFsZWQ7XG4gICAgICAgIGF0dHJpYnV0ZSB2ZWMzIGFDb2xvcjtcbiAgICAgICAgdmFyeWluZyBmbG9hdCB2UmV2ZWFsZWQ7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2Q29sb3I7XG4gICAgICAgIHVuaWZvcm0gZmxvYXQgdVRpbWU7XG4gICAgICAgIHVuaWZvcm0gZmxvYXQgdVBpeGVsUmF0aW87XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2UmV2ZWFsZWQgPSBhUmV2ZWFsZWQ7XG4gICAgICAgICAgdkNvbG9yID0gYUNvbG9yO1xuICAgICAgICAgIHZlYzQgbXZQb3MgPSBtb2RlbFZpZXdNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICAgIGZsb2F0IHB1bHNlID0gMC44OCArIDAuMTIgKiBzaW4odVRpbWUgKiAyLjQgKyBwb3NpdGlvbi54ICogMC43ICsgcG9zaXRpb24ueSAqIDAuNSk7XG4gICAgICAgICAgZ2xfUG9pbnRTaXplID0gYVJldmVhbGVkID4gMC4wMSA/IGNsYW1wKCgxNTUuMCAvIG1heCgtbXZQb3MueiwgMS4wKSkgKiB1UGl4ZWxSYXRpbyAqIHB1bHNlLCAyLjUsIDEzLjApIDogMC4wO1xuICAgICAgICAgIGdsX1Bvc2l0aW9uID0gcHJvamVjdGlvbk1hdHJpeCAqIG12UG9zO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgdmFyeWluZyBmbG9hdCB2UmV2ZWFsZWQ7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2Q29sb3I7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICBpZiAodlJldmVhbGVkIDw9IDAuMDEpIGRpc2NhcmQ7XG4gICAgICAgICAgZmxvYXQgZCA9IGxlbmd0aChnbF9Qb2ludENvb3JkIC0gMC41KSAqIDIuMDtcbiAgICAgICAgICBpZiAoZCA+IDEuMCkgZGlzY2FyZDtcbiAgICAgICAgICBmbG9hdCBjb3JlID0gc21vb3Roc3RlcCgxLjAsIDAuMTUsIGQpO1xuICAgICAgICAgIGdsX0ZyYWdDb2xvciA9IHZlYzQodkNvbG9yICogMS40NSwgY29yZSAqIHZSZXZlYWxlZCAqIDAuOTIpO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgIH0pO1xuXG4gICAgdGhpcy5saWRhclBvaW50cyA9IG5ldyBUSFJFRS5Qb2ludHModGhpcy5wb2ludEdlb20sIHRoaXMucG9pbnRNYXQpO1xuICAgIHRoaXMubGlkYXJQb2ludHMuZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ3JvdXAuYWRkKHRoaXMubGlkYXJQb2ludHMpO1xuICAgIHRoaXMuZGlzcG9zYWJsZXMucHVzaCh0aGlzLnBvaW50R2VvbSwgdGhpcy5wb2ludE1hdCk7XG5cbiAgICAvLyA0LiBTdWJ0bGUgc3VidGVycmFuZWFuIGR1c3QgbW90ZXNcbiAgICBjb25zdCBkdXN0Q291bnQgPSAyNjA7XG4gICAgY29uc3QgZHVzdFBvcyA9IG5ldyBGbG9hdDMyQXJyYXkoZHVzdENvdW50ICogMyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkdXN0Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaW5DYXZlcm4gPSBpID4gMTEwO1xuICAgICAgaWYgKGluQ2F2ZXJuKSB7XG4gICAgICAgIGR1c3RQb3NbaSAqIDNdID0gKHNlZWRSbmcoKSAtIDAuNSkgKiAoY2F2VyAtIDIpO1xuICAgICAgICBkdXN0UG9zW2kgKiAzICsgMV0gPSBmbG9vclkgKyAwLjUgKyBzZWVkUm5nKCkgKiAoY2F2SCAtIDEpO1xuICAgICAgICBkdXN0UG9zW2kgKiAzICsgMl0gPSAtUiAtIHNlZWRSbmcoKSAqIGNhdkxlbjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGEgPSBzZWVkUm5nKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgciA9IHNlZWRSbmcoKSAqIChSIC0gMS4yKTtcbiAgICAgICAgZHVzdFBvc1tpICogM10gPSBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGR1c3RQb3NbaSAqIDMgKyAxXSA9IC1zZWVkUm5nKCkgKiBEO1xuICAgICAgICBkdXN0UG9zW2kgKiAzICsgMl0gPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZHVzdEdlb20gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKTtcbiAgICB0aGlzLmR1c3RHZW9tLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKGR1c3RQb3MsIDMpKTtcbiAgICB0aGlzLmR1c3RNYXQgPSBuZXcgVEhSRUUuUG9pbnRzTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IGNvbmZpZy5pZCA9PT0gJ21hcnMnID8gMHhkOTlhNzggOiAweDllYzVlNixcbiAgICAgIHNpemU6IDAuMTQsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMzgsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBuZXcgVEhSRUUuUG9pbnRzKHRoaXMuZHVzdEdlb20sIHRoaXMuZHVzdE1hdCk7XG4gICAgdGhpcy5ncm91cC5hZGQodGhpcy5kdXN0UGFydGljbGVzKTtcbiAgICB0aGlzLmRpc3Bvc2FibGVzLnB1c2godGhpcy5kdXN0R2VvbSwgdGhpcy5kdXN0TWF0KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTa3lEb21lKCk6IFRIUkVFLk1lc2gge1xuICAgIGNvbnN0IHNreUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgxNjAsIDI0LCAxNik7XG4gICAgY29uc3Qgc2t5TWF0ID0gbmV3IFRIUkVFLlNoYWRlck1hdGVyaWFsKHtcbiAgICAgIHNpZGU6IFRIUkVFLkJhY2tTaWRlLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICB1bmlmb3Jtczoge1xuICAgICAgICB1WmVuaXRoOiB7IHZhbHVlOiBuZXcgVEhSRUUuQ29sb3IodGhpcy5jb25maWcuc2t5WmVuaXRoKSB9LFxuICAgICAgICB1SG9yaXpvbjogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKHRoaXMuY29uZmlnLnNreUhvcml6b24pIH0sXG4gICAgICAgIHVHcm91bmQ6IHsgdmFsdWU6IG5ldyBUSFJFRS5Db2xvcih0aGlzLmNvbmZpZy5za3lHcm91bmQpIH0sXG4gICAgICB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMyB2V29ybGREaXI7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2ZWM0IHdwID0gbW9kZWxNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICAgIHZXb3JsZERpciA9IG5vcm1hbGl6ZShtYXQzKG1vZGVsTWF0cml4KSAqIHBvc2l0aW9uKTtcbiAgICAgICAgICBnbF9Qb3NpdGlvbiA9IHByb2plY3Rpb25NYXRyaXggKiB2aWV3TWF0cml4ICogd3A7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgICBmcmFnbWVudFNoYWRlcjogYFxuICAgICAgICB1bmlmb3JtIHZlYzMgdVplbml0aDtcbiAgICAgICAgdW5pZm9ybSB2ZWMzIHVIb3Jpem9uO1xuICAgICAgICB1bmlmb3JtIHZlYzMgdUdyb3VuZDtcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZXb3JsZERpcjtcbiAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgIGZsb2F0IGggPSBjbGFtcCh2V29ybGREaXIueSwgLTEuMCwgMS4wKTtcbiAgICAgICAgICB2ZWMzIGNvbCA9IGggPj0gMC4wXG4gICAgICAgICAgICA/IG1peCh1SG9yaXpvbiwgdVplbml0aCwgcG93KG1heChoLCAxZS00KSwgMC41NSkpXG4gICAgICAgICAgICA6IG1peCh1SG9yaXpvbiwgdUdyb3VuZCwgcG93KG1heCgtaCwgMWUtNCksIDAuNDUpKTtcbiAgICAgICAgICBnbF9GcmFnQ29sb3IgPSB2ZWM0KGNvbCwgMS4wKTtcbiAgICAgICAgICAjaW5jbHVkZSA8dG9uZW1hcHBpbmdfZnJhZ21lbnQ+XG4gICAgICAgICAgI2luY2x1ZGUgPGNvbG9yc3BhY2VfZnJhZ21lbnQ+XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG4gICAgdGhpcy5kaXNwb3NhYmxlcy5wdXNoKHNreUdlbywgc2t5TWF0KTtcbiAgICByZXR1cm4gbmV3IFRIUkVFLk1lc2goc2t5R2VvLCBza3lNYXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXJmaWVsZCgpOiBUSFJFRS5Qb2ludHMge1xuICAgIGNvbnN0IGNvdW50ID0gMzIwO1xuICAgIGNvbnN0IHBvcyA9IG5ldyBGbG9hdDMyQXJyYXkoY291bnQgKiAzKTtcbiAgICBjb25zdCBybmcgPSB0aGlzLmNyZWF0ZVJuZyg3NzcpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdGhldGEgPSBybmcoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcGhpID0gcm5nKCkgKiBNYXRoLlBJICogMC40NDtcbiAgICAgIGNvbnN0IHJhZCA9IDEzNTtcbiAgICAgIHBvc1tpICogM10gPSBNYXRoLnNpbihwaGkpICogTWF0aC5jb3ModGhldGEpICogcmFkO1xuICAgICAgcG9zW2kgKiAzICsgMV0gPSBNYXRoLmNvcyhwaGkpICogcmFkICsgNTtcbiAgICAgIHBvc1tpICogMyArIDJdID0gTWF0aC5zaW4ocGhpKSAqIE1hdGguc2luKHRoZXRhKSAqIHJhZDtcbiAgICB9XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZ2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHBvcywgMykpO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogdGhpcy5jb25maWcuaWQgPT09ICdtb29uJyA/IDB4ZGJlZWZmIDogMHhmZmRmYzIsXG4gICAgICBzaXplOiAwLjc1LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiB0aGlzLmNvbmZpZy5pZCA9PT0gJ21vb24nID8gMC44NSA6IDAuNDUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmRpc3Bvc2FibGVzLnB1c2goZ2VvLCBtYXQpO1xuICAgIHJldHVybiBuZXcgVEhSRUUuUG9pbnRzKGdlbywgbWF0KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUm5nKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gICAgbGV0IHMgPSBzZWVkID4+PiAwO1xuICAgIHJldHVybiAoKSA9PiB7XG4gICAgICBzID0gKHMgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gcyAvIDQyOTQ5NjcyOTY7XG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZSh0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBvaW50TWF0LnVuaWZvcm1zLnVUaW1lLnZhbHVlID0gdGltZTtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMucG9zaXRpb24ueSA9IE1hdGguc2luKHRpbWUgKiAwLjM1KSAqIDAuMjU7XG4gIH1cblxuICAvKiogUmV2ZWFsIExpREFSIHBvaW50cyB3aXRoaW4gcmFkaXVzIG9mIG9yaWdpbjsgcmV0dXJucyBudW1iZXIgb2YgbmV3bHkgcmV2ZWFsZWQgcG9pbnRzLiAqL1xuICByZXZlYWxMaWRhckFyb3VuZChvcmlnaW46IFRIUkVFLlZlY3RvcjMsIHJhZGl1czogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCB7IHBvc2l0aW9ucywgcmV2ZWFsZWQsIGNvdW50IH0gPSB0aGlzLmxpZGFyRGF0YTtcbiAgICBjb25zdCByMiA9IHJhZGl1cyAqIHJhZGl1cztcbiAgICBsZXQgbmV3bHlSZXZlYWxlZCA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGlmIChyZXZlYWxlZFtpXSA+PSAwLjk5KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gcG9zaXRpb25zW2kgKiAzXSAtIG9yaWdpbi54O1xuICAgICAgY29uc3QgZHkgPSBwb3NpdGlvbnNbaSAqIDMgKyAxXSAtIG9yaWdpbi55O1xuICAgICAgY29uc3QgZHogPSBwb3NpdGlvbnNbaSAqIDMgKyAyXSAtIG9yaWdpbi56O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5ICsgZHogKiBkeiA8PSByMikge1xuICAgICAgICByZXZlYWxlZFtpXSA9IDEuMDtcbiAgICAgICAgbmV3bHlSZXZlYWxlZCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChuZXdseVJldmVhbGVkID4gMCkge1xuICAgICAgdGhpcy5saWRhckRhdGEucmV2ZWFsZWRDb3VudCArPSBuZXdseVJldmVhbGVkO1xuICAgICAgY29uc3QgYXR0ciA9IHRoaXMucG9pbnRHZW9tLmdldEF0dHJpYnV0ZSgnYVJldmVhbGVkJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgICAgYXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfVxuICAgIHJldHVybiBuZXdseVJldmVhbGVkO1xuICB9XG5cbiAgLyoqIEhpZ2hsaWdodCB2ZXJpZmllZCByb29mIHBvaW50cyBhYm92ZSBhIHN0YWJpbGl0eSB6b25lIGluIGdsb3dpbmcgZW1lcmFsZCBncmVlbi4gKi9cbiAgbWFya1Jvb2ZWZXJpZmllZCh6b25lWDogbnVtYmVyLCB6b25lWjogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgcG9zaXRpb25zLCByZXZlYWxlZCwgY29sb3JzLCBpc1Jvb2ZQb2ludCwgY291bnQgfSA9IHRoaXMubGlkYXJEYXRhO1xuICAgIGNvbnN0IHIyID0gKHJhZGl1cyArIDUuNSkgKiAocmFkaXVzICsgNS41KTtcbiAgICBsZXQgbmV3bHlSZXZlYWxlZCA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGlmICghaXNSb29mUG9pbnRbaV0pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHggPSBwb3NpdGlvbnNbaSAqIDNdIC0gem9uZVg7XG4gICAgICBjb25zdCBkeiA9IHBvc2l0aW9uc1tpICogMyArIDJdIC0gem9uZVo7XG4gICAgICBpZiAoZHggKiBkeCArIGR6ICogZHogPD0gcjIpIHtcbiAgICAgICAgaWYgKHJldmVhbGVkW2ldIDwgMC45OSkge1xuICAgICAgICAgIHJldmVhbGVkW2ldID0gMS4wO1xuICAgICAgICAgIG5ld2x5UmV2ZWFsZWQrKztcbiAgICAgICAgfVxuICAgICAgICBjb2xvcnNbaSAqIDNdID0gMC4yNTtcbiAgICAgICAgY29sb3JzW2kgKiAzICsgMV0gPSAxLjA7XG4gICAgICAgIGNvbG9yc1tpICogMyArIDJdID0gMC42MjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxpZGFyRGF0YS5yZXZlYWxlZENvdW50ICs9IG5ld2x5UmV2ZWFsZWQ7XG4gICAgKHRoaXMucG9pbnRHZW9tLmdldEF0dHJpYnV0ZSgnYVJldmVhbGVkJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlKS5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgKHRoaXMucG9pbnRHZW9tLmdldEF0dHJpYnV0ZSgnYUNvbG9yJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlKS5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gIH1cblxuICBnZXRDb3ZlcmFnZVBlcmNlbnQoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5saWRhckRhdGEuY291bnQgPT09IDApIHJldHVybiAwO1xuICAgIC8vIFNjYWxlIHNsaWdodGx5IHNvIDEwMCUgaXMgcmVhY2hhYmxlIHdpdGhvdXQgaHVudGluZyBldmVyeSBzaW5nbGUgY29ybmVyIGRvdFxuICAgIHJldHVybiBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMubGlkYXJEYXRhLnJldmVhbGVkQ291bnQgLyAodGhpcy5saWRhckRhdGEuY291bnQgKiAwLjgyKSkgKiAxMDApKTtcbiAgfVxuXG4gIC8qKiBSZXNvbHZlIHJvdmVyIHBvc2l0aW9uIGFnYWluc3Qgc2hhZnQgd2FsbHMsIGNhdmVybiB3YWxscywgZmxvb3IsIGFuZCBiYXNhbHQgbGVkZ2VzLiBSZXR1cm5zIHRydWUgaWYgc25hZ2dlZC9jb2xsaWRlZC4gKi9cbiAgcmVzb2x2ZUNvbGxpc2lvbihwb3M6IFRIUkVFLlZlY3RvcjMsIHJhZGl1czogbnVtYmVyKTogeyBoaXRXYWxsOiBib29sZWFuOyBncm91bmRlZDogYm9vbGVhbiB9IHtcbiAgICBjb25zdCBSID0gdGhpcy5jb25maWcuc2hhZnRSYWRpdXMgLSByYWRpdXMgLSAwLjU1O1xuICAgIGNvbnN0IEQgPSB0aGlzLmNvbmZpZy5zaGFmdERlcHRoO1xuICAgIGNvbnN0IGhhbGZXID0gdGhpcy5jb25maWcuY2F2ZXJuV2lkdGggKiAwLjUgLSByYWRpdXMgLSAwLjk7XG4gICAgY29uc3QgY2F2TWluWiA9IC10aGlzLmNvbmZpZy5zaGFmdFJhZGl1cyAtIHRoaXMuY29uZmlnLmNhdmVybkxlbmd0aCArIHJhZGl1cyArIDEuMjtcblxuICAgIGxldCBoaXRXYWxsID0gZmFsc2U7XG4gICAgbGV0IGdyb3VuZGVkID0gZmFsc2U7XG5cbiAgICAvLyBGbG9vciBjbGFtcFxuICAgIGlmIChwb3MueSA8PSAtRCkge1xuICAgICAgcG9zLnkgPSAtRDtcbiAgICAgIGdyb3VuZGVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBTdXJmYWNlIGNsYW1wIChkb24ndCBnbyBoaWdoZXIgdGhhbiByaW0pXG4gICAgaWYgKHBvcy55ID4gMC4xKSB7XG4gICAgICBwb3MueSA9IDAuMTtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgd2hldGhlciByb3ZlciBpcyBpbiBzaGFmdCBvciBpbnNpZGUgdGhlIGxhdmEgdHViZSBjYXZlcm5cbiAgICBjb25zdCBpbkNhdmVybkJhbmQgPSBwb3MueSA8PSAtRCArIHRoaXMuY29uZmlnLmNhdmVybkhlaWdodCAtIDEuNSAmJiBwb3MueiA8IC0yLjI7XG5cbiAgICBpZiAoaW5DYXZlcm5CYW5kKSB7XG4gICAgICAvLyBDYXZlcm4gd2FsbHNcbiAgICAgIGlmIChwb3MueCA8IC1oYWxmVykge1xuICAgICAgICBwb3MueCA9IC1oYWxmVztcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKHBvcy54ID4gaGFsZlcpIHtcbiAgICAgICAgcG9zLnggPSBoYWxmVztcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAocG9zLnogPCBjYXZNaW5aKSB7XG4gICAgICAgIHBvcy56ID0gY2F2TWluWjtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICB9XG4gICAgICAvLyBEb24ndCBnbyB0aHJvdWdoIGNhdmVybiBjZWlsaW5nXG4gICAgICBjb25zdCBtYXhDYXZZID0gLUQgKyB0aGlzLmNvbmZpZy5jYXZlcm5IZWlnaHQgLSAxLjQ7XG4gICAgICBpZiAocG9zLnogPCAtUiAmJiBwb3MueSA+IG1heENhdlkpIHtcbiAgICAgICAgcG9zLnkgPSBtYXhDYXZZO1xuICAgICAgICBoaXRXYWxsID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW5zaWRlIHZlcnRpY2FsIHNoYWZ0IChvciBhdCByaW0pXG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwb3MueCwgcG9zLnopO1xuICAgICAgaWYgKGRpc3QgPiBSKSB7XG4gICAgICAgIGNvbnN0IHNjYWxlID0gUiAvIGRpc3Q7XG4gICAgICAgIHBvcy54ICo9IHNjYWxlO1xuICAgICAgICBwb3MueiAqPSBzY2FsZTtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29sbGlkZSB3aXRoIG92ZXJoYW5naW5nIGxlZGdlcyBpbnNpZGUgdGhlIHNoYWZ0XG4gICAgZm9yIChjb25zdCBsZWRnZSBvZiB0aGlzLmxlZGdlcykge1xuICAgICAgY29uc3QgY3ggPSBNYXRoLm1heChsZWRnZS5taW5YLCBNYXRoLm1pbihwb3MueCwgbGVkZ2UubWF4WCkpO1xuICAgICAgY29uc3QgY3kgPSBNYXRoLm1heChsZWRnZS5taW5ZLCBNYXRoLm1pbihwb3MueSArIDAuNTUsIGxlZGdlLm1heFkpKTtcbiAgICAgIGNvbnN0IGN6ID0gTWF0aC5tYXgobGVkZ2UubWluWiwgTWF0aC5taW4ocG9zLnosIGxlZGdlLm1heFopKTtcblxuICAgICAgY29uc3QgZHggPSBwb3MueCAtIGN4O1xuICAgICAgY29uc3QgZHkgPSBwb3MueSArIDAuNTUgLSBjeTtcbiAgICAgIGNvbnN0IGR6ID0gcG9zLnogLSBjejtcbiAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHkgKyBkeiAqIGR6O1xuXG4gICAgICBpZiAoZDIgPCByYWRpdXMgKiByYWRpdXMpIHtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICAgIC8vIElmIHJvdmVyIGlzIG5lYXIgdGhlIHRvcCBvZiB0aGUgbGVkZ2UsIHJlc3Qgb24gaXRcbiAgICAgICAgaWYgKHBvcy55ID49IGxlZGdlLm1heFkgLSAwLjUpIHtcbiAgICAgICAgICBwb3MueSA9IGxlZGdlLm1heFk7XG4gICAgICAgICAgZ3JvdW5kZWQgPSB0cnVlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFB1c2ggaG9yaXpvbnRhbGx5IGF3YXkgZnJvbSBsZWRnZSBjZW50ZXJcbiAgICAgICAgICBjb25zdCBwdXNoWCA9IHBvcy54IC0gKGxlZGdlLm1pblggKyBsZWRnZS5tYXhYKSAqIDAuNTtcbiAgICAgICAgICBjb25zdCBwdXNoWiA9IHBvcy56IC0gKGxlZGdlLm1pblogKyBsZWRnZS5tYXhaKSAqIDAuNTtcbiAgICAgICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHB1c2hYLCBwdXNoWikgfHwgMTtcbiAgICAgICAgICBwb3MueCArPSAocHVzaFggLyBsZW4pICogMC4xNDtcbiAgICAgICAgICBwb3MueiArPSAocHVzaFogLyBsZW4pICogMC4xNDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB7IGhpdFdhbGwsIGdyb3VuZGVkIH07XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRpc3Bvc2FibGVzKSB7XG4gICAgICBkLmRpc3Bvc2UoKTtcbiAgICB9XG4gICAgdGhpcy5kaXNwb3NhYmxlcyA9IFtdO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNaXNzaW9uQ29uZmlnLCBNaXNzaW9uSWQsIFNjaWVuY2VDYXJkLCBTY2llbmNlQ29uY2VwdElkLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBSZWNvcmQ8TWlzc2lvbklkLCBNaXNzaW9uQ29uZmlnPiA9IHtcbiAgbW9vbjoge1xuICAgIGlkOiAnbW9vbicsXG4gICAgbmFtZTogJ01hcmUgVHJhbnF1aWxsaXRhdGlzJyxcbiAgICBzaXRlTGFiZWw6ICdNT09OIFx1MjAyMiBNQVJFIFRSQU5RVUlMTElUQVRJUycsXG4gICAgZ3Jhdml0eVNjYWxlOiAwLjcyLFxuICAgIHNoYWZ0RGVwdGg6IDM0LFxuICAgIHNoYWZ0UmFkaXVzOiA3LjQsXG4gICAgY2F2ZXJuTGVuZ3RoOiAzMixcbiAgICBjYXZlcm5XaWR0aDogMTYsXG4gICAgY2F2ZXJuSGVpZ2h0OiAxMS41LFxuICAgIHRhcmdldENvdmVyYWdlOiA1NSxcbiAgICBzdGFydGluZ05vZGVzOiAzLFxuICAgIGRlYnJpc0ludGVydmFsOiA2LjUsXG4gICAgc2t5WmVuaXRoOiAnIzA1MDkxNCcsXG4gICAgc2t5SG9yaXpvbjogJyMxNjI0M2QnLFxuICAgIHNreUdyb3VuZDogJyMwZDExMWEnLFxuICAgIGZvZ0NvbG9yOiAnIzEwMWQzMycsXG4gICAgZm9nRGVuc2l0eTogMC4wMTMsXG4gICAgcm9ja1RpbnQ6ICcjYTZiNmNjJyxcbiAgICBzdW5Db2xvcjogJyNmMGY2ZmYnLFxuICAgIGhlbWlTa3k6ICcjOThiZGU4JyxcbiAgICBoZW1pR3JvdW5kOiAnIzNkNGY2YicsXG4gICAgc3RhYmlsaXR5Wm9uZXM6IFtcbiAgICAgIHsgaWQ6ICdtb29uX2FyY2hfMScsIGxhYmVsOiAnRW50cnkgQXJjaCcsIHg6IDAsIHk6IC0zNCwgejogLTEyLCByYWRpdXM6IDMuNCB9LFxuICAgICAgeyBpZDogJ21vb25fdmF1bHRfMicsIGxhYmVsOiAnRGVlcCBMYXZhIFZhdWx0JywgeDogMi41LCB5OiAtMzQsIHo6IC0yNSwgcmFkaXVzOiAzLjYgfSxcbiAgICBdLFxuICAgIG1hZ25ldGljUG9ja2V0czogW1xuICAgICAgeyB4OiAtMy4yLCB5OiAtMzEuNSwgejogLTE3LjUsIHJhZGl1czogNC4yIH0sXG4gICAgXSxcbiAgfSxcbiAgbWFyczoge1xuICAgIGlkOiAnbWFycycsXG4gICAgbmFtZTogJ0Fyc2lhIE1vbnMnLFxuICAgIHNpdGVMYWJlbDogJ01BUlMgXHUyMDIyIEFSU0lBIE1PTlMnLFxuICAgIGdyYXZpdHlTY2FsZTogMS4wLFxuICAgIHNoYWZ0RGVwdGg6IDQyLFxuICAgIHNoYWZ0UmFkaXVzOiA3LjAsXG4gICAgY2F2ZXJuTGVuZ3RoOiA0MCxcbiAgICBjYXZlcm5XaWR0aDogMTYuNSxcbiAgICBjYXZlcm5IZWlnaHQ6IDEyLFxuICAgIHRhcmdldENvdmVyYWdlOiA2NSxcbiAgICBzdGFydGluZ05vZGVzOiA0LFxuICAgIGRlYnJpc0ludGVydmFsOiA0LjgsXG4gICAgc2t5WmVuaXRoOiAnIzM4MWExNCcsXG4gICAgc2t5SG9yaXpvbjogJyNiZDY5NDknLFxuICAgIHNreUdyb3VuZDogJyMyZTFhMTUnLFxuICAgIGZvZ0NvbG9yOiAnIzI5MTcxNCcsXG4gICAgZm9nRGVuc2l0eTogMC4wMTQsXG4gICAgcm9ja1RpbnQ6ICcjY2Y4NTZiJyxcbiAgICBzdW5Db2xvcjogJyNmZmUwYzInLFxuICAgIGhlbWlTa3k6ICcjZGVhMDgyJyxcbiAgICBoZW1pR3JvdW5kOiAnIzU0MzUyYycsXG4gICAgc3RhYmlsaXR5Wm9uZXM6IFtcbiAgICAgIHsgaWQ6ICdtYXJzX2FyY2hfMScsIGxhYmVsOiAnTm9ydGggVHViZSBBcmNoJywgeDogLTIuMiwgeTogLTQyLCB6OiAtMTIsIHJhZGl1czogMy40IH0sXG4gICAgICB7IGlkOiAnbWFyc19hcmNoXzInLCBsYWJlbDogJ0Jhc2FsdCBCcmlkZ2UnLCB4OiAzLjAsIHk6IC00MiwgejogLTIzLCByYWRpdXM6IDMuNCB9LFxuICAgICAgeyBpZDogJ21hcnNfdmF1bHRfMycsIGxhYmVsOiAnQXJzaWEgRGVlcCBDaGFtYmVyJywgeDogLTEuNSwgeTogLTQyLCB6OiAtMzQsIHJhZGl1czogMy42IH0sXG4gICAgXSxcbiAgICBtYWduZXRpY1BvY2tldHM6IFtcbiAgICAgIHsgeDogMi44LCB5OiAtMzkuNSwgejogLTE2LCByYWRpdXM6IDQuMiB9LFxuICAgICAgeyB4OiAtMy40LCB5OiAtMzkuNSwgejogLTI4LCByYWRpdXM6IDQuNSB9LFxuICAgIF0sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU0NJRU5DRV9DQVJEUzogUmVjb3JkPFNjaWVuY2VDb25jZXB0SWQsIFNjaWVuY2VDYXJkPiA9IHtcbiAgc2t5bGlnaHQ6IHtcbiAgICBpZDogJ3NreWxpZ2h0JyxcbiAgICBjYXRlZ29yeTogJ1BsYW5ldGFyeSBHZW9sb2d5JyxcbiAgICB0aXRsZTogJ1ZvbGNhbmljIFNreWxpZ2h0JyxcbiAgICBib2R5OiAnQSBza3lsaWdodCBpcyBhIGdpYW50IG5hdHVyYWwgaG9sZSBpbiB0aGUgcm9vZiBvZiBhbiB1bmRlcmdyb3VuZCBsYXZhIHR1YmUuIFdoZW4gYW5jaWVudCBtb2x0ZW4gbGF2YSBkcmFpbmVkIGF3YXksIHBhcnRzIG9mIHRoZSBjb29sZWQgcm9jayBjZWlsaW5nIGNvbGxhcHNlZCwgb3BlbmluZyBhIHZlcnRpY2FsIHNoYWZ0IGludG8gYSBoaWRkZW4gY2F2ZXJuLicsXG4gICAgcmVhbFdvcmxkRmFjdDogJ1JlYWwgRmFjdDogVGhlIE1hcmUgVHJhbnF1aWxsaXRhdGlzIHBpdCBvbiB0aGUgTW9vbiBzdGF5cyBuZWFyIGEgc3RlYWR5IDE3XHUwMEIwQyAoNjNcdTAwQjBGKSBpbnNpZGUsIHdoaWxlIHRoZSBzdW5ueSBzdXJmYWNlIHN3aW5ncyBmcm9tICsxMjdcdTAwQjBDIHRvIC0xNzNcdTAwQjBDIScsXG4gIH0sXG4gIGJhc2FsdDoge1xuICAgIGlkOiAnYmFzYWx0JyxcbiAgICBjYXRlZ29yeTogJ1ZvbGNhbmljIFJvY2snLFxuICAgIHRpdGxlOiAnQmFzYWx0IExhdmEgVHViZXMnLFxuICAgIGJvZHk6ICdCYXNhbHQgaXMgZGFyaywgaGVhdnkgcm9jayBmb3JtZWQgd2hlbiBydW5ueSB2b2xjYW5pYyBsYXZhIGNvb2xzIGFuZCBoYXJkZW5zLiBUaGljayBiYXNhbHQgY2VpbGluZ3MgYWN0IGxpa2UgbmF0dXJhbCBzdG9uZSBzaGllbGRzIGFib3ZlIHVuZGVyZ3JvdW5kIGNhdmVzLicsXG4gICAgcmVhbFdvcmxkRmFjdDogJ1JlYWwgRmFjdDogSnVzdCBhIGZldyBtZXRlcnMgb2Ygc29saWQgYmFzYWx0IHJvb2YgYmxvY2tzIDEwMCUgb2YgZGFuZ2Vyb3VzIHNvbGFyIHJhZGlhdGlvbiBhbmQgbWljcm9tZXRlb3JpdGVzLCBtYWtpbmcgbGF2YSB0dWJlcyBwcmltZSBzcG90cyBmb3IgZnV0dXJlIGFzdHJvbmF1dCBoYWJpdGF0cy4nLFxuICB9LFxuICBsaWRhcjoge1xuICAgIGlkOiAnbGlkYXInLFxuICAgIGNhdGVnb3J5OiAnUm9ib3RpY3MgJiBTZW5zaW5nJyxcbiAgICB0aXRsZTogJ0xpREFSIFBvaW50LUNsb3VkIE1hcHBpbmcnLFxuICAgIGJvZHk6ICdMaURBUiBzdGFuZHMgZm9yIFwiTGlnaHQgRGV0ZWN0aW9uIGFuZCBSYW5naW5nLlwiIFlvdXIgcm92ZXIgYW5kIGRyb25lIGZpcmUgc2FmZSBsYXNlciBwdWxzZXMgYXQgdGhlIGRhcmsgY2F2ZSB3YWxscyBhbmQgdGltZSBob3cgZmFzdCB0aGUgbGlnaHQgYm91bmNlcyBiYWNrIHRvIGJ1aWxkIGEgZ2xvd2luZyAzRCBtYXAgbWFkZSBvZiB0aG91c2FuZHMgb2YgZG90cy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6ICdSZWFsIEZhY3Q6IFNjaWVudGlzdHMgdXNlIExpREFSIG9uIEVhcnRoIHRvIG1hcCBoaWRkZW4gcmFpbmZvcmVzdCBydWlucyBhbmQgY2F2ZXMsIGFuZCBzcGFjZSBlbmdpbmVlcnMgdGVzdCBjYXZlLW1hcHBpbmcgTGlEQVIgZHJvbmVzIGZvciBmdXR1cmUgTW9vbiBhbmQgTWFycyBtaXNzaW9ucy4nLFxuICB9LFxuICB0ZW5zaW9uOiB7XG4gICAgaWQ6ICd0ZW5zaW9uJyxcbiAgICBjYXRlZ29yeTogJ0VuZ2luZWVyaW5nICYgUGh5c2ljcycsXG4gICAgdGl0bGU6ICdUZXRoZXIgVGVuc2lvbiAmIFJhcHBlbGxpbmcnLFxuICAgIGJvZHk6ICdZb3VyIG1pY3JvLXJvdmVyIGhhbmdzIGZyb20gYSBzdHJvbmcgY2FibGUgYW5jaG9yZWQgdG8gdGhlIHN1cmZhY2UgbGFuZGVyLiBNb3ZpbmcgdG9vIGZhc3QsIHNuYWdnaW5nIG9uIGphZ2dlZCBsZWRnZXMsIG9yIGdldHRpbmcgaGl0IGJ5IGZhbGxpbmcgcm9ja3MgcHVsbHMgaGFyZCBvbiB0aGUgY2FibGVcdTIwMTRyYWlzaW5nIFRldGhlciBUZW5zaW9uLicsXG4gICAgcmVhbFdvcmxkRmFjdDogJ1JlYWwgRmFjdDogVGV0aGVyZWQgY2xpZmYtcmFwcGVsbGluZyByb3ZlcnMgKGxpa2UgTkFTQS9KUEwgY29uY2VwdHMpIHVzZSB0aGUgY2FibGUgZm9yIGJvdGggY2xpbWJpbmcgc2FmZXR5IGFuZCBzZW5kaW5nIHBvd2VyIGFuZCBoaWdoLXNwZWVkIGRhdGEgYmFjayB1cCB0byB0aGUgbGFuZGVyLicsXG4gIH0sXG4gIG1hZ25ldGljOiB7XG4gICAgaWQ6ICdtYWduZXRpYycsXG4gICAgY2F0ZWdvcnk6ICdQbGFuZXRhcnkgUGh5c2ljcycsXG4gICAgdGl0bGU6ICdNYWduZXRpYyBDcnVzdGFsIFBvY2tldHMnLFxuICAgIGJvZHk6ICdDZXJ0YWluIGFuY2llbnQgdm9sY2FuaWMgcm9ja3MgZnJvemUgbWFnbmV0aWMgZmllbGRzIGluc2lkZSB0aGVtIGJpbGxpb25zIG9mIHllYXJzIGFnby4gUGFzc2luZyBuZWFyIGEgc3Ryb25nIG1hZ25ldGljIHBvY2tldCBjYW4gdHVnIG9uIG1ldGFsIGdlYXIsIGNhdXNlIHNlbnNvciBzdGF0aWMsIGFuZCBtYWtlIHlvdXIgcm92ZXIgdXNlIGV4dHJhIGJhdHRlcnkgcG93ZXIuJyxcbiAgICByZWFsV29ybGRGYWN0OiAnUmVhbCBGYWN0OiBOZWl0aGVyIHRoZSBNb29uIG5vciBNYXJzIGhhcyBhIGdsb2JhbCBtYWduZXRpYyBmaWVsZCBsaWtlIEVhcnRoIHRvZGF5LCBidXQgb3JiaXRlcnMgZGlzY292ZXJlZCBsb2NhbGl6ZWQgXCJjcnVzdGFsIG1hZ25ldGljIGFub21hbGllc1wiIGxvY2tlZCBpbnNpZGUgYW5jaWVudCByb2NrcyEnLFxuICB9LFxuICBwb3dlcl9ub2RlOiB7XG4gICAgaWQ6ICdwb3dlcl9ub2RlJyxcbiAgICBjYXRlZ29yeTogJ01pc3Npb24gTG9naXN0aWNzJyxcbiAgICB0aXRsZTogJ1BvcnRhYmxlIFBvd2VyIE5vZGVzJyxcbiAgICBib2R5OiAnRGVlcCBpbnNpZGUgYSBza3lsaWdodCwgc3VubGlnaHQgY2Fubm90IHJlYWNoIHNvbGFyIHBhbmVscy4gRHJvcHBpbmcgYSBQb3J0YWJsZSBQb3dlciBOb2RlIGxlYXZlcyBhIGdsb3dpbmcgYmF0dGVyeSByZWxheSBvbiB0aGUgY2F2ZSBmbG9vciB0aGF0IHJlY2hhcmdlcyB5b3VyIHJvdmVyIGFuZCBzdGFiaWxpemVzIHlvdXIgc3lzdGVtcyBuZWFyYnkuJyxcbiAgICByZWFsV29ybGRGYWN0OiAnUmVhbCBGYWN0OiBSZWFsIHBsYW5ldGFyeSBjYXZlIG1pc3Npb25zIHBsYW4gdG8gZHJvcCBzbWFsbCByZWxheSBiZWFjb25zIGFsb25nIHRoZSB0dW5uZWwgZmxvb3Igc28gcm9ib3RzIGNhbiBzdGF5IHBvd2VyZWQgYW5kIGtlZXAgcmFkaW8gY29udGFjdCBhcm91bmQgcm9ja3kgY29ybmVycy4nLFxuICB9LFxuICBzdGFiaWxpdHk6IHtcbiAgICBpZDogJ3N0YWJpbGl0eScsXG4gICAgY2F0ZWdvcnk6ICdIYWJpdGF0IEVuZ2luZWVyaW5nJyxcbiAgICB0aXRsZTogJ1Jvb2YgU3RhYmlsaXR5IFZlcmlmaWNhdGlvbicsXG4gICAgYm9keTogJ0JlZm9yZSBhc3Ryb25hdXRzIGNhbiBldmVyIGJ1aWxkIGFuIHVuZGVyZ3JvdW5kIGJhc2UsIHJvYm90cyBtdXN0IHNjYW4gdGhlIGxhdmEgdHViZSBjZWlsaW5nIGZvciBjcmFja3Mgb3Igd2VhayBzcG90cy4gSG9sZCBTY2FuIGluc2lkZSBhIGdsb3dpbmcgYmVhY29uIHpvbmUgdG8gbWFwIHRoZSByb29mIGFyY2hlcyBhYm92ZSB5b3UuJyxcbiAgICByZWFsV29ybGRGYWN0OiAnUmVhbCBGYWN0OiBMb3dlciBncmF2aXR5IG9uIHRoZSBNb29uICgxLzZ0aCBvZiBFYXJ0aCkgYW5kIE1hcnMgKDMvOHRocyBvZiBFYXJ0aCkgbGV0cyBuYXR1cmFsIGxhdmEgdHViZXMgZ3JvdyBtdWNoIHdpZGVyIHRoYW4gb24gRWFydGhcdTIwMTRiaWcgZW5vdWdoIHRvIGZpdCBlbnRpcmUgY2l0eSBibG9ja3MhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ2Rlc2NlbmQnLFxuICAgIGxhYmVsOiAnVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMSBvZiA0JyxcbiAgICBkZXNrdG9wVGV4dDogJ0hvbGQgU0hJRlQgdG8gbG93ZXIgdGhlIHJvdmVyIGRvd24gaW50byB0aGUgdm9sY2FuaWMgc2t5bGlnaHQgc2hhZnQgKHVzZSBXQVNEIHRvIHN0ZWVyKS4nLFxuICAgIHRvdWNoVGV4dDogJ0hvbGQgTE9XRVIgb24gdGhlIHJpZ2h0IHRvIHJhcHBlbCBkb3duIHRoZSBza3lsaWdodCBzaGFmdCAoZHJhZyBsZWZ0IHBhZCB0byBzdGVlcikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGlkYXInLFxuICAgIGxhYmVsOiAnVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMiBvZiA0JyxcbiAgICBkZXNrdG9wVGV4dDogJ1ByZXNzIEUgKG9yIGNsaWNrIExpREFSIFNjYW4pIHRvIGZpcmUgYSBnbG93aW5nIGN5YW4gcHVsc2UgYW5kIG1hcCB0aGUgZGFyayBiYXNhbHQgd2FsbHMhJyxcbiAgICB0b3VjaFRleHQ6ICdUYXAgTGlEQVIgU2NhbiB0byBmaXJlIGEgZ2xvd2luZyBjeWFuIHB1bHNlIGFuZCBtYXAgdGhlIGRhcmsgYmFzYWx0IHdhbGxzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Bvd2VyX25vZGUnLFxuICAgIGxhYmVsOiAnVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMyBvZiA0JyxcbiAgICBkZXNrdG9wVGV4dDogJ1dhdGNoIFRldGhlciBUZW5zaW9uISBQYXVzZSBpZiBpdCB0dXJucyBvcmFuZ2UuIFByZXNzIEYgKG9yIERyb3AgTm9kZSkgdG8gcGxhY2UgYSBQb3dlciBOb2RlLicsXG4gICAgdG91Y2hUZXh0OiAnV2F0Y2ggVGV0aGVyIFRlbnNpb24hIFBhdXNlIGlmIGl0IHR1cm5zIG9yYW5nZS4gVGFwIERyb3AgTm9kZSB0byBwbGFjZSBhIFBvd2VyIE5vZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhYmlsaXR5JyxcbiAgICBsYWJlbDogJ1R1dG9yaWFsIFx1MjAyMiBTdGVwIDQgb2YgNCcsXG4gICAgZGVza3RvcFRleHQ6ICdEcml2ZSB0byBhIGdsb3dpbmcgZ29sZCBTdGFiaWxpdHkgQmVhY29uIG9uIHRoZSBjYXZlIGZsb29yIGFuZCBIT0xEIEUgdG8gdmVyaWZ5IHRoZSByb29mIScsXG4gICAgdG91Y2hUZXh0OiAnRHJpdmUgdG8gYSBnbG93aW5nIGdvbGQgU3RhYmlsaXR5IEJlYWNvbiBvbiB0aGUgY2F2ZSBmbG9vciBhbmQgSE9MRCBMaURBUiBTY2FuIHRvIHZlcmlmeSB0aGUgcm9vZiEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBNSVNTSU9OUywgU0NJRU5DRV9DQVJEUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL21pc3Npb25zJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIE1pc3Npb25JZCwgU2NpZW5jZUNvbmNlcHRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU2VsZWN0TWlzc2lvbihpZDogTWlzc2lvbklkKTogdm9pZDtcbiAgb25TdGFydE1pc3Npb24oaWQ6IE1pc3Npb25JZCk6IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBvbk9wZW5HdWlkZSgpOiB2b2lkO1xuICBvbkNsb3NlU2NpZW5jZSgpOiB2b2lkO1xuICBvblNraXBUdXRvcmlhbCgpOiB2b2lkO1xuICBvblNjYW5QcmVzcygpOiB2b2lkO1xuICBvblNjYW5SZWxlYXNlKCk6IHZvaWQ7XG4gIG9uRHJvcE5vZGUoKTogdm9pZDtcbiAgb25XaW5jaElucHV0KGRpcjogbnVtYmVyKTogdm9pZDtcbiAgb25Ub3VjaE1vdmUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkO1xuICBvblJlc3VsdFByaW1hcnkoKTogdm9pZDtcbiAgb25SZXN1bHRNZW51KCk6IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHNlbGVjdGVkTWlzc2lvbjogTWlzc2lvbklkID0gJ21vb24nO1xuICBwcml2YXRlIGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHNpdGVOYW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNpdGUtbmFtZScpITtcbiAgcHJpdmF0ZSBvYmplY3RpdmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlJykhO1xuICBwcml2YXRlIGRlcHRoRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRlcHRoJykhO1xuICBwcml2YXRlIGNvdmVyYWdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvdmVyYWdlJykhO1xuICBwcml2YXRlIHN0YWJpbGl0eUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFiaWxpdHknKSE7XG4gIHByaXZhdGUgdGVuc2lvblZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW5zaW9uLXZhbCcpITtcbiAgcHJpdmF0ZSB0ZW5zaW9uQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRlbnNpb24tYmFyJykhO1xuICBwcml2YXRlIGJhdHRlcnlWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmF0dGVyeS12YWwnKSE7XG4gIHByaXZhdGUgYmF0dGVyeUJhckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXR0ZXJ5LWJhcicpITtcbiAgcHJpdmF0ZSBub2Rlc1ZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ub2Rlcy12YWwnKSE7XG4gIHByaXZhdGUgYWxlcnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0cmlwJykhO1xuICBwcml2YXRlIHR1dExhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtbGFiZWwnKSE7XG4gIHByaXZhdGUgdHV0VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzY2llbmNlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc2NpZW5jZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLXRhZycpITtcbiAgcHJpdmF0ZSBzY2llbmNlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NpZW5jZS10aXRsZScpITtcbiAgcHJpdmF0ZSBzY2llbmNlQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLWJvZHknKSE7XG4gIHByaXZhdGUgc2NpZW5jZUZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NpZW5jZS1mYWN0JykhO1xuXG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZXN1bHRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSByZXNDb3ZlcmFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtY292ZXJhZ2UnKSE7XG4gIHByaXZhdGUgcmVzU3RhYmlsaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1zdGFiaWxpdHknKSE7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICBwcml2YXRlIGJ0blJlc3VsdFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1wcmltYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b3VjaFBhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3VjaC1wYWQnKSE7XG4gIHByaXZhdGUgdG91Y2hLbm9iID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvdWNoLWtub2InKSE7XG4gIHByaXZhdGUgdG91Y2hXaW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3VjaC13aW5jaCcpITtcblxuICBwcml2YXRlIGFjdGl2ZVRvdWNoSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gTWlzc2lvbiBzZWxlY3QgY2FyZHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1pc3Npb24tb3B0aW9uJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQubWlzc2lvbiBhcyBNaXNzaW9uSWQ7XG4gICAgICAgIGlmICghaWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5zZXRTZWxlY3RlZE1pc3Npb24oaWQpO1xuICAgICAgICB0aGlzLmNiLm9uU2VsZWN0TWlzc2lvbihpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TWlzc2lvbih0aGlzLnNlbGVjdGVkTWlzc2lvbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU0ZYIE9uJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uT3Blbkd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNjaWVuY2Utb2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVTY2llbmNlQ2FyZCgpO1xuICAgICAgdGhpcy5jYi5vbkNsb3NlU2NpZW5jZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdHJpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25Ta2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIFNjYW4gYnV0dG9uIChzdXBwb3J0cyBjbGljayB0YXAgYW5kIHByZXNzLWFuZC1ob2xkIGZvciBzdGFiaWxpdHkgc2NhbilcbiAgICBjb25zdCBidG5TY2FuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zY2FuJykhO1xuICAgIGJ0blNjYW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYnRuU2Nhbi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuY2Iub25TY2FuUHJlc3MoKTtcbiAgICB9KTtcbiAgICBjb25zdCBlbmRTY2FuID0gKCkgPT4ge1xuICAgICAgYnRuU2Nhbi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuY2Iub25TY2FuUmVsZWFzZSgpO1xuICAgIH07XG4gICAgYnRuU2Nhbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRTY2FuKTtcbiAgICBidG5TY2FuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIGVuZFNjYW4pO1xuICAgIGJ0blNjYW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFNjYW4pO1xuXG4gICAgLy8gRHJvcCBQb3dlciBOb2RlIGJ1dHRvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbm9kZScpIS5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNiLm9uRHJvcE5vZGUoKTtcbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB3aW5jaCBidXR0b25zXG4gICAgY29uc3QgYmluZFdpbmNoQnRuID0gKGlkOiBzdHJpbmcsIGRpcjogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSE7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZWwuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICAgIHRoaXMuY2Iub25XaW5jaElucHV0KGRpcik7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgICB0aGlzLmNiLm9uV2luY2hJbnB1dCgwKTtcbiAgICAgIH07XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBzdG9wKTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIHN0b3ApO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHN0b3ApO1xuICAgIH07XG4gICAgYmluZFdpbmNoQnRuKCdidG4tcmVlbC11cCcsIDEpO1xuICAgIGJpbmRXaW5jaEJ0bignYnRuLXJlZWwtZG93bicsIC0xKTtcblxuICAgIC8vIE1vYmlsZSB2aXJ0dWFsIGpveXN0aWNrIHBhZFxuICAgIHRoaXMudG91Y2hQYWQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hY3RpdmVUb3VjaElkID0gZS5wb2ludGVySWQ7XG4gICAgICB0aGlzLnRvdWNoUGFkLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgIHRoaXMudXBkYXRlVG91Y2hLbm9iKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcbiAgICB0aGlzLnRvdWNoUGFkLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnBvaW50ZXJJZCAhPT0gdGhpcy5hY3RpdmVUb3VjaElkKSByZXR1cm47XG4gICAgICB0aGlzLnVwZGF0ZVRvdWNoS25vYihlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgY29uc3QgZW5kUGFkID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKGUucG9pbnRlcklkICE9PSB0aGlzLmFjdGl2ZVRvdWNoSWQpIHJldHVybjtcbiAgICAgIHRoaXMuYWN0aXZlVG91Y2hJZCA9IG51bGw7XG4gICAgICB0aGlzLnRvdWNoS25vYi5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlKDBweCwgMHB4KSc7XG4gICAgICB0aGlzLmNiLm9uVG91Y2hNb3ZlKDAsIDApO1xuICAgIH07XG4gICAgdGhpcy50b3VjaFBhZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRQYWQpO1xuICAgIHRoaXMudG91Y2hQYWQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFBhZCk7XG5cbiAgICAvLyBSZXN1bHQgYnV0dG9uc1xuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25SZXN1bHRQcmltYXJ5KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtbWVudScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25SZXN1bHRNZW51KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvdWNoS25vYihjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnRvdWNoUGFkLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGN4ID0gcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgbWF4UiA9IHJlY3Qud2lkdGggKiAwLjM2O1xuICAgIGxldCBkeCA9IGNsaWVudFggLSBjeDtcbiAgICBsZXQgZHkgPSBjbGllbnRZIC0gY3k7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA+IG1heFIpIHtcbiAgICAgIGR4ID0gKGR4IC8gZGlzdCkgKiBtYXhSO1xuICAgICAgZHkgPSAoZHkgLyBkaXN0KSAqIG1heFI7XG4gICAgfVxuICAgIHRoaXMudG91Y2hLbm9iLnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoJHtkeH1weCwgJHtkeX1weClgO1xuICAgIHRoaXMuY2Iub25Ub3VjaE1vdmUoZHggLyBtYXhSLCBkeSAvIG1heFIpO1xuICB9XG5cbiAgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQuc2V0QXR0cmlidXRlKCdkYXRhLWdhdGUnLCAncmVhZHknKTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0xhdW5jaCBFeHBlZGl0aW9uJztcbiAgfVxuXG4gIHNldFNlbGVjdGVkTWlzc2lvbihpZDogTWlzc2lvbklkKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZE1pc3Npb24gPSBpZDtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1pc3Npb24tb3B0aW9uJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5taXNzaW9uID09PSBpZCk7XG4gICAgfSk7XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NpZW5jZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0cmlwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWxlcnRFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy50b3VjaFBhZC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtdG91Y2gnKTtcbiAgICB0aGlzLnRvdWNoV2luY2guY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlLXRvdWNoJyk7XG4gIH1cblxuICBzaG93UGxheWluZyhtaXNzaW9uSWQ6IE1pc3Npb25JZCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpdGVOYW1lRWwudGV4dENvbnRlbnQgPSBNSVNTSU9OU1ttaXNzaW9uSWRdLnNpdGVMYWJlbDtcbiAgICB0aGlzLnRvdWNoUGFkLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZS10b3VjaCcpO1xuICAgIHRoaXMudG91Y2hXaW5jaC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUtdG91Y2gnKTtcbiAgfVxuXG4gIHVwZGF0ZVR1dG9yaWFsKHN0ZXBJbmRleDogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmIChzdGVwSW5kZXggPT09IG51bGwgfHwgc3RlcEluZGV4ID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0cmlwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dExhYmVsRWwudGV4dENvbnRlbnQgPSBzdGVwLmxhYmVsO1xuICAgIHRoaXMudHV0VGV4dEVsLnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZSA/IHN0ZXAudG91Y2hUZXh0IDogc3RlcC5kZXNrdG9wVGV4dDtcbiAgICB0aGlzLnR1dG9yaWFsU3RyaXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93U2NpZW5jZUNhcmQoY29uY2VwdElkOiBTY2llbmNlQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IFNDSUVOQ0VfQ0FSRFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLnNjaWVuY2VUYWcudGV4dENvbnRlbnQgPSBgRmllbGQgR3VpZGUgXHUyMDIyICR7Y2FyZC5jYXRlZ29yeX1gO1xuICAgIHRoaXMuc2NpZW5jZVRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLnNjaWVuY2VCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMuc2NpZW5jZUZhY3QudGV4dENvbnRlbnQgPSBjYXJkLnJlYWxXb3JsZEZhY3Q7XG4gICAgdGhpcy5zY2llbmNlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVTY2llbmNlQ2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjaWVuY2VPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd1Jlc3VsdChvcHRzOiB7XG4gICAgdmljdG9yeTogYm9vbGVhbjtcbiAgICBtaXNzaW9uOiBNaXNzaW9uSWQ7XG4gICAgY292ZXJhZ2U6IG51bWJlcjtcbiAgICBzdGFiaWxpdHlEb25lOiBudW1iZXI7XG4gICAgc3RhYmlsaXR5VG90YWw6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIHJlYXNvbj86IHN0cmluZztcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxTdHJpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvdWNoUGFkLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZS10b3VjaCcpO1xuICAgIHRoaXMudG91Y2hXaW5jaC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtdG91Y2gnKTtcblxuICAgIGlmIChvcHRzLnZpY3RvcnkpIHtcbiAgICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gJ0V4cGVkaXRpb24gU3VjY2Vzcyc7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gYCR7TUlTU0lPTlNbb3B0cy5taXNzaW9uXS5uYW1lfSBNYXBwZWQhYDtcbiAgICAgIHRoaXMucmVzdWx0U3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAgICdZb3VyIHRldGhlcmVkIHJvdmVyIHJldHVybmVkIHNhZmVseSB0byB0aGUgc3VyZmFjZSBsYW5kZXIgd2l0aCBhIHZlcmlmaWVkIDNEIExpREFSIGxhdmEgdHViZSBtYXAgcmVhZHkgZm9yIGZ1dHVyZSBhc3Ryb25hdXQgaGFiaXRhdCBwbGFubmluZy4nO1xuICAgICAgdGhpcy5idG5SZXN1bHRQcmltYXJ5LnRleHRDb250ZW50ID0gb3B0cy5taXNzaW9uID09PSAnbW9vbicgPyAnRGVwbG95IHRvIE1hcnMgKEFyc2lhIE1vbnMpJyA6ICdSZXBsYXkgTWlzc2lvbic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gJ1RldGhlciBGYWlsdXJlJztcbiAgICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSAnVGV0aGVyIENhYmxlIFNuYXBwZWQhJztcbiAgICAgIHRoaXMucmVzdWx0U3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAgIG9wdHMucmVhc29uIHx8ICdUZXRoZXIgdGVuc2lvbiByZWFjaGVkIDEwMCUuIEVhc2Ugb2ZmIHNwZWVkIGFyb3VuZCBsZWRnZXMgYW5kIGRvZGdlIGZhbGxpbmcgZGVicmlzIHRvIGtlZXAgdGhlIGNhYmxlIHNhZmUuJztcbiAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdSZXRyeSBGcm9tIENoZWNrcG9pbnQnO1xuICAgIH1cblxuICAgIHRoaXMucmVzQ292ZXJhZ2UudGV4dENvbnRlbnQgPSBgJHtvcHRzLmNvdmVyYWdlfSVgO1xuICAgIHRoaXMucmVzU3RhYmlsaXR5LnRleHRDb250ZW50ID0gYCR7b3B0cy5zdGFiaWxpdHlEb25lfS8ke29wdHMuc3RhYmlsaXR5VG90YWx9YDtcbiAgICB0aGlzLnJlc1Njb3JlLnRleHRDb250ZW50ID0gYCR7b3B0cy5zY29yZX1gO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHVwZGF0ZUh1ZChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLm9iamVjdGl2ZUVsLnRleHRDb250ZW50ID0gc3RhdGUub2JqZWN0aXZlO1xuICAgIHRoaXMuZGVwdGhFbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmRlcHRoLnRvRml4ZWQoMSl9bWA7XG4gICAgdGhpcy5jb3ZlcmFnZUVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuY292ZXJhZ2V9JSAvICR7c3RhdGUudGFyZ2V0Q292ZXJhZ2V9JWA7XG4gICAgdGhpcy5jb3ZlcmFnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzdGF0ZS5jb3ZlcmFnZSA+PSBzdGF0ZS50YXJnZXRDb3ZlcmFnZSk7XG5cbiAgICB0aGlzLnN0YWJpbGl0eUVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc3RhYmlsaXR5RG9uZX0vJHtzdGF0ZS5zdGFiaWxpdHlUb3RhbH1gO1xuICAgIHRoaXMuc3RhYmlsaXR5RWwuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHN0YXRlLnN0YWJpbGl0eURvbmUgPj0gc3RhdGUuc3RhYmlsaXR5VG90YWwpO1xuXG4gICAgY29uc3QgdCA9IE1hdGgucm91bmQoc3RhdGUudGVuc2lvbik7XG4gICAgdGhpcy50ZW5zaW9uVmFsRWwudGV4dENvbnRlbnQgPSBgJHt0fSVgO1xuICAgIHRoaXMudGVuc2lvbkJhckVsLnN0eWxlLndpZHRoID0gYCR7dH0lYDtcbiAgICB0aGlzLnRlbnNpb25CYXJFbC5jbGFzc05hbWUgPSAnbWV0ZXItZmlsbCAnICsgKHQgPj0gNzAgPyAndGVuc2lvbi1jcml0JyA6IHQgPj0gNDIgPyAndGVuc2lvbi13YXJuJyA6ICd0ZW5zaW9uLW9rJyk7XG5cbiAgICBjb25zdCBiID0gTWF0aC5yb3VuZChzdGF0ZS5iYXR0ZXJ5KTtcbiAgICB0aGlzLmJhdHRlcnlWYWxFbC50ZXh0Q29udGVudCA9IGAke2J9JWA7XG4gICAgdGhpcy5iYXR0ZXJ5QmFyRWwuc3R5bGUud2lkdGggPSBgJHtifSVgO1xuICAgIHRoaXMuYmF0dGVyeUJhckVsLmNsYXNzTmFtZSA9ICdtZXRlci1maWxsICcgKyAoYiA8PSAyNSA/ICdiYXR0ZXJ5LWxvdycgOiAnYmF0dGVyeS1vaycpO1xuXG4gICAgdGhpcy5ub2Rlc1ZhbEVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUubm9kZXNMZWZ0fWA7XG5cbiAgICAvLyBDb250ZXh0dWFsIGFsZXJ0IGJhbm5lclxuICAgIGxldCBhbGVydE1zZyA9ICcnO1xuICAgIGxldCBhbGVydENsYXNzID0gJyc7XG4gICAgaWYgKHN0YXRlLnRlbnNpb24gPj0gNzApIHtcbiAgICAgIGFsZXJ0TXNnID0gJ1dBUk5JTkc6IEhpZ2ggVGV0aGVyIFRlbnNpb24hIFBhdXNlIG9yIHJlZWwgc2xvd2x5IHRvIGVhc2UgY2FibGUuJztcbiAgICAgIGFsZXJ0Q2xhc3MgPSAnZGFuZ2VyJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmluU3RhYmlsaXR5Wm9uZSkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5zdGFiaWxpdHlQcm9ncmVzcyAqIDEwMCk7XG4gICAgICBhbGVydE1zZyA9XG4gICAgICAgIHBjdCA+IDBcbiAgICAgICAgICA/IGBTY2FubmluZyBSb29mIFN0YWJpbGl0eS4uLiAke3BjdH0lYFxuICAgICAgICAgIDogdGhpcy5pc0NvYXJzZVxuICAgICAgICAgID8gJ0hPTEQgTGlEQVIgU2NhbiB0byB2ZXJpZnkgbGF2YSB0dWJlIHJvb2Ygc3RhYmlsaXR5ISdcbiAgICAgICAgICA6ICdIT0xEIEUgKG9yIExpREFSIFNjYW4pIHRvIHZlcmlmeSBsYXZhIHR1YmUgcm9vZiBzdGFiaWxpdHkhJztcbiAgICAgIGFsZXJ0Q2xhc3MgPSAnJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmluTWFnbmV0aWNQb2NrZXQpIHtcbiAgICAgIGFsZXJ0TXNnID0gJ01BR05FVElDIFBPQ0tFVDogU2Vuc29yIGludGVyZmVyZW5jZSAmIGluY3JlYXNlZCBwb3dlciBkcmFpbiEnO1xuICAgICAgYWxlcnRDbGFzcyA9ICdtYWcnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUubmVhclBvd2VyTm9kZSkge1xuICAgICAgYWxlcnRNc2cgPSAnUE9XRVIgTk9ERSBMSU5LRUQ6IFJlY2hhcmdpbmcgYmF0dGVyeSAmIHN0YWJpbGl6aW5nIHRldGhlcic7XG4gICAgICBhbGVydENsYXNzID0gJyc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5iYXR0ZXJ5IDw9IDIyKSB7XG4gICAgICBhbGVydE1zZyA9ICdMT1cgUE9XRVI6IERyb3AgYSBQb3dlciBOb2RlIChGKSBvciByZXR1cm4gdG8gYSBwbGFjZWQgbm9kZSEnO1xuICAgICAgYWxlcnRDbGFzcyA9ICd3YXJuJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnJlYWR5VG9SZXR1cm4pIHtcbiAgICAgIGFsZXJ0TXNnID0gJ0FsbCBjYXZlIGRhdGEgY29sbGVjdGVkISBIb2xkIFNQQUNFIC8gUmVlbCBVcCB0byByZXR1cm4gdG8gdGhlIHN1cmZhY2UgbGFuZGVyLic7XG4gICAgICBhbGVydENsYXNzID0gJyc7XG4gICAgfVxuXG4gICAgaWYgKGFsZXJ0TXNnKSB7XG4gICAgICB0aGlzLmFsZXJ0RWwudGV4dENvbnRlbnQgPSBhbGVydE1zZztcbiAgICAgIHRoaXMuYWxlcnRFbC5jbGFzc05hbWUgPSBgdmlzaWJsZSAke2FsZXJ0Q2xhc3N9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGVydEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgdHlwZSB7IEVmZmVjdENvbXBvc2VyIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL0VmZmVjdENvbXBvc2VyLmpzJztcblxuZXhwb3J0IGludGVyZmFjZSBXYXJtdXBPcHRpb25zIHtcbiAgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgY2FtZXJhOiBUSFJFRS5DYW1lcmE7XG4gIGNvbXBvc2VyPzogRWZmZWN0Q29tcG9zZXI7XG4gIGRlZmVycmVkT2JqZWN0cz86IFRIUkVFLk9iamVjdDNEW107XG4gIHRleHR1cmVzPzogVEhSRUUuVGV4dHVyZVtdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gd2FybXVwU2hhZGVycyh7XG4gIHJlbmRlcmVyLFxuICBzY2VuZSxcbiAgY2FtZXJhLFxuICBjb21wb3NlcixcbiAgZGVmZXJyZWRPYmplY3RzID0gW10sXG4gIHRleHR1cmVzID0gW10sXG59OiBXYXJtdXBPcHRpb25zKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNhdmVkU3RhdGU6IEFycmF5PHtcbiAgICBvYmo6IFRIUkVFLk9iamVjdDNEO1xuICAgIHZpc2libGU6IGJvb2xlYW47XG4gICAgZnJ1c3R1bUN1bGxlZDogYm9vbGVhbjtcbiAgfT4gPSBbXTtcblxuICBjb25zdCBsaXZlVmlzaWJsZUxpZ2h0cyA9IG5ldyBTZXQ8VEhSRUUuTGlnaHQ+KCk7XG4gIHNjZW5lLnRyYXZlcnNlVmlzaWJsZSgob2JqKSA9PiB7XG4gICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSBsaXZlVmlzaWJsZUxpZ2h0cy5hZGQob2JqKTtcbiAgfSk7XG5cbiAgY29uc3Qgc3RhZ2luZ0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHN0YWdpbmdHcm91cC5uYW1lID0gJ19TaGFkZXJXYXJtdXBTdGFnaW5nJztcbiAgZm9yIChjb25zdCBvYmogb2YgZGVmZXJyZWRPYmplY3RzKSB7XG4gICAgaWYgKCFvYmoucGFyZW50KSBzdGFnaW5nR3JvdXAuYWRkKG9iaik7XG4gIH1cbiAgaWYgKHN0YWdpbmdHcm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSBzY2VuZS5hZGQoc3RhZ2luZ0dyb3VwKTtcblxuICBjb25zdCBwcmV2VGFyZ2V0ID0gcmVuZGVyZXIuZ2V0UmVuZGVyVGFyZ2V0KCk7XG4gIGNvbnN0IHVzZXNPZmZzY3JlZW5QYXNzID1cbiAgICBjb21wb3NlciAhPT0gdW5kZWZpbmVkICYmXG4gICAgY29tcG9zZXIucGFzc2VzLmZpbHRlcigocGFzcykgPT4gcGFzcy5lbmFibGVkKS5sZW5ndGggPiAxO1xuXG4gIHRyeSB7XG4gICAgc2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSB7XG4gICAgICAgIGlmIChvYmoudmlzaWJsZSAmJiAhbGl2ZVZpc2libGVMaWdodHMuaGFzKG9iaikpIHtcbiAgICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgICAgb2JqLFxuICAgICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBvYmoudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5DYW1lcmEpIHJldHVybjtcbiAgICAgIGlmICghb2JqLnZpc2libGUgfHwgb2JqLmZydXN0dW1DdWxsZWQpIHtcbiAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICBvYmosXG4gICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgIH0pO1xuICAgICAgICBvYmoudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIG9iai5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHRleCBvZiB0ZXh0dXJlcykgcmVuZGVyZXIuaW5pdFRleHR1cmUodGV4KTtcblxuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcyAmJiBjb21wb3Nlcikge1xuICAgICAgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KGNvbXBvc2VyLnJlYWRCdWZmZXIpO1xuICAgIH1cbiAgICBhd2FpdCByZW5kZXJlci5jb21waWxlQXN5bmMoc2NlbmUsIGNhbWVyYSk7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG5cbiAgICBpZiAoY29tcG9zZXIpIGNvbXBvc2VyLnJlbmRlcigpO1xuICAgIGVsc2UgcmVuZGVyZXIucmVuZGVyKHNjZW5lLCBjYW1lcmEpO1xuXG4gICAgYXdhaXQgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiByZXNvbHZlKCkpKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MpIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChwcmV2VGFyZ2V0KTtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHNhdmVkU3RhdGUpIHtcbiAgICAgIGVudHJ5Lm9iai52aXNpYmxlID0gZW50cnkudmlzaWJsZTtcbiAgICAgIGVudHJ5Lm9iai5mcnVzdHVtQ3VsbGVkID0gZW50cnkuZnJ1c3R1bUN1bGxlZDtcbiAgICB9XG4gICAgaWYgKHN0YWdpbmdHcm91cC5wYXJlbnQpIHtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2YgWy4uLnN0YWdpbmdHcm91cC5jaGlsZHJlbl0pIHN0YWdpbmdHcm91cC5yZW1vdmUoY2hpbGQpO1xuICAgICAgc2NlbmUucmVtb3ZlKHN0YWdpbmdHcm91cCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU2t5bGlnaHRHYW1lIH0gZnJvbSAnLi9nYW1lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICBjb25zdCBnYW1lID0gbmV3IFNreWxpZ2h0R2FtZShjYW52YXMpO1xuICBhd2FpdCBnYW1lLmluaXQoKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXO0FBQ3ZCLFNBQVMsa0JBQWtCO0FBQzNCLFNBQVMsc0JBQXNCO0FBQy9CLFNBQVMsa0JBQWtCO0FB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
