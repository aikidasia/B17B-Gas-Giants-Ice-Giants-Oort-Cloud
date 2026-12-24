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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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

  // src/core/constants.ts
  var MAX_RADAR_AU = 660;
  var NEPTUNE_AU = 30;
  var IDEAL_P9_ANGLE_DEG = 215;
  var IDEAL_P9_DIST_AU = 490;
  var IDEAL_P9_MASS = 6.5;
  var INITIAL_ETNOS = [
    {
      id: "sedna",
      name: "90377 Sedna",
      semiMajorAu: 506,
      eccentricity: 0.84,
      basePerihelionRad: 28 * Math.PI / 180,
      meanAnomalyRad: 0.45,
      orbitSpeed: 0.14,
      fact: "Sedna never comes closer than 76 AU\u2014more than twice as far as Neptune!",
      color: "#38f2ff"
    },
    {
      id: "vp113",
      name: "2012 VP113",
      semiMajorAu: 266,
      eccentricity: 0.7,
      basePerihelionRad: 36 * Math.PI / 180,
      meanAnomalyRad: 1.9,
      orbitSpeed: 0.21,
      fact: 'Nicknamed "Biden," its orbit stays locked far beyond Neptune\u2019s gravitational reach.',
      color: "#5ce1ff"
    },
    {
      id: "leleakuhonua",
      name: "Leleakuhonua",
      semiMajorAu: 480,
      eccentricity: 0.82,
      basePerihelionRad: 43 * Math.PI / 180,
      meanAnomalyRad: 3.1,
      orbitSpeed: 0.15,
      fact: "Takes over 30,000 Earth years to complete a single giant loop around the Sun.",
      color: "#7bf1a8"
    },
    {
      id: "vn112",
      name: "2004 VN112",
      semiMajorAu: 325,
      eccentricity: 0.81,
      basePerihelionRad: 31 * Math.PI / 180,
      meanAnomalyRad: 5.1,
      orbitSpeed: 0.18,
      fact: "Shares nearly the exact same orbital tilt and direction as Sedna.",
      color: "#a78bfa"
    },
    {
      id: "gb174",
      name: "2010 GB174",
      semiMajorAu: 360,
      eccentricity: 0.83,
      basePerihelionRad: 41 * Math.PI / 180,
      meanAnomalyRad: 2.5,
      orbitSpeed: 0.17,
      fact: "One of the key icy worlds that sparked the modern Planet Nine investigation.",
      color: "#67e8f9"
    },
    {
      id: "rf98",
      name: "2013 RF98",
      semiMajorAu: 350,
      eccentricity: 0.8,
      basePerihelionRad: 26 * Math.PI / 180,
      meanAnomalyRad: 4.2,
      orbitSpeed: 0.17,
      fact: "Its stretched oval orbit points in the same cosmic direction as its neighbors.",
      color: "#93c5fd"
    }
  ];
  var INITIAL_SURVEY_CONES = [
    {
      id: "cone_north",
      name: "Northern Spring Survey",
      centerDeg: 38,
      halfWidthDeg: 28,
      maxAu: 560,
      audited: false,
      summary: "Deep telescopic snapshots pointed here during clear northern spring nights\u2014finding several clustered ETNOs."
    },
    {
      id: "cone_south",
      name: "Southern Winter Survey",
      centerDeg: 145,
      halfWidthDeg: 26,
      maxAu: 500,
      audited: false,
      summary: "Looked deep into the opposite southern sky, yet found very few aligned extreme orbits here."
    },
    {
      id: "cone_west",
      name: "Autumn Deep Field",
      centerDeg: 270,
      halfWidthDeg: 24,
      maxAu: 520,
      audited: false,
      summary: "Clear autumn sky window away from the Milky Way; still showed far fewer perihelia than the 35\xB0 cluster."
    }
  ];
  var EDUCATIONAL_CONCEPTS = {
    au_etno: {
      id: "au_etno",
      term: "AU & Distant Icy Worlds (ETNOs)",
      badge: "MISSION 1 BRIEFING",
      summary: "Space is huge, so astronomers measure distances in Astronomical Units (AU). 1 AU is the distance from Earth to the Sun. Neptune orbits at 30 AU, while Extreme Trans-Neptunian Objects (ETNOs) swing hundreds of AU into the freezing dark!",
      realWorldLink: "Click or tap steady glowing cyan blips on the radar to map real ETNO orbits. Tap fast amber asteroids or jittery purple static blips to filter out false signals.",
      tryThis: "Map 4 ETNO orbits and filter 2 background noise blips to spot the mysterious pattern."
    },
    gravity_well: {
      id: "gravity_well",
      term: "Hypothesis A: Planet Nine Gravity Well",
      badge: "MISSION 2 BRIEFING",
      summary: "Look at those mapped orbits\u2014they all stretch out in almost the same direction! Scientists wonder if an unseen super-Earth (5 to 10 times Earth\u2019s mass, 400+ AU away) uses its gravity well like a cosmic sheepdog, nudging icy orbits into an aligned cluster.",
      realWorldLink: 'In real physics, a giant planet\u2019s gravity pulls passing icy objects into "anti-aligned" orbits\u2014meaning Planet Nine would sit roughly opposite (~180\xB0) from where the ETNOs cluster!',
      tryThis: "Drag Planet Nine on the radar (or tune Mass & Distance sliders) until Orbital Alignment reaches 85%+."
    },
    selection_bias: {
      id: "selection_bias",
      term: "Hypothesis B: Telescope Sky-Bias Audit",
      badge: "MISSION 3 BRIEFING",
      summary: "Good scientists always try to prove themselves wrong! Observational Selection Bias happens when we only find things where we happened to look\u2014like searching for lost keys only under a bright streetlight.",
      realWorldLink: "Past telescopes avoided the glowing Milky Way band and rainy seasons, creating sky cones and blind spots. Let\u2019s test whether those blind spots alone could fake the orbital cluster!",
      tryThis: "Tap 2 amber Survey Cones to audit their coverage, then run the Bias Simulation."
    },
    rubin_sweep: {
      id: "rubin_sweep",
      term: "Vera Rubin Observatory Search Sweep",
      badge: "MISSION 4 BRIEFING",
      summary: "Our bias audit showed that telescope blind spots only explain part of the pattern\u2014the Planet Nine hypothesis is still alive! Now it\u2019s time to use the Vera Rubin Observatory in Chile, which photographs the entire visible sky every few nights.",
      realWorldLink: "Telescope time is precious! Use your Gravity Well prediction (opposite the ETNO cluster, ~450\u2013550 AU) to pick the highest-probability glowing sectors on the radar grid.",
      tryThis: "Scan outer-system sectors within your 6-night survey budget to locate Planet Nine!"
    },
    perihelion: {
      id: "perihelion",
      term: "Perihelion & Elliptical Orbits",
      badge: "ASTRONOMY GLOSSARY",
      summary: "Planets and icy worlds don\u2019t travel in perfect circles\u2014they travel in stretched ovals called ellipses. Perihelion is the point in an orbit closest to the Sun, while Aphelion is the farthest point.",
      realWorldLink: 'When astronomers say ETNO orbits are "aligned," they mean their perihelion points all bunch up on the same side of the Solar System.'
    },
    orbital_alignment: {
      id: "orbital_alignment",
      term: "Orbital Clustering & Probability",
      badge: "ASTRONOMY GLOSSARY",
      summary: "If you toss six arrows randomly, they should point in all different directions. Seeing six distant icy orbits all pointing within a narrow slice of the sky has less than a 1-in-200 chance of happening purely by coincidence.",
      realWorldLink: "Astronomers use computer simulations (just like your Gravity Well Lab!) to test whether a hidden planet explains the math."
    }
  };
  var GLOSSARY_ORDER = [
    "au_etno",
    "perihelion",
    "orbital_alignment",
    "gravity_well",
    "selection_bias",
    "rubin_sweep"
  ];
  var MISSION_META = {
    1: {
      title: "Plot the Outer-System Radar",
      shortGoal: "Map 4 ETNO orbits & filter 2 noise blips",
      badge: "PHASE 1 \xB7 RADAR SCAN"
    },
    2: {
      title: "Test Planet Nine Gravity Well",
      shortGoal: "Position Planet Nine to reach \u226585% Orbital Alignment",
      badge: "PHASE 2 \xB7 GRAVITY LAB"
    },
    3: {
      title: "Audit Telescope Sky Bias",
      shortGoal: "Inspect 2 survey cones & run the Bias Simulation",
      badge: "PHASE 3 \xB7 BIAS AUDIT"
    },
    4: {
      title: "Vera Rubin Observatory Sweep",
      shortGoal: "Scan glowing outer sectors to detect Planet Nine",
      badge: "PHASE 4 \xB7 SKY SWEEP"
    }
  };

  // src/core/physics.ts
  function degToRad(deg) {
    return deg * Math.PI / 180;
  }
  function radToDeg(rad) {
    let d = rad * 180 / Math.PI % 360;
    if (d < 0) d += 360;
    return d;
  }
  function angleDiffDeg(a, b) {
    let d = (a - b + 540) % 360 - 180;
    return Math.abs(d);
  }
  function getOrbitPointAu(semiMajorAu, eccentricity, perihelionRad, eccentricAnomalyRad) {
    const a = semiMajorAu;
    const b = a * Math.sqrt(Math.max(0.05, 1 - eccentricity * eccentricity));
    const localX = a * (Math.cos(eccentricAnomalyRad) - eccentricity);
    const localY = b * Math.sin(eccentricAnomalyRad);
    const cosP = Math.cos(perihelionRad);
    const sinP = Math.sin(perihelionRad);
    return {
      x: localX * cosP - localY * sinP,
      y: localX * sinP + localY * cosP
    };
  }
  function getOrbitEllipseParams(semiMajorAu, eccentricity, perihelionRad) {
    const a = semiMajorAu;
    const b = a * Math.sqrt(Math.max(0.05, 1 - eccentricity * eccentricity));
    const c = a * eccentricity;
    const cx = -c * Math.cos(perihelionRad);
    const cy = -c * Math.sin(perihelionRad);
    return { cx, cy, rx: a, ry: b, rotation: perihelionRad };
  }
  function computeGravityAlignment(gw) {
    if (!gw.enabled) return 18;
    const angErr = angleDiffDeg(gw.angleDeg, IDEAL_P9_ANGLE_DEG);
    const distErr = Math.abs(gw.distanceAu - IDEAL_P9_DIST_AU);
    const massErr = Math.abs(gw.massEarths - IDEAL_P9_MASS);
    const angScore = Math.exp(-(angErr * angErr) / (2 * 44 * 44));
    const distScore = Math.exp(-(distErr * distErr) / (2 * 130 * 130));
    const massScore = Math.exp(-(massErr * massErr) / (2 * 3.2 * 3.2));
    const combined = 0.58 * angScore + 0.24 * distScore + 0.18 * massScore;
    return Math.round(Math.max(8, Math.min(99, combined * 100)));
  }
  function updateEtnoShepherding(etnos, gw, dt) {
    const targetOppositeRad = degToRad((gw.angleDeg + 180) % 360);
    const strength = gw.enabled ? Math.min(1, (gw.massEarths - 3.5) / 6.5) : 0;
    const distFactor = gw.enabled ? Math.exp(-Math.pow((gw.distanceAu - IDEAL_P9_DIST_AU) / 220, 2)) : 0;
    const pull = strength * distFactor;
    for (let i = 0; i < etnos.length; i++) {
      const e = etnos[i];
      const scatterOffsetRad = (i - 2.5) * 0.42 * (1 - pull * 0.85);
      const desiredRad = gw.enabled ? targetOppositeRad + scatterOffsetRad : e.basePerihelionRad;
      let diff = desiredRad - e.currentPerihelionRad;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      e.currentPerihelionRad += diff * Math.min(1, dt * 3.8);
      e.meanAnomalyRad = (e.meanAnomalyRad + e.orbitSpeed * dt) % (Math.PI * 2);
      if (e.mapped && e.mapProgress < 1) {
        e.mapProgress = Math.min(1, e.mapProgress + dt * 1.45);
      }
    }
  }
  function generateBiasSimulationPoints(cones) {
    const pts = [];
    let seed = 1337;
    const rand = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 42; i++) {
      const angleDeg = rand() * 360;
      const distAu = 180 + rand() * 380;
      const rad = degToRad(angleDeg);
      const insideCone = cones.some(
        (c) => angleDiffDeg(angleDeg, c.centerDeg) <= c.halfWidthDeg && distAu <= c.maxAu
      );
      pts.push({
        xAu: Math.cos(rad) * distAu,
        yAu: Math.sin(rad) * distAu,
        insideCone
      });
    }
    return pts;
  }
  function createRubinSectors(p9DistAu, p9AngleDeg) {
    const rings = [
      { innerAu: 350, outerAu: 450 },
      { innerAu: 450, outerAu: 550 },
      { innerAu: 550, outerAu: 650 }
    ];
    const sectors = [];
    const normP9 = (p9AngleDeg % 360 + 360) % 360;
    for (let r = 0; r < rings.length; r++) {
      for (let w = 0; w < 8; w++) {
        const startDeg = w * 45;
        const endDeg = startDeg + 45;
        const midDeg = startDeg + 22.5;
        const midAu = (rings[r].innerAu + rings[r].outerAu) * 0.5;
        const hasPlanetNine = p9DistAu >= rings[r].innerAu && p9DistAu < rings[r].outerAu && normP9 >= startDeg && normP9 < endDeg;
        const angErr = angleDiffDeg(midDeg, normP9);
        const distErr = Math.abs(midAu - p9DistAu);
        const signalStrength = hasPlanetNine ? 1 : Math.max(0.05, Math.exp(-(angErr * angErr) / (2 * 52 * 52)) * Math.exp(-(distErr * distErr) / (2 * 160 * 160)));
        sectors.push({
          id: `S${r + 1}-${w + 1}`,
          ringIndex: r,
          wedgeIndex: w,
          innerAu: rings[r].innerAu,
          outerAu: rings[r].outerAu,
          startDeg,
          endDeg,
          scanned: false,
          scanAnim: 0,
          signalStrength,
          hasPlanetNine
        });
      }
    }
    return sectors;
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

  // src/core/audio.ts
  var ObservatoryAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "p9_detective_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/observatory_ambient.mp3",
        click: "assets/audio/sfx_click.wav",
        ping: "assets/audio/sfx_radar_ping.wav",
        anomaly: "assets/audio/sfx_anomaly_found.wav",
        filter: "assets/audio/sfx_static_filter.wav",
        gravity: "assets/audio/sfx_gravity_hum.wav",
        scan: "assets/audio/sfx_sector_scan.wav",
        modal: "assets/audio/sfx_modal.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    setMuted(muted) {
      this.manager.setMuted(muted);
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/core/engine.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    missionsCompleted: 0,
    bestRank: "Cadet",
    muted: false
  };
  var RadarEngine = class extends eventemitter3_default {
    screen = "title";
    mode = "guided";
    mission = 1;
    activeTool = "scan";
    paused = false;
    score = 0;
    highScore = 0;
    bestRank = "Cadet";
    filteredNoiseCount = 0;
    time = 0;
    sweepAngleRad = 0;
    etnos = [];
    blips = [];
    floatingTags = [];
    gravityWell;
    skyBias;
    rubin;
    activeModalConceptId = null;
    seenConcepts = /* @__PURE__ */ new Set();
    hoveredAu = null;
    draggingGravity = false;
    sandboxBlipsEnabled = true;
    audio;
    blipSpawnTimer = 0;
    nextId = 1;
    saveData = { ...DEFAULT_SAVE };
    unsubAutoSave = null;
    constructor() {
      super();
      this.audio = new ObservatoryAudio();
      this.gravityWell = this.makeInitialGravityWell();
      this.skyBias = this.makeInitialSkyBias();
      this.rubin = this.makeInitialRubin();
      this.resetWorldObjects(false);
    }
    async initStorage() {
      const raw = await loadState("p9_save_v1", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...raw && typeof raw === "object" ? raw : {},
        highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
        missionsCompleted: Number.isFinite(raw?.missionsCompleted) ? raw.missionsCompleted : 0,
        bestRank: typeof raw?.bestRank === "string" ? raw.bestRank : "Cadet",
        muted: Boolean(raw?.muted)
      };
      this.highScore = this.saveData.highScore;
      this.bestRank = this.saveData.bestRank;
      this.audio.setMuted(this.saveData.muted);
      this.unsubAutoSave = registerAutoSave(() => ({
        p9_save_v1: {
          ...this.saveData,
          highScore: Math.max(this.highScore, this.score),
          bestRank: this.bestRank,
          muted: this.audio.isMuted()
        }
      }));
      this.emitState();
    }
    persistSave() {
      this.highScore = Math.max(this.highScore, this.score);
      this.saveData.highScore = this.highScore;
      this.saveData.bestRank = this.bestRank;
      this.saveData.muted = this.audio.isMuted();
      void saveState("p9_save_v1", this.saveData);
    }
    makeInitialGravityWell() {
      return {
        enabled: false,
        distanceAu: 410,
        angleDeg: 110,
        massEarths: 5.5,
        alignmentScore: 18,
        lockedIn: false
      };
    }
    makeInitialSkyBias() {
      return {
        overlayVisible: false,
        simulationRun: false,
        simulatedPoints: [],
        cones: INITIAL_SURVEY_CONES.map((c) => ({ ...c, audited: false })),
        biasExplainedPct: 26
      };
    }
    makeInitialRubin() {
      const angleDeg = IDEAL_P9_ANGLE_DEG - 8 + this.nextId * 7 % 16;
      const dist = IDEAL_P9_DIST_AU - 20 + this.nextId * 13 % 40;
      const rad = degToRad(angleDeg);
      return {
        active: false,
        budgetRemaining: 6,
        maxBudget: 6,
        sectors: createRubinSectors(dist, angleDeg),
        planetNineFound: false,
        planetNineAu: {
          x: Math.cos(rad) * dist,
          y: Math.sin(rad) * dist,
          dist,
          angleDeg: (angleDeg % 360 + 360) % 360
        },
        lastScanMessage: "Select a glowing outer-system sector to begin Vera Rubin sky sweep."
      };
    }
    resetWorldObjects(mapAll) {
      this.etnos = INITIAL_ETNOS.map((e) => ({
        ...e,
        currentPerihelionRad: e.basePerihelionRad,
        mapped: mapAll,
        mapProgress: mapAll ? 1 : 0
      }));
      this.blips = [];
      this.floatingTags = [];
      this.gravityWell = this.makeInitialGravityWell();
      this.skyBias = this.makeInitialSkyBias();
      this.rubin = this.makeInitialRubin();
      this.filteredNoiseCount = 0;
      this.blipSpawnTimer = 0.2;
    }
    startGuided() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.screen = "playing";
      this.mode = "guided";
      this.mission = 1;
      this.activeTool = "scan";
      this.score = 0;
      this.paused = false;
      this.seenConcepts.clear();
      this.resetWorldObjects(false);
      this.spawnInitialMission1Blips();
      this.showConcept("au_etno");
      this.emitState();
    }
    startSandbox() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.screen = "playing";
      this.mode = "sandbox";
      this.mission = 1;
      this.activeTool = "gravity";
      this.score = 0;
      this.paused = false;
      this.resetWorldObjects(true);
      this.gravityWell.enabled = true;
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      this.rubin.active = false;
      this.activeModalConceptId = null;
      this.emit("conceptModal", null);
      this.emit("toast", "Sandbox Training Grid ready! Experiment freely with every tool.", "cyan");
      this.emitState();
    }
    returnToTitle() {
      this.audio.play("click");
      this.screen = "title";
      this.activeModalConceptId = null;
      this.emit("conceptModal", null);
      this.resetWorldObjects(true);
      this.emitState();
    }
    setTool(tool) {
      if (this.mode === "guided" && !this.isToolUnlocked(tool)) {
        this.emit("toast", "Complete the current investigation phase to unlock this tool!", "amber");
        return;
      }
      this.activeTool = tool;
      this.audio.play("click");
      if (tool === "gravity") {
        this.gravityWell.enabled = true;
        this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      }
      if (tool === "bias") {
        this.skyBias.overlayVisible = true;
      }
      if (tool === "rubin") {
        this.rubin.active = true;
      }
      this.emitState();
    }
    isToolUnlocked(tool) {
      if (this.mode === "sandbox") return true;
      if (tool === "scan") return true;
      if (tool === "gravity") return this.mission >= 2;
      if (tool === "bias") return this.mission >= 3;
      if (tool === "rubin") return this.mission >= 4;
      return false;
    }
    showConcept(conceptId, force = false) {
      if (!force && this.seenConcepts.has(conceptId)) return;
      const card = EDUCATIONAL_CONCEPTS[conceptId];
      if (!card) return;
      this.seenConcepts.add(conceptId);
      this.activeModalConceptId = conceptId;
      this.audio.play("modal");
      this.emit("conceptModal", card);
      this.emitState();
    }
    dismissModal() {
      if (!this.activeModalConceptId) return;
      this.activeModalConceptId = null;
      this.audio.play("click");
      this.emit("conceptModal", null);
      this.emitState();
    }
    spawnInitialMission1Blips() {
      this.spawnEtnoBlip();
      this.spawnEtnoBlip();
      this.spawnNoiseBlip("asteroid");
      this.spawnNoiseBlip("static");
    }
    spawnEtnoBlip() {
      const unmapped = this.etnos.filter(
        (e) => !e.mapped && !this.blips.some((b) => !b.resolved && b.etnoId === e.id)
      );
      if (unmapped.length === 0) return;
      const target = unmapped[0];
      const pt = getOrbitPointAu(
        target.semiMajorAu,
        target.eccentricity,
        target.currentPerihelionRad,
        target.meanAnomalyRad
      );
      const r = Math.hypot(pt.x, pt.y);
      const scale = r > 540 ? 520 / r : r < 150 ? 185 / Math.max(1, r) : 1;
      this.blips.push({
        id: `blip_${this.nextId++}`,
        kind: "etno",
        xAu: pt.x * scale,
        yAu: pt.y * scale,
        vxAu: -pt.y * 0.012,
        vyAu: pt.x * 0.012,
        etnoId: target.id,
        age: 0,
        maxAge: 28,
        resolved: false,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
    spawnNoiseBlip(kind) {
      const activeNoise = this.blips.filter((b) => !b.resolved && b.kind !== "etno").length;
      if (activeNoise >= 5) return;
      const angle = Math.random() * Math.PI * 2;
      const dist = kind === "asteroid" ? 110 + Math.random() * 260 : 180 + Math.random() * 390;
      const speed = kind === "asteroid" ? 42 + Math.random() * 28 : 0;
      const tangent = angle + Math.PI * 0.5 + (Math.random() - 0.5) * 0.7;
      this.blips.push({
        id: `blip_${this.nextId++}`,
        kind,
        xAu: Math.cos(angle) * dist,
        yAu: Math.sin(angle) * dist,
        vxAu: Math.cos(tangent) * speed,
        vyAu: Math.sin(tangent) * speed,
        age: 0,
        maxAge: kind === "asteroid" ? 12 : 10,
        resolved: false,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
    addFloatingTag(xAu, yAu, text, color) {
      this.floatingTags.push({
        id: `tag_${this.nextId++}`,
        xAu,
        yAu,
        text,
        color,
        age: 0,
        maxAge: 1.9
      });
    }
    /**
     * Handles a click/tap on the 2D radar chart in AU coordinates.
     */
    handleRadarTap(xAu, yAu) {
      if (this.screen !== "playing" || this.activeModalConceptId) return;
      this.audio.unlockAndStartBgm();
      if (this.activeTool === "scan" || this.mode === "sandbox" && this.sandboxBlipsEnabled) {
        let bestBlip = null;
        let bestDist = 56;
        for (const b of this.blips) {
          if (b.resolved) continue;
          const d = Math.hypot(b.xAu - xAu, b.yAu - yAu);
          if (d < bestDist) {
            bestDist = d;
            bestBlip = b;
          }
        }
        if (bestBlip) {
          this.resolveBlip(bestBlip);
          return;
        }
      }
      if (this.activeTool === "gravity") {
        this.setGravityWellFromPoint(xAu, yAu, true);
        return;
      }
      if (this.activeTool === "bias") {
        const dist = Math.hypot(xAu, yAu);
        const ang = radToDeg(Math.atan2(yAu, xAu));
        const cone = this.skyBias.cones.find(
          (c) => angleDiffDeg(ang, c.centerDeg) <= c.halfWidthDeg && dist <= c.maxAu + 35 && dist >= 55
        );
        if (cone) {
          const wasAudited = cone.audited;
          cone.audited = true;
          this.audio.play("ping");
          if (!wasAudited) {
            this.score += 75;
            this.addFloatingTag(xAu, yAu, "CONE AUDITED +75", "#fbbf24");
          }
          this.emit("toast", `${cone.name}: ${cone.summary}`, "amber");
          this.checkMissionProgress();
          this.emitState();
        }
        return;
      }
      if (this.activeTool === "rubin") {
        this.scanSectorAt(xAu, yAu);
      }
    }
    resolveBlip(blip) {
      blip.resolved = true;
      if (blip.kind === "etno" && blip.etnoId) {
        const etno = this.etnos.find((e) => e.id === blip.etnoId);
        if (etno && !etno.mapped) {
          etno.mapped = true;
          etno.mapProgress = 0.02;
          this.score += 120;
          this.audio.play("anomaly");
          this.addFloatingTag(blip.xAu, blip.yAu, `${etno.name} MAPPED! +120`, "#38f2ff");
          this.emit("toast", `Orbit Mapped: ${etno.name} \u2014 ${etno.fact}`, "cyan");
          this.checkMissionProgress();
        }
      } else if (blip.kind === "asteroid") {
        this.filteredNoiseCount++;
        this.score += 30;
        this.audio.play("filter");
        this.addFloatingTag(blip.xAu, blip.yAu, "ASTEROID FILTERED +30", "#fbbf24");
        this.emit("toast", "Background inner-system asteroid filtered out of ETNO dataset.", "amber");
        this.checkMissionProgress();
      } else {
        this.filteredNoiseCount++;
        this.score += 25;
        this.audio.play("filter");
        this.addFloatingTag(blip.xAu, blip.yAu, "STATIC CLEARED +25", "#c084fc");
        this.emit("toast", "Sensor static glitch filtered! Keep scanning for steady cyan ETNOs.", "violet");
        this.checkMissionProgress();
      }
      this.emitState();
    }
    setGravityWellFromPoint(xAu, yAu, playSfx = false) {
      const dist = Math.max(350, Math.min(640, Math.hypot(xAu, yAu)));
      const ang = radToDeg(Math.atan2(yAu, xAu));
      this.gravityWell.enabled = true;
      this.gravityWell.distanceAu = Math.round(dist);
      this.gravityWell.angleDeg = Math.round(ang);
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      if (playSfx) {
        this.audio.play("gravity", { volume: 0.45 });
      }
      this.emitState();
    }
    updateGravityParams(params) {
      if (params.enabled !== void 0) this.gravityWell.enabled = params.enabled;
      if (params.distanceAu !== void 0) {
        this.gravityWell.distanceAu = Math.max(350, Math.min(650, params.distanceAu));
      }
      if (params.angleDeg !== void 0) {
        this.gravityWell.angleDeg = (params.angleDeg % 360 + 360) % 360;
      }
      if (params.massEarths !== void 0) {
        this.gravityWell.massEarths = Math.max(5, Math.min(10, params.massEarths));
      }
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      this.emitState();
    }
    lockInGravityHypothesis() {
      if (this.gravityWell.alignmentScore < 85 && this.mode === "guided") {
        this.emit(
          "toast",
          `Alignment is ${this.gravityWell.alignmentScore}%. Place Planet Nine opposite the cluster (~215\xB0, 450\u2013540 AU) to reach 85%+!`,
          "amber"
        );
        this.audio.play("filter");
        return;
      }
      this.gravityWell.lockedIn = true;
      this.score += 200;
      this.audio.play("anomaly");
      this.emit("toast", "Gravity Well model locked in! Now let\u2019s audit Telescope Sky Bias.", "green");
      this.checkMissionProgress();
      this.emitState();
    }
    toggleSkyBiasOverlay(visible) {
      this.skyBias.overlayVisible = visible ?? !this.skyBias.overlayVisible;
      this.audio.play("click");
      this.emitState();
    }
    runSkyBiasSimulation() {
      this.skyBias.overlayVisible = true;
      this.skyBias.simulationRun = true;
      this.skyBias.simulatedPoints = generateBiasSimulationPoints(this.skyBias.cones);
      this.score += 150;
      this.audio.play("scan");
      this.emit(
        "toast",
        "Bias Audit Complete: Telescope blind spots explain ~26% of clustering\u2014not enough to rule out Planet Nine!",
        "amber"
      );
      this.checkMissionProgress();
      this.emitState();
    }
    scanSectorAt(xAu, yAu) {
      if (this.rubin.planetNineFound && this.mode === "guided") return;
      const dist = Math.hypot(xAu, yAu);
      const ang = radToDeg(Math.atan2(yAu, xAu));
      const sector = this.rubin.sectors.find(
        (s) => dist >= s.innerAu && dist < s.outerAu && ang >= s.startDeg && ang < s.endDeg
      );
      if (!sector) {
        this.emit("toast", "Click a glowing outer-system sector (350\u2013650 AU) to run a Rubin Observatory sweep.", "cyan");
        return;
      }
      if (sector.scanned) {
        this.emit("toast", `Sector ${sector.id} was already scanned.`, "amber");
        return;
      }
      if (this.mode === "guided" && this.rubin.budgetRemaining <= 0) {
        this.emit("toast", 'Out of survey nights! Click "Request Bonus Nights" in the control panel.', "amber");
        return;
      }
      sector.scanned = true;
      sector.scanAnim = 0.01;
      if (this.mode === "guided") {
        this.rubin.budgetRemaining = Math.max(0, this.rubin.budgetRemaining - 1);
      }
      const midDeg = (sector.startDeg + sector.endDeg) * 0.5;
      const midAu = (sector.innerAu + sector.outerAu) * 0.5;
      const midRad = degToRad(midDeg);
      const tx = Math.cos(midRad) * midAu;
      const ty = Math.sin(midRad) * midAu;
      if (sector.hasPlanetNine) {
        this.rubin.planetNineFound = true;
        const bonus = this.rubin.budgetRemaining * 100;
        this.score += 500 + bonus;
        this.audio.play("victory");
        this.addFloatingTag(this.rubin.planetNineAu.x, this.rubin.planetNineAu.y, "PLANET NINE DETECTED!", "#7bf1a8");
        this.rubin.lastScanMessage = `DIRECT DETECTION in ${sector.id}! Moving icy super-Earth confirmed at ${Math.round(this.rubin.planetNineAu.dist)} AU!`;
        this.emit("toast", this.rubin.lastScanMessage, "green");
        if (this.mode === "guided") {
          const scansUsed = this.rubin.maxBudget - this.rubin.budgetRemaining;
          const rank = scansUsed <= 2 ? "Lead Planet Hunter" : scansUsed <= 4 ? "Senior Orbital Analyst" : "Outer-System Detective";
          this.bestRank = rank;
          this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 4);
          this.persistSave();
          this.screen = "gameover";
          this.emit("victory", { score: this.score, scansUsed, rank });
        }
      } else {
        this.audio.play("scan");
        const pct = Math.round(sector.signalStrength * 100);
        const label = pct >= 65 ? "HOT SIGNAL!" : pct >= 35 ? "WARM SIGNAL" : "COLD SECTOR";
        const color = pct >= 65 ? "#fbbf24" : pct >= 35 ? "#38f2ff" : "#94a3b8";
        this.score += pct >= 65 ? 50 : 20;
        this.addFloatingTag(tx, ty, `${label} (${pct}%)`, color);
        this.rubin.lastScanMessage = `${sector.id}: ${label} \u2014 Gravitational residual ${pct}%. ${pct >= 65 ? "You are very close!" : "Try scanning opposite the ETNO cluster (~180\xB0\u2013250\xB0)."}`;
        this.emit("toast", this.rubin.lastScanMessage, pct >= 65 ? "amber" : "cyan");
      }
      this.emitState();
    }
    grantBonusSurveyNights() {
      this.rubin.budgetRemaining += 3;
      this.rubin.maxBudget += 3;
      this.audio.play("modal");
      this.emit("toast", "Vera Rubin Observatory granted +3 Bonus Observing Nights!", "cyan");
      this.emitState();
    }
    applySandboxPreset(preset) {
      this.audio.play("click");
      if (preset === "cluster") {
        this.etnos.forEach((e) => {
          e.mapped = true;
          e.mapProgress = 1;
          e.currentPerihelionRad = e.basePerihelionRad;
        });
        this.gravityWell.enabled = false;
        this.emit("toast", "Loaded real clustered ETNO orbits (aligned near ~35\xB0).", "cyan");
      } else if (preset === "random") {
        this.etnos.forEach((e, idx) => {
          e.mapped = true;
          e.mapProgress = 1;
          e.currentPerihelionRad = degToRad(idx * 60 + 15);
        });
        this.gravityWell.enabled = false;
        this.emit("toast", "Scattered ETNOs into a random unclustered sky for comparison.", "violet");
      } else if (preset === "shepherd") {
        this.etnos.forEach((e) => {
          e.mapped = true;
          e.mapProgress = 1;
        });
        this.gravityWell.enabled = true;
        this.gravityWell.angleDeg = IDEAL_P9_ANGLE_DEG;
        this.gravityWell.distanceAu = IDEAL_P9_DIST_AU;
        this.gravityWell.massEarths = 8.5;
        this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
        this.emit("toast", "Activated 8.5 M\u2295 Planet Nine shepherd at 490 AU, 215\xB0!", "green");
      } else {
        this.resetWorldObjects(false);
        this.spawnInitialMission1Blips();
        this.activeTool = "scan";
        this.emit("toast", "Cleared radar chart \u2014 scan incoming blips to remap orbits.", "cyan");
      }
      this.emitState();
    }
    checkMissionProgress() {
      if (this.mode !== "guided") return;
      const mappedCount = this.etnos.filter((e) => e.mapped).length;
      if (this.mission === 1 && mappedCount >= 4 && this.filteredNoiseCount >= 2) {
        this.etnos.forEach((e) => {
          if (!e.mapped) {
            e.mapped = true;
            e.mapProgress = 0.05;
          }
        });
        this.mission = 2;
        this.activeTool = "gravity";
        this.gravityWell.enabled = true;
        this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
        this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 1);
        this.persistSave();
        this.emit("missionComplete", 1);
        this.showConcept("gravity_well");
        return;
      }
      if (this.mission === 2 && this.gravityWell.lockedIn && this.gravityWell.alignmentScore >= 85) {
        this.mission = 3;
        this.activeTool = "bias";
        this.skyBias.overlayVisible = true;
        this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 2);
        this.persistSave();
        this.emit("missionComplete", 2);
        this.showConcept("selection_bias");
        return;
      }
      const auditedCount = this.skyBias.cones.filter((c) => c.audited).length;
      if (this.mission === 3 && auditedCount >= 2 && this.skyBias.simulationRun) {
        this.mission = 4;
        this.activeTool = "rubin";
        this.rubin.active = true;
        this.skyBias.overlayVisible = false;
        this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 3);
        this.persistSave();
        this.emit("missionComplete", 3);
        this.showConcept("rubin_sweep");
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.1);
      this.time += clampedDt;
      this.sweepAngleRad = (this.sweepAngleRad + clampedDt * 0.65) % (Math.PI * 2);
      updateEtnoShepherding(this.etnos, this.gravityWell, clampedDt);
      for (const s of this.rubin.sectors) {
        if (s.scanned && s.scanAnim < 1) {
          s.scanAnim = Math.min(1, s.scanAnim + clampedDt * 2.2);
        }
      }
      for (let i = this.floatingTags.length - 1; i >= 0; i--) {
        this.floatingTags[i].age += clampedDt;
        this.floatingTags[i].yAu -= clampedDt * 18;
        if (this.floatingTags[i].age >= this.floatingTags[i].maxAge) {
          this.floatingTags.splice(i, 1);
        }
      }
      const shouldSpawnBlips = this.screen === "playing" && !this.activeModalConceptId && (this.mode === "guided" && this.mission === 1 || this.mode === "sandbox" && this.activeTool === "scan" && this.sandboxBlipsEnabled);
      for (let i = this.blips.length - 1; i >= 0; i--) {
        const b = this.blips[i];
        b.age += clampedDt;
        b.xAu += b.vxAu * clampedDt;
        b.yAu += b.vyAu * clampedDt;
        b.pulsePhase += clampedDt * 4.5;
        const dist = Math.hypot(b.xAu, b.yAu);
        if (b.resolved || b.age >= b.maxAge || dist > MAX_RADAR_AU + 40) {
          this.blips.splice(i, 1);
        }
      }
      if (shouldSpawnBlips) {
        this.blipSpawnTimer -= clampedDt;
        if (this.blipSpawnTimer <= 0) {
          this.blipSpawnTimer = 1.9;
          const activeEtnos = this.blips.filter((b) => !b.resolved && b.kind === "etno").length;
          const unmappedCount = this.etnos.filter((e) => !e.mapped).length;
          if (activeEtnos < 2 && unmappedCount > 0) {
            this.spawnEtnoBlip();
          } else {
            this.spawnNoiseBlip(Math.random() < 0.55 ? "asteroid" : "static");
          }
        }
      }
    }
    getSnapshot() {
      const mappedCount = this.etnos.filter((e) => e.mapped).length;
      const auditedCount = this.skyBias.cones.filter((c) => c.audited).length;
      const p9Rad = degToRad(this.gravityWell.angleDeg);
      return {
        screen: this.screen,
        mode: this.mode,
        mission: this.mission,
        activeTool: this.activeTool,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        mappedCount,
        totalEtnos: this.etnos.length,
        filteredNoiseCount: this.filteredNoiseCount,
        alignmentScore: this.gravityWell.alignmentScore,
        biasAuditedCount: auditedCount,
        biasSimRun: this.skyBias.simulationRun,
        rubinBudget: this.rubin.budgetRemaining,
        planetNineFound: this.rubin.planetNineFound,
        paused: this.paused,
        activeModalConceptId: this.activeModalConceptId,
        player: {
          x: Math.round(Math.cos(p9Rad) * this.gravityWell.distanceAu),
          y: Math.round(Math.sin(p9Rad) * this.gravityWell.distanceAu)
        },
        lives: this.rubin.budgetRemaining
      };
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot());
    }
    dispose() {
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
      this.audio.dispose();
    }
  };

  // src/render/radarRenderer.ts
  var RadarRenderer = class {
    canvas;
    ctx;
    engine;
    bgImage;
    planetImage;
    bgReady = false;
    planetReady = false;
    width = 800;
    height = 600;
    cx = 400;
    cy = 300;
    radiusPx = 260;
    constructor(canvas, engine) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.engine = engine;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_deep_space.png";
      this.planetImage = new Image();
      this.planetImage.onload = () => {
        this.planetReady = true;
      };
      this.planetImage.src = "assets/planet_nine.png";
    }
    resize(containerWidth, containerHeight) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(100, Math.floor(containerWidth));
      this.height = Math.max(100, Math.floor(containerHeight));
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isDesktop = this.width >= 860;
      const isShortLandscape = this.height < 500 && this.width >= 520;
      const topInset = isShortLandscape ? 48 : 60;
      const rightInset = isDesktop ? 304 : isShortLandscape ? 260 : 0;
      const bottomInset = !isDesktop && !isShortLandscape ? Math.min(250, this.height * 0.34) : 16;
      const availW = Math.max(160, this.width - rightInset - 24);
      const availH = Math.max(160, this.height - topInset - bottomInset);
      this.cx = (this.width - rightInset) * 0.5;
      this.cy = topInset + availH * 0.5;
      this.radiusPx = Math.max(96, Math.min(availW, availH) * 0.44);
    }
    auToScreen(xAu, yAu) {
      const scale = this.radiusPx / MAX_RADAR_AU;
      return {
        x: this.cx + xAu * scale,
        y: this.cy + yAu * scale
      };
    }
    screenToAu(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const scale = MAX_RADAR_AU / this.radiusPx;
      return {
        x: (sx - this.cx) * scale,
        y: (sy - this.cy) * scale
      };
    }
    render() {
      const ctx = this.ctx;
      const { width, height, cx, cy, radiusPx } = this;
      ctx.fillStyle = "#0b0e1e";
      ctx.fillRect(0, 0, width, height);
      if (this.bgReady) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        const imgAspect = this.bgImage.width / this.bgImage.height;
        const canvasAspect = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (canvasAspect > imgAspect) {
          dh = width / imgAspect;
          dy = (height - dh) * 0.5;
        } else {
          dw = height * imgAspect;
          dx = (width - dw) * 0.5;
        }
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
        ctx.restore();
      }
      const bgGrad = ctx.createRadialGradient(cx, cy, radiusPx * 0.05, cx, cy, radiusPx * 1.15);
      bgGrad.addColorStop(0, "rgba(26, 40, 88, 0.36)");
      bgGrad.addColorStop(0.7, "rgba(13, 19, 44, 0.22)");
      bgGrad.addColorStop(1, "rgba(7, 10, 24, 0.72)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      if (this.engine.rubin.active || this.engine.activeTool === "rubin") {
        this.drawRubinSectors(ctx);
      }
      if (this.engine.skyBias.overlayVisible || this.engine.activeTool === "bias") {
        this.drawSkyBiasOverlay(ctx);
      }
      this.drawCoordinateGrid(ctx);
      this.drawRadarSweep(ctx);
      this.drawEtnoOrbits(ctx);
      if (this.engine.gravityWell.enabled || this.engine.activeTool === "gravity") {
        this.drawGravityWell(ctx);
      }
      if (this.engine.rubin.planetNineFound) {
        this.drawDiscoveredPlanetNine(ctx);
      }
      this.drawSunAndNeptune(ctx);
      this.drawRadarBlips(ctx);
      if (this.engine.screen === "playing" && this.engine.mode === "guided" && !this.engine.activeModalConceptId) {
        this.drawGuidedBeacon(ctx);
      }
      this.drawFloatingTags(ctx);
    }
    drawCoordinateGrid(ctx) {
      const { cx, cy, radiusPx } = this;
      const scale = radiusPx / MAX_RADAR_AU;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 242, 255, 0.35)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      const rings = [150, 300, 450, 600];
      ctx.font = '600 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      for (const au of rings) {
        const r = au * scale;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = au === 450 ? "rgba(56, 242, 255, 0.24)" : "rgba(120, 155, 235, 0.16)";
        ctx.lineWidth = au === 450 ? 1.2 : 1;
        ctx.setLineDash(au === 450 ? [6, 5] : []);
        ctx.stroke();
        ctx.setLineDash([]);
        const lx = cx + r * Math.cos(-Math.PI * 0.25) + 5;
        const ly = cy + r * Math.sin(-Math.PI * 0.25) - 5;
        ctx.fillStyle = "rgba(165, 210, 255, 0.72)";
        ctx.fillText(`${au} AU`, lx, ly);
      }
      for (let deg = 0; deg < 360; deg += 45) {
        const rad = degToRad(deg);
        const x2 = cx + Math.cos(rad) * radiusPx;
        const y2 = cy + Math.sin(rad) * radiusPx;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = deg % 90 === 0 ? "rgba(56, 242, 255, 0.18)" : "rgba(120, 155, 235, 0.10)";
        ctx.lineWidth = 1;
        ctx.stroke();
        const lx = cx + Math.cos(rad) * (radiusPx + 16);
        const ly = cy + Math.sin(rad) * (radiusPx + 16);
        ctx.fillStyle = deg % 90 === 0 ? "rgba(125, 243, 255, 0.85)" : "rgba(148, 175, 224, 0.55)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${deg}\xB0`, lx, ly);
      }
      ctx.restore();
    }
    drawRadarSweep(ctx) {
      const { cx, cy, radiusPx } = this;
      const sweep = this.engine.sweepAngleRad;
      ctx.save();
      const steps = 12;
      const arcSpan = 0.55;
      for (let i = 0; i < steps; i++) {
        const a0 = sweep - i / steps * arcSpan;
        const a1 = sweep - (i + 1) / steps * arcSpan;
        const alpha = (1 - i / steps) * 0.11;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radiusPx, a1, a0);
        ctx.closePath();
        ctx.fillStyle = `rgba(56, 242, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * radiusPx, cy + Math.sin(sweep) * radiusPx);
      ctx.strokeStyle = "rgba(103, 232, 249, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    drawSunAndNeptune(ctx) {
      const { cx, cy, radiusPx } = this;
      const scale = radiusPx / MAX_RADAR_AU;
      const nepR = Math.max(12, NEPTUNE_AU * scale);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, nepR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      const nepAngle = this.engine.time * 0.4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(nepAngle) * nepR, cy + Math.sin(nepAngle) * nepR, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#60a5fa";
      ctx.fill();
      const sunGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
      sunGrad.addColorStop(0, "#fff7cc");
      sunGrad.addColorStop(0.4, "#fbbf24");
      sunGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = "#fef08a";
      ctx.fill();
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "rgba(147, 197, 253, 0.85)";
      ctx.textAlign = "center";
      ctx.fillText("NEPTUNE (30 AU)", cx, cy + nepR + 12);
      ctx.restore();
    }
    drawEtnoOrbits(ctx) {
      const { cx, cy, radiusPx } = this;
      const scale = radiusPx / MAX_RADAR_AU;
      ctx.save();
      for (const etno of this.engine.etnos) {
        if (!etno.mapped) continue;
        const params = getOrbitEllipseParams(etno.semiMajorAu * 0.56, etno.eccentricity, etno.currentPerihelionRad);
        const ex = cx + params.cx * scale;
        const ey = cy + params.cy * scale;
        const rx = params.rx * scale;
        const ry = params.ry * scale;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(params.rotation);
        ctx.beginPath();
        const endAngle = Math.PI * 2 * Math.min(1, etno.mapProgress);
        ctx.ellipse(0, 0, rx, ry, 0, 0, endAngle);
        ctx.strokeStyle = etno.color;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = etno.mapProgress < 1 ? 2.6 : 1.7;
        ctx.shadowColor = etno.color;
        ctx.shadowBlur = etno.mapProgress < 1 ? 12 : 6;
        ctx.stroke();
        ctx.restore();
        const periDist = etno.semiMajorAu * 0.56 * (1 - etno.eccentricity);
        const px = cx + Math.cos(etno.currentPerihelionRad) * periDist * scale;
        const py = cy + Math.sin(etno.currentPerihelionRad) * periDist * scale;
        ctx.fillStyle = etno.color;
        ctx.beginPath();
        ctx.moveTo(px, py - 4);
        ctx.lineTo(px + 4, py);
        ctx.lineTo(px, py + 4);
        ctx.lineTo(px - 4, py);
        ctx.closePath();
        ctx.fill();
        const pt = getOrbitPointAu(
          etno.semiMajorAu * 0.56,
          etno.eccentricity,
          etno.currentPerihelionRad,
          etno.meanAnomalyRad
        );
        const ox = cx + pt.x * scale;
        const oy = cy + pt.y * scale;
        ctx.beginPath();
        ctx.arc(ox, oy, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = etno.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
        const aphelionDist = Math.min(MAX_RADAR_AU - 25, etno.semiMajorAu * 0.56 * (1 + etno.eccentricity));
        const ax = cx - Math.cos(etno.currentPerihelionRad) * aphelionDist * scale;
        const ay = cy - Math.sin(etno.currentPerihelionRad) * aphelionDist * scale;
        ctx.font = '600 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = etno.color;
        ctx.textAlign = "center";
        ctx.fillText(etno.name, ax, ay - 7);
      }
      ctx.restore();
    }
    drawGravityWell(ctx) {
      const gw = this.engine.gravityWell;
      const rad = degToRad(gw.angleDeg);
      const pos = this.auToScreen(Math.cos(rad) * gw.distanceAu, Math.sin(rad) * gw.distanceAu);
      const { cx, cy } = this;
      ctx.save();
      const oppRad = rad + Math.PI;
      const opp = this.auToScreen(Math.cos(oppRad) * 440, Math.sin(oppRad) * 440);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(opp.x, opp.y);
      ctx.strokeStyle = gw.alignmentScore >= 85 ? "rgba(123, 241, 168, 0.5)" : "rgba(167, 139, 250, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      const wellRadius = 26 + (gw.massEarths - 5) * 7;
      for (let i = 1; i <= 3; i++) {
        const pulse = (this.engine.time * 0.8 + i * 0.33) % 1 * wellRadius * 1.4;
        const alpha = (1 - pulse / (wellRadius * 1.4)) * 0.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 12 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = gw.alignmentScore >= 85 ? `rgba(123, 241, 168, ${alpha.toFixed(3)})` : `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      const spriteSize = 34 + (gw.massEarths - 5) * 2.5;
      if (this.planetReady) {
        ctx.drawImage(this.planetImage, pos.x - spriteSize * 0.5, pos.y - spriteSize * 0.5, spriteSize, spriteSize);
      } else {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, spriteSize * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, spriteSize * 0.58, 0, Math.PI * 2);
      ctx.strokeStyle = gw.alignmentScore >= 85 ? "#7bf1a8" : "#c084fc";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`SIM P9 \xB7 ${gw.massEarths.toFixed(1)} M\u2295`, pos.x, pos.y - spriteSize * 0.72);
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = gw.alignmentScore >= 85 ? "#7bf1a8" : "#cbd5e1";
      ctx.fillText(`${gw.distanceAu} AU \xB7 ${gw.angleDeg}\xB0`, pos.x, pos.y + spriteSize * 0.82);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = "rgba(167, 139, 250, 0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    drawSkyBiasOverlay(ctx) {
      const { cx, cy, radiusPx } = this;
      const scale = radiusPx / MAX_RADAR_AU;
      ctx.save();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(degToRad(-65));
      const mwGrad = ctx.createLinearGradient(0, -52, 0, 52);
      mwGrad.addColorStop(0, "rgba(168, 85, 247, 0)");
      mwGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.22)");
      mwGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = mwGrad;
      ctx.fillRect(-radiusPx, -52, radiusPx * 2, 104);
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "rgba(216, 180, 254, 0.88)";
      ctx.textAlign = "center";
      ctx.fillText("MILKY WAY GLARE (BLIND SPOT)", radiusPx * 0.45, 4);
      ctx.restore();
      for (const cone of this.engine.skyBias.cones) {
        const a0 = degToRad(cone.centerDeg - cone.halfWidthDeg);
        const a1 = degToRad(cone.centerDeg + cone.halfWidthDeg);
        const r = cone.maxAu * scale;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, a0, a1);
        ctx.closePath();
        ctx.fillStyle = cone.audited ? "rgba(251, 191, 36, 0.22)" : "rgba(251, 191, 36, 0.11)";
        ctx.fill();
        ctx.strokeStyle = cone.audited ? "rgba(251, 191, 36, 0.9)" : "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = cone.audited ? 2 : 1.2;
        ctx.stroke();
        const midRad = degToRad(cone.centerDeg);
        const lx = cx + Math.cos(midRad) * (r * 0.66);
        const ly = cy + Math.sin(midRad) * (r * 0.66);
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = cone.audited ? "#fef08a" : "#fbbf24";
        ctx.fillText(cone.audited ? `\u2713 ${cone.name}` : cone.name, lx, ly);
      }
      if (this.engine.skyBias.simulationRun) {
        for (const pt of this.engine.skyBias.simulatedPoints) {
          const s = this.auToScreen(pt.xAu, pt.yAu);
          ctx.beginPath();
          ctx.arc(s.x, s.y, pt.insideCone ? 3.5 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = pt.insideCone ? "#fbbf24" : "rgba(148, 163, 184, 0.35)";
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawRubinSectors(ctx) {
      const { cx, cy, radiusPx } = this;
      const scale = radiusPx / MAX_RADAR_AU;
      const hovered = this.engine.hoveredAu;
      const hoverDist = hovered ? Math.hypot(hovered.x, hovered.y) : -1;
      const hoverAng = hovered ? (Math.atan2(hovered.y, hovered.x) * 180 / Math.PI + 360) % 360 : -1;
      ctx.save();
      for (const s of this.engine.rubin.sectors) {
        const rIn = s.innerAu * scale;
        const rOut = s.outerAu * scale;
        const a0 = degToRad(s.startDeg);
        const a1 = degToRad(s.endDeg);
        const isHovered = hoverDist >= s.innerAu && hoverDist < s.outerAu && hoverAng >= s.startDeg && hoverAng < s.endDeg;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, a0, a1);
        ctx.arc(cx, cy, rIn, a1, a0, true);
        ctx.closePath();
        if (s.scanned) {
          if (s.hasPlanetNine) {
            ctx.fillStyle = "rgba(123, 241, 168, 0.32)";
            ctx.strokeStyle = "#7bf1a8";
          } else if (s.signalStrength >= 0.65) {
            ctx.fillStyle = "rgba(251, 191, 36, 0.24)";
            ctx.strokeStyle = "#fbbf24";
          } else if (s.signalStrength >= 0.35) {
            ctx.fillStyle = "rgba(56, 242, 255, 0.18)";
            ctx.strokeStyle = "#38f2ff";
          } else {
            ctx.fillStyle = "rgba(71, 85, 105, 0.20)";
            ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          }
          ctx.lineWidth = 1.6;
        } else {
          ctx.fillStyle = isHovered ? "rgba(56, 242, 255, 0.22)" : "rgba(30, 48, 96, 0.16)";
          ctx.strokeStyle = isHovered ? "rgba(103, 232, 249, 0.95)" : "rgba(56, 242, 255, 0.28)";
          ctx.lineWidth = isHovered ? 2.2 : 1;
        }
        ctx.fill();
        ctx.stroke();
        const midRad = degToRad((s.startDeg + s.endDeg) * 0.5);
        const midR = (rIn + rOut) * 0.5;
        const lx = cx + Math.cos(midRad) * midR;
        const ly = cy + Math.sin(midRad) * midR;
        ctx.font = '600 9.5px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = s.scanned ? s.hasPlanetNine ? "#bbf7d0" : "#e2e8f0" : isHovered ? "#ffffff" : "rgba(148, 197, 255, 0.55)";
        ctx.fillText(s.scanned ? s.hasPlanetNine ? "P9!" : `${Math.round(s.signalStrength * 100)}%` : s.id, lx, ly);
      }
      ctx.restore();
    }
    drawDiscoveredPlanetNine(ctx) {
      const p9 = this.engine.rubin.planetNineAu;
      const pos = this.auToScreen(p9.x, p9.y);
      ctx.save();
      for (let i = 0; i < 2; i++) {
        const r = 24 + (this.engine.time * 28 + i * 24) % 48;
        const alpha = (1 - (r - 24) / 48) * 0.8;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(123, 241, 168, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      const sz = 52;
      if (this.planetReady) {
        ctx.drawImage(this.planetImage, pos.x - sz * 0.5, pos.y - sz * 0.5, sz, sz);
      } else {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#38f2ff";
        ctx.fill();
      }
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#7bf1a8";
      ctx.fillText("PLANET NINE CONFIRMED!", pos.x, pos.y - 32);
      ctx.restore();
    }
    drawRadarBlips(ctx) {
      ctx.save();
      for (const b of this.engine.blips) {
        if (b.resolved) continue;
        const pos = this.auToScreen(b.xAu, b.yAu);
        const fade = Math.min(1, b.age * 2.5, (b.maxAge - b.age) * 1.2);
        ctx.save();
        ctx.globalAlpha = Math.max(0.15, fade);
        if (b.kind === "etno") {
          const ringR = 8 + b.pulsePhase * 3.5 % 16;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(56, 242, 255, 0.75)";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#38f2ff";
          ctx.shadowColor = "#38f2ff";
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
        } else if (b.kind === "asteroid") {
          const tailX = pos.x - b.vxAu * 0.35;
          const tailY = pos.y - b.vyAu * 0.35;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(pos.x, pos.y);
          ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = "#fbbf24";
          ctx.fill();
        } else {
          const jx = Math.sin(this.engine.time * 38 + b.pulsePhase) * 2.2;
          const jy = Math.cos(this.engine.time * 43 + b.pulsePhase) * 2.2;
          ctx.strokeStyle = "#e879f9";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(pos.x - 6 + jx, pos.y - 6 + jy);
          ctx.lineTo(pos.x + 6 + jx, pos.y + 6 + jy);
          ctx.moveTo(pos.x + 6 + jx, pos.y - 6 + jy);
          ctx.lineTo(pos.x - 6 + jx, pos.y + 6 + jy);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    drawGuidedBeacon(ctx) {
      let targetPos = null;
      let label = "";
      if (this.engine.mission === 1) {
        const etnoBlip = this.engine.blips.find((b) => !b.resolved && b.kind === "etno");
        const noiseBlip = this.engine.blips.find((b) => !b.resolved && b.kind !== "etno");
        const mapped = this.engine.etnos.filter((e) => e.mapped).length;
        if (mapped < 4 && etnoBlip) {
          targetPos = this.auToScreen(etnoBlip.xAu, etnoBlip.yAu);
          label = "MAP ETNO";
        } else if (this.engine.filteredNoiseCount < 2 && noiseBlip) {
          targetPos = this.auToScreen(noiseBlip.xAu, noiseBlip.yAu);
          label = "FILTER NOISE";
        }
      } else if (this.engine.mission === 2 && this.engine.gravityWell.alignmentScore < 85) {
        const rad = degToRad(IDEAL_P9_ANGLE_DEG);
        targetPos = this.auToScreen(Math.cos(rad) * IDEAL_P9_DIST_AU, Math.sin(rad) * IDEAL_P9_DIST_AU);
        label = "DRAG P9 HERE (~215\xB0)";
      } else if (this.engine.mission === 3) {
        const nextCone = this.engine.skyBias.cones.find((c) => !c.audited);
        if (nextCone) {
          const rad = degToRad(nextCone.centerDeg);
          targetPos = this.auToScreen(Math.cos(rad) * (nextCone.maxAu * 0.55), Math.sin(rad) * (nextCone.maxAu * 0.55));
          label = "INSPECT CONE";
        }
      }
      if (!targetPos) return;
      const pulse = 14 + Math.sin(this.engine.time * 5.5) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(targetPos.x, targetPos.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(123, 241, 168, 0.9)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 10.5px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      const textW = ctx.measureText(label).width + 12;
      ctx.fillStyle = "rgba(11, 14, 30, 0.88)";
      ctx.fillRect(targetPos.x - textW * 0.5, targetPos.y - pulse - 22, textW, 18);
      ctx.strokeStyle = "rgba(123, 241, 168, 0.75)";
      ctx.lineWidth = 1;
      ctx.strokeRect(targetPos.x - textW * 0.5, targetPos.y - pulse - 22, textW, 18);
      ctx.fillStyle = "#7bf1a8";
      ctx.fillText(label, targetPos.x, targetPos.y - pulse - 10);
      ctx.restore();
    }
    drawFloatingTags(ctx) {
      ctx.save();
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      for (const tag of this.engine.floatingTags) {
        const pos = this.auToScreen(tag.xAu, tag.yAu);
        const alpha = Math.max(0, 1 - tag.age / tag.maxAge);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(11, 14, 30, 0.85)";
        const w = ctx.measureText(tag.text).width + 14;
        ctx.fillRect(pos.x - w * 0.5, pos.y - 11, w, 20);
        ctx.fillStyle = tag.color;
        ctx.fillText(tag.text, pos.x, pos.y + 3);
      }
      ctx.restore();
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    engine;
    isTouch;
    titleOverlay;
    hudRoot;
    phaseBadge;
    goalText;
    scoreVal;
    titleBestBadge;
    muteBtn;
    toolButtons;
    toolBody;
    toastEl;
    toastTimer = null;
    modalOverlay;
    modalBadge;
    modalTitle;
    modalSummary;
    modalLink;
    modalTryBox;
    modalTryText;
    modalIcon;
    glossaryOverlay;
    glossaryList;
    victoryOverlay;
    victoryRank;
    victoryScore;
    victoryScans;
    lastRenderedToolKey = "";
    constructor(engine) {
      this.engine = engine;
      this.isTouch = window.matchMedia("(pointer: coarse)").matches;
      this.titleOverlay = this.req("title-overlay");
      this.hudRoot = this.req("hud-root");
      this.phaseBadge = this.req("hud-phase-badge");
      this.goalText = this.req("hud-goal-text");
      this.scoreVal = this.req("hud-score-val");
      this.titleBestBadge = this.req("title-best-badge");
      this.muteBtn = this.req("btn-mute");
      this.toolButtons = {
        scan: this.req("tab-scan"),
        gravity: this.req("tab-gravity"),
        bias: this.req("tab-bias"),
        rubin: this.req("tab-rubin")
      };
      this.toolBody = this.req("toolkit-body");
      this.toastEl = this.req("hud-toast");
      this.modalOverlay = this.req("concept-modal");
      this.modalBadge = this.req("modal-badge");
      this.modalTitle = this.req("modal-title");
      this.modalSummary = this.req("modal-summary");
      this.modalLink = this.req("modal-link");
      this.modalTryBox = this.req("modal-try-box");
      this.modalTryText = this.req("modal-try-text");
      this.modalIcon = this.req("modal-icon");
      this.glossaryOverlay = this.req("glossary-modal");
      this.glossaryList = this.req("glossary-list");
      this.victoryOverlay = this.req("victory-modal");
      this.victoryRank = this.req("victory-rank");
      this.victoryScore = this.req("victory-score");
      this.victoryScans = this.req("victory-scans");
      this.bindEvents();
      this.populateGlossary();
      this.renderState(this.engine.getSnapshot());
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    actionVerb() {
      return this.isTouch ? "Tap" : "Click";
    }
    bindEvents() {
      this.req("btn-start-guided").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.engine.startGuided();
      });
      this.req("btn-start-sandbox").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.engine.startSandbox();
      });
      this.req("btn-menu").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.glossaryOverlay.classList.add("hidden");
        this.engine.returnToTitle();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.engine.audio.toggleMute();
        this.updateMuteButton(muted);
      });
      this.req("btn-glossary").addEventListener("click", () => {
        this.engine.audio.play("click");
        this.glossaryOverlay.classList.remove("hidden");
      });
      this.req("btn-close-glossary").addEventListener("click", () => {
        this.engine.audio.play("click");
        this.glossaryOverlay.classList.add("hidden");
      });
      this.req("btn-modal-ok").addEventListener("click", () => {
        this.engine.dismissModal();
      });
      this.req("btn-victory-replay").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.engine.startGuided();
      });
      this.req("btn-victory-sandbox").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.engine.startSandbox();
      });
      Object.keys(this.toolButtons).forEach((tool) => {
        this.toolButtons[tool].addEventListener("click", () => {
          this.engine.setTool(tool);
        });
      });
      this.engine.on("stateChanged", (snap) => this.renderState(snap));
      this.engine.on("conceptModal", (card) => this.renderConceptModal(card));
      this.engine.on("toast", (msg, tone) => this.showToast(msg, tone));
      this.engine.on("victory", (summary) => {
        this.victoryRank.textContent = summary.rank;
        this.victoryScore.textContent = String(summary.score);
        this.victoryScans.textContent = `${summary.scansUsed} Night${summary.scansUsed === 1 ? "" : "s"}`;
        this.victoryOverlay.classList.remove("hidden");
      });
    }
    updateMuteButton(muted) {
      this.muteBtn.textContent = muted ? "Muted" : "Audio";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute Audio" : "Mute Audio");
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const id of GLOSSARY_ORDER) {
        const card = EDUCATIONAL_CONCEPTS[id];
        if (!card) continue;
        const item = document.createElement("div");
        item.className = "glossary-card";
        item.innerHTML = `
        <div class="glossary-term">${card.term}</div>
        <p class="glossary-desc">${card.summary}</p>
        <p class="glossary-real"><strong>In Astronomy:</strong> ${card.realWorldLink}</p>
      `;
        this.glossaryList.appendChild(item);
      }
    }
    renderConceptModal(card) {
      if (!card) {
        this.modalOverlay.classList.add("hidden");
        return;
      }
      this.modalBadge.textContent = card.badge;
      this.modalTitle.textContent = card.term;
      this.modalSummary.textContent = card.summary;
      this.modalLink.textContent = card.realWorldLink;
      if (card.tryThis) {
        this.modalTryBox.classList.remove("hidden");
        this.modalTryText.textContent = card.tryThis;
      } else {
        this.modalTryBox.classList.add("hidden");
      }
      this.modalIcon.src = card.id === "rubin_sweep" || card.id === "selection_bias" ? "assets/rubin_observatory.png" : "assets/planet_nine.png";
      this.modalOverlay.classList.remove("hidden");
    }
    showToast(msg, tone) {
      this.toastEl.textContent = msg;
      this.toastEl.className = `hud-toast tone-${tone}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 4500);
    }
    renderState(snap) {
      this.updateMuteButton(this.engine.audio.isMuted());
      if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudRoot.classList.add("hidden");
        this.titleBestBadge.textContent = snap.highScore > 0 ? `Best Score: ${snap.highScore} \xB7 Rank: ${this.engine.bestRank}` : "Ready for Outer-System Investigation";
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
      this.scoreVal.textContent = String(snap.score);
      if (snap.mode === "sandbox") {
        this.phaseBadge.textContent = "SANDBOX TRAINING GRID";
        this.goalText.textContent = "Free Lab: Test Gravity Wells, Sky-Bias Cones & Rubin Sweeps";
      } else {
        const meta = MISSION_META[snap.mission];
        this.phaseBadge.textContent = meta.badge;
        this.goalText.textContent = meta.shortGoal;
      }
      Object.keys(this.toolButtons).forEach((tool) => {
        const btn = this.toolButtons[tool];
        const unlocked = this.engine.isToolUnlocked(tool);
        btn.classList.toggle("active", snap.activeTool === tool);
        btn.classList.toggle("locked", !unlocked);
        btn.disabled = !unlocked;
      });
      this.renderToolBody(snap);
    }
    renderToolBody(snap) {
      const verb = this.actionVerb();
      const gw = this.engine.gravityWell;
      const sb = this.engine.skyBias;
      const rb = this.engine.rubin;
      const structKey = `${snap.mode}:${snap.mission}:${snap.activeTool}:${rb.budgetRemaining === 0}:${gw.lockedIn}:${sb.simulationRun}`;
      const activeEl = document.activeElement;
      const isRangeFocused = activeEl instanceof HTMLInputElement && activeEl.type === "range";
      if (structKey === this.lastRenderedToolKey && isRangeFocused) {
        this.updateLiveReadouts();
        return;
      }
      this.lastRenderedToolKey = structKey;
      if (snap.activeTool === "scan") {
        this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Coordinate Radar Scanner</div>
          <p class="panel-hint">${verb} glowing <strong>cyan blips</strong> to map real ETNO orbits. ${verb} amber streaks or purple crosses to filter noise.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">ETNOs Mapped</span><span class="stat-num" id="live-etnos">${snap.mappedCount} / ${snap.totalEtnos}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Noise Filtered</span><span class="stat-num" id="live-noise">${snap.filteredNoiseCount}</span></div>
          </div>
          <div class="legend-row">
            <span><i class="dot dot-cyan"></i>ETNO Anomaly</span>
            <span><i class="dot dot-amber"></i>Asteroid</span>
            <span><i class="dot dot-violet"></i>Static</span>
          </div>
          ${snap.mode === "sandbox" ? `<div class="preset-row">
                  <button class="mini-btn" id="sb-cluster">Real Cluster</button>
                  <button class="mini-btn" id="sb-random">Random Sky</button>
                  <button class="mini-btn" id="sb-reset">Clear Radar</button>
                 </div>` : ""}
        </div>
      `;
        this.bindSandboxPresets();
        return;
      }
      if (snap.activeTool === "gravity") {
        const aligned = gw.alignmentScore >= 85;
        this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Planet Nine Gravity Well Lab</div>
          <p class="panel-hint">Drag Planet Nine on the radar or tune sliders to shepherd the icy orbits into alignment.</p>
          <div class="meter-box">
            <div class="meter-head">
              <span>Orbital Alignment Match</span>
              <strong id="live-align-pct" class="${aligned ? "txt-green" : "txt-cyan"}">${gw.alignmentScore}%</strong>
            </div>
            <div class="meter-track">
              <div id="live-align-bar" class="meter-fill ${aligned ? "fill-green" : ""}" style="width:${gw.alignmentScore}%"></div>
            </div>
          </div>
          <div class="slider-group">
            <label>Planet Mass: <strong id="live-mass">${gw.massEarths.toFixed(1)} M\u2295</strong></label>
            <input type="range" id="rng-mass" min="5" max="10" step="0.5" value="${gw.massEarths}">
          </div>
          <div class="slider-group">
            <label>Orbit Distance: <strong id="live-dist">${gw.distanceAu} AU</strong></label>
            <input type="range" id="rng-dist" min="350" max="650" step="5" value="${gw.distanceAu}">
          </div>
          <div class="slider-group">
            <label>Sky Angle: <strong id="live-ang">${gw.angleDeg}\xB0</strong></label>
            <input type="range" id="rng-ang" min="0" max="359" step="1" value="${gw.angleDeg}">
          </div>
          ${snap.mode === "guided" && snap.mission === 2 ? `<button class="primary-btn full-btn ${aligned ? "pulse-glow" : ""}" id="btn-lock-gravity">
                  ${aligned ? "Lock In Gravity Model \u2713" : "Reach 85%+ Alignment"}
                 </button>` : `<div class="preset-row">
                  <button class="mini-btn" id="sb-shepherd">Optimal 8.5 M\u2295</button>
                  <button class="mini-btn" id="sb-random">Scatter</button>
                 </div>`}
        </div>
      `;
        const rngMass = document.getElementById("rng-mass");
        const rngDist = document.getElementById("rng-dist");
        const rngAng = document.getElementById("rng-ang");
        rngMass?.addEventListener("input", () => {
          this.engine.updateGravityParams({ massEarths: parseFloat(rngMass.value) });
          this.updateLiveReadouts();
        });
        rngDist?.addEventListener("input", () => {
          this.engine.updateGravityParams({ distanceAu: parseFloat(rngDist.value) });
          this.updateLiveReadouts();
        });
        rngAng?.addEventListener("input", () => {
          this.engine.updateGravityParams({ angleDeg: parseFloat(rngAng.value) });
          this.updateLiveReadouts();
        });
        document.getElementById("btn-lock-gravity")?.addEventListener("click", () => {
          this.engine.lockInGravityHypothesis();
        });
        this.bindSandboxPresets();
        return;
      }
      if (snap.activeTool === "bias") {
        const audited = sb.cones.filter((c) => c.audited).length;
        this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Telescope Sky-Bias Audit</div>
          <p class="panel-hint">${verb} amber <strong>Survey Cones</strong> on the radar to inspect past telescope coverage, then test if blind spots fake the cluster.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">Cones Audited</span><span class="stat-num">${audited} / ${sb.cones.length}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Bias Effect</span><span class="stat-num">${sb.simulationRun ? `~${sb.biasExplainedPct}%` : "Pending"}</span></div>
          </div>
          <button class="primary-btn full-btn" id="btn-run-bias">
            ${sb.simulationRun ? "Re-Run Bias Simulation" : "Run Sky-Bias Simulation"}
          </button>
          <button class="secondary-btn full-btn" id="btn-toggle-bias">
            ${sb.overlayVisible ? "Hide Survey Cones" : "Show Survey Cones"}
          </button>
        </div>
      `;
        document.getElementById("btn-run-bias")?.addEventListener("click", () => {
          this.engine.runSkyBiasSimulation();
        });
        document.getElementById("btn-toggle-bias")?.addEventListener("click", () => {
          this.engine.toggleSkyBiasOverlay();
        });
        return;
      }
      if (snap.activeTool === "rubin") {
        this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Vera Rubin Sky Sweep</div>
          <p class="panel-hint">${verb} glowing outer sectors (350\u2013650 AU) opposite the ETNO cluster to hunt Planet Nine.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">Survey Nights</span><span class="stat-num">${rb.budgetRemaining} / ${rb.maxBudget}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Target Status</span><span class="stat-num">${rb.planetNineFound ? "FOUND!" : "Scanning"}</span></div>
          </div>
          <div class="telemetry-log">${rb.lastScanMessage}</div>
          ${snap.mode === "guided" && rb.budgetRemaining <= 0 && !rb.planetNineFound ? `<button class="primary-btn full-btn" id="btn-bonus-nights">Request +3 Bonus Nights</button>` : ""}
        </div>
      `;
        document.getElementById("btn-bonus-nights")?.addEventListener("click", () => {
          this.engine.grantBonusSurveyNights();
        });
      }
    }
    updateLiveReadouts() {
      const gw = this.engine.gravityWell;
      const alignPct = document.getElementById("live-align-pct");
      const alignBar = document.getElementById("live-align-bar");
      const massEl = document.getElementById("live-mass");
      const distEl = document.getElementById("live-dist");
      const angEl = document.getElementById("live-ang");
      if (alignPct) {
        alignPct.textContent = `${gw.alignmentScore}%`;
        alignPct.className = gw.alignmentScore >= 85 ? "txt-green" : "txt-cyan";
      }
      if (alignBar) {
        alignBar.style.width = `${gw.alignmentScore}%`;
        alignBar.className = `meter-fill ${gw.alignmentScore >= 85 ? "fill-green" : ""}`;
      }
      if (massEl) massEl.textContent = `${gw.massEarths.toFixed(1)} M\u2295`;
      if (distEl) distEl.textContent = `${gw.distanceAu} AU`;
      if (angEl) angEl.textContent = `${gw.angleDeg}\xB0`;
    }
    bindSandboxPresets() {
      document.getElementById("sb-cluster")?.addEventListener("click", () => this.engine.applySandboxPreset("cluster"));
      document.getElementById("sb-random")?.addEventListener("click", () => this.engine.applySandboxPreset("random"));
      document.getElementById("sb-shepherd")?.addEventListener("click", () => this.engine.applySandboxPreset("shepherd"));
      document.getElementById("sb-reset")?.addEventListener("click", () => this.engine.applySandboxPreset("reset"));
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvas = document.getElementById("radar-canvas");
    const stage = document.getElementById("radar-stage");
    if (!canvas || !stage) {
      throw new Error("Missing #radar-canvas or #radar-stage");
    }
    const engine = new RadarEngine();
    const renderer = new RadarRenderer(canvas, engine);
    new HudController(engine);
    void engine.audio.preload();
    void engine.initStorage();
    const handleResize = () => {
      const rect = stage.getBoundingClientRect();
      renderer.resize(rect.width, rect.height);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    const ro = new ResizeObserver(handleResize);
    ro.observe(stage);
    const isNearGravityHandle = (xAu, yAu) => {
      if (engine.activeTool !== "gravity" && !engine.gravityWell.enabled) return false;
      const rad = degToRad(engine.gravityWell.angleDeg);
      const gx = Math.cos(rad) * engine.gravityWell.distanceAu;
      const gy = Math.sin(rad) * engine.gravityWell.distanceAu;
      return Math.hypot(xAu - gx, yAu - gy) < 75;
    };
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      engine.audio.unlockAndStartBgm();
      const au = renderer.screenToAu(e.clientX, e.clientY);
      if (engine.screen === "playing" && !engine.activeModalConceptId) {
        if (engine.activeTool === "gravity" && (isNearGravityHandle(au.x, au.y) || Math.hypot(au.x, au.y) >= 240)) {
          engine.draggingGravity = true;
          canvas.setPointerCapture(e.pointerId);
          engine.setGravityWellFromPoint(au.x, au.y, true);
          return;
        }
        engine.handleRadarTap(au.x, au.y);
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      const au = renderer.screenToAu(e.clientX, e.clientY);
      engine.hoveredAu = au;
      if (engine.draggingGravity) {
        engine.setGravityWellFromPoint(au.x, au.y, false);
      }
    });
    const endDrag = () => {
      engine.draggingGravity = false;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", () => {
      engine.hoveredAu = null;
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        if (engine.activeModalConceptId) {
          e.preventDefault();
          engine.dismissModal();
          return;
        }
      }
      if (engine.screen === "playing" && !engine.activeModalConceptId) {
        if (e.key === "1") engine.setTool("scan");
        if (e.key === "2") engine.setTool("gravity");
        if (e.key === "3") engine.setTool("bias");
        if (e.key === "4") engine.setTool("rubin");
      }
    });
    window.game = {
      get state() {
        return engine.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          engine.step(dt);
        }
        renderer.render();
      },
      pause() {
        engine.paused = true;
        engine.emitState();
      },
      resume() {
        engine.paused = false;
        engine.emitState();
      },
      startGuided() {
        engine.startGuided();
      },
      startSandbox() {
        engine.startSandbox();
      },
      setTool(tool) {
        engine.setTool(tool);
      },
      dismissModal() {
        engine.dismissModal();
      }
    };
    let lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      engine.step(dt);
      renderer.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY29yZS9jb25zdGFudHMudHMiLCAiLi4vc3JjL2NvcmUvcGh5c2ljcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9jb3JlL2F1ZGlvLnRzIiwgIi4uL3NyYy9jb3JlL2VuZ2luZS50cyIsICIuLi9zcmMvcmVuZGVyL3JhZGFyUmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL2h1ZENvbnRyb2xsZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0Q2FyZCwgRXRub09yYml0LCBTdXJ2ZXlDb25lIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFYX1JBREFSX0FVID0gNjYwO1xuZXhwb3J0IGNvbnN0IE5FUFRVTkVfQVUgPSAzMDtcbmV4cG9ydCBjb25zdCBDTFVTVEVSX0NFTlRFUl9ERUcgPSAzNTsgLy8gRVROTyBwZXJpaGVsaWEgY2x1c3RlciBhcm91bmQgfjM1IGRlZ3JlZXNcbmV4cG9ydCBjb25zdCBJREVBTF9QOV9BTkdMRV9ERUcgPSAyMTU7IC8vIEFudGktYWxpZ25lZCAofjE4MCBkZWcgb3Bwb3NpdGUgRVROTyBjbHVzdGVyKVxuZXhwb3J0IGNvbnN0IElERUFMX1A5X0RJU1RfQVUgPSA0OTA7XG5leHBvcnQgY29uc3QgSURFQUxfUDlfTUFTUyA9IDYuNTtcblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfRVROT1M6IE9taXQ8RXRub09yYml0LCAnY3VycmVudFBlcmloZWxpb25SYWQnIHwgJ21hcHBlZCcgfCAnbWFwUHJvZ3Jlc3MnPltdID0gW1xuICB7XG4gICAgaWQ6ICdzZWRuYScsXG4gICAgbmFtZTogJzkwMzc3IFNlZG5hJyxcbiAgICBzZW1pTWFqb3JBdTogNTA2LFxuICAgIGVjY2VudHJpY2l0eTogMC44NCxcbiAgICBiYXNlUGVyaWhlbGlvblJhZDogKDI4ICogTWF0aC5QSSkgLyAxODAsXG4gICAgbWVhbkFub21hbHlSYWQ6IDAuNDUsXG4gICAgb3JiaXRTcGVlZDogMC4xNCxcbiAgICBmYWN0OiAnU2VkbmEgbmV2ZXIgY29tZXMgY2xvc2VyIHRoYW4gNzYgQVVcdTIwMTRtb3JlIHRoYW4gdHdpY2UgYXMgZmFyIGFzIE5lcHR1bmUhJyxcbiAgICBjb2xvcjogJyMzOGYyZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2cDExMycsXG4gICAgbmFtZTogJzIwMTIgVlAxMTMnLFxuICAgIHNlbWlNYWpvckF1OiAyNjYsXG4gICAgZWNjZW50cmljaXR5OiAwLjcwLFxuICAgIGJhc2VQZXJpaGVsaW9uUmFkOiAoMzYgKiBNYXRoLlBJKSAvIDE4MCxcbiAgICBtZWFuQW5vbWFseVJhZDogMS45LFxuICAgIG9yYml0U3BlZWQ6IDAuMjEsXG4gICAgZmFjdDogJ05pY2tuYW1lZCBcIkJpZGVuLFwiIGl0cyBvcmJpdCBzdGF5cyBsb2NrZWQgZmFyIGJleW9uZCBOZXB0dW5lXHUyMDE5cyBncmF2aXRhdGlvbmFsIHJlYWNoLicsXG4gICAgY29sb3I6ICcjNWNlMWZmJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGVsZWFrdWhvbnVhJyxcbiAgICBuYW1lOiAnTGVsZWFrdWhvbnVhJyxcbiAgICBzZW1pTWFqb3JBdTogNDgwLFxuICAgIGVjY2VudHJpY2l0eTogMC44MixcbiAgICBiYXNlUGVyaWhlbGlvblJhZDogKDQzICogTWF0aC5QSSkgLyAxODAsXG4gICAgbWVhbkFub21hbHlSYWQ6IDMuMSxcbiAgICBvcmJpdFNwZWVkOiAwLjE1LFxuICAgIGZhY3Q6ICdUYWtlcyBvdmVyIDMwLDAwMCBFYXJ0aCB5ZWFycyB0byBjb21wbGV0ZSBhIHNpbmdsZSBnaWFudCBsb29wIGFyb3VuZCB0aGUgU3VuLicsXG4gICAgY29sb3I6ICcjN2JmMWE4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAndm4xMTInLFxuICAgIG5hbWU6ICcyMDA0IFZOMTEyJyxcbiAgICBzZW1pTWFqb3JBdTogMzI1LFxuICAgIGVjY2VudHJpY2l0eTogMC44MSxcbiAgICBiYXNlUGVyaWhlbGlvblJhZDogKDMxICogTWF0aC5QSSkgLyAxODAsXG4gICAgbWVhbkFub21hbHlSYWQ6IDUuMSxcbiAgICBvcmJpdFNwZWVkOiAwLjE4LFxuICAgIGZhY3Q6ICdTaGFyZXMgbmVhcmx5IHRoZSBleGFjdCBzYW1lIG9yYml0YWwgdGlsdCBhbmQgZGlyZWN0aW9uIGFzIFNlZG5hLicsXG4gICAgY29sb3I6ICcjYTc4YmZhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2IxNzQnLFxuICAgIG5hbWU6ICcyMDEwIEdCMTc0JyxcbiAgICBzZW1pTWFqb3JBdTogMzYwLFxuICAgIGVjY2VudHJpY2l0eTogMC44MyxcbiAgICBiYXNlUGVyaWhlbGlvblJhZDogKDQxICogTWF0aC5QSSkgLyAxODAsXG4gICAgbWVhbkFub21hbHlSYWQ6IDIuNSxcbiAgICBvcmJpdFNwZWVkOiAwLjE3LFxuICAgIGZhY3Q6ICdPbmUgb2YgdGhlIGtleSBpY3kgd29ybGRzIHRoYXQgc3BhcmtlZCB0aGUgbW9kZXJuIFBsYW5ldCBOaW5lIGludmVzdGlnYXRpb24uJyxcbiAgICBjb2xvcjogJyM2N2U4ZjknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZjk4JyxcbiAgICBuYW1lOiAnMjAxMyBSRjk4JyxcbiAgICBzZW1pTWFqb3JBdTogMzUwLFxuICAgIGVjY2VudHJpY2l0eTogMC44MCxcbiAgICBiYXNlUGVyaWhlbGlvblJhZDogKDI2ICogTWF0aC5QSSkgLyAxODAsXG4gICAgbWVhbkFub21hbHlSYWQ6IDQuMixcbiAgICBvcmJpdFNwZWVkOiAwLjE3LFxuICAgIGZhY3Q6ICdJdHMgc3RyZXRjaGVkIG92YWwgb3JiaXQgcG9pbnRzIGluIHRoZSBzYW1lIGNvc21pYyBkaXJlY3Rpb24gYXMgaXRzIG5laWdoYm9ycy4nLFxuICAgIGNvbG9yOiAnIzkzYzVmZCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgSU5JVElBTF9TVVJWRVlfQ09ORVM6IFN1cnZleUNvbmVbXSA9IFtcbiAge1xuICAgIGlkOiAnY29uZV9ub3J0aCcsXG4gICAgbmFtZTogJ05vcnRoZXJuIFNwcmluZyBTdXJ2ZXknLFxuICAgIGNlbnRlckRlZzogMzgsXG4gICAgaGFsZldpZHRoRGVnOiAyOCxcbiAgICBtYXhBdTogNTYwLFxuICAgIGF1ZGl0ZWQ6IGZhbHNlLFxuICAgIHN1bW1hcnk6ICdEZWVwIHRlbGVzY29waWMgc25hcHNob3RzIHBvaW50ZWQgaGVyZSBkdXJpbmcgY2xlYXIgbm9ydGhlcm4gc3ByaW5nIG5pZ2h0c1x1MjAxNGZpbmRpbmcgc2V2ZXJhbCBjbHVzdGVyZWQgRVROT3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29uZV9zb3V0aCcsXG4gICAgbmFtZTogJ1NvdXRoZXJuIFdpbnRlciBTdXJ2ZXknLFxuICAgIGNlbnRlckRlZzogMTQ1LFxuICAgIGhhbGZXaWR0aERlZzogMjYsXG4gICAgbWF4QXU6IDUwMCxcbiAgICBhdWRpdGVkOiBmYWxzZSxcbiAgICBzdW1tYXJ5OiAnTG9va2VkIGRlZXAgaW50byB0aGUgb3Bwb3NpdGUgc291dGhlcm4gc2t5LCB5ZXQgZm91bmQgdmVyeSBmZXcgYWxpZ25lZCBleHRyZW1lIG9yYml0cyBoZXJlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbmVfd2VzdCcsXG4gICAgbmFtZTogJ0F1dHVtbiBEZWVwIEZpZWxkJyxcbiAgICBjZW50ZXJEZWc6IDI3MCxcbiAgICBoYWxmV2lkdGhEZWc6IDI0LFxuICAgIG1heEF1OiA1MjAsXG4gICAgYXVkaXRlZDogZmFsc2UsXG4gICAgc3VtbWFyeTogJ0NsZWFyIGF1dHVtbiBza3kgd2luZG93IGF3YXkgZnJvbSB0aGUgTWlsa3kgV2F5OyBzdGlsbCBzaG93ZWQgZmFyIGZld2VyIHBlcmloZWxpYSB0aGFuIHRoZSAzNVx1MDBCMCBjbHVzdGVyLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRURVQ0FUSU9OQUxfQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgYXVfZXRubzoge1xuICAgIGlkOiAnYXVfZXRubycsXG4gICAgdGVybTogJ0FVICYgRGlzdGFudCBJY3kgV29ybGRzIChFVE5PcyknLFxuICAgIGJhZGdlOiAnTUlTU0lPTiAxIEJSSUVGSU5HJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1NwYWNlIGlzIGh1Z2UsIHNvIGFzdHJvbm9tZXJzIG1lYXN1cmUgZGlzdGFuY2VzIGluIEFzdHJvbm9taWNhbCBVbml0cyAoQVUpLiAxIEFVIGlzIHRoZSBkaXN0YW5jZSBmcm9tIEVhcnRoIHRvIHRoZSBTdW4uIE5lcHR1bmUgb3JiaXRzIGF0IDMwIEFVLCB3aGlsZSBFeHRyZW1lIFRyYW5zLU5lcHR1bmlhbiBPYmplY3RzIChFVE5Pcykgc3dpbmcgaHVuZHJlZHMgb2YgQVUgaW50byB0aGUgZnJlZXppbmcgZGFyayEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQ2xpY2sgb3IgdGFwIHN0ZWFkeSBnbG93aW5nIGN5YW4gYmxpcHMgb24gdGhlIHJhZGFyIHRvIG1hcCByZWFsIEVUTk8gb3JiaXRzLiBUYXAgZmFzdCBhbWJlciBhc3Rlcm9pZHMgb3Igaml0dGVyeSBwdXJwbGUgc3RhdGljIGJsaXBzIHRvIGZpbHRlciBvdXQgZmFsc2Ugc2lnbmFscy4nLFxuICAgIHRyeVRoaXM6ICdNYXAgNCBFVE5PIG9yYml0cyBhbmQgZmlsdGVyIDIgYmFja2dyb3VuZCBub2lzZSBibGlwcyB0byBzcG90IHRoZSBteXN0ZXJpb3VzIHBhdHRlcm4uJyxcbiAgfSxcbiAgZ3Jhdml0eV93ZWxsOiB7XG4gICAgaWQ6ICdncmF2aXR5X3dlbGwnLFxuICAgIHRlcm06ICdIeXBvdGhlc2lzIEE6IFBsYW5ldCBOaW5lIEdyYXZpdHkgV2VsbCcsXG4gICAgYmFkZ2U6ICdNSVNTSU9OIDIgQlJJRUZJTkcnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnTG9vayBhdCB0aG9zZSBtYXBwZWQgb3JiaXRzXHUyMDE0dGhleSBhbGwgc3RyZXRjaCBvdXQgaW4gYWxtb3N0IHRoZSBzYW1lIGRpcmVjdGlvbiEgU2NpZW50aXN0cyB3b25kZXIgaWYgYW4gdW5zZWVuIHN1cGVyLUVhcnRoICg1IHRvIDEwIHRpbWVzIEVhcnRoXHUyMDE5cyBtYXNzLCA0MDArIEFVIGF3YXkpIHVzZXMgaXRzIGdyYXZpdHkgd2VsbCBsaWtlIGEgY29zbWljIHNoZWVwZG9nLCBudWRnaW5nIGljeSBvcmJpdHMgaW50byBhbiBhbGlnbmVkIGNsdXN0ZXIuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0luIHJlYWwgcGh5c2ljcywgYSBnaWFudCBwbGFuZXRcdTIwMTlzIGdyYXZpdHkgcHVsbHMgcGFzc2luZyBpY3kgb2JqZWN0cyBpbnRvIFwiYW50aS1hbGlnbmVkXCIgb3JiaXRzXHUyMDE0bWVhbmluZyBQbGFuZXQgTmluZSB3b3VsZCBzaXQgcm91Z2hseSBvcHBvc2l0ZSAofjE4MFx1MDBCMCkgZnJvbSB3aGVyZSB0aGUgRVROT3MgY2x1c3RlciEnLFxuICAgIHRyeVRoaXM6ICdEcmFnIFBsYW5ldCBOaW5lIG9uIHRoZSByYWRhciAob3IgdHVuZSBNYXNzICYgRGlzdGFuY2Ugc2xpZGVycykgdW50aWwgT3JiaXRhbCBBbGlnbm1lbnQgcmVhY2hlcyA4NSUrLicsXG4gIH0sXG4gIHNlbGVjdGlvbl9iaWFzOiB7XG4gICAgaWQ6ICdzZWxlY3Rpb25fYmlhcycsXG4gICAgdGVybTogJ0h5cG90aGVzaXMgQjogVGVsZXNjb3BlIFNreS1CaWFzIEF1ZGl0JyxcbiAgICBiYWRnZTogJ01JU1NJT04gMyBCUklFRklORycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdHb29kIHNjaWVudGlzdHMgYWx3YXlzIHRyeSB0byBwcm92ZSB0aGVtc2VsdmVzIHdyb25nISBPYnNlcnZhdGlvbmFsIFNlbGVjdGlvbiBCaWFzIGhhcHBlbnMgd2hlbiB3ZSBvbmx5IGZpbmQgdGhpbmdzIHdoZXJlIHdlIGhhcHBlbmVkIHRvIGxvb2tcdTIwMTRsaWtlIHNlYXJjaGluZyBmb3IgbG9zdCBrZXlzIG9ubHkgdW5kZXIgYSBicmlnaHQgc3RyZWV0bGlnaHQuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1Bhc3QgdGVsZXNjb3BlcyBhdm9pZGVkIHRoZSBnbG93aW5nIE1pbGt5IFdheSBiYW5kIGFuZCByYWlueSBzZWFzb25zLCBjcmVhdGluZyBza3kgY29uZXMgYW5kIGJsaW5kIHNwb3RzLiBMZXRcdTIwMTlzIHRlc3Qgd2hldGhlciB0aG9zZSBibGluZCBzcG90cyBhbG9uZSBjb3VsZCBmYWtlIHRoZSBvcmJpdGFsIGNsdXN0ZXIhJyxcbiAgICB0cnlUaGlzOiAnVGFwIDIgYW1iZXIgU3VydmV5IENvbmVzIHRvIGF1ZGl0IHRoZWlyIGNvdmVyYWdlLCB0aGVuIHJ1biB0aGUgQmlhcyBTaW11bGF0aW9uLicsXG4gIH0sXG4gIHJ1YmluX3N3ZWVwOiB7XG4gICAgaWQ6ICdydWJpbl9zd2VlcCcsXG4gICAgdGVybTogJ1ZlcmEgUnViaW4gT2JzZXJ2YXRvcnkgU2VhcmNoIFN3ZWVwJyxcbiAgICBiYWRnZTogJ01JU1NJT04gNCBCUklFRklORycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdPdXIgYmlhcyBhdWRpdCBzaG93ZWQgdGhhdCB0ZWxlc2NvcGUgYmxpbmQgc3BvdHMgb25seSBleHBsYWluIHBhcnQgb2YgdGhlIHBhdHRlcm5cdTIwMTR0aGUgUGxhbmV0IE5pbmUgaHlwb3RoZXNpcyBpcyBzdGlsbCBhbGl2ZSEgTm93IGl0XHUyMDE5cyB0aW1lIHRvIHVzZSB0aGUgVmVyYSBSdWJpbiBPYnNlcnZhdG9yeSBpbiBDaGlsZSwgd2hpY2ggcGhvdG9ncmFwaHMgdGhlIGVudGlyZSB2aXNpYmxlIHNreSBldmVyeSBmZXcgbmlnaHRzLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdUZWxlc2NvcGUgdGltZSBpcyBwcmVjaW91cyEgVXNlIHlvdXIgR3Jhdml0eSBXZWxsIHByZWRpY3Rpb24gKG9wcG9zaXRlIHRoZSBFVE5PIGNsdXN0ZXIsIH40NTBcdTIwMTM1NTAgQVUpIHRvIHBpY2sgdGhlIGhpZ2hlc3QtcHJvYmFiaWxpdHkgZ2xvd2luZyBzZWN0b3JzIG9uIHRoZSByYWRhciBncmlkLicsXG4gICAgdHJ5VGhpczogJ1NjYW4gb3V0ZXItc3lzdGVtIHNlY3RvcnMgd2l0aGluIHlvdXIgNi1uaWdodCBzdXJ2ZXkgYnVkZ2V0IHRvIGxvY2F0ZSBQbGFuZXQgTmluZSEnLFxuICB9LFxuICBwZXJpaGVsaW9uOiB7XG4gICAgaWQ6ICdwZXJpaGVsaW9uJyxcbiAgICB0ZXJtOiAnUGVyaWhlbGlvbiAmIEVsbGlwdGljYWwgT3JiaXRzJyxcbiAgICBiYWRnZTogJ0FTVFJPTk9NWSBHTE9TU0FSWScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdQbGFuZXRzIGFuZCBpY3kgd29ybGRzIGRvblx1MjAxOXQgdHJhdmVsIGluIHBlcmZlY3QgY2lyY2xlc1x1MjAxNHRoZXkgdHJhdmVsIGluIHN0cmV0Y2hlZCBvdmFscyBjYWxsZWQgZWxsaXBzZXMuIFBlcmloZWxpb24gaXMgdGhlIHBvaW50IGluIGFuIG9yYml0IGNsb3Nlc3QgdG8gdGhlIFN1biwgd2hpbGUgQXBoZWxpb24gaXMgdGhlIGZhcnRoZXN0IHBvaW50LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdXaGVuIGFzdHJvbm9tZXJzIHNheSBFVE5PIG9yYml0cyBhcmUgXCJhbGlnbmVkLFwiIHRoZXkgbWVhbiB0aGVpciBwZXJpaGVsaW9uIHBvaW50cyBhbGwgYnVuY2ggdXAgb24gdGhlIHNhbWUgc2lkZSBvZiB0aGUgU29sYXIgU3lzdGVtLicsXG4gIH0sXG4gIG9yYml0YWxfYWxpZ25tZW50OiB7XG4gICAgaWQ6ICdvcmJpdGFsX2FsaWdubWVudCcsXG4gICAgdGVybTogJ09yYml0YWwgQ2x1c3RlcmluZyAmIFByb2JhYmlsaXR5JyxcbiAgICBiYWRnZTogJ0FTVFJPTk9NWSBHTE9TU0FSWScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJZiB5b3UgdG9zcyBzaXggYXJyb3dzIHJhbmRvbWx5LCB0aGV5IHNob3VsZCBwb2ludCBpbiBhbGwgZGlmZmVyZW50IGRpcmVjdGlvbnMuIFNlZWluZyBzaXggZGlzdGFudCBpY3kgb3JiaXRzIGFsbCBwb2ludGluZyB3aXRoaW4gYSBuYXJyb3cgc2xpY2Ugb2YgdGhlIHNreSBoYXMgbGVzcyB0aGFuIGEgMS1pbi0yMDAgY2hhbmNlIG9mIGhhcHBlbmluZyBwdXJlbHkgYnkgY29pbmNpZGVuY2UuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvbm9tZXJzIHVzZSBjb21wdXRlciBzaW11bGF0aW9ucyAoanVzdCBsaWtlIHlvdXIgR3Jhdml0eSBXZWxsIExhYiEpIHRvIHRlc3Qgd2hldGhlciBhIGhpZGRlbiBwbGFuZXQgZXhwbGFpbnMgdGhlIG1hdGguJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9PUkRFUiA9IFtcbiAgJ2F1X2V0bm8nLFxuICAncGVyaWhlbGlvbicsXG4gICdvcmJpdGFsX2FsaWdubWVudCcsXG4gICdncmF2aXR5X3dlbGwnLFxuICAnc2VsZWN0aW9uX2JpYXMnLFxuICAncnViaW5fc3dlZXAnLFxuXTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05fTUVUQTogUmVjb3JkPFxuICAxIHwgMiB8IDMgfCA0LFxuICB7IHRpdGxlOiBzdHJpbmc7IHNob3J0R29hbDogc3RyaW5nOyBiYWRnZTogc3RyaW5nIH1cbj4gPSB7XG4gIDE6IHtcbiAgICB0aXRsZTogJ1Bsb3QgdGhlIE91dGVyLVN5c3RlbSBSYWRhcicsXG4gICAgc2hvcnRHb2FsOiAnTWFwIDQgRVROTyBvcmJpdHMgJiBmaWx0ZXIgMiBub2lzZSBibGlwcycsXG4gICAgYmFkZ2U6ICdQSEFTRSAxIFx1MDBCNyBSQURBUiBTQ0FOJyxcbiAgfSxcbiAgMjoge1xuICAgIHRpdGxlOiAnVGVzdCBQbGFuZXQgTmluZSBHcmF2aXR5IFdlbGwnLFxuICAgIHNob3J0R29hbDogJ1Bvc2l0aW9uIFBsYW5ldCBOaW5lIHRvIHJlYWNoIFx1MjI2NTg1JSBPcmJpdGFsIEFsaWdubWVudCcsXG4gICAgYmFkZ2U6ICdQSEFTRSAyIFx1MDBCNyBHUkFWSVRZIExBQicsXG4gIH0sXG4gIDM6IHtcbiAgICB0aXRsZTogJ0F1ZGl0IFRlbGVzY29wZSBTa3kgQmlhcycsXG4gICAgc2hvcnRHb2FsOiAnSW5zcGVjdCAyIHN1cnZleSBjb25lcyAmIHJ1biB0aGUgQmlhcyBTaW11bGF0aW9uJyxcbiAgICBiYWRnZTogJ1BIQVNFIDMgXHUwMEI3IEJJQVMgQVVESVQnLFxuICB9LFxuICA0OiB7XG4gICAgdGl0bGU6ICdWZXJhIFJ1YmluIE9ic2VydmF0b3J5IFN3ZWVwJyxcbiAgICBzaG9ydEdvYWw6ICdTY2FuIGdsb3dpbmcgb3V0ZXIgc2VjdG9ycyB0byBkZXRlY3QgUGxhbmV0IE5pbmUnLFxuICAgIGJhZGdlOiAnUEhBU0UgNCBcdTAwQjcgU0tZIFNXRUVQJyxcbiAgfSxcbn07XG4iLCAiaW1wb3J0IHsgRXRub09yYml0LCBHcmF2aXR5V2VsbFN0YXRlLCBTZWFyY2hTZWN0b3IsIFN1cnZleUNvbmUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBJREVBTF9QOV9BTkdMRV9ERUcsIElERUFMX1A5X0RJU1RfQVUsIElERUFMX1A5X01BU1MgfSBmcm9tICcuL2NvbnN0YW50cyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBkZWdUb1JhZChkZWc6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAoZGVnICogTWF0aC5QSSkgLyAxODA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByYWRUb0RlZyhyYWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkID0gKChyYWQgKiAxODApIC8gTWF0aC5QSSkgJSAzNjA7XG4gIGlmIChkIDwgMCkgZCArPSAzNjA7XG4gIHJldHVybiBkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYW5nbGVEaWZmRGVnKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IGQgPSAoKGEgLSBiICsgNTQwKSAlIDM2MCkgLSAxODA7XG4gIHJldHVybiBNYXRoLmFicyhkKTtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyBhIHBvaW50IG9uIGEgS2VwbGVyaWFuIGVsbGlwc2Ugd2l0aCBTdW4gYXQgb25lIGZvY3VzICgwLDApLlxuICogUGVyaWhlbGlvbiBsaWVzIGFsb25nIGBwZXJpaGVsaW9uUmFkYCBhdCBkaXN0YW5jZSBhKigxLWUpLlxuICogQXBoZWxpb24gbGllcyBvcHBvc2l0ZSBhdCBkaXN0YW5jZSBhKigxK2UpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3JiaXRQb2ludEF1KFxuICBzZW1pTWFqb3JBdTogbnVtYmVyLFxuICBlY2NlbnRyaWNpdHk6IG51bWJlcixcbiAgcGVyaWhlbGlvblJhZDogbnVtYmVyLFxuICBlY2NlbnRyaWNBbm9tYWx5UmFkOiBudW1iZXIsXG4pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICBjb25zdCBhID0gc2VtaU1ham9yQXU7XG4gIGNvbnN0IGIgPSBhICogTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDUsIDEgLSBlY2NlbnRyaWNpdHkgKiBlY2NlbnRyaWNpdHkpKTtcbiAgLy8gTG9jYWwgZnJhbWUgd2hlcmUgcGVyaWhlbGlvbiBpcyBhdCAreCA9IGEqKDEtZSksIGZvY3VzIGF0ICgwLDApXG4gIGNvbnN0IGxvY2FsWCA9IGEgKiAoTWF0aC5jb3MoZWNjZW50cmljQW5vbWFseVJhZCkgLSBlY2NlbnRyaWNpdHkpO1xuICBjb25zdCBsb2NhbFkgPSBiICogTWF0aC5zaW4oZWNjZW50cmljQW5vbWFseVJhZCk7XG4gIGNvbnN0IGNvc1AgPSBNYXRoLmNvcyhwZXJpaGVsaW9uUmFkKTtcbiAgY29uc3Qgc2luUCA9IE1hdGguc2luKHBlcmloZWxpb25SYWQpO1xuICByZXR1cm4ge1xuICAgIHg6IGxvY2FsWCAqIGNvc1AgLSBsb2NhbFkgKiBzaW5QLFxuICAgIHk6IGxvY2FsWCAqIHNpblAgKyBsb2NhbFkgKiBjb3NQLFxuICB9O1xufVxuXG4vKipcbiAqIFJldHVybnMgZWxsaXBzZSBjZW50ZXIgJiByYWRpaSBpbiBBVSBmb3IgZmFzdCBDYW52YXMgcmVuZGVyaW5nLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3JiaXRFbGxpcHNlUGFyYW1zKHNlbWlNYWpvckF1OiBudW1iZXIsIGVjY2VudHJpY2l0eTogbnVtYmVyLCBwZXJpaGVsaW9uUmFkOiBudW1iZXIpIHtcbiAgY29uc3QgYSA9IHNlbWlNYWpvckF1O1xuICBjb25zdCBiID0gYSAqIE1hdGguc3FydChNYXRoLm1heCgwLjA1LCAxIC0gZWNjZW50cmljaXR5ICogZWNjZW50cmljaXR5KSk7XG4gIGNvbnN0IGMgPSBhICogZWNjZW50cmljaXR5OyAvLyBmb2N1cyBvZmZzZXRcbiAgLy8gQ2VudGVyIGlzIHNoaWZ0ZWQgb3Bwb3NpdGUgcGVyaWhlbGlvbiBkaXJlY3Rpb24gYnkgY1xuICBjb25zdCBjeCA9IC1jICogTWF0aC5jb3MocGVyaWhlbGlvblJhZCk7XG4gIGNvbnN0IGN5ID0gLWMgKiBNYXRoLnNpbihwZXJpaGVsaW9uUmFkKTtcbiAgcmV0dXJuIHsgY3gsIGN5LCByeDogYSwgcnk6IGIsIHJvdGF0aW9uOiBwZXJpaGVsaW9uUmFkIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgaG93IHdlbGwgdGhlIHBsYXllcidzIHNpbXVsYXRlZCBQbGFuZXQgTmluZSBncmF2aXR5IHdlbGwgc2hlcGhlcmRzXG4gKiB0aGUgRVROT3MgaW50byB0aGUgb2JzZXJ2ZWQgfjM1IGRlZyBjbHVzdGVyIChhbnRpLWFsaWduZWQgd2l0aCBQbGFuZXQgTmluZSBhdCB+MjE1IGRlZykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlR3Jhdml0eUFsaWdubWVudChndzogR3Jhdml0eVdlbGxTdGF0ZSk6IG51bWJlciB7XG4gIGlmICghZ3cuZW5hYmxlZCkgcmV0dXJuIDE4O1xuICBjb25zdCBhbmdFcnIgPSBhbmdsZURpZmZEZWcoZ3cuYW5nbGVEZWcsIElERUFMX1A5X0FOR0xFX0RFRyk7XG4gIGNvbnN0IGRpc3RFcnIgPSBNYXRoLmFicyhndy5kaXN0YW5jZUF1IC0gSURFQUxfUDlfRElTVF9BVSk7XG4gIGNvbnN0IG1hc3NFcnIgPSBNYXRoLmFicyhndy5tYXNzRWFydGhzIC0gSURFQUxfUDlfTUFTUyk7XG5cbiAgLy8gU21vb3RoIEdhdXNzaWFuLWxpa2UgbWF0Y2ggc2NvcmVzXG4gIGNvbnN0IGFuZ1Njb3JlID0gTWF0aC5leHAoLShhbmdFcnIgKiBhbmdFcnIpIC8gKDIgKiA0NCAqIDQ0KSk7XG4gIGNvbnN0IGRpc3RTY29yZSA9IE1hdGguZXhwKC0oZGlzdEVyciAqIGRpc3RFcnIpIC8gKDIgKiAxMzAgKiAxMzApKTtcbiAgY29uc3QgbWFzc1Njb3JlID0gTWF0aC5leHAoLShtYXNzRXJyICogbWFzc0VycikgLyAoMiAqIDMuMiAqIDMuMikpO1xuXG4gIGNvbnN0IGNvbWJpbmVkID0gMC41OCAqIGFuZ1Njb3JlICsgMC4yNCAqIGRpc3RTY29yZSArIDAuMTggKiBtYXNzU2NvcmU7XG4gIHJldHVybiBNYXRoLnJvdW5kKE1hdGgubWF4KDgsIE1hdGgubWluKDk5LCBjb21iaW5lZCAqIDEwMCkpKTtcbn1cblxuLyoqXG4gKiBVcGRhdGVzIEVUTk8gc2ltdWxhdGVkIHBlcmloZWxpb24gb3JpZW50YXRpb25zIHNtb290aGx5IGJhc2VkIG9uIHRoZSBHcmF2aXR5IFdlbGwuXG4gKiBXaGVuIEdyYXZpdHkgV2VsbCBpcyB3ZWxsLWFsaWduZWQgKH4yMTUgZGVnKSwgRVROT3MgbG9jayB0aWdodGx5IG5lYXIgdGhlaXIgb2JzZXJ2ZWRcbiAqIGNsdXN0ZXJlZCBhbmdsZXMgKH4zNSBkZWcpLiBXaGVuIHBsYWNlZCBwb29ybHkgb3Igd2Vha2x5LCB0aGV5IHNjYXR0ZXIgcmVhbGlzdGljYWxseS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHVwZGF0ZUV0bm9TaGVwaGVyZGluZyhldG5vczogRXRub09yYml0W10sIGd3OiBHcmF2aXR5V2VsbFN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHRhcmdldE9wcG9zaXRlUmFkID0gZGVnVG9SYWQoKGd3LmFuZ2xlRGVnICsgMTgwKSAlIDM2MCk7XG4gIGNvbnN0IHN0cmVuZ3RoID0gZ3cuZW5hYmxlZCA/IE1hdGgubWluKDEsIChndy5tYXNzRWFydGhzIC0gMy41KSAvIDYuNSkgOiAwO1xuICBjb25zdCBkaXN0RmFjdG9yID0gZ3cuZW5hYmxlZFxuICAgID8gTWF0aC5leHAoLU1hdGgucG93KChndy5kaXN0YW5jZUF1IC0gSURFQUxfUDlfRElTVF9BVSkgLyAyMjAsIDIpKVxuICAgIDogMDtcbiAgY29uc3QgcHVsbCA9IHN0cmVuZ3RoICogZGlzdEZhY3RvcjtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGV0bm9zLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgZSA9IGV0bm9zW2ldO1xuICAgIC8vIERldGVybWluaXN0aWMgc2NhdHRlciBhbmdsZSBpZiBwbGFuZXQgaXMgZmFyIG9mZiBvciBkaXNhYmxlZFxuICAgIGNvbnN0IHNjYXR0ZXJPZmZzZXRSYWQgPSAoKGkgLSAyLjUpICogMC40MikgKiAoMSAtIHB1bGwgKiAwLjg1KTtcbiAgICBjb25zdCBkZXNpcmVkUmFkID0gZ3cuZW5hYmxlZFxuICAgICAgPyB0YXJnZXRPcHBvc2l0ZVJhZCArIHNjYXR0ZXJPZmZzZXRSYWRcbiAgICAgIDogZS5iYXNlUGVyaWhlbGlvblJhZDtcblxuICAgIC8vIFNob3J0ZXN0IGFuZ3VsYXIgaW50ZXJwb2xhdGlvblxuICAgIGxldCBkaWZmID0gZGVzaXJlZFJhZCAtIGUuY3VycmVudFBlcmloZWxpb25SYWQ7XG4gICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gTWF0aC5QSSAqIDI7XG5cbiAgICBlLmN1cnJlbnRQZXJpaGVsaW9uUmFkICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDMuOCk7XG4gICAgZS5tZWFuQW5vbWFseVJhZCA9IChlLm1lYW5Bbm9tYWx5UmFkICsgZS5vcmJpdFNwZWVkICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICBpZiAoZS5tYXBwZWQgJiYgZS5tYXBQcm9ncmVzcyA8IDEpIHtcbiAgICAgIGUubWFwUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBlLm1hcFByb2dyZXNzICsgZHQgKiAxLjQ1KTtcbiAgICB9XG4gIH1cbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgZGV0ZXJtaW5pc3RpYyBwc2V1ZG8tcmFuZG9tIHNreSBvYmplY3RzIGZvciB0aGUgU2t5LUJpYXMgQXVkaXQgc2ltdWxhdGlvblxuICogc28gc3R1ZGVudHMgc2VlIHdoaWNoIG9iamVjdHMgZmFsbCBpbnNpZGUgaGlzdG9yaWNhbCB0ZWxlc2NvcGUgY29uZXMgdnMuIGJsaW5kIHNwb3RzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVCaWFzU2ltdWxhdGlvblBvaW50cyhjb25lczogU3VydmV5Q29uZVtdKTogQXJyYXk8eyB4QXU6IG51bWJlcjsgeUF1OiBudW1iZXI7IGluc2lkZUNvbmU6IGJvb2xlYW4gfT4ge1xuICBjb25zdCBwdHM6IEFycmF5PHsgeEF1OiBudW1iZXI7IHlBdTogbnVtYmVyOyBpbnNpZGVDb25lOiBib29sZWFuIH0+ID0gW107XG4gIGxldCBzZWVkID0gMTMzNztcbiAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgfTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgY29uc3QgYW5nbGVEZWcgPSByYW5kKCkgKiAzNjA7XG4gICAgY29uc3QgZGlzdEF1ID0gMTgwICsgcmFuZCgpICogMzgwO1xuICAgIGNvbnN0IHJhZCA9IGRlZ1RvUmFkKGFuZ2xlRGVnKTtcbiAgICBjb25zdCBpbnNpZGVDb25lID0gY29uZXMuc29tZShcbiAgICAgIChjKSA9PiBhbmdsZURpZmZEZWcoYW5nbGVEZWcsIGMuY2VudGVyRGVnKSA8PSBjLmhhbGZXaWR0aERlZyAmJiBkaXN0QXUgPD0gYy5tYXhBdSxcbiAgICApO1xuICAgIHB0cy5wdXNoKHtcbiAgICAgIHhBdTogTWF0aC5jb3MocmFkKSAqIGRpc3RBdSxcbiAgICAgIHlBdTogTWF0aC5zaW4ocmFkKSAqIGRpc3RBdSxcbiAgICAgIGluc2lkZUNvbmUsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHB0cztcbn1cblxuLyoqXG4gKiBCdWlsZHMgdGhlIDI0IG91dGVyLXN5c3RlbSBWZXJhIFJ1YmluIE9ic2VydmF0b3J5IHNlYXJjaCBzZWN0b3JzICgzIEFVIHJpbmdzIFx1MDBENyA4IGFuZ3VsYXIgd2VkZ2VzKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJ1YmluU2VjdG9ycyhwOURpc3RBdTogbnVtYmVyLCBwOUFuZ2xlRGVnOiBudW1iZXIpOiBTZWFyY2hTZWN0b3JbXSB7XG4gIGNvbnN0IHJpbmdzID0gW1xuICAgIHsgaW5uZXJBdTogMzUwLCBvdXRlckF1OiA0NTAgfSxcbiAgICB7IGlubmVyQXU6IDQ1MCwgb3V0ZXJBdTogNTUwIH0sXG4gICAgeyBpbm5lckF1OiA1NTAsIG91dGVyQXU6IDY1MCB9LFxuICBdO1xuICBjb25zdCBzZWN0b3JzOiBTZWFyY2hTZWN0b3JbXSA9IFtdO1xuICBjb25zdCBub3JtUDkgPSAoKHA5QW5nbGVEZWcgJSAzNjApICsgMzYwKSAlIDM2MDtcblxuICBmb3IgKGxldCByID0gMDsgciA8IHJpbmdzLmxlbmd0aDsgcisrKSB7XG4gICAgZm9yIChsZXQgdyA9IDA7IHcgPCA4OyB3KyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0RGVnID0gdyAqIDQ1O1xuICAgICAgY29uc3QgZW5kRGVnID0gc3RhcnREZWcgKyA0NTtcbiAgICAgIGNvbnN0IG1pZERlZyA9IHN0YXJ0RGVnICsgMjIuNTtcbiAgICAgIGNvbnN0IG1pZEF1ID0gKHJpbmdzW3JdLmlubmVyQXUgKyByaW5nc1tyXS5vdXRlckF1KSAqIDAuNTtcblxuICAgICAgY29uc3QgaGFzUGxhbmV0TmluZSA9XG4gICAgICAgIHA5RGlzdEF1ID49IHJpbmdzW3JdLmlubmVyQXUgJiZcbiAgICAgICAgcDlEaXN0QXUgPCByaW5nc1tyXS5vdXRlckF1ICYmXG4gICAgICAgIG5vcm1QOSA+PSBzdGFydERlZyAmJlxuICAgICAgICBub3JtUDkgPCBlbmREZWc7XG5cbiAgICAgIGNvbnN0IGFuZ0VyciA9IGFuZ2xlRGlmZkRlZyhtaWREZWcsIG5vcm1QOSk7XG4gICAgICBjb25zdCBkaXN0RXJyID0gTWF0aC5hYnMobWlkQXUgLSBwOURpc3RBdSk7XG4gICAgICBjb25zdCBzaWduYWxTdHJlbmd0aCA9IGhhc1BsYW5ldE5pbmVcbiAgICAgICAgPyAxXG4gICAgICAgIDogTWF0aC5tYXgoMC4wNSwgTWF0aC5leHAoLShhbmdFcnIgKiBhbmdFcnIpIC8gKDIgKiA1MiAqIDUyKSkgKiBNYXRoLmV4cCgtKGRpc3RFcnIgKiBkaXN0RXJyKSAvICgyICogMTYwICogMTYwKSkpO1xuXG4gICAgICBzZWN0b3JzLnB1c2goe1xuICAgICAgICBpZDogYFMke3IgKyAxfS0ke3cgKyAxfWAsXG4gICAgICAgIHJpbmdJbmRleDogcixcbiAgICAgICAgd2VkZ2VJbmRleDogdyxcbiAgICAgICAgaW5uZXJBdTogcmluZ3Nbcl0uaW5uZXJBdSxcbiAgICAgICAgb3V0ZXJBdTogcmluZ3Nbcl0ub3V0ZXJBdSxcbiAgICAgICAgc3RhcnREZWcsXG4gICAgICAgIGVuZERlZyxcbiAgICAgICAgc2Nhbm5lZDogZmFsc2UsXG4gICAgICAgIHNjYW5BbmltOiAwLFxuICAgICAgICBzaWduYWxTdHJlbmd0aCxcbiAgICAgICAgaGFzUGxhbmV0TmluZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gc2VjdG9ycztcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdwaW5nJ1xuICB8ICdhbm9tYWx5J1xuICB8ICdmaWx0ZXInXG4gIHwgJ2dyYXZpdHknXG4gIHwgJ3NjYW4nXG4gIHwgJ21vZGFsJ1xuICB8ICd2aWN0b3J5JztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5QXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdwOV9kZXRlY3RpdmVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV9hbWJpZW50Lm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHBpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3JhZGFyX3Bpbmcud2F2JyxcbiAgICAgIGFub21hbHk6ICdhc3NldHMvYXVkaW8vc2Z4X2Fub21hbHlfZm91bmQud2F2JyxcbiAgICAgIGZpbHRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhdGljX2ZpbHRlci53YXYnLFxuICAgICAgZ3Jhdml0eTogJ2Fzc2V0cy9hdWRpby9zZnhfZ3Jhdml0eV9odW0ud2F2JyxcbiAgICAgIHNjYW46ICdhc3NldHMvYXVkaW8vc2Z4X3NlY3Rvcl9zY2FuLndhdicsXG4gICAgICBtb2RhbDogJ2Fzc2V0cy9hdWRpby9zZnhfbW9kYWwud2F2JyxcbiAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnNldE11dGVkKG11dGVkKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQWN0aXZlVG9vbCxcbiAgQ29uY2VwdENhcmQsXG4gIEV0bm9PcmJpdCxcbiAgRmxvYXRpbmdUYWcsXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR3Jhdml0eVdlbGxTdGF0ZSxcbiAgTWlzc2lvbklkLFxuICBSYWRhckJsaXAsXG4gIFJ1YmluU3VydmV5U3RhdGUsXG4gIFNhdmVEYXRhLFxuICBTa3lCaWFzU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIEVEVUNBVElPTkFMX0NPTkNFUFRTLFxuICBJREVBTF9QOV9BTkdMRV9ERUcsXG4gIElERUFMX1A5X0RJU1RfQVUsXG4gIElERUFMX1A5X01BU1MsXG4gIElOSVRJQUxfRVROT1MsXG4gIElOSVRJQUxfU1VSVkVZX0NPTkVTLFxuICBNQVhfUkFEQVJfQVUsXG59IGZyb20gJy4vY29uc3RhbnRzJztcbmltcG9ydCB7XG4gIGFuZ2xlRGlmZkRlZyxcbiAgY29tcHV0ZUdyYXZpdHlBbGlnbm1lbnQsXG4gIGNyZWF0ZVJ1YmluU2VjdG9ycyxcbiAgZGVnVG9SYWQsXG4gIGdlbmVyYXRlQmlhc1NpbXVsYXRpb25Qb2ludHMsXG4gIGdldE9yYml0UG9pbnRBdSxcbiAgcmFkVG9EZWcsXG4gIHVwZGF0ZUV0bm9TaGVwaGVyZGluZyxcbn0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IE9ic2VydmF0b3J5QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBFbmdpbmVFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGNvbmNlcHRNb2RhbDogKGNhcmQ6IENvbmNlcHRDYXJkIHwgbnVsbCkgPT4gdm9pZDtcbiAgdG9hc3Q6IChtc2c6IHN0cmluZywgdG9uZTogJ2N5YW4nIHwgJ2FtYmVyJyB8ICd2aW9sZXQnIHwgJ2dyZWVuJykgPT4gdm9pZDtcbiAgbWlzc2lvbkNvbXBsZXRlOiAobWlzc2lvbjogTWlzc2lvbklkKSA9PiB2b2lkO1xuICB2aWN0b3J5OiAoc3VtbWFyeTogeyBzY29yZTogbnVtYmVyOyBzY2Fuc1VzZWQ6IG51bWJlcjsgcmFuazogc3RyaW5nIH0pID0+IHZvaWQ7XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgbWlzc2lvbnNDb21wbGV0ZWQ6IDAsXG4gIGJlc3RSYW5rOiAnQ2FkZXQnLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgY2xhc3MgUmFkYXJFbmdpbmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8RW5naW5lRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgbW9kZTogR2FtZU1vZGUgPSAnZ3VpZGVkJztcbiAgcHVibGljIG1pc3Npb246IE1pc3Npb25JZCA9IDE7XG4gIHB1YmxpYyBhY3RpdmVUb29sOiBBY3RpdmVUb29sID0gJ3NjYW4nO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGhpZ2hTY29yZSA9IDA7XG4gIHB1YmxpYyBiZXN0UmFuayA9ICdDYWRldCc7XG4gIHB1YmxpYyBmaWx0ZXJlZE5vaXNlQ291bnQgPSAwO1xuICBwdWJsaWMgdGltZSA9IDA7XG4gIHB1YmxpYyBzd2VlcEFuZ2xlUmFkID0gMDtcblxuICBwdWJsaWMgZXRub3M6IEV0bm9PcmJpdFtdID0gW107XG4gIHB1YmxpYyBibGlwczogUmFkYXJCbGlwW10gPSBbXTtcbiAgcHVibGljIGZsb2F0aW5nVGFnczogRmxvYXRpbmdUYWdbXSA9IFtdO1xuICBwdWJsaWMgZ3Jhdml0eVdlbGw6IEdyYXZpdHlXZWxsU3RhdGU7XG4gIHB1YmxpYyBza3lCaWFzOiBTa3lCaWFzU3RhdGU7XG4gIHB1YmxpYyBydWJpbjogUnViaW5TdXJ2ZXlTdGF0ZTtcblxuICBwdWJsaWMgYWN0aXZlTW9kYWxDb25jZXB0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHB1YmxpYyBob3ZlcmVkQXU6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZHJhZ2dpbmdHcmF2aXR5ID0gZmFsc2U7XG4gIHB1YmxpYyBzYW5kYm94QmxpcHNFbmFibGVkID0gdHJ1ZTtcblxuICBwdWJsaWMgYXVkaW86IE9ic2VydmF0b3J5QXVkaW87XG4gIHByaXZhdGUgYmxpcFNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICAgIHRoaXMuZ3Jhdml0eVdlbGwgPSB0aGlzLm1ha2VJbml0aWFsR3Jhdml0eVdlbGwoKTtcbiAgICB0aGlzLnNreUJpYXMgPSB0aGlzLm1ha2VJbml0aWFsU2t5QmlhcygpO1xuICAgIHRoaXMucnViaW4gPSB0aGlzLm1ha2VJbml0aWFsUnViaW4oKTtcbiAgICB0aGlzLnJlc2V0V29ybGRPYmplY3RzKGZhbHNlKTtcbiAgfVxuXG4gIGFzeW5jIGluaXRTdG9yYWdlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3A5X3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi4ocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnID8gcmF3IDoge30pLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoU2NvcmUpID8gcmF3LmhpZ2hTY29yZSA6IDAsXG4gICAgICBtaXNzaW9uc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdz8ubWlzc2lvbnNDb21wbGV0ZWQpID8gcmF3Lm1pc3Npb25zQ29tcGxldGVkIDogMCxcbiAgICAgIGJlc3RSYW5rOiB0eXBlb2YgcmF3Py5iZXN0UmFuayA9PT0gJ3N0cmluZycgPyByYXcuYmVzdFJhbmsgOiAnQ2FkZXQnLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Py5tdXRlZCksXG4gICAgfTtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlO1xuICAgIHRoaXMuYmVzdFJhbmsgPSB0aGlzLnNhdmVEYXRhLmJlc3RSYW5rO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQodGhpcy5zYXZlRGF0YS5tdXRlZCk7XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgcDlfc2F2ZV92MToge1xuICAgICAgICAuLi50aGlzLnNhdmVEYXRhLFxuICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgYmVzdFJhbms6IHRoaXMuYmVzdFJhbmssXG4gICAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIH0sXG4gICAgfSkpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5oaWdoU2NvcmU7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0UmFuayA9IHRoaXMuYmVzdFJhbms7XG4gICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdwOV9zYXZlX3YxJywgdGhpcy5zYXZlRGF0YSk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VJbml0aWFsR3Jhdml0eVdlbGwoKTogR3Jhdml0eVdlbGxTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGVuYWJsZWQ6IGZhbHNlLFxuICAgICAgZGlzdGFuY2VBdTogNDEwLFxuICAgICAgYW5nbGVEZWc6IDExMCxcbiAgICAgIG1hc3NFYXJ0aHM6IDUuNSxcbiAgICAgIGFsaWdubWVudFNjb3JlOiAxOCxcbiAgICAgIGxvY2tlZEluOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlSW5pdGlhbFNreUJpYXMoKTogU2t5Qmlhc1N0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgb3ZlcmxheVZpc2libGU6IGZhbHNlLFxuICAgICAgc2ltdWxhdGlvblJ1bjogZmFsc2UsXG4gICAgICBzaW11bGF0ZWRQb2ludHM6IFtdLFxuICAgICAgY29uZXM6IElOSVRJQUxfU1VSVkVZX0NPTkVTLm1hcCgoYykgPT4gKHsgLi4uYywgYXVkaXRlZDogZmFsc2UgfSkpLFxuICAgICAgYmlhc0V4cGxhaW5lZFBjdDogMjYsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUluaXRpYWxSdWJpbigpOiBSdWJpblN1cnZleVN0YXRlIHtcbiAgICAvLyBIaWRkZW4gUGxhbmV0IE5pbmUgcGxhY2VkIG5lYXIgdGhlIHBoeXNpY3MtcHJlZGljdGVkIGFudGktYWxpZ25lZCB6b25lXG4gICAgY29uc3QgYW5nbGVEZWcgPSBJREVBTF9QOV9BTkdMRV9ERUcgLSA4ICsgKCh0aGlzLm5leHRJZCAqIDcpICUgMTYpO1xuICAgIGNvbnN0IGRpc3QgPSBJREVBTF9QOV9ESVNUX0FVIC0gMjAgKyAoKHRoaXMubmV4dElkICogMTMpICUgNDApO1xuICAgIGNvbnN0IHJhZCA9IGRlZ1RvUmFkKGFuZ2xlRGVnKTtcbiAgICByZXR1cm4ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIGJ1ZGdldFJlbWFpbmluZzogNixcbiAgICAgIG1heEJ1ZGdldDogNixcbiAgICAgIHNlY3RvcnM6IGNyZWF0ZVJ1YmluU2VjdG9ycyhkaXN0LCBhbmdsZURlZyksXG4gICAgICBwbGFuZXROaW5lRm91bmQ6IGZhbHNlLFxuICAgICAgcGxhbmV0TmluZUF1OiB7XG4gICAgICAgIHg6IE1hdGguY29zKHJhZCkgKiBkaXN0LFxuICAgICAgICB5OiBNYXRoLnNpbihyYWQpICogZGlzdCxcbiAgICAgICAgZGlzdCxcbiAgICAgICAgYW5nbGVEZWc6ICgoYW5nbGVEZWcgJSAzNjApICsgMzYwKSAlIDM2MCxcbiAgICAgIH0sXG4gICAgICBsYXN0U2Nhbk1lc3NhZ2U6ICdTZWxlY3QgYSBnbG93aW5nIG91dGVyLXN5c3RlbSBzZWN0b3IgdG8gYmVnaW4gVmVyYSBSdWJpbiBza3kgc3dlZXAuJyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFdvcmxkT2JqZWN0cyhtYXBBbGw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmV0bm9zID0gSU5JVElBTF9FVE5PUy5tYXAoKGUpID0+ICh7XG4gICAgICAuLi5lLFxuICAgICAgY3VycmVudFBlcmloZWxpb25SYWQ6IGUuYmFzZVBlcmloZWxpb25SYWQsXG4gICAgICBtYXBwZWQ6IG1hcEFsbCxcbiAgICAgIG1hcFByb2dyZXNzOiBtYXBBbGwgPyAxIDogMCxcbiAgICB9KSk7XG4gICAgdGhpcy5ibGlwcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdUYWdzID0gW107XG4gICAgdGhpcy5ncmF2aXR5V2VsbCA9IHRoaXMubWFrZUluaXRpYWxHcmF2aXR5V2VsbCgpO1xuICAgIHRoaXMuc2t5QmlhcyA9IHRoaXMubWFrZUluaXRpYWxTa3lCaWFzKCk7XG4gICAgdGhpcy5ydWJpbiA9IHRoaXMubWFrZUluaXRpYWxSdWJpbigpO1xuICAgIHRoaXMuZmlsdGVyZWROb2lzZUNvdW50ID0gMDtcbiAgICB0aGlzLmJsaXBTcGF3blRpbWVyID0gMC4yO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R3VpZGVkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tb2RlID0gJ2d1aWRlZCc7XG4gICAgdGhpcy5taXNzaW9uID0gMTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnc2Nhbic7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMucmVzZXRXb3JsZE9iamVjdHMoZmFsc2UpO1xuICAgIC8vIFNwYXduIGluaXRpYWwgYmxpcHMgaW1tZWRpYXRlbHkgc28gdGhlIHJhZGFyIGlzIGFsaXZlIHJpZ2h0IGF3YXlcbiAgICB0aGlzLnNwYXduSW5pdGlhbE1pc3Npb24xQmxpcHMoKTtcbiAgICB0aGlzLnNob3dDb25jZXB0KCdhdV9ldG5vJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNhbmRib3goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1vZGUgPSAnc2FuZGJveCc7XG4gICAgdGhpcy5taXNzaW9uID0gMTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZ3Jhdml0eSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlc2V0V29ybGRPYmplY3RzKHRydWUpO1xuICAgIHRoaXMuZ3Jhdml0eVdlbGwuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5ncmF2aXR5V2VsbC5hbGlnbm1lbnRTY29yZSA9IGNvbXB1dGVHcmF2aXR5QWxpZ25tZW50KHRoaXMuZ3Jhdml0eVdlbGwpO1xuICAgIHRoaXMucnViaW4uYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVNb2RhbENvbmNlcHRJZCA9IG51bGw7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0TW9kYWwnLCBudWxsKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1NhbmRib3ggVHJhaW5pbmcgR3JpZCByZWFkeSEgRXhwZXJpbWVudCBmcmVlbHkgd2l0aCBldmVyeSB0b29sLicsICdjeWFuJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXR1cm5Ub1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5hY3RpdmVNb2RhbENvbmNlcHRJZCA9IG51bGw7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0TW9kYWwnLCBudWxsKTtcbiAgICB0aGlzLnJlc2V0V29ybGRPYmplY3RzKHRydWUpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VG9vbCh0b29sOiBBY3RpdmVUb29sKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2d1aWRlZCcgJiYgIXRoaXMuaXNUb29sVW5sb2NrZWQodG9vbCkpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ29tcGxldGUgdGhlIGN1cnJlbnQgaW52ZXN0aWdhdGlvbiBwaGFzZSB0byB1bmxvY2sgdGhpcyB0b29sIScsICdhbWJlcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcblxuICAgIGlmICh0b29sID09PSAnZ3Jhdml0eScpIHtcbiAgICAgIHRoaXMuZ3Jhdml0eVdlbGwuZW5hYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLmFsaWdubWVudFNjb3JlID0gY29tcHV0ZUdyYXZpdHlBbGlnbm1lbnQodGhpcy5ncmF2aXR5V2VsbCk7XG4gICAgfVxuICAgIGlmICh0b29sID09PSAnYmlhcycpIHtcbiAgICAgIHRoaXMuc2t5Qmlhcy5vdmVybGF5VmlzaWJsZSA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0b29sID09PSAncnViaW4nKSB7XG4gICAgICB0aGlzLnJ1YmluLmFjdGl2ZSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNUb29sVW5sb2NrZWQodG9vbDogQWN0aXZlVG9vbCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzYW5kYm94JykgcmV0dXJuIHRydWU7XG4gICAgaWYgKHRvb2wgPT09ICdzY2FuJykgcmV0dXJuIHRydWU7XG4gICAgaWYgKHRvb2wgPT09ICdncmF2aXR5JykgcmV0dXJuIHRoaXMubWlzc2lvbiA+PSAyO1xuICAgIGlmICh0b29sID09PSAnYmlhcycpIHJldHVybiB0aGlzLm1pc3Npb24gPj0gMztcbiAgICBpZiAodG9vbCA9PT0gJ3J1YmluJykgcmV0dXJuIHRoaXMubWlzc2lvbiA+PSA0O1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdChjb25jZXB0SWQ6IHN0cmluZywgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gRURVQ0FUSU9OQUxfQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsQ29uY2VwdElkID0gY29uY2VwdElkO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbW9kYWwnKTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHRNb2RhbCcsIGNhcmQpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc01vZGFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVNb2RhbENvbmNlcHRJZCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlTW9kYWxDb25jZXB0SWQgPSBudWxsO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHRNb2RhbCcsIG51bGwpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5pdGlhbE1pc3Npb24xQmxpcHMoKTogdm9pZCB7XG4gICAgLy8gR3VhcmFudGVlIDIgcmVhbCBFVE5PIGJsaXBzICsgMiBub2lzZS9hc3Rlcm9pZCBibGlwcyBpbW1lZGlhdGVseSB2aXNpYmxlXG4gICAgdGhpcy5zcGF3bkV0bm9CbGlwKCk7XG4gICAgdGhpcy5zcGF3bkV0bm9CbGlwKCk7XG4gICAgdGhpcy5zcGF3bk5vaXNlQmxpcCgnYXN0ZXJvaWQnKTtcbiAgICB0aGlzLnNwYXduTm9pc2VCbGlwKCdzdGF0aWMnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FdG5vQmxpcCgpOiB2b2lkIHtcbiAgICBjb25zdCB1bm1hcHBlZCA9IHRoaXMuZXRub3MuZmlsdGVyKFxuICAgICAgKGUpID0+ICFlLm1hcHBlZCAmJiAhdGhpcy5ibGlwcy5zb21lKChiKSA9PiAhYi5yZXNvbHZlZCAmJiBiLmV0bm9JZCA9PT0gZS5pZCksXG4gICAgKTtcbiAgICBpZiAodW5tYXBwZWQubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgdGFyZ2V0ID0gdW5tYXBwZWRbMF07XG4gICAgY29uc3QgcHQgPSBnZXRPcmJpdFBvaW50QXUoXG4gICAgICB0YXJnZXQuc2VtaU1ham9yQXUsXG4gICAgICB0YXJnZXQuZWNjZW50cmljaXR5LFxuICAgICAgdGFyZ2V0LmN1cnJlbnRQZXJpaGVsaW9uUmFkLFxuICAgICAgdGFyZ2V0Lm1lYW5Bbm9tYWx5UmFkLFxuICAgICk7XG4gICAgLy8gS2VlcCB3aXRoaW4gdmlzaWJsZSByYWRhciBib3VuZHNcbiAgICBjb25zdCByID0gTWF0aC5oeXBvdChwdC54LCBwdC55KTtcbiAgICBjb25zdCBzY2FsZSA9IHIgPiA1NDAgPyA1MjAgLyByIDogciA8IDE1MCA/IDE4NSAvIE1hdGgubWF4KDEsIHIpIDogMTtcbiAgICB0aGlzLmJsaXBzLnB1c2goe1xuICAgICAgaWQ6IGBibGlwXyR7dGhpcy5uZXh0SWQrK31gLFxuICAgICAga2luZDogJ2V0bm8nLFxuICAgICAgeEF1OiBwdC54ICogc2NhbGUsXG4gICAgICB5QXU6IHB0LnkgKiBzY2FsZSxcbiAgICAgIHZ4QXU6IC1wdC55ICogMC4wMTIsXG4gICAgICB2eUF1OiBwdC54ICogMC4wMTIsXG4gICAgICBldG5vSWQ6IHRhcmdldC5pZCxcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMjgsXG4gICAgICByZXNvbHZlZDogZmFsc2UsXG4gICAgICBwdWxzZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTm9pc2VCbGlwKGtpbmQ6ICdhc3Rlcm9pZCcgfCAnc3RhdGljJyk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZU5vaXNlID0gdGhpcy5ibGlwcy5maWx0ZXIoKGIpID0+ICFiLnJlc29sdmVkICYmIGIua2luZCAhPT0gJ2V0bm8nKS5sZW5ndGg7XG4gICAgaWYgKGFjdGl2ZU5vaXNlID49IDUpIHJldHVybjtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBkaXN0ID0ga2luZCA9PT0gJ2FzdGVyb2lkJyA/IDExMCArIE1hdGgucmFuZG9tKCkgKiAyNjAgOiAxODAgKyBNYXRoLnJhbmRvbSgpICogMzkwO1xuICAgIGNvbnN0IHNwZWVkID0ga2luZCA9PT0gJ2FzdGVyb2lkJyA/IDQyICsgTWF0aC5yYW5kb20oKSAqIDI4IDogMDtcbiAgICBjb25zdCB0YW5nZW50ID0gYW5nbGUgKyBNYXRoLlBJICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC43O1xuICAgIHRoaXMuYmxpcHMucHVzaCh7XG4gICAgICBpZDogYGJsaXBfJHt0aGlzLm5leHRJZCsrfWAsXG4gICAgICBraW5kLFxuICAgICAgeEF1OiBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgeUF1OiBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgdnhBdTogTWF0aC5jb3ModGFuZ2VudCkgKiBzcGVlZCxcbiAgICAgIHZ5QXU6IE1hdGguc2luKHRhbmdlbnQpICogc3BlZWQsXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2U6IGtpbmQgPT09ICdhc3Rlcm9pZCcgPyAxMiA6IDEwLFxuICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFkZEZsb2F0aW5nVGFnKHhBdTogbnVtYmVyLCB5QXU6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mbG9hdGluZ1RhZ3MucHVzaCh7XG4gICAgICBpZDogYHRhZ18ke3RoaXMubmV4dElkKyt9YCxcbiAgICAgIHhBdSxcbiAgICAgIHlBdSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMS45LFxuICAgIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIEhhbmRsZXMgYSBjbGljay90YXAgb24gdGhlIDJEIHJhZGFyIGNoYXJ0IGluIEFVIGNvb3JkaW5hdGVzLlxuICAgKi9cbiAgcHVibGljIGhhbmRsZVJhZGFyVGFwKHhBdTogbnVtYmVyLCB5QXU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWxDb25jZXB0SWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyAxLiBDaGVjayBhY3RpdmUgcmFkYXIgYmxpcHMgZmlyc3Qgd2hlbiBpbiBTY2FuIG1vZGUgKG9yIFNhbmRib3ggd2l0aCBibGlwcylcbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnc2NhbicgfHwgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnICYmIHRoaXMuc2FuZGJveEJsaXBzRW5hYmxlZCkpIHtcbiAgICAgIGxldCBiZXN0QmxpcDogUmFkYXJCbGlwIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdERpc3QgPSA1NjsgLy8gR2VuZXJvdXMgdGFwIHRvbGVyYW5jZSBpbiBBVSAofjM2LTQ4cHgpXG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ibGlwcykge1xuICAgICAgICBpZiAoYi5yZXNvbHZlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGIueEF1IC0geEF1LCBiLnlBdSAtIHlBdSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdEJsaXAgPSBiO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoYmVzdEJsaXApIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlQmxpcChiZXN0QmxpcCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBHcmF2aXR5IFdlbGwgcGxhY2VtZW50IG9uIHRhcC9jbGlja1xuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdncmF2aXR5Jykge1xuICAgICAgdGhpcy5zZXRHcmF2aXR5V2VsbEZyb21Qb2ludCh4QXUsIHlBdSwgdHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMy4gU2t5LUJpYXMgQXVkaXQgY29uZSBpbnNwZWN0aW9uXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2JpYXMnKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4QXUsIHlBdSk7XG4gICAgICBjb25zdCBhbmcgPSByYWRUb0RlZyhNYXRoLmF0YW4yKHlBdSwgeEF1KSk7XG4gICAgICBjb25zdCBjb25lID0gdGhpcy5za3lCaWFzLmNvbmVzLmZpbmQoXG4gICAgICAgIChjKSA9PiBhbmdsZURpZmZEZWcoYW5nLCBjLmNlbnRlckRlZykgPD0gYy5oYWxmV2lkdGhEZWcgJiYgZGlzdCA8PSBjLm1heEF1ICsgMzUgJiYgZGlzdCA+PSA1NSxcbiAgICAgICk7XG4gICAgICBpZiAoY29uZSkge1xuICAgICAgICBjb25zdCB3YXNBdWRpdGVkID0gY29uZS5hdWRpdGVkO1xuICAgICAgICBjb25lLmF1ZGl0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BpbmcnKTtcbiAgICAgICAgaWYgKCF3YXNBdWRpdGVkKSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICAgICAgICB0aGlzLmFkZEZsb2F0aW5nVGFnKHhBdSwgeUF1LCAnQ09ORSBBVURJVEVEICs3NScsICcjZmJiZjI0Jyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke2NvbmUubmFtZX06ICR7Y29uZS5zdW1tYXJ5fWAsICdhbWJlcicpO1xuICAgICAgICB0aGlzLmNoZWNrTWlzc2lvblByb2dyZXNzKCk7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNC4gVmVyYSBSdWJpbiBPYnNlcnZhdG9yeSBzZWN0b3Igc2NhblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdydWJpbicpIHtcbiAgICAgIHRoaXMuc2NhblNlY3RvckF0KHhBdSwgeUF1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVCbGlwKGJsaXA6IFJhZGFyQmxpcCk6IHZvaWQge1xuICAgIGJsaXAucmVzb2x2ZWQgPSB0cnVlO1xuICAgIGlmIChibGlwLmtpbmQgPT09ICdldG5vJyAmJiBibGlwLmV0bm9JZCkge1xuICAgICAgY29uc3QgZXRubyA9IHRoaXMuZXRub3MuZmluZCgoZSkgPT4gZS5pZCA9PT0gYmxpcC5ldG5vSWQpO1xuICAgICAgaWYgKGV0bm8gJiYgIWV0bm8ubWFwcGVkKSB7XG4gICAgICAgIGV0bm8ubWFwcGVkID0gdHJ1ZTtcbiAgICAgICAgZXRuby5tYXBQcm9ncmVzcyA9IDAuMDI7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Fub21hbHknKTtcbiAgICAgICAgdGhpcy5hZGRGbG9hdGluZ1RhZyhibGlwLnhBdSwgYmxpcC55QXUsIGAke2V0bm8ubmFtZX0gTUFQUEVEISArMTIwYCwgJyMzOGYyZmYnKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBPcmJpdCBNYXBwZWQ6ICR7ZXRuby5uYW1lfSBcdTIwMTQgJHtldG5vLmZhY3R9YCwgJ2N5YW4nKTtcbiAgICAgICAgdGhpcy5jaGVja01pc3Npb25Qcm9ncmVzcygpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYmxpcC5raW5kID09PSAnYXN0ZXJvaWQnKSB7XG4gICAgICB0aGlzLmZpbHRlcmVkTm9pc2VDb3VudCsrO1xuICAgICAgdGhpcy5zY29yZSArPSAzMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmlsdGVyJyk7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGFnKGJsaXAueEF1LCBibGlwLnlBdSwgJ0FTVEVST0lEIEZJTFRFUkVEICszMCcsICcjZmJiZjI0Jyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0JhY2tncm91bmQgaW5uZXItc3lzdGVtIGFzdGVyb2lkIGZpbHRlcmVkIG91dCBvZiBFVE5PIGRhdGFzZXQuJywgJ2FtYmVyJyk7XG4gICAgICB0aGlzLmNoZWNrTWlzc2lvblByb2dyZXNzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmlsdGVyZWROb2lzZUNvdW50Kys7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdmaWx0ZXInKTtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUYWcoYmxpcC54QXUsIGJsaXAueUF1LCAnU1RBVElDIENMRUFSRUQgKzI1JywgJyNjMDg0ZmMnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU2Vuc29yIHN0YXRpYyBnbGl0Y2ggZmlsdGVyZWQhIEtlZXAgc2Nhbm5pbmcgZm9yIHN0ZWFkeSBjeWFuIEVUTk9zLicsICd2aW9sZXQnKTtcbiAgICAgIHRoaXMuY2hlY2tNaXNzaW9uUHJvZ3Jlc3MoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRHcmF2aXR5V2VsbEZyb21Qb2ludCh4QXU6IG51bWJlciwgeUF1OiBudW1iZXIsIHBsYXlTZnggPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLm1heCgzNTAsIE1hdGgubWluKDY0MCwgTWF0aC5oeXBvdCh4QXUsIHlBdSkpKTtcbiAgICBjb25zdCBhbmcgPSByYWRUb0RlZyhNYXRoLmF0YW4yKHlBdSwgeEF1KSk7XG4gICAgdGhpcy5ncmF2aXR5V2VsbC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLmdyYXZpdHlXZWxsLmRpc3RhbmNlQXUgPSBNYXRoLnJvdW5kKGRpc3QpO1xuICAgIHRoaXMuZ3Jhdml0eVdlbGwuYW5nbGVEZWcgPSBNYXRoLnJvdW5kKGFuZyk7XG4gICAgdGhpcy5ncmF2aXR5V2VsbC5hbGlnbm1lbnRTY29yZSA9IGNvbXB1dGVHcmF2aXR5QWxpZ25tZW50KHRoaXMuZ3Jhdml0eVdlbGwpO1xuICAgIGlmIChwbGF5U2Z4KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dyYXZpdHknLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVHcmF2aXR5UGFyYW1zKHBhcmFtczogeyBkaXN0YW5jZUF1PzogbnVtYmVyOyBhbmdsZURlZz86IG51bWJlcjsgbWFzc0VhcnRocz86IG51bWJlcjsgZW5hYmxlZD86IGJvb2xlYW4gfSk6IHZvaWQge1xuICAgIGlmIChwYXJhbXMuZW5hYmxlZCAhPT0gdW5kZWZpbmVkKSB0aGlzLmdyYXZpdHlXZWxsLmVuYWJsZWQgPSBwYXJhbXMuZW5hYmxlZDtcbiAgICBpZiAocGFyYW1zLmRpc3RhbmNlQXUgIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5ncmF2aXR5V2VsbC5kaXN0YW5jZUF1ID0gTWF0aC5tYXgoMzUwLCBNYXRoLm1pbig2NTAsIHBhcmFtcy5kaXN0YW5jZUF1KSk7XG4gICAgfVxuICAgIGlmIChwYXJhbXMuYW5nbGVEZWcgIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5ncmF2aXR5V2VsbC5hbmdsZURlZyA9ICgocGFyYW1zLmFuZ2xlRGVnICUgMzYwKSArIDM2MCkgJSAzNjA7XG4gICAgfVxuICAgIGlmIChwYXJhbXMubWFzc0VhcnRocyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLm1hc3NFYXJ0aHMgPSBNYXRoLm1heCg1LCBNYXRoLm1pbigxMCwgcGFyYW1zLm1hc3NFYXJ0aHMpKTtcbiAgICB9XG4gICAgdGhpcy5ncmF2aXR5V2VsbC5hbGlnbm1lbnRTY29yZSA9IGNvbXB1dGVHcmF2aXR5QWxpZ25tZW50KHRoaXMuZ3Jhdml0eVdlbGwpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbG9ja0luR3Jhdml0eUh5cG90aGVzaXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ3Jhdml0eVdlbGwuYWxpZ25tZW50U2NvcmUgPCA4NSAmJiB0aGlzLm1vZGUgPT09ICdndWlkZWQnKSB7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGBBbGlnbm1lbnQgaXMgJHt0aGlzLmdyYXZpdHlXZWxsLmFsaWdubWVudFNjb3JlfSUuIFBsYWNlIFBsYW5ldCBOaW5lIG9wcG9zaXRlIHRoZSBjbHVzdGVyICh+MjE1XHUwMEIwLCA0NTBcdTIwMTM1NDAgQVUpIHRvIHJlYWNoIDg1JSshYCxcbiAgICAgICAgJ2FtYmVyJyxcbiAgICAgICk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZpbHRlcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmdyYXZpdHlXZWxsLmxvY2tlZEluID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Fub21hbHknKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0dyYXZpdHkgV2VsbCBtb2RlbCBsb2NrZWQgaW4hIE5vdyBsZXRcdTIwMTlzIGF1ZGl0IFRlbGVzY29wZSBTa3kgQmlhcy4nLCAnZ3JlZW4nKTtcbiAgICB0aGlzLmNoZWNrTWlzc2lvblByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTa3lCaWFzT3ZlcmxheSh2aXNpYmxlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2t5Qmlhcy5vdmVybGF5VmlzaWJsZSA9IHZpc2libGUgPz8gIXRoaXMuc2t5Qmlhcy5vdmVybGF5VmlzaWJsZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBydW5Ta3lCaWFzU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNreUJpYXMub3ZlcmxheVZpc2libGUgPSB0cnVlO1xuICAgIHRoaXMuc2t5Qmlhcy5zaW11bGF0aW9uUnVuID0gdHJ1ZTtcbiAgICB0aGlzLnNreUJpYXMuc2ltdWxhdGVkUG9pbnRzID0gZ2VuZXJhdGVCaWFzU2ltdWxhdGlvblBvaW50cyh0aGlzLnNreUJpYXMuY29uZXMpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2NhbicpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICAnQmlhcyBBdWRpdCBDb21wbGV0ZTogVGVsZXNjb3BlIGJsaW5kIHNwb3RzIGV4cGxhaW4gfjI2JSBvZiBjbHVzdGVyaW5nXHUyMDE0bm90IGVub3VnaCB0byBydWxlIG91dCBQbGFuZXQgTmluZSEnLFxuICAgICAgJ2FtYmVyJyxcbiAgICApO1xuICAgIHRoaXMuY2hlY2tNaXNzaW9uUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNjYW5TZWN0b3JBdCh4QXU6IG51bWJlciwgeUF1OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ydWJpbi5wbGFuZXROaW5lRm91bmQgJiYgdGhpcy5tb2RlID09PSAnZ3VpZGVkJykgcmV0dXJuO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHhBdSwgeUF1KTtcbiAgICBjb25zdCBhbmcgPSByYWRUb0RlZyhNYXRoLmF0YW4yKHlBdSwgeEF1KSk7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5ydWJpbi5zZWN0b3JzLmZpbmQoXG4gICAgICAocykgPT4gZGlzdCA+PSBzLmlubmVyQXUgJiYgZGlzdCA8IHMub3V0ZXJBdSAmJiBhbmcgPj0gcy5zdGFydERlZyAmJiBhbmcgPCBzLmVuZERlZyxcbiAgICApO1xuICAgIGlmICghc2VjdG9yKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0NsaWNrIGEgZ2xvd2luZyBvdXRlci1zeXN0ZW0gc2VjdG9yICgzNTBcdTIwMTM2NTAgQVUpIHRvIHJ1biBhIFJ1YmluIE9ic2VydmF0b3J5IHN3ZWVwLicsICdjeWFuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzZWN0b3Iuc2Nhbm5lZCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBTZWN0b3IgJHtzZWN0b3IuaWR9IHdhcyBhbHJlYWR5IHNjYW5uZWQuYCwgJ2FtYmVyJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdndWlkZWQnICYmIHRoaXMucnViaW4uYnVkZ2V0UmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnT3V0IG9mIHN1cnZleSBuaWdodHMhIENsaWNrIFwiUmVxdWVzdCBCb251cyBOaWdodHNcIiBpbiB0aGUgY29udHJvbCBwYW5lbC4nLCAnYW1iZXInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWN0b3Iuc2Nhbm5lZCA9IHRydWU7XG4gICAgc2VjdG9yLnNjYW5BbmltID0gMC4wMTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnZ3VpZGVkJykge1xuICAgICAgdGhpcy5ydWJpbi5idWRnZXRSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnJ1YmluLmJ1ZGdldFJlbWFpbmluZyAtIDEpO1xuICAgIH1cblxuICAgIGNvbnN0IG1pZERlZyA9IChzZWN0b3Iuc3RhcnREZWcgKyBzZWN0b3IuZW5kRGVnKSAqIDAuNTtcbiAgICBjb25zdCBtaWRBdSA9IChzZWN0b3IuaW5uZXJBdSArIHNlY3Rvci5vdXRlckF1KSAqIDAuNTtcbiAgICBjb25zdCBtaWRSYWQgPSBkZWdUb1JhZChtaWREZWcpO1xuICAgIGNvbnN0IHR4ID0gTWF0aC5jb3MobWlkUmFkKSAqIG1pZEF1O1xuICAgIGNvbnN0IHR5ID0gTWF0aC5zaW4obWlkUmFkKSAqIG1pZEF1O1xuXG4gICAgaWYgKHNlY3Rvci5oYXNQbGFuZXROaW5lKSB7XG4gICAgICB0aGlzLnJ1YmluLnBsYW5ldE5pbmVGb3VuZCA9IHRydWU7XG4gICAgICBjb25zdCBib251cyA9IHRoaXMucnViaW4uYnVkZ2V0UmVtYWluaW5nICogMTAwO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDAgKyBib251cztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndmljdG9yeScpO1xuICAgICAgdGhpcy5hZGRGbG9hdGluZ1RhZyh0aGlzLnJ1YmluLnBsYW5ldE5pbmVBdS54LCB0aGlzLnJ1YmluLnBsYW5ldE5pbmVBdS55LCAnUExBTkVUIE5JTkUgREVURUNURUQhJywgJyM3YmYxYTgnKTtcbiAgICAgIHRoaXMucnViaW4ubGFzdFNjYW5NZXNzYWdlID0gYERJUkVDVCBERVRFQ1RJT04gaW4gJHtzZWN0b3IuaWR9ISBNb3ZpbmcgaWN5IHN1cGVyLUVhcnRoIGNvbmZpcm1lZCBhdCAke01hdGgucm91bmQodGhpcy5ydWJpbi5wbGFuZXROaW5lQXUuZGlzdCl9IEFVIWA7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgdGhpcy5ydWJpbi5sYXN0U2Nhbk1lc3NhZ2UsICdncmVlbicpO1xuXG4gICAgICBpZiAodGhpcy5tb2RlID09PSAnZ3VpZGVkJykge1xuICAgICAgICBjb25zdCBzY2Fuc1VzZWQgPSB0aGlzLnJ1YmluLm1heEJ1ZGdldCAtIHRoaXMucnViaW4uYnVkZ2V0UmVtYWluaW5nO1xuICAgICAgICBjb25zdCByYW5rID1cbiAgICAgICAgICBzY2Fuc1VzZWQgPD0gMiA/ICdMZWFkIFBsYW5ldCBIdW50ZXInIDogc2NhbnNVc2VkIDw9IDQgPyAnU2VuaW9yIE9yYml0YWwgQW5hbHlzdCcgOiAnT3V0ZXItU3lzdGVtIERldGVjdGl2ZSc7XG4gICAgICAgIHRoaXMuYmVzdFJhbmsgPSByYW5rO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ29tcGxldGVkID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5taXNzaW9uc0NvbXBsZXRlZCwgNCk7XG4gICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmVtaXQoJ3ZpY3RvcnknLCB7IHNjb3JlOiB0aGlzLnNjb3JlLCBzY2Fuc1VzZWQsIHJhbmsgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2NhbicpO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzZWN0b3Iuc2lnbmFsU3RyZW5ndGggKiAxMDApO1xuICAgICAgY29uc3QgbGFiZWwgPVxuICAgICAgICBwY3QgPj0gNjUgPyAnSE9UIFNJR05BTCEnIDogcGN0ID49IDM1ID8gJ1dBUk0gU0lHTkFMJyA6ICdDT0xEIFNFQ1RPUic7XG4gICAgICBjb25zdCBjb2xvciA9IHBjdCA+PSA2NSA/ICcjZmJiZjI0JyA6IHBjdCA+PSAzNSA/ICcjMzhmMmZmJyA6ICcjOTRhM2I4JztcbiAgICAgIHRoaXMuc2NvcmUgKz0gcGN0ID49IDY1ID8gNTAgOiAyMDtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUYWcodHgsIHR5LCBgJHtsYWJlbH0gKCR7cGN0fSUpYCwgY29sb3IpO1xuICAgICAgdGhpcy5ydWJpbi5sYXN0U2Nhbk1lc3NhZ2UgPSBgJHtzZWN0b3IuaWR9OiAke2xhYmVsfSBcdTIwMTQgR3Jhdml0YXRpb25hbCByZXNpZHVhbCAke3BjdH0lLiAke1xuICAgICAgICBwY3QgPj0gNjUgPyAnWW91IGFyZSB2ZXJ5IGNsb3NlIScgOiAnVHJ5IHNjYW5uaW5nIG9wcG9zaXRlIHRoZSBFVE5PIGNsdXN0ZXIgKH4xODBcdTAwQjBcdTIwMTMyNTBcdTAwQjApLidcbiAgICAgIH1gO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHRoaXMucnViaW4ubGFzdFNjYW5NZXNzYWdlLCBwY3QgPj0gNjUgPyAnYW1iZXInIDogJ2N5YW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdyYW50Qm9udXNTdXJ2ZXlOaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5ydWJpbi5idWRnZXRSZW1haW5pbmcgKz0gMztcbiAgICB0aGlzLnJ1YmluLm1heEJ1ZGdldCArPSAzO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbW9kYWwnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1ZlcmEgUnViaW4gT2JzZXJ2YXRvcnkgZ3JhbnRlZCArMyBCb251cyBPYnNlcnZpbmcgTmlnaHRzIScsICdjeWFuJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVNhbmRib3hQcmVzZXQocHJlc2V0OiAnY2x1c3RlcicgfCAncmFuZG9tJyB8ICdzaGVwaGVyZCcgfCAncmVzZXQnKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIGlmIChwcmVzZXQgPT09ICdjbHVzdGVyJykge1xuICAgICAgdGhpcy5ldG5vcy5mb3JFYWNoKChlKSA9PiB7XG4gICAgICAgIGUubWFwcGVkID0gdHJ1ZTtcbiAgICAgICAgZS5tYXBQcm9ncmVzcyA9IDE7XG4gICAgICAgIGUuY3VycmVudFBlcmloZWxpb25SYWQgPSBlLmJhc2VQZXJpaGVsaW9uUmFkO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLmVuYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTG9hZGVkIHJlYWwgY2x1c3RlcmVkIEVUTk8gb3JiaXRzIChhbGlnbmVkIG5lYXIgfjM1XHUwMEIwKS4nLCAnY3lhbicpO1xuICAgIH0gZWxzZSBpZiAocHJlc2V0ID09PSAncmFuZG9tJykge1xuICAgICAgdGhpcy5ldG5vcy5mb3JFYWNoKChlLCBpZHgpID0+IHtcbiAgICAgICAgZS5tYXBwZWQgPSB0cnVlO1xuICAgICAgICBlLm1hcFByb2dyZXNzID0gMTtcbiAgICAgICAgZS5jdXJyZW50UGVyaWhlbGlvblJhZCA9IGRlZ1RvUmFkKGlkeCAqIDYwICsgMTUpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLmVuYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU2NhdHRlcmVkIEVUTk9zIGludG8gYSByYW5kb20gdW5jbHVzdGVyZWQgc2t5IGZvciBjb21wYXJpc29uLicsICd2aW9sZXQnKTtcbiAgICB9IGVsc2UgaWYgKHByZXNldCA9PT0gJ3NoZXBoZXJkJykge1xuICAgICAgdGhpcy5ldG5vcy5mb3JFYWNoKChlKSA9PiB7XG4gICAgICAgIGUubWFwcGVkID0gdHJ1ZTtcbiAgICAgICAgZS5tYXBQcm9ncmVzcyA9IDE7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZ3Jhdml0eVdlbGwuZW5hYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLmFuZ2xlRGVnID0gSURFQUxfUDlfQU5HTEVfREVHO1xuICAgICAgdGhpcy5ncmF2aXR5V2VsbC5kaXN0YW5jZUF1ID0gSURFQUxfUDlfRElTVF9BVTtcbiAgICAgIHRoaXMuZ3Jhdml0eVdlbGwubWFzc0VhcnRocyA9IDguNTtcbiAgICAgIHRoaXMuZ3Jhdml0eVdlbGwuYWxpZ25tZW50U2NvcmUgPSBjb21wdXRlR3Jhdml0eUFsaWdubWVudCh0aGlzLmdyYXZpdHlXZWxsKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQWN0aXZhdGVkIDguNSBNXHUyMjk1IFBsYW5ldCBOaW5lIHNoZXBoZXJkIGF0IDQ5MCBBVSwgMjE1XHUwMEIwIScsICdncmVlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlc2V0V29ybGRPYmplY3RzKGZhbHNlKTtcbiAgICAgIHRoaXMuc3Bhd25Jbml0aWFsTWlzc2lvbjFCbGlwcygpO1xuICAgICAgdGhpcy5hY3RpdmVUb29sID0gJ3NjYW4nO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdDbGVhcmVkIHJhZGFyIGNoYXJ0IFx1MjAxNCBzY2FuIGluY29taW5nIGJsaXBzIHRvIHJlbWFwIG9yYml0cy4nLCAnY3lhbicpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pc3Npb25Qcm9ncmVzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnZ3VpZGVkJykgcmV0dXJuO1xuICAgIGNvbnN0IG1hcHBlZENvdW50ID0gdGhpcy5ldG5vcy5maWx0ZXIoKGUpID0+IGUubWFwcGVkKS5sZW5ndGg7XG5cbiAgICBpZiAodGhpcy5taXNzaW9uID09PSAxICYmIG1hcHBlZENvdW50ID49IDQgJiYgdGhpcy5maWx0ZXJlZE5vaXNlQ291bnQgPj0gMikge1xuICAgICAgLy8gTWFwIHRoZSByZW1haW5pbmcgMiBFVE5PcyBhdXRvbWF0aWNhbGx5IHdpdGggYSBjb29sIHJldmVhbCBzbyB0aGUgZnVsbCBjbHVzdGVyIHNoaW5lc1xuICAgICAgdGhpcy5ldG5vcy5mb3JFYWNoKChlKSA9PiB7XG4gICAgICAgIGlmICghZS5tYXBwZWQpIHtcbiAgICAgICAgICBlLm1hcHBlZCA9IHRydWU7XG4gICAgICAgICAgZS5tYXBQcm9ncmVzcyA9IDAuMDU7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5taXNzaW9uID0gMjtcbiAgICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdncmF2aXR5JztcbiAgICAgIHRoaXMuZ3Jhdml0eVdlbGwuZW5hYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmdyYXZpdHlXZWxsLmFsaWdubWVudFNjb3JlID0gY29tcHV0ZUdyYXZpdHlBbGlnbm1lbnQodGhpcy5ncmF2aXR5V2VsbCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ29tcGxldGVkID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5taXNzaW9uc0NvbXBsZXRlZCwgMSk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLmVtaXQoJ21pc3Npb25Db21wbGV0ZScsIDEpO1xuICAgICAgdGhpcy5zaG93Q29uY2VwdCgnZ3Jhdml0eV93ZWxsJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubWlzc2lvbiA9PT0gMiAmJiB0aGlzLmdyYXZpdHlXZWxsLmxvY2tlZEluICYmIHRoaXMuZ3Jhdml0eVdlbGwuYWxpZ25tZW50U2NvcmUgPj0gODUpIHtcbiAgICAgIHRoaXMubWlzc2lvbiA9IDM7XG4gICAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnYmlhcyc7XG4gICAgICB0aGlzLnNreUJpYXMub3ZlcmxheVZpc2libGUgPSB0cnVlO1xuICAgICAgdGhpcy5zYXZlRGF0YS5taXNzaW9uc0NvbXBsZXRlZCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEubWlzc2lvbnNDb21wbGV0ZWQsIDIpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5lbWl0KCdtaXNzaW9uQ29tcGxldGUnLCAyKTtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHQoJ3NlbGVjdGlvbl9iaWFzJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYXVkaXRlZENvdW50ID0gdGhpcy5za3lCaWFzLmNvbmVzLmZpbHRlcigoYykgPT4gYy5hdWRpdGVkKS5sZW5ndGg7XG4gICAgaWYgKHRoaXMubWlzc2lvbiA9PT0gMyAmJiBhdWRpdGVkQ291bnQgPj0gMiAmJiB0aGlzLnNreUJpYXMuc2ltdWxhdGlvblJ1bikge1xuICAgICAgdGhpcy5taXNzaW9uID0gNDtcbiAgICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdydWJpbic7XG4gICAgICB0aGlzLnJ1YmluLmFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnNreUJpYXMub3ZlcmxheVZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2F2ZURhdGEubWlzc2lvbnNDb21wbGV0ZWQgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ29tcGxldGVkLCAzKTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIHRoaXMuZW1pdCgnbWlzc2lvbkNvbXBsZXRlJywgMyk7XG4gICAgICB0aGlzLnNob3dDb25jZXB0KCdydWJpbl9zd2VlcCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuc3dlZXBBbmdsZVJhZCA9ICh0aGlzLnN3ZWVwQW5nbGVSYWQgKyBjbGFtcGVkRHQgKiAwLjY1KSAlIChNYXRoLlBJICogMik7XG5cbiAgICAvLyBVcGRhdGUgRVROTyBvcmJpdHMgJiBncmF2aXR5IHNoZXBoZXJkaW5nXG4gICAgdXBkYXRlRXRub1NoZXBoZXJkaW5nKHRoaXMuZXRub3MsIHRoaXMuZ3Jhdml0eVdlbGwsIGNsYW1wZWREdCk7XG5cbiAgICAvLyBVcGRhdGUgVmVyYSBSdWJpbiBzY2FuIGFuaW1hdGlvbnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5ydWJpbi5zZWN0b3JzKSB7XG4gICAgICBpZiAocy5zY2FubmVkICYmIHMuc2NhbkFuaW0gPCAxKSB7XG4gICAgICAgIHMuc2NhbkFuaW0gPSBNYXRoLm1pbigxLCBzLnNjYW5BbmltICsgY2xhbXBlZER0ICogMi4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgdGFnc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGFncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5mbG9hdGluZ1RhZ3NbaV0uYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIHRoaXMuZmxvYXRpbmdUYWdzW2ldLnlBdSAtPSBjbGFtcGVkRHQgKiAxODtcbiAgICAgIGlmICh0aGlzLmZsb2F0aW5nVGFnc1tpXS5hZ2UgPj0gdGhpcy5mbG9hdGluZ1RhZ3NbaV0ubWF4QWdlKSB7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUYWdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgJiBzcGF3biByYWRhciBibGlwcyB3aGVuIHBsYXlpbmcgaW4gU2NhbiBtb2RlIChvciBTYW5kYm94IHdpdGggYmxpcHMgb24pXG4gICAgY29uc3Qgc2hvdWxkU3Bhd25CbGlwcyA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5hY3RpdmVNb2RhbENvbmNlcHRJZCAmJlxuICAgICAgKCh0aGlzLm1vZGUgPT09ICdndWlkZWQnICYmIHRoaXMubWlzc2lvbiA9PT0gMSkgfHxcbiAgICAgICAgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnICYmIHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3NjYW4nICYmIHRoaXMuc2FuZGJveEJsaXBzRW5hYmxlZCkpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmxpcHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJsaXBzW2ldO1xuICAgICAgYi5hZ2UgKz0gY2xhbXBlZER0O1xuICAgICAgYi54QXUgKz0gYi52eEF1ICogY2xhbXBlZER0O1xuICAgICAgYi55QXUgKz0gYi52eUF1ICogY2xhbXBlZER0O1xuICAgICAgYi5wdWxzZVBoYXNlICs9IGNsYW1wZWREdCAqIDQuNTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGIueEF1LCBiLnlBdSk7XG4gICAgICBpZiAoYi5yZXNvbHZlZCB8fCBiLmFnZSA+PSBiLm1heEFnZSB8fCBkaXN0ID4gTUFYX1JBREFSX0FVICsgNDApIHtcbiAgICAgICAgdGhpcy5ibGlwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHNob3VsZFNwYXduQmxpcHMpIHtcbiAgICAgIHRoaXMuYmxpcFNwYXduVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuYmxpcFNwYXduVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJsaXBTcGF3blRpbWVyID0gMS45O1xuICAgICAgICBjb25zdCBhY3RpdmVFdG5vcyA9IHRoaXMuYmxpcHMuZmlsdGVyKChiKSA9PiAhYi5yZXNvbHZlZCAmJiBiLmtpbmQgPT09ICdldG5vJykubGVuZ3RoO1xuICAgICAgICBjb25zdCB1bm1hcHBlZENvdW50ID0gdGhpcy5ldG5vcy5maWx0ZXIoKGUpID0+ICFlLm1hcHBlZCkubGVuZ3RoO1xuICAgICAgICBpZiAoYWN0aXZlRXRub3MgPCAyICYmIHVubWFwcGVkQ291bnQgPiAwKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkV0bm9CbGlwKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zcGF3bk5vaXNlQmxpcChNYXRoLnJhbmRvbSgpIDwgMC41NSA/ICdhc3Rlcm9pZCcgOiAnc3RhdGljJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IG1hcHBlZENvdW50ID0gdGhpcy5ldG5vcy5maWx0ZXIoKGUpID0+IGUubWFwcGVkKS5sZW5ndGg7XG4gICAgY29uc3QgYXVkaXRlZENvdW50ID0gdGhpcy5za3lCaWFzLmNvbmVzLmZpbHRlcigoYykgPT4gYy5hdWRpdGVkKS5sZW5ndGg7XG4gICAgY29uc3QgcDlSYWQgPSBkZWdUb1JhZCh0aGlzLmdyYXZpdHlXZWxsLmFuZ2xlRGVnKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIG1pc3Npb246IHRoaXMubWlzc2lvbixcbiAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBtYXBwZWRDb3VudCxcbiAgICAgIHRvdGFsRXRub3M6IHRoaXMuZXRub3MubGVuZ3RoLFxuICAgICAgZmlsdGVyZWROb2lzZUNvdW50OiB0aGlzLmZpbHRlcmVkTm9pc2VDb3VudCxcbiAgICAgIGFsaWdubWVudFNjb3JlOiB0aGlzLmdyYXZpdHlXZWxsLmFsaWdubWVudFNjb3JlLFxuICAgICAgYmlhc0F1ZGl0ZWRDb3VudDogYXVkaXRlZENvdW50LFxuICAgICAgYmlhc1NpbVJ1bjogdGhpcy5za3lCaWFzLnNpbXVsYXRpb25SdW4sXG4gICAgICBydWJpbkJ1ZGdldDogdGhpcy5ydWJpbi5idWRnZXRSZW1haW5pbmcsXG4gICAgICBwbGFuZXROaW5lRm91bmQ6IHRoaXMucnViaW4ucGxhbmV0TmluZUZvdW5kLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIGFjdGl2ZU1vZGFsQ29uY2VwdElkOiB0aGlzLmFjdGl2ZU1vZGFsQ29uY2VwdElkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoTWF0aC5jb3MocDlSYWQpICogdGhpcy5ncmF2aXR5V2VsbC5kaXN0YW5jZUF1KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZChNYXRoLnNpbihwOVJhZCkgKiB0aGlzLmdyYXZpdHlXZWxsLmRpc3RhbmNlQXUpLFxuICAgICAgfSxcbiAgICAgIGxpdmVzOiB0aGlzLnJ1YmluLmJ1ZGdldFJlbWFpbmluZyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bnN1YkF1dG9TYXZlKSB7XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUmFkYXJFbmdpbmUgfSBmcm9tICcuLi9jb3JlL2VuZ2luZSc7XG5pbXBvcnQgeyBJREVBTF9QOV9BTkdMRV9ERUcsIElERUFMX1A5X0RJU1RfQVUsIE1BWF9SQURBUl9BVSwgTkVQVFVORV9BVSB9IGZyb20gJy4uL2NvcmUvY29uc3RhbnRzJztcbmltcG9ydCB7IGRlZ1RvUmFkLCBnZXRPcmJpdEVsbGlwc2VQYXJhbXMsIGdldE9yYml0UG9pbnRBdSB9IGZyb20gJy4uL2NvcmUvcGh5c2ljcyc7XG5cbmV4cG9ydCBjbGFzcyBSYWRhclJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGVuZ2luZTogUmFkYXJFbmdpbmU7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHBsYW5ldEltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbGFuZXRSZWFkeSA9IGZhbHNlO1xuXG4gIHB1YmxpYyB3aWR0aCA9IDgwMDtcbiAgcHVibGljIGhlaWdodCA9IDYwMDtcbiAgcHVibGljIGN4ID0gNDAwO1xuICBwdWJsaWMgY3kgPSAzMDA7XG4gIHB1YmxpYyByYWRpdXNQeCA9IDI2MDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBlbmdpbmU6IFJhZGFyRW5naW5lKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JnX2RlZXBfc3BhY2UucG5nJztcblxuICAgIHRoaXMucGxhbmV0SW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLnBsYW5ldEltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMucGxhbmV0UmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5wbGFuZXRJbWFnZS5zcmMgPSAnYXNzZXRzL3BsYW5ldF9uaW5lLnBuZyc7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKGNvbnRhaW5lcldpZHRoOiBudW1iZXIsIGNvbnRhaW5lckhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEwMCwgTWF0aC5mbG9vcihjb250YWluZXJXaWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMTAwLCBNYXRoLmZsb29yKGNvbnRhaW5lckhlaWdodCkpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgY29uc3QgaXNEZXNrdG9wID0gdGhpcy53aWR0aCA+PSA4NjA7XG4gICAgY29uc3QgaXNTaG9ydExhbmRzY2FwZSA9IHRoaXMuaGVpZ2h0IDwgNTAwICYmIHRoaXMud2lkdGggPj0gNTIwO1xuICAgIGNvbnN0IHRvcEluc2V0ID0gaXNTaG9ydExhbmRzY2FwZSA/IDQ4IDogNjA7XG4gICAgY29uc3QgcmlnaHRJbnNldCA9IGlzRGVza3RvcCA/IDMwNCA6IGlzU2hvcnRMYW5kc2NhcGUgPyAyNjAgOiAwO1xuICAgIGNvbnN0IGJvdHRvbUluc2V0ID0gIWlzRGVza3RvcCAmJiAhaXNTaG9ydExhbmRzY2FwZSA/IE1hdGgubWluKDI1MCwgdGhpcy5oZWlnaHQgKiAwLjM0KSA6IDE2O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMTYwLCB0aGlzLndpZHRoIC0gcmlnaHRJbnNldCAtIDI0KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIHRoaXMuaGVpZ2h0IC0gdG9wSW5zZXQgLSBib3R0b21JbnNldCk7XG4gICAgdGhpcy5jeCA9ICh0aGlzLndpZHRoIC0gcmlnaHRJbnNldCkgKiAwLjU7XG4gICAgdGhpcy5jeSA9IHRvcEluc2V0ICsgYXZhaWxIICogMC41O1xuICAgIHRoaXMucmFkaXVzUHggPSBNYXRoLm1heCg5NiwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NCk7XG4gIH1cblxuICBwdWJsaWMgYXVUb1NjcmVlbih4QXU6IG51bWJlciwgeUF1OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5yYWRpdXNQeCAvIE1BWF9SQURBUl9BVTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCArIHhBdSAqIHNjYWxlLFxuICAgICAgeTogdGhpcy5jeSArIHlBdSAqIHNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9BdShjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHN4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBzeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBjb25zdCBzY2FsZSA9IE1BWF9SQURBUl9BVSAvIHRoaXMucmFkaXVzUHg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMuY3gpICogc2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLmN5KSAqIHNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgY3gsIGN5LCByYWRpdXNQeCB9ID0gdGhpcztcblxuICAgIC8vIDEuIERlZXAtaW5kaWdvIHNwYWNlIGJhY2tkcm9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGIwZTFlJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC42NTtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWFnZS53aWR0aCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCBjYW52YXNBc3BlY3QgPSB3aWR0aCAvIGhlaWdodDtcbiAgICAgIGxldCBkdyA9IHdpZHRoO1xuICAgICAgbGV0IGRoID0gaGVpZ2h0O1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAoY2FudmFzQXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRoID0gd2lkdGggLyBpbWdBc3BlY3Q7XG4gICAgICAgIGR5ID0gKGhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR3ID0gaGVpZ2h0ICogaW1nQXNwZWN0O1xuICAgICAgICBkeCA9ICh3aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSByYWRpYWwgb2JzZXJ2YXRvcnkgZ2xvdyBiZWhpbmQgcmFkYXIgZGlzY1xuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJhZGl1c1B4ICogMC4wNSwgY3gsIGN5LCByYWRpdXNQeCAqIDEuMTUpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjYsIDQwLCA4OCwgMC4zNiknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNywgJ3JnYmEoMTMsIDE5LCA0NCwgMC4yMiknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcsIDEwLCAyNCwgMC43MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDIuIFZlcmEgUnViaW4gT2JzZXJ2YXRvcnkgU2VjdG9yIEdyaWQgKGRyYXduIGJlaGluZCBvcmJpdHMgd2hlbiBhY3RpdmUpXG4gICAgaWYgKHRoaXMuZW5naW5lLnJ1YmluLmFjdGl2ZSB8fCB0aGlzLmVuZ2luZS5hY3RpdmVUb29sID09PSAncnViaW4nKSB7XG4gICAgICB0aGlzLmRyYXdSdWJpblNlY3RvcnMoY3R4KTtcbiAgICB9XG5cbiAgICAvLyAzLiBTa3ktQmlhcyBBdWRpdCBPdmVybGF5IChjb25lcyArIE1pbGt5IFdheSBnbGFyZSlcbiAgICBpZiAodGhpcy5lbmdpbmUuc2t5Qmlhcy5vdmVybGF5VmlzaWJsZSB8fCB0aGlzLmVuZ2luZS5hY3RpdmVUb29sID09PSAnYmlhcycpIHtcbiAgICAgIHRoaXMuZHJhd1NreUJpYXNPdmVybGF5KGN0eCk7XG4gICAgfVxuXG4gICAgLy8gNC4gQ3Jpc3AgUG9sYXIgJiBDYXJ0ZXNpYW4gQ29vcmRpbmF0ZSBSYWRhciBHcmlkXG4gICAgdGhpcy5kcmF3Q29vcmRpbmF0ZUdyaWQoY3R4KTtcblxuICAgIC8vIDUuIFJvdGF0aW5nIFJhZGFyIFN3ZWVwIEJlYW1cbiAgICB0aGlzLmRyYXdSYWRhclN3ZWVwKGN0eCk7XG5cbiAgICAvLyA2LiBNYXBwZWQgRVROTyBFbGxpcHRpY2FsIE9yYml0c1xuICAgIHRoaXMuZHJhd0V0bm9PcmJpdHMoY3R4KTtcblxuICAgIC8vIDcuIEdyYXZpdHkgV2VsbCAmIFNoZXBoZXJkaW5nIEd1aWRlXG4gICAgaWYgKHRoaXMuZW5naW5lLmdyYXZpdHlXZWxsLmVuYWJsZWQgfHwgdGhpcy5lbmdpbmUuYWN0aXZlVG9vbCA9PT0gJ2dyYXZpdHknKSB7XG4gICAgICB0aGlzLmRyYXdHcmF2aXR5V2VsbChjdHgpO1xuICAgIH1cblxuICAgIC8vIDguIERpc2NvdmVyZWQgUGxhbmV0IE5pbmUgKGluIFJ1YmluIHN3ZWVwKVxuICAgIGlmICh0aGlzLmVuZ2luZS5ydWJpbi5wbGFuZXROaW5lRm91bmQpIHtcbiAgICAgIHRoaXMuZHJhd0Rpc2NvdmVyZWRQbGFuZXROaW5lKGN0eCk7XG4gICAgfVxuXG4gICAgLy8gOS4gSW5uZXIgU29sYXIgU3lzdGVtIChTdW4gKyBOZXB0dW5lIG9yYml0KVxuICAgIHRoaXMuZHJhd1N1bkFuZE5lcHR1bmUoY3R4KTtcblxuICAgIC8vIDEwLiBBY3RpdmUgUmFkYXIgQmxpcHMgKEVUTk9zLCBBc3Rlcm9pZHMsIFNlbnNvciBTdGF0aWMpXG4gICAgdGhpcy5kcmF3UmFkYXJCbGlwcyhjdHgpO1xuXG4gICAgLy8gMTEuIEd1aWRlZCBUdXRvcmlhbCBWaXN1YWwgUG9pbnRlciBCZWFjb25cbiAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5lbmdpbmUubW9kZSA9PT0gJ2d1aWRlZCcgJiYgIXRoaXMuZW5naW5lLmFjdGl2ZU1vZGFsQ29uY2VwdElkKSB7XG4gICAgICB0aGlzLmRyYXdHdWlkZWRCZWFjb24oY3R4KTtcbiAgICB9XG5cbiAgICAvLyAxMi4gRmxvYXRpbmcgRmVlZGJhY2sgVGFnc1xuICAgIHRoaXMuZHJhd0Zsb2F0aW5nVGFncyhjdHgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29vcmRpbmF0ZUdyaWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzUHggfSA9IHRoaXM7XG4gICAgY29uc3Qgc2NhbGUgPSByYWRpdXNQeCAvIE1BWF9SQURBUl9BVTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gT3V0ZXIgcmFkYXIgYmV6ZWwgcmluZ1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjQyLCAyNTUsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENvbmNlbnRyaWMgQVUgcmluZ3M6IDE1MCwgMzAwLCA0NTAsIDYwMCBBVVxuICAgIGNvbnN0IHJpbmdzID0gWzE1MCwgMzAwLCA0NTAsIDYwMF07XG4gICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBmb3IgKGNvbnN0IGF1IG9mIHJpbmdzKSB7XG4gICAgICBjb25zdCByID0gYXUgKiBzY2FsZTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBhdSA9PT0gNDUwID8gJ3JnYmEoNTYsIDI0MiwgMjU1LCAwLjI0KScgOiAncmdiYSgxMjAsIDE1NSwgMjM1LCAwLjE2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gYXUgPT09IDQ1MCA/IDEuMiA6IDE7XG4gICAgICBjdHguc2V0TGluZURhc2goYXUgPT09IDQ1MCA/IFs2LCA1XSA6IFtdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIEFVIGRpc3RhbmNlIGxhYmVsIGFsb25nIHRvcC1yaWdodCBkaWFnb25hbFxuICAgICAgY29uc3QgbHggPSBjeCArIHIgKiBNYXRoLmNvcygtTWF0aC5QSSAqIDAuMjUpICsgNTtcbiAgICAgIGNvbnN0IGx5ID0gY3kgKyByICogTWF0aC5zaW4oLU1hdGguUEkgKiAwLjI1KSAtIDU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTY1LCAyMTAsIDI1NSwgMC43MiknO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke2F1fSBBVWAsIGx4LCBseSk7XG4gICAgfVxuXG4gICAgLy8gUmFkaWFsIGNvb3JkaW5hdGUgc3Bva2VzIGV2ZXJ5IDQ1IGRlZ3JlZXNcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSA0NSkge1xuICAgICAgY29uc3QgcmFkID0gZGVnVG9SYWQoZGVnKTtcbiAgICAgIGNvbnN0IHgyID0gY3ggKyBNYXRoLmNvcyhyYWQpICogcmFkaXVzUHg7XG4gICAgICBjb25zdCB5MiA9IGN5ICsgTWF0aC5zaW4ocmFkKSAqIHJhZGl1c1B4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICAgICAgY3R4LmxpbmVUbyh4MiwgeTIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZGVnICUgOTAgPT09IDAgPyAncmdiYSg1NiwgMjQyLCAyNTUsIDAuMTgpJyA6ICdyZ2JhKDEyMCwgMTU1LCAyMzUsIDAuMTApJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBEZWdyZWUgY29tcGFzcyBsYWJlbHMgYXJvdW5kIHBlcmltZXRlclxuICAgICAgY29uc3QgbHggPSBjeCArIE1hdGguY29zKHJhZCkgKiAocmFkaXVzUHggKyAxNik7XG4gICAgICBjb25zdCBseSA9IGN5ICsgTWF0aC5zaW4ocmFkKSAqIChyYWRpdXNQeCArIDE2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBkZWcgJSA5MCA9PT0gMCA/ICdyZ2JhKDEyNSwgMjQzLCAyNTUsIDAuODUpJyA6ICdyZ2JhKDE0OCwgMTc1LCAyMjQsIDAuNTUpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgJHtkZWd9XHUwMEIwYCwgbHgsIGx5KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JhZGFyU3dlZXAoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzUHggfSA9IHRoaXM7XG4gICAgY29uc3Qgc3dlZXAgPSB0aGlzLmVuZ2luZS5zd2VlcEFuZ2xlUmFkO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBUcmFpbGluZyBzd2VlcCB3ZWRnZSAoMzUgZGVncmVlcylcbiAgICBjb25zdCBzdGVwcyA9IDEyO1xuICAgIGNvbnN0IGFyY1NwYW4gPSAwLjU1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgYTAgPSBzd2VlcCAtIChpIC8gc3RlcHMpICogYXJjU3BhbjtcbiAgICAgIGNvbnN0IGExID0gc3dlZXAgLSAoKGkgKyAxKSAvIHN0ZXBzKSAqIGFyY1NwYW47XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gaSAvIHN0ZXBzKSAqIDAuMTE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzUHgsIGExLCBhMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTYsIDI0MiwgMjU1LCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIExlYWRpbmcgYnJpZ2h0IHN3ZWVwIGxpbmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhzd2VlcCkgKiByYWRpdXNQeCwgY3kgKyBNYXRoLnNpbihzd2VlcCkgKiByYWRpdXNQeCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC42KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1bkFuZE5lcHR1bmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzUHggfSA9IHRoaXM7XG4gICAgY29uc3Qgc2NhbGUgPSByYWRpdXNQeCAvIE1BWF9SQURBUl9BVTtcbiAgICBjb25zdCBuZXBSID0gTWF0aC5tYXgoMTIsIE5FUFRVTkVfQVUgKiBzY2FsZSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIE5lcHR1bmUgb3JiaXQgcmluZyAoMzAgQVUpXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBuZXBSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTYsIDE2NSwgMjUwLCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIE5lcHR1bmUgZG90XG4gICAgY29uc3QgbmVwQW5nbGUgPSB0aGlzLmVuZ2luZS50aW1lICogMC40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4ICsgTWF0aC5jb3MobmVwQW5nbGUpICogbmVwUiwgY3kgKyBNYXRoLnNpbihuZXBBbmdsZSkgKiBuZXBSLCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2MGE1ZmEnO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdW4gZ2xvd1xuICAgIGNvbnN0IHN1bkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCAxLCBjeCwgY3ksIDE0KTtcbiAgICBzdW5HcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjdjYycpO1xuICAgIHN1bkdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJyNmYmJmMjQnKTtcbiAgICBzdW5HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDE5MSwgMzYsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN1bkdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCAxNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIDQuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjA4YSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExhYmVsXG4gICAgY3R4LmZvbnQgPSAnNjAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0NywgMTk3LCAyNTMsIDAuODUpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdORVBUVU5FICgzMCBBVSknLCBjeCwgY3kgKyBuZXBSICsgMTIpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFdG5vT3JiaXRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1c1B4IH0gPSB0aGlzO1xuICAgIGNvbnN0IHNjYWxlID0gcmFkaXVzUHggLyBNQVhfUkFEQVJfQVU7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgZXRubyBvZiB0aGlzLmVuZ2luZS5ldG5vcykge1xuICAgICAgaWYgKCFldG5vLm1hcHBlZCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHBhcmFtcyA9IGdldE9yYml0RWxsaXBzZVBhcmFtcyhldG5vLnNlbWlNYWpvckF1ICogMC41NiwgZXRuby5lY2NlbnRyaWNpdHksIGV0bm8uY3VycmVudFBlcmloZWxpb25SYWQpO1xuICAgICAgY29uc3QgZXggPSBjeCArIHBhcmFtcy5jeCAqIHNjYWxlO1xuICAgICAgY29uc3QgZXkgPSBjeSArIHBhcmFtcy5jeSAqIHNjYWxlO1xuICAgICAgY29uc3QgcnggPSBwYXJhbXMucnggKiBzY2FsZTtcbiAgICAgIGNvbnN0IHJ5ID0gcGFyYW1zLnJ5ICogc2NhbGU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGV4LCBleSk7XG4gICAgICBjdHgucm90YXRlKHBhcmFtcy5yb3RhdGlvbik7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGRyYXctaW4gc3Ryb2tlIGZvciBpbnN0YW50IHN0YXItY2hhcnQgb3JiaXQgbWFwcGluZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgZW5kQW5nbGUgPSBNYXRoLlBJICogMiAqIE1hdGgubWluKDEsIGV0bm8ubWFwUHJvZ3Jlc3MpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgcngsIHJ5LCAwLCAwLCBlbmRBbmdsZSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBldG5vLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43ODtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBldG5vLm1hcFByb2dyZXNzIDwgMSA/IDIuNiA6IDEuNztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGV0bm8uY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IGV0bm8ubWFwUHJvZ3Jlc3MgPCAxID8gMTIgOiA2O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gUGVyaWhlbGlvbiBtYXJrZXIgKGNsb3Nlc3QgcG9pbnQgdG8gU3VuKVxuICAgICAgY29uc3QgcGVyaURpc3QgPSBldG5vLnNlbWlNYWpvckF1ICogMC41NiAqICgxIC0gZXRuby5lY2NlbnRyaWNpdHkpO1xuICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGV0bm8uY3VycmVudFBlcmloZWxpb25SYWQpICogcGVyaURpc3QgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihldG5vLmN1cnJlbnRQZXJpaGVsaW9uUmFkKSAqIHBlcmlEaXN0ICogc2NhbGU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZXRuby5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5IC0gNCk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgNCwgcHkpO1xuICAgICAgY3R4LmxpbmVUbyhweCwgcHkgKyA0KTtcbiAgICAgIGN0eC5saW5lVG8ocHggLSA0LCBweSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBNb3ZpbmcgRVROTyBpY3kgb2JqZWN0IGFsb25nIGl0cyBtYXBwZWQgZWxsaXBzZVxuICAgICAgY29uc3QgcHQgPSBnZXRPcmJpdFBvaW50QXUoXG4gICAgICAgIGV0bm8uc2VtaU1ham9yQXUgKiAwLjU2LFxuICAgICAgICBldG5vLmVjY2VudHJpY2l0eSxcbiAgICAgICAgZXRuby5jdXJyZW50UGVyaWhlbGlvblJhZCxcbiAgICAgICAgZXRuby5tZWFuQW5vbWFseVJhZCxcbiAgICAgICk7XG4gICAgICBjb25zdCBveCA9IGN4ICsgcHQueCAqIHNjYWxlO1xuICAgICAgY29uc3Qgb3kgPSBjeSArIHB0LnkgKiBzY2FsZTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMob3gsIG95LCAzLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBldG5vLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA4O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gQXBoZWxpb24gbmFtZSBsYWJlbFxuICAgICAgY29uc3QgYXBoZWxpb25EaXN0ID0gTWF0aC5taW4oTUFYX1JBREFSX0FVIC0gMjUsIGV0bm8uc2VtaU1ham9yQXUgKiAwLjU2ICogKDEgKyBldG5vLmVjY2VudHJpY2l0eSkpO1xuICAgICAgY29uc3QgYXggPSBjeCAtIE1hdGguY29zKGV0bm8uY3VycmVudFBlcmloZWxpb25SYWQpICogYXBoZWxpb25EaXN0ICogc2NhbGU7XG4gICAgICBjb25zdCBheSA9IGN5IC0gTWF0aC5zaW4oZXRuby5jdXJyZW50UGVyaWhlbGlvblJhZCkgKiBhcGhlbGlvbkRpc3QgKiBzY2FsZTtcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGV0bm8uY29sb3I7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoZXRuby5uYW1lLCBheCwgYXkgLSA3KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dyYXZpdHlXZWxsKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgZ3cgPSB0aGlzLmVuZ2luZS5ncmF2aXR5V2VsbDtcbiAgICBjb25zdCByYWQgPSBkZWdUb1JhZChndy5hbmdsZURlZyk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5hdVRvU2NyZWVuKE1hdGguY29zKHJhZCkgKiBndy5kaXN0YW5jZUF1LCBNYXRoLnNpbihyYWQpICogZ3cuZGlzdGFuY2VBdSk7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXM7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIEFudGktYWxpZ25lZCBzaGVwaGVyZGluZyBheGlzIGxpbmUgKGZyb20gUGxhbmV0IE5pbmUgdGhyb3VnaCBTdW4gdG8gRVROTyBjbHVzdGVyKVxuICAgIGNvbnN0IG9wcFJhZCA9IHJhZCArIE1hdGguUEk7XG4gICAgY29uc3Qgb3BwID0gdGhpcy5hdVRvU2NyZWVuKE1hdGguY29zKG9wcFJhZCkgKiA0NDAsIE1hdGguc2luKG9wcFJhZCkgKiA0NDApO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBvcy54LCBwb3MueSk7XG4gICAgY3R4LmxpbmVUbyhvcHAueCwgb3BwLnkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGd3LmFsaWdubWVudFNjb3JlID49IDg1ID8gJ3JnYmEoMTIzLCAyNDEsIDE2OCwgMC41KScgOiAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIENvbmNlbnRyaWMgZ3Jhdml0eS13ZWxsIHJpcHBsZXMgc2NhbGVkIGJ5IHBsYW5ldCBtYXNzICg1Li4xMCBNXHUyMjk1KVxuICAgIGNvbnN0IHdlbGxSYWRpdXMgPSAyNiArIChndy5tYXNzRWFydGhzIC0gNSkgKiA3O1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDM7IGkrKykge1xuICAgICAgY29uc3QgcHVsc2UgPSAoKHRoaXMuZW5naW5lLnRpbWUgKiAwLjggKyBpICogMC4zMykgJSAxKSAqIHdlbGxSYWRpdXMgKiAxLjQ7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHVsc2UgLyAod2VsbFJhZGl1cyAqIDEuNCkpICogMC41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIDEyICsgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIGd3LmFsaWdubWVudFNjb3JlID49IDg1XG4gICAgICAgICAgPyBgcmdiYSgxMjMsIDI0MSwgMTY4LCAke2FscGhhLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgICA6IGByZ2JhKDE2NywgMTM5LCAyNTAsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUGxhbmV0IE5pbmUgc2ltdWxhdGVkIGJvZHkgKHJhc3RlciBpbGx1c3RyYXRpb24gb3IgdmVjdG9yIGZhbGxiYWNrKVxuICAgIGNvbnN0IHNwcml0ZVNpemUgPSAzNCArIChndy5tYXNzRWFydGhzIC0gNSkgKiAyLjU7XG4gICAgaWYgKHRoaXMucGxhbmV0UmVhZHkpIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5wbGFuZXRJbWFnZSwgcG9zLnggLSBzcHJpdGVTaXplICogMC41LCBwb3MueSAtIHNwcml0ZVNpemUgKiAwLjUsIHNwcml0ZVNpemUsIHNwcml0ZVNpemUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgc3ByaXRlU2l6ZSAqIDAuMzgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIGRyYWdnYWJsZSByaW5nICsgdGVsZW1ldHJ5IGxhYmVsXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBzcHJpdGVTaXplICogMC41OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGd3LmFsaWdubWVudFNjb3JlID49IDg1ID8gJyM3YmYxYTgnIDogJyNjMDg0ZmMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC5maWxsVGV4dChgU0lNIFA5IFx1MDBCNyAke2d3Lm1hc3NFYXJ0aHMudG9GaXhlZCgxKX0gTVx1MjI5NWAsIHBvcy54LCBwb3MueSAtIHNwcml0ZVNpemUgKiAwLjcyKTtcbiAgICBjdHguZm9udCA9ICc2MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gZ3cuYWxpZ25tZW50U2NvcmUgPj0gODUgPyAnIzdiZjFhOCcgOiAnI2NiZDVlMSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke2d3LmRpc3RhbmNlQXV9IEFVIFx1MDBCNyAke2d3LmFuZ2xlRGVnfVx1MDBCMGAsIHBvcy54LCBwb3MueSArIHNwcml0ZVNpemUgKiAwLjgyKTtcblxuICAgIC8vIFN1YnRsZSBkaXN0YW5jZSB2ZWN0b3IgZnJvbSBTdW5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICAgIGN0eC5saW5lVG8ocG9zLngsIHBvcy55KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTa3lCaWFzT3ZlcmxheShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCByYWRpdXNQeCB9ID0gdGhpcztcbiAgICBjb25zdCBzY2FsZSA9IHJhZGl1c1B4IC8gTUFYX1JBREFSX0FVO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBNaWxreSBXYXkgR2FsYWN0aWMgUGxhbmUgR2xhcmUgQmxpbmQgU3BvdCAoZGlhZ29uYWwgdmlvbGV0IGJhbmQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZShkZWdUb1JhZCgtNjUpKTtcbiAgICBjb25zdCBtd0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgLTUyLCAwLCA1Mik7XG4gICAgbXdHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNjgsIDg1LCAyNDcsIDApJyk7XG4gICAgbXdHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDE2OCwgODUsIDI0NywgMC4yMiknKTtcbiAgICBtd0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE2OCwgODUsIDI0NywgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbXdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgtcmFkaXVzUHgsIC01MiwgcmFkaXVzUHggKiAyLCAxMDQpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIxNiwgMTgwLCAyNTQsIDAuODgpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdNSUxLWSBXQVkgR0xBUkUgKEJMSU5EIFNQT1QpJywgcmFkaXVzUHggKiAwLjQ1LCA0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gSGlzdG9yaWNhbCBUZWxlc2NvcGUgU3VydmV5IENvbmVzXG4gICAgZm9yIChjb25zdCBjb25lIG9mIHRoaXMuZW5naW5lLnNreUJpYXMuY29uZXMpIHtcbiAgICAgIGNvbnN0IGEwID0gZGVnVG9SYWQoY29uZS5jZW50ZXJEZWcgLSBjb25lLmhhbGZXaWR0aERlZyk7XG4gICAgICBjb25zdCBhMSA9IGRlZ1RvUmFkKGNvbmUuY2VudGVyRGVnICsgY29uZS5oYWxmV2lkdGhEZWcpO1xuICAgICAgY29uc3QgciA9IGNvbmUubWF4QXUgKiBzY2FsZTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIsIGEwLCBhMSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb25lLmF1ZGl0ZWQgPyAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMjIpJyA6ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC4xMSknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbmUuYXVkaXRlZCA/ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC45KScgOiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBjb25lLmF1ZGl0ZWQgPyAyIDogMS4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMYWJlbCBpbnNpZGUgY29uZVxuICAgICAgY29uc3QgbWlkUmFkID0gZGVnVG9SYWQoY29uZS5jZW50ZXJEZWcpO1xuICAgICAgY29uc3QgbHggPSBjeCArIE1hdGguY29zKG1pZFJhZCkgKiAociAqIDAuNjYpO1xuICAgICAgY29uc3QgbHkgPSBjeSArIE1hdGguc2luKG1pZFJhZCkgKiAociAqIDAuNjYpO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29uZS5hdWRpdGVkID8gJyNmZWYwOGEnIDogJyNmYmJmMjQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGNvbmUuYXVkaXRlZCA/IGBcdTI3MTMgJHtjb25lLm5hbWV9YCA6IGNvbmUubmFtZSwgbHgsIGx5KTtcbiAgICB9XG5cbiAgICAvLyBTaW11bGF0ZWQgdW5pZm9ybSBza3kgcG9pbnRzIHdoZW4gQmlhcyBBdWRpdCBoYXMgYmVlbiBydW5cbiAgICBpZiAodGhpcy5lbmdpbmUuc2t5Qmlhcy5zaW11bGF0aW9uUnVuKSB7XG4gICAgICBmb3IgKGNvbnN0IHB0IG9mIHRoaXMuZW5naW5lLnNreUJpYXMuc2ltdWxhdGVkUG9pbnRzKSB7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmF1VG9TY3JlZW4ocHQueEF1LCBwdC55QXUpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocy54LCBzLnksIHB0Lmluc2lkZUNvbmUgPyAzLjUgOiAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHB0Lmluc2lkZUNvbmUgPyAnI2ZiYmYyNCcgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM1KSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSdWJpblNlY3RvcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzUHggfSA9IHRoaXM7XG4gICAgY29uc3Qgc2NhbGUgPSByYWRpdXNQeCAvIE1BWF9SQURBUl9BVTtcbiAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5lbmdpbmUuaG92ZXJlZEF1O1xuICAgIGNvbnN0IGhvdmVyRGlzdCA9IGhvdmVyZWQgPyBNYXRoLmh5cG90KGhvdmVyZWQueCwgaG92ZXJlZC55KSA6IC0xO1xuICAgIGNvbnN0IGhvdmVyQW5nID0gaG92ZXJlZCA/ICgoTWF0aC5hdGFuMihob3ZlcmVkLnksIGhvdmVyZWQueCkgKiAxODApIC8gTWF0aC5QSSArIDM2MCkgJSAzNjAgOiAtMTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuZW5naW5lLnJ1YmluLnNlY3RvcnMpIHtcbiAgICAgIGNvbnN0IHJJbiA9IHMuaW5uZXJBdSAqIHNjYWxlO1xuICAgICAgY29uc3Qgck91dCA9IHMub3V0ZXJBdSAqIHNjYWxlO1xuICAgICAgY29uc3QgYTAgPSBkZWdUb1JhZChzLnN0YXJ0RGVnKTtcbiAgICAgIGNvbnN0IGExID0gZGVnVG9SYWQocy5lbmREZWcpO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID1cbiAgICAgICAgaG92ZXJEaXN0ID49IHMuaW5uZXJBdSAmJiBob3ZlckRpc3QgPCBzLm91dGVyQXUgJiYgaG92ZXJBbmcgPj0gcy5zdGFydERlZyAmJiBob3ZlckFuZyA8IHMuZW5kRGVnO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgck91dCwgYTAsIGExKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBySW4sIGExLCBhMCwgdHJ1ZSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIGlmIChzLnNjYW5uZWQpIHtcbiAgICAgICAgaWYgKHMuaGFzUGxhbmV0TmluZSkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjMsIDI0MSwgMTY4LCAwLjMyKSc7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3YmYxYTgnO1xuICAgICAgICB9IGVsc2UgaWYgKHMuc2lnbmFsU3RyZW5ndGggPj0gMC42NSkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMjQpJztcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICAgIH0gZWxzZSBpZiAocy5zaWduYWxTdHJlbmd0aCA+PSAwLjM1KSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC4xOCknO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhmMmZmJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzEsIDg1LCAxMDUsIDAuMjApJztcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjQ1KSc7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN1YnRsZSBnbG93IGZvciB1bnNjYW5uZWQgc2VjdG9ycywgYnJpZ2h0ZXIgb24gaG92ZXJcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCA/ICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC4yMiknIDogJ3JnYmEoMzAsIDQ4LCA5NiwgMC4xNiknO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgPyAncmdiYSgxMDMsIDIzMiwgMjQ5LCAwLjk1KScgOiAncmdiYSg1NiwgMjQyLCAyNTUsIDAuMjgpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSG92ZXJlZCA/IDIuMiA6IDE7XG4gICAgICB9XG5cbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFNlY3RvciBJRCBsYWJlbFxuICAgICAgY29uc3QgbWlkUmFkID0gZGVnVG9SYWQoKHMuc3RhcnREZWcgKyBzLmVuZERlZykgKiAwLjUpO1xuICAgICAgY29uc3QgbWlkUiA9IChySW4gKyByT3V0KSAqIDAuNTtcbiAgICAgIGNvbnN0IGx4ID0gY3ggKyBNYXRoLmNvcyhtaWRSYWQpICogbWlkUjtcbiAgICAgIGNvbnN0IGx5ID0gY3kgKyBNYXRoLnNpbihtaWRSYWQpICogbWlkUjtcbiAgICAgIGN0eC5mb250ID0gJzYwMCA5LjVweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLnNjYW5uZWRcbiAgICAgICAgPyBzLmhhc1BsYW5ldE5pbmVcbiAgICAgICAgICA/ICcjYmJmN2QwJ1xuICAgICAgICAgIDogJyNlMmU4ZjAnXG4gICAgICAgIDogaXNIb3ZlcmVkXG4gICAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgICA6ICdyZ2JhKDE0OCwgMTk3LCAyNTUsIDAuNTUpJztcbiAgICAgIGN0eC5maWxsVGV4dChzLnNjYW5uZWQgPyAocy5oYXNQbGFuZXROaW5lID8gJ1A5IScgOiBgJHtNYXRoLnJvdW5kKHMuc2lnbmFsU3RyZW5ndGggKiAxMDApfSVgKSA6IHMuaWQsIGx4LCBseSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXNjb3ZlcmVkUGxhbmV0TmluZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHA5ID0gdGhpcy5lbmdpbmUucnViaW4ucGxhbmV0TmluZUF1O1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuYXVUb1NjcmVlbihwOS54LCBwOS55KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gQ2VsZWJyYXRpb24gcHVsc2UgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgciA9IDI0ICsgKCh0aGlzLmVuZ2luZS50aW1lICogMjggKyBpICogMjQpICUgNDgpO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIChyIC0gMjQpIC8gNDgpICogMC44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDEyMywgMjQxLCAxNjgsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3ogPSA1MjtcbiAgICBpZiAodGhpcy5wbGFuZXRSZWFkeSkge1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnBsYW5ldEltYWdlLCBwb3MueCAtIHN6ICogMC41LCBwb3MueSAtIHN6ICogMC41LCBzeiwgc3opO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4ZjJmZic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3YmYxYTgnO1xuICAgIGN0eC5maWxsVGV4dCgnUExBTkVUIE5JTkUgQ09ORklSTUVEIScsIHBvcy54LCBwb3MueSAtIDMyKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFkYXJCbGlwcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuZW5naW5lLmJsaXBzKSB7XG4gICAgICBpZiAoYi5yZXNvbHZlZCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmF1VG9TY3JlZW4oYi54QXUsIGIueUF1KTtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLm1pbigxLCBiLmFnZSAqIDIuNSwgKGIubWF4QWdlIC0gYi5hZ2UpICogMS4yKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAuMTUsIGZhZGUpO1xuXG4gICAgICBpZiAoYi5raW5kID09PSAnZXRubycpIHtcbiAgICAgICAgLy8gUmVhbCBFVE5PIGFub21hbHk6IHN0ZWFkeSBjeWFuLXdoaXRlIGNvcmUgKyBleHBhbmRpbmcgc29uYXIgcmluZ1xuICAgICAgICBjb25zdCByaW5nUiA9IDggKyAoKGIucHVsc2VQaGFzZSAqIDMuNSkgJSAxNik7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC43NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGYyZmYnO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM4ZjJmZic7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgMi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKGIua2luZCA9PT0gJ2FzdGVyb2lkJykge1xuICAgICAgICAvLyBCYWNrZ3JvdW5kIGFzdGVyb2lkOiB3YXJtIGFtYmVyIHN0cmVha1xuICAgICAgICBjb25zdCB0YWlsWCA9IHBvcy54IC0gYi52eEF1ICogMC4zNTtcbiAgICAgICAgY29uc3QgdGFpbFkgPSBwb3MueSAtIGIudnlBdSAqIDAuMzU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh0YWlsWCwgdGFpbFkpO1xuICAgICAgICBjdHgubGluZVRvKHBvcy54LCBwb3MueSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFNlbnNvciBzdGF0aWM6IGppdHRlcmluZyBtYWdlbnRhLXZpb2xldCBjcm9zcy9nbGl0Y2hcbiAgICAgICAgY29uc3QganggPSBNYXRoLnNpbih0aGlzLmVuZ2luZS50aW1lICogMzggKyBiLnB1bHNlUGhhc2UpICogMi4yO1xuICAgICAgICBjb25zdCBqeSA9IE1hdGguY29zKHRoaXMuZW5naW5lLnRpbWUgKiA0MyArIGIucHVsc2VQaGFzZSkgKiAyLjI7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTg3OWY5JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHBvcy54IC0gNiArIGp4LCBwb3MueSAtIDYgKyBqeSk7XG4gICAgICAgIGN0eC5saW5lVG8ocG9zLnggKyA2ICsgangsIHBvcy55ICsgNiArIGp5KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhwb3MueCArIDYgKyBqeCwgcG9zLnkgLSA2ICsgankpO1xuICAgICAgICBjdHgubGluZVRvKHBvcy54IC0gNiArIGp4LCBwb3MueSArIDYgKyBqeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHdWlkZWRCZWFjb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBsZXQgdGFyZ2V0UG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgICBsZXQgbGFiZWwgPSAnJztcblxuICAgIGlmICh0aGlzLmVuZ2luZS5taXNzaW9uID09PSAxKSB7XG4gICAgICBjb25zdCBldG5vQmxpcCA9IHRoaXMuZW5naW5lLmJsaXBzLmZpbmQoKGIpID0+ICFiLnJlc29sdmVkICYmIGIua2luZCA9PT0gJ2V0bm8nKTtcbiAgICAgIGNvbnN0IG5vaXNlQmxpcCA9IHRoaXMuZW5naW5lLmJsaXBzLmZpbmQoKGIpID0+ICFiLnJlc29sdmVkICYmIGIua2luZCAhPT0gJ2V0bm8nKTtcbiAgICAgIGNvbnN0IG1hcHBlZCA9IHRoaXMuZW5naW5lLmV0bm9zLmZpbHRlcigoZSkgPT4gZS5tYXBwZWQpLmxlbmd0aDtcbiAgICAgIGlmIChtYXBwZWQgPCA0ICYmIGV0bm9CbGlwKSB7XG4gICAgICAgIHRhcmdldFBvcyA9IHRoaXMuYXVUb1NjcmVlbihldG5vQmxpcC54QXUsIGV0bm9CbGlwLnlBdSk7XG4gICAgICAgIGxhYmVsID0gJ01BUCBFVE5PJztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5lbmdpbmUuZmlsdGVyZWROb2lzZUNvdW50IDwgMiAmJiBub2lzZUJsaXApIHtcbiAgICAgICAgdGFyZ2V0UG9zID0gdGhpcy5hdVRvU2NyZWVuKG5vaXNlQmxpcC54QXUsIG5vaXNlQmxpcC55QXUpO1xuICAgICAgICBsYWJlbCA9ICdGSUxURVIgTk9JU0UnO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5lbmdpbmUubWlzc2lvbiA9PT0gMiAmJiB0aGlzLmVuZ2luZS5ncmF2aXR5V2VsbC5hbGlnbm1lbnRTY29yZSA8IDg1KSB7XG4gICAgICBjb25zdCByYWQgPSBkZWdUb1JhZChJREVBTF9QOV9BTkdMRV9ERUcpO1xuICAgICAgdGFyZ2V0UG9zID0gdGhpcy5hdVRvU2NyZWVuKE1hdGguY29zKHJhZCkgKiBJREVBTF9QOV9ESVNUX0FVLCBNYXRoLnNpbihyYWQpICogSURFQUxfUDlfRElTVF9BVSk7XG4gICAgICBsYWJlbCA9ICdEUkFHIFA5IEhFUkUgKH4yMTVcdTAwQjApJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuZW5naW5lLm1pc3Npb24gPT09IDMpIHtcbiAgICAgIGNvbnN0IG5leHRDb25lID0gdGhpcy5lbmdpbmUuc2t5Qmlhcy5jb25lcy5maW5kKChjKSA9PiAhYy5hdWRpdGVkKTtcbiAgICAgIGlmIChuZXh0Q29uZSkge1xuICAgICAgICBjb25zdCByYWQgPSBkZWdUb1JhZChuZXh0Q29uZS5jZW50ZXJEZWcpO1xuICAgICAgICB0YXJnZXRQb3MgPSB0aGlzLmF1VG9TY3JlZW4oTWF0aC5jb3MocmFkKSAqIChuZXh0Q29uZS5tYXhBdSAqIDAuNTUpLCBNYXRoLnNpbihyYWQpICogKG5leHRDb25lLm1heEF1ICogMC41NSkpO1xuICAgICAgICBsYWJlbCA9ICdJTlNQRUNUIENPTkUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGFyZ2V0UG9zKSByZXR1cm47XG4gICAgY29uc3QgcHVsc2UgPSAxNCArIE1hdGguc2luKHRoaXMuZW5naW5lLnRpbWUgKiA1LjUpICogNDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRhcmdldFBvcy54LCB0YXJnZXRQb3MueSwgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjMsIDI0MSwgMTY4LCAwLjkpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxMC41cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDEyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgMTQsIDMwLCAwLjg4KSc7XG4gICAgY3R4LmZpbGxSZWN0KHRhcmdldFBvcy54IC0gdGV4dFcgKiAwLjUsIHRhcmdldFBvcy55IC0gcHVsc2UgLSAyMiwgdGV4dFcsIDE4KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjMsIDI0MSwgMTY4LCAwLjc1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVJlY3QodGFyZ2V0UG9zLnggLSB0ZXh0VyAqIDAuNSwgdGFyZ2V0UG9zLnkgLSBwdWxzZSAtIDIyLCB0ZXh0VywgMTgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdiZjFhOCc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB0YXJnZXRQb3MueCwgdGFyZ2V0UG9zLnkgLSBwdWxzZSAtIDEwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmxvYXRpbmdUYWdzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgZm9yIChjb25zdCB0YWcgb2YgdGhpcy5lbmdpbmUuZmxvYXRpbmdUYWdzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmF1VG9TY3JlZW4odGFnLnhBdSwgdGFnLnlBdSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSB0YWcuYWdlIC8gdGFnLm1heEFnZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgMTQsIDMwLCAwLjg1KSc7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KHRhZy50ZXh0KS53aWR0aCArIDE0O1xuICAgICAgY3R4LmZpbGxSZWN0KHBvcy54IC0gdyAqIDAuNSwgcG9zLnkgLSAxMSwgdywgMjApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRhZy5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dCh0YWcudGV4dCwgcG9zLngsIHBvcy55ICsgMyk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSYWRhckVuZ2luZSB9IGZyb20gJy4uL2NvcmUvZW5naW5lJztcbmltcG9ydCB7IEVEVUNBVElPTkFMX0NPTkNFUFRTLCBHTE9TU0FSWV9PUkRFUiwgTUlTU0lPTl9NRVRBIH0gZnJvbSAnLi4vY29yZS9jb25zdGFudHMnO1xuaW1wb3J0IHsgQWN0aXZlVG9vbCwgQ29uY2VwdENhcmQsIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgZW5naW5lOiBSYWRhckVuZ2luZTtcbiAgcHJpdmF0ZSBpc1RvdWNoOiBib29sZWFuO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaGFzZUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb2FsVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvb2xCdXR0b25zOiBSZWNvcmQ8QWN0aXZlVG9vbCwgSFRNTEJ1dHRvbkVsZW1lbnQ+O1xuICBwcml2YXRlIHRvb2xCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG1vZGFsT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbExpbms6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVHJ5Qm94OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRyeVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsSWNvbjogSFRNTEltYWdlRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHZpY3RvcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5UmFuazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5U2NhbnM6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGFzdFJlbmRlcmVkVG9vbEtleSA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKGVuZ2luZTogUmFkYXJFbmdpbmUpIHtcbiAgICB0aGlzLmVuZ2luZSA9IGVuZ2luZTtcbiAgICB0aGlzLmlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJlcSgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMucmVxKCdodWQtcm9vdCcpO1xuICAgIHRoaXMucGhhc2VCYWRnZSA9IHRoaXMucmVxKCdodWQtcGhhc2UtYmFkZ2UnKTtcbiAgICB0aGlzLmdvYWxUZXh0ID0gdGhpcy5yZXEoJ2h1ZC1nb2FsLXRleHQnKTtcbiAgICB0aGlzLnNjb3JlVmFsID0gdGhpcy5yZXEoJ2h1ZC1zY29yZS12YWwnKTtcbiAgICB0aGlzLnRpdGxlQmVzdEJhZGdlID0gdGhpcy5yZXEoJ3RpdGxlLWJlc3QtYmFkZ2UnKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJlcSgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSB7XG4gICAgICBzY2FuOiB0aGlzLnJlcSgndGFiLXNjYW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIGdyYXZpdHk6IHRoaXMucmVxKCd0YWItZ3Jhdml0eScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgYmlhczogdGhpcy5yZXEoJ3RhYi1iaWFzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICBydWJpbjogdGhpcy5yZXEoJ3RhYi1ydWJpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIH07XG4gICAgdGhpcy50b29sQm9keSA9IHRoaXMucmVxKCd0b29sa2l0LWJvZHknKTtcbiAgICB0aGlzLnRvYXN0RWwgPSB0aGlzLnJlcSgnaHVkLXRvYXN0Jyk7XG5cbiAgICB0aGlzLm1vZGFsT3ZlcmxheSA9IHRoaXMucmVxKCdjb25jZXB0LW1vZGFsJyk7XG4gICAgdGhpcy5tb2RhbEJhZGdlID0gdGhpcy5yZXEoJ21vZGFsLWJhZGdlJyk7XG4gICAgdGhpcy5tb2RhbFRpdGxlID0gdGhpcy5yZXEoJ21vZGFsLXRpdGxlJyk7XG4gICAgdGhpcy5tb2RhbFN1bW1hcnkgPSB0aGlzLnJlcSgnbW9kYWwtc3VtbWFyeScpO1xuICAgIHRoaXMubW9kYWxMaW5rID0gdGhpcy5yZXEoJ21vZGFsLWxpbmsnKTtcbiAgICB0aGlzLm1vZGFsVHJ5Qm94ID0gdGhpcy5yZXEoJ21vZGFsLXRyeS1ib3gnKTtcbiAgICB0aGlzLm1vZGFsVHJ5VGV4dCA9IHRoaXMucmVxKCdtb2RhbC10cnktdGV4dCcpO1xuICAgIHRoaXMubW9kYWxJY29uID0gdGhpcy5yZXEoJ21vZGFsLWljb24nKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuXG4gICAgdGhpcy5nbG9zc2FyeU92ZXJsYXkgPSB0aGlzLnJlcSgnZ2xvc3NhcnktbW9kYWwnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdCA9IHRoaXMucmVxKCdnbG9zc2FyeS1saXN0Jyk7XG5cbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5ID0gdGhpcy5yZXEoJ3ZpY3RvcnktbW9kYWwnKTtcbiAgICB0aGlzLnZpY3RvcnlSYW5rID0gdGhpcy5yZXEoJ3ZpY3RvcnktcmFuaycpO1xuICAgIHRoaXMudmljdG9yeVNjb3JlID0gdGhpcy5yZXEoJ3ZpY3Rvcnktc2NvcmUnKTtcbiAgICB0aGlzLnZpY3RvcnlTY2FucyA9IHRoaXMucmVxKCd2aWN0b3J5LXNjYW5zJyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLnJlbmRlclN0YXRlKHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBhY3Rpb25WZXJiKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuaXNUb3VjaCA/ICdUYXAnIDogJ0NsaWNrJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnJlcSgnYnRuLXN0YXJ0LWd1aWRlZCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0R3VpZGVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLXN0YXJ0LXNhbmRib3gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydFNhbmRib3goKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVxKCdidG4tbWVudScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmdpbmUucmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmVuZ2luZS5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXEoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbmdpbmUuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXEoJ2J0bi1jbG9zZS1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbmdpbmUuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXEoJ2J0bi1tb2RhbC1vaycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbmdpbmUuZGlzbWlzc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLXZpY3RvcnktcmVwbGF5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmdpbmUuc3RhcnRHdWlkZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVxKCdidG4tdmljdG9yeS1zYW5kYm94JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmdpbmUuc3RhcnRTYW5kYm94KCk7XG4gICAgfSk7XG5cbiAgICAoT2JqZWN0LmtleXModGhpcy50b29sQnV0dG9ucykgYXMgQWN0aXZlVG9vbFtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICB0aGlzLnRvb2xCdXR0b25zW3Rvb2xdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVuZ2luZS5zZXRUb29sKHRvb2wpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBFbmdpbmUgbGlzdGVuZXJzXG4gICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlclN0YXRlKHNuYXApKTtcbiAgICB0aGlzLmVuZ2luZS5vbignY29uY2VwdE1vZGFsJywgKGNhcmQpID0+IHRoaXMucmVuZGVyQ29uY2VwdE1vZGFsKGNhcmQpKTtcbiAgICB0aGlzLmVuZ2luZS5vbigndG9hc3QnLCAobXNnLCB0b25lKSA9PiB0aGlzLnNob3dUb2FzdChtc2csIHRvbmUpKTtcbiAgICB0aGlzLmVuZ2luZS5vbigndmljdG9yeScsIChzdW1tYXJ5KSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlSYW5rLnRleHRDb250ZW50ID0gc3VtbWFyeS5yYW5rO1xuICAgICAgdGhpcy52aWN0b3J5U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3VtbWFyeS5zY29yZSk7XG4gICAgICB0aGlzLnZpY3RvcnlTY2Fucy50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuc2NhbnNVc2VkfSBOaWdodCR7c3VtbWFyeS5zY2Fuc1VzZWQgPT09IDEgPyAnJyA6ICdzJ31gO1xuICAgICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdBdWRpbyc7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIG11dGVkID8gJ1VubXV0ZSBBdWRpbycgOiAnTXV0ZSBBdWRpbycpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgR0xPU1NBUllfT1JERVIpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBFRFVDQVRJT05BTF9DT05DRVBUU1tpZF07XG4gICAgICBpZiAoIWNhcmQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSAnZ2xvc3NhcnktY2FyZCc7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2NhcmQudGVybX08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZXNjXCI+JHtjYXJkLnN1bW1hcnl9PC9wPlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LXJlYWxcIj48c3Ryb25nPkluIEFzdHJvbm9teTo8L3N0cm9uZz4gJHtjYXJkLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uY2VwdE1vZGFsKGNhcmQ6IENvbmNlcHRDYXJkIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghY2FyZCkge1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubW9kYWxCYWRnZS50ZXh0Q29udGVudCA9IGNhcmQuYmFkZ2U7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50ZXJtO1xuICAgIHRoaXMubW9kYWxTdW1tYXJ5LnRleHRDb250ZW50ID0gY2FyZC5zdW1tYXJ5O1xuICAgIHRoaXMubW9kYWxMaW5rLnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGRMaW5rO1xuICAgIGlmIChjYXJkLnRyeVRoaXMpIHtcbiAgICAgIHRoaXMubW9kYWxUcnlCb3guY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsVHJ5VGV4dC50ZXh0Q29udGVudCA9IGNhcmQudHJ5VGhpcztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbFRyeUJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgdGhpcy5tb2RhbEljb24uc3JjID1cbiAgICAgIGNhcmQuaWQgPT09ICdydWJpbl9zd2VlcCcgfHwgY2FyZC5pZCA9PT0gJ3NlbGVjdGlvbl9iaWFzJ1xuICAgICAgICA/ICdhc3NldHMvcnViaW5fb2JzZXJ2YXRvcnkucG5nJ1xuICAgICAgICA6ICdhc3NldHMvcGxhbmV0X25pbmUucG5nJztcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCB0b25lOiAnY3lhbicgfCAnYW1iZXInIHwgJ3Zpb2xldCcgfCAnZ3JlZW4nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc05hbWUgPSBgaHVkLXRvYXN0IHRvbmUtJHt0b25lfWA7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgNDUwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXRlKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKHRoaXMuZW5naW5lLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBUaXRsZSB2cyBQbGF5aW5nIHZpc2liaWxpdHlcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50aXRsZUJlc3RCYWRnZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHNuYXAuaGlnaFNjb3JlID4gMCA/IGBCZXN0IFNjb3JlOiAke3NuYXAuaGlnaFNjb3JlfSBcdTAwQjcgUmFuazogJHt0aGlzLmVuZ2luZS5iZXN0UmFua31gIDogJ1JlYWR5IGZvciBPdXRlci1TeXN0ZW0gSW52ZXN0aWdhdGlvbic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcblxuICAgIGlmIChzbmFwLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgdGhpcy5waGFzZUJhZGdlLnRleHRDb250ZW50ID0gJ1NBTkRCT1ggVFJBSU5JTkcgR1JJRCc7XG4gICAgICB0aGlzLmdvYWxUZXh0LnRleHRDb250ZW50ID0gJ0ZyZWUgTGFiOiBUZXN0IEdyYXZpdHkgV2VsbHMsIFNreS1CaWFzIENvbmVzICYgUnViaW4gU3dlZXBzJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbWV0YSA9IE1JU1NJT05fTUVUQVtzbmFwLm1pc3Npb25dO1xuICAgICAgdGhpcy5waGFzZUJhZGdlLnRleHRDb250ZW50ID0gbWV0YS5iYWRnZTtcbiAgICAgIHRoaXMuZ29hbFRleHQudGV4dENvbnRlbnQgPSBtZXRhLnNob3J0R29hbDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdG9vbCB0YWJzXG4gICAgKE9iamVjdC5rZXlzKHRoaXMudG9vbEJ1dHRvbnMpIGFzIEFjdGl2ZVRvb2xbXSkuZm9yRWFjaCgodG9vbCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy50b29sQnV0dG9uc1t0b29sXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5lbmdpbmUuaXNUb29sVW5sb2NrZWQodG9vbCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5hY3RpdmVUb29sID09PSB0b29sKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdW5sb2NrZWQpO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJUb29sQm9keShzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9vbEJvZHkoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB2ZXJiID0gdGhpcy5hY3Rpb25WZXJiKCk7XG4gICAgY29uc3QgZ3cgPSB0aGlzLmVuZ2luZS5ncmF2aXR5V2VsbDtcbiAgICBjb25zdCBzYiA9IHRoaXMuZW5naW5lLnNreUJpYXM7XG4gICAgY29uc3QgcmIgPSB0aGlzLmVuZ2luZS5ydWJpbjtcblxuICAgIC8vIEF2b2lkIHJlYnVpbGRpbmcgc2xpZGVycyB3aGlsZSB1c2VyIGlzIGFjdGl2ZWx5IGRyYWdnaW5nIGEgcmFuZ2UgaW5wdXRcbiAgICBjb25zdCBzdHJ1Y3RLZXkgPSBgJHtzbmFwLm1vZGV9OiR7c25hcC5taXNzaW9ufToke3NuYXAuYWN0aXZlVG9vbH06JHtyYi5idWRnZXRSZW1haW5pbmcgPT09IDB9OiR7Z3cubG9ja2VkSW59OiR7c2Iuc2ltdWxhdGlvblJ1bn1gO1xuICAgIGNvbnN0IGFjdGl2ZUVsID0gZG9jdW1lbnQuYWN0aXZlRWxlbWVudDtcbiAgICBjb25zdCBpc1JhbmdlRm9jdXNlZCA9IGFjdGl2ZUVsIGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBhY3RpdmVFbC50eXBlID09PSAncmFuZ2UnO1xuXG4gICAgaWYgKHN0cnVjdEtleSA9PT0gdGhpcy5sYXN0UmVuZGVyZWRUb29sS2V5ICYmIGlzUmFuZ2VGb2N1c2VkKSB7XG4gICAgICAvLyBKdXN0IHVwZGF0ZSBsaXZlIHRlbGVtZXRyeSBzcGFucyB3aXRob3V0IGNsb2JiZXJpbmcgdGhlIGFjdGl2ZSBzbGlkZXJcbiAgICAgIHRoaXMudXBkYXRlTGl2ZVJlYWRvdXRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGFzdFJlbmRlcmVkVG9vbEtleSA9IHN0cnVjdEtleTtcblxuICAgIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdzY2FuJykge1xuICAgICAgdGhpcy50b29sQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXRpdGxlXCI+Q29vcmRpbmF0ZSBSYWRhciBTY2FubmVyPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJwYW5lbC1oaW50XCI+JHt2ZXJifSBnbG93aW5nIDxzdHJvbmc+Y3lhbiBibGlwczwvc3Ryb25nPiB0byBtYXAgcmVhbCBFVE5PIG9yYml0cy4gJHt2ZXJifSBhbWJlciBzdHJlYWtzIG9yIHB1cnBsZSBjcm9zc2VzIHRvIGZpbHRlciBub2lzZS48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5FVE5PcyBNYXBwZWQ8L3NwYW4+PHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiIGlkPVwibGl2ZS1ldG5vc1wiPiR7c25hcC5tYXBwZWRDb3VudH0gLyAke3NuYXAudG90YWxFdG5vc308L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPk5vaXNlIEZpbHRlcmVkPC9zcGFuPjxzcGFuIGNsYXNzPVwic3RhdC1udW1cIiBpZD1cImxpdmUtbm9pc2VcIj4ke3NuYXAuZmlsdGVyZWROb2lzZUNvdW50fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVnZW5kLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4+PGkgY2xhc3M9XCJkb3QgZG90LWN5YW5cIj48L2k+RVROTyBBbm9tYWx5PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+PGkgY2xhc3M9XCJkb3QgZG90LWFtYmVyXCI+PC9pPkFzdGVyb2lkPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+PGkgY2xhc3M9XCJkb3QgZG90LXZpb2xldFwiPjwvaT5TdGF0aWM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHNuYXAubW9kZSA9PT0gJ3NhbmRib3gnXG4gICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJwcmVzZXQtcm93XCI+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibWluaS1idG5cIiBpZD1cInNiLWNsdXN0ZXJcIj5SZWFsIENsdXN0ZXI8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtaW5pLWJ0blwiIGlkPVwic2ItcmFuZG9tXCI+UmFuZG9tIFNreTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1pbmktYnRuXCIgaWQ9XCJzYi1yZXNldFwiPkNsZWFyIFJhZGFyPC9idXR0b24+XG4gICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5iaW5kU2FuZGJveFByZXNldHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5hY3RpdmVUb29sID09PSAnZ3Jhdml0eScpIHtcbiAgICAgIGNvbnN0IGFsaWduZWQgPSBndy5hbGlnbm1lbnRTY29yZSA+PSA4NTtcbiAgICAgIHRoaXMudG9vbEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC10aXRsZVwiPlBsYW5ldCBOaW5lIEdyYXZpdHkgV2VsbCBMYWI8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInBhbmVsLWhpbnRcIj5EcmFnIFBsYW5ldCBOaW5lIG9uIHRoZSByYWRhciBvciB0dW5lIHNsaWRlcnMgdG8gc2hlcGhlcmQgdGhlIGljeSBvcmJpdHMgaW50byBhbGlnbm1lbnQuPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuPk9yYml0YWwgQWxpZ25tZW50IE1hdGNoPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Ryb25nIGlkPVwibGl2ZS1hbGlnbi1wY3RcIiBjbGFzcz1cIiR7YWxpZ25lZCA/ICd0eHQtZ3JlZW4nIDogJ3R4dC1jeWFuJ31cIj4ke2d3LmFsaWdubWVudFNjb3JlfSU8L3N0cm9uZz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCI+XG4gICAgICAgICAgICAgIDxkaXYgaWQ9XCJsaXZlLWFsaWduLWJhclwiIGNsYXNzPVwibWV0ZXItZmlsbCAke2FsaWduZWQgPyAnZmlsbC1ncmVlbicgOiAnJ31cIiBzdHlsZT1cIndpZHRoOiR7Z3cuYWxpZ25tZW50U2NvcmV9JVwiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgICAgPGxhYmVsPlBsYW5ldCBNYXNzOiA8c3Ryb25nIGlkPVwibGl2ZS1tYXNzXCI+JHtndy5tYXNzRWFydGhzLnRvRml4ZWQoMSl9IE1cdTIyOTU8L3N0cm9uZz48L2xhYmVsPlxuICAgICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIGlkPVwicm5nLW1hc3NcIiBtaW49XCI1XCIgbWF4PVwiMTBcIiBzdGVwPVwiMC41XCIgdmFsdWU9XCIke2d3Lm1hc3NFYXJ0aHN9XCI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgICAgPGxhYmVsPk9yYml0IERpc3RhbmNlOiA8c3Ryb25nIGlkPVwibGl2ZS1kaXN0XCI+JHtndy5kaXN0YW5jZUF1fSBBVTwvc3Ryb25nPjwvbGFiZWw+XG4gICAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgaWQ9XCJybmctZGlzdFwiIG1pbj1cIjM1MFwiIG1heD1cIjY1MFwiIHN0ZXA9XCI1XCIgdmFsdWU9XCIke2d3LmRpc3RhbmNlQXV9XCI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgICAgPGxhYmVsPlNreSBBbmdsZTogPHN0cm9uZyBpZD1cImxpdmUtYW5nXCI+JHtndy5hbmdsZURlZ31cdTAwQjA8L3N0cm9uZz48L2xhYmVsPlxuICAgICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIGlkPVwicm5nLWFuZ1wiIG1pbj1cIjBcIiBtYXg9XCIzNTlcIiBzdGVwPVwiMVwiIHZhbHVlPVwiJHtndy5hbmdsZURlZ31cIj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgc25hcC5tb2RlID09PSAnZ3VpZGVkJyAmJiBzbmFwLm1pc3Npb24gPT09IDJcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuIGZ1bGwtYnRuICR7YWxpZ25lZCA/ICdwdWxzZS1nbG93JyA6ICcnfVwiIGlkPVwiYnRuLWxvY2stZ3Jhdml0eVwiPlxuICAgICAgICAgICAgICAgICAgJHthbGlnbmVkID8gJ0xvY2sgSW4gR3Jhdml0eSBNb2RlbCBcdTI3MTMnIDogJ1JlYWNoIDg1JSsgQWxpZ25tZW50J31cbiAgICAgICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwicHJlc2V0LXJvd1wiPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1pbmktYnRuXCIgaWQ9XCJzYi1zaGVwaGVyZFwiPk9wdGltYWwgOC41IE1cdTIyOTU8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtaW5pLWJ0blwiIGlkPVwic2ItcmFuZG9tXCI+U2NhdHRlcjwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IHJuZ01hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm5nLW1hc3MnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IHJuZ0Rpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm5nLWRpc3QnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IHJuZ0FuZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdybmctYW5nJykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgICBybmdNYXNzPy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbmdpbmUudXBkYXRlR3Jhdml0eVBhcmFtcyh7IG1hc3NFYXJ0aHM6IHBhcnNlRmxvYXQocm5nTWFzcy52YWx1ZSkgfSk7XG4gICAgICAgIHRoaXMudXBkYXRlTGl2ZVJlYWRvdXRzKCk7XG4gICAgICB9KTtcbiAgICAgIHJuZ0Rpc3Q/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVuZ2luZS51cGRhdGVHcmF2aXR5UGFyYW1zKHsgZGlzdGFuY2VBdTogcGFyc2VGbG9hdChybmdEaXN0LnZhbHVlKSB9KTtcbiAgICAgICAgdGhpcy51cGRhdGVMaXZlUmVhZG91dHMoKTtcbiAgICAgIH0pO1xuICAgICAgcm5nQW5nPy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbmdpbmUudXBkYXRlR3Jhdml0eVBhcmFtcyh7IGFuZ2xlRGVnOiBwYXJzZUZsb2F0KHJuZ0FuZy52YWx1ZSkgfSk7XG4gICAgICAgIHRoaXMudXBkYXRlTGl2ZVJlYWRvdXRzKCk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jay1ncmF2aXR5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVuZ2luZS5sb2NrSW5HcmF2aXR5SHlwb3RoZXNpcygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmJpbmRTYW5kYm94UHJlc2V0cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdiaWFzJykge1xuICAgICAgY29uc3QgYXVkaXRlZCA9IHNiLmNvbmVzLmZpbHRlcigoYykgPT4gYy5hdWRpdGVkKS5sZW5ndGg7XG4gICAgICB0aGlzLnRvb2xCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXNlY3Rpb25cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtdGl0bGVcIj5UZWxlc2NvcGUgU2t5LUJpYXMgQXVkaXQ8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInBhbmVsLWhpbnRcIj4ke3ZlcmJ9IGFtYmVyIDxzdHJvbmc+U3VydmV5IENvbmVzPC9zdHJvbmc+IG9uIHRoZSByYWRhciB0byBpbnNwZWN0IHBhc3QgdGVsZXNjb3BlIGNvdmVyYWdlLCB0aGVuIHRlc3QgaWYgYmxpbmQgc3BvdHMgZmFrZSB0aGUgY2x1c3Rlci48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5Db25lcyBBdWRpdGVkPC9zcGFuPjxzcGFuIGNsYXNzPVwic3RhdC1udW1cIj4ke2F1ZGl0ZWR9IC8gJHtzYi5jb25lcy5sZW5ndGh9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5CaWFzIEVmZmVjdDwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbnVtXCI+JHtzYi5zaW11bGF0aW9uUnVuID8gYH4ke3NiLmJpYXNFeHBsYWluZWRQY3R9JWAgOiAnUGVuZGluZyd9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWJ0biBmdWxsLWJ0blwiIGlkPVwiYnRuLXJ1bi1iaWFzXCI+XG4gICAgICAgICAgICAke3NiLnNpbXVsYXRpb25SdW4gPyAnUmUtUnVuIEJpYXMgU2ltdWxhdGlvbicgOiAnUnVuIFNreS1CaWFzIFNpbXVsYXRpb24nfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzZWNvbmRhcnktYnRuIGZ1bGwtYnRuXCIgaWQ9XCJidG4tdG9nZ2xlLWJpYXNcIj5cbiAgICAgICAgICAgICR7c2Iub3ZlcmxheVZpc2libGUgPyAnSGlkZSBTdXJ2ZXkgQ29uZXMnIDogJ1Nob3cgU3VydmV5IENvbmVzJ31cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydW4tYmlhcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbmdpbmUucnVuU2t5Qmlhc1NpbXVsYXRpb24oKTtcbiAgICAgIH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtYmlhcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbmdpbmUudG9nZ2xlU2t5Qmlhc092ZXJsYXkoKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdydWJpbicpIHtcbiAgICAgIHRoaXMudG9vbEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC10aXRsZVwiPlZlcmEgUnViaW4gU2t5IFN3ZWVwPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJwYW5lbC1oaW50XCI+JHt2ZXJifSBnbG93aW5nIG91dGVyIHNlY3RvcnMgKDM1MFx1MjAxMzY1MCBBVSkgb3Bwb3NpdGUgdGhlIEVUTk8gY2x1c3RlciB0byBodW50IFBsYW5ldCBOaW5lLjwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ncmlkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPlN1cnZleSBOaWdodHM8L3NwYW4+PHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiPiR7cmIuYnVkZ2V0UmVtYWluaW5nfSAvICR7cmIubWF4QnVkZ2V0fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+VGFyZ2V0IFN0YXR1czwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbnVtXCI+JHtyYi5wbGFuZXROaW5lRm91bmQgPyAnRk9VTkQhJyA6ICdTY2FubmluZyd9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktbG9nXCI+JHtyYi5sYXN0U2Nhbk1lc3NhZ2V9PC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHNuYXAubW9kZSA9PT0gJ2d1aWRlZCcgJiYgcmIuYnVkZ2V0UmVtYWluaW5nIDw9IDAgJiYgIXJiLnBsYW5ldE5pbmVGb3VuZFxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gZnVsbC1idG5cIiBpZD1cImJ0bi1ib251cy1uaWdodHNcIj5SZXF1ZXN0ICszIEJvbnVzIE5pZ2h0czwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ib251cy1uaWdodHMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5naW5lLmdyYW50Qm9udXNTdXJ2ZXlOaWdodHMoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGl2ZVJlYWRvdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGd3ID0gdGhpcy5lbmdpbmUuZ3Jhdml0eVdlbGw7XG4gICAgY29uc3QgYWxpZ25QY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1hbGlnbi1wY3QnKTtcbiAgICBjb25zdCBhbGlnbkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXZlLWFsaWduLWJhcicpO1xuICAgIGNvbnN0IG1hc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXZlLW1hc3MnKTtcbiAgICBjb25zdCBkaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1kaXN0Jyk7XG4gICAgY29uc3QgYW5nRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1hbmcnKTtcblxuICAgIGlmIChhbGlnblBjdCkge1xuICAgICAgYWxpZ25QY3QudGV4dENvbnRlbnQgPSBgJHtndy5hbGlnbm1lbnRTY29yZX0lYDtcbiAgICAgIGFsaWduUGN0LmNsYXNzTmFtZSA9IGd3LmFsaWdubWVudFNjb3JlID49IDg1ID8gJ3R4dC1ncmVlbicgOiAndHh0LWN5YW4nO1xuICAgIH1cbiAgICBpZiAoYWxpZ25CYXIpIHtcbiAgICAgIGFsaWduQmFyLnN0eWxlLndpZHRoID0gYCR7Z3cuYWxpZ25tZW50U2NvcmV9JWA7XG4gICAgICBhbGlnbkJhci5jbGFzc05hbWUgPSBgbWV0ZXItZmlsbCAke2d3LmFsaWdubWVudFNjb3JlID49IDg1ID8gJ2ZpbGwtZ3JlZW4nIDogJyd9YDtcbiAgICB9XG4gICAgaWYgKG1hc3NFbCkgbWFzc0VsLnRleHRDb250ZW50ID0gYCR7Z3cubWFzc0VhcnRocy50b0ZpeGVkKDEpfSBNXHUyMjk1YDtcbiAgICBpZiAoZGlzdEVsKSBkaXN0RWwudGV4dENvbnRlbnQgPSBgJHtndy5kaXN0YW5jZUF1fSBBVWA7XG4gICAgaWYgKGFuZ0VsKSBhbmdFbC50ZXh0Q29udGVudCA9IGAke2d3LmFuZ2xlRGVnfVx1MDBCMGA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTYW5kYm94UHJlc2V0cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ItY2x1c3RlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW5naW5lLmFwcGx5U2FuZGJveFByZXNldCgnY2x1c3RlcicpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ItcmFuZG9tJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUuYXBwbHlTYW5kYm94UHJlc2V0KCdyYW5kb20nKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLXNoZXBoZXJkJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUuYXBwbHlTYW5kYm94UHJlc2V0KCdzaGVwaGVyZCcpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ItcmVzZXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5hcHBseVNhbmRib3hQcmVzZXQoJ3Jlc2V0JykpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUmFkYXJFbmdpbmUgfSBmcm9tICcuL2NvcmUvZW5naW5lJztcbmltcG9ydCB7IFJhZGFyUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9yYWRhclJlbmRlcmVyJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgZGVnVG9SYWQgfSBmcm9tICcuL2NvcmUvcGh5c2ljcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIENoYWtyYSBQZXRjaCBmb250cyBzbyBDYW52YXMgdGV4dCByZW5kZXJzIGNsZWFubHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFkYXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBjb25zdCBzdGFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYWRhci1zdGFnZScpO1xuICBpZiAoIWNhbnZhcyB8fCAhc3RhZ2UpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3JhZGFyLWNhbnZhcyBvciAjcmFkYXItc3RhZ2UnKTtcbiAgfVxuXG4gIGNvbnN0IGVuZ2luZSA9IG5ldyBSYWRhckVuZ2luZSgpO1xuICBjb25zdCByZW5kZXJlciA9IG5ldyBSYWRhclJlbmRlcmVyKGNhbnZhcywgZW5naW5lKTtcbiAgbmV3IEh1ZENvbnRyb2xsZXIoZW5naW5lKTtcblxuICAvLyBQcmVsb2FkIGF1ZGlvIGFuZCBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICB2b2lkIGVuZ2luZS5hdWRpby5wcmVsb2FkKCk7XG4gIHZvaWQgZW5naW5lLmluaXRTdG9yYWdlKCk7XG5cbiAgLy8gUmVzcG9uc2l2ZSBjYW52YXMgc2l6aW5nXG4gIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCByZWN0ID0gc3RhZ2UuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgcmVuZGVyZXIucmVzaXplKHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KTtcbiAgfTtcbiAgaGFuZGxlUmVzaXplKCk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICBjb25zdCBybyA9IG5ldyBSZXNpemVPYnNlcnZlcihoYW5kbGVSZXNpemUpO1xuICByby5vYnNlcnZlKHN0YWdlKTtcblxuICAvLyBQb2ludGVyICYgdG91Y2ggaW50ZXJhY3Rpb24gb24gdGhlIHJhZGFyIGNhbnZhc1xuICBjb25zdCBpc05lYXJHcmF2aXR5SGFuZGxlID0gKHhBdTogbnVtYmVyLCB5QXU6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgIGlmIChlbmdpbmUuYWN0aXZlVG9vbCAhPT0gJ2dyYXZpdHknICYmICFlbmdpbmUuZ3Jhdml0eVdlbGwuZW5hYmxlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHJhZCA9IGRlZ1RvUmFkKGVuZ2luZS5ncmF2aXR5V2VsbC5hbmdsZURlZyk7XG4gICAgY29uc3QgZ3ggPSBNYXRoLmNvcyhyYWQpICogZW5naW5lLmdyYXZpdHlXZWxsLmRpc3RhbmNlQXU7XG4gICAgY29uc3QgZ3kgPSBNYXRoLnNpbihyYWQpICogZW5naW5lLmdyYXZpdHlXZWxsLmRpc3RhbmNlQXU7XG4gICAgcmV0dXJuIE1hdGguaHlwb3QoeEF1IC0gZ3gsIHlBdSAtIGd5KSA8IDc1O1xuICB9O1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGVuZ2luZS5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGF1ID0gcmVuZGVyZXIuc2NyZWVuVG9BdShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG5cbiAgICBpZiAoZW5naW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFlbmdpbmUuYWN0aXZlTW9kYWxDb25jZXB0SWQpIHtcbiAgICAgIGlmIChlbmdpbmUuYWN0aXZlVG9vbCA9PT0gJ2dyYXZpdHknICYmIChpc05lYXJHcmF2aXR5SGFuZGxlKGF1LngsIGF1LnkpIHx8IE1hdGguaHlwb3QoYXUueCwgYXUueSkgPj0gMjQwKSkge1xuICAgICAgICBlbmdpbmUuZHJhZ2dpbmdHcmF2aXR5ID0gdHJ1ZTtcbiAgICAgICAgY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgZW5naW5lLnNldEdyYXZpdHlXZWxsRnJvbVBvaW50KGF1LngsIGF1LnksIHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBlbmdpbmUuaGFuZGxlUmFkYXJUYXAoYXUueCwgYXUueSk7XG4gICAgfVxuICB9KTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgIGNvbnN0IGF1ID0gcmVuZGVyZXIuc2NyZWVuVG9BdShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgZW5naW5lLmhvdmVyZWRBdSA9IGF1O1xuICAgIGlmIChlbmdpbmUuZHJhZ2dpbmdHcmF2aXR5KSB7XG4gICAgICBlbmdpbmUuc2V0R3Jhdml0eVdlbGxGcm9tUG9pbnQoYXUueCwgYXUueSwgZmFsc2UpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgZW5kRHJhZyA9ICgpOiB2b2lkID0+IHtcbiAgICBlbmdpbmUuZHJhZ2dpbmdHcmF2aXR5ID0gZmFsc2U7XG4gIH07XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICBlbmdpbmUuaG92ZXJlZEF1ID0gbnVsbDtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChFbnRlci9TcGFjZS9Fc2NhcGUgZm9yIG1vZGFsIGRpc21pc3NhbCwgMS00IGZvciB0b29scylcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgfHwgZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgaWYgKGVuZ2luZS5hY3RpdmVNb2RhbENvbmNlcHRJZCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGVuZ2luZS5kaXNtaXNzTW9kYWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZW5naW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFlbmdpbmUuYWN0aXZlTW9kYWxDb25jZXB0SWQpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSBlbmdpbmUuc2V0VG9vbCgnc2NhbicpO1xuICAgICAgaWYgKGUua2V5ID09PSAnMicpIGVuZ2luZS5zZXRUb29sKCdncmF2aXR5Jyk7XG4gICAgICBpZiAoZS5rZXkgPT09ICczJykgZW5naW5lLnNldFRvb2woJ2JpYXMnKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzQnKSBlbmdpbmUuc2V0VG9vbCgncnViaW4nKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGVuZ2luZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZW5naW5lLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgcmVuZGVyZXIucmVuZGVyKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGVuZ2luZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgZW5naW5lLmVtaXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZW5naW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgZW5naW5lLmVtaXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgc3RhcnRHdWlkZWQoKSB7XG4gICAgICBlbmdpbmUuc3RhcnRHdWlkZWQoKTtcbiAgICB9LFxuICAgIHN0YXJ0U2FuZGJveCgpIHtcbiAgICAgIGVuZ2luZS5zdGFydFNhbmRib3goKTtcbiAgICB9LFxuICAgIHNldFRvb2wodG9vbCkge1xuICAgICAgZW5naW5lLnNldFRvb2wodG9vbCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBlbmdpbmUuZGlzbWlzc01vZGFsKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBNYWluIDYwZnBzIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBmcmFtZSA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgZW5naW5lLnN0ZXAoZHQpO1xuICAgIHJlbmRlcmVyLnJlbmRlcigpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FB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
