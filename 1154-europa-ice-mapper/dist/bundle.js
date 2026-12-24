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

  // ../tmp/pf-build-phaser-shim-jXiT4x/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jXiT4x/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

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

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/missionData.ts
  var MAX_FLYBYS = 49;
  var MAPPED_BIN_COUNT = 72;
  var SECTORS = [
    { name: "Sector 1: Orbital Insertion", startFlyby: 1, radSurgeStrength: 0.9, plumesEnabled: false, fluxLobeSpeed: 0 },
    { name: "Sector 2: Lineae Ridges", startFlyby: 3, radSurgeStrength: 1, plumesEnabled: false, fluxLobeSpeed: 0.12 },
    { name: "Sector 3: Radiation Surge", startFlyby: 7, radSurgeStrength: 1.2, plumesEnabled: true, fluxLobeSpeed: 0.22 },
    { name: "Sector 4: Cryovolcanic Plumes", startFlyby: 13, radSurgeStrength: 1.3, plumesEnabled: true, fluxLobeSpeed: 0.3 },
    { name: "Sector 5: Chaos Terrain", startFlyby: 21, radSurgeStrength: 1.42, plumesEnabled: true, fluxLobeSpeed: 0.38 },
    { name: "Sector 6: Magnetosphere Storm", startFlyby: 31, radSurgeStrength: 1.55, plumesEnabled: true, fluxLobeSpeed: 0.45 },
    { name: "Sector 7: Global Ocean Synthesis", startFlyby: 41, radSurgeStrength: 1.65, plumesEnabled: true, fluxLobeSpeed: 0.52 }
  ];
  function getSectorForFlyby(flybyNumber) {
    let current = SECTORS[0];
    for (const s of SECTORS) {
      if (flybyNumber >= s.startFlyby) current = s;
    }
    return current;
  }
  function createInitialPockets() {
    return [
      {
        id: "conamara",
        name: "Conamara Chaos",
        angleDeg: 35,
        thicknessKm: 6.4,
        oceanDepthKm: 102,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "Jumbled ice rafts frozen in place after warm ocean water welled up through fractures."
      },
      {
        id: "thera",
        name: "Thera Macula",
        angleDeg: 72,
        thicknessKm: 4.8,
        oceanDepthKm: 108,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "A collapsing reddish-brown ice basin sitting directly above a shallow saltwater lake."
      },
      {
        id: "pwyll",
        name: "Pwyll Impact Basin",
        angleDeg: 108,
        thicknessKm: 7.9,
        oceanDepthKm: 98,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "A fresh crater whose bright icy rays excavated clean frozen water from deep below."
      },
      {
        id: "moytura",
        name: "Moytura Linea",
        angleDeg: 145,
        thicknessKm: 5.5,
        oceanDepthKm: 104,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "A long double-ridge tectonic crack flexed daily by Jupiter\u2019s immense tidal pull."
      },
      {
        id: "rhadamanthys",
        name: "Rhadamanthys Rift",
        angleDeg: 182,
        thicknessKm: 4.3,
        oceanDepthKm: 112,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "Located on the Jupiter-facing side! Intense radiation, but one of the thinnest ice crusts on Europa."
      },
      {
        id: "minoe",
        name: "Minos Linea",
        angleDeg: 215,
        thicknessKm: 6.9,
        oceanDepthKm: 100,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "Intersecting rust-tinted ridges rich in hydrated magnesium and sodium salts."
      },
      {
        id: "tyre",
        name: "Tyre Multi-Ring",
        angleDeg: 248,
        thicknessKm: 5.1,
        oceanDepthKm: 106,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "Concentric shock rings from an ancient impact that nearly punched straight into the ocean."
      },
      {
        id: "castalia",
        name: "Castalia Macula",
        angleDeg: 278,
        thicknessKm: 7.4,
        oceanDepthKm: 99,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "Dark reddish mineral deposits cooked by Jupiter\u2019s charged particle radiation."
      },
      {
        id: "agenor",
        name: "Agenor Linea",
        angleDeg: 306,
        thicknessKm: 6.1,
        oceanDepthKm: 105,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "A bright 1,300-km-long strike-slip ice fault that may still be shifting today."
      },
      {
        id: "cadmus",
        name: "Cadmus Trench",
        angleDeg: 332,
        thicknessKm: 8.6,
        oceanDepthKm: 96,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "A deep trough where slabs of brittle surface ice subduct back into warmer convecting ice."
      },
      {
        id: "cilix",
        name: "Cilix Fracture",
        angleDeg: 12,
        thicknessKm: 8.2,
        oceanDepthKm: 97,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "Crisp criss-crossing fractures revealing warm convecting ice plumes beneath."
      },
      {
        id: "belus",
        name: "Belus Linea",
        angleDeg: 162,
        thicknessKm: 5.9,
        oceanDepthKm: 109,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "High-radiation rift zone showing strong radar reflections from liquid brine pockets."
      },
      {
        id: "talos",
        name: "Talos Dome",
        angleDeg: 232,
        thicknessKm: 7.1,
        oceanDepthKm: 101,
        hasPlume: false,
        discovered: false,
        plumeSampled: false,
        description: "An upwarped ice dome pushed skyward by buoyant warm ice rising from the ocean ceiling."
      },
      {
        id: "phocis",
        name: "Phocis Vent Field",
        angleDeg: 292,
        thicknessKm: 4.9,
        oceanDepthKm: 115,
        hasPlume: true,
        discovered: false,
        plumeSampled: false,
        description: "Faint water-vapor jets hint at active hydrothermal vents heating the rocky seafloor 115 km down."
      }
    ];
  }
  var EDU_POPUPS = {
    welcome: {
      id: "welcome",
      tag: "Interactive Tutorial \u2022 Step 1",
      title: "Flower-Petal Flybys Around Europa",
      body: 'Instead of circling Europa closely (where Jupiter\u2019s radiation would fry the spacecraft), your probe weaves 49 looping "flower-petal" orbits! Drag the glowing cyan aim handle (or use the sliders) to aim your closest dip, press Launch Flyby, then fire REASON Radar as you swoop past the ice.',
      fact: "Real Science: Beneath Europa\u2019s frozen crust is a global saltwater ocean ~100 km deep\u2014holding more than twice as much water as all of Earth\u2019s oceans combined!"
    },
    lineae: {
      id: "lineae",
      tag: "Geology Discovery",
      title: "Reddish-Brown Lineae Ridges",
      body: 'Notice the criss-crossing rust-colored streaks on Europa\u2019s ivory ice? Those are called "lineae" (pronounced LIN-ee-ay). As Europa orbits Jupiter, gravity squeezes and stretches the moon, cracking the ice so salty slush wells up and freezes.',
      fact: "K-12 Tip: Aim your radar pulses along fractured sectors to measure whether the ice shell is thick (15\u201325 km) or hiding a thin pocket (<10 km)!"
    },
    radiation: {
      id: "radiation",
      tag: "Hazard Warning",
      title: "Jupiter\u2019s Radiation Belt & Path Push",
      body: "The glowing RED GRID around Europa marks Jupiter\u2019s intense radiation belt\u2014strongest on the left (Jupiter-facing) side! Lingering inside heats up your Radiation Meter AND pushes your probe off its planned cyan path.",
      fact: "Flight Tip: Dip in just close enough to scan, then swing back out to safe space so your electronics cool down. If radiation hits 100%, the flyby fails!"
    },
    thin_ice: {
      id: "thin_ice",
      tag: "Breakthrough Scan!",
      title: "Thin Ice Pocket Located (<10 km)",
      body: "Your REASON ice-penetrating radar bounced off liquid saltwater less than 10 km below the surface! You just unlocked a detailed Subsurface Cross-Section cutaway diagram showing the ice shell and 100 km ocean beneath.",
      fact: "Why It Matters: Thin ice pockets are prime windows where nutrients from the surface can mix with the warm ocean below\u2014and where future missions might search for life!"
    },
    plume: {
      id: "plume",
      tag: "Ocean Chemistry Sampled!",
      title: "Water-Vapor Plume Captured",
      body: "You flew right through a faint geyser of water vapor erupting from a crack in Europa\u2019s ice! Your onboard mass spectrometer just analyzed ocean salts and organic molecules straight from space.",
      fact: 'Real Mission Workflow: Sampling plumes lets scientists "taste" Europa\u2019s hidden ocean without ever having to drill through miles of solid ice!'
    },
    upgrade: {
      id: "upgrade",
      tag: "Engineering Lab Unlocked",
      title: "Upgrade Your REASON Radar & Vault",
      body: "You\u2019ve collected enough Science Data to upgrade your spacecraft! Open the Upgrades panel at the top to widen your radar scan swath, speed up pulse recharge, or reinforce your titanium Radiation Vault.",
      fact: "Real Hardware: The real Europa Clipper carries a thick titanium-aluminum radiation vault to shield its computers from Jupiter\u2019s particle storms."
    }
  };
  var UPGRADE_DEFS = [
    {
      key: "swath",
      name: "REASON Radar Swath",
      desc: "Widens your ice-penetrating radar beam and scan reach to map more longitude per pulse.",
      costs: [120, 260, 450],
      effectLabel: (lvl) => `Beam Width: ${24 + lvl * 8}\xB0`
    },
    {
      key: "power",
      name: "Pulse Capacitor",
      desc: "Recharges radar pulses faster and boosts Science Data earned from every scan.",
      costs: [120, 250, 420],
      effectLabel: (lvl) => `Cooldown: ${(0.85 - lvl * 0.14).toFixed(2)}s`
    },
    {
      key: "shielding",
      name: "Titanium Radiation Vault",
      desc: "Reduces radiation buildup inside the red grid and resists orbital path perturbation.",
      costs: [140, 280, 480],
      effectLabel: (lvl) => `Shielding: -${lvl * 18}% Rad`
    }
  ];

  // src/systems/orbitalMath.ts
  var EUROPA_RADIUS_WORLD = 92;
  var RAD_ZONE_OUTER_WORLD = 235;
  var APOAPSIS_WORLD = 345;
  function periapsisKmToWorld(periapsisKm) {
    const t = Math.max(0, Math.min(1, (periapsisKm - 140) / (760 - 140)));
    return 122 + t * 128;
  }
  function worldRadiusToAltitudeKm(rWorld) {
    const distAboveSurface = Math.max(0, rWorld - EUROPA_RADIUS_WORLD);
    return Math.round(distAboveSurface / 128 * 620 + 40);
  }
  function worldToPeriapsisKm(rWorld) {
    const clamped = Math.max(122, Math.min(250, rWorld));
    const t = (clamped - 122) / 128;
    return Math.round((140 + t * (760 - 140)) / 10) * 10;
  }
  function samplePetalPoint(plan, u) {
    const rp = periapsisKmToWorld(plan.periapsisKm);
    const ra = APOAPSIS_WORLD;
    const a = (rp + ra) * 0.5;
    const e = (ra - rp) / (ra + rp);
    const p = a * (1 - e * e);
    const M = (u - 0.5) * Math.PI * 2;
    let E = M;
    for (let i = 0; i < 3; i++) {
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
    const sinNu = Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E) / (1 - e * Math.cos(E));
    const nu = Math.atan2(sinNu, cosNu);
    const r = p / (1 + e * Math.cos(nu));
    const periRad = plan.approachAngleDeg * Math.PI / 180;
    const angleRad = periRad + nu;
    return {
      x: Math.cos(angleRad) * r,
      y: Math.sin(angleRad) * r,
      r,
      angleRad
    };
  }
  function evaluateRadiationField(x, y, radSurgeStrength, fluxLobeAngleRad, shieldingLevel) {
    const r = Math.hypot(x, y);
    if (r <= 1) {
      return { inZone: true, intensity: 1.5, pushX: 0, pushY: 0, radRatePerSec: 45 };
    }
    const angle = Math.atan2(y, x);
    const jupiterFacing = (-Math.cos(angle) + 1) * 0.5;
    const lobeAlign = (Math.cos(angle - fluxLobeAngleRad) + 1) * 0.5;
    const localOuterR = RAD_ZONE_OUTER_WORLD + jupiterFacing * 28 + lobeAlign * 14;
    if (r >= localOuterR) {
      return { inZone: false, intensity: 0, pushX: 0, pushY: 0, radRatePerSec: 0 };
    }
    const depth = Math.max(0, Math.min(1, (localOuterR - r) / (localOuterR - EUROPA_RADIUS_WORLD)));
    const rawIntensity = (0.3 + depth * 0.95) * (0.78 + jupiterFacing * 0.45 + lobeAlign * 0.22) * radSurgeStrength;
    const shieldFactor = Math.max(0.42, 1 - shieldingLevel * 0.18);
    const radRatePerSec = rawIntensity * 16.5 * shieldFactor;
    const nx = x / r;
    const ny = y / r;
    const tx = -ny;
    const ty = nx;
    const perturbStrength = rawIntensity * 28 * shieldFactor;
    const pushX = (nx * 0.55 + 0.45 + tx * 0.35) * perturbStrength;
    const pushY = (ny * 0.55 + ty * 0.35) * perturbStrength;
    return {
      inZone: true,
      intensity: rawIntensity,
      pushX,
      pushY,
      radRatePerSec
    };
  }
  function predictOrbitRisk(plan, radSurgeStrength, fluxLobeAngleRad, shieldingLevel) {
    let totalRad = 0;
    const samples = 24;
    const approxDuration = 11.5;
    const dt = approxDuration / samples;
    for (let i = 0; i <= samples; i++) {
      const pt = samplePetalPoint(plan, i / samples);
      const field = evaluateRadiationField(pt.x, pt.y, radSurgeStrength, fluxLobeAngleRad, shieldingLevel);
      totalRad += field.radRatePerSec * dt;
    }
    if (totalRad >= 68) return "HIGH";
    if (totalRad >= 32) return "MODERATE";
    return "LOW";
  }
  function shortestAngleDeg(a, b) {
    let d = ((b - a + 180) % 360 + 360) % 360 - 180;
    return d;
  }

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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/systems/saveSystem.ts
  var SAVE_KEY = "europa_ice_mapper_save_v1";
  var HIGH_SCORE_KEY = "europa_ice_mapper_high_score";
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      flybyNumber: 1,
      score: 0,
      scienceData: 0,
      discoveredPocketIds: [],
      sampledPlumeIds: [],
      mappedBins: new Array(MAPPED_BIN_COUNT).fill(0),
      upgrades: { swath: 0, power: 0, shielding: 0 },
      seenPopups: [],
      completedPetals: [],
      highScore: 0
    };
  }
  async function loadMissionSave() {
    const def = createDefaultSave();
    const raw = await loadState(SAVE_KEY, null);
    const storedHigh = await loadState(HIGH_SCORE_KEY, 0);
    const safeHigh = Number.isFinite(storedHigh) ? Math.max(0, storedHigh) : 0;
    if (!raw || typeof raw !== "object") {
      def.highScore = safeHigh;
      return { save: def, hasExistingRun: false };
    }
    const bins = Array.isArray(raw.mappedBins) && raw.mappedBins.length === MAPPED_BIN_COUNT ? raw.mappedBins.map((v) => v ? 1 : 0) : def.mappedBins;
    const upg = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : def.upgrades;
    const clampLvl = (n) => Number.isFinite(n) ? Math.max(0, Math.min(3, Math.floor(Number(n)))) : 0;
    const save = {
      schemaVersion: 1,
      flybyNumber: Number.isFinite(raw.flybyNumber) ? Math.max(1, Math.min(49, Math.floor(Number(raw.flybyNumber)))) : 1,
      score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(Number(raw.score))) : 0,
      scienceData: Number.isFinite(raw.scienceData) ? Math.max(0, Math.floor(Number(raw.scienceData))) : 0,
      discoveredPocketIds: Array.isArray(raw.discoveredPocketIds) ? raw.discoveredPocketIds.filter((s) => typeof s === "string") : [],
      sampledPlumeIds: Array.isArray(raw.sampledPlumeIds) ? raw.sampledPlumeIds.filter((s) => typeof s === "string") : [],
      mappedBins: bins,
      upgrades: {
        swath: clampLvl(upg.swath),
        power: clampLvl(upg.power),
        shielding: clampLvl(upg.shielding)
      },
      seenPopups: Array.isArray(raw.seenPopups) ? raw.seenPopups.filter((s) => typeof s === "string") : [],
      completedPetals: Array.isArray(raw.completedPetals) ? raw.completedPetals.filter(
        (p) => Boolean(p) && Number.isFinite(p.angleDeg) && Number.isFinite(p.periapsisKm)
      ).slice(0, 49) : [],
      highScore: Math.max(safeHigh, Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0)
    };
    const hasExistingRun = save.flybyNumber > 1 || save.score > 0 || save.discoveredPocketIds.length > 0;
    return { save, hasExistingRun };
  }
  async function saveMissionCheckpoint(save) {
    const high = Math.max(save.highScore, save.score);
    save.highScore = high;
    await Promise.all([
      saveState(SAVE_KEY, save),
      saveState(HIGH_SCORE_KEY, high)
    ]);
  }
  async function clearMissionRun() {
    await deleteState(SAVE_KEY);
  }
  function bindMissionAutoSave(getSnapshot) {
    return registerAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.score)
        };
      },
      { intervalMs: 12e3 }
    );
  }

  // src/scenes/OrbitalScene.ts
  var OrbitalScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    saveData = createDefaultSave();
    pockets = createInitialPockets();
    plumes = [];
    // Screen & Flight State
    screen = "title";
    phase = "plan";
    paused = false;
    timeWarp = 1;
    elapsed = 0;
    // Plan & Orbital Flight State
    plan = { approachAngleDeg: 35, periapsisKm: 360 };
    flybyU = 0;
    // 0..1 progress along flower-petal orbit
    flybyDurationSec = 11.5;
    probeX = 0;
    probeY = 0;
    probeVx = 0;
    probeVy = 0;
    perturbOffsetX = 0;
    perturbOffsetY = 0;
    perturbVelX = 0;
    perturbVelY = 0;
    lastPushX = 0;
    lastPushY = 0;
    radiation = 0;
    // 0..100
    peakRadiation = 0;
    inRadiationZone = false;
    lastIceKm = null;
    radarCooldown = 0;
    radarMaxCooldown = 0.85;
    fluxLobeAngle = 0;
    // Per-flyby stats
    flybyScienceEarned = 0;
    flybyPocketsFound = 0;
    flybyPlumesSampled = 0;
    flybyNewPocketId = null;
    liveTrail = [];
    pulses = [];
    callouts = [];
    // Display Objects
    bgSprite;
    europaSprite;
    probeSprite;
    radGridGfx;
    petalsGfx;
    planGfx;
    surfaceOverlayGfx;
    plumeGfx;
    pulseGfx;
    aimHandleGfx;
    // Dragging Aim Handle
    draggingAim = false;
    hudEmitAccum = 0;
    onResizeBound;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    configure(audio, initialSave) {
      this.audio = audio;
      this.hydrateSave(initialSave);
    }
    hydrateSave(data) {
      this.saveData = structuredClone(data);
      this.pockets = createInitialPockets();
      for (const p of this.pockets) {
        p.discovered = this.saveData.discoveredPocketIds.includes(p.id);
        p.plumeSampled = this.saveData.sampledPlumeIds.includes(p.id);
      }
      this.refreshPlumesForFlyby();
    }
    getSaveSnapshot() {
      return structuredClone(this.saveData);
    }
    getPockets() {
      return this.pockets;
    }
    getUpgrades() {
      return { ...this.saveData.upgrades };
    }
    getScienceData() {
      return this.saveData.scienceData;
    }
    preload() {
      this.load.image("space_backdrop", "assets/backgrounds/space_backdrop.png");
      this.load.image("europa_planet", "assets/sprites/europa_planet.png");
      this.load.image("clipper_probe", "assets/sprites/clipper_probe.png");
    }
    create() {
      this.paused = false;
      this.draggingAim = false;
      this.pulses = [];
      this.callouts = [];
      this.liveTrail = [];
      this.bgSprite = this.add.image(0, 0, "space_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.radGridGfx = this.add.graphics().setDepth(2);
      this.petalsGfx = this.add.graphics().setDepth(3);
      this.planGfx = this.add.graphics().setDepth(4);
      this.europaSprite = this.add.image(0, 0, "europa_planet").setOrigin(0.5, 0.5).setDepth(5);
      const europaScale = EUROPA_RADIUS_WORLD * 2 / 504;
      this.europaSprite.setScale(europaScale);
      this.surfaceOverlayGfx = this.add.graphics().setDepth(6);
      this.plumeGfx = this.add.graphics().setDepth(7);
      this.pulseGfx = this.add.graphics().setDepth(8);
      this.aimHandleGfx = this.add.graphics().setDepth(9);
      this.probeSprite = this.add.image(0, 0, "clipper_probe").setOrigin(0.5, 0.5).setDepth(10);
      this.probeSprite.setScale(0.26);
      this.resetProbeToPlanStart();
      this.refreshPlumesForFlyby();
      this.layoutWorld(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutWorld(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio?.unlockAndStartBgm();
        if (this.phase === "plan") {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          const dist = Math.hypot(worldPt.x, worldPt.y);
          if (dist > EUROPA_RADIUS_WORLD * 0.7 && dist < APOAPSIS_WORLD * 1.15) {
            this.draggingAim = true;
            this.updatePlanFromWorldPoint(worldPt.x, worldPt.y);
          }
        } else if (this.phase === "flying") {
          this.fireRadar();
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingAim || this.phase !== "plan" || this.paused) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updatePlanFromWorldPoint(worldPt.x, worldPt.y);
      });
      this.input.on("pointerup", () => {
        this.draggingAim = false;
      });
      this.emitTelemetry();
    }
    layoutWorld(w, h) {
      const cam = this.cameras?.main;
      if (!cam) return;
      const isPortrait = h > w;
      const usableW = Math.max(240, w - 24);
      const usableH = Math.max(220, h - (isPortrait ? 220 : 155));
      const zoom = Math.min(usableW / 760, usableH / 720);
      cam.setZoom(Math.max(0.32, Math.min(1.35, zoom)));
      const yOffset = isPortrait ? 18 : 14;
      cam.centerOn(0, yOffset);
      if (this.bgSprite) {
        const worldViewW = w / cam.zoom;
        const worldViewH = h / cam.zoom;
        const bgScale = Math.max(worldViewW / 2048, worldViewH / 1024) * 1.06;
        this.bgSprite.setPosition(0, yOffset).setScale(bgScale);
      }
    }
    // --- Public Control API ---
    startMission(continueRun) {
      this.audio?.unlockAndStartBgm();
      if (!continueRun) {
        const prevHigh = this.saveData.highScore;
        this.hydrateSave(createDefaultSave());
        this.saveData.highScore = prevHigh;
      }
      this.screen = "playing";
      this.phase = "plan";
      this.paused = false;
      this.radiation = 0;
      this.lastIceKm = null;
      this.suggestNextUnmappedAngle();
      this.resetProbeToPlanStart();
      this.emitTelemetry();
      this.triggerEduPopupOnce("welcome");
    }
    setPlan(angleDeg, periapsisKm) {
      const normAngle = (Math.round(angleDeg) % 360 + 360) % 360;
      const clampedPeri = Math.max(140, Math.min(760, Math.round(periapsisKm / 10) * 10));
      this.plan = { approachAngleDeg: normAngle, periapsisKm: clampedPeri };
      if (this.phase === "plan") {
        this.resetProbeToPlanStart();
      }
      this.emitTelemetry();
    }
    toggleTimeWarp() {
      this.timeWarp = this.timeWarp === 1 ? 2 : 1;
      this.audio?.play("click", { volume: 0.45 });
      this.emitTelemetry();
    }
    setPaused(p) {
      this.paused = p;
    }
    launchFlyby() {
      if (this.screen !== "playing" || this.phase !== "plan") return;
      this.audio?.unlockAndStartBgm();
      this.audio?.play("launch", { volume: 0.7 });
      this.phase = "flying";
      this.flybyU = 0;
      this.perturbOffsetX = 0;
      this.perturbOffsetY = 0;
      this.perturbVelX = 0;
      this.perturbVelY = 0;
      this.lastPushX = 0;
      this.lastPushY = 0;
      this.radiation = 0;
      this.peakRadiation = 0;
      this.inRadiationZone = false;
      this.lastIceKm = null;
      this.flybyScienceEarned = 0;
      this.flybyPocketsFound = 0;
      this.flybyPlumesSampled = 0;
      this.flybyNewPocketId = null;
      this.liveTrail = [];
      this.radarCooldown = 0;
      this.radarMaxCooldown = Math.max(0.4, 0.85 - this.saveData.upgrades.power * 0.14);
      for (const pl of this.plumes) {
        pl.sampledThisFlyby = false;
      }
      this.resetProbeToPlanStart();
      this.emitTelemetry();
    }
    fireRadar() {
      if (this.screen !== "playing" || this.phase !== "flying" || this.paused) return false;
      if (this.radarCooldown > 0) return false;
      this.radarCooldown = this.radarMaxCooldown;
      this.audio?.play("radar", { volume: 0.7, jitter: 0.06 });
      const aimAngle = Math.atan2(-this.probeY, -this.probeX);
      const swathDeg = 26 + this.saveData.upgrades.swath * 8;
      const maxRadius = 245 + this.saveData.upgrades.swath * 28;
      this.pulses.push({
        x: this.probeX,
        y: this.probeY,
        aimAngle,
        coneHalfRad: swathDeg * 0.5 * Math.PI / 180,
        radius: 18,
        maxRadius,
        alpha: 1,
        evaluated: false
      });
      this.emitTelemetry();
      return true;
    }
    purchaseUpgrade(key) {
      const def = UPGRADE_DEFS.find((u) => u.key === key);
      if (!def) return false;
      const lvl = this.saveData.upgrades[key];
      if (lvl >= 3) return false;
      const cost = def.costs[lvl];
      if (this.saveData.scienceData < cost) return false;
      this.saveData.scienceData -= cost;
      this.saveData.upgrades[key] = lvl + 1;
      this.audio?.play("thinIce", { volume: 0.65 });
      void saveMissionCheckpoint(this.saveData);
      this.bus.emit("saveChanged", this.getSaveSnapshot());
      this.emitTelemetry();
      return true;
    }
    advanceToNextFlyby(wasFailure) {
      if (!wasFailure) {
        if (this.saveData.flybyNumber >= MAX_FLYBYS) {
          this.screen = "gameover";
          this.phase = "summary";
          this.bus.emit("missionComplete", this.getSaveSnapshot());
          this.emitTelemetry();
          return;
        }
        this.saveData.flybyNumber += 1;
        this.suggestNextUnmappedAngle();
      }
      this.phase = "plan";
      this.radiation = 0;
      this.inRadiationZone = false;
      this.liveTrail = [];
      this.refreshPlumesForFlyby();
      this.resetProbeToPlanStart();
      this.emitTelemetry();
      if (this.saveData.flybyNumber === 2) {
        this.triggerEduPopupOnce("lineae");
      } else if (this.saveData.scienceData >= 120) {
        this.triggerEduPopupOnce("upgrade");
      }
    }
    // --- Simulation Loop ---
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step used both by Phaser update() and window.game.sim(seconds).
     */
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.europaSprite) {
        this.europaSprite.rotation += dt * 0.018;
      }
      const sector = getSectorForFlyby(this.saveData.flybyNumber);
      if (!this.paused) {
        this.fluxLobeAngle += dt * sector.fluxLobeSpeed;
      }
      for (const pl of this.plumes) {
        pl.phase += dt * 1.4;
      }
      if (this.screen === "playing" && !this.paused) {
        if (this.phase === "flying") {
          const simDt = dt * this.timeWarp;
          this.stepOrbitalFlight(simDt, sector.radSurgeStrength);
        }
        this.stepRadarPulses(dt * this.timeWarp);
        this.stepCallouts(dt);
      }
      this.renderRadiationGrid(sector.radSurgeStrength);
      this.renderCompletedPetals();
      this.renderPlannedAndLiveTrajectories();
      this.renderSurfaceOverlay();
      this.renderPlumes();
      this.renderRadarPulses();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.08) {
        this.hudEmitAccum = 0;
        this.emitTelemetry();
      }
    }
    stepOrbitalFlight(dt, radSurgeStrength) {
      if (this.radarCooldown > 0) {
        this.radarCooldown = Math.max(0, this.radarCooldown - dt);
      }
      const prevX = this.probeX;
      const prevY = this.probeY;
      this.flybyU += dt / this.flybyDurationSec;
      const uClamped = Math.min(1, this.flybyU);
      const nominal = samplePetalPoint(this.plan, uClamped);
      const field = evaluateRadiationField(
        nominal.x + this.perturbOffsetX,
        nominal.y + this.perturbOffsetY,
        radSurgeStrength,
        this.fluxLobeAngle,
        this.saveData.upgrades.shielding
      );
      this.inRadiationZone = field.inZone;
      this.lastPushX = field.pushX;
      this.lastPushY = field.pushY;
      if (field.inZone) {
        this.triggerEduPopupOnce("radiation");
        this.radiation = Math.min(100, this.radiation + field.radRatePerSec * dt);
        this.peakRadiation = Math.max(this.peakRadiation, this.radiation);
        this.perturbVelX += field.pushX * dt;
        this.perturbVelY += field.pushY * dt;
        if (field.intensity > 0.45) {
          this.audio?.play("radWarn", { volume: 0.42, minGapMs: 550 });
        }
        if (Math.sin(this.elapsed * 22) > 0.35) {
          this.probeSprite.setTint(16734826).setTintMode(import_phaser.default.TintModes.FILL);
        } else {
          this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      } else {
        this.radiation = Math.max(0, this.radiation - 6.5 * dt);
        this.perturbVelX *= Math.pow(0.28, dt);
        this.perturbVelY *= Math.pow(0.28, dt);
        this.perturbOffsetX *= Math.pow(0.45, dt);
        this.perturbOffsetY *= Math.pow(0.45, dt);
        this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      this.perturbOffsetX += this.perturbVelX * dt;
      this.perturbOffsetY += this.perturbVelY * dt;
      const maxOffset = 78;
      const offMag = Math.hypot(this.perturbOffsetX, this.perturbOffsetY);
      if (offMag > maxOffset) {
        this.perturbOffsetX = this.perturbOffsetX / offMag * maxOffset;
        this.perturbOffsetY = this.perturbOffsetY / offMag * maxOffset;
      }
      this.probeX = nominal.x + this.perturbOffsetX;
      this.probeY = nominal.y + this.perturbOffsetY;
      const distFromCenter = Math.hypot(this.probeX, this.probeY);
      const minSafeR = EUROPA_RADIUS_WORLD + 16;
      if (distFromCenter < minSafeR && distFromCenter > 1e-3) {
        this.probeX = this.probeX / distFromCenter * minSafeR;
        this.probeY = this.probeY / distFromCenter * minSafeR;
      }
      this.probeVx = (this.probeX - prevX) / Math.max(dt, 1e-3);
      this.probeVy = (this.probeY - prevY) / Math.max(dt, 1e-3);
      if (Math.hypot(this.probeVx, this.probeVy) > 2) {
        const heading = Math.atan2(this.probeVy, this.probeVx);
        this.probeSprite.setRotation(heading + Math.PI / 2);
      }
      this.probeSprite.setPosition(this.probeX, this.probeY);
      const lastPt = this.liveTrail[this.liveTrail.length - 1];
      if (!lastPt || Math.hypot(this.probeX - lastPt.x, this.probeY - lastPt.y) > 7) {
        this.liveTrail.push({ x: this.probeX, y: this.probeY, inRad: field.inZone });
      }
      this.checkPlumeSampling();
      if (this.radiation >= 100) {
        this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        this.phase = "failed";
        this.audio?.play("fail", { volume: 0.75 });
        const rec = {
          flybyNumber: this.saveData.flybyNumber,
          approachAngleDeg: this.plan.approachAngleDeg,
          periapsisKm: this.plan.periapsisKm,
          scienceEarned: 0,
          peakRadiation: 100,
          pocketsFound: 0,
          plumesSampled: 0
        };
        this.emitTelemetry();
        this.bus.emit("flybySummary", rec, true, null);
        return;
      }
      if (this.flybyU >= 1) {
        this.completeFlyby();
      }
    }
    checkPlumeSampling() {
      const r = Math.hypot(this.probeX, this.probeY);
      const probeAngleDeg = (Math.atan2(this.probeY, this.probeX) * 180 / Math.PI + 360) % 360;
      for (const pl of this.plumes) {
        if (!pl.active || pl.sampledThisFlyby) continue;
        const dAng = Math.abs(shortestAngleDeg(probeAngleDeg, pl.angleDeg));
        if (dAng <= 13 && r <= EUROPA_RADIUS_WORLD + pl.heightWorld + 22) {
          pl.sampledThisFlyby = true;
          const pocket = this.pockets.find((p) => p.id === pl.pocketId);
          const firstTime = pocket ? !pocket.plumeSampled : false;
          if (pocket && firstTime) {
            pocket.plumeSampled = true;
            if (!this.saveData.sampledPlumeIds.includes(pocket.id)) {
              this.saveData.sampledPlumeIds.push(pocket.id);
            }
            if (!pocket.discovered) {
              pocket.discovered = true;
              if (!this.saveData.discoveredPocketIds.includes(pocket.id)) {
                this.saveData.discoveredPocketIds.push(pocket.id);
                this.flybyNewPocketId = pocket.id;
              }
            }
          }
          const bonus = firstTime ? 110 : 45;
          this.flybyScienceEarned += bonus;
          this.saveData.scienceData += bonus;
          this.saveData.score += bonus * 2;
          this.flybyPlumesSampled += 1;
          this.audio?.play("plume", { volume: 0.8 });
          this.spawnCallout(this.probeX, this.probeY - 18, `PLUME SAMPLED! +${bonus} DATA`, "#7ef9ff");
          this.triggerEduPopupOnce("plume");
        }
      }
    }
    stepRadarPulses(dt) {
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.radius += 340 * dt;
        p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);
        const distToCenter = Math.hypot(p.x, p.y);
        const distToSurface = Math.max(10, distToCenter - EUROPA_RADIUS_WORLD);
        if (!p.evaluated && p.radius >= distToSurface) {
          p.evaluated = true;
          if (distToSurface <= p.maxRadius) {
            this.evaluateRadarScan(p, distToSurface);
          } else {
            this.spawnCallout(p.x, p.y - 16, "OUT OF RADAR RANGE", "#9db7cf");
          }
        }
        if (p.radius >= p.maxRadius) {
          this.pulses.splice(i, 1);
        }
      }
    }
    evaluateRadarScan(pulse, distToSurface) {
      const subAngleDeg = (Math.atan2(pulse.y, pulse.x) * 180 / Math.PI + 360) % 360;
      const swathHalfDeg = 12 + this.saveData.upgrades.swath * 4;
      const powerMult = 1 + this.saveData.upgrades.power * 0.2;
      let newlyMappedBins = 0;
      for (let b = 0; b < MAPPED_BIN_COUNT; b++) {
        const binDeg = b / MAPPED_BIN_COUNT * 360;
        if (Math.abs(shortestAngleDeg(subAngleDeg, binDeg)) <= swathHalfDeg) {
          if (this.saveData.mappedBins[b] === 0) {
            this.saveData.mappedBins[b] = 1;
            newlyMappedBins++;
          }
        }
      }
      let foundPocket = null;
      for (const pk of this.pockets) {
        if (Math.abs(shortestAngleDeg(subAngleDeg, pk.angleDeg)) <= swathHalfDeg) {
          foundPocket = pk;
          break;
        }
      }
      const surfRad = subAngleDeg * Math.PI / 180;
      const sx = Math.cos(surfRad) * (EUROPA_RADIUS_WORLD + 8);
      const sy = Math.sin(surfRad) * (EUROPA_RADIUS_WORLD + 8);
      if (foundPocket) {
        this.lastIceKm = foundPocket.thicknessKm;
        if (!foundPocket.discovered) {
          foundPocket.discovered = true;
          this.saveData.discoveredPocketIds.push(foundPocket.id);
          this.flybyPocketsFound += 1;
          this.flybyNewPocketId = foundPocket.id;
          const reward = Math.round(95 * powerMult);
          this.flybyScienceEarned += reward;
          this.saveData.scienceData += reward;
          this.saveData.score += reward * 2;
          this.audio?.play("thinIce", { volume: 0.85 });
          this.spawnCallout(sx, sy, `THIN ICE ${foundPocket.thicknessKm} km! +${reward}`, "#38e0ff");
          this.triggerEduPopupOnce("thin_ice");
        } else {
          const rescan = Math.round(14 * powerMult);
          this.flybyScienceEarned += rescan;
          this.saveData.scienceData += rescan;
          this.saveData.score += rescan;
          this.spawnCallout(sx, sy, `${foundPocket.thicknessKm} km ICE (+${rescan})`, "#9af1ff");
        }
      } else {
        const thickKm = +(15.5 + Math.abs(Math.sin(subAngleDeg * 0.08)) * 7.8).toFixed(1);
        this.lastIceKm = thickKm;
        const distBonus = distToSurface < 95 ? 1.25 : 1;
        const reward = Math.round((newlyMappedBins * 11 + 8) * powerMult * distBonus);
        this.flybyScienceEarned += reward;
        this.saveData.scienceData += reward;
        this.saveData.score += reward;
        const label = newlyMappedBins > 0 ? `MAPPED ${thickKm} km (+${reward})` : `ICE ${thickKm} km (+${reward})`;
        this.spawnCallout(sx, sy, label, "#f3efe6");
      }
    }
    completeFlyby() {
      this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.phase = "summary";
      this.audio?.play("complete", { volume: 0.75 });
      this.saveData.completedPetals.push({
        angleDeg: this.plan.approachAngleDeg,
        periapsisKm: this.plan.periapsisKm
      });
      const safeBonus = 25;
      this.flybyScienceEarned += safeBonus;
      this.saveData.scienceData += safeBonus;
      this.saveData.score += safeBonus;
      void saveMissionCheckpoint(this.saveData);
      this.bus.emit("saveChanged", this.getSaveSnapshot());
      const rec = {
        flybyNumber: this.saveData.flybyNumber,
        approachAngleDeg: this.plan.approachAngleDeg,
        periapsisKm: this.plan.periapsisKm,
        scienceEarned: this.flybyScienceEarned,
        peakRadiation: Math.round(this.peakRadiation),
        pocketsFound: this.flybyPocketsFound,
        plumesSampled: this.flybyPlumesSampled
      };
      this.emitTelemetry();
      this.bus.emit("flybySummary", rec, false, this.flybyNewPocketId);
    }
    // --- Helpers ---
    triggerEduPopupOnce(id) {
      if (this.saveData.seenPopups.includes(id)) return;
      this.saveData.seenPopups.push(id);
      this.bus.emit("eduPopup", id);
    }
    suggestNextUnmappedAngle() {
      const undiscovered = this.pockets.find((p) => !p.discovered);
      if (undiscovered) {
        this.plan.approachAngleDeg = Math.round(undiscovered.angleDeg);
        return;
      }
      this.plan.approachAngleDeg = (this.plan.approachAngleDeg + 28) % 360;
    }
    refreshPlumesForFlyby() {
      const sector = getSectorForFlyby(this.saveData.flybyNumber);
      const plumePockets = this.pockets.filter((p) => p.hasPlume);
      this.plumes = plumePockets.map((p, idx) => ({
        pocketId: p.id,
        angleDeg: p.angleDeg,
        heightWorld: 82 + idx % 3 * 16,
        active: sector.plumesEnabled && ((idx + this.saveData.flybyNumber) % 2 === 0 || this.saveData.flybyNumber >= 13),
        phase: idx * 1.1,
        sampledThisFlyby: false
      }));
    }
    resetProbeToPlanStart() {
      const start = samplePetalPoint(this.plan, 0);
      const next = samplePetalPoint(this.plan, 0.02);
      this.probeX = start.x;
      this.probeY = start.y;
      this.probeVx = next.x - start.x;
      this.probeVy = next.y - start.y;
      if (this.probeSprite) {
        this.probeSprite.setPosition(this.probeX, this.probeY);
        this.probeSprite.setRotation(Math.atan2(this.probeVy, this.probeVx) + Math.PI / 2);
        this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
    }
    updatePlanFromWorldPoint(wx, wy) {
      const angleDeg = (Math.atan2(wy, wx) * 180 / Math.PI + 360) % 360;
      const r = Math.hypot(wx, wy);
      const periKm = worldToPeriapsisKm(r);
      this.setPlan(angleDeg, periKm);
    }
    spawnCallout(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#030a15",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.callouts.push({ text: txt, vy: -28, life: 0, maxLife: 1.5 });
    }
    stepCallouts(dt) {
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
    }
    // --- Vector / Shader-like Rendering Layers ---
    renderRadiationGrid(radSurgeStrength) {
      const g = this.radGridGfx;
      g.clear();
      const pulse = 0.78 + 0.22 * Math.sin(this.elapsed * 2.4);
      const baseAlpha = this.inRadiationZone ? 0.34 : 0.19;
      const rings = [132, 168, 204, RAD_ZONE_OUTER_WORLD];
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const baseR = rings[rIdx];
        const isOuter = rIdx === rings.length - 1;
        g.lineStyle(
          isOuter ? 2.2 : 1.1,
          16726866,
          (isOuter ? baseAlpha * 1.7 : baseAlpha) * pulse
        );
        g.beginPath();
        const segs = 64;
        for (let i = 0; i <= segs; i++) {
          const a = i / segs * Math.PI * 2;
          const jup = (-Math.cos(a) + 1) * 0.5;
          const lobe = (Math.cos(a - this.fluxLobeAngle) + 1) * 0.5;
          const r = baseR + jup * 26 + lobe * 12;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.strokePath();
      }
      const spokes = 24;
      for (let i = 0; i < spokes; i++) {
        const a = i / spokes * Math.PI * 2;
        const jup = (-Math.cos(a) + 1) * 0.5;
        const lobe = (Math.cos(a - this.fluxLobeAngle) + 1) * 0.5;
        const outerR = RAD_ZONE_OUTER_WORLD + jup * 26 + lobe * 12;
        const spokeAlpha = (0.12 + jup * 0.16 + lobe * 0.08) * pulse * Math.min(1.3, radSurgeStrength);
        g.lineStyle(1, 16726866, spokeAlpha);
        g.beginPath();
        g.moveTo(Math.cos(a) * (EUROPA_RADIUS_WORLD + 6), Math.sin(a) * (EUROPA_RADIUS_WORLD + 6));
        g.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        g.strokePath();
      }
      g.fillStyle(16722244, (0.06 + (this.inRadiationZone ? 0.05 : 0)) * pulse);
      g.fillCircle(-24, 0, RAD_ZONE_OUTER_WORLD + 8);
    }
    renderCompletedPetals() {
      const g = this.petalsGfx;
      g.clear();
      if (this.saveData.completedPetals.length === 0) return;
      g.lineStyle(1.3, 3727615, 0.22);
      for (const petal of this.saveData.completedPetals) {
        g.beginPath();
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const pt = samplePetalPoint(
            { approachAngleDeg: petal.angleDeg, periapsisKm: petal.periapsisKm },
            i / steps
          );
          if (i === 0) g.moveTo(pt.x, pt.y);
          else g.lineTo(pt.x, pt.y);
        }
        g.strokePath();
      }
    }
    renderPlannedAndLiveTrajectories() {
      const g = this.planGfx;
      const h = this.aimHandleGfx;
      g.clear();
      h.clear();
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        if (i % 2 === 1) continue;
        const p1 = samplePetalPoint(this.plan, i / steps);
        const p2 = samplePetalPoint(this.plan, (i + 0.72) / steps);
        const isClose = p1.r < RAD_ZONE_OUTER_WORLD;
        g.lineStyle(
          this.phase === "plan" ? 2.6 : 1.8,
          isClose && this.phase === "plan" ? 7533055 : 3727615,
          this.phase === "plan" ? 0.85 : 0.38
        );
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
      if (this.phase === "plan" && this.screen === "playing") {
        const peri = samplePetalPoint(this.plan, 0.5);
        const pulseR = 11 + Math.sin(this.elapsed * 5) * 2.5;
        h.lineStyle(2.5, 3727615, 0.95);
        h.strokeCircle(peri.x, peri.y, pulseR);
        h.fillStyle(3727615, 0.35);
        h.fillCircle(peri.x, peri.y, 7);
        const a = this.plan.approachAngleDeg * Math.PI / 180;
        h.lineStyle(1.4, 3727615, 0.55);
        h.beginPath();
        h.moveTo(Math.cos(a) * EUROPA_RADIUS_WORLD, Math.sin(a) * EUROPA_RADIUS_WORLD);
        h.lineTo(peri.x, peri.y);
        h.strokePath();
      }
      if (this.liveTrail.length > 1) {
        for (let i = 1; i < this.liveTrail.length; i++) {
          const a = this.liveTrail[i - 1];
          const b = this.liveTrail[i];
          g.lineStyle(3, b.inRad ? 16734826 : 6485503, 0.9);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokePath();
        }
      }
      if (this.phase === "flying" && this.inRadiationZone) {
        const mag = Math.hypot(this.lastPushX, this.lastPushY);
        if (mag > 4) {
          const len = Math.min(58, 18 + mag * 0.9);
          const nx = this.lastPushX / mag;
          const ny = this.lastPushY / mag;
          const ex = this.probeX + nx * len;
          const ey = this.probeY + ny * len;
          h.lineStyle(3, 16729433, 0.95);
          h.beginPath();
          h.moveTo(this.probeX, this.probeY);
          h.lineTo(ex, ey);
          h.strokePath();
          h.fillStyle(16729433, 1);
          h.fillCircle(ex, ey, 4);
        }
      }
    }
    renderSurfaceOverlay() {
      const g = this.surfaceOverlayGfx;
      g.clear();
      const rimR = EUROPA_RADIUS_WORLD + 3;
      const stepRad = Math.PI * 2 / MAPPED_BIN_COUNT;
      g.lineStyle(4, 3727615, 0.85);
      for (let b = 0; b < MAPPED_BIN_COUNT; b++) {
        if (!this.saveData.mappedBins[b]) continue;
        const a0 = b * stepRad - stepRad * 0.5;
        const a1 = a0 + stepRad;
        g.beginPath();
        g.arc(0, 0, rimR, a0, a1, false);
        g.strokePath();
      }
      for (const pk of this.pockets) {
        const rad = pk.angleDeg * Math.PI / 180;
        const px = Math.cos(rad) * (EUROPA_RADIUS_WORLD - 6);
        const py = Math.sin(rad) * (EUROPA_RADIUS_WORLD - 6);
        if (pk.discovered) {
          const s = 5.5 + Math.sin(this.elapsed * 4 + pk.angleDeg) * 1.2;
          g.fillStyle(3727615, 0.95);
          g.beginPath();
          g.moveTo(px, py - s);
          g.lineTo(px + s, py);
          g.lineTo(px, py + s);
          g.lineTo(px - s, py);
          g.closePath();
          g.fillPath();
        } else {
          g.fillStyle(16763479, 0.45 + 0.25 * Math.sin(this.elapsed * 3 + pk.angleDeg));
          g.fillCircle(px, py, 3.2);
        }
      }
    }
    renderPlumes() {
      const g = this.plumeGfx;
      g.clear();
      for (const pl of this.plumes) {
        if (!pl.active) continue;
        const rad = pl.angleDeg * Math.PI / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const tx = -sin;
        const ty = cos;
        const baseX = cos * EUROPA_RADIUS_WORLD;
        const baseY = sin * EUROPA_RADIUS_WORLD;
        const tipR = EUROPA_RADIUS_WORLD + pl.heightWorld;
        const tipX = cos * tipR;
        const tipY = sin * tipR;
        const spread = 20 + Math.sin(pl.phase * 2) * 4;
        const alpha = pl.sampledThisFlyby ? 0.18 : 0.34 + 0.14 * Math.sin(pl.phase * 3);
        g.fillStyle(10221311, alpha);
        g.beginPath();
        g.moveTo(baseX - tx * 3, baseY - ty * 3);
        g.lineTo(tipX - tx * spread, tipY - ty * spread);
        g.lineTo(tipX + tx * spread, tipY + ty * spread);
        g.lineTo(baseX + tx * 3, baseY + ty * 3);
        g.closePath();
        g.fillPath();
        for (let m = 0; m < 4; m++) {
          const t = (pl.phase * 0.45 + m * 0.25) % 1;
          const mr = EUROPA_RADIUS_WORLD + t * pl.heightWorld;
          const jitter = Math.sin(pl.phase * 4 + m * 2.1) * (t * 10);
          g.fillStyle(15269375, (1 - t) * 0.75);
          g.fillCircle(cos * mr + tx * jitter, sin * mr + ty * jitter, 2.2 * (1 - t * 0.5));
        }
      }
    }
    renderRadarPulses() {
      const g = this.pulseGfx;
      g.clear();
      for (const p of this.pulses) {
        const a0 = p.aimAngle - p.coneHalfRad;
        const a1 = p.aimAngle + p.coneHalfRad;
        g.fillStyle(3727615, p.alpha * 0.18);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.arc(p.x, p.y, p.radius, a0, a1, false);
        g.closePath();
        g.fillPath();
        g.lineStyle(3, 7402495, p.alpha * 0.95);
        g.beginPath();
        g.arc(p.x, p.y, p.radius, a0, a1, false);
        g.strokePath();
      }
    }
    // --- Telemetry Snapshot ---
    getTelemetrySnapshot() {
      const sector = getSectorForFlyby(this.saveData.flybyNumber);
      const mappedBinsCount = this.saveData.mappedBins.reduce((s, v) => s + v, 0);
      const mappedPercent = Math.round(mappedBinsCount / MAPPED_BIN_COUNT * 100);
      const r = Math.hypot(this.probeX, this.probeY);
      return {
        screen: this.screen,
        phase: this.phase,
        flybyNumber: this.saveData.flybyNumber,
        maxFlybys: MAX_FLYBYS,
        sectorName: sector.name,
        score: this.saveData.score,
        scienceData: this.saveData.scienceData,
        mappedPercent,
        radiation: Math.round(this.radiation),
        inRadiationZone: this.inRadiationZone,
        perturbationMag: Math.hypot(this.lastPushX, this.lastPushY),
        altitudeKm: worldRadiusToAltitudeKm(r),
        lastIceKm: this.lastIceKm,
        radarCooldownRatio: this.radarMaxCooldown > 0 ? this.radarCooldown / this.radarMaxCooldown : 0,
        pocketsFoundCount: this.pockets.filter((p) => p.discovered).length,
        totalPockets: this.pockets.length,
        plumesSampledCount: this.pockets.filter((p) => p.plumeSampled).length,
        timeWarp: this.timeWarp,
        plan: { ...this.plan },
        predictedRisk: predictOrbitRisk(
          this.plan,
          sector.radSurgeStrength,
          this.fluxLobeAngle,
          this.saveData.upgrades.shielding
        )
      };
    }
    getPlayerDebug() {
      return {
        x: Math.round(this.probeX * 10) / 10,
        y: Math.round(this.probeY * 10) / 10,
        vx: Math.round(this.probeVx * 10) / 10,
        vy: Math.round(this.probeVy * 10) / 10,
        altitudeKm: worldRadiusToAltitudeKm(Math.hypot(this.probeX, this.probeY))
      };
    }
    emitTelemetry() {
      this.bus.emit("telemetry", this.getTelemetrySnapshot());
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

  // src/systems/audioSystem.ts
  var AudioSystem = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "europa_ice_mapper_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_orbital.mp3",
        radar: "assets/audio/radar_ping.wav",
        plume: "assets/audio/plume_sample.wav",
        thinIce: "assets/audio/thin_ice_found.wav",
        radWarn: "assets/audio/rad_warn.wav",
        launch: "assets/audio/launch.wav",
        complete: "assets/audio/flyby_complete.wav",
        click: "assets/audio/ui_click.wav",
        fail: "assets/audio/mission_fail.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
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
  };

  // src/ui/crossSectionRenderer.ts
  function renderCrossSectionDiagram(canvas, pocket) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 660;
    const cssH = canvas.clientHeight || 260;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const w = cssW;
    const h = cssH;
    const spaceGrad = ctx.createLinearGradient(0, 0, 0, h);
    spaceGrad.addColorStop(0, "#040a16");
    spaceGrad.addColorStop(0.24, "#08182e");
    spaceGrad.addColorStop(1, "#030812");
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(56, 224, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 20; gy < h; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    const surfaceY = h * 0.24;
    const thickIceBottomY = h * 0.48;
    const thinDepthFrac = Math.max(0.22, Math.min(0.45, pocket.thicknessKm / 22));
    const thinPocketBottomY = surfaceY + (thickIceBottomY - surfaceY) * thinDepthFrac;
    const oceanBottomY = h * 0.84;
    const oceanGrad = ctx.createLinearGradient(0, thinPocketBottomY, 0, oceanBottomY);
    oceanGrad.addColorStop(0, "#0d6f94");
    oceanGrad.addColorStop(0.35, "#084b6e");
    oceanGrad.addColorStop(0.85, "#052b47");
    oceanGrad.addColorStop(1, "#041d33");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, surfaceY + 4, w, oceanBottomY - surfaceY);
    ctx.strokeStyle = "rgba(56, 224, 255, 0.22)";
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 4; row++) {
      const wy = thickIceBottomY + 18 + row * ((oceanBottomY - thickIceBottomY - 26) / 4);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const y = wy + Math.sin(x * 0.028 + row * 1.4) * 3.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const rockGrad = ctx.createLinearGradient(0, oceanBottomY, 0, h);
    rockGrad.addColorStop(0, "#3a2d2b");
    rockGrad.addColorStop(1, "#1d1616");
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(0, oceanBottomY + 4);
    for (let x = 0; x <= w; x += 24) {
      const bump = Math.sin(x * 0.045) * 4 + Math.cos(x * 0.09) * 2;
      ctx.lineTo(x, oceanBottomY + bump);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    const ventXs = [w * 0.34, w * 0.56, w * 0.76];
    for (const vx of ventXs) {
      ctx.fillStyle = "#5c423a";
      ctx.beginPath();
      ctx.moveTo(vx - 9, oceanBottomY + 5);
      ctx.lineTo(vx - 3, oceanBottomY - 12);
      ctx.lineTo(vx + 3, oceanBottomY - 12);
      ctx.lineTo(vx + 9, oceanBottomY + 5);
      ctx.closePath();
      ctx.fill();
      const vGrad = ctx.createLinearGradient(vx, oceanBottomY - 12, vx, oceanBottomY - 52);
      vGrad.addColorStop(0, "rgba(255, 165, 80, 0.65)");
      vGrad.addColorStop(0.5, "rgba(56, 224, 255, 0.35)");
      vGrad.addColorStop(1, "rgba(56, 224, 255, 0)");
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(vx - 3, oceanBottomY - 12);
      ctx.quadraticCurveTo(vx - 14, oceanBottomY - 34, vx - 6, oceanBottomY - 52);
      ctx.lineTo(vx + 10, oceanBottomY - 52);
      ctx.quadraticCurveTo(vx + 14, oceanBottomY - 30, vx + 3, oceanBottomY - 12);
      ctx.closePath();
      ctx.fill();
    }
    const pocketCenterX = w * 0.52;
    const pocketHalfW = w * 0.16;
    const iceGrad = ctx.createLinearGradient(0, surfaceY, 0, thickIceBottomY);
    iceGrad.addColorStop(0, "#f3efe6");
    iceGrad.addColorStop(0.45, "#d9e7ee");
    iceGrad.addColorStop(1, "#7bb8cf");
    ctx.fillStyle = iceGrad;
    ctx.beginPath();
    ctx.moveTo(0, surfaceY);
    ctx.lineTo(w, surfaceY);
    ctx.lineTo(w, thickIceBottomY);
    for (let x = w; x >= 0; x -= 8) {
      const dist = Math.abs(x - pocketCenterX);
      let y = thickIceBottomY + Math.sin(x * 0.03) * 2.5;
      if (dist < pocketHalfW * 1.4) {
        const bell = Math.cos(dist / (pocketHalfW * 1.4) * (Math.PI * 0.5));
        const smooth = bell * bell;
        y = thickIceBottomY - (thickIceBottomY - thinPocketBottomY) * smooth;
      }
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b85a35";
    ctx.lineWidth = 2;
    const crackXs = [w * 0.18, w * 0.36, pocketCenterX - 18, pocketCenterX + 8, w * 0.74, w * 0.88];
    for (const cx of crackXs) {
      ctx.beginPath();
      ctx.moveTo(cx, surfaceY);
      ctx.lineTo(cx + 8, surfaceY + 12);
      ctx.lineTo(cx - 4, surfaceY + 24);
      ctx.stroke();
    }
    ctx.strokeStyle = "#38e0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const dist = Math.abs(x - pocketCenterX);
      let y = thickIceBottomY + Math.sin(x * 0.03) * 2.5;
      if (dist < pocketHalfW * 1.4) {
        const bell = Math.cos(dist / (pocketHalfW * 1.4) * (Math.PI * 0.5));
        const smooth = bell * bell;
        y = thickIceBottomY - (thickIceBottomY - thinPocketBottomY) * smooth;
      }
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const beamGrad = ctx.createLinearGradient(pocketCenterX, 6, pocketCenterX, thinPocketBottomY + 22);
    beamGrad.addColorStop(0, "rgba(56, 224, 255, 0.5)");
    beamGrad.addColorStop(1, "rgba(56, 224, 255, 0.04)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(pocketCenterX - 6, 8);
    ctx.lineTo(pocketCenterX + 6, 8);
    ctx.lineTo(pocketCenterX + 46, thinPocketBottomY + 20);
    ctx.lineTo(pocketCenterX - 46, thinPocketBottomY + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 224, 255, 0.75)";
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(pocketCenterX, 8, i * 24, Math.PI * 0.35, Math.PI * 0.65);
      ctx.stroke();
    }
    if (pocket.hasPlume) {
      const pGrad = ctx.createLinearGradient(pocketCenterX, surfaceY, pocketCenterX, 6);
      pGrad.addColorStop(0, "rgba(180, 248, 255, 0.85)");
      pGrad.addColorStop(1, "rgba(56, 224, 255, 0.0)");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(pocketCenterX - 3, surfaceY);
      ctx.lineTo(pocketCenterX - 24, 8);
      ctx.lineTo(pocketCenterX + 24, 8);
      ctx.lineTo(pocketCenterX + 3, surfaceY);
      ctx.closePath();
      ctx.fill();
    }
    const compact = w < 440;
    const rulerW = compact ? 52 : 64;
    ctx.fillStyle = "rgba(7, 17, 32, 0.82)";
    ctx.fillRect(6, 8, rulerW, h - 16);
    ctx.strokeStyle = "rgba(56, 224, 255, 0.35)";
    ctx.strokeRect(6, 8, rulerW, h - 16);
    ctx.font = compact ? '10px "Space Mono", monospace' : '11px "Space Mono", monospace';
    ctx.fillStyle = "#9db7cf";
    ctx.textAlign = "left";
    ctx.fillText("0 km", 11, surfaceY + 4);
    ctx.fillText(`${pocket.thicknessKm}km`, 11, thinPocketBottomY + 4);
    if (!compact || Math.abs(thickIceBottomY - thinPocketBottomY) > 14) {
      ctx.fillText("22 km", 11, thickIceBottomY + 4);
    }
    ctx.fillText(`${pocket.oceanDepthKm}km`, 11, oceanBottomY + 4);
    const labelCenterX = rulerW + (w - rulerW) * 0.5;
    const maxLabelW = w - rulerW - 18;
    ctx.font = compact ? '700 11px "Chakra Petch", sans-serif' : '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = "#03111f";
    ctx.textAlign = "center";
    ctx.fillText("FRACTURED IVORY ICE & LINEAE", labelCenterX, surfaceY + 16, maxLabelW);
    const isThin = pocket.thicknessKm < 10;
    ctx.fillStyle = "#38e0ff";
    ctx.font = compact ? '700 12px "Chakra Petch", sans-serif' : '700 13px "Chakra Petch", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      isThin ? `THIN ICE POCKET: ${pocket.thicknessKm} km` : `BASELINE ICE SHELL: ${pocket.thicknessKm} km`,
      labelCenterX,
      Math.max(surfaceY - 8, 20),
      maxLabelW
    );
    ctx.fillStyle = "#baf4ff";
    ctx.font = compact ? '700 12px "Chakra Petch", sans-serif' : '700 14px "Chakra Petch", sans-serif';
    const oceanMidY = (thickIceBottomY + oceanBottomY) * 0.52;
    if (compact) {
      ctx.fillText(`GLOBAL SALTWATER OCEAN (${pocket.oceanDepthKm} km)`, labelCenterX, oceanMidY - 7, maxLabelW);
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#7ef9ff";
      ctx.fillText("2\xD7 ALL EARTH'S OCEANS", labelCenterX, oceanMidY + 9, maxLabelW);
    } else {
      ctx.fillText(
        `GLOBAL SALTWATER OCEAN (${pocket.oceanDepthKm} km DEEP \u2014 2\xD7 EARTH'S OCEANS)`,
        labelCenterX,
        oceanMidY,
        maxLabelW
      );
    }
    ctx.fillStyle = "#e8c4b0";
    ctx.font = compact ? '700 11px "Chakra Petch", sans-serif' : '700 12px "Chakra Petch", sans-serif';
    ctx.fillText("HYDROTHERMAL SEAFLOOR VENTS & MANTLE", labelCenterX, h - 10, maxLabelW);
  }

  // src/ui/hudController.ts
  var HudController = class {
    scene;
    audio;
    activeModal = "none";
    pendingEduQueue = [];
    lastSummaryFailed = false;
    lastUnlockedPocketId = null;
    selectedCsPocketId = null;
    gamepadRafId = 0;
    prevGamepadA = false;
    prevGamepadB = false;
    // DOM Elements
    titleScreen = document.getElementById("title-screen");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    uiRoot = document.getElementById("ui-root");
    hudFlyby = document.getElementById("hud-flyby");
    hudMapped = document.getElementById("hud-mapped");
    hudData = document.getElementById("hud-data");
    hudRadPct = document.getElementById("hud-rad-pct");
    hudRadFill = document.getElementById("hud-rad-fill");
    hudCsCount = document.getElementById("hud-cs-count");
    statusBanner = document.getElementById("status-banner");
    btnCrossSection = document.getElementById("btn-cross-section");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnMute = document.getElementById("btn-mute");
    deckPlan = document.getElementById("deck-plan");
    deckFlight = document.getElementById("deck-flight");
    sliderAngle = document.getElementById("slider-angle");
    sliderPeriapsis = document.getElementById("slider-periapsis");
    valAngle = document.getElementById("val-angle");
    valPeriapsis = document.getElementById("val-periapsis");
    planRisk = document.getElementById("plan-risk");
    planTip = document.getElementById("plan-tip");
    btnLaunch = document.getElementById("btn-launch");
    valAlt = document.getElementById("val-alt");
    valIce = document.getElementById("val-ice");
    valPockets = document.getElementById("val-pockets");
    btnWarp = document.getElementById("btn-warp");
    btnFireRadar = document.getElementById("btn-fire-radar");
    // Modals
    modalEdu = document.getElementById("modal-edu");
    eduTag = document.getElementById("edu-tag");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduFact = document.getElementById("edu-fact");
    btnEduClose = document.getElementById("btn-edu-close");
    modalCs = document.getElementById("modal-cs");
    csTitle = document.getElementById("cs-title");
    csTabs = document.getElementById("cs-tabs");
    csCanvas = document.getElementById("cs-canvas");
    csDesc = document.getElementById("cs-desc");
    btnCsClose = document.getElementById("btn-cs-close");
    modalUpgrades = document.getElementById("modal-upgrades");
    upgData = document.getElementById("upg-data");
    upgradeGrid = document.getElementById("upgrade-grid");
    btnUpgClose = document.getElementById("btn-upg-close");
    modalSummary = document.getElementById("modal-summary");
    sumTag = document.getElementById("sum-tag");
    sumTitle = document.getElementById("sum-title");
    sumBody = document.getElementById("sum-body");
    sumScience = document.getElementById("sum-science");
    sumRad = document.getElementById("sum-rad");
    sumPockets = document.getElementById("sum-pockets");
    sumPlumes = document.getElementById("sum-plumes");
    btnSumCs = document.getElementById("btn-sum-cs");
    btnSumNext = document.getElementById("btn-sum-next");
    constructor(scene, audio, hasExistingRun) {
      this.scene = scene;
      this.audio = audio;
      if (hasExistingRun) {
        this.btnContinue.classList.remove("hidden");
        this.btnStart.textContent = "New Mission";
      }
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.planTip.textContent = "Drag the glowing cyan aim handle around Europa or use sliders.";
        this.btnFireRadar.textContent = "TAP: FIRE RADAR";
      } else {
        this.btnFireRadar.textContent = "FIRE RADAR (SPACE)";
      }
      this.bindEvents();
      this.bindSceneEvents();
      this.syncMuteButton();
      this.startGamepadPolling();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("launch", { volume: 0.65 });
        void clearMissionRun();
        this.titleScreen.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
        this.scene.startMission(false);
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("launch", { volume: 0.65 });
        this.titleScreen.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
        this.scene.startMission(true);
      });
      this.sliderAngle.addEventListener("input", () => {
        this.scene.setPlan(Number(this.sliderAngle.value), Number(this.sliderPeriapsis.value));
      });
      this.sliderPeriapsis.addEventListener("input", () => {
        this.scene.setPlan(Number(this.sliderAngle.value), Number(this.sliderPeriapsis.value));
      });
      this.btnLaunch.addEventListener("click", () => {
        this.scene.launchFlyby();
      });
      this.btnFireRadar.addEventListener("click", () => {
        this.scene.fireRadar();
      });
      this.btnWarp.addEventListener("click", () => {
        this.scene.toggleTimeWarp();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnCrossSection.addEventListener("click", () => {
        this.audio.play("click");
        this.openCrossSectionModal(this.selectedCsPocketId);
      });
      this.btnUpgrades.addEventListener("click", () => {
        this.audio.play("click");
        this.openUpgradesModal();
      });
      this.btnEduClose.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      this.btnCsClose.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      this.btnUpgClose.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      this.btnSumCs.addEventListener("click", () => {
        this.audio.play("click");
        this.modalSummary.classList.add("hidden");
        this.openCrossSectionModal(this.lastUnlockedPocketId);
      });
      this.btnSumNext.addEventListener("click", () => {
        this.audio.play("click");
        const failed = this.lastSummaryFailed;
        this.closeModal();
        this.scene.advanceToNextFlyby(failed);
      });
      window.addEventListener("keydown", (e) => {
        if (e.code === "KeyM") {
          this.audio.toggleMute();
          this.syncMuteButton();
          return;
        }
        if (this.activeModal !== "none") {
          if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
            e.preventDefault();
            if (this.activeModal === "summary") {
              this.btnSumNext.click();
            } else {
              this.closeModal();
            }
          }
          return;
        }
        const snap = this.scene.getTelemetrySnapshot();
        if (snap.screen !== "playing") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.btnStart.click();
          }
          return;
        }
        if (snap.phase === "plan") {
          if (e.code === "ArrowLeft" || e.code === "KeyA") {
            e.preventDefault();
            this.scene.setPlan(snap.plan.approachAngleDeg - 6, snap.plan.periapsisKm);
          } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            e.preventDefault();
            this.scene.setPlan(snap.plan.approachAngleDeg + 6, snap.plan.periapsisKm);
          } else if (e.code === "ArrowUp" || e.code === "KeyW") {
            e.preventDefault();
            this.scene.setPlan(snap.plan.approachAngleDeg, snap.plan.periapsisKm + 20);
          } else if (e.code === "ArrowDown" || e.code === "KeyS") {
            e.preventDefault();
            this.scene.setPlan(snap.plan.approachAngleDeg, snap.plan.periapsisKm - 20);
          } else if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.scene.launchFlyby();
          }
        } else if (snap.phase === "flying") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.scene.fireRadar();
          } else if (e.code === "KeyT" || e.code === "ShiftLeft") {
            this.scene.toggleTimeWarp();
          }
        }
      });
    }
    bindSceneEvents() {
      this.scene.bus.on("telemetry", (snap) => {
        this.renderTelemetry(snap);
      });
      this.scene.bus.on("eduPopup", (popupId) => {
        if (this.activeModal === "none") {
          this.openEduModal(popupId);
        } else {
          this.pendingEduQueue.push(popupId);
        }
      });
      this.scene.bus.on("flybySummary", (rec, failed, newPocketId) => {
        this.openSummaryModal(rec, failed, newPocketId);
      });
      this.scene.bus.on("missionComplete", (save) => {
        this.openMissionCompleteModal(save);
      });
    }
    renderTelemetry(snap) {
      this.hudFlyby.textContent = `${snap.flybyNumber} / ${snap.maxFlybys}`;
      this.hudMapped.textContent = `${snap.mappedPercent}%`;
      this.hudData.textContent = `${snap.scienceData}`;
      this.hudRadPct.textContent = `${snap.radiation}%`;
      this.hudRadFill.style.width = `${snap.radiation}%`;
      this.hudCsCount.textContent = `${snap.pocketsFoundCount}`;
      if (snap.radiation >= 70) {
        this.hudRadPct.className = "hud-val danger";
      } else if (snap.radiation >= 35) {
        this.hudRadPct.className = "hud-val gold";
      } else {
        this.hudRadPct.className = "hud-val";
      }
      if (snap.phase === "flying" && snap.inRadiationZone) {
        this.statusBanner.classList.remove("hidden");
      } else {
        this.statusBanner.classList.add("hidden");
      }
      if (snap.phase === "plan") {
        this.deckPlan.classList.remove("hidden");
        this.deckFlight.classList.add("hidden");
        this.sliderAngle.value = String(snap.plan.approachAngleDeg);
        this.sliderPeriapsis.value = String(snap.plan.periapsisKm);
        this.valAngle.textContent = `${snap.plan.approachAngleDeg}\xB0`;
        this.valPeriapsis.textContent = `${snap.plan.periapsisKm} km`;
        this.planRisk.textContent = snap.predictedRisk;
        this.planRisk.className = snap.predictedRisk === "HIGH" ? "risk-high" : snap.predictedRisk === "MODERATE" ? "risk-med" : "risk-low";
      } else {
        this.deckPlan.classList.add("hidden");
        this.deckFlight.classList.remove("hidden");
        this.valAlt.textContent = `${snap.altitudeKm} km`;
        this.valIce.textContent = snap.lastIceKm !== null ? `${snap.lastIceKm} km` : "-- km";
        this.valPockets.textContent = `${snap.pocketsFoundCount} / ${snap.totalPockets}`;
        this.btnWarp.textContent = `${snap.timeWarp}\xD7 Speed`;
        this.btnFireRadar.disabled = snap.radarCooldownRatio > 0.05;
      }
    }
    openEduModal(popupId) {
      const def = EDU_POPUPS[popupId];
      if (!def) return;
      this.activeModal = "edu";
      this.scene.setPaused(true);
      this.eduTag.textContent = def.tag;
      this.eduTitle.textContent = def.title;
      this.eduBody.textContent = def.body;
      this.eduFact.textContent = def.fact;
      this.modalEdu.classList.remove("hidden");
    }
    openCrossSectionModal(focusPocketId) {
      this.activeModal = "cs";
      this.scene.setPaused(true);
      const pockets = this.scene.getPockets();
      const discovered = pockets.filter((p) => p.discovered);
      this.csTabs.innerHTML = "";
      if (discovered.length === 0) {
        this.csTitle.textContent = "Europa Subsurface Overview (Baseline)";
        this.csDesc.textContent = "Scan thin-ice pockets (<10 km) around Europa with REASON Radar to unlock detailed regional cross-sections of the ice shell and 100 km saltwater ocean!";
        this.modalCs.classList.remove("hidden");
        requestAnimationFrame(() => {
          renderCrossSectionDiagram(this.csCanvas, {
            id: "baseline",
            name: "Global Baseline",
            angleDeg: 0,
            thicknessKm: 18,
            oceanDepthKm: 100,
            hasPlume: false,
            discovered: true,
            plumeSampled: false,
            description: ""
          });
        });
        return;
      }
      const active = discovered.find((p) => p.id === focusPocketId) || discovered[discovered.length - 1];
      this.selectedCsPocketId = active.id;
      for (const pk of discovered) {
        const btn = document.createElement("button");
        btn.className = `cs-tab ${pk.id === active.id ? "active" : ""}`;
        btn.textContent = `${pk.name} (${pk.thicknessKm} km)`;
        btn.addEventListener("click", () => {
          this.audio.play("click");
          this.openCrossSectionModal(pk.id);
        });
        this.csTabs.appendChild(btn);
      }
      this.csTitle.textContent = `${active.name} \u2014 Ice Thickness ${active.thicknessKm} km`;
      const plumeNote = active.plumeSampled ? " Water-vapor plume SAMPLED \u2014 ocean salt chemistry confirmed!" : active.hasPlume ? " Active water-vapor plume detected here \u2014 sweep through it to sample ocean chemistry!" : "";
      this.csDesc.textContent = `${active.description}${plumeNote}`;
      this.modalCs.classList.remove("hidden");
      requestAnimationFrame(() => {
        renderCrossSectionDiagram(this.csCanvas, active);
      });
    }
    openUpgradesModal() {
      this.activeModal = "upgrades";
      this.scene.setPaused(true);
      this.renderUpgradesGrid();
      this.modalUpgrades.classList.remove("hidden");
    }
    renderUpgradesGrid() {
      const levels = this.scene.getUpgrades();
      const data = this.scene.getScienceData();
      this.upgData.textContent = String(data);
      this.upgradeGrid.innerHTML = "";
      for (const def of UPGRADE_DEFS) {
        const lvl = levels[def.key];
        const maxed = lvl >= 3;
        const cost = maxed ? 0 : def.costs[lvl];
        const canAfford = !maxed && data >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-lvl">LEVEL ${lvl} / 3 \u2022 ${def.effectLabel(lvl)}</div>
          <h3>${def.name}</h3>
          <p>${def.desc}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = maxed ? "btn btn-ghost btn-sm" : canAfford ? "btn btn-primary btn-sm" : "btn btn-ghost btn-sm";
        btn.disabled = maxed || !canAfford;
        btn.textContent = maxed ? "MAXED OUT" : `Upgrade (${cost} Data)`;
        btn.addEventListener("click", () => {
          if (this.scene.purchaseUpgrade(def.key)) {
            this.renderUpgradesGrid();
          }
        });
        card.appendChild(btn);
        this.upgradeGrid.appendChild(card);
      }
    }
    openSummaryModal(rec, failed, newPocketId) {
      this.activeModal = "summary";
      this.lastSummaryFailed = failed;
      this.lastUnlockedPocketId = newPocketId;
      this.scene.setPaused(true);
      if (failed) {
        this.sumTag.textContent = "Radiation Overload";
        this.sumTag.className = "modal-tag danger";
        this.sumTitle.textContent = `Flyby #${rec.flybyNumber} Aborted \u2014 Electronics Fried!`;
        this.sumBody.textContent = "Jupiter\u2019s radiation belt overwhelmed your probe and pushed it off course! Try raising your Closest Dip (Periapsis) slightly, approaching from the right (away from Jupiter), or upgrading your Titanium Radiation Vault.";
        this.btnSumNext.textContent = "Retry Flyby";
        this.btnSumCs.classList.add("hidden");
      } else {
        this.sumTag.textContent = "Flyby Telemetry Received";
        this.sumTag.className = "modal-tag";
        this.sumTitle.textContent = `Flyby #${rec.flybyNumber} Complete!`;
        this.sumBody.textContent = newPocketId ? "Outstanding work, Flight Scientist! Your REASON radar located a thin-ice pocket (<10 km) and unlocked a new Subsurface Cross-Section cutaway." : "Your spacecraft swung safely back out to deep space, cooled its electronics, and beamed its ice-shell radar data back to Earth.";
        this.btnSumNext.textContent = rec.flybyNumber >= 49 ? "Finish Mission" : "Plan Next Flyby";
        if (newPocketId) {
          this.btnSumCs.classList.remove("hidden");
        } else {
          this.btnSumCs.classList.add("hidden");
        }
      }
      this.sumScience.textContent = `+${rec.scienceEarned}`;
      this.sumRad.textContent = `${rec.peakRadiation}%`;
      this.sumPockets.textContent = String(rec.pocketsFound);
      this.sumPlumes.textContent = String(rec.plumesSampled);
      this.modalSummary.classList.remove("hidden");
    }
    openMissionCompleteModal(save) {
      this.activeModal = "summary";
      this.lastSummaryFailed = false;
      this.scene.setPaused(true);
      this.sumTag.textContent = "49-Flyby Campaign Complete!";
      this.sumTag.className = "modal-tag";
      this.sumTitle.textContent = "Europa Subsurface Ocean Mapped!";
      this.sumBody.textContent = `You completed all 49 flower-petal flybys around Europa! You discovered ${save.discoveredPocketIds.length} thin-ice pockets, sampled ${save.sampledPlumeIds.length} water-vapor plumes, and achieved a final score of ${save.score}.`;
      this.sumScience.textContent = String(save.score);
      this.sumRad.textContent = "SAFE";
      this.sumPockets.textContent = `${save.discoveredPocketIds.length} / 14`;
      this.sumPlumes.textContent = String(save.sampledPlumeIds.length);
      this.btnSumCs.classList.remove("hidden");
      this.btnSumNext.textContent = "New 49-Flyby Mission";
      this.btnSumNext.onclick = () => {
        void clearMissionRun();
        this.closeModal();
        this.scene.startMission(false);
      };
      this.modalSummary.classList.remove("hidden");
    }
    closeModal() {
      this.modalEdu.classList.add("hidden");
      this.modalCs.classList.add("hidden");
      this.modalUpgrades.classList.add("hidden");
      this.modalSummary.classList.add("hidden");
      this.activeModal = "none";
      if (this.pendingEduQueue.length > 0) {
        const nextId = this.pendingEduQueue.shift();
        this.openEduModal(nextId);
        return;
      }
      this.scene.setPaused(false);
    }
    syncMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "SFX Off" : "SFX On";
    }
    startGamepadPolling() {
      const poll = () => {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads[0];
        if (pad && this.activeModal === "none") {
          const snap = this.scene.getTelemetrySnapshot();
          const axX = pad.axes[0] || 0;
          const axY = pad.axes[1] || 0;
          const btnA = Boolean(pad.buttons[0]?.pressed);
          const btnB = Boolean(pad.buttons[1]?.pressed);
          if (snap.screen === "playing" && snap.phase === "plan") {
            if (Math.abs(axX) > 0.25 || Math.abs(axY) > 0.25) {
              this.scene.setPlan(
                snap.plan.approachAngleDeg + axX * 2.5,
                snap.plan.periapsisKm - axY * 6
              );
            }
            if (btnA && !this.prevGamepadA) {
              this.scene.launchFlyby();
            }
          } else if (snap.screen === "playing" && snap.phase === "flying") {
            if (btnA && !this.prevGamepadA) {
              this.scene.fireRadar();
            }
            if (btnB && !this.prevGamepadB) {
              this.scene.toggleTimeWarp();
            }
          }
          this.prevGamepadA = btnA;
          this.prevGamepadB = btnB;
        }
        this.gamepadRafId = requestAnimationFrame(poll);
      };
      this.gamepadRafId = requestAnimationFrame(poll);
    }
    dispose() {
      cancelAnimationFrame(this.gamepadRafId);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new AudioSystem();
    void audio.preload();
    const { save, hasExistingRun } = await loadMissionSave();
    const orbitalScene = new OrbitalScene();
    orbitalScene.configure(audio, save);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050b16",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [orbitalScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          orbitalScene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          orbitalScene.setPaused(false);
        });
      }
    });
    const hud = new HudController(orbitalScene, audio, hasExistingRun);
    bindMissionAutoSave(() => orbitalScene.getSaveSnapshot());
    const handle = {
      get state() {
        const snap = orbitalScene.getTelemetrySnapshot();
        return {
          screen: snap.screen,
          phase: snap.phase,
          score: snap.score,
          lives: snap.radiation >= 100 ? 0 : 1,
          flybyNumber: snap.flybyNumber,
          radiation: snap.radiation,
          mappedPercent: snap.mappedPercent,
          pocketsFound: snap.pocketsFoundCount,
          plumesSampled: snap.plumesSampledCount,
          player: orbitalScene.getPlayerDebug()
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          orbitalScene.stepSimulation(step);
        }
      },
      pause() {
        orbitalScene.setPaused(true);
      },
      resume() {
        orbitalScene.setPaused(false);
      },
      startMission() {
        document.getElementById("title-screen")?.classList.add("hidden");
        document.getElementById("ui-root")?.classList.remove("hidden");
        orbitalScene.startMission(false);
      },
      launchFlyby() {
        orbitalScene.launchFlyby();
      },
      fireRadar() {
        return orbitalScene.fireRadar();
      },
      setPlan(angleDeg, periapsisKm) {
        orbitalScene.setPlan(angleDeg, periapsisKm);
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      hud.dispose();
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpYaVQ0eC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0YWxTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL21pc3Npb25EYXRhLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL29yYml0YWxNYXRoLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N5c3RlbXMvc2F2ZVN5c3RlbS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvU3lzdGVtLnRzIiwgIi4uL3NyYy91aS9jcm9zc1NlY3Rpb25SZW5kZXJlci50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvU3lzdGVtJztcbmltcG9ydCB7IGJpbmRNaXNzaW9uQXV0b1NhdmUsIGxvYWRNaXNzaW9uU2F2ZSB9IGZyb20gJy4vc3lzdGVtcy9zYXZlU3lzdGVtJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcy9IVUQgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgZ3JhY2VmdWxseSBpZiBmb250cyBBUEkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvU3lzdGVtKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHsgc2F2ZSwgaGFzRXhpc3RpbmdSdW4gfSA9IGF3YWl0IGxvYWRNaXNzaW9uU2F2ZSgpO1xuXG4gIGNvbnN0IG9yYml0YWxTY2VuZSA9IG5ldyBPcmJpdGFsU2NlbmUoKTtcbiAgb3JiaXRhbFNjZW5lLmNvbmZpZ3VyZShhdWRpbywgc2F2ZSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTBiMTYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbb3JiaXRhbFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBvcmJpdGFsU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIG9yYml0YWxTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihvcmJpdGFsU2NlbmUsIGF1ZGlvLCBoYXNFeGlzdGluZ1J1bik7XG5cbiAgLy8gUmVnaXN0ZXIgcGVyaW9kaWMgKyB0YWItY2xvc2UgYXV0by1zYXZlXG4gIGJpbmRNaXNzaW9uQXV0b1NhdmUoKCkgPT4gb3JiaXRhbFNjZW5lLmdldFNhdmVTbmFwc2hvdCgpKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzbmFwID0gb3JiaXRhbFNjZW5lLmdldFRlbGVtZXRyeVNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgICBwaGFzZTogc25hcC5waGFzZSxcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLnJhZGlhdGlvbiA+PSAxMDAgPyAwIDogMSxcbiAgICAgICAgZmx5YnlOdW1iZXI6IHNuYXAuZmx5YnlOdW1iZXIsXG4gICAgICAgIHJhZGlhdGlvbjogc25hcC5yYWRpYXRpb24sXG4gICAgICAgIG1hcHBlZFBlcmNlbnQ6IHNuYXAubWFwcGVkUGVyY2VudCxcbiAgICAgICAgcG9ja2V0c0ZvdW5kOiBzbmFwLnBvY2tldHNGb3VuZENvdW50LFxuICAgICAgICBwbHVtZXNTYW1wbGVkOiBzbmFwLnBsdW1lc1NhbXBsZWRDb3VudCxcbiAgICAgICAgcGxheWVyOiBvcmJpdGFsU2NlbmUuZ2V0UGxheWVyRGVidWcoKSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgb3JiaXRhbFNjZW5lLnN0ZXBTaW11bGF0aW9uKHN0ZXApO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgb3JiaXRhbFNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24oKSB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBvcmJpdGFsU2NlbmUuc3RhcnRNaXNzaW9uKGZhbHNlKTtcbiAgICB9LFxuICAgIGxhdW5jaEZseWJ5KCkge1xuICAgICAgb3JiaXRhbFNjZW5lLmxhdW5jaEZseWJ5KCk7XG4gICAgfSxcbiAgICBmaXJlUmFkYXIoKSB7XG4gICAgICByZXR1cm4gb3JiaXRhbFNjZW5lLmZpcmVSYWRhcigpO1xuICAgIH0sXG4gICAgc2V0UGxhbihhbmdsZURlZzogbnVtYmVyLCBwZXJpYXBzaXNLbTogbnVtYmVyKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuc2V0UGxhbihhbmdsZURlZywgcGVyaWFwc2lzS20pO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gQ2xlYW4gdXAgSFVEIGdhbWVwYWQgbG9vcCBpZiBwYWdlIHVubG9hZHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICBodWQuZGlzcG9zZSgpO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxQb2NrZXRzLFxuICBnZXRTZWN0b3JGb3JGbHlieSxcbiAgTUFQUEVEX0JJTl9DT1VOVCxcbiAgTUFYX0ZMWUJZUyxcbiAgVVBHUkFERV9ERUZTLFxufSBmcm9tICcuLi9kYXRhL21pc3Npb25EYXRhJztcbmltcG9ydCB7XG4gIEFQT0FQU0lTX1dPUkxELFxuICBFVVJPUEFfUkFESVVTX1dPUkxELFxuICBldmFsdWF0ZVJhZGlhdGlvbkZpZWxkLFxuICBwZXJpYXBzaXNLbVRvV29ybGQsXG4gIHByZWRpY3RPcmJpdFJpc2ssXG4gIFJBRF9aT05FX09VVEVSX1dPUkxELFxuICBzYW1wbGVQZXRhbFBvaW50LFxuICBzaG9ydGVzdEFuZ2xlRGVnLFxuICB3b3JsZFJhZGl1c1RvQWx0aXR1ZGVLbSxcbiAgd29ybGRUb1BlcmlhcHNpc0ttLFxufSBmcm9tICcuLi9zeXN0ZW1zL29yYml0YWxNYXRoJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpb1N5c3RlbSc7XG5pbXBvcnQgeyBjcmVhdGVEZWZhdWx0U2F2ZSwgc2F2ZU1pc3Npb25DaGVja3BvaW50IH0gZnJvbSAnLi4vc3lzdGVtcy9zYXZlU3lzdGVtJztcbmltcG9ydCB7XG4gIEFjdGl2ZVBsdW1lLFxuICBGbGlnaHRQaGFzZSxcbiAgRmx5YnlSZWNvcmQsXG4gIEdhbWVTY3JlZW4sXG4gIE9yYml0UGxhbixcbiAgU2F2ZURhdGEsXG4gIFRlbGVtZXRyeVNuYXBzaG90LFxuICBUaGluSWNlUG9ja2V0LFxuICBVcGdyYWRlTGV2ZWxzLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBSYWRhclB1bHNlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFpbUFuZ2xlOiBudW1iZXI7XG4gIGNvbmVIYWxmUmFkOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgZXZhbHVhdGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE9yYml0YWxFdmVudHMge1xuICB0ZWxlbWV0cnk6IFtUZWxlbWV0cnlTbmFwc2hvdF07XG4gIGVkdVBvcHVwOiBbc3RyaW5nXTtcbiAgZmx5YnlTdW1tYXJ5OiBbRmx5YnlSZWNvcmQsIGJvb2xlYW4sIHN0cmluZyB8IG51bGxdOyAvLyByZWNvcmQsIGZhaWxlZCwgbmV3bHlVbmxvY2tlZFBvY2tldElkXG4gIG1pc3Npb25Db21wbGV0ZTogW1NhdmVEYXRhXTtcbiAgc2F2ZUNoYW5nZWQ6IFtTYXZlRGF0YV07XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxPcmJpdGFsRXZlbnRzPigpO1xuXG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb1N5c3RlbTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBwcml2YXRlIHBvY2tldHM6IFRoaW5JY2VQb2NrZXRbXSA9IGNyZWF0ZUluaXRpYWxQb2NrZXRzKCk7XG4gIHByaXZhdGUgcGx1bWVzOiBBY3RpdmVQbHVtZVtdID0gW107XG5cbiAgLy8gU2NyZWVuICYgRmxpZ2h0IFN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogRmxpZ2h0UGhhc2UgPSAncGxhbic7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZVdhcnAgPSAxO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIC8vIFBsYW4gJiBPcmJpdGFsIEZsaWdodCBTdGF0ZVxuICBwcml2YXRlIHBsYW46IE9yYml0UGxhbiA9IHsgYXBwcm9hY2hBbmdsZURlZzogMzUsIHBlcmlhcHNpc0ttOiAzNjAgfTtcbiAgcHJpdmF0ZSBmbHlieVUgPSAwOyAvLyAwLi4xIHByb2dyZXNzIGFsb25nIGZsb3dlci1wZXRhbCBvcmJpdFxuICBwcml2YXRlIGZseWJ5RHVyYXRpb25TZWMgPSAxMS41O1xuICBwcml2YXRlIHByb2JlWCA9IDA7XG4gIHByaXZhdGUgcHJvYmVZID0gMDtcbiAgcHJpdmF0ZSBwcm9iZVZ4ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZVZ5ID0gMDtcbiAgcHJpdmF0ZSBwZXJ0dXJiT2Zmc2V0WCA9IDA7XG4gIHByaXZhdGUgcGVydHVyYk9mZnNldFkgPSAwO1xuICBwcml2YXRlIHBlcnR1cmJWZWxYID0gMDtcbiAgcHJpdmF0ZSBwZXJ0dXJiVmVsWSA9IDA7XG4gIHByaXZhdGUgbGFzdFB1c2hYID0gMDtcbiAgcHJpdmF0ZSBsYXN0UHVzaFkgPSAwO1xuICBwcml2YXRlIHJhZGlhdGlvbiA9IDA7IC8vIDAuLjEwMFxuICBwcml2YXRlIHBlYWtSYWRpYXRpb24gPSAwO1xuICBwcml2YXRlIGluUmFkaWF0aW9uWm9uZSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RJY2VLbTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmFkYXJDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcmFkYXJNYXhDb29sZG93biA9IDAuODU7XG4gIHByaXZhdGUgZmx1eExvYmVBbmdsZSA9IDA7XG5cbiAgLy8gUGVyLWZseWJ5IHN0YXRzXG4gIHByaXZhdGUgZmx5YnlTY2llbmNlRWFybmVkID0gMDtcbiAgcHJpdmF0ZSBmbHlieVBvY2tldHNGb3VuZCA9IDA7XG4gIHByaXZhdGUgZmx5YnlQbHVtZXNTYW1wbGVkID0gMDtcbiAgcHJpdmF0ZSBmbHlieU5ld1BvY2tldElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsaXZlVHJhaWw6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGluUmFkOiBib29sZWFuIH0+ID0gW107XG4gIHByaXZhdGUgcHVsc2VzOiBSYWRhclB1bHNlW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcblxuICAvLyBEaXNwbGF5IE9iamVjdHNcbiAgcHJpdmF0ZSBiZ1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBldXJvcGFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmFkR3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwZXRhbHNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxhbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdXJmYWNlT3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbHVtZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwdWxzZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhaW1IYW5kbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRHJhZ2dpbmcgQWltIEhhbmRsZVxuICBwcml2YXRlIGRyYWdnaW5nQWltID0gZmFsc2U7XG4gIHByaXZhdGUgaHVkRW1pdEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JiaXRhbFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoYXVkaW86IEF1ZGlvU3lzdGVtLCBpbml0aWFsU2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5oeWRyYXRlU2F2ZShpbml0aWFsU2F2ZSk7XG4gIH1cblxuICBwdWJsaWMgaHlkcmF0ZVNhdmUoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKGRhdGEpO1xuICAgIHRoaXMucG9ja2V0cyA9IGNyZWF0ZUluaXRpYWxQb2NrZXRzKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9ja2V0cykge1xuICAgICAgcC5kaXNjb3ZlcmVkID0gdGhpcy5zYXZlRGF0YS5kaXNjb3ZlcmVkUG9ja2V0SWRzLmluY2x1ZGVzKHAuaWQpO1xuICAgICAgcC5wbHVtZVNhbXBsZWQgPSB0aGlzLnNhdmVEYXRhLnNhbXBsZWRQbHVtZUlkcy5pbmNsdWRlcyhwLmlkKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoUGx1bWVzRm9yRmx5YnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUodGhpcy5zYXZlRGF0YSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UG9ja2V0cygpOiBUaGluSWNlUG9ja2V0W10ge1xuICAgIHJldHVybiB0aGlzLnBvY2tldHM7XG4gIH1cblxuICBwdWJsaWMgZ2V0VXBncmFkZXMoKTogVXBncmFkZUxldmVscyB7XG4gICAgcmV0dXJuIHsgLi4udGhpcy5zYXZlRGF0YS51cGdyYWRlcyB9O1xuICB9XG5cbiAgcHVibGljIGdldFNjaWVuY2VEYXRhKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZURhdGEuc2NpZW5jZURhdGE7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V1cm9wYV9wbGFuZXQnLCAnYXNzZXRzL3Nwcml0ZXMvZXVyb3BhX3BsYW5ldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsaXBwZXJfcHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvY2xpcHBlcl9wcm9iZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5IG9uIHNjZW5lIGNyZWF0ZS9yZXN0YXJ0XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdnaW5nQWltID0gZmFsc2U7XG4gICAgdGhpcy5wdWxzZXMgPSBbXTtcbiAgICB0aGlzLmNhbGxvdXRzID0gW107XG4gICAgdGhpcy5saXZlVHJhaWwgPSBbXTtcblxuICAgIC8vIDEuIERlZXAgc3BhY2UgYmFja2Ryb3BcbiAgICB0aGlzLmJnU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIEdyYXBoaWNzIGxheWVycyBpbiBzdHJpY3QgZGVwdGggb3JkZXJcbiAgICB0aGlzLnJhZEdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucGV0YWxzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLnBsYW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gMy4gRXVyb3BhIHBsYW5ldCBzcHJpdGUgYXQgd29ybGQgb3JpZ2luICgwLCAwKVxuICAgIHRoaXMuZXVyb3BhU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZXVyb3BhX3BsYW5ldCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDUpO1xuICAgIGNvbnN0IGV1cm9wYVNjYWxlID0gKEVVUk9QQV9SQURJVVNfV09STEQgKiAyKSAvIDUwNDsgLy8gNTA0cHggb3BhcXVlIGJvZHkgaW5zaWRlIDUxMnB4IFBOR1xuICAgIHRoaXMuZXVyb3BhU3ByaXRlLnNldFNjYWxlKGV1cm9wYVNjYWxlKTtcblxuICAgIC8vIDQuIFN1cmZhY2UgcmFkYXIgY292ZXJhZ2UgJiB0aGluLWljZSBiZWFjb25zICsgcGx1bWVzXG4gICAgdGhpcy5zdXJmYWNlT3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5wbHVtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5wdWxzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5haW1IYW5kbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gNS4gQ2xpcHBlciBQcm9iZSBzcHJpdGVcbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2xpcHBlcl9wcm9iZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFNjYWxlKDAuMjYpOyAvLyAyNTZ4MTI4IC0+IH42NngzMyB3b3JsZCB1bml0cywgY3Jpc3Agd2l0aCBtaXBtYXBzXG5cbiAgICAvLyBTZXQgaW5pdGlhbCBwcm9iZSBwb3NpdGlvbiBhdCBzdGFydCBvZiBwbGFubmVkIHBldGFsXG4gICAgdGhpcy5yZXNldFByb2JlVG9QbGFuU3RhcnQoKTtcbiAgICB0aGlzLnJlZnJlc2hQbHVtZXNGb3JGbHlieSgpO1xuXG4gICAgLy8gQ2FtZXJhICYgcmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFdvcmxkKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0V29ybGQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gY2FudmFzOiBkcmFnIGFpbSBoYW5kbGUgaW4gcGxhbiBwaGFzZSwgdGFwL2NsaWNrIHRvIGZpcmUgcmFkYXIgaW4gZmxpZ2h0XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYW4nKSB7XG4gICAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3Qod29ybGRQdC54LCB3b3JsZFB0LnkpO1xuICAgICAgICBpZiAoZGlzdCA+IEVVUk9QQV9SQURJVVNfV09STEQgKiAwLjcgJiYgZGlzdCA8IEFQT0FQU0lTX1dPUkxEICogMS4xNSkge1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdBaW0gPSB0cnVlO1xuICAgICAgICAgIHRoaXMudXBkYXRlUGxhbkZyb21Xb3JsZFBvaW50KHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZmx5aW5nJykge1xuICAgICAgICB0aGlzLmZpcmVSYWRhcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ0FpbSB8fCB0aGlzLnBoYXNlICE9PSAncGxhbicgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMudXBkYXRlUGxhbkZyb21Xb3JsZFBvaW50KHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRXb3JsZCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcz8ubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuXG4gICAgLy8gRml0IGZ1bGwgZmxvd2VyLXBldGFsIG9yYml0ICh+NzQwIHdvcmxkIHVuaXRzIGRpYW1ldGVyKSB3aXRoIHNhZmUgcm9vbSBmb3IgdG9wICYgYm90dG9tIEhVRFxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdztcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMjQwLCB3IC0gMjQpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyMjAsIGggLSAoaXNQb3J0cmFpdCA/IDIyMCA6IDE1NSkpO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih1c2FibGVXIC8gNzYwLCB1c2FibGVIIC8gNzIwKTtcblxuICAgIGNhbS5zZXRab29tKE1hdGgubWF4KDAuMzIsIE1hdGgubWluKDEuMzUsIHpvb20pKSk7XG4gICAgLy8gU2xpZ2h0bHkgc2hpZnQgY2FtZXJhIHZlcnRpY2FsIGNlbnRlciBkb3duIHNvIEV1cm9wYSBzaXRzIGNlbnRlcmVkIGJldHdlZW4gdG9wIEhVRCBhbmQgYm90dG9tIGRlY2tcbiAgICBjb25zdCB5T2Zmc2V0ID0gaXNQb3J0cmFpdCA/IDE4IDogMTQ7XG4gICAgY2FtLmNlbnRlck9uKDAsIHlPZmZzZXQpO1xuXG4gICAgaWYgKHRoaXMuYmdTcHJpdGUpIHtcbiAgICAgIGNvbnN0IHdvcmxkVmlld1cgPSB3IC8gY2FtLnpvb207XG4gICAgICBjb25zdCB3b3JsZFZpZXdIID0gaCAvIGNhbS56b29tO1xuICAgICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdvcmxkVmlld1cgLyAyMDQ4LCB3b3JsZFZpZXdIIC8gMTAyNCkgKiAxLjA2O1xuICAgICAgdGhpcy5iZ1Nwcml0ZS5zZXRQb3NpdGlvbigwLCB5T2Zmc2V0KS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUHVibGljIENvbnRyb2wgQVBJIC0tLVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oY29udGludWVSdW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICghY29udGludWVSdW4pIHtcbiAgICAgIGNvbnN0IHByZXZIaWdoID0gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmU7XG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKGNyZWF0ZURlZmF1bHRTYXZlKCkpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBwcmV2SGlnaDtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5waGFzZSA9ICdwbGFuJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucmFkaWF0aW9uID0gMDtcbiAgICB0aGlzLmxhc3RJY2VLbSA9IG51bGw7XG4gICAgdGhpcy5zdWdnZXN0TmV4dFVubWFwcGVkQW5nbGUoKTtcbiAgICB0aGlzLnJlc2V0UHJvYmVUb1BsYW5TdGFydCgpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuXG4gICAgLy8gVHJpZ2dlciB3ZWxjb21lIGludGVyYWN0aXZlIHR1dG9yaWFsIGlmIG5vdCB5ZXQgc2VlblxuICAgIHRoaXMudHJpZ2dlckVkdVBvcHVwT25jZSgnd2VsY29tZScpO1xuICB9XG5cbiAgcHVibGljIHNldFBsYW4oYW5nbGVEZWc6IG51bWJlciwgcGVyaWFwc2lzS206IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vcm1BbmdsZSA9ICgoTWF0aC5yb3VuZChhbmdsZURlZykgJSAzNjApICsgMzYwKSAlIDM2MDtcbiAgICBjb25zdCBjbGFtcGVkUGVyaSA9IE1hdGgubWF4KDE0MCwgTWF0aC5taW4oNzYwLCBNYXRoLnJvdW5kKHBlcmlhcHNpc0ttIC8gMTApICogMTApKTtcbiAgICB0aGlzLnBsYW4gPSB7IGFwcHJvYWNoQW5nbGVEZWc6IG5vcm1BbmdsZSwgcGVyaWFwc2lzS206IGNsYW1wZWRQZXJpIH07XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGFuJykge1xuICAgICAgdGhpcy5yZXNldFByb2JlVG9QbGFuU3RhcnQoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlVGltZVdhcnAoKTogdm9pZCB7XG4gICAgdGhpcy50aW1lV2FycCA9IHRoaXMudGltZVdhcnAgPT09IDEgPyAyIDogMTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaEZseWJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdwbGFuJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnbGF1bmNoJywgeyB2b2x1bWU6IDAuNyB9KTtcblxuICAgIHRoaXMucGhhc2UgPSAnZmx5aW5nJztcbiAgICB0aGlzLmZseWJ5VSA9IDA7XG4gICAgdGhpcy5wZXJ0dXJiT2Zmc2V0WCA9IDA7XG4gICAgdGhpcy5wZXJ0dXJiT2Zmc2V0WSA9IDA7XG4gICAgdGhpcy5wZXJ0dXJiVmVsWCA9IDA7XG4gICAgdGhpcy5wZXJ0dXJiVmVsWSA9IDA7XG4gICAgdGhpcy5sYXN0UHVzaFggPSAwO1xuICAgIHRoaXMubGFzdFB1c2hZID0gMDtcbiAgICB0aGlzLnJhZGlhdGlvbiA9IDA7XG4gICAgdGhpcy5wZWFrUmFkaWF0aW9uID0gMDtcbiAgICB0aGlzLmluUmFkaWF0aW9uWm9uZSA9IGZhbHNlO1xuICAgIHRoaXMubGFzdEljZUttID0gbnVsbDtcbiAgICB0aGlzLmZseWJ5U2NpZW5jZUVhcm5lZCA9IDA7XG4gICAgdGhpcy5mbHlieVBvY2tldHNGb3VuZCA9IDA7XG4gICAgdGhpcy5mbHlieVBsdW1lc1NhbXBsZWQgPSAwO1xuICAgIHRoaXMuZmx5YnlOZXdQb2NrZXRJZCA9IG51bGw7XG4gICAgdGhpcy5saXZlVHJhaWwgPSBbXTtcbiAgICB0aGlzLnJhZGFyQ29vbGRvd24gPSAwO1xuICAgIHRoaXMucmFkYXJNYXhDb29sZG93biA9IE1hdGgubWF4KDAuNCwgMC44NSAtIHRoaXMuc2F2ZURhdGEudXBncmFkZXMucG93ZXIgKiAwLjE0KTtcblxuICAgIGZvciAoY29uc3QgcGwgb2YgdGhpcy5wbHVtZXMpIHtcbiAgICAgIHBsLnNhbXBsZWRUaGlzRmx5YnkgPSBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2V0UHJvYmVUb1BsYW5TdGFydCgpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIGZpcmVSYWRhcigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZmx5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnJhZGFyQ29vbGRvd24gPiAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnJhZGFyQ29vbGRvd24gPSB0aGlzLnJhZGFyTWF4Q29vbGRvd247XG4gICAgdGhpcy5hdWRpbz8ucGxheSgncmFkYXInLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDYgfSk7XG5cbiAgICBjb25zdCBhaW1BbmdsZSA9IE1hdGguYXRhbjIoLXRoaXMucHJvYmVZLCAtdGhpcy5wcm9iZVgpO1xuICAgIGNvbnN0IHN3YXRoRGVnID0gMjYgKyB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLnN3YXRoICogODtcbiAgICBjb25zdCBtYXhSYWRpdXMgPSAyNDUgKyB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLnN3YXRoICogMjg7XG5cbiAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMucHJvYmVYLFxuICAgICAgeTogdGhpcy5wcm9iZVksXG4gICAgICBhaW1BbmdsZSxcbiAgICAgIGNvbmVIYWxmUmFkOiAoKHN3YXRoRGVnICogMC41KSAqIE1hdGguUEkpIC8gMTgwLFxuICAgICAgcmFkaXVzOiAxOCxcbiAgICAgIG1heFJhZGl1cyxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZXZhbHVhdGVkOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHB1cmNoYXNlVXBncmFkZShrZXk6ICdzd2F0aCcgfCAncG93ZXInIHwgJ3NoaWVsZGluZycpOiBib29sZWFuIHtcbiAgICBjb25zdCBkZWYgPSBVUEdSQURFX0RFRlMuZmluZCgodSkgPT4gdS5rZXkgPT09IGtleSk7XG4gICAgaWYgKCFkZWYpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzW2tleV07XG4gICAgaWYgKGx2bCA+PSAzKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGRlZi5jb3N0c1tsdmxdO1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLnNjaWVuY2VEYXRhIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zYXZlRGF0YS5zY2llbmNlRGF0YSAtPSBjb3N0O1xuICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXNba2V5XSA9IGx2bCArIDE7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndGhpbkljZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIHZvaWQgc2F2ZU1pc3Npb25DaGVja3BvaW50KHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3NhdmVDaGFuZ2VkJywgdGhpcy5nZXRTYXZlU25hcHNob3QoKSk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVRvTmV4dEZseWJ5KHdhc0ZhaWx1cmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXdhc0ZhaWx1cmUpIHtcbiAgICAgIGlmICh0aGlzLnNhdmVEYXRhLmZseWJ5TnVtYmVyID49IE1BWF9GTFlCWVMpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3N1bW1hcnknO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdtaXNzaW9uQ29tcGxldGUnLCB0aGlzLmdldFNhdmVTbmFwc2hvdCgpKTtcbiAgICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2F2ZURhdGEuZmx5YnlOdW1iZXIgKz0gMTtcbiAgICAgIHRoaXMuc3VnZ2VzdE5leHRVbm1hcHBlZEFuZ2xlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdwbGFuJztcbiAgICB0aGlzLnJhZGlhdGlvbiA9IDA7XG4gICAgdGhpcy5pblJhZGlhdGlvblpvbmUgPSBmYWxzZTtcbiAgICB0aGlzLmxpdmVUcmFpbCA9IFtdO1xuICAgIHRoaXMucmVmcmVzaFBsdW1lc0ZvckZseWJ5KCk7XG4gICAgdGhpcy5yZXNldFByb2JlVG9QbGFuU3RhcnQoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcblxuICAgIC8vIENvbnRleHR1YWwgZWR1Y2F0aW9uYWwgcG9wdXBzIG9uIG1pbGVzdG9uZXNcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5mbHlieU51bWJlciA9PT0gMikge1xuICAgICAgdGhpcy50cmlnZ2VyRWR1UG9wdXBPbmNlKCdsaW5lYWUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2F2ZURhdGEuc2NpZW5jZURhdGEgPj0gMTIwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cE9uY2UoJ3VwZ3JhZGUnKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gU2ltdWxhdGlvbiBMb29wIC0tLVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCB1c2VkIGJvdGggYnkgUGhhc2VyIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFNsb3cgZ2VudGxlIHZpc3VhbCByb3RhdGlvbiBvZiBFdXJvcGEncyBzdXJmYWNlIHRleHR1cmVcbiAgICBpZiAodGhpcy5ldXJvcGFTcHJpdGUpIHtcbiAgICAgIHRoaXMuZXVyb3BhU3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4wMTg7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VjdG9yID0gZ2V0U2VjdG9yRm9yRmx5YnkodGhpcy5zYXZlRGF0YS5mbHlieU51bWJlcik7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5mbHV4TG9iZUFuZ2xlICs9IGR0ICogc2VjdG9yLmZsdXhMb2JlU3BlZWQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBwbHVtZXMgcGhhc2VcbiAgICBmb3IgKGNvbnN0IHBsIG9mIHRoaXMucGx1bWVzKSB7XG4gICAgICBwbC5waGFzZSArPSBkdCAqIDEuNDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmx5aW5nJykge1xuICAgICAgICBjb25zdCBzaW1EdCA9IGR0ICogdGhpcy50aW1lV2FycDtcbiAgICAgICAgdGhpcy5zdGVwT3JiaXRhbEZsaWdodChzaW1EdCwgc2VjdG9yLnJhZFN1cmdlU3RyZW5ndGgpO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGVwUmFkYXJQdWxzZXMoZHQgKiB0aGlzLnRpbWVXYXJwKTtcbiAgICAgIHRoaXMuc3RlcENhbGxvdXRzKGR0KTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgYWxsIGR5bmFtaWMgdmVjdG9yL2dsb3cgbGF5ZXJzXG4gICAgdGhpcy5yZW5kZXJSYWRpYXRpb25HcmlkKHNlY3Rvci5yYWRTdXJnZVN0cmVuZ3RoKTtcbiAgICB0aGlzLnJlbmRlckNvbXBsZXRlZFBldGFscygpO1xuICAgIHRoaXMucmVuZGVyUGxhbm5lZEFuZExpdmVUcmFqZWN0b3JpZXMoKTtcbiAgICB0aGlzLnJlbmRlclN1cmZhY2VPdmVybGF5KCk7XG4gICAgdGhpcy5yZW5kZXJQbHVtZXMoKTtcbiAgICB0aGlzLnJlbmRlclJhZGFyUHVsc2VzKCk7XG5cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4wOCkge1xuICAgICAgdGhpcy5odWRFbWl0QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwT3JiaXRhbEZsaWdodChkdDogbnVtYmVyLCByYWRTdXJnZVN0cmVuZ3RoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yYWRhckNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5yYWRhckNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5yYWRhckNvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZYID0gdGhpcy5wcm9iZVg7XG4gICAgY29uc3QgcHJldlkgPSB0aGlzLnByb2JlWTtcblxuICAgIHRoaXMuZmx5YnlVICs9IGR0IC8gdGhpcy5mbHlieUR1cmF0aW9uU2VjO1xuICAgIGNvbnN0IHVDbGFtcGVkID0gTWF0aC5taW4oMSwgdGhpcy5mbHlieVUpO1xuICAgIGNvbnN0IG5vbWluYWwgPSBzYW1wbGVQZXRhbFBvaW50KHRoaXMucGxhbiwgdUNsYW1wZWQpO1xuXG4gICAgLy8gRXZhbHVhdGUgSnVwaXRlcidzIHJhZGlhdGlvbiBmaWVsZCBhdCBjdXJyZW50IHByb2JlIHBvc2l0aW9uXG4gICAgY29uc3QgZmllbGQgPSBldmFsdWF0ZVJhZGlhdGlvbkZpZWxkKFxuICAgICAgbm9taW5hbC54ICsgdGhpcy5wZXJ0dXJiT2Zmc2V0WCxcbiAgICAgIG5vbWluYWwueSArIHRoaXMucGVydHVyYk9mZnNldFksXG4gICAgICByYWRTdXJnZVN0cmVuZ3RoLFxuICAgICAgdGhpcy5mbHV4TG9iZUFuZ2xlLFxuICAgICAgdGhpcy5zYXZlRGF0YS51cGdyYWRlcy5zaGllbGRpbmdcbiAgICApO1xuXG4gICAgdGhpcy5pblJhZGlhdGlvblpvbmUgPSBmaWVsZC5pblpvbmU7XG4gICAgdGhpcy5sYXN0UHVzaFggPSBmaWVsZC5wdXNoWDtcbiAgICB0aGlzLmxhc3RQdXNoWSA9IGZpZWxkLnB1c2hZO1xuXG4gICAgaWYgKGZpZWxkLmluWm9uZSkge1xuICAgICAgLy8gVHJpZ2dlciByYWRpYXRpb24gZWR1Y2F0aW9uIHBvcHVwIHRoZSBmaXJzdCB0aW1lIHRoZSBwbGF5ZXIgZW50ZXJzIHRoZSByZWQgZ3JpZFxuICAgICAgdGhpcy50cmlnZ2VyRWR1UG9wdXBPbmNlKCdyYWRpYXRpb24nKTtcblxuICAgICAgdGhpcy5yYWRpYXRpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMucmFkaWF0aW9uICsgZmllbGQucmFkUmF0ZVBlclNlYyAqIGR0KTtcbiAgICAgIHRoaXMucGVha1JhZGlhdGlvbiA9IE1hdGgubWF4KHRoaXMucGVha1JhZGlhdGlvbiwgdGhpcy5yYWRpYXRpb24pO1xuXG4gICAgICAvLyBSYWRpYXRpb24gcHJlc3N1cmUgYWN0aXZlbHkgcHVzaGVzIHRoZSBwcm9iZSBvZmYgaXRzIHBsYW5uZWQgY3lhbiBwYXRoIVxuICAgICAgdGhpcy5wZXJ0dXJiVmVsWCArPSBmaWVsZC5wdXNoWCAqIGR0O1xuICAgICAgdGhpcy5wZXJ0dXJiVmVsWSArPSBmaWVsZC5wdXNoWSAqIGR0O1xuXG4gICAgICAvLyBBdWRpbyBjcmFja2xlIHdhcm5pbmdcbiAgICAgIGlmIChmaWVsZC5pbnRlbnNpdHkgPiAwLjQ1KSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3JhZFdhcm4nLCB7IHZvbHVtZTogMC40MiwgbWluR2FwTXM6IDU1MCB9KTtcbiAgICAgIH1cbiAgICAgIC8vIFN1YnRsZSByZWQgZmxhc2ggdGludCBvbiBwcm9iZSB3aGVuIGFic29yYmluZyBoZWF2eSByYWRpYXRpb25cbiAgICAgIGlmIChNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyMikgPiAwLjM1KSB7XG4gICAgICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0VGludCgweGZmNWE2YSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucHJvYmVTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE91dHNpZGUgdGhlIHJlZCBncmlkLCBwcm9iZSBzbG93bHkgY29vbHMgZWxlY3Ryb25pY3MgJiB0aHJ1c3RlcnMgZGFtcCBwZXJ0dXJiYXRpb24gYmFjayB0b3dhcmQgbm9taW5hbCBwYXRoXG4gICAgICB0aGlzLnJhZGlhdGlvbiA9IE1hdGgubWF4KDAsIHRoaXMucmFkaWF0aW9uIC0gNi41ICogZHQpO1xuICAgICAgdGhpcy5wZXJ0dXJiVmVsWCAqPSBNYXRoLnBvdygwLjI4LCBkdCk7XG4gICAgICB0aGlzLnBlcnR1cmJWZWxZICo9IE1hdGgucG93KDAuMjgsIGR0KTtcbiAgICAgIHRoaXMucGVydHVyYk9mZnNldFggKj0gTWF0aC5wb3coMC40NSwgZHQpO1xuICAgICAgdGhpcy5wZXJ0dXJiT2Zmc2V0WSAqPSBNYXRoLnBvdygwLjQ1LCBkdCk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH1cblxuICAgIHRoaXMucGVydHVyYk9mZnNldFggKz0gdGhpcy5wZXJ0dXJiVmVsWCAqIGR0O1xuICAgIHRoaXMucGVydHVyYk9mZnNldFkgKz0gdGhpcy5wZXJ0dXJiVmVsWSAqIGR0O1xuXG4gICAgLy8gQ2xhbXAgbWF4IHBlcnR1cmJhdGlvbiBzbyBwcm9iZSBzdGF5cyB2aXNpYmxlIGFuZCBjYW5ub3QgY2xpcCBpbnNpZGUgRXVyb3BhJ3Mgc29saWQgaWNlXG4gICAgY29uc3QgbWF4T2Zmc2V0ID0gNzg7XG4gICAgY29uc3Qgb2ZmTWFnID0gTWF0aC5oeXBvdCh0aGlzLnBlcnR1cmJPZmZzZXRYLCB0aGlzLnBlcnR1cmJPZmZzZXRZKTtcbiAgICBpZiAob2ZmTWFnID4gbWF4T2Zmc2V0KSB7XG4gICAgICB0aGlzLnBlcnR1cmJPZmZzZXRYID0gKHRoaXMucGVydHVyYk9mZnNldFggLyBvZmZNYWcpICogbWF4T2Zmc2V0O1xuICAgICAgdGhpcy5wZXJ0dXJiT2Zmc2V0WSA9ICh0aGlzLnBlcnR1cmJPZmZzZXRZIC8gb2ZmTWFnKSAqIG1heE9mZnNldDtcbiAgICB9XG5cbiAgICB0aGlzLnByb2JlWCA9IG5vbWluYWwueCArIHRoaXMucGVydHVyYk9mZnNldFg7XG4gICAgdGhpcy5wcm9iZVkgPSBub21pbmFsLnkgKyB0aGlzLnBlcnR1cmJPZmZzZXRZO1xuXG4gICAgLy8gUHJldmVudCBjb2xsaWRpbmcgaW50byBFdXJvcGEncyBzb2xpZCBpY2Ugc3BoZXJlXG4gICAgY29uc3QgZGlzdEZyb21DZW50ZXIgPSBNYXRoLmh5cG90KHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSk7XG4gICAgY29uc3QgbWluU2FmZVIgPSBFVVJPUEFfUkFESVVTX1dPUkxEICsgMTY7XG4gICAgaWYgKGRpc3RGcm9tQ2VudGVyIDwgbWluU2FmZVIgJiYgZGlzdEZyb21DZW50ZXIgPiAwLjAwMSkge1xuICAgICAgdGhpcy5wcm9iZVggPSAodGhpcy5wcm9iZVggLyBkaXN0RnJvbUNlbnRlcikgKiBtaW5TYWZlUjtcbiAgICAgIHRoaXMucHJvYmVZID0gKHRoaXMucHJvYmVZIC8gZGlzdEZyb21DZW50ZXIpICogbWluU2FmZVI7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9iZVZ4ID0gKHRoaXMucHJvYmVYIC0gcHJldlgpIC8gTWF0aC5tYXgoZHQsIDAuMDAxKTtcbiAgICB0aGlzLnByb2JlVnkgPSAodGhpcy5wcm9iZVkgLSBwcmV2WSkgLyBNYXRoLm1heChkdCwgMC4wMDEpO1xuXG4gICAgLy8gT3JpZW50IHByb2JlIGFsb25nIHZlbG9jaXR5IHZlY3RvciAoc3ByaXRlIGZhY2VzIFVQID0gLVBJLzIpXG4gICAgaWYgKE1hdGguaHlwb3QodGhpcy5wcm9iZVZ4LCB0aGlzLnByb2JlVnkpID4gMikge1xuICAgICAgY29uc3QgaGVhZGluZyA9IE1hdGguYXRhbjIodGhpcy5wcm9iZVZ5LCB0aGlzLnByb2JlVngpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRSb3RhdGlvbihoZWFkaW5nICsgTWF0aC5QSSAvIDIpO1xuICAgIH1cbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSk7XG5cbiAgICAvLyBSZWNvcmQgbGl2ZSB0cmFpbCBwb2ludFxuICAgIGNvbnN0IGxhc3RQdCA9IHRoaXMubGl2ZVRyYWlsW3RoaXMubGl2ZVRyYWlsLmxlbmd0aCAtIDFdO1xuICAgIGlmICghbGFzdFB0IHx8IE1hdGguaHlwb3QodGhpcy5wcm9iZVggLSBsYXN0UHQueCwgdGhpcy5wcm9iZVkgLSBsYXN0UHQueSkgPiA3KSB7XG4gICAgICB0aGlzLmxpdmVUcmFpbC5wdXNoKHsgeDogdGhpcy5wcm9iZVgsIHk6IHRoaXMucHJvYmVZLCBpblJhZDogZmllbGQuaW5ab25lIH0pO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFdhdGVyLVZhcG9yIFBsdW1lIHN3ZWVwaW5nIVxuICAgIHRoaXMuY2hlY2tQbHVtZVNhbXBsaW5nKCk7XG5cbiAgICAvLyBDaGVjayBSYWRpYXRpb24gT3ZlcmxvYWQgRmFpbHVyZSAoMTAwJSlcbiAgICBpZiAodGhpcy5yYWRpYXRpb24gPj0gMTAwKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgdGhpcy5waGFzZSA9ICdmYWlsZWQnO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZmFpbCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgY29uc3QgcmVjOiBGbHlieVJlY29yZCA9IHtcbiAgICAgICAgZmx5YnlOdW1iZXI6IHRoaXMuc2F2ZURhdGEuZmx5YnlOdW1iZXIsXG4gICAgICAgIGFwcHJvYWNoQW5nbGVEZWc6IHRoaXMucGxhbi5hcHByb2FjaEFuZ2xlRGVnLFxuICAgICAgICBwZXJpYXBzaXNLbTogdGhpcy5wbGFuLnBlcmlhcHNpc0ttLFxuICAgICAgICBzY2llbmNlRWFybmVkOiAwLFxuICAgICAgICBwZWFrUmFkaWF0aW9uOiAxMDAsXG4gICAgICAgIHBvY2tldHNGb3VuZDogMCxcbiAgICAgICAgcGx1bWVzU2FtcGxlZDogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2ZseWJ5U3VtbWFyeScsIHJlYywgdHJ1ZSwgbnVsbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgRmx5YnkgQ29tcGxldGlvbiAocmVhY2hlZCBzYWZlIGFwb2Fwc2lzIHUgPj0gMSlcbiAgICBpZiAodGhpcy5mbHlieVUgPj0gMSkge1xuICAgICAgdGhpcy5jb21wbGV0ZUZseWJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1BsdW1lU2FtcGxpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IE1hdGguaHlwb3QodGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZKTtcbiAgICBjb25zdCBwcm9iZUFuZ2xlRGVnID0gKChNYXRoLmF0YW4yKHRoaXMucHJvYmVZLCB0aGlzLnByb2JlWCkgKiAxODApIC8gTWF0aC5QSSArIDM2MCkgJSAzNjA7XG5cbiAgICBmb3IgKGNvbnN0IHBsIG9mIHRoaXMucGx1bWVzKSB7XG4gICAgICBpZiAoIXBsLmFjdGl2ZSB8fCBwbC5zYW1wbGVkVGhpc0ZseWJ5KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRBbmcgPSBNYXRoLmFicyhzaG9ydGVzdEFuZ2xlRGVnKHByb2JlQW5nbGVEZWcsIHBsLmFuZ2xlRGVnKSk7XG4gICAgICBpZiAoZEFuZyA8PSAxMyAmJiByIDw9IEVVUk9QQV9SQURJVVNfV09STEQgKyBwbC5oZWlnaHRXb3JsZCArIDIyKSB7XG4gICAgICAgIHBsLnNhbXBsZWRUaGlzRmx5YnkgPSB0cnVlO1xuICAgICAgICBjb25zdCBwb2NrZXQgPSB0aGlzLnBvY2tldHMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGwucG9ja2V0SWQpO1xuICAgICAgICBjb25zdCBmaXJzdFRpbWUgPSBwb2NrZXQgPyAhcG9ja2V0LnBsdW1lU2FtcGxlZCA6IGZhbHNlO1xuICAgICAgICBpZiAocG9ja2V0ICYmIGZpcnN0VGltZSkge1xuICAgICAgICAgIHBvY2tldC5wbHVtZVNhbXBsZWQgPSB0cnVlO1xuICAgICAgICAgIGlmICghdGhpcy5zYXZlRGF0YS5zYW1wbGVkUGx1bWVJZHMuaW5jbHVkZXMocG9ja2V0LmlkKSkge1xuICAgICAgICAgICAgdGhpcy5zYXZlRGF0YS5zYW1wbGVkUGx1bWVJZHMucHVzaChwb2NrZXQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoIXBvY2tldC5kaXNjb3ZlcmVkKSB7XG4gICAgICAgICAgICBwb2NrZXQuZGlzY292ZXJlZCA9IHRydWU7XG4gICAgICAgICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuZGlzY292ZXJlZFBvY2tldElkcy5pbmNsdWRlcyhwb2NrZXQuaWQpKSB7XG4gICAgICAgICAgICAgIHRoaXMuc2F2ZURhdGEuZGlzY292ZXJlZFBvY2tldElkcy5wdXNoKHBvY2tldC5pZCk7XG4gICAgICAgICAgICAgIHRoaXMuZmx5YnlOZXdQb2NrZXRJZCA9IHBvY2tldC5pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBib251cyA9IGZpcnN0VGltZSA/IDExMCA6IDQ1O1xuICAgICAgICB0aGlzLmZseWJ5U2NpZW5jZUVhcm5lZCArPSBib251cztcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY2llbmNlRGF0YSArPSBib251cztcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSBib251cyAqIDI7XG4gICAgICAgIHRoaXMuZmx5YnlQbHVtZXNTYW1wbGVkICs9IDE7XG5cbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgncGx1bWUnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkgLSAxOCwgYFBMVU1FIFNBTVBMRUQhICske2JvbnVzfSBEQVRBYCwgJyM3ZWY5ZmYnKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyRWR1UG9wdXBPbmNlKCdwbHVtZScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFJhZGFyUHVsc2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnB1bHNlc1tpXTtcbiAgICAgIHAucmFkaXVzICs9IDM0MCAqIGR0O1xuICAgICAgcC5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLnJhZGl1cyAvIHAubWF4UmFkaXVzKTtcblxuICAgICAgLy8gRXZhbHVhdGUgcmFkYXIgaGl0IHdoZW4gcHVsc2UgZnJvbnQgcmVhY2hlcyBFdXJvcGEncyBzdXJmYWNlXG4gICAgICBjb25zdCBkaXN0VG9DZW50ZXIgPSBNYXRoLmh5cG90KHAueCwgcC55KTtcbiAgICAgIGNvbnN0IGRpc3RUb1N1cmZhY2UgPSBNYXRoLm1heCgxMCwgZGlzdFRvQ2VudGVyIC0gRVVST1BBX1JBRElVU19XT1JMRCk7XG4gICAgICBpZiAoIXAuZXZhbHVhdGVkICYmIHAucmFkaXVzID49IGRpc3RUb1N1cmZhY2UpIHtcbiAgICAgICAgcC5ldmFsdWF0ZWQgPSB0cnVlO1xuICAgICAgICBpZiAoZGlzdFRvU3VyZmFjZSA8PSBwLm1heFJhZGl1cykge1xuICAgICAgICAgIHRoaXMuZXZhbHVhdGVSYWRhclNjYW4ocCwgZGlzdFRvU3VyZmFjZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQocC54LCBwLnkgLSAxNiwgJ09VVCBPRiBSQURBUiBSQU5HRScsICcjOWRiN2NmJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHAucmFkaXVzID49IHAubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlUmFkYXJTY2FuKHB1bHNlOiBSYWRhclB1bHNlLCBkaXN0VG9TdXJmYWNlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdWJBbmdsZURlZyA9ICgoTWF0aC5hdGFuMihwdWxzZS55LCBwdWxzZS54KSAqIDE4MCkgLyBNYXRoLlBJICsgMzYwKSAlIDM2MDtcbiAgICBjb25zdCBzd2F0aEhhbGZEZWcgPSAxMiArIHRoaXMuc2F2ZURhdGEudXBncmFkZXMuc3dhdGggKiA0O1xuICAgIGNvbnN0IHBvd2VyTXVsdCA9IDEgKyB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLnBvd2VyICogMC4yO1xuXG4gICAgLy8gMS4gTWFyayBsb25naXR1ZGUgYmlucyBhcyByYWRhci1tYXBwZWRcbiAgICBsZXQgbmV3bHlNYXBwZWRCaW5zID0gMDtcbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IE1BUFBFRF9CSU5fQ09VTlQ7IGIrKykge1xuICAgICAgY29uc3QgYmluRGVnID0gKGIgLyBNQVBQRURfQklOX0NPVU5UKSAqIDM2MDtcbiAgICAgIGlmIChNYXRoLmFicyhzaG9ydGVzdEFuZ2xlRGVnKHN1YkFuZ2xlRGVnLCBiaW5EZWcpKSA8PSBzd2F0aEhhbGZEZWcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2F2ZURhdGEubWFwcGVkQmluc1tiXSA9PT0gMCkge1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEubWFwcGVkQmluc1tiXSA9IDE7XG4gICAgICAgICAgbmV3bHlNYXBwZWRCaW5zKys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayBpZiBhbnkgVGhpbiBJY2UgUG9ja2V0ICg8MTAga20pIGxpZXMgaW5zaWRlIHRoaXMgcmFkYXIgc3dhdGghXG4gICAgbGV0IGZvdW5kUG9ja2V0OiBUaGluSWNlUG9ja2V0IHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBwayBvZiB0aGlzLnBvY2tldHMpIHtcbiAgICAgIGlmIChNYXRoLmFicyhzaG9ydGVzdEFuZ2xlRGVnKHN1YkFuZ2xlRGVnLCBway5hbmdsZURlZykpIDw9IHN3YXRoSGFsZkRlZykge1xuICAgICAgICBmb3VuZFBvY2tldCA9IHBrO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdXJmYWNlIHBvaW50IGZvciBmbG9hdGluZyBjYWxsb3V0XG4gICAgY29uc3Qgc3VyZlJhZCA9IChzdWJBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGNvbnN0IHN4ID0gTWF0aC5jb3Moc3VyZlJhZCkgKiAoRVVST1BBX1JBRElVU19XT1JMRCArIDgpO1xuICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4oc3VyZlJhZCkgKiAoRVVST1BBX1JBRElVU19XT1JMRCArIDgpO1xuXG4gICAgaWYgKGZvdW5kUG9ja2V0KSB7XG4gICAgICB0aGlzLmxhc3RJY2VLbSA9IGZvdW5kUG9ja2V0LnRoaWNrbmVzc0ttO1xuICAgICAgaWYgKCFmb3VuZFBvY2tldC5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIGZvdW5kUG9ja2V0LmRpc2NvdmVyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmRpc2NvdmVyZWRQb2NrZXRJZHMucHVzaChmb3VuZFBvY2tldC5pZCk7XG4gICAgICAgIHRoaXMuZmx5YnlQb2NrZXRzRm91bmQgKz0gMTtcbiAgICAgICAgdGhpcy5mbHlieU5ld1BvY2tldElkID0gZm91bmRQb2NrZXQuaWQ7XG5cbiAgICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCg5NSAqIHBvd2VyTXVsdCk7XG4gICAgICAgIHRoaXMuZmx5YnlTY2llbmNlRWFybmVkICs9IHJld2FyZDtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY2llbmNlRGF0YSArPSByZXdhcmQ7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gcmV3YXJkICogMjtcblxuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd0aGluSWNlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSwgYFRISU4gSUNFICR7Zm91bmRQb2NrZXQudGhpY2tuZXNzS219IGttISArJHtyZXdhcmR9YCwgJyMzOGUwZmYnKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyRWR1UG9wdXBPbmNlKCd0aGluX2ljZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcmVzY2FuID0gTWF0aC5yb3VuZCgxNCAqIHBvd2VyTXVsdCk7XG4gICAgICAgIHRoaXMuZmx5YnlTY2llbmNlRWFybmVkICs9IHJlc2NhbjtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY2llbmNlRGF0YSArPSByZXNjYW47XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gcmVzY2FuO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChzeCwgc3ksIGAke2ZvdW5kUG9ja2V0LnRoaWNrbmVzc0ttfSBrbSBJQ0UgKCske3Jlc2Nhbn0pYCwgJyM5YWYxZmYnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3RhbmRhcmQgdGhpY2sgaWNlIGNydXN0ICgxNC4uMjQga20pXG4gICAgICBjb25zdCB0aGlja0ttID0gKygxNS41ICsgTWF0aC5hYnMoTWF0aC5zaW4oc3ViQW5nbGVEZWcgKiAwLjA4KSkgKiA3LjgpLnRvRml4ZWQoMSk7XG4gICAgICB0aGlzLmxhc3RJY2VLbSA9IHRoaWNrS207XG4gICAgICBjb25zdCBkaXN0Qm9udXMgPSBkaXN0VG9TdXJmYWNlIDwgOTUgPyAxLjI1IDogMS4wO1xuICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCgobmV3bHlNYXBwZWRCaW5zICogMTEgKyA4KSAqIHBvd2VyTXVsdCAqIGRpc3RCb251cyk7XG4gICAgICB0aGlzLmZseWJ5U2NpZW5jZUVhcm5lZCArPSByZXdhcmQ7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNjaWVuY2VEYXRhICs9IHJld2FyZDtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gcmV3YXJkO1xuICAgICAgY29uc3QgbGFiZWwgPSBuZXdseU1hcHBlZEJpbnMgPiAwID8gYE1BUFBFRCAke3RoaWNrS219IGttICgrJHtyZXdhcmR9KWAgOiBgSUNFICR7dGhpY2tLbX0ga20gKCske3Jld2FyZH0pYDtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSwgbGFiZWwsICcjZjNlZmU2Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUZseWJ5KCk6IHZvaWQge1xuICAgIHRoaXMucHJvYmVTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgdGhpcy5waGFzZSA9ICdzdW1tYXJ5JztcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjb21wbGV0ZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuXG4gICAgLy8gUmVjb3JkIHBlcm1hbmVudCBmbG93ZXItcGV0YWwgb3JiaXQgaW4gdGhlIHJvc2V0dGUhXG4gICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRQZXRhbHMucHVzaCh7XG4gICAgICBhbmdsZURlZzogdGhpcy5wbGFuLmFwcHJvYWNoQW5nbGVEZWcsXG4gICAgICBwZXJpYXBzaXNLbTogdGhpcy5wbGFuLnBlcmlhcHNpc0ttLFxuICAgIH0pO1xuXG4gICAgLy8gU2FmZSBjb21wbGV0aW9uIGJvbnVzXG4gICAgY29uc3Qgc2FmZUJvbnVzID0gMjU7XG4gICAgdGhpcy5mbHlieVNjaWVuY2VFYXJuZWQgKz0gc2FmZUJvbnVzO1xuICAgIHRoaXMuc2F2ZURhdGEuc2NpZW5jZURhdGEgKz0gc2FmZUJvbnVzO1xuICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gc2FmZUJvbnVzO1xuXG4gICAgdm9pZCBzYXZlTWlzc2lvbkNoZWNrcG9pbnQodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5idXMuZW1pdCgnc2F2ZUNoYW5nZWQnLCB0aGlzLmdldFNhdmVTbmFwc2hvdCgpKTtcblxuICAgIGNvbnN0IHJlYzogRmx5YnlSZWNvcmQgPSB7XG4gICAgICBmbHlieU51bWJlcjogdGhpcy5zYXZlRGF0YS5mbHlieU51bWJlcixcbiAgICAgIGFwcHJvYWNoQW5nbGVEZWc6IHRoaXMucGxhbi5hcHByb2FjaEFuZ2xlRGVnLFxuICAgICAgcGVyaWFwc2lzS206IHRoaXMucGxhbi5wZXJpYXBzaXNLbSxcbiAgICAgIHNjaWVuY2VFYXJuZWQ6IHRoaXMuZmx5YnlTY2llbmNlRWFybmVkLFxuICAgICAgcGVha1JhZGlhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnBlYWtSYWRpYXRpb24pLFxuICAgICAgcG9ja2V0c0ZvdW5kOiB0aGlzLmZseWJ5UG9ja2V0c0ZvdW5kLFxuICAgICAgcGx1bWVzU2FtcGxlZDogdGhpcy5mbHlieVBsdW1lc1NhbXBsZWQsXG4gICAgfTtcblxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2ZseWJ5U3VtbWFyeScsIHJlYywgZmFsc2UsIHRoaXMuZmx5YnlOZXdQb2NrZXRJZCk7XG4gIH1cblxuICAvLyAtLS0gSGVscGVycyAtLS1cblxuICBwcml2YXRlIHRyaWdnZXJFZHVQb3B1cE9uY2UoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLnNlZW5Qb3B1cHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zYXZlRGF0YS5zZWVuUG9wdXBzLnB1c2goaWQpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2VkdVBvcHVwJywgaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdWdnZXN0TmV4dFVubWFwcGVkQW5nbGUoKTogdm9pZCB7XG4gICAgLy8gRmluZCBhbiB1bm1hcHBlZCBwb2NrZXQgb3IgdW5tYXBwZWQgbG9uZ2l0dWRlIGJpbiBzbyBlYWNoIGZseWJ5IGZlZWxzIGZyZXNoXG4gICAgY29uc3QgdW5kaXNjb3ZlcmVkID0gdGhpcy5wb2NrZXRzLmZpbmQoKHApID0+ICFwLmRpc2NvdmVyZWQpO1xuICAgIGlmICh1bmRpc2NvdmVyZWQpIHtcbiAgICAgIHRoaXMucGxhbi5hcHByb2FjaEFuZ2xlRGVnID0gTWF0aC5yb3VuZCh1bmRpc2NvdmVyZWQuYW5nbGVEZWcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnBsYW4uYXBwcm9hY2hBbmdsZURlZyA9ICh0aGlzLnBsYW4uYXBwcm9hY2hBbmdsZURlZyArIDI4KSAlIDM2MDtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFBsdW1lc0ZvckZseWJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3RvciA9IGdldFNlY3RvckZvckZseWJ5KHRoaXMuc2F2ZURhdGEuZmx5YnlOdW1iZXIpO1xuICAgIGNvbnN0IHBsdW1lUG9ja2V0cyA9IHRoaXMucG9ja2V0cy5maWx0ZXIoKHApID0+IHAuaGFzUGx1bWUpO1xuICAgIHRoaXMucGx1bWVzID0gcGx1bWVQb2NrZXRzLm1hcCgocCwgaWR4KSA9PiAoe1xuICAgICAgcG9ja2V0SWQ6IHAuaWQsXG4gICAgICBhbmdsZURlZzogcC5hbmdsZURlZyxcbiAgICAgIGhlaWdodFdvcmxkOiA4MiArIChpZHggJSAzKSAqIDE2LFxuICAgICAgYWN0aXZlOiBzZWN0b3IucGx1bWVzRW5hYmxlZCAmJiAoKGlkeCArIHRoaXMuc2F2ZURhdGEuZmx5YnlOdW1iZXIpICUgMiA9PT0gMCB8fCB0aGlzLnNhdmVEYXRhLmZseWJ5TnVtYmVyID49IDEzKSxcbiAgICAgIHBoYXNlOiBpZHggKiAxLjEsXG4gICAgICBzYW1wbGVkVGhpc0ZseWJ5OiBmYWxzZSxcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UHJvYmVUb1BsYW5TdGFydCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydCA9IHNhbXBsZVBldGFsUG9pbnQodGhpcy5wbGFuLCAwKTtcbiAgICBjb25zdCBuZXh0ID0gc2FtcGxlUGV0YWxQb2ludCh0aGlzLnBsYW4sIDAuMDIpO1xuICAgIHRoaXMucHJvYmVYID0gc3RhcnQueDtcbiAgICB0aGlzLnByb2JlWSA9IHN0YXJ0Lnk7XG4gICAgdGhpcy5wcm9iZVZ4ID0gbmV4dC54IC0gc3RhcnQueDtcbiAgICB0aGlzLnByb2JlVnkgPSBuZXh0LnkgLSBzdGFydC55O1xuICAgIGlmICh0aGlzLnByb2JlU3ByaXRlKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguYXRhbjIodGhpcy5wcm9iZVZ5LCB0aGlzLnByb2JlVngpICsgTWF0aC5QSSAvIDIpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYW5Gcm9tV29ybGRQb2ludCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGVEZWcgPSAoKE1hdGguYXRhbjIod3ksIHd4KSAqIDE4MCkgLyBNYXRoLlBJICsgMzYwKSAlIDM2MDtcbiAgICBjb25zdCByID0gTWF0aC5oeXBvdCh3eCwgd3kpO1xuICAgIGNvbnN0IHBlcmlLbSA9IHdvcmxkVG9QZXJpYXBzaXNLbShyKTtcbiAgICB0aGlzLnNldFBsYW4oYW5nbGVEZWcsIHBlcmlLbSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2FsbG91dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDMwYTE1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7IHRleHQ6IHR4dCwgdnk6IC0yOCwgbGlmZTogMCwgbWF4TGlmZTogMS41IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwQ2FsbG91dHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMubGlmZSArPSBkdDtcbiAgICAgIGMudGV4dC55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gYy5saWZlIC8gYy5tYXhMaWZlKSk7XG4gICAgICBpZiAoYy5saWZlID49IGMubWF4TGlmZSkge1xuICAgICAgICBjLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAtLS0gVmVjdG9yIC8gU2hhZGVyLWxpa2UgUmVuZGVyaW5nIExheWVycyAtLS1cblxuICBwcml2YXRlIHJlbmRlclJhZGlhdGlvbkdyaWQocmFkU3VyZ2VTdHJlbmd0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmFkR3JpZEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuNzggKyAwLjIyICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40KTtcbiAgICBjb25zdCBiYXNlQWxwaGEgPSB0aGlzLmluUmFkaWF0aW9uWm9uZSA/IDAuMzQgOiAwLjE5O1xuXG4gICAgLy8gMS4gQ29uY2VudHJpYyBnbG93aW5nIHJlZCBoYXphcmQgcmluZ3MgKGJ1bGdpbmcgc2xpZ2h0bHkgdG93YXJkIEp1cGl0ZXIgb24gdGhlIGxlZnQpXG4gICAgY29uc3QgcmluZ3MgPSBbMTMyLCAxNjgsIDIwNCwgUkFEX1pPTkVfT1VURVJfV09STERdO1xuICAgIGZvciAobGV0IHJJZHggPSAwOyBySWR4IDwgcmluZ3MubGVuZ3RoOyBySWR4KyspIHtcbiAgICAgIGNvbnN0IGJhc2VSID0gcmluZ3NbcklkeF07XG4gICAgICBjb25zdCBpc091dGVyID0gcklkeCA9PT0gcmluZ3MubGVuZ3RoIC0gMTtcbiAgICAgIGcubGluZVN0eWxlKFxuICAgICAgICBpc091dGVyID8gMi4yIDogMS4xLFxuICAgICAgICAweGZmM2I1MixcbiAgICAgICAgKGlzT3V0ZXIgPyBiYXNlQWxwaGEgKiAxLjcgOiBiYXNlQWxwaGEpICogcHVsc2VcbiAgICAgICk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc2VncyA9IDY0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIHNlZ3MpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IGp1cCA9ICgtTWF0aC5jb3MoYSkgKyAxKSAqIDAuNTtcbiAgICAgICAgY29uc3QgbG9iZSA9IChNYXRoLmNvcyhhIC0gdGhpcy5mbHV4TG9iZUFuZ2xlKSArIDEpICogMC41O1xuICAgICAgICBjb25zdCByID0gYmFzZVIgKyBqdXAgKiAyNiArIGxvYmUgKiAxMjtcbiAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4oYSkgKiByO1xuICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDIuIFJhZGlhbCByZWQgZ3JpZCBzcG9rZXMgaW5zaWRlIHRoZSBoYXphcmQgem9uZVxuICAgIGNvbnN0IHNwb2tlcyA9IDI0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3Bva2VzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIHNwb2tlcykgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGp1cCA9ICgtTWF0aC5jb3MoYSkgKyAxKSAqIDAuNTtcbiAgICAgIGNvbnN0IGxvYmUgPSAoTWF0aC5jb3MoYSAtIHRoaXMuZmx1eExvYmVBbmdsZSkgKyAxKSAqIDAuNTtcbiAgICAgIGNvbnN0IG91dGVyUiA9IFJBRF9aT05FX09VVEVSX1dPUkxEICsganVwICogMjYgKyBsb2JlICogMTI7XG4gICAgICBjb25zdCBzcG9rZUFscGhhID0gKDAuMTIgKyBqdXAgKiAwLjE2ICsgbG9iZSAqIDAuMDgpICogcHVsc2UgKiBNYXRoLm1pbigxLjMsIHJhZFN1cmdlU3RyZW5ndGgpO1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHhmZjNiNTIsIHNwb2tlQWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKE1hdGguY29zKGEpICogKEVVUk9QQV9SQURJVVNfV09STEQgKyA2KSwgTWF0aC5zaW4oYSkgKiAoRVVST1BBX1JBRElVU19XT1JMRCArIDYpKTtcbiAgICAgIGcubGluZVRvKE1hdGguY29zKGEpICogb3V0ZXJSLCBNYXRoLnNpbihhKSAqIG91dGVyUik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTb2Z0IHJlZCByYWRpYXRpb24gZ2xvdyBmaWxsIG9uIEp1cGl0ZXItZmFjaW5nIGxlZnQgc2lkZVxuICAgIGcuZmlsbFN0eWxlKDB4ZmYyOTQ0LCAoMC4wNiArICh0aGlzLmluUmFkaWF0aW9uWm9uZSA/IDAuMDUgOiAwKSkgKiBwdWxzZSk7XG4gICAgZy5maWxsQ2lyY2xlKC0yNCwgMCwgUkFEX1pPTkVfT1VURVJfV09STEQgKyA4KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29tcGxldGVkUGV0YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnBldGFsc0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuY29tcGxldGVkUGV0YWxzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgZy5saW5lU3R5bGUoMS4zLCAweDM4ZTBmZiwgMC4yMik7XG4gICAgZm9yIChjb25zdCBwZXRhbCBvZiB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFBldGFscykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gNDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gc2FtcGxlUGV0YWxQb2ludChcbiAgICAgICAgICB7IGFwcHJvYWNoQW5nbGVEZWc6IHBldGFsLmFuZ2xlRGVnLCBwZXJpYXBzaXNLbTogcGV0YWwucGVyaWFwc2lzS20gfSxcbiAgICAgICAgICBpIC8gc3RlcHNcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB0LngsIHB0LnkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQbGFubmVkQW5kTGl2ZVRyYWplY3RvcmllcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wbGFuR2Z4O1xuICAgIGNvbnN0IGggPSB0aGlzLmFpbUhhbmRsZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaC5jbGVhcigpO1xuXG4gICAgLy8gRG90dGVkIGdsb3dpbmcgY3lhbiBwcmVkaWN0ZWQgZmxvd2VyLXBldGFsIHRyYWplY3RvcnlcbiAgICBjb25zdCBzdGVwcyA9IDY0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgaWYgKGkgJSAyID09PSAxKSBjb250aW51ZTsgLy8gZGFzaGVkL2RvdHRlZCBsb29rXG4gICAgICBjb25zdCBwMSA9IHNhbXBsZVBldGFsUG9pbnQodGhpcy5wbGFuLCBpIC8gc3RlcHMpO1xuICAgICAgY29uc3QgcDIgPSBzYW1wbGVQZXRhbFBvaW50KHRoaXMucGxhbiwgKGkgKyAwLjcyKSAvIHN0ZXBzKTtcbiAgICAgIGNvbnN0IGlzQ2xvc2UgPSBwMS5yIDwgUkFEX1pPTkVfT1VURVJfV09STEQ7XG4gICAgICBnLmxpbmVTdHlsZShcbiAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3BsYW4nID8gMi42IDogMS44LFxuICAgICAgICBpc0Nsb3NlICYmIHRoaXMucGhhc2UgPT09ICdwbGFuJyA/IDB4NzJmMWZmIDogMHgzOGUwZmYsXG4gICAgICAgIHRoaXMucGhhc2UgPT09ICdwbGFuJyA/IDAuODUgOiAwLjM4XG4gICAgICApO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHAxLngsIHAxLnkpO1xuICAgICAgZy5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBQZXJpYXBzaXMgQWltIEhhbmRsZSBkdXJpbmcgcGxhbm5pbmcgcGhhc2VcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYW4nICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHBlcmkgPSBzYW1wbGVQZXRhbFBvaW50KHRoaXMucGxhbiwgMC41KTtcbiAgICAgIGNvbnN0IHB1bHNlUiA9IDExICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSkgKiAyLjU7XG4gICAgICBoLmxpbmVTdHlsZSgyLjUsIDB4MzhlMGZmLCAwLjk1KTtcbiAgICAgIGguc3Ryb2tlQ2lyY2xlKHBlcmkueCwgcGVyaS55LCBwdWxzZVIpO1xuICAgICAgaC5maWxsU3R5bGUoMHgzOGUwZmYsIDAuMzUpO1xuICAgICAgaC5maWxsQ2lyY2xlKHBlcmkueCwgcGVyaS55LCA3KTtcbiAgICAgIC8vIFJhZGlhbCB0aWNrIGxpbmUgZnJvbSBFdXJvcGEgc3VyZmFjZSB0byBwZXJpYXBzaXNcbiAgICAgIGNvbnN0IGEgPSAodGhpcy5wbGFuLmFwcHJvYWNoQW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGgubGluZVN0eWxlKDEuNCwgMHgzOGUwZmYsIDAuNTUpO1xuICAgICAgaC5iZWdpblBhdGgoKTtcbiAgICAgIGgubW92ZVRvKE1hdGguY29zKGEpICogRVVST1BBX1JBRElVU19XT1JMRCwgTWF0aC5zaW4oYSkgKiBFVVJPUEFfUkFESVVTX1dPUkxEKTtcbiAgICAgIGgubGluZVRvKHBlcmkueCwgcGVyaS55KTtcbiAgICAgIGguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIExpdmUgcGVydHVyYmVkIHRyYWplY3RvcnkgdHJhaWwgZHVyaW5nIGZsaWdodFxuICAgIGlmICh0aGlzLmxpdmVUcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMubGl2ZVRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLmxpdmVUcmFpbFtpIC0gMV07XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmxpdmVUcmFpbFtpXTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgYi5pblJhZCA/IDB4ZmY1YTZhIDogMHg2MmY1ZmYsIDAuOSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgZy5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgcmFkaWF0aW9uIHBlcnR1cmJhdGlvbiBwdXNoIHZlY3RvciBhcnJvdyBvbiB0aGUgcHJvYmUhXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmbHlpbmcnICYmIHRoaXMuaW5SYWRpYXRpb25ab25lKSB7XG4gICAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KHRoaXMubGFzdFB1c2hYLCB0aGlzLmxhc3RQdXNoWSk7XG4gICAgICBpZiAobWFnID4gNCkge1xuICAgICAgICBjb25zdCBsZW4gPSBNYXRoLm1pbig1OCwgMTggKyBtYWcgKiAwLjkpO1xuICAgICAgICBjb25zdCBueCA9IHRoaXMubGFzdFB1c2hYIC8gbWFnO1xuICAgICAgICBjb25zdCBueSA9IHRoaXMubGFzdFB1c2hZIC8gbWFnO1xuICAgICAgICBjb25zdCBleCA9IHRoaXMucHJvYmVYICsgbnggKiBsZW47XG4gICAgICAgIGNvbnN0IGV5ID0gdGhpcy5wcm9iZVkgKyBueSAqIGxlbjtcbiAgICAgICAgaC5saW5lU3R5bGUoMywgMHhmZjQ1NTksIDAuOTUpO1xuICAgICAgICBoLmJlZ2luUGF0aCgpO1xuICAgICAgICBoLm1vdmVUbyh0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkpO1xuICAgICAgICBoLmxpbmVUbyhleCwgZXkpO1xuICAgICAgICBoLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgaC5maWxsU3R5bGUoMHhmZjQ1NTksIDEpO1xuICAgICAgICBoLmZpbGxDaXJjbGUoZXgsIGV5LCA0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1cmZhY2VPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN1cmZhY2VPdmVybGF5R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIE1hcHBlZCBsb25naXR1ZGUgYXJjcyBodWdnaW5nIEV1cm9wYSdzIHJpbSBpbiBnbG93aW5nIGN5YW5cbiAgICBjb25zdCByaW1SID0gRVVST1BBX1JBRElVU19XT1JMRCArIDM7XG4gICAgY29uc3Qgc3RlcFJhZCA9IChNYXRoLlBJICogMikgLyBNQVBQRURfQklOX0NPVU5UO1xuICAgIGcubGluZVN0eWxlKDQsIDB4MzhlMGZmLCAwLjg1KTtcbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IE1BUFBFRF9CSU5fQ09VTlQ7IGIrKykge1xuICAgICAgaWYgKCF0aGlzLnNhdmVEYXRhLm1hcHBlZEJpbnNbYl0pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYTAgPSBiICogc3RlcFJhZCAtIHN0ZXBSYWQgKiAwLjU7XG4gICAgICBjb25zdCBhMSA9IGEwICsgc3RlcFJhZDtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYygwLCAwLCByaW1SLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDIuIFRoaW4tSWNlIFBvY2tldCBtYXJrZXJzIGFyb3VuZCBFdXJvcGEncyBzdXJmYWNlXG4gICAgZm9yIChjb25zdCBwayBvZiB0aGlzLnBvY2tldHMpIHtcbiAgICAgIGNvbnN0IHJhZCA9IChway5hbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhyYWQpICogKEVVUk9QQV9SQURJVVNfV09STEQgLSA2KTtcbiAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4ocmFkKSAqIChFVVJPUEFfUkFESVVTX1dPUkxEIC0gNik7XG5cbiAgICAgIGlmIChway5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIC8vIERpc2NvdmVyZWQ6IGJyaWdodCBwdWxzaW5nIGN5YW4gZGlhbW9uZCBiZWFjb25cbiAgICAgICAgY29uc3QgcyA9IDUuNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQgKyBway5hbmdsZURlZykgKiAxLjI7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzhlMGZmLCAwLjk1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocHgsIHB5IC0gcyk7XG4gICAgICAgIGcubGluZVRvKHB4ICsgcywgcHkpO1xuICAgICAgICBnLmxpbmVUbyhweCwgcHkgKyBzKTtcbiAgICAgICAgZy5saW5lVG8ocHggLSBzLCBweSk7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFVuZGlzY292ZXJlZCBoaW50OiBzdWJ0bGUgd2FybSBhbWJlciBhbm9tYWx5IGdsaW50IG9uIHRoZSBmcmFjdHVyZWQgY3J1c3RcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmNhNTcsIDAuNDUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMyArIHBrLmFuZ2xlRGVnKSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShweCwgcHksIDMuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQbHVtZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGx1bWVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBwbCBvZiB0aGlzLnBsdW1lcykge1xuICAgICAgaWYgKCFwbC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcmFkID0gKHBsLmFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhyYWQpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4ocmFkKTtcbiAgICAgIGNvbnN0IHR4ID0gLXNpbjtcbiAgICAgIGNvbnN0IHR5ID0gY29zO1xuXG4gICAgICBjb25zdCBiYXNlWCA9IGNvcyAqIEVVUk9QQV9SQURJVVNfV09STEQ7XG4gICAgICBjb25zdCBiYXNlWSA9IHNpbiAqIEVVUk9QQV9SQURJVVNfV09STEQ7XG4gICAgICBjb25zdCB0aXBSID0gRVVST1BBX1JBRElVU19XT1JMRCArIHBsLmhlaWdodFdvcmxkO1xuICAgICAgY29uc3QgdGlwWCA9IGNvcyAqIHRpcFI7XG4gICAgICBjb25zdCB0aXBZID0gc2luICogdGlwUjtcblxuICAgICAgY29uc3Qgc3ByZWFkID0gMjAgKyBNYXRoLnNpbihwbC5waGFzZSAqIDIpICogNDtcbiAgICAgIGNvbnN0IGFscGhhID0gcGwuc2FtcGxlZFRoaXNGbHlieSA/IDAuMTggOiAwLjM0ICsgMC4xNCAqIE1hdGguc2luKHBsLnBoYXNlICogMyk7XG5cbiAgICAgIC8vIEZhaW50IHRyYW5zbHVjZW50IHdhdGVyLXZhcG9yIGdleXNlciBjb25lXG4gICAgICBnLmZpbGxTdHlsZSgweDliZjZmZiwgYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGJhc2VYIC0gdHggKiAzLCBiYXNlWSAtIHR5ICogMyk7XG4gICAgICBnLmxpbmVUbyh0aXBYIC0gdHggKiBzcHJlYWQsIHRpcFkgLSB0eSAqIHNwcmVhZCk7XG4gICAgICBnLmxpbmVUbyh0aXBYICsgdHggKiBzcHJlYWQsIHRpcFkgKyB0eSAqIHNwcmVhZCk7XG4gICAgICBnLmxpbmVUbyhiYXNlWCArIHR4ICogMywgYmFzZVkgKyB0eSAqIDMpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gUmlzaW5nIHZhcG9yIG1vdGVzXG4gICAgICBmb3IgKGxldCBtID0gMDsgbSA8IDQ7IG0rKykge1xuICAgICAgICBjb25zdCB0ID0gKChwbC5waGFzZSAqIDAuNDUgKyBtICogMC4yNSkgJSAxKTtcbiAgICAgICAgY29uc3QgbXIgPSBFVVJPUEFfUkFESVVTX1dPUkxEICsgdCAqIHBsLmhlaWdodFdvcmxkO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBNYXRoLnNpbihwbC5waGFzZSAqIDQgKyBtICogMi4xKSAqICh0ICogMTApO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGU4ZmRmZiwgKDEgLSB0KSAqIDAuNzUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoY29zICogbXIgKyB0eCAqIGppdHRlciwgc2luICogbXIgKyB0eSAqIGppdHRlciwgMi4yICogKDEgLSB0ICogMC41KSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSYWRhclB1bHNlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wdWxzZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wdWxzZXMpIHtcbiAgICAgIGNvbnN0IGEwID0gcC5haW1BbmdsZSAtIHAuY29uZUhhbGZSYWQ7XG4gICAgICBjb25zdCBhMSA9IHAuYWltQW5nbGUgKyBwLmNvbmVIYWxmUmFkO1xuXG4gICAgICAvLyBTb2Z0IHRyYW5zbHVjZW50IHNjYW4gZmFuXG4gICAgICBnLmZpbGxTdHlsZSgweDM4ZTBmZiwgcC5hbHBoYSAqIDAuMTgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGcuYXJjKHAueCwgcC55LCBwLnJhZGl1cywgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5maWxsUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBsZWFkaW5nIHJhZGFyIHdhdmUgYXJjXG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDcwZjNmZiwgcC5hbHBoYSAqIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHAueCwgcC55LCBwLnJhZGl1cywgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gVGVsZW1ldHJ5IFNuYXBzaG90IC0tLVxuXG4gIHB1YmxpYyBnZXRUZWxlbWV0cnlTbmFwc2hvdCgpOiBUZWxlbWV0cnlTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2VjdG9yID0gZ2V0U2VjdG9yRm9yRmx5YnkodGhpcy5zYXZlRGF0YS5mbHlieU51bWJlcik7XG4gICAgY29uc3QgbWFwcGVkQmluc0NvdW50ID0gdGhpcy5zYXZlRGF0YS5tYXBwZWRCaW5zLnJlZHVjZSgocywgdikgPT4gcyArIHYsIDApO1xuICAgIGNvbnN0IG1hcHBlZFBlcmNlbnQgPSBNYXRoLnJvdW5kKChtYXBwZWRCaW5zQ291bnQgLyBNQVBQRURfQklOX0NPVU5UKSAqIDEwMCk7XG4gICAgY29uc3QgciA9IE1hdGguaHlwb3QodGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBmbHlieU51bWJlcjogdGhpcy5zYXZlRGF0YS5mbHlieU51bWJlcixcbiAgICAgIG1heEZseWJ5czogTUFYX0ZMWUJZUyxcbiAgICAgIHNlY3Rvck5hbWU6IHNlY3Rvci5uYW1lLFxuICAgICAgc2NvcmU6IHRoaXMuc2F2ZURhdGEuc2NvcmUsXG4gICAgICBzY2llbmNlRGF0YTogdGhpcy5zYXZlRGF0YS5zY2llbmNlRGF0YSxcbiAgICAgIG1hcHBlZFBlcmNlbnQsXG4gICAgICByYWRpYXRpb246IE1hdGgucm91bmQodGhpcy5yYWRpYXRpb24pLFxuICAgICAgaW5SYWRpYXRpb25ab25lOiB0aGlzLmluUmFkaWF0aW9uWm9uZSxcbiAgICAgIHBlcnR1cmJhdGlvbk1hZzogTWF0aC5oeXBvdCh0aGlzLmxhc3RQdXNoWCwgdGhpcy5sYXN0UHVzaFkpLFxuICAgICAgYWx0aXR1ZGVLbTogd29ybGRSYWRpdXNUb0FsdGl0dWRlS20ociksXG4gICAgICBsYXN0SWNlS206IHRoaXMubGFzdEljZUttLFxuICAgICAgcmFkYXJDb29sZG93blJhdGlvOiB0aGlzLnJhZGFyTWF4Q29vbGRvd24gPiAwID8gdGhpcy5yYWRhckNvb2xkb3duIC8gdGhpcy5yYWRhck1heENvb2xkb3duIDogMCxcbiAgICAgIHBvY2tldHNGb3VuZENvdW50OiB0aGlzLnBvY2tldHMuZmlsdGVyKChwKSA9PiBwLmRpc2NvdmVyZWQpLmxlbmd0aCxcbiAgICAgIHRvdGFsUG9ja2V0czogdGhpcy5wb2NrZXRzLmxlbmd0aCxcbiAgICAgIHBsdW1lc1NhbXBsZWRDb3VudDogdGhpcy5wb2NrZXRzLmZpbHRlcigocCkgPT4gcC5wbHVtZVNhbXBsZWQpLmxlbmd0aCxcbiAgICAgIHRpbWVXYXJwOiB0aGlzLnRpbWVXYXJwLFxuICAgICAgcGxhbjogeyAuLi50aGlzLnBsYW4gfSxcbiAgICAgIHByZWRpY3RlZFJpc2s6IHByZWRpY3RPcmJpdFJpc2soXG4gICAgICAgIHRoaXMucGxhbixcbiAgICAgICAgc2VjdG9yLnJhZFN1cmdlU3RyZW5ndGgsXG4gICAgICAgIHRoaXMuZmx1eExvYmVBbmdsZSxcbiAgICAgICAgdGhpcy5zYXZlRGF0YS51cGdyYWRlcy5zaGllbGRpbmdcbiAgICAgICksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGF5ZXJEZWJ1ZygpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBhbHRpdHVkZUttOiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wcm9iZVggKiAxMCkgLyAxMCxcbiAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wcm9iZVkgKiAxMCkgLyAxMCxcbiAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVWeCAqIDEwKSAvIDEwLFxuICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5wcm9iZVZ5ICogMTApIC8gMTAsXG4gICAgICBhbHRpdHVkZUttOiB3b3JsZFJhZGl1c1RvQWx0aXR1ZGVLbShNYXRoLmh5cG90KHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSkpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgdGhpcy5idXMuZW1pdCgndGVsZW1ldHJ5JywgdGhpcy5nZXRUZWxlbWV0cnlTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IEVkdVBvcHVwRGVmLCBUaGluSWNlUG9ja2V0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFYX0ZMWUJZUyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE1BUFBFRF9CSU5fQ09VTlQgPSA3MjsgLy8gNSBkZWdyZWVzIHBlciBiaW4gYXJvdW5kIEV1cm9wYVxuXG5leHBvcnQgaW50ZXJmYWNlIFNlY3RvckluZm8ge1xuICBuYW1lOiBzdHJpbmc7XG4gIHN0YXJ0Rmx5Ynk6IG51bWJlcjtcbiAgcmFkU3VyZ2VTdHJlbmd0aDogbnVtYmVyOyAvLyAxLjAgPSBub3JtYWwsIHVwIHRvIDEuNjUgaW4gZGVlcCBjYW1wYWlnblxuICBwbHVtZXNFbmFibGVkOiBib29sZWFuO1xuICBmbHV4TG9iZVNwZWVkOiBudW1iZXI7ICAgIC8vIHJhZC9zIHJvdGF0aW9uIG9mIGV4dHJhIHJhZGlhdGlvbiBob3RzcG90XG59XG5cbmV4cG9ydCBjb25zdCBTRUNUT1JTOiBTZWN0b3JJbmZvW10gPSBbXG4gIHsgbmFtZTogJ1NlY3RvciAxOiBPcmJpdGFsIEluc2VydGlvbicsIHN0YXJ0Rmx5Ynk6IDEsIHJhZFN1cmdlU3RyZW5ndGg6IDAuOSwgcGx1bWVzRW5hYmxlZDogZmFsc2UsIGZsdXhMb2JlU3BlZWQ6IDAuMCB9LFxuICB7IG5hbWU6ICdTZWN0b3IgMjogTGluZWFlIFJpZGdlcycsIHN0YXJ0Rmx5Ynk6IDMsIHJhZFN1cmdlU3RyZW5ndGg6IDEuMCwgcGx1bWVzRW5hYmxlZDogZmFsc2UsIGZsdXhMb2JlU3BlZWQ6IDAuMTIgfSxcbiAgeyBuYW1lOiAnU2VjdG9yIDM6IFJhZGlhdGlvbiBTdXJnZScsIHN0YXJ0Rmx5Ynk6IDcsIHJhZFN1cmdlU3RyZW5ndGg6IDEuMiwgcGx1bWVzRW5hYmxlZDogdHJ1ZSwgZmx1eExvYmVTcGVlZDogMC4yMiB9LFxuICB7IG5hbWU6ICdTZWN0b3IgNDogQ3J5b3ZvbGNhbmljIFBsdW1lcycsIHN0YXJ0Rmx5Ynk6IDEzLCByYWRTdXJnZVN0cmVuZ3RoOiAxLjMsIHBsdW1lc0VuYWJsZWQ6IHRydWUsIGZsdXhMb2JlU3BlZWQ6IDAuMzAgfSxcbiAgeyBuYW1lOiAnU2VjdG9yIDU6IENoYW9zIFRlcnJhaW4nLCBzdGFydEZseWJ5OiAyMSwgcmFkU3VyZ2VTdHJlbmd0aDogMS40MiwgcGx1bWVzRW5hYmxlZDogdHJ1ZSwgZmx1eExvYmVTcGVlZDogMC4zOCB9LFxuICB7IG5hbWU6ICdTZWN0b3IgNjogTWFnbmV0b3NwaGVyZSBTdG9ybScsIHN0YXJ0Rmx5Ynk6IDMxLCByYWRTdXJnZVN0cmVuZ3RoOiAxLjU1LCBwbHVtZXNFbmFibGVkOiB0cnVlLCBmbHV4TG9iZVNwZWVkOiAwLjQ1IH0sXG4gIHsgbmFtZTogJ1NlY3RvciA3OiBHbG9iYWwgT2NlYW4gU3ludGhlc2lzJywgc3RhcnRGbHlieTogNDEsIHJhZFN1cmdlU3RyZW5ndGg6IDEuNjUsIHBsdW1lc0VuYWJsZWQ6IHRydWUsIGZsdXhMb2JlU3BlZWQ6IDAuNTIgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTZWN0b3JGb3JGbHlieShmbHlieU51bWJlcjogbnVtYmVyKTogU2VjdG9ySW5mbyB7XG4gIGxldCBjdXJyZW50ID0gU0VDVE9SU1swXTtcbiAgZm9yIChjb25zdCBzIG9mIFNFQ1RPUlMpIHtcbiAgICBpZiAoZmx5YnlOdW1iZXIgPj0gcy5zdGFydEZseWJ5KSBjdXJyZW50ID0gcztcbiAgfVxuICByZXR1cm4gY3VycmVudDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQb2NrZXRzKCk6IFRoaW5JY2VQb2NrZXRbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdjb25hbWFyYScsXG4gICAgICBuYW1lOiAnQ29uYW1hcmEgQ2hhb3MnLFxuICAgICAgYW5nbGVEZWc6IDM1LFxuICAgICAgdGhpY2tuZXNzS206IDYuNCxcbiAgICAgIG9jZWFuRGVwdGhLbTogMTAyLFxuICAgICAgaGFzUGx1bWU6IHRydWUsXG4gICAgICBkaXNjb3ZlcmVkOiBmYWxzZSxcbiAgICAgIHBsdW1lU2FtcGxlZDogZmFsc2UsXG4gICAgICBkZXNjcmlwdGlvbjogJ0p1bWJsZWQgaWNlIHJhZnRzIGZyb3plbiBpbiBwbGFjZSBhZnRlciB3YXJtIG9jZWFuIHdhdGVyIHdlbGxlZCB1cCB0aHJvdWdoIGZyYWN0dXJlcy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0aGVyYScsXG4gICAgICBuYW1lOiAnVGhlcmEgTWFjdWxhJyxcbiAgICAgIGFuZ2xlRGVnOiA3MixcbiAgICAgIHRoaWNrbmVzc0ttOiA0LjgsXG4gICAgICBvY2VhbkRlcHRoS206IDEwOCxcbiAgICAgIGhhc1BsdW1lOiB0cnVlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdBIGNvbGxhcHNpbmcgcmVkZGlzaC1icm93biBpY2UgYmFzaW4gc2l0dGluZyBkaXJlY3RseSBhYm92ZSBhIHNoYWxsb3cgc2FsdHdhdGVyIGxha2UuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncHd5bGwnLFxuICAgICAgbmFtZTogJ1B3eWxsIEltcGFjdCBCYXNpbicsXG4gICAgICBhbmdsZURlZzogMTA4LFxuICAgICAgdGhpY2tuZXNzS206IDcuOSxcbiAgICAgIG9jZWFuRGVwdGhLbTogOTgsXG4gICAgICBoYXNQbHVtZTogZmFsc2UsXG4gICAgICBkaXNjb3ZlcmVkOiBmYWxzZSxcbiAgICAgIHBsdW1lU2FtcGxlZDogZmFsc2UsXG4gICAgICBkZXNjcmlwdGlvbjogJ0EgZnJlc2ggY3JhdGVyIHdob3NlIGJyaWdodCBpY3kgcmF5cyBleGNhdmF0ZWQgY2xlYW4gZnJvemVuIHdhdGVyIGZyb20gZGVlcCBiZWxvdy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdtb3l0dXJhJyxcbiAgICAgIG5hbWU6ICdNb3l0dXJhIExpbmVhJyxcbiAgICAgIGFuZ2xlRGVnOiAxNDUsXG4gICAgICB0aGlja25lc3NLbTogNS41LFxuICAgICAgb2NlYW5EZXB0aEttOiAxMDQsXG4gICAgICBoYXNQbHVtZTogdHJ1ZSxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlLFxuICAgICAgcGx1bWVTYW1wbGVkOiBmYWxzZSxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQSBsb25nIGRvdWJsZS1yaWRnZSB0ZWN0b25pYyBjcmFjayBmbGV4ZWQgZGFpbHkgYnkgSnVwaXRlclx1MjAxOXMgaW1tZW5zZSB0aWRhbCBwdWxsLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3JoYWRhbWFudGh5cycsXG4gICAgICBuYW1lOiAnUmhhZGFtYW50aHlzIFJpZnQnLFxuICAgICAgYW5nbGVEZWc6IDE4MixcbiAgICAgIHRoaWNrbmVzc0ttOiA0LjMsXG4gICAgICBvY2VhbkRlcHRoS206IDExMixcbiAgICAgIGhhc1BsdW1lOiB0cnVlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdMb2NhdGVkIG9uIHRoZSBKdXBpdGVyLWZhY2luZyBzaWRlISBJbnRlbnNlIHJhZGlhdGlvbiwgYnV0IG9uZSBvZiB0aGUgdGhpbm5lc3QgaWNlIGNydXN0cyBvbiBFdXJvcGEuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnbWlub2UnLFxuICAgICAgbmFtZTogJ01pbm9zIExpbmVhJyxcbiAgICAgIGFuZ2xlRGVnOiAyMTUsXG4gICAgICB0aGlja25lc3NLbTogNi45LFxuICAgICAgb2NlYW5EZXB0aEttOiAxMDAsXG4gICAgICBoYXNQbHVtZTogZmFsc2UsXG4gICAgICBkaXNjb3ZlcmVkOiBmYWxzZSxcbiAgICAgIHBsdW1lU2FtcGxlZDogZmFsc2UsXG4gICAgICBkZXNjcmlwdGlvbjogJ0ludGVyc2VjdGluZyBydXN0LXRpbnRlZCByaWRnZXMgcmljaCBpbiBoeWRyYXRlZCBtYWduZXNpdW0gYW5kIHNvZGl1bSBzYWx0cy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0eXJlJyxcbiAgICAgIG5hbWU6ICdUeXJlIE11bHRpLVJpbmcnLFxuICAgICAgYW5nbGVEZWc6IDI0OCxcbiAgICAgIHRoaWNrbmVzc0ttOiA1LjEsXG4gICAgICBvY2VhbkRlcHRoS206IDEwNixcbiAgICAgIGhhc1BsdW1lOiB0cnVlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdDb25jZW50cmljIHNob2NrIHJpbmdzIGZyb20gYW4gYW5jaWVudCBpbXBhY3QgdGhhdCBuZWFybHkgcHVuY2hlZCBzdHJhaWdodCBpbnRvIHRoZSBvY2Vhbi4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjYXN0YWxpYScsXG4gICAgICBuYW1lOiAnQ2FzdGFsaWEgTWFjdWxhJyxcbiAgICAgIGFuZ2xlRGVnOiAyNzgsXG4gICAgICB0aGlja25lc3NLbTogNy40LFxuICAgICAgb2NlYW5EZXB0aEttOiA5OSxcbiAgICAgIGhhc1BsdW1lOiBmYWxzZSxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlLFxuICAgICAgcGx1bWVTYW1wbGVkOiBmYWxzZSxcbiAgICAgIGRlc2NyaXB0aW9uOiAnRGFyayByZWRkaXNoIG1pbmVyYWwgZGVwb3NpdHMgY29va2VkIGJ5IEp1cGl0ZXJcdTIwMTlzIGNoYXJnZWQgcGFydGljbGUgcmFkaWF0aW9uLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2FnZW5vcicsXG4gICAgICBuYW1lOiAnQWdlbm9yIExpbmVhJyxcbiAgICAgIGFuZ2xlRGVnOiAzMDYsXG4gICAgICB0aGlja25lc3NLbTogNi4xLFxuICAgICAgb2NlYW5EZXB0aEttOiAxMDUsXG4gICAgICBoYXNQbHVtZTogdHJ1ZSxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlLFxuICAgICAgcGx1bWVTYW1wbGVkOiBmYWxzZSxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQSBicmlnaHQgMSwzMDAta20tbG9uZyBzdHJpa2Utc2xpcCBpY2UgZmF1bHQgdGhhdCBtYXkgc3RpbGwgYmUgc2hpZnRpbmcgdG9kYXkuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY2FkbXVzJyxcbiAgICAgIG5hbWU6ICdDYWRtdXMgVHJlbmNoJyxcbiAgICAgIGFuZ2xlRGVnOiAzMzIsXG4gICAgICB0aGlja25lc3NLbTogOC42LFxuICAgICAgb2NlYW5EZXB0aEttOiA5NixcbiAgICAgIGhhc1BsdW1lOiBmYWxzZSxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlLFxuICAgICAgcGx1bWVTYW1wbGVkOiBmYWxzZSxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQSBkZWVwIHRyb3VnaCB3aGVyZSBzbGFicyBvZiBicml0dGxlIHN1cmZhY2UgaWNlIHN1YmR1Y3QgYmFjayBpbnRvIHdhcm1lciBjb252ZWN0aW5nIGljZS4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjaWxpeCcsXG4gICAgICBuYW1lOiAnQ2lsaXggRnJhY3R1cmUnLFxuICAgICAgYW5nbGVEZWc6IDEyLFxuICAgICAgdGhpY2tuZXNzS206IDguMixcbiAgICAgIG9jZWFuRGVwdGhLbTogOTcsXG4gICAgICBoYXNQbHVtZTogZmFsc2UsXG4gICAgICBkaXNjb3ZlcmVkOiBmYWxzZSxcbiAgICAgIHBsdW1lU2FtcGxlZDogZmFsc2UsXG4gICAgICBkZXNjcmlwdGlvbjogJ0NyaXNwIGNyaXNzLWNyb3NzaW5nIGZyYWN0dXJlcyByZXZlYWxpbmcgd2FybSBjb252ZWN0aW5nIGljZSBwbHVtZXMgYmVuZWF0aC4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdiZWx1cycsXG4gICAgICBuYW1lOiAnQmVsdXMgTGluZWEnLFxuICAgICAgYW5nbGVEZWc6IDE2MixcbiAgICAgIHRoaWNrbmVzc0ttOiA1LjksXG4gICAgICBvY2VhbkRlcHRoS206IDEwOSxcbiAgICAgIGhhc1BsdW1lOiB0cnVlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdIaWdoLXJhZGlhdGlvbiByaWZ0IHpvbmUgc2hvd2luZyBzdHJvbmcgcmFkYXIgcmVmbGVjdGlvbnMgZnJvbSBsaXF1aWQgYnJpbmUgcG9ja2V0cy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0YWxvcycsXG4gICAgICBuYW1lOiAnVGFsb3MgRG9tZScsXG4gICAgICBhbmdsZURlZzogMjMyLFxuICAgICAgdGhpY2tuZXNzS206IDcuMSxcbiAgICAgIG9jZWFuRGVwdGhLbTogMTAxLFxuICAgICAgaGFzUGx1bWU6IGZhbHNlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdBbiB1cHdhcnBlZCBpY2UgZG9tZSBwdXNoZWQgc2t5d2FyZCBieSBidW95YW50IHdhcm0gaWNlIHJpc2luZyBmcm9tIHRoZSBvY2VhbiBjZWlsaW5nLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3Bob2NpcycsXG4gICAgICBuYW1lOiAnUGhvY2lzIFZlbnQgRmllbGQnLFxuICAgICAgYW5nbGVEZWc6IDI5MixcbiAgICAgIHRoaWNrbmVzc0ttOiA0LjksXG4gICAgICBvY2VhbkRlcHRoS206IDExNSxcbiAgICAgIGhhc1BsdW1lOiB0cnVlLFxuICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgZGVzY3JpcHRpb246ICdGYWludCB3YXRlci12YXBvciBqZXRzIGhpbnQgYXQgYWN0aXZlIGh5ZHJvdGhlcm1hbCB2ZW50cyBoZWF0aW5nIHRoZSByb2NreSBzZWFmbG9vciAxMTUga20gZG93bi4nLFxuICAgIH0sXG4gIF07XG59XG5cbmV4cG9ydCBjb25zdCBFRFVfUE9QVVBTOiBSZWNvcmQ8c3RyaW5nLCBFZHVQb3B1cERlZj4gPSB7XG4gIHdlbGNvbWU6IHtcbiAgICBpZDogJ3dlbGNvbWUnLFxuICAgIHRhZzogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiBTdGVwIDEnLFxuICAgIHRpdGxlOiAnRmxvd2VyLVBldGFsIEZseWJ5cyBBcm91bmQgRXVyb3BhJyxcbiAgICBib2R5OiAnSW5zdGVhZCBvZiBjaXJjbGluZyBFdXJvcGEgY2xvc2VseSAod2hlcmUgSnVwaXRlclx1MjAxOXMgcmFkaWF0aW9uIHdvdWxkIGZyeSB0aGUgc3BhY2VjcmFmdCksIHlvdXIgcHJvYmUgd2VhdmVzIDQ5IGxvb3BpbmcgXCJmbG93ZXItcGV0YWxcIiBvcmJpdHMhIERyYWcgdGhlIGdsb3dpbmcgY3lhbiBhaW0gaGFuZGxlIChvciB1c2UgdGhlIHNsaWRlcnMpIHRvIGFpbSB5b3VyIGNsb3Nlc3QgZGlwLCBwcmVzcyBMYXVuY2ggRmx5YnksIHRoZW4gZmlyZSBSRUFTT04gUmFkYXIgYXMgeW91IHN3b29wIHBhc3QgdGhlIGljZS4nLFxuICAgIGZhY3Q6ICdSZWFsIFNjaWVuY2U6IEJlbmVhdGggRXVyb3BhXHUyMDE5cyBmcm96ZW4gY3J1c3QgaXMgYSBnbG9iYWwgc2FsdHdhdGVyIG9jZWFuIH4xMDAga20gZGVlcFx1MjAxNGhvbGRpbmcgbW9yZSB0aGFuIHR3aWNlIGFzIG11Y2ggd2F0ZXIgYXMgYWxsIG9mIEVhcnRoXHUyMDE5cyBvY2VhbnMgY29tYmluZWQhJyxcbiAgfSxcbiAgbGluZWFlOiB7XG4gICAgaWQ6ICdsaW5lYWUnLFxuICAgIHRhZzogJ0dlb2xvZ3kgRGlzY292ZXJ5JyxcbiAgICB0aXRsZTogJ1JlZGRpc2gtQnJvd24gTGluZWFlIFJpZGdlcycsXG4gICAgYm9keTogJ05vdGljZSB0aGUgY3Jpc3MtY3Jvc3NpbmcgcnVzdC1jb2xvcmVkIHN0cmVha3Mgb24gRXVyb3BhXHUyMDE5cyBpdm9yeSBpY2U/IFRob3NlIGFyZSBjYWxsZWQgXCJsaW5lYWVcIiAocHJvbm91bmNlZCBMSU4tZWUtYXkpLiBBcyBFdXJvcGEgb3JiaXRzIEp1cGl0ZXIsIGdyYXZpdHkgc3F1ZWV6ZXMgYW5kIHN0cmV0Y2hlcyB0aGUgbW9vbiwgY3JhY2tpbmcgdGhlIGljZSBzbyBzYWx0eSBzbHVzaCB3ZWxscyB1cCBhbmQgZnJlZXplcy4nLFxuICAgIGZhY3Q6ICdLLTEyIFRpcDogQWltIHlvdXIgcmFkYXIgcHVsc2VzIGFsb25nIGZyYWN0dXJlZCBzZWN0b3JzIHRvIG1lYXN1cmUgd2hldGhlciB0aGUgaWNlIHNoZWxsIGlzIHRoaWNrICgxNVx1MjAxMzI1IGttKSBvciBoaWRpbmcgYSB0aGluIHBvY2tldCAoPDEwIGttKSEnLFxuICB9LFxuICByYWRpYXRpb246IHtcbiAgICBpZDogJ3JhZGlhdGlvbicsXG4gICAgdGFnOiAnSGF6YXJkIFdhcm5pbmcnLFxuICAgIHRpdGxlOiAnSnVwaXRlclx1MjAxOXMgUmFkaWF0aW9uIEJlbHQgJiBQYXRoIFB1c2gnLFxuICAgIGJvZHk6ICdUaGUgZ2xvd2luZyBSRUQgR1JJRCBhcm91bmQgRXVyb3BhIG1hcmtzIEp1cGl0ZXJcdTIwMTlzIGludGVuc2UgcmFkaWF0aW9uIGJlbHRcdTIwMTRzdHJvbmdlc3Qgb24gdGhlIGxlZnQgKEp1cGl0ZXItZmFjaW5nKSBzaWRlISBMaW5nZXJpbmcgaW5zaWRlIGhlYXRzIHVwIHlvdXIgUmFkaWF0aW9uIE1ldGVyIEFORCBwdXNoZXMgeW91ciBwcm9iZSBvZmYgaXRzIHBsYW5uZWQgY3lhbiBwYXRoLicsXG4gICAgZmFjdDogJ0ZsaWdodCBUaXA6IERpcCBpbiBqdXN0IGNsb3NlIGVub3VnaCB0byBzY2FuLCB0aGVuIHN3aW5nIGJhY2sgb3V0IHRvIHNhZmUgc3BhY2Ugc28geW91ciBlbGVjdHJvbmljcyBjb29sIGRvd24uIElmIHJhZGlhdGlvbiBoaXRzIDEwMCUsIHRoZSBmbHlieSBmYWlscyEnLFxuICB9LFxuICB0aGluX2ljZToge1xuICAgIGlkOiAndGhpbl9pY2UnLFxuICAgIHRhZzogJ0JyZWFrdGhyb3VnaCBTY2FuIScsXG4gICAgdGl0bGU6ICdUaGluIEljZSBQb2NrZXQgTG9jYXRlZCAoPDEwIGttKScsXG4gICAgYm9keTogJ1lvdXIgUkVBU09OIGljZS1wZW5ldHJhdGluZyByYWRhciBib3VuY2VkIG9mZiBsaXF1aWQgc2FsdHdhdGVyIGxlc3MgdGhhbiAxMCBrbSBiZWxvdyB0aGUgc3VyZmFjZSEgWW91IGp1c3QgdW5sb2NrZWQgYSBkZXRhaWxlZCBTdWJzdXJmYWNlIENyb3NzLVNlY3Rpb24gY3V0YXdheSBkaWFncmFtIHNob3dpbmcgdGhlIGljZSBzaGVsbCBhbmQgMTAwIGttIG9jZWFuIGJlbmVhdGguJyxcbiAgICBmYWN0OiAnV2h5IEl0IE1hdHRlcnM6IFRoaW4gaWNlIHBvY2tldHMgYXJlIHByaW1lIHdpbmRvd3Mgd2hlcmUgbnV0cmllbnRzIGZyb20gdGhlIHN1cmZhY2UgY2FuIG1peCB3aXRoIHRoZSB3YXJtIG9jZWFuIGJlbG93XHUyMDE0YW5kIHdoZXJlIGZ1dHVyZSBtaXNzaW9ucyBtaWdodCBzZWFyY2ggZm9yIGxpZmUhJyxcbiAgfSxcbiAgcGx1bWU6IHtcbiAgICBpZDogJ3BsdW1lJyxcbiAgICB0YWc6ICdPY2VhbiBDaGVtaXN0cnkgU2FtcGxlZCEnLFxuICAgIHRpdGxlOiAnV2F0ZXItVmFwb3IgUGx1bWUgQ2FwdHVyZWQnLFxuICAgIGJvZHk6ICdZb3UgZmxldyByaWdodCB0aHJvdWdoIGEgZmFpbnQgZ2V5c2VyIG9mIHdhdGVyIHZhcG9yIGVydXB0aW5nIGZyb20gYSBjcmFjayBpbiBFdXJvcGFcdTIwMTlzIGljZSEgWW91ciBvbmJvYXJkIG1hc3Mgc3BlY3Ryb21ldGVyIGp1c3QgYW5hbHl6ZWQgb2NlYW4gc2FsdHMgYW5kIG9yZ2FuaWMgbW9sZWN1bGVzIHN0cmFpZ2h0IGZyb20gc3BhY2UuJyxcbiAgICBmYWN0OiAnUmVhbCBNaXNzaW9uIFdvcmtmbG93OiBTYW1wbGluZyBwbHVtZXMgbGV0cyBzY2llbnRpc3RzIFwidGFzdGVcIiBFdXJvcGFcdTIwMTlzIGhpZGRlbiBvY2VhbiB3aXRob3V0IGV2ZXIgaGF2aW5nIHRvIGRyaWxsIHRocm91Z2ggbWlsZXMgb2Ygc29saWQgaWNlIScsXG4gIH0sXG4gIHVwZ3JhZGU6IHtcbiAgICBpZDogJ3VwZ3JhZGUnLFxuICAgIHRhZzogJ0VuZ2luZWVyaW5nIExhYiBVbmxvY2tlZCcsXG4gICAgdGl0bGU6ICdVcGdyYWRlIFlvdXIgUkVBU09OIFJhZGFyICYgVmF1bHQnLFxuICAgIGJvZHk6ICdZb3VcdTIwMTl2ZSBjb2xsZWN0ZWQgZW5vdWdoIFNjaWVuY2UgRGF0YSB0byB1cGdyYWRlIHlvdXIgc3BhY2VjcmFmdCEgT3BlbiB0aGUgVXBncmFkZXMgcGFuZWwgYXQgdGhlIHRvcCB0byB3aWRlbiB5b3VyIHJhZGFyIHNjYW4gc3dhdGgsIHNwZWVkIHVwIHB1bHNlIHJlY2hhcmdlLCBvciByZWluZm9yY2UgeW91ciB0aXRhbml1bSBSYWRpYXRpb24gVmF1bHQuJyxcbiAgICBmYWN0OiAnUmVhbCBIYXJkd2FyZTogVGhlIHJlYWwgRXVyb3BhIENsaXBwZXIgY2FycmllcyBhIHRoaWNrIHRpdGFuaXVtLWFsdW1pbnVtIHJhZGlhdGlvbiB2YXVsdCB0byBzaGllbGQgaXRzIGNvbXB1dGVycyBmcm9tIEp1cGl0ZXJcdTIwMTlzIHBhcnRpY2xlIHN0b3Jtcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlRGVmIHtcbiAga2V5OiAnc3dhdGgnIHwgJ3Bvd2VyJyB8ICdzaGllbGRpbmcnO1xuICBuYW1lOiBzdHJpbmc7XG4gIGRlc2M6IHN0cmluZztcbiAgY29zdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgZWZmZWN0TGFiZWw6IChsdmw6IG51bWJlcikgPT4gc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9ERUZTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBrZXk6ICdzd2F0aCcsXG4gICAgbmFtZTogJ1JFQVNPTiBSYWRhciBTd2F0aCcsXG4gICAgZGVzYzogJ1dpZGVucyB5b3VyIGljZS1wZW5ldHJhdGluZyByYWRhciBiZWFtIGFuZCBzY2FuIHJlYWNoIHRvIG1hcCBtb3JlIGxvbmdpdHVkZSBwZXIgcHVsc2UuJyxcbiAgICBjb3N0czogWzEyMCwgMjYwLCA0NTBdLFxuICAgIGVmZmVjdExhYmVsOiAobHZsKSA9PiBgQmVhbSBXaWR0aDogJHsyNCArIGx2bCAqIDh9XHUwMEIwYCxcbiAgfSxcbiAge1xuICAgIGtleTogJ3Bvd2VyJyxcbiAgICBuYW1lOiAnUHVsc2UgQ2FwYWNpdG9yJyxcbiAgICBkZXNjOiAnUmVjaGFyZ2VzIHJhZGFyIHB1bHNlcyBmYXN0ZXIgYW5kIGJvb3N0cyBTY2llbmNlIERhdGEgZWFybmVkIGZyb20gZXZlcnkgc2Nhbi4nLFxuICAgIGNvc3RzOiBbMTIwLCAyNTAsIDQyMF0sXG4gICAgZWZmZWN0TGFiZWw6IChsdmwpID0+IGBDb29sZG93bjogJHsoMC44NSAtIGx2bCAqIDAuMTQpLnRvRml4ZWQoMil9c2AsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdzaGllbGRpbmcnLFxuICAgIG5hbWU6ICdUaXRhbml1bSBSYWRpYXRpb24gVmF1bHQnLFxuICAgIGRlc2M6ICdSZWR1Y2VzIHJhZGlhdGlvbiBidWlsZHVwIGluc2lkZSB0aGUgcmVkIGdyaWQgYW5kIHJlc2lzdHMgb3JiaXRhbCBwYXRoIHBlcnR1cmJhdGlvbi4nLFxuICAgIGNvc3RzOiBbMTQwLCAyODAsIDQ4MF0sXG4gICAgZWZmZWN0TGFiZWw6IChsdmwpID0+IGBTaGllbGRpbmc6IC0ke2x2bCAqIDE4fSUgUmFkYCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgT3JiaXRQbGFuIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRVVST1BBX1JBRElVU19XT1JMRCA9IDkyOyAvLyBWaXN1YWwgcmFkaXVzIG9mIEV1cm9wYSBpbiB3b3JsZCB1bml0c1xuZXhwb3J0IGNvbnN0IFJBRF9aT05FX09VVEVSX1dPUkxEID0gMjM1OyAvLyBPdXRlciBlZGdlIG9mIGdsb3dpbmcgcmVkIHJhZGlhdGlvbiBncmlkXG5leHBvcnQgY29uc3QgQVBPQVBTSVNfV09STEQgPSAzNDU7IC8vIFNhZmUgb3V0ZXIgdHVybmFyb3VuZCByYWRpdXMgZm9yIGZsb3dlci1wZXRhbCBvcmJpdHNcblxuLyoqXG4gKiBDb252ZXJ0IHBlcmlhcHNpcyBhbHRpdHVkZSBpbiBrbSAoMTQwLi43NjAga20pIHRvIHdvcmxkIHVuaXRzIGZyb20gRXVyb3BhJ3MgY2VudGVyLlxuICogMTQwIGttIC0+IH4xMjIgd29ybGQgdW5pdHMgKGRlZXAgaW5zaWRlIHJlZCByYWRpYXRpb24gZ3JpZCEpXG4gKiA3NjAga20gLT4gfjI1MCB3b3JsZCB1bml0cyAoc2FmZSBza2ltIG5lYXIgb3V0ZXIgZWRnZSBvZiByYWRpYXRpb24gZ3JpZClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBlcmlhcHNpc0ttVG9Xb3JsZChwZXJpYXBzaXNLbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChwZXJpYXBzaXNLbSAtIDE0MCkgLyAoNzYwIC0gMTQwKSkpO1xuICByZXR1cm4gMTIyICsgdCAqIDEyODtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdvcmxkUmFkaXVzVG9BbHRpdHVkZUttKHJXb3JsZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgZGlzdEFib3ZlU3VyZmFjZSA9IE1hdGgubWF4KDAsIHJXb3JsZCAtIEVVUk9QQV9SQURJVVNfV09STEQpO1xuICByZXR1cm4gTWF0aC5yb3VuZCgoZGlzdEFib3ZlU3VyZmFjZSAvIDEyOCkgKiA2MjAgKyA0MCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3b3JsZFRvUGVyaWFwc2lzS20ocldvcmxkOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMTIyLCBNYXRoLm1pbigyNTAsIHJXb3JsZCkpO1xuICBjb25zdCB0ID0gKGNsYW1wZWQgLSAxMjIpIC8gMTI4O1xuICByZXR1cm4gTWF0aC5yb3VuZCgoMTQwICsgdCAqICg3NjAgLSAxNDApKSAvIDEwKSAqIDEwO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIGEgc21vb3RoIGVsbGlwdGljYWwgXCJmbG93ZXItcGV0YWxcIiBmbHlieSBwb2ludCBmb3IgcGFyYW1ldGVyIHUgaW4gWzAsIDFdLlxuICogdSA9IDA6IHN0YXJ0cyBhdCBvdXRlciBhcG9hcHNpcyAoc2FmZSBzcGFjZSlcbiAqIHUgPSAwLjU6IHBhc3NlcyBjbG9zZXN0IGFwcHJvYWNoIChwZXJpYXBzaXMpIGF0IGFwcHJvYWNoQW5nbGVEZWdcbiAqIHUgPSAxLjA6IHN3aW5ncyBiYWNrIG91dCB0byBvdXRlciBhcG9hcHNpc1xuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlUGV0YWxQb2ludChcbiAgcGxhbjogT3JiaXRQbGFuLFxuICB1OiBudW1iZXJcbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgYW5nbGVSYWQ6IG51bWJlciB9IHtcbiAgY29uc3QgcnAgPSBwZXJpYXBzaXNLbVRvV29ybGQocGxhbi5wZXJpYXBzaXNLbSk7XG4gIGNvbnN0IHJhID0gQVBPQVBTSVNfV09STEQ7XG4gIGNvbnN0IGEgPSAocnAgKyByYSkgKiAwLjU7XG4gIGNvbnN0IGUgPSAocmEgLSBycCkgLyAocmEgKyBycCk7XG4gIGNvbnN0IHAgPSBhICogKDEgLSBlICogZSk7XG5cbiAgLy8gVHJ1ZSBhbm9tYWx5IG51IHN3ZWVwcyBmcm9tIC1QSSAoYXBvYXBzaXMpIHRocm91Z2ggMCAocGVyaWFwc2lzKSB0byArUEkgKGFwb2Fwc2lzKVxuICAvLyBVc2luZyBLZXBsZXItbGlrZSBzcGVlZCBib29zdCBuZWFyIHBlcmlhcHNpcyAoZmFzdGVyIGRpcCwgc2xvd2VyIG91dGVyIHR1cm4pXG4gIGNvbnN0IE0gPSAodSAtIDAuNSkgKiBNYXRoLlBJICogMjsgLy8gLVBJIC4uICtQSVxuICAvLyAyLWl0ZXJhdGlvbiBOZXd0b24gc29sdmUgZm9yIEVjY2VudHJpYyBBbm9tYWx5IEUgLSBlKnNpbihFKSA9IE1cbiAgbGV0IEUgPSBNO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgIEUgPSBFIC0gKEUgLSBlICogTWF0aC5zaW4oRSkgLSBNKSAvICgxIC0gZSAqIE1hdGguY29zKEUpKTtcbiAgfVxuICBjb25zdCBjb3NOdSA9IChNYXRoLmNvcyhFKSAtIGUpIC8gKDEgLSBlICogTWF0aC5jb3MoRSkpO1xuICBjb25zdCBzaW5OdSA9IChNYXRoLnNxcnQoTWF0aC5tYXgoMCwgMSAtIGUgKiBlKSkgKiBNYXRoLnNpbihFKSkgLyAoMSAtIGUgKiBNYXRoLmNvcyhFKSk7XG4gIGNvbnN0IG51ID0gTWF0aC5hdGFuMihzaW5OdSwgY29zTnUpO1xuXG4gIGNvbnN0IHIgPSBwIC8gKDEgKyBlICogTWF0aC5jb3MobnUpKTtcbiAgY29uc3QgcGVyaVJhZCA9IChwbGFuLmFwcHJvYWNoQW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgY29uc3QgYW5nbGVSYWQgPSBwZXJpUmFkICsgbnU7XG5cbiAgcmV0dXJuIHtcbiAgICB4OiBNYXRoLmNvcyhhbmdsZVJhZCkgKiByLFxuICAgIHk6IE1hdGguc2luKGFuZ2xlUmFkKSAqIHIsXG4gICAgcixcbiAgICBhbmdsZVJhZCxcbiAgfTtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyBKdXBpdGVyJ3MgcmFkaWF0aW9uIGZpZWxkIGludGVuc2l0eSBbMC4uMS41XSBhbmQgcGVydHVyYmF0aW9uIHZlY3RvclxuICogYXQgcG9zaXRpb24gKHgsIHkpIHJlbGF0aXZlIHRvIEV1cm9wYSdzIGNlbnRlci5cbiAqIEp1cGl0ZXIgc2l0cyB0byB0aGUgTEVGVCAoLVgpLCBzbyByYWRpYXRpb24gaXMgc3Ryb25nZXIgb24gdGhlIEp1cGl0ZXItZmFjaW5nIGhlbWlzcGhlcmUsXG4gKiBwbHVzIGFuIG9yYml0aW5nIG1hZ25ldGljIGZsdXggbG9iZSBpbiBsYXRlciBzZWN0b3JzIVxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVSYWRpYXRpb25GaWVsZChcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHJhZFN1cmdlU3RyZW5ndGg6IG51bWJlcixcbiAgZmx1eExvYmVBbmdsZVJhZDogbnVtYmVyLFxuICBzaGllbGRpbmdMZXZlbDogbnVtYmVyXG4pOiB7XG4gIGluWm9uZTogYm9vbGVhbjtcbiAgaW50ZW5zaXR5OiBudW1iZXI7ICAgICAgIC8vIDAuLjEuNSBub3JtYWxpemVkXG4gIHB1c2hYOiBudW1iZXI7ICAgICAgICAgICAvLyBQZXJ0dXJiYXRpb24gYWNjZWxlcmF0aW9uIFggKHdvcmxkIHVuaXRzIC8gc14yKVxuICBwdXNoWTogbnVtYmVyOyAgICAgICAgICAgLy8gUGVydHVyYmF0aW9uIGFjY2VsZXJhdGlvbiBZICh3b3JsZCB1bml0cyAvIHNeMilcbiAgcmFkUmF0ZVBlclNlYzogbnVtYmVyOyAgIC8vIFJhZGlhdGlvbiAlIGFkZGVkIHBlciBzZWNvbmRcbn0ge1xuICBjb25zdCByID0gTWF0aC5oeXBvdCh4LCB5KTtcbiAgaWYgKHIgPD0gMSkge1xuICAgIHJldHVybiB7IGluWm9uZTogdHJ1ZSwgaW50ZW5zaXR5OiAxLjUsIHB1c2hYOiAwLCBwdXNoWTogMCwgcmFkUmF0ZVBlclNlYzogNDUgfTtcbiAgfVxuXG4gIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih5LCB4KTtcbiAgLy8gSnVwaXRlciBpcyBvbiB0aGUgbGVmdCAoYW5nbGUgPSBQSSkuIGNvcyhhbmdsZSAtIFBJKSA9IC1jb3MoYW5nbGUpIGlzICsxIG9uIEp1cGl0ZXIgc2lkZS5cbiAgY29uc3QganVwaXRlckZhY2luZyA9ICgtTWF0aC5jb3MoYW5nbGUpICsgMSkgKiAwLjU7IC8vIDAgKHJpZ2h0KSAuLiAxIChsZWZ0KVxuICBjb25zdCBsb2JlQWxpZ24gPSAoTWF0aC5jb3MoYW5nbGUgLSBmbHV4TG9iZUFuZ2xlUmFkKSArIDEpICogMC41O1xuXG4gIC8vIER5bmFtaWMgb3V0ZXIgYm91bmRhcnkgYnVsZ2VzIHNsaWdodGx5IHRvd2FyZCBKdXBpdGVyXG4gIGNvbnN0IGxvY2FsT3V0ZXJSID0gUkFEX1pPTkVfT1VURVJfV09STEQgKyBqdXBpdGVyRmFjaW5nICogMjggKyBsb2JlQWxpZ24gKiAxNDtcbiAgaWYgKHIgPj0gbG9jYWxPdXRlclIpIHtcbiAgICByZXR1cm4geyBpblpvbmU6IGZhbHNlLCBpbnRlbnNpdHk6IDAsIHB1c2hYOiAwLCBwdXNoWTogMCwgcmFkUmF0ZVBlclNlYzogMCB9O1xuICB9XG5cbiAgY29uc3QgZGVwdGggPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAobG9jYWxPdXRlclIgLSByKSAvIChsb2NhbE91dGVyUiAtIEVVUk9QQV9SQURJVVNfV09STEQpKSk7XG4gIGNvbnN0IHJhd0ludGVuc2l0eSA9ICgwLjMgKyBkZXB0aCAqIDAuOTUpICogKDAuNzggKyBqdXBpdGVyRmFjaW5nICogMC40NSArIGxvYmVBbGlnbiAqIDAuMjIpICogcmFkU3VyZ2VTdHJlbmd0aDtcblxuICBjb25zdCBzaGllbGRGYWN0b3IgPSBNYXRoLm1heCgwLjQyLCAxIC0gc2hpZWxkaW5nTGV2ZWwgKiAwLjE4KTtcbiAgY29uc3QgcmFkUmF0ZVBlclNlYyA9IHJhd0ludGVuc2l0eSAqIDE2LjUgKiBzaGllbGRGYWN0b3I7XG5cbiAgLy8gUmFkaWF0aW9uIHByZXNzdXJlIGFjdGl2ZWx5IHB1c2hlcyB0aGUgcHJvYmUgb2ZmIGNvdXJzZTpcbiAgLy8gQ29tYmluZXMgb3V0d2FyZCByYWRpYWwga2ljayArIHRhbmdlbnRpYWwgSnVwaXRlciBtYWduZXRvc3BoZXJpYyBwbGFzbWEgZHJpZnQhXG4gIGNvbnN0IG54ID0geCAvIHI7XG4gIGNvbnN0IG55ID0geSAvIHI7XG4gIGNvbnN0IHR4ID0gLW55O1xuICBjb25zdCB0eSA9IG54O1xuICBjb25zdCBwZXJ0dXJiU3RyZW5ndGggPSByYXdJbnRlbnNpdHkgKiAyOCAqIHNoaWVsZEZhY3RvcjtcblxuICAvLyBEcmlmdCBwdXNoZXMgbWFpbmx5IGF3YXkgZnJvbSBKdXBpdGVyICgrWCkgYW5kIHRhbmdlbnRpYWxseSBhbG9uZyBwbGFzbWEgZmxvd1xuICBjb25zdCBwdXNoWCA9IChueCAqIDAuNTUgKyAwLjQ1ICsgdHggKiAwLjM1KSAqIHBlcnR1cmJTdHJlbmd0aDtcbiAgY29uc3QgcHVzaFkgPSAobnkgKiAwLjU1ICsgdHkgKiAwLjM1KSAqIHBlcnR1cmJTdHJlbmd0aDtcblxuICByZXR1cm4ge1xuICAgIGluWm9uZTogdHJ1ZSxcbiAgICBpbnRlbnNpdHk6IHJhd0ludGVuc2l0eSxcbiAgICBwdXNoWCxcbiAgICBwdXNoWSxcbiAgICByYWRSYXRlUGVyU2VjLFxuICB9O1xufVxuXG4vKipcbiAqIFByZWRpY3RzIG92ZXJhbGwgcmFkaWF0aW9uIHJpc2sgZm9yIGEgcGxhbm5lZCBmbG93ZXItcGV0YWwgb3JiaXQgYmVmb3JlIGxhdW5jaC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHByZWRpY3RPcmJpdFJpc2soXG4gIHBsYW46IE9yYml0UGxhbixcbiAgcmFkU3VyZ2VTdHJlbmd0aDogbnVtYmVyLFxuICBmbHV4TG9iZUFuZ2xlUmFkOiBudW1iZXIsXG4gIHNoaWVsZGluZ0xldmVsOiBudW1iZXJcbik6ICdMT1cnIHwgJ01PREVSQVRFJyB8ICdISUdIJyB7XG4gIGxldCB0b3RhbFJhZCA9IDA7XG4gIGNvbnN0IHNhbXBsZXMgPSAyNDtcbiAgY29uc3QgYXBwcm94RHVyYXRpb24gPSAxMS41O1xuICBjb25zdCBkdCA9IGFwcHJveER1cmF0aW9uIC8gc2FtcGxlcztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgY29uc3QgcHQgPSBzYW1wbGVQZXRhbFBvaW50KHBsYW4sIGkgLyBzYW1wbGVzKTtcbiAgICBjb25zdCBmaWVsZCA9IGV2YWx1YXRlUmFkaWF0aW9uRmllbGQocHQueCwgcHQueSwgcmFkU3VyZ2VTdHJlbmd0aCwgZmx1eExvYmVBbmdsZVJhZCwgc2hpZWxkaW5nTGV2ZWwpO1xuICAgIHRvdGFsUmFkICs9IGZpZWxkLnJhZFJhdGVQZXJTZWMgKiBkdDtcbiAgfVxuICBpZiAodG90YWxSYWQgPj0gNjgpIHJldHVybiAnSElHSCc7XG4gIGlmICh0b3RhbFJhZCA+PSAzMikgcmV0dXJuICdNT0RFUkFURSc7XG4gIHJldHVybiAnTE9XJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNob3J0ZXN0QW5nbGVEZWcoYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgZCA9ICgoYiAtIGEgKyAxODApICUgMzYwICsgMzYwKSAlIDM2MCAtIDE4MDtcbiAgcmV0dXJuIGQ7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1BUFBFRF9CSU5fQ09VTlQgfSBmcm9tICcuLi9kYXRhL21pc3Npb25EYXRhJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdldXJvcGFfaWNlX21hcHBlcl9zYXZlX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2V1cm9wYV9pY2VfbWFwcGVyX2hpZ2hfc2NvcmUnO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdFNhdmUoKTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgZmx5YnlOdW1iZXI6IDEsXG4gICAgc2NvcmU6IDAsXG4gICAgc2NpZW5jZURhdGE6IDAsXG4gICAgZGlzY292ZXJlZFBvY2tldElkczogW10sXG4gICAgc2FtcGxlZFBsdW1lSWRzOiBbXSxcbiAgICBtYXBwZWRCaW5zOiBuZXcgQXJyYXkoTUFQUEVEX0JJTl9DT1VOVCkuZmlsbCgwKSxcbiAgICB1cGdyYWRlczogeyBzd2F0aDogMCwgcG93ZXI6IDAsIHNoaWVsZGluZzogMCB9LFxuICAgIHNlZW5Qb3B1cHM6IFtdLFxuICAgIGNvbXBsZXRlZFBldGFsczogW10sXG4gICAgaGlnaFNjb3JlOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZE1pc3Npb25TYXZlKCk6IFByb21pc2U8eyBzYXZlOiBTYXZlRGF0YTsgaGFzRXhpc3RpbmdSdW46IGJvb2xlYW4gfT4ge1xuICBjb25zdCBkZWYgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGNvbnN0IHN0b3JlZEhpZ2ggPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gIGNvbnN0IHNhZmVIaWdoID0gTnVtYmVyLmlzRmluaXRlKHN0b3JlZEhpZ2gpID8gTWF0aC5tYXgoMCwgc3RvcmVkSGlnaCkgOiAwO1xuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgZGVmLmhpZ2hTY29yZSA9IHNhZmVIaWdoO1xuICAgIHJldHVybiB7IHNhdmU6IGRlZiwgaGFzRXhpc3RpbmdSdW46IGZhbHNlIH07XG4gIH1cblxuICBjb25zdCBiaW5zID0gQXJyYXkuaXNBcnJheShyYXcubWFwcGVkQmlucykgJiYgcmF3Lm1hcHBlZEJpbnMubGVuZ3RoID09PSBNQVBQRURfQklOX0NPVU5UXG4gICAgPyByYXcubWFwcGVkQmlucy5tYXAoKHYpID0+ICh2ID8gMSA6IDApKVxuICAgIDogZGVmLm1hcHBlZEJpbnM7XG5cbiAgY29uc3QgdXBnID0gcmF3LnVwZ3JhZGVzICYmIHR5cGVvZiByYXcudXBncmFkZXMgPT09ICdvYmplY3QnID8gcmF3LnVwZ3JhZGVzIDogZGVmLnVwZ3JhZGVzO1xuICBjb25zdCBjbGFtcEx2bCA9IChuOiB1bmtub3duKSA9PlxuICAgIE51bWJlci5pc0Zpbml0ZShuKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IoTnVtYmVyKG4pKSkpIDogMDtcblxuICBjb25zdCBzYXZlOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGZseWJ5TnVtYmVyOiBOdW1iZXIuaXNGaW5pdGUocmF3LmZseWJ5TnVtYmVyKVxuICAgICAgPyBNYXRoLm1heCgxLCBNYXRoLm1pbig0OSwgTWF0aC5mbG9vcihOdW1iZXIocmF3LmZseWJ5TnVtYmVyKSkpKVxuICAgICAgOiAxLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoTnVtYmVyKHJhdy5zY29yZSkpKSA6IDAsXG4gICAgc2NpZW5jZURhdGE6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NpZW5jZURhdGEpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoTnVtYmVyKHJhdy5zY2llbmNlRGF0YSkpKVxuICAgICAgOiAwLFxuICAgIGRpc2NvdmVyZWRQb2NrZXRJZHM6IEFycmF5LmlzQXJyYXkocmF3LmRpc2NvdmVyZWRQb2NrZXRJZHMpXG4gICAgICA/IHJhdy5kaXNjb3ZlcmVkUG9ja2V0SWRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgc2FtcGxlZFBsdW1lSWRzOiBBcnJheS5pc0FycmF5KHJhdy5zYW1wbGVkUGx1bWVJZHMpXG4gICAgICA/IHJhdy5zYW1wbGVkUGx1bWVJZHMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBtYXBwZWRCaW5zOiBiaW5zLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBzd2F0aDogY2xhbXBMdmwodXBnLnN3YXRoKSxcbiAgICAgIHBvd2VyOiBjbGFtcEx2bCh1cGcucG93ZXIpLFxuICAgICAgc2hpZWxkaW5nOiBjbGFtcEx2bCh1cGcuc2hpZWxkaW5nKSxcbiAgICB9LFxuICAgIHNlZW5Qb3B1cHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Qb3B1cHMpXG4gICAgICA/IHJhdy5zZWVuUG9wdXBzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgY29tcGxldGVkUGV0YWxzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRQZXRhbHMpXG4gICAgICA/IHJhdy5jb21wbGV0ZWRQZXRhbHNcbiAgICAgICAgICAuZmlsdGVyKFxuICAgICAgICAgICAgKHApOiBwIGlzIHsgYW5nbGVEZWc6IG51bWJlcjsgcGVyaWFwc2lzS206IG51bWJlciB9ID0+XG4gICAgICAgICAgICAgIEJvb2xlYW4ocCkgJiYgTnVtYmVyLmlzRmluaXRlKHAuYW5nbGVEZWcpICYmIE51bWJlci5pc0Zpbml0ZShwLnBlcmlhcHNpc0ttKVxuICAgICAgICAgIClcbiAgICAgICAgICAuc2xpY2UoMCwgNDkpXG4gICAgICA6IFtdLFxuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2FmZUhpZ2gsIE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE51bWJlcihyYXcuaGlnaFNjb3JlKSA6IDApLFxuICB9O1xuXG4gIGNvbnN0IGhhc0V4aXN0aW5nUnVuID0gc2F2ZS5mbHlieU51bWJlciA+IDEgfHwgc2F2ZS5zY29yZSA+IDAgfHwgc2F2ZS5kaXNjb3ZlcmVkUG9ja2V0SWRzLmxlbmd0aCA+IDA7XG4gIHJldHVybiB7IHNhdmUsIGhhc0V4aXN0aW5nUnVuIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlTWlzc2lvbkNoZWNrcG9pbnQoc2F2ZTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgaGlnaCA9IE1hdGgubWF4KHNhdmUuaGlnaFNjb3JlLCBzYXZlLnNjb3JlKTtcbiAgc2F2ZS5oaWdoU2NvcmUgPSBoaWdoO1xuICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgc2F2ZVN0YXRlKFNBVkVfS0VZLCBzYXZlKSxcbiAgICBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIGhpZ2gpLFxuICBdKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGNsZWFyTWlzc2lvblJ1bigpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZE1pc3Npb25BdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbU0FWRV9LRVldOiBzbmFwLFxuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBNYXRoLm1heChzbmFwLmhpZ2hTY29yZSwgc25hcC5zY29yZSksXG4gICAgICB9O1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICk7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9TeXN0ZW0ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZXVyb3BhX2ljZV9tYXBwZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fb3JiaXRhbC5tcDMnLFxuICAgICAgcmFkYXI6ICdhc3NldHMvYXVkaW8vcmFkYXJfcGluZy53YXYnLFxuICAgICAgcGx1bWU6ICdhc3NldHMvYXVkaW8vcGx1bWVfc2FtcGxlLndhdicsXG4gICAgICB0aGluSWNlOiAnYXNzZXRzL2F1ZGlvL3RoaW5faWNlX2ZvdW5kLndhdicsXG4gICAgICByYWRXYXJuOiAnYXNzZXRzL2F1ZGlvL3JhZF93YXJuLndhdicsXG4gICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vbGF1bmNoLndhdicsXG4gICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9mbHlieV9jb21wbGV0ZS53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICAgIGZhaWw6ICdhc3NldHMvYXVkaW8vbWlzc2lvbl9mYWlsLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KFxuICAgIGtleTogJ3JhZGFyJyB8ICdwbHVtZScgfCAndGhpbkljZScgfCAncmFkV2FybicgfCAnbGF1bmNoJyB8ICdjb21wbGV0ZScgfCAnY2xpY2snIHwgJ2ZhaWwnLFxuICAgIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVGhpbkljZVBvY2tldCB9IGZyb20gJy4uL3R5cGVzJztcblxuLyoqXG4gKiBEcmF3cyBhIGNyaXNwLCBnbG93aW5nLWN5YW4gcmFkYXItY3V0YXdheSBjcm9zcy1zZWN0aW9uIGRpYWdyYW0gb2YgRXVyb3BhJ3NcbiAqIGZyYWN0dXJlZCBpdm9yeSBpY2Ugc2hlbGwsIHJlZGRpc2gtYnJvd24gbGluZWFlIHJpZGdlcywgdGhpbi1pY2UgcG9ja2V0ICg8MTAga20pLFxuICogMTAwIGttIGdsb2JhbCBzYWx0d2F0ZXIgb2NlYW4gKDJ4IEVhcnRoJ3Mgb2NlYW4gdm9sdW1lKSwgYW5kIGh5ZHJvdGhlcm1hbCBzZWFmbG9vciB2ZW50cy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckNyb3NzU2VjdGlvbkRpYWdyYW0oXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHBvY2tldDogVGhpbkljZVBvY2tldFxuKTogdm9pZCB7XG4gIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICBjb25zdCBjc3NXID0gY2FudmFzLmNsaWVudFdpZHRoIHx8IDY2MDtcbiAgY29uc3QgY3NzSCA9IGNhbnZhcy5jbGllbnRIZWlnaHQgfHwgMjYwO1xuICBjYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKGNzc1cgKiBkcHIpO1xuICBjYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChjc3NIICogZHByKTtcblxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcbiAgY3R4LnNjYWxlKGRwciwgZHByKTtcblxuICBjb25zdCB3ID0gY3NzVztcbiAgY29uc3QgaCA9IGNzc0g7XG5cbiAgLy8gMS4gRGVlcCBzcGFjZSB0b3AgYmFuZFxuICBjb25zdCBzcGFjZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gIHNwYWNlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNDBhMTYnKTtcbiAgc3BhY2VHcmFkLmFkZENvbG9yU3RvcCgwLjI0LCAnIzA4MTgyZScpO1xuICBzcGFjZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDMwODEyJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBzcGFjZUdyYWQ7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAvLyBTdWJ0bGUgcmFkYXIgYmx1ZXByaW50IGdyaWRcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDIyNCwgMjU1LCAwLjA4KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBmb3IgKGxldCBneCA9IDQwOyBneCA8IHc7IGd4ICs9IDMyKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZ3gsIDApO1xuICAgIGN0eC5saW5lVG8oZ3gsIGgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuICBmb3IgKGxldCBneSA9IDIwOyBneSA8IGg7IGd5ICs9IDI4KSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgZ3kpO1xuICAgIGN0eC5saW5lVG8odywgZ3kpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIExheWVyIFkgY29vcmRpbmF0ZXNcbiAgY29uc3Qgc3VyZmFjZVkgPSBoICogMC4yNDtcbiAgY29uc3QgdGhpY2tJY2VCb3R0b21ZID0gaCAqIDAuNDg7XG4gIC8vIFRoaW4gcG9ja2V0IHRoaWNrbmVzcyBzY2FsZWQgcmVsYXRpdmUgdG8gMjIga20gdHlwaWNhbCBjcnVzdFxuICBjb25zdCB0aGluRGVwdGhGcmFjID0gTWF0aC5tYXgoMC4yMiwgTWF0aC5taW4oMC40NSwgcG9ja2V0LnRoaWNrbmVzc0ttIC8gMjIpKTtcbiAgY29uc3QgdGhpblBvY2tldEJvdHRvbVkgPSBzdXJmYWNlWSArICh0aGlja0ljZUJvdHRvbVkgLSBzdXJmYWNlWSkgKiB0aGluRGVwdGhGcmFjO1xuICBjb25zdCBvY2VhbkJvdHRvbVkgPSBoICogMC44NDtcblxuICAvLyAyLiBHbG9iYWwgU2FsdHdhdGVyIE9jZWFuICh+MTAwIGttIGRlZXApXG4gIGNvbnN0IG9jZWFuR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCB0aGluUG9ja2V0Qm90dG9tWSwgMCwgb2NlYW5Cb3R0b21ZKTtcbiAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBkNmY5NCcpO1xuICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICcjMDg0YjZlJyk7XG4gIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMC44NSwgJyMwNTJiNDcnKTtcbiAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA0MWQzMycpO1xuICBjdHguZmlsbFN0eWxlID0gb2NlYW5HcmFkO1xuICBjdHguZmlsbFJlY3QoMCwgc3VyZmFjZVkgKyA0LCB3LCBvY2VhbkJvdHRvbVkgLSBzdXJmYWNlWSk7XG5cbiAgLy8gU3VidGxlIG9jZWFuIGN1cnJlbnQgd2F2ZSBsaW5lc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjI0LCAyNTUsIDAuMjIpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgNDsgcm93KyspIHtcbiAgICBjb25zdCB3eSA9IHRoaWNrSWNlQm90dG9tWSArIDE4ICsgcm93ICogKChvY2VhbkJvdHRvbVkgLSB0aGlja0ljZUJvdHRvbVkgLSAyNikgLyA0KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAxMikge1xuICAgICAgY29uc3QgeSA9IHd5ICsgTWF0aC5zaW4oeCAqIDAuMDI4ICsgcm93ICogMS40KSAqIDMuNTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyAzLiBSb2NreSBTaWxpY2F0ZSBTZWFmbG9vciAmIEh5ZHJvdGhlcm1hbCBWZW50c1xuICBjb25zdCByb2NrR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBvY2VhbkJvdHRvbVksIDAsIGgpO1xuICByb2NrR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMzYTJkMmInKTtcbiAgcm9ja0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMWQxNjE2Jyk7XG4gIGN0eC5maWxsU3R5bGUgPSByb2NrR3JhZDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDAsIG9jZWFuQm90dG9tWSArIDQpO1xuICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDI0KSB7XG4gICAgY29uc3QgYnVtcCA9IE1hdGguc2luKHggKiAwLjA0NSkgKiA0ICsgTWF0aC5jb3MoeCAqIDAuMDkpICogMjtcbiAgICBjdHgubGluZVRvKHgsIG9jZWFuQm90dG9tWSArIGJ1bXApO1xuICB9XG4gIGN0eC5saW5lVG8odywgaCk7XG4gIGN0eC5saW5lVG8oMCwgaCk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBIeWRyb3RoZXJtYWwgdmVudHMgcmlzaW5nIGZyb20gc2VhZmxvb3JcbiAgY29uc3QgdmVudFhzID0gW3cgKiAwLjM0LCB3ICogMC41NiwgdyAqIDAuNzZdO1xuICBmb3IgKGNvbnN0IHZ4IG9mIHZlbnRYcykge1xuICAgIC8vIFZlbnQgY2hpbW5leVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjNDIzYSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odnggLSA5LCBvY2VhbkJvdHRvbVkgKyA1KTtcbiAgICBjdHgubGluZVRvKHZ4IC0gMywgb2NlYW5Cb3R0b21ZIC0gMTIpO1xuICAgIGN0eC5saW5lVG8odnggKyAzLCBvY2VhbkJvdHRvbVkgLSAxMik7XG4gICAgY3R4LmxpbmVUbyh2eCArIDksIG9jZWFuQm90dG9tWSArIDUpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gV2FybSBtaW5lcmFsIHBsdW1lIHJpc2luZyBpbnRvIG9jZWFuXG4gICAgY29uc3QgdkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodngsIG9jZWFuQm90dG9tWSAtIDEyLCB2eCwgb2NlYW5Cb3R0b21ZIC0gNTIpO1xuICAgIHZHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDE2NSwgODAsIDAuNjUpJyk7XG4gICAgdkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDIyNCwgMjU1LCAwLjM1KScpO1xuICAgIHZHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMjI0LCAyNTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHZ4IC0gMywgb2NlYW5Cb3R0b21ZIC0gMTIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHZ4IC0gMTQsIG9jZWFuQm90dG9tWSAtIDM0LCB2eCAtIDYsIG9jZWFuQm90dG9tWSAtIDUyKTtcbiAgICBjdHgubGluZVRvKHZ4ICsgMTAsIG9jZWFuQm90dG9tWSAtIDUyKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh2eCArIDE0LCBvY2VhbkJvdHRvbVkgLSAzMCwgdnggKyAzLCBvY2VhbkJvdHRvbVkgLSAxMik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyA0LiBGcmFjdHVyZWQgSXZvcnkgSWNlIFNoZWxsIHdpdGggVGhpbiBJY2UgUG9ja2V0IERpcCBpbiB0aGUgQ2VudGVyIVxuICBjb25zdCBwb2NrZXRDZW50ZXJYID0gdyAqIDAuNTI7XG4gIGNvbnN0IHBvY2tldEhhbGZXID0gdyAqIDAuMTY7XG5cbiAgY29uc3QgaWNlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBzdXJmYWNlWSwgMCwgdGhpY2tJY2VCb3R0b21ZKTtcbiAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmM2VmZTYnKTtcbiAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJyNkOWU3ZWUnKTtcbiAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyM3YmI4Y2YnKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGljZUdyYWQ7XG5cbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDAsIHN1cmZhY2VZKTtcbiAgY3R4LmxpbmVUbyh3LCBzdXJmYWNlWSk7XG4gIGN0eC5saW5lVG8odywgdGhpY2tJY2VCb3R0b21ZKTtcblxuICAvLyBJY2Utb2NlYW4gaW50ZXJmYWNlIHJpc2VzIHNtb290aGx5IGF0IHRoZSB0aGluLWljZSBwb2NrZXQhXG4gIGZvciAobGV0IHggPSB3OyB4ID49IDA7IHggLT0gOCkge1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh4IC0gcG9ja2V0Q2VudGVyWCk7XG4gICAgbGV0IHkgPSB0aGlja0ljZUJvdHRvbVkgKyBNYXRoLnNpbih4ICogMC4wMykgKiAyLjU7XG4gICAgaWYgKGRpc3QgPCBwb2NrZXRIYWxmVyAqIDEuNCkge1xuICAgICAgY29uc3QgYmVsbCA9IE1hdGguY29zKChkaXN0IC8gKHBvY2tldEhhbGZXICogMS40KSkgKiAoTWF0aC5QSSAqIDAuNSkpO1xuICAgICAgY29uc3Qgc21vb3RoID0gYmVsbCAqIGJlbGw7XG4gICAgICB5ID0gdGhpY2tJY2VCb3R0b21ZIC0gKHRoaWNrSWNlQm90dG9tWSAtIHRoaW5Qb2NrZXRCb3R0b21ZKSAqIHNtb290aDtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gUmVkZGlzaC1icm93biBMaW5lYWUgZnJhY3R1cmVzIGFjcm9zcyB0b3Agb2YgaWNlIGNydXN0XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjYjg1YTM1JztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGNvbnN0IGNyYWNrWHMgPSBbdyAqIDAuMTgsIHcgKiAwLjM2LCBwb2NrZXRDZW50ZXJYIC0gMTgsIHBvY2tldENlbnRlclggKyA4LCB3ICogMC43NCwgdyAqIDAuODhdO1xuICBmb3IgKGNvbnN0IGN4IG9mIGNyYWNrWHMpIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgc3VyZmFjZVkpO1xuICAgIGN0eC5saW5lVG8oY3ggKyA4LCBzdXJmYWNlWSArIDEyKTtcbiAgICBjdHgubGluZVRvKGN4IC0gNCwgc3VyZmFjZVkgKyAyNCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gR2xvd2luZyBjeWFuIHJhZGFyLWN1dGF3YXkgYm90dG9tIGVkZ2Ugb2YgdGhlIGljZSBzaGVsbFxuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZTBmZic7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gOCkge1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh4IC0gcG9ja2V0Q2VudGVyWCk7XG4gICAgbGV0IHkgPSB0aGlja0ljZUJvdHRvbVkgKyBNYXRoLnNpbih4ICogMC4wMykgKiAyLjU7XG4gICAgaWYgKGRpc3QgPCBwb2NrZXRIYWxmVyAqIDEuNCkge1xuICAgICAgY29uc3QgYmVsbCA9IE1hdGguY29zKChkaXN0IC8gKHBvY2tldEhhbGZXICogMS40KSkgKiAoTWF0aC5QSSAqIDAuNSkpO1xuICAgICAgY29uc3Qgc21vb3RoID0gYmVsbCAqIGJlbGw7XG4gICAgICB5ID0gdGhpY2tJY2VCb3R0b21ZIC0gKHRoaWNrSWNlQm90dG9tWSAtIHRoaW5Qb2NrZXRCb3R0b21ZKSAqIHNtb290aDtcbiAgICB9XG4gICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICB9XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyA1LiBHbG93aW5nIEN5YW4gUkVBU09OIFJhZGFyIEJlYW0gc2Nhbm5pbmcgZG93biBmcm9tIG9yYml0IGludG8gdGhlIFRoaW4gSWNlIFBvY2tldFxuICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwb2NrZXRDZW50ZXJYLCA2LCBwb2NrZXRDZW50ZXJYLCB0aGluUG9ja2V0Qm90dG9tWSArIDIyKTtcbiAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAyMjQsIDI1NSwgMC41KScpO1xuICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDIyNCwgMjU1LCAwLjA0KScpO1xuICBjdHguZmlsbFN0eWxlID0gYmVhbUdyYWQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhwb2NrZXRDZW50ZXJYIC0gNiwgOCk7XG4gIGN0eC5saW5lVG8ocG9ja2V0Q2VudGVyWCArIDYsIDgpO1xuICBjdHgubGluZVRvKHBvY2tldENlbnRlclggKyA0NiwgdGhpblBvY2tldEJvdHRvbVkgKyAyMCk7XG4gIGN0eC5saW5lVG8ocG9ja2V0Q2VudGVyWCAtIDQ2LCB0aGluUG9ja2V0Qm90dG9tWSArIDIwKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFJhZGFyIHB1bHNlIGFyY3NcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDIyNCwgMjU1LCAwLjc1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IDM7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvY2tldENlbnRlclgsIDgsIGkgKiAyNCwgTWF0aC5QSSAqIDAuMzUsIE1hdGguUEkgKiAwLjY1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyA2LiBPcHRpb25hbCBXYXRlci1WYXBvciBQbHVtZSBlcnVwdGluZyBmcm9tIHRoZSBmcmFjdHVyZSFcbiAgaWYgKHBvY2tldC5oYXNQbHVtZSkge1xuICAgIGNvbnN0IHBHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHBvY2tldENlbnRlclgsIHN1cmZhY2VZLCBwb2NrZXRDZW50ZXJYLCA2KTtcbiAgICBwR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgwLCAyNDgsIDI1NSwgMC44NSknKTtcbiAgICBwR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDIyNCwgMjU1LCAwLjApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBvY2tldENlbnRlclggLSAzLCBzdXJmYWNlWSk7XG4gICAgY3R4LmxpbmVUbyhwb2NrZXRDZW50ZXJYIC0gMjQsIDgpO1xuICAgIGN0eC5saW5lVG8ocG9ja2V0Q2VudGVyWCArIDI0LCA4KTtcbiAgICBjdHgubGluZVRvKHBvY2tldENlbnRlclggKyAzLCBzdXJmYWNlWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyA3LiBEZXB0aCBSdWxlciAmIENyaXNwIFNjaWVudGlmaWMgQ2FsbG91dHNcbiAgY29uc3QgY29tcGFjdCA9IHcgPCA0NDA7XG4gIGNvbnN0IHJ1bGVyVyA9IGNvbXBhY3QgPyA1MiA6IDY0O1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTcsIDMyLCAwLjgyKSc7XG4gIGN0eC5maWxsUmVjdCg2LCA4LCBydWxlclcsIGggLSAxNik7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMjQsIDI1NSwgMC4zNSknO1xuICBjdHguc3Ryb2tlUmVjdCg2LCA4LCBydWxlclcsIGggLSAxNik7XG5cbiAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScgOiAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOWRiN2NmJztcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LmZpbGxUZXh0KCcwIGttJywgMTEsIHN1cmZhY2VZICsgNCk7XG4gIGN0eC5maWxsVGV4dChgJHtwb2NrZXQudGhpY2tuZXNzS219a21gLCAxMSwgdGhpblBvY2tldEJvdHRvbVkgKyA0KTtcbiAgaWYgKCFjb21wYWN0IHx8IE1hdGguYWJzKHRoaWNrSWNlQm90dG9tWSAtIHRoaW5Qb2NrZXRCb3R0b21ZKSA+IDE0KSB7XG4gICAgY3R4LmZpbGxUZXh0KCcyMiBrbScsIDExLCB0aGlja0ljZUJvdHRvbVkgKyA0KTtcbiAgfVxuICBjdHguZmlsbFRleHQoYCR7cG9ja2V0Lm9jZWFuRGVwdGhLbX1rbWAsIDExLCBvY2VhbkJvdHRvbVkgKyA0KTtcblxuICBjb25zdCBsYWJlbENlbnRlclggPSBydWxlclcgKyAodyAtIHJ1bGVyVykgKiAwLjU7XG4gIGNvbnN0IG1heExhYmVsVyA9IHcgLSBydWxlclcgLSAxODtcblxuICAvLyBMYXllciBMYWJlbHNcbiAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnIDogJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICBjdHguZmlsbFN0eWxlID0gJyMwMzExMWYnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsVGV4dCgnRlJBQ1RVUkVEIElWT1JZIElDRSAmIExJTkVBRScsIGxhYmVsQ2VudGVyWCwgc3VyZmFjZVkgKyAxNiwgbWF4TGFiZWxXKTtcblxuICAvLyBIaWdobGlnaHRlZCBJY2UgVGhpY2tuZXNzIENhbGxvdXRcbiAgY29uc3QgaXNUaGluID0gcG9ja2V0LnRoaWNrbmVzc0ttIDwgMTA7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzM4ZTBmZic7XG4gIGN0eC5mb250ID0gY29tcGFjdCA/ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyA6ICc3MDAgMTNweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHguZmlsbFRleHQoXG4gICAgaXNUaGluXG4gICAgICA/IGBUSElOIElDRSBQT0NLRVQ6ICR7cG9ja2V0LnRoaWNrbmVzc0ttfSBrbWBcbiAgICAgIDogYEJBU0VMSU5FIElDRSBTSEVMTDogJHtwb2NrZXQudGhpY2tuZXNzS219IGttYCxcbiAgICBsYWJlbENlbnRlclgsXG4gICAgTWF0aC5tYXgoc3VyZmFjZVkgLSA4LCAyMCksXG4gICAgbWF4TGFiZWxXXG4gICk7XG5cbiAgLy8gT2NlYW4gTGFiZWwgKDIgbGluZXMgb24gY29tcGFjdCBwaG9uZSBzY3JlZW5zIHNvIGl0IHN0YXlzIHN1cGVyIGNyaXNwIGFuZCBuZXZlciBjbGlwcylcbiAgY3R4LmZpbGxTdHlsZSA9ICcjYmFmNGZmJztcbiAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnIDogJzcwMCAxNHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICBjb25zdCBvY2Vhbk1pZFkgPSAodGhpY2tJY2VCb3R0b21ZICsgb2NlYW5Cb3R0b21ZKSAqIDAuNTI7XG4gIGlmIChjb21wYWN0KSB7XG4gICAgY3R4LmZpbGxUZXh0KGBHTE9CQUwgU0FMVFdBVEVSIE9DRUFOICgke3BvY2tldC5vY2VhbkRlcHRoS219IGttKWAsIGxhYmVsQ2VudGVyWCwgb2NlYW5NaWRZIC0gNywgbWF4TGFiZWxXKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZWY5ZmYnO1xuICAgIGN0eC5maWxsVGV4dChcIjJcdTAwRDcgQUxMIEVBUlRIJ1MgT0NFQU5TXCIsIGxhYmVsQ2VudGVyWCwgb2NlYW5NaWRZICsgOSwgbWF4TGFiZWxXKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgR0xPQkFMIFNBTFRXQVRFUiBPQ0VBTiAoJHtwb2NrZXQub2NlYW5EZXB0aEttfSBrbSBERUVQIFx1MjAxNCAyXHUwMEQ3IEVBUlRIJ1MgT0NFQU5TKWAsXG4gICAgICBsYWJlbENlbnRlclgsXG4gICAgICBvY2Vhbk1pZFksXG4gICAgICBtYXhMYWJlbFdcbiAgICApO1xuICB9XG5cbiAgLy8gU2VhZmxvb3IgTGFiZWxcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZThjNGIwJztcbiAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnIDogJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICBjdHguZmlsbFRleHQoJ0hZRFJPVEhFUk1BTCBTRUFGTE9PUiBWRU5UUyAmIE1BTlRMRScsIGxhYmVsQ2VudGVyWCwgaCAtIDEwLCBtYXhMYWJlbFcpO1xufVxuIiwgImltcG9ydCB7IEVEVV9QT1BVUFMsIFVQR1JBREVfREVGUyB9IGZyb20gJy4uL2RhdGEvbWlzc2lvbkRhdGEnO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL09yYml0YWxTY2VuZSc7XG5pbXBvcnQgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW9TeXN0ZW0nO1xuaW1wb3J0IHsgY2xlYXJNaXNzaW9uUnVuIH0gZnJvbSAnLi4vc3lzdGVtcy9zYXZlU3lzdGVtJztcbmltcG9ydCB7IEZseWJ5UmVjb3JkLCBTYXZlRGF0YSwgVGVsZW1ldHJ5U25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyByZW5kZXJDcm9zc1NlY3Rpb25EaWFncmFtIH0gZnJvbSAnLi9jcm9zc1NlY3Rpb25SZW5kZXJlcic7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogT3JiaXRhbFNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb1N5c3RlbTtcbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbDogJ25vbmUnIHwgJ2VkdScgfCAnY3MnIHwgJ3VwZ3JhZGVzJyB8ICdzdW1tYXJ5JyA9ICdub25lJztcbiAgcHJpdmF0ZSBwZW5kaW5nRWR1UXVldWU6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgbGFzdFN1bW1hcnlGYWlsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VW5sb2NrZWRQb2NrZXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDc1BvY2tldElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYW1lcGFkUmFmSWQgPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQSA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQiA9IGZhbHNlO1xuXG4gIC8vIERPTSBFbGVtZW50c1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcblxuICBwcml2YXRlIGh1ZEZseWJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mbHlieScpITtcbiAgcHJpdmF0ZSBodWRNYXBwZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1hcHBlZCcpITtcbiAgcHJpdmF0ZSBodWREYXRhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kYXRhJykhO1xuICBwcml2YXRlIGh1ZFJhZFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmFkLXBjdCcpITtcbiAgcHJpdmF0ZSBodWRSYWRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yYWQtZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRDc0NvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcy1jb3VudCcpITtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLWJhbm5lcicpITtcblxuICBwcml2YXRlIGJ0bkNyb3NzU2VjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY3Jvc3Mtc2VjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blVwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRlY2tQbGFuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY2stcGxhbicpITtcbiAgcHJpdmF0ZSBkZWNrRmxpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY2stZmxpZ2h0JykhO1xuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbmdsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyUGVyaWFwc2lzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1wZXJpYXBzaXMnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbmdsZScpITtcbiAgcHJpdmF0ZSB2YWxQZXJpYXBzaXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXBlcmlhcHNpcycpITtcbiAgcHJpdmF0ZSBwbGFuUmlzayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuLXJpc2snKSE7XG4gIHByaXZhdGUgcGxhblRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuLXRpcCcpITtcbiAgcHJpdmF0ZSBidG5MYXVuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsQWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbHQnKSE7XG4gIHByaXZhdGUgdmFsSWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1pY2UnKSE7XG4gIHByaXZhdGUgdmFsUG9ja2V0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG9ja2V0cycpITtcbiAgcHJpdmF0ZSBidG5XYXJwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13YXJwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRmlyZVJhZGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlLXJhZGFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgbW9kYWxFZHUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZWR1JykhO1xuICBwcml2YXRlIGVkdVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtdGFnJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdUZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWZhY3QnKSE7XG4gIHByaXZhdGUgYnRuRWR1Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxDcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jcycpITtcbiAgcHJpdmF0ZSBjc1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NzLXRpdGxlJykhO1xuICBwcml2YXRlIGNzVGFicyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcy10YWJzJykhO1xuICBwcml2YXRlIGNzQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGNzRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcy1kZXNjJykhO1xuICBwcml2YXRlIGJ0bkNzQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNzLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbFVwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXVwZ3JhZGVzJykhO1xuICBwcml2YXRlIHVwZ0RhdGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBnLWRhdGEnKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICBwcml2YXRlIGJ0blVwZ0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGctY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIHN1bVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tdGFnJykhO1xuICBwcml2YXRlIHN1bVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1Cb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1ib2R5JykhO1xuICBwcml2YXRlIHN1bVNjaWVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjaWVuY2UnKSE7XG4gIHByaXZhdGUgc3VtUmFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1yYWQnKSE7XG4gIHByaXZhdGUgc3VtUG9ja2V0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tcG9ja2V0cycpITtcbiAgcHJpdmF0ZSBzdW1QbHVtZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXBsdW1lcycpITtcbiAgcHJpdmF0ZSBidG5TdW1DcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtLWNzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3VtTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogT3JiaXRhbFNjZW5lLCBhdWRpbzogQXVkaW9TeXN0ZW0sIGhhc0V4aXN0aW5nUnVuOiBib29sZWFuKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIGlmIChoYXNFeGlzdGluZ1J1bikge1xuICAgICAgdGhpcy5idG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnTmV3IE1pc3Npb24nO1xuICAgIH1cblxuICAgIC8vIENvYXJzZSBwb2ludGVyIGNvcHkgYWRhcHRhdGlvbiBmb3IgbW9iaWxlIHRvdWNoXG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy5wbGFuVGlwLnRleHRDb250ZW50ID0gJ0RyYWcgdGhlIGdsb3dpbmcgY3lhbiBhaW0gaGFuZGxlIGFyb3VuZCBFdXJvcGEgb3IgdXNlIHNsaWRlcnMuJztcbiAgICAgIHRoaXMuYnRuRmlyZVJhZGFyLnRleHRDb250ZW50ID0gJ1RBUDogRklSRSBSQURBUic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuRmlyZVJhZGFyLnRleHRDb250ZW50ID0gJ0ZJUkUgUkFEQVIgKFNQQUNFKSc7XG4gICAgfVxuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kU2NlbmVFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5zdGFydEdhbWVwYWRQb2xsaW5nKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbGF1bmNoJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICB2b2lkIGNsZWFyTWlzc2lvblJ1bigpO1xuICAgICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE1pc3Npb24oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbGF1bmNoJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TWlzc2lvbih0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyQW5nbGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnNldFBsYW4oTnVtYmVyKHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpLCBOdW1iZXIodGhpcy5zbGlkZXJQZXJpYXBzaXMudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyUGVyaWFwc2lzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zZXRQbGFuKE51bWJlcih0aGlzLnNsaWRlckFuZ2xlLnZhbHVlKSwgTnVtYmVyKHRoaXMuc2xpZGVyUGVyaWFwc2lzLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUubGF1bmNoRmx5YnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRmlyZVJhZGFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5maXJlUmFkYXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuV2FycC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUudG9nZ2xlVGltZVdhcnAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Dcm9zc1NlY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5Dcm9zc1NlY3Rpb25Nb2RhbCh0aGlzLnNlbGVjdGVkQ3NQb2NrZXRJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuVXBncmFkZXNNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FZHVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Dc0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blVwZ0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN1bUNzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbFN1bW1hcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9wZW5Dcm9zc1NlY3Rpb25Nb2RhbCh0aGlzLmxhc3RVbmxvY2tlZFBvY2tldElkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3VtTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGZhaWxlZCA9IHRoaXMubGFzdFN1bW1hcnlGYWlsZWQ7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2NlbmUuYWR2YW5jZVRvTmV4dEZseWJ5KGZhaWxlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsICE9PSAnbm9uZScpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ3N1bW1hcnknKSB7XG4gICAgICAgICAgICB0aGlzLmJ0blN1bU5leHQuY2xpY2soKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0VGVsZW1ldHJ5U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYnRuU3RhcnQuY2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzbmFwLnBoYXNlID09PSAncGxhbicpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zZXRQbGFuKHNuYXAucGxhbi5hcHByb2FjaEFuZ2xlRGVnIC0gNiwgc25hcC5wbGFuLnBlcmlhcHNpc0ttKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnNldFBsYW4oc25hcC5wbGFuLmFwcHJvYWNoQW5nbGVEZWcgKyA2LCBzbmFwLnBsYW4ucGVyaWFwc2lzS20pO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUuc2V0UGxhbihzbmFwLnBsYW4uYXBwcm9hY2hBbmdsZURlZywgc25hcC5wbGFuLnBlcmlhcHNpc0ttICsgMjApO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zZXRQbGFuKHNuYXAucGxhbi5hcHByb2FjaEFuZ2xlRGVnLCBzbmFwLnBsYW4ucGVyaWFwc2lzS20gLSAyMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLmxhdW5jaEZseWJ5KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5maXJlUmFkYXIoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlUJyB8fCBlLmNvZGUgPT09ICdTaGlmdExlZnQnKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS50b2dnbGVUaW1lV2FycCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTY2VuZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigndGVsZW1ldHJ5JywgKHNuYXA6IFRlbGVtZXRyeVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnJlbmRlclRlbGVtZXRyeShzbmFwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdlZHVQb3B1cCcsIChwb3B1cElkOiBzdHJpbmcpID0+IHtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAnbm9uZScpIHtcbiAgICAgICAgdGhpcy5vcGVuRWR1TW9kYWwocG9wdXBJZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBlbmRpbmdFZHVRdWV1ZS5wdXNoKHBvcHVwSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2ZseWJ5U3VtbWFyeScsIChyZWM6IEZseWJ5UmVjb3JkLCBmYWlsZWQ6IGJvb2xlYW4sIG5ld1BvY2tldElkOiBzdHJpbmcgfCBudWxsKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TdW1tYXJ5TW9kYWwocmVjLCBmYWlsZWQsIG5ld1BvY2tldElkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdtaXNzaW9uQ29tcGxldGUnLCAoc2F2ZTogU2F2ZURhdGEpID0+IHtcbiAgICAgIHRoaXMub3Blbk1pc3Npb25Db21wbGV0ZU1vZGFsKHNhdmUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUZWxlbWV0cnkoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEZseWJ5LnRleHRDb250ZW50ID0gYCR7c25hcC5mbHlieU51bWJlcn0gLyAke3NuYXAubWF4Rmx5YnlzfWA7XG4gICAgdGhpcy5odWRNYXBwZWQudGV4dENvbnRlbnQgPSBgJHtzbmFwLm1hcHBlZFBlcmNlbnR9JWA7XG4gICAgdGhpcy5odWREYXRhLnRleHRDb250ZW50ID0gYCR7c25hcC5zY2llbmNlRGF0YX1gO1xuICAgIHRoaXMuaHVkUmFkUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5yYWRpYXRpb259JWA7XG4gICAgdGhpcy5odWRSYWRGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5yYWRpYXRpb259JWA7XG4gICAgdGhpcy5odWRDc0NvdW50LnRleHRDb250ZW50ID0gYCR7c25hcC5wb2NrZXRzRm91bmRDb3VudH1gO1xuXG4gICAgaWYgKHNuYXAucmFkaWF0aW9uID49IDcwKSB7XG4gICAgICB0aGlzLmh1ZFJhZFBjdC5jbGFzc05hbWUgPSAnaHVkLXZhbCBkYW5nZXInO1xuICAgIH0gZWxzZSBpZiAoc25hcC5yYWRpYXRpb24gPj0gMzUpIHtcbiAgICAgIHRoaXMuaHVkUmFkUGN0LmNsYXNzTmFtZSA9ICdodWQtdmFsIGdvbGQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFJhZFBjdC5jbGFzc05hbWUgPSAnaHVkLXZhbCc7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdmbHlpbmcnICYmIHNuYXAuaW5SYWRpYXRpb25ab25lKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU3dpdGNoIGJvdHRvbSBkZWNrIG1vZGVcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ3BsYW4nKSB7XG4gICAgICB0aGlzLmRlY2tQbGFuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5kZWNrRmxpZ2h0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgICB0aGlzLnNsaWRlckFuZ2xlLnZhbHVlID0gU3RyaW5nKHNuYXAucGxhbi5hcHByb2FjaEFuZ2xlRGVnKTtcbiAgICAgIHRoaXMuc2xpZGVyUGVyaWFwc2lzLnZhbHVlID0gU3RyaW5nKHNuYXAucGxhbi5wZXJpYXBzaXNLbSk7XG4gICAgICB0aGlzLnZhbEFuZ2xlLnRleHRDb250ZW50ID0gYCR7c25hcC5wbGFuLmFwcHJvYWNoQW5nbGVEZWd9XHUwMEIwYDtcbiAgICAgIHRoaXMudmFsUGVyaWFwc2lzLnRleHRDb250ZW50ID0gYCR7c25hcC5wbGFuLnBlcmlhcHNpc0ttfSBrbWA7XG5cbiAgICAgIHRoaXMucGxhblJpc2sudGV4dENvbnRlbnQgPSBzbmFwLnByZWRpY3RlZFJpc2s7XG4gICAgICB0aGlzLnBsYW5SaXNrLmNsYXNzTmFtZSA9XG4gICAgICAgIHNuYXAucHJlZGljdGVkUmlzayA9PT0gJ0hJR0gnXG4gICAgICAgICAgPyAncmlzay1oaWdoJ1xuICAgICAgICAgIDogc25hcC5wcmVkaWN0ZWRSaXNrID09PSAnTU9ERVJBVEUnXG4gICAgICAgICAgPyAncmlzay1tZWQnXG4gICAgICAgICAgOiAncmlzay1sb3cnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlY2tQbGFuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5kZWNrRmxpZ2h0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICB0aGlzLnZhbEFsdC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWx0aXR1ZGVLbX0ga21gO1xuICAgICAgdGhpcy52YWxJY2UudGV4dENvbnRlbnQgPSBzbmFwLmxhc3RJY2VLbSAhPT0gbnVsbCA/IGAke3NuYXAubGFzdEljZUttfSBrbWAgOiAnLS0ga20nO1xuICAgICAgdGhpcy52YWxQb2NrZXRzLnRleHRDb250ZW50ID0gYCR7c25hcC5wb2NrZXRzRm91bmRDb3VudH0gLyAke3NuYXAudG90YWxQb2NrZXRzfWA7XG4gICAgICB0aGlzLmJ0bldhcnAudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRpbWVXYXJwfVx1MDBENyBTcGVlZGA7XG4gICAgICB0aGlzLmJ0bkZpcmVSYWRhci5kaXNhYmxlZCA9IHNuYXAucmFkYXJDb29sZG93blJhdGlvID4gMC4wNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5FZHVNb2RhbChwb3B1cElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBFRFVfUE9QVVBTW3BvcHVwSWRdO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdlZHUnO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuXG4gICAgdGhpcy5lZHVUYWcudGV4dENvbnRlbnQgPSBkZWYudGFnO1xuICAgIHRoaXMuZWR1VGl0bGUudGV4dENvbnRlbnQgPSBkZWYudGl0bGU7XG4gICAgdGhpcy5lZHVCb2R5LnRleHRDb250ZW50ID0gZGVmLmJvZHk7XG4gICAgdGhpcy5lZHVGYWN0LnRleHRDb250ZW50ID0gZGVmLmZhY3Q7XG4gICAgdGhpcy5tb2RhbEVkdS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNyb3NzU2VjdGlvbk1vZGFsKGZvY3VzUG9ja2V0SWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NzJztcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcblxuICAgIGNvbnN0IHBvY2tldHMgPSB0aGlzLnNjZW5lLmdldFBvY2tldHMoKTtcbiAgICBjb25zdCBkaXNjb3ZlcmVkID0gcG9ja2V0cy5maWx0ZXIoKHApID0+IHAuZGlzY292ZXJlZCk7XG5cbiAgICB0aGlzLmNzVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoZGlzY292ZXJlZC5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuY3NUaXRsZS50ZXh0Q29udGVudCA9ICdFdXJvcGEgU3Vic3VyZmFjZSBPdmVydmlldyAoQmFzZWxpbmUpJztcbiAgICAgIHRoaXMuY3NEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1NjYW4gdGhpbi1pY2UgcG9ja2V0cyAoPDEwIGttKSBhcm91bmQgRXVyb3BhIHdpdGggUkVBU09OIFJhZGFyIHRvIHVubG9jayBkZXRhaWxlZCByZWdpb25hbCBjcm9zcy1zZWN0aW9ucyBvZiB0aGUgaWNlIHNoZWxsIGFuZCAxMDAga20gc2FsdHdhdGVyIG9jZWFuISc7XG4gICAgICB0aGlzLm1vZGFsQ3MuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4ge1xuICAgICAgICByZW5kZXJDcm9zc1NlY3Rpb25EaWFncmFtKHRoaXMuY3NDYW52YXMsIHtcbiAgICAgICAgICBpZDogJ2Jhc2VsaW5lJyxcbiAgICAgICAgICBuYW1lOiAnR2xvYmFsIEJhc2VsaW5lJyxcbiAgICAgICAgICBhbmdsZURlZzogMCxcbiAgICAgICAgICB0aGlja25lc3NLbTogMTguMCxcbiAgICAgICAgICBvY2VhbkRlcHRoS206IDEwMCxcbiAgICAgICAgICBoYXNQbHVtZTogZmFsc2UsXG4gICAgICAgICAgZGlzY292ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBwbHVtZVNhbXBsZWQ6IGZhbHNlLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnJyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmUgPVxuICAgICAgZGlzY292ZXJlZC5maW5kKChwKSA9PiBwLmlkID09PSBmb2N1c1BvY2tldElkKSB8fCBkaXNjb3ZlcmVkW2Rpc2NvdmVyZWQubGVuZ3RoIC0gMV07XG4gICAgdGhpcy5zZWxlY3RlZENzUG9ja2V0SWQgPSBhY3RpdmUuaWQ7XG5cbiAgICBmb3IgKGNvbnN0IHBrIG9mIGRpc2NvdmVyZWQpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBjcy10YWIgJHtway5pZCA9PT0gYWN0aXZlLmlkID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7cGsubmFtZX0gKCR7cGsudGhpY2tuZXNzS219IGttKWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5vcGVuQ3Jvc3NTZWN0aW9uTW9kYWwocGsuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNzVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIHRoaXMuY3NUaXRsZS50ZXh0Q29udGVudCA9IGAke2FjdGl2ZS5uYW1lfSBcdTIwMTQgSWNlIFRoaWNrbmVzcyAke2FjdGl2ZS50aGlja25lc3NLbX0ga21gO1xuICAgIGNvbnN0IHBsdW1lTm90ZSA9IGFjdGl2ZS5wbHVtZVNhbXBsZWRcbiAgICAgID8gJyBXYXRlci12YXBvciBwbHVtZSBTQU1QTEVEIFx1MjAxNCBvY2VhbiBzYWx0IGNoZW1pc3RyeSBjb25maXJtZWQhJ1xuICAgICAgOiBhY3RpdmUuaGFzUGx1bWVcbiAgICAgID8gJyBBY3RpdmUgd2F0ZXItdmFwb3IgcGx1bWUgZGV0ZWN0ZWQgaGVyZSBcdTIwMTQgc3dlZXAgdGhyb3VnaCBpdCB0byBzYW1wbGUgb2NlYW4gY2hlbWlzdHJ5ISdcbiAgICAgIDogJyc7XG4gICAgdGhpcy5jc0Rlc2MudGV4dENvbnRlbnQgPSBgJHthY3RpdmUuZGVzY3JpcHRpb259JHtwbHVtZU5vdGV9YDtcblxuICAgIHRoaXMubW9kYWxDcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4ge1xuICAgICAgcmVuZGVyQ3Jvc3NTZWN0aW9uRGlhZ3JhbSh0aGlzLmNzQ2FudmFzLCBhY3RpdmUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVXBncmFkZXNNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3VwZ3JhZGVzJztcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB0aGlzLnJlbmRlclVwZ3JhZGVzR3JpZCgpO1xuICAgIHRoaXMubW9kYWxVcGdyYWRlcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVXBncmFkZXNHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVscyA9IHRoaXMuc2NlbmUuZ2V0VXBncmFkZXMoKTtcbiAgICBjb25zdCBkYXRhID0gdGhpcy5zY2VuZS5nZXRTY2llbmNlRGF0YSgpO1xuICAgIHRoaXMudXBnRGF0YS50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhKTtcbiAgICB0aGlzLnVwZ3JhZGVHcmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBkZWYgb2YgVVBHUkFERV9ERUZTKSB7XG4gICAgICBjb25zdCBsdmwgPSBsZXZlbHNbZGVmLmtleV07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSAzO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IGRlZi5jb3N0c1tsdmxdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIW1heGVkICYmIGRhdGEgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWx2bFwiPkxFVkVMICR7bHZsfSAvIDMgXHUyMDIyICR7ZGVmLmVmZmVjdExhYmVsKGx2bCl9PC9kaXY+XG4gICAgICAgICAgPGgzPiR7ZGVmLm5hbWV9PC9oMz5cbiAgICAgICAgICA8cD4ke2RlZi5kZXNjfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gbWF4ZWQgPyAnYnRuIGJ0bi1naG9zdCBidG4tc20nIDogY2FuQWZmb3JkID8gJ2J0biBidG4tcHJpbWFyeSBidG4tc20nIDogJ2J0biBidG4tZ2hvc3QgYnRuLXNtJztcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IG1heGVkIHx8ICFjYW5BZmZvcmQ7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBtYXhlZCA/ICdNQVhFRCBPVVQnIDogYFVwZ3JhZGUgKCR7Y29zdH0gRGF0YSlgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY2VuZS5wdXJjaGFzZVVwZ3JhZGUoZGVmLmtleSkpIHtcbiAgICAgICAgICB0aGlzLnJlbmRlclVwZ3JhZGVzR3JpZCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudXBncmFkZUdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3VtbWFyeU1vZGFsKHJlYzogRmx5YnlSZWNvcmQsIGZhaWxlZDogYm9vbGVhbiwgbmV3UG9ja2V0SWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3N1bW1hcnknO1xuICAgIHRoaXMubGFzdFN1bW1hcnlGYWlsZWQgPSBmYWlsZWQ7XG4gICAgdGhpcy5sYXN0VW5sb2NrZWRQb2NrZXRJZCA9IG5ld1BvY2tldElkO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuXG4gICAgaWYgKGZhaWxlZCkge1xuICAgICAgdGhpcy5zdW1UYWcudGV4dENvbnRlbnQgPSAnUmFkaWF0aW9uIE92ZXJsb2FkJztcbiAgICAgIHRoaXMuc3VtVGFnLmNsYXNzTmFtZSA9ICdtb2RhbC10YWcgZGFuZ2VyJztcbiAgICAgIHRoaXMuc3VtVGl0bGUudGV4dENvbnRlbnQgPSBgRmx5YnkgIyR7cmVjLmZseWJ5TnVtYmVyfSBBYm9ydGVkIFx1MjAxNCBFbGVjdHJvbmljcyBGcmllZCFgO1xuICAgICAgdGhpcy5zdW1Cb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ0p1cGl0ZXJcdTIwMTlzIHJhZGlhdGlvbiBiZWx0IG92ZXJ3aGVsbWVkIHlvdXIgcHJvYmUgYW5kIHB1c2hlZCBpdCBvZmYgY291cnNlISBUcnkgcmFpc2luZyB5b3VyIENsb3Nlc3QgRGlwIChQZXJpYXBzaXMpIHNsaWdodGx5LCBhcHByb2FjaGluZyBmcm9tIHRoZSByaWdodCAoYXdheSBmcm9tIEp1cGl0ZXIpLCBvciB1cGdyYWRpbmcgeW91ciBUaXRhbml1bSBSYWRpYXRpb24gVmF1bHQuJztcbiAgICAgIHRoaXMuYnRuU3VtTmV4dC50ZXh0Q29udGVudCA9ICdSZXRyeSBGbHlieSc7XG4gICAgICB0aGlzLmJ0blN1bUNzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bVRhZy50ZXh0Q29udGVudCA9ICdGbHlieSBUZWxlbWV0cnkgUmVjZWl2ZWQnO1xuICAgICAgdGhpcy5zdW1UYWcuY2xhc3NOYW1lID0gJ21vZGFsLXRhZyc7XG4gICAgICB0aGlzLnN1bVRpdGxlLnRleHRDb250ZW50ID0gYEZseWJ5ICMke3JlYy5mbHlieU51bWJlcn0gQ29tcGxldGUhYDtcbiAgICAgIHRoaXMuc3VtQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgIG5ld1BvY2tldElkXG4gICAgICAgICAgPyAnT3V0c3RhbmRpbmcgd29yaywgRmxpZ2h0IFNjaWVudGlzdCEgWW91ciBSRUFTT04gcmFkYXIgbG9jYXRlZCBhIHRoaW4taWNlIHBvY2tldCAoPDEwIGttKSBhbmQgdW5sb2NrZWQgYSBuZXcgU3Vic3VyZmFjZSBDcm9zcy1TZWN0aW9uIGN1dGF3YXkuJ1xuICAgICAgICAgIDogJ1lvdXIgc3BhY2VjcmFmdCBzd3VuZyBzYWZlbHkgYmFjayBvdXQgdG8gZGVlcCBzcGFjZSwgY29vbGVkIGl0cyBlbGVjdHJvbmljcywgYW5kIGJlYW1lZCBpdHMgaWNlLXNoZWxsIHJhZGFyIGRhdGEgYmFjayB0byBFYXJ0aC4nO1xuICAgICAgdGhpcy5idG5TdW1OZXh0LnRleHRDb250ZW50ID0gcmVjLmZseWJ5TnVtYmVyID49IDQ5ID8gJ0ZpbmlzaCBNaXNzaW9uJyA6ICdQbGFuIE5leHQgRmx5YnknO1xuICAgICAgaWYgKG5ld1BvY2tldElkKSB7XG4gICAgICAgIHRoaXMuYnRuU3VtQ3MuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJ0blN1bUNzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3VtU2NpZW5jZS50ZXh0Q29udGVudCA9IGArJHtyZWMuc2NpZW5jZUVhcm5lZH1gO1xuICAgIHRoaXMuc3VtUmFkLnRleHRDb250ZW50ID0gYCR7cmVjLnBlYWtSYWRpYXRpb259JWA7XG4gICAgdGhpcy5zdW1Qb2NrZXRzLnRleHRDb250ZW50ID0gU3RyaW5nKHJlYy5wb2NrZXRzRm91bmQpO1xuICAgIHRoaXMuc3VtUGx1bWVzLnRleHRDb250ZW50ID0gU3RyaW5nKHJlYy5wbHVtZXNTYW1wbGVkKTtcblxuICAgIHRoaXMubW9kYWxTdW1tYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTWlzc2lvbkNvbXBsZXRlTW9kYWwoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3N1bW1hcnknO1xuICAgIHRoaXMubGFzdFN1bW1hcnlGYWlsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcblxuICAgIHRoaXMuc3VtVGFnLnRleHRDb250ZW50ID0gJzQ5LUZseWJ5IENhbXBhaWduIENvbXBsZXRlISc7XG4gICAgdGhpcy5zdW1UYWcuY2xhc3NOYW1lID0gJ21vZGFsLXRhZyc7XG4gICAgdGhpcy5zdW1UaXRsZS50ZXh0Q29udGVudCA9ICdFdXJvcGEgU3Vic3VyZmFjZSBPY2VhbiBNYXBwZWQhJztcbiAgICB0aGlzLnN1bUJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgYFlvdSBjb21wbGV0ZWQgYWxsIDQ5IGZsb3dlci1wZXRhbCBmbHlieXMgYXJvdW5kIEV1cm9wYSEgWW91IGRpc2NvdmVyZWQgJHtzYXZlLmRpc2NvdmVyZWRQb2NrZXRJZHMubGVuZ3RofSB0aGluLWljZSBwb2NrZXRzLCBzYW1wbGVkICR7c2F2ZS5zYW1wbGVkUGx1bWVJZHMubGVuZ3RofSB3YXRlci12YXBvciBwbHVtZXMsIGFuZCBhY2hpZXZlZCBhIGZpbmFsIHNjb3JlIG9mICR7c2F2ZS5zY29yZX0uYDtcbiAgICB0aGlzLnN1bVNjaWVuY2UudGV4dENvbnRlbnQgPSBTdHJpbmcoc2F2ZS5zY29yZSk7XG4gICAgdGhpcy5zdW1SYWQudGV4dENvbnRlbnQgPSAnU0FGRSc7XG4gICAgdGhpcy5zdW1Qb2NrZXRzLnRleHRDb250ZW50ID0gYCR7c2F2ZS5kaXNjb3ZlcmVkUG9ja2V0SWRzLmxlbmd0aH0gLyAxNGA7XG4gICAgdGhpcy5zdW1QbHVtZXMudGV4dENvbnRlbnQgPSBTdHJpbmcoc2F2ZS5zYW1wbGVkUGx1bWVJZHMubGVuZ3RoKTtcbiAgICB0aGlzLmJ0blN1bUNzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuU3VtTmV4dC50ZXh0Q29udGVudCA9ICdOZXcgNDktRmx5YnkgTWlzc2lvbic7XG4gICAgdGhpcy5idG5TdW1OZXh0Lm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB2b2lkIGNsZWFyTWlzc2lvblJ1bigpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TWlzc2lvbihmYWxzZSk7XG4gICAgfTtcblxuICAgIHRoaXMubW9kYWxTdW1tYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxFZHUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxVcGdyYWRlcy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsU3VtbWFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ25vbmUnO1xuXG4gICAgaWYgKHRoaXMucGVuZGluZ0VkdVF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IG5leHRJZCA9IHRoaXMucGVuZGluZ0VkdVF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgdGhpcy5vcGVuRWR1TW9kYWwobmV4dElkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NGWCBPZmYnIDogJ1NGWCBPbic7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZXBhZFBvbGxpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgcG9sbCA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICAgIGlmIChwYWQgJiYgdGhpcy5hY3RpdmVNb2RhbCA9PT0gJ25vbmUnKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNjZW5lLmdldFRlbGVtZXRyeVNuYXBzaG90KCk7XG4gICAgICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdIHx8IDA7XG4gICAgICAgIGNvbnN0IGF4WSA9IHBhZC5heGVzWzFdIHx8IDA7XG4gICAgICAgIGNvbnN0IGJ0bkEgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICAgICAgY29uc3QgYnRuQiA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuXG4gICAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNuYXAucGhhc2UgPT09ICdwbGFuJykge1xuICAgICAgICAgIGlmIChNYXRoLmFicyhheFgpID4gMC4yNSB8fCBNYXRoLmFicyhheFkpID4gMC4yNSkge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS5zZXRQbGFuKFxuICAgICAgICAgICAgICBzbmFwLnBsYW4uYXBwcm9hY2hBbmdsZURlZyArIGF4WCAqIDIuNSxcbiAgICAgICAgICAgICAgc25hcC5wbGFuLnBlcmlhcHNpc0ttIC0gYXhZICogNlxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGJ0bkEgJiYgIXRoaXMucHJldkdhbWVwYWRBKSB7XG4gICAgICAgICAgICB0aGlzLnNjZW5lLmxhdW5jaEZseWJ5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgc25hcC5waGFzZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgICAgICBpZiAoYnRuQSAmJiAhdGhpcy5wcmV2R2FtZXBhZEEpIHtcbiAgICAgICAgICAgIHRoaXMuc2NlbmUuZmlyZVJhZGFyKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChidG5CICYmICF0aGlzLnByZXZHYW1lcGFkQikge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS50b2dnbGVUaW1lV2FycCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMucHJldkdhbWVwYWRBID0gYnRuQTtcbiAgICAgICAgdGhpcy5wcmV2R2FtZXBhZEIgPSBidG5CO1xuICAgICAgfVxuICAgICAgdGhpcy5nYW1lcGFkUmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbCk7XG4gICAgfTtcbiAgICB0aGlzLmdhbWVwYWRSYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMuZ2FtZXBhZFJhZklkKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJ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QUNWLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQTtBQUFBLFFBQ0UsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLFFBQ2IsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixhQUFhO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0E7QUFBQSxRQUNFLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQTtBQUFBLFFBQ0UsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLFFBQ2IsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixhQUFhO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0E7QUFBQSxRQUNFLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQTtBQUFBLFFBQ0UsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLFFBQ2IsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixhQUFhO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0E7QUFBQSxRQUNFLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQTtBQUFBLFFBQ0UsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLFFBQ2IsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLFFBQ1osY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixhQUFhO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsUUFDVixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxhQUEwQztBQUFBLElBQ3JELFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLFVBQVU7QUFBQSxNQUNSLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBVU8sTUFBTSxlQUE2QjtBQUFBLElBQ3hDO0FBQUEsTUFDRSxLQUFLO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPLENBQUMsS0FBSyxLQUFLLEdBQUc7QUFBQSxNQUNyQixhQUFhLENBQUMsUUFBUSxlQUFlLEtBQUssTUFBTSxDQUFDO0FBQUEsSUFDbkQ7QUFBQSxJQUNBO0FBQUEsTUFDRSxLQUFLO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPLENBQUMsS0FBSyxLQUFLLEdBQUc7QUFBQSxNQUNyQixhQUFhLENBQUMsUUFBUSxjQUFjLE9BQU8sTUFBTSxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQUEsSUFDbkU7QUFBQSxJQUNBO0FBQUEsTUFDRSxLQUFLO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPLENBQUMsS0FBSyxLQUFLLEdBQUc7QUFBQSxNQUNyQixhQUFhLENBQUMsUUFBUSxlQUFlLE1BQU0sRUFBRTtBQUFBLElBQy9DO0FBQUEsRUFDRjs7O0FDdlFPLE1BQU0sc0JBQXNCO0FBQzVCLE1BQU0sdUJBQXVCO0FBQzdCLE1BQU0saUJBQWlCO0FBT3ZCLFdBQVMsbUJBQW1CLGFBQTZCO0FBQzlELFVBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxjQUFjLFFBQVEsTUFBTSxJQUFJLENBQUM7QUFDcEUsV0FBTyxNQUFNLElBQUk7QUFBQSxFQUNuQjtBQUVPLFdBQVMsd0JBQXdCLFFBQXdCO0FBQzlELFVBQU0sbUJBQW1CLEtBQUssSUFBSSxHQUFHLFNBQVMsbUJBQW1CO0FBQ2pFLFdBQU8sS0FBSyxNQUFPLG1CQUFtQixNQUFPLE1BQU0sRUFBRTtBQUFBLEVBQ3ZEO0FBRU8sV0FBUyxtQkFBbUIsUUFBd0I7QUFDekQsVUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLE1BQU0sQ0FBQztBQUNuRCxVQUFNLEtBQUssVUFBVSxPQUFPO0FBQzVCLFdBQU8sS0FBSyxPQUFPLE1BQU0sS0FBSyxNQUFNLFFBQVEsRUFBRSxJQUFJO0FBQUEsRUFDcEQ7QUFRTyxXQUFTLGlCQUNkLE1BQ0EsR0FDdUQ7QUFDdkQsVUFBTSxLQUFLLG1CQUFtQixLQUFLLFdBQVc7QUFDOUMsVUFBTSxLQUFLO0FBQ1gsVUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixVQUFNLEtBQUssS0FBSyxPQUFPLEtBQUs7QUFDNUIsVUFBTSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBSXZCLFVBQU0sS0FBSyxJQUFJLE9BQU8sS0FBSyxLQUFLO0FBRWhDLFFBQUksSUFBSTtBQUNSLGFBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLFVBQUksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSSxNQUFNLElBQUksSUFBSSxLQUFLLElBQUksQ0FBQztBQUFBLElBQ3pEO0FBQ0EsVUFBTSxTQUFTLEtBQUssSUFBSSxDQUFDLElBQUksTUFBTSxJQUFJLElBQUksS0FBSyxJQUFJLENBQUM7QUFDckQsVUFBTSxRQUFTLEtBQUssS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLElBQUksQ0FBQyxDQUFDLElBQUksS0FBSyxJQUFJLENBQUMsS0FBTSxJQUFJLElBQUksS0FBSyxJQUFJLENBQUM7QUFDckYsVUFBTSxLQUFLLEtBQUssTUFBTSxPQUFPLEtBQUs7QUFFbEMsVUFBTSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxFQUFFO0FBQ2xDLFVBQU0sVUFBVyxLQUFLLG1CQUFtQixLQUFLLEtBQU07QUFDcEQsVUFBTSxXQUFXLFVBQVU7QUFFM0IsV0FBTztBQUFBLE1BQ0wsR0FBRyxLQUFLLElBQUksUUFBUSxJQUFJO0FBQUEsTUFDeEIsR0FBRyxLQUFLLElBQUksUUFBUSxJQUFJO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFRTyxXQUFTLHVCQUNkLEdBQ0EsR0FDQSxrQkFDQSxrQkFDQSxnQkFPQTtBQUNBLFVBQU0sSUFBSSxLQUFLLE1BQU0sR0FBRyxDQUFDO0FBQ3pCLFFBQUksS0FBSyxHQUFHO0FBQ1YsYUFBTyxFQUFFLFFBQVEsTUFBTSxXQUFXLEtBQUssT0FBTyxHQUFHLE9BQU8sR0FBRyxlQUFlLEdBQUc7QUFBQSxJQUMvRTtBQUVBLFVBQU0sUUFBUSxLQUFLLE1BQU0sR0FBRyxDQUFDO0FBRTdCLFVBQU0saUJBQWlCLENBQUMsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLO0FBQy9DLFVBQU0sYUFBYSxLQUFLLElBQUksUUFBUSxnQkFBZ0IsSUFBSSxLQUFLO0FBRzdELFVBQU0sY0FBYyx1QkFBdUIsZ0JBQWdCLEtBQUssWUFBWTtBQUM1RSxRQUFJLEtBQUssYUFBYTtBQUNwQixhQUFPLEVBQUUsUUFBUSxPQUFPLFdBQVcsR0FBRyxPQUFPLEdBQUcsT0FBTyxHQUFHLGVBQWUsRUFBRTtBQUFBLElBQzdFO0FBRUEsVUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLGNBQWMsTUFBTSxjQUFjLG9CQUFvQixDQUFDO0FBQzlGLFVBQU0sZ0JBQWdCLE1BQU0sUUFBUSxTQUFTLE9BQU8sZ0JBQWdCLE9BQU8sWUFBWSxRQUFRO0FBRS9GLFVBQU0sZUFBZSxLQUFLLElBQUksTUFBTSxJQUFJLGlCQUFpQixJQUFJO0FBQzdELFVBQU0sZ0JBQWdCLGVBQWUsT0FBTztBQUk1QyxVQUFNLEtBQUssSUFBSTtBQUNmLFVBQU0sS0FBSyxJQUFJO0FBQ2YsVUFBTSxLQUFLLENBQUM7QUFDWixVQUFNLEtBQUs7QUFDWCxVQUFNLGtCQUFrQixlQUFlLEtBQUs7QUFHNUMsVUFBTSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssUUFBUTtBQUMvQyxVQUFNLFNBQVMsS0FBSyxPQUFPLEtBQUssUUFBUTtBQUV4QyxXQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFLTyxXQUFTLGlCQUNkLE1BQ0Esa0JBQ0Esa0JBQ0EsZ0JBQzZCO0FBQzdCLFFBQUksV0FBVztBQUNmLFVBQU0sVUFBVTtBQUNoQixVQUFNLGlCQUFpQjtBQUN2QixVQUFNLEtBQUssaUJBQWlCO0FBQzVCLGFBQVMsSUFBSSxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQ2pDLFlBQU0sS0FBSyxpQkFBaUIsTUFBTSxJQUFJLE9BQU87QUFDN0MsWUFBTSxRQUFRLHVCQUF1QixHQUFHLEdBQUcsR0FBRyxHQUFHLGtCQUFrQixrQkFBa0IsY0FBYztBQUNuRyxrQkFBWSxNQUFNLGdCQUFnQjtBQUFBLElBQ3BDO0FBQ0EsUUFBSSxZQUFZLEdBQUksUUFBTztBQUMzQixRQUFJLFlBQVksR0FBSSxRQUFPO0FBQzNCLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxpQkFBaUIsR0FBVyxHQUFtQjtBQUM3RCxRQUFJLE1BQU0sSUFBSSxJQUFJLE9BQU8sTUFBTSxPQUFPLE1BQU07QUFDNUMsV0FBTztBQUFBLEVBQ1Q7OztBQy9GQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQUdBLGlCQUFzQixZQUFZLEtBQTRCO0FBQzVELFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLFFBQVE7QUFDbkIsVUFBSTtBQUNGLGNBQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ3hEO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJO0FBQ0YsaUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFBQSxJQUN6QyxRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUM5UUEsTUFBTSxXQUFXO0FBQ2pCLE1BQU0saUJBQWlCO0FBRWhCLFdBQVMsb0JBQThCO0FBQzVDLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLHFCQUFxQixDQUFDO0FBQUEsTUFDdEIsaUJBQWlCLENBQUM7QUFBQSxNQUNsQixZQUFZLElBQUksTUFBTSxnQkFBZ0IsRUFBRSxLQUFLLENBQUM7QUFBQSxNQUM5QyxVQUFVLEVBQUUsT0FBTyxHQUFHLE9BQU8sR0FBRyxXQUFXLEVBQUU7QUFBQSxNQUM3QyxZQUFZLENBQUM7QUFBQSxNQUNiLGlCQUFpQixDQUFDO0FBQUEsTUFDbEIsV0FBVztBQUFBLElBQ2I7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLGtCQUF3RTtBQUM1RixVQUFNLE1BQU0sa0JBQWtCO0FBQzlCLFVBQU0sTUFBTSxNQUFNLFVBQW9DLFVBQVUsSUFBSTtBQUNwRSxVQUFNLGFBQWEsTUFBTSxVQUFrQixnQkFBZ0IsQ0FBQztBQUM1RCxVQUFNLFdBQVcsT0FBTyxTQUFTLFVBQVUsSUFBSSxLQUFLLElBQUksR0FBRyxVQUFVLElBQUk7QUFFekUsUUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbkMsVUFBSSxZQUFZO0FBQ2hCLGFBQU8sRUFBRSxNQUFNLEtBQUssZ0JBQWdCLE1BQU07QUFBQSxJQUM1QztBQUVBLFVBQU0sT0FBTyxNQUFNLFFBQVEsSUFBSSxVQUFVLEtBQUssSUFBSSxXQUFXLFdBQVcsbUJBQ3BFLElBQUksV0FBVyxJQUFJLENBQUMsTUFBTyxJQUFJLElBQUksQ0FBRSxJQUNyQyxJQUFJO0FBRVIsVUFBTSxNQUFNLElBQUksWUFBWSxPQUFPLElBQUksYUFBYSxXQUFXLElBQUksV0FBVyxJQUFJO0FBQ2xGLFVBQU0sV0FBVyxDQUFDLE1BQ2hCLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJO0FBRXpFLFVBQU0sT0FBaUI7QUFBQSxNQUNyQixlQUFlO0FBQUEsTUFDZixhQUFhLE9BQU8sU0FBUyxJQUFJLFdBQVcsSUFDeEMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLE9BQU8sSUFBSSxXQUFXLENBQUMsQ0FBQyxDQUFDLElBQzdEO0FBQUEsTUFDSixPQUFPLE9BQU8sU0FBUyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sT0FBTyxJQUFJLEtBQUssQ0FBQyxDQUFDLElBQUk7QUFBQSxNQUNqRixhQUFhLE9BQU8sU0FBUyxJQUFJLFdBQVcsSUFDeEMsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLE9BQU8sSUFBSSxXQUFXLENBQUMsQ0FBQyxJQUMvQztBQUFBLE1BQ0oscUJBQXFCLE1BQU0sUUFBUSxJQUFJLG1CQUFtQixJQUN0RCxJQUFJLG9CQUFvQixPQUFPLENBQUMsTUFBbUIsT0FBTyxNQUFNLFFBQVEsSUFDeEUsQ0FBQztBQUFBLE1BQ0wsaUJBQWlCLE1BQU0sUUFBUSxJQUFJLGVBQWUsSUFDOUMsSUFBSSxnQkFBZ0IsT0FBTyxDQUFDLE1BQW1CLE9BQU8sTUFBTSxRQUFRLElBQ3BFLENBQUM7QUFBQSxNQUNMLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxRQUNSLE9BQU8sU0FBUyxJQUFJLEtBQUs7QUFBQSxRQUN6QixPQUFPLFNBQVMsSUFBSSxLQUFLO0FBQUEsUUFDekIsV0FBVyxTQUFTLElBQUksU0FBUztBQUFBLE1BQ25DO0FBQUEsTUFDQSxZQUFZLE1BQU0sUUFBUSxJQUFJLFVBQVUsSUFDcEMsSUFBSSxXQUFXLE9BQU8sQ0FBQyxNQUFtQixPQUFPLE1BQU0sUUFBUSxJQUMvRCxDQUFDO0FBQUEsTUFDTCxpQkFBaUIsTUFBTSxRQUFRLElBQUksZUFBZSxJQUM5QyxJQUFJLGdCQUNEO0FBQUEsUUFDQyxDQUFDLE1BQ0MsUUFBUSxDQUFDLEtBQUssT0FBTyxTQUFTLEVBQUUsUUFBUSxLQUFLLE9BQU8sU0FBUyxFQUFFLFdBQVc7QUFBQSxNQUM5RSxFQUNDLE1BQU0sR0FBRyxFQUFFLElBQ2QsQ0FBQztBQUFBLE1BQ0wsV0FBVyxLQUFLLElBQUksVUFBVSxPQUFPLFNBQVMsSUFBSSxTQUFTLElBQUksT0FBTyxJQUFJLFNBQVMsSUFBSSxDQUFDO0FBQUEsSUFDMUY7QUFFQSxVQUFNLGlCQUFpQixLQUFLLGNBQWMsS0FBSyxLQUFLLFFBQVEsS0FBSyxLQUFLLG9CQUFvQixTQUFTO0FBQ25HLFdBQU8sRUFBRSxNQUFNLGVBQWU7QUFBQSxFQUNoQztBQUVBLGlCQUFzQixzQkFBc0IsTUFBK0I7QUFDekUsVUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQ2hELFNBQUssWUFBWTtBQUNqQixVQUFNLFFBQVEsSUFBSTtBQUFBLE1BQ2hCLFVBQVUsVUFBVSxJQUFJO0FBQUEsTUFDeEIsVUFBVSxnQkFBZ0IsSUFBSTtBQUFBLElBQ2hDLENBQUM7QUFBQSxFQUNIO0FBRUEsaUJBQXNCLGtCQUFpQztBQUNyRCxVQUFNLFlBQVksUUFBUTtBQUFBLEVBQzVCO0FBRU8sV0FBUyxvQkFBb0IsYUFBeUM7QUFDM0UsV0FBTztBQUFBLE1BQ0wsTUFBTTtBQUNKLGNBQU0sT0FBTyxZQUFZO0FBQ3pCLGVBQU87QUFBQSxVQUNMLENBQUMsUUFBUSxHQUFHO0FBQUEsVUFDWixDQUFDLGNBQWMsR0FBRyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUFBLFFBQ3ZEO0FBQUEsTUFDRjtBQUFBLE1BQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxJQUN0QjtBQUFBLEVBQ0Y7OztBTGpETyxNQUFNLGVBQU4sY0FBMkIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDN0IsTUFBTSxJQUFJLHNCQUE0QjtBQUFBLElBRTlDO0FBQUEsSUFDQSxXQUFxQixrQkFBa0I7QUFBQSxJQUN2QyxVQUEyQixxQkFBcUI7QUFBQSxJQUNoRCxTQUF3QixDQUFDO0FBQUE7QUFBQSxJQUd6QixTQUFxQjtBQUFBLElBQ3JCLFFBQXFCO0FBQUEsSUFDckIsU0FBUztBQUFBLElBQ1QsV0FBVztBQUFBLElBQ1gsVUFBVTtBQUFBO0FBQUEsSUFHVixPQUFrQixFQUFFLGtCQUFrQixJQUFJLGFBQWEsSUFBSTtBQUFBLElBQzNELFNBQVM7QUFBQTtBQUFBLElBQ1QsbUJBQW1CO0FBQUEsSUFDbkIsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsVUFBVTtBQUFBLElBQ1YsVUFBVTtBQUFBLElBQ1YsaUJBQWlCO0FBQUEsSUFDakIsaUJBQWlCO0FBQUEsSUFDakIsY0FBYztBQUFBLElBQ2QsY0FBYztBQUFBLElBQ2QsWUFBWTtBQUFBLElBQ1osWUFBWTtBQUFBLElBQ1osWUFBWTtBQUFBO0FBQUEsSUFDWixnQkFBZ0I7QUFBQSxJQUNoQixrQkFBa0I7QUFBQSxJQUNsQixZQUEyQjtBQUFBLElBQzNCLGdCQUFnQjtBQUFBLElBQ2hCLG1CQUFtQjtBQUFBLElBQ25CLGdCQUFnQjtBQUFBO0FBQUEsSUFHaEIscUJBQXFCO0FBQUEsSUFDckIsb0JBQW9CO0FBQUEsSUFDcEIscUJBQXFCO0FBQUEsSUFDckIsbUJBQWtDO0FBQUEsSUFDbEMsWUFBNkQsQ0FBQztBQUFBLElBQzlELFNBQXVCLENBQUM7QUFBQSxJQUN4QixXQUE4QixDQUFDO0FBQUE7QUFBQSxJQUcvQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxjQUFjO0FBQUEsSUFDZCxlQUFlO0FBQUEsSUFDZjtBQUFBLElBRVIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLGVBQWUsQ0FBQztBQUFBLElBQy9CO0FBQUEsSUFFTyxVQUFVLE9BQW9CLGFBQTZCO0FBQ2hFLFdBQUssUUFBUTtBQUNiLFdBQUssWUFBWSxXQUFXO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFlBQVksTUFBc0I7QUFDdkMsV0FBSyxXQUFXLGdCQUFnQixJQUFJO0FBQ3BDLFdBQUssVUFBVSxxQkFBcUI7QUFDcEMsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsVUFBRSxhQUFhLEtBQUssU0FBUyxvQkFBb0IsU0FBUyxFQUFFLEVBQUU7QUFDOUQsVUFBRSxlQUFlLEtBQUssU0FBUyxnQkFBZ0IsU0FBUyxFQUFFLEVBQUU7QUFBQSxNQUM5RDtBQUNBLFdBQUssc0JBQXNCO0FBQUEsSUFDN0I7QUFBQSxJQUVPLGtCQUE0QjtBQUNqQyxhQUFPLGdCQUFnQixLQUFLLFFBQVE7QUFBQSxJQUN0QztBQUFBLElBRU8sYUFBOEI7QUFDbkMsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sY0FBNkI7QUFDbEMsYUFBTyxFQUFFLEdBQUcsS0FBSyxTQUFTLFNBQVM7QUFBQSxJQUNyQztBQUFBLElBRU8saUJBQXlCO0FBQzlCLGFBQU8sS0FBSyxTQUFTO0FBQUEsSUFDdkI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGtCQUFrQix1Q0FBdUM7QUFDekUsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQUEsSUFDckU7QUFBQSxJQUVPLFNBQWU7QUFFcEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxjQUFjO0FBQ25CLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxZQUFZLENBQUM7QUFHbEIsV0FBSyxXQUFXLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxnQkFBZ0IsRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUdyRixXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDaEQsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQy9DLFdBQUssVUFBVSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUc3QyxXQUFLLGVBQWUsS0FBSyxJQUN0QixNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQzNCLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsQ0FBQztBQUNiLFlBQU0sY0FBZSxzQkFBc0IsSUFBSztBQUNoRCxXQUFLLGFBQWEsU0FBUyxXQUFXO0FBR3RDLFdBQUssb0JBQW9CLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQ3ZELFdBQUssV0FBVyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUM5QyxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDOUMsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBR2xELFdBQUssY0FBYyxLQUFLLElBQ3JCLE1BQU0sR0FBRyxHQUFHLGVBQWUsRUFDM0IsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBQ2QsV0FBSyxZQUFZLFNBQVMsSUFBSTtBQUc5QixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLHNCQUFzQjtBQUczQixXQUFLLFlBQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDcEQsV0FBSyxnQkFBZ0IsQ0FBQyxhQUFrQztBQUN0RCxhQUFLLFlBQVksU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLE1BQ2xEO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLE9BQVE7QUFDOUMsYUFBSyxPQUFPLGtCQUFrQjtBQUU5QixZQUFJLEtBQUssVUFBVSxRQUFRO0FBQ3pCLGdCQUFNLFVBQVUsS0FBSyxRQUFRLEtBQUssY0FBYyxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQ3BFLGdCQUFNLE9BQU8sS0FBSyxNQUFNLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDNUMsY0FBSSxPQUFPLHNCQUFzQixPQUFPLE9BQU8saUJBQWlCLE1BQU07QUFDcEUsaUJBQUssY0FBYztBQUNuQixpQkFBSyx5QkFBeUIsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFVBQ3BEO0FBQUEsUUFDRixXQUFXLEtBQUssVUFBVSxVQUFVO0FBQ2xDLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksQ0FBQyxLQUFLLGVBQWUsS0FBSyxVQUFVLFVBQVUsS0FBSyxPQUFRO0FBQy9ELGNBQU0sVUFBVSxLQUFLLFFBQVEsS0FBSyxjQUFjLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDcEUsYUFBSyx5QkFBeUIsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLE1BQ3BELENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxhQUFhLE1BQU07QUFDL0IsYUFBSyxjQUFjO0FBQUEsTUFDckIsQ0FBQztBQUVELFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFUSxZQUFZLEdBQVcsR0FBaUI7QUFDOUMsWUFBTSxNQUFNLEtBQUssU0FBUztBQUMxQixVQUFJLENBQUMsSUFBSztBQUdWLFlBQU0sYUFBYSxJQUFJO0FBQ3ZCLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxJQUFJLEVBQUU7QUFDcEMsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLEtBQUssYUFBYSxNQUFNLElBQUk7QUFDMUQsWUFBTSxPQUFPLEtBQUssSUFBSSxVQUFVLEtBQUssVUFBVSxHQUFHO0FBRWxELFVBQUksUUFBUSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTSxJQUFJLENBQUMsQ0FBQztBQUVoRCxZQUFNLFVBQVUsYUFBYSxLQUFLO0FBQ2xDLFVBQUksU0FBUyxHQUFHLE9BQU87QUFFdkIsVUFBSSxLQUFLLFVBQVU7QUFDakIsY0FBTSxhQUFhLElBQUksSUFBSTtBQUMzQixjQUFNLGFBQWEsSUFBSSxJQUFJO0FBQzNCLGNBQU0sVUFBVSxLQUFLLElBQUksYUFBYSxNQUFNLGFBQWEsSUFBSSxJQUFJO0FBQ2pFLGFBQUssU0FBUyxZQUFZLEdBQUcsT0FBTyxFQUFFLFNBQVMsT0FBTztBQUFBLE1BQ3hEO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFJTyxhQUFhLGFBQTRCO0FBQzlDLFdBQUssT0FBTyxrQkFBa0I7QUFDOUIsVUFBSSxDQUFDLGFBQWE7QUFDaEIsY0FBTSxXQUFXLEtBQUssU0FBUztBQUMvQixhQUFLLFlBQVksa0JBQWtCLENBQUM7QUFDcEMsYUFBSyxTQUFTLFlBQVk7QUFBQSxNQUM1QjtBQUNBLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssWUFBWTtBQUNqQixXQUFLLFlBQVk7QUFDakIsV0FBSyx5QkFBeUI7QUFDOUIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxjQUFjO0FBR25CLFdBQUssb0JBQW9CLFNBQVM7QUFBQSxJQUNwQztBQUFBLElBRU8sUUFBUSxVQUFrQixhQUEyQjtBQUMxRCxZQUFNLGFBQWMsS0FBSyxNQUFNLFFBQVEsSUFBSSxNQUFPLE9BQU87QUFDekQsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxjQUFjLEVBQUUsSUFBSSxFQUFFLENBQUM7QUFDbEYsV0FBSyxPQUFPLEVBQUUsa0JBQWtCLFdBQVcsYUFBYSxZQUFZO0FBQ3BFLFVBQUksS0FBSyxVQUFVLFFBQVE7QUFDekIsYUFBSyxzQkFBc0I7QUFBQSxNQUM3QjtBQUNBLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxXQUFXLEtBQUssYUFBYSxJQUFJLElBQUk7QUFDMUMsV0FBSyxPQUFPLEtBQUssU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQzFDLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxPQUFRO0FBQ3hELFdBQUssT0FBTyxrQkFBa0I7QUFDOUIsV0FBSyxPQUFPLEtBQUssVUFBVSxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBRTFDLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssWUFBWTtBQUNqQixXQUFLLFlBQVk7QUFDakIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxZQUFZO0FBQ2pCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CLEtBQUssSUFBSSxLQUFLLE9BQU8sS0FBSyxTQUFTLFNBQVMsUUFBUSxJQUFJO0FBRWhGLGlCQUFXLE1BQU0sS0FBSyxRQUFRO0FBQzVCLFdBQUcsbUJBQW1CO0FBQUEsTUFDeEI7QUFFQSxXQUFLLHNCQUFzQjtBQUMzQixXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8sWUFBcUI7QUFDMUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsWUFBWSxLQUFLLE9BQVEsUUFBTztBQUNoRixVQUFJLEtBQUssZ0JBQWdCLEVBQUcsUUFBTztBQUVuQyxXQUFLLGdCQUFnQixLQUFLO0FBQzFCLFdBQUssT0FBTyxLQUFLLFNBQVMsRUFBRSxRQUFRLEtBQUssUUFBUSxLQUFLLENBQUM7QUFFdkQsWUFBTSxXQUFXLEtBQUssTUFBTSxDQUFDLEtBQUssUUFBUSxDQUFDLEtBQUssTUFBTTtBQUN0RCxZQUFNLFdBQVcsS0FBSyxLQUFLLFNBQVMsU0FBUyxRQUFRO0FBQ3JELFlBQU0sWUFBWSxNQUFNLEtBQUssU0FBUyxTQUFTLFFBQVE7QUFFdkQsV0FBSyxPQUFPLEtBQUs7QUFBQSxRQUNmLEdBQUcsS0FBSztBQUFBLFFBQ1IsR0FBRyxLQUFLO0FBQUEsUUFDUjtBQUFBLFFBQ0EsYUFBZSxXQUFXLE1BQU8sS0FBSyxLQUFNO0FBQUEsUUFDNUMsUUFBUTtBQUFBLFFBQ1I7QUFBQSxRQUNBLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFFRCxXQUFLLGNBQWM7QUFDbkIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGdCQUFnQixLQUErQztBQUNwRSxZQUFNLE1BQU0sYUFBYSxLQUFLLENBQUMsTUFBTSxFQUFFLFFBQVEsR0FBRztBQUNsRCxVQUFJLENBQUMsSUFBSyxRQUFPO0FBQ2pCLFlBQU0sTUFBTSxLQUFLLFNBQVMsU0FBUyxHQUFHO0FBQ3RDLFVBQUksT0FBTyxFQUFHLFFBQU87QUFDckIsWUFBTSxPQUFPLElBQUksTUFBTSxHQUFHO0FBQzFCLFVBQUksS0FBSyxTQUFTLGNBQWMsS0FBTSxRQUFPO0FBRTdDLFdBQUssU0FBUyxlQUFlO0FBQzdCLFdBQUssU0FBUyxTQUFTLEdBQUcsSUFBSSxNQUFNO0FBQ3BDLFdBQUssT0FBTyxLQUFLLFdBQVcsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUM1QyxXQUFLLHNCQUFzQixLQUFLLFFBQVE7QUFDeEMsV0FBSyxJQUFJLEtBQUssZUFBZSxLQUFLLGdCQUFnQixDQUFDO0FBQ25ELFdBQUssY0FBYztBQUNuQixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sbUJBQW1CLFlBQTJCO0FBQ25ELFVBQUksQ0FBQyxZQUFZO0FBQ2YsWUFBSSxLQUFLLFNBQVMsZUFBZSxZQUFZO0FBQzNDLGVBQUssU0FBUztBQUNkLGVBQUssUUFBUTtBQUNiLGVBQUssSUFBSSxLQUFLLG1CQUFtQixLQUFLLGdCQUFnQixDQUFDO0FBQ3ZELGVBQUssY0FBYztBQUNuQjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLFNBQVMsZUFBZTtBQUM3QixhQUFLLHlCQUF5QjtBQUFBLE1BQ2hDO0FBRUEsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssY0FBYztBQUduQixVQUFJLEtBQUssU0FBUyxnQkFBZ0IsR0FBRztBQUNuQyxhQUFLLG9CQUFvQixRQUFRO0FBQUEsTUFDbkMsV0FBVyxLQUFLLFNBQVMsZUFBZSxLQUFLO0FBQzNDLGFBQUssb0JBQW9CLFNBQVM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS08sZUFBZSxJQUFrQjtBQUN0QyxXQUFLLFdBQVc7QUFHaEIsVUFBSSxLQUFLLGNBQWM7QUFDckIsYUFBSyxhQUFhLFlBQVksS0FBSztBQUFBLE1BQ3JDO0FBRUEsWUFBTSxTQUFTLGtCQUFrQixLQUFLLFNBQVMsV0FBVztBQUMxRCxVQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLGFBQUssaUJBQWlCLEtBQUssT0FBTztBQUFBLE1BQ3BDO0FBR0EsaUJBQVcsTUFBTSxLQUFLLFFBQVE7QUFDNUIsV0FBRyxTQUFTLEtBQUs7QUFBQSxNQUNuQjtBQUVBLFVBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLFFBQVE7QUFDN0MsWUFBSSxLQUFLLFVBQVUsVUFBVTtBQUMzQixnQkFBTSxRQUFRLEtBQUssS0FBSztBQUN4QixlQUFLLGtCQUFrQixPQUFPLE9BQU8sZ0JBQWdCO0FBQUEsUUFDdkQ7QUFDQSxhQUFLLGdCQUFnQixLQUFLLEtBQUssUUFBUTtBQUN2QyxhQUFLLGFBQWEsRUFBRTtBQUFBLE1BQ3RCO0FBR0EsV0FBSyxvQkFBb0IsT0FBTyxnQkFBZ0I7QUFDaEQsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxpQ0FBaUM7QUFDdEMsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssa0JBQWtCO0FBRXZCLFdBQUssZ0JBQWdCO0FBQ3JCLFVBQUksS0FBSyxnQkFBZ0IsTUFBTTtBQUM3QixhQUFLLGVBQWU7QUFDcEIsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsSUFBWSxrQkFBZ0M7QUFDcEUsVUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGFBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLEVBQUU7QUFBQSxNQUMxRDtBQUVBLFlBQU0sUUFBUSxLQUFLO0FBQ25CLFlBQU0sUUFBUSxLQUFLO0FBRW5CLFdBQUssVUFBVSxLQUFLLEtBQUs7QUFDekIsWUFBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTTtBQUN4QyxZQUFNLFVBQVUsaUJBQWlCLEtBQUssTUFBTSxRQUFRO0FBR3BELFlBQU0sUUFBUTtBQUFBLFFBQ1osUUFBUSxJQUFJLEtBQUs7QUFBQSxRQUNqQixRQUFRLElBQUksS0FBSztBQUFBLFFBQ2pCO0FBQUEsUUFDQSxLQUFLO0FBQUEsUUFDTCxLQUFLLFNBQVMsU0FBUztBQUFBLE1BQ3pCO0FBRUEsV0FBSyxrQkFBa0IsTUFBTTtBQUM3QixXQUFLLFlBQVksTUFBTTtBQUN2QixXQUFLLFlBQVksTUFBTTtBQUV2QixVQUFJLE1BQU0sUUFBUTtBQUVoQixhQUFLLG9CQUFvQixXQUFXO0FBRXBDLGFBQUssWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVksTUFBTSxnQkFBZ0IsRUFBRTtBQUN4RSxhQUFLLGdCQUFnQixLQUFLLElBQUksS0FBSyxlQUFlLEtBQUssU0FBUztBQUdoRSxhQUFLLGVBQWUsTUFBTSxRQUFRO0FBQ2xDLGFBQUssZUFBZSxNQUFNLFFBQVE7QUFHbEMsWUFBSSxNQUFNLFlBQVksTUFBTTtBQUMxQixlQUFLLE9BQU8sS0FBSyxXQUFXLEVBQUUsUUFBUSxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQUEsUUFDN0Q7QUFFQSxZQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxJQUFJLE1BQU07QUFDdEMsZUFBSyxZQUFZLFFBQVEsUUFBUSxFQUFFLFlBQVksY0FBQUEsUUFBTyxVQUFVLElBQUk7QUFBQSxRQUN0RSxPQUFPO0FBQ0wsZUFBSyxZQUFZLFVBQVUsRUFBRSxZQUFZLGNBQUFBLFFBQU8sVUFBVSxRQUFRO0FBQUEsUUFDcEU7QUFBQSxNQUNGLE9BQU87QUFFTCxhQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxZQUFZLE1BQU0sRUFBRTtBQUN0RCxhQUFLLGVBQWUsS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUNyQyxhQUFLLGVBQWUsS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUNyQyxhQUFLLGtCQUFrQixLQUFLLElBQUksTUFBTSxFQUFFO0FBQ3hDLGFBQUssa0JBQWtCLEtBQUssSUFBSSxNQUFNLEVBQUU7QUFDeEMsYUFBSyxZQUFZLFVBQVUsRUFBRSxZQUFZLGNBQUFBLFFBQU8sVUFBVSxRQUFRO0FBQUEsTUFDcEU7QUFFQSxXQUFLLGtCQUFrQixLQUFLLGNBQWM7QUFDMUMsV0FBSyxrQkFBa0IsS0FBSyxjQUFjO0FBRzFDLFlBQU0sWUFBWTtBQUNsQixZQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssZ0JBQWdCLEtBQUssY0FBYztBQUNsRSxVQUFJLFNBQVMsV0FBVztBQUN0QixhQUFLLGlCQUFrQixLQUFLLGlCQUFpQixTQUFVO0FBQ3ZELGFBQUssaUJBQWtCLEtBQUssaUJBQWlCLFNBQVU7QUFBQSxNQUN6RDtBQUVBLFdBQUssU0FBUyxRQUFRLElBQUksS0FBSztBQUMvQixXQUFLLFNBQVMsUUFBUSxJQUFJLEtBQUs7QUFHL0IsWUFBTSxpQkFBaUIsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLE1BQU07QUFDMUQsWUFBTSxXQUFXLHNCQUFzQjtBQUN2QyxVQUFJLGlCQUFpQixZQUFZLGlCQUFpQixNQUFPO0FBQ3ZELGFBQUssU0FBVSxLQUFLLFNBQVMsaUJBQWtCO0FBQy9DLGFBQUssU0FBVSxLQUFLLFNBQVMsaUJBQWtCO0FBQUEsTUFDakQ7QUFFQSxXQUFLLFdBQVcsS0FBSyxTQUFTLFNBQVMsS0FBSyxJQUFJLElBQUksSUFBSztBQUN6RCxXQUFLLFdBQVcsS0FBSyxTQUFTLFNBQVMsS0FBSyxJQUFJLElBQUksSUFBSztBQUd6RCxVQUFJLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxPQUFPLElBQUksR0FBRztBQUM5QyxjQUFNLFVBQVUsS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLE9BQU87QUFDckQsYUFBSyxZQUFZLFlBQVksVUFBVSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3BEO0FBQ0EsV0FBSyxZQUFZLFlBQVksS0FBSyxRQUFRLEtBQUssTUFBTTtBQUdyRCxZQUFNLFNBQVMsS0FBSyxVQUFVLEtBQUssVUFBVSxTQUFTLENBQUM7QUFDdkQsVUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLEtBQUssU0FBUyxPQUFPLEdBQUcsS0FBSyxTQUFTLE9BQU8sQ0FBQyxJQUFJLEdBQUc7QUFDN0UsYUFBSyxVQUFVLEtBQUssRUFBRSxHQUFHLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxPQUFPLE1BQU0sT0FBTyxDQUFDO0FBQUEsTUFDN0U7QUFHQSxXQUFLLG1CQUFtQjtBQUd4QixVQUFJLEtBQUssYUFBYSxLQUFLO0FBQ3pCLGFBQUssWUFBWSxVQUFVLEVBQUUsWUFBWSxjQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUNsRSxhQUFLLFFBQVE7QUFDYixhQUFLLE9BQU8sS0FBSyxRQUFRLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDekMsY0FBTSxNQUFtQjtBQUFBLFVBQ3ZCLGFBQWEsS0FBSyxTQUFTO0FBQUEsVUFDM0Isa0JBQWtCLEtBQUssS0FBSztBQUFBLFVBQzVCLGFBQWEsS0FBSyxLQUFLO0FBQUEsVUFDdkIsZUFBZTtBQUFBLFVBQ2YsZUFBZTtBQUFBLFVBQ2YsY0FBYztBQUFBLFVBQ2QsZUFBZTtBQUFBLFFBQ2pCO0FBQ0EsYUFBSyxjQUFjO0FBQ25CLGFBQUssSUFBSSxLQUFLLGdCQUFnQixLQUFLLE1BQU0sSUFBSTtBQUM3QztBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxHQUFHO0FBQ3BCLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTTtBQUM3QyxZQUFNLGlCQUFrQixLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTSxJQUFJLE1BQU8sS0FBSyxLQUFLLE9BQU87QUFFdkYsaUJBQVcsTUFBTSxLQUFLLFFBQVE7QUFDNUIsWUFBSSxDQUFDLEdBQUcsVUFBVSxHQUFHLGlCQUFrQjtBQUN2QyxjQUFNLE9BQU8sS0FBSyxJQUFJLGlCQUFpQixlQUFlLEdBQUcsUUFBUSxDQUFDO0FBQ2xFLFlBQUksUUFBUSxNQUFNLEtBQUssc0JBQXNCLEdBQUcsY0FBYyxJQUFJO0FBQ2hFLGFBQUcsbUJBQW1CO0FBQ3RCLGdCQUFNLFNBQVMsS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxHQUFHLFFBQVE7QUFDNUQsZ0JBQU0sWUFBWSxTQUFTLENBQUMsT0FBTyxlQUFlO0FBQ2xELGNBQUksVUFBVSxXQUFXO0FBQ3ZCLG1CQUFPLGVBQWU7QUFDdEIsZ0JBQUksQ0FBQyxLQUFLLFNBQVMsZ0JBQWdCLFNBQVMsT0FBTyxFQUFFLEdBQUc7QUFDdEQsbUJBQUssU0FBUyxnQkFBZ0IsS0FBSyxPQUFPLEVBQUU7QUFBQSxZQUM5QztBQUNBLGdCQUFJLENBQUMsT0FBTyxZQUFZO0FBQ3RCLHFCQUFPLGFBQWE7QUFDcEIsa0JBQUksQ0FBQyxLQUFLLFNBQVMsb0JBQW9CLFNBQVMsT0FBTyxFQUFFLEdBQUc7QUFDMUQscUJBQUssU0FBUyxvQkFBb0IsS0FBSyxPQUFPLEVBQUU7QUFDaEQscUJBQUssbUJBQW1CLE9BQU87QUFBQSxjQUNqQztBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBRUEsZ0JBQU0sUUFBUSxZQUFZLE1BQU07QUFDaEMsZUFBSyxzQkFBc0I7QUFDM0IsZUFBSyxTQUFTLGVBQWU7QUFDN0IsZUFBSyxTQUFTLFNBQVMsUUFBUTtBQUMvQixlQUFLLHNCQUFzQjtBQUUzQixlQUFLLE9BQU8sS0FBSyxTQUFTLEVBQUUsUUFBUSxJQUFJLENBQUM7QUFDekMsZUFBSyxhQUFhLEtBQUssUUFBUSxLQUFLLFNBQVMsSUFBSSxtQkFBbUIsS0FBSyxTQUFTLFNBQVM7QUFDM0YsZUFBSyxvQkFBb0IsT0FBTztBQUFBLFFBQ2xDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixJQUFrQjtBQUN4QyxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxVQUFVLE1BQU07QUFDbEIsVUFBRSxRQUFRLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxTQUFTLEVBQUUsU0FBUztBQUdoRCxjQUFNLGVBQWUsS0FBSyxNQUFNLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDeEMsY0FBTSxnQkFBZ0IsS0FBSyxJQUFJLElBQUksZUFBZSxtQkFBbUI7QUFDckUsWUFBSSxDQUFDLEVBQUUsYUFBYSxFQUFFLFVBQVUsZUFBZTtBQUM3QyxZQUFFLFlBQVk7QUFDZCxjQUFJLGlCQUFpQixFQUFFLFdBQVc7QUFDaEMsaUJBQUssa0JBQWtCLEdBQUcsYUFBYTtBQUFBLFVBQ3pDLE9BQU87QUFDTCxpQkFBSyxhQUFhLEVBQUUsR0FBRyxFQUFFLElBQUksSUFBSSxzQkFBc0IsU0FBUztBQUFBLFVBQ2xFO0FBQUEsUUFDRjtBQUVBLFlBQUksRUFBRSxVQUFVLEVBQUUsV0FBVztBQUMzQixlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsT0FBbUIsZUFBNkI7QUFDeEUsWUFBTSxlQUFnQixLQUFLLE1BQU0sTUFBTSxHQUFHLE1BQU0sQ0FBQyxJQUFJLE1BQU8sS0FBSyxLQUFLLE9BQU87QUFDN0UsWUFBTSxlQUFlLEtBQUssS0FBSyxTQUFTLFNBQVMsUUFBUTtBQUN6RCxZQUFNLFlBQVksSUFBSSxLQUFLLFNBQVMsU0FBUyxRQUFRO0FBR3JELFVBQUksa0JBQWtCO0FBQ3RCLGVBQVMsSUFBSSxHQUFHLElBQUksa0JBQWtCLEtBQUs7QUFDekMsY0FBTSxTQUFVLElBQUksbUJBQW9CO0FBQ3hDLFlBQUksS0FBSyxJQUFJLGlCQUFpQixhQUFhLE1BQU0sQ0FBQyxLQUFLLGNBQWM7QUFDbkUsY0FBSSxLQUFLLFNBQVMsV0FBVyxDQUFDLE1BQU0sR0FBRztBQUNyQyxpQkFBSyxTQUFTLFdBQVcsQ0FBQyxJQUFJO0FBQzlCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxjQUFvQztBQUN4QyxpQkFBVyxNQUFNLEtBQUssU0FBUztBQUM3QixZQUFJLEtBQUssSUFBSSxpQkFBaUIsYUFBYSxHQUFHLFFBQVEsQ0FBQyxLQUFLLGNBQWM7QUFDeEUsd0JBQWM7QUFDZDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxVQUFXLGNBQWMsS0FBSyxLQUFNO0FBQzFDLFlBQU0sS0FBSyxLQUFLLElBQUksT0FBTyxLQUFLLHNCQUFzQjtBQUN0RCxZQUFNLEtBQUssS0FBSyxJQUFJLE9BQU8sS0FBSyxzQkFBc0I7QUFFdEQsVUFBSSxhQUFhO0FBQ2YsYUFBSyxZQUFZLFlBQVk7QUFDN0IsWUFBSSxDQUFDLFlBQVksWUFBWTtBQUMzQixzQkFBWSxhQUFhO0FBQ3pCLGVBQUssU0FBUyxvQkFBb0IsS0FBSyxZQUFZLEVBQUU7QUFDckQsZUFBSyxxQkFBcUI7QUFDMUIsZUFBSyxtQkFBbUIsWUFBWTtBQUVwQyxnQkFBTSxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVM7QUFDeEMsZUFBSyxzQkFBc0I7QUFDM0IsZUFBSyxTQUFTLGVBQWU7QUFDN0IsZUFBSyxTQUFTLFNBQVMsU0FBUztBQUVoQyxlQUFLLE9BQU8sS0FBSyxXQUFXLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDNUMsZUFBSyxhQUFhLElBQUksSUFBSSxZQUFZLFlBQVksV0FBVyxTQUFTLE1BQU0sSUFBSSxTQUFTO0FBQ3pGLGVBQUssb0JBQW9CLFVBQVU7QUFBQSxRQUNyQyxPQUFPO0FBQ0wsZ0JBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxTQUFTO0FBQ3hDLGVBQUssc0JBQXNCO0FBQzNCLGVBQUssU0FBUyxlQUFlO0FBQzdCLGVBQUssU0FBUyxTQUFTO0FBQ3ZCLGVBQUssYUFBYSxJQUFJLElBQUksR0FBRyxZQUFZLFdBQVcsYUFBYSxNQUFNLEtBQUssU0FBUztBQUFBLFFBQ3ZGO0FBQUEsTUFDRixPQUFPO0FBRUwsY0FBTSxVQUFVLEVBQUUsT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLGNBQWMsSUFBSSxDQUFDLElBQUksS0FBSyxRQUFRLENBQUM7QUFDaEYsYUFBSyxZQUFZO0FBQ2pCLGNBQU0sWUFBWSxnQkFBZ0IsS0FBSyxPQUFPO0FBQzlDLGNBQU0sU0FBUyxLQUFLLE9BQU8sa0JBQWtCLEtBQUssS0FBSyxZQUFZLFNBQVM7QUFDNUUsYUFBSyxzQkFBc0I7QUFDM0IsYUFBSyxTQUFTLGVBQWU7QUFDN0IsYUFBSyxTQUFTLFNBQVM7QUFDdkIsY0FBTSxRQUFRLGtCQUFrQixJQUFJLFVBQVUsT0FBTyxTQUFTLE1BQU0sTUFBTSxPQUFPLE9BQU8sU0FBUyxNQUFNO0FBQ3ZHLGFBQUssYUFBYSxJQUFJLElBQUksT0FBTyxTQUFTO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxZQUFZLFVBQVUsRUFBRSxZQUFZLGNBQUFBLFFBQU8sVUFBVSxRQUFRO0FBQ2xFLFdBQUssUUFBUTtBQUNiLFdBQUssT0FBTyxLQUFLLFlBQVksRUFBRSxRQUFRLEtBQUssQ0FBQztBQUc3QyxXQUFLLFNBQVMsZ0JBQWdCLEtBQUs7QUFBQSxRQUNqQyxVQUFVLEtBQUssS0FBSztBQUFBLFFBQ3BCLGFBQWEsS0FBSyxLQUFLO0FBQUEsTUFDekIsQ0FBQztBQUdELFlBQU0sWUFBWTtBQUNsQixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLFNBQVMsZUFBZTtBQUM3QixXQUFLLFNBQVMsU0FBUztBQUV2QixXQUFLLHNCQUFzQixLQUFLLFFBQVE7QUFDeEMsV0FBSyxJQUFJLEtBQUssZUFBZSxLQUFLLGdCQUFnQixDQUFDO0FBRW5ELFlBQU0sTUFBbUI7QUFBQSxRQUN2QixhQUFhLEtBQUssU0FBUztBQUFBLFFBQzNCLGtCQUFrQixLQUFLLEtBQUs7QUFBQSxRQUM1QixhQUFhLEtBQUssS0FBSztBQUFBLFFBQ3ZCLGVBQWUsS0FBSztBQUFBLFFBQ3BCLGVBQWUsS0FBSyxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQzVDLGNBQWMsS0FBSztBQUFBLFFBQ25CLGVBQWUsS0FBSztBQUFBLE1BQ3RCO0FBRUEsV0FBSyxjQUFjO0FBQ25CLFdBQUssSUFBSSxLQUFLLGdCQUFnQixLQUFLLE9BQU8sS0FBSyxnQkFBZ0I7QUFBQSxJQUNqRTtBQUFBO0FBQUEsSUFJUSxvQkFBb0IsSUFBa0I7QUFDNUMsVUFBSSxLQUFLLFNBQVMsV0FBVyxTQUFTLEVBQUUsRUFBRztBQUMzQyxXQUFLLFNBQVMsV0FBVyxLQUFLLEVBQUU7QUFDaEMsV0FBSyxJQUFJLEtBQUssWUFBWSxFQUFFO0FBQUEsSUFDOUI7QUFBQSxJQUVRLDJCQUFpQztBQUV2QyxZQUFNLGVBQWUsS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLENBQUMsRUFBRSxVQUFVO0FBQzNELFVBQUksY0FBYztBQUNoQixhQUFLLEtBQUssbUJBQW1CLEtBQUssTUFBTSxhQUFhLFFBQVE7QUFDN0Q7QUFBQSxNQUNGO0FBQ0EsV0FBSyxLQUFLLG9CQUFvQixLQUFLLEtBQUssbUJBQW1CLE1BQU07QUFBQSxJQUNuRTtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFlBQU0sU0FBUyxrQkFBa0IsS0FBSyxTQUFTLFdBQVc7QUFDMUQsWUFBTSxlQUFlLEtBQUssUUFBUSxPQUFPLENBQUMsTUFBTSxFQUFFLFFBQVE7QUFDMUQsV0FBSyxTQUFTLGFBQWEsSUFBSSxDQUFDLEdBQUcsU0FBUztBQUFBLFFBQzFDLFVBQVUsRUFBRTtBQUFBLFFBQ1osVUFBVSxFQUFFO0FBQUEsUUFDWixhQUFhLEtBQU0sTUFBTSxJQUFLO0FBQUEsUUFDOUIsUUFBUSxPQUFPLG1CQUFtQixNQUFNLEtBQUssU0FBUyxlQUFlLE1BQU0sS0FBSyxLQUFLLFNBQVMsZUFBZTtBQUFBLFFBQzdHLE9BQU8sTUFBTTtBQUFBLFFBQ2Isa0JBQWtCO0FBQUEsTUFDcEIsRUFBRTtBQUFBLElBQ0o7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxZQUFNLFFBQVEsaUJBQWlCLEtBQUssTUFBTSxDQUFDO0FBQzNDLFlBQU0sT0FBTyxpQkFBaUIsS0FBSyxNQUFNLElBQUk7QUFDN0MsV0FBSyxTQUFTLE1BQU07QUFDcEIsV0FBSyxTQUFTLE1BQU07QUFDcEIsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNO0FBQzlCLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTTtBQUM5QixVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLFlBQVksWUFBWSxLQUFLLFFBQVEsS0FBSyxNQUFNO0FBQ3JELGFBQUssWUFBWSxZQUFZLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLLENBQUM7QUFDakYsYUFBSyxZQUFZLFVBQVUsRUFBRSxZQUFZLGNBQUFBLFFBQU8sVUFBVSxRQUFRO0FBQUEsTUFDcEU7QUFBQSxJQUNGO0FBQUEsSUFFUSx5QkFBeUIsSUFBWSxJQUFrQjtBQUM3RCxZQUFNLFlBQWEsS0FBSyxNQUFNLElBQUksRUFBRSxJQUFJLE1BQU8sS0FBSyxLQUFLLE9BQU87QUFDaEUsWUFBTSxJQUFJLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDM0IsWUFBTSxTQUFTLG1CQUFtQixDQUFDO0FBQ25DLFdBQUssUUFBUSxVQUFVLE1BQU07QUFBQSxJQUMvQjtBQUFBLElBRVEsYUFBYSxHQUFXLEdBQVcsS0FBYSxPQUFxQjtBQUMzRSxZQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxRQUNmLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBQ2QsV0FBSyxTQUFTLEtBQUssRUFBRSxNQUFNLEtBQUssSUFBSSxLQUFLLE1BQU0sR0FBRyxTQUFTLElBQUksQ0FBQztBQUFBLElBQ2xFO0FBQUEsSUFFUSxhQUFhLElBQWtCO0FBQ3JDLGVBQVMsSUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2xELGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixVQUFFLFFBQVE7QUFDVixVQUFFLEtBQUssS0FBSyxFQUFFLEtBQUs7QUFDbkIsVUFBRSxLQUFLLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLENBQUM7QUFDbkQsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLFlBQUUsS0FBSyxRQUFRO0FBQ2YsZUFBSyxTQUFTLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDM0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFJUSxvQkFBb0Isa0JBQWdDO0FBQzFELFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBRVIsWUFBTSxRQUFRLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUc7QUFDdkQsWUFBTSxZQUFZLEtBQUssa0JBQWtCLE9BQU87QUFHaEQsWUFBTSxRQUFRLENBQUMsS0FBSyxLQUFLLEtBQUssb0JBQW9CO0FBQ2xELGVBQVMsT0FBTyxHQUFHLE9BQU8sTUFBTSxRQUFRLFFBQVE7QUFDOUMsY0FBTSxRQUFRLE1BQU0sSUFBSTtBQUN4QixjQUFNLFVBQVUsU0FBUyxNQUFNLFNBQVM7QUFDeEMsVUFBRTtBQUFBLFVBQ0EsVUFBVSxNQUFNO0FBQUEsVUFDaEI7QUFBQSxXQUNDLFVBQVUsWUFBWSxNQUFNLGFBQWE7QUFBQSxRQUM1QztBQUNBLFVBQUUsVUFBVTtBQUNaLGNBQU0sT0FBTztBQUNiLGlCQUFTLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSztBQUM5QixnQkFBTSxJQUFLLElBQUksT0FBUSxLQUFLLEtBQUs7QUFDakMsZ0JBQU0sT0FBTyxDQUFDLEtBQUssSUFBSSxDQUFDLElBQUksS0FBSztBQUNqQyxnQkFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssYUFBYSxJQUFJLEtBQUs7QUFDdEQsZ0JBQU0sSUFBSSxRQUFRLE1BQU0sS0FBSyxPQUFPO0FBQ3BDLGdCQUFNLEtBQUssS0FBSyxJQUFJLENBQUMsSUFBSTtBQUN6QixnQkFBTSxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUk7QUFDekIsY0FBSSxNQUFNLEVBQUcsR0FBRSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQ3ZCLEdBQUUsT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN0QjtBQUNBLFVBQUUsVUFBVTtBQUNaLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxZQUFNLFNBQVM7QUFDZixlQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMvQixjQUFNLElBQUssSUFBSSxTQUFVLEtBQUssS0FBSztBQUNuQyxjQUFNLE9BQU8sQ0FBQyxLQUFLLElBQUksQ0FBQyxJQUFJLEtBQUs7QUFDakMsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssYUFBYSxJQUFJLEtBQUs7QUFDdEQsY0FBTSxTQUFTLHVCQUF1QixNQUFNLEtBQUssT0FBTztBQUN4RCxjQUFNLGNBQWMsT0FBTyxNQUFNLE9BQU8sT0FBTyxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQUssZ0JBQWdCO0FBQzdGLFVBQUUsVUFBVSxHQUFHLFVBQVUsVUFBVTtBQUNuQyxVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sS0FBSyxJQUFJLENBQUMsS0FBSyxzQkFBc0IsSUFBSSxLQUFLLElBQUksQ0FBQyxLQUFLLHNCQUFzQixFQUFFO0FBQ3pGLFVBQUUsT0FBTyxLQUFLLElBQUksQ0FBQyxJQUFJLFFBQVEsS0FBSyxJQUFJLENBQUMsSUFBSSxNQUFNO0FBQ25ELFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxRQUFFLFVBQVUsV0FBVyxRQUFRLEtBQUssa0JBQWtCLE9BQU8sTUFBTSxLQUFLO0FBQ3hFLFFBQUUsV0FBVyxLQUFLLEdBQUcsdUJBQXVCLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsVUFBSSxLQUFLLFNBQVMsZ0JBQWdCLFdBQVcsRUFBRztBQUVoRCxRQUFFLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDL0IsaUJBQVcsU0FBUyxLQUFLLFNBQVMsaUJBQWlCO0FBQ2pELFVBQUUsVUFBVTtBQUNaLGNBQU0sUUFBUTtBQUNkLGlCQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixnQkFBTSxLQUFLO0FBQUEsWUFDVCxFQUFFLGtCQUFrQixNQUFNLFVBQVUsYUFBYSxNQUFNLFlBQVk7QUFBQSxZQUNuRSxJQUFJO0FBQUEsVUFDTjtBQUNBLGNBQUksTUFBTSxFQUFHLEdBQUUsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsY0FDM0IsR0FBRSxPQUFPLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxRQUMxQjtBQUNBLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQ0FBeUM7QUFDL0MsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFFBQUUsTUFBTTtBQUdSLFlBQU0sUUFBUTtBQUNkLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLFlBQUksSUFBSSxNQUFNLEVBQUc7QUFDakIsY0FBTSxLQUFLLGlCQUFpQixLQUFLLE1BQU0sSUFBSSxLQUFLO0FBQ2hELGNBQU0sS0FBSyxpQkFBaUIsS0FBSyxPQUFPLElBQUksUUFBUSxLQUFLO0FBQ3pELGNBQU0sVUFBVSxHQUFHLElBQUk7QUFDdkIsVUFBRTtBQUFBLFVBQ0EsS0FBSyxVQUFVLFNBQVMsTUFBTTtBQUFBLFVBQzlCLFdBQVcsS0FBSyxVQUFVLFNBQVMsVUFBVztBQUFBLFVBQzlDLEtBQUssVUFBVSxTQUFTLE9BQU87QUFBQSxRQUNqQztBQUNBLFVBQUUsVUFBVTtBQUNaLFVBQUUsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ25CLFVBQUUsT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ25CLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxVQUFJLEtBQUssVUFBVSxVQUFVLEtBQUssV0FBVyxXQUFXO0FBQ3RELGNBQU0sT0FBTyxpQkFBaUIsS0FBSyxNQUFNLEdBQUc7QUFDNUMsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUk7QUFDakQsVUFBRSxVQUFVLEtBQUssU0FBVSxJQUFJO0FBQy9CLFVBQUUsYUFBYSxLQUFLLEdBQUcsS0FBSyxHQUFHLE1BQU07QUFDckMsVUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixVQUFFLFdBQVcsS0FBSyxHQUFHLEtBQUssR0FBRyxDQUFDO0FBRTlCLGNBQU0sSUFBSyxLQUFLLEtBQUssbUJBQW1CLEtBQUssS0FBTTtBQUNuRCxVQUFFLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDL0IsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEtBQUssSUFBSSxDQUFDLElBQUkscUJBQXFCLEtBQUssSUFBSSxDQUFDLElBQUksbUJBQW1CO0FBQzdFLFVBQUUsT0FBTyxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3ZCLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxVQUFJLEtBQUssVUFBVSxTQUFTLEdBQUc7QUFDN0IsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxVQUFVLFFBQVEsS0FBSztBQUM5QyxnQkFBTSxJQUFJLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDOUIsZ0JBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUMxQixZQUFFLFVBQVUsR0FBRyxFQUFFLFFBQVEsV0FBVyxTQUFVLEdBQUc7QUFDakQsWUFBRSxVQUFVO0FBQ1osWUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDakIsWUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDakIsWUFBRSxXQUFXO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxZQUFZLEtBQUssaUJBQWlCO0FBQ25ELGNBQU0sTUFBTSxLQUFLLE1BQU0sS0FBSyxXQUFXLEtBQUssU0FBUztBQUNyRCxZQUFJLE1BQU0sR0FBRztBQUNYLGdCQUFNLE1BQU0sS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEdBQUc7QUFDdkMsZ0JBQU0sS0FBSyxLQUFLLFlBQVk7QUFDNUIsZ0JBQU0sS0FBSyxLQUFLLFlBQVk7QUFDNUIsZ0JBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSztBQUM5QixnQkFBTSxLQUFLLEtBQUssU0FBUyxLQUFLO0FBQzlCLFlBQUUsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUM3QixZQUFFLFVBQVU7QUFDWixZQUFFLE9BQU8sS0FBSyxRQUFRLEtBQUssTUFBTTtBQUNqQyxZQUFFLE9BQU8sSUFBSSxFQUFFO0FBQ2YsWUFBRSxXQUFXO0FBQ2IsWUFBRSxVQUFVLFVBQVUsQ0FBQztBQUN2QixZQUFFLFdBQVcsSUFBSSxJQUFJLENBQUM7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFHUixZQUFNLE9BQU8sc0JBQXNCO0FBQ25DLFlBQU0sVUFBVyxLQUFLLEtBQUssSUFBSztBQUNoQyxRQUFFLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDN0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxrQkFBa0IsS0FBSztBQUN6QyxZQUFJLENBQUMsS0FBSyxTQUFTLFdBQVcsQ0FBQyxFQUFHO0FBQ2xDLGNBQU0sS0FBSyxJQUFJLFVBQVUsVUFBVTtBQUNuQyxjQUFNLEtBQUssS0FBSztBQUNoQixVQUFFLFVBQVU7QUFDWixVQUFFLElBQUksR0FBRyxHQUFHLE1BQU0sSUFBSSxJQUFJLEtBQUs7QUFDL0IsVUFBRSxXQUFXO0FBQUEsTUFDZjtBQUdBLGlCQUFXLE1BQU0sS0FBSyxTQUFTO0FBQzdCLGNBQU0sTUFBTyxHQUFHLFdBQVcsS0FBSyxLQUFNO0FBQ3RDLGNBQU0sS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLHNCQUFzQjtBQUNsRCxjQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxzQkFBc0I7QUFFbEQsWUFBSSxHQUFHLFlBQVk7QUFFakIsZ0JBQU0sSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxHQUFHLFFBQVEsSUFBSTtBQUMzRCxZQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLFlBQUUsVUFBVTtBQUNaLFlBQUUsT0FBTyxJQUFJLEtBQUssQ0FBQztBQUNuQixZQUFFLE9BQU8sS0FBSyxHQUFHLEVBQUU7QUFDbkIsWUFBRSxPQUFPLElBQUksS0FBSyxDQUFDO0FBQ25CLFlBQUUsT0FBTyxLQUFLLEdBQUcsRUFBRTtBQUNuQixZQUFFLFVBQVU7QUFDWixZQUFFLFNBQVM7QUFBQSxRQUNiLE9BQU87QUFFTCxZQUFFLFVBQVUsVUFBVSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLEdBQUcsUUFBUSxDQUFDO0FBQzVFLFlBQUUsV0FBVyxJQUFJLElBQUksR0FBRztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBRVIsaUJBQVcsTUFBTSxLQUFLLFFBQVE7QUFDNUIsWUFBSSxDQUFDLEdBQUcsT0FBUTtBQUNoQixjQUFNLE1BQU8sR0FBRyxXQUFXLEtBQUssS0FBTTtBQUN0QyxjQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUc7QUFDeEIsY0FBTSxNQUFNLEtBQUssSUFBSSxHQUFHO0FBQ3hCLGNBQU0sS0FBSyxDQUFDO0FBQ1osY0FBTSxLQUFLO0FBRVgsY0FBTSxRQUFRLE1BQU07QUFDcEIsY0FBTSxRQUFRLE1BQU07QUFDcEIsY0FBTSxPQUFPLHNCQUFzQixHQUFHO0FBQ3RDLGNBQU0sT0FBTyxNQUFNO0FBQ25CLGNBQU0sT0FBTyxNQUFNO0FBRW5CLGNBQU0sU0FBUyxLQUFLLEtBQUssSUFBSSxHQUFHLFFBQVEsQ0FBQyxJQUFJO0FBQzdDLGNBQU0sUUFBUSxHQUFHLG1CQUFtQixPQUFPLE9BQU8sT0FBTyxLQUFLLElBQUksR0FBRyxRQUFRLENBQUM7QUFHOUUsVUFBRSxVQUFVLFVBQVUsS0FBSztBQUMzQixVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sUUFBUSxLQUFLLEdBQUcsUUFBUSxLQUFLLENBQUM7QUFDdkMsVUFBRSxPQUFPLE9BQU8sS0FBSyxRQUFRLE9BQU8sS0FBSyxNQUFNO0FBQy9DLFVBQUUsT0FBTyxPQUFPLEtBQUssUUFBUSxPQUFPLEtBQUssTUFBTTtBQUMvQyxVQUFFLE9BQU8sUUFBUSxLQUFLLEdBQUcsUUFBUSxLQUFLLENBQUM7QUFDdkMsVUFBRSxVQUFVO0FBQ1osVUFBRSxTQUFTO0FBR1gsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLEtBQU0sR0FBRyxRQUFRLE9BQU8sSUFBSSxRQUFRO0FBQzFDLGdCQUFNLEtBQUssc0JBQXNCLElBQUksR0FBRztBQUN4QyxnQkFBTSxTQUFTLEtBQUssSUFBSSxHQUFHLFFBQVEsSUFBSSxJQUFJLEdBQUcsS0FBSyxJQUFJO0FBQ3ZELFlBQUUsVUFBVSxXQUFXLElBQUksS0FBSyxJQUFJO0FBQ3BDLFlBQUUsV0FBVyxNQUFNLEtBQUssS0FBSyxRQUFRLE1BQU0sS0FBSyxLQUFLLFFBQVEsT0FBTyxJQUFJLElBQUksSUFBSTtBQUFBLFFBQ2xGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sS0FBSyxFQUFFLFdBQVcsRUFBRTtBQUMxQixjQUFNLEtBQUssRUFBRSxXQUFXLEVBQUU7QUFHMUIsVUFBRSxVQUFVLFNBQVUsRUFBRSxRQUFRLElBQUk7QUFDcEMsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDakIsVUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxRQUFRLElBQUksSUFBSSxLQUFLO0FBQ3ZDLFVBQUUsVUFBVTtBQUNaLFVBQUUsU0FBUztBQUdYLFVBQUUsVUFBVSxHQUFHLFNBQVUsRUFBRSxRQUFRLElBQUk7QUFDdkMsVUFBRSxVQUFVO0FBQ1osVUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxRQUFRLElBQUksSUFBSSxLQUFLO0FBQ3ZDLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUlPLHVCQUEwQztBQUMvQyxZQUFNLFNBQVMsa0JBQWtCLEtBQUssU0FBUyxXQUFXO0FBQzFELFlBQU0sa0JBQWtCLEtBQUssU0FBUyxXQUFXLE9BQU8sQ0FBQyxHQUFHLE1BQU0sSUFBSSxHQUFHLENBQUM7QUFDMUUsWUFBTSxnQkFBZ0IsS0FBSyxNQUFPLGtCQUFrQixtQkFBb0IsR0FBRztBQUMzRSxZQUFNLElBQUksS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLE1BQU07QUFFN0MsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLGFBQWEsS0FBSyxTQUFTO0FBQUEsUUFDM0IsV0FBVztBQUFBLFFBQ1gsWUFBWSxPQUFPO0FBQUEsUUFDbkIsT0FBTyxLQUFLLFNBQVM7QUFBQSxRQUNyQixhQUFhLEtBQUssU0FBUztBQUFBLFFBQzNCO0FBQUEsUUFDQSxXQUFXLEtBQUssTUFBTSxLQUFLLFNBQVM7QUFBQSxRQUNwQyxpQkFBaUIsS0FBSztBQUFBLFFBQ3RCLGlCQUFpQixLQUFLLE1BQU0sS0FBSyxXQUFXLEtBQUssU0FBUztBQUFBLFFBQzFELFlBQVksd0JBQXdCLENBQUM7QUFBQSxRQUNyQyxXQUFXLEtBQUs7QUFBQSxRQUNoQixvQkFBb0IsS0FBSyxtQkFBbUIsSUFBSSxLQUFLLGdCQUFnQixLQUFLLG1CQUFtQjtBQUFBLFFBQzdGLG1CQUFtQixLQUFLLFFBQVEsT0FBTyxDQUFDLE1BQU0sRUFBRSxVQUFVLEVBQUU7QUFBQSxRQUM1RCxjQUFjLEtBQUssUUFBUTtBQUFBLFFBQzNCLG9CQUFvQixLQUFLLFFBQVEsT0FBTyxDQUFDLE1BQU0sRUFBRSxZQUFZLEVBQUU7QUFBQSxRQUMvRCxVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sRUFBRSxHQUFHLEtBQUssS0FBSztBQUFBLFFBQ3JCLGVBQWU7QUFBQSxVQUNiLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLEtBQUs7QUFBQSxVQUNMLEtBQUssU0FBUyxTQUFTO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8saUJBQXVGO0FBQzVGLGFBQU87QUFBQSxRQUNMLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxFQUFFLElBQUk7QUFBQSxRQUNsQyxHQUFHLEtBQUssTUFBTSxLQUFLLFNBQVMsRUFBRSxJQUFJO0FBQUEsUUFDbEMsSUFBSSxLQUFLLE1BQU0sS0FBSyxVQUFVLEVBQUUsSUFBSTtBQUFBLFFBQ3BDLElBQUksS0FBSyxNQUFNLEtBQUssVUFBVSxFQUFFLElBQUk7QUFBQSxRQUNwQyxZQUFZLHdCQUF3QixLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTSxDQUFDO0FBQUEsTUFDMUU7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxJQUFJLEtBQUssYUFBYSxLQUFLLHFCQUFxQixDQUFDO0FBQUEsSUFDeEQ7QUFBQSxFQUNGOzs7QU14aUNBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzFiTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFdBQUssTUFBTSxZQUFZO0FBQUEsUUFDckIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsVUFBeUI7QUFDcEMsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsWUFBTSxLQUFLLElBQUksS0FBSztBQUFBLFFBQ2xCLEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxNQUNSLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsVUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxJQUFJLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JEO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FDTCxLQUNBLE1BQ007QUFDTixXQUFLLElBQUksUUFBUSxLQUFLLElBQUk7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsYUFBTyxLQUFLLElBQUksV0FBVztBQUFBLElBQzdCO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxFQUNGOzs7QUMvQ08sV0FBUywwQkFDZCxRQUNBLFFBQ007QUFDTixVQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sb0JBQW9CLEdBQUcsQ0FBQztBQUNwRCxVQUFNLE9BQU8sT0FBTyxlQUFlO0FBQ25DLFVBQU0sT0FBTyxPQUFPLGdCQUFnQjtBQUNwQyxXQUFPLFFBQVEsS0FBSyxNQUFNLE9BQU8sR0FBRztBQUNwQyxXQUFPLFNBQVMsS0FBSyxNQUFNLE9BQU8sR0FBRztBQUVyQyxVQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsUUFBSSxDQUFDLElBQUs7QUFDVixRQUFJLE1BQU0sS0FBSyxHQUFHO0FBRWxCLFVBQU0sSUFBSTtBQUNWLFVBQU0sSUFBSTtBQUdWLFVBQU0sWUFBWSxJQUFJLHFCQUFxQixHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3JELGNBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsY0FBVSxhQUFhLE1BQU0sU0FBUztBQUN0QyxjQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd2QixRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLGFBQVMsS0FBSyxJQUFJLEtBQUssR0FBRyxNQUFNLElBQUk7QUFDbEMsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksQ0FBQztBQUNoQixVQUFJLE9BQU8sSUFBSSxDQUFDO0FBQ2hCLFVBQUksT0FBTztBQUFBLElBQ2I7QUFDQSxhQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsTUFBTSxJQUFJO0FBQ2xDLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxHQUFHLEVBQUU7QUFDaEIsVUFBSSxPQUFPLEdBQUcsRUFBRTtBQUNoQixVQUFJLE9BQU87QUFBQSxJQUNiO0FBR0EsVUFBTSxXQUFXLElBQUk7QUFDckIsVUFBTSxrQkFBa0IsSUFBSTtBQUU1QixVQUFNLGdCQUFnQixLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTSxPQUFPLGNBQWMsRUFBRSxDQUFDO0FBQzVFLFVBQU0sb0JBQW9CLFlBQVksa0JBQWtCLFlBQVk7QUFDcEUsVUFBTSxlQUFlLElBQUk7QUFHekIsVUFBTSxZQUFZLElBQUkscUJBQXFCLEdBQUcsbUJBQW1CLEdBQUcsWUFBWTtBQUNoRixjQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLGNBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsY0FBVSxhQUFhLE1BQU0sU0FBUztBQUN0QyxjQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsR0FBRyxXQUFXLEdBQUcsR0FBRyxlQUFlLFFBQVE7QUFHeEQsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixhQUFTLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTztBQUNoQyxZQUFNLEtBQUssa0JBQWtCLEtBQUssUUFBUSxlQUFlLGtCQUFrQixNQUFNO0FBQ2pGLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUk7QUFDL0IsY0FBTSxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksUUFBUSxNQUFNLEdBQUcsSUFBSTtBQUNqRCxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsWUFDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxPQUFPO0FBQUEsSUFDYjtBQUdBLFVBQU0sV0FBVyxJQUFJLHFCQUFxQixHQUFHLGNBQWMsR0FBRyxDQUFDO0FBQy9ELGFBQVMsYUFBYSxHQUFHLFNBQVM7QUFDbEMsYUFBUyxhQUFhLEdBQUcsU0FBUztBQUNsQyxRQUFJLFlBQVk7QUFDaEIsUUFBSSxVQUFVO0FBQ2QsUUFBSSxPQUFPLEdBQUcsZUFBZSxDQUFDO0FBQzlCLGFBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUk7QUFDL0IsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSTtBQUM1RCxVQUFJLE9BQU8sR0FBRyxlQUFlLElBQUk7QUFBQSxJQUNuQztBQUNBLFFBQUksT0FBTyxHQUFHLENBQUM7QUFDZixRQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsUUFBSSxVQUFVO0FBQ2QsUUFBSSxLQUFLO0FBR1QsVUFBTSxTQUFTLENBQUMsSUFBSSxNQUFNLElBQUksTUFBTSxJQUFJLElBQUk7QUFDNUMsZUFBVyxNQUFNLFFBQVE7QUFFdkIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxLQUFLLEdBQUcsZUFBZSxDQUFDO0FBQ25DLFVBQUksT0FBTyxLQUFLLEdBQUcsZUFBZSxFQUFFO0FBQ3BDLFVBQUksT0FBTyxLQUFLLEdBQUcsZUFBZSxFQUFFO0FBQ3BDLFVBQUksT0FBTyxLQUFLLEdBQUcsZUFBZSxDQUFDO0FBQ25DLFVBQUksVUFBVTtBQUNkLFVBQUksS0FBSztBQUdULFlBQU0sUUFBUSxJQUFJLHFCQUFxQixJQUFJLGVBQWUsSUFBSSxJQUFJLGVBQWUsRUFBRTtBQUNuRixZQUFNLGFBQWEsR0FBRywwQkFBMEI7QUFDaEQsWUFBTSxhQUFhLEtBQUssMEJBQTBCO0FBQ2xELFlBQU0sYUFBYSxHQUFHLHVCQUF1QjtBQUM3QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssR0FBRyxlQUFlLEVBQUU7QUFDcEMsVUFBSSxpQkFBaUIsS0FBSyxJQUFJLGVBQWUsSUFBSSxLQUFLLEdBQUcsZUFBZSxFQUFFO0FBQzFFLFVBQUksT0FBTyxLQUFLLElBQUksZUFBZSxFQUFFO0FBQ3JDLFVBQUksaUJBQWlCLEtBQUssSUFBSSxlQUFlLElBQUksS0FBSyxHQUFHLGVBQWUsRUFBRTtBQUMxRSxVQUFJLFVBQVU7QUFDZCxVQUFJLEtBQUs7QUFBQSxJQUNYO0FBR0EsVUFBTSxnQkFBZ0IsSUFBSTtBQUMxQixVQUFNLGNBQWMsSUFBSTtBQUV4QixVQUFNLFVBQVUsSUFBSSxxQkFBcUIsR0FBRyxVQUFVLEdBQUcsZUFBZTtBQUN4RSxZQUFRLGFBQWEsR0FBRyxTQUFTO0FBQ2pDLFlBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsWUFBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxRQUFJLFlBQVk7QUFFaEIsUUFBSSxVQUFVO0FBQ2QsUUFBSSxPQUFPLEdBQUcsUUFBUTtBQUN0QixRQUFJLE9BQU8sR0FBRyxRQUFRO0FBQ3RCLFFBQUksT0FBTyxHQUFHLGVBQWU7QUFHN0IsYUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRztBQUM5QixZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksYUFBYTtBQUN2QyxVQUFJLElBQUksa0JBQWtCLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSTtBQUMvQyxVQUFJLE9BQU8sY0FBYyxLQUFLO0FBQzVCLGNBQU0sT0FBTyxLQUFLLElBQUssUUFBUSxjQUFjLFFBQVMsS0FBSyxLQUFLLElBQUk7QUFDcEUsY0FBTSxTQUFTLE9BQU87QUFDdEIsWUFBSSxtQkFBbUIsa0JBQWtCLHFCQUFxQjtBQUFBLE1BQ2hFO0FBQ0EsVUFBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLElBQ2pCO0FBQ0EsUUFBSSxVQUFVO0FBQ2QsUUFBSSxLQUFLO0FBR1QsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixVQUFNLFVBQVUsQ0FBQyxJQUFJLE1BQU0sSUFBSSxNQUFNLGdCQUFnQixJQUFJLGdCQUFnQixHQUFHLElBQUksTUFBTSxJQUFJLElBQUk7QUFDOUYsZUFBVyxNQUFNLFNBQVM7QUFDeEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksUUFBUTtBQUN2QixVQUFJLE9BQU8sS0FBSyxHQUFHLFdBQVcsRUFBRTtBQUNoQyxVQUFJLE9BQU8sS0FBSyxHQUFHLFdBQVcsRUFBRTtBQUNoQyxVQUFJLE9BQU87QUFBQSxJQUNiO0FBR0EsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFVBQVU7QUFDZCxhQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQzlCLFlBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxhQUFhO0FBQ3ZDLFVBQUksSUFBSSxrQkFBa0IsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJO0FBQy9DLFVBQUksT0FBTyxjQUFjLEtBQUs7QUFDNUIsY0FBTSxPQUFPLEtBQUssSUFBSyxRQUFRLGNBQWMsUUFBUyxLQUFLLEtBQUssSUFBSTtBQUNwRSxjQUFNLFNBQVMsT0FBTztBQUN0QixZQUFJLG1CQUFtQixrQkFBa0IscUJBQXFCO0FBQUEsTUFDaEU7QUFDQSxVQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsVUFDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLElBQ3RCO0FBQ0EsUUFBSSxPQUFPO0FBR1gsVUFBTSxXQUFXLElBQUkscUJBQXFCLGVBQWUsR0FBRyxlQUFlLG9CQUFvQixFQUFFO0FBQ2pHLGFBQVMsYUFBYSxHQUFHLHlCQUF5QjtBQUNsRCxhQUFTLGFBQWEsR0FBRywwQkFBMEI7QUFDbkQsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxnQkFBZ0IsR0FBRyxDQUFDO0FBQy9CLFFBQUksT0FBTyxnQkFBZ0IsR0FBRyxDQUFDO0FBQy9CLFFBQUksT0FBTyxnQkFBZ0IsSUFBSSxvQkFBb0IsRUFBRTtBQUNyRCxRQUFJLE9BQU8sZ0JBQWdCLElBQUksb0JBQW9CLEVBQUU7QUFDckQsUUFBSSxVQUFVO0FBQ2QsUUFBSSxLQUFLO0FBR1QsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixhQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMzQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksZUFBZSxHQUFHLElBQUksSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUNoRSxVQUFJLE9BQU87QUFBQSxJQUNiO0FBR0EsUUFBSSxPQUFPLFVBQVU7QUFDbkIsWUFBTSxRQUFRLElBQUkscUJBQXFCLGVBQWUsVUFBVSxlQUFlLENBQUM7QUFDaEYsWUFBTSxhQUFhLEdBQUcsMkJBQTJCO0FBQ2pELFlBQU0sYUFBYSxHQUFHLHlCQUF5QjtBQUMvQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLGdCQUFnQixHQUFHLFFBQVE7QUFDdEMsVUFBSSxPQUFPLGdCQUFnQixJQUFJLENBQUM7QUFDaEMsVUFBSSxPQUFPLGdCQUFnQixJQUFJLENBQUM7QUFDaEMsVUFBSSxPQUFPLGdCQUFnQixHQUFHLFFBQVE7QUFDdEMsVUFBSSxVQUFVO0FBQ2QsVUFBSSxLQUFLO0FBQUEsSUFDWDtBQUdBLFVBQU0sVUFBVSxJQUFJO0FBQ3BCLFVBQU0sU0FBUyxVQUFVLEtBQUs7QUFDOUIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxHQUFHLEdBQUcsUUFBUSxJQUFJLEVBQUU7QUFDakMsUUFBSSxjQUFjO0FBQ2xCLFFBQUksV0FBVyxHQUFHLEdBQUcsUUFBUSxJQUFJLEVBQUU7QUFFbkMsUUFBSSxPQUFPLFVBQVUsaUNBQWlDO0FBQ3RELFFBQUksWUFBWTtBQUNoQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLFFBQVEsSUFBSSxXQUFXLENBQUM7QUFDckMsUUFBSSxTQUFTLEdBQUcsT0FBTyxXQUFXLE1BQU0sSUFBSSxvQkFBb0IsQ0FBQztBQUNqRSxRQUFJLENBQUMsV0FBVyxLQUFLLElBQUksa0JBQWtCLGlCQUFpQixJQUFJLElBQUk7QUFDbEUsVUFBSSxTQUFTLFNBQVMsSUFBSSxrQkFBa0IsQ0FBQztBQUFBLElBQy9DO0FBQ0EsUUFBSSxTQUFTLEdBQUcsT0FBTyxZQUFZLE1BQU0sSUFBSSxlQUFlLENBQUM7QUFFN0QsVUFBTSxlQUFlLFVBQVUsSUFBSSxVQUFVO0FBQzdDLFVBQU0sWUFBWSxJQUFJLFNBQVM7QUFHL0IsUUFBSSxPQUFPLFVBQVUsd0NBQXdDO0FBQzdELFFBQUksWUFBWTtBQUNoQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLGdDQUFnQyxjQUFjLFdBQVcsSUFBSSxTQUFTO0FBR25GLFVBQU0sU0FBUyxPQUFPLGNBQWM7QUFDcEMsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTyxVQUFVLHdDQUF3QztBQUM3RCxRQUFJLFlBQVk7QUFDaEIsUUFBSTtBQUFBLE1BQ0YsU0FDSSxvQkFBb0IsT0FBTyxXQUFXLFFBQ3RDLHVCQUF1QixPQUFPLFdBQVc7QUFBQSxNQUM3QztBQUFBLE1BQ0EsS0FBSyxJQUFJLFdBQVcsR0FBRyxFQUFFO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBR0EsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTyxVQUFVLHdDQUF3QztBQUM3RCxVQUFNLGFBQWEsa0JBQWtCLGdCQUFnQjtBQUNyRCxRQUFJLFNBQVM7QUFDWCxVQUFJLFNBQVMsMkJBQTJCLE9BQU8sWUFBWSxRQUFRLGNBQWMsWUFBWSxHQUFHLFNBQVM7QUFDekcsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyw0QkFBeUIsY0FBYyxZQUFZLEdBQUcsU0FBUztBQUFBLElBQzlFLE9BQU87QUFDTCxVQUFJO0FBQUEsUUFDRiwyQkFBMkIsT0FBTyxZQUFZO0FBQUEsUUFDOUM7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBR0EsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTyxVQUFVLHdDQUF3QztBQUM3RCxRQUFJLFNBQVMsd0NBQXdDLGNBQWMsSUFBSSxJQUFJLFNBQVM7QUFBQSxFQUN0Rjs7O0FDbFJPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQSxJQUNBLGNBQThEO0FBQUEsSUFDOUQsa0JBQTRCLENBQUM7QUFBQSxJQUM3QixvQkFBb0I7QUFBQSxJQUNwQix1QkFBc0M7QUFBQSxJQUN0QyxxQkFBb0M7QUFBQSxJQUNwQyxlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUE7QUFBQSxJQUdmLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUUxQyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDakQsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ25ELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFFdEQsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUM3RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBRTVDLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGtCQUFrQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDNUQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUVoRCxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUE7QUFBQSxJQUd2RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUVyRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUVuRCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBRXJELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsV0FBVyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQy9DLGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUUzRCxZQUFZLE9BQXFCLE9BQW9CLGdCQUF5QjtBQUM1RSxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFFYixVQUFJLGdCQUFnQjtBQUNsQixhQUFLLFlBQVksVUFBVSxPQUFPLFFBQVE7QUFDMUMsYUFBSyxTQUFTLGNBQWM7QUFBQSxNQUM5QjtBQUdBLFVBQUksT0FBTyxhQUFhLG1CQUFtQixFQUFFLFNBQVM7QUFDcEQsYUFBSyxRQUFRLGNBQWM7QUFDM0IsYUFBSyxhQUFhLGNBQWM7QUFBQSxNQUNsQyxPQUFPO0FBQ0wsYUFBSyxhQUFhLGNBQWM7QUFBQSxNQUNsQztBQUVBLFdBQUssV0FBVztBQUNoQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxvQkFBb0I7QUFBQSxJQUMzQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sS0FBSyxVQUFVLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDMUMsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGFBQUssT0FBTyxVQUFVLE9BQU8sUUFBUTtBQUNyQyxhQUFLLE1BQU0sYUFBYSxLQUFLO0FBQUEsTUFDL0IsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLEtBQUssVUFBVSxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQzFDLGFBQUssWUFBWSxVQUFVLElBQUksUUFBUTtBQUN2QyxhQUFLLE9BQU8sVUFBVSxPQUFPLFFBQVE7QUFDckMsYUFBSyxNQUFNLGFBQWEsSUFBSTtBQUFBLE1BQzlCLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sUUFBUSxPQUFPLEtBQUssWUFBWSxLQUFLLEdBQUcsT0FBTyxLQUFLLGdCQUFnQixLQUFLLENBQUM7QUFBQSxNQUN2RixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sUUFBUSxPQUFPLEtBQUssWUFBWSxLQUFLLEdBQUcsT0FBTyxLQUFLLGdCQUFnQixLQUFLLENBQUM7QUFBQSxNQUN2RixDQUFDO0FBRUQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxNQUFNLFlBQVk7QUFBQSxNQUN6QixDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsYUFBSyxNQUFNLFVBQVU7QUFBQSxNQUN2QixDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxNQUFNLGVBQWU7QUFBQSxNQUM1QixDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxNQUFNLFdBQVc7QUFDdEIsYUFBSyxlQUFlO0FBQUEsTUFDdEIsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxNQUFNLEtBQUssT0FBTztBQUN2QixhQUFLLHNCQUFzQixLQUFLLGtCQUFrQjtBQUFBLE1BQ3BELENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUVELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLGFBQUssc0JBQXNCLEtBQUssb0JBQW9CO0FBQUEsTUFDdEQsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsY0FBTSxTQUFTLEtBQUs7QUFDcEIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssTUFBTSxtQkFBbUIsTUFBTTtBQUFBLE1BQ3RDLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEVBQUUsU0FBUyxRQUFRO0FBQ3JCLGVBQUssTUFBTSxXQUFXO0FBQ3RCLGVBQUssZUFBZTtBQUNwQjtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEtBQUssZ0JBQWdCLFFBQVE7QUFDL0IsY0FBSSxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsVUFBVTtBQUNuRSxjQUFFLGVBQWU7QUFDakIsZ0JBQUksS0FBSyxnQkFBZ0IsV0FBVztBQUNsQyxtQkFBSyxXQUFXLE1BQU07QUFBQSxZQUN4QixPQUFPO0FBQ0wsbUJBQUssV0FBVztBQUFBLFlBQ2xCO0FBQUEsVUFDRjtBQUNBO0FBQUEsUUFDRjtBQUVBLGNBQU0sT0FBTyxLQUFLLE1BQU0scUJBQXFCO0FBQzdDLFlBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsY0FBSSxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsU0FBUztBQUM1QyxjQUFFLGVBQWU7QUFDakIsaUJBQUssU0FBUyxNQUFNO0FBQUEsVUFDdEI7QUFDQTtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEtBQUssVUFBVSxRQUFRO0FBQ3pCLGNBQUksRUFBRSxTQUFTLGVBQWUsRUFBRSxTQUFTLFFBQVE7QUFDL0MsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLE1BQU0sUUFBUSxLQUFLLEtBQUssbUJBQW1CLEdBQUcsS0FBSyxLQUFLLFdBQVc7QUFBQSxVQUMxRSxXQUFXLEVBQUUsU0FBUyxnQkFBZ0IsRUFBRSxTQUFTLFFBQVE7QUFDdkQsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLE1BQU0sUUFBUSxLQUFLLEtBQUssbUJBQW1CLEdBQUcsS0FBSyxLQUFLLFdBQVc7QUFBQSxVQUMxRSxXQUFXLEVBQUUsU0FBUyxhQUFhLEVBQUUsU0FBUyxRQUFRO0FBQ3BELGNBQUUsZUFBZTtBQUNqQixpQkFBSyxNQUFNLFFBQVEsS0FBSyxLQUFLLGtCQUFrQixLQUFLLEtBQUssY0FBYyxFQUFFO0FBQUEsVUFDM0UsV0FBVyxFQUFFLFNBQVMsZUFBZSxFQUFFLFNBQVMsUUFBUTtBQUN0RCxjQUFFLGVBQWU7QUFDakIsaUJBQUssTUFBTSxRQUFRLEtBQUssS0FBSyxrQkFBa0IsS0FBSyxLQUFLLGNBQWMsRUFBRTtBQUFBLFVBQzNFLFdBQVcsRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDbkQsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLE1BQU0sWUFBWTtBQUFBLFVBQ3pCO0FBQUEsUUFDRixXQUFXLEtBQUssVUFBVSxVQUFVO0FBQ2xDLGNBQUksRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDNUMsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLE1BQU0sVUFBVTtBQUFBLFVBQ3ZCLFdBQVcsRUFBRSxTQUFTLFVBQVUsRUFBRSxTQUFTLGFBQWE7QUFDdEQsaUJBQUssTUFBTSxlQUFlO0FBQUEsVUFDNUI7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFdBQUssTUFBTSxJQUFJLEdBQUcsYUFBYSxDQUFDLFNBQTRCO0FBQzFELGFBQUssZ0JBQWdCLElBQUk7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxNQUFNLElBQUksR0FBRyxZQUFZLENBQUMsWUFBb0I7QUFDakQsWUFBSSxLQUFLLGdCQUFnQixRQUFRO0FBQy9CLGVBQUssYUFBYSxPQUFPO0FBQUEsUUFDM0IsT0FBTztBQUNMLGVBQUssZ0JBQWdCLEtBQUssT0FBTztBQUFBLFFBQ25DO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLElBQUksR0FBRyxnQkFBZ0IsQ0FBQyxLQUFrQixRQUFpQixnQkFBK0I7QUFDbkcsYUFBSyxpQkFBaUIsS0FBSyxRQUFRLFdBQVc7QUFBQSxNQUNoRCxDQUFDO0FBRUQsV0FBSyxNQUFNLElBQUksR0FBRyxtQkFBbUIsQ0FBQyxTQUFtQjtBQUN2RCxhQUFLLHlCQUF5QixJQUFJO0FBQUEsTUFDcEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGdCQUFnQixNQUErQjtBQUNyRCxXQUFLLFNBQVMsY0FBYyxHQUFHLEtBQUssV0FBVyxNQUFNLEtBQUssU0FBUztBQUNuRSxXQUFLLFVBQVUsY0FBYyxHQUFHLEtBQUssYUFBYTtBQUNsRCxXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssV0FBVztBQUM5QyxXQUFLLFVBQVUsY0FBYyxHQUFHLEtBQUssU0FBUztBQUM5QyxXQUFLLFdBQVcsTUFBTSxRQUFRLEdBQUcsS0FBSyxTQUFTO0FBQy9DLFdBQUssV0FBVyxjQUFjLEdBQUcsS0FBSyxpQkFBaUI7QUFFdkQsVUFBSSxLQUFLLGFBQWEsSUFBSTtBQUN4QixhQUFLLFVBQVUsWUFBWTtBQUFBLE1BQzdCLFdBQVcsS0FBSyxhQUFhLElBQUk7QUFDL0IsYUFBSyxVQUFVLFlBQVk7QUFBQSxNQUM3QixPQUFPO0FBQ0wsYUFBSyxVQUFVLFlBQVk7QUFBQSxNQUM3QjtBQUVBLFVBQUksS0FBSyxVQUFVLFlBQVksS0FBSyxpQkFBaUI7QUFDbkQsYUFBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDN0MsT0FBTztBQUNMLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzFDO0FBR0EsVUFBSSxLQUFLLFVBQVUsUUFBUTtBQUN6QixhQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFDdkMsYUFBSyxXQUFXLFVBQVUsSUFBSSxRQUFRO0FBRXRDLGFBQUssWUFBWSxRQUFRLE9BQU8sS0FBSyxLQUFLLGdCQUFnQjtBQUMxRCxhQUFLLGdCQUFnQixRQUFRLE9BQU8sS0FBSyxLQUFLLFdBQVc7QUFDekQsYUFBSyxTQUFTLGNBQWMsR0FBRyxLQUFLLEtBQUssZ0JBQWdCO0FBQ3pELGFBQUssYUFBYSxjQUFjLEdBQUcsS0FBSyxLQUFLLFdBQVc7QUFFeEQsYUFBSyxTQUFTLGNBQWMsS0FBSztBQUNqQyxhQUFLLFNBQVMsWUFDWixLQUFLLGtCQUFrQixTQUNuQixjQUNBLEtBQUssa0JBQWtCLGFBQ3ZCLGFBQ0E7QUFBQSxNQUNSLE9BQU87QUFDTCxhQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsYUFBSyxXQUFXLFVBQVUsT0FBTyxRQUFRO0FBRXpDLGFBQUssT0FBTyxjQUFjLEdBQUcsS0FBSyxVQUFVO0FBQzVDLGFBQUssT0FBTyxjQUFjLEtBQUssY0FBYyxPQUFPLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFDN0UsYUFBSyxXQUFXLGNBQWMsR0FBRyxLQUFLLGlCQUFpQixNQUFNLEtBQUssWUFBWTtBQUM5RSxhQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssUUFBUTtBQUMzQyxhQUFLLGFBQWEsV0FBVyxLQUFLLHFCQUFxQjtBQUFBLE1BQ3pEO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxTQUF1QjtBQUMxQyxZQUFNLE1BQU0sV0FBVyxPQUFPO0FBQzlCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsV0FBSyxjQUFjO0FBQ25CLFdBQUssTUFBTSxVQUFVLElBQUk7QUFFekIsV0FBSyxPQUFPLGNBQWMsSUFBSTtBQUM5QixXQUFLLFNBQVMsY0FBYyxJQUFJO0FBQ2hDLFdBQUssUUFBUSxjQUFjLElBQUk7QUFDL0IsV0FBSyxRQUFRLGNBQWMsSUFBSTtBQUMvQixXQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUN6QztBQUFBLElBRVEsc0JBQXNCLGVBQW9DO0FBQ2hFLFdBQUssY0FBYztBQUNuQixXQUFLLE1BQU0sVUFBVSxJQUFJO0FBRXpCLFlBQU0sVUFBVSxLQUFLLE1BQU0sV0FBVztBQUN0QyxZQUFNLGFBQWEsUUFBUSxPQUFPLENBQUMsTUFBTSxFQUFFLFVBQVU7QUFFckQsV0FBSyxPQUFPLFlBQVk7QUFDeEIsVUFBSSxXQUFXLFdBQVcsR0FBRztBQUMzQixhQUFLLFFBQVEsY0FBYztBQUMzQixhQUFLLE9BQU8sY0FDVjtBQUNGLGFBQUssUUFBUSxVQUFVLE9BQU8sUUFBUTtBQUN0Qyw4QkFBc0IsTUFBTTtBQUMxQixvQ0FBMEIsS0FBSyxVQUFVO0FBQUEsWUFDdkMsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sVUFBVTtBQUFBLFlBQ1YsYUFBYTtBQUFBLFlBQ2IsY0FBYztBQUFBLFlBQ2QsVUFBVTtBQUFBLFlBQ1YsWUFBWTtBQUFBLFlBQ1osY0FBYztBQUFBLFlBQ2QsYUFBYTtBQUFBLFVBQ2YsQ0FBQztBQUFBLFFBQ0gsQ0FBQztBQUNEO0FBQUEsTUFDRjtBQUVBLFlBQU0sU0FDSixXQUFXLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxhQUFhLEtBQUssV0FBVyxXQUFXLFNBQVMsQ0FBQztBQUNwRixXQUFLLHFCQUFxQixPQUFPO0FBRWpDLGlCQUFXLE1BQU0sWUFBWTtBQUMzQixjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxZQUFZLFVBQVUsR0FBRyxPQUFPLE9BQU8sS0FBSyxXQUFXLEVBQUU7QUFDN0QsWUFBSSxjQUFjLEdBQUcsR0FBRyxJQUFJLEtBQUssR0FBRyxXQUFXO0FBQy9DLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGVBQUssc0JBQXNCLEdBQUcsRUFBRTtBQUFBLFFBQ2xDLENBQUM7QUFDRCxhQUFLLE9BQU8sWUFBWSxHQUFHO0FBQUEsTUFDN0I7QUFFQSxXQUFLLFFBQVEsY0FBYyxHQUFHLE9BQU8sSUFBSSx5QkFBb0IsT0FBTyxXQUFXO0FBQy9FLFlBQU0sWUFBWSxPQUFPLGVBQ3JCLHNFQUNBLE9BQU8sV0FDUCwrRkFDQTtBQUNKLFdBQUssT0FBTyxjQUFjLEdBQUcsT0FBTyxXQUFXLEdBQUcsU0FBUztBQUUzRCxXQUFLLFFBQVEsVUFBVSxPQUFPLFFBQVE7QUFDdEMsNEJBQXNCLE1BQU07QUFDMUIsa0NBQTBCLEtBQUssVUFBVSxNQUFNO0FBQUEsTUFDakQsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxNQUFNLFVBQVUsSUFBSTtBQUN6QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM5QztBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sU0FBUyxLQUFLLE1BQU0sWUFBWTtBQUN0QyxZQUFNLE9BQU8sS0FBSyxNQUFNLGVBQWU7QUFDdkMsV0FBSyxRQUFRLGNBQWMsT0FBTyxJQUFJO0FBQ3RDLFdBQUssWUFBWSxZQUFZO0FBRTdCLGlCQUFXLE9BQU8sY0FBYztBQUM5QixjQUFNLE1BQU0sT0FBTyxJQUFJLEdBQUc7QUFDMUIsY0FBTSxRQUFRLE9BQU87QUFDckIsY0FBTSxPQUFPLFFBQVEsSUFBSSxJQUFJLE1BQU0sR0FBRztBQUN0QyxjQUFNLFlBQVksQ0FBQyxTQUFTLFFBQVE7QUFFcEMsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixhQUFLLFlBQVk7QUFBQTtBQUFBLDJDQUVvQixHQUFHLGVBQVUsSUFBSSxZQUFZLEdBQUcsQ0FBQztBQUFBLGdCQUM1RCxJQUFJLElBQUk7QUFBQSxlQUNULElBQUksSUFBSTtBQUFBO0FBQUE7QUFHakIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksWUFBWSxRQUFRLHlCQUF5QixZQUFZLDJCQUEyQjtBQUN4RixZQUFJLFdBQVcsU0FBUyxDQUFDO0FBQ3pCLFlBQUksY0FBYyxRQUFRLGNBQWMsWUFBWSxJQUFJO0FBQ3hELFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxjQUFJLEtBQUssTUFBTSxnQkFBZ0IsSUFBSSxHQUFHLEdBQUc7QUFDdkMsaUJBQUssbUJBQW1CO0FBQUEsVUFDMUI7QUFBQSxRQUNGLENBQUM7QUFDRCxhQUFLLFlBQVksR0FBRztBQUNwQixhQUFLLFlBQVksWUFBWSxJQUFJO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsS0FBa0IsUUFBaUIsYUFBa0M7QUFDNUYsV0FBSyxjQUFjO0FBQ25CLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssdUJBQXVCO0FBQzVCLFdBQUssTUFBTSxVQUFVLElBQUk7QUFFekIsVUFBSSxRQUFRO0FBQ1YsYUFBSyxPQUFPLGNBQWM7QUFDMUIsYUFBSyxPQUFPLFlBQVk7QUFDeEIsYUFBSyxTQUFTLGNBQWMsVUFBVSxJQUFJLFdBQVc7QUFDckQsYUFBSyxRQUFRLGNBQ1g7QUFDRixhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUN0QyxPQUFPO0FBQ0wsYUFBSyxPQUFPLGNBQWM7QUFDMUIsYUFBSyxPQUFPLFlBQVk7QUFDeEIsYUFBSyxTQUFTLGNBQWMsVUFBVSxJQUFJLFdBQVc7QUFDckQsYUFBSyxRQUFRLGNBQ1gsY0FDSSxrSkFDQTtBQUNOLGFBQUssV0FBVyxjQUFjLElBQUksZUFBZSxLQUFLLG1CQUFtQjtBQUN6RSxZQUFJLGFBQWE7QUFDZixlQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFBQSxRQUN6QyxPQUFPO0FBQ0wsZUFBSyxTQUFTLFVBQVUsSUFBSSxRQUFRO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBRUEsV0FBSyxXQUFXLGNBQWMsSUFBSSxJQUFJLGFBQWE7QUFDbkQsV0FBSyxPQUFPLGNBQWMsR0FBRyxJQUFJLGFBQWE7QUFDOUMsV0FBSyxXQUFXLGNBQWMsT0FBTyxJQUFJLFlBQVk7QUFDckQsV0FBSyxVQUFVLGNBQWMsT0FBTyxJQUFJLGFBQWE7QUFFckQsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDN0M7QUFBQSxJQUVRLHlCQUF5QixNQUFzQjtBQUNyRCxXQUFLLGNBQWM7QUFDbkIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxNQUFNLFVBQVUsSUFBSTtBQUV6QixXQUFLLE9BQU8sY0FBYztBQUMxQixXQUFLLE9BQU8sWUFBWTtBQUN4QixXQUFLLFNBQVMsY0FBYztBQUM1QixXQUFLLFFBQVEsY0FDWCwwRUFBMEUsS0FBSyxvQkFBb0IsTUFBTSw4QkFBOEIsS0FBSyxnQkFBZ0IsTUFBTSxzREFBc0QsS0FBSyxLQUFLO0FBQ3BPLFdBQUssV0FBVyxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBQy9DLFdBQUssT0FBTyxjQUFjO0FBQzFCLFdBQUssV0FBVyxjQUFjLEdBQUcsS0FBSyxvQkFBb0IsTUFBTTtBQUNoRSxXQUFLLFVBQVUsY0FBYyxPQUFPLEtBQUssZ0JBQWdCLE1BQU07QUFDL0QsV0FBSyxTQUFTLFVBQVUsT0FBTyxRQUFRO0FBQ3ZDLFdBQUssV0FBVyxjQUFjO0FBQzlCLFdBQUssV0FBVyxVQUFVLE1BQU07QUFDOUIsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssTUFBTSxhQUFhLEtBQUs7QUFBQSxNQUMvQjtBQUVBLFdBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzdDO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsV0FBSyxRQUFRLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxjQUFjO0FBRW5CLFVBQUksS0FBSyxnQkFBZ0IsU0FBUyxHQUFHO0FBQ25DLGNBQU0sU0FBUyxLQUFLLGdCQUFnQixNQUFNO0FBQzFDLGFBQUssYUFBYSxNQUFNO0FBQ3hCO0FBQUEsTUFDRjtBQUVBLFdBQUssTUFBTSxVQUFVLEtBQUs7QUFBQSxJQUM1QjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssUUFBUSxjQUFjLEtBQUssTUFBTSxRQUFRLElBQUksWUFBWTtBQUFBLElBQ2hFO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsWUFBTSxPQUFPLE1BQU07QUFDakIsY0FBTSxPQUFPLFVBQVUsY0FBYyxVQUFVLFlBQVksSUFBSSxDQUFDO0FBQ2hFLGNBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsWUFBSSxPQUFPLEtBQUssZ0JBQWdCLFFBQVE7QUFDdEMsZ0JBQU0sT0FBTyxLQUFLLE1BQU0scUJBQXFCO0FBQzdDLGdCQUFNLE1BQU0sSUFBSSxLQUFLLENBQUMsS0FBSztBQUMzQixnQkFBTSxNQUFNLElBQUksS0FBSyxDQUFDLEtBQUs7QUFDM0IsZ0JBQU0sT0FBTyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsT0FBTztBQUM1QyxnQkFBTSxPQUFPLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxPQUFPO0FBRTVDLGNBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxVQUFVLFFBQVE7QUFDdEQsZ0JBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUNoRCxtQkFBSyxNQUFNO0FBQUEsZ0JBQ1QsS0FBSyxLQUFLLG1CQUFtQixNQUFNO0FBQUEsZ0JBQ25DLEtBQUssS0FBSyxjQUFjLE1BQU07QUFBQSxjQUNoQztBQUFBLFlBQ0Y7QUFDQSxnQkFBSSxRQUFRLENBQUMsS0FBSyxjQUFjO0FBQzlCLG1CQUFLLE1BQU0sWUFBWTtBQUFBLFlBQ3pCO0FBQUEsVUFDRixXQUFXLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxVQUFVO0FBQy9ELGdCQUFJLFFBQVEsQ0FBQyxLQUFLLGNBQWM7QUFDOUIsbUJBQUssTUFBTSxVQUFVO0FBQUEsWUFDdkI7QUFDQSxnQkFBSSxRQUFRLENBQUMsS0FBSyxjQUFjO0FBQzlCLG1CQUFLLE1BQU0sZUFBZTtBQUFBLFlBQzVCO0FBQUEsVUFDRjtBQUVBLGVBQUssZUFBZTtBQUNwQixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUNBLGFBQUssZUFBZSxzQkFBc0IsSUFBSTtBQUFBLE1BQ2hEO0FBQ0EsV0FBSyxlQUFlLHNCQUFzQixJQUFJO0FBQUEsSUFDaEQ7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLDJCQUFxQixLQUFLLFlBQVk7QUFBQSxJQUN4QztBQUFBLEVBQ0Y7OztBVnBpQkEsaUJBQWUsT0FBc0I7QUFFbkMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxZQUFZO0FBQzlCLFNBQUssTUFBTSxRQUFRO0FBRW5CLFVBQU0sRUFBRSxNQUFNLGVBQWUsSUFBSSxNQUFNLGdCQUFnQjtBQUV2RCxVQUFNLGVBQWUsSUFBSSxhQUFhO0FBQ3RDLGlCQUFhLFVBQVUsT0FBTyxJQUFJO0FBRWxDLFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxZQUFZO0FBQUEsSUFDdEIsQ0FBQztBQUdELFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUNqQix1QkFBYSxVQUFVLElBQUk7QUFBQSxRQUM3QixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsdUJBQWEsVUFBVSxLQUFLO0FBQUEsUUFDOUIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLE1BQU0sSUFBSSxjQUFjLGNBQWMsT0FBTyxjQUFjO0FBR2pFLHdCQUFvQixNQUFNLGFBQWEsZ0JBQWdCLENBQUM7QUFHeEQsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sT0FBTyxhQUFhLHFCQUFxQjtBQUMvQyxlQUFPO0FBQUEsVUFDTCxRQUFRLEtBQUs7QUFBQSxVQUNiLE9BQU8sS0FBSztBQUFBLFVBQ1osT0FBTyxLQUFLO0FBQUEsVUFDWixPQUFPLEtBQUssYUFBYSxNQUFNLElBQUk7QUFBQSxVQUNuQyxhQUFhLEtBQUs7QUFBQSxVQUNsQixXQUFXLEtBQUs7QUFBQSxVQUNoQixlQUFlLEtBQUs7QUFBQSxVQUNwQixjQUFjLEtBQUs7QUFBQSxVQUNuQixlQUFlLEtBQUs7QUFBQSxVQUNwQixRQUFRLGFBQWEsZUFBZTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5Qix1QkFBYSxlQUFlLElBQUk7QUFBQSxRQUNsQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixxQkFBYSxVQUFVLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhLFVBQVUsS0FBSztBQUFBLE1BQzlCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsaUJBQVMsZUFBZSxjQUFjLEdBQUcsVUFBVSxJQUFJLFFBQVE7QUFDL0QsaUJBQVMsZUFBZSxTQUFTLEdBQUcsVUFBVSxPQUFPLFFBQVE7QUFDN0QscUJBQWEsYUFBYSxLQUFLO0FBQUEsTUFDakM7QUFBQSxNQUNBLGNBQWM7QUFDWixxQkFBYSxZQUFZO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFlBQVk7QUFDVixlQUFPLGFBQWEsVUFBVTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxRQUFRLFVBQWtCLGFBQXFCO0FBQzdDLHFCQUFhLFFBQVEsVUFBVSxXQUFXO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBR2QsV0FBTyxpQkFBaUIsZ0JBQWdCLE1BQU07QUFDNUMsVUFBSSxRQUFRO0FBQUEsSUFDZCxDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
