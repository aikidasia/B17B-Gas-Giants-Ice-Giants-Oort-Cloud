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

  // src/physics.ts
  function computeFunnelMetrics(world, width, height, isCompact) {
    const cx = width * 0.5;
    const isPortrait = height > width;
    const rimY = isPortrait ? height * 0.32 : isCompact ? height * 0.27 : height * 0.26;
    const maxDepth = isPortrait ? height * 0.25 : isCompact ? height * 0.36 : height * 0.5;
    const depthPx = Math.max(24, maxDepth * world.depthNorm);
    const halfSpanX = Math.min(width * 0.44, 540);
    const baseNeck = Math.min(width * 0.135, 138);
    const neckPx = Math.max(36, baseNeck * world.neckNorm);
    const coreRadius = Math.max(8, Math.min(22, 8 + world.depthNorm * 13));
    const centerY = rimY + depthPx;
    return {
      cx,
      rimY,
      depthPx,
      neckPx,
      coreRadius,
      centerY,
      steepness: world.steepness,
      halfSpanX
    };
  }
  function sampleFunnelY(dx, metrics) {
    const r = Math.abs(dx);
    const denom = 1 + Math.pow(r / metrics.neckPx, metrics.steepness);
    return metrics.rimY + metrics.depthPx / denom;
  }
  function getLaunchOrigin(metrics) {
    return {
      x: metrics.cx,
      y: metrics.centerY - metrics.coreRadius - 10
    };
  }
  function computeTrajectoryPreview(world, metrics, launchVelocityKmS, launchAngleDeg) {
    const origin = getLaunchOrigin(metrics);
    const vEsc = Math.max(world.escapeVelocityKmS, 1e-4);
    const ratio = Math.max(0, launchVelocityKmS / vEsc);
    const willEscape = ratio >= 0.999;
    const efficiency = willEscape ? Math.min(1, 1 / Math.max(ratio, 1)) : 0;
    let efficiencyLabel = "SUB-ESCAPE";
    if (willEscape) {
      if (ratio <= 1.08) efficiencyLabel = "OPTIMAL FUEL";
      else if (ratio <= 1.25) efficiencyLabel = "GOOD FUEL";
      else efficiencyLabel = "EXCESS FUEL";
    }
    const angleRad = launchAngleDeg * Math.PI / 180;
    const cosA = Math.cos(angleRad);
    const sinA = Math.sin(angleRad);
    const ascentPoints = [];
    const slideBackPoints = [];
    let escapeCrossPoint = null;
    if (willEscape) {
      const steps = 48;
      const excess = Math.min(ratio - 1, 1);
      const topTargetY = Math.max(18, metrics.rimY - Math.min(130, metrics.rimY * 0.72));
      const horizontalReach = metrics.neckPx * (1.25 + cosA * 1.95) * (1 - excess * 0.16);
      const totalClimb = origin.y - topTargetY;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bend = Math.pow(t, 1.15);
        const x = origin.x + horizontalReach * (cosA * t * 0.65 + bend * (0.45 + 0.55 * cosA));
        const yProgress = Math.pow(t, 0.86 - excess * 0.08) * (0.82 + 0.18 * sinA);
        const rawY = origin.y - totalClimb * Math.min(1.12, yProgress / 0.96);
        const floorY = sampleFunnelY(x - metrics.cx, metrics) - 10;
        const y = Math.min(rawY, floorY);
        const pt = { x, y };
        ascentPoints.push(pt);
        if (!escapeCrossPoint && y <= metrics.rimY) {
          escapeCrossPoint = pt;
        }
      }
      const apexPoint2 = ascentPoints[ascentPoints.length - 1];
      return {
        willEscape: true,
        ratio,
        efficiency,
        efficiencyLabel,
        ascentPoints,
        slideBackPoints,
        apexPoint: apexPoint2,
        escapeCrossPoint
      };
    }
    const climbFraction = Math.min(0.93, Math.pow(Math.max(ratio, 0.04), 1.25) * 0.94);
    const maxDx = Math.min(
      metrics.halfSpanX * 0.88,
      metrics.neckPx * (0.4 + 2.15 * climbFraction) * (0.65 + 0.65 * cosA)
    );
    const funnelAtApex = sampleFunnelY(maxDx, metrics);
    const apexClearance = Math.min(34, (14 + 26 * sinA) * climbFraction);
    const apexY = Math.max(metrics.rimY + 12, funnelAtApex - apexClearance);
    const apexPoint = {
      x: origin.x + maxDx,
      y: Math.min(origin.y - 6, apexY)
    };
    const ascentSteps = 30;
    const ctrlX = origin.x + maxDx * (0.32 + 0.2 * cosA);
    const ctrlY = Math.min(
      origin.y - 16,
      apexPoint.y - (18 + 38 * sinA * climbFraction)
    );
    for (let i = 0; i <= ascentSteps; i++) {
      const t = i / ascentSteps;
      const inv = 1 - t;
      const x = inv * inv * origin.x + 2 * inv * t * ctrlX + t * t * apexPoint.x;
      let y = inv * inv * origin.y + 2 * inv * t * ctrlY + t * t * apexPoint.y;
      const floorY = sampleFunnelY(x - metrics.cx, metrics) - 7;
      y = Math.min(y, floorY);
      ascentPoints.push({ x, y });
    }
    const slideSteps = 30;
    for (let i = 0; i <= slideSteps; i++) {
      const t = i / slideSteps;
      const ease = t * t * 0.45 + t * 0.55;
      const dx = maxDx * (1 - ease);
      const x = metrics.cx + dx;
      const clearance = apexClearance * Math.pow(1 - t, 2.2) + 8 * (1 - t);
      const wallY = sampleFunnelY(dx, metrics) - clearance;
      const y = i === slideSteps ? origin.y : Math.min(origin.y, wallY);
      slideBackPoints.push({ x, y });
    }
    return {
      willEscape: false,
      ratio,
      efficiency: 0,
      efficiencyLabel,
      ascentPoints,
      slideBackPoints,
      apexPoint,
      escapeCrossPoint: null
    };
  }
  function evaluateLaunch(world, launchVelocityKmS) {
    const vEsc = world.escapeVelocityKmS;
    const ratio = launchVelocityKmS / Math.max(vEsc, 1e-4);
    const escaped = ratio >= 0.999;
    if (!escaped) {
      const deficit = Math.max(0, vEsc - launchVelocityKmS);
      const pctReached = Math.round(ratio * 100);
      return {
        worldId: world.id,
        escaped: false,
        launchVelocityKmS,
        escapeVelocityKmS: vEsc,
        efficiency: 0,
        basePoints: 0,
        efficiencyBonus: 0,
        totalPoints: 0,
        rank: "FAIL",
        summary: `Reached ${pctReached}% of escape speed \u2014 short by ${deficit < 0.1 ? `${(deficit * 1e3).toFixed(1)} m/s` : `${deficit.toFixed(2)} km/s`}. Gravity pulled the probe back to center!`
      };
    }
    const efficiency = Math.min(1, 1 / Math.max(ratio, 1));
    const basePoints = 500;
    const efficiencyBonus = Math.round(500 * Math.pow(efficiency, 1.35));
    const totalPoints = basePoints + efficiencyBonus;
    let rank = "C";
    if (efficiency >= 0.92) rank = "S";
    else if (efficiency >= 0.8) rank = "A";
    else if (efficiency >= 0.65) rank = "B";
    const effPct = Math.round(efficiency * 100);
    const summary = rank === "S" ? `Precision escape! ${effPct}% fuel efficiency \u2014 minimal propellant wasted.` : rank === "A" ? `Clean escape with ${effPct}% fuel efficiency. Dial closer to the threshold for S-Rank!` : `Escaped the gravity well (${effPct}% fuel efficiency), but burned extra fuel.`;
    return {
      worldId: world.id,
      escaped: true,
      launchVelocityKmS,
      escapeVelocityKmS: vEsc,
      efficiency,
      basePoints,
      efficiencyBonus,
      totalPoints,
      rank,
      summary
    };
  }
  function samplePolyline(points, t) {
    if (points.length === 0) return { x: 0, y: 0, angleRad: -Math.PI / 2 };
    if (points.length === 1) return { x: points[0].x, y: points[0].y, angleRad: -Math.PI / 2 };
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (points.length - 1);
    const idx = Math.min(points.length - 2, Math.floor(scaled));
    const frac = scaled - idx;
    const p0 = points[idx];
    const p1 = points[idx + 1];
    return {
      x: p0.x + (p1.x - p0.x) * frac,
      y: p0.y + (p1.y - p0.y) * frac,
      angleRad: Math.atan2(p1.y - p0.y, p1.x - p0.x)
    };
  }

  // src/worlds.ts
  var WORLDS = [
    {
      id: "comet67p",
      name: "Comet 67P",
      subtitle: "Churyumov\u2013Gerasimenko",
      category: "Comet",
      surfaceGravityG: 1e-4,
      escapeVelocityKmS: 1e-3,
      // 1 m/s
      densityGCm3: 0.53,
      radiusKm: 2,
      depthNorm: 0.09,
      neckNorm: 1.25,
      steepness: 1.55,
      color: "#63e6ff",
      coreColor: "#a6c2d4",
      maxSliderKmS: 25e-4,
      analogy: "A gentle hop (~1 m/s) sends you floating off into space forever!",
      scienceFact: "ESA\u2019s Philae lander actually bounced twice on Comet 67P in 2014 because its gravity is 10,000\xD7 weaker than Earth\u2019s."
    },
    {
      id: "phobos",
      name: "Phobos",
      subtitle: "Inner Moon of Mars",
      category: "Tiny Moon",
      surfaceGravityG: 6e-4,
      escapeVelocityKmS: 0.0114,
      // 11.4 m/s
      densityGCm3: 1.87,
      radiusKm: 11,
      depthNorm: 0.15,
      neckNorm: 1.15,
      steepness: 1.65,
      color: "#7cc6fe",
      coreColor: "#b59d8d",
      maxSliderKmS: 0.025,
      analogy: "An energetic sprint or a fast baseball pitch (41 km/h) launches you into orbit!",
      scienceFact: "Phobos is so small and lumpy that a 100 lb person would weigh less than 1 ounce on its surface."
    },
    {
      id: "ceres",
      name: "Ceres",
      subtitle: "Largest Asteroid Belt World",
      category: "Dwarf Planet",
      surfaceGravityG: 0.029,
      escapeVelocityKmS: 0.51,
      densityGCm3: 2.16,
      radiusKm: 473,
      depthNorm: 0.23,
      neckNorm: 1.05,
      steepness: 1.75,
      color: "#5eead4",
      coreColor: "#8fa3ad",
      maxSliderKmS: 1,
      analogy: "About 1.5\xD7 the speed of sound\u2014fast for a jet, tiny for a rocket.",
      scienceFact: "NASA\u2019s Dawn spacecraft used a gentle ion thruster to orbit Ceres and study its bright salt deposits."
    },
    {
      id: "moon",
      name: "The Moon",
      subtitle: "Earth\u2019s Natural Satellite",
      category: "Rocky Moon",
      surfaceGravityG: 0.165,
      escapeVelocityKmS: 2.38,
      densityGCm3: 3.34,
      radiusKm: 1737,
      depthNorm: 0.32,
      neckNorm: 0.96,
      steepness: 1.85,
      color: "#93c5fd",
      coreColor: "#cbd5e1",
      maxSliderKmS: 4.5,
      analogy: "Nearly 5\xD7 easier to escape than Earth\u2014why Apollo\u2019s lunar ascent stage was so small!",
      scienceFact: "With no atmosphere to slow rockets down, lunar probes can launch at shallow angles right into orbit."
    },
    {
      id: "mercury",
      name: "Mercury",
      subtitle: "Dense Iron-Core World",
      category: "Dense Rocky",
      surfaceGravityG: 0.378,
      escapeVelocityKmS: 4.25,
      densityGCm3: 5.43,
      radiusKm: 2440,
      depthNorm: 0.4,
      neckNorm: 0.78,
      steepness: 2.15,
      color: "#fbbf24",
      coreColor: "#d9a45b",
      maxSliderKmS: 8,
      analogy: "Same surface gravity as Mars (0.38 g), yet easier to escape because Mercury is compact and super dense!",
      scienceFact: "Mercury\u2019s massive metallic core makes it almost as dense as Earth (5.43 g/cm\xB3), giving its funnel a steep, narrow throat.",
      conceptTrigger: "density_vs_mass"
    },
    {
      id: "mars",
      name: "Mars",
      subtitle: "The Red Planet",
      category: "Rocky Planet",
      surfaceGravityG: 0.379,
      escapeVelocityKmS: 5.03,
      densityGCm3: 3.93,
      radiusKm: 3390,
      depthNorm: 0.46,
      neckNorm: 0.94,
      steepness: 1.9,
      color: "#fb7185",
      coreColor: "#e06449",
      maxSliderKmS: 9,
      analogy: "Matches Mercury\u2019s 0.38 g surface pull, but its larger radius makes the gravity well deeper (5.03 km/s).",
      scienceFact: "Future Mars Sample Return rockets will need less than half Earth\u2019s escape speed to lift Martian rocks into space."
    },
    {
      id: "venus",
      name: "Venus",
      subtitle: "Earth\u2019s Cloudy Twin",
      category: "Rocky Planet",
      surfaceGravityG: 0.904,
      escapeVelocityKmS: 10.36,
      densityGCm3: 5.24,
      radiusKm: 6052,
      depthNorm: 0.57,
      neckNorm: 0.85,
      steepness: 2.05,
      color: "#fcd34d",
      coreColor: "#e5b869",
      maxSliderKmS: 18,
      analogy: "Nearly identical in size and well depth to Earth, wrapped in a crushing atmosphere.",
      scienceFact: "Even ignoring its thick clouds, Venus\u2019s gravity well requires 10.36 km/s\u2014over 30\xD7 the speed of sound!"
    },
    {
      id: "earth",
      name: "Earth",
      subtitle: "Our Home Gravity Well",
      category: "Rocky Planet",
      surfaceGravityG: 1,
      escapeVelocityKmS: 11.19,
      densityGCm3: 5.51,
      radiusKm: 6371,
      depthNorm: 0.62,
      neckNorm: 0.84,
      steepness: 2.1,
      color: "#38bdf8",
      coreColor: "#2596be",
      maxSliderKmS: 20,
      analogy: "Our 1.00 g baseline: rockets must hit 11.19 km/s (~40,270 km/h) to leave Earth behind.",
      scienceFact: "Earth is the densest planet in the Solar System (5.51 g/cm\xB3). Every interplanetary probe starts by climbing out of this well."
    },
    {
      id: "uranus",
      name: "Uranus",
      subtitle: "Tilted Ice Giant",
      category: "Ice Giant",
      surfaceGravityG: 0.886,
      escapeVelocityKmS: 21.3,
      densityGCm3: 1.27,
      radiusKm: 25362,
      depthNorm: 0.74,
      neckNorm: 1.18,
      steepness: 1.65,
      color: "#22d3ee",
      coreColor: "#67e8f9",
      maxSliderKmS: 36,
      analogy: "WEAKER surface gravity than Earth (0.89 g), yet almost DOUBLE Earth\u2019s escape velocity (21.3 km/s)!",
      scienceFact: "Because Uranus is 4\xD7 wider than Earth, gravity keeps pulling on a climbing probe over a much longer distance.",
      conceptTrigger: "density_vs_mass"
    },
    {
      id: "neptune",
      name: "Neptune",
      subtitle: "Supersonic Ice Giant",
      category: "Ice Giant",
      surfaceGravityG: 1.137,
      escapeVelocityKmS: 23.5,
      densityGCm3: 1.64,
      radiusKm: 24622,
      depthNorm: 0.79,
      neckNorm: 1.12,
      steepness: 1.72,
      color: "#60a5fa",
      coreColor: "#3b82f6",
      maxSliderKmS: 40,
      analogy: "Slightly stronger surface gravity than Earth, but a deep outer-system well requiring 23.5 km/s.",
      scienceFact: "Neptune is slightly smaller than Uranus but more massive and denser, giving it a noticeably deeper gravity funnel."
    },
    {
      id: "saturn",
      name: "Saturn",
      subtitle: "Fluffy Ringed Gas Giant",
      category: "Fluffy Gas Giant",
      surfaceGravityG: 1.065,
      escapeVelocityKmS: 35.5,
      densityGCm3: 0.69,
      radiusKm: 58232,
      depthNorm: 0.89,
      neckNorm: 1.38,
      steepness: 1.5,
      color: "#f59e0b",
      coreColor: "#e2c275",
      maxSliderKmS: 58,
      analogy: "Less dense than water (0.69 g/cm\xB3) and Earth-like 1.07 g at the clouds\u2014yet takes a huge 35.5 km/s to escape!",
      scienceFact: "Saturn proves that fluffy, low-density giants can still create colossal gravity wells because their total mass is 95\xD7 Earth\u2019s.",
      conceptTrigger: "density_vs_mass"
    },
    {
      id: "jupiter",
      name: "Jupiter",
      subtitle: "Colossal 60 km/s Giant",
      category: "Gas Giant",
      surfaceGravityG: 2.528,
      escapeVelocityKmS: 59.5,
      densityGCm3: 1.33,
      radiusKm: 69911,
      depthNorm: 1,
      neckNorm: 1.32,
      steepness: 1.6,
      color: "#f97316",
      coreColor: "#d97745",
      maxSliderKmS: 90,
      analogy: "The Solar System\u2019s ultimate planetary gravity canyon: nearly 60 km/s (~214,000 km/h) to break free!",
      scienceFact: "Because Jupiter\u2019s well is so deep, missions like Voyager and New Horizons slingshot past Jupiter to steal orbital speed for outer-system travel.",
      conceptTrigger: "jupiter_well"
    }
  ];
  var CONCEPT_CARDS = {
    escape_velocity: {
      id: "escape_velocity",
      badge: "CONCEPT UNLOCKED",
      title: "What Is Escape Velocity?",
      plainSummary: "Escape velocity is the minimum speed a probe needs to coast away from a planet or moon without ever being pulled back down.",
      keyTakeaway: "When your trajectory arc turns glowing green, your probe has enough kinetic energy to climb all the way out of the gravity funnel!",
      realWorldNote: "Real mission planners calculate escape velocity to size rocket stages\u2014Comet 67P only needs 1 m/s, while Earth needs 11.19 km/s."
    },
    gravity_capture: {
      id: "gravity_capture",
      badge: "MISSION TELEMETRY",
      title: "Captured by the Gravity Well",
      plainSummary: "If a probe launches slower than escape velocity, gravity steals its upward speed until it stops and slides right back to the center.",
      keyTakeaway: "Watch the preview arc: orange/amber arcs curve back into the funnel. Increase velocity until the arc locks glowing green!",
      realWorldNote: "Sub-escape launches aren\u2019t always failures in real life\u2014satellites intentionally stay below escape velocity so they remain in orbit!"
    },
    fuel_efficiency: {
      id: "fuel_efficiency",
      badge: "FLIGHT ENGINEERING",
      title: "Why Fuel Efficiency Matters",
      plainSummary: "Blasting off way faster than escape velocity wastes expensive propellant. Hitting just above the green threshold maximizes your bonus!",
      keyTakeaway: "Aim for 100%\u2013108% of escape velocity (the glowing OPTIMAL FUEL zone) to earn an S-Rank efficiency bonus.",
      realWorldNote: "In real rocket engineering, every extra kilogram of fuel requires even more fuel to lift it\u2014so precision delta-v budgets make missions possible."
    },
    density_vs_mass: {
      id: "density_vs_mass",
      badge: "DEEP PHYSICS",
      title: "Surface Gravity (g) vs. Escape Velocity",
      plainSummary: "Why does fluffy Saturn feel almost like Earth at its cloud tops (1.07 g) yet need 35.5 km/s to escape, while dense Mercury matches Mars\u2019s 0.38 g with a lower escape speed?",
      keyTakeaway: "Surface gravity depends on how close you are to the center, while escape velocity depends on BOTH total mass and radius\u2014the total depth of the funnel!",
      realWorldNote: "Try clicking COMPARE in the top bar to overlay dense Mercury against fluffy Saturn\u2014or Earth against Uranus\u2014right on the grid!"
    },
    jupiter_well: {
      id: "jupiter_well",
      badge: "OUTER SYSTEM TITAN",
      title: "Jupiter\u2019s 60 km/s Gravity Canyon",
      plainSummary: "Jupiter holds more than twice the mass of all other Solar System planets combined, carving an enormous 59.5 km/s gravity well.",
      keyTakeaway: "Even at 2.53 g surface gravity, Jupiter\u2019s huge radius means a probe must fight gravity over tens of thousands of kilometers.",
      realWorldNote: "Spacecraft like Juno and Europa Clipper use careful trajectories\u2014and deep-space missions use Jupiter\u2019s gravity well as a cosmic slingshot!"
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Gravity Well",
      definition: "A visual way to imagine gravity as a funnel or dip in space. The heavier and more compact a world is, the deeper its funnel.",
      example: "Comet 67P is a tiny dimple; Jupiter is a massive canyon."
    },
    {
      term: "Escape Velocity",
      unit: "km/s or m/s",
      definition: "The minimum launch speed needed for a probe to break completely free of a world\u2019s gravity without firing its engine again.",
      example: "Earth: 11.19 km/s (~25,000 mph). Phobos: just 11.4 m/s."
    },
    {
      term: "Surface Gravity (g)",
      unit: "g (Earth = 1.00 g)",
      definition: "How strongly gravity pulls on you right at the surface (or cloud tops). It tells you how heavy you feel standing there.",
      example: "Uranus has 0.89 g (you\u2019d feel lighter than on Earth!), yet its escape velocity is nearly double Earth\u2019s."
    },
    {
      term: "Density",
      unit: "g/cm\xB3",
      definition: "How tightly packed a world\u2019s matter is. Iron-rich rocky planets are dense; gas giants like Saturn are light and fluffy.",
      example: "Mercury is 5.43 g/cm\xB3 (dense metal & rock). Saturn is 0.69 g/cm\xB3 (less dense than water!)."
    },
    {
      term: "Fuel Efficiency",
      unit: "% of optimal delta-v",
      definition: "How close your launch speed is to the exact escape threshold without burning extra propellant.",
      example: "Launching right at 1.01\xD7 escape speed earns a near-100% S-Rank mission efficiency bonus."
    }
  ];
  function getWorldById(id) {
    return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
  }
  function formatSpeed(kmS) {
    if (kmS < 0.1) {
      const mS = kmS * 1e3;
      return mS < 10 ? `${mS.toFixed(2)} m/s` : `${mS.toFixed(1)} m/s`;
    }
    if (kmS < 10) {
      return `${kmS.toFixed(2)} km/s`;
    }
    return `${kmS.toFixed(1)} km/s`;
  }
  function formatGravity(g) {
    if (g < 1e-3) return `${g.toFixed(4)} g`;
    if (g < 0.1) return `${g.toFixed(3)} g`;
    return `${g.toFixed(2)} g`;
  }

  // src/renderer.ts
  var GravityWellRenderer = class {
    stars = [];
    constructor() {
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          xNorm: rand(),
          yNorm: rand(),
          size: 0.7 + rand() * 1.6,
          alpha: 0.25 + rand() * 0.65,
          twinkleSpeed: 0.8 + rand() * 2.2,
          phase: rand() * Math.PI * 2
        });
      }
    }
    render(ctx, state) {
      const { width, height, time, world, metrics } = state;
      this.drawBackdrop(ctx, width, height, time, world);
      this.drawSpaceGrid(ctx, width, height, metrics);
      if (state.compareWorld && state.compareMetrics) {
        this.drawComparisonFunnel(ctx, state.compareWorld, state.compareMetrics, state.isCompact);
      }
      this.drawFunnelWireframe(ctx, world, metrics, time, state.isCompact);
      this.drawWorldCore(ctx, world, metrics, time);
      if (state.probe.phase === "ready" || state.probe.phase === "captured") {
        this.drawTrajectoryPreview(ctx, state.preview, metrics, time, state.isCompact);
      }
      if (state.isDraggingAim && state.dragPointer && state.probe.phase === "ready") {
        this.drawDragAimGuide(ctx, metrics, state.dragPointer, state.preview);
      }
      this.drawProbe(ctx, state.probe, state.preview, time);
      this.drawParticles(ctx, state.particles);
      if (state.escapeFlash > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(45, 255, 154, ${state.escapeFlash * 0.14})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
    drawBackdrop(ctx, width, height, time, world) {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        20,
        width * 0.5,
        height * 0.55,
        Math.max(width, height) * 0.85
      );
      grad.addColorStop(0, "#0b1730");
      grad.addColorStop(0.55, "#050b1a");
      grad.addColorStop(1, "#02040a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      const halo = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        10,
        width * 0.5,
        height * 0.45,
        Math.min(width, height) * 0.55
      );
      halo.addColorStop(0, `${world.color}16`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
      for (const s of this.stars) {
        const twinkle = 0.6 + 0.4 * Math.sin(time * s.twinkleSpeed + s.phase);
        ctx.fillStyle = `rgba(215, 235, 255, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.xNorm * width, s.yNorm * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawSpaceGrid(ctx, width, height, metrics) {
      ctx.save();
      ctx.strokeStyle = "rgba(72, 130, 210, 0.07)";
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = metrics.cx % step; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = metrics.rimY % step; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawComparisonFunnel(ctx, world, metrics, isCompact) {
      ctx.save();
      const compareColor = "#e879f9";
      ctx.strokeStyle = "rgba(232, 121, 249, 0.72)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      const samples = 90;
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const dx = -metrics.halfSpanX + t * metrics.halfSpanX * 2;
        const x = metrics.cx + dx;
        const y = sampleFunnelY(dx, metrics);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(232, 121, 249, 0.25)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      const ringFracs = [0.22, 0.5, 0.78];
      for (const frac of ringFracs) {
        const dx = metrics.halfSpanX * frac;
        const y = sampleFunnelY(dx, metrics);
        const ry = Math.max(4, dx * 0.08);
        ctx.beginPath();
        ctx.ellipse(metrics.cx, y, dx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = compareColor;
      ctx.beginPath();
      ctx.arc(metrics.cx, metrics.centerY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      const tagX = Math.max(16, metrics.cx - Math.min(metrics.halfSpanX * 0.75, isCompact ? 135 : 220));
      const tagY = Math.min(metrics.centerY, metrics.rimY + metrics.depthPx - 4);
      ctx.strokeStyle = "rgba(232, 121, 249, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tagX + 6, tagY);
      ctx.lineTo(metrics.cx - 8, metrics.centerY);
      ctx.stroke();
      ctx.font = `600 ${isCompact ? 11 : 12}px "Space Mono", monospace`;
      const label = `COMPARE: ${world.name.toUpperCase()} (${formatSpeed(world.escapeVelocityKmS)} \xB7 ${formatGravity(world.surfaceGravityG)})`;
      const textW = ctx.measureText(label).width;
      const bx = Math.max(10, tagX - textW * 0.5);
      const by = tagY - 12;
      ctx.fillStyle = "rgba(30, 12, 42, 0.88)";
      ctx.strokeStyle = "rgba(232, 121, 249, 0.65)";
      ctx.lineWidth = 1;
      this.roundRect(ctx, bx - 8, by - 11, textW + 16, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f5d0fe";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx, by);
      ctx.restore();
    }
    drawFunnelWireframe(ctx, world, metrics, time, isCompact) {
      ctx.save();
      const horizonGrad = ctx.createLinearGradient(
        metrics.cx - metrics.halfSpanX,
        metrics.rimY,
        metrics.cx + metrics.halfSpanX,
        metrics.rimY
      );
      horizonGrad.addColorStop(0, "rgba(45, 255, 154, 0.04)");
      horizonGrad.addColorStop(0.5, "rgba(45, 255, 154, 0.36)");
      horizonGrad.addColorStop(1, "rgba(45, 255, 154, 0.04)");
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(metrics.cx - metrics.halfSpanX * 1.08, metrics.rimY);
      ctx.lineTo(metrics.cx + metrics.halfSpanX * 1.08, metrics.rimY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = "rgba(110, 245, 184, 0.85)";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        "\u25B2 ESCAPE HORIZON (0 GRAVITY BOUNDARY)",
        Math.max(14, metrics.cx - metrics.halfSpanX),
        metrics.rimY - 6
      );
      const fillGrad = ctx.createLinearGradient(0, metrics.rimY, 0, metrics.centerY);
      fillGrad.addColorStop(0, `${world.color}06`);
      fillGrad.addColorStop(0.65, `${world.color}16`);
      fillGrad.addColorStop(1, `${world.color}32`);
      ctx.fillStyle = fillGrad;
      ctx.beginPath();
      const profileSteps = 96;
      ctx.moveTo(metrics.cx - metrics.halfSpanX, metrics.rimY);
      for (let i = 0; i <= profileSteps; i++) {
        const dx = -metrics.halfSpanX + i / profileSteps * metrics.halfSpanX * 2;
        ctx.lineTo(metrics.cx + dx, sampleFunnelY(dx, metrics));
      }
      ctx.lineTo(metrics.cx + metrics.halfSpanX, metrics.rimY);
      ctx.closePath();
      ctx.fill();
      const ringCount = isCompact ? 8 : 11;
      for (let i = 1; i <= ringCount; i++) {
        const u = i / ringCount;
        const radiusX = metrics.halfSpanX * Math.pow(u, 1.35);
        const y = sampleFunnelY(radiusX, metrics);
        const radiusY = Math.max(3, radiusX * 0.085);
        const alpha = 0.14 + (1 - u) * 0.34;
        ctx.strokeStyle = this.hexToRgba(world.color, alpha);
        ctx.lineWidth = i === ringCount ? 1.4 : 1;
        ctx.beginPath();
        ctx.ellipse(metrics.cx, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const meridians = isCompact ? 10 : 14;
      for (let m = 0; m < meridians; m++) {
        const theta = m / meridians * Math.PI * 2 + time * 0.035;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const depthAlpha = sinT >= 0 ? 0.32 : 0.12;
        ctx.strokeStyle = this.hexToRgba(world.color, depthAlpha);
        ctx.lineWidth = sinT >= 0 ? 1.1 : 0.8;
        ctx.beginPath();
        const segs = 22;
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const r = metrics.halfSpanX * Math.pow(u, 1.35);
          const x = metrics.cx + cosT * r;
          const baseY = sampleFunnelY(r, metrics);
          const y = baseY + sinT * Math.max(3, r * 0.085);
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.save();
      ctx.strokeStyle = world.color;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = world.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let i = 0; i <= profileSteps; i++) {
        const dx = -metrics.halfSpanX + i / profileSteps * metrics.halfSpanX * 2;
        const x = metrics.cx + dx;
        const y = sampleFunnelY(dx, metrics);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      const gaugeX = Math.max(16, metrics.cx - metrics.halfSpanX + 10);
      ctx.strokeStyle = this.hexToRgba(world.color, 0.45);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gaugeX, metrics.rimY);
      ctx.lineTo(gaugeX, metrics.centerY);
      ctx.moveTo(gaugeX - 5, metrics.rimY);
      ctx.lineTo(gaugeX + 5, metrics.rimY);
      ctx.moveTo(gaugeX - 5, metrics.centerY);
      ctx.lineTo(gaugeX + 5, metrics.centerY);
      ctx.stroke();
      ctx.fillStyle = this.hexToRgba(world.color, 0.9);
      ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const midY = (metrics.rimY + metrics.centerY) * 0.5;
      ctx.fillText(
        `v_esc ${formatSpeed(world.escapeVelocityKmS)}`,
        gaugeX + 8,
        Math.max(metrics.rimY + 14, midY)
      );
      ctx.restore();
    }
    drawWorldCore(ctx, world, metrics, time) {
      const { cx, centerY, coreRadius } = metrics;
      ctx.save();
      const pulse = 1 + 0.08 * Math.sin(time * 2.6);
      const aura = ctx.createRadialGradient(
        cx,
        centerY,
        coreRadius * 0.4,
        cx,
        centerY,
        coreRadius * 2.6 * pulse
      );
      aura.addColorStop(0, this.hexToRgba(world.color, 0.5));
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, centerY, coreRadius * 2.6 * pulse, 0, Math.PI * 2);
      ctx.fill();
      if (world.id === "saturn") {
        ctx.strokeStyle = "rgba(245, 208, 128, 0.72)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, centerY, coreRadius * 2.05, coreRadius * 0.5, -0.18, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      const sphereGrad = ctx.createRadialGradient(
        cx - coreRadius * 0.35,
        centerY - coreRadius * 0.35,
        coreRadius * 0.15,
        cx,
        centerY,
        coreRadius
      );
      sphereGrad.addColorStop(0, "#ffffff");
      sphereGrad.addColorStop(0.28, world.coreColor);
      sphereGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      if (world.id === "comet67p" || world.id === "phobos") {
        ctx.ellipse(cx, centerY, coreRadius * 1.12, coreRadius * 0.85, 0.25, 0, Math.PI * 2);
      } else {
        ctx.arc(cx, centerY, coreRadius, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.strokeStyle = this.hexToRgba(world.color, 0.85);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (world.id === "saturn") {
        ctx.strokeStyle = "rgba(245, 208, 128, 0.88)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, centerY, coreRadius * 2.05, coreRadius * 0.5, -0.18, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTrajectoryPreview(ctx, preview, metrics, time, isCompact) {
      const pts = preview.ascentPoints;
      if (pts.length < 2) return;
      ctx.save();
      if (preview.willEscape) {
        const glowColor = "#2dff9a";
        ctx.strokeStyle = "rgba(45, 255, 154, 0.28)";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";
        ctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 3;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.shadowBlur = 8;
        for (let k = 0; k < 4; k++) {
          const t = (time * 0.65 + k * 0.25) % 1 * (pts.length - 1);
          const idx = Math.floor(t);
          const frac = t - idx;
          const p0 = pts[idx];
          const p1 = pts[Math.min(pts.length - 1, idx + 1)];
          const px = p0.x + (p1.x - p0.x) * frac;
          const py = p0.y + (p1.y - p0.y) * frac;
          ctx.fillStyle = "#d9ffec";
          ctx.beginPath();
          ctx.arc(px, py, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        if (preview.escapeCrossPoint) {
          const cp = preview.escapeCrossPoint;
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, 7 + Math.sin(time * 5) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
          const badgeText = `ESCAPE LOCK \xB7 ${preview.efficiencyLabel}`;
          ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
          const tw = ctx.measureText(badgeText).width;
          const bx = Math.min(metrics.cx + metrics.halfSpanX - tw - 16, cp.x + 14);
          const by = Math.max(24, cp.y - 16);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(4, 34, 22, 0.9)";
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = 1.2;
          this.roundRect(ctx, bx - 8, by - 11, tw + 16, 22, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#7dffbf";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(badgeText, bx, by);
        }
      } else {
        const ascentColor = "#ff9f43";
        const slideColor = "#ff5e57";
        ctx.strokeStyle = ascentColor;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = ascentColor;
        ctx.shadowBlur = 8;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -time * 28;
        ctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
        if (preview.slideBackPoints.length > 1) {
          ctx.strokeStyle = "rgba(255, 94, 87, 0.72)";
          ctx.lineWidth = 2;
          ctx.shadowBlur = 0;
          ctx.setLineDash([4, 5]);
          ctx.lineDashOffset = -time * 18;
          ctx.beginPath();
          preview.slideBackPoints.forEach(
            (p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
          );
          ctx.stroke();
        }
        ctx.setLineDash([]);
        const ap = preview.apexPoint;
        ctx.fillStyle = slideColor;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        const pct = Math.round(preview.ratio * 100);
        const label = `FALLS BACK (${pct}% v_esc)`;
        ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
        const tw = ctx.measureText(label).width;
        const bx = Math.min(metrics.cx + metrics.halfSpanX - tw - 12, ap.x + 10);
        const by = Math.max(metrics.rimY + 14, ap.y - 12);
        ctx.fillStyle = "rgba(38, 16, 12, 0.88)";
        ctx.strokeStyle = "rgba(255, 159, 67, 0.75)";
        ctx.lineWidth = 1;
        this.roundRect(ctx, bx - 7, by - 10, tw + 14, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd099";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx, by);
      }
      ctx.restore();
    }
    drawDragAimGuide(ctx, metrics, pointer, preview) {
      const origin = getLaunchOrigin(metrics);
      ctx.save();
      const color = preview.willEscape ? "#2dff9a" : "#38bdf8";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawProbe(ctx, probe, preview, time) {
      ctx.save();
      if (probe.trail.length > 1) {
        const trailColor = probe.phase === "sliding_back" || probe.phase === "captured" ? "rgba(255, 118, 92," : probe.willEscape ? "rgba(45, 255, 154," : "rgba(255, 175, 64,";
        for (let i = 1; i < probe.trail.length; i++) {
          const alpha = i / probe.trail.length * 0.85;
          ctx.strokeStyle = `${trailColor} ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5 + i / probe.trail.length * 3.2;
          ctx.beginPath();
          ctx.moveTo(probe.trail[i - 1].x, probe.trail[i - 1].y);
          ctx.lineTo(probe.trail[i].x, probe.trail[i].y);
          ctx.stroke();
        }
      }
      ctx.translate(probe.x, probe.y);
      const drawAngle = probe.phase === "ready" ? -(probe.launchAngleDeg * Math.PI) / 180 : probe.angleRad;
      ctx.rotate(drawAngle);
      if (probe.phase === "ascending") {
        const flicker = 8 + Math.sin(time * 65) * 4;
        const flameGrad = ctx.createLinearGradient(-6, 0, -14 - flicker, 0);
        flameGrad.addColorStop(0, "#ffffff");
        flameGrad.addColorStop(0.35, probe.willEscape ? "#2dff9a" : "#ff9f43");
        flameGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(-5, -3.5);
        ctx.lineTo(-14 - flicker, 0);
        ctx.lineTo(-5, 3.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-3, -10, 4, 20);
      const bodyColor = probe.phase === "ready" && preview.willEscape ? "#2dff9a" : probe.phase === "sliding_back" ? "#ff7675" : "#f8fafc";
      ctx.fillStyle = bodyColor;
      ctx.shadowColor = bodyColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-6, -5.5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-6, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(2, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawParticles(ctx, particles) {
      ctx.save();
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
    hexToRgba(hex, alpha) {
      const clean = hex.replace("#", "");
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
    }
  };

  // src/ui.ts
  var LabUI = class {
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("hud-root");
    btnStart = document.getElementById("btn-start");
    titleHint = document.getElementById("title-controls-hint");
    worldNameEl = document.getElementById("hud-world-name");
    worldCatEl = document.getElementById("hud-world-category");
    worldAnalogyEl = document.getElementById("hud-world-analogy");
    statGravityEl = document.getElementById("stat-gravity");
    statEscapeEl = document.getElementById("stat-escape");
    statDensityEl = document.getElementById("stat-density");
    statScoreEl = document.getElementById("stat-score");
    statMasteredEl = document.getElementById("stat-mastered");
    btnCompare = document.getElementById("btn-compare");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    compareBar = document.getElementById("compare-bar");
    comparePresetsEl = document.getElementById("compare-presets");
    btnCompareClear = document.getElementById("btn-compare-clear");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepPill = document.getElementById("tutorial-step-pill");
    tutorialText = document.getElementById("tutorial-text");
    btnTutorialSkip = document.getElementById("btn-tutorial-skip");
    resultBanner = document.getElementById("result-banner");
    resultRankEl = document.getElementById("result-rank");
    resultHeadlineEl = document.getElementById("result-headline");
    resultPointsEl = document.getElementById("result-points");
    resultSummaryEl = document.getElementById("result-summary");
    btnResultNext = document.getElementById("btn-result-next");
    worldListEl = document.getElementById("world-selector-list");
    sliderVelocity = document.getElementById("slider-velocity");
    sliderAngle = document.getElementById("slider-angle");
    valVelocityEl = document.getElementById("val-velocity");
    valAngleEl = document.getElementById("val-angle");
    thresholdStatusEl = document.getElementById("threshold-status");
    valEfficiencyEl = document.getElementById("val-efficiency");
    btnLaunch = document.getElementById("btn-launch");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptSummary = document.getElementById("concept-summary");
    conceptTakeaway = document.getElementById("concept-takeaway");
    conceptRealworld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    btnGlossaryDone = document.getElementById("btn-glossary-done");
    btnReplayTutorial = document.getElementById("btn-replay-tutorial");
    worldButtons = /* @__PURE__ */ new Map();
    compareButtons = /* @__PURE__ */ new Map();
    compareOpen = false;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.initDeviceCopy();
      this.buildWorldSelector();
      this.buildComparePresets();
      this.buildGlossary();
      this.bindEvents();
    }
    initDeviceCopy() {
      const isCoarse = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleHint.textContent = "Drag on the funnel or slide controls to aim \xB7 Tap LAUNCH PROBE";
      }
    }
    buildWorldSelector() {
      this.worldListEl.innerHTML = "";
      for (const w of WORLDS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "world-btn";
        btn.dataset.worldId = w.id;
        btn.innerHTML = `
        <div class="world-btn-top">
          <span class="world-btn-name">${w.name}</span>
          <span class="world-btn-check" aria-hidden="true"></span>
        </div>
        <span class="world-btn-vesc">${formatSpeed(w.escapeVelocityKmS)}</span>
      `;
        btn.addEventListener("click", () => {
          this.callbacks.onSelectWorld(w.id);
        });
        this.worldListEl.appendChild(btn);
        this.worldButtons.set(w.id, btn);
      }
    }
    buildComparePresets() {
      this.comparePresetsEl.innerHTML = "";
      const featuredIds = ["comet67p", "moon", "mercury", "mars", "earth", "uranus", "saturn", "jupiter"];
      for (const id of featuredIds) {
        const w = WORLDS.find((item) => item.id === id);
        if (!w) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-mini";
        btn.textContent = w.name;
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          this.callbacks.onCompareWorld(w.id);
        });
        this.comparePresetsEl.appendChild(btn);
        this.compareButtons.set(w.id, btn);
      }
    }
    buildGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_TERMS) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <div class="glossary-term-row">
          <span class="glossary-term">${entry.term}</span>
          ${entry.unit ? `<span class="glossary-unit">${entry.unit}</span>` : ""}
        </div>
        <div class="glossary-def">${entry.definition}</div>
        <div class="glossary-ex">Example: ${entry.example}</div>
      `;
        this.glossaryList.appendChild(item);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStart();
      });
      this.sliderVelocity.addEventListener("input", () => {
        this.callbacks.onVelocityChange(parseFloat(this.sliderVelocity.value));
      });
      this.sliderAngle.addEventListener("input", () => {
        this.callbacks.onAngleChange(parseFloat(this.sliderAngle.value));
      });
      this.btnLaunch.addEventListener("click", () => {
        this.callbacks.onLaunch();
      });
      this.btnResultNext.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onNextWorld();
      });
      this.btnCompare.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.compareOpen = !this.compareOpen;
        this.compareBar.classList.toggle("hidden", !this.compareOpen);
        this.btnCompare.classList.toggle("active", this.compareOpen);
        if (!this.compareOpen) {
          this.callbacks.onCompareWorld(null);
        }
      });
      this.btnCompareClear.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.compareOpen = false;
        this.compareBar.classList.add("hidden");
        this.btnCompare.classList.remove("active");
        this.callbacks.onCompareWorld(null);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.glossaryModal.classList.remove("hidden");
      });
      const closeGlossary = () => {
        this.callbacks.onUiClick();
        this.glossaryModal.classList.add("hidden");
      };
      this.btnGlossaryClose.addEventListener("click", closeGlossary);
      this.btnGlossaryDone.addEventListener("click", closeGlossary);
      this.btnReplayTutorial.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.glossaryModal.classList.add("hidden");
        this.callbacks.onReplayTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
      this.btnTutorialSkip.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onSkipTutorial();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.hideConceptCard();
        this.callbacks.onDismissConcept();
      });
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    updateWorld(world, velocityKmS, angleDeg, progressMap) {
      this.worldNameEl.textContent = world.name;
      this.worldCatEl.textContent = world.category;
      this.worldAnalogyEl.textContent = world.analogy;
      this.statGravityEl.textContent = formatGravity(world.surfaceGravityG);
      this.statEscapeEl.textContent = formatSpeed(world.escapeVelocityKmS);
      this.statDensityEl.textContent = `${world.densityGCm3.toFixed(2)} g/cm\xB3`;
      const minV = world.maxSliderKmS * 0.04;
      const step = world.maxSliderKmS / 250;
      this.sliderVelocity.min = String(minV);
      this.sliderVelocity.max = String(world.maxSliderKmS);
      this.sliderVelocity.step = String(step);
      this.sliderVelocity.value = String(velocityKmS);
      this.sliderAngle.value = String(Math.round(angleDeg));
      this.updateWorldSelectorStates(world.id, progressMap);
    }
    updateWorldSelectorStates(activeWorldId, progressMap) {
      let mastered = 0;
      for (const w of WORLDS) {
        const btn = this.worldButtons.get(w.id);
        if (!btn) continue;
        const prog = progressMap[w.id];
        const isMastered = Boolean(prog?.escaped);
        if (isMastered) mastered++;
        btn.classList.toggle("active", w.id === activeWorldId);
        btn.classList.toggle("mastered", isMastered);
        const checkEl = btn.querySelector(".world-btn-check");
        if (checkEl) {
          checkEl.textContent = isMastered ? "\u2605" : "";
        }
      }
      this.statMasteredEl.textContent = `${mastered} / ${WORLDS.length}`;
    }
    updateCompareState(compareWorldId) {
      for (const [id, btn] of this.compareButtons.entries()) {
        btn.classList.toggle("active", id === compareWorldId);
      }
      this.btnCompare.classList.toggle("active", this.compareOpen || compareWorldId !== null);
    }
    updateTelemetry(velocityKmS, angleDeg, preview, canLaunch) {
      this.sliderVelocity.value = String(velocityKmS);
      this.sliderAngle.value = String(Math.round(angleDeg));
      this.valVelocityEl.textContent = formatSpeed(velocityKmS);
      this.valAngleEl.textContent = `${Math.round(angleDeg)}\xB0`;
      this.sliderVelocity.classList.toggle("escape-ready", preview.willEscape);
      this.thresholdStatusEl.classList.toggle("ready", preview.willEscape);
      this.thresholdStatusEl.textContent = preview.willEscape ? `\u25CF ${preview.efficiencyLabel}` : `\u25CB ${Math.round(preview.ratio * 100)}% OF ESCAPE`;
      this.valEfficiencyEl.textContent = preview.willEscape ? `Fuel Eff: ${Math.round(preview.efficiency * 100)}%` : "Fuel Eff: \u2014";
      this.btnLaunch.disabled = !canLaunch;
      this.btnLaunch.textContent = canLaunch ? "LAUNCH PROBE" : "IN FLIGHT...";
    }
    updateScore(score) {
      this.statScoreEl.textContent = score.toLocaleString();
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    updateTutorial(step) {
      if (step <= 0 || step > 3) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      this.tutorialStepPill.textContent = `STEP ${step} / 3`;
      if (step === 1) {
        this.tutorialText.textContent = "Adjust Launch Velocity (slider or drag on the funnel) until the trajectory arc shifts to GLOWING GREEN.";
      } else if (step === 2) {
        this.tutorialText.textContent = "Green arc locked! Press LAUNCH PROBE (or SPACE) to blast out of the gravity well and earn a Fuel Efficiency bonus.";
      } else {
        this.tutorialText.textContent = "Great launch! Now pick another world below (try Mercury, Saturn, or Jupiter) or click COMPARE to overlay two funnels.";
      }
    }
    showResult(result) {
      this.resultBanner.classList.remove("hidden");
      this.resultBanner.classList.toggle("fail", !result.escaped);
      this.resultRankEl.textContent = result.escaped ? result.rank : "FALL";
      this.resultHeadlineEl.textContent = result.escaped ? "ESCAPE VELOCITY ACHIEVED!" : "CAPTURED BY GRAVITY WELL";
      this.resultPointsEl.textContent = result.escaped ? `+${result.basePoints} Escape \xB7 +${result.efficiencyBonus} Fuel Efficiency Bonus (${result.totalPoints} pts)` : "Probe slid back to the funnel center \u2014 add more velocity!";
      this.resultSummaryEl.textContent = result.summary;
      this.btnResultNext.classList.toggle("hidden", !result.escaped);
    }
    hideResult() {
      this.resultBanner.classList.add("hidden");
    }
    showConceptCard(card) {
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptSummary.textContent = card.plainSummary;
      this.conceptTakeaway.textContent = card.keyTakeaway;
      this.conceptRealworld.textContent = card.realWorldNote;
      this.conceptModal.classList.remove("hidden");
    }
    hideConceptCard() {
      this.conceptModal.classList.add("hidden");
    }
    isAnyModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
    }
    closeAllModals() {
      this.conceptModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    totalScore: 0,
    highScore: 0,
    completedTutorial: false,
    seenConcepts: [],
    worldProgress: {},
    selectedWorldId: "comet67p"
  };
  var SAVE_KEY = "gravity_well_lab_save";
  var GravityWellApp = class {
    canvas;
    ctx;
    renderer = new GravityWellRenderer();
    ui;
    audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "gravity_well_lab_muted",
      defaultSfxMinGapMs: 45
    });
    screen = "title";
    paused = false;
    audioStarted = false;
    width = 1280;
    height = 720;
    isCompact = false;
    time = 0;
    lastRafMs = 0;
    save = structuredClone(DEFAULT_SAVE);
    currentWorld = WORLDS[0];
    compareWorld = null;
    metrics;
    compareMetrics = null;
    launchVelocityKmS = 6e-4;
    // starts slightly below escape on Comet 67P so player discovers green lock
    launchAngleDeg = 58;
    wasEscapeLocked = false;
    preview;
    probe;
    particles = [];
    escapeFlash = 0;
    isDraggingAim = false;
    dragPointer = null;
    tutorialStep = 0;
    // 0 = inactive, 1..3 = active onboarding steps
    activeConceptId = null;
    pendingConceptQueue = [];
    gamepadCooldown = 0;
    unsubscribeAutoSave = null;
    constructor() {
      this.canvas = document.getElementById("sim-canvas");
      const ctx = this.canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D canvas context");
      this.ctx = ctx;
      this.metrics = computeFunnelMetrics(this.currentWorld, this.width, this.height, false);
      this.preview = computeTrajectoryPreview(
        this.currentWorld,
        this.metrics,
        this.launchVelocityKmS,
        this.launchAngleDeg
      );
      this.probe = this.createReadyProbe();
      this.ui = new LabUI({
        onStart: () => this.startMission(),
        onSelectWorld: (id) => this.selectWorld(id, true),
        onCompareWorld: (id) => this.setCompareWorld(id),
        onVelocityChange: (v) => this.setLaunchParams(v, this.launchAngleDeg),
        onAngleChange: (a) => this.setLaunchParams(this.launchVelocityKmS, a),
        onLaunch: () => this.launchProbe(),
        onNextWorld: () => this.selectNextWorld(),
        onToggleMute: () => this.toggleMute(),
        onSkipTutorial: () => this.completeTutorial(),
        onReplayTutorial: () => this.startTutorial(),
        onDismissConcept: () => this.onConceptDismissed(),
        onUiClick: () => this.playSfx("click")
      });
      this.handleResize();
      this.bindInputs();
      this.registerWindowGame();
      this.preloadAssetsAndSave();
      this.lastRafMs = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }
    async preloadAssetsAndSave() {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.catch(() => {
        });
      }
      this.audio.load({
        bgm: "assets/audio/space_ambient.mp3",
        click: "assets/audio/sfx_click.wav",
        lock: "assets/audio/sfx_lock.wav",
        launch: "assets/audio/sfx_launch.wav",
        escape: "assets/audio/sfx_escape.wav",
        capture: "assets/audio/sfx_capture.wav",
        switch: "assets/audio/sfx_switch.wav"
      }).catch(() => {
      });
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            totalScore: Number.isFinite(loaded.totalScore) ? Number(loaded.totalScore) : 0,
            highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
            completedTutorial: Boolean(loaded.completedTutorial),
            seenConcepts: Array.isArray(loaded.seenConcepts) ? [...loaded.seenConcepts] : [],
            worldProgress: loaded.worldProgress && typeof loaded.worldProgress === "object" ? { ...loaded.worldProgress } : {},
            selectedWorldId: typeof loaded.selectedWorldId === "string" && WORLDS.some((w) => w.id === loaded.selectedWorldId) ? loaded.selectedWorldId : DEFAULT_SAVE.selectedWorldId
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      this.ui.updateScore(this.save.totalScore);
      this.ui.updateMuteButton(this.audio.isMuted());
      this.currentWorld = getWorldById("saturn");
      this.launchVelocityKmS = this.currentWorld.escapeVelocityKmS * 1.05;
      this.recomputeGeometry();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: this.save,
          high_score: this.save.highScore
        }),
        { intervalMs: 12e3 }
      );
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
      });
    }
    unlockAudioOnce() {
      if (this.audioStarted) return;
      this.audioStarted = true;
      this.audio.unlock();
      this.audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      this.ui.updateMuteButton(this.audio.isMuted());
    }
    playSfx(key, rate = 1) {
      if (!this.audioStarted) return;
      this.audio.playSfx(key, { rate });
    }
    toggleMute() {
      this.unlockAudioOnce();
      const muted = this.audio.toggleMute();
      this.ui.updateMuteButton(muted);
    }
    startMission() {
      this.unlockAudioOnce();
      this.playSfx("click");
      this.screen = "playing";
      this.ui.showGameplay();
      const startId = this.save.completedTutorial ? this.save.selectedWorldId : "comet67p";
      this.selectWorld(startId, false);
      if (!this.save.completedTutorial) {
        this.startTutorial();
      }
    }
    startTutorial() {
      this.tutorialStep = 1;
      this.ui.updateTutorial(1);
      this.setLaunchParams(this.currentWorld.escapeVelocityKmS * 0.65, 58, false);
    }
    completeTutorial() {
      this.tutorialStep = 0;
      this.save.completedTutorial = true;
      this.ui.updateTutorial(0);
      this.persistSave();
    }
    createReadyProbe() {
      const origin = getLaunchOrigin(this.metrics);
      return {
        phase: "ready",
        x: origin.x,
        y: origin.y,
        vx: 0,
        vy: 0,
        angleRad: -(this.launchAngleDeg * Math.PI) / 180,
        progress: 0,
        speedNorm: 0,
        trail: [],
        launchVelocityKmS: this.launchVelocityKmS,
        launchAngleDeg: this.launchAngleDeg,
        willEscape: this.preview.willEscape,
        efficiency: this.preview.efficiency,
        ascentPath: [],
        slideBackPath: [],
        apexPoint: origin,
        resultTimer: 0
      };
    }
    selectWorld(worldId, playAudio = true) {
      const world = getWorldById(worldId);
      this.currentWorld = world;
      this.save.selectedWorldId = world.id;
      if (playAudio) this.playSfx("switch");
      if (this.compareWorld?.id === world.id) {
        this.compareWorld = null;
        this.compareMetrics = null;
        this.ui.updateCompareState(null);
      }
      this.launchVelocityKmS = Number((world.escapeVelocityKmS * 0.68).toFixed(5));
      this.wasEscapeLocked = false;
      this.ui.hideResult();
      this.particles = [];
      this.recomputeGeometry();
      this.probe = this.createReadyProbe();
      this.ui.updateWorld(
        world,
        this.launchVelocityKmS,
        this.launchAngleDeg,
        this.save.worldProgress
      );
      this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, true);
      if (this.tutorialStep === 3) {
        this.completeTutorial();
      }
      if (this.screen === "playing" && world.conceptTrigger) {
        this.triggerConceptIfNew(world.conceptTrigger);
      }
    }
    selectNextWorld() {
      const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
      const nextIdx = (idx + 1) % WORLDS.length;
      this.selectWorld(WORLDS[nextIdx].id, true);
    }
    setCompareWorld(worldId) {
      if (!worldId || worldId === this.currentWorld.id) {
        this.compareWorld = null;
        this.compareMetrics = null;
      } else {
        this.compareWorld = getWorldById(worldId);
        this.compareMetrics = computeFunnelMetrics(
          this.compareWorld,
          this.width,
          this.height,
          this.isCompact
        );
        if (this.screen === "playing") {
          this.triggerConceptIfNew("density_vs_mass");
        }
        if (this.tutorialStep === 3) {
          this.completeTutorial();
        }
      }
      this.ui.updateCompareState(this.compareWorld?.id ?? null);
    }
    setLaunchParams(velocityKmS, angleDeg, playLockSfx = true) {
      const minV = this.currentWorld.maxSliderKmS * 0.04;
      this.launchVelocityKmS = Math.max(minV, Math.min(this.currentWorld.maxSliderKmS, velocityKmS));
      if (angleDeg !== void 0) {
        this.launchAngleDeg = Math.max(25, Math.min(85, angleDeg));
      }
      if (this.probe.phase === "escaped" || this.probe.phase === "captured") {
        this.probe = this.createReadyProbe();
        this.ui.hideResult();
      }
      this.preview = computeTrajectoryPreview(
        this.currentWorld,
        this.metrics,
        this.launchVelocityKmS,
        this.launchAngleDeg
      );
      if (this.probe.phase === "ready") {
        this.probe.launchVelocityKmS = this.launchVelocityKmS;
        this.probe.launchAngleDeg = this.launchAngleDeg;
        this.probe.willEscape = this.preview.willEscape;
        this.probe.efficiency = this.preview.efficiency;
      }
      if (playLockSfx && this.preview.willEscape && !this.wasEscapeLocked) {
        this.playSfx("lock");
        if (this.tutorialStep === 1) {
          this.tutorialStep = 2;
          this.ui.updateTutorial(2);
        }
      }
      this.wasEscapeLocked = this.preview.willEscape;
      this.ui.updateTelemetry(
        this.launchVelocityKmS,
        this.launchAngleDeg,
        this.preview,
        this.probe.phase === "ready"
      );
    }
    launchProbe() {
      if (this.screen !== "playing") return;
      if (this.probe.phase === "ascending" || this.probe.phase === "sliding_back") return;
      this.unlockAudioOnce();
      this.ui.hideResult();
      this.playSfx("launch");
      this.preview = computeTrajectoryPreview(
        this.currentWorld,
        this.metrics,
        this.launchVelocityKmS,
        this.launchAngleDeg
      );
      const origin = getLaunchOrigin(this.metrics);
      this.probe = {
        phase: "ascending",
        x: origin.x,
        y: origin.y,
        vx: 0,
        vy: 0,
        angleRad: -(this.launchAngleDeg * Math.PI) / 180,
        progress: 0,
        speedNorm: 1,
        trail: [{ x: origin.x, y: origin.y }],
        launchVelocityKmS: this.launchVelocityKmS,
        launchAngleDeg: this.launchAngleDeg,
        willEscape: this.preview.willEscape,
        efficiency: this.preview.efficiency,
        ascentPath: [...this.preview.ascentPoints],
        slideBackPath: [...this.preview.slideBackPoints],
        apexPoint: { ...this.preview.apexPoint },
        resultTimer: 0
      };
      this.spawnBurst(origin.x, origin.y, this.preview.willEscape ? "#2dff9a" : "#ff9f43", 16);
      if (navigator.vibrate) {
        navigator.vibrate(15);
      }
      this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, false);
    }
    onFlightComplete(escaped) {
      const result = evaluateLaunch(this.currentWorld, this.probe.launchVelocityKmS);
      const prev = this.save.worldProgress[this.currentWorld.id] ?? {
        escaped: false,
        bestEfficiency: 0,
        bestScore: 0,
        attempts: 0
      };
      prev.attempts += 1;
      if (escaped) {
        this.playSfx("escape");
        this.escapeFlash = 1;
        this.spawnBurst(this.probe.x, this.probe.y, "#2dff9a", 28);
        const scoreGain = Math.max(0, result.totalPoints - prev.bestScore);
        prev.escaped = true;
        prev.bestEfficiency = Math.max(prev.bestEfficiency, result.efficiency);
        prev.bestScore = Math.max(prev.bestScore, result.totalPoints);
        this.save.totalScore += scoreGain;
        this.save.highScore = Math.max(this.save.highScore, this.save.totalScore);
        if (this.tutorialStep === 2) {
          this.tutorialStep = 3;
          this.ui.updateTutorial(3);
        }
        this.triggerConceptIfNew("escape_velocity");
        if (result.efficiencyBonus > 0) {
          this.triggerConceptIfNew("fuel_efficiency");
        }
      } else {
        this.playSfx("capture");
        this.spawnBurst(this.probe.x, this.probe.y, "#ff5e57", 14);
        this.triggerConceptIfNew("gravity_capture");
      }
      this.save.worldProgress[this.currentWorld.id] = prev;
      this.ui.updateScore(this.save.totalScore);
      this.ui.updateWorldSelectorStates(this.currentWorld.id, this.save.worldProgress);
      this.ui.showResult(result);
      this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, true);
      this.persistSave();
    }
    triggerConceptIfNew(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      if (!CONCEPT_CARDS[conceptId]) return;
      if (this.activeConceptId === conceptId || this.pendingConceptQueue.includes(conceptId)) return;
      this.pendingConceptQueue.push(conceptId);
      if (!this.activeConceptId) {
        this.showNextQueuedConcept();
      }
    }
    showNextQueuedConcept() {
      const nextId = this.pendingConceptQueue.shift();
      if (!nextId) return;
      const card = CONCEPT_CARDS[nextId];
      if (!card) return;
      this.activeConceptId = nextId;
      this.save.seenConcepts.push(nextId);
      this.ui.showConceptCard(card);
      this.persistSave();
    }
    onConceptDismissed() {
      this.activeConceptId = null;
      if (this.pendingConceptQueue.length > 0) {
        this.showNextQueuedConcept();
      }
    }
    persistSave() {
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 35 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          size: 2 + Math.random() * 2.8,
          color
        });
      }
    }
    recomputeGeometry() {
      this.metrics = computeFunnelMetrics(
        this.currentWorld,
        this.width,
        this.height,
        this.isCompact
      );
      this.compareMetrics = this.compareWorld ? computeFunnelMetrics(this.compareWorld, this.width, this.height, this.isCompact) : null;
      this.preview = computeTrajectoryPreview(
        this.currentWorld,
        this.metrics,
        this.launchVelocityKmS,
        this.launchAngleDeg
      );
      if (this.probe && this.probe.phase === "ready") {
        const origin = getLaunchOrigin(this.metrics);
        this.probe.x = origin.x;
        this.probe.y = origin.y;
      }
    }
    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.isCompact = this.width < 760 || this.height < 520;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.recomputeGeometry();
    }
    bindInputs() {
      window.addEventListener("resize", () => this.handleResize());
      const updateAimFromPointer = (clientX, clientY) => {
        if (this.screen !== "playing" || this.ui.isAnyModalOpen()) return;
        if (this.probe.phase === "ascending" || this.probe.phase === "sliding_back") return;
        const origin = getLaunchOrigin(this.metrics);
        const dx = Math.max(12, clientX - origin.x);
        const dy = Math.max(12, origin.y - clientY);
        const dist = Math.hypot(dx, dy);
        const angleDeg = Math.max(25, Math.min(85, Math.atan2(dy, dx) * 180 / Math.PI));
        const norm = Math.max(0.05, Math.min(1, (dist - 16) / Math.min(240, this.width * 0.34)));
        const vel = norm * this.currentWorld.maxSliderKmS;
        this.dragPointer = { x: clientX, y: clientY };
        this.setLaunchParams(vel, angleDeg);
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.unlockAudioOnce();
        if (this.screen !== "playing" || this.ui.isAnyModalOpen()) return;
        this.isDraggingAim = true;
        this.canvas.setPointerCapture(e.pointerId);
        updateAimFromPointer(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.isDraggingAim) return;
        updateAimFromPointer(e.clientX, e.clientY);
      });
      const endDrag = () => {
        this.isDraggingAim = false;
        this.dragPointer = null;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        this.unlockAudioOnce();
        if (this.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startMission();
          }
          return;
        }
        if (e.code === "Escape") {
          if (this.ui.isAnyModalOpen()) {
            this.ui.closeAllModals();
            this.onConceptDismissed();
          }
          return;
        }
        if (this.ui.isAnyModalOpen()) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.ui.closeAllModals();
            this.onConceptDismissed();
          }
          return;
        }
        const stepV = this.currentWorld.maxSliderKmS * 0.03;
        if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          this.setLaunchParams(this.launchVelocityKmS + stepV);
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          e.preventDefault();
          this.setLaunchParams(this.launchVelocityKmS - stepV);
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.setLaunchParams(this.launchVelocityKmS, this.launchAngleDeg + 2);
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.setLaunchParams(this.launchVelocityKmS, this.launchAngleDeg - 2);
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.launchProbe();
        } else if (e.code === "KeyE") {
          this.selectNextWorld();
        } else if (e.code === "KeyQ") {
          const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
          const prevIdx = (idx - 1 + WORLDS.length) % WORLDS.length;
          this.selectWorld(WORLDS[prevIdx].id, true);
        }
      });
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.ui.isAnyModalOpen()) return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const deadzone = 0.2;
      const axisY = Math.abs(pad.axes[1] ?? 0) > deadzone ? -(pad.axes[1] ?? 0) : 0;
      const axisX = Math.abs(pad.axes[0] ?? 0) > deadzone ? pad.axes[0] ?? 0 : 0;
      if (axisY !== 0 || axisX !== 0) {
        const dv = axisY * this.currentWorld.maxSliderKmS * 0.65 * dt;
        const da = -axisX * 45 * dt;
        this.setLaunchParams(this.launchVelocityKmS + dv, this.launchAngleDeg + da);
      }
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown <= 0) {
        if (pad.buttons[0]?.pressed) {
          this.launchProbe();
          this.gamepadCooldown = 0.35;
        } else if (pad.buttons[5]?.pressed) {
          this.selectNextWorld();
          this.gamepadCooldown = 0.25;
        } else if (pad.buttons[4]?.pressed) {
          const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
          this.selectWorld(WORLDS[(idx - 1 + WORLDS.length) % WORLDS.length].id, true);
          this.gamepadCooldown = 0.25;
        }
      }
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      this.escapeFlash = Math.max(0, this.escapeFlash - clampedDt * 1.9);
      this.pollGamepad(clampedDt);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= clampedDt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      if (this.probe.phase === "ascending") {
        const duration = this.probe.willEscape ? 1.15 : 0.85;
        this.probe.progress += clampedDt / duration;
        const tSample = this.probe.willEscape ? Math.min(1, this.probe.progress) : 1 - Math.pow(1 - Math.min(1, this.probe.progress), 1.85);
        const sample = samplePolyline(this.probe.ascentPath, tSample);
        this.probe.x = sample.x;
        this.probe.y = sample.y;
        this.probe.angleRad = sample.angleRad;
        this.probe.trail.push({ x: sample.x, y: sample.y });
        if (this.probe.trail.length > 44) this.probe.trail.shift();
        if (Math.random() < 0.75) {
          this.particles.push({
            x: sample.x - Math.cos(sample.angleRad) * 8,
            y: sample.y - Math.sin(sample.angleRad) * 8,
            vx: -Math.cos(sample.angleRad) * 55 + (Math.random() - 0.5) * 24,
            vy: -Math.sin(sample.angleRad) * 55 + (Math.random() - 0.5) * 24,
            life: 0.25 + Math.random() * 0.2,
            maxLife: 0.45,
            size: 2.2,
            color: this.probe.willEscape ? "#2dff9a" : "#ff9f43"
          });
        }
        if (this.probe.progress >= 1) {
          if (this.probe.willEscape) {
            this.probe.phase = "escaped";
            this.onFlightComplete(true);
          } else {
            this.probe.phase = "sliding_back";
            this.probe.progress = 0;
          }
        }
      } else if (this.probe.phase === "sliding_back") {
        const slideDuration = 0.9;
        this.probe.progress += clampedDt / slideDuration;
        const tEase = Math.pow(Math.min(1, this.probe.progress), 1.45);
        const sample = samplePolyline(this.probe.slideBackPath, tEase);
        this.probe.x = sample.x;
        this.probe.y = sample.y;
        this.probe.angleRad = sample.angleRad;
        this.probe.trail.push({ x: sample.x, y: sample.y });
        if (this.probe.trail.length > 44) this.probe.trail.shift();
        if (this.probe.progress >= 1) {
          const origin = getLaunchOrigin(this.metrics);
          this.probe.x = origin.x;
          this.probe.y = origin.y;
          this.probe.phase = "captured";
          this.onFlightComplete(false);
        }
      }
      if (this.screen === "title") {
        const origin = getLaunchOrigin(this.metrics);
        this.probe.x = origin.x;
        this.probe.y = origin.y;
        this.launchAngleDeg = 55 + Math.sin(this.time * 0.7) * 8;
        this.preview = computeTrajectoryPreview(
          this.currentWorld,
          this.metrics,
          this.launchVelocityKmS,
          this.launchAngleDeg
        );
      }
    }
    renderFrame() {
      this.renderer.render(this.ctx, {
        width: this.width,
        height: this.height,
        isCompact: this.isCompact,
        time: this.time,
        world: this.currentWorld,
        metrics: this.metrics,
        compareWorld: this.compareWorld,
        compareMetrics: this.compareMetrics,
        preview: this.preview,
        probe: this.probe,
        particles: this.particles,
        isDraggingAim: this.isDraggingAim,
        dragPointer: this.dragPointer,
        escapeFlash: this.escapeFlash
      });
    }
    loop(nowMs) {
      const dt = Math.max(0, (nowMs - this.lastRafMs) / 1e3);
      this.lastRafMs = nowMs;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderFrame();
      this.syncWindowState();
      requestAnimationFrame((t) => this.loop(t));
    }
    syncWindowState() {
      if (!window.game) return;
      const masteredCount = Object.values(this.save.worldProgress).filter((p) => p.escaped).length;
      const worldIndex = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
      window.game.state = {
        screen: this.screen,
        score: this.save.totalScore,
        highScore: this.save.highScore,
        lives: 3,
        worldId: this.currentWorld.id,
        worldIndex,
        worldsMastered: masteredCount,
        compareWorldId: this.compareWorld?.id ?? null,
        launchVelocityKmS: this.launchVelocityKmS,
        launchAngleDeg: this.launchAngleDeg,
        willEscape: this.preview.willEscape,
        probePhase: this.probe.phase,
        tutorialStep: this.tutorialStep,
        activeConceptId: this.activeConceptId,
        player: { x: Math.round(this.probe.x), y: Math.round(this.probe.y) }
      };
    }
    registerWindowGame() {
      window.game = {
        state: {
          screen: this.screen,
          score: 0,
          highScore: 0,
          lives: 3,
          worldId: this.currentWorld.id,
          worldIndex: 0,
          worldsMastered: 0,
          compareWorldId: null,
          launchVelocityKmS: this.launchVelocityKmS,
          launchAngleDeg: this.launchAngleDeg,
          willEscape: this.preview.willEscape,
          probePhase: this.probe.phase,
          tutorialStep: this.tutorialStep,
          activeConceptId: null,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderFrame();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastRafMs = performance.now();
        },
        selectWorld: (id) => {
          this.selectWorld(id, false);
          this.renderFrame();
          this.syncWindowState();
        },
        setLaunchParams: (v, a) => {
          this.setLaunchParams(v, a, false);
          this.renderFrame();
          this.syncWindowState();
        },
        launch: () => {
          this.launchProbe();
          this.syncWindowState();
        },
        dismissModal: () => {
          this.ui.closeAllModals();
          this.onConceptDismissed();
          this.syncWindowState();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new GravityWellApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy93b3JsZHMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7XG4gIEZ1bm5lbE1ldHJpY3MsXG4gIE1pc3Npb25SZXN1bHQsXG4gIFBvaW50MkQsXG4gIFRyYWplY3RvcnlQcmV2aWV3LFxuICBXb3JsZERhdGEsXG59IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIENvbXB1dGVzIHJlc3BvbnNpdmUgMkQgc2lkZS1vbiBmdW5uZWwgZ2VvbWV0cnkgZm9yIHRoZSBnaXZlbiB3b3JsZCBhbmQgdmlld3BvcnQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRnVubmVsTWV0cmljcyhcbiAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIGlzQ29tcGFjdDogYm9vbGVhbixcbik6IEZ1bm5lbE1ldHJpY3Mge1xuICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICBjb25zdCBpc1BvcnRyYWl0ID0gaGVpZ2h0ID4gd2lkdGg7XG4gIC8vIFJpbSBzaXRzIGluIHVwcGVyLW1pZGRsZSBhcmVhIGxlYXZpbmcgY2xlYXIgcm9vbSBmb3IgSFVEIGFuZCBlc2NhcGUgc3BhY2UgYWJvdmVcbiAgY29uc3QgcmltWSA9IGlzUG9ydHJhaXQgPyBoZWlnaHQgKiAwLjMyIDogaXNDb21wYWN0ID8gaGVpZ2h0ICogMC4yNyA6IGhlaWdodCAqIDAuMjY7XG4gIC8vIEF2YWlsYWJsZSB2ZXJ0aWNhbCBwbHVuZ2UgYmVsb3cgcmltIGJlZm9yZSBib3R0b20gY29udHJvbHNcbiAgY29uc3QgbWF4RGVwdGggPSBpc1BvcnRyYWl0ID8gaGVpZ2h0ICogMC4yNSA6IGlzQ29tcGFjdCA/IGhlaWdodCAqIDAuMzYgOiBoZWlnaHQgKiAwLjUwO1xuICBjb25zdCBkZXB0aFB4ID0gTWF0aC5tYXgoMjQsIG1heERlcHRoICogd29ybGQuZGVwdGhOb3JtKTtcblxuICBjb25zdCBoYWxmU3BhblggPSBNYXRoLm1pbih3aWR0aCAqIDAuNDQsIDU0MCk7XG4gIGNvbnN0IGJhc2VOZWNrID0gTWF0aC5taW4od2lkdGggKiAwLjEzNSwgMTM4KTtcbiAgY29uc3QgbmVja1B4ID0gTWF0aC5tYXgoMzYsIGJhc2VOZWNrICogd29ybGQubmVja05vcm0pO1xuXG4gIC8vIFZpc3VhbCBwbGFuZXQgb3JiIHJhZGl1cyBhdCBib3R0b20gb2YgZnVubmVsXG4gIGNvbnN0IGNvcmVSYWRpdXMgPSBNYXRoLm1heCg4LCBNYXRoLm1pbigyMiwgOCArIHdvcmxkLmRlcHRoTm9ybSAqIDEzKSk7XG4gIGNvbnN0IGNlbnRlclkgPSByaW1ZICsgZGVwdGhQeDtcblxuICByZXR1cm4ge1xuICAgIGN4LFxuICAgIHJpbVksXG4gICAgZGVwdGhQeCxcbiAgICBuZWNrUHgsXG4gICAgY29yZVJhZGl1cyxcbiAgICBjZW50ZXJZLFxuICAgIHN0ZWVwbmVzczogd29ybGQuc3RlZXBuZXNzLFxuICAgIGhhbGZTcGFuWCxcbiAgfTtcbn1cblxuLyoqXG4gKiBTaWRlLW9uIGdyYXZpdGF0aW9uYWwgcG90ZW50aWFsIGN1cnZlIHkoZHgpIHdoZXJlIGR4ID0geCAtIGN4LlxuICogQXQgZHggPSAwLCB5ID0gcmltWSArIGRlcHRoUHggKGRlZXBlc3QgcG9pbnQpLlxuICogQXMgfGR4fCBncm93cywgeSAtPiByaW1ZIChmbGF0IHNwYWNlIC8gZXNjYXBlIGhvcml6b24pLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlRnVubmVsWShkeDogbnVtYmVyLCBtZXRyaWNzOiBGdW5uZWxNZXRyaWNzKTogbnVtYmVyIHtcbiAgY29uc3QgciA9IE1hdGguYWJzKGR4KTtcbiAgY29uc3QgZGVub20gPSAxICsgTWF0aC5wb3cociAvIG1ldHJpY3MubmVja1B4LCBtZXRyaWNzLnN0ZWVwbmVzcyk7XG4gIHJldHVybiBtZXRyaWNzLnJpbVkgKyBtZXRyaWNzLmRlcHRoUHggLyBkZW5vbTtcbn1cblxuLyoqXG4gKiBMYXVuY2ggcGFkIGFuY2hvciBqdXN0IGFib3ZlIHRoZSBwbGFuZXQgY29yZSBhdCB0aGUgZnVubmVsIGNlbnRlci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldExhdW5jaE9yaWdpbihtZXRyaWNzOiBGdW5uZWxNZXRyaWNzKTogUG9pbnQyRCB7XG4gIHJldHVybiB7XG4gICAgeDogbWV0cmljcy5jeCxcbiAgICB5OiBtZXRyaWNzLmNlbnRlclkgLSBtZXRyaWNzLmNvcmVSYWRpdXMgLSAxMCxcbiAgfTtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyB0aGUgbGl2ZSB0cmFqZWN0b3J5IHByZXZpZXcgYXJjIGFuZCBmbGlnaHQgcGF0aCBwb2ludHMuXG4gKiAtIFdoZW4gbGF1bmNoVmVsb2NpdHlLbVMgPj0gd29ybGQuZXNjYXBlVmVsb2NpdHlLbVMsIHRoZSB0cmFqZWN0b3J5IGVzY2FwZXNcbiAqICAgb3V0IG9mIHRoZSBmdW5uZWwgcmltICh0dXJucyBnbG93aW5nIGdyZWVuISkuXG4gKiAtIFdoZW4gbGF1bmNoVmVsb2NpdHlLbVMgPCB3b3JsZC5lc2NhcGVWZWxvY2l0eUttUywgdGhlIHByb2JlIGNsaW1icyB1cCB0aGVcbiAqICAgZnVubmVsIHdhbGwsIGhpdHMgaXRzIHBlYWsgYXBleCwgYW5kIHNsaWRlcyBiYWNrIGRvd24gdG8gdGhlIGNlbnRlciBwb2ludC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUcmFqZWN0b3J5UHJldmlldyhcbiAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgbWV0cmljczogRnVubmVsTWV0cmljcyxcbiAgbGF1bmNoVmVsb2NpdHlLbVM6IG51bWJlcixcbiAgbGF1bmNoQW5nbGVEZWc6IG51bWJlcixcbik6IFRyYWplY3RvcnlQcmV2aWV3IHtcbiAgY29uc3Qgb3JpZ2luID0gZ2V0TGF1bmNoT3JpZ2luKG1ldHJpY3MpO1xuICBjb25zdCB2RXNjID0gTWF0aC5tYXgod29ybGQuZXNjYXBlVmVsb2NpdHlLbVMsIDAuMDAwMSk7XG4gIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgbGF1bmNoVmVsb2NpdHlLbVMgLyB2RXNjKTtcbiAgY29uc3Qgd2lsbEVzY2FwZSA9IHJhdGlvID49IDAuOTk5OyAvLyB0aW55IGVwc2lsb24gZm9yIGZsb2F0aW5nIHBvaW50IHNsaWRlclxuXG4gIGNvbnN0IGVmZmljaWVuY3kgPSB3aWxsRXNjYXBlID8gTWF0aC5taW4oMSwgMSAvIE1hdGgubWF4KHJhdGlvLCAxKSkgOiAwO1xuICBsZXQgZWZmaWNpZW5jeUxhYmVsID0gJ1NVQi1FU0NBUEUnO1xuICBpZiAod2lsbEVzY2FwZSkge1xuICAgIGlmIChyYXRpbyA8PSAxLjA4KSBlZmZpY2llbmN5TGFiZWwgPSAnT1BUSU1BTCBGVUVMJztcbiAgICBlbHNlIGlmIChyYXRpbyA8PSAxLjI1KSBlZmZpY2llbmN5TGFiZWwgPSAnR09PRCBGVUVMJztcbiAgICBlbHNlIGVmZmljaWVuY3lMYWJlbCA9ICdFWENFU1MgRlVFTCc7XG4gIH1cblxuICBjb25zdCBhbmdsZVJhZCA9IChsYXVuY2hBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAvLyBIb3Jpem9udGFsIHNwcmVhZCBmYWN0b3I6IHN0ZWVwZXIgYW5nbGUgLT4gdGlnaHRlciBjdXJ2ZTsgc2hhbGxvd2VyIC0+IHdpZGVyIHN3ZWVwIGFsb25nIHJpbVxuICBjb25zdCBjb3NBID0gTWF0aC5jb3MoYW5nbGVSYWQpO1xuICBjb25zdCBzaW5BID0gTWF0aC5zaW4oYW5nbGVSYWQpO1xuXG4gIGNvbnN0IGFzY2VudFBvaW50czogUG9pbnQyRFtdID0gW107XG4gIGNvbnN0IHNsaWRlQmFja1BvaW50czogUG9pbnQyRFtdID0gW107XG4gIGxldCBlc2NhcGVDcm9zc1BvaW50OiBQb2ludDJEIHwgbnVsbCA9IG51bGw7XG5cbiAgaWYgKHdpbGxFc2NhcGUpIHtcbiAgICAvLyBIeXBlcmJvbGljIGVzY2FwZSBjdXJ2ZSBicmVha2luZyBjbGVhbmx5IG91dCBhYm92ZSB0aGUgZnVubmVsIHJpbVxuICAgIGNvbnN0IHN0ZXBzID0gNDg7XG4gICAgY29uc3QgZXhjZXNzID0gTWF0aC5taW4ocmF0aW8gLSAxLCAxLjApO1xuICAgIGNvbnN0IHRvcFRhcmdldFkgPSBNYXRoLm1heCgxOCwgbWV0cmljcy5yaW1ZIC0gTWF0aC5taW4oMTMwLCBtZXRyaWNzLnJpbVkgKiAwLjcyKSk7XG4gICAgY29uc3QgaG9yaXpvbnRhbFJlYWNoID1cbiAgICAgIG1ldHJpY3MubmVja1B4ICogKDEuMjUgKyBjb3NBICogMS45NSkgKiAoMSAtIGV4Y2VzcyAqIDAuMTYpO1xuICAgIGNvbnN0IHRvdGFsQ2xpbWIgPSBvcmlnaW4ueSAtIHRvcFRhcmdldFk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgLy8gU21vb3RoIGxhdW5jaCBjdXJ2YXR1cmU6IHN0YXJ0cyBhbmdsZWQgb3V0LCBjdXJ2ZXMgc2xpZ2h0bHkgdXB3YXJkIGFzIGl0IGVzY2FwZXMgdGhlIHdlbGxcbiAgICAgIGNvbnN0IGJlbmQgPSBNYXRoLnBvdyh0LCAxLjE1KTtcbiAgICAgIGNvbnN0IHggPVxuICAgICAgICBvcmlnaW4ueCArXG4gICAgICAgIGhvcml6b250YWxSZWFjaCAqIChjb3NBICogdCAqIDAuNjUgKyBiZW5kICogKDAuNDUgKyAwLjU1ICogY29zQSkpO1xuICAgICAgLy8gVmVydGljYWwgcmlzZSBhY2NlbGVyYXRlcyBnZW50bHkgYWZ0ZXIgY2xlYXJpbmcgdGhlIHN0ZWVwIHRocm9hdFxuICAgICAgY29uc3QgeVByb2dyZXNzID0gTWF0aC5wb3codCwgMC44NiAtIGV4Y2VzcyAqIDAuMDgpICogKDAuODIgKyAwLjE4ICogc2luQSk7XG4gICAgICBjb25zdCByYXdZID0gb3JpZ2luLnkgLSB0b3RhbENsaW1iICogTWF0aC5taW4oMS4xMiwgeVByb2dyZXNzIC8gMC45Nik7XG4gICAgICAvLyBFbnN1cmUgcG9pbnQgc3RheXMgYWJvdmUgdGhlIGZ1bm5lbCBzdXJmYWNlXG4gICAgICBjb25zdCBmbG9vclkgPSBzYW1wbGVGdW5uZWxZKHggLSBtZXRyaWNzLmN4LCBtZXRyaWNzKSAtIDEwO1xuICAgICAgY29uc3QgeSA9IE1hdGgubWluKHJhd1ksIGZsb29yWSk7XG5cbiAgICAgIGNvbnN0IHB0ID0geyB4LCB5IH07XG4gICAgICBhc2NlbnRQb2ludHMucHVzaChwdCk7XG4gICAgICBpZiAoIWVzY2FwZUNyb3NzUG9pbnQgJiYgeSA8PSBtZXRyaWNzLnJpbVkpIHtcbiAgICAgICAgZXNjYXBlQ3Jvc3NQb2ludCA9IHB0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGFwZXhQb2ludCA9IGFzY2VudFBvaW50c1thc2NlbnRQb2ludHMubGVuZ3RoIC0gMV07XG4gICAgcmV0dXJuIHtcbiAgICAgIHdpbGxFc2NhcGU6IHRydWUsXG4gICAgICByYXRpbyxcbiAgICAgIGVmZmljaWVuY3ksXG4gICAgICBlZmZpY2llbmN5TGFiZWwsXG4gICAgICBhc2NlbnRQb2ludHMsXG4gICAgICBzbGlkZUJhY2tQb2ludHMsXG4gICAgICBhcGV4UG9pbnQsXG4gICAgICBlc2NhcGVDcm9zc1BvaW50LFxuICAgIH07XG4gIH1cblxuICAvLyBTdWItZXNjYXBlOiBwcm9iZSBjbGltYnMgdXAgdGhlIGZ1bm5lbCB3YWxsIHByb3BvcnRpb25hbGx5IHRvIHJhdGlvXjEuMyxcbiAgLy8gcmVhY2hlcyBhcGV4IGJlbG93IHRoZSBlc2NhcGUgcmltLCB0aGVuIHNsaWRlcyBiYWNrIGRvd24gYWxvbmcgdGhlIGZ1bm5lbCB0byBjZW50ZXIuXG4gIGNvbnN0IGNsaW1iRnJhY3Rpb24gPSBNYXRoLm1pbigwLjkzLCBNYXRoLnBvdyhNYXRoLm1heChyYXRpbywgMC4wNCksIDEuMjUpICogMC45NCk7XG4gIGNvbnN0IG1heER4ID0gTWF0aC5taW4oXG4gICAgbWV0cmljcy5oYWxmU3BhblggKiAwLjg4LFxuICAgIG1ldHJpY3MubmVja1B4ICogKDAuNCArIDIuMTUgKiBjbGltYkZyYWN0aW9uKSAqICgwLjY1ICsgMC42NSAqIGNvc0EpLFxuICApO1xuXG4gIC8vIEFwZXggc2l0cyBzbGlnaHRseSBhYm92ZSB0aGUgZnVubmVsIHN1cmZhY2UgYXQgbWF4RHgsIHN0aWxsIGJlbG93IHJpbVlcbiAgY29uc3QgZnVubmVsQXRBcGV4ID0gc2FtcGxlRnVubmVsWShtYXhEeCwgbWV0cmljcyk7XG4gIGNvbnN0IGFwZXhDbGVhcmFuY2UgPSBNYXRoLm1pbigzNCwgKDE0ICsgMjYgKiBzaW5BKSAqIGNsaW1iRnJhY3Rpb24pO1xuICBjb25zdCBhcGV4WSA9IE1hdGgubWF4KG1ldHJpY3MucmltWSArIDEyLCBmdW5uZWxBdEFwZXggLSBhcGV4Q2xlYXJhbmNlKTtcbiAgY29uc3QgYXBleFBvaW50OiBQb2ludDJEID0ge1xuICAgIHg6IG9yaWdpbi54ICsgbWF4RHgsXG4gICAgeTogTWF0aC5taW4ob3JpZ2luLnkgLSA2LCBhcGV4WSksXG4gIH07XG5cbiAgLy8gQXNjZW50OiBiYWxsaXN0aWMgYXJjIGZyb20gb3JpZ2luIHRvIGFwZXhQb2ludFxuICBjb25zdCBhc2NlbnRTdGVwcyA9IDMwO1xuICAvLyBDb250cm9sIHBvaW50IGJvd2VkIHVwd2FyZCBhY2NvcmRpbmcgdG8gbGF1bmNoIGFuZ2xlXG4gIGNvbnN0IGN0cmxYID0gb3JpZ2luLnggKyBtYXhEeCAqICgwLjMyICsgMC4yICogY29zQSk7XG4gIGNvbnN0IGN0cmxZID0gTWF0aC5taW4oXG4gICAgb3JpZ2luLnkgLSAxNixcbiAgICBhcGV4UG9pbnQueSAtICgxOCArIDM4ICogc2luQSAqIGNsaW1iRnJhY3Rpb24pLFxuICApO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBhc2NlbnRTdGVwczsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyBhc2NlbnRTdGVwcztcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICBjb25zdCB4ID0gaW52ICogaW52ICogb3JpZ2luLnggKyAyICogaW52ICogdCAqIGN0cmxYICsgdCAqIHQgKiBhcGV4UG9pbnQueDtcbiAgICBsZXQgeSA9IGludiAqIGludiAqIG9yaWdpbi55ICsgMiAqIGludiAqIHQgKiBjdHJsWSArIHQgKiB0ICogYXBleFBvaW50Lnk7XG4gICAgY29uc3QgZmxvb3JZID0gc2FtcGxlRnVubmVsWSh4IC0gbWV0cmljcy5jeCwgbWV0cmljcykgLSA3O1xuICAgIHkgPSBNYXRoLm1pbih5LCBmbG9vclkpO1xuICAgIGFzY2VudFBvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgfVxuXG4gIC8vIFNsaWRlLWJhY2s6IGZvbGxvd3MgdGhlIGdyYXZpdGF0aW9uYWwgZnVubmVsIGNvbnRvdXIgcmlnaHQgYmFjayBkb3duIHRvIHRoZSBjZW50ZXIhXG4gIGNvbnN0IHNsaWRlU3RlcHMgPSAzMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2xpZGVTdGVwczsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyBzbGlkZVN0ZXBzO1xuICAgIC8vIEVhc2UtaW4gYWNjZWxlcmF0aW9uIGFzIGl0IHNsaWRlcyBkb3duIHRoZSBzdGVlcCB0aHJvYXRcbiAgICBjb25zdCBlYXNlID0gdCAqIHQgKiAwLjQ1ICsgdCAqIDAuNTU7XG4gICAgY29uc3QgZHggPSBtYXhEeCAqICgxIC0gZWFzZSk7XG4gICAgY29uc3QgeCA9IG1ldHJpY3MuY3ggKyBkeDtcbiAgICAvLyBCbGVuZCBmcm9tIGFwZXggY2xlYXJhbmNlIGRvd24gb250byB0aGUgZnVubmVsIHdhbGwsIGVuZGluZyBhdCBvcmlnaW5cbiAgICBjb25zdCBjbGVhcmFuY2UgPSBhcGV4Q2xlYXJhbmNlICogTWF0aC5wb3coMSAtIHQsIDIuMikgKyA4ICogKDEgLSB0KTtcbiAgICBjb25zdCB3YWxsWSA9IHNhbXBsZUZ1bm5lbFkoZHgsIG1ldHJpY3MpIC0gY2xlYXJhbmNlO1xuICAgIGNvbnN0IHkgPSBpID09PSBzbGlkZVN0ZXBzID8gb3JpZ2luLnkgOiBNYXRoLm1pbihvcmlnaW4ueSwgd2FsbFkpO1xuICAgIHNsaWRlQmFja1BvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgd2lsbEVzY2FwZTogZmFsc2UsXG4gICAgcmF0aW8sXG4gICAgZWZmaWNpZW5jeTogMCxcbiAgICBlZmZpY2llbmN5TGFiZWwsXG4gICAgYXNjZW50UG9pbnRzLFxuICAgIHNsaWRlQmFja1BvaW50cyxcbiAgICBhcGV4UG9pbnQsXG4gICAgZXNjYXBlQ3Jvc3NQb2ludDogbnVsbCxcbiAgfTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBjb21wbGV0ZWQgcHJvYmUgbGF1bmNoIGFuZCBhd2FyZHMgYmFzZSArIGZ1ZWwtZWZmaWNpZW5jeSBib251cyBwb2ludHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUxhdW5jaChcbiAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgbGF1bmNoVmVsb2NpdHlLbVM6IG51bWJlcixcbik6IE1pc3Npb25SZXN1bHQge1xuICBjb25zdCB2RXNjID0gd29ybGQuZXNjYXBlVmVsb2NpdHlLbVM7XG4gIGNvbnN0IHJhdGlvID0gbGF1bmNoVmVsb2NpdHlLbVMgLyBNYXRoLm1heCh2RXNjLCAwLjAwMDEpO1xuICBjb25zdCBlc2NhcGVkID0gcmF0aW8gPj0gMC45OTk7XG5cbiAgaWYgKCFlc2NhcGVkKSB7XG4gICAgY29uc3QgZGVmaWNpdCA9IE1hdGgubWF4KDAsIHZFc2MgLSBsYXVuY2hWZWxvY2l0eUttUyk7XG4gICAgY29uc3QgcGN0UmVhY2hlZCA9IE1hdGgucm91bmQocmF0aW8gKiAxMDApO1xuICAgIHJldHVybiB7XG4gICAgICB3b3JsZElkOiB3b3JsZC5pZCxcbiAgICAgIGVzY2FwZWQ6IGZhbHNlLFxuICAgICAgbGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICBlc2NhcGVWZWxvY2l0eUttUzogdkVzYyxcbiAgICAgIGVmZmljaWVuY3k6IDAsXG4gICAgICBiYXNlUG9pbnRzOiAwLFxuICAgICAgZWZmaWNpZW5jeUJvbnVzOiAwLFxuICAgICAgdG90YWxQb2ludHM6IDAsXG4gICAgICByYW5rOiAnRkFJTCcsXG4gICAgICBzdW1tYXJ5OiBgUmVhY2hlZCAke3BjdFJlYWNoZWR9JSBvZiBlc2NhcGUgc3BlZWQgXHUyMDE0IHNob3J0IGJ5ICR7XG4gICAgICAgIGRlZmljaXQgPCAwLjEgPyBgJHsoZGVmaWNpdCAqIDEwMDApLnRvRml4ZWQoMSl9IG0vc2AgOiBgJHtkZWZpY2l0LnRvRml4ZWQoMil9IGttL3NgXG4gICAgICB9LiBHcmF2aXR5IHB1bGxlZCB0aGUgcHJvYmUgYmFjayB0byBjZW50ZXIhYCxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgZWZmaWNpZW5jeSA9IE1hdGgubWluKDEsIDEgLyBNYXRoLm1heChyYXRpbywgMSkpO1xuICBjb25zdCBiYXNlUG9pbnRzID0gNTAwO1xuICAvLyBSZXdhcmQgcHJlY2lzaW9uIG5lYXIgMTAwJSBlc2NhcGUgc3BlZWQgd2l0aCB1cCB0byArNTAwIGZ1ZWwgZWZmaWNpZW5jeSBib251c1xuICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSBNYXRoLnJvdW5kKDUwMCAqIE1hdGgucG93KGVmZmljaWVuY3ksIDEuMzUpKTtcbiAgY29uc3QgdG90YWxQb2ludHMgPSBiYXNlUG9pbnRzICsgZWZmaWNpZW5jeUJvbnVzO1xuXG4gIGxldCByYW5rOiAnUycgfCAnQScgfCAnQicgfCAnQycgPSAnQyc7XG4gIGlmIChlZmZpY2llbmN5ID49IDAuOTIpIHJhbmsgPSAnUyc7XG4gIGVsc2UgaWYgKGVmZmljaWVuY3kgPj0gMC44KSByYW5rID0gJ0EnO1xuICBlbHNlIGlmIChlZmZpY2llbmN5ID49IDAuNjUpIHJhbmsgPSAnQic7XG5cbiAgY29uc3QgZWZmUGN0ID0gTWF0aC5yb3VuZChlZmZpY2llbmN5ICogMTAwKTtcbiAgY29uc3Qgc3VtbWFyeSA9XG4gICAgcmFuayA9PT0gJ1MnXG4gICAgICA/IGBQcmVjaXNpb24gZXNjYXBlISAke2VmZlBjdH0lIGZ1ZWwgZWZmaWNpZW5jeSBcdTIwMTQgbWluaW1hbCBwcm9wZWxsYW50IHdhc3RlZC5gXG4gICAgICA6IHJhbmsgPT09ICdBJ1xuICAgICAgPyBgQ2xlYW4gZXNjYXBlIHdpdGggJHtlZmZQY3R9JSBmdWVsIGVmZmljaWVuY3kuIERpYWwgY2xvc2VyIHRvIHRoZSB0aHJlc2hvbGQgZm9yIFMtUmFuayFgXG4gICAgICA6IGBFc2NhcGVkIHRoZSBncmF2aXR5IHdlbGwgKCR7ZWZmUGN0fSUgZnVlbCBlZmZpY2llbmN5KSwgYnV0IGJ1cm5lZCBleHRyYSBmdWVsLmA7XG5cbiAgcmV0dXJuIHtcbiAgICB3b3JsZElkOiB3b3JsZC5pZCxcbiAgICBlc2NhcGVkOiB0cnVlLFxuICAgIGxhdW5jaFZlbG9jaXR5S21TLFxuICAgIGVzY2FwZVZlbG9jaXR5S21TOiB2RXNjLFxuICAgIGVmZmljaWVuY3ksXG4gICAgYmFzZVBvaW50cyxcbiAgICBlZmZpY2llbmN5Qm9udXMsXG4gICAgdG90YWxQb2ludHMsXG4gICAgcmFuayxcbiAgICBzdW1tYXJ5LFxuICB9O1xufVxuXG4vKipcbiAqIFNhbXBsZXMgYSBwb2x5bGluZSBhdCBub3JtYWxpemVkIHBhcmFtZXRlciB0IGluIFswLi4xXSwgcmV0dXJuaW5nIHBvc2l0aW9uIGFuZCB0YW5nZW50IGFuZ2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlUG9seWxpbmUoXG4gIHBvaW50czogUG9pbnQyRFtdLFxuICB0OiBudW1iZXIsXG4pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZVJhZDogbnVtYmVyIH0ge1xuICBpZiAocG9pbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIHsgeDogMCwgeTogMCwgYW5nbGVSYWQ6IC1NYXRoLlBJIC8gMiB9O1xuICBpZiAocG9pbnRzLmxlbmd0aCA9PT0gMSkgcmV0dXJuIHsgeDogcG9pbnRzWzBdLngsIHk6IHBvaW50c1swXS55LCBhbmdsZVJhZDogLU1hdGguUEkgLyAyIH07XG5cbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgY29uc3Qgc2NhbGVkID0gY2xhbXBlZCAqIChwb2ludHMubGVuZ3RoIC0gMSk7XG4gIGNvbnN0IGlkeCA9IE1hdGgubWluKHBvaW50cy5sZW5ndGggLSAyLCBNYXRoLmZsb29yKHNjYWxlZCkpO1xuICBjb25zdCBmcmFjID0gc2NhbGVkIC0gaWR4O1xuICBjb25zdCBwMCA9IHBvaW50c1tpZHhdO1xuICBjb25zdCBwMSA9IHBvaW50c1tpZHggKyAxXTtcblxuICByZXR1cm4ge1xuICAgIHg6IHAwLnggKyAocDEueCAtIHAwLngpICogZnJhYyxcbiAgICB5OiBwMC55ICsgKHAxLnkgLSBwMC55KSAqIGZyYWMsXG4gICAgYW5nbGVSYWQ6IE1hdGguYXRhbjIocDEueSAtIHAwLnksIHAxLnggLSBwMC54KSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0Q2FyZCwgR2xvc3NhcnlUZXJtLCBXb3JsZERhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEUzogV29ybGREYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvbWV0NjdwJyxcbiAgICBuYW1lOiAnQ29tZXQgNjdQJyxcbiAgICBzdWJ0aXRsZTogJ0NodXJ5dW1vdlx1MjAxM0dlcmFzaW1lbmtvJyxcbiAgICBjYXRlZ29yeTogJ0NvbWV0JyxcbiAgICBzdXJmYWNlR3Jhdml0eUc6IDAuMDAwMSxcbiAgICBlc2NhcGVWZWxvY2l0eUttUzogMC4wMDEsIC8vIDEgbS9zXG4gICAgZGVuc2l0eUdDbTM6IDAuNTMsXG4gICAgcmFkaXVzS206IDIsXG4gICAgZGVwdGhOb3JtOiAwLjA5LFxuICAgIG5lY2tOb3JtOiAxLjI1LFxuICAgIHN0ZWVwbmVzczogMS41NSxcbiAgICBjb2xvcjogJyM2M2U2ZmYnLFxuICAgIGNvcmVDb2xvcjogJyNhNmMyZDQnLFxuICAgIG1heFNsaWRlckttUzogMC4wMDI1LFxuICAgIGFuYWxvZ3k6ICdBIGdlbnRsZSBob3AgKH4xIG0vcykgc2VuZHMgeW91IGZsb2F0aW5nIG9mZiBpbnRvIHNwYWNlIGZvcmV2ZXIhJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdFU0FcdTIwMTlzIFBoaWxhZSBsYW5kZXIgYWN0dWFsbHkgYm91bmNlZCB0d2ljZSBvbiBDb21ldCA2N1AgaW4gMjAxNCBiZWNhdXNlIGl0cyBncmF2aXR5IGlzIDEwLDAwMFx1MDBENyB3ZWFrZXIgdGhhbiBFYXJ0aFx1MjAxOXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGhvYm9zJyxcbiAgICBuYW1lOiAnUGhvYm9zJyxcbiAgICBzdWJ0aXRsZTogJ0lubmVyIE1vb24gb2YgTWFycycsXG4gICAgY2F0ZWdvcnk6ICdUaW55IE1vb24nLFxuICAgIHN1cmZhY2VHcmF2aXR5RzogMC4wMDA2LFxuICAgIGVzY2FwZVZlbG9jaXR5S21TOiAwLjAxMTQsIC8vIDExLjQgbS9zXG4gICAgZGVuc2l0eUdDbTM6IDEuODcsXG4gICAgcmFkaXVzS206IDExLFxuICAgIGRlcHRoTm9ybTogMC4xNSxcbiAgICBuZWNrTm9ybTogMS4xNSxcbiAgICBzdGVlcG5lc3M6IDEuNjUsXG4gICAgY29sb3I6ICcjN2NjNmZlJyxcbiAgICBjb3JlQ29sb3I6ICcjYjU5ZDhkJyxcbiAgICBtYXhTbGlkZXJLbVM6IDAuMDI1LFxuICAgIGFuYWxvZ3k6ICdBbiBlbmVyZ2V0aWMgc3ByaW50IG9yIGEgZmFzdCBiYXNlYmFsbCBwaXRjaCAoNDEga20vaCkgbGF1bmNoZXMgeW91IGludG8gb3JiaXQhJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdQaG9ib3MgaXMgc28gc21hbGwgYW5kIGx1bXB5IHRoYXQgYSAxMDAgbGIgcGVyc29uIHdvdWxkIHdlaWdoIGxlc3MgdGhhbiAxIG91bmNlIG9uIGl0cyBzdXJmYWNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlcmVzJyxcbiAgICBuYW1lOiAnQ2VyZXMnLFxuICAgIHN1YnRpdGxlOiAnTGFyZ2VzdCBBc3Rlcm9pZCBCZWx0IFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ0R3YXJmIFBsYW5ldCcsXG4gICAgc3VyZmFjZUdyYXZpdHlHOiAwLjAyOSxcbiAgICBlc2NhcGVWZWxvY2l0eUttUzogMC41MSxcbiAgICBkZW5zaXR5R0NtMzogMi4xNixcbiAgICByYWRpdXNLbTogNDczLFxuICAgIGRlcHRoTm9ybTogMC4yMyxcbiAgICBuZWNrTm9ybTogMS4wNSxcbiAgICBzdGVlcG5lc3M6IDEuNzUsXG4gICAgY29sb3I6ICcjNWVlYWQ0JyxcbiAgICBjb3JlQ29sb3I6ICcjOGZhM2FkJyxcbiAgICBtYXhTbGlkZXJLbVM6IDEuMCxcbiAgICBhbmFsb2d5OiAnQWJvdXQgMS41XHUwMEQ3IHRoZSBzcGVlZCBvZiBzb3VuZFx1MjAxNGZhc3QgZm9yIGEgamV0LCB0aW55IGZvciBhIHJvY2tldC4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ05BU0FcdTIwMTlzIERhd24gc3BhY2VjcmFmdCB1c2VkIGEgZ2VudGxlIGlvbiB0aHJ1c3RlciB0byBvcmJpdCBDZXJlcyBhbmQgc3R1ZHkgaXRzIGJyaWdodCBzYWx0IGRlcG9zaXRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vb24nLFxuICAgIG5hbWU6ICdUaGUgTW9vbicsXG4gICAgc3VidGl0bGU6ICdFYXJ0aFx1MjAxOXMgTmF0dXJhbCBTYXRlbGxpdGUnLFxuICAgIGNhdGVnb3J5OiAnUm9ja3kgTW9vbicsXG4gICAgc3VyZmFjZUdyYXZpdHlHOiAwLjE2NSxcbiAgICBlc2NhcGVWZWxvY2l0eUttUzogMi4zOCxcbiAgICBkZW5zaXR5R0NtMzogMy4zNCxcbiAgICByYWRpdXNLbTogMTczNyxcbiAgICBkZXB0aE5vcm06IDAuMzIsXG4gICAgbmVja05vcm06IDAuOTYsXG4gICAgc3RlZXBuZXNzOiAxLjg1LFxuICAgIGNvbG9yOiAnIzkzYzVmZCcsXG4gICAgY29yZUNvbG9yOiAnI2NiZDVlMScsXG4gICAgbWF4U2xpZGVyS21TOiA0LjUsXG4gICAgYW5hbG9neTogJ05lYXJseSA1XHUwMEQ3IGVhc2llciB0byBlc2NhcGUgdGhhbiBFYXJ0aFx1MjAxNHdoeSBBcG9sbG9cdTIwMTlzIGx1bmFyIGFzY2VudCBzdGFnZSB3YXMgc28gc21hbGwhJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdXaXRoIG5vIGF0bW9zcGhlcmUgdG8gc2xvdyByb2NrZXRzIGRvd24sIGx1bmFyIHByb2JlcyBjYW4gbGF1bmNoIGF0IHNoYWxsb3cgYW5nbGVzIHJpZ2h0IGludG8gb3JiaXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVyY3VyeScsXG4gICAgbmFtZTogJ01lcmN1cnknLFxuICAgIHN1YnRpdGxlOiAnRGVuc2UgSXJvbi1Db3JlIFdvcmxkJyxcbiAgICBjYXRlZ29yeTogJ0RlbnNlIFJvY2t5JyxcbiAgICBzdXJmYWNlR3Jhdml0eUc6IDAuMzc4LFxuICAgIGVzY2FwZVZlbG9jaXR5S21TOiA0LjI1LFxuICAgIGRlbnNpdHlHQ20zOiA1LjQzLFxuICAgIHJhZGl1c0ttOiAyNDQwLFxuICAgIGRlcHRoTm9ybTogMC40MCxcbiAgICBuZWNrTm9ybTogMC43OCxcbiAgICBzdGVlcG5lc3M6IDIuMTUsXG4gICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICBjb3JlQ29sb3I6ICcjZDlhNDViJyxcbiAgICBtYXhTbGlkZXJLbVM6IDguMCxcbiAgICBhbmFsb2d5OiAnU2FtZSBzdXJmYWNlIGdyYXZpdHkgYXMgTWFycyAoMC4zOCBnKSwgeWV0IGVhc2llciB0byBlc2NhcGUgYmVjYXVzZSBNZXJjdXJ5IGlzIGNvbXBhY3QgYW5kIHN1cGVyIGRlbnNlIScsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnTWVyY3VyeVx1MjAxOXMgbWFzc2l2ZSBtZXRhbGxpYyBjb3JlIG1ha2VzIGl0IGFsbW9zdCBhcyBkZW5zZSBhcyBFYXJ0aCAoNS40MyBnL2NtXHUwMEIzKSwgZ2l2aW5nIGl0cyBmdW5uZWwgYSBzdGVlcCwgbmFycm93IHRocm9hdC4nLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAnZGVuc2l0eV92c19tYXNzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFycycsXG4gICAgbmFtZTogJ01hcnMnLFxuICAgIHN1YnRpdGxlOiAnVGhlIFJlZCBQbGFuZXQnLFxuICAgIGNhdGVnb3J5OiAnUm9ja3kgUGxhbmV0JyxcbiAgICBzdXJmYWNlR3Jhdml0eUc6IDAuMzc5LFxuICAgIGVzY2FwZVZlbG9jaXR5S21TOiA1LjAzLFxuICAgIGRlbnNpdHlHQ20zOiAzLjkzLFxuICAgIHJhZGl1c0ttOiAzMzkwLFxuICAgIGRlcHRoTm9ybTogMC40NixcbiAgICBuZWNrTm9ybTogMC45NCxcbiAgICBzdGVlcG5lc3M6IDEuOSxcbiAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgIGNvcmVDb2xvcjogJyNlMDY0NDknLFxuICAgIG1heFNsaWRlckttUzogOS4wLFxuICAgIGFuYWxvZ3k6ICdNYXRjaGVzIE1lcmN1cnlcdTIwMTlzIDAuMzggZyBzdXJmYWNlIHB1bGwsIGJ1dCBpdHMgbGFyZ2VyIHJhZGl1cyBtYWtlcyB0aGUgZ3Jhdml0eSB3ZWxsIGRlZXBlciAoNS4wMyBrbS9zKS4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0Z1dHVyZSBNYXJzIFNhbXBsZSBSZXR1cm4gcm9ja2V0cyB3aWxsIG5lZWQgbGVzcyB0aGFuIGhhbGYgRWFydGhcdTIwMTlzIGVzY2FwZSBzcGVlZCB0byBsaWZ0IE1hcnRpYW4gcm9ja3MgaW50byBzcGFjZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZW51cycsXG4gICAgbmFtZTogJ1ZlbnVzJyxcbiAgICBzdWJ0aXRsZTogJ0VhcnRoXHUyMDE5cyBDbG91ZHkgVHdpbicsXG4gICAgY2F0ZWdvcnk6ICdSb2NreSBQbGFuZXQnLFxuICAgIHN1cmZhY2VHcmF2aXR5RzogMC45MDQsXG4gICAgZXNjYXBlVmVsb2NpdHlLbVM6IDEwLjM2LFxuICAgIGRlbnNpdHlHQ20zOiA1LjI0LFxuICAgIHJhZGl1c0ttOiA2MDUyLFxuICAgIGRlcHRoTm9ybTogMC41NyxcbiAgICBuZWNrTm9ybTogMC44NSxcbiAgICBzdGVlcG5lc3M6IDIuMDUsXG4gICAgY29sb3I6ICcjZmNkMzRkJyxcbiAgICBjb3JlQ29sb3I6ICcjZTViODY5JyxcbiAgICBtYXhTbGlkZXJLbVM6IDE4LjAsXG4gICAgYW5hbG9neTogJ05lYXJseSBpZGVudGljYWwgaW4gc2l6ZSBhbmQgd2VsbCBkZXB0aCB0byBFYXJ0aCwgd3JhcHBlZCBpbiBhIGNydXNoaW5nIGF0bW9zcGhlcmUuJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdFdmVuIGlnbm9yaW5nIGl0cyB0aGljayBjbG91ZHMsIFZlbnVzXHUyMDE5cyBncmF2aXR5IHdlbGwgcmVxdWlyZXMgMTAuMzYga20vc1x1MjAxNG92ZXIgMzBcdTAwRDcgdGhlIHNwZWVkIG9mIHNvdW5kIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VhcnRoJyxcbiAgICBuYW1lOiAnRWFydGgnLFxuICAgIHN1YnRpdGxlOiAnT3VyIEhvbWUgR3Jhdml0eSBXZWxsJyxcbiAgICBjYXRlZ29yeTogJ1JvY2t5IFBsYW5ldCcsXG4gICAgc3VyZmFjZUdyYXZpdHlHOiAxLjAsXG4gICAgZXNjYXBlVmVsb2NpdHlLbVM6IDExLjE5LFxuICAgIGRlbnNpdHlHQ20zOiA1LjUxLFxuICAgIHJhZGl1c0ttOiA2MzcxLFxuICAgIGRlcHRoTm9ybTogMC42MixcbiAgICBuZWNrTm9ybTogMC44NCxcbiAgICBzdGVlcG5lc3M6IDIuMSxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIGNvcmVDb2xvcjogJyMyNTk2YmUnLFxuICAgIG1heFNsaWRlckttUzogMjAuMCxcbiAgICBhbmFsb2d5OiAnT3VyIDEuMDAgZyBiYXNlbGluZTogcm9ja2V0cyBtdXN0IGhpdCAxMS4xOSBrbS9zICh+NDAsMjcwIGttL2gpIHRvIGxlYXZlIEVhcnRoIGJlaGluZC4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0VhcnRoIGlzIHRoZSBkZW5zZXN0IHBsYW5ldCBpbiB0aGUgU29sYXIgU3lzdGVtICg1LjUxIGcvY21cdTAwQjMpLiBFdmVyeSBpbnRlcnBsYW5ldGFyeSBwcm9iZSBzdGFydHMgYnkgY2xpbWJpbmcgb3V0IG9mIHRoaXMgd2VsbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1cmFudXMnLFxuICAgIG5hbWU6ICdVcmFudXMnLFxuICAgIHN1YnRpdGxlOiAnVGlsdGVkIEljZSBHaWFudCcsXG4gICAgY2F0ZWdvcnk6ICdJY2UgR2lhbnQnLFxuICAgIHN1cmZhY2VHcmF2aXR5RzogMC44ODYsXG4gICAgZXNjYXBlVmVsb2NpdHlLbVM6IDIxLjMsXG4gICAgZGVuc2l0eUdDbTM6IDEuMjcsXG4gICAgcmFkaXVzS206IDI1MzYyLFxuICAgIGRlcHRoTm9ybTogMC43NCxcbiAgICBuZWNrTm9ybTogMS4xOCxcbiAgICBzdGVlcG5lc3M6IDEuNjUsXG4gICAgY29sb3I6ICcjMjJkM2VlJyxcbiAgICBjb3JlQ29sb3I6ICcjNjdlOGY5JyxcbiAgICBtYXhTbGlkZXJLbVM6IDM2LjAsXG4gICAgYW5hbG9neTogJ1dFQUtFUiBzdXJmYWNlIGdyYXZpdHkgdGhhbiBFYXJ0aCAoMC44OSBnKSwgeWV0IGFsbW9zdCBET1VCTEUgRWFydGhcdTIwMTlzIGVzY2FwZSB2ZWxvY2l0eSAoMjEuMyBrbS9zKSEnLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0JlY2F1c2UgVXJhbnVzIGlzIDRcdTAwRDcgd2lkZXIgdGhhbiBFYXJ0aCwgZ3Jhdml0eSBrZWVwcyBwdWxsaW5nIG9uIGEgY2xpbWJpbmcgcHJvYmUgb3ZlciBhIG11Y2ggbG9uZ2VyIGRpc3RhbmNlLicsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdkZW5zaXR5X3ZzX21hc3MnLFxuICB9LFxuICB7XG4gICAgaWQ6ICduZXB0dW5lJyxcbiAgICBuYW1lOiAnTmVwdHVuZScsXG4gICAgc3VidGl0bGU6ICdTdXBlcnNvbmljIEljZSBHaWFudCcsXG4gICAgY2F0ZWdvcnk6ICdJY2UgR2lhbnQnLFxuICAgIHN1cmZhY2VHcmF2aXR5RzogMS4xMzcsXG4gICAgZXNjYXBlVmVsb2NpdHlLbVM6IDIzLjUsXG4gICAgZGVuc2l0eUdDbTM6IDEuNjQsXG4gICAgcmFkaXVzS206IDI0NjIyLFxuICAgIGRlcHRoTm9ybTogMC43OSxcbiAgICBuZWNrTm9ybTogMS4xMixcbiAgICBzdGVlcG5lc3M6IDEuNzIsXG4gICAgY29sb3I6ICcjNjBhNWZhJyxcbiAgICBjb3JlQ29sb3I6ICcjM2I4MmY2JyxcbiAgICBtYXhTbGlkZXJLbVM6IDQwLjAsXG4gICAgYW5hbG9neTogJ1NsaWdodGx5IHN0cm9uZ2VyIHN1cmZhY2UgZ3Jhdml0eSB0aGFuIEVhcnRoLCBidXQgYSBkZWVwIG91dGVyLXN5c3RlbSB3ZWxsIHJlcXVpcmluZyAyMy41IGttL3MuJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdOZXB0dW5lIGlzIHNsaWdodGx5IHNtYWxsZXIgdGhhbiBVcmFudXMgYnV0IG1vcmUgbWFzc2l2ZSBhbmQgZGVuc2VyLCBnaXZpbmcgaXQgYSBub3RpY2VhYmx5IGRlZXBlciBncmF2aXR5IGZ1bm5lbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXR1cm4nLFxuICAgIG5hbWU6ICdTYXR1cm4nLFxuICAgIHN1YnRpdGxlOiAnRmx1ZmZ5IFJpbmdlZCBHYXMgR2lhbnQnLFxuICAgIGNhdGVnb3J5OiAnRmx1ZmZ5IEdhcyBHaWFudCcsXG4gICAgc3VyZmFjZUdyYXZpdHlHOiAxLjA2NSxcbiAgICBlc2NhcGVWZWxvY2l0eUttUzogMzUuNSxcbiAgICBkZW5zaXR5R0NtMzogMC42OSxcbiAgICByYWRpdXNLbTogNTgyMzIsXG4gICAgZGVwdGhOb3JtOiAwLjg5LFxuICAgIG5lY2tOb3JtOiAxLjM4LFxuICAgIHN0ZWVwbmVzczogMS41LFxuICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgY29yZUNvbG9yOiAnI2UyYzI3NScsXG4gICAgbWF4U2xpZGVyS21TOiA1OC4wLFxuICAgIGFuYWxvZ3k6ICdMZXNzIGRlbnNlIHRoYW4gd2F0ZXIgKDAuNjkgZy9jbVx1MDBCMykgYW5kIEVhcnRoLWxpa2UgMS4wNyBnIGF0IHRoZSBjbG91ZHNcdTIwMTR5ZXQgdGFrZXMgYSBodWdlIDM1LjUga20vcyB0byBlc2NhcGUhJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdTYXR1cm4gcHJvdmVzIHRoYXQgZmx1ZmZ5LCBsb3ctZGVuc2l0eSBnaWFudHMgY2FuIHN0aWxsIGNyZWF0ZSBjb2xvc3NhbCBncmF2aXR5IHdlbGxzIGJlY2F1c2UgdGhlaXIgdG90YWwgbWFzcyBpcyA5NVx1MDBENyBFYXJ0aFx1MjAxOXMuJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ2RlbnNpdHlfdnNfbWFzcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2p1cGl0ZXInLFxuICAgIG5hbWU6ICdKdXBpdGVyJyxcbiAgICBzdWJ0aXRsZTogJ0NvbG9zc2FsIDYwIGttL3MgR2lhbnQnLFxuICAgIGNhdGVnb3J5OiAnR2FzIEdpYW50JyxcbiAgICBzdXJmYWNlR3Jhdml0eUc6IDIuNTI4LFxuICAgIGVzY2FwZVZlbG9jaXR5S21TOiA1OS41LFxuICAgIGRlbnNpdHlHQ20zOiAxLjMzLFxuICAgIHJhZGl1c0ttOiA2OTkxMSxcbiAgICBkZXB0aE5vcm06IDEuMCxcbiAgICBuZWNrTm9ybTogMS4zMixcbiAgICBzdGVlcG5lc3M6IDEuNixcbiAgICBjb2xvcjogJyNmOTczMTYnLFxuICAgIGNvcmVDb2xvcjogJyNkOTc3NDUnLFxuICAgIG1heFNsaWRlckttUzogOTAuMCxcbiAgICBhbmFsb2d5OiAnVGhlIFNvbGFyIFN5c3RlbVx1MjAxOXMgdWx0aW1hdGUgcGxhbmV0YXJ5IGdyYXZpdHkgY2FueW9uOiBuZWFybHkgNjAga20vcyAofjIxNCwwMDAga20vaCkgdG8gYnJlYWsgZnJlZSEnLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0JlY2F1c2UgSnVwaXRlclx1MjAxOXMgd2VsbCBpcyBzbyBkZWVwLCBtaXNzaW9ucyBsaWtlIFZveWFnZXIgYW5kIE5ldyBIb3Jpem9ucyBzbGluZ3Nob3QgcGFzdCBKdXBpdGVyIHRvIHN0ZWFsIG9yYml0YWwgc3BlZWQgZm9yIG91dGVyLXN5c3RlbSB0cmF2ZWwuJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ2p1cGl0ZXJfd2VsbCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICBlc2NhcGVfdmVsb2NpdHk6IHtcbiAgICBpZDogJ2VzY2FwZV92ZWxvY2l0eScsXG4gICAgYmFkZ2U6ICdDT05DRVBUIFVOTE9DS0VEJyxcbiAgICB0aXRsZTogJ1doYXQgSXMgRXNjYXBlIFZlbG9jaXR5PycsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ0VzY2FwZSB2ZWxvY2l0eSBpcyB0aGUgbWluaW11bSBzcGVlZCBhIHByb2JlIG5lZWRzIHRvIGNvYXN0IGF3YXkgZnJvbSBhIHBsYW5ldCBvciBtb29uIHdpdGhvdXQgZXZlciBiZWluZyBwdWxsZWQgYmFjayBkb3duLicsXG4gICAga2V5VGFrZWF3YXk6XG4gICAgICAnV2hlbiB5b3VyIHRyYWplY3RvcnkgYXJjIHR1cm5zIGdsb3dpbmcgZ3JlZW4sIHlvdXIgcHJvYmUgaGFzIGVub3VnaCBraW5ldGljIGVuZXJneSB0byBjbGltYiBhbGwgdGhlIHdheSBvdXQgb2YgdGhlIGdyYXZpdHkgZnVubmVsIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdSZWFsIG1pc3Npb24gcGxhbm5lcnMgY2FsY3VsYXRlIGVzY2FwZSB2ZWxvY2l0eSB0byBzaXplIHJvY2tldCBzdGFnZXNcdTIwMTRDb21ldCA2N1Agb25seSBuZWVkcyAxIG0vcywgd2hpbGUgRWFydGggbmVlZHMgMTEuMTkga20vcy4nLFxuICB9LFxuICBncmF2aXR5X2NhcHR1cmU6IHtcbiAgICBpZDogJ2dyYXZpdHlfY2FwdHVyZScsXG4gICAgYmFkZ2U6ICdNSVNTSU9OIFRFTEVNRVRSWScsXG4gICAgdGl0bGU6ICdDYXB0dXJlZCBieSB0aGUgR3Jhdml0eSBXZWxsJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnSWYgYSBwcm9iZSBsYXVuY2hlcyBzbG93ZXIgdGhhbiBlc2NhcGUgdmVsb2NpdHksIGdyYXZpdHkgc3RlYWxzIGl0cyB1cHdhcmQgc3BlZWQgdW50aWwgaXQgc3RvcHMgYW5kIHNsaWRlcyByaWdodCBiYWNrIHRvIHRoZSBjZW50ZXIuJyxcbiAgICBrZXlUYWtlYXdheTpcbiAgICAgICdXYXRjaCB0aGUgcHJldmlldyBhcmM6IG9yYW5nZS9hbWJlciBhcmNzIGN1cnZlIGJhY2sgaW50byB0aGUgZnVubmVsLiBJbmNyZWFzZSB2ZWxvY2l0eSB1bnRpbCB0aGUgYXJjIGxvY2tzIGdsb3dpbmcgZ3JlZW4hJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1N1Yi1lc2NhcGUgbGF1bmNoZXMgYXJlblx1MjAxOXQgYWx3YXlzIGZhaWx1cmVzIGluIHJlYWwgbGlmZVx1MjAxNHNhdGVsbGl0ZXMgaW50ZW50aW9uYWxseSBzdGF5IGJlbG93IGVzY2FwZSB2ZWxvY2l0eSBzbyB0aGV5IHJlbWFpbiBpbiBvcmJpdCEnLFxuICB9LFxuICBmdWVsX2VmZmljaWVuY3k6IHtcbiAgICBpZDogJ2Z1ZWxfZWZmaWNpZW5jeScsXG4gICAgYmFkZ2U6ICdGTElHSFQgRU5HSU5FRVJJTkcnLFxuICAgIHRpdGxlOiAnV2h5IEZ1ZWwgRWZmaWNpZW5jeSBNYXR0ZXJzJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnQmxhc3Rpbmcgb2ZmIHdheSBmYXN0ZXIgdGhhbiBlc2NhcGUgdmVsb2NpdHkgd2FzdGVzIGV4cGVuc2l2ZSBwcm9wZWxsYW50LiBIaXR0aW5nIGp1c3QgYWJvdmUgdGhlIGdyZWVuIHRocmVzaG9sZCBtYXhpbWl6ZXMgeW91ciBib251cyEnLFxuICAgIGtleVRha2Vhd2F5OlxuICAgICAgJ0FpbSBmb3IgMTAwJVx1MjAxMzEwOCUgb2YgZXNjYXBlIHZlbG9jaXR5ICh0aGUgZ2xvd2luZyBPUFRJTUFMIEZVRUwgem9uZSkgdG8gZWFybiBhbiBTLVJhbmsgZWZmaWNpZW5jeSBib251cy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnSW4gcmVhbCByb2NrZXQgZW5naW5lZXJpbmcsIGV2ZXJ5IGV4dHJhIGtpbG9ncmFtIG9mIGZ1ZWwgcmVxdWlyZXMgZXZlbiBtb3JlIGZ1ZWwgdG8gbGlmdCBpdFx1MjAxNHNvIHByZWNpc2lvbiBkZWx0YS12IGJ1ZGdldHMgbWFrZSBtaXNzaW9ucyBwb3NzaWJsZS4nLFxuICB9LFxuICBkZW5zaXR5X3ZzX21hc3M6IHtcbiAgICBpZDogJ2RlbnNpdHlfdnNfbWFzcycsXG4gICAgYmFkZ2U6ICdERUVQIFBIWVNJQ1MnLFxuICAgIHRpdGxlOiAnU3VyZmFjZSBHcmF2aXR5IChnKSB2cy4gRXNjYXBlIFZlbG9jaXR5JyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnV2h5IGRvZXMgZmx1ZmZ5IFNhdHVybiBmZWVsIGFsbW9zdCBsaWtlIEVhcnRoIGF0IGl0cyBjbG91ZCB0b3BzICgxLjA3IGcpIHlldCBuZWVkIDM1LjUga20vcyB0byBlc2NhcGUsIHdoaWxlIGRlbnNlIE1lcmN1cnkgbWF0Y2hlcyBNYXJzXHUyMDE5cyAwLjM4IGcgd2l0aCBhIGxvd2VyIGVzY2FwZSBzcGVlZD8nLFxuICAgIGtleVRha2Vhd2F5OlxuICAgICAgJ1N1cmZhY2UgZ3Jhdml0eSBkZXBlbmRzIG9uIGhvdyBjbG9zZSB5b3UgYXJlIHRvIHRoZSBjZW50ZXIsIHdoaWxlIGVzY2FwZSB2ZWxvY2l0eSBkZXBlbmRzIG9uIEJPVEggdG90YWwgbWFzcyBhbmQgcmFkaXVzXHUyMDE0dGhlIHRvdGFsIGRlcHRoIG9mIHRoZSBmdW5uZWwhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1RyeSBjbGlja2luZyBDT01QQVJFIGluIHRoZSB0b3AgYmFyIHRvIG92ZXJsYXkgZGVuc2UgTWVyY3VyeSBhZ2FpbnN0IGZsdWZmeSBTYXR1cm5cdTIwMTRvciBFYXJ0aCBhZ2FpbnN0IFVyYW51c1x1MjAxNHJpZ2h0IG9uIHRoZSBncmlkIScsXG4gIH0sXG4gIGp1cGl0ZXJfd2VsbDoge1xuICAgIGlkOiAnanVwaXRlcl93ZWxsJyxcbiAgICBiYWRnZTogJ09VVEVSIFNZU1RFTSBUSVRBTicsXG4gICAgdGl0bGU6ICdKdXBpdGVyXHUyMDE5cyA2MCBrbS9zIEdyYXZpdHkgQ2FueW9uJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnSnVwaXRlciBob2xkcyBtb3JlIHRoYW4gdHdpY2UgdGhlIG1hc3Mgb2YgYWxsIG90aGVyIFNvbGFyIFN5c3RlbSBwbGFuZXRzIGNvbWJpbmVkLCBjYXJ2aW5nIGFuIGVub3Jtb3VzIDU5LjUga20vcyBncmF2aXR5IHdlbGwuJyxcbiAgICBrZXlUYWtlYXdheTpcbiAgICAgICdFdmVuIGF0IDIuNTMgZyBzdXJmYWNlIGdyYXZpdHksIEp1cGl0ZXJcdTIwMTlzIGh1Z2UgcmFkaXVzIG1lYW5zIGEgcHJvYmUgbXVzdCBmaWdodCBncmF2aXR5IG92ZXIgdGVucyBvZiB0aG91c2FuZHMgb2Yga2lsb21ldGVycy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnU3BhY2VjcmFmdCBsaWtlIEp1bm8gYW5kIEV1cm9wYSBDbGlwcGVyIHVzZSBjYXJlZnVsIHRyYWplY3Rvcmllc1x1MjAxNGFuZCBkZWVwLXNwYWNlIG1pc3Npb25zIHVzZSBKdXBpdGVyXHUyMDE5cyBncmF2aXR5IHdlbGwgYXMgYSBjb3NtaWMgc2xpbmdzaG90IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgdGVybTogJ0dyYXZpdHkgV2VsbCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHZpc3VhbCB3YXkgdG8gaW1hZ2luZSBncmF2aXR5IGFzIGEgZnVubmVsIG9yIGRpcCBpbiBzcGFjZS4gVGhlIGhlYXZpZXIgYW5kIG1vcmUgY29tcGFjdCBhIHdvcmxkIGlzLCB0aGUgZGVlcGVyIGl0cyBmdW5uZWwuJyxcbiAgICBleGFtcGxlOiAnQ29tZXQgNjdQIGlzIGEgdGlueSBkaW1wbGU7IEp1cGl0ZXIgaXMgYSBtYXNzaXZlIGNhbnlvbi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VzY2FwZSBWZWxvY2l0eScsXG4gICAgdW5pdDogJ2ttL3Mgb3IgbS9zJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBtaW5pbXVtIGxhdW5jaCBzcGVlZCBuZWVkZWQgZm9yIGEgcHJvYmUgdG8gYnJlYWsgY29tcGxldGVseSBmcmVlIG9mIGEgd29ybGRcdTIwMTlzIGdyYXZpdHkgd2l0aG91dCBmaXJpbmcgaXRzIGVuZ2luZSBhZ2Fpbi4nLFxuICAgIGV4YW1wbGU6ICdFYXJ0aDogMTEuMTkga20vcyAofjI1LDAwMCBtcGgpLiBQaG9ib3M6IGp1c3QgMTEuNCBtL3MuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTdXJmYWNlIEdyYXZpdHkgKGcpJyxcbiAgICB1bml0OiAnZyAoRWFydGggPSAxLjAwIGcpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0hvdyBzdHJvbmdseSBncmF2aXR5IHB1bGxzIG9uIHlvdSByaWdodCBhdCB0aGUgc3VyZmFjZSAob3IgY2xvdWQgdG9wcykuIEl0IHRlbGxzIHlvdSBob3cgaGVhdnkgeW91IGZlZWwgc3RhbmRpbmcgdGhlcmUuJyxcbiAgICBleGFtcGxlOiAnVXJhbnVzIGhhcyAwLjg5IGcgKHlvdVx1MjAxOWQgZmVlbCBsaWdodGVyIHRoYW4gb24gRWFydGghKSwgeWV0IGl0cyBlc2NhcGUgdmVsb2NpdHkgaXMgbmVhcmx5IGRvdWJsZSBFYXJ0aFx1MjAxOXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdEZW5zaXR5JyxcbiAgICB1bml0OiAnZy9jbVx1MDBCMycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgdGlnaHRseSBwYWNrZWQgYSB3b3JsZFx1MjAxOXMgbWF0dGVyIGlzLiBJcm9uLXJpY2ggcm9ja3kgcGxhbmV0cyBhcmUgZGVuc2U7IGdhcyBnaWFudHMgbGlrZSBTYXR1cm4gYXJlIGxpZ2h0IGFuZCBmbHVmZnkuJyxcbiAgICBleGFtcGxlOiAnTWVyY3VyeSBpcyA1LjQzIGcvY21cdTAwQjMgKGRlbnNlIG1ldGFsICYgcm9jaykuIFNhdHVybiBpcyAwLjY5IGcvY21cdTAwQjMgKGxlc3MgZGVuc2UgdGhhbiB3YXRlciEpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRnVlbCBFZmZpY2llbmN5JyxcbiAgICB1bml0OiAnJSBvZiBvcHRpbWFsIGRlbHRhLXYnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSG93IGNsb3NlIHlvdXIgbGF1bmNoIHNwZWVkIGlzIHRvIHRoZSBleGFjdCBlc2NhcGUgdGhyZXNob2xkIHdpdGhvdXQgYnVybmluZyBleHRyYSBwcm9wZWxsYW50LicsXG4gICAgZXhhbXBsZTogJ0xhdW5jaGluZyByaWdodCBhdCAxLjAxXHUwMEQ3IGVzY2FwZSBzcGVlZCBlYXJucyBhIG5lYXItMTAwJSBTLVJhbmsgbWlzc2lvbiBlZmZpY2llbmN5IGJvbnVzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0V29ybGRCeUlkKGlkOiBzdHJpbmcpOiBXb3JsZERhdGEge1xuICByZXR1cm4gV09STERTLmZpbmQoKHcpID0+IHcuaWQgPT09IGlkKSA/PyBXT1JMRFNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTcGVlZChrbVM6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChrbVMgPCAwLjEpIHtcbiAgICBjb25zdCBtUyA9IGttUyAqIDEwMDA7XG4gICAgcmV0dXJuIG1TIDwgMTAgPyBgJHttUy50b0ZpeGVkKDIpfSBtL3NgIDogYCR7bVMudG9GaXhlZCgxKX0gbS9zYDtcbiAgfVxuICBpZiAoa21TIDwgMTApIHtcbiAgICByZXR1cm4gYCR7a21TLnRvRml4ZWQoMil9IGttL3NgO1xuICB9XG4gIHJldHVybiBgJHtrbVMudG9GaXhlZCgxKX0ga20vc2A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRHcmF2aXR5KGc6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChnIDwgMC4wMDEpIHJldHVybiBgJHtnLnRvRml4ZWQoNCl9IGdgO1xuICBpZiAoZyA8IDAuMSkgcmV0dXJuIGAke2cudG9GaXhlZCgzKX0gZ2A7XG4gIHJldHVybiBgJHtnLnRvRml4ZWQoMil9IGdgO1xufVxuIiwgImltcG9ydCB7XG4gIEZ1bm5lbE1ldHJpY3MsXG4gIFBvaW50MkQsXG4gIFByb2JlU3RhdGUsXG4gIFRyYWplY3RvcnlQcmV2aWV3LFxuICBXb3JsZERhdGEsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0TGF1bmNoT3JpZ2luLCBzYW1wbGVGdW5uZWxZIH0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IGZvcm1hdEdyYXZpdHksIGZvcm1hdFNwZWVkIH0gZnJvbSAnLi93b3JsZHMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBTdGFyIHtcbiAgeE5vcm06IG51bWJlcjtcbiAgeU5vcm06IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICB0d2lua2xlU3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICB0aW1lOiBudW1iZXI7XG4gIHdvcmxkOiBXb3JsZERhdGE7XG4gIG1ldHJpY3M6IEZ1bm5lbE1ldHJpY3M7XG4gIGNvbXBhcmVXb3JsZDogV29ybGREYXRhIHwgbnVsbDtcbiAgY29tcGFyZU1ldHJpY3M6IEZ1bm5lbE1ldHJpY3MgfCBudWxsO1xuICBwcmV2aWV3OiBUcmFqZWN0b3J5UHJldmlldztcbiAgcHJvYmU6IFByb2JlU3RhdGU7XG4gIHBhcnRpY2xlczogUGFydGljbGVbXTtcbiAgaXNEcmFnZ2luZ0FpbTogYm9vbGVhbjtcbiAgZHJhZ1BvaW50ZXI6IFBvaW50MkQgfCBudWxsO1xuICBlc2NhcGVGbGFzaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR3Jhdml0eVdlbGxSZW5kZXJlciB7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIC8vIERldGVybWluaXN0aWMgc3RhcmZpZWxkXG4gICAgbGV0IHNlZWQgPSAxMzM3O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeE5vcm06IHJhbmQoKSxcbiAgICAgICAgeU5vcm06IHJhbmQoKSxcbiAgICAgICAgc2l6ZTogMC43ICsgcmFuZCgpICogMS42LFxuICAgICAgICBhbHBoYTogMC4yNSArIHJhbmQoKSAqIDAuNjUsXG4gICAgICAgIHR3aW5rbGVTcGVlZDogMC44ICsgcmFuZCgpICogMi4yLFxuICAgICAgICBwaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCB0aW1lLCB3b3JsZCwgbWV0cmljcyB9ID0gc3RhdGU7XG5cbiAgICAvLyAxLiBEZWVwIHNwYWNlIGJhY2tkcm9wXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCB3aWR0aCwgaGVpZ2h0LCB0aW1lLCB3b3JsZCk7XG5cbiAgICAvLyAyLiBTdWJ0bGUgZW5naW5lZXJpbmcgY29vcmRpbmF0ZSBncmlkXG4gICAgdGhpcy5kcmF3U3BhY2VHcmlkKGN0eCwgd2lkdGgsIGhlaWdodCwgbWV0cmljcyk7XG5cbiAgICAvLyAzLiBPcHRpb25hbCBnaG9zdCBjb21wYXJpc29uIGZ1bm5lbCAoZHJhd24gYmVoaW5kIHByaW1hcnkgZm9yIGNsYXJpdHkpXG4gICAgaWYgKHN0YXRlLmNvbXBhcmVXb3JsZCAmJiBzdGF0ZS5jb21wYXJlTWV0cmljcykge1xuICAgICAgdGhpcy5kcmF3Q29tcGFyaXNvbkZ1bm5lbChjdHgsIHN0YXRlLmNvbXBhcmVXb3JsZCwgc3RhdGUuY29tcGFyZU1ldHJpY3MsIHN0YXRlLmlzQ29tcGFjdCk7XG4gICAgfVxuXG4gICAgLy8gNC4gUHJpbWFyeSAyRCBzaWRlLW9uIGdyYXZpdGF0aW9uYWwgZnVubmVsIHdpcmVmcmFtZVxuICAgIHRoaXMuZHJhd0Z1bm5lbFdpcmVmcmFtZShjdHgsIHdvcmxkLCBtZXRyaWNzLCB0aW1lLCBzdGF0ZS5pc0NvbXBhY3QpO1xuXG4gICAgLy8gNS4gUGxhbmV0IC8gTW9vbiAvIENvbWV0IGNvcmUgYXQgZnVubmVsIGNlbnRlclxuICAgIHRoaXMuZHJhd1dvcmxkQ29yZShjdHgsIHdvcmxkLCBtZXRyaWNzLCB0aW1lKTtcblxuICAgIC8vIDYuIExpdmUgdHJhamVjdG9yeSBwcmV2aWV3IGFyYyAoc2hpZnRzIGdsb3dpbmcgZ3JlZW4gd2hlbiB2ID49IHZfZXNjKVxuICAgIGlmIChzdGF0ZS5wcm9iZS5waGFzZSA9PT0gJ3JlYWR5JyB8fCBzdGF0ZS5wcm9iZS5waGFzZSA9PT0gJ2NhcHR1cmVkJykge1xuICAgICAgdGhpcy5kcmF3VHJhamVjdG9yeVByZXZpZXcoY3R4LCBzdGF0ZS5wcmV2aWV3LCBtZXRyaWNzLCB0aW1lLCBzdGF0ZS5pc0NvbXBhY3QpO1xuICAgIH1cblxuICAgIC8vIDcuIERyYWctdG8tYWltIHJldGljbGUgaWYgdXNlciBpcyBkcmFnZ2luZ1xuICAgIGlmIChzdGF0ZS5pc0RyYWdnaW5nQWltICYmIHN0YXRlLmRyYWdQb2ludGVyICYmIHN0YXRlLnByb2JlLnBoYXNlID09PSAncmVhZHknKSB7XG4gICAgICB0aGlzLmRyYXdEcmFnQWltR3VpZGUoY3R4LCBtZXRyaWNzLCBzdGF0ZS5kcmFnUG9pbnRlciwgc3RhdGUucHJldmlldyk7XG4gICAgfVxuXG4gICAgLy8gOC4gUHJvYmUgdHJhaWwgJiBhbmltYXRlZCBwcm9iZSBzcHJpdGVcbiAgICB0aGlzLmRyYXdQcm9iZShjdHgsIHN0YXRlLnByb2JlLCBzdGF0ZS5wcmV2aWV3LCB0aW1lKTtcblxuICAgIC8vIDkuIFRocnVzdGVyICYgZXNjYXBlIHBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHN0YXRlLnBhcnRpY2xlcyk7XG5cbiAgICAvLyAxMC4gRXNjYXBlIGNlbGVicmF0aW9uIHB1bHNlIHJpbmdcbiAgICBpZiAoc3RhdGUuZXNjYXBlRmxhc2ggPiAwLjAxKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDQ1LCAyNTUsIDE1NCwgJHtzdGF0ZS5lc2NhcGVGbGFzaCAqIDAuMTR9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIHdvcmxkOiBXb3JsZERhdGEsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3aWR0aCAqIDAuNSxcbiAgICAgIGhlaWdodCAqIDAuMjUsXG4gICAgICAyMCxcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC41NSxcbiAgICAgIE1hdGgubWF4KHdpZHRoLCBoZWlnaHQpICogMC44NSxcbiAgICApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGIxNzMwJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNTBiMWEnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzAyMDQwYScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBjb2xvcmVkIG5lYnVsYSBoYWxvIHRpbnRlZCBieSB0aGUgYWN0aXZlIHdvcmxkXG4gICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC40NSxcbiAgICAgIDEwLFxuICAgICAgd2lkdGggKiAwLjUsXG4gICAgICBoZWlnaHQgKiAwLjQ1LFxuICAgICAgTWF0aC5taW4od2lkdGgsIGhlaWdodCkgKiAwLjU1LFxuICAgICk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMCwgYCR7d29ybGQuY29sb3J9MTZgKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFR3aW5rbGluZyBzdGFyc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC42ICsgMC40ICogTWF0aC5zaW4odGltZSAqIHMudHdpbmtsZVNwZWVkICsgcy5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjE1LCAyMzUsIDI1NSwgJHsocy5hbHBoYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueE5vcm0gKiB3aWR0aCwgcy55Tm9ybSAqIGhlaWdodCwgcy5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwYWNlR3JpZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIG1ldHJpY3M6IEZ1bm5lbE1ldHJpY3MsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNzIsIDEzMCwgMjEwLCAwLjA3KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDQ4O1xuXG4gICAgLy8gVmVydGljYWwgZ3JpZCBsaW5lcyBhbmNob3JlZCBmcm9tIGNlbnRlclxuICAgIGZvciAobGV0IHggPSBtZXRyaWNzLmN4ICUgc3RlcDsgeCA8IHdpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGhlaWdodCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIC8vIEhvcml6b250YWwgZ3JpZCBsaW5lcyBhbmNob3JlZCBmcm9tIHJpbVlcbiAgICBmb3IgKGxldCB5ID0gbWV0cmljcy5yaW1ZICUgc3RlcDsgeSA8IGhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3aWR0aCwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYXJpc29uRnVubmVsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdvcmxkOiBXb3JsZERhdGEsXG4gICAgbWV0cmljczogRnVubmVsTWV0cmljcyxcbiAgICBpc0NvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgY29tcGFyZUNvbG9yID0gJyNlODc5ZjknO1xuXG4gICAgLy8gT3V0ZXIgZGFzaGVkIHByb2ZpbGUgY3VydmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzIsIDEyMSwgMjQ5LCAwLjcyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNhbXBsZXMgPSA5MDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IGR4ID0gLW1ldHJpY3MuaGFsZlNwYW5YICsgdCAqIG1ldHJpY3MuaGFsZlNwYW5YICogMjtcbiAgICAgIGNvbnN0IHggPSBtZXRyaWNzLmN4ICsgZHg7XG4gICAgICBjb25zdCB5ID0gc2FtcGxlRnVubmVsWShkeCwgbWV0cmljcyk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQSBmZXcgZmFpbnQgaG9yaXpvbnRhbCBjb250b3VyIHJpbmdzIGZvciBjb21wYXJpc29uIGRlcHRoXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMyLCAxMjEsIDI0OSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgIGNvbnN0IHJpbmdGcmFjcyA9IFswLjIyLCAwLjUsIDAuNzhdO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiByaW5nRnJhY3MpIHtcbiAgICAgIGNvbnN0IGR4ID0gbWV0cmljcy5oYWxmU3BhblggKiBmcmFjO1xuICAgICAgY29uc3QgeSA9IHNhbXBsZUZ1bm5lbFkoZHgsIG1ldHJpY3MpO1xuICAgICAgY29uc3QgcnkgPSBNYXRoLm1heCg0LCBkeCAqIDAuMDgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UobWV0cmljcy5jeCwgeSwgZHgsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIGNvbXBhcmlzb24gZGVwdGggbWFya2VyIGJhZGdlXG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29tcGFyZUNvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKG1ldHJpY3MuY3gsIG1ldHJpY3MuY2VudGVyWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExhYmVsIHRhZyBvZmZzZXQgdG8gdGhlIGxlZnQgb2YgdGhlIGZ1bm5lbCB0aHJvYXRcbiAgICBjb25zdCB0YWdYID0gTWF0aC5tYXgoMTYsIG1ldHJpY3MuY3ggLSBNYXRoLm1pbihtZXRyaWNzLmhhbGZTcGFuWCAqIDAuNzUsIGlzQ29tcGFjdCA/IDEzNSA6IDIyMCkpO1xuICAgIGNvbnN0IHRhZ1kgPSBNYXRoLm1pbihtZXRyaWNzLmNlbnRlclksIG1ldHJpY3MucmltWSArIG1ldHJpY3MuZGVwdGhQeCAtIDQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTIxLCAyNDksIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0YWdYICsgNiwgdGFnWSk7XG4gICAgY3R4LmxpbmVUbyhtZXRyaWNzLmN4IC0gOCwgbWV0cmljcy5jZW50ZXJZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9IGA2MDAgJHtpc0NvbXBhY3QgPyAxMSA6IDEyfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGNvbnN0IGxhYmVsID0gYENPTVBBUkU6ICR7d29ybGQubmFtZS50b1VwcGVyQ2FzZSgpfSAoJHtmb3JtYXRTcGVlZCh3b3JsZC5lc2NhcGVWZWxvY2l0eUttUyl9IFx1MDBCNyAke2Zvcm1hdEdyYXZpdHkod29ybGQuc3VyZmFjZUdyYXZpdHlHKX0pYDtcbiAgICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGg7XG4gICAgY29uc3QgYnggPSBNYXRoLm1heCgxMCwgdGFnWCAtIHRleHRXICogMC41KTtcbiAgICBjb25zdCBieSA9IHRhZ1kgLSAxMjtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzMCwgMTIsIDQyLCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMyLCAxMjEsIDI0OSwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYnggLSA4LCBieSAtIDExLCB0ZXh0VyArIDE2LCAyMiwgNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWQwZmUnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgYngsIGJ5KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGdW5uZWxXaXJlZnJhbWUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgICBtZXRyaWNzOiBGdW5uZWxNZXRyaWNzLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBpc0NvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyAxLiBFc2NhcGUgSG9yaXpvbiBnbG93aW5nIHJlZmVyZW5jZSBsaW5lIGF0IHJpbVlcbiAgICBjb25zdCBob3Jpem9uR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChcbiAgICAgIG1ldHJpY3MuY3ggLSBtZXRyaWNzLmhhbGZTcGFuWCxcbiAgICAgIG1ldHJpY3MucmltWSxcbiAgICAgIG1ldHJpY3MuY3ggKyBtZXRyaWNzLmhhbGZTcGFuWCxcbiAgICAgIG1ldHJpY3MucmltWSxcbiAgICApO1xuICAgIGhvcml6b25HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg0NSwgMjU1LCAxNTQsIDAuMDQpJyk7XG4gICAgaG9yaXpvbkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNDUsIDI1NSwgMTU0LCAwLjM2KScpO1xuICAgIGhvcml6b25HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0NSwgMjU1LCAxNTQsIDAuMDQpJyk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaG9yaXpvbkdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhtZXRyaWNzLmN4IC0gbWV0cmljcy5oYWxmU3BhblggKiAxLjA4LCBtZXRyaWNzLnJpbVkpO1xuICAgIGN0eC5saW5lVG8obWV0cmljcy5jeCArIG1ldHJpY3MuaGFsZlNwYW5YICogMS4wOCwgbWV0cmljcy5yaW1ZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIEVzY2FwZSBob3Jpem9uIGxhYmVsIG9uIGxlZnRcbiAgICBjdHguZm9udCA9IGA2MDAgJHtpc0NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMTAsIDI0NSwgMTg0LCAwLjg1KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgJ1x1MjVCMiBFU0NBUEUgSE9SSVpPTiAoMCBHUkFWSVRZIEJPVU5EQVJZKScsXG4gICAgICBNYXRoLm1heCgxNCwgbWV0cmljcy5jeCAtIG1ldHJpY3MuaGFsZlNwYW5YKSxcbiAgICAgIG1ldHJpY3MucmltWSAtIDYsXG4gICAgKTtcblxuICAgIC8vIDIuIFNvZnQgdHJhbnNsdWNlbnQgZnVubmVsIHZvbHVtZSBmaWxsXG4gICAgY29uc3QgZmlsbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgbWV0cmljcy5yaW1ZLCAwLCBtZXRyaWNzLmNlbnRlclkpO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBgJHt3b3JsZC5jb2xvcn0wNmApO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCBgJHt3b3JsZC5jb2xvcn0xNmApO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgxLCBgJHt3b3JsZC5jb2xvcn0zMmApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY29uc3QgcHJvZmlsZVN0ZXBzID0gOTY7XG4gICAgY3R4Lm1vdmVUbyhtZXRyaWNzLmN4IC0gbWV0cmljcy5oYWxmU3BhblgsIG1ldHJpY3MucmltWSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gcHJvZmlsZVN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IGR4ID0gLW1ldHJpY3MuaGFsZlNwYW5YICsgKGkgLyBwcm9maWxlU3RlcHMpICogbWV0cmljcy5oYWxmU3BhblggKiAyO1xuICAgICAgY3R4LmxpbmVUbyhtZXRyaWNzLmN4ICsgZHgsIHNhbXBsZUZ1bm5lbFkoZHgsIG1ldHJpY3MpKTtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyhtZXRyaWNzLmN4ICsgbWV0cmljcy5oYWxmU3BhblgsIG1ldHJpY3MucmltWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAzLiBIb3Jpem9udGFsIDNELXByb2plY3RlZCBjb250b3VyIHJpbmdzIGRvd24gdGhlIGZ1bm5lbFxuICAgIGNvbnN0IHJpbmdDb3VudCA9IGlzQ29tcGFjdCA/IDggOiAxMTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSByaW5nQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyByaW5nQ291bnQ7XG4gICAgICAvLyBOb24tbGluZWFyIHNwYWNpbmcgc28gcmluZ3MgYnVuY2ggbmVhciB0aGUgdGhyb2F0IGxpa2UgY29udG91ciBsaW5lc1xuICAgICAgY29uc3QgcmFkaXVzWCA9IG1ldHJpY3MuaGFsZlNwYW5YICogTWF0aC5wb3codSwgMS4zNSk7XG4gICAgICBjb25zdCB5ID0gc2FtcGxlRnVubmVsWShyYWRpdXNYLCBtZXRyaWNzKTtcbiAgICAgIGNvbnN0IHJhZGl1c1kgPSBNYXRoLm1heCgzLCByYWRpdXNYICogMC4wODUpO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjE0ICsgKDEgLSB1KSAqIDAuMzQ7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKHdvcmxkLmNvbG9yLCBhbHBoYSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gaSA9PT0gcmluZ0NvdW50ID8gMS40IDogMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKG1ldHJpY3MuY3gsIHksIHJhZGl1c1gsIHJhZGl1c1ksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBSYWRpYWwgbWVyaWRpYW4gd2lyZWZyYW1lIGxpbmVzIHN3ZWVwaW5nIGludG8gdGhlIHRocm9hdFxuICAgIGNvbnN0IG1lcmlkaWFucyA9IGlzQ29tcGFjdCA/IDEwIDogMTQ7XG4gICAgZm9yIChsZXQgbSA9IDA7IG0gPCBtZXJpZGlhbnM7IG0rKykge1xuICAgICAgY29uc3QgdGhldGEgPSAobSAvIG1lcmlkaWFucykgKiBNYXRoLlBJICogMiArIHRpbWUgKiAwLjAzNTtcbiAgICAgIGNvbnN0IGNvc1QgPSBNYXRoLmNvcyh0aGV0YSk7XG4gICAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGhldGEpO1xuICAgICAgLy8gRnJvbnQgbWVyaWRpYW5zIGJyaWdodGVyLCBiYWNrIG1lcmlkaWFucyBkaW1tZXIgZm9yIDNEIGRlcHRoXG4gICAgICBjb25zdCBkZXB0aEFscGhhID0gc2luVCA+PSAwID8gMC4zMiA6IDAuMTI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLmhleFRvUmdiYSh3b3JsZC5jb2xvciwgZGVwdGhBbHBoYSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gc2luVCA+PSAwID8gMS4xIDogMC44O1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBzZWdzID0gMjI7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBzZWdzOyBzKyspIHtcbiAgICAgICAgY29uc3QgdSA9IHMgLyBzZWdzO1xuICAgICAgICBjb25zdCByID0gbWV0cmljcy5oYWxmU3BhblggKiBNYXRoLnBvdyh1LCAxLjM1KTtcbiAgICAgICAgY29uc3QgeCA9IG1ldHJpY3MuY3ggKyBjb3NUICogcjtcbiAgICAgICAgY29uc3QgYmFzZVkgPSBzYW1wbGVGdW5uZWxZKHIsIG1ldHJpY3MpO1xuICAgICAgICBjb25zdCB5ID0gYmFzZVkgKyBzaW5UICogTWF0aC5tYXgoMywgciAqIDAuMDg1KTtcbiAgICAgICAgaWYgKHMgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBDcmlzcCBnbG93aW5nIHNpZGUtb24gc2lsaG91ZXR0ZSBlZGdlcyBvZiB0aGUgZnVubmVsXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB3b3JsZC5jb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IHdvcmxkLmNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHByb2ZpbGVTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBkeCA9IC1tZXRyaWNzLmhhbGZTcGFuWCArIChpIC8gcHJvZmlsZVN0ZXBzKSAqIG1ldHJpY3MuaGFsZlNwYW5YICogMjtcbiAgICAgIGNvbnN0IHggPSBtZXRyaWNzLmN4ICsgZHg7XG4gICAgICBjb25zdCB5ID0gc2FtcGxlRnVubmVsWShkeCwgbWV0cmljcyk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA2LiBWZXJ0aWNhbCB3ZWxsLWRlcHRoIGdhdWdlIGJyYWNrZXQgb24gdGhlIGxlZnRcbiAgICBjb25zdCBnYXVnZVggPSBNYXRoLm1heCgxNiwgbWV0cmljcy5jeCAtIG1ldHJpY3MuaGFsZlNwYW5YICsgMTApO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKHdvcmxkLmNvbG9yLCAwLjQ1KTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhnYXVnZVgsIG1ldHJpY3MucmltWSk7XG4gICAgY3R4LmxpbmVUbyhnYXVnZVgsIG1ldHJpY3MuY2VudGVyWSk7XG4gICAgY3R4Lm1vdmVUbyhnYXVnZVggLSA1LCBtZXRyaWNzLnJpbVkpO1xuICAgIGN0eC5saW5lVG8oZ2F1Z2VYICsgNSwgbWV0cmljcy5yaW1ZKTtcbiAgICBjdHgubW92ZVRvKGdhdWdlWCAtIDUsIG1ldHJpY3MuY2VudGVyWSk7XG4gICAgY3R4LmxpbmVUbyhnYXVnZVggKyA1LCBtZXRyaWNzLmNlbnRlclkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSB0aGlzLmhleFRvUmdiYSh3b3JsZC5jb2xvciwgMC45KTtcbiAgICBjdHguZm9udCA9IGA2MDAgJHtpc0NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IG1pZFkgPSAobWV0cmljcy5yaW1ZICsgbWV0cmljcy5jZW50ZXJZKSAqIDAuNTtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgdl9lc2MgJHtmb3JtYXRTcGVlZCh3b3JsZC5lc2NhcGVWZWxvY2l0eUttUyl9YCxcbiAgICAgIGdhdWdlWCArIDgsXG4gICAgICBNYXRoLm1heChtZXRyaWNzLnJpbVkgKyAxNCwgbWlkWSksXG4gICAgKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXb3JsZENvcmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgd29ybGQ6IFdvcmxkRGF0YSxcbiAgICBtZXRyaWNzOiBGdW5uZWxNZXRyaWNzLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY2VudGVyWSwgY29yZVJhZGl1cyB9ID0gbWV0cmljcztcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gUHVsc2luZyBncmF2aXR5IGF1cmFcbiAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA4ICogTWF0aC5zaW4odGltZSAqIDIuNik7XG4gICAgY29uc3QgYXVyYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGN4LFxuICAgICAgY2VudGVyWSxcbiAgICAgIGNvcmVSYWRpdXMgKiAwLjQsXG4gICAgICBjeCxcbiAgICAgIGNlbnRlclksXG4gICAgICBjb3JlUmFkaXVzICogMi42ICogcHVsc2UsXG4gICAgKTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCB0aGlzLmhleFRvUmdiYSh3b3JsZC5jb2xvciwgMC41KSk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY2VudGVyWSwgY29yZVJhZGl1cyAqIDIuNiAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFNhdHVybidzIGljb25pYyByaW5ncyAoYmFjayBoYWxmKVxuICAgIGlmICh3b3JsZC5pZCA9PT0gJ3NhdHVybicpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMjA4LCAxMjgsIDAuNzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoY3gsIGNlbnRlclksIGNvcmVSYWRpdXMgKiAyLjA1LCBjb3JlUmFkaXVzICogMC41LCAtMC4xOCwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENvcmUgc3BoZXJlXG4gICAgY29uc3Qgc3BoZXJlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGN4IC0gY29yZVJhZGl1cyAqIDAuMzUsXG4gICAgICBjZW50ZXJZIC0gY29yZVJhZGl1cyAqIDAuMzUsXG4gICAgICBjb3JlUmFkaXVzICogMC4xNSxcbiAgICAgIGN4LFxuICAgICAgY2VudGVyWSxcbiAgICAgIGNvcmVSYWRpdXMsXG4gICAgKTtcbiAgICBzcGhlcmVHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgIHNwaGVyZUdyYWQuYWRkQ29sb3JTdG9wKDAuMjgsIHdvcmxkLmNvcmVDb2xvcik7XG4gICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwZjE3MmEnKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBzcGhlcmVHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBpZiAod29ybGQuaWQgPT09ICdjb21ldDY3cCcgfHwgd29ybGQuaWQgPT09ICdwaG9ib3MnKSB7XG4gICAgICAvLyBTbGlnaHRseSBsdW1weSBwb3RhdG8tbGlrZSBib2R5IGZvciBjb21ldC9hc3Rlcm9pZCBtb29uXG4gICAgICBjdHguZWxsaXBzZShjeCwgY2VudGVyWSwgY29yZVJhZGl1cyAqIDEuMTIsIGNvcmVSYWRpdXMgKiAwLjg1LCAwLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5hcmMoY3gsIGNlbnRlclksIGNvcmVSYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICB9XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSByaW0gaGlnaGxpZ2h0XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5oZXhUb1JnYmEod29ybGQuY29sb3IsIDAuODUpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU2F0dXJuJ3MgZnJvbnQgcmluZ1xuICAgIGlmICh3b3JsZC5pZCA9PT0gJ3NhdHVybicpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMjA4LCAxMjgsIDAuODgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoY3gsIGNlbnRlclksIGNvcmVSYWRpdXMgKiAyLjA1LCBjb3JlUmFkaXVzICogMC41LCAtMC4xOCwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWplY3RvcnlQcmV2aWV3KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHByZXZpZXc6IFRyYWplY3RvcnlQcmV2aWV3LFxuICAgIG1ldHJpY3M6IEZ1bm5lbE1ldHJpY3MsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGlzQ29tcGFjdDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcHRzID0gcHJldmlldy5hc2NlbnRQb2ludHM7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgaWYgKHByZXZpZXcud2lsbEVzY2FwZSkge1xuICAgICAgLy8gR0xPV0lORyBFTUVSQUxEIEdSRUVOIEVTQ0FQRSBBUkMhXG4gICAgICBjb25zdCBnbG93Q29sb3IgPSAnIzJkZmY5YSc7XG5cbiAgICAgIC8vIE91dGVyIHdpZGUgbmVvbiBibG9vbVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDUsIDI1NSwgMTU0LCAwLjI4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gOTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBjdHgubW92ZVRvKHAueCwgcC55KSA6IGN0eC5saW5lVG8ocC54LCBwLnkpKSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENvcmUgYnJpZ2h0IGdyZWVuIHRyYWplY3RvcnkgbGluZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ2xvd0NvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBnbG93Q29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgcHRzLmZvckVhY2goKHAsIGlkeCkgPT4gKGlkeCA9PT0gMCA/IGN0eC5tb3ZlVG8ocC54LCBwLnkpIDogY3R4LmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlcyB0cmF2ZWxpbmcgYWxvbmcgdGhlIGVzY2FwZSBhcmNcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSAoKHRpbWUgKiAwLjY1ICsgayAqIDAuMjUpICUgMSkgKiAocHRzLmxlbmd0aCAtIDEpO1xuICAgICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKHQpO1xuICAgICAgICBjb25zdCBmcmFjID0gdCAtIGlkeDtcbiAgICAgICAgY29uc3QgcDAgPSBwdHNbaWR4XTtcbiAgICAgICAgY29uc3QgcDEgPSBwdHNbTWF0aC5taW4ocHRzLmxlbmd0aCAtIDEsIGlkeCArIDEpXTtcbiAgICAgICAgY29uc3QgcHggPSBwMC54ICsgKHAxLnggLSBwMC54KSAqIGZyYWM7XG4gICAgICAgIGNvbnN0IHB5ID0gcDAueSArIChwMS55IC0gcDAueSkgKiBmcmFjO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q5ZmZlYyc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDMuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBFc2NhcGUgaG9yaXpvbiBjcm9zc2luZyByZXRpY2xlICYgYmFkZ2VcbiAgICAgIGlmIChwcmV2aWV3LmVzY2FwZUNyb3NzUG9pbnQpIHtcbiAgICAgICAgY29uc3QgY3AgPSBwcmV2aWV3LmVzY2FwZUNyb3NzUG9pbnQ7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdsb3dDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjcC54LCBjcC55LCA3ICsgTWF0aC5zaW4odGltZSAqIDUpICogMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjb25zdCBiYWRnZVRleHQgPSBgRVNDQVBFIExPQ0sgXHUwMEI3ICR7cHJldmlldy5lZmZpY2llbmN5TGFiZWx9YDtcbiAgICAgICAgY3R4LmZvbnQgPSBgNzAwICR7aXNDb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQoYmFkZ2VUZXh0KS53aWR0aDtcbiAgICAgICAgY29uc3QgYnggPSBNYXRoLm1pbihtZXRyaWNzLmN4ICsgbWV0cmljcy5oYWxmU3BhblggLSB0dyAtIDE2LCBjcC54ICsgMTQpO1xuICAgICAgICBjb25zdCBieSA9IE1hdGgubWF4KDI0LCBjcC55IC0gMTYpO1xuXG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDM0LCAyMiwgMC45KSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdsb3dDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBieCAtIDgsIGJ5IC0gMTEsIHR3ICsgMTYsIDIyLCA1KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZmZiZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGJhZGdlVGV4dCwgYngsIGJ5KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU1VCLUVTQ0FQRSBBTUJFUiAvIE9SQU5HRSBBUkMgKyBTTElERS1CQUNLIFJFVFVSTiBQQVRIXG4gICAgICBjb25zdCBhc2NlbnRDb2xvciA9ICcjZmY5ZjQzJztcbiAgICAgIGNvbnN0IHNsaWRlQ29sb3IgPSAnI2ZmNWU1Nyc7XG5cbiAgICAgIC8vIEFzY2VudCBjdXJ2ZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYXNjZW50Q29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYXNjZW50Q29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguc2V0TGluZURhc2goWzcsIDVdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aW1lICogMjg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gY3R4Lm1vdmVUbyhwLngsIHAueSkgOiBjdHgubGluZVRvKHAueCwgcC55KSkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTbGlkZS1iYWNrIGN1cnZlIGFsb25nIGZ1bm5lbCB3YWxsIGJhY2sgdG8gY2VudGVyXG4gICAgICBpZiAocHJldmlldy5zbGlkZUJhY2tQb2ludHMubGVuZ3RoID4gMSkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDk0LCA4NywgMC43MiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDVdKTtcbiAgICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRpbWUgKiAxODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBwcmV2aWV3LnNsaWRlQmFja1BvaW50cy5mb3JFYWNoKChwLCBpZHgpID0+XG4gICAgICAgICAgaWR4ID09PSAwID8gY3R4Lm1vdmVUbyhwLngsIHAueSkgOiBjdHgubGluZVRvKHAueCwgcC55KSxcbiAgICAgICAgKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBBcGV4IHR1cm5hcm91bmQgbWFya2VyXG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY29uc3QgYXAgPSBwcmV2aWV3LmFwZXhQb2ludDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzbGlkZUNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhhcC54LCBhcC55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQocHJldmlldy5yYXRpbyAqIDEwMCk7XG4gICAgICBjb25zdCBsYWJlbCA9IGBGQUxMUyBCQUNLICgke3BjdH0lIHZfZXNjKWA7XG4gICAgICBjdHguZm9udCA9IGA2MDAgJHtpc0NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1pbihtZXRyaWNzLmN4ICsgbWV0cmljcy5oYWxmU3BhblggLSB0dyAtIDEyLCBhcC54ICsgMTApO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1heChtZXRyaWNzLnJpbVkgKyAxNCwgYXAueSAtIDEyKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDM4LCAxNiwgMTIsIDAuODgpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTU5LCA2NywgMC43NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4IC0gNywgYnkgLSAxMCwgdHcgKyAxNCwgMjAsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkMDk5JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIGJ4LCBieSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyYWdBaW1HdWlkZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBtZXRyaWNzOiBGdW5uZWxNZXRyaWNzLFxuICAgIHBvaW50ZXI6IFBvaW50MkQsXG4gICAgcHJldmlldzogVHJhamVjdG9yeVByZXZpZXcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9yaWdpbiA9IGdldExhdW5jaE9yaWdpbihtZXRyaWNzKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGNvbG9yID0gcHJldmlldy53aWxsRXNjYXBlID8gJyMyZGZmOWEnIDogJyMzOGJkZjgnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ob3JpZ2luLngsIG9yaWdpbi55KTtcbiAgICBjdHgubGluZVRvKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvaW50ZXIueCwgcG9pbnRlci55LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcm9iZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwcm9iZTogUHJvYmVTdGF0ZSxcbiAgICBwcmV2aWV3OiBUcmFqZWN0b3J5UHJldmlldyxcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBHbG93aW5nIGZsaWdodCB0cmFpbFxuICAgIGlmIChwcm9iZS50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCB0cmFpbENvbG9yID1cbiAgICAgICAgcHJvYmUucGhhc2UgPT09ICdzbGlkaW5nX2JhY2snIHx8IHByb2JlLnBoYXNlID09PSAnY2FwdHVyZWQnXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDExOCwgOTIsJ1xuICAgICAgICAgIDogcHJvYmUud2lsbEVzY2FwZVxuICAgICAgICAgID8gJ3JnYmEoNDUsIDI1NSwgMTU0LCdcbiAgICAgICAgICA6ICdyZ2JhKDI1NSwgMTc1LCA2NCwnO1xuXG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHByb2JlLnRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKGkgLyBwcm9iZS50cmFpbC5sZW5ndGgpICogMC44NTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYCR7dHJhaWxDb2xvcn0gJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41ICsgKGkgLyBwcm9iZS50cmFpbC5sZW5ndGgpICogMy4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHJvYmUudHJhaWxbaSAtIDFdLngsIHByb2JlLnRyYWlsW2kgLSAxXS55KTtcbiAgICAgICAgY3R4LmxpbmVUbyhwcm9iZS50cmFpbFtpXS54LCBwcm9iZS50cmFpbFtpXS55KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByb2JlIGJvZHlcbiAgICBjdHgudHJhbnNsYXRlKHByb2JlLngsIHByb2JlLnkpO1xuICAgIGNvbnN0IGRyYXdBbmdsZSA9XG4gICAgICBwcm9iZS5waGFzZSA9PT0gJ3JlYWR5J1xuICAgICAgICA/IC0ocHJvYmUubGF1bmNoQW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MFxuICAgICAgICA6IHByb2JlLmFuZ2xlUmFkO1xuICAgIGN0eC5yb3RhdGUoZHJhd0FuZ2xlKTtcblxuICAgIC8vIFRocnVzdGVyIGZsYW1lIGR1cmluZyBhc2NlbnRcbiAgICBpZiAocHJvYmUucGhhc2UgPT09ICdhc2NlbmRpbmcnKSB7XG4gICAgICBjb25zdCBmbGlja2VyID0gOCArIE1hdGguc2luKHRpbWUgKiA2NSkgKiA0O1xuICAgICAgY29uc3QgZmxhbWVHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KC02LCAwLCAtMTQgLSBmbGlja2VyLCAwKTtcbiAgICAgIGZsYW1lR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICAgIGZsYW1lR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgcHJvYmUud2lsbEVzY2FwZSA/ICcjMmRmZjlhJyA6ICcjZmY5ZjQzJyk7XG4gICAgICBmbGFtZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZmxhbWVHcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtNSwgLTMuNSk7XG4gICAgICBjdHgubGluZVRvKC0xNCAtIGZsaWNrZXIsIDApO1xuICAgICAgY3R4LmxpbmVUbygtNSwgMy41KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gU29sYXIgcGFuZWwgd2luZ3NcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgIGN0eC5maWxsUmVjdCgtMywgLTEwLCA0LCAyMCk7XG5cbiAgICAvLyBTbGVlayB0cmlhbmd1bGFyIG5vc2UgY29uZVxuICAgIGNvbnN0IGJvZHlDb2xvciA9XG4gICAgICBwcm9iZS5waGFzZSA9PT0gJ3JlYWR5JyAmJiBwcmV2aWV3LndpbGxFc2NhcGVcbiAgICAgICAgPyAnIzJkZmY5YSdcbiAgICAgICAgOiBwcm9iZS5waGFzZSA9PT0gJ3NsaWRpbmdfYmFjaydcbiAgICAgICAgPyAnI2ZmNzY3NSdcbiAgICAgICAgOiAnI2Y4ZmFmYyc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvZHlDb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBib2R5Q29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygxMSwgMCk7XG4gICAgY3R4LmxpbmVUbygtNiwgLTUuNSk7XG4gICAgY3R4LmxpbmVUbygtNCwgMCk7XG4gICAgY3R4LmxpbmVUbygtNiwgNS41KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENvY2twaXQgc2Vuc29yIGRvdFxuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDIsIDAsIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcGFydGljbGVzOiBQYXJ0aWNsZVtdKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplICogKDAuNCArIDAuNiAqIGFscGhhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoZXhUb1JnYmEoaGV4OiBzdHJpbmcsIGFscGhhOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNsZWFuID0gaGV4LnJlcGxhY2UoJyMnLCAnJyk7XG4gICAgY29uc3QgciA9IHBhcnNlSW50KGNsZWFuLnNsaWNlKDAsIDIpLCAxNik7XG4gICAgY29uc3QgZyA9IHBhcnNlSW50KGNsZWFuLnNsaWNlKDIsIDQpLCAxNik7XG4gICAgY29uc3QgYiA9IHBhcnNlSW50KGNsZWFuLnNsaWNlKDQsIDYpLCAxNik7XG4gICAgcmV0dXJuIGByZ2JhKCR7cn0sICR7Z30sICR7Yn0sICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENvbmNlcHRDYXJkLFxuICBNaXNzaW9uUmVzdWx0LFxuICBUcmFqZWN0b3J5UHJldmlldyxcbiAgV29ybGREYXRhLFxuICBXb3JsZFByb2dyZXNzLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7XG4gIGZvcm1hdEdyYXZpdHksXG4gIGZvcm1hdFNwZWVkLFxuICBHTE9TU0FSWV9URVJNUyxcbiAgV09STERTLFxufSBmcm9tICcuL3dvcmxkcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFdvcmxkOiAod29ybGRJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkNvbXBhcmVXb3JsZDogKHdvcmxkSWQ6IHN0cmluZyB8IG51bGwpID0+IHZvaWQ7XG4gIG9uVmVsb2NpdHlDaGFuZ2U6ICh2ZWxvY2l0eUttUzogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkFuZ2xlQ2hhbmdlOiAoYW5nbGVEZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25MYXVuY2g6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dFdvcmxkOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheVR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB2b2lkO1xuICBvblVpQ2xpY2s6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIHdvcmxkTmFtZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3JsZC1uYW1lJykhO1xuICBwcml2YXRlIHdvcmxkQ2F0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdvcmxkLWNhdGVnb3J5JykhO1xuICBwcml2YXRlIHdvcmxkQW5hbG9neUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3JsZC1hbmFsb2d5JykhO1xuXG4gIHByaXZhdGUgc3RhdEdyYXZpdHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWdyYXZpdHknKSE7XG4gIHByaXZhdGUgc3RhdEVzY2FwZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZXNjYXBlJykhO1xuICBwcml2YXRlIHN0YXREZW5zaXR5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1kZW5zaXR5JykhO1xuICBwcml2YXRlIHN0YXRTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIHByaXZhdGUgc3RhdE1hc3RlcmVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1tYXN0ZXJlZCcpITtcblxuICBwcml2YXRlIGJ0bkNvbXBhcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbXBhcmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wYXJlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBhcmUtYmFyJykhO1xuICBwcml2YXRlIGNvbXBhcmVQcmVzZXRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGFyZS1wcmVzZXRzJykhO1xuICBwcml2YXRlIGJ0bkNvbXBhcmVDbGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcGFyZS1jbGVhcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC1waWxsJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIGJ0blR1dG9yaWFsU2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgcmVzdWx0UmFua0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1yYW5rJykhO1xuICBwcml2YXRlIHJlc3VsdEhlYWRsaW5lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWhlYWRsaW5lJykhO1xuICBwcml2YXRlIHJlc3VsdFBvaW50c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1wb2ludHMnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3VtbWFyeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGJ0blJlc3VsdE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3b3JsZExpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC1zZWxlY3Rvci1saXN0JykhO1xuICBwcml2YXRlIHNsaWRlclZlbG9jaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci12ZWxvY2l0eScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWFuZ2xlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxWZWxvY2l0eUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12ZWxvY2l0eScpITtcbiAgcHJpdmF0ZSB2YWxBbmdsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbmdsZScpITtcbiAgcHJpdmF0ZSB0aHJlc2hvbGRTdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aHJlc2hvbGQtc3RhdHVzJykhO1xuICBwcml2YXRlIHZhbEVmZmljaWVuY3lFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZWZmaWNpZW5jeScpITtcbiAgcHJpdmF0ZSBidG5MYXVuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29uY2VwdFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGNvbmNlcHRUYWtlYXdheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRha2Vhd2F5JykhO1xuICBwcml2YXRlIGNvbmNlcHRSZWFsd29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKSE7XG4gIHByaXZhdGUgYnRuQ29uY2VwdE9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlEb25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1kb25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5VHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS10dXRvcmlhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd29ybGRCdXR0b25zID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGNvbXBhcmVCdXR0b25zID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGNvbXBhcmVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pbml0RGV2aWNlQ29weSgpO1xuICAgIHRoaXMuYnVpbGRXb3JsZFNlbGVjdG9yKCk7XG4gICAgdGhpcy5idWlsZENvbXBhcmVQcmVzZXRzKCk7XG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXREZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYSAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMudGl0bGVIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgb24gdGhlIGZ1bm5lbCBvciBzbGlkZSBjb250cm9scyB0byBhaW0gXHUwMEI3IFRhcCBMQVVOQ0ggUFJPQkUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXb3JsZFNlbGVjdG9yKCk6IHZvaWQge1xuICAgIHRoaXMud29ybGRMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB3IG9mIFdPUkxEUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICd3b3JsZC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQud29ybGRJZCA9IHcuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtYnRuLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwid29ybGQtYnRuLW5hbWVcIj4ke3cubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JsZC1idG4tY2hlY2tcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cIndvcmxkLWJ0bi12ZXNjXCI+JHtmb3JtYXRTcGVlZCh3LmVzY2FwZVZlbG9jaXR5S21TKX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFdvcmxkKHcuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLndvcmxkTGlzdEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLndvcmxkQnV0dG9ucy5zZXQody5pZCwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ29tcGFyZVByZXNldHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb21wYXJlUHJlc2V0c0VsLmlubmVySFRNTCA9ICcnO1xuICAgIC8vIEhpZ2hsaWdodCB0aGUgbW9zdCBpbnN0cnVjdGl2ZSBjb21wYXJpc29uIHdvcmxkcyAocGx1cyBmdWxsIGZyZWVkb20gdmlhIHF1aWNrIHBpbGxzKVxuICAgIGNvbnN0IGZlYXR1cmVkSWRzID0gWydjb21ldDY3cCcsICdtb29uJywgJ21lcmN1cnknLCAnbWFycycsICdlYXJ0aCcsICd1cmFudXMnLCAnc2F0dXJuJywgJ2p1cGl0ZXInXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIGZlYXR1cmVkSWRzKSB7XG4gICAgICBjb25zdCB3ID0gV09STERTLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IGlkKTtcbiAgICAgIGlmICghdykgY29udGludWU7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J0bi1taW5pJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHcubmFtZTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29tcGFyZVdvcmxkKHcuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNvbXBhcmVQcmVzZXRzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuY29tcGFyZUJ1dHRvbnMuc2V0KHcuaWQsIGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfVEVSTVMpIHtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtLXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZW50cnkudGVybX08L3NwYW4+XG4gICAgICAgICAgJHtlbnRyeS51bml0ID8gYDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdW5pdFwiPiR7ZW50cnkudW5pdH08L3NwYW4+YCA6ICcnfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7ZW50cnkuZGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWV4XCI+RXhhbXBsZTogJHtlbnRyeS5leGFtcGxlfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJWZWxvY2l0eS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmVsb2NpdHlDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckFuZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbmdsZUNoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25MYXVuY2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdWx0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0V29ybGQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29tcGFyZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jb21wYXJlT3BlbiA9ICF0aGlzLmNvbXBhcmVPcGVuO1xuICAgICAgdGhpcy5jb21wYXJlQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLmNvbXBhcmVPcGVuKTtcbiAgICAgIHRoaXMuYnRuQ29tcGFyZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmNvbXBhcmVPcGVuKTtcbiAgICAgIGlmICghdGhpcy5jb21wYXJlT3Blbikge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbXBhcmVXb3JsZChudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29tcGFyZUNsZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNvbXBhcmVPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmNvbXBhcmVCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bkNvbXBhcmUuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbXBhcmVXb3JsZChudWxsKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsb3NlR2xvc3NhcnkgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR2xvc3NhcnkpO1xuICAgIHRoaXMuYnRuR2xvc3NhcnlEb25lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VHbG9zc2FyeSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheVR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0b3JpYWxTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuaGlkZUNvbmNlcHRDYXJkKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkRpc21pc3NDb25jZXB0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVXb3JsZChcbiAgICB3b3JsZDogV29ybGREYXRhLFxuICAgIHZlbG9jaXR5S21TOiBudW1iZXIsXG4gICAgYW5nbGVEZWc6IG51bWJlcixcbiAgICBwcm9ncmVzc01hcDogUmVjb3JkPHN0cmluZywgV29ybGRQcm9ncmVzcz4sXG4gICk6IHZvaWQge1xuICAgIHRoaXMud29ybGROYW1lRWwudGV4dENvbnRlbnQgPSB3b3JsZC5uYW1lO1xuICAgIHRoaXMud29ybGRDYXRFbC50ZXh0Q29udGVudCA9IHdvcmxkLmNhdGVnb3J5O1xuICAgIHRoaXMud29ybGRBbmFsb2d5RWwudGV4dENvbnRlbnQgPSB3b3JsZC5hbmFsb2d5O1xuXG4gICAgdGhpcy5zdGF0R3Jhdml0eUVsLnRleHRDb250ZW50ID0gZm9ybWF0R3Jhdml0eSh3b3JsZC5zdXJmYWNlR3Jhdml0eUcpO1xuICAgIHRoaXMuc3RhdEVzY2FwZUVsLnRleHRDb250ZW50ID0gZm9ybWF0U3BlZWQod29ybGQuZXNjYXBlVmVsb2NpdHlLbVMpO1xuICAgIHRoaXMuc3RhdERlbnNpdHlFbC50ZXh0Q29udGVudCA9IGAke3dvcmxkLmRlbnNpdHlHQ20zLnRvRml4ZWQoMil9IGcvY21cdTAwQjNgO1xuXG4gICAgLy8gQ29uZmlndXJlIHNsaWRlciBzY2FsZSB0byBtYXRjaCB0aGlzIHdvcmxkJ3MgZXNjYXBlIHZlbG9jaXR5IHNtb290aGx5XG4gICAgY29uc3QgbWluViA9IHdvcmxkLm1heFNsaWRlckttUyAqIDAuMDQ7XG4gICAgY29uc3Qgc3RlcCA9IHdvcmxkLm1heFNsaWRlckttUyAvIDI1MDtcbiAgICB0aGlzLnNsaWRlclZlbG9jaXR5Lm1pbiA9IFN0cmluZyhtaW5WKTtcbiAgICB0aGlzLnNsaWRlclZlbG9jaXR5Lm1heCA9IFN0cmluZyh3b3JsZC5tYXhTbGlkZXJLbVMpO1xuICAgIHRoaXMuc2xpZGVyVmVsb2NpdHkuc3RlcCA9IFN0cmluZyhzdGVwKTtcbiAgICB0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlID0gU3RyaW5nKHZlbG9jaXR5S21TKTtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoYW5nbGVEZWcpKTtcblxuICAgIHRoaXMudXBkYXRlV29ybGRTZWxlY3RvclN0YXRlcyh3b3JsZC5pZCwgcHJvZ3Jlc3NNYXApO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVdvcmxkU2VsZWN0b3JTdGF0ZXMoXG4gICAgYWN0aXZlV29ybGRJZDogc3RyaW5nLFxuICAgIHByb2dyZXNzTWFwOiBSZWNvcmQ8c3RyaW5nLCBXb3JsZFByb2dyZXNzPixcbiAgKTogdm9pZCB7XG4gICAgbGV0IG1hc3RlcmVkID0gMDtcbiAgICBmb3IgKGNvbnN0IHcgb2YgV09STERTKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLndvcmxkQnV0dG9ucy5nZXQody5pZCk7XG4gICAgICBpZiAoIWJ0bikgY29udGludWU7XG4gICAgICBjb25zdCBwcm9nID0gcHJvZ3Jlc3NNYXBbdy5pZF07XG4gICAgICBjb25zdCBpc01hc3RlcmVkID0gQm9vbGVhbihwcm9nPy5lc2NhcGVkKTtcbiAgICAgIGlmIChpc01hc3RlcmVkKSBtYXN0ZXJlZCsrO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHcuaWQgPT09IGFjdGl2ZVdvcmxkSWQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ21hc3RlcmVkJywgaXNNYXN0ZXJlZCk7XG4gICAgICBjb25zdCBjaGVja0VsID0gYnRuLnF1ZXJ5U2VsZWN0b3IoJy53b3JsZC1idG4tY2hlY2snKTtcbiAgICAgIGlmIChjaGVja0VsKSB7XG4gICAgICAgIGNoZWNrRWwudGV4dENvbnRlbnQgPSBpc01hc3RlcmVkID8gJ1x1MjYwNScgOiAnJztcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zdGF0TWFzdGVyZWRFbC50ZXh0Q29udGVudCA9IGAke21hc3RlcmVkfSAvICR7V09STERTLmxlbmd0aH1gO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNvbXBhcmVTdGF0ZShjb21wYXJlV29ybGRJZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgW2lkLCBidG5dIG9mIHRoaXMuY29tcGFyZUJ1dHRvbnMuZW50cmllcygpKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWQgPT09IGNvbXBhcmVXb3JsZElkKTtcbiAgICB9XG4gICAgdGhpcy5idG5Db21wYXJlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuY29tcGFyZU9wZW4gfHwgY29tcGFyZVdvcmxkSWQgIT09IG51bGwpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRlbGVtZXRyeShcbiAgICB2ZWxvY2l0eUttUzogbnVtYmVyLFxuICAgIGFuZ2xlRGVnOiBudW1iZXIsXG4gICAgcHJldmlldzogVHJhamVjdG9yeVByZXZpZXcsXG4gICAgY2FuTGF1bmNoOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlID0gU3RyaW5nKHZlbG9jaXR5S21TKTtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoYW5nbGVEZWcpKTtcbiAgICB0aGlzLnZhbFZlbG9jaXR5RWwudGV4dENvbnRlbnQgPSBmb3JtYXRTcGVlZCh2ZWxvY2l0eUttUyk7XG4gICAgdGhpcy52YWxBbmdsZUVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChhbmdsZURlZyl9XHUwMEIwYDtcblxuICAgIHRoaXMuc2xpZGVyVmVsb2NpdHkuY2xhc3NMaXN0LnRvZ2dsZSgnZXNjYXBlLXJlYWR5JywgcHJldmlldy53aWxsRXNjYXBlKTtcbiAgICB0aGlzLnRocmVzaG9sZFN0YXR1c0VsLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcHJldmlldy53aWxsRXNjYXBlKTtcbiAgICB0aGlzLnRocmVzaG9sZFN0YXR1c0VsLnRleHRDb250ZW50ID0gcHJldmlldy53aWxsRXNjYXBlXG4gICAgICA/IGBcdTI1Q0YgJHtwcmV2aWV3LmVmZmljaWVuY3lMYWJlbH1gXG4gICAgICA6IGBcdTI1Q0IgJHtNYXRoLnJvdW5kKHByZXZpZXcucmF0aW8gKiAxMDApfSUgT0YgRVNDQVBFYDtcblxuICAgIHRoaXMudmFsRWZmaWNpZW5jeUVsLnRleHRDb250ZW50ID0gcHJldmlldy53aWxsRXNjYXBlXG4gICAgICA/IGBGdWVsIEVmZjogJHtNYXRoLnJvdW5kKHByZXZpZXcuZWZmaWNpZW5jeSAqIDEwMCl9JWBcbiAgICAgIDogJ0Z1ZWwgRWZmOiBcdTIwMTQnO1xuXG4gICAgdGhpcy5idG5MYXVuY2guZGlzYWJsZWQgPSAhY2FuTGF1bmNoO1xuICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gY2FuTGF1bmNoID8gJ0xBVU5DSCBQUk9CRScgOiAnSU4gRkxJR0hULi4uJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0U2NvcmVFbC50ZXh0Q29udGVudCA9IHNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUdXRvcmlhbChzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc3RlcCA8PSAwIHx8IHN0ZXAgPiAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwUGlsbC50ZXh0Q29udGVudCA9IGBTVEVQICR7c3RlcH0gLyAzYDtcbiAgICBpZiAoc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnQWRqdXN0IExhdW5jaCBWZWxvY2l0eSAoc2xpZGVyIG9yIGRyYWcgb24gdGhlIGZ1bm5lbCkgdW50aWwgdGhlIHRyYWplY3RvcnkgYXJjIHNoaWZ0cyB0byBHTE9XSU5HIEdSRUVOLic7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdHcmVlbiBhcmMgbG9ja2VkISBQcmVzcyBMQVVOQ0ggUFJPQkUgKG9yIFNQQUNFKSB0byBibGFzdCBvdXQgb2YgdGhlIGdyYXZpdHkgd2VsbCBhbmQgZWFybiBhIEZ1ZWwgRWZmaWNpZW5jeSBib251cy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdHcmVhdCBsYXVuY2ghIE5vdyBwaWNrIGFub3RoZXIgd29ybGQgYmVsb3cgKHRyeSBNZXJjdXJ5LCBTYXR1cm4sIG9yIEp1cGl0ZXIpIG9yIGNsaWNrIENPTVBBUkUgdG8gb3ZlcmxheSB0d28gZnVubmVscy4nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KHJlc3VsdDogTWlzc2lvblJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2ZhaWwnLCAhcmVzdWx0LmVzY2FwZWQpO1xuICAgIHRoaXMucmVzdWx0UmFua0VsLnRleHRDb250ZW50ID0gcmVzdWx0LmVzY2FwZWQgPyByZXN1bHQucmFuayA6ICdGQUxMJztcbiAgICB0aGlzLnJlc3VsdEhlYWRsaW5lRWwudGV4dENvbnRlbnQgPSByZXN1bHQuZXNjYXBlZFxuICAgICAgPyAnRVNDQVBFIFZFTE9DSVRZIEFDSElFVkVEISdcbiAgICAgIDogJ0NBUFRVUkVEIEJZIEdSQVZJVFkgV0VMTCc7XG4gICAgdGhpcy5yZXN1bHRQb2ludHNFbC50ZXh0Q29udGVudCA9IHJlc3VsdC5lc2NhcGVkXG4gICAgICA/IGArJHtyZXN1bHQuYmFzZVBvaW50c30gRXNjYXBlIFx1MDBCNyArJHtyZXN1bHQuZWZmaWNpZW5jeUJvbnVzfSBGdWVsIEVmZmljaWVuY3kgQm9udXMgKCR7cmVzdWx0LnRvdGFsUG9pbnRzfSBwdHMpYFxuICAgICAgOiAnUHJvYmUgc2xpZCBiYWNrIHRvIHRoZSBmdW5uZWwgY2VudGVyIFx1MjAxNCBhZGQgbW9yZSB2ZWxvY2l0eSEnO1xuICAgIHRoaXMucmVzdWx0U3VtbWFyeUVsLnRleHRDb250ZW50ID0gcmVzdWx0LnN1bW1hcnk7XG4gICAgdGhpcy5idG5SZXN1bHROZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFyZXN1bHQuZXNjYXBlZCk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVJlc3VsdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdENhcmQoY2FyZDogQ29uY2VwdENhcmQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IGNhcmQuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdFN1bW1hcnkudGV4dENvbnRlbnQgPSBjYXJkLnBsYWluU3VtbWFyeTtcbiAgICB0aGlzLmNvbmNlcHRUYWtlYXdheS50ZXh0Q29udGVudCA9IGNhcmQua2V5VGFrZWF3YXk7XG4gICAgdGhpcy5jb25jZXB0UmVhbHdvcmxkLnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGROb3RlO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVDb25jZXB0Q2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc0FueU1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIGNvbXB1dGVGdW5uZWxNZXRyaWNzLFxuICBjb21wdXRlVHJhamVjdG9yeVByZXZpZXcsXG4gIGV2YWx1YXRlTGF1bmNoLFxuICBnZXRMYXVuY2hPcmlnaW4sXG4gIHNhbXBsZVBvbHlsaW5lLFxufSBmcm9tICcuL3BoeXNpY3MnO1xuaW1wb3J0IHsgR3Jhdml0eVdlbGxSZW5kZXJlciwgUGFydGljbGUgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIEZ1bm5lbE1ldHJpY3MsXG4gIFBvaW50MkQsXG4gIFByb2JlU3RhdGUsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgVHJhamVjdG9yeVByZXZpZXcsXG4gIFdvcmxkRGF0YSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgQ09OQ0VQVF9DQVJEUywgZ2V0V29ybGRCeUlkLCBXT1JMRFMgfSBmcm9tICcuL3dvcmxkcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHRvdGFsU2NvcmU6IDAsXG4gIGhpZ2hTY29yZTogMCxcbiAgY29tcGxldGVkVHV0b3JpYWw6IGZhbHNlLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB3b3JsZFByb2dyZXNzOiB7fSxcbiAgc2VsZWN0ZWRXb3JsZElkOiAnY29tZXQ2N3AnLFxufTtcblxuY29uc3QgU0FWRV9LRVkgPSAnZ3Jhdml0eV93ZWxsX2xhYl9zYXZlJztcblxuY2xhc3MgR3Jhdml0eVdlbGxBcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcmVuZGVyZXIgPSBuZXcgR3Jhdml0eVdlbGxSZW5kZXJlcigpO1xuICBwcml2YXRlIHVpOiBMYWJVSTtcbiAgcHJpdmF0ZSBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnZ3Jhdml0eV93ZWxsX2xhYl9tdXRlZCcsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgfSk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGlzQ29tcGFjdCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGN1cnJlbnRXb3JsZDogV29ybGREYXRhID0gV09STERTWzBdO1xuICBwcml2YXRlIGNvbXBhcmVXb3JsZDogV29ybGREYXRhIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWV0cmljczogRnVubmVsTWV0cmljcztcbiAgcHJpdmF0ZSBjb21wYXJlTWV0cmljczogRnVubmVsTWV0cmljcyB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGF1bmNoVmVsb2NpdHlLbVMgPSAwLjAwMDY7IC8vIHN0YXJ0cyBzbGlnaHRseSBiZWxvdyBlc2NhcGUgb24gQ29tZXQgNjdQIHNvIHBsYXllciBkaXNjb3ZlcnMgZ3JlZW4gbG9ja1xuICBwcml2YXRlIGxhdW5jaEFuZ2xlRGVnID0gNTg7XG4gIHByaXZhdGUgd2FzRXNjYXBlTG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldmlldzogVHJhamVjdG9yeVByZXZpZXc7XG4gIHByaXZhdGUgcHJvYmU6IFByb2JlU3RhdGU7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZXNjYXBlRmxhc2ggPSAwO1xuXG4gIHByaXZhdGUgaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdQb2ludGVyOiBQb2ludDJEIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwID0gaW5hY3RpdmUsIDEuLjMgPSBhY3RpdmUgb25ib2FyZGluZyBzdGVwc1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ0NvbmNlcHRRdWV1ZTogc3RyaW5nW10gPSBbXTtcblxuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMubWV0cmljcyA9IGNvbXB1dGVGdW5uZWxNZXRyaWNzKHRoaXMuY3VycmVudFdvcmxkLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgZmFsc2UpO1xuICAgIHRoaXMucHJldmlldyA9IGNvbXB1dGVUcmFqZWN0b3J5UHJldmlldyhcbiAgICAgIHRoaXMuY3VycmVudFdvcmxkLFxuICAgICAgdGhpcy5tZXRyaWNzLFxuICAgICAgdGhpcy5sYXVuY2hWZWxvY2l0eUttUyxcbiAgICAgIHRoaXMubGF1bmNoQW5nbGVEZWcsXG4gICAgKTtcbiAgICB0aGlzLnByb2JlID0gdGhpcy5jcmVhdGVSZWFkeVByb2JlKCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IExhYlVJKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKCksXG4gICAgICBvblNlbGVjdFdvcmxkOiAoaWQpID0+IHRoaXMuc2VsZWN0V29ybGQoaWQsIHRydWUpLFxuICAgICAgb25Db21wYXJlV29ybGQ6IChpZCkgPT4gdGhpcy5zZXRDb21wYXJlV29ybGQoaWQpLFxuICAgICAgb25WZWxvY2l0eUNoYW5nZTogKHYpID0+IHRoaXMuc2V0TGF1bmNoUGFyYW1zKHYsIHRoaXMubGF1bmNoQW5nbGVEZWcpLFxuICAgICAgb25BbmdsZUNoYW5nZTogKGEpID0+IHRoaXMuc2V0TGF1bmNoUGFyYW1zKHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsIGEpLFxuICAgICAgb25MYXVuY2g6ICgpID0+IHRoaXMubGF1bmNoUHJvYmUoKSxcbiAgICAgIG9uTmV4dFdvcmxkOiAoKSA9PiB0aGlzLnNlbGVjdE5leHRXb3JsZCgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKSxcbiAgICAgIG9uUmVwbGF5VHV0b3JpYWw6ICgpID0+IHRoaXMuc3RhcnRUdXRvcmlhbCgpLFxuICAgICAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdGhpcy5vbkNvbmNlcHREaXNtaXNzZWQoKSxcbiAgICAgIG9uVWlDbGljazogKCkgPT4gdGhpcy5wbGF5U2Z4KCdjbGljaycpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93R2FtZSgpO1xuICAgIHRoaXMucHJlbG9hZEFzc2V0c0FuZFNhdmUoKTtcblxuICAgIHRoaXMubGFzdFJhZk1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChub3cpID0+IHRoaXMubG9vcChub3cpKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZEFzc2V0c0FuZFNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gV2FpdCBmb3Igb2ZmbGluZSBmb250cyBzbyBjYW52YXMgdGVsZW1ldHJ5IHVzZXMgU3BhY2UgTW9ubyBjbGVhbmx5XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgLy8gTG9hZCBhdWRpbyB0cmFja3MgKGRlY29kZWQgbGF6aWx5IGFmdGVyIGZpcnN0IHVzZXIgZ2VzdHVyZSB1bmxvY2spXG4gICAgdGhpcy5hdWRpb1xuICAgICAgLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vc3BhY2VfYW1iaWVudC5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfbG9jay53YXYnLFxuICAgICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICAgICAgICBlc2NhcGU6ICdhc3NldHMvYXVkaW8vc2Z4X2VzY2FwZS53YXYnLFxuICAgICAgICBjYXB0dXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXB0dXJlLndhdicsXG4gICAgICAgIHN3aXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfc3dpdGNoLndhdicsXG4gICAgICB9KVxuICAgICAgLmNhdGNoKCgpID0+IHt9KTtcblxuICAgIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBwcm9ncmVzcyBkZWZlbnNpdmVseVxuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIHRvdGFsU2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQudG90YWxTY29yZSkgPyBOdW1iZXIobG9hZGVkLnRvdGFsU2NvcmUpIDogMCxcbiAgICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuaGlnaFNjb3JlKSA/IE51bWJlcihsb2FkZWQuaGlnaFNjb3JlKSA6IDAsXG4gICAgICAgICAgY29tcGxldGVkVHV0b3JpYWw6IEJvb2xlYW4obG9hZGVkLmNvbXBsZXRlZFR1dG9yaWFsKSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0cykgPyBbLi4ubG9hZGVkLnNlZW5Db25jZXB0c10gOiBbXSxcbiAgICAgICAgICB3b3JsZFByb2dyZXNzOlxuICAgICAgICAgICAgbG9hZGVkLndvcmxkUHJvZ3Jlc3MgJiYgdHlwZW9mIGxvYWRlZC53b3JsZFByb2dyZXNzID09PSAnb2JqZWN0J1xuICAgICAgICAgICAgICA/IHsgLi4ubG9hZGVkLndvcmxkUHJvZ3Jlc3MgfVxuICAgICAgICAgICAgICA6IHt9LFxuICAgICAgICAgIHNlbGVjdGVkV29ybGRJZDpcbiAgICAgICAgICAgIHR5cGVvZiBsb2FkZWQuc2VsZWN0ZWRXb3JsZElkID09PSAnc3RyaW5nJyAmJlxuICAgICAgICAgICAgV09STERTLnNvbWUoKHcpID0+IHcuaWQgPT09IGxvYWRlZC5zZWxlY3RlZFdvcmxkSWQpXG4gICAgICAgICAgICAgID8gbG9hZGVkLnNlbGVjdGVkV29ybGRJZFxuICAgICAgICAgICAgICA6IERFRkFVTFRfU0FWRS5zZWxlY3RlZFdvcmxkSWQsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnVwZGF0ZVNjb3JlKHRoaXMuc2F2ZS50b3RhbFNjb3JlKTtcbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVCdXR0b24odGhpcy5hdWRpby5pc011dGVkKCkpO1xuXG4gICAgLy8gT24gdGl0bGUgc2NyZWVuLCBzaG93Y2FzZSBTYXR1cm4ncyBpY29uaWMgZnVubmVsIGJlaGluZCB0aGUgdGl0bGUgb3ZlcmxheVxuICAgIHRoaXMuY3VycmVudFdvcmxkID0gZ2V0V29ybGRCeUlkKCdzYXR1cm4nKTtcbiAgICB0aGlzLmxhdW5jaFZlbG9jaXR5S21TID0gdGhpcy5jdXJyZW50V29ybGQuZXNjYXBlVmVsb2NpdHlLbVMgKiAxLjA1O1xuICAgIHRoaXMucmVjb21wdXRlR2VvbWV0cnkoKTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiB0aGlzLnNhdmUsXG4gICAgICAgIGhpZ2hfc2NvcmU6IHRoaXMuc2F2ZS5oaWdoU2NvcmUsXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICApO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0F1ZGlvT25jZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpb1N0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvU3RhcnRlZCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA5MDAgfSk7XG4gICAgdGhpcy51aS51cGRhdGVNdXRlQnV0dG9uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZywgcmF0ZSA9IDEpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW9TdGFydGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyByYXRlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9PbmNlKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcblxuICAgIC8vIFN0YXJ0IG9uIENvbWV0IDY3UCBmb3IgbmV3IHBsYXllcnMgKG9yIGxhc3Qgc2VsZWN0ZWQgd29ybGQgZm9yIHJldHVybmluZyBwbGF5ZXJzKVxuICAgIGNvbnN0IHN0YXJ0SWQgPSB0aGlzLnNhdmUuY29tcGxldGVkVHV0b3JpYWwgPyB0aGlzLnNhdmUuc2VsZWN0ZWRXb3JsZElkIDogJ2NvbWV0NjdwJztcbiAgICB0aGlzLnNlbGVjdFdvcmxkKHN0YXJ0SWQsIGZhbHNlKTtcblxuICAgIGlmICghdGhpcy5zYXZlLmNvbXBsZXRlZFR1dG9yaWFsKSB7XG4gICAgICB0aGlzLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwoMSk7XG4gICAgLy8gU3RhcnQgc2xpZ2h0bHkgYmVsb3cgZXNjYXBlIHZlbG9jaXR5IHNvIHRoZSBwbGF5ZXIgYWN0aXZlbHkgZXhwZXJpZW5jZXMgdHVybmluZyB0aGUgYXJjIGdyZWVuXG4gICAgdGhpcy5zZXRMYXVuY2hQYXJhbXModGhpcy5jdXJyZW50V29ybGQuZXNjYXBlVmVsb2NpdHlLbVMgKiAwLjY1LCA1OCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnNhdmUuY29tcGxldGVkVHV0b3JpYWwgPSB0cnVlO1xuICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwoMCk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVSZWFkeVByb2JlKCk6IFByb2JlU3RhdGUge1xuICAgIGNvbnN0IG9yaWdpbiA9IGdldExhdW5jaE9yaWdpbih0aGlzLm1ldHJpY3MpO1xuICAgIHJldHVybiB7XG4gICAgICBwaGFzZTogJ3JlYWR5JyxcbiAgICAgIHg6IG9yaWdpbi54LFxuICAgICAgeTogb3JpZ2luLnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGVSYWQ6IC0odGhpcy5sYXVuY2hBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBzcGVlZE5vcm06IDAsXG4gICAgICB0cmFpbDogW10sXG4gICAgICBsYXVuY2hWZWxvY2l0eUttUzogdGhpcy5sYXVuY2hWZWxvY2l0eUttUyxcbiAgICAgIGxhdW5jaEFuZ2xlRGVnOiB0aGlzLmxhdW5jaEFuZ2xlRGVnLFxuICAgICAgd2lsbEVzY2FwZTogdGhpcy5wcmV2aWV3LndpbGxFc2NhcGUsXG4gICAgICBlZmZpY2llbmN5OiB0aGlzLnByZXZpZXcuZWZmaWNpZW5jeSxcbiAgICAgIGFzY2VudFBhdGg6IFtdLFxuICAgICAgc2xpZGVCYWNrUGF0aDogW10sXG4gICAgICBhcGV4UG9pbnQ6IG9yaWdpbixcbiAgICAgIHJlc3VsdFRpbWVyOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0V29ybGQod29ybGRJZDogc3RyaW5nLCBwbGF5QXVkaW8gPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgd29ybGQgPSBnZXRXb3JsZEJ5SWQod29ybGRJZCk7XG4gICAgdGhpcy5jdXJyZW50V29ybGQgPSB3b3JsZDtcbiAgICB0aGlzLnNhdmUuc2VsZWN0ZWRXb3JsZElkID0gd29ybGQuaWQ7XG4gICAgaWYgKHBsYXlBdWRpbykgdGhpcy5wbGF5U2Z4KCdzd2l0Y2gnKTtcblxuICAgIC8vIENsZWFyIGNvbXBhcmUgaWYgY29tcGFyaW5nIGFnYWluc3Qgc2VsZlxuICAgIGlmICh0aGlzLmNvbXBhcmVXb3JsZD8uaWQgPT09IHdvcmxkLmlkKSB7XG4gICAgICB0aGlzLmNvbXBhcmVXb3JsZCA9IG51bGw7XG4gICAgICB0aGlzLmNvbXBhcmVNZXRyaWNzID0gbnVsbDtcbiAgICAgIHRoaXMudWkudXBkYXRlQ29tcGFyZVN0YXRlKG51bGwpO1xuICAgIH1cblxuICAgIC8vIERlZmF1bHQgdmVsb2NpdHkgdG8gfjY4JSBvZiBlc2NhcGUgdmVsb2NpdHkgc28gcGxheWVyIGFjdGl2ZWx5IGRpYWxzIGludG8gZ3JlZW4gbG9ja1xuICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMgPSBOdW1iZXIoKHdvcmxkLmVzY2FwZVZlbG9jaXR5S21TICogMC42OCkudG9GaXhlZCg1KSk7XG4gICAgdGhpcy53YXNFc2NhcGVMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVpLmhpZGVSZXN1bHQoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucmVjb21wdXRlR2VvbWV0cnkoKTtcbiAgICB0aGlzLnByb2JlID0gdGhpcy5jcmVhdGVSZWFkeVByb2JlKCk7XG5cbiAgICB0aGlzLnVpLnVwZGF0ZVdvcmxkKFxuICAgICAgd29ybGQsXG4gICAgICB0aGlzLmxhdW5jaFZlbG9jaXR5S21TLFxuICAgICAgdGhpcy5sYXVuY2hBbmdsZURlZyxcbiAgICAgIHRoaXMuc2F2ZS53b3JsZFByb2dyZXNzLFxuICAgICk7XG4gICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkodGhpcy5sYXVuY2hWZWxvY2l0eUttUywgdGhpcy5sYXVuY2hBbmdsZURlZywgdGhpcy5wcmV2aWV3LCB0cnVlKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciB3b3JsZC1zcGVjaWZpYyBlZHVjYXRpb25hbCBjb25jZXB0IGNhcmQgb24gZmlyc3QgdmlzaXRcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB3b3JsZC5jb25jZXB0VHJpZ2dlcikge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KHdvcmxkLmNvbmNlcHRUcmlnZ2VyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE5leHRXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBXT1JMRFMuZmluZEluZGV4KCh3KSA9PiB3LmlkID09PSB0aGlzLmN1cnJlbnRXb3JsZC5pZCk7XG4gICAgY29uc3QgbmV4dElkeCA9IChpZHggKyAxKSAlIFdPUkxEUy5sZW5ndGg7XG4gICAgdGhpcy5zZWxlY3RXb3JsZChXT1JMRFNbbmV4dElkeF0uaWQsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRDb21wYXJlV29ybGQod29ybGRJZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghd29ybGRJZCB8fCB3b3JsZElkID09PSB0aGlzLmN1cnJlbnRXb3JsZC5pZCkge1xuICAgICAgdGhpcy5jb21wYXJlV29ybGQgPSBudWxsO1xuICAgICAgdGhpcy5jb21wYXJlTWV0cmljcyA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29tcGFyZVdvcmxkID0gZ2V0V29ybGRCeUlkKHdvcmxkSWQpO1xuICAgICAgdGhpcy5jb21wYXJlTWV0cmljcyA9IGNvbXB1dGVGdW5uZWxNZXRyaWNzKFxuICAgICAgICB0aGlzLmNvbXBhcmVXb3JsZCxcbiAgICAgICAgdGhpcy53aWR0aCxcbiAgICAgICAgdGhpcy5oZWlnaHQsXG4gICAgICAgIHRoaXMuaXNDb21wYWN0LFxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnZGVuc2l0eV92c19tYXNzJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMudWkudXBkYXRlQ29tcGFyZVN0YXRlKHRoaXMuY29tcGFyZVdvcmxkPy5pZCA/PyBudWxsKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMYXVuY2hQYXJhbXModmVsb2NpdHlLbVM6IG51bWJlciwgYW5nbGVEZWc/OiBudW1iZXIsIHBsYXlMb2NrU2Z4ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IG1pblYgPSB0aGlzLmN1cnJlbnRXb3JsZC5tYXhTbGlkZXJLbVMgKiAwLjA0O1xuICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMgPSBNYXRoLm1heChtaW5WLCBNYXRoLm1pbih0aGlzLmN1cnJlbnRXb3JsZC5tYXhTbGlkZXJLbVMsIHZlbG9jaXR5S21TKSk7XG4gICAgaWYgKGFuZ2xlRGVnICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMubGF1bmNoQW5nbGVEZWcgPSBNYXRoLm1heCgyNSwgTWF0aC5taW4oODUsIGFuZ2xlRGVnKSk7XG4gICAgfVxuXG4gICAgLy8gSWYgcHJvYmUgYWxyZWFkeSBmaW5pc2hlZCBhIHByZXZpb3VzIHJ1biwgcmVzZXQgaXQgY2xlYW5seSB0byBsYXVuY2ggcGFkXG4gICAgaWYgKHRoaXMucHJvYmUucGhhc2UgPT09ICdlc2NhcGVkJyB8fCB0aGlzLnByb2JlLnBoYXNlID09PSAnY2FwdHVyZWQnKSB7XG4gICAgICB0aGlzLnByb2JlID0gdGhpcy5jcmVhdGVSZWFkeVByb2JlKCk7XG4gICAgICB0aGlzLnVpLmhpZGVSZXN1bHQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZpZXcgPSBjb21wdXRlVHJhamVjdG9yeVByZXZpZXcoXG4gICAgICB0aGlzLmN1cnJlbnRXb3JsZCxcbiAgICAgIHRoaXMubWV0cmljcyxcbiAgICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICB0aGlzLmxhdW5jaEFuZ2xlRGVnLFxuICAgICk7XG5cbiAgICBpZiAodGhpcy5wcm9iZS5waGFzZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgdGhpcy5wcm9iZS5sYXVuY2hWZWxvY2l0eUttUyA9IHRoaXMubGF1bmNoVmVsb2NpdHlLbVM7XG4gICAgICB0aGlzLnByb2JlLmxhdW5jaEFuZ2xlRGVnID0gdGhpcy5sYXVuY2hBbmdsZURlZztcbiAgICAgIHRoaXMucHJvYmUud2lsbEVzY2FwZSA9IHRoaXMucHJldmlldy53aWxsRXNjYXBlO1xuICAgICAgdGhpcy5wcm9iZS5lZmZpY2llbmN5ID0gdGhpcy5wcmV2aWV3LmVmZmljaWVuY3k7XG4gICAgfVxuXG4gICAgLy8gUGxheSBjcmlzcCBoYXJtb25pYyBsb2NrLWluIGNoaW1lIHdoZW4gY3Jvc3NpbmcgZnJvbSBzdWItZXNjYXBlIC0+IGdsb3dpbmcgZ3JlZW4hXG4gICAgaWYgKHBsYXlMb2NrU2Z4ICYmIHRoaXMucHJldmlldy53aWxsRXNjYXBlICYmICF0aGlzLndhc0VzY2FwZUxvY2tlZCkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdsb2NrJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKDIpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLndhc0VzY2FwZUxvY2tlZCA9IHRoaXMucHJldmlldy53aWxsRXNjYXBlO1xuXG4gICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkoXG4gICAgICB0aGlzLmxhdW5jaFZlbG9jaXR5S21TLFxuICAgICAgdGhpcy5sYXVuY2hBbmdsZURlZyxcbiAgICAgIHRoaXMucHJldmlldyxcbiAgICAgIHRoaXMucHJvYmUucGhhc2UgPT09ICdyZWFkeScsXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hQcm9iZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnByb2JlLnBoYXNlID09PSAnYXNjZW5kaW5nJyB8fCB0aGlzLnByb2JlLnBoYXNlID09PSAnc2xpZGluZ19iYWNrJykgcmV0dXJuO1xuXG4gICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICB0aGlzLnVpLmhpZGVSZXN1bHQoKTtcbiAgICB0aGlzLnBsYXlTZngoJ2xhdW5jaCcpO1xuXG4gICAgLy8gUmUtc3luYyBwcmV2aWV3IGJlZm9yZSBsYXVuY2hcbiAgICB0aGlzLnByZXZpZXcgPSBjb21wdXRlVHJhamVjdG9yeVByZXZpZXcoXG4gICAgICB0aGlzLmN1cnJlbnRXb3JsZCxcbiAgICAgIHRoaXMubWV0cmljcyxcbiAgICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICB0aGlzLmxhdW5jaEFuZ2xlRGVnLFxuICAgICk7XG5cbiAgICBjb25zdCBvcmlnaW4gPSBnZXRMYXVuY2hPcmlnaW4odGhpcy5tZXRyaWNzKTtcbiAgICB0aGlzLnByb2JlID0ge1xuICAgICAgcGhhc2U6ICdhc2NlbmRpbmcnLFxuICAgICAgeDogb3JpZ2luLngsXG4gICAgICB5OiBvcmlnaW4ueSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBhbmdsZVJhZDogLSh0aGlzLmxhdW5jaEFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODAsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHNwZWVkTm9ybTogMSxcbiAgICAgIHRyYWlsOiBbeyB4OiBvcmlnaW4ueCwgeTogb3JpZ2luLnkgfV0sXG4gICAgICBsYXVuY2hWZWxvY2l0eUttUzogdGhpcy5sYXVuY2hWZWxvY2l0eUttUyxcbiAgICAgIGxhdW5jaEFuZ2xlRGVnOiB0aGlzLmxhdW5jaEFuZ2xlRGVnLFxuICAgICAgd2lsbEVzY2FwZTogdGhpcy5wcmV2aWV3LndpbGxFc2NhcGUsXG4gICAgICBlZmZpY2llbmN5OiB0aGlzLnByZXZpZXcuZWZmaWNpZW5jeSxcbiAgICAgIGFzY2VudFBhdGg6IFsuLi50aGlzLnByZXZpZXcuYXNjZW50UG9pbnRzXSxcbiAgICAgIHNsaWRlQmFja1BhdGg6IFsuLi50aGlzLnByZXZpZXcuc2xpZGVCYWNrUG9pbnRzXSxcbiAgICAgIGFwZXhQb2ludDogeyAuLi50aGlzLnByZXZpZXcuYXBleFBvaW50IH0sXG4gICAgICByZXN1bHRUaW1lcjogMCxcbiAgICB9O1xuXG4gICAgLy8gTGF1bmNoIGlnbml0aW9uIGJ1cnN0IHBhcnRpY2xlc1xuICAgIHRoaXMuc3Bhd25CdXJzdChvcmlnaW4ueCwgb3JpZ2luLnksIHRoaXMucHJldmlldy53aWxsRXNjYXBlID8gJyMyZGZmOWEnIDogJyNmZjlmNDMnLCAxNik7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxNSk7XG4gICAgfVxuXG4gICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkodGhpcy5sYXVuY2hWZWxvY2l0eUttUywgdGhpcy5sYXVuY2hBbmdsZURlZywgdGhpcy5wcmV2aWV3LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIG9uRmxpZ2h0Q29tcGxldGUoZXNjYXBlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlTGF1bmNoKHRoaXMuY3VycmVudFdvcmxkLCB0aGlzLnByb2JlLmxhdW5jaFZlbG9jaXR5S21TKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3NbdGhpcy5jdXJyZW50V29ybGQuaWRdID8/IHtcbiAgICAgIGVzY2FwZWQ6IGZhbHNlLFxuICAgICAgYmVzdEVmZmljaWVuY3k6IDAsXG4gICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICBhdHRlbXB0czogMCxcbiAgICB9O1xuXG4gICAgcHJldi5hdHRlbXB0cyArPSAxO1xuICAgIGlmIChlc2NhcGVkKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2VzY2FwZScpO1xuICAgICAgdGhpcy5lc2NhcGVGbGFzaCA9IDEuMDtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgJyMyZGZmOWEnLCAyOCk7XG5cbiAgICAgIGNvbnN0IHNjb3JlR2FpbiA9IE1hdGgubWF4KDAsIHJlc3VsdC50b3RhbFBvaW50cyAtIHByZXYuYmVzdFNjb3JlKTtcbiAgICAgIHByZXYuZXNjYXBlZCA9IHRydWU7XG4gICAgICBwcmV2LmJlc3RFZmZpY2llbmN5ID0gTWF0aC5tYXgocHJldi5iZXN0RWZmaWNpZW5jeSwgcmVzdWx0LmVmZmljaWVuY3kpO1xuICAgICAgcHJldi5iZXN0U2NvcmUgPSBNYXRoLm1heChwcmV2LmJlc3RTY29yZSwgcmVzdWx0LnRvdGFsUG9pbnRzKTtcbiAgICAgIHRoaXMuc2F2ZS50b3RhbFNjb3JlICs9IHNjb3JlR2FpbjtcbiAgICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNhdmUudG90YWxTY29yZSk7XG5cbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwoMyk7XG4gICAgICB9XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2VzY2FwZV92ZWxvY2l0eScpO1xuICAgICAgaWYgKHJlc3VsdC5lZmZpY2llbmN5Qm9udXMgPiAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnZnVlbF9lZmZpY2llbmN5Jyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2FwdHVyZScpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55LCAnI2ZmNWU1NycsIDE0KTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnZ3Jhdml0eV9jYXB0dXJlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3NbdGhpcy5jdXJyZW50V29ybGQuaWRdID0gcHJldjtcbiAgICB0aGlzLnVpLnVwZGF0ZVNjb3JlKHRoaXMuc2F2ZS50b3RhbFNjb3JlKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVdvcmxkU2VsZWN0b3JTdGF0ZXModGhpcy5jdXJyZW50V29ybGQuaWQsIHRoaXMuc2F2ZS53b3JsZFByb2dyZXNzKTtcbiAgICB0aGlzLnVpLnNob3dSZXN1bHQocmVzdWx0KTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeSh0aGlzLmxhdW5jaFZlbG9jaXR5S21TLCB0aGlzLmxhdW5jaEFuZ2xlRGVnLCB0aGlzLnByZXZpZXcsIHRydWUpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRJZk5ldyhjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBpZiAoIUNPTkNFUFRfQ0FSRFNbY29uY2VwdElkXSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9PT0gY29uY2VwdElkIHx8IHRoaXMucGVuZGluZ0NvbmNlcHRRdWV1ZS5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUucHVzaChjb25jZXB0SWQpO1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgIHRoaXMuc2hvd05leHRRdWV1ZWRDb25jZXB0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93TmV4dFF1ZXVlZENvbmNlcHQoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dElkID0gdGhpcy5wZW5kaW5nQ29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0SWQpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tuZXh0SWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbmV4dElkO1xuICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChuZXh0SWQpO1xuICAgIHRoaXMudWkuc2hvd0NvbmNlcHRDYXJkKGNhcmQpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Db25jZXB0RGlzbWlzc2VkKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICBpZiAodGhpcy5wZW5kaW5nQ29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2hvd05leHRRdWV1ZWRDb25jZXB0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAzNSArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVHZW9tZXRyeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1ldHJpY3MgPSBjb21wdXRlRnVubmVsTWV0cmljcyhcbiAgICAgIHRoaXMuY3VycmVudFdvcmxkLFxuICAgICAgdGhpcy53aWR0aCxcbiAgICAgIHRoaXMuaGVpZ2h0LFxuICAgICAgdGhpcy5pc0NvbXBhY3QsXG4gICAgKTtcbiAgICB0aGlzLmNvbXBhcmVNZXRyaWNzID0gdGhpcy5jb21wYXJlV29ybGRcbiAgICAgID8gY29tcHV0ZUZ1bm5lbE1ldHJpY3ModGhpcy5jb21wYXJlV29ybGQsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCB0aGlzLmlzQ29tcGFjdClcbiAgICAgIDogbnVsbDtcbiAgICB0aGlzLnByZXZpZXcgPSBjb21wdXRlVHJhamVjdG9yeVByZXZpZXcoXG4gICAgICB0aGlzLmN1cnJlbnRXb3JsZCxcbiAgICAgIHRoaXMubWV0cmljcyxcbiAgICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICB0aGlzLmxhdW5jaEFuZ2xlRGVnLFxuICAgICk7XG4gICAgaWYgKHRoaXMucHJvYmUgJiYgdGhpcy5wcm9iZS5waGFzZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgY29uc3Qgb3JpZ2luID0gZ2V0TGF1bmNoT3JpZ2luKHRoaXMubWV0cmljcyk7XG4gICAgICB0aGlzLnByb2JlLnggPSBvcmlnaW4ueDtcbiAgICAgIHRoaXMucHJvYmUueSA9IG9yaWdpbi55O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmlzQ29tcGFjdCA9IHRoaXMud2lkdGggPCA3NjAgfHwgdGhpcy5oZWlnaHQgPCA1MjA7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIHRoaXMucmVjb21wdXRlR2VvbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG5cbiAgICAvLyBEaXJlY3QgY2FudmFzIGRyYWctdG8tYWltIChtb3VzZSArIHRvdWNoKVxuICAgIGNvbnN0IHVwZGF0ZUFpbUZyb21Qb2ludGVyID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzQW55TW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnByb2JlLnBoYXNlID09PSAnYXNjZW5kaW5nJyB8fCB0aGlzLnByb2JlLnBoYXNlID09PSAnc2xpZGluZ19iYWNrJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBvcmlnaW4gPSBnZXRMYXVuY2hPcmlnaW4odGhpcy5tZXRyaWNzKTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5tYXgoMTIsIGNsaWVudFggLSBvcmlnaW4ueCk7XG4gICAgICBjb25zdCBkeSA9IE1hdGgubWF4KDEyLCBvcmlnaW4ueSAtIGNsaWVudFkpO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IGFuZ2xlRGVnID0gTWF0aC5tYXgoMjUsIE1hdGgubWluKDg1LCAoTWF0aC5hdGFuMihkeSwgZHgpICogMTgwKSAvIE1hdGguUEkpKTtcblxuICAgICAgLy8gTWFwIGRyYWcgZGlzdGFuY2UgWzI0cHggLi4gMjQwcHhdIHRvIHZlbG9jaXR5IHJhbmdlXG4gICAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMC4wNSwgTWF0aC5taW4oMSwgKGRpc3QgLSAxNikgLyBNYXRoLm1pbigyNDAsIHRoaXMud2lkdGggKiAwLjM0KSkpO1xuICAgICAgY29uc3QgdmVsID0gbm9ybSAqIHRoaXMuY3VycmVudFdvcmxkLm1heFNsaWRlckttUztcbiAgICAgIHRoaXMuZHJhZ1BvaW50ZXIgPSB7IHg6IGNsaWVudFgsIHk6IGNsaWVudFkgfTtcbiAgICAgIHRoaXMuc2V0TGF1bmNoUGFyYW1zKHZlbCwgYW5nbGVEZWcpO1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc0FueU1vZGFsT3BlbigpKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSB0cnVlO1xuICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgdXBkYXRlQWltRnJvbVBvaW50ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdBaW0pIHJldHVybjtcbiAgICAgIHVwZGF0ZUFpbUZyb21Qb2ludGVyKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1BvaW50ZXIgPSBudWxsO1xuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAodGhpcy51aS5pc0FueU1vZGFsT3BlbigpKSB7XG4gICAgICAgICAgdGhpcy51aS5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgICAgIHRoaXMub25Db25jZXB0RGlzbWlzc2VkKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy51aS5pc0FueU1vZGFsT3BlbigpKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudWkuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgICAgICB0aGlzLm9uQ29uY2VwdERpc21pc3NlZCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3RlcFYgPSB0aGlzLmN1cnJlbnRXb3JsZC5tYXhTbGlkZXJLbVMgKiAwLjAzO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRMYXVuY2hQYXJhbXModGhpcy5sYXVuY2hWZWxvY2l0eUttUyArIHN0ZXBWKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBlLmNvZGUgPT09ICdLZXlTJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2V0TGF1bmNoUGFyYW1zKHRoaXMubGF1bmNoVmVsb2NpdHlLbVMgLSBzdGVwVik7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldExhdW5jaFBhcmFtcyh0aGlzLmxhdW5jaFZlbG9jaXR5S21TLCB0aGlzLmxhdW5jaEFuZ2xlRGVnICsgMik7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRMYXVuY2hQYXJhbXModGhpcy5sYXVuY2hWZWxvY2l0eUttUywgdGhpcy5sYXVuY2hBbmdsZURlZyAtIDIpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5sYXVuY2hQcm9iZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlFJykge1xuICAgICAgICB0aGlzLnNlbGVjdE5leHRXb3JsZCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlRJykge1xuICAgICAgICBjb25zdCBpZHggPSBXT1JMRFMuZmluZEluZGV4KCh3KSA9PiB3LmlkID09PSB0aGlzLmN1cnJlbnRXb3JsZC5pZCk7XG4gICAgICAgIGNvbnN0IHByZXZJZHggPSAoaWR4IC0gMSArIFdPUkxEUy5sZW5ndGgpICUgV09STERTLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zZWxlY3RXb3JsZChXT1JMRFNbcHJldklkeF0uaWQsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc0FueU1vZGFsT3BlbigpKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZGVhZHpvbmUgPSAwLjI7XG4gICAgY29uc3QgYXhpc1kgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IGRlYWR6b25lID8gLShwYWQuYXhlc1sxXSA/PyAwKSA6IDA7XG4gICAgY29uc3QgYXhpc1ggPSBNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IGRlYWR6b25lID8gcGFkLmF4ZXNbMF0gPz8gMCA6IDA7XG5cbiAgICBpZiAoYXhpc1kgIT09IDAgfHwgYXhpc1ggIT09IDApIHtcbiAgICAgIGNvbnN0IGR2ID0gYXhpc1kgKiB0aGlzLmN1cnJlbnRXb3JsZC5tYXhTbGlkZXJLbVMgKiAwLjY1ICogZHQ7XG4gICAgICBjb25zdCBkYSA9IC1heGlzWCAqIDQ1ICogZHQ7XG4gICAgICB0aGlzLnNldExhdW5jaFBhcmFtcyh0aGlzLmxhdW5jaFZlbG9jaXR5S21TICsgZHYsIHRoaXMubGF1bmNoQW5nbGVEZWcgKyBkYSk7XG4gICAgfVxuXG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPD0gMCkge1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMubGF1bmNoUHJvYmUoKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnNlbGVjdE5leHRXb3JsZCgpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IFdPUkxEUy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHRoaXMuY3VycmVudFdvcmxkLmlkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RXb3JsZChXT1JMRFNbKGlkeCAtIDEgKyBXT1JMRFMubGVuZ3RoKSAlIFdPUkxEUy5sZW5ndGhdLmlkLCB0cnVlKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG4gICAgdGhpcy5lc2NhcGVGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuZXNjYXBlRmxhc2ggLSBjbGFtcGVkRHQgKiAxLjkpO1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChjbGFtcGVkRHQpO1xuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnggKj0gMC45NjtcbiAgICAgIHAudnkgKj0gMC45NjtcbiAgICAgIHAubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwcm9iZSBmbGlnaHRcbiAgICBpZiAodGhpcy5wcm9iZS5waGFzZSA9PT0gJ2FzY2VuZGluZycpIHtcbiAgICAgIGNvbnN0IGR1cmF0aW9uID0gdGhpcy5wcm9iZS53aWxsRXNjYXBlID8gMS4xNSA6IDAuODU7XG4gICAgICB0aGlzLnByb2JlLnByb2dyZXNzICs9IGNsYW1wZWREdCAvIGR1cmF0aW9uO1xuXG4gICAgICAvLyBFYXNlIG91dCBzbGlnaHRseSBvbiBzdWItZXNjYXBlIGFzY2VudCBzbyBwcm9iZSB2aXNpYmx5IHNsb3dzIGRvd24gYXQgYXBleFxuICAgICAgY29uc3QgdFNhbXBsZSA9IHRoaXMucHJvYmUud2lsbEVzY2FwZVxuICAgICAgICA/IE1hdGgubWluKDEsIHRoaXMucHJvYmUucHJvZ3Jlc3MpXG4gICAgICAgIDogMSAtIE1hdGgucG93KDEgLSBNYXRoLm1pbigxLCB0aGlzLnByb2JlLnByb2dyZXNzKSwgMS44NSk7XG5cbiAgICAgIGNvbnN0IHNhbXBsZSA9IHNhbXBsZVBvbHlsaW5lKHRoaXMucHJvYmUuYXNjZW50UGF0aCwgdFNhbXBsZSk7XG4gICAgICB0aGlzLnByb2JlLnggPSBzYW1wbGUueDtcbiAgICAgIHRoaXMucHJvYmUueSA9IHNhbXBsZS55O1xuICAgICAgdGhpcy5wcm9iZS5hbmdsZVJhZCA9IHNhbXBsZS5hbmdsZVJhZDtcbiAgICAgIHRoaXMucHJvYmUudHJhaWwucHVzaCh7IHg6IHNhbXBsZS54LCB5OiBzYW1wbGUueSB9KTtcbiAgICAgIGlmICh0aGlzLnByb2JlLnRyYWlsLmxlbmd0aCA+IDQ0KSB0aGlzLnByb2JlLnRyYWlsLnNoaWZ0KCk7XG5cbiAgICAgIC8vIEVtaXQgdGhydXN0ZXIgZXhoYXVzdCBwYXJ0aWNsZXNcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC43NSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBzYW1wbGUueCAtIE1hdGguY29zKHNhbXBsZS5hbmdsZVJhZCkgKiA4LFxuICAgICAgICAgIHk6IHNhbXBsZS55IC0gTWF0aC5zaW4oc2FtcGxlLmFuZ2xlUmFkKSAqIDgsXG4gICAgICAgICAgdng6IC1NYXRoLmNvcyhzYW1wbGUuYW5nbGVSYWQpICogNTUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgICB2eTogLU1hdGguc2luKHNhbXBsZS5hbmdsZVJhZCkgKiA1NSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICAgIGxpZmU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICAgICAgc2l6ZTogMi4yLFxuICAgICAgICAgIGNvbG9yOiB0aGlzLnByb2JlLndpbGxFc2NhcGUgPyAnIzJkZmY5YScgOiAnI2ZmOWY0MycsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wcm9iZS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIGlmICh0aGlzLnByb2JlLndpbGxFc2NhcGUpIHtcbiAgICAgICAgICB0aGlzLnByb2JlLnBoYXNlID0gJ2VzY2FwZWQnO1xuICAgICAgICAgIHRoaXMub25GbGlnaHRDb21wbGV0ZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBUcmFuc2l0aW9uIHNtb290aGx5IGludG8gc2xpZGluZyBiYWNrIGRvd24gdGhlIGZ1bm5lbCB0byBjZW50ZXIhXG4gICAgICAgICAgdGhpcy5wcm9iZS5waGFzZSA9ICdzbGlkaW5nX2JhY2snO1xuICAgICAgICAgIHRoaXMucHJvYmUucHJvZ3Jlc3MgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnByb2JlLnBoYXNlID09PSAnc2xpZGluZ19iYWNrJykge1xuICAgICAgY29uc3Qgc2xpZGVEdXJhdGlvbiA9IDAuOTtcbiAgICAgIHRoaXMucHJvYmUucHJvZ3Jlc3MgKz0gY2xhbXBlZER0IC8gc2xpZGVEdXJhdGlvbjtcbiAgICAgIC8vIEFjY2VsZXJhdGUgYmFjayBkb3duIGludG8gdGhlIGdyYXZpdHkgd2VsbCBjZW50ZXJcbiAgICAgIGNvbnN0IHRFYXNlID0gTWF0aC5wb3coTWF0aC5taW4oMSwgdGhpcy5wcm9iZS5wcm9ncmVzcyksIDEuNDUpO1xuICAgICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlUG9seWxpbmUodGhpcy5wcm9iZS5zbGlkZUJhY2tQYXRoLCB0RWFzZSk7XG4gICAgICB0aGlzLnByb2JlLnggPSBzYW1wbGUueDtcbiAgICAgIHRoaXMucHJvYmUueSA9IHNhbXBsZS55O1xuICAgICAgdGhpcy5wcm9iZS5hbmdsZVJhZCA9IHNhbXBsZS5hbmdsZVJhZDtcbiAgICAgIHRoaXMucHJvYmUudHJhaWwucHVzaCh7IHg6IHNhbXBsZS54LCB5OiBzYW1wbGUueSB9KTtcbiAgICAgIGlmICh0aGlzLnByb2JlLnRyYWlsLmxlbmd0aCA+IDQ0KSB0aGlzLnByb2JlLnRyYWlsLnNoaWZ0KCk7XG5cbiAgICAgIGlmICh0aGlzLnByb2JlLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgY29uc3Qgb3JpZ2luID0gZ2V0TGF1bmNoT3JpZ2luKHRoaXMubWV0cmljcyk7XG4gICAgICAgIHRoaXMucHJvYmUueCA9IG9yaWdpbi54O1xuICAgICAgICB0aGlzLnByb2JlLnkgPSBvcmlnaW4ueTtcbiAgICAgICAgdGhpcy5wcm9iZS5waGFzZSA9ICdjYXB0dXJlZCc7XG4gICAgICAgIHRoaXMub25GbGlnaHRDb21wbGV0ZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGlkbGUgYW5pbWF0aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY29uc3Qgb3JpZ2luID0gZ2V0TGF1bmNoT3JpZ2luKHRoaXMubWV0cmljcyk7XG4gICAgICB0aGlzLnByb2JlLnggPSBvcmlnaW4ueDtcbiAgICAgIHRoaXMucHJvYmUueSA9IG9yaWdpbi55O1xuICAgICAgdGhpcy5sYXVuY2hBbmdsZURlZyA9IDU1ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC43KSAqIDg7XG4gICAgICB0aGlzLnByZXZpZXcgPSBjb21wdXRlVHJhamVjdG9yeVByZXZpZXcoXG4gICAgICAgIHRoaXMuY3VycmVudFdvcmxkLFxuICAgICAgICB0aGlzLm1ldHJpY3MsXG4gICAgICAgIHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICAgIHRoaXMubGF1bmNoQW5nbGVEZWcsXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5jdHgsIHtcbiAgICAgIHdpZHRoOiB0aGlzLndpZHRoLFxuICAgICAgaGVpZ2h0OiB0aGlzLmhlaWdodCxcbiAgICAgIGlzQ29tcGFjdDogdGhpcy5pc0NvbXBhY3QsXG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICB3b3JsZDogdGhpcy5jdXJyZW50V29ybGQsXG4gICAgICBtZXRyaWNzOiB0aGlzLm1ldHJpY3MsXG4gICAgICBjb21wYXJlV29ybGQ6IHRoaXMuY29tcGFyZVdvcmxkLFxuICAgICAgY29tcGFyZU1ldHJpY3M6IHRoaXMuY29tcGFyZU1ldHJpY3MsXG4gICAgICBwcmV2aWV3OiB0aGlzLnByZXZpZXcsXG4gICAgICBwcm9iZTogdGhpcy5wcm9iZSxcbiAgICAgIHBhcnRpY2xlczogdGhpcy5wYXJ0aWNsZXMsXG4gICAgICBpc0RyYWdnaW5nQWltOiB0aGlzLmlzRHJhZ2dpbmdBaW0sXG4gICAgICBkcmFnUG9pbnRlcjogdGhpcy5kcmFnUG9pbnRlcixcbiAgICAgIGVzY2FwZUZsYXNoOiB0aGlzLmVzY2FwZUZsYXNoLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWF4KDAsIChub3dNcyAtIHRoaXMubGFzdFJhZk1zKSAvIDEwMDApO1xuICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgbWFzdGVyZWRDb3VudCA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLndvcmxkUHJvZ3Jlc3MpLmZpbHRlcigocCkgPT4gcC5lc2NhcGVkKS5sZW5ndGg7XG4gICAgY29uc3Qgd29ybGRJbmRleCA9IFdPUkxEUy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHRoaXMuY3VycmVudFdvcmxkLmlkKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zYXZlLnRvdGFsU2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2F2ZS5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHdvcmxkSWQ6IHRoaXMuY3VycmVudFdvcmxkLmlkLFxuICAgICAgd29ybGRJbmRleCxcbiAgICAgIHdvcmxkc01hc3RlcmVkOiBtYXN0ZXJlZENvdW50LFxuICAgICAgY29tcGFyZVdvcmxkSWQ6IHRoaXMuY29tcGFyZVdvcmxkPy5pZCA/PyBudWxsLFxuICAgICAgbGF1bmNoVmVsb2NpdHlLbVM6IHRoaXMubGF1bmNoVmVsb2NpdHlLbVMsXG4gICAgICBsYXVuY2hBbmdsZURlZzogdGhpcy5sYXVuY2hBbmdsZURlZyxcbiAgICAgIHdpbGxFc2NhcGU6IHRoaXMucHJldmlldy53aWxsRXNjYXBlLFxuICAgICAgcHJvYmVQaGFzZTogdGhpcy5wcm9iZS5waGFzZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVDb25jZXB0SWQ6IHRoaXMuYWN0aXZlQ29uY2VwdElkLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5wcm9iZS54KSwgeTogTWF0aC5yb3VuZCh0aGlzLnByb2JlLnkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHdvcmxkSWQ6IHRoaXMuY3VycmVudFdvcmxkLmlkLFxuICAgICAgICB3b3JsZEluZGV4OiAwLFxuICAgICAgICB3b3JsZHNNYXN0ZXJlZDogMCxcbiAgICAgICAgY29tcGFyZVdvcmxkSWQ6IG51bGwsXG4gICAgICAgIGxhdW5jaFZlbG9jaXR5S21TOiB0aGlzLmxhdW5jaFZlbG9jaXR5S21TLFxuICAgICAgICBsYXVuY2hBbmdsZURlZzogdGhpcy5sYXVuY2hBbmdsZURlZyxcbiAgICAgICAgd2lsbEVzY2FwZTogdGhpcy5wcmV2aWV3LndpbGxFc2NhcGUsXG4gICAgICAgIHByb2JlUGhhc2U6IHRoaXMucHJvYmUucGhhc2UsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICAgIGFjdGl2ZUNvbmNlcHRJZDogbnVsbCxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0UmFmTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RXb3JsZDogKGlkOiBzdHJpbmcpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RXb3JsZChpZCwgZmFsc2UpO1xuICAgICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2V0TGF1bmNoUGFyYW1zOiAodjogbnVtYmVyLCBhPzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0TGF1bmNoUGFyYW1zKHYsIGEsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaDogKCkgPT4ge1xuICAgICAgICB0aGlzLmxhdW5jaFByb2JlKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc01vZGFsOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudWkuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgICAgdGhpcy5vbkNvbmNlcHREaXNtaXNzZWQoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IEdyYXZpdHlXZWxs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
