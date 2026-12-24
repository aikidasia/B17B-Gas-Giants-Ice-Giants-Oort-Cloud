(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/education.ts
  var CONCEPTS = {
    oort_cloud: {
      id: "oort_cloud",
      tag: "OUTER SHELL \u2022 UP TO 100,000 AU",
      title: "Welcome to the Oort Cloud",
      body: "Far beyond the flat plane of the planets sits a giant spherical bubble of trillions of frozen comet nuclei called the Oort Cloud. It stretches nearly halfway to the nearest star! Out here, iceballs drift slowly in the dark\u2014waiting for a cosmic nudge.",
      vocabTerm: "AU (Astronomical Unit)",
      vocabDef: "The average distance from Earth to the Sun (about 93 million miles). Jupiter is 5.2 AU away, while the Oort Cloud reaches 100,000 AU!"
    },
    gravitational_nudge: {
      id: "gravitational_nudge",
      tag: "ORBITAL DYNAMICS",
      title: "Passing-Star Gravitational Nudge",
      body: "Even a star passing light-years away tugs gently on outer Oort Cloud iceballs. That tug slows an iceball down just enough so it can no longer stay in its wide outer orbit\u2014and the Sun\u2019s gravity pulls it into a dramatic dive toward the inner Solar System.",
      vocabTerm: "Perturbation",
      vocabDef: "A gentle gravitational push or pull from a passing star or planet that changes an object\u2019s orbit."
    },
    frost_line_tails: {
      id: "frost_line_tails",
      tag: "COMET ANATOMY",
      title: "Crossing the Frost Line: Twin Tails!",
      body: "Inside about 3.5 AU, sunlight warms the frozen iceball so its ice turns straight into gas (sublimation), creating a glowing cloud called a coma and TWO distinct tails: a curved golden-white Dust Tail trailing behind its path, and a straight electric-blue Ion Tail blown directly away from the Sun by the solar wind!",
      vocabTerm: "Perihelion & Frost Line",
      vocabDef: "The Frost Line is where sunlight becomes warm enough to vaporize water ice. Perihelion is a comet\u2019s closest swing past the Sun."
    },
    jupiter_slingshot: {
      id: "jupiter_slingshot",
      tag: "PLANETARY GRAVITY",
      title: "Jupiter\u2019s Gravitational Slingshot",
      body: "Jupiter holds more mass than all other planets combined! When a diving comet passes near Jupiter, the giant planet\u2019s gravity acts like a cosmic pinball bumper\u2014either capturing the comet into a shorter orbit or flinging it right out of the Solar System forever.",
      vocabTerm: "Eccentricity (e)",
      vocabDef: "A number describing orbit shape: 0 is a perfect circle, 0.9+ is a stretched oval, and 1.0 or higher means a one-way escape path!"
    },
    solar_flare: {
      id: "solar_flare",
      tag: "SPACE WEATHER",
      title: "Solar Flare Wave Detected!",
      body: 'The Sun occasionally blasts out waves of charged particles called Solar Flares. As the wave sweeps outward, it ripples and buffets glowing blue ion tails\u2014and creates radio static for space observatories. Tap "Shield & Recalibrate" to protect your telemetry!',
      vocabTerm: "Solar Wind",
      vocabDef: "A continuous stream of charged particles flowing outward from the Sun at millions of miles per hour."
    },
    galactic_tide: {
      id: "galactic_tide",
      tag: "MILKY WAY GRAVITY",
      title: "Galactic Tide Pulse",
      body: "Our entire Solar System orbits the center of the Milky Way galaxy. The combined gravity of billions of stars in the galactic disk gently squeezes the outer Oort Cloud\u2014sending multiple ancient iceballs diving inward together like a comet shower!",
      vocabTerm: "Galactic Tide",
      vocabDef: "The subtle stretching and squeezing force from the Milky Way galaxy\u2019s gravity acting on the distant edges of our Solar System."
    }
  };
  var CONCEPT_ORDER = [
    "oort_cloud",
    "gravitational_nudge",
    "frost_line_tails",
    "jupiter_slingshot",
    "solar_flare",
    "galactic_tide"
  ];
  var MISSIONS = [
    { id: "nudge_first", title: "Nudge an outer comet with a Passing Star", points: 100 },
    { id: "twin_tails", title: "Ignite Twin Tails inside the Frost Line", points: 150 },
    { id: "perihelion_swing", title: "Track a comet swinging past Perihelion", points: 150 },
    { id: "jupiter_gravity", title: "Observe a Jupiter Gravity Slingshot", points: 200 },
    { id: "shield_flare", title: "Shield Telemetry during a Solar Flare Wave", points: 200 },
    { id: "galactic_shower", title: "Launch a Comet Shower via Galactic Tide", points: 150 }
  ];
  function getTutorialStepText(step, isTouch) {
    const verb = isTouch ? "Tap" : "Click";
    if (step === 0) {
      return {
        badge: "STEP 1 / 3",
        html: `<strong>Send a Passing Star:</strong> ${verb} anywhere on the glowing outer Oort ring (or tap <strong>\u2605 Passing Star</strong>) to nudge icy comets toward the Sun.`
      };
    }
    if (step === 1) {
      return {
        badge: "STEP 2 / 3",
        html: `<strong>Warp Cosmic Time:</strong> Select <strong>100x</strong> or <strong>1000x</strong> at the bottom right to watch a million-year dive unfold in seconds!`
      };
    }
    if (step === 2) {
      return {
        badge: "STEP 3 / 3",
        html: `<strong>Inspect Twin Tails &amp; Jupiter:</strong> Switch to <strong>Inner Sun &amp; Jupiter</strong> view to see dust &amp; blue ion tails ignite past the Frost Line!`
      };
    }
    return null;
  }

  // src/simulation.ts
  var MU_SUN = 39.4784176;
  var FROST_LINE_AU = 3.5;
  var INNER_PHYSICS_AU = 24;
  var STAR_NAMES = [
    "Wanderer HD-4091",
    "Red Dwarf K-17",
    "Amber Star V-88",
    "Drifter Gl-719",
    "Halo Star M-42",
    "Neighbor L-204"
  ];
  var OrbitalSimulation = class extends eventemitter3_default {
    screen = "title";
    simYears = 0;
    timeWarp = 100;
    pausedByModal = false;
    score = 0;
    signalIntegrity = 100;
    tutorialStep = 0;
    // 0, 1, 2, 3 (done)
    dormantNuclei = [];
    planets = [];
    activeComets = [];
    passingStars = [];
    galacticWaves = [];
    solarFlares = [];
    logs = [];
    seenConcepts = /* @__PURE__ */ new Set();
    completedMissions = /* @__PURE__ */ new Set();
    selectedCometId = null;
    cometCounter = 1;
    starCounter = 1;
    waveCounter = 1;
    flareCounter = 1;
    logCounter = 1;
    flareCooldown = 26;
    // seconds of active gameplay before first flare
    shieldBoostTimer = 0;
    constructor() {
      super();
      this.initPlanets();
      this.initDormantCloud();
      this.spawnDemoComet();
    }
    initPlanets() {
      this.planets = [
        {
          name: "Mercury",
          orbitAU: 0.39,
          angle: 0.5,
          angularSpeed: Math.PI * 2 / 0.241,
          radiusPx: 2.5,
          color: "#b8b2a6",
          glowColor: "rgba(184, 178, 166, 0.45)",
          mu: 0
        },
        {
          name: "Venus",
          orbitAU: 0.72,
          angle: 2.1,
          angularSpeed: Math.PI * 2 / 0.615,
          radiusPx: 3.5,
          color: "#f2d399",
          glowColor: "rgba(242, 211, 153, 0.5)",
          mu: 0
        },
        {
          name: "Earth",
          orbitAU: 1,
          angle: 3.8,
          angularSpeed: Math.PI * 2,
          radiusPx: 4,
          color: "#5ecbff",
          glowColor: "rgba(94, 203, 255, 0.65)",
          mu: 0
        },
        {
          name: "Mars",
          orbitAU: 1.52,
          angle: 5,
          angularSpeed: Math.PI * 2 / 1.881,
          radiusPx: 3.2,
          color: "#e87a58",
          glowColor: "rgba(232, 122, 88, 0.55)",
          mu: 0
        },
        {
          name: "Jupiter",
          orbitAU: 5.2,
          angle: 1.15,
          angularSpeed: Math.PI * 2 / 11.86,
          radiusPx: 8.5,
          color: "#f0b878",
          glowColor: "rgba(240, 184, 120, 0.72)",
          mu: MU_SUN * 0.16,
          // Enhanced educational gravity well for visible slingshots/captures
          isJupiter: true
        },
        {
          name: "Saturn",
          orbitAU: 9.54,
          angle: 4.3,
          angularSpeed: Math.PI * 2 / 29.45,
          radiusPx: 7,
          color: "#e5d4a1",
          glowColor: "rgba(229, 212, 161, 0.5)",
          mu: 0
        }
      ];
    }
    initDormantCloud() {
      this.dormantNuclei = [];
      const count = 340;
      for (let i = 0; i < count; i++) {
        const t = Math.random();
        const rAU = 2400 * Math.pow(98e3 / 2400, Math.pow(t, 0.78));
        const angle = Math.random() * Math.PI * 2;
        const layerZ = (Math.random() - 0.5) * 2;
        this.dormantNuclei.push({
          id: i + 1,
          rAU,
          angle,
          angularSpeed: (8e-3 + Math.random() * 0.015) * (Math.random() < 0.85 ? 1 : -1),
          size: 1 + Math.random() * 1.6,
          brightness: 0.35 + Math.random() * 0.65,
          layerZ,
          nudged: false
        });
      }
    }
    spawnDemoComet() {
      this.createDivingComet(4.5, 0.85, 0.72, true);
    }
    startGame() {
      this.screen = "playing";
      this.seenConcepts.add("oort_cloud");
      this.addLog("Observatory online. Scanning Oort Cloud shell out to 100,000 AU (1 AU = Earth-Sun distance).", "cyan");
      this.emit("stateChanged");
    }
    setTimeWarp(warp) {
      this.timeWarp = warp;
      if (this.tutorialStep === 1 && warp >= 100) {
        this.tutorialStep = 2;
      }
      this.emit("stateChanged");
    }
    notifyInnerViewOpened() {
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.addLog("Tutorial complete! Continue tracking comets and logging discoveries.", "gold");
        this.emit("stateChanged");
      }
    }
    triggerConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.pausedByModal = true;
      this.emit("concept", id);
      this.emit("stateChanged");
    }
    dismissConceptModal() {
      this.pausedByModal = false;
      this.emit("stateChanged");
    }
    completeMission(id) {
      if (this.completedMissions.has(id)) return;
      this.completedMissions.add(id);
      const def = MISSIONS.find((m) => m.id === id);
      const pts = def ? def.points : 100;
      this.score += pts;
      this.addLog(`Milestone Complete (+${pts} pts): ${def?.title ?? id}`, "gold");
      this.emit("mission", id, pts);
      this.emit("stateChanged");
    }
    addLog(message, tone = "cyan") {
      const entry = {
        id: this.logCounter++,
        yearLabel: this.formatSimYear(),
        message,
        tone
      };
      this.logs.unshift(entry);
      if (this.logs.length > 24) {
        this.logs.pop();
      }
      this.emit("log", entry);
    }
    formatSimYear() {
      const y = Math.floor(this.simYears);
      if (y >= 1e6) return `Yr ${(y / 1e6).toFixed(2)}M`;
      if (y >= 1e3) return `Yr ${(y / 1e3).toFixed(1)}k`;
      return `Yr ${y}`;
    }
    triggerPassingStar(angleRad, targetAngleVel) {
      const angle = angleRad !== void 0 ? angleRad : 2.1 + Math.random() * 2.2;
      const startR = 82e3;
      const tangent = angle + Math.PI * 0.5 * (targetAngleVel !== void 0 && targetAngleVel < 0 ? -1 : 1);
      const startX = Math.cos(angle - 0.55) * startR;
      const startY = Math.sin(angle - 0.55) * startR;
      const endX = Math.cos(angle + 0.55) * startR;
      const endY = Math.sin(angle + 0.55) * startR;
      const maxLife = 4.6;
      const vx = (endX - startX) / maxLife;
      const vy = (endY - startY) / maxLife;
      const name = STAR_NAMES[(this.starCounter - 1) % STAR_NAMES.length];
      const palette = ["#ffd479", "#ff9f68", "#9be2ff", "#ffe8a8"];
      const star = {
        id: this.starCounter++,
        name,
        x: startX,
        y: startY,
        vx: vx || Math.cos(tangent) * 18e3,
        vy: vy || Math.sin(tangent) * 18e3,
        life: 0,
        maxLife,
        color: palette[(this.starCounter - 1) % palette.length],
        influenceAU: 34e3,
        nudgedCount: 0,
        pulsePhase: 0
      };
      this.passingStars.push(star);
      this.emit("sfx", "star_nudge");
      this.addLog(`Passing star ${name} skimming outer Oort Cloud shell.`, "cyan");
      this.nudgeNearAngle(angle, 2);
      if (this.tutorialStep === 0) {
        this.tutorialStep = 1;
      }
      this.completeMission("nudge_first");
      this.triggerConcept("gravitational_nudge");
      this.emit("stateChanged");
    }
    triggerGalacticTide() {
      const angle = Math.random() * Math.PI;
      this.galacticWaves.push({
        id: this.waveCounter++,
        angle,
        progress: 0
      });
      this.emit("sfx", "galactic_tide");
      this.addLog("Galactic Tide pulse squeezing the Oort Cloud \u2014 launching a comet shower!", "violet");
      this.nudgeNearAngle(angle, 2);
      this.nudgeNearAngle(angle + Math.PI, 2);
      if (this.tutorialStep === 0) {
        this.tutorialStep = 1;
      }
      this.completeMission("nudge_first");
      this.completeMission("galactic_shower");
      this.triggerConcept("galactic_tide");
      this.emit("stateChanged");
    }
    nudgeNearAngle(targetAngle, maxCount) {
      if (this.activeComets.length >= 12) {
        const oldest = this.activeComets.find((c) => c.id !== this.selectedCometId) ?? this.activeComets[0];
        if (oldest) oldest.alive = false;
        this.activeComets = this.activeComets.filter((c) => c.alive);
      }
      const candidates = this.dormantNuclei.filter((n) => !n.nudged).map((n) => {
        let diff = Math.abs(n.angle - targetAngle) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        return { n, diff };
      }).sort((a, b) => a.diff - b.diff);
      let spawned = 0;
      for (const item of candidates) {
        if (spawned >= maxCount) break;
        const n = item.n;
        n.nudged = true;
        const perihelionTarget = spawned === 0 ? 0.55 + Math.random() * 1.1 : 1 + Math.random() * 1.8;
        const comet = this.createDivingComet(n.rAU, n.angle, perihelionTarget, false);
        if (!this.selectedCometId) {
          this.selectedCometId = comet.id;
        }
        spawned++;
      }
    }
    createDivingComet(startRAU, angle, targetPerihelionAU, isDemo) {
      const x = Math.cos(angle) * startRAU;
      const y = Math.sin(angle) * startRAU;
      const a = (startRAU + targetPerihelionAU) * 0.5;
      const h = Math.sqrt(MU_SUN * 2 * targetPerihelionAU * startRAU / (targetPerihelionAU + startRAU));
      const vTangential = h / startRAU;
      const vRadial = startRAU > INNER_PHYSICS_AU ? -Math.sqrt(MU_SUN / startRAU) * 0.65 : -Math.sqrt(Math.max(0.01, MU_SUN * (2 / startRAU - 1 / a) - vTangential * vTangential));
      const dirSign = Math.random() < 0.7 ? 1 : -1;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const tx = -uy * dirSign;
      const ty = ux * dirSign;
      const vx = ux * vRadial + tx * vTangential;
      const vy = uy * vRadial + ty * vTangential;
      const letter = String.fromCharCode(65 + (this.cometCounter - 1) % 26);
      const id = isDemo ? "C/2026-DEMO" : `C/2026-${letter}${this.cometCounter}`;
      if (!isDemo) this.cometCounter++;
      const comet = {
        id,
        x,
        y,
        vx,
        vy,
        rAU: startRAU,
        perihelionAU: targetPerihelionAU,
        minRecordedAU: startRAU,
        eccentricity: (startRAU - targetPerihelionAU) / (startRAU + targetPerihelionAU),
        periodYears: Math.pow(a, 1.5),
        orbitClass: "Long-Period",
        tailState: startRAU < FROST_LINE_AU ? "Twin Tails" : "Dormant",
        tailIntensity: startRAU < FROST_LINE_AU ? 0.6 : 0,
        ionBuffet: 0,
        trail: [{ x, y }],
        dustTrail: [],
        hasCrossedFrostLine: startRAU < FROST_LINE_AU,
        hasPassedPerihelion: false,
        jupiterInteraction: "none",
        ageSimYears: 0,
        alive: true,
        colorHue: 192 + Math.random() * 24
      };
      this.activeComets.push(comet);
      if (!isDemo) {
        this.addLog(
          `Tracking ${id}: nudged at ${Math.round(startRAU).toLocaleString()} AU (target perihelion ${targetPerihelionAU.toFixed(2)} AU).`,
          "cyan"
        );
      }
      return comet;
    }
    triggerSolarFlare() {
      const wave = {
        id: this.flareCounter++,
        radiusAU: 0.25,
        maxRadiusAU: 18,
        speedAU: 2.8,
        // AU per real second (visual/gameplay paced)
        active: true,
        shielded: false,
        intensity: 1
      };
      this.solarFlares.push(wave);
      this.emit("sfx", "solar_flare");
      this.addLog("ALERT: Solar Flare Wave erupting from the Sun! Ion tails buffeting.", "flare");
      this.triggerConcept("solar_flare");
      this.emit("stateChanged");
    }
    shieldTelemetry() {
      const activeFlare = this.solarFlares.find((f) => f.active && !f.shielded);
      if (activeFlare) {
        activeFlare.shielded = true;
        this.shieldBoostTimer = 4;
        this.signalIntegrity = Math.min(100, this.signalIntegrity + 35);
        this.score += 50;
        this.emit("sfx", "shield_recalibrate");
        this.addLog("Telemetry shielded & recalibrated! +50 pts Solar Wind data logged.", "gold");
        this.completeMission("shield_flare");
        this.emit("stateChanged");
      } else {
        this.signalIntegrity = Math.min(100, this.signalIntegrity + 12);
        this.emit("sfx", "shield_recalibrate");
        this.emit("stateChanged");
      }
    }
    hasUnshieldedFlare() {
      return this.solarFlares.some((f) => f.active && !f.shielded);
    }
    selectComet(id) {
      this.selectedCometId = id;
      this.emit("stateChanged");
    }
    getJupiter() {
      return this.planets.find((p) => p.isJupiter) ?? this.planets[4];
    }
    step(realDt) {
      const dt = Math.min(realDt, 0.05);
      if (this.pausedByModal) return;
      const effectiveWarp = this.screen === "title" ? 20 : this.timeWarp;
      if (effectiveWarp <= 0) return;
      const dormantSpeed = dt * (0.25 + Math.log10(effectiveWarp + 1) * 0.45);
      for (const n of this.dormantNuclei) {
        n.angle += n.angularSpeed * dormantSpeed;
      }
      for (const star of this.passingStars) {
        star.life += dt;
        star.pulsePhase += dt * 4.2;
        star.x += star.vx * dt;
        star.y += star.vy * dt;
        if (star.nudgedCount < 1 && star.life > star.maxLife * 0.45) {
          star.nudgedCount++;
          const starAngle = Math.atan2(star.y, star.x);
          this.nudgeNearAngle(starAngle, 1);
        }
      }
      this.passingStars = this.passingStars.filter((s) => s.life < s.maxLife);
      for (const wave of this.galacticWaves) {
        wave.progress += dt * 0.38;
      }
      this.galacticWaves = this.galacticWaves.filter((w) => w.progress < 1);
      const innerDtYears = dt * Math.min(effectiveWarp, 120) * 0.055;
      for (const p of this.planets) {
        p.angle = (p.angle + p.angularSpeed * innerDtYears) % (Math.PI * 2);
      }
      const hasOuterComet = this.activeComets.some((c) => c.rAU > INNER_PHYSICS_AU);
      const clockMultiplier = hasOuterComet ? effectiveWarp * 185 : effectiveWarp * 0.4;
      this.simYears += dt * clockMultiplier;
      if (this.screen === "playing" && this.tutorialStep >= 1 && this.activeComets.length > 0) {
        this.flareCooldown -= dt;
        if (this.flareCooldown <= 0 && !this.hasUnshieldedFlare()) {
          this.flareCooldown = 34 + Math.random() * 14;
          this.triggerSolarFlare();
        }
      }
      if (this.shieldBoostTimer > 0) {
        this.shieldBoostTimer = Math.max(0, this.shieldBoostTimer - dt);
      }
      let flareDrain = 0;
      for (const flare of this.solarFlares) {
        flare.radiusAU += flare.speedAU * dt;
        flare.intensity = Math.max(0, 1 - flare.radiusAU / flare.maxRadiusAU);
        if (!flare.shielded) {
          flareDrain += 7.5 * dt;
        }
        if (flare.radiusAU >= flare.maxRadiusAU) {
          flare.active = false;
        }
      }
      this.solarFlares = this.solarFlares.filter((f) => f.active);
      if (flareDrain > 0) {
        this.signalIntegrity = Math.max(18, this.signalIntegrity - flareDrain);
      } else {
        this.signalIntegrity = Math.min(100, this.signalIntegrity + 4.5 * dt);
      }
      const jupiter = this.getJupiter();
      const jx = Math.cos(jupiter.angle) * jupiter.orbitAU;
      const jy = Math.sin(jupiter.angle) * jupiter.orbitAU;
      for (const comet of this.activeComets) {
        this.stepComet(comet, dt, effectiveWarp, jx, jy, jupiter.mu);
      }
      this.activeComets = this.activeComets.filter((c) => c.alive);
      if (this.selectedCometId && !this.activeComets.some((c) => c.id === this.selectedCometId)) {
        this.selectedCometId = this.activeComets[0]?.id ?? null;
      }
    }
    stepComet(c, realDt, warp, jx, jy, muJupiter) {
      const r = Math.hypot(c.x, c.y);
      c.rAU = r;
      if (r > INNER_PHYSICS_AU && !c.hasPassedPerihelion) {
        const speedFactor = Math.pow(warp, 0.52) * 0.145;
        const radialShrink = Math.exp(-speedFactor * realDt);
        const nextR = Math.max(INNER_PHYSICS_AU * 0.96, r * radialShrink);
        const angle = Math.atan2(c.y, c.x);
        const nextAngle = angle + 0.04 * realDt * Math.min(warp / 50, 3);
        c.x = Math.cos(nextAngle) * nextR;
        c.y = Math.sin(nextAngle) * nextR;
        c.rAU = nextR;
        c.ageSimYears += realDt * warp * 220;
        if (nextR <= INNER_PHYSICS_AU) {
          const q = Math.max(0.42, Math.min(2.6, c.perihelionAU));
          const a = Math.max(nextR * 0.65, 380);
          const h2 = Math.sqrt(MU_SUN * 2 * q * (2 * a - q) / (2 * a));
          const vT = h2 / nextR;
          const v2 = Math.max(vT * vT + 0.25, MU_SUN * (2 / nextR - 1 / a));
          const vR = -Math.sqrt(v2 - vT * vT);
          const ux = Math.cos(nextAngle);
          const uy = Math.sin(nextAngle);
          const dir = c.colorHue % 2 > 1 ? 1 : -1;
          c.vx = ux * vR + -uy * dir * vT;
          c.vy = uy * vR + ux * dir * vT;
        }
        this.recordCometTrail(c);
        return;
      }
      const innerWarp = warp <= 10 ? warp : 10 + Math.log10(warp / 10) * 14;
      const totalDtYr = realDt * innerWarp * 0.055;
      const subSteps = Math.max(4, Math.min(24, Math.ceil(totalDtYr / 8e-3)));
      const h = totalDtYr / subSteps;
      for (let s = 0; s < subSteps; s++) {
        const accel1 = this.computeAccel(c.x, c.y, jx, jy, muJupiter);
        c.x += c.vx * h + 0.5 * accel1.ax * h * h;
        c.y += c.vy * h + 0.5 * accel1.ay * h * h;
        const accel2 = this.computeAccel(c.x, c.y, jx, jy, muJupiter);
        c.vx += 0.5 * (accel1.ax + accel2.ax) * h;
        c.vy += 0.5 * (accel1.ay + accel2.ay) * h;
        const dJup = Math.hypot(c.x - jx, c.y - jy);
        if (dJup < 2.25 && c.jupiterInteraction === "none" && this.screen === "playing") {
          this.handleJupiterEncounter(c);
        }
      }
      c.ageSimYears += totalDtYr;
      const newR = Math.hypot(c.x, c.y);
      const prevR = c.rAU;
      c.rAU = newR;
      if (newR < c.minRecordedAU) {
        c.minRecordedAU = newR;
      }
      this.updateKeplerElements(c);
      if (newR <= FROST_LINE_AU && !c.hasCrossedFrostLine) {
        c.hasCrossedFrostLine = true;
        if (this.screen === "playing") {
          this.score += 40;
          this.emit("sfx", "frost_line");
          this.addLog(`${c.id} crossed the Frost Line (3.5 AU) \u2014 twin dust & ion tails ignited!`, "gold");
          this.completeMission("twin_tails");
          this.triggerConcept("frost_line_tails");
        }
      }
      const radialVel = (c.x * c.vx + c.y * c.vy) / Math.max(0.05, newR);
      if (!c.hasPassedPerihelion && prevR < 3.2 && radialVel > 0) {
        c.hasPassedPerihelion = true;
        if (this.screen === "playing") {
          this.score += 60;
          this.emit("sfx", "perihelion");
          this.addLog(
            `${c.id} whipped past Perihelion at ${c.minRecordedAU.toFixed(2)} AU from the Sun!`,
            "gold"
          );
          this.completeMission("perihelion_swing");
        }
      }
      if (newR < 1.35) {
        c.tailState = "Peak Perihelion";
        c.tailIntensity = 1;
      } else if (newR < FROST_LINE_AU) {
        c.tailState = "Twin Tails";
        c.tailIntensity = Math.min(1, 0.35 + (FROST_LINE_AU - newR) / FROST_LINE_AU);
      } else if (newR < 6) {
        c.tailState = "Sublimating";
        c.tailIntensity = Math.max(0.08, (6 - newR) / 6);
      } else {
        c.tailState = "Dormant";
        c.tailIntensity = 0;
      }
      let buffeted = false;
      for (const flare of this.solarFlares) {
        if (Math.abs(flare.radiusAU - newR) < 1.8) {
          c.ionBuffet = Math.min(1, c.ionBuffet + realDt * 4.5);
          buffeted = true;
        }
      }
      if (!buffeted) {
        c.ionBuffet = Math.max(0, c.ionBuffet - realDt * 1.4);
      }
      this.recordCometTrail(c);
      if (newR > 12e4 || c.hasPassedPerihelion && c.orbitClass === "Hyperbolic Ejected" && newR > 36) {
        c.alive = false;
      }
      if (newR < 0.16) {
        c.alive = false;
        if (this.screen === "playing") {
          this.addLog(`${c.id} plunged into the Sun and vaporized!`, "flare");
        }
      }
    }
    computeAccel(x, y, jx, jy, muJupiter) {
      const r2 = x * x + y * y + 0.012;
      const invR3 = 1 / (r2 * Math.sqrt(r2));
      let ax = -MU_SUN * x * invR3;
      let ay = -MU_SUN * y * invR3;
      const dx = x - jx;
      const dy = y - jy;
      const d2 = dx * dx + dy * dy + 0.35;
      if (d2 < 20) {
        const invD3 = 1 / (d2 * Math.sqrt(d2));
        ax -= muJupiter * dx * invD3;
        ay -= muJupiter * dy * invD3;
      }
      return { ax, ay };
    }
    handleJupiterEncounter(c) {
      this.updateKeplerElements(c);
      if (c.eccentricity >= 0.99) {
        c.jupiterInteraction = "ejected";
        c.orbitClass = "Hyperbolic Ejected";
        this.addLog(`Jupiter slingshot! ${c.id} accelerated onto a hyperbolic escape path!`, "violet");
      } else {
        c.jupiterInteraction = "captured";
        c.orbitClass = "Jupiter-Captured";
        c.vx *= 0.88;
        c.vy *= 0.88;
        this.updateKeplerElements(c);
        this.addLog(
          `Jupiter gravity capture! ${c.id} pulled into a shorter-period orbit (e=${c.eccentricity.toFixed(2)}).`,
          "violet"
        );
      }
      this.score += 80;
      this.emit("sfx", "jupiter_slingshot");
      this.completeMission("jupiter_gravity");
      this.triggerConcept("jupiter_slingshot");
    }
    updateKeplerElements(c) {
      const r = Math.max(0.05, Math.hypot(c.x, c.y));
      const v2 = c.vx * c.vx + c.vy * c.vy;
      const energy = 0.5 * v2 - MU_SUN / r;
      const h = c.x * c.vy - c.y * c.vx;
      const eSq = Math.max(0, 1 + 2 * energy * h * h / (MU_SUN * MU_SUN));
      const e = Math.sqrt(eSq);
      c.eccentricity = e;
      if (energy < -1e-4) {
        const a = -MU_SUN / (2 * energy);
        c.perihelionAU = Math.max(0.15, a * (1 - e));
        c.periodYears = Math.pow(Math.max(0.1, a), 1.5);
        if (c.periodYears < 45 && c.jupiterInteraction === "captured") {
          c.orbitClass = "Jupiter-Captured";
        } else if (c.jupiterInteraction !== "ejected") {
          c.orbitClass = "Long-Period";
        }
      } else {
        c.perihelionAU = Math.max(0.15, h * h / (MU_SUN * (1 + e)));
        c.periodYears = null;
        c.orbitClass = "Hyperbolic Ejected";
      }
    }
    recordCometTrail(c) {
      const last = c.trail[c.trail.length - 1];
      const dist = last ? Math.hypot(c.x - last.x, c.y - last.y) : 999;
      const minStep = c.rAU > 20 ? c.rAU * 0.04 : 0.09;
      if (dist >= minStep) {
        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > 90) c.trail.shift();
      }
      if (c.tailIntensity > 0.05) {
        const lastD = c.dustTrail[c.dustTrail.length - 1];
        const dDist = lastD ? Math.hypot(c.x - lastD.x, c.y - lastD.y) : 999;
        if (dDist >= 0.045) {
          c.dustTrail.push({ x: c.x, y: c.y });
          if (c.dustTrail.length > 26) c.dustTrail.shift();
        }
      } else if (c.dustTrail.length > 0) {
        c.dustTrail.shift();
      }
    }
  };

  // src/renderer.ts
  var ObservatoryRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImage = null;
    bgReady = false;
    bgStars = [];
    // Smoothly interpolated zoom: 0 = Outer Oort Shell (100k AU), 1 = Inner Sun & Jupiter (14 AU)
    viewZoom = 0;
    targetZoom = 0;
    // Optional aiming indicator when dragging a passing star
    aimStart = null;
    aimCurrent = null;
    elapsed = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas 2D context unavailable");
      }
      this.ctx = context;
      this.initBgStars();
      this.loadBackdrop();
      this.resize();
    }
    loadBackdrop() {
      const img = new Image();
      img.onload = () => {
        this.bgImage = img;
        this.bgReady = true;
      };
      img.src = "assets/bg_deep_space.png";
    }
    initBgStars() {
      const tints = ["#ffffff", "#cce8ff", "#ffe9c4", "#c5b8ff"];
      for (let i = 0; i < 160; i++) {
        this.bgStars.push({
          nx: Math.random(),
          ny: Math.random(),
          size: 0.6 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          tint: tints[i % tints.length]
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    setTargetZoom(z) {
      this.targetZoom = Math.max(0, Math.min(1, z));
    }
    getCenter() {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const maxR = Math.min(this.width, this.height) * 0.44;
      return { cx, cy, maxR };
    }
    /**
     * Maps astronomical distance in AU to screen radius in pixels,
     * smoothly blending between Outer Oort Cloud log-scale (zoom=0) and Inner System scale (zoom=1).
     */
    auToScreenRadius(rAU) {
      const { maxR } = this.getCenter();
      const uOuter = Math.log(1 + rAU / 2.2) / Math.log(1 + 1e5 / 2.2);
      const uInner = rAU <= 11.5 ? rAU / 11.5 : 1 + Math.log(1 + (rAU - 11.5) / 14) * 0.42;
      const t = this.viewZoom * this.viewZoom * (3 - 2 * this.viewZoom);
      const u = uOuter * (1 - t) + uInner * t;
      return u * maxR;
    }
    auToScreen(xAU, yAU) {
      const { cx, cy } = this.getCenter();
      const rAU = Math.hypot(xAU, yAU);
      if (rAU < 1e-6) return { sx: cx, sy: cy };
      const sr = this.auToScreenRadius(rAU);
      return {
        sx: cx + xAU / rAU * sr,
        sy: cy + yAU / rAU * sr
      };
    }
    screenToAngleAndRadius(sx, sy) {
      const { cx, cy, maxR } = this.getCenter();
      const dx = sx - cx;
      const dy = sy - cy;
      return {
        angle: Math.atan2(dy, dx),
        distPx: Math.hypot(dx, dy),
        maxR
      };
    }
    findCometAtScreen(sim, sx, sy) {
      let best = null;
      let bestDist = 28;
      for (const c of sim.activeComets) {
        const pos = this.auToScreen(c.x, c.y);
        const d = Math.hypot(pos.sx - sx, pos.sy - sy);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      return best;
    }
    render(sim, dt) {
      this.elapsed += dt;
      this.viewZoom += (this.targetZoom - this.viewZoom) * Math.min(1, dt * 6.5);
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx);
      this.drawDistanceRings(ctx);
      if (this.viewZoom < 0.88) {
        this.drawDormantCloud(ctx, sim);
      }
      this.drawGalacticWaves(ctx, sim);
      this.drawPassingStars(ctx, sim);
      this.drawPlanets(ctx, sim);
      this.drawSolarFlares(ctx, sim);
      this.drawActiveComets(ctx, sim);
      this.drawSun(ctx, sim);
      this.drawAimGuide(ctx);
      ctx.restore();
    }
    drawBackdrop(ctx) {
      ctx.fillStyle = "#040714";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgReady && this.bgImage) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        const scale = Math.max(this.width / this.bgImage.width, this.height / this.bgImage.height);
        const dw = this.bgImage.width * scale;
        const dh = this.bgImage.height * scale;
        ctx.drawImage(this.bgImage, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
        ctx.restore();
      }
      for (const s of this.bgStars) {
        const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.4 + s.phase));
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.nx * this.width, s.ny * this.height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawDistanceRings(ctx) {
      const { cx, cy } = this.getCenter();
      const outerAlpha = Math.max(0, 1 - this.viewZoom * 1.35);
      if (outerAlpha > 0.01) {
        const rInnerOort = this.auToScreenRadius(2e3);
        const rOuterOort = this.auToScreenRadius(1e5);
        const grad = ctx.createRadialGradient(cx, cy, rInnerOort * 0.7, cx, cy, rOuterOort * 1.04);
        grad.addColorStop(0, "rgba(38, 118, 224, 0)");
        grad.addColorStop(0.35, `rgba(62, 160, 255, ${0.07 * outerAlpha})`);
        grad.addColorStop(0.75, `rgba(92, 210, 255, ${0.11 * outerAlpha})`);
        grad.addColorStop(1, "rgba(40, 80, 180, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rOuterOort * 1.04, 0, Math.PI * 2);
        ctx.fill();
      }
      const rings = [
        { au: 1, label: "1 AU \u2022 Earth", color: "rgba(94, 203, 255, 0.22)", minZoom: 0.4 },
        { au: 3.5, label: "3.5 AU \u2022 Frost Line", color: "rgba(92, 225, 255, 0.45)", dashed: true, minZoom: 0.2 },
        { au: 5.2, label: "5.2 AU \u2022 Jupiter", color: "rgba(240, 184, 120, 0.3)", minZoom: 0.1 },
        { au: 30, label: "30 AU \u2022 Kuiper Belt", color: "rgba(130, 175, 255, 0.22)", maxZoom: 0.65 },
        { au: 2e3, label: "2,000 AU \u2022 Inner Oort", color: "rgba(112, 198, 255, 0.24)", dashed: true, maxZoom: 0.6 },
        { au: 2e4, label: "20,000 AU \u2022 Mid Shell", color: "rgba(112, 198, 255, 0.2)", maxZoom: 0.55 },
        { au: 1e5, label: "100,000 AU \u2022 Outer Oort Cloud", color: "rgba(132, 224, 255, 0.36)", maxZoom: 0.5 }
      ];
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = "center";
      for (const ring of rings) {
        if (ring.minZoom !== void 0 && this.viewZoom < ring.minZoom) continue;
        if (ring.maxZoom !== void 0 && this.viewZoom > ring.maxZoom) continue;
        const sr = this.auToScreenRadius(ring.au);
        if (sr < 14 || sr > Math.max(this.width, this.height) * 0.95) continue;
        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.dashed ? 1.25 : 1;
        if (ring.dashed) ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, sr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = ring.color.replace(/[\d.]+\)$/, "0.92)");
        ctx.fillText(ring.label, cx, cy + sr + 13);
        ctx.restore();
      }
    }
    drawDormantCloud(ctx, sim) {
      const { cx, cy } = this.getCenter();
      const fade = Math.max(0, 1 - this.viewZoom * 1.25);
      ctx.save();
      for (const n of sim.dormantNuclei) {
        if (n.nudged) continue;
        const sr = this.auToScreenRadius(n.rAU);
        const sx = cx + Math.cos(n.angle) * sr;
        const sy = cy + Math.sin(n.angle) * sr;
        if (sx < -10 || sx > this.width + 10 || sy < -10 || sy > this.height + 10) continue;
        const twinkle = 0.72 + 0.28 * Math.sin(this.elapsed * 2 + n.id);
        const alpha = n.brightness * twinkle * fade * (0.65 + 0.35 * (n.layerZ * 0.5 + 0.5));
        ctx.fillStyle = n.layerZ > 0 ? `rgba(176, 232, 255, ${alpha})` : `rgba(128, 182, 245, ${alpha * 0.75})`;
        ctx.beginPath();
        ctx.arc(sx, sy, n.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawGalacticWaves(ctx, sim) {
      if (sim.galacticWaves.length === 0) return;
      const { cx, cy } = this.getCenter();
      const outerR = this.auToScreenRadius(1e5);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const w of sim.galacticWaves) {
        const alpha = Math.sin(w.progress * Math.PI) * 0.42;
        const r = outerR * (1.06 - w.progress * 0.45);
        ctx.strokeStyle = `rgba(182, 146, 255, ${alpha})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, w.angle - 0.65, w.angle + 0.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r, w.angle + Math.PI - 0.65, w.angle + Math.PI + 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPassingStars(ctx, sim) {
      if (sim.passingStars.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const star of sim.passingStars) {
        const pos = this.auToScreen(star.x, star.y);
        const lifeRatio = 1 - star.life / star.maxLife;
        const alpha = Math.min(1, star.life * 2.5) * Math.min(1, lifeRatio * 2.2);
        for (let k = 0; k < 2; k++) {
          const ringPhase = (star.pulsePhase * 0.35 + k * 0.5) % 1;
          const ringR = 16 + ringPhase * 76;
          ctx.strokeStyle = `rgba(255, 212, 121, ${(1 - ringPhase) * 0.5 * alpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pos.sx, pos.sy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
        const { cx, cy } = this.getCenter();
        const dx = cx - pos.sx;
        const dy = cy - pos.sy;
        const len = Math.max(1, Math.hypot(dx, dy));
        ctx.strokeStyle = `rgba(92, 225, 255, ${0.42 * alpha})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pos.sx, pos.sy);
        ctx.lineTo(pos.sx + dx / len * 58, pos.sy + dy / len * 58);
        ctx.stroke();
        ctx.setLineDash([]);
        const grad = ctx.createRadialGradient(pos.sx, pos.sy, 1, pos.sx, pos.sy, 24);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.35, `rgba(255, 216, 138, ${0.85 * alpha})`);
        grad.addColorStop(1, "rgba(255, 160, 80, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillStyle = `rgba(255, 232, 175, ${alpha})`;
        ctx.textAlign = "center";
        ctx.fillText(`\u2605 ${star.name}`, pos.sx, pos.sy - 20);
        ctx.globalCompositeOperation = "lighter";
      }
      ctx.restore();
    }
    drawPlanets(ctx, sim) {
      const { cx, cy } = this.getCenter();
      const innerScaleBoost = 0.55 + this.viewZoom * 0.75;
      for (const p of sim.planets) {
        const sr = this.auToScreenRadius(p.orbitAU);
        if (sr < 6) continue;
        const px = cx + Math.cos(p.angle) * sr;
        const py = cy + Math.sin(p.angle) * sr;
        const radius = Math.max(2, p.radiusPx * innerScaleBoost);
        if (p.isJupiter) {
          const hillR = Math.max(16, this.auToScreenRadius(p.orbitAU + 1.6) - sr);
          const hGrad = ctx.createRadialGradient(px, py, radius, px, py, hillR);
          hGrad.addColorStop(0, "rgba(240, 184, 120, 0.24)");
          hGrad.addColorStop(0.6, "rgba(182, 146, 255, 0.08)");
          hGrad.addColorStop(1, "rgba(182, 146, 255, 0)");
          ctx.fillStyle = hGrad;
          ctx.beginPath();
          ctx.arc(px, py, hillR, 0, Math.PI * 2);
          ctx.fill();
          if (this.viewZoom > 0.35) {
            ctx.save();
            ctx.strokeStyle = "rgba(240, 184, 120, 0.28)";
            ctx.setLineDash([4, 5]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, py, hillR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
        const glow = ctx.createRadialGradient(px, py, 0, px, py, radius * 2.4);
        glow.addColorStop(0, p.glowColor);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
        if (p.name === "Saturn" && this.viewZoom > 0.35) {
          ctx.strokeStyle = "rgba(235, 220, 175, 0.72)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(px, py, radius * 2, radius * 0.65, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (p.isJupiter || this.viewZoom > 0.45 && (p.name === "Earth" || p.name === "Saturn")) {
          ctx.font = '11px "Chakra Petch", sans-serif';
          ctx.fillStyle = p.isJupiter ? "#ffd9a0" : "rgba(200, 228, 255, 0.85)";
          ctx.textAlign = "center";
          ctx.fillText(p.name, px, py - radius - 6);
        }
      }
    }
    drawSolarFlares(ctx, sim) {
      if (sim.solarFlares.length === 0) return;
      const { cx, cy } = this.getCenter();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const flare of sim.solarFlares) {
        const sr = this.auToScreenRadius(flare.radiusAU);
        const alpha = flare.intensity * (flare.shielded ? 0.35 : 0.72);
        const color = flare.shielded ? `rgba(94, 242, 182, ${alpha})` : `rgba(255, 126, 71, ${alpha})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = flare.shielded ? 2.5 : 4.5;
        ctx.beginPath();
        ctx.arc(cx, cy, sr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = flare.shielded ? `rgba(92, 225, 255, ${alpha * 0.5})` : `rgba(255, 212, 121, ${alpha * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, sr - 6), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawActiveComets(ctx, sim) {
      const { cx, cy } = this.getCenter();
      for (const c of sim.activeComets) {
        const isSelected = c.id === sim.selectedCometId;
        const head = this.auToScreen(c.x, c.y);
        if (c.trail.length > 1) {
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < c.trail.length; i++) {
            const pt = this.auToScreen(c.trail[i].x, c.trail[i].y);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.lineTo(head.sx, head.sy);
          ctx.strokeStyle = isSelected ? "rgba(92, 225, 255, 0.75)" : "rgba(120, 200, 255, 0.35)";
          ctx.lineWidth = isSelected ? 2 : 1.2;
          ctx.stroke();
          ctx.restore();
        }
        if (c.tailIntensity > 0.05) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const tailScale = (28 + this.viewZoom * 68) * c.tailIntensity;
          if (c.dustTrail.length > 2) {
            for (let i = 1; i < c.dustTrail.length; i++) {
              const p0 = this.auToScreen(c.dustTrail[i - 1].x, c.dustTrail[i - 1].y);
              const p1 = this.auToScreen(c.dustTrail[i].x, c.dustTrail[i].y);
              const frac = i / c.dustTrail.length;
              ctx.strokeStyle = `rgba(255, 222, 152, ${frac * 0.42 * c.tailIntensity})`;
              ctx.lineWidth = 1.5 + (1 - frac) * 7.5 * c.tailIntensity;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(p0.sx, p0.sy);
              ctx.lineTo(p1.sx, p1.sy);
              ctx.stroke();
            }
          }
          const dxSun = head.sx - cx;
          const dySun = head.sy - cy;
          const sunDistPx = Math.max(1, Math.hypot(dxSun, dySun));
          const ux = dxSun / sunDistPx;
          const uy = dySun / sunDistPx;
          const ionLen = tailScale * 1.45;
          const endX = head.sx + ux * ionLen;
          const endY = head.sy + uy * ionLen;
          const ionGrad = ctx.createLinearGradient(head.sx, head.sy, endX, endY);
          ionGrad.addColorStop(0, `rgba(120, 232, 255, ${0.9 * c.tailIntensity})`);
          ionGrad.addColorStop(0.55, `rgba(62, 168, 255, ${0.48 * c.tailIntensity})`);
          ionGrad.addColorStop(1, "rgba(40, 120, 255, 0)");
          ctx.strokeStyle = ionGrad;
          ctx.lineWidth = 2.6 + c.tailIntensity * 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(head.sx, head.sy);
          if (c.ionBuffet > 0.05) {
            const perpX = -uy;
            const perpY = ux;
            const segs = 6;
            for (let k = 1; k <= segs; k++) {
              const t = k / segs;
              const wave = Math.sin(this.elapsed * 22 + k * 1.9) * 8 * c.ionBuffet * t;
              ctx.lineTo(head.sx + ux * ionLen * t + perpX * wave, head.sy + uy * ionLen * t + perpY * wave);
            }
          } else {
            ctx.lineTo(endX, endY);
          }
          ctx.stroke();
          const comaR = 6 + c.tailIntensity * (8 + this.viewZoom * 8);
          const comaGrad = ctx.createRadialGradient(head.sx, head.sy, 1, head.sx, head.sy, comaR);
          comaGrad.addColorStop(0, "#ffffff");
          comaGrad.addColorStop(0.35, `rgba(145, 240, 255, ${0.85 * c.tailIntensity})`);
          comaGrad.addColorStop(1, "rgba(80, 190, 255, 0)");
          ctx.fillStyle = comaGrad;
          ctx.beginPath();
          ctx.arc(head.sx, head.sy, comaR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, isSelected ? 3.8 : 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (isSelected) {
          ctx.strokeStyle = "rgba(92, 225, 255, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(head.sx, head.sy, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = 'bold 11px "Space Mono", monospace';
          ctx.fillStyle = "#d9f4ff";
          ctx.textAlign = "left";
          ctx.fillText(c.id, head.sx + 14, head.sy + 4);
        }
      }
    }
    drawSun(ctx, sim) {
      const { cx, cy } = this.getCenter();
      const flarePulse = sim.hasUnshieldedFlare() ? 1.25 + 0.15 * Math.sin(this.elapsed * 12) : 1;
      const baseR = (6.5 + this.viewZoom * 6.5) * flarePulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const corona = ctx.createRadialGradient(cx, cy, baseR * 0.4, cx, cy, baseR * 4.5);
      corona.addColorStop(0, "rgba(255, 252, 232, 1)");
      corona.addColorStop(0.25, "rgba(255, 214, 110, 0.85)");
      corona.addColorStop(0.6, sim.hasUnshieldedFlare() ? "rgba(255, 118, 52, 0.42)" : "rgba(255, 168, 64, 0.25)");
      corona.addColorStop(1, "rgba(255, 120, 30, 0)");
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fffef0";
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawAimGuide(ctx) {
      if (!this.aimStart || !this.aimCurrent) return;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 212, 121, 0.78)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(this.aimStart.x, this.aimStart.y);
      ctx.lineTo(this.aimCurrent.x, this.aimCurrent.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ffd479";
      ctx.beginPath();
      ctx.arc(this.aimStart.x, this.aimStart.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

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
  var ObservatoryAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.45,
        muteStorageKey: "oort_cloud_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async init() {
      try {
        const result = await this.manager.load({
          bgm: "assets/audio/ambient_space.mp3"
        });
        this.bgmLoaded = result.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    setMuted(muted) {
      this.manager.setMuted(muted);
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 800 });
      }
      return next;
    }
    playSfx(name) {
      if (this.manager.isMuted()) return;
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      switch (name) {
        case "ui_click": {
          this.tone(ctx, dest, "sine", 660, 880, now, 0.06, 0.14);
          break;
        }
        case "star_nudge": {
          this.tone(ctx, dest, "sine", 196, 130.8, now, 0.55, 0.22);
          this.tone(ctx, dest, "triangle", 587.33, 880, now + 0.03, 0.42, 0.16);
          this.tone(ctx, dest, "sine", 1174.66, 1318.5, now + 0.08, 0.45, 0.1);
          break;
        }
        case "galactic_tide": {
          this.tone(ctx, dest, "sine", 110, 164.8, now, 0.9, 0.24);
          this.tone(ctx, dest, "triangle", 329.63, 440, now + 0.06, 0.85, 0.14);
          this.tone(ctx, dest, "sine", 659.25, 987.77, now + 0.12, 0.75, 0.1);
          break;
        }
        case "frost_line": {
          this.tone(ctx, dest, "sine", 880, 1318.5, now, 0.35, 0.14);
          this.tone(ctx, dest, "sine", 1318.5, 1760, now + 0.08, 0.38, 0.12);
          break;
        }
        case "perihelion": {
          this.tone(ctx, dest, "triangle", 260, 520, now, 0.4, 0.16);
          this.tone(ctx, dest, "sine", 520, 390, now + 0.18, 0.45, 0.14);
          break;
        }
        case "jupiter_slingshot": {
          this.tone(ctx, dest, "sawtooth", 146.8, 220, now, 0.48, 0.1);
          this.tone(ctx, dest, "sine", 293.66, 587.33, now + 0.06, 0.52, 0.18);
          break;
        }
        case "solar_flare": {
          this.tone(ctx, dest, "sawtooth", 320, 92, now, 0.75, 0.13);
          this.tone(ctx, dest, "triangle", 640, 180, now + 0.05, 0.65, 0.11);
          break;
        }
        case "shield_recalibrate": {
          this.tone(ctx, dest, "sine", 523.25, 659.25, now, 0.14, 0.18);
          this.tone(ctx, dest, "sine", 659.25, 1046.5, now + 0.11, 0.28, 0.2);
          break;
        }
      }
    }
    tone(ctx, dest, type, freqStart, freqEnd, startTime, duration, peakGain) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.03, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/ui.ts
  var ObservatoryUI = class {
    sim;
    renderer;
    audio;
    activeTab = "comets";
    telemetryOpen;
    isTouch = window.matchMedia("(pointer: coarse)").matches;
    // DOM Elements
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudYear = document.getElementById("hud-year");
    hudComets = document.getElementById("hud-comets");
    hudScore = document.getElementById("hud-score");
    hudSignalFill = document.getElementById("hud-signal-fill");
    btnGuide = document.getElementById("btn-guide");
    btnTelemetry = document.getElementById("btn-telemetry");
    btnCloseTelemetry = document.getElementById("btn-close-telemetry");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutText = document.getElementById("tut-text");
    flareBanner = document.getElementById("flare-banner");
    btnShield = document.getElementById("btn-shield");
    telemetryPanel = document.getElementById("telemetry-panel");
    telemetryBody = document.getElementById("telemetry-body");
    tabComets = document.getElementById("tab-comets");
    tabGoals = document.getElementById("tab-goals");
    tabLog = document.getElementById("tab-log");
    btnPassingStar = document.getElementById("btn-passing-star");
    btnGalacticTide = document.getElementById("btn-galactic-tide");
    btnViewOuter = document.getElementById("btn-view-outer");
    btnViewInner = document.getElementById("btn-view-inner");
    warpButtons = Array.from(document.querySelectorAll(".warp-btn"));
    conceptBackdrop = document.getElementById("concept-backdrop");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptVocab = document.getElementById("concept-vocab");
    btnConceptOk = document.getElementById("btn-concept-ok");
    guideBackdrop = document.getElementById("guide-backdrop");
    guideList = document.getElementById("guide-list");
    btnGuideClose = document.getElementById("btn-guide-close");
    lastHudTick = 0;
    constructor(sim, renderer, audio) {
      this.sim = sim;
      this.renderer = renderer;
      this.audio = audio;
      this.telemetryOpen = window.innerWidth >= 960;
      this.applyTelemetryVisibility();
      this.bindEvents();
      this.syncMuteButton();
      this.refreshAll();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("ui_click");
        document.body.classList.remove("on-title");
        this.titleOverlay.classList.add("hidden");
        this.sim.startGame();
        this.refreshAll();
      });
      this.btnPassingStar.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.renderer.targetZoom > 0.5) {
          this.setViewPreset("outer");
        }
        this.sim.triggerPassingStar();
      });
      this.btnGalacticTide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.renderer.targetZoom > 0.5) {
          this.setViewPreset("outer");
        }
        this.sim.triggerGalacticTide();
      });
      this.btnViewOuter.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.setViewPreset("outer");
      });
      this.btnViewInner.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.setViewPreset("inner");
      });
      for (const btn of this.warpButtons) {
        btn.addEventListener("click", () => {
          this.audio.playSfx("ui_click");
          const warp = Number(btn.dataset.warp ?? "1");
          this.sim.setTimeWarp(warp);
          this.syncWarpButtons();
        });
      }
      this.btnShield.addEventListener("click", () => {
        this.sim.shieldTelemetry();
      });
      this.btnTelemetry.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.telemetryOpen = !this.telemetryOpen;
        this.applyTelemetryVisibility();
        if (this.telemetryOpen) this.renderTelemetryBody();
      });
      this.btnCloseTelemetry.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.telemetryOpen = false;
        this.applyTelemetryVisibility();
      });
      this.tabComets.addEventListener("click", () => this.switchTab("comets"));
      this.tabGoals.addEventListener("click", () => this.switchTab("goals"));
      this.tabLog.addEventListener("click", () => this.switchTab("log"));
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.conceptBackdrop.classList.add("hidden");
        document.body.classList.remove("modal-open");
        this.sim.dismissConceptModal();
        this.refreshAll();
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.openFieldGuide();
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.guideBackdrop.classList.add("hidden");
        document.body.classList.remove("modal-open");
        this.sim.dismissConceptModal();
      });
      this.sim.on("concept", (id) => {
        this.showConceptModal(id);
      });
      this.sim.on("stateChanged", () => {
        this.refreshAll();
      });
      this.sim.on("log", () => {
        if (this.telemetryOpen && this.activeTab === "log") {
          this.renderTelemetryBody();
        }
      });
    }
    setViewPreset(preset) {
      if (preset === "outer") {
        this.renderer.setTargetZoom(0);
        this.btnViewOuter.classList.add("active");
        this.btnViewInner.classList.remove("active");
      } else {
        this.renderer.setTargetZoom(1);
        this.btnViewInner.classList.add("active");
        this.btnViewOuter.classList.remove("active");
        this.sim.notifyInnerViewOpened();
      }
    }
    switchTab(tab) {
      this.audio.playSfx("ui_click");
      this.activeTab = tab;
      this.tabComets.classList.toggle("active", tab === "comets");
      this.tabGoals.classList.toggle("active", tab === "goals");
      this.tabLog.classList.toggle("active", tab === "log");
      this.renderTelemetryBody();
    }
    applyTelemetryVisibility() {
      this.telemetryPanel.classList.toggle("collapsed", !this.telemetryOpen);
      this.btnTelemetry.classList.toggle("active", this.telemetryOpen);
    }
    syncMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "Muted" : "Sound On";
    }
    syncWarpButtons() {
      for (const btn of this.warpButtons) {
        const warp = Number(btn.dataset.warp ?? "1");
        btn.classList.toggle("active", warp === this.sim.timeWarp);
      }
    }
    showConceptModal(id) {
      const def = CONCEPTS[id];
      if (!def) return;
      this.conceptTag.textContent = def.tag;
      this.conceptTitle.textContent = def.title;
      this.conceptBody.textContent = def.body;
      this.conceptVocab.innerHTML = `<strong>Key Term \u2014 ${def.vocabTerm}:</strong> ${def.vocabDef}`;
      document.body.classList.add("modal-open");
      this.conceptBackdrop.classList.remove("hidden");
    }
    openFieldGuide() {
      this.sim.pausedByModal = true;
      this.guideList.innerHTML = CONCEPT_ORDER.map((id) => {
        const c = CONCEPTS[id];
        const unlocked = this.sim.seenConcepts.has(id);
        return `
        <div class="guide-item ${unlocked ? "" : "locked"}">
          <h4>${c.title} ${unlocked ? "" : "(Undiscovered)"}</h4>
          <p>${c.body}</p>
          <p style="margin-top:6px;color:#ffd479;"><strong>${c.vocabTerm}:</strong> ${c.vocabDef}</p>
        </div>
      `;
      }).join("");
      document.body.classList.add("modal-open");
      this.guideBackdrop.classList.remove("hidden");
    }
    refreshAll() {
      this.syncWarpButtons();
      this.updateTopHud();
      this.updateBanners();
      if (this.telemetryOpen) {
        this.renderTelemetryBody();
      }
    }
    tick(nowMs) {
      if (nowMs - this.lastHudTick < 140) return;
      this.lastHudTick = nowMs;
      this.updateTopHud();
      this.updateBanners();
      if (this.telemetryOpen && this.activeTab === "comets") {
        this.renderTelemetryBody();
      }
    }
    updateTopHud() {
      this.hudYear.textContent = this.sim.formatSimYear();
      this.hudComets.textContent = String(this.sim.activeComets.length);
      this.hudScore.textContent = String(this.sim.score);
      const sig = Math.round(this.sim.signalIntegrity);
      this.hudSignalFill.style.width = `${sig}%`;
      if (sig < 50) {
        this.hudSignalFill.style.background = "linear-gradient(90deg, #ff5e47, #ffb347)";
      } else if (sig < 80) {
        this.hudSignalFill.style.background = "linear-gradient(90deg, #ffb347, #ffd479)";
      } else {
        this.hudSignalFill.style.background = "linear-gradient(90deg, #5ef2b6, #5ce1ff)";
      }
      if (this.renderer.targetZoom >= 0.55) {
        this.btnViewInner.classList.add("active");
        this.btnViewOuter.classList.remove("active");
      } else {
        this.btnViewOuter.classList.add("active");
        this.btnViewInner.classList.remove("active");
      }
    }
    updateBanners() {
      const showFlare = this.sim.screen === "playing" && this.sim.hasUnshieldedFlare();
      this.flareBanner.classList.toggle("hidden", !showFlare);
      if (this.sim.screen !== "playing" || showFlare) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const tut = getTutorialStepText(this.sim.tutorialStep, this.isTouch);
      if (tut) {
        this.tutStepBadge.textContent = tut.badge;
        this.tutText.innerHTML = tut.html;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    renderTelemetryBody() {
      if (this.activeTab === "comets") {
        if (this.sim.activeComets.length === 0) {
          this.telemetryBody.innerHTML = `
          <div class="log-entry">
            No diving comets tracked yet. Trigger a <strong>Passing Star</strong> or <strong>Galactic Tide</strong> to perturb iceballs from the Oort Cloud!
          </div>
        `;
          return;
        }
        this.telemetryBody.innerHTML = this.sim.activeComets.map((c) => {
          const selected = c.id === this.sim.selectedCometId;
          const distStr = c.rAU >= 100 ? `${Math.round(c.rAU).toLocaleString()} AU` : `${c.rAU.toFixed(2)} AU`;
          const periodStr = c.periodYears === null ? "Escape Path" : c.periodYears >= 1e3 ? `${(c.periodYears / 1e3).toFixed(1)}k yr` : `${c.periodYears.toFixed(1)} yr`;
          const badgeClass = c.jupiterInteraction !== "none" ? "slingshot" : c.tailIntensity > 0.25 ? "tail" : "";
          return `
            <div class="comet-card ${selected ? "selected" : ""}" data-comet-id="${c.id}">
              <div class="comet-card-head">
                <span class="comet-name">${c.id}</span>
                <span class="comet-badge ${badgeClass}">${c.tailState}</span>
              </div>
              <div class="metric-grid">
                <div class="metric-cell"><span>Distance</span>${distStr}</div>
                <div class="metric-cell"><span>Perihelion</span>${c.perihelionAU.toFixed(2)} AU</div>
                <div class="metric-cell"><span>Eccentricity</span>e = ${c.eccentricity.toFixed(3)}</div>
                <div class="metric-cell"><span>Orbit Period</span>${periodStr}</div>
              </div>
            </div>
          `;
        }).join("");
        for (const card of Array.from(this.telemetryBody.querySelectorAll(".comet-card"))) {
          card.addEventListener("click", () => {
            const id = card.dataset.cometId ?? null;
            this.sim.selectComet(id);
            const comet = this.sim.activeComets.find((c) => c.id === id);
            if (comet) {
              this.setViewPreset(comet.rAU < 18 ? "inner" : "outer");
            }
            this.audio.playSfx("ui_click");
          });
        }
        return;
      }
      if (this.activeTab === "goals") {
        this.telemetryBody.innerHTML = MISSIONS.map((m) => {
          const done = this.sim.completedMissions.has(m.id);
          return `
          <div class="goal-item ${done ? "done" : ""}">
            <span class="goal-check">${done ? "\u2713" : ""}</span>
            <div>
              <div>${m.title}</div>
              <div style="font-family:var(--font-mono);font-size:10px;color:#ffd479;margin-top:2px;">+${m.points} pts</div>
            </div>
          </div>
        `;
        }).join("");
        return;
      }
      if (this.sim.logs.length === 0) {
        this.telemetryBody.innerHTML = `<div class="log-entry">Awaiting observatory telemetry...</div>`;
        return;
      }
      this.telemetryBody.innerHTML = this.sim.logs.map(
        (entry) => `
        <div class="log-entry ${entry.tone}">
          <span class="log-time">${entry.yearLabel}</span>
          ${entry.message}
        </div>
      `
      ).join("");
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    seenConcepts: [],
    completedMissions: [],
    muted: false
  };
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const canvas = document.getElementById("sim-canvas");
    if (!canvas) {
      throw new Error("Missing #sim-canvas element");
    }
    const sim = new OrbitalSimulation();
    const renderer = new ObservatoryRenderer(canvas);
    const audio = new ObservatoryAudio();
    const ui = new ObservatoryUI(sim, renderer, audio);
    sim.on("sfx", (name) => {
      audio.playSfx(name);
    });
    audio.init();
    const saved = await loadState("oort_factory_save", DEFAULT_SAVE);
    if (saved && typeof saved === "object") {
      if (saved.muted) {
        audio.setMuted(true);
        ui.syncMuteButton();
      }
      if (Array.isArray(saved.completedMissions)) {
        for (const m of saved.completedMissions) sim.completedMissions.add(m);
      }
    }
    const buildSaveSnapshot = () => ({
      schemaVersion: 1,
      highScore: Math.max(saved?.highScore ?? 0, sim.score),
      seenConcepts: Array.from(sim.seenConcepts),
      completedMissions: Array.from(sim.completedMissions),
      muted: audio.isMuted()
    });
    sim.on("mission", () => {
      saveState("oort_factory_save", buildSaveSnapshot());
    });
    registerAutoSave(() => buildSaveSnapshot(), {
      intervalMs: 15e3,
      key: "oort_factory_save"
    });
    let isDraggingStar = false;
    let dragStartPos = { x: 0, y: 0 };
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      if (sim.screen !== "playing" || sim.pausedByModal) return;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const hitComet = renderer.findCometAtScreen(sim, sx, sy);
      if (hitComet) {
        sim.selectComet(hitComet.id);
        audio.playSfx("ui_click");
        if (hitComet.rAU < 18 && renderer.targetZoom < 0.5) {
          ui.setViewPreset("inner");
        }
        return;
      }
      isDraggingStar = true;
      dragStartPos = { x: sx, y: sy };
      renderer.aimStart = { x: sx, y: sy };
      renderer.aimCurrent = { x: sx, y: sy };
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!isDraggingStar) return;
      const rect = canvas.getBoundingClientRect();
      renderer.aimCurrent = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    });
    const finishPointerDrag = (e) => {
      if (!isDraggingStar) return;
      isDraggingStar = false;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      renderer.aimStart = null;
      renderer.aimCurrent = null;
      const { angle } = renderer.screenToAngleAndRadius(dragStartPos.x, dragStartPos.y);
      const dragDx = sx - dragStartPos.x;
      const dragDy = sy - dragStartPos.y;
      const { cx, cy } = renderer.getCenter();
      const cross = (dragStartPos.x - cx) * dragDy - (dragStartPos.y - cy) * dragDx;
      if (renderer.targetZoom > 0.65) {
        ui.setViewPreset("outer");
      }
      sim.triggerPassingStar(angle, cross);
    };
    canvas.addEventListener("pointerup", finishPointerDrag);
    canvas.addEventListener("pointercancel", () => {
      isDraggingStar = false;
      renderer.aimStart = null;
      renderer.aimCurrent = null;
    });
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (sim.screen !== "playing" || sim.pausedByModal) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.14 : -0.14;
        const next = Math.max(0, Math.min(1, renderer.targetZoom + delta));
        renderer.setTargetZoom(next);
        if (next >= 0.75) {
          sim.notifyInnerViewOpened();
        }
      },
      { passive: false }
    );
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        if (sim.hasUnshieldedFlare()) {
          sim.shieldTelemetry();
        } else {
          sim.setTimeWarp(sim.timeWarp === 0 ? 100 : 0);
        }
      } else if (e.key === "1") {
        sim.setTimeWarp(1);
      } else if (e.key === "2") {
        sim.setTimeWarp(10);
      } else if (e.key === "3") {
        sim.setTimeWarp(100);
      } else if (e.key === "4") {
        sim.setTimeWarp(1e3);
      } else if (e.key === "r" || e.key === "R") {
        if (sim.hasUnshieldedFlare()) sim.shieldTelemetry();
      } else if (e.key === "v" || e.key === "V") {
        ui.setViewPreset(renderer.targetZoom < 0.5 ? "inner" : "outer");
      } else if (e.key === "s" || e.key === "S") {
        if (!sim.pausedByModal) sim.triggerPassingStar();
      }
    });
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    const handle = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.score,
          lives: Math.round(sim.signalIntegrity),
          player: {
            activeComets: sim.activeComets.length,
            selectedCometId: sim.selectedCometId,
            viewZoom: Number(renderer.viewZoom.toFixed(3)),
            timeWarp: sim.timeWarp,
            simYears: Math.floor(sim.simYears),
            signalIntegrity: Math.round(sim.signalIntegrity),
            tutorialStep: sim.tutorialStep,
            flareActive: sim.hasUnshieldedFlare()
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
          renderer.render(sim, dt);
        }
        ui.refreshAll();
      },
      pause() {
        sim.setTimeWarp(0);
      },
      resume() {
        if (sim.timeWarp === 0) sim.setTimeWarp(100);
      },
      triggerPassingStar(angleRad) {
        sim.triggerPassingStar(angleRad);
      },
      triggerGalacticTide() {
        sim.triggerGalacticTide();
      },
      triggerSolarFlare() {
        sim.triggerSolarFlare();
      },
      shieldTelemetry() {
        sim.shieldTelemetry();
      },
      setTimeWarp(warp) {
        sim.setTimeWarp(warp);
      },
      setViewZoom(zoom) {
        renderer.setTargetZoom(zoom);
        if (zoom >= 0.75) sim.notifyInnerViewOpened();
      }
    };
    window.game = handle;
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      renderer.render(sim, dt);
      ui.tick(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  bootstrap().catch((err) => {
    console.error("Failed to initialize Oort Cloud Comet Factory:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBDb25jZXB0RGVmaW5pdGlvbiwgQ29uY2VwdElkLCBNaXNzaW9uRGVmaW5pdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREZWZpbml0aW9uPiA9IHtcbiAgb29ydF9jbG91ZDoge1xuICAgIGlkOiAnb29ydF9jbG91ZCcsXG4gICAgdGFnOiAnT1VURVIgU0hFTEwgXHUyMDIyIFVQIFRPIDEwMCwwMDAgQVUnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgT29ydCBDbG91ZCcsXG4gICAgYm9keTpcbiAgICAgICdGYXIgYmV5b25kIHRoZSBmbGF0IHBsYW5lIG9mIHRoZSBwbGFuZXRzIHNpdHMgYSBnaWFudCBzcGhlcmljYWwgYnViYmxlIG9mIHRyaWxsaW9ucyBvZiBmcm96ZW4gY29tZXQgbnVjbGVpIGNhbGxlZCB0aGUgT29ydCBDbG91ZC4gSXQgc3RyZXRjaGVzIG5lYXJseSBoYWxmd2F5IHRvIHRoZSBuZWFyZXN0IHN0YXIhIE91dCBoZXJlLCBpY2ViYWxscyBkcmlmdCBzbG93bHkgaW4gdGhlIGRhcmtcdTIwMTR3YWl0aW5nIGZvciBhIGNvc21pYyBudWRnZS4nLFxuICAgIHZvY2FiVGVybTogJ0FVIChBc3Ryb25vbWljYWwgVW5pdCknLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ1RoZSBhdmVyYWdlIGRpc3RhbmNlIGZyb20gRWFydGggdG8gdGhlIFN1biAoYWJvdXQgOTMgbWlsbGlvbiBtaWxlcykuIEp1cGl0ZXIgaXMgNS4yIEFVIGF3YXksIHdoaWxlIHRoZSBPb3J0IENsb3VkIHJlYWNoZXMgMTAwLDAwMCBBVSEnLFxuICB9LFxuICBncmF2aXRhdGlvbmFsX251ZGdlOiB7XG4gICAgaWQ6ICdncmF2aXRhdGlvbmFsX251ZGdlJyxcbiAgICB0YWc6ICdPUkJJVEFMIERZTkFNSUNTJyxcbiAgICB0aXRsZTogJ1Bhc3NpbmctU3RhciBHcmF2aXRhdGlvbmFsIE51ZGdlJyxcbiAgICBib2R5OlxuICAgICAgJ0V2ZW4gYSBzdGFyIHBhc3NpbmcgbGlnaHQteWVhcnMgYXdheSB0dWdzIGdlbnRseSBvbiBvdXRlciBPb3J0IENsb3VkIGljZWJhbGxzLiBUaGF0IHR1ZyBzbG93cyBhbiBpY2ViYWxsIGRvd24ganVzdCBlbm91Z2ggc28gaXQgY2FuIG5vIGxvbmdlciBzdGF5IGluIGl0cyB3aWRlIG91dGVyIG9yYml0XHUyMDE0YW5kIHRoZSBTdW5cdTIwMTlzIGdyYXZpdHkgcHVsbHMgaXQgaW50byBhIGRyYW1hdGljIGRpdmUgdG93YXJkIHRoZSBpbm5lciBTb2xhciBTeXN0ZW0uJyxcbiAgICB2b2NhYlRlcm06ICdQZXJ0dXJiYXRpb24nLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0EgZ2VudGxlIGdyYXZpdGF0aW9uYWwgcHVzaCBvciBwdWxsIGZyb20gYSBwYXNzaW5nIHN0YXIgb3IgcGxhbmV0IHRoYXQgY2hhbmdlcyBhbiBvYmplY3RcdTIwMTlzIG9yYml0LicsXG4gIH0sXG4gIGZyb3N0X2xpbmVfdGFpbHM6IHtcbiAgICBpZDogJ2Zyb3N0X2xpbmVfdGFpbHMnLFxuICAgIHRhZzogJ0NPTUVUIEFOQVRPTVknLFxuICAgIHRpdGxlOiAnQ3Jvc3NpbmcgdGhlIEZyb3N0IExpbmU6IFR3aW4gVGFpbHMhJyxcbiAgICBib2R5OlxuICAgICAgJ0luc2lkZSBhYm91dCAzLjUgQVUsIHN1bmxpZ2h0IHdhcm1zIHRoZSBmcm96ZW4gaWNlYmFsbCBzbyBpdHMgaWNlIHR1cm5zIHN0cmFpZ2h0IGludG8gZ2FzIChzdWJsaW1hdGlvbiksIGNyZWF0aW5nIGEgZ2xvd2luZyBjbG91ZCBjYWxsZWQgYSBjb21hIGFuZCBUV08gZGlzdGluY3QgdGFpbHM6IGEgY3VydmVkIGdvbGRlbi13aGl0ZSBEdXN0IFRhaWwgdHJhaWxpbmcgYmVoaW5kIGl0cyBwYXRoLCBhbmQgYSBzdHJhaWdodCBlbGVjdHJpYy1ibHVlIElvbiBUYWlsIGJsb3duIGRpcmVjdGx5IGF3YXkgZnJvbSB0aGUgU3VuIGJ5IHRoZSBzb2xhciB3aW5kIScsXG4gICAgdm9jYWJUZXJtOiAnUGVyaWhlbGlvbiAmIEZyb3N0IExpbmUnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ1RoZSBGcm9zdCBMaW5lIGlzIHdoZXJlIHN1bmxpZ2h0IGJlY29tZXMgd2FybSBlbm91Z2ggdG8gdmFwb3JpemUgd2F0ZXIgaWNlLiBQZXJpaGVsaW9uIGlzIGEgY29tZXRcdTIwMTlzIGNsb3Nlc3Qgc3dpbmcgcGFzdCB0aGUgU3VuLicsXG4gIH0sXG4gIGp1cGl0ZXJfc2xpbmdzaG90OiB7XG4gICAgaWQ6ICdqdXBpdGVyX3NsaW5nc2hvdCcsXG4gICAgdGFnOiAnUExBTkVUQVJZIEdSQVZJVFknLFxuICAgIHRpdGxlOiAnSnVwaXRlclx1MjAxOXMgR3Jhdml0YXRpb25hbCBTbGluZ3Nob3QnLFxuICAgIGJvZHk6XG4gICAgICAnSnVwaXRlciBob2xkcyBtb3JlIG1hc3MgdGhhbiBhbGwgb3RoZXIgcGxhbmV0cyBjb21iaW5lZCEgV2hlbiBhIGRpdmluZyBjb21ldCBwYXNzZXMgbmVhciBKdXBpdGVyLCB0aGUgZ2lhbnQgcGxhbmV0XHUyMDE5cyBncmF2aXR5IGFjdHMgbGlrZSBhIGNvc21pYyBwaW5iYWxsIGJ1bXBlclx1MjAxNGVpdGhlciBjYXB0dXJpbmcgdGhlIGNvbWV0IGludG8gYSBzaG9ydGVyIG9yYml0IG9yIGZsaW5naW5nIGl0IHJpZ2h0IG91dCBvZiB0aGUgU29sYXIgU3lzdGVtIGZvcmV2ZXIuJyxcbiAgICB2b2NhYlRlcm06ICdFY2NlbnRyaWNpdHkgKGUpJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdBIG51bWJlciBkZXNjcmliaW5nIG9yYml0IHNoYXBlOiAwIGlzIGEgcGVyZmVjdCBjaXJjbGUsIDAuOSsgaXMgYSBzdHJldGNoZWQgb3ZhbCwgYW5kIDEuMCBvciBoaWdoZXIgbWVhbnMgYSBvbmUtd2F5IGVzY2FwZSBwYXRoIScsXG4gIH0sXG4gIHNvbGFyX2ZsYXJlOiB7XG4gICAgaWQ6ICdzb2xhcl9mbGFyZScsXG4gICAgdGFnOiAnU1BBQ0UgV0VBVEhFUicsXG4gICAgdGl0bGU6ICdTb2xhciBGbGFyZSBXYXZlIERldGVjdGVkIScsXG4gICAgYm9keTpcbiAgICAgICdUaGUgU3VuIG9jY2FzaW9uYWxseSBibGFzdHMgb3V0IHdhdmVzIG9mIGNoYXJnZWQgcGFydGljbGVzIGNhbGxlZCBTb2xhciBGbGFyZXMuIEFzIHRoZSB3YXZlIHN3ZWVwcyBvdXR3YXJkLCBpdCByaXBwbGVzIGFuZCBidWZmZXRzIGdsb3dpbmcgYmx1ZSBpb24gdGFpbHNcdTIwMTRhbmQgY3JlYXRlcyByYWRpbyBzdGF0aWMgZm9yIHNwYWNlIG9ic2VydmF0b3JpZXMuIFRhcCBcIlNoaWVsZCAmIFJlY2FsaWJyYXRlXCIgdG8gcHJvdGVjdCB5b3VyIHRlbGVtZXRyeSEnLFxuICAgIHZvY2FiVGVybTogJ1NvbGFyIFdpbmQnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0EgY29udGludW91cyBzdHJlYW0gb2YgY2hhcmdlZCBwYXJ0aWNsZXMgZmxvd2luZyBvdXR3YXJkIGZyb20gdGhlIFN1biBhdCBtaWxsaW9ucyBvZiBtaWxlcyBwZXIgaG91ci4nLFxuICB9LFxuICBnYWxhY3RpY190aWRlOiB7XG4gICAgaWQ6ICdnYWxhY3RpY190aWRlJyxcbiAgICB0YWc6ICdNSUxLWSBXQVkgR1JBVklUWScsXG4gICAgdGl0bGU6ICdHYWxhY3RpYyBUaWRlIFB1bHNlJyxcbiAgICBib2R5OlxuICAgICAgJ091ciBlbnRpcmUgU29sYXIgU3lzdGVtIG9yYml0cyB0aGUgY2VudGVyIG9mIHRoZSBNaWxreSBXYXkgZ2FsYXh5LiBUaGUgY29tYmluZWQgZ3Jhdml0eSBvZiBiaWxsaW9ucyBvZiBzdGFycyBpbiB0aGUgZ2FsYWN0aWMgZGlzayBnZW50bHkgc3F1ZWV6ZXMgdGhlIG91dGVyIE9vcnQgQ2xvdWRcdTIwMTRzZW5kaW5nIG11bHRpcGxlIGFuY2llbnQgaWNlYmFsbHMgZGl2aW5nIGlud2FyZCB0b2dldGhlciBsaWtlIGEgY29tZXQgc2hvd2VyIScsXG4gICAgdm9jYWJUZXJtOiAnR2FsYWN0aWMgVGlkZScsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnVGhlIHN1YnRsZSBzdHJldGNoaW5nIGFuZCBzcXVlZXppbmcgZm9yY2UgZnJvbSB0aGUgTWlsa3kgV2F5IGdhbGF4eVx1MjAxOXMgZ3Jhdml0eSBhY3Rpbmcgb24gdGhlIGRpc3RhbnQgZWRnZXMgb2Ygb3VyIFNvbGFyIFN5c3RlbS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfT1JERVI6IENvbmNlcHRJZFtdID0gW1xuICAnb29ydF9jbG91ZCcsXG4gICdncmF2aXRhdGlvbmFsX251ZGdlJyxcbiAgJ2Zyb3N0X2xpbmVfdGFpbHMnLFxuICAnanVwaXRlcl9zbGluZ3Nob3QnLFxuICAnc29sYXJfZmxhcmUnLFxuICAnZ2FsYWN0aWNfdGlkZScsXG5dO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25EZWZpbml0aW9uW10gPSBbXG4gIHsgaWQ6ICdudWRnZV9maXJzdCcsIHRpdGxlOiAnTnVkZ2UgYW4gb3V0ZXIgY29tZXQgd2l0aCBhIFBhc3NpbmcgU3RhcicsIHBvaW50czogMTAwIH0sXG4gIHsgaWQ6ICd0d2luX3RhaWxzJywgdGl0bGU6ICdJZ25pdGUgVHdpbiBUYWlscyBpbnNpZGUgdGhlIEZyb3N0IExpbmUnLCBwb2ludHM6IDE1MCB9LFxuICB7IGlkOiAncGVyaWhlbGlvbl9zd2luZycsIHRpdGxlOiAnVHJhY2sgYSBjb21ldCBzd2luZ2luZyBwYXN0IFBlcmloZWxpb24nLCBwb2ludHM6IDE1MCB9LFxuICB7IGlkOiAnanVwaXRlcl9ncmF2aXR5JywgdGl0bGU6ICdPYnNlcnZlIGEgSnVwaXRlciBHcmF2aXR5IFNsaW5nc2hvdCcsIHBvaW50czogMjAwIH0sXG4gIHsgaWQ6ICdzaGllbGRfZmxhcmUnLCB0aXRsZTogJ1NoaWVsZCBUZWxlbWV0cnkgZHVyaW5nIGEgU29sYXIgRmxhcmUgV2F2ZScsIHBvaW50czogMjAwIH0sXG4gIHsgaWQ6ICdnYWxhY3RpY19zaG93ZXInLCB0aXRsZTogJ0xhdW5jaCBhIENvbWV0IFNob3dlciB2aWEgR2FsYWN0aWMgVGlkZScsIHBvaW50czogMTUwIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHV0b3JpYWxTdGVwVGV4dChzdGVwOiBudW1iZXIsIGlzVG91Y2g6IGJvb2xlYW4pOiB7IGJhZGdlOiBzdHJpbmc7IGh0bWw6IHN0cmluZyB9IHwgbnVsbCB7XG4gIGNvbnN0IHZlcmIgPSBpc1RvdWNoID8gJ1RhcCcgOiAnQ2xpY2snO1xuICBpZiAoc3RlcCA9PT0gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBiYWRnZTogJ1NURVAgMSAvIDMnLFxuICAgICAgaHRtbDogYDxzdHJvbmc+U2VuZCBhIFBhc3NpbmcgU3Rhcjo8L3N0cm9uZz4gJHt2ZXJifSBhbnl3aGVyZSBvbiB0aGUgZ2xvd2luZyBvdXRlciBPb3J0IHJpbmcgKG9yIHRhcCA8c3Ryb25nPlx1MjYwNSBQYXNzaW5nIFN0YXI8L3N0cm9uZz4pIHRvIG51ZGdlIGljeSBjb21ldHMgdG93YXJkIHRoZSBTdW4uYCxcbiAgICB9O1xuICB9XG4gIGlmIChzdGVwID09PSAxKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGJhZGdlOiAnU1RFUCAyIC8gMycsXG4gICAgICBodG1sOiBgPHN0cm9uZz5XYXJwIENvc21pYyBUaW1lOjwvc3Ryb25nPiBTZWxlY3QgPHN0cm9uZz4xMDB4PC9zdHJvbmc+IG9yIDxzdHJvbmc+MTAwMHg8L3N0cm9uZz4gYXQgdGhlIGJvdHRvbSByaWdodCB0byB3YXRjaCBhIG1pbGxpb24teWVhciBkaXZlIHVuZm9sZCBpbiBzZWNvbmRzIWAsXG4gICAgfTtcbiAgfVxuICBpZiAoc3RlcCA9PT0gMikge1xuICAgIHJldHVybiB7XG4gICAgICBiYWRnZTogJ1NURVAgMyAvIDMnLFxuICAgICAgaHRtbDogYDxzdHJvbmc+SW5zcGVjdCBUd2luIFRhaWxzICZhbXA7IEp1cGl0ZXI6PC9zdHJvbmc+IFN3aXRjaCB0byA8c3Ryb25nPklubmVyIFN1biAmYW1wOyBKdXBpdGVyPC9zdHJvbmc+IHZpZXcgdG8gc2VlIGR1c3QgJmFtcDsgYmx1ZSBpb24gdGFpbHMgaWduaXRlIHBhc3QgdGhlIEZyb3N0IExpbmUhYCxcbiAgICB9O1xuICB9XG4gIHJldHVybiBudWxsO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBBY3RpdmVDb21ldCxcbiAgQ29uY2VwdElkLFxuICBEb3JtYW50TnVjbGV1cyxcbiAgR2FsYWN0aWNUaWRlV2F2ZSxcbiAgR2FtZVNjcmVlbixcbiAgTWlzc2lvbklkLFxuICBQYXNzaW5nU3RhcixcbiAgUGxhbmV0LFxuICBTb2xhckZsYXJlV2F2ZSxcbiAgVGVsZW1ldHJ5TG9nRW50cnksXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5cbmNvbnN0IE1VX1NVTiA9IDM5LjQ3ODQxNzY7IC8vIDQgKiBwaV4yIEFVXjMgLyB5cl4yXG5jb25zdCBGUk9TVF9MSU5FX0FVID0gMy41O1xuY29uc3QgSU5ORVJfUEhZU0lDU19BVSA9IDI0LjA7XG5jb25zdCBTVEFSX05BTUVTID0gW1xuICAnV2FuZGVyZXIgSEQtNDA5MScsXG4gICdSZWQgRHdhcmYgSy0xNycsXG4gICdBbWJlciBTdGFyIFYtODgnLFxuICAnRHJpZnRlciBHbC03MTknLFxuICAnSGFsbyBTdGFyIE0tNDInLFxuICAnTmVpZ2hib3IgTC0yMDQnLFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBjb25jZXB0OiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgbWlzc2lvbjogKGlkOiBNaXNzaW9uSWQsIHBvaW50czogbnVtYmVyKSA9PiB2b2lkO1xuICBzZng6IChuYW1lOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGxvZzogKGVudHJ5OiBUZWxlbWV0cnlMb2dFbnRyeSkgPT4gdm9pZDtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHNpbVllYXJzID0gMDtcbiAgdGltZVdhcnAgPSAxMDA7XG4gIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgc2NvcmUgPSAwO1xuICBzaWduYWxJbnRlZ3JpdHkgPSAxMDA7XG4gIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAsIDEsIDIsIDMgKGRvbmUpXG5cbiAgZG9ybWFudE51Y2xlaTogRG9ybWFudE51Y2xldXNbXSA9IFtdO1xuICBwbGFuZXRzOiBQbGFuZXRbXSA9IFtdO1xuICBhY3RpdmVDb21ldHM6IEFjdGl2ZUNvbWV0W10gPSBbXTtcbiAgcGFzc2luZ1N0YXJzOiBQYXNzaW5nU3RhcltdID0gW107XG4gIGdhbGFjdGljV2F2ZXM6IEdhbGFjdGljVGlkZVdhdmVbXSA9IFtdO1xuICBzb2xhckZsYXJlczogU29sYXJGbGFyZVdhdmVbXSA9IFtdO1xuICBsb2dzOiBUZWxlbWV0cnlMb2dFbnRyeVtdID0gW107XG5cbiAgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIGNvbXBsZXRlZE1pc3Npb25zID0gbmV3IFNldDxNaXNzaW9uSWQ+KCk7XG4gIHNlbGVjdGVkQ29tZXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBjb21ldENvdW50ZXIgPSAxO1xuICBwcml2YXRlIHN0YXJDb3VudGVyID0gMTtcbiAgcHJpdmF0ZSB3YXZlQ291bnRlciA9IDE7XG4gIHByaXZhdGUgZmxhcmVDb3VudGVyID0gMTtcbiAgcHJpdmF0ZSBsb2dDb3VudGVyID0gMTtcbiAgcHJpdmF0ZSBmbGFyZUNvb2xkb3duID0gMjY7IC8vIHNlY29uZHMgb2YgYWN0aXZlIGdhbWVwbGF5IGJlZm9yZSBmaXJzdCBmbGFyZVxuICBwcml2YXRlIHNoaWVsZEJvb3N0VGltZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5pbml0UGxhbmV0cygpO1xuICAgIHRoaXMuaW5pdERvcm1hbnRDbG91ZCgpO1xuICAgIC8vIFNlZWQgb25lIGdlbnRsZSBiYWNrZ3JvdW5kIGRlbW8gY29tZXQgb24gdGl0bGUgc2NyZWVuIHNvIHRoZSBjb3Ntb3MgZmVlbHMgYWxpdmUgaW1tZWRpYXRlbHlcbiAgICB0aGlzLnNwYXduRGVtb0NvbWV0KCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRQbGFuZXRzKCk6IHZvaWQge1xuICAgIHRoaXMucGxhbmV0cyA9IFtcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ01lcmN1cnknLFxuICAgICAgICBvcmJpdEFVOiAwLjM5LFxuICAgICAgICBhbmdsZTogMC41LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IChNYXRoLlBJICogMikgLyAwLjI0MSxcbiAgICAgICAgcmFkaXVzUHg6IDIuNSxcbiAgICAgICAgY29sb3I6ICcjYjhiMmE2JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAncmdiYSgxODQsIDE3OCwgMTY2LCAwLjQ1KScsXG4gICAgICAgIG11OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ1ZlbnVzJyxcbiAgICAgICAgb3JiaXRBVTogMC43MixcbiAgICAgICAgYW5nbGU6IDIuMSxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAoTWF0aC5QSSAqIDIpIC8gMC42MTUsXG4gICAgICAgIHJhZGl1c1B4OiAzLjUsXG4gICAgICAgIGNvbG9yOiAnI2YyZDM5OScsXG4gICAgICAgIGdsb3dDb2xvcjogJ3JnYmEoMjQyLCAyMTEsIDE1MywgMC41KScsXG4gICAgICAgIG11OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0VhcnRoJyxcbiAgICAgICAgb3JiaXRBVTogMS4wLFxuICAgICAgICBhbmdsZTogMy44LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IE1hdGguUEkgKiAyLFxuICAgICAgICByYWRpdXNQeDogNC4wLFxuICAgICAgICBjb2xvcjogJyM1ZWNiZmYnLFxuICAgICAgICBnbG93Q29sb3I6ICdyZ2JhKDk0LCAyMDMsIDI1NSwgMC42NSknLFxuICAgICAgICBtdTogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdNYXJzJyxcbiAgICAgICAgb3JiaXRBVTogMS41MixcbiAgICAgICAgYW5nbGU6IDUuMCxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAoTWF0aC5QSSAqIDIpIC8gMS44ODEsXG4gICAgICAgIHJhZGl1c1B4OiAzLjIsXG4gICAgICAgIGNvbG9yOiAnI2U4N2E1OCcsXG4gICAgICAgIGdsb3dDb2xvcjogJ3JnYmEoMjMyLCAxMjIsIDg4LCAwLjU1KScsXG4gICAgICAgIG11OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0p1cGl0ZXInLFxuICAgICAgICBvcmJpdEFVOiA1LjIsXG4gICAgICAgIGFuZ2xlOiAxLjE1LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IChNYXRoLlBJICogMikgLyAxMS44NixcbiAgICAgICAgcmFkaXVzUHg6IDguNSxcbiAgICAgICAgY29sb3I6ICcjZjBiODc4JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAncmdiYSgyNDAsIDE4NCwgMTIwLCAwLjcyKScsXG4gICAgICAgIG11OiBNVV9TVU4gKiAwLjE2LCAvLyBFbmhhbmNlZCBlZHVjYXRpb25hbCBncmF2aXR5IHdlbGwgZm9yIHZpc2libGUgc2xpbmdzaG90cy9jYXB0dXJlc1xuICAgICAgICBpc0p1cGl0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBuYW1lOiAnU2F0dXJuJyxcbiAgICAgICAgb3JiaXRBVTogOS41NCxcbiAgICAgICAgYW5nbGU6IDQuMyxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAoTWF0aC5QSSAqIDIpIC8gMjkuNDUsXG4gICAgICAgIHJhZGl1c1B4OiA3LjAsXG4gICAgICAgIGNvbG9yOiAnI2U1ZDRhMScsXG4gICAgICAgIGdsb3dDb2xvcjogJ3JnYmEoMjI5LCAyMTIsIDE2MSwgMC41KScsXG4gICAgICAgIG11OiAwLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RG9ybWFudENsb3VkKCk6IHZvaWQge1xuICAgIHRoaXMuZG9ybWFudE51Y2xlaSA9IFtdO1xuICAgIGNvbnN0IGNvdW50ID0gMzQwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgLy8gRGlzdHJpYnV0ZSBpbiBzcGhlcmljYWwgc2hlbGwgcHJvamVjdGlvbiBiZXR3ZWVuIDIsNDAwIEFVIGFuZCA5OCwwMDAgQVVcbiAgICAgIGNvbnN0IHQgPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgY29uc3QgckFVID0gMjQwMCAqIE1hdGgucG93KDk4MDAwIC8gMjQwMCwgTWF0aC5wb3codCwgMC43OCkpO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBsYXllclogPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyO1xuICAgICAgdGhpcy5kb3JtYW50TnVjbGVpLnB1c2goe1xuICAgICAgICBpZDogaSArIDEsXG4gICAgICAgIHJBVSxcbiAgICAgICAgYW5nbGUsXG4gICAgICAgIGFuZ3VsYXJTcGVlZDogKDAuMDA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMDE1KSAqIChNYXRoLnJhbmRvbSgpIDwgMC44NSA/IDEgOiAtMSksXG4gICAgICAgIHNpemU6IDEuMCArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICAgIGJyaWdodG5lc3M6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC42NSxcbiAgICAgICAgbGF5ZXJaLFxuICAgICAgICBudWRnZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRlbW9Db21ldCgpOiB2b2lkIHtcbiAgICAvLyBBIHNjZW5pYyBiYWNrZ3JvdW5kIGNvbWV0IGFwcHJvYWNoaW5nIHRoZSBGcm9zdCBMaW5lIHNvIHR3aW4gdGFpbHMgc2hpbmUgZWFybHlcbiAgICB0aGlzLmNyZWF0ZURpdmluZ0NvbWV0KDQuNSwgMC44NSwgMC43MiwgdHJ1ZSk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKCdvb3J0X2Nsb3VkJyk7XG4gICAgdGhpcy5hZGRMb2coJ09ic2VydmF0b3J5IG9ubGluZS4gU2Nhbm5pbmcgT29ydCBDbG91ZCBzaGVsbCBvdXQgdG8gMTAwLDAwMCBBVSAoMSBBVSA9IEVhcnRoLVN1biBkaXN0YW5jZSkuJywgJ2N5YW4nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2V0VGltZVdhcnAod2FycDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lV2FycCA9IHdhcnA7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHdhcnAgPj0gMTAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBub3RpZnlJbm5lclZpZXdPcGVuZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmFkZExvZygnVHV0b3JpYWwgY29tcGxldGUhIENvbnRpbnVlIHRyYWNraW5nIGNvbWV0cyBhbmQgbG9nZ2luZyBkaXNjb3Zlcmllcy4nLCAnZ29sZCcpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0JywgaWQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBkaXNtaXNzQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBjb21wbGV0ZU1pc3Npb24oaWQ6IE1pc3Npb25JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbXBsZXRlZE1pc3Npb25zLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLmNvbXBsZXRlZE1pc3Npb25zLmFkZChpZCk7XG4gICAgY29uc3QgZGVmID0gTUlTU0lPTlMuZmluZCgobSkgPT4gbS5pZCA9PT0gaWQpO1xuICAgIGNvbnN0IHB0cyA9IGRlZiA/IGRlZi5wb2ludHMgOiAxMDA7XG4gICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgdGhpcy5hZGRMb2coYE1pbGVzdG9uZSBDb21wbGV0ZSAoKyR7cHRzfSBwdHMpOiAke2RlZj8udGl0bGUgPz8gaWR9YCwgJ2dvbGQnKTtcbiAgICB0aGlzLmVtaXQoJ21pc3Npb24nLCBpZCwgcHRzKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgYWRkTG9nKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogVGVsZW1ldHJ5TG9nRW50cnlbJ3RvbmUnXSA9ICdjeWFuJyk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5OiBUZWxlbWV0cnlMb2dFbnRyeSA9IHtcbiAgICAgIGlkOiB0aGlzLmxvZ0NvdW50ZXIrKyxcbiAgICAgIHllYXJMYWJlbDogdGhpcy5mb3JtYXRTaW1ZZWFyKCksXG4gICAgICBtZXNzYWdlLFxuICAgICAgdG9uZSxcbiAgICB9O1xuICAgIHRoaXMubG9ncy51bnNoaWZ0KGVudHJ5KTtcbiAgICBpZiAodGhpcy5sb2dzLmxlbmd0aCA+IDI0KSB7XG4gICAgICB0aGlzLmxvZ3MucG9wKCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnbG9nJywgZW50cnkpO1xuICB9XG5cbiAgZm9ybWF0U2ltWWVhcigpOiBzdHJpbmcge1xuICAgIGNvbnN0IHkgPSBNYXRoLmZsb29yKHRoaXMuc2ltWWVhcnMpO1xuICAgIGlmICh5ID49IDFfMDAwXzAwMCkgcmV0dXJuIGBZciAkeyh5IC8gMV8wMDBfMDAwKS50b0ZpeGVkKDIpfU1gO1xuICAgIGlmICh5ID49IDEwMDApIHJldHVybiBgWXIgJHsoeSAvIDEwMDApLnRvRml4ZWQoMSl9a2A7XG4gICAgcmV0dXJuIGBZciAke3l9YDtcbiAgfVxuXG4gIHRyaWdnZXJQYXNzaW5nU3RhcihhbmdsZVJhZD86IG51bWJlciwgdGFyZ2V0QW5nbGVWZWw/OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBXaGVuIHRyaWdnZXJlZCBmcm9tIHRoZSBIVUQgYnV0dG9uLCBwbGFjZSBhbG9uZyB0aGUgb3BlbiBsZWZ0L3VwcGVyLWxlZnQgYXJjIGNsZWFyIG9mIHRoZSB0ZWxlbWV0cnkgZHJhd2VyXG4gICAgY29uc3QgYW5nbGUgPSBhbmdsZVJhZCAhPT0gdW5kZWZpbmVkID8gYW5nbGVSYWQgOiAyLjEgKyBNYXRoLnJhbmRvbSgpICogMi4yO1xuICAgIC8vIFN0YXIgZ2xpZGVzIHRhbmdlbnRpYWxseSBwYXN0IHRoZSBvdXRlciBPb3J0IENsb3VkICh+NjgsMDAwIEFVKVxuICAgIGNvbnN0IHN0YXJ0UiA9IDgyMDAwO1xuICAgIGNvbnN0IHRhbmdlbnQgPSBhbmdsZSArIE1hdGguUEkgKiAwLjUgKiAodGFyZ2V0QW5nbGVWZWwgIT09IHVuZGVmaW5lZCAmJiB0YXJnZXRBbmdsZVZlbCA8IDAgPyAtMSA6IDEpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGguY29zKGFuZ2xlIC0gMC41NSkgKiBzdGFydFI7XG4gICAgY29uc3Qgc3RhcnRZID0gTWF0aC5zaW4oYW5nbGUgLSAwLjU1KSAqIHN0YXJ0UjtcbiAgICBjb25zdCBlbmRYID0gTWF0aC5jb3MoYW5nbGUgKyAwLjU1KSAqIHN0YXJ0UjtcbiAgICBjb25zdCBlbmRZID0gTWF0aC5zaW4oYW5nbGUgKyAwLjU1KSAqIHN0YXJ0UjtcbiAgICBjb25zdCBtYXhMaWZlID0gNC42O1xuICAgIGNvbnN0IHZ4ID0gKGVuZFggLSBzdGFydFgpIC8gbWF4TGlmZTtcbiAgICBjb25zdCB2eSA9IChlbmRZIC0gc3RhcnRZKSAvIG1heExpZmU7XG4gICAgY29uc3QgbmFtZSA9IFNUQVJfTkFNRVNbKHRoaXMuc3RhckNvdW50ZXIgLSAxKSAlIFNUQVJfTkFNRVMubGVuZ3RoXTtcbiAgICBjb25zdCBwYWxldHRlID0gWycjZmZkNDc5JywgJyNmZjlmNjgnLCAnIzliZTJmZicsICcjZmZlOGE4J107XG5cbiAgICBjb25zdCBzdGFyOiBQYXNzaW5nU3RhciA9IHtcbiAgICAgIGlkOiB0aGlzLnN0YXJDb3VudGVyKyssXG4gICAgICBuYW1lLFxuICAgICAgeDogc3RhcnRYLFxuICAgICAgeTogc3RhcnRZLFxuICAgICAgdng6IHZ4IHx8IE1hdGguY29zKHRhbmdlbnQpICogMTgwMDAsXG4gICAgICB2eTogdnkgfHwgTWF0aC5zaW4odGFuZ2VudCkgKiAxODAwMCxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlLFxuICAgICAgY29sb3I6IHBhbGV0dGVbKHRoaXMuc3RhckNvdW50ZXIgLSAxKSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIGluZmx1ZW5jZUFVOiAzNDAwMCxcbiAgICAgIG51ZGdlZENvdW50OiAwLFxuICAgICAgcHVsc2VQaGFzZTogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5wYXNzaW5nU3RhcnMucHVzaChzdGFyKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdGFyX251ZGdlJyk7XG4gICAgdGhpcy5hZGRMb2coYFBhc3Npbmcgc3RhciAke25hbWV9IHNraW1taW5nIG91dGVyIE9vcnQgQ2xvdWQgc2hlbGwuYCwgJ2N5YW4nKTtcblxuICAgIC8vIEltbWVkaWF0ZWx5IG51ZGdlIDEtMiBuZWFyZXN0IGRvcm1hbnQgaWNlYmFsbHMgbmVhciB0aGUgZW50cnkgcG9pbnQgc28gcGxheWVyIGdldHMgY3Jpc3AgaW5zdGFudCBmZWVkYmFja1xuICAgIHRoaXMubnVkZ2VOZWFyQW5nbGUoYW5nbGUsIDIpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdudWRnZV9maXJzdCcpO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2dyYXZpdGF0aW9uYWxfbnVkZ2UnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgdHJpZ2dlckdhbGFjdGljVGlkZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJO1xuICAgIHRoaXMuZ2FsYWN0aWNXYXZlcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLndhdmVDb3VudGVyKyssXG4gICAgICBhbmdsZSxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2dhbGFjdGljX3RpZGUnKTtcbiAgICB0aGlzLmFkZExvZygnR2FsYWN0aWMgVGlkZSBwdWxzZSBzcXVlZXppbmcgdGhlIE9vcnQgQ2xvdWQgXHUyMDE0IGxhdW5jaGluZyBhIGNvbWV0IHNob3dlciEnLCAndmlvbGV0Jyk7XG5cbiAgICAvLyBMYXVuY2ggMyBjb21ldHMgZnJvbSBvcHBvc2l0ZSB0aWRhbCBsb2Jlc1xuICAgIHRoaXMubnVkZ2VOZWFyQW5nbGUoYW5nbGUsIDIpO1xuICAgIHRoaXMubnVkZ2VOZWFyQW5nbGUoYW5nbGUgKyBNYXRoLlBJLCAyKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIH1cbiAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbignbnVkZ2VfZmlyc3QnKTtcbiAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbignZ2FsYWN0aWNfc2hvd2VyJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnZ2FsYWN0aWNfdGlkZScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIG51ZGdlTmVhckFuZ2xlKHRhcmdldEFuZ2xlOiBudW1iZXIsIG1heENvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBLZWVwIGFjdGl2ZSBjb21ldHMgY2FwcGVkIGF0IGEgdGlkeSAxMiBmb3IgY3Jpc3AgcmVhZGFiaWxpdHkgJiBwZXJmb3JtYW5jZVxuICAgIGlmICh0aGlzLmFjdGl2ZUNvbWV0cy5sZW5ndGggPj0gMTIpIHtcbiAgICAgIGNvbnN0IG9sZGVzdCA9IHRoaXMuYWN0aXZlQ29tZXRzLmZpbmQoKGMpID0+IGMuaWQgIT09IHRoaXMuc2VsZWN0ZWRDb21ldElkKSA/PyB0aGlzLmFjdGl2ZUNvbWV0c1swXTtcbiAgICAgIGlmIChvbGRlc3QpIG9sZGVzdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5hY3RpdmVDb21ldHMgPSB0aGlzLmFjdGl2ZUNvbWV0cy5maWx0ZXIoKGMpID0+IGMuYWxpdmUpO1xuICAgIH1cblxuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmRvcm1hbnROdWNsZWlcbiAgICAgIC5maWx0ZXIoKG4pID0+ICFuLm51ZGdlZClcbiAgICAgIC5tYXAoKG4pID0+IHtcbiAgICAgICAgbGV0IGRpZmYgPSBNYXRoLmFicyhuLmFuZ2xlIC0gdGFyZ2V0QW5nbGUpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgICAgaWYgKGRpZmYgPiBNYXRoLlBJKSBkaWZmID0gTWF0aC5QSSAqIDIgLSBkaWZmO1xuICAgICAgICByZXR1cm4geyBuLCBkaWZmIH07XG4gICAgICB9KVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGEuZGlmZiAtIGIuZGlmZik7XG5cbiAgICBsZXQgc3Bhd25lZCA9IDA7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGNhbmRpZGF0ZXMpIHtcbiAgICAgIGlmIChzcGF3bmVkID49IG1heENvdW50KSBicmVhaztcbiAgICAgIGNvbnN0IG4gPSBpdGVtLm47XG4gICAgICBuLm51ZGdlZCA9IHRydWU7XG4gICAgICAvLyBUYXJnZXQgcGVyaWhlbGlvbiBpbnNpZGUgdGhlIEZyb3N0IExpbmUgKDAuNDUgQVUgdG8gMi40IEFVKSwgb2NjYXNpb25hbGx5IGFpbWluZyBuZWFyIEp1cGl0ZXIncyBsYW5lXG4gICAgICBjb25zdCBwZXJpaGVsaW9uVGFyZ2V0ID0gc3Bhd25lZCA9PT0gMCA/IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMS4xIDogMS4wICsgTWF0aC5yYW5kb20oKSAqIDEuODtcbiAgICAgIGNvbnN0IGNvbWV0ID0gdGhpcy5jcmVhdGVEaXZpbmdDb21ldChuLnJBVSwgbi5hbmdsZSwgcGVyaWhlbGlvblRhcmdldCwgZmFsc2UpO1xuICAgICAgaWYgKCF0aGlzLnNlbGVjdGVkQ29tZXRJZCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ29tZXRJZCA9IGNvbWV0LmlkO1xuICAgICAgfVxuICAgICAgc3Bhd25lZCsrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRGl2aW5nQ29tZXQoXG4gICAgc3RhcnRSQVU6IG51bWJlcixcbiAgICBhbmdsZTogbnVtYmVyLFxuICAgIHRhcmdldFBlcmloZWxpb25BVTogbnVtYmVyLFxuICAgIGlzRGVtbzogYm9vbGVhblxuICApOiBBY3RpdmVDb21ldCB7XG4gICAgY29uc3QgeCA9IE1hdGguY29zKGFuZ2xlKSAqIHN0YXJ0UkFVO1xuICAgIGNvbnN0IHkgPSBNYXRoLnNpbihhbmdsZSkgKiBzdGFydFJBVTtcblxuICAgIC8vIENvbXB1dGUgcmVhbGlzdGljIGluYm91bmQgZWxsaXB0aWNhbCB2ZWxvY2l0eSBmb3IgYXBoZWxpb24gPSBzdGFydFJBVSwgcGVyaWhlbGlvbiA9IHRhcmdldFBlcmloZWxpb25BVVxuICAgIGNvbnN0IGEgPSAoc3RhcnRSQVUgKyB0YXJnZXRQZXJpaGVsaW9uQVUpICogMC41O1xuICAgIC8vIFNwZWVkIGF0IHIgPSBzdGFydFJBVTogdmlzLXZpdmEgdl4yID0gbXUgKiAoMi9yIC0gMS9hKVxuICAgIC8vIFRhbmdlbnRpYWwgY29tcG9uZW50IGggLyByIHdoZXJlIGggPSBzcXJ0KG11ICogYSAqICgxIC0gZV4yKSkgPSBzcXJ0KG11ICogMiAqIHEgKiBRIC8gKHEgKyBRKSlcbiAgICBjb25zdCBoID0gTWF0aC5zcXJ0KChNVV9TVU4gKiAyICogdGFyZ2V0UGVyaWhlbGlvbkFVICogc3RhcnRSQVUpIC8gKHRhcmdldFBlcmloZWxpb25BVSArIHN0YXJ0UkFVKSk7XG4gICAgY29uc3QgdlRhbmdlbnRpYWwgPSBoIC8gc3RhcnRSQVU7XG4gICAgLy8gR2l2ZSBhIGdlbnRsZSBpbndhcmQgcmFkaWFsIGtpY2sgaWYgc3RhcnRpbmcgZmFyIG91dCBzbyB0aGUgcGx1bmdlIGJlZ2lucyBzbW9vdGhseVxuICAgIGNvbnN0IHZSYWRpYWwgPSBzdGFydFJBVSA+IElOTkVSX1BIWVNJQ1NfQVUgPyAtTWF0aC5zcXJ0KE1VX1NVTiAvIHN0YXJ0UkFVKSAqIDAuNjUgOiAtTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDEsIE1VX1NVTiAqICgyIC8gc3RhcnRSQVUgLSAxIC8gYSkgLSB2VGFuZ2VudGlhbCAqIHZUYW5nZW50aWFsKSk7XG5cbiAgICBjb25zdCBkaXJTaWduID0gTWF0aC5yYW5kb20oKSA8IDAuNyA/IDEgOiAtMTtcbiAgICBjb25zdCB1eCA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICBjb25zdCB1eSA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCB0eCA9IC11eSAqIGRpclNpZ247XG4gICAgY29uc3QgdHkgPSB1eCAqIGRpclNpZ247XG5cbiAgICBjb25zdCB2eCA9IHV4ICogdlJhZGlhbCArIHR4ICogdlRhbmdlbnRpYWw7XG4gICAgY29uc3QgdnkgPSB1eSAqIHZSYWRpYWwgKyB0eSAqIHZUYW5nZW50aWFsO1xuXG4gICAgY29uc3QgbGV0dGVyID0gU3RyaW5nLmZyb21DaGFyQ29kZSg2NSArICgodGhpcy5jb21ldENvdW50ZXIgLSAxKSAlIDI2KSk7XG4gICAgY29uc3QgaWQgPSBpc0RlbW8gPyAnQy8yMDI2LURFTU8nIDogYEMvMjAyNi0ke2xldHRlcn0ke3RoaXMuY29tZXRDb3VudGVyfWA7XG4gICAgaWYgKCFpc0RlbW8pIHRoaXMuY29tZXRDb3VudGVyKys7XG5cbiAgICBjb25zdCBjb21ldDogQWN0aXZlQ29tZXQgPSB7XG4gICAgICBpZCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdngsXG4gICAgICB2eSxcbiAgICAgIHJBVTogc3RhcnRSQVUsXG4gICAgICBwZXJpaGVsaW9uQVU6IHRhcmdldFBlcmloZWxpb25BVSxcbiAgICAgIG1pblJlY29yZGVkQVU6IHN0YXJ0UkFVLFxuICAgICAgZWNjZW50cmljaXR5OiAoc3RhcnRSQVUgLSB0YXJnZXRQZXJpaGVsaW9uQVUpIC8gKHN0YXJ0UkFVICsgdGFyZ2V0UGVyaWhlbGlvbkFVKSxcbiAgICAgIHBlcmlvZFllYXJzOiBNYXRoLnBvdyhhLCAxLjUpLFxuICAgICAgb3JiaXRDbGFzczogJ0xvbmctUGVyaW9kJyxcbiAgICAgIHRhaWxTdGF0ZTogc3RhcnRSQVUgPCBGUk9TVF9MSU5FX0FVID8gJ1R3aW4gVGFpbHMnIDogJ0Rvcm1hbnQnLFxuICAgICAgdGFpbEludGVuc2l0eTogc3RhcnRSQVUgPCBGUk9TVF9MSU5FX0FVID8gMC42IDogMCxcbiAgICAgIGlvbkJ1ZmZldDogMCxcbiAgICAgIHRyYWlsOiBbeyB4LCB5IH1dLFxuICAgICAgZHVzdFRyYWlsOiBbXSxcbiAgICAgIGhhc0Nyb3NzZWRGcm9zdExpbmU6IHN0YXJ0UkFVIDwgRlJPU1RfTElORV9BVSxcbiAgICAgIGhhc1Bhc3NlZFBlcmloZWxpb246IGZhbHNlLFxuICAgICAganVwaXRlckludGVyYWN0aW9uOiAnbm9uZScsXG4gICAgICBhZ2VTaW1ZZWFyczogMCxcbiAgICAgIGFsaXZlOiB0cnVlLFxuICAgICAgY29sb3JIdWU6IDE5MiArIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICB9O1xuXG4gICAgdGhpcy5hY3RpdmVDb21ldHMucHVzaChjb21ldCk7XG4gICAgaWYgKCFpc0RlbW8pIHtcbiAgICAgIHRoaXMuYWRkTG9nKFxuICAgICAgICBgVHJhY2tpbmcgJHtpZH06IG51ZGdlZCBhdCAke01hdGgucm91bmQoc3RhcnRSQVUpLnRvTG9jYWxlU3RyaW5nKCl9IEFVICh0YXJnZXQgcGVyaWhlbGlvbiAke3RhcmdldFBlcmloZWxpb25BVS50b0ZpeGVkKDIpfSBBVSkuYCxcbiAgICAgICAgJ2N5YW4nXG4gICAgICApO1xuICAgIH1cbiAgICByZXR1cm4gY29tZXQ7XG4gIH1cblxuICB0cmlnZ2VyU29sYXJGbGFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3YXZlOiBTb2xhckZsYXJlV2F2ZSA9IHtcbiAgICAgIGlkOiB0aGlzLmZsYXJlQ291bnRlcisrLFxuICAgICAgcmFkaXVzQVU6IDAuMjUsXG4gICAgICBtYXhSYWRpdXNBVTogMTguMCxcbiAgICAgIHNwZWVkQVU6IDIuOCwgLy8gQVUgcGVyIHJlYWwgc2Vjb25kICh2aXN1YWwvZ2FtZXBsYXkgcGFjZWQpXG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBzaGllbGRlZDogZmFsc2UsXG4gICAgICBpbnRlbnNpdHk6IDEuMCxcbiAgICB9O1xuICAgIHRoaXMuc29sYXJGbGFyZXMucHVzaCh3YXZlKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzb2xhcl9mbGFyZScpO1xuICAgIHRoaXMuYWRkTG9nKCdBTEVSVDogU29sYXIgRmxhcmUgV2F2ZSBlcnVwdGluZyBmcm9tIHRoZSBTdW4hIElvbiB0YWlscyBidWZmZXRpbmcuJywgJ2ZsYXJlJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnc29sYXJfZmxhcmUnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2hpZWxkVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUZsYXJlID0gdGhpcy5zb2xhckZsYXJlcy5maW5kKChmKSA9PiBmLmFjdGl2ZSAmJiAhZi5zaGllbGRlZCk7XG4gICAgaWYgKGFjdGl2ZUZsYXJlKSB7XG4gICAgICBhY3RpdmVGbGFyZS5zaGllbGRlZCA9IHRydWU7XG4gICAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPSA0LjA7XG4gICAgICB0aGlzLnNpZ25hbEludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zaWduYWxJbnRlZ3JpdHkgKyAzNSk7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnc2hpZWxkX3JlY2FsaWJyYXRlJyk7XG4gICAgICB0aGlzLmFkZExvZygnVGVsZW1ldHJ5IHNoaWVsZGVkICYgcmVjYWxpYnJhdGVkISArNTAgcHRzIFNvbGFyIFdpbmQgZGF0YSBsb2dnZWQuJywgJ2dvbGQnKTtcbiAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdzaGllbGRfZmxhcmUnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2lnbmFsSW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnNpZ25hbEludGVncml0eSArIDEyKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NoaWVsZF9yZWNhbGlicmF0ZScpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9XG4gIH1cblxuICBoYXNVbnNoaWVsZGVkRmxhcmUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc29sYXJGbGFyZXMuc29tZSgoZikgPT4gZi5hY3RpdmUgJiYgIWYuc2hpZWxkZWQpO1xuICB9XG5cbiAgc2VsZWN0Q29tZXQoaWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ29tZXRJZCA9IGlkO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBnZXRKdXBpdGVyKCk6IFBsYW5ldCB7XG4gICAgcmV0dXJuIHRoaXMucGxhbmV0cy5maW5kKChwKSA9PiBwLmlzSnVwaXRlcikgPz8gdGhpcy5wbGFuZXRzWzRdO1xuICB9XG5cbiAgc3RlcChyZWFsRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4ocmVhbER0LCAwLjA1KTtcbiAgICBpZiAodGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG5cbiAgICBjb25zdCBlZmZlY3RpdmVXYXJwID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyAyMCA6IHRoaXMudGltZVdhcnA7XG4gICAgaWYgKGVmZmVjdGl2ZVdhcnAgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gMS4gQWR2YW5jZSBkb3JtYW50IE9vcnQgQ2xvdWQgc2hpbW1lciBnZW50bHlcbiAgICBjb25zdCBkb3JtYW50U3BlZWQgPSBkdCAqICgwLjI1ICsgTWF0aC5sb2cxMChlZmZlY3RpdmVXYXJwICsgMSkgKiAwLjQ1KTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5kb3JtYW50TnVjbGVpKSB7XG4gICAgICBuLmFuZ2xlICs9IG4uYW5ndWxhclNwZWVkICogZG9ybWFudFNwZWVkO1xuICAgIH1cblxuICAgIC8vIDIuIEFkdmFuY2UgcGFzc2luZyBzdGFyc1xuICAgIGZvciAoY29uc3Qgc3RhciBvZiB0aGlzLnBhc3NpbmdTdGFycykge1xuICAgICAgc3Rhci5saWZlICs9IGR0O1xuICAgICAgc3Rhci5wdWxzZVBoYXNlICs9IGR0ICogNC4yO1xuICAgICAgc3Rhci54ICs9IHN0YXIudnggKiBkdDtcbiAgICAgIHN0YXIueSArPSBzdGFyLnZ5ICogZHQ7XG5cbiAgICAgIC8vIE1pZC1wYXNzIHNlY29uZGFyeSBudWRnZSBpZiBzdGFyIGhhc24ndCBudWRnZWQgMyB5ZXRcbiAgICAgIGlmIChzdGFyLm51ZGdlZENvdW50IDwgMSAmJiBzdGFyLmxpZmUgPiBzdGFyLm1heExpZmUgKiAwLjQ1KSB7XG4gICAgICAgIHN0YXIubnVkZ2VkQ291bnQrKztcbiAgICAgICAgY29uc3Qgc3RhckFuZ2xlID0gTWF0aC5hdGFuMihzdGFyLnksIHN0YXIueCk7XG4gICAgICAgIHRoaXMubnVkZ2VOZWFyQW5nbGUoc3RhckFuZ2xlLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wYXNzaW5nU3RhcnMgPSB0aGlzLnBhc3NpbmdTdGFycy5maWx0ZXIoKHMpID0+IHMubGlmZSA8IHMubWF4TGlmZSk7XG5cbiAgICAvLyAzLiBBZHZhbmNlIGdhbGFjdGljIHRpZGUgd2F2ZXNcbiAgICBmb3IgKGNvbnN0IHdhdmUgb2YgdGhpcy5nYWxhY3RpY1dhdmVzKSB7XG4gICAgICB3YXZlLnByb2dyZXNzICs9IGR0ICogMC4zODtcbiAgICB9XG4gICAgdGhpcy5nYWxhY3RpY1dhdmVzID0gdGhpcy5nYWxhY3RpY1dhdmVzLmZpbHRlcigodykgPT4gdy5wcm9ncmVzcyA8IDEuMCk7XG5cbiAgICAvLyA0LiBBZHZhbmNlIHBsYW5ldHMgKGluIHNpbS15ZWFycylcbiAgICAvLyBBdCAxeDogMC4wNTUgeXIvc2VjIC0+IEVhcnRoIG9yYml0cyBpbiB+MThzLiBDYXAgcGxhbmV0IHNwaW4gdmlzdWFsbHkgYXQgaGlnaCB3YXJwcyBzbyB0aGV5IHN0YXkgc21vb3RoLlxuICAgIGNvbnN0IGlubmVyRHRZZWFycyA9IGR0ICogTWF0aC5taW4oZWZmZWN0aXZlV2FycCwgMTIwKSAqIDAuMDU1O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYW5ldHMpIHtcbiAgICAgIHAuYW5nbGUgPSAocC5hbmdsZSArIHAuYW5ndWxhclNwZWVkICogaW5uZXJEdFllYXJzKSAlIChNYXRoLlBJICogMik7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBkaXNwbGF5ZWQgc2ltdWxhdGlvbiBjbG9jayAoaW5jb3Jwb3JhdGVzIG91dGVyIE9vcnQgQ2xvdWQgdGltZXNjYWxlIHdoZW4gb3V0ZXIgY29tZXRzIGFyZSBkaXZpbmcpXG4gICAgY29uc3QgaGFzT3V0ZXJDb21ldCA9IHRoaXMuYWN0aXZlQ29tZXRzLnNvbWUoKGMpID0+IGMuckFVID4gSU5ORVJfUEhZU0lDU19BVSk7XG4gICAgY29uc3QgY2xvY2tNdWx0aXBsaWVyID0gaGFzT3V0ZXJDb21ldCA/IGVmZmVjdGl2ZVdhcnAgKiAxODUgOiBlZmZlY3RpdmVXYXJwICogMC40O1xuICAgIHRoaXMuc2ltWWVhcnMgKz0gZHQgKiBjbG9ja011bHRpcGxpZXI7XG5cbiAgICAvLyA1LiBBZHZhbmNlIFNvbGFyIEZsYXJlcyAmIFRlbGVtZXRyeSBJbnRlZ3JpdHlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA+PSAxICYmIHRoaXMuYWN0aXZlQ29tZXRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZmxhcmVDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZsYXJlQ29vbGRvd24gPD0gMCAmJiAhdGhpcy5oYXNVbnNoaWVsZGVkRmxhcmUoKSkge1xuICAgICAgICB0aGlzLmZsYXJlQ29vbGRvd24gPSAzNCArIE1hdGgucmFuZG9tKCkgKiAxNDtcbiAgICAgICAgdGhpcy50cmlnZ2VyU29sYXJGbGFyZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNoaWVsZEJvb3N0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZEJvb3N0VGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgbGV0IGZsYXJlRHJhaW4gPSAwO1xuICAgIGZvciAoY29uc3QgZmxhcmUgb2YgdGhpcy5zb2xhckZsYXJlcykge1xuICAgICAgZmxhcmUucmFkaXVzQVUgKz0gZmxhcmUuc3BlZWRBVSAqIGR0O1xuICAgICAgZmxhcmUuaW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgMSAtIGZsYXJlLnJhZGl1c0FVIC8gZmxhcmUubWF4UmFkaXVzQVUpO1xuICAgICAgaWYgKCFmbGFyZS5zaGllbGRlZCkge1xuICAgICAgICBmbGFyZURyYWluICs9IDcuNSAqIGR0O1xuICAgICAgfVxuICAgICAgaWYgKGZsYXJlLnJhZGl1c0FVID49IGZsYXJlLm1heFJhZGl1c0FVKSB7XG4gICAgICAgIGZsYXJlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNvbGFyRmxhcmVzID0gdGhpcy5zb2xhckZsYXJlcy5maWx0ZXIoKGYpID0+IGYuYWN0aXZlKTtcblxuICAgIGlmIChmbGFyZURyYWluID4gMCkge1xuICAgICAgdGhpcy5zaWduYWxJbnRlZ3JpdHkgPSBNYXRoLm1heCgxOCwgdGhpcy5zaWduYWxJbnRlZ3JpdHkgLSBmbGFyZURyYWluKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaWduYWxJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2lnbmFsSW50ZWdyaXR5ICsgNC41ICogZHQpO1xuICAgIH1cblxuICAgIC8vIDYuIEFkdmFuY2UgQWN0aXZlIENvbWV0c1xuICAgIGNvbnN0IGp1cGl0ZXIgPSB0aGlzLmdldEp1cGl0ZXIoKTtcbiAgICBjb25zdCBqeCA9IE1hdGguY29zKGp1cGl0ZXIuYW5nbGUpICoganVwaXRlci5vcmJpdEFVO1xuICAgIGNvbnN0IGp5ID0gTWF0aC5zaW4oanVwaXRlci5hbmdsZSkgKiBqdXBpdGVyLm9yYml0QVU7XG5cbiAgICBmb3IgKGNvbnN0IGNvbWV0IG9mIHRoaXMuYWN0aXZlQ29tZXRzKSB7XG4gICAgICB0aGlzLnN0ZXBDb21ldChjb21ldCwgZHQsIGVmZmVjdGl2ZVdhcnAsIGp4LCBqeSwganVwaXRlci5tdSk7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlQ29tZXRzID0gdGhpcy5hY3RpdmVDb21ldHMuZmlsdGVyKChjKSA9PiBjLmFsaXZlKTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENvbWV0SWQgJiYgIXRoaXMuYWN0aXZlQ29tZXRzLnNvbWUoKGMpID0+IGMuaWQgPT09IHRoaXMuc2VsZWN0ZWRDb21ldElkKSkge1xuICAgICAgdGhpcy5zZWxlY3RlZENvbWV0SWQgPSB0aGlzLmFjdGl2ZUNvbWV0c1swXT8uaWQgPz8gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBDb21ldChcbiAgICBjOiBBY3RpdmVDb21ldCxcbiAgICByZWFsRHQ6IG51bWJlcixcbiAgICB3YXJwOiBudW1iZXIsXG4gICAgang6IG51bWJlcixcbiAgICBqeTogbnVtYmVyLFxuICAgIG11SnVwaXRlcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KGMueCwgYy55KTtcbiAgICBjLnJBVSA9IHI7XG5cbiAgICBpZiAociA+IElOTkVSX1BIWVNJQ1NfQVUgJiYgIWMuaGFzUGFzc2VkUGVyaWhlbGlvbikge1xuICAgICAgLy8gU21vb3RobHkgZmFzdC1mb3J3YXJkIG91dGVyIE9vcnQgQ2xvdWQgcGx1bmdlIGFsb25nIGxvZy1yYWRpYWwgaW53YXJkIHRyYWplY3RvcnlcbiAgICAgIC8vIEF0IDEwMHg6IHBsdW5nZXMgZnJvbSA1MCwwMDAgQVUgdG8gMjQgQVUgaW4gfjUuNSBzZWNvbmRzOyBhdCAxMDAweDogfjEuOCBzZWNvbmRzXG4gICAgICBjb25zdCBzcGVlZEZhY3RvciA9IE1hdGgucG93KHdhcnAsIDAuNTIpICogMC4xNDU7XG4gICAgICBjb25zdCByYWRpYWxTaHJpbmsgPSBNYXRoLmV4cCgtc3BlZWRGYWN0b3IgKiByZWFsRHQpO1xuICAgICAgY29uc3QgbmV4dFIgPSBNYXRoLm1heChJTk5FUl9QSFlTSUNTX0FVICogMC45NiwgciAqIHJhZGlhbFNocmluayk7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoYy55LCBjLngpO1xuICAgICAgLy8gU2xpZ2h0IGdlbnRsZSBzcGlyYWwgZHJpZnQgYXMgaXQgZmFsbHNcbiAgICAgIGNvbnN0IG5leHRBbmdsZSA9IGFuZ2xlICsgMC4wNCAqIHJlYWxEdCAqIE1hdGgubWluKHdhcnAgLyA1MCwgMyk7XG5cbiAgICAgIGMueCA9IE1hdGguY29zKG5leHRBbmdsZSkgKiBuZXh0UjtcbiAgICAgIGMueSA9IE1hdGguc2luKG5leHRBbmdsZSkgKiBuZXh0UjtcbiAgICAgIGMuckFVID0gbmV4dFI7XG4gICAgICBjLmFnZVNpbVllYXJzICs9IHJlYWxEdCAqIHdhcnAgKiAyMjA7XG5cbiAgICAgIC8vIFdoZW4gdHJhbnNpdGlvbmluZyBpbnRvIElubmVyIFN5c3RlbSBwaHlzaWNzIHpvbmUsIGluaXRpYWxpemUgZXhhY3QgdmlzLXZpdmEgdmVsb2NpdHkhXG4gICAgICBpZiAobmV4dFIgPD0gSU5ORVJfUEhZU0lDU19BVSkge1xuICAgICAgICBjb25zdCBxID0gTWF0aC5tYXgoMC40MiwgTWF0aC5taW4oMi42LCBjLnBlcmloZWxpb25BVSkpO1xuICAgICAgICBjb25zdCBhID0gTWF0aC5tYXgobmV4dFIgKiAwLjY1LCAzODApOyAvLyByZWFsaXN0aWMgaGlnaGx5IGVsbGlwdGljYWwgaW5ib3VuZCBvcmJpdFxuICAgICAgICBjb25zdCBoID0gTWF0aC5zcXJ0KE1VX1NVTiAqIDIgKiBxICogKDIgKiBhIC0gcSkgLyAoMiAqIGEpKTtcbiAgICAgICAgY29uc3QgdlQgPSBoIC8gbmV4dFI7XG4gICAgICAgIGNvbnN0IHYyID0gTWF0aC5tYXgodlQgKiB2VCArIDAuMjUsIE1VX1NVTiAqICgyIC8gbmV4dFIgLSAxIC8gYSkpO1xuICAgICAgICBjb25zdCB2UiA9IC1NYXRoLnNxcnQodjIgLSB2VCAqIHZUKTtcbiAgICAgICAgY29uc3QgdXggPSBNYXRoLmNvcyhuZXh0QW5nbGUpO1xuICAgICAgICBjb25zdCB1eSA9IE1hdGguc2luKG5leHRBbmdsZSk7XG4gICAgICAgIGNvbnN0IGRpciA9IGMuY29sb3JIdWUgJSAyID4gMSA/IDEgOiAtMTtcbiAgICAgICAgYy52eCA9IHV4ICogdlIgKyAtdXkgKiBkaXIgKiB2VDtcbiAgICAgICAgYy52eSA9IHV5ICogdlIgKyB1eCAqIGRpciAqIHZUO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlY29yZENvbWV0VHJhaWwoYyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRXhhY3Qgc3ViLXN0ZXBwZWQgVmVsb2NpdHkgVmVybGV0IHVuZGVyIFN1biArIEp1cGl0ZXIgZ3Jhdml0eSFcbiAgICAvLyBTY2FsZSBpbm5lci1zeXN0ZW0gdGltZSBzbyAxeCBpcyBtYWplc3RpYyBhbmQgMTAwMHggaXMgYnJpc2sgeWV0IGNyaXNwXG4gICAgY29uc3QgaW5uZXJXYXJwID0gd2FycCA8PSAxMCA/IHdhcnAgOiAxMCArIE1hdGgubG9nMTAod2FycCAvIDEwKSAqIDE0O1xuICAgIGNvbnN0IHRvdGFsRHRZciA9IHJlYWxEdCAqIGlubmVyV2FycCAqIDAuMDU1O1xuICAgIGNvbnN0IHN1YlN0ZXBzID0gTWF0aC5tYXgoNCwgTWF0aC5taW4oMjQsIE1hdGguY2VpbCh0b3RhbER0WXIgLyAwLjAwOCkpKTtcbiAgICBjb25zdCBoID0gdG90YWxEdFlyIC8gc3ViU3RlcHM7XG5cbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IHN1YlN0ZXBzOyBzKyspIHtcbiAgICAgIGNvbnN0IGFjY2VsMSA9IHRoaXMuY29tcHV0ZUFjY2VsKGMueCwgYy55LCBqeCwganksIG11SnVwaXRlcik7XG4gICAgICBjLnggKz0gYy52eCAqIGggKyAwLjUgKiBhY2NlbDEuYXggKiBoICogaDtcbiAgICAgIGMueSArPSBjLnZ5ICogaCArIDAuNSAqIGFjY2VsMS5heSAqIGggKiBoO1xuICAgICAgY29uc3QgYWNjZWwyID0gdGhpcy5jb21wdXRlQWNjZWwoYy54LCBjLnksIGp4LCBqeSwgbXVKdXBpdGVyKTtcbiAgICAgIGMudnggKz0gMC41ICogKGFjY2VsMS5heCArIGFjY2VsMi5heCkgKiBoO1xuICAgICAgYy52eSArPSAwLjUgKiAoYWNjZWwxLmF5ICsgYWNjZWwyLmF5KSAqIGg7XG5cbiAgICAgIC8vIENoZWNrIGNsb3NlIGVuY291bnRlciB3aXRoIEp1cGl0ZXJcbiAgICAgIGNvbnN0IGRKdXAgPSBNYXRoLmh5cG90KGMueCAtIGp4LCBjLnkgLSBqeSk7XG4gICAgICBpZiAoZEp1cCA8IDIuMjUgJiYgYy5qdXBpdGVySW50ZXJhY3Rpb24gPT09ICdub25lJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlSnVwaXRlckVuY291bnRlcihjKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjLmFnZVNpbVllYXJzICs9IHRvdGFsRHRZcjtcbiAgICBjb25zdCBuZXdSID0gTWF0aC5oeXBvdChjLngsIGMueSk7XG4gICAgY29uc3QgcHJldlIgPSBjLnJBVTtcbiAgICBjLnJBVSA9IG5ld1I7XG4gICAgaWYgKG5ld1IgPCBjLm1pblJlY29yZGVkQVUpIHtcbiAgICAgIGMubWluUmVjb3JkZWRBVSA9IG5ld1I7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBsaXZlIEtlcGxlcmlhbiBvcmJpdGFsIGVsZW1lbnRzXG4gICAgdGhpcy51cGRhdGVLZXBsZXJFbGVtZW50cyhjKTtcblxuICAgIC8vIENoZWNrIEZyb3N0IExpbmUgY3Jvc3NpbmcgLT4gaWduaXRlIHR3aW4gdGFpbHMhXG4gICAgaWYgKG5ld1IgPD0gRlJPU1RfTElORV9BVSAmJiAhYy5oYXNDcm9zc2VkRnJvc3RMaW5lKSB7XG4gICAgICBjLmhhc0Nyb3NzZWRGcm9zdExpbmUgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA0MDtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZnJvc3RfbGluZScpO1xuICAgICAgICB0aGlzLmFkZExvZyhgJHtjLmlkfSBjcm9zc2VkIHRoZSBGcm9zdCBMaW5lICgzLjUgQVUpIFx1MjAxNCB0d2luIGR1c3QgJiBpb24gdGFpbHMgaWduaXRlZCFgLCAnZ29sZCcpO1xuICAgICAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbigndHdpbl90YWlscycpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdmcm9zdF9saW5lX3RhaWxzJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgUGVyaWhlbGlvbiBzd2luZyAocmFkaWFsIHZlbG9jaXR5IHN3aXRjaGVzIGZyb20gbmVnYXRpdmUgdG8gcG9zaXRpdmUgaW5zaWRlIDMuMiBBVSlcbiAgICBjb25zdCByYWRpYWxWZWwgPSAoYy54ICogYy52eCArIGMueSAqIGMudnkpIC8gTWF0aC5tYXgoMC4wNSwgbmV3Uik7XG4gICAgaWYgKCFjLmhhc1Bhc3NlZFBlcmloZWxpb24gJiYgcHJldlIgPCAzLjIgJiYgcmFkaWFsVmVsID4gMCkge1xuICAgICAgYy5oYXNQYXNzZWRQZXJpaGVsaW9uID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNjA7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BlcmloZWxpb24nKTtcbiAgICAgICAgdGhpcy5hZGRMb2coXG4gICAgICAgICAgYCR7Yy5pZH0gd2hpcHBlZCBwYXN0IFBlcmloZWxpb24gYXQgJHtjLm1pblJlY29yZGVkQVUudG9GaXhlZCgyKX0gQVUgZnJvbSB0aGUgU3VuIWAsXG4gICAgICAgICAgJ2dvbGQnXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdwZXJpaGVsaW9uX3N3aW5nJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRhaWwgYWN0aXZpdHkgc3RhdGVcbiAgICBpZiAobmV3UiA8IDEuMzUpIHtcbiAgICAgIGMudGFpbFN0YXRlID0gJ1BlYWsgUGVyaWhlbGlvbic7XG4gICAgICBjLnRhaWxJbnRlbnNpdHkgPSAxLjA7XG4gICAgfSBlbHNlIGlmIChuZXdSIDwgRlJPU1RfTElORV9BVSkge1xuICAgICAgYy50YWlsU3RhdGUgPSAnVHdpbiBUYWlscyc7XG4gICAgICBjLnRhaWxJbnRlbnNpdHkgPSBNYXRoLm1pbigxLCAwLjM1ICsgKEZST1NUX0xJTkVfQVUgLSBuZXdSKSAvIEZST1NUX0xJTkVfQVUpO1xuICAgIH0gZWxzZSBpZiAobmV3UiA8IDYuMCkge1xuICAgICAgYy50YWlsU3RhdGUgPSAnU3VibGltYXRpbmcnO1xuICAgICAgYy50YWlsSW50ZW5zaXR5ID0gTWF0aC5tYXgoMC4wOCwgKDYuMCAtIG5ld1IpIC8gNi4wKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYy50YWlsU3RhdGUgPSAnRG9ybWFudCc7XG4gICAgICBjLnRhaWxJbnRlbnNpdHkgPSAwO1xuICAgIH1cblxuICAgIC8vIFNvbGFyIGZsYXJlIGlvbi10YWlsIGJ1ZmZldGluZ1xuICAgIGxldCBidWZmZXRlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgZmxhcmUgb2YgdGhpcy5zb2xhckZsYXJlcykge1xuICAgICAgaWYgKE1hdGguYWJzKGZsYXJlLnJhZGl1c0FVIC0gbmV3UikgPCAxLjgpIHtcbiAgICAgICAgYy5pb25CdWZmZXQgPSBNYXRoLm1pbigxLCBjLmlvbkJ1ZmZldCArIHJlYWxEdCAqIDQuNSk7XG4gICAgICAgIGJ1ZmZldGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFidWZmZXRlZCkge1xuICAgICAgYy5pb25CdWZmZXQgPSBNYXRoLm1heCgwLCBjLmlvbkJ1ZmZldCAtIHJlYWxEdCAqIDEuNCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvcmRDb21ldFRyYWlsKGMpO1xuXG4gICAgLy8gRGVzcGF3biB2ZXJ5IGRpc3RhbnQgb3V0Ym91bmQgY29tZXRzIGlmIHRoZXkgZXNjYXBlIHdheSBwYXN0IHRoZSBvdXRlciBzaGVsbFxuICAgIGlmIChuZXdSID4gMTIwMDAwIHx8IChjLmhhc1Bhc3NlZFBlcmloZWxpb24gJiYgYy5vcmJpdENsYXNzID09PSAnSHlwZXJib2xpYyBFamVjdGVkJyAmJiBuZXdSID4gMzYpKSB7XG4gICAgICBjLmFsaXZlID0gZmFsc2U7XG4gICAgfVxuICAgIC8vIFByZXZlbnQgc3VuIGNvbGxpc2lvbiBleHBsb3Npb25cbiAgICBpZiAobmV3UiA8IDAuMTYpIHtcbiAgICAgIGMuYWxpdmUgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYWRkTG9nKGAke2MuaWR9IHBsdW5nZWQgaW50byB0aGUgU3VuIGFuZCB2YXBvcml6ZWQhYCwgJ2ZsYXJlJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlQWNjZWwoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBqeDogbnVtYmVyLFxuICAgIGp5OiBudW1iZXIsXG4gICAgbXVKdXBpdGVyOiBudW1iZXJcbiAgKTogeyBheDogbnVtYmVyOyBheTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHIyID0geCAqIHggKyB5ICogeSArIDAuMDEyO1xuICAgIGNvbnN0IGludlIzID0gMSAvIChyMiAqIE1hdGguc3FydChyMikpO1xuICAgIGxldCBheCA9IC1NVV9TVU4gKiB4ICogaW52UjM7XG4gICAgbGV0IGF5ID0gLU1VX1NVTiAqIHkgKiBpbnZSMztcblxuICAgIGNvbnN0IGR4ID0geCAtIGp4O1xuICAgIGNvbnN0IGR5ID0geSAtIGp5O1xuICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHkgKyAwLjM1OyAvLyBnZW50bGUgc29mdGVuaW5nXG4gICAgaWYgKGQyIDwgMjApIHtcbiAgICAgIGNvbnN0IGludkQzID0gMSAvIChkMiAqIE1hdGguc3FydChkMikpO1xuICAgICAgYXggLT0gbXVKdXBpdGVyICogZHggKiBpbnZEMztcbiAgICAgIGF5IC09IG11SnVwaXRlciAqIGR5ICogaW52RDM7XG4gICAgfVxuICAgIHJldHVybiB7IGF4LCBheSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVKdXBpdGVyRW5jb3VudGVyKGM6IEFjdGl2ZUNvbWV0KTogdm9pZCB7XG4gICAgdGhpcy51cGRhdGVLZXBsZXJFbGVtZW50cyhjKTtcbiAgICBpZiAoYy5lY2NlbnRyaWNpdHkgPj0gMC45OSkge1xuICAgICAgYy5qdXBpdGVySW50ZXJhY3Rpb24gPSAnZWplY3RlZCc7XG4gICAgICBjLm9yYml0Q2xhc3MgPSAnSHlwZXJib2xpYyBFamVjdGVkJztcbiAgICAgIHRoaXMuYWRkTG9nKGBKdXBpdGVyIHNsaW5nc2hvdCEgJHtjLmlkfSBhY2NlbGVyYXRlZCBvbnRvIGEgaHlwZXJib2xpYyBlc2NhcGUgcGF0aCFgLCAndmlvbGV0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGMuanVwaXRlckludGVyYWN0aW9uID0gJ2NhcHR1cmVkJztcbiAgICAgIGMub3JiaXRDbGFzcyA9ICdKdXBpdGVyLUNhcHR1cmVkJztcbiAgICAgIC8vIEdlbnRseSBkYW1wZW4gZW5lcmd5IHNsaWdodGx5IHRvIHNob3djYXNlIGEgY2xlYXIgc2hvcnRlci1wZXJpb2QgY2FwdHVyZVxuICAgICAgYy52eCAqPSAwLjg4O1xuICAgICAgYy52eSAqPSAwLjg4O1xuICAgICAgdGhpcy51cGRhdGVLZXBsZXJFbGVtZW50cyhjKTtcbiAgICAgIHRoaXMuYWRkTG9nKFxuICAgICAgICBgSnVwaXRlciBncmF2aXR5IGNhcHR1cmUhICR7Yy5pZH0gcHVsbGVkIGludG8gYSBzaG9ydGVyLXBlcmlvZCBvcmJpdCAoZT0ke2MuZWNjZW50cmljaXR5LnRvRml4ZWQoMil9KS5gLFxuICAgICAgICAndmlvbGV0J1xuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5zY29yZSArPSA4MDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdqdXBpdGVyX3NsaW5nc2hvdCcpO1xuICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdqdXBpdGVyX2dyYXZpdHknKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdqdXBpdGVyX3NsaW5nc2hvdCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVLZXBsZXJFbGVtZW50cyhjOiBBY3RpdmVDb21ldCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBNYXRoLm1heCgwLjA1LCBNYXRoLmh5cG90KGMueCwgYy55KSk7XG4gICAgY29uc3QgdjIgPSBjLnZ4ICogYy52eCArIGMudnkgKiBjLnZ5O1xuICAgIGNvbnN0IGVuZXJneSA9IDAuNSAqIHYyIC0gTVVfU1VOIC8gcjtcbiAgICBjb25zdCBoID0gYy54ICogYy52eSAtIGMueSAqIGMudng7XG4gICAgY29uc3QgZVNxID0gTWF0aC5tYXgoMCwgMSArICgyICogZW5lcmd5ICogaCAqIGgpIC8gKE1VX1NVTiAqIE1VX1NVTikpO1xuICAgIGNvbnN0IGUgPSBNYXRoLnNxcnQoZVNxKTtcbiAgICBjLmVjY2VudHJpY2l0eSA9IGU7XG5cbiAgICBpZiAoZW5lcmd5IDwgLTFlLTQpIHtcbiAgICAgIGNvbnN0IGEgPSAtTVVfU1VOIC8gKDIgKiBlbmVyZ3kpO1xuICAgICAgYy5wZXJpaGVsaW9uQVUgPSBNYXRoLm1heCgwLjE1LCBhICogKDEgLSBlKSk7XG4gICAgICBjLnBlcmlvZFllYXJzID0gTWF0aC5wb3coTWF0aC5tYXgoMC4xLCBhKSwgMS41KTtcbiAgICAgIGlmIChjLnBlcmlvZFllYXJzIDwgNDUgJiYgYy5qdXBpdGVySW50ZXJhY3Rpb24gPT09ICdjYXB0dXJlZCcpIHtcbiAgICAgICAgYy5vcmJpdENsYXNzID0gJ0p1cGl0ZXItQ2FwdHVyZWQnO1xuICAgICAgfSBlbHNlIGlmIChjLmp1cGl0ZXJJbnRlcmFjdGlvbiAhPT0gJ2VqZWN0ZWQnKSB7XG4gICAgICAgIGMub3JiaXRDbGFzcyA9ICdMb25nLVBlcmlvZCc7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGMucGVyaWhlbGlvbkFVID0gTWF0aC5tYXgoMC4xNSwgKGggKiBoKSAvIChNVV9TVU4gKiAoMSArIGUpKSk7XG4gICAgICBjLnBlcmlvZFllYXJzID0gbnVsbDtcbiAgICAgIGMub3JiaXRDbGFzcyA9ICdIeXBlcmJvbGljIEVqZWN0ZWQnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkQ29tZXRUcmFpbChjOiBBY3RpdmVDb21ldCk6IHZvaWQge1xuICAgIGNvbnN0IGxhc3QgPSBjLnRyYWlsW2MudHJhaWwubGVuZ3RoIC0gMV07XG4gICAgY29uc3QgZGlzdCA9IGxhc3QgPyBNYXRoLmh5cG90KGMueCAtIGxhc3QueCwgYy55IC0gbGFzdC55KSA6IDk5OTtcbiAgICBjb25zdCBtaW5TdGVwID0gYy5yQVUgPiAyMCA/IGMuckFVICogMC4wNCA6IDAuMDk7XG4gICAgaWYgKGRpc3QgPj0gbWluU3RlcCkge1xuICAgICAgYy50cmFpbC5wdXNoKHsgeDogYy54LCB5OiBjLnkgfSk7XG4gICAgICBpZiAoYy50cmFpbC5sZW5ndGggPiA5MCkgYy50cmFpbC5zaGlmdCgpO1xuICAgIH1cblxuICAgIGlmIChjLnRhaWxJbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICBjb25zdCBsYXN0RCA9IGMuZHVzdFRyYWlsW2MuZHVzdFRyYWlsLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3QgZERpc3QgPSBsYXN0RCA/IE1hdGguaHlwb3QoYy54IC0gbGFzdEQueCwgYy55IC0gbGFzdEQueSkgOiA5OTk7XG4gICAgICBpZiAoZERpc3QgPj0gMC4wNDUpIHtcbiAgICAgICAgYy5kdXN0VHJhaWwucHVzaCh7IHg6IGMueCwgeTogYy55IH0pO1xuICAgICAgICBpZiAoYy5kdXN0VHJhaWwubGVuZ3RoID4gMjYpIGMuZHVzdFRyYWlsLnNoaWZ0KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChjLmR1c3RUcmFpbC5sZW5ndGggPiAwKSB7XG4gICAgICBjLmR1c3RUcmFpbC5zaGlmdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEFjdGl2ZUNvbWV0IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPcmJpdGFsU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5cbmludGVyZmFjZSBCZ1N0YXIge1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHRpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYmdTdGFyczogQmdTdGFyW10gPSBbXTtcblxuICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZWQgem9vbTogMCA9IE91dGVyIE9vcnQgU2hlbGwgKDEwMGsgQVUpLCAxID0gSW5uZXIgU3VuICYgSnVwaXRlciAoMTQgQVUpXG4gIHZpZXdab29tID0gMDtcbiAgdGFyZ2V0Wm9vbSA9IDA7XG5cbiAgLy8gT3B0aW9uYWwgYWltaW5nIGluZGljYXRvciB3aGVuIGRyYWdnaW5nIGEgcGFzc2luZyBzdGFyXG4gIGFpbVN0YXJ0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgYWltQ3VycmVudDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDYW52YXMgMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLmluaXRCZ1N0YXJzKCk7XG4gICAgdGhpcy5sb2FkQmFja2Ryb3AoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdJbWFnZSA9IGltZztcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICBpbWcuc3JjID0gJ2Fzc2V0cy9iZ19kZWVwX3NwYWNlLnBuZyc7XG4gIH1cblxuICBwcml2YXRlIGluaXRCZ1N0YXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpbnRzID0gWycjZmZmZmZmJywgJyNjY2U4ZmYnLCAnI2ZmZTljNCcsICcjYzViOGZmJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjA7IGkrKykge1xuICAgICAgdGhpcy5iZ1N0YXJzLnB1c2goe1xuICAgICAgICBueDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgbnk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHNpemU6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHRpbnQ6IHRpbnRzW2kgJSB0aW50cy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBzZXRUYXJnZXRab29tKHo6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0Wm9vbSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHopKTtcbiAgfVxuXG4gIGdldENlbnRlcigpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IG1heFI6IG51bWJlciB9IHtcbiAgICAvLyBTaGlmdCBzbGlnaHRseSBsZWZ0IG9uIHdpZGUgc2NyZWVucyB3aGVuIHRlbGVtZXRyeSBwYW5lbCBpcyBvcGVuPyBLZWVwIGNsZWFuIGNlbnRlcmVkIHN5bW1ldHJ5XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgbWF4UiA9IE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNDQ7XG4gICAgcmV0dXJuIHsgY3gsIGN5LCBtYXhSIH07XG4gIH1cblxuICAvKipcbiAgICogTWFwcyBhc3Ryb25vbWljYWwgZGlzdGFuY2UgaW4gQVUgdG8gc2NyZWVuIHJhZGl1cyBpbiBwaXhlbHMsXG4gICAqIHNtb290aGx5IGJsZW5kaW5nIGJldHdlZW4gT3V0ZXIgT29ydCBDbG91ZCBsb2ctc2NhbGUgKHpvb209MCkgYW5kIElubmVyIFN5c3RlbSBzY2FsZSAoem9vbT0xKS5cbiAgICovXG4gIGF1VG9TY3JlZW5SYWRpdXMockFVOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHsgbWF4UiB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcbiAgICBjb25zdCB1T3V0ZXIgPSBNYXRoLmxvZygxICsgckFVIC8gMi4yKSAvIE1hdGgubG9nKDEgKyAxMDAwMDAgLyAyLjIpO1xuICAgIC8vIElubmVyIHZpZXc6IDAuLjExLjUgQVUgbWFwcyBsaW5lYXJseSB0byAwLi4xLjAsIGJleW9uZCAxMS41IEFVIGNvbXByZXNzZXMgc29mdGx5XG4gICAgY29uc3QgdUlubmVyID1cbiAgICAgIHJBVSA8PSAxMS41XG4gICAgICAgID8gckFVIC8gMTEuNVxuICAgICAgICA6IDEuMCArIE1hdGgubG9nKDEgKyAockFVIC0gMTEuNSkgLyAxNCkgKiAwLjQyO1xuXG4gICAgY29uc3QgdCA9IHRoaXMudmlld1pvb20gKiB0aGlzLnZpZXdab29tICogKDMgLSAyICogdGhpcy52aWV3Wm9vbSk7XG4gICAgY29uc3QgdSA9IHVPdXRlciAqICgxIC0gdCkgKyB1SW5uZXIgKiB0O1xuICAgIHJldHVybiB1ICogbWF4UjtcbiAgfVxuXG4gIGF1VG9TY3JlZW4oeEFVOiBudW1iZXIsIHlBVTogbnVtYmVyKTogeyBzeDogbnVtYmVyOyBzeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHsgY3gsIGN5IH0gPSB0aGlzLmdldENlbnRlcigpO1xuICAgIGNvbnN0IHJBVSA9IE1hdGguaHlwb3QoeEFVLCB5QVUpO1xuICAgIGlmIChyQVUgPCAxZS02KSByZXR1cm4geyBzeDogY3gsIHN5OiBjeSB9O1xuICAgIGNvbnN0IHNyID0gdGhpcy5hdVRvU2NyZWVuUmFkaXVzKHJBVSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN4OiBjeCArICh4QVUgLyByQVUpICogc3IsXG4gICAgICBzeTogY3kgKyAoeUFVIC8gckFVKSAqIHNyLFxuICAgIH07XG4gIH1cblxuICBzY3JlZW5Ub0FuZ2xlQW5kUmFkaXVzKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IGFuZ2xlOiBudW1iZXI7IGRpc3RQeDogbnVtYmVyOyBtYXhSOiBudW1iZXIgfSB7XG4gICAgY29uc3QgeyBjeCwgY3ksIG1heFIgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG4gICAgY29uc3QgZHggPSBzeCAtIGN4O1xuICAgIGNvbnN0IGR5ID0gc3kgLSBjeTtcbiAgICByZXR1cm4ge1xuICAgICAgYW5nbGU6IE1hdGguYXRhbjIoZHksIGR4KSxcbiAgICAgIGRpc3RQeDogTWF0aC5oeXBvdChkeCwgZHkpLFxuICAgICAgbWF4UixcbiAgICB9O1xuICB9XG5cbiAgZmluZENvbWV0QXRTY3JlZW4oc2ltOiBPcmJpdGFsU2ltdWxhdGlvbiwgc3g6IG51bWJlciwgc3k6IG51bWJlcik6IEFjdGl2ZUNvbWV0IHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IEFjdGl2ZUNvbWV0IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMjg7XG4gICAgZm9yIChjb25zdCBjIG9mIHNpbS5hY3RpdmVDb21ldHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuYXVUb1NjcmVlbihjLngsIGMueSk7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChwb3Muc3ggLSBzeCwgcG9zLnN5IC0gc3kpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3QgPSBjO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHJlbmRlcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIC8vIFNtb290aCBjYW1lcmEgem9vbSBpbnRlcnBvbGF0aW9uXG4gICAgdGhpcy52aWV3Wm9vbSArPSAodGhpcy50YXJnZXRab29tIC0gdGhpcy52aWV3Wm9vbSkgKiBNYXRoLm1pbigxLCBkdCAqIDYuNSk7XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gRGVlcCBzcGFjZSBiYWNrZHJvcFxuICAgIHRoaXMuZHJhd0JhY2tkcm9wKGN0eCk7XG5cbiAgICAvLyAyLiBTcGhlcmljYWwgT29ydCBDbG91ZCBzaGVsbCBnbG93ICsgY29uY2VudHJpYyBBVSB2ZWN0b3IgcmluZ3NcbiAgICB0aGlzLmRyYXdEaXN0YW5jZVJpbmdzKGN0eCk7XG5cbiAgICAvLyAzLiBEb3JtYW50IE9vcnQgQ2xvdWQgaWNlYmFsbHMgKGZhZGUgc21vb3RobHkgd2hlbiB6b29tZWQgZGVlcGx5IGludG8gSW5uZXIgU3lzdGVtKVxuICAgIGlmICh0aGlzLnZpZXdab29tIDwgMC44OCkge1xuICAgICAgdGhpcy5kcmF3RG9ybWFudENsb3VkKGN0eCwgc2ltKTtcbiAgICB9XG5cbiAgICAvLyA0LiBHYWxhY3RpYyBUaWRlIHZpc3VhbCB3YXZlc1xuICAgIHRoaXMuZHJhd0dhbGFjdGljV2F2ZXMoY3R4LCBzaW0pO1xuXG4gICAgLy8gNS4gUGFzc2luZyBOZWlnaGJvciBTdGFycyAmIGdyYXZpdGF0aW9uYWwgcGVydHVyYmF0aW9uIHJpbmdzXG4gICAgdGhpcy5kcmF3UGFzc2luZ1N0YXJzKGN0eCwgc2ltKTtcblxuICAgIC8vIDYuIFBsYW5ldGFyeSBvcmJpdHMgJiBwbGFuZXRzIChpbmNsdWRpbmcgcHJvbWluZW50IEp1cGl0ZXIgKyBncmF2aXR5IGhhbG8pXG4gICAgdGhpcy5kcmF3UGxhbmV0cyhjdHgsIHNpbSk7XG5cbiAgICAvLyA3LiBBY3RpdmUgU29sYXIgRmxhcmUgd2F2ZXNcbiAgICB0aGlzLmRyYXdTb2xhckZsYXJlcyhjdHgsIHNpbSk7XG5cbiAgICAvLyA4LiBBY3RpdmUgQ29tZXRzICh2ZWN0b3Igb3JiaXRhbCBwYXRoLCBjdXJ2ZWQgZ29sZGVuIGR1c3QgdGFpbCwgc3RyYWlnaHQgYmx1ZSBpb24gdGFpbClcbiAgICB0aGlzLmRyYXdBY3RpdmVDb21ldHMoY3R4LCBzaW0pO1xuXG4gICAgLy8gOS4gQmxhemluZyBTdW4gYXQgY2VudGVyXG4gICAgdGhpcy5kcmF3U3VuKGN0eCwgc2ltKTtcblxuICAgIC8vIDEwLiBBaW1pbmcgcmV0aWNsZSBpZiBkcmFnZ2luZ1xuICAgIHRoaXMuZHJhd0FpbUd1aWRlKGN0eCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNDA3MTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5ICYmIHRoaXMuYmdJbWFnZSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNTU7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHRoaXMud2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIHRoaXMuaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWFnZS53aWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSB0aGlzLmJnSW1hZ2UuaGVpZ2h0ICogc2NhbGU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgKHRoaXMud2lkdGggLSBkdykgKiAwLjUsICh0aGlzLmhlaWdodCAtIGRoKSAqIDAuNSwgZHcsIGRoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHR3aW5rbGluZyBiYWNrZ3JvdW5kIHN0YXJmaWVsZFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmJnU3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy50aW50O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMubnggKiB0aGlzLndpZHRoLCBzLm55ICogdGhpcy5oZWlnaHQsIHMuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rpc3RhbmNlUmluZ3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcblxuICAgIC8vIEV0aGVyZWFsIHNwaGVyaWNhbCBzaGVsbCBoYXplIGZvciB0aGUgT29ydCBDbG91ZCAodmlzaWJsZSBpbiBPdXRlciB2aWV3KVxuICAgIGNvbnN0IG91dGVyQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdGhpcy52aWV3Wm9vbSAqIDEuMzUpO1xuICAgIGlmIChvdXRlckFscGhhID4gMC4wMSkge1xuICAgICAgY29uc3QgcklubmVyT29ydCA9IHRoaXMuYXVUb1NjcmVlblJhZGl1cygyMDAwKTtcbiAgICAgIGNvbnN0IHJPdXRlck9vcnQgPSB0aGlzLmF1VG9TY3JlZW5SYWRpdXMoMTAwMDAwKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBySW5uZXJPb3J0ICogMC43LCBjeCwgY3ksIHJPdXRlck9vcnQgKiAxLjA0KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDM4LCAxMTgsIDIyNCwgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsIGByZ2JhKDYyLCAxNjAsIDI1NSwgJHswLjA3ICogb3V0ZXJBbHBoYX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjc1LCBgcmdiYSg5MiwgMjEwLCAyNTUsICR7MC4xMSAqIG91dGVyQWxwaGF9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDAsIDgwLCAxODAsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByT3V0ZXJPb3J0ICogMS4wNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBSZWZlcmVuY2UgQVUgcmluZ3NcbiAgICBjb25zdCByaW5nczogQXJyYXk8eyBhdTogbnVtYmVyOyBsYWJlbDogc3RyaW5nOyBjb2xvcjogc3RyaW5nOyBkYXNoZWQ/OiBib29sZWFuOyBtaW5ab29tPzogbnVtYmVyOyBtYXhab29tPzogbnVtYmVyIH0+ID0gW1xuICAgICAgeyBhdTogMS4wLCBsYWJlbDogJzEgQVUgXHUyMDIyIEVhcnRoJywgY29sb3I6ICdyZ2JhKDk0LCAyMDMsIDI1NSwgMC4yMiknLCBtaW5ab29tOiAwLjQgfSxcbiAgICAgIHsgYXU6IDMuNSwgbGFiZWw6ICczLjUgQVUgXHUyMDIyIEZyb3N0IExpbmUnLCBjb2xvcjogJ3JnYmEoOTIsIDIyNSwgMjU1LCAwLjQ1KScsIGRhc2hlZDogdHJ1ZSwgbWluWm9vbTogMC4yIH0sXG4gICAgICB7IGF1OiA1LjIsIGxhYmVsOiAnNS4yIEFVIFx1MjAyMiBKdXBpdGVyJywgY29sb3I6ICdyZ2JhKDI0MCwgMTg0LCAxMjAsIDAuMyknLCBtaW5ab29tOiAwLjEgfSxcbiAgICAgIHsgYXU6IDMwLCBsYWJlbDogJzMwIEFVIFx1MjAyMiBLdWlwZXIgQmVsdCcsIGNvbG9yOiAncmdiYSgxMzAsIDE3NSwgMjU1LCAwLjIyKScsIG1heFpvb206IDAuNjUgfSxcbiAgICAgIHsgYXU6IDIwMDAsIGxhYmVsOiAnMiwwMDAgQVUgXHUyMDIyIElubmVyIE9vcnQnLCBjb2xvcjogJ3JnYmEoMTEyLCAxOTgsIDI1NSwgMC4yNCknLCBkYXNoZWQ6IHRydWUsIG1heFpvb206IDAuNiB9LFxuICAgICAgeyBhdTogMjAwMDAsIGxhYmVsOiAnMjAsMDAwIEFVIFx1MjAyMiBNaWQgU2hlbGwnLCBjb2xvcjogJ3JnYmEoMTEyLCAxOTgsIDI1NSwgMC4yKScsIG1heFpvb206IDAuNTUgfSxcbiAgICAgIHsgYXU6IDEwMDAwMCwgbGFiZWw6ICcxMDAsMDAwIEFVIFx1MjAyMiBPdXRlciBPb3J0IENsb3VkJywgY29sb3I6ICdyZ2JhKDEzMiwgMjI0LCAyNTUsIDAuMzYpJywgbWF4Wm9vbTogMC41IH0sXG4gICAgXTtcblxuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuXG4gICAgZm9yIChjb25zdCByaW5nIG9mIHJpbmdzKSB7XG4gICAgICBpZiAocmluZy5taW5ab29tICE9PSB1bmRlZmluZWQgJiYgdGhpcy52aWV3Wm9vbSA8IHJpbmcubWluWm9vbSkgY29udGludWU7XG4gICAgICBpZiAocmluZy5tYXhab29tICE9PSB1bmRlZmluZWQgJiYgdGhpcy52aWV3Wm9vbSA+IHJpbmcubWF4Wm9vbSkgY29udGludWU7XG4gICAgICBjb25zdCBzciA9IHRoaXMuYXVUb1NjcmVlblJhZGl1cyhyaW5nLmF1KTtcbiAgICAgIGlmIChzciA8IDE0IHx8IHNyID4gTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC45NSkgY29udGludWU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByaW5nLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHJpbmcuZGFzaGVkID8gMS4yNSA6IDE7XG4gICAgICBpZiAocmluZy5kYXNoZWQpIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHNyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBDcmlzcCBsYWJlbCBhdCBib3R0b20gKDYgbydjbG9jaykgb2YgcmluZyBzbyAxMiBvJ2Nsb2NrIHN0YXlzIGNsZWFyIGZvciB0dXRvcmlhbC9mbGFyZSBiYW5uZXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gcmluZy5jb2xvci5yZXBsYWNlKC9bXFxkLl0rXFwpJC8sICcwLjkyKScpO1xuICAgICAgY3R4LmZpbGxUZXh0KHJpbmcubGFiZWwsIGN4LCBjeSArIHNyICsgMTMpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb3JtYW50Q2xvdWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcbiAgICBjb25zdCBmYWRlID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMudmlld1pvb20gKiAxLjI1KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBuIG9mIHNpbS5kb3JtYW50TnVjbGVpKSB7XG4gICAgICBpZiAobi5udWRnZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3IgPSB0aGlzLmF1VG9TY3JlZW5SYWRpdXMobi5yQVUpO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKG4uYW5nbGUpICogc3I7XG4gICAgICBjb25zdCBzeSA9IGN5ICsgTWF0aC5zaW4obi5hbmdsZSkgKiBzcjtcbiAgICAgIGlmIChzeCA8IC0xMCB8fCBzeCA+IHRoaXMud2lkdGggKyAxMCB8fCBzeSA8IC0xMCB8fCBzeSA+IHRoaXMuaGVpZ2h0ICsgMTApIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB0d2lua2xlID0gMC43MiArIDAuMjggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgbi5pZCk7XG4gICAgICBjb25zdCBhbHBoYSA9IG4uYnJpZ2h0bmVzcyAqIHR3aW5rbGUgKiBmYWRlICogKDAuNjUgKyAwLjM1ICogKG4ubGF5ZXJaICogMC41ICsgMC41KSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gbi5sYXllclogPiAwID8gYHJnYmEoMTc2LCAyMzIsIDI1NSwgJHthbHBoYX0pYCA6IGByZ2JhKDEyOCwgMTgyLCAyNDUsICR7YWxwaGEgKiAwLjc1fSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIG4uc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhbGFjdGljV2F2ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBpZiAoc2ltLmdhbGFjdGljV2F2ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG4gICAgY29uc3Qgb3V0ZXJSID0gdGhpcy5hdVRvU2NyZWVuUmFkaXVzKDEwMDAwMCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCB3IG9mIHNpbS5nYWxhY3RpY1dhdmVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGguc2luKHcucHJvZ3Jlc3MgKiBNYXRoLlBJKSAqIDAuNDI7XG4gICAgICBjb25zdCByID0gb3V0ZXJSICogKDEuMDYgLSB3LnByb2dyZXNzICogMC40NSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODIsIDE0NiwgMjU1LCAke2FscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICAvLyBEcmF3IHR3byBvcHBvc2l0ZSB0aWRhbCBhcmNzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgdy5hbmdsZSAtIDAuNjUsIHcuYW5nbGUgKyAwLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIsIHcuYW5nbGUgKyBNYXRoLlBJIC0gMC42NSwgdy5hbmdsZSArIE1hdGguUEkgKyAwLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Bhc3NpbmdTdGFycyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGlmIChzaW0ucGFzc2luZ1N0YXJzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGZvciAoY29uc3Qgc3RhciBvZiBzaW0ucGFzc2luZ1N0YXJzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmF1VG9TY3JlZW4oc3Rhci54LCBzdGFyLnkpO1xuICAgICAgY29uc3QgbGlmZVJhdGlvID0gMSAtIHN0YXIubGlmZSAvIHN0YXIubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgc3Rhci5saWZlICogMi41KSAqIE1hdGgubWluKDEsIGxpZmVSYXRpbyAqIDIuMik7XG5cbiAgICAgIC8vIEdyYXZpdGF0aW9uYWwgcGVydHVyYmF0aW9uIHJpbmdzIHJhZGlhdGluZyBmcm9tIHRoZSBwYXNzaW5nIHN0YXJcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMjsgaysrKSB7XG4gICAgICAgIGNvbnN0IHJpbmdQaGFzZSA9IChzdGFyLnB1bHNlUGhhc2UgKiAwLjM1ICsgayAqIDAuNSkgJSAxO1xuICAgICAgICBjb25zdCByaW5nUiA9IDE2ICsgcmluZ1BoYXNlICogNzY7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjEyLCAxMjEsICR7KDEgLSByaW5nUGhhc2UpICogMC41ICogYWxwaGF9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3Muc3gsIHBvcy5zeSwgcmluZ1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdWJ0bGUgcGVydHVyYmF0aW9uIGZvcmNlIHZlY3RvcnMgdG93YXJkIHRoZSBPb3J0IENsb3VkIGNlbnRlclxuICAgICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG4gICAgICBjb25zdCBkeCA9IGN4IC0gcG9zLnN4O1xuICAgICAgY29uc3QgZHkgPSBjeSAtIHBvcy5zeTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg5MiwgMjI1LCAyNTUsICR7MC40MiAqIGFscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwb3Muc3gsIHBvcy5zeSk7XG4gICAgICBjdHgubGluZVRvKHBvcy5zeCArIChkeCAvIGxlbikgKiA1OCwgcG9zLnN5ICsgKGR5IC8gbGVuKSAqIDU4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFN0YXIgZ2xvd1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwb3Muc3gsIHBvcy5zeSwgMSwgcG9zLnN4LCBwb3Muc3ksIDI0KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMjU1LCAyNTUsICR7YWxwaGF9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgYHJnYmEoMjU1LCAyMTYsIDEzOCwgJHswLjg1ICogYWxwaGF9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxNjAsIDgwLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy5zeCwgcG9zLnN5LCAyNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gTGFiZWxcbiAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc291cmNlLW92ZXInO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjMyLCAxNzUsICR7YWxwaGF9KWA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYFx1MjYwNSAke3N0YXIubmFtZX1gLCBwb3Muc3gsIHBvcy5zeSAtIDIwKTtcbiAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGFuZXRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG4gICAgY29uc3QgaW5uZXJTY2FsZUJvb3N0ID0gMC41NSArIHRoaXMudmlld1pvb20gKiAwLjc1O1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5wbGFuZXRzKSB7XG4gICAgICBjb25zdCBzciA9IHRoaXMuYXVUb1NjcmVlblJhZGl1cyhwLm9yYml0QVUpO1xuICAgICAgaWYgKHNyIDwgNikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHNyO1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKHAuYW5nbGUpICogc3I7XG4gICAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCgyLCBwLnJhZGl1c1B4ICogaW5uZXJTY2FsZUJvb3N0KTtcblxuICAgICAgLy8gSnVwaXRlciBnZXRzIGEgcHJvbWluZW50IGdyYXZpdGF0aW9uYWwgaW5mbHVlbmNlIGhhbG8hXG4gICAgICBpZiAocC5pc0p1cGl0ZXIpIHtcbiAgICAgICAgY29uc3QgaGlsbFIgPSBNYXRoLm1heCgxNiwgdGhpcy5hdVRvU2NyZWVuUmFkaXVzKHAub3JiaXRBVSArIDEuNikgLSBzcik7XG4gICAgICAgIGNvbnN0IGhHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHB4LCBweSwgcmFkaXVzLCBweCwgcHksIGhpbGxSKTtcbiAgICAgICAgaEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0MCwgMTg0LCAxMjAsIDAuMjQpJyk7XG4gICAgICAgIGhHcmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDE4MiwgMTQ2LCAyNTUsIDAuMDgpJyk7XG4gICAgICAgIGhHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODIsIDE0NiwgMjU1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaEdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIGhpbGxSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgLy8gU3VidGxlIGRhc2hlZCBIaWxsLXNwaGVyZSByaW5nIHdoZW4gem9vbWVkIGluXG4gICAgICAgIGlmICh0aGlzLnZpZXdab29tID4gMC4zNSkge1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQwLCAxODQsIDEyMCwgMC4yOCknO1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHB4LCBweSwgaGlsbFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQbGFuZXQgZ2xvd1xuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIDAsIHB4LCBweSwgcmFkaXVzICogMi40KTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIHAuZ2xvd0NvbG9yKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCByYWRpdXMgKiAyLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFBsYW5ldCBib2R5XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFNhdHVybiByaW5nXG4gICAgICBpZiAocC5uYW1lID09PSAnU2F0dXJuJyAmJiB0aGlzLnZpZXdab29tID4gMC4zNSkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzUsIDIyMCwgMTc1LCAwLjcyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UocHgsIHB5LCByYWRpdXMgKiAyLjAsIHJhZGl1cyAqIDAuNjUsIC0wLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gTGFiZWwgSnVwaXRlciBhbHdheXM7IGxhYmVsIEVhcnRoICYgU2F0dXJuIHdoZW4gem9vbWVkIGluXG4gICAgICBpZiAocC5pc0p1cGl0ZXIgfHwgKHRoaXMudmlld1pvb20gPiAwLjQ1ICYmIChwLm5hbWUgPT09ICdFYXJ0aCcgfHwgcC5uYW1lID09PSAnU2F0dXJuJykpKSB7XG4gICAgICAgIGN0eC5mb250ID0gJzExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmlzSnVwaXRlciA/ICcjZmZkOWEwJyA6ICdyZ2JhKDIwMCwgMjI4LCAyNTUsIDAuODUpJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQocC5uYW1lLCBweCwgcHkgLSByYWRpdXMgLSA2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTb2xhckZsYXJlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGlmIChzaW0uc29sYXJGbGFyZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBmbGFyZSBvZiBzaW0uc29sYXJGbGFyZXMpIHtcbiAgICAgIGNvbnN0IHNyID0gdGhpcy5hdVRvU2NyZWVuUmFkaXVzKGZsYXJlLnJhZGl1c0FVKTtcbiAgICAgIGNvbnN0IGFscGhhID0gZmxhcmUuaW50ZW5zaXR5ICogKGZsYXJlLnNoaWVsZGVkID8gMC4zNSA6IDAuNzIpO1xuICAgICAgY29uc3QgY29sb3IgPSBmbGFyZS5zaGllbGRlZFxuICAgICAgICA/IGByZ2JhKDk0LCAyNDIsIDE4MiwgJHthbHBoYX0pYFxuICAgICAgICA6IGByZ2JhKDI1NSwgMTI2LCA3MSwgJHthbHBoYX0pYDtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gZmxhcmUuc2hpZWxkZWQgPyAyLjUgOiA0LjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgc3IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgY29yb25hbCBzaG9ja3dhdmUgc2hpbW1lclxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZmxhcmUuc2hpZWxkZWRcbiAgICAgICAgPyBgcmdiYSg5MiwgMjI1LCAyNTUsICR7YWxwaGEgKiAwLjV9KWBcbiAgICAgICAgOiBgcmdiYSgyNTUsIDIxMiwgMTIxLCAke2FscGhhICogMC42fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBNYXRoLm1heCgyLCBzciAtIDYpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBY3RpdmVDb21ldHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiBzaW0uYWN0aXZlQ29tZXRzKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gYy5pZCA9PT0gc2ltLnNlbGVjdGVkQ29tZXRJZDtcbiAgICAgIGNvbnN0IGhlYWQgPSB0aGlzLmF1VG9TY3JlZW4oYy54LCBjLnkpO1xuXG4gICAgICAvLyAxLiBHbG93aW5nIHZlY3RvciBvcmJpdGFsIHBhdGggdHJhaWxcbiAgICAgIGlmIChjLnRyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGMudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwdCA9IHRoaXMuYXVUb1NjcmVlbihjLnRyYWlsW2ldLngsIGMudHJhaWxbaV0ueSk7XG4gICAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHQuc3gsIHB0LnN5KTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHQuc3gsIHB0LnN5KTtcbiAgICAgICAgfVxuICAgICAgICBjdHgubGluZVRvKGhlYWQuc3gsIGhlYWQuc3kpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkXG4gICAgICAgICAgPyAncmdiYSg5MiwgMjI1LCAyNTUsIDAuNzUpJ1xuICAgICAgICAgIDogJ3JnYmEoMTIwLCAyMDAsIDI1NSwgMC4zNSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDIuMCA6IDEuMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyAyLiBUd2luIFRhaWxzICh3aGVuIHN1YmxpbWF0aW5nIGluc2lkZSBGcm9zdCBMaW5lISlcbiAgICAgIGlmIChjLnRhaWxJbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICAgICAgY29uc3QgdGFpbFNjYWxlID0gKDI4ICsgdGhpcy52aWV3Wm9vbSAqIDY4KSAqIGMudGFpbEludGVuc2l0eTtcblxuICAgICAgICAvLyBBLiBDdXJ2ZWQgR29sZGVuLVdoaXRlIER1c3QgVGFpbCB0cmFpbGluZyBhbG9uZyBvcmJpdFxuICAgICAgICBpZiAoYy5kdXN0VHJhaWwubGVuZ3RoID4gMikge1xuICAgICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgYy5kdXN0VHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHAwID0gdGhpcy5hdVRvU2NyZWVuKGMuZHVzdFRyYWlsW2kgLSAxXS54LCBjLmR1c3RUcmFpbFtpIC0gMV0ueSk7XG4gICAgICAgICAgICBjb25zdCBwMSA9IHRoaXMuYXVUb1NjcmVlbihjLmR1c3RUcmFpbFtpXS54LCBjLmR1c3RUcmFpbFtpXS55KTtcbiAgICAgICAgICAgIGNvbnN0IGZyYWMgPSBpIC8gYy5kdXN0VHJhaWwubGVuZ3RoO1xuICAgICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMjIsIDE1MiwgJHtmcmFjICogMC40MiAqIGMudGFpbEludGVuc2l0eX0pYDtcbiAgICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjUgKyAoMSAtIGZyYWMpICogNy41ICogYy50YWlsSW50ZW5zaXR5O1xuICAgICAgICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgY3R4Lm1vdmVUbyhwMC5zeCwgcDAuc3kpO1xuICAgICAgICAgICAgY3R4LmxpbmVUbyhwMS5zeCwgcDEuc3kpO1xuICAgICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEIuIFN0cmFpZ2h0IEVsZWN0cmljLUJsdWUgSW9uIFRhaWwgcG9pbnRpbmcgZGlyZWN0bHkgQVdBWSBmcm9tIHRoZSBTdW4hXG4gICAgICAgIGNvbnN0IGR4U3VuID0gaGVhZC5zeCAtIGN4O1xuICAgICAgICBjb25zdCBkeVN1biA9IGhlYWQuc3kgLSBjeTtcbiAgICAgICAgY29uc3Qgc3VuRGlzdFB4ID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkeFN1biwgZHlTdW4pKTtcbiAgICAgICAgY29uc3QgdXggPSBkeFN1biAvIHN1bkRpc3RQeDtcbiAgICAgICAgY29uc3QgdXkgPSBkeVN1biAvIHN1bkRpc3RQeDtcbiAgICAgICAgY29uc3QgaW9uTGVuID0gdGFpbFNjYWxlICogMS40NTtcbiAgICAgICAgY29uc3QgZW5kWCA9IGhlYWQuc3ggKyB1eCAqIGlvbkxlbjtcbiAgICAgICAgY29uc3QgZW5kWSA9IGhlYWQuc3kgKyB1eSAqIGlvbkxlbjtcblxuICAgICAgICBjb25zdCBpb25HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGhlYWQuc3gsIGhlYWQuc3ksIGVuZFgsIGVuZFkpO1xuICAgICAgICBpb25HcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxMjAsIDIzMiwgMjU1LCAkezAuOSAqIGMudGFpbEludGVuc2l0eX0pYCk7XG4gICAgICAgIGlvbkdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDYyLCAxNjgsIDI1NSwgJHswLjQ4ICogYy50YWlsSW50ZW5zaXR5fSlgKTtcbiAgICAgICAgaW9uR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDAsIDEyMCwgMjU1LCAwKScpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlvbkdyYWQ7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjYgKyBjLnRhaWxJbnRlbnNpdHkgKiAyLjI7XG4gICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGhlYWQuc3gsIGhlYWQuc3kpO1xuXG4gICAgICAgIGlmIChjLmlvbkJ1ZmZldCA+IDAuMDUpIHtcbiAgICAgICAgICAvLyBTb2xhciBmbGFyZSBidWZmZXRpbmcgcmlwcGxlIGFsb25nIHRoZSBpb24gdGFpbCFcbiAgICAgICAgICBjb25zdCBwZXJwWCA9IC11eTtcbiAgICAgICAgICBjb25zdCBwZXJwWSA9IHV4O1xuICAgICAgICAgIGNvbnN0IHNlZ3MgPSA2O1xuICAgICAgICAgIGZvciAobGV0IGsgPSAxOyBrIDw9IHNlZ3M7IGsrKykge1xuICAgICAgICAgICAgY29uc3QgdCA9IGsgLyBzZWdzO1xuICAgICAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIyICsgayAqIDEuOSkgKiA4ICogYy5pb25CdWZmZXQgKiB0O1xuICAgICAgICAgICAgY3R4LmxpbmVUbyhoZWFkLnN4ICsgdXggKiBpb25MZW4gKiB0ICsgcGVycFggKiB3YXZlLCBoZWFkLnN5ICsgdXkgKiBpb25MZW4gKiB0ICsgcGVycFkgKiB3YXZlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LmxpbmVUbyhlbmRYLCBlbmRZKTtcbiAgICAgICAgfVxuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gQ29tYSBoYWxvXG4gICAgICAgIGNvbnN0IGNvbWFSID0gNiArIGMudGFpbEludGVuc2l0eSAqICg4ICsgdGhpcy52aWV3Wm9vbSAqIDgpO1xuICAgICAgICBjb25zdCBjb21hR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChoZWFkLnN4LCBoZWFkLnN5LCAxLCBoZWFkLnN4LCBoZWFkLnN5LCBjb21hUik7XG4gICAgICAgIGNvbWFHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgICAgICBjb21hR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgYHJnYmEoMTQ1LCAyNDAsIDI1NSwgJHswLjg1ICogYy50YWlsSW50ZW5zaXR5fSlgKTtcbiAgICAgICAgY29tYUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgwLCAxOTAsIDI1NSwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbWFHcmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoaGVhZC5zeCwgaGVhZC5zeSwgY29tYVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBDb21ldCBudWNsZXVzIGNvcmVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGhlYWQuc3gsIGhlYWQuc3ksIGlzU2VsZWN0ZWQgPyAzLjggOiAyLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFNlbGVjdGlvbiByZXRpY2xlICsgbGFiZWxcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkyLCAyMjUsIDI1NSwgMC44NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoaGVhZC5zeCwgaGVhZC5zeSwgMTEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDlmNGZmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGMuaWQsIGhlYWQuc3ggKyAxNCwgaGVhZC5zeSArIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1bihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5IH0gPSB0aGlzLmdldENlbnRlcigpO1xuICAgIGNvbnN0IGZsYXJlUHVsc2UgPSBzaW0uaGFzVW5zaGllbGRlZEZsYXJlKCkgPyAxLjI1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEyKSA6IDEuMDtcbiAgICBjb25zdCBiYXNlUiA9ICg2LjUgKyB0aGlzLnZpZXdab29tICogNi41KSAqIGZsYXJlUHVsc2U7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBjb25zdCBjb3JvbmEgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBiYXNlUiAqIDAuNCwgY3gsIGN5LCBiYXNlUiAqIDQuNSk7XG4gICAgY29yb25hLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MiwgMjMyLCAxKScpO1xuICAgIGNvcm9uYS5hZGRDb2xvclN0b3AoMC4yNSwgJ3JnYmEoMjU1LCAyMTQsIDExMCwgMC44NSknKTtcbiAgICBjb3JvbmEuYWRkQ29sb3JTdG9wKDAuNiwgc2ltLmhhc1Vuc2hpZWxkZWRGbGFyZSgpID8gJ3JnYmEoMjU1LCAxMTgsIDUyLCAwLjQyKScgOiAncmdiYSgyNTUsIDE2OCwgNjQsIDAuMjUpJyk7XG4gICAgY29yb25hLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEyMCwgMzAsIDApJyk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gY29yb25hO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgYmFzZVIgKiA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZWYwJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGJhc2VSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBaW1HdWlkZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5haW1TdGFydCB8fCAhdGhpcy5haW1DdXJyZW50KSByZXR1cm47XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIxMiwgMTIxLCAwLjc4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5haW1TdGFydC54LCB0aGlzLmFpbVN0YXJ0LnkpO1xuICAgIGN0eC5saW5lVG8odGhpcy5haW1DdXJyZW50LngsIHRoaXMuYWltQ3VycmVudC55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDQ3OSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5haW1TdGFydC54LCB0aGlzLmFpbVN0YXJ0LnksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdzdGFyX251ZGdlJ1xuICB8ICdnYWxhY3RpY190aWRlJ1xuICB8ICdmcm9zdF9saW5lJ1xuICB8ICdwZXJpaGVsaW9uJ1xuICB8ICdqdXBpdGVyX3NsaW5nc2hvdCdcbiAgfCAnc29sYXJfZmxhcmUnXG4gIHwgJ3NoaWVsZF9yZWNhbGlicmF0ZSdcbiAgfCAndWlfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNDUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ29vcnRfY2xvdWRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfc3BhY2UubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXN1bHQubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnNldE11dGVkKG11dGVkKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogODAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHBsYXlTZngobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBzd2l0Y2ggKG5hbWUpIHtcbiAgICAgIGNhc2UgJ3VpX2NsaWNrJzoge1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2luZScsIDY2MCwgODgwLCBub3csIDAuMDYsIDAuMTQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3N0YXJfbnVkZ2UnOiB7XG4gICAgICAgIC8vIEV0aGVyZWFsIGhhcm1vbmljIGNoaW1lICsgZGVlcCBncmF2aXRhdGlvbmFsIHN1Yi1wdWxzZVxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2luZScsIDE5NiwgMTMwLjgsIG5vdywgMC41NSwgMC4yMik7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsICd0cmlhbmdsZScsIDU4Ny4zMywgODgwLCBub3cgKyAwLjAzLCAwLjQyLCAwLjE2KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgJ3NpbmUnLCAxMTc0LjY2LCAxMzE4LjUsIG5vdyArIDAuMDgsIDAuNDUsIDAuMSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZ2FsYWN0aWNfdGlkZSc6IHtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgJ3NpbmUnLCAxMTAsIDE2NC44LCBub3csIDAuOSwgMC4yNCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsICd0cmlhbmdsZScsIDMyOS42MywgNDQwLCBub3cgKyAwLjA2LCAwLjg1LCAwLjE0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgJ3NpbmUnLCA2NTkuMjUsIDk4Ny43Nywgbm93ICsgMC4xMiwgMC43NSwgMC4xKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdmcm9zdF9saW5lJzoge1xuICAgICAgICAvLyBDcnlzdGFsbGluZSBzdWJsaW1hdGlvbiBzaGltbWVyXG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsICdzaW5lJywgODgwLCAxMzE4LjUsIG5vdywgMC4zNSwgMC4xNCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsICdzaW5lJywgMTMxOC41LCAxNzYwLCBub3cgKyAwLjA4LCAwLjM4LCAwLjEyKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdwZXJpaGVsaW9uJzoge1xuICAgICAgICAvLyBTd2VlcGluZyBsdW1pbm91cyB3aG9vc2hcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgJ3RyaWFuZ2xlJywgMjYwLCA1MjAsIG5vdywgMC40LCAwLjE2KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgJ3NpbmUnLCA1MjAsIDM5MCwgbm93ICsgMC4xOCwgMC40NSwgMC4xNCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnanVwaXRlcl9zbGluZ3Nob3QnOiB7XG4gICAgICAgIC8vIERlZXAgZ3Jhdml0eS1hc3Npc3QgYmVuZFxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2F3dG9vdGgnLCAxNDYuOCwgMjIwLCBub3csIDAuNDgsIDAuMSk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsICdzaW5lJywgMjkzLjY2LCA1ODcuMzMsIG5vdyArIDAuMDYsIDAuNTIsIDAuMTgpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3NvbGFyX2ZsYXJlJzoge1xuICAgICAgICAvLyBEcmFtYXRpYyBlbGVjdHJvbWFnbmV0aWMgd2F2ZSBzd2VlcFxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2F3dG9vdGgnLCAzMjAsIDkyLCBub3csIDAuNzUsIDAuMTMpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAndHJpYW5nbGUnLCA2NDAsIDE4MCwgbm93ICsgMC4wNSwgMC42NSwgMC4xMSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc2hpZWxkX3JlY2FsaWJyYXRlJzoge1xuICAgICAgICAvLyBDcmlzcCBhZmZpcm1hdGl2ZSB0ZWxlbWV0cnkgbG9ja1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2luZScsIDUyMy4yNSwgNjU5LjI1LCBub3csIDAuMTQsIDAuMTgpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAnc2luZScsIDY1OS4yNSwgMTA0Ni41LCBub3cgKyAwLjExLCAwLjI4LCAwLjIpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvbmUoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgZGVzdDogQXVkaW9Ob2RlLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIGZyZXFTdGFydDogbnVtYmVyLFxuICAgIGZyZXFFbmQ6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHBlYWtHYWluOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxU3RhcnQsIHN0YXJ0VGltZSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBmcmVxRW5kKSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIHN0YXJ0VGltZSArIE1hdGgubWluKDAuMDMsIGR1cmF0aW9uICogMC4yNSkpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChzdGFydFRpbWUpO1xuICAgIG9zYy5zdG9wKHN0YXJ0VGltZSArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUX09SREVSLCBDT05DRVBUUywgZ2V0VHV0b3JpYWxTdGVwVGV4dCwgTUlTU0lPTlMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBDb25jZXB0SWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IE9ic2VydmF0b3J5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IE9ic2VydmF0b3J5QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcblxudHlwZSBUZWxlbWV0cnlUYWIgPSAnY29tZXRzJyB8ICdnb2FscycgfCAnbG9nJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5VUkge1xuICBwcml2YXRlIHNpbTogT3JiaXRhbFNpbXVsYXRpb247XG4gIHByaXZhdGUgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IE9ic2VydmF0b3J5QXVkaW87XG5cbiAgcHJpdmF0ZSBhY3RpdmVUYWI6IFRlbGVtZXRyeVRhYiA9ICdjb21ldHMnO1xuICBwcml2YXRlIHRlbGVtZXRyeU9wZW46IGJvb2xlYW47XG4gIHByaXZhdGUgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBwcml2YXRlIGh1ZFllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXllYXInKSE7XG4gIHByaXZhdGUgaHVkQ29tZXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb21ldHMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFNpZ25hbEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNpZ25hbC1maWxsJykhO1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpITtcbiAgcHJpdmF0ZSBidG5UZWxlbWV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRlbGVtZXRyeScpITtcbiAgcHJpdmF0ZSBidG5DbG9zZVRlbGVtZXRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtdGVsZW1ldHJ5JykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0U3RlcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gIHByaXZhdGUgZmxhcmVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhcmUtYmFubmVyJykhO1xuICBwcml2YXRlIGJ0blNoaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hpZWxkJykhO1xuXG4gIHByaXZhdGUgdGVsZW1ldHJ5UGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZW1ldHJ5LXBhbmVsJykhO1xuICBwcml2YXRlIHRlbGVtZXRyeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZW1ldHJ5LWJvZHknKSE7XG4gIHByaXZhdGUgdGFiQ29tZXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1jb21ldHMnKSE7XG4gIHByaXZhdGUgdGFiR29hbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWdvYWxzJykhO1xuICBwcml2YXRlIHRhYkxvZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItbG9nJykhO1xuXG4gIHByaXZhdGUgYnRuUGFzc2luZ1N0YXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhc3Npbmctc3RhcicpITtcbiAgcHJpdmF0ZSBidG5HYWxhY3RpY1RpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdhbGFjdGljLXRpZGUnKSE7XG4gIHByaXZhdGUgYnRuVmlld091dGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWV3LW91dGVyJykhO1xuICBwcml2YXRlIGJ0blZpZXdJbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmlldy1pbm5lcicpITtcbiAgcHJpdmF0ZSB3YXJwQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy53YXJwLWJ0bicpKTtcblxuICBwcml2YXRlIGNvbmNlcHRCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJhY2tkcm9wJykhO1xuICBwcml2YXRlIGNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICBwcml2YXRlIGNvbmNlcHRWb2NhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXZvY2FiJykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpITtcblxuICBwcml2YXRlIGd1aWRlQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgZ3VpZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuR3VpZGVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSE7XG5cbiAgcHJpdmF0ZSBsYXN0SHVkVGljayA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBPcmJpdGFsU2ltdWxhdGlvbiwgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXIsIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5yZW5kZXJlciA9IHJlbmRlcmVyO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIC8vIERlZmF1bHQgdGVsZW1ldHJ5IG9wZW4gb24gd2lkZSBkZXNrdG9wLCBjb2xsYXBzZWQgb24gbW9iaWxlL25hcnJvdyB2aWV3cG9ydHNcbiAgICB0aGlzLnRlbGVtZXRyeU9wZW4gPSB3aW5kb3cuaW5uZXJXaWR0aCA+PSA5NjA7XG4gICAgdGhpcy5hcHBseVRlbGVtZXRyeVZpc2liaWxpdHkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnb24tdGl0bGUnKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGFzc2luZ1N0YXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5yZW5kZXJlci50YXJnZXRab29tID4gMC41KSB7XG4gICAgICAgIHRoaXMuc2V0Vmlld1ByZXNldCgnb3V0ZXInKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJQYXNzaW5nU3RhcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HYWxhY3RpY1RpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5yZW5kZXJlci50YXJnZXRab29tID4gMC41KSB7XG4gICAgICAgIHRoaXMuc2V0Vmlld1ByZXNldCgnb3V0ZXInKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJHYWxhY3RpY1RpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmlld091dGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zZXRWaWV3UHJlc2V0KCdvdXRlcicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WaWV3SW5uZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFZpZXdQcmVzZXQoJ2lubmVyJyk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLndhcnBCdXR0b25zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgY29uc3Qgd2FycCA9IE51bWJlcihidG4uZGF0YXNldC53YXJwID8/ICcxJyk7XG4gICAgICAgIHRoaXMuc2ltLnNldFRpbWVXYXJwKHdhcnApO1xuICAgICAgICB0aGlzLnN5bmNXYXJwQnV0dG9ucygpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TaGllbGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zaGllbGRUZWxlbWV0cnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGVsZW1ldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlPcGVuID0gIXRoaXMudGVsZW1ldHJ5T3BlbjtcbiAgICAgIHRoaXMuYXBwbHlUZWxlbWV0cnlWaXNpYmlsaXR5KCk7XG4gICAgICBpZiAodGhpcy50ZWxlbWV0cnlPcGVuKSB0aGlzLnJlbmRlclRlbGVtZXRyeUJvZHkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VUZWxlbWV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnRlbGVtZXRyeU9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuYXBwbHlUZWxlbWV0cnlWaXNpYmlsaXR5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYkNvbWV0cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3dpdGNoVGFiKCdjb21ldHMnKSk7XG4gICAgdGhpcy50YWJHb2Fscy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3dpdGNoVGFiKCdnb2FscycpKTtcbiAgICB0aGlzLnRhYkxvZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3dpdGNoVGFiKCdsb2cnKSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0QmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLW9wZW4nKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0TW9kYWwoKTtcbiAgICAgIHRoaXMucmVmcmVzaEFsbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkZpZWxkR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnbW9kYWwtb3BlbicpO1xuICAgICAgdGhpcy5zaW0uZGlzbWlzc0NvbmNlcHRNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU2ltdWxhdGlvbiBldmVudHNcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdCcsIChpZDogQ29uY2VwdElkKSA9PiB7XG4gICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMucmVmcmVzaEFsbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2xvZycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRlbGVtZXRyeU9wZW4gJiYgdGhpcy5hY3RpdmVUYWIgPT09ICdsb2cnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyVGVsZW1ldHJ5Qm9keSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc2V0Vmlld1ByZXNldChwcmVzZXQ6ICdvdXRlcicgfCAnaW5uZXInKTogdm9pZCB7XG4gICAgaWYgKHByZXNldCA9PT0gJ291dGVyJykge1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRUYXJnZXRab29tKDApO1xuICAgICAgdGhpcy5idG5WaWV3T3V0ZXIuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmJ0blZpZXdJbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRUYXJnZXRab29tKDEpO1xuICAgICAgdGhpcy5idG5WaWV3SW5uZXIuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmJ0blZpZXdPdXRlci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuc2ltLm5vdGlmeUlubmVyVmlld09wZW5lZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3dpdGNoVGFiKHRhYjogVGVsZW1ldHJ5VGFiKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgIHRoaXMudGFiQ29tZXRzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhYiA9PT0gJ2NvbWV0cycpO1xuICAgIHRoaXMudGFiR29hbHMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGFiID09PSAnZ29hbHMnKTtcbiAgICB0aGlzLnRhYkxvZy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YWIgPT09ICdsb2cnKTtcbiAgICB0aGlzLnJlbmRlclRlbGVtZXRyeUJvZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlUZWxlbWV0cnlWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIHRoaXMudGVsZW1ldHJ5UGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY29sbGFwc2VkJywgIXRoaXMudGVsZW1ldHJ5T3Blbik7XG4gICAgdGhpcy5idG5UZWxlbWV0cnkuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy50ZWxlbWV0cnlPcGVuKTtcbiAgfVxuXG4gIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgfVxuXG4gIHN5bmNXYXJwQnV0dG9ucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLndhcnBCdXR0b25zKSB7XG4gICAgICBjb25zdCB3YXJwID0gTnVtYmVyKGJ0bi5kYXRhc2V0LndhcnAgPz8gJzEnKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB3YXJwID09PSB0aGlzLnNpbS50aW1lV2FycCk7XG4gICAgfVxuICB9XG5cbiAgc2hvd0NvbmNlcHRNb2RhbChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gZGVmLnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRlZi50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gZGVmLmJvZHk7XG4gICAgdGhpcy5jb25jZXB0Vm9jYWIuaW5uZXJIVE1MID0gYDxzdHJvbmc+S2V5IFRlcm0gXHUyMDE0ICR7ZGVmLnZvY2FiVGVybX06PC9zdHJvbmc+ICR7ZGVmLnZvY2FiRGVmfWA7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1vcGVuJyk7XG4gICAgdGhpcy5jb25jZXB0QmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5GaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnBhdXNlZEJ5TW9kYWwgPSB0cnVlO1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9IENPTkNFUFRfT1JERVIubWFwKChpZCkgPT4ge1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRTW2lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zaW0uc2VlbkNvbmNlcHRzLmhhcyhpZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbSAke3VubG9ja2VkID8gJycgOiAnbG9ja2VkJ31cIj5cbiAgICAgICAgICA8aDQ+JHtjLnRpdGxlfSAke3VubG9ja2VkID8gJycgOiAnKFVuZGlzY292ZXJlZCknfTwvaDQ+XG4gICAgICAgICAgPHA+JHtjLmJvZHl9PC9wPlxuICAgICAgICAgIDxwIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7Y29sb3I6I2ZmZDQ3OTtcIj48c3Ryb25nPiR7Yy52b2NhYlRlcm19Ojwvc3Ryb25nPiAke2Mudm9jYWJEZWZ9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1vcGVuJyk7XG4gICAgdGhpcy5ndWlkZUJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcmVmcmVzaEFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bmNXYXJwQnV0dG9ucygpO1xuICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgdGhpcy51cGRhdGVCYW5uZXJzKCk7XG4gICAgaWYgKHRoaXMudGVsZW1ldHJ5T3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJUZWxlbWV0cnlCb2R5KCk7XG4gICAgfVxuICB9XG5cbiAgdGljayhub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0SHVkVGljayA8IDE0MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdEh1ZFRpY2sgPSBub3dNcztcbiAgICB0aGlzLnVwZGF0ZVRvcEh1ZCgpO1xuICAgIHRoaXMudXBkYXRlQmFubmVycygpO1xuICAgIGlmICh0aGlzLnRlbGVtZXRyeU9wZW4gJiYgdGhpcy5hY3RpdmVUYWIgPT09ICdjb21ldHMnKSB7XG4gICAgICB0aGlzLnJlbmRlclRlbGVtZXRyeUJvZHkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFllYXIudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5mb3JtYXRTaW1ZZWFyKCk7XG4gICAgdGhpcy5odWRDb21ldHMudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uYWN0aXZlQ29tZXRzLmxlbmd0aCk7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5zY29yZSk7XG5cbiAgICBjb25zdCBzaWcgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLnNpZ25hbEludGVncml0eSk7XG4gICAgdGhpcy5odWRTaWduYWxGaWxsLnN0eWxlLndpZHRoID0gYCR7c2lnfSVgO1xuICAgIGlmIChzaWcgPCA1MCkge1xuICAgICAgdGhpcy5odWRTaWduYWxGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmY1ZTQ3LCAjZmZiMzQ3KSc7XG4gICAgfSBlbHNlIGlmIChzaWcgPCA4MCkge1xuICAgICAgdGhpcy5odWRTaWduYWxGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmZiMzQ3LCAjZmZkNDc5KSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkU2lnbmFsRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzVlZjJiNiwgIzVjZTFmZiknO1xuICAgIH1cblxuICAgIC8vIFN5bmMgdmlldyBwcmVzZXQgYWN0aXZlIGhpZ2hsaWdodCBpZiB1c2VyIHpvb21lZCBtYW51YWxseSB2aWEgc2Nyb2xsIHdoZWVsXG4gICAgaWYgKHRoaXMucmVuZGVyZXIudGFyZ2V0Wm9vbSA+PSAwLjU1KSB7XG4gICAgICB0aGlzLmJ0blZpZXdJbm5lci5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuYnRuVmlld091dGVyLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blZpZXdPdXRlci5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuYnRuVmlld0lubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmFubmVycygpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93RmxhcmUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNpbS5oYXNVbnNoaWVsZGVkRmxhcmUoKTtcbiAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93RmxhcmUpO1xuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNob3dGbGFyZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB0dXQgPSBnZXRUdXRvcmlhbFN0ZXBUZXh0KHRoaXMuc2ltLnR1dG9yaWFsU3RlcCwgdGhpcy5pc1RvdWNoKTtcbiAgICBpZiAodHV0KSB7XG4gICAgICB0aGlzLnR1dFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IHR1dC5iYWRnZTtcbiAgICAgIHRoaXMudHV0VGV4dC5pbm5lckhUTUwgPSB0dXQuaHRtbDtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUZWxlbWV0cnlCb2R5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2NvbWV0cycpIHtcbiAgICAgIGlmICh0aGlzLnNpbS5hY3RpdmVDb21ldHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMudGVsZW1ldHJ5Qm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1lbnRyeVwiPlxuICAgICAgICAgICAgTm8gZGl2aW5nIGNvbWV0cyB0cmFja2VkIHlldC4gVHJpZ2dlciBhIDxzdHJvbmc+UGFzc2luZyBTdGFyPC9zdHJvbmc+IG9yIDxzdHJvbmc+R2FsYWN0aWMgVGlkZTwvc3Ryb25nPiB0byBwZXJ0dXJiIGljZWJhbGxzIGZyb20gdGhlIE9vcnQgQ2xvdWQhXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy50ZWxlbWV0cnlCb2R5LmlubmVySFRNTCA9IHRoaXMuc2ltLmFjdGl2ZUNvbWV0c1xuICAgICAgICAubWFwKChjKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBjLmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZENvbWV0SWQ7XG4gICAgICAgICAgY29uc3QgZGlzdFN0ciA9IGMuckFVID49IDEwMCA/IGAke01hdGgucm91bmQoYy5yQVUpLnRvTG9jYWxlU3RyaW5nKCl9IEFVYCA6IGAke2MuckFVLnRvRml4ZWQoMil9IEFVYDtcbiAgICAgICAgICBjb25zdCBwZXJpb2RTdHIgPVxuICAgICAgICAgICAgYy5wZXJpb2RZZWFycyA9PT0gbnVsbFxuICAgICAgICAgICAgICA/ICdFc2NhcGUgUGF0aCdcbiAgICAgICAgICAgICAgOiBjLnBlcmlvZFllYXJzID49IDEwMDBcbiAgICAgICAgICAgICAgICA/IGAkeyhjLnBlcmlvZFllYXJzIC8gMTAwMCkudG9GaXhlZCgxKX1rIHlyYFxuICAgICAgICAgICAgICAgIDogYCR7Yy5wZXJpb2RZZWFycy50b0ZpeGVkKDEpfSB5cmA7XG4gICAgICAgICAgY29uc3QgYmFkZ2VDbGFzcyA9XG4gICAgICAgICAgICBjLmp1cGl0ZXJJbnRlcmFjdGlvbiAhPT0gJ25vbmUnXG4gICAgICAgICAgICAgID8gJ3NsaW5nc2hvdCdcbiAgICAgICAgICAgICAgOiBjLnRhaWxJbnRlbnNpdHkgPiAwLjI1XG4gICAgICAgICAgICAgICAgPyAndGFpbCdcbiAgICAgICAgICAgICAgICA6ICcnO1xuXG4gICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21ldC1jYXJkICR7c2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1jb21ldC1pZD1cIiR7Yy5pZH1cIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbWV0LWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29tZXQtbmFtZVwiPiR7Yy5pZH08L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb21ldC1iYWRnZSAke2JhZGdlQ2xhc3N9XCI+JHtjLnRhaWxTdGF0ZX08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWdyaWRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48c3Bhbj5EaXN0YW5jZTwvc3Bhbj4ke2Rpc3RTdHJ9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PHNwYW4+UGVyaWhlbGlvbjwvc3Bhbj4ke2MucGVyaWhlbGlvbkFVLnRvRml4ZWQoMil9IEFVPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PHNwYW4+RWNjZW50cmljaXR5PC9zcGFuPmUgPSAke2MuZWNjZW50cmljaXR5LnRvRml4ZWQoMyl9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PHNwYW4+T3JiaXQgUGVyaW9kPC9zcGFuPiR7cGVyaW9kU3RyfTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgLy8gV2lyZSBjbGljay10by1mb2N1cyBvbiBjb21ldCBjYXJkc1xuICAgICAgZm9yIChjb25zdCBjYXJkIG9mIEFycmF5LmZyb20odGhpcy50ZWxlbWV0cnlCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuY29tZXQtY2FyZCcpKSkge1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGlkID0gY2FyZC5kYXRhc2V0LmNvbWV0SWQgPz8gbnVsbDtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RDb21ldChpZCk7XG4gICAgICAgICAgY29uc3QgY29tZXQgPSB0aGlzLnNpbS5hY3RpdmVDb21ldHMuZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpO1xuICAgICAgICAgIGlmIChjb21ldCkge1xuICAgICAgICAgICAgdGhpcy5zZXRWaWV3UHJlc2V0KGNvbWV0LnJBVSA8IDE4ID8gJ2lubmVyJyA6ICdvdXRlcicpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2dvYWxzJykge1xuICAgICAgdGhpcy50ZWxlbWV0cnlCb2R5LmlubmVySFRNTCA9IE1JU1NJT05TLm1hcCgobSkgPT4ge1xuICAgICAgICBjb25zdCBkb25lID0gdGhpcy5zaW0uY29tcGxldGVkTWlzc2lvbnMuaGFzKG0uaWQpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnb2FsLWl0ZW0gJHtkb25lID8gJ2RvbmUnIDogJyd9XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdvYWwtY2hlY2tcIj4ke2RvbmUgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXY+JHttLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTBweDtjb2xvcjojZmZkNDc5O21hcmdpbi10b3A6MnB4O1wiPiske20ucG9pbnRzfSBwdHM8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSkuam9pbignJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTG9nIHRhYlxuICAgIGlmICh0aGlzLnNpbS5sb2dzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy50ZWxlbWV0cnlCb2R5LmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwibG9nLWVudHJ5XCI+QXdhaXRpbmcgb2JzZXJ2YXRvcnkgdGVsZW1ldHJ5Li4uPC9kaXY+YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRlbGVtZXRyeUJvZHkuaW5uZXJIVE1MID0gdGhpcy5zaW0ubG9nc1xuICAgICAgLm1hcChcbiAgICAgICAgKGVudHJ5KSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctZW50cnkgJHtlbnRyeS50b25lfVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibG9nLXRpbWVcIj4ke2VudHJ5LnllYXJMYWJlbH08L3NwYW4+XG4gICAgICAgICAgJHtlbnRyeS5tZXNzYWdlfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBPcmJpdGFsU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjc2ltLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgT3JiaXRhbFNpbXVsYXRpb24oKTtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgT2JzZXJ2YXRvcnlSZW5kZXJlcihjYW52YXMpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBPYnNlcnZhdG9yeUF1ZGlvKCk7XG4gIGNvbnN0IHVpID0gbmV3IE9ic2VydmF0b3J5VUkoc2ltLCByZW5kZXJlciwgYXVkaW8pO1xuXG4gIC8vIFdpcmUgU0ZYIGV2ZW50cyBmcm9tIHNpbXVsYXRpb25cbiAgc2ltLm9uKCdzZngnLCAobmFtZTogc3RyaW5nKSA9PiB7XG4gICAgYXVkaW8ucGxheVNmeChuYW1lIGFzIFBhcmFtZXRlcnM8T2JzZXJ2YXRvcnlBdWRpb1sncGxheVNmeCddPlswXSk7XG4gIH0pO1xuXG4gIC8vIExvYWQgc2F2ZWQgcHJvZ3Jlc3MgJiBhdWRpbyBpbiBiYWNrZ3JvdW5kXG4gIGF1ZGlvLmluaXQoKTtcbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ29vcnRfZmFjdG9yeV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICBpZiAoc2F2ZWQubXV0ZWQpIHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuICAgICAgdWkuc3luY011dGVCdXR0b24oKTtcbiAgICB9XG4gICAgaWYgKEFycmF5LmlzQXJyYXkoc2F2ZWQuY29tcGxldGVkTWlzc2lvbnMpKSB7XG4gICAgICBmb3IgKGNvbnN0IG0gb2Ygc2F2ZWQuY29tcGxldGVkTWlzc2lvbnMpIHNpbS5jb21wbGV0ZWRNaXNzaW9ucy5hZGQobSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYnVpbGRTYXZlU25hcHNob3QgPSAoKTogU2F2ZWRQcm9ncmVzcyA9PiAoe1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBNYXRoLm1heChzYXZlZD8uaGlnaFNjb3JlID8/IDAsIHNpbS5zY29yZSksXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKHNpbS5zZWVuQ29uY2VwdHMpLFxuICAgIGNvbXBsZXRlZE1pc3Npb25zOiBBcnJheS5mcm9tKHNpbS5jb21wbGV0ZWRNaXNzaW9ucyksXG4gICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgfSk7XG5cbiAgc2ltLm9uKCdtaXNzaW9uJywgKCkgPT4ge1xuICAgIHNhdmVTdGF0ZSgnb29ydF9mYWN0b3J5X3NhdmUnLCBidWlsZFNhdmVTbmFwc2hvdCgpKTtcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBidWlsZFNhdmVTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTUwMDAsXG4gICAga2V5OiAnb29ydF9mYWN0b3J5X3NhdmUnLFxuICB9KTtcblxuICAvLyBDYW52YXMgcG9pbnRlciBpbnRlcmFjdGlvbjogY2xpY2svZHJhZyBvbiBPb3J0IENsb3VkIHRvIGxhdW5jaCBhIFBhc3NpbmcgU3Rhciwgb3IgY2xpY2sgYSBjb21ldCB0byB0cmFjayBpdFxuICBsZXQgaXNEcmFnZ2luZ1N0YXIgPSBmYWxzZTtcbiAgbGV0IGRyYWdTdGFydFBvcyA9IHsgeDogMCwgeTogMCB9O1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG5cbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHN4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHN5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG5cbiAgICAvLyBGaXJzdCBjaGVjayBpZiB0YXBwaW5nIGFuIGFjdGl2ZSBjb21ldFxuICAgIGNvbnN0IGhpdENvbWV0ID0gcmVuZGVyZXIuZmluZENvbWV0QXRTY3JlZW4oc2ltLCBzeCwgc3kpO1xuICAgIGlmIChoaXRDb21ldCkge1xuICAgICAgc2ltLnNlbGVjdENvbWV0KGhpdENvbWV0LmlkKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBpZiAoaGl0Q29tZXQuckFVIDwgMTggJiYgcmVuZGVyZXIudGFyZ2V0Wm9vbSA8IDAuNSkge1xuICAgICAgICB1aS5zZXRWaWV3UHJlc2V0KCdpbm5lcicpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSBzdGFydCBhaW1pbmcgYSBQYXNzaW5nIFN0YXJcbiAgICBpc0RyYWdnaW5nU3RhciA9IHRydWU7XG4gICAgZHJhZ1N0YXJ0UG9zID0geyB4OiBzeCwgeTogc3kgfTtcbiAgICByZW5kZXJlci5haW1TdGFydCA9IHsgeDogc3gsIHk6IHN5IH07XG4gICAgcmVuZGVyZXIuYWltQ3VycmVudCA9IHsgeDogc3gsIHk6IHN5IH07XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKCFpc0RyYWdnaW5nU3RhcikgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgcmVuZGVyZXIuYWltQ3VycmVudCA9IHtcbiAgICAgIHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgIHk6IGUuY2xpZW50WSAtIHJlY3QudG9wLFxuICAgIH07XG4gIH0pO1xuXG4gIGNvbnN0IGZpbmlzaFBvaW50ZXJEcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgIGlmICghaXNEcmFnZ2luZ1N0YXIpIHJldHVybjtcbiAgICBpc0RyYWdnaW5nU3RhciA9IGZhbHNlO1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgc3ggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3Qgc3kgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICByZW5kZXJlci5haW1TdGFydCA9IG51bGw7XG4gICAgcmVuZGVyZXIuYWltQ3VycmVudCA9IG51bGw7XG5cbiAgICBjb25zdCB7IGFuZ2xlIH0gPSByZW5kZXJlci5zY3JlZW5Ub0FuZ2xlQW5kUmFkaXVzKGRyYWdTdGFydFBvcy54LCBkcmFnU3RhcnRQb3MueSk7XG4gICAgY29uc3QgZHJhZ0R4ID0gc3ggLSBkcmFnU3RhcnRQb3MueDtcbiAgICBjb25zdCBkcmFnRHkgPSBzeSAtIGRyYWdTdGFydFBvcy55O1xuICAgIC8vIFVzZSBjcm9zcyBwcm9kdWN0IHRvIGRldGVybWluZSBjbG9ja3dpc2UgdnMgY291bnRlci1jbG9ja3dpc2Ugc3RhciBwYXNzIGRpcmVjdGlvblxuICAgIGNvbnN0IHsgY3gsIGN5IH0gPSByZW5kZXJlci5nZXRDZW50ZXIoKTtcbiAgICBjb25zdCBjcm9zcyA9IChkcmFnU3RhcnRQb3MueCAtIGN4KSAqIGRyYWdEeSAtIChkcmFnU3RhcnRQb3MueSAtIGN5KSAqIGRyYWdEeDtcblxuICAgIGlmIChyZW5kZXJlci50YXJnZXRab29tID4gMC42NSkge1xuICAgICAgdWkuc2V0Vmlld1ByZXNldCgnb3V0ZXInKTtcbiAgICB9XG4gICAgc2ltLnRyaWdnZXJQYXNzaW5nU3RhcihhbmdsZSwgY3Jvc3MpO1xuICB9O1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBmaW5pc2hQb2ludGVyRHJhZyk7XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKCkgPT4ge1xuICAgIGlzRHJhZ2dpbmdTdGFyID0gZmFsc2U7XG4gICAgcmVuZGVyZXIuYWltU3RhcnQgPSBudWxsO1xuICAgIHJlbmRlcmVyLmFpbUN1cnJlbnQgPSBudWxsO1xuICB9KTtcblxuICAvLyBNb3VzZSB3aGVlbCBzbW9vdGggem9vbSBiZXR3ZWVuIE91dGVyIE9vcnQgQ2xvdWQgKDApIGFuZCBJbm5lciBTeXN0ZW0gKDEpXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd3aGVlbCcsXG4gICAgKGUpID0+IHtcbiAgICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgc2ltLnBhdXNlZEJ5TW9kYWwpIHJldHVybjtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnN0IGRlbHRhID0gZS5kZWx0YVkgPCAwID8gMC4xNCA6IC0wLjE0O1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHJlbmRlcmVyLnRhcmdldFpvb20gKyBkZWx0YSkpO1xuICAgICAgcmVuZGVyZXIuc2V0VGFyZ2V0Wm9vbShuZXh0KTtcbiAgICAgIGlmIChuZXh0ID49IDAuNzUpIHtcbiAgICAgICAgc2ltLm5vdGlmeUlubmVyVmlld09wZW5lZCgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgeyBwYXNzaXZlOiBmYWxzZSB9XG4gICk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHNpbS5oYXNVbnNoaWVsZGVkRmxhcmUoKSkge1xuICAgICAgICBzaW0uc2hpZWxkVGVsZW1ldHJ5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzaW0uc2V0VGltZVdhcnAoc2ltLnRpbWVXYXJwID09PSAwID8gMTAwIDogMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICBzaW0uc2V0VGltZVdhcnAoMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBzaW0uc2V0VGltZVdhcnAoMTApO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgc2ltLnNldFRpbWVXYXJwKDEwMCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB7XG4gICAgICBzaW0uc2V0VGltZVdhcnAoMTAwMCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgIGlmIChzaW0uaGFzVW5zaGllbGRlZEZsYXJlKCkpIHNpbS5zaGllbGRUZWxlbWV0cnkoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAndicgfHwgZS5rZXkgPT09ICdWJykge1xuICAgICAgdWkuc2V0Vmlld1ByZXNldChyZW5kZXJlci50YXJnZXRab29tIDwgMC41ID8gJ2lubmVyJyA6ICdvdXRlcicpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICBpZiAoIXNpbS5wYXVzZWRCeU1vZGFsKSBzaW0udHJpZ2dlclBhc3NpbmdTdGFyKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXJcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLnJvdW5kKHNpbS5zaWduYWxJbnRlZ3JpdHkpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBhY3RpdmVDb21ldHM6IHNpbS5hY3RpdmVDb21ldHMubGVuZ3RoLFxuICAgICAgICAgIHNlbGVjdGVkQ29tZXRJZDogc2ltLnNlbGVjdGVkQ29tZXRJZCxcbiAgICAgICAgICB2aWV3Wm9vbTogTnVtYmVyKHJlbmRlcmVyLnZpZXdab29tLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHRpbWVXYXJwOiBzaW0udGltZVdhcnAsXG4gICAgICAgICAgc2ltWWVhcnM6IE1hdGguZmxvb3Ioc2ltLnNpbVllYXJzKSxcbiAgICAgICAgICBzaWduYWxJbnRlZ3JpdHk6IE1hdGgucm91bmQoc2ltLnNpZ25hbEludGVncml0eSksXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiBzaW0udHV0b3JpYWxTdGVwLFxuICAgICAgICAgIGZsYXJlQWN0aXZlOiBzaW0uaGFzVW5zaGllbGRlZEZsYXJlKCksXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0sIGR0KTtcbiAgICAgIH1cbiAgICAgIHVpLnJlZnJlc2hBbGwoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFRpbWVXYXJwKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgaWYgKHNpbS50aW1lV2FycCA9PT0gMCkgc2ltLnNldFRpbWVXYXJwKDEwMCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUGFzc2luZ1N0YXIoYW5nbGVSYWQ/OiBudW1iZXIpIHtcbiAgICAgIHNpbS50cmlnZ2VyUGFzc2luZ1N0YXIoYW5nbGVSYWQpO1xuICAgIH0sXG4gICAgdHJpZ2dlckdhbGFjdGljVGlkZSgpIHtcbiAgICAgIHNpbS50cmlnZ2VyR2FsYWN0aWNUaWRlKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyU29sYXJGbGFyZSgpIHtcbiAgICAgIHNpbS50cmlnZ2VyU29sYXJGbGFyZSgpO1xuICAgIH0sXG4gICAgc2hpZWxkVGVsZW1ldHJ5KCkge1xuICAgICAgc2ltLnNoaWVsZFRlbGVtZXRyeSgpO1xuICAgIH0sXG4gICAgc2V0VGltZVdhcnAod2FycDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0VGltZVdhcnAod2FycCk7XG4gICAgfSxcbiAgICBzZXRWaWV3Wm9vbSh6b29tOiBudW1iZXIpIHtcbiAgICAgIHJlbmRlcmVyLnNldFRhcmdldFpvb20oem9vbSk7XG4gICAgICBpZiAoem9vbSA+PSAwLjc1KSBzaW0ubm90aWZ5SW5uZXJWaWV3T3BlbmVkKCk7XG4gICAgfSxcbiAgfTtcbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICBsYXN0VGltZSA9IG5vdztcbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSwgZHQpO1xuICAgIHVpLnRpY2sobm93KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxuYm9vdHN0cmFwKCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdGYWlsZWQgdG8gaW5pdGlhbGl6ZSBPb3J0IENsb3VkIENvbWV0IEZhY3Rvcnk6JywgZXJyKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFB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
