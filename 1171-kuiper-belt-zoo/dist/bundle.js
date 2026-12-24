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

  // ../tmp/pf-build-phaser-shim-StLzuq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-StLzuq/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/CosmosScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/specimens.ts
  var TIERS = [
    {
      tier: 1,
      title: "Tier 1: The 2006 Planet Debate",
      shortName: "Tier 1: 2006 Debate",
      description: "Discovering Eris forced astronomers to write the 3 official IAU planet rules."
    },
    {
      tier: 2,
      title: "Tier 2: The Kuiper Belt Zoo",
      shortName: "Tier 2: Kuiper Zoo",
      description: "Meet fast-spinning ringed Haumea, frosty Makemake, rocky Ceres, and giant moon Charon."
    },
    {
      tier: 3,
      title: "Tier 3: The Detached Frontier",
      shortName: "Tier 3: Deep Frontier",
      description: "Explore icy comets and chart Sedna\u2019s bizarre 11,400-year detached orbit."
    }
  ];
  var CONCEPTS = {
    iau_rules: {
      id: "iau_rules",
      term: "The 3 IAU Planet Rules (2006)",
      kicker: "Astronomy Concept Unlocked",
      summary: "In 2006, the International Astronomical Union defined a full Planet with 3 simple tests: (1) it orbits the Sun directly, (2) its gravity pulls it into a round shape, and (3) it has cleared its orbital neighborhood of rival debris.",
      analogy: "Think of a Planet like a snowplow that cleared its whole lane\u2014while a Dwarf Planet is a round car sharing a busy highway!"
    },
    cleared_neighborhood: {
      id: "cleared_neighborhood",
      term: "Cleared Its Orbital Neighborhood",
      kicker: "IAU Criterion #3",
      summary: "A full planet is so massive that its gravity sweeps up, flings away, or captures almost every other big object along its path around the Sun.",
      analogy: "Neptune weighs thousands of times more than all nearby Kuiper Belt objects combined, so its lane is clear. Pluto shares its lane with thousands of icy cousins."
    },
    hydrostatic_equilibrium: {
      id: "hydrostatic_equilibrium",
      term: "Hydrostatic Equilibrium (Roundness)",
      kicker: "IAU Criterion #2",
      summary: "When a space body has enough mass, its own gravity pulls equally from every direction toward the center\u2014crushing jagged rock and ice into a smooth sphere (or spinning oval).",
      analogy: "Small asteroids like Vesta are like rigid pebbles that stay lumpy; bigger worlds like Ceres or Pluto act like soft clay squeezed into a ball."
    },
    jacobi_ellipsoid: {
      id: "jacobi_ellipsoid",
      term: "Jacobi Ellipsoid & Dwarf Planet Ring",
      kicker: "Haumea Spin Discovery",
      summary: "Haumea completes a full spin in just 3.9 hours\u2014faster than any other large Solar System body! That rapid spin stretches it into an egg-shaped Jacobi ellipsoid and helped form a crisp icy ring around it.",
      analogy: "Spin a ball of pizza dough fast enough and its equator bulges outward\u2014Haumea is doing that with solid rock and water ice!"
    },
    detached_orbit: {
      id: "detached_orbit",
      term: "Detached Elliptical Orbit",
      kicker: "Sedna Frontier Discovery",
      summary: "Sedna follows a wildly stretched 11,400-year orbit from 76 AU out to 937 AU. Even at its closest point, it stays far beyond Neptune\u2014so Neptune\u2019s gravity can never tug it.",
      analogy: "If Neptune\u2019s orbit were a dinner plate, Sedna\u2019s path would loop all the way across the dining room and back!"
    }
  };
  var SPECIMENS = [
    {
      id: "pluto",
      code: "KBO-134340",
      name: "Pluto",
      spriteKey: "pluto",
      tier: 1,
      region: "Kuiper Belt \u2022 39.5 AU",
      distanceAu: "39.5 AU",
      diameterKm: "2,377 km",
      orbitPeriod: "248 yrs",
      shapeLabel: "Round Sphere",
      laneLabel: "Crowded Kuiper Belt",
      clue: "Orbits the Sun directly and is pulled round by gravity, with a bright nitrogen-ice heart\u2014but shares the Kuiper Belt with thousands of icy neighbors.",
      funFact: "Pluto\u2019s famous heart-shaped glacier, Tombaugh Regio, is made of slowly convecting frozen nitrogen!",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 100,
      hasDebrisLane: true,
      accentColor: 16498468,
      accentHex: "#fbbf24"
    },
    {
      id: "neptune",
      code: "SOL-08",
      name: "Neptune",
      spriteKey: "neptune",
      tier: 1,
      region: "Outer System \u2022 30.1 AU",
      distanceAu: "30.1 AU",
      diameterKm: "49,244 km",
      orbitPeriod: "165 yrs",
      shapeLabel: "Round Ice Giant",
      laneLabel: "Cleared Orbit Lane",
      clue: "Orbits the Sun directly, is massively round, and its huge gravity completely dominates and clears its orbital path.",
      funFact: "Neptune\u2019s gravity shepherds the inner edge of the Kuiper Belt and locks Pluto into a 2:3 orbital resonance.",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: true },
      classification: "planet",
      stampLabel: "PLANET VERIFIED",
      rewardRep: 100,
      hasDebrisLane: false,
      accentColor: 3718648,
      accentHex: "#38bdf8",
      conceptTrigger: "cleared_neighborhood"
    },
    {
      id: "eris",
      code: "SDO-136199",
      name: "Eris",
      spriteKey: "eris",
      tier: 1,
      region: "Scattered Disc \u2022 67.8 AU",
      distanceAu: "67.8 AU",
      diameterKm: "2,326 km",
      orbitPeriod: "559 yrs",
      shapeLabel: "Round Ice World",
      laneLabel: "Crowded Scattered Disc",
      clue: "Pluto\u2019s near-twin in size and even more massive! Discovering Eris in 2005 sparked the 2006 IAU planet definition. Shares its icy zone with other scattered bodies.",
      funFact: "Eris is so cold (\u2212243\xB0C) that its thin atmosphere freezes directly onto the ground as reflective white frost.",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 120,
      hasDebrisLane: true,
      accentColor: 6809849,
      accentHex: "#67e8f9"
    },
    {
      id: "vesta",
      code: "AST-00004",
      name: "4 Vesta",
      spriteKey: "vesta",
      tier: 1,
      region: "Asteroid Belt \u2022 2.36 AU",
      distanceAu: "2.36 AU",
      diameterKm: "525 km",
      orbitPeriod: "3.6 yrs",
      shapeLabel: "Lumpy & Irregular",
      laneLabel: "Crowded Asteroid Belt",
      clue: "Orbits the Sun inside the Asteroid Belt, but lacks enough gravity to crush its jagged rocky ridges and giant impact basin into a round sphere.",
      funFact: "Vesta\u2019s south-pole crater Rheasilvia is nearly 500 km wide\u2014almost as wide as Vesta itself!",
      criteria: { orbitsSun: true, isRound: false, clearedOrbit: false },
      classification: "small_body",
      stampLabel: "SMALL BODY VERIFIED",
      rewardRep: 110,
      hasDebrisLane: true,
      accentColor: 10980346,
      accentHex: "#a78bfa",
      conceptTrigger: "hydrostatic_equilibrium"
    },
    {
      id: "ceres",
      code: "AST-00001",
      name: "Ceres",
      spriteKey: "ceres",
      tier: 2,
      region: "Asteroid Belt \u2022 2.77 AU",
      distanceAu: "2.77 AU",
      diameterKm: "939 km",
      orbitPeriod: "4.6 yrs",
      shapeLabel: "Round Sphere",
      laneLabel: "Crowded Asteroid Belt",
      clue: "The largest object in the Asteroid Belt\u2014massive enough for gravity to pull it round, yet it still shares the belt with millions of rocky asteroids.",
      funFact: "The bright white spots in Ceres\u2019s Occator Crater are salty mineral deposits left behind by ancient icy brines.",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 120,
      hasDebrisLane: true,
      accentColor: 9741240,
      accentHex: "#94a3b8"
    },
    {
      id: "haumea",
      code: "KBO-136108",
      name: "Haumea",
      spriteKey: "haumea",
      tier: 2,
      region: "Kuiper Belt \u2022 43.2 AU",
      distanceAu: "43.2 AU",
      diameterKm: "~1,560 km",
      orbitPeriod: "284 yrs",
      shapeLabel: "Spinning Ellipsoid",
      laneLabel: "Crowded Kuiper Belt",
      clue: "Orbits the Sun in the Kuiper Belt. Its 3.9-hour spin stretches its round equilibrium shape into an egg-like ellipsoid surrounded by a faint ring!",
      funFact: "Haumea is the first known Kuiper Belt object discovered to have its own planetary ring\u2014plus two icy moons, Hi\u02BBiaka and Namaka!",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 150,
      hasDebrisLane: true,
      accentColor: 3718648,
      accentHex: "#38bdf8",
      conceptTrigger: "jacobi_ellipsoid",
      miniLab: "haumea_spin"
    },
    {
      id: "makemake",
      code: "KBO-136472",
      name: "Makemake",
      spriteKey: "makemake",
      tier: 2,
      region: "Kuiper Belt \u2022 45.8 AU",
      distanceAu: "45.8 AU",
      diameterKm: "1,430 km",
      orbitPeriod: "306 yrs",
      shapeLabel: "Round Ice World",
      laneLabel: "Crowded Kuiper Belt",
      clue: "Orbits the Sun directly as a bright, round copper-frosted world in the classical Kuiper Belt alongside thousands of icy neighbors.",
      funFact: "Makemake is the second-brightest object in the Kuiper Belt after Pluto and was named after the creation deity of Rapa Nui.",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 130,
      hasDebrisLane: true,
      accentColor: 16347926,
      accentHex: "#f97316"
    },
    {
      id: "charon",
      code: "PLU-I",
      name: "Charon",
      spriteKey: "charon",
      tier: 2,
      region: "Pluto System \u2022 39.5 AU",
      distanceAu: "39.5 AU",
      diameterKm: "1,212 km",
      orbitPeriod: "6.4 days (Pluto)",
      shapeLabel: "Round Sphere",
      laneLabel: "Orbits Pluto",
      clue: "Large and round enough for hydrostatic equilibrium\u2014but watch Criterion #1! Charon orbits Pluto (their shared center of mass), not the Sun directly.",
      funFact: "Charon\u2019s dark red north pole (\u201CMordor Macula\u201D) is stained by methane gas escaping from Pluto\u2019s atmosphere!",
      criteria: { orbitsSun: false, isRound: true, clearedOrbit: false },
      classification: "moon",
      stampLabel: "MOON VERIFIED",
      rewardRep: 140,
      hasDebrisLane: false,
      orbitsHostBody: "Pluto",
      accentColor: 3462041,
      accentHex: "#34d399"
    },
    {
      id: "halley",
      code: "1P/HALLEY",
      name: "Comet Halley",
      spriteKey: "halley",
      tier: 3,
      region: "Outer\u2013Inner Orbit",
      distanceAu: "0.6\u201335 AU",
      diameterKm: "15 \xD7 8 km",
      orbitPeriod: "76 yrs",
      shapeLabel: "Peanut-Shaped Core",
      laneLabel: "Crosses Planetary Lanes",
      clue: "Orbits the Sun on a long elliptical loop, but its tiny 15-km icy nucleus has far too little gravity to become round or clear any orbital lane.",
      funFact: "Halley\u2019s nucleus is darker than coal\u2014it only looks bright near the Sun when sunlight vaporizes its ice into a glowing coma and tail.",
      criteria: { orbitsSun: true, isRound: false, clearedOrbit: false },
      classification: "small_body",
      stampLabel: "SMALL BODY VERIFIED",
      rewardRep: 130,
      hasDebrisLane: true,
      accentColor: 12616956,
      accentHex: "#c084fc"
    },
    {
      id: "sedna",
      code: "DET-90377",
      name: "Sedna",
      spriteKey: "sedna",
      tier: 3,
      region: "Detached Disc \u2022 76\u2013937 AU",
      distanceAu: "76\u2013937 AU",
      diameterKm: "~1,000 km",
      orbitPeriod: "11,400 yrs",
      shapeLabel: "Round Crimson World",
      laneLabel: "Detached Outer Frontier",
      clue: "Orbits the Sun on a mind-bending 11,400-year detached ellipse! Massive enough to be round, but far too small to clear the vast outer frontier.",
      funFact: "Sedna is one of the reddest objects in the Solar System and won\u2019t reach its closest point to the Sun again until the year 2076.",
      criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
      classification: "dwarf_planet",
      stampLabel: "DWARF PLANET VERIFIED",
      rewardRep: 200,
      hasDebrisLane: true,
      accentColor: 16478597,
      accentHex: "#fb7185",
      conceptTrigger: "detached_orbit",
      miniLab: "sedna_orbit"
    }
  ];
  var GLOSSARY_LIST = Object.values(CONCEPTS);
  function getClassificationTitle(c) {
    switch (c) {
      case "planet":
        return "Planet";
      case "dwarf_planet":
        return "Dwarf Planet";
      case "small_body":
        return "Small Solar System Body";
      case "moon":
        return "Moon";
    }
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
  var TRACKS = {
    bgm: "assets/audio/bgm_cosmos.mp3",
    toggle: "assets/audio/sfx_toggle.wav",
    scan: "assets/audio/sfx_scan.wav",
    stamp_ok: "assets/audio/sfx_stamp_ok.wav",
    confetti: "assets/audio/sfx_confetti.wav",
    error: "assets/audio/sfx_error.wav",
    spin: "assets/audio/sfx_spin.wav",
    waypoint: "assets/audio/sfx_waypoint.wav",
    tierup: "assets/audio/sfx_tierup.wav",
    popup: "assets/audio/sfx_popup.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "kuiper_zoo_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
    }
    playSfx(key, rate = 1) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { rate, jitter: 0.03 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/scenes/CosmosScene.ts
  var CosmosScene = class extends import_phaser.default.Scene {
    bus;
    mode = "title";
    simTime = 0;
    // Background & starfield
    bgImage;
    stars = [];
    // Title mode live solar system
    titleGroup;
    titleOrbitGfx;
    titlePlanets = [];
    // Scanner mode objects
    scannerGroup;
    scannerGfx;
    specimenSprite;
    hostMiniSprite;
    activeSpecimen = null;
    debrisDots = [];
    scanSlideOffset = 0;
    shakeTimer = 0;
    // Stamp overlay (in-canvas glowing scientific stamp)
    stampContainer;
    stampBg;
    stampText;
    stampTimer = 0;
    // Haumea Spin Lab objects
    haumeaGroup;
    haumeaRingBack;
    haumeaRingFront;
    haumeaSprite;
    haumeaMoonsGfx;
    haumeaLabel;
    haumeaProgress = 0;
    // 0 -> 1 (24.0h -> 3.9h)
    haumeaAngle = 0;
    haumeaCompleted = false;
    dragSpinActive = false;
    lastPointerX = 0;
    // Sedna Orbit Mapper objects
    sednaGroup;
    sednaGfx;
    sednaSprite;
    sednaSunLabel;
    sednaAphelionLabel;
    sednaWaypoints = [];
    sednaNextIdx = 0;
    sednaCompleted = false;
    sednaOrbitAngle = 0;
    sednaEllipse = { cx: 0, cy: 0, rx: 180, ry: 80, focusX: 0, focusY: 0 };
    // Cosmic confetti
    confetti = [];
    // Stage geometry cache
    stageX = 400;
    stageY = 360;
    stageRadius = 150;
    constructor() {
      super({ key: "CosmosScene" });
    }
    init(data) {
      this.bus = data?.bus ?? new eventemitter3_default();
      this.mode = "title";
      this.simTime = 0;
      this.stars = [];
      this.titlePlanets = [];
      this.debrisDots = [];
      this.confetti = [];
      this.activeSpecimen = null;
      this.haumeaProgress = 0;
      this.haumeaCompleted = false;
      this.sednaWaypoints = [];
      this.sednaNextIdx = 0;
      this.sednaCompleted = false;
      this.stampTimer = 0;
      this.shakeTimer = 0;
    }
    preload() {
      this.load.image("cosmos_bg", "assets/backgrounds/cosmos_bg.png");
      for (const sp of SPECIMENS) {
        this.load.image(sp.spriteKey, `assets/sprites/${sp.spriteKey}.png`);
      }
    }
    create() {
      this.createProceduralTextures();
      this.bgImage = this.add.image(0, 0, "cosmos_bg").setOrigin(0.5, 0.5).setDepth(0);
      const rng = this.makeRng(1171);
      for (let i = 0; i < 65; i++) {
        const sx = rng() * this.scale.width;
        const sy = rng() * this.scale.height;
        const r = 0.8 + rng() * 1.8;
        const colors = [16777215, 12248829, 16707722, 12891645];
        const col = colors[Math.floor(rng() * colors.length)];
        const star = this.add.circle(sx, sy, r, col, 0.5).setDepth(1);
        this.stars.push({
          obj: star,
          baseAlpha: 0.28 + rng() * 0.55,
          phase: rng() * Math.PI * 2,
          speed: 0.9 + rng() * 2.1
        });
      }
      this.titleGroup = this.add.container(0, 0).setDepth(3);
      this.titleOrbitGfx = this.add.graphics();
      this.titleGroup.add(this.titleOrbitGfx);
      const orbitSpecs = [
        { key: "neptune", rx: 115, ry: 72, offsetX: 0, speed: 0.32, scale: 0.12, angle: 0.8 },
        { key: "pluto", rx: 165, ry: 105, offsetX: 18, speed: 0.22, scale: 0.1, angle: 2.3 },
        { key: "haumea", rx: 210, ry: 132, offsetX: -12, speed: 0.18, scale: 0.095, angle: 4.1 },
        { key: "makemake", rx: 255, ry: 160, offsetX: 10, speed: 0.15, scale: 0.095, angle: 5.2 },
        { key: "eris", rx: 310, ry: 190, offsetX: -28, speed: 0.11, scale: 0.105, angle: 1.5 },
        { key: "sedna", rx: 390, ry: 195, offsetX: 130, speed: 0.075, scale: 0.1, angle: 0.25 }
      ];
      for (const o of orbitSpecs) {
        const sprite = this.add.image(0, 0, o.key).setOrigin(0.5, 0.5).setScale(o.scale);
        this.titleGroup.add(sprite);
        this.titlePlanets.push({
          sprite,
          rx: o.rx,
          ry: o.ry,
          offsetX: o.offsetX,
          speed: o.speed,
          angle: o.angle
        });
      }
      this.scannerGroup = this.add.container(0, 0).setDepth(5).setVisible(false);
      this.scannerGfx = this.add.graphics();
      this.hostMiniSprite = this.add.image(0, 0, "pluto").setOrigin(0.5, 0.5).setVisible(false).setAlpha(0.85);
      this.specimenSprite = this.add.image(0, 0, "pluto").setOrigin(0.5, 0.5);
      this.scannerGroup.add([this.scannerGfx, this.hostMiniSprite, this.specimenSprite]);
      this.stampContainer = this.add.container(0, 0).setDepth(15).setVisible(false);
      this.stampBg = this.add.graphics();
      this.stampText = this.add.text(0, 0, "DWARF PLANET VERIFIED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fde68a",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.stampContainer.add([this.stampBg, this.stampText]);
      this.haumeaGroup = this.add.container(0, 0).setDepth(6).setVisible(false);
      this.haumeaRingBack = this.add.graphics();
      this.haumeaSprite = this.add.image(0, 0, "haumea").setOrigin(0.5, 0.5);
      this.haumeaRingFront = this.add.graphics();
      this.haumeaMoonsGfx = this.add.graphics();
      this.haumeaLabel = this.add.text(0, 0, "DRAG OR TAP TO SPIN HAUMEA", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#67e8f9",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.haumeaGroup.add([this.haumeaRingBack, this.haumeaSprite, this.haumeaRingFront, this.haumeaMoonsGfx, this.haumeaLabel]);
      this.sednaGroup = this.add.container(0, 0).setDepth(6).setVisible(false);
      this.sednaGfx = this.add.graphics();
      this.sednaSprite = this.add.image(0, 0, "sedna").setOrigin(0.5, 0.5).setScale(0.11);
      this.sednaSunLabel = this.add.text(0, 0, "SUN & KUIPER BELT\n(30\u201350 AU)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#7dd3fc",
        align: "center"
      }).setOrigin(0.5, 0);
      this.sednaAphelionLabel = this.add.text(0, 0, "SEDNA APHELION\n937 AU \u2022 11,400 YRS", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#fda4af",
        align: "center"
      }).setOrigin(0.5, 0);
      this.sednaGroup.add([this.sednaGfx, this.sednaSprite, this.sednaSunLabel, this.sednaAphelionLabel]);
      this.input.on("pointerdown", this.handlePointerDown, this);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointerdown", this.handlePointerDown, this);
        this.input.off("pointermove", this.handlePointerMove, this);
        this.input.off("pointerup", this.handlePointerUp, this);
      });
      this.bus.emit("scene:ready");
    }
    createProceduralTextures() {
      if (!this.textures.exists("confetti_spark")) {
        const c = this.textures.createCanvas("confetti_spark", 16, 16);
        if (c) {
          const ctx = c.getContext();
          ctx.clearRect(0, 0, 16, 16);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(8, 1);
          ctx.lineTo(10.5, 5.5);
          ctx.lineTo(15, 8);
          ctx.lineTo(10.5, 10.5);
          ctx.lineTo(8, 15);
          ctx.lineTo(5.5, 10.5);
          ctx.lineTo(1, 8);
          ctx.lineTo(5.5, 5.5);
          ctx.closePath();
          ctx.fill();
          c.refresh();
        }
      }
    }
    makeRng(seed) {
      let s = seed >>> 0;
      return () => {
        s = s * 1664525 + 1013904223 >>> 0;
        return s / 4294967296;
      };
    }
    layout(w, h) {
      if (!this.bgImage) return;
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isPortrait = h >= w || w < 680;
      if (this.mode === "title") {
        this.stageX = w * 0.5;
        this.stageY = h * 0.5;
        this.stageRadius = Math.min(w, h) * 0.26;
      } else if (isPortrait) {
        this.stageX = w * 0.5;
        this.stageY = Math.max(175, h * 0.28);
        this.stageRadius = Math.min(w * 0.27, h * 0.14);
      } else {
        const panelW = w <= 820 ? Math.min(330, w * 0.48) : Math.min(405, w * 0.44);
        const availW = Math.max(240, w - panelW - 24);
        this.stageX = availW * 0.5 + 12;
        this.stageY = h * 0.53;
        this.stageRadius = Math.min(availW * 0.36, h * 0.31);
      }
      this.titleGroup.setPosition(w * 0.5, h * 0.5);
      this.scannerGroup.setPosition(this.stageX, this.stageY);
      this.stampContainer.setPosition(this.stageX, this.stageY);
      this.haumeaGroup.setPosition(this.stageX, this.stageY);
      this.sednaGroup.setPosition(this.stageX, this.stageY);
      const spriteScale = Math.max(0.28, Math.min(0.66, this.stageRadius * 1.48 / 320));
      this.specimenSprite.setScale(spriteScale);
      this.hostMiniSprite.setScale(spriteScale * 0.46);
      this.recomputeSednaGeometry(isPortrait);
      if (this.haumeaLabel) {
        this.haumeaLabel.setPosition(0, -this.stageRadius * 1.18);
      }
      if (this.sednaSunLabel && this.sednaAphelionLabel) {
        this.sednaSunLabel.setPosition(this.sednaEllipse.focusX, this.sednaEllipse.ry + 18);
        this.sednaAphelionLabel.setPosition(this.sednaEllipse.cx + this.sednaEllipse.rx * 0.55, this.sednaEllipse.ry + 18);
      }
    }
    recomputeSednaGeometry(isPortrait) {
      const rx = isPortrait ? Math.min(this.scale.width * 0.38, 165) : Math.min(this.stageRadius * 1.45, 240);
      const ry = rx * 0.44;
      const cx = rx * 0.14;
      const cy = 0;
      const focusX = cx - rx * 0.78;
      const focusY = cy;
      this.sednaEllipse = { cx, cy, rx, ry, focusX, focusY };
      if (this.sednaWaypoints.length === 0) {
        const angles = [Math.PI * 0.92, Math.PI * 0.58, Math.PI * 0.24, -Math.PI * 0.14, -Math.PI * 0.52, -Math.PI * 0.86];
        this.sednaWaypoints = angles.map((angle) => ({
          angle,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          hit: false
        }));
      } else {
        for (const wp of this.sednaWaypoints) {
          wp.x = cx + Math.cos(wp.angle) * rx;
          wp.y = cy + Math.sin(wp.angle) * ry;
        }
      }
    }
    // ===== PUBLIC API CALLED BY HUD CONTROLLER =====
    setMode(mode) {
      this.mode = mode;
      this.titleGroup.setVisible(mode === "title");
      this.scannerGroup.setVisible(mode === "scanner");
      this.haumeaGroup.setVisible(mode === "haumea_spin");
      this.sednaGroup.setVisible(mode === "sedna_orbit");
      if (mode !== "scanner") {
        this.stampContainer.setVisible(false);
      }
      this.layout(this.scale.width, this.scale.height);
    }
    showSpecimen(specimen) {
      this.activeSpecimen = specimen;
      this.setMode("scanner");
      this.specimenSprite.setTexture(specimen.spriteKey);
      this.specimenSprite.setRotation(0);
      const baseScale = Math.max(0.28, Math.min(0.66, this.stageRadius * 1.48 / 320));
      if (specimen.id === "haumea") {
        this.specimenSprite.setScale(baseScale * 1.38, baseScale * 0.8);
      } else {
        this.specimenSprite.setScale(baseScale, baseScale);
      }
      this.hostMiniSprite.setVisible(Boolean(specimen.orbitsHostBody));
      this.scanSlideOffset = -180;
      this.stampContainer.setVisible(false);
      this.stampTimer = 0;
      this.debrisDots = [];
      if (specimen.hasDebrisLane) {
        const rng = this.makeRng(specimen.id.length * 97 + 13);
        for (let i = 0; i < 16; i++) {
          this.debrisDots.push({
            angle: i / 16 * Math.PI * 2 + rng() * 0.35,
            speed: 0.28 + rng() * 0.35,
            radiusOffset: (rng() - 0.5) * 26,
            size: 2.2 + rng() * 3.2,
            color: i % 3 === 0 ? 9741240 : 6809849
          });
        }
      }
      sound.playSfx("scan");
    }
    triggerVerifiedStamp(label, colorHex, colorInt) {
      this.stampText.setText(label);
      this.stampText.setColor(colorHex);
      const padX = 24;
      const padY = 14;
      const w = Math.max(220, this.stampText.width + padX * 2);
      const h = this.stampText.height + padY * 2;
      this.stampBg.clear();
      this.stampBg.fillStyle(396314, 0.9);
      this.stampBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.stampBg.lineStyle(3, colorInt, 1);
      this.stampBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.stampBg.lineStyle(1, 16777215, 0.35);
      this.stampBg.strokeRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7);
      this.stampContainer.setPosition(this.stageX, this.stageY).setVisible(true).setAlpha(1).setAngle(-8).setScale(1.65);
      this.stampTimer = 1.45;
      this.spawnCosmicConfetti(this.stageX, this.stageY, 46);
      sound.playSfx("stamp_ok");
      sound.playSfx("confetti");
    }
    triggerWrongFeedback() {
      this.shakeTimer = 0.35;
      sound.playSfx("error");
    }
    // ===== HAUMEA SPIN LAB =====
    startHaumeaLab() {
      this.haumeaProgress = 0;
      this.haumeaAngle = 0;
      this.haumeaCompleted = false;
      this.setMode("haumea_spin");
      this.emitHaumeaStatus();
    }
    boostHaumeaSpin(delta = 0.16) {
      if (this.mode !== "haumea_spin" || this.haumeaCompleted) return;
      this.haumeaProgress = Math.min(1, this.haumeaProgress + delta);
      sound.playSfx("spin", 0.85 + this.haumeaProgress * 0.65);
      if (this.haumeaProgress >= 1 && !this.haumeaCompleted) {
        this.haumeaCompleted = true;
        this.spawnCosmicConfetti(this.stageX, this.stageY, 52);
        sound.playSfx("stamp_ok");
        sound.playSfx("confetti");
      }
      this.emitHaumeaStatus();
    }
    emitHaumeaStatus() {
      const hours = 24 - this.haumeaProgress * 20.1;
      this.bus.emit("lab:haumea", {
        progress: this.haumeaProgress,
        hours: Number(hours.toFixed(1)),
        completed: this.haumeaCompleted
      });
    }
    // ===== SEDNA ORBIT MAPPER =====
    startSednaLab() {
      this.sednaWaypoints = [];
      this.sednaNextIdx = 0;
      this.sednaCompleted = false;
      this.sednaOrbitAngle = Math.PI * 0.92;
      this.setMode("sedna_orbit");
      this.emitSednaStatus();
    }
    plotNextSednaWaypoint() {
      if (this.mode !== "sedna_orbit" || this.sednaCompleted) return;
      if (this.sednaNextIdx < this.sednaWaypoints.length) {
        this.sednaWaypoints[this.sednaNextIdx].hit = true;
        const wp = this.sednaWaypoints[this.sednaNextIdx];
        this.sednaOrbitAngle = wp.angle;
        this.sednaNextIdx++;
        sound.playSfx("waypoint", 0.85 + this.sednaNextIdx / this.sednaWaypoints.length * 0.5);
        if (this.sednaNextIdx >= this.sednaWaypoints.length) {
          this.sednaCompleted = true;
          this.spawnCosmicConfetti(this.stageX + this.sednaEllipse.cx, this.stageY, 52);
          sound.playSfx("stamp_ok");
          sound.playSfx("confetti");
        }
        this.emitSednaStatus();
      }
    }
    emitSednaStatus() {
      this.bus.emit("lab:sedna", {
        plotted: this.sednaNextIdx,
        total: this.sednaWaypoints.length,
        completed: this.sednaCompleted
      });
    }
    getActiveLab() {
      if (this.mode === "haumea_spin") return "haumea_spin";
      if (this.mode === "sedna_orbit") return "sedna_orbit";
      return null;
    }
    // ===== POINTER INTERACTION FOR CANVAS LABS =====
    handlePointerDown(pointer) {
      if (this.mode === "haumea_spin" && !this.haumeaCompleted) {
        const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, this.stageX, this.stageY);
        if (dist < this.stageRadius * 1.45) {
          this.dragSpinActive = true;
          this.lastPointerX = pointer.x;
          this.boostHaumeaSpin(0.11);
        }
      } else if (this.mode === "sedna_orbit" && !this.sednaCompleted) {
        this.tryHitSednaWaypoint(pointer.x, pointer.y);
      }
    }
    handlePointerMove(pointer) {
      if (this.mode === "haumea_spin" && this.dragSpinActive && !this.haumeaCompleted) {
        const dx = Math.abs(pointer.x - this.lastPointerX);
        if (dx > 12) {
          this.lastPointerX = pointer.x;
          this.boostHaumeaSpin(Math.min(0.09, dx * 22e-4));
        }
      } else if (this.mode === "sedna_orbit" && pointer.isDown && !this.sednaCompleted) {
        this.tryHitSednaWaypoint(pointer.x, pointer.y);
      }
    }
    handlePointerUp() {
      this.dragSpinActive = false;
    }
    tryHitSednaWaypoint(px, py) {
      if (this.sednaNextIdx >= this.sednaWaypoints.length) return;
      const wp = this.sednaWaypoints[this.sednaNextIdx];
      const wx = this.stageX + wp.x;
      const wy = this.stageY + wp.y;
      const dist = import_phaser.default.Math.Distance.Between(px, py, wx, wy);
      if (dist < 46) {
        this.plotNextSednaWaypoint();
      }
    }
    // ===== COSMIC CONFETTI =====
    spawnCosmicConfetti(x, y, count) {
      const palette = [5104383, 16498468, 3462041, 10980346, 16478597, 16777215];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 110 + Math.random() * 240;
        const img = this.add.image(x, y, "confetti_spark").setDepth(20).setTint(palette[i % palette.length]).setScale(0.55 + Math.random() * 0.85);
        this.confetti.push({
          gfx: img,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          rotSpeed: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65
        });
      }
    }
    // ===== SIMULATION UPDATE =====
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const s of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(this.simTime * s.speed + s.phase);
        s.obj.setAlpha(s.baseAlpha * tw);
      }
      if (this.mode === "title") {
        this.updateTitleOrbits(dt);
      }
      if (this.mode === "scanner") {
        this.updateScannerStage(dt);
      }
      if (this.mode === "haumea_spin") {
        this.updateHaumeaLab(dt);
      }
      if (this.mode === "sedna_orbit") {
        this.updateSednaLab(dt);
      }
      if (this.stampTimer > 0) {
        this.stampTimer = Math.max(0, this.stampTimer - dt);
        const curScale = this.stampContainer.scaleX;
        this.stampContainer.setScale(import_phaser.default.Math.Linear(curScale, 1, Math.min(1, dt * 14)));
        if (this.stampTimer < 0.25) {
          this.stampContainer.setAlpha(this.stampTimer / 0.25);
        }
        if (this.stampTimer === 0) {
          this.stampContainer.setVisible(false);
        }
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.life += dt;
        p.vx *= 1 - dt * 1.4;
        p.vy += 240 * dt;
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.rotation += p.rotSpeed * dt;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        p.gfx.setAlpha(alpha);
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.confetti.splice(i, 1);
        }
      }
    }
    updateTitleOrbits(dt) {
      const scaleFactor = Math.min(this.scale.width / 1e3, this.scale.height / 640);
      const g = this.titleOrbitGfx;
      g.clear();
      g.fillStyle(16707722, 0.16);
      g.fillCircle(0, 0, 26 * scaleFactor);
      g.fillStyle(16498468, 0.85);
      g.fillCircle(0, 0, 11 * scaleFactor);
      for (const p of this.titlePlanets) {
        p.angle += p.speed * dt;
        const rx = p.rx * scaleFactor;
        const ry = p.ry * scaleFactor;
        const ox = p.offsetX * scaleFactor;
        g.lineStyle(1.2, p.sprite.texture.key === "sedna" ? 16478597 : 5104383, 0.26);
        g.strokeEllipse(ox, 0, rx * 2, ry * 2);
        const x = ox + Math.cos(p.angle) * rx;
        const y = Math.sin(p.angle) * ry;
        p.sprite.setPosition(x, y);
      }
    }
    updateScannerStage(dt) {
      if (Math.abs(this.scanSlideOffset) > 0.5) {
        this.scanSlideOffset = import_phaser.default.Math.Linear(this.scanSlideOffset, 0, Math.min(1, dt * 10));
      } else {
        this.scanSlideOffset = 0;
      }
      let shakeX = 0;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        shakeX = Math.sin(this.shakeTimer * 52) * 9 * (this.shakeTimer / 0.35);
      }
      this.specimenSprite.setPosition(this.scanSlideOffset + shakeX, Math.sin(this.simTime * 1.8) * 4);
      this.specimenSprite.rotation += dt * 0.08;
      const g = this.scannerGfx;
      g.clear();
      const r = this.stageRadius;
      const accent = this.shakeTimer > 0 ? 16478597 : this.activeSpecimen?.accentColor ?? 5104383;
      g.lineStyle(1.5, accent, 0.35);
      g.strokeCircle(0, 0, r * 1.12);
      const arcStart = this.simTime * 0.55;
      g.lineStyle(2.5, accent, 0.72);
      g.beginPath();
      g.arc(0, 0, r * 1, arcStart, arcStart + 1.1);
      g.strokePath();
      g.beginPath();
      g.arc(0, 0, r * 1, arcStart + Math.PI, arcStart + Math.PI + 1.1);
      g.strokePath();
      g.lineStyle(1.2, 9741240, 0.25);
      g.strokeEllipse(0, 0, r * 2.55, r * 1.05);
      if (this.activeSpecimen?.hasDebrisLane) {
        for (const d of this.debrisDots) {
          d.angle += d.speed * dt;
          const dx = Math.cos(d.angle) * (r * 1.24 + d.radiusOffset);
          const dy = Math.sin(d.angle) * (r * 0.52 + d.radiusOffset * 0.38);
          g.fillStyle(d.color, 0.72);
          g.fillCircle(dx, dy, d.size);
        }
      } else if (this.activeSpecimen?.orbitsHostBody) {
        const bx = -r * 0.95;
        const by = -r * 0.42;
        this.hostMiniSprite.setPosition(bx, by);
        g.lineStyle(1.5, 3462041, 0.55);
        g.lineBetween(bx, by, this.specimenSprite.x, this.specimenSprite.y);
        g.strokeCircle(bx, by, r * 1.06);
      } else if (this.activeSpecimen?.criteria.clearedOrbit) {
        g.lineStyle(2, 3718648, 0.55);
        g.strokeEllipse(0, 0, r * 2.55, r * 1.05);
      }
    }
    updateHaumeaLab(dt) {
      const p = this.haumeaProgress;
      if (!this.haumeaCompleted && !this.dragSpinActive && p > 0) {
        this.haumeaProgress = Math.max(0, this.haumeaProgress - dt * 0.045);
        this.emitHaumeaStatus();
      }
      const spinRate = 0.6 + p * 8.5;
      this.haumeaAngle += spinRate * dt;
      const baseScale = Math.max(0.32, Math.min(0.68, this.stageRadius * 1.45 / 320));
      const stretchX = 1 + p * 0.58;
      const squashY = 1 - p * 0.27;
      this.haumeaSprite.setScale(baseScale * stretchX, baseScale * squashY);
      this.haumeaSprite.setRotation(Math.sin(this.haumeaAngle * 0.25) * 0.08);
      this.haumeaSprite.setFlipX(Math.cos(this.haumeaAngle) < 0);
      this.haumeaRingBack.clear();
      this.haumeaRingFront.clear();
      this.haumeaMoonsGfx.clear();
      const ringAlpha = import_phaser.default.Math.Clamp((p - 0.45) / 0.55, 0, 0.92);
      const rx = this.stageRadius * (1.28 + p * 0.24);
      const ry = this.stageRadius * 0.34;
      if (ringAlpha > 0.02) {
        this.haumeaRingBack.lineStyle(5, 6809849, ringAlpha * 0.55);
        this.haumeaRingBack.beginPath();
        this.haumeaRingBack.arc(0, 0, rx, Math.PI, Math.PI * 2, false);
        this.haumeaRingBack.strokePath();
        this.haumeaRingBack.setScale(1, ry / rx);
        this.haumeaRingFront.lineStyle(5, 12248829, ringAlpha * 0.88);
        this.haumeaRingFront.beginPath();
        this.haumeaRingFront.arc(0, 0, rx, 0, Math.PI, false);
        this.haumeaRingFront.strokePath();
        this.haumeaRingFront.setScale(1, ry / rx);
        const m1a = this.simTime * 1.4;
        const m2a = this.simTime * 2.3 + 2.1;
        this.haumeaMoonsGfx.fillStyle(14742270, ringAlpha);
        this.haumeaMoonsGfx.fillCircle(Math.cos(m1a) * rx * 1.18, Math.sin(m1a) * ry * 1.25, 5);
        this.haumeaMoonsGfx.fillStyle(16707722, ringAlpha * 0.9);
        this.haumeaMoonsGfx.fillCircle(Math.cos(m2a) * rx * 0.92, Math.sin(m2a) * ry * 0.92, 3.5);
      }
      this.haumeaMoonsGfx.lineStyle(1.5, 16498468, 0.35 + p * 0.4);
      this.haumeaMoonsGfx.strokeCircle(0, 0, this.stageRadius * 1.05);
      this.haumeaLabel.setText(
        this.haumeaCompleted ? "3.9h JACOBI ELLIPSOID \u2022 RING & MOONS REVEALED" : p > 0.5 ? "RING EMERGING \u2014 KEEP SPINNING!" : "DRAG OR TAP TO SPIN HAUMEA"
      );
      this.haumeaLabel.setColor(this.haumeaCompleted ? "#34d399" : "#67e8f9");
    }
    updateSednaLab(dt) {
      const { cx, cy, rx, ry, focusX, focusY } = this.sednaEllipse;
      const g = this.sednaGfx;
      g.clear();
      g.fillStyle(16707722, 0.22);
      g.fillCircle(focusX, focusY, 18);
      g.fillStyle(16498468, 1);
      g.fillCircle(focusX, focusY, 7);
      const nepR = Math.max(20, rx * 0.14);
      const kbR = Math.max(30, rx * 0.21);
      g.lineStyle(1.6, 3718648, 0.7);
      g.strokeCircle(focusX, focusY, nepR);
      g.lineStyle(5, 5104383, 0.18);
      g.strokeCircle(focusX, focusY, kbR);
      g.lineStyle(1.5, 16478597, 0.25);
      g.strokeEllipse(cx, cy, rx * 2, ry * 2);
      const hitCount = this.sednaNextIdx;
      if (hitCount > 1) {
        g.lineStyle(3.2, 16478597, 0.92);
        g.beginPath();
        for (let i = 0; i < hitCount; i++) {
          const wp = this.sednaWaypoints[i];
          if (i === 0) g.moveTo(wp.x, wp.y);
          else g.lineTo(wp.x, wp.y);
        }
        if (this.sednaCompleted) {
          g.closePath();
        }
        g.strokePath();
      }
      if (this.sednaCompleted) {
        g.lineStyle(3, 3462041, 0.85);
        g.strokeEllipse(cx, cy, rx * 2, ry * 2);
        this.sednaOrbitAngle -= dt * 0.85;
      }
      for (let i = 0; i < this.sednaWaypoints.length; i++) {
        const wp = this.sednaWaypoints[i];
        const isNext = i === this.sednaNextIdx && !this.sednaCompleted;
        if (wp.hit) {
          g.fillStyle(3462041, 0.95);
          g.fillCircle(wp.x, wp.y, 7);
        } else if (isNext) {
          const pulse = 13 + Math.sin(this.simTime * 6) * 4;
          g.lineStyle(2.5, 16498468, 0.9);
          g.strokeCircle(wp.x, wp.y, pulse);
          g.fillStyle(16498468, 1);
          g.fillCircle(wp.x, wp.y, 8);
        } else {
          g.lineStyle(1.5, 9741240, 0.55);
          g.strokeCircle(wp.x, wp.y, 8);
        }
      }
      const sx = cx + Math.cos(this.sednaOrbitAngle) * rx;
      const sy = cy + Math.sin(this.sednaOrbitAngle) * ry;
      this.sednaSprite.setPosition(sx, sy);
    }
  };

  // src/storage.ts
  var SAVE_KEY = "kuiper_zoo_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    reputation: 0,
    catalogedIds: [],
    seenConcepts: [],
    completedLabs: [],
    tutorialDone: false,
    currentIndex: 0,
    correctFirstTry: 0,
    totalAttempts: 0
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    return {
      ...DEFAULT_SAVE,
      ...raw,
      reputation: Number.isFinite(raw.reputation) ? Math.max(0, raw.reputation) : 0,
      currentIndex: Number.isFinite(raw.currentIndex) ? Math.max(0, raw.currentIndex) : 0,
      correctFirstTry: Number.isFinite(raw.correctFirstTry) ? Math.max(0, raw.correctFirstTry) : 0,
      totalAttempts: Number.isFinite(raw.totalAttempts) ? Math.max(0, raw.totalAttempts) : 0,
      catalogedIds: Array.isArray(raw.catalogedIds) ? raw.catalogedIds : [],
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
      completedLabs: Array.isArray(raw.completedLabs) ? raw.completedLabs : [],
      tutorialDone: Boolean(raw.tutorialDone)
    };
  }
  async function persistProgress(data) {
    await saveState(SAVE_KEY, data);
    const prevBest = await loadState(HIGH_SCORE_KEY, 0);
    if (data.reputation > prevBest) {
      await saveState(HIGH_SCORE_KEY, data.reputation);
    }
  }
  async function clearProgress() {
    await deleteState(SAVE_KEY);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    bus;
    save;
    screen = "title";
    answers = { orbitsSun: null, isRound: null, clearedOrbit: null };
    attemptedCurrent = false;
    activeLab = null;
    isAdvancing = false;
    feedbackTimer = null;
    labPopupTimer = null;
    tutorialStep = 0;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    btnContinue = document.getElementById("btn-continue-game");
    uiRoot = document.getElementById("ui-root");
    hudTierName = document.getElementById("hud-tier-name");
    hudProgress = document.getElementById("hud-progress");
    hudTierFill = document.getElementById("hud-tier-fill");
    hudRep = document.getElementById("hud-rep");
    btnFieldGuide = document.getElementById("btn-field-guide");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    conveyorStrip = document.getElementById("conveyor-strip");
    stageFeedback = document.getElementById("stage-feedback");
    tutorialBanner = document.getElementById("tutorial-banner");
    sorterPanel = document.getElementById("sorter-panel");
    minilabPanel = document.getElementById("minilab-panel");
    spCode = document.getElementById("sp-code");
    spName = document.getElementById("sp-name");
    spRegion = document.getElementById("sp-region");
    spDiameter = document.getElementById("sp-diameter");
    spOrbit = document.getElementById("sp-orbit");
    spShape = document.getElementById("sp-shape");
    spLane = document.getElementById("sp-lane");
    spClue = document.getElementById("sp-clue");
    labBadge = document.getElementById("lab-badge");
    labTitle = document.getElementById("lab-title");
    labDesc = document.getElementById("lab-desc");
    labMeterLabel = document.getElementById("lab-meter-label");
    labMeterVal = document.getElementById("lab-meter-val");
    labProgressFill = document.getElementById("lab-progress-fill");
    btnLabAction = document.getElementById("btn-lab-action");
    btnLabContinue = document.getElementById("btn-lab-continue");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    constructor(scene, bus, initialSave) {
      this.scene = scene;
      this.bus = bus;
      this.save = initialSave;
      this.bindEvents();
      this.updateMuteLabel();
      if (this.save.catalogedIds.length > 0 && this.save.catalogedIds.length < SPECIMENS.length) {
        this.btnContinue.classList.remove("hidden");
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.startNewOrResume(false);
      });
      this.btnContinue.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.startNewOrResume(true);
      });
      this.btnFieldGuide.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playSfx("popup");
        this.openFieldGuide("zoo");
      });
      this.btnHelp.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playSfx("popup");
        this.openTutorialWizard(0);
      });
      this.btnMute.addEventListener("click", () => {
        sound.toggleMute();
        this.updateMuteLabel();
      });
      document.querySelectorAll(".yn-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          sound.unlockAndStartBgm();
          const crit = btn.dataset.crit;
          const val = btn.dataset.val === "true";
          this.answers[crit] = val;
          sound.playSfx("toggle", val ? 1.08 : 0.92);
          this.renderCriteriaState();
        });
      });
      document.querySelectorAll(".stamp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          sound.unlockAndStartBgm();
          const stamp = btn.dataset.stamp;
          this.handleStampAttempt(stamp);
        });
      });
      this.btnLabAction.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        if (this.activeLab === "haumea_spin") {
          this.scene.boostHaumeaSpin(0.18);
        } else if (this.activeLab === "sedna_orbit") {
          this.scene.plotNextSednaWaypoint();
        }
      });
      this.btnLabContinue.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.finishMiniLabAndReturnToSpecimen();
      });
      this.bus.on("lab:haumea", (data) => {
        if (this.activeLab !== "haumea_spin") return;
        this.labMeterVal.textContent = `${data.hours.toFixed(1)} hrs`;
        this.labProgressFill.style.width = `${Math.round(data.progress * 100)}%`;
        if (data.completed) {
          this.onLabCompleted("haumea_spin", "Jacobi Ellipsoid & Ring Detected! +150 Reputation", 150, "jacobi_ellipsoid");
        }
      });
      this.bus.on("lab:sedna", (data) => {
        if (this.activeLab !== "sedna_orbit") return;
        this.labMeterVal.textContent = `${data.plotted} / ${data.total}`;
        this.labProgressFill.style.width = `${Math.round(data.plotted / Math.max(1, data.total) * 100)}%`;
        if (data.completed) {
          this.onLabCompleted("sedna_orbit", "11,400-Year Detached Orbit Locked! +200 Reputation", 200, "detached_orbit");
        }
      });
    }
    getSaveSnapshot() {
      return { ...this.save };
    }
    getScreen() {
      return this.screen;
    }
    getCurrentSpecimen() {
      if (this.save.currentIndex >= SPECIMENS.length) return null;
      return SPECIMENS[this.save.currentIndex];
    }
    getActiveLab() {
      return this.activeLab;
    }
    startNewOrResume(resume, skipTutorial = false) {
      if (!resume) {
        this.save = {
          ...DEFAULT_SAVE,
          seenConcepts: [...this.save.seenConcepts],
          tutorialDone: skipTutorial || this.save.tutorialDone
        };
        void clearProgress();
      } else if (skipTutorial) {
        this.save.tutorialDone = true;
      }
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.screen = "playing";
      this.loadCurrentSpecimen();
      if (!this.save.tutorialDone && !skipTutorial) {
        this.openTutorialWizard(0);
      }
    }
    loadCurrentSpecimen() {
      this.isAdvancing = false;
      this.attemptedCurrent = false;
      this.answers = { orbitsSun: null, isRound: null, clearedOrbit: null };
      this.hideFeedback();
      if (this.save.currentIndex >= SPECIMENS.length) {
        this.openExpeditionComplete();
        return;
      }
      const sp = SPECIMENS[this.save.currentIndex];
      this.updateTopHud();
      this.renderConveyorStrip();
      if (sp.miniLab && !this.save.completedLabs.includes(sp.miniLab)) {
        this.openMiniLab(sp.miniLab);
        return;
      }
      this.activeLab = null;
      this.screen = "playing";
      this.minilabPanel.classList.add("hidden");
      this.sorterPanel.classList.remove("hidden");
      this.spCode.textContent = `SPECIMEN #${String(this.save.currentIndex + 1).padStart(2, "0")} \u2022 ${sp.code}`;
      this.spName.textContent = sp.name;
      this.spRegion.textContent = sp.region;
      this.spDiameter.textContent = sp.diameterKm;
      this.spOrbit.textContent = sp.orbitPeriod;
      this.spShape.textContent = sp.shapeLabel;
      this.spLane.textContent = sp.laneLabel;
      this.spClue.textContent = sp.clue;
      this.renderCriteriaState();
      this.scene.showSpecimen(sp);
      if (this.save.tutorialDone && sp.conceptTrigger && !this.save.seenConcepts.includes(sp.conceptTrigger)) {
        this.showConceptPopup(sp.conceptTrigger);
      }
    }
    openMiniLab(lab) {
      if (this.labPopupTimer) {
        window.clearTimeout(this.labPopupTimer);
        this.labPopupTimer = null;
      }
      this.closeModal();
      this.activeLab = lab;
      this.screen = "minilab";
      this.sorterPanel.classList.add("hidden");
      this.minilabPanel.classList.remove("hidden");
      this.btnLabAction.classList.remove("hidden");
      this.btnLabContinue.classList.add("hidden");
      this.hideFeedback();
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      if (lab === "haumea_spin") {
        this.labBadge.textContent = "INTERACTIVE MINI-LAB \u2022 HAUMEA";
        this.labTitle.textContent = "Haumea Spin Lab";
        this.labDesc.textContent = isTouch ? 'Swipe across Haumea or tap "Spin Faster!" to accelerate its rotation down to 3.9 hours\u2014stretching it into an egg-shaped Jacobi ellipsoid and revealing its ring!' : 'Drag across Haumea or click "Spin Faster!" to accelerate its rotation down to 3.9 hours\u2014stretching it into an egg-shaped Jacobi ellipsoid and revealing its ring!';
        this.labMeterLabel.textContent = "Rotation Period (Target: 3.9 hrs)";
        this.labMeterVal.textContent = "24.0 hrs";
        this.labProgressFill.style.width = "0%";
        this.btnLabAction.textContent = "Spin Faster!";
        this.scene.startHaumeaLab();
      } else {
        this.labBadge.textContent = "INTERACTIVE MINI-LAB \u2022 SEDNA";
        this.labTitle.textContent = "Sedna Orbit Mapper";
        this.labDesc.textContent = isTouch ? 'Tap each glowing waypoint (or tap "Plot Waypoint") to trace Sedna\u2019s 11,400-year detached orbit stretching 937 AU far beyond Neptune and the Kuiper Belt!' : 'Click each glowing waypoint on the map (or click "Plot Waypoint") to trace Sedna\u2019s 11,400-year detached orbit stretching 937 AU far beyond the Kuiper Belt!';
        this.labMeterLabel.textContent = "Detached Orbit Waypoints";
        this.labMeterVal.textContent = "0 / 6";
        this.labProgressFill.style.width = "0%";
        this.btnLabAction.textContent = "Plot Next Waypoint";
        this.scene.startSednaLab();
      }
    }
    completeActiveLabNow() {
      if (this.activeLab === "haumea_spin") {
        this.scene.boostHaumeaSpin(1);
      } else if (this.activeLab === "sedna_orbit") {
        for (let i = 0; i < 6; i++) {
          this.scene.plotNextSednaWaypoint();
        }
      }
    }
    onLabCompleted(labId, toast, bonusRep, conceptId) {
      const firstTime = !this.save.completedLabs.includes(labId);
      if (firstTime) {
        this.save.completedLabs.push(labId);
        this.save.reputation += bonusRep;
        void persistProgress(this.save);
        this.updateTopHud();
      }
      this.btnLabAction.classList.add("hidden");
      this.btnLabContinue.classList.remove("hidden");
      this.showFeedback(toast, "success");
      if (firstTime && !this.save.seenConcepts.includes(conceptId)) {
        this.labPopupTimer = window.setTimeout(() => {
          this.labPopupTimer = null;
          this.showConceptPopup(conceptId);
        }, 650);
      }
    }
    finishMiniLabAndReturnToSpecimen() {
      this.activeLab = null;
      this.loadCurrentSpecimen();
    }
    renderCriteriaState() {
      const map = [
        { key: "orbitsSun", rowId: "row-sun" },
        { key: "isRound", rowId: "row-round" },
        { key: "clearedOrbit", rowId: "row-cleared" }
      ];
      for (const { key, rowId } of map) {
        const row = document.getElementById(rowId);
        const val = this.answers[key];
        row.classList.toggle("answered-yes", val === true);
        row.classList.toggle("answered-no", val === false);
        row.querySelectorAll(".yn-btn").forEach((btn) => {
          const bVal = btn.dataset.val === "true";
          btn.classList.toggle("selected-yes", val === true && bVal);
          btn.classList.toggle("selected-no", val === false && !bVal);
        });
      }
    }
    handleStampAttempt(stamp) {
      if (this.isAdvancing) return;
      const sp = this.getCurrentSpecimen();
      if (!sp) return;
      if (this.answers.orbitsSun === null || this.answers.isRound === null || this.answers.clearedOrbit === null) {
        this.scene.triggerWrongFeedback();
        this.showFeedback("Test all 3 IAU criteria (YES / NO) before stamping!", "error");
        return;
      }
      this.save.totalAttempts++;
      const mismatches = [];
      if (this.answers.orbitsSun !== sp.criteria.orbitsSun) {
        mismatches.push(
          sp.criteria.orbitsSun ? `Criterion #1: ${sp.name} orbits the Sun directly.` : `Criterion #1: ${sp.name} orbits ${sp.orbitsHostBody ?? "another world"}, not the Sun directly!`
        );
      }
      if (this.answers.isRound !== sp.criteria.isRound) {
        mismatches.push(
          sp.criteria.isRound ? `Criterion #2: ${sp.name} has enough gravity to pull into a round equilibrium shape.` : `Criterion #2: Look at ${sp.name}'s lumpy shape\u2014too small for gravity to pull it round!`
        );
      }
      if (this.answers.clearedOrbit !== sp.criteria.clearedOrbit) {
        mismatches.push(
          sp.criteria.clearedOrbit ? `Criterion #3: ${sp.name}'s huge gravity has cleared its orbital lane.` : `Criterion #3: ${sp.name} shares its orbital neighborhood with many neighbors.`
        );
      }
      if (mismatches.length > 0) {
        this.attemptedCurrent = true;
        this.scene.triggerWrongFeedback();
        this.showFeedback(mismatches[0], "error");
        return;
      }
      if (stamp !== sp.classification) {
        this.attemptedCurrent = true;
        this.scene.triggerWrongFeedback();
        this.showFeedback(this.getStampHint(sp), "error");
        return;
      }
      this.isAdvancing = true;
      const prevTier = sp.tier;
      if (!this.attemptedCurrent) {
        this.save.correctFirstTry++;
      }
      if (!this.save.catalogedIds.includes(sp.id)) {
        this.save.catalogedIds.push(sp.id);
        this.save.reputation += sp.rewardRep;
      }
      this.scene.triggerVerifiedStamp(sp.stampLabel, sp.accentHex, sp.accentColor);
      this.showFeedback(`${sp.stampLabel}! +${sp.rewardRep} Research Reputation \u2014 ${sp.funFact}`, "success");
      this.updateTopHud();
      this.save.currentIndex = Math.min(SPECIMENS.length, this.save.currentIndex + 1);
      void persistProgress(this.save);
      const nextSp = this.getCurrentSpecimen();
      const tierUp = nextSp && nextSp.tier > prevTier;
      window.setTimeout(() => {
        if (tierUp && nextSp) {
          sound.playSfx("tierup");
          this.showTierUnlockedModal(nextSp.tier, () => this.loadCurrentSpecimen());
        } else {
          this.loadCurrentSpecimen();
        }
      }, 1550);
    }
    getStampHint(sp) {
      switch (sp.classification) {
        case "planet":
          return "All 3 YES (Orbits Sun + Round + Cleared Orbit) = full PLANET!";
        case "dwarf_planet":
          return "Orbits Sun (YES) + Round (YES) + Cleared Orbit (NO) = DWARF PLANET!";
        case "small_body":
          return "Orbits Sun (YES) + Round (NO) = SMALL SOLAR SYSTEM BODY!";
        case "moon":
          return "Does not orbit the Sun directly (orbits another world) = MOON!";
      }
    }
    updateTopHud() {
      const done = this.save.catalogedIds.length;
      const total = SPECIMENS.length;
      const curSp = this.getCurrentSpecimen();
      const tierNum = curSp ? curSp.tier : 3;
      const tierInfo = TIERS[tierNum - 1];
      this.hudTierName.textContent = tierInfo.shortName;
      this.hudProgress.textContent = `${done}/${total}`;
      this.hudTierFill.style.width = `${Math.round(done / total * 100)}%`;
      this.hudRep.textContent = String(this.save.reputation);
    }
    renderConveyorStrip() {
      this.conveyorStrip.innerHTML = `<span class="queue-label">Queue</span>`;
      SPECIMENS.forEach((sp, idx) => {
        const done = this.save.catalogedIds.includes(sp.id);
        const active = idx === this.save.currentIndex;
        const chip = document.createElement("div");
        chip.className = `queue-chip${active ? " active" : ""}${done ? " done" : ""}`;
        chip.innerHTML = `<span class="queue-dot"></span><span>${done || active ? sp.name : `T${sp.tier} ???`}</span>`;
        this.conveyorStrip.appendChild(chip);
      });
    }
    showFeedback(msg, type) {
      if (this.feedbackTimer) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.stageFeedback.textContent = msg;
      this.stageFeedback.className = type === "info" ? "" : type;
      this.stageFeedback.classList.remove("hidden");
    }
    hideFeedback() {
      this.stageFeedback.classList.add("hidden");
    }
    updateMuteLabel() {
      this.btnMute.textContent = sound.isMuted() ? "Sound: OFF" : "Sound: ON";
    }
    // ===== MODALS: TUTORIAL, CONCEPT POP-UPS, TIER UP, FIELD GUIDE, COMPLETE =====
    openModal(html, wide = false) {
      this.modalCard.className = wide ? "modal-card wide" : "modal-card";
      this.modalCard.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      if (this.screen !== "title") {
        this.uiRoot.classList.remove("hidden");
      }
    }
    closeTutorialBanner() {
      this.tutorialBanner.classList.add("hidden");
    }
    openTutorialWizard(step) {
      this.tutorialStep = step;
      const steps = [
        {
          kicker: "TUTORIAL 1/3 \u2022 WELCOME",
          body: "In 2005, discovering Eris sparked the 3 IAU planet rules. Inspect each outer-system world on the scanner and test all 3 criteria!"
        },
        {
          kicker: "TUTORIAL 2/3 \u2022 3 IAU CRITERIA",
          body: "Toggle YES or NO on the right panel: (1) Orbits the Sun? (2) Round by gravity? (3) Cleared its orbit? Watch the floating belt rocks for a clue!"
        },
        {
          kicker: "TUTORIAL 3/3 \u2022 STAMP & UNLOCK LABS",
          body: "Stamp Planet, Dwarf Planet, Small Body, or Moon to earn Reputation and unlock Haumea Spin Lab & Sedna Orbit Mapper!"
        }
      ];
      const cur = steps[step];
      const isLast = step === steps.length - 1;
      this.tutorialBanner.innerHTML = `
      <div class="tutorial-banner-head">
        <span class="modal-kicker">${cur.kicker}</span>
        <div style="display:flex;gap:6px;">
          <button id="tut-skip" class="hud-btn" style="min-height:30px;padding:2px 9px;font-size:11px;" type="button">Skip</button>
          <button id="tut-next" class="btn-primary" style="min-height:30px;padding:3px 12px;font-size:11px;border-radius:7px;" type="button">
            ${isLast ? "Got It" : "Next"}
          </button>
        </div>
      </div>
      <div class="tutorial-banner-body">${cur.body}</div>
    `;
      this.tutorialBanner.classList.remove("hidden");
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.save.tutorialDone = true;
        void persistProgress(this.save);
        this.closeTutorialBanner();
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        sound.playSfx("toggle", 1.1);
        if (isLast) {
          this.save.tutorialDone = true;
          if (!this.save.seenConcepts.includes("iau_rules")) {
            this.save.seenConcepts.push("iau_rules");
          }
          void persistProgress(this.save);
          this.closeTutorialBanner();
        } else {
          this.openTutorialWizard(step + 1);
        }
      });
    }
    showConceptPopup(conceptId) {
      const c = CONCEPTS[conceptId];
      if (!c) return;
      if (!this.save.seenConcepts.includes(conceptId)) {
        this.save.seenConcepts.push(conceptId);
        void persistProgress(this.save);
      }
      sound.playSfx("popup");
      this.openModal(`
      <div class="modal-kicker">${c.kicker}</div>
      <h2 class="modal-title">${c.term}</h2>
      <p class="modal-body">${c.summary}</p>
      <div class="analogy-box"><strong>Real-World Analogy:</strong> ${c.analogy}</div>
      <div class="modal-footer">
        <button id="concept-ok" class="btn-primary" style="padding:10px 24px;font-size:15px;" type="button">Got It!</button>
      </div>
    `);
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.closeModal();
      });
    }
    showTierUnlockedModal(tier, onDone) {
      const info = TIERS[tier - 1];
      this.openModal(`
      <div class="modal-kicker" style="color:#fbbf24;">Research Milestone Reached</div>
      <h2 class="modal-title">${info.title}</h2>
      <p class="modal-body">${info.description}</p>
      <div class="analogy-box">New outer-system candidates have entered the conveyor scanner queue!</div>
      <div class="modal-footer">
        <button id="tier-continue" class="btn-primary" style="padding:10px 24px;font-size:15px;" type="button">Continue Expedition</button>
      </div>
    `);
      document.getElementById("tier-continue")?.addEventListener("click", () => {
        sound.playSfx("toggle", 1.12);
        this.closeModal();
        onDone();
      });
    }
    openFieldGuide(tab) {
      const unlockedCount = this.save.catalogedIds.length;
      const zooCards = SPECIMENS.map((sp) => {
        const unlocked = this.save.catalogedIds.includes(sp.id);
        const labBtn = sp.miniLab && (unlocked || this.save.completedLabs.includes(sp.miniLab)) ? `<button class="btn-secondary replay-lab-btn" data-lab="${sp.miniLab}" style="padding:6px 10px;min-height:34px;font-size:12px;" type="button">Replay ${sp.miniLab === "haumea_spin" ? "Spin Lab" : "Orbit Map"}</button>` : "";
        return `
        <div class="guide-card${unlocked ? " unlocked" : ""}">
          <div class="guide-card-head">
            <img class="guide-thumb${unlocked ? "" : " locked"}" src="assets/sprites/${sp.spriteKey}.png" alt="${unlocked ? sp.name : "Locked"}" />
            <div>
              <div style="font-weight:700;font-size:15px;color:${unlocked ? "#fff" : "#64748b"};">${unlocked ? sp.name : "Undiscovered"}</div>
              <div style="font-family:var(--font-mono);font-size:11px;color:${unlocked ? sp.accentHex : "#475569"};">
                ${unlocked ? getClassificationTitle(sp.classification) : `Tier ${sp.tier} Candidate`}
              </div>
            </div>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.35;">
            ${unlocked ? sp.funFact : "Classify earlier specimens to unlock this dossier."}
          </div>
          ${labBtn}
        </div>
      `;
      }).join("");
      const glossaryCards = GLOSSARY_LIST.map(
        (c) => `
      <div class="glossary-item">
        <div class="glossary-term">${c.term}</div>
        <div style="font-size:13px;color:#d1d9e6;line-height:1.4;margin-bottom:6px;">${c.summary}</div>
        <div style="font-size:12px;color:#fde68a;line-height:1.35;"><strong>Think of it like:</strong> ${c.analogy}</div>
      </div>
    `
      ).join("");
      this.openModal(
        `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div class="modal-kicker">IAU Taxonomy Reference</div>
          <h2 class="modal-title">Field Guide (${unlockedCount}/${SPECIMENS.length})</h2>
        </div>
        <button id="guide-close" class="btn-secondary" type="button">Close</button>
      </div>
      <div class="tab-row">
        <button id="tab-zoo" class="tab-btn${tab === "zoo" ? " active" : ""}" type="button">Specimen Zoo</button>
        <button id="tab-glossary" class="tab-btn${tab === "glossary" ? " active" : ""}" type="button">Astronomy Glossary</button>
      </div>
      <div class="${tab === "zoo" ? "guide-grid" : ""}" style="display:${tab === "zoo" ? "grid" : "flex"};flex-direction:column;gap:10px;">
        ${tab === "zoo" ? zooCards : glossaryCards}
      </div>
    `,
        true
      );
      document.getElementById("guide-close")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.closeModal();
      });
      document.getElementById("tab-zoo")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.openFieldGuide("zoo");
      });
      document.getElementById("tab-glossary")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.openFieldGuide("glossary");
      });
      document.querySelectorAll(".replay-lab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lab = btn.dataset.lab;
          this.closeModal();
          this.openMiniLab(lab);
        });
      });
    }
    openExpeditionComplete() {
      this.screen = "complete";
      this.updateTopHud();
      this.renderConveyorStrip();
      this.scene.setMode("title");
      sound.playSfx("tierup");
      const accuracy = Math.round(this.save.correctFirstTry / Math.max(1, SPECIMENS.length) * 100);
      this.openModal(`
      <div class="modal-kicker" style="color:#34d399;">Outer Solar System Catalog Complete!</div>
      <h2 class="modal-title">Master Kuiper Belt Taxonomist</h2>
      <p class="modal-body">
        You tested all ${SPECIMENS.length} worlds against the 3 IAU planet criteria, spun Haumea into an egg-shaped Jacobi ellipsoid with its icy ring, and mapped Sedna\u2019s 11,400-year detached orbit!
      </p>
      <div class="telemetry-grid">
        <div class="telemetry-box">
          <div class="telemetry-k">Research Reputation</div>
          <div class="telemetry-v" style="color:#fbbf24;font-size:18px;">${this.save.reputation} pts</div>
        </div>
        <div class="telemetry-box">
          <div class="telemetry-k">First-Try Accuracy</div>
          <div class="telemetry-v" style="color:#34d399;font-size:18px;">${accuracy}%</div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="done-guide" class="btn-secondary" type="button">Explore Field Guide</button>
        <button id="done-restart" class="btn-primary" style="padding:10px 22px;font-size:15px;" type="button">New Expedition</button>
      </div>
    `);
      document.getElementById("done-guide")?.addEventListener("click", () => {
        sound.playSfx("popup");
        this.openFieldGuide("zoo");
      });
      document.getElementById("done-restart")?.addEventListener("click", () => {
        sound.playSfx("toggle");
        this.closeModal();
        this.startNewOrResume(false, true);
      });
    }
  };

  // src/main.ts
  async function boot() {
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch {
    }
    const saved = await loadProgress();
    const bus = new eventemitter3_default();
    const cosmosScene = new CosmosScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060a14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [cosmosScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    game.scene.start("CosmosScene", { bus });
    let hud = null;
    let unsubscribeAutoSave = null;
    bus.once("scene:ready", () => {
      hud = new HudController(cosmosScene, bus, saved);
      unsubscribeAutoSave = bindAutoSave(() => hud.getSaveSnapshot());
      window.game = {
        get state() {
          const snap = hud.getSaveSnapshot();
          const curSp = hud.getCurrentSpecimen();
          const screen = hud.getScreen();
          const mappedScreen = screen === "complete" ? "gameover" : screen === "minilab" ? "playing" : screen;
          return {
            screen: mappedScreen,
            score: snap.reputation,
            lives: 3,
            tier: curSp ? curSp.tier : 3,
            currentSpecimenId: curSp ? curSp.id : null,
            catalogedCount: snap.catalogedIds.length,
            totalSpecimens: SPECIMENS.length,
            activeLab: hud.getActiveLab(),
            player: {
              x: Math.round(cosmosScene.scale.width * 0.5),
              y: Math.round(cosmosScene.scale.height * 0.5),
              reputation: snap.reputation
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            cosmosScene.stepSimulation(dt);
          }
        },
        pause() {
          game.scene.pause("CosmosScene");
        },
        resume() {
          game.scene.resume("CosmosScene");
        },
        startGame(skipTutorial = false) {
          hud?.startNewOrResume(false, skipTutorial);
        },
        openMiniLab(lab) {
          hud?.openMiniLab(lab);
        },
        completeCurrentLab() {
          hud?.completeActiveLabNow();
        }
      };
    });
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave?.();
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVN0THp1cS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvQ29zbW9zU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvc3BlY2ltZW5zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDb3Ntb3NTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Nvc21vc1NjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgU1BFQ0lNRU5TIH0gZnJvbSAnLi9kYXRhL3NwZWNpbWVucyc7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIGxvYWRQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBNaW5pTGFiVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBDb250aW51ZSBldmVuIGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkUHJvZ3Jlc3MoKTtcbiAgY29uc3QgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBjb25zdCBjb3Ntb3NTY2VuZSA9IG5ldyBDb3Ntb3NTY2VuZSgpO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBhMTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUlxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJ1xuICAgIH0sXG4gICAgc2NlbmU6IFtjb3Ntb3NTY2VuZV1cbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBQYXNzIGV2ZW50IGJ1cyBpbnRvIENvc21vc1NjZW5lIHdoZW4gc2NlbmUgc3RhcnRzXG4gIGdhbWUuc2NlbmUuc3RhcnQoJ0Nvc21vc1NjZW5lJywgeyBidXMgfSk7XG5cbiAgbGV0IGh1ZDogSHVkQ29udHJvbGxlciB8IG51bGwgPSBudWxsO1xuICBsZXQgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgYnVzLm9uY2UoJ3NjZW5lOnJlYWR5JywgKCkgPT4ge1xuICAgIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKGNvc21vc1NjZW5lLCBidXMsIHNhdmVkKTtcbiAgICB1bnN1YnNjcmliZUF1dG9TYXZlID0gYmluZEF1dG9TYXZlKCgpID0+IGh1ZCEuZ2V0U2F2ZVNuYXBzaG90KCkpO1xuXG4gICAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZ1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICBjb25zdCBzbmFwID0gaHVkIS5nZXRTYXZlU25hcHNob3QoKTtcbiAgICAgICAgY29uc3QgY3VyU3AgPSBodWQhLmdldEN1cnJlbnRTcGVjaW1lbigpO1xuICAgICAgICBjb25zdCBzY3JlZW4gPSBodWQhLmdldFNjcmVlbigpO1xuICAgICAgICBjb25zdCBtYXBwZWRTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgICAgICBzY3JlZW4gPT09ICdjb21wbGV0ZScgPyAnZ2FtZW92ZXInIDogc2NyZWVuID09PSAnbWluaWxhYicgPyAncGxheWluZycgOiBzY3JlZW47XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBtYXBwZWRTY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNuYXAucmVwdXRhdGlvbixcbiAgICAgICAgICBsaXZlczogMyxcbiAgICAgICAgICB0aWVyOiBjdXJTcCA/IGN1clNwLnRpZXIgOiAzLFxuICAgICAgICAgIGN1cnJlbnRTcGVjaW1lbklkOiBjdXJTcCA/IGN1clNwLmlkIDogbnVsbCxcbiAgICAgICAgICBjYXRhbG9nZWRDb3VudDogc25hcC5jYXRhbG9nZWRJZHMubGVuZ3RoLFxuICAgICAgICAgIHRvdGFsU3BlY2ltZW5zOiBTUEVDSU1FTlMubGVuZ3RoLFxuICAgICAgICAgIGFjdGl2ZUxhYjogaHVkIS5nZXRBY3RpdmVMYWIoKSxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IE1hdGgucm91bmQoY29zbW9zU2NlbmUuc2NhbGUud2lkdGggKiAwLjUpLFxuICAgICAgICAgICAgeTogTWF0aC5yb3VuZChjb3Ntb3NTY2VuZS5zY2FsZS5oZWlnaHQgKiAwLjUpLFxuICAgICAgICAgICAgcmVwdXRhdGlvbjogc25hcC5yZXB1dGF0aW9uXG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgY29zbW9zU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ0Nvc21vc1NjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQ29zbW9zU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgICAgaHVkPy5zdGFydE5ld09yUmVzdW1lKGZhbHNlLCBza2lwVHV0b3JpYWwpO1xuICAgICAgfSxcbiAgICAgIG9wZW5NaW5pTGFiKGxhYjogRXhjbHVkZTxNaW5pTGFiVHlwZSwgbnVsbD4pIHtcbiAgICAgICAgaHVkPy5vcGVuTWluaUxhYihsYWIpO1xuICAgICAgfSxcbiAgICAgIGNvbXBsZXRlQ3VycmVudExhYigpIHtcbiAgICAgICAgaHVkPy5jb21wbGV0ZUFjdGl2ZUxhYk5vdygpO1xuICAgICAgfVxuICAgIH07XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgdW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgU1BFQ0lNRU5TIH0gZnJvbSAnLi4vZGF0YS9zcGVjaW1lbnMnO1xuaW1wb3J0IHsgTWluaUxhYlR5cGUsIFNwZWNpbWVuIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNjZW5lTW9kZSA9ICd0aXRsZScgfCAnc2Nhbm5lcicgfCAnaGF1bWVhX3NwaW4nIHwgJ3NlZG5hX29yYml0JztcblxuaW50ZXJmYWNlIERlYnJpc0RvdCB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHJhZGl1c09mZnNldDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDb25mZXR0aVBpZWNlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2VkbmFXYXlwb2ludCB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBoaXQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBDb3Ntb3NTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBidXMhOiBFdmVudEVtaXR0ZXI7XG5cbiAgcHJpdmF0ZSBtb2RlOiBTY2VuZU1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIC8vIEJhY2tncm91bmQgJiBzdGFyZmllbGRcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJzOiB7IG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkFyYzsgYmFzZUFscGhhOiBudW1iZXI7IHBoYXNlOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfVtdID0gW107XG5cbiAgLy8gVGl0bGUgbW9kZSBsaXZlIHNvbGFyIHN5c3RlbVxuICBwcml2YXRlIHRpdGxlR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlT3JiaXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVQbGFuZXRzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyByeDogbnVtYmVyOyByeTogbnVtYmVyOyBvZmZzZXRYOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IGFuZ2xlOiBudW1iZXIgfVtdID0gW107XG5cbiAgLy8gU2Nhbm5lciBtb2RlIG9iamVjdHNcbiAgcHJpdmF0ZSBzY2FubmVyR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjYW5uZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlY2ltZW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaG9zdE1pbmlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYWN0aXZlU3BlY2ltZW46IFNwZWNpbWVuIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGVicmlzRG90czogRGVicmlzRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBzY2FuU2xpZGVPZmZzZXQgPSAwO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuXG4gIC8vIFN0YW1wIG92ZXJsYXkgKGluLWNhbnZhcyBnbG93aW5nIHNjaWVudGlmaWMgc3RhbXApXG4gIHByaXZhdGUgc3RhbXBDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YW1wQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhbXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhbXBUaW1lciA9IDA7XG5cbiAgLy8gSGF1bWVhIFNwaW4gTGFiIG9iamVjdHNcbiAgcHJpdmF0ZSBoYXVtZWFHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGF1bWVhUmluZ0JhY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGF1bWVhUmluZ0Zyb250ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhdW1lYVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoYXVtZWFNb29uc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoYXVtZWFMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhhdW1lYVByb2dyZXNzID0gMDsgLy8gMCAtPiAxICgyNC4waCAtPiAzLjloKVxuICBwcml2YXRlIGhhdW1lYUFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBoYXVtZWFDb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3BpbkFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQb2ludGVyWCA9IDA7XG5cbiAgLy8gU2VkbmEgT3JiaXQgTWFwcGVyIG9iamVjdHNcbiAgcHJpdmF0ZSBzZWRuYUdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzZWRuYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWRuYVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzZWRuYVN1bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2VkbmFBcGhlbGlvbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2VkbmFXYXlwb2ludHM6IFNlZG5hV2F5cG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIHNlZG5hTmV4dElkeCA9IDA7XG4gIHByaXZhdGUgc2VkbmFDb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWRuYU9yYml0QW5nbGUgPSAwO1xuICBwcml2YXRlIHNlZG5hRWxsaXBzZSA9IHsgY3g6IDAsIGN5OiAwLCByeDogMTgwLCByeTogODAsIGZvY3VzWDogMCwgZm9jdXNZOiAwIH07XG5cbiAgLy8gQ29zbWljIGNvbmZldHRpXG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuXG4gIC8vIFN0YWdlIGdlb21ldHJ5IGNhY2hlXG4gIHByaXZhdGUgc3RhZ2VYID0gNDAwO1xuICBwcml2YXRlIHN0YWdlWSA9IDM2MDtcbiAgcHJpdmF0ZSBzdGFnZVJhZGl1cyA9IDE1MDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Nvc21vc1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IHsgYnVzPzogRXZlbnRFbWl0dGVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmJ1cyA9IGRhdGE/LmJ1cyA/PyBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gICAgdGhpcy5tb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICB0aGlzLnRpdGxlUGxhbmV0cyA9IFtdO1xuICAgIHRoaXMuZGVicmlzRG90cyA9IFtdO1xuICAgIHRoaXMuY29uZmV0dGkgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZVNwZWNpbWVuID0gbnVsbDtcbiAgICB0aGlzLmhhdW1lYVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmhhdW1lYUNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VkbmFXYXlwb2ludHMgPSBbXTtcbiAgICB0aGlzLnNlZG5hTmV4dElkeCA9IDA7XG4gICAgdGhpcy5zZWRuYUNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhbXBUaW1lciA9IDA7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zbW9zX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3Ntb3NfYmcucG5nJyk7XG4gICAgZm9yIChjb25zdCBzcCBvZiBTUEVDSU1FTlMpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShzcC5zcHJpdGVLZXksIGBhc3NldHMvc3ByaXRlcy8ke3NwLnNwcml0ZUtleX0ucG5nYCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVByb2NlZHVyYWxUZXh0dXJlcygpO1xuXG4gICAgLy8gMS4gRGVlcCBjb3Ntb3MgYmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29zbW9zX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFR3aW5rbGluZyBwYXJhbGxheCBzdGFyZmllbGRcbiAgICBjb25zdCBybmcgPSB0aGlzLm1ha2VSbmcoMTE3MSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHJuZygpICogdGhpcy5zY2FsZS53aWR0aDtcbiAgICAgIGNvbnN0IHN5ID0gcm5nKCkgKiB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICAgIGNvbnN0IHIgPSAwLjggKyBybmcoKSAqIDEuODtcbiAgICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZmZmZiwgMHhiYWU2ZmQsIDB4ZmVmMDhhLCAweGM0YjVmZF07XG4gICAgICBjb25zdCBjb2wgPSBjb2xvcnNbTWF0aC5mbG9vcihybmcoKSAqIGNvbG9ycy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZC5jaXJjbGUoc3gsIHN5LCByLCBjb2wsIDAuNSkuc2V0RGVwdGgoMSk7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICBvYmo6IHN0YXIsXG4gICAgICAgIGJhc2VBbHBoYTogMC4yOCArIHJuZygpICogMC41NSxcbiAgICAgICAgcGhhc2U6IHJuZygpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjkgKyBybmcoKSAqIDIuMVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gVGl0bGUgTGl2ZSBPdXRlciBTb2xhciBTeXN0ZW1cbiAgICB0aGlzLnRpdGxlR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy50aXRsZU9yYml0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRpdGxlR3JvdXAuYWRkKHRoaXMudGl0bGVPcmJpdEdmeCk7XG5cbiAgICBjb25zdCBvcmJpdFNwZWNzID0gW1xuICAgICAgeyBrZXk6ICduZXB0dW5lJywgcng6IDExNSwgcnk6IDcyLCBvZmZzZXRYOiAwLCBzcGVlZDogMC4zMiwgc2NhbGU6IDAuMTIsIGFuZ2xlOiAwLjggfSxcbiAgICAgIHsga2V5OiAncGx1dG8nLCByeDogMTY1LCByeTogMTA1LCBvZmZzZXRYOiAxOCwgc3BlZWQ6IDAuMjIsIHNjYWxlOiAwLjEsIGFuZ2xlOiAyLjMgfSxcbiAgICAgIHsga2V5OiAnaGF1bWVhJywgcng6IDIxMCwgcnk6IDEzMiwgb2Zmc2V0WDogLTEyLCBzcGVlZDogMC4xOCwgc2NhbGU6IDAuMDk1LCBhbmdsZTogNC4xIH0sXG4gICAgICB7IGtleTogJ21ha2VtYWtlJywgcng6IDI1NSwgcnk6IDE2MCwgb2Zmc2V0WDogMTAsIHNwZWVkOiAwLjE1LCBzY2FsZTogMC4wOTUsIGFuZ2xlOiA1LjIgfSxcbiAgICAgIHsga2V5OiAnZXJpcycsIHJ4OiAzMTAsIHJ5OiAxOTAsIG9mZnNldFg6IC0yOCwgc3BlZWQ6IDAuMTEsIHNjYWxlOiAwLjEwNSwgYW5nbGU6IDEuNSB9LFxuICAgICAgeyBrZXk6ICdzZWRuYScsIHJ4OiAzOTAsIHJ5OiAxOTUsIG9mZnNldFg6IDEzMCwgc3BlZWQ6IDAuMDc1LCBzY2FsZTogMC4xLCBhbmdsZTogMC4yNSB9XG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IG8gb2Ygb3JiaXRTcGVjcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgby5rZXkpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2NhbGUoby5zY2FsZSk7XG4gICAgICB0aGlzLnRpdGxlR3JvdXAuYWRkKHNwcml0ZSk7XG4gICAgICB0aGlzLnRpdGxlUGxhbmV0cy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICByeDogby5yeCxcbiAgICAgICAgcnk6IG8ucnksXG4gICAgICAgIG9mZnNldFg6IG8ub2Zmc2V0WCxcbiAgICAgICAgc3BlZWQ6IG8uc3BlZWQsXG4gICAgICAgIGFuZ2xlOiBvLmFuZ2xlXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA0LiBTY2FubmVyIFN0YWdlIENvbnRhaW5lclxuICAgIHRoaXMuc2Nhbm5lckdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2Nhbm5lckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ob3N0TWluaVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbHV0bycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWxwaGEoMC44NSk7XG4gICAgdGhpcy5zcGVjaW1lblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbHV0bycpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zY2FubmVyR3JvdXAuYWRkKFt0aGlzLnNjYW5uZXJHZngsIHRoaXMuaG9zdE1pbmlTcHJpdGUsIHRoaXMuc3BlY2ltZW5TcHJpdGVdKTtcblxuICAgIC8vIDUuIEdsb3dpbmcgU2NpZW50aWZpYyBTdGFtcCBPdmVybGF5XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdGFtcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YW1wVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRFdBUkYgUExBTkVUIFZFUklGSUVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcidcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLmFkZChbdGhpcy5zdGFtcEJnLCB0aGlzLnN0YW1wVGV4dF0pO1xuXG4gICAgLy8gNi4gSGF1bWVhIFNwaW4gTGFiIENvbnRhaW5lclxuICAgIHRoaXMuaGF1bWVhR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5oYXVtZWFSaW5nQmFjayA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oYXVtZWFTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaGF1bWVhJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmhhdW1lYVJpbmdGcm9udCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oYXVtZWFNb29uc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oYXVtZWFMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRFJBRyBPUiBUQVAgVE8gU1BJTiBIQVVNRUEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5oYXVtZWFHcm91cC5hZGQoW3RoaXMuaGF1bWVhUmluZ0JhY2ssIHRoaXMuaGF1bWVhU3ByaXRlLCB0aGlzLmhhdW1lYVJpbmdGcm9udCwgdGhpcy5oYXVtZWFNb29uc0dmeCwgdGhpcy5oYXVtZWFMYWJlbF0pO1xuXG4gICAgLy8gNy4gU2VkbmEgT3JiaXQgTWFwcGVyIENvbnRhaW5lclxuICAgIHRoaXMuc2VkbmFHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNlZG5hR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNlZG5hU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NlZG5hJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY2FsZSgwLjExKTtcbiAgICB0aGlzLnNlZG5hU3VuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NVTiAmIEtVSVBFUiBCRUxUXFxuKDMwXHUyMDEzNTAgQVUpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJ1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLnNlZG5hQXBoZWxpb25MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0VETkEgQVBIRUxJT05cXG45MzcgQVUgXHUyMDIyIDExLDQwMCBZUlMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRhNGFmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMuc2VkbmFHcm91cC5hZGQoW3RoaXMuc2VkbmFHZngsIHRoaXMuc2VkbmFTcHJpdGUsIHRoaXMuc2VkbmFTdW5MYWJlbCwgdGhpcy5zZWRuYUFwaGVsaW9uTGFiZWxdKTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gZm9yIE1pbmktTGFicyBkaXJlY3RseSBvbiB0aGUgY2FudmFzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24sIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXAsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NvbmZldHRpX3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnY29uZmV0dGlfc3BhcmsnLCAxNiwgMTYpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgMTYsIDE2KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDgsIDEpO1xuICAgICAgICBjdHgubGluZVRvKDEwLjUsIDUuNSk7XG4gICAgICAgIGN0eC5saW5lVG8oMTUsIDgpO1xuICAgICAgICBjdHgubGluZVRvKDEwLjUsIDEwLjUpO1xuICAgICAgICBjdHgubGluZVRvKDgsIDE1KTtcbiAgICAgICAgY3R4LmxpbmVUbyg1LjUsIDEwLjUpO1xuICAgICAgICBjdHgubGluZVRvKDEsIDgpO1xuICAgICAgICBjdHgubGluZVRvKDUuNSwgNS41KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VSbmcoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgICBsZXQgcyA9IHNlZWQgPj4+IDA7XG4gICAgcmV0dXJuICgpID0+IHtcbiAgICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBEZXRlcm1pbmUgdW5vYnN0cnVjdGVkIHN0YWdlIHpvbmUgYmFzZWQgb24gcG9ydHJhaXQgdnMgbGFuZHNjYXBlXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPj0gdyB8fCB3IDwgNjgwO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RhZ2VYID0gdyAqIDAuNTtcbiAgICAgIHRoaXMuc3RhZ2VZID0gaCAqIDAuNTtcbiAgICAgIHRoaXMuc3RhZ2VSYWRpdXMgPSBNYXRoLm1pbih3LCBoKSAqIDAuMjY7XG4gICAgfSBlbHNlIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICB0aGlzLnN0YWdlWCA9IHcgKiAwLjU7XG4gICAgICB0aGlzLnN0YWdlWSA9IE1hdGgubWF4KDE3NSwgaCAqIDAuMjgpO1xuICAgICAgdGhpcy5zdGFnZVJhZGl1cyA9IE1hdGgubWluKHcgKiAwLjI3LCBoICogMC4xNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHBhbmVsVyA9IHcgPD0gODIwID8gTWF0aC5taW4oMzMwLCB3ICogMC40OCkgOiBNYXRoLm1pbig0MDUsIHcgKiAwLjQ0KTtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdyAtIHBhbmVsVyAtIDI0KTtcbiAgICAgIHRoaXMuc3RhZ2VYID0gYXZhaWxXICogMC41ICsgMTI7XG4gICAgICB0aGlzLnN0YWdlWSA9IGggKiAwLjUzO1xuICAgICAgdGhpcy5zdGFnZVJhZGl1cyA9IE1hdGgubWluKGF2YWlsVyAqIDAuMzYsIGggKiAwLjMxKTtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlR3JvdXAuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgdGhpcy5zY2FubmVyR3JvdXAuc2V0UG9zaXRpb24odGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuc3RhZ2VYLCB0aGlzLnN0YWdlWSk7XG4gICAgdGhpcy5oYXVtZWFHcm91cC5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkpO1xuICAgIHRoaXMuc2VkbmFHcm91cC5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkpO1xuXG4gICAgLy8gU2NhbGUgYWN0aXZlIHNwZWNpbWVuIHNwcml0ZSBuaWNlbHkgdG8gc3RhZ2VSYWRpdXNcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IE1hdGgubWF4KDAuMjgsIE1hdGgubWluKDAuNjYsICh0aGlzLnN0YWdlUmFkaXVzICogMS40OCkgLyAzMjApKTtcbiAgICB0aGlzLnNwZWNpbWVuU3ByaXRlLnNldFNjYWxlKHNwcml0ZVNjYWxlKTtcbiAgICB0aGlzLmhvc3RNaW5pU3ByaXRlLnNldFNjYWxlKHNwcml0ZVNjYWxlICogMC40Nik7XG5cbiAgICAvLyBSZWNvbXB1dGUgU2VkbmEgZWxsaXBzZSBnZW9tZXRyeSB0byBmaXQgc3RhZ2UgY2xlYW5seVxuICAgIHRoaXMucmVjb21wdXRlU2VkbmFHZW9tZXRyeShpc1BvcnRyYWl0KTtcblxuICAgIGlmICh0aGlzLmhhdW1lYUxhYmVsKSB7XG4gICAgICB0aGlzLmhhdW1lYUxhYmVsLnNldFBvc2l0aW9uKDAsIC10aGlzLnN0YWdlUmFkaXVzICogMS4xOCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlZG5hU3VuTGFiZWwgJiYgdGhpcy5zZWRuYUFwaGVsaW9uTGFiZWwpIHtcbiAgICAgIHRoaXMuc2VkbmFTdW5MYWJlbC5zZXRQb3NpdGlvbih0aGlzLnNlZG5hRWxsaXBzZS5mb2N1c1gsIHRoaXMuc2VkbmFFbGxpcHNlLnJ5ICsgMTgpO1xuICAgICAgdGhpcy5zZWRuYUFwaGVsaW9uTGFiZWwuc2V0UG9zaXRpb24odGhpcy5zZWRuYUVsbGlwc2UuY3ggKyB0aGlzLnNlZG5hRWxsaXBzZS5yeCAqIDAuNTUsIHRoaXMuc2VkbmFFbGxpcHNlLnJ5ICsgMTgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlU2VkbmFHZW9tZXRyeShpc1BvcnRyYWl0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcnggPSBpc1BvcnRyYWl0ID8gTWF0aC5taW4odGhpcy5zY2FsZS53aWR0aCAqIDAuMzgsIDE2NSkgOiBNYXRoLm1pbih0aGlzLnN0YWdlUmFkaXVzICogMS40NSwgMjQwKTtcbiAgICBjb25zdCByeSA9IHJ4ICogMC40NDtcbiAgICAvLyBGb2N1cyAoU3VuKSBzaXRzIG5lYXIgbGVmdCBlZGdlIG9mIHRoZSBlbGxpcHNlIChleHRyZW1lIGVjY2VudHJpY2l0eSB+MC44NSlcbiAgICBjb25zdCBjeCA9IHJ4ICogMC4xNDtcbiAgICBjb25zdCBjeSA9IDA7XG4gICAgY29uc3QgZm9jdXNYID0gY3ggLSByeCAqIDAuNzg7XG4gICAgY29uc3QgZm9jdXNZID0gY3k7XG4gICAgdGhpcy5zZWRuYUVsbGlwc2UgPSB7IGN4LCBjeSwgcngsIHJ5LCBmb2N1c1gsIGZvY3VzWSB9O1xuXG4gICAgaWYgKHRoaXMuc2VkbmFXYXlwb2ludHMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBhbmdsZXMgPSBbTWF0aC5QSSAqIDAuOTIsIE1hdGguUEkgKiAwLjU4LCBNYXRoLlBJICogMC4yNCwgLU1hdGguUEkgKiAwLjE0LCAtTWF0aC5QSSAqIDAuNTIsIC1NYXRoLlBJICogMC44Nl07XG4gICAgICB0aGlzLnNlZG5hV2F5cG9pbnRzID0gYW5nbGVzLm1hcCgoYW5nbGUpID0+ICh7XG4gICAgICAgIGFuZ2xlLFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHJ4LFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHJ5LFxuICAgICAgICBoaXQ6IGZhbHNlXG4gICAgICB9KSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3Qgd3Agb2YgdGhpcy5zZWRuYVdheXBvaW50cykge1xuICAgICAgICB3cC54ID0gY3ggKyBNYXRoLmNvcyh3cC5hbmdsZSkgKiByeDtcbiAgICAgICAgd3AueSA9IGN5ICsgTWF0aC5zaW4od3AuYW5nbGUpICogcnk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gUFVCTElDIEFQSSBDQUxMRUQgQlkgSFVEIENPTlRST0xMRVIgPT09PT1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiBTY2VuZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMudGl0bGVHcm91cC5zZXRWaXNpYmxlKG1vZGUgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuc2Nhbm5lckdyb3VwLnNldFZpc2libGUobW9kZSA9PT0gJ3NjYW5uZXInKTtcbiAgICB0aGlzLmhhdW1lYUdyb3VwLnNldFZpc2libGUobW9kZSA9PT0gJ2hhdW1lYV9zcGluJyk7XG4gICAgdGhpcy5zZWRuYUdyb3VwLnNldFZpc2libGUobW9kZSA9PT0gJ3NlZG5hX29yYml0Jyk7XG4gICAgaWYgKG1vZGUgIT09ICdzY2FubmVyJykge1xuICAgICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICB9XG5cbiAgcHVibGljIHNob3dTcGVjaW1lbihzcGVjaW1lbjogU3BlY2ltZW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVNwZWNpbWVuID0gc3BlY2ltZW47XG4gICAgdGhpcy5zZXRNb2RlKCdzY2FubmVyJyk7XG4gICAgdGhpcy5zcGVjaW1lblNwcml0ZS5zZXRUZXh0dXJlKHNwZWNpbWVuLnNwcml0ZUtleSk7XG4gICAgdGhpcy5zcGVjaW1lblNwcml0ZS5zZXRSb3RhdGlvbigwKTtcblxuICAgIC8vIElmIEhhdW1lYSB3YXMgYWxyZWFkeSBzcHVuIGluIHRoZSBsYWIsIGtlZXAgYSBzdWJ0bGUgb2JsYXRlIHNoYXBlIVxuICAgIGNvbnN0IGJhc2VTY2FsZSA9IE1hdGgubWF4KDAuMjgsIE1hdGgubWluKDAuNjYsICh0aGlzLnN0YWdlUmFkaXVzICogMS40OCkgLyAzMjApKTtcbiAgICBpZiAoc3BlY2ltZW4uaWQgPT09ICdoYXVtZWEnKSB7XG4gICAgICB0aGlzLnNwZWNpbWVuU3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIDEuMzgsIGJhc2VTY2FsZSAqIDAuOCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3BlY2ltZW5TcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUpO1xuICAgIH1cblxuICAgIHRoaXMuaG9zdE1pbmlTcHJpdGUuc2V0VmlzaWJsZShCb29sZWFuKHNwZWNpbWVuLm9yYml0c0hvc3RCb2R5KSk7XG4gICAgdGhpcy5zY2FuU2xpZGVPZmZzZXQgPSAtMTgwO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdGFtcFRpbWVyID0gMDtcblxuICAgIC8vIEJ1aWxkIG9yYml0YWwgZGVicmlzIGRvdHMgZm9yIHZpc3VhbCBuZWlnaGJvcmhvb2QgY2x1ZVxuICAgIHRoaXMuZGVicmlzRG90cyA9IFtdO1xuICAgIGlmIChzcGVjaW1lbi5oYXNEZWJyaXNMYW5lKSB7XG4gICAgICBjb25zdCBybmcgPSB0aGlzLm1ha2VSbmcoc3BlY2ltZW4uaWQubGVuZ3RoICogOTcgKyAxMyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgdGhpcy5kZWJyaXNEb3RzLnB1c2goe1xuICAgICAgICAgIGFuZ2xlOiAoaSAvIDE2KSAqIE1hdGguUEkgKiAyICsgcm5nKCkgKiAwLjM1LFxuICAgICAgICAgIHNwZWVkOiAwLjI4ICsgcm5nKCkgKiAwLjM1LFxuICAgICAgICAgIHJhZGl1c09mZnNldDogKHJuZygpIC0gMC41KSAqIDI2LFxuICAgICAgICAgIHNpemU6IDIuMiArIHJuZygpICogMy4yLFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4OTRhM2I4IDogMHg2N2U4ZjlcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHNvdW5kLnBsYXlTZngoJ3NjYW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVmVyaWZpZWRTdGFtcChsYWJlbDogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nLCBjb2xvckludDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFtcFRleHQuc2V0VGV4dChsYWJlbCk7XG4gICAgdGhpcy5zdGFtcFRleHQuc2V0Q29sb3IoY29sb3JIZXgpO1xuICAgIGNvbnN0IHBhZFggPSAyNDtcbiAgICBjb25zdCBwYWRZID0gMTQ7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDIyMCwgdGhpcy5zdGFtcFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IHRoaXMuc3RhbXBUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuXG4gICAgdGhpcy5zdGFtcEJnLmNsZWFyKCk7XG4gICAgdGhpcy5zdGFtcEJnLmZpbGxTdHlsZSgweDA2MGMxYSwgMC45KTtcbiAgICB0aGlzLnN0YW1wQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgdGhpcy5zdGFtcEJnLmxpbmVTdHlsZSgzLCBjb2xvckludCwgMSk7XG4gICAgdGhpcy5zdGFtcEJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgdGhpcy5zdGFtcEJnLmxpbmVTdHlsZSgxLCAweGZmZmZmZiwgMC4zNSk7XG4gICAgdGhpcy5zdGFtcEJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDUsIC1oIC8gMiArIDUsIHcgLSAxMCwgaCAtIDEwLCA3KTtcblxuICAgIHRoaXMuc3RhbXBDb250YWluZXJcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldEFscGhhKDEpXG4gICAgICAuc2V0QW5nbGUoLTgpXG4gICAgICAuc2V0U2NhbGUoMS42NSk7XG4gICAgdGhpcy5zdGFtcFRpbWVyID0gMS40NTtcblxuICAgIHRoaXMuc3Bhd25Db3NtaWNDb25mZXR0aSh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVksIDQ2KTtcbiAgICBzb3VuZC5wbGF5U2Z4KCdzdGFtcF9vaycpO1xuICAgIHNvdW5kLnBsYXlTZngoJ2NvbmZldHRpJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlcldyb25nRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMC4zNTtcbiAgICBzb3VuZC5wbGF5U2Z4KCdlcnJvcicpO1xuICB9XG5cbiAgLy8gPT09PT0gSEFVTUVBIFNQSU4gTEFCID09PT09XG5cbiAgcHVibGljIHN0YXJ0SGF1bWVhTGFiKCk6IHZvaWQge1xuICAgIHRoaXMuaGF1bWVhUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuaGF1bWVhQW5nbGUgPSAwO1xuICAgIHRoaXMuaGF1bWVhQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5zZXRNb2RlKCdoYXVtZWFfc3BpbicpO1xuICAgIHRoaXMuZW1pdEhhdW1lYVN0YXR1cygpO1xuICB9XG5cbiAgcHVibGljIGJvb3N0SGF1bWVhU3BpbihkZWx0YSA9IDAuMTYpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnaGF1bWVhX3NwaW4nIHx8IHRoaXMuaGF1bWVhQ29tcGxldGVkKSByZXR1cm47XG4gICAgdGhpcy5oYXVtZWFQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuaGF1bWVhUHJvZ3Jlc3MgKyBkZWx0YSk7XG4gICAgc291bmQucGxheVNmeCgnc3BpbicsIDAuODUgKyB0aGlzLmhhdW1lYVByb2dyZXNzICogMC42NSk7XG4gICAgaWYgKHRoaXMuaGF1bWVhUHJvZ3Jlc3MgPj0gMSAmJiAhdGhpcy5oYXVtZWFDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuaGF1bWVhQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3Bhd25Db3NtaWNDb25mZXR0aSh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVksIDUyKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3N0YW1wX29rJyk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjb25mZXR0aScpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRIYXVtZWFTdGF0dXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEhhdW1lYVN0YXR1cygpOiB2b2lkIHtcbiAgICAvLyBNYXAgcHJvZ3Jlc3MgMC4uMSAtPiAyNC4wIGhycyBkb3duIHRvIDMuOSBocnNcbiAgICBjb25zdCBob3VycyA9IDI0LjAgLSB0aGlzLmhhdW1lYVByb2dyZXNzICogMjAuMTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdsYWI6aGF1bWVhJywge1xuICAgICAgcHJvZ3Jlc3M6IHRoaXMuaGF1bWVhUHJvZ3Jlc3MsXG4gICAgICBob3VyczogTnVtYmVyKGhvdXJzLnRvRml4ZWQoMSkpLFxuICAgICAgY29tcGxldGVkOiB0aGlzLmhhdW1lYUNvbXBsZXRlZFxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT0gU0VETkEgT1JCSVQgTUFQUEVSID09PT09XG5cbiAgcHVibGljIHN0YXJ0U2VkbmFMYWIoKTogdm9pZCB7XG4gICAgdGhpcy5zZWRuYVdheXBvaW50cyA9IFtdO1xuICAgIHRoaXMuc2VkbmFOZXh0SWR4ID0gMDtcbiAgICB0aGlzLnNlZG5hQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5zZWRuYU9yYml0QW5nbGUgPSBNYXRoLlBJICogMC45MjtcbiAgICB0aGlzLnNldE1vZGUoJ3NlZG5hX29yYml0Jyk7XG4gICAgdGhpcy5lbWl0U2VkbmFTdGF0dXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbG90TmV4dFNlZG5hV2F5cG9pbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSAhPT0gJ3NlZG5hX29yYml0JyB8fCB0aGlzLnNlZG5hQ29tcGxldGVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2VkbmFOZXh0SWR4IDwgdGhpcy5zZWRuYVdheXBvaW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2VkbmFXYXlwb2ludHNbdGhpcy5zZWRuYU5leHRJZHhdLmhpdCA9IHRydWU7XG4gICAgICBjb25zdCB3cCA9IHRoaXMuc2VkbmFXYXlwb2ludHNbdGhpcy5zZWRuYU5leHRJZHhdO1xuICAgICAgdGhpcy5zZWRuYU9yYml0QW5nbGUgPSB3cC5hbmdsZTtcbiAgICAgIHRoaXMuc2VkbmFOZXh0SWR4Kys7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd3YXlwb2ludCcsIDAuODUgKyAodGhpcy5zZWRuYU5leHRJZHggLyB0aGlzLnNlZG5hV2F5cG9pbnRzLmxlbmd0aCkgKiAwLjUpO1xuICAgICAgaWYgKHRoaXMuc2VkbmFOZXh0SWR4ID49IHRoaXMuc2VkbmFXYXlwb2ludHMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2VkbmFDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNwYXduQ29zbWljQ29uZmV0dGkodGhpcy5zdGFnZVggKyB0aGlzLnNlZG5hRWxsaXBzZS5jeCwgdGhpcy5zdGFnZVksIDUyKTtcbiAgICAgICAgc291bmQucGxheVNmeCgnc3RhbXBfb2snKTtcbiAgICAgICAgc291bmQucGxheVNmeCgnY29uZmV0dGknKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFNlZG5hU3RhdHVzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U2VkbmFTdGF0dXMoKTogdm9pZCB7XG4gICAgdGhpcy5idXMuZW1pdCgnbGFiOnNlZG5hJywge1xuICAgICAgcGxvdHRlZDogdGhpcy5zZWRuYU5leHRJZHgsXG4gICAgICB0b3RhbDogdGhpcy5zZWRuYVdheXBvaW50cy5sZW5ndGgsXG4gICAgICBjb21wbGV0ZWQ6IHRoaXMuc2VkbmFDb21wbGV0ZWRcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVMYWIoKTogTWluaUxhYlR5cGUge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdoYXVtZWFfc3BpbicpIHJldHVybiAnaGF1bWVhX3NwaW4nO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzZWRuYV9vcmJpdCcpIHJldHVybiAnc2VkbmFfb3JiaXQnO1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgLy8gPT09PT0gUE9JTlRFUiBJTlRFUkFDVElPTiBGT1IgQ0FOVkFTIExBQlMgPT09PT1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2hhdW1lYV9zcGluJyAmJiAhdGhpcy5oYXVtZWFDb21wbGV0ZWQpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkpO1xuICAgICAgaWYgKGRpc3QgPCB0aGlzLnN0YWdlUmFkaXVzICogMS40NSkge1xuICAgICAgICB0aGlzLmRyYWdTcGluQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5sYXN0UG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuYm9vc3RIYXVtZWFTcGluKDAuMTEpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnc2VkbmFfb3JiaXQnICYmICF0aGlzLnNlZG5hQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnRyeUhpdFNlZG5hV2F5cG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnaGF1bWVhX3NwaW4nICYmIHRoaXMuZHJhZ1NwaW5BY3RpdmUgJiYgIXRoaXMuaGF1bWVhQ29tcGxldGVkKSB7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHBvaW50ZXIueCAtIHRoaXMubGFzdFBvaW50ZXJYKTtcbiAgICAgIGlmIChkeCA+IDEyKSB7XG4gICAgICAgIHRoaXMubGFzdFBvaW50ZXJYID0gcG9pbnRlci54O1xuICAgICAgICB0aGlzLmJvb3N0SGF1bWVhU3BpbihNYXRoLm1pbigwLjA5LCBkeCAqIDAuMDAyMikpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnc2VkbmFfb3JiaXQnICYmIHBvaW50ZXIuaXNEb3duICYmICF0aGlzLnNlZG5hQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnRyeUhpdFNlZG5hV2F5cG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhZ1NwaW5BY3RpdmUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5SGl0U2VkbmFXYXlwb2ludChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VkbmFOZXh0SWR4ID49IHRoaXMuc2VkbmFXYXlwb2ludHMubGVuZ3RoKSByZXR1cm47XG4gICAgY29uc3Qgd3AgPSB0aGlzLnNlZG5hV2F5cG9pbnRzW3RoaXMuc2VkbmFOZXh0SWR4XTtcbiAgICBjb25zdCB3eCA9IHRoaXMuc3RhZ2VYICsgd3AueDtcbiAgICBjb25zdCB3eSA9IHRoaXMuc3RhZ2VZICsgd3AueTtcbiAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHd4LCB3eSk7XG4gICAgaWYgKGRpc3QgPCA0Nikge1xuICAgICAgdGhpcy5wbG90TmV4dFNlZG5hV2F5cG9pbnQoKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PSBDT1NNSUMgQ09ORkVUVEkgPT09PT1cblxuICBwdWJsaWMgc3Bhd25Db3NtaWNDb25mZXR0aSh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHg0ZGUyZmYsIDB4ZmJiZjI0LCAweDM0ZDM5OSwgMHhhNzhiZmEsIDB4ZmI3MTg1LCAweGZmZmZmZl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BlZWQgPSAxMTAgKyBNYXRoLnJhbmRvbSgpICogMjQwO1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdjb25mZXR0aV9zcGFyaycpXG4gICAgICAgIC5zZXREZXB0aCgyMClcbiAgICAgICAgLnNldFRpbnQocGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdKVxuICAgICAgICAuc2V0U2NhbGUoMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjg1KTtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIGdmeDogaW1nLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDYwLFxuICAgICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjY1XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PSBTSU1VTEFUSU9OIFVQREFURSA9PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gVHdpbmtsZSBzdGFyc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0dyA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogcy5zcGVlZCArIHMucGhhc2UpO1xuICAgICAgcy5vYmouc2V0QWxwaGEocy5iYXNlQWxwaGEgKiB0dyk7XG4gICAgfVxuXG4gICAgLy8gMi4gVGl0bGUgb3JiaXRhbCBzaG93Y2FzZVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudXBkYXRlVGl0bGVPcmJpdHMoZHQpO1xuICAgIH1cblxuICAgIC8vIDMuIFNjYW5uZXIgc3RhZ2VcbiAgICBpZiAodGhpcy5tb2RlID09PSAnc2Nhbm5lcicpIHtcbiAgICAgIHRoaXMudXBkYXRlU2Nhbm5lclN0YWdlKGR0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBIYXVtZWEgU3BpbiBMYWJcbiAgICBpZiAodGhpcy5tb2RlID09PSAnaGF1bWVhX3NwaW4nKSB7XG4gICAgICB0aGlzLnVwZGF0ZUhhdW1lYUxhYihkdCk7XG4gICAgfVxuXG4gICAgLy8gNS4gU2VkbmEgT3JiaXQgTWFwcGVyXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NlZG5hX29yYml0Jykge1xuICAgICAgdGhpcy51cGRhdGVTZWRuYUxhYihkdCk7XG4gICAgfVxuXG4gICAgLy8gNi4gU3RhbXAgYW5pbWF0aW9uIGVhc2luZ1xuICAgIGlmICh0aGlzLnN0YW1wVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnN0YW1wVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0YW1wVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCBjdXJTY2FsZSA9IHRoaXMuc3RhbXBDb250YWluZXIuc2NhbGVYO1xuICAgICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRTY2FsZShQaGFzZXIuTWF0aC5MaW5lYXIoY3VyU2NhbGUsIDEuMCwgTWF0aC5taW4oMSwgZHQgKiAxNCkpKTtcbiAgICAgIGlmICh0aGlzLnN0YW1wVGltZXIgPCAwLjI1KSB7XG4gICAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0QWxwaGEodGhpcy5zdGFtcFRpbWVyIC8gMC4yNSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGFtcFRpbWVyID09PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gQ29zbWljIGNvbmZldHRpIHBoeXNpY3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnZ4ICo9IDEgLSBkdCAqIDEuNDtcbiAgICAgIHAudnkgKz0gMjQwICogZHQ7XG4gICAgICBwLmdmeC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuZ2Z4LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5nZngucm90YXRpb24gKz0gcC5yb3RTcGVlZCAqIGR0O1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHAuZ2Z4LnNldEFscGhhKGFscGhhKTtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUaXRsZU9yYml0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoIC8gMTAwMCwgdGhpcy5zY2FsZS5oZWlnaHQgLyA2NDApO1xuICAgIGNvbnN0IGcgPSB0aGlzLnRpdGxlT3JiaXRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU29mdCBnbG93aW5nIFN1biBhdCBjZW50ZXJcbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgMC4xNik7XG4gICAgZy5maWxsQ2lyY2xlKDAsIDAsIDI2ICogc2NhbGVGYWN0b3IpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjg1KTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgMTEgKiBzY2FsZUZhY3Rvcik7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy50aXRsZVBsYW5ldHMpIHtcbiAgICAgIHAuYW5nbGUgKz0gcC5zcGVlZCAqIGR0O1xuICAgICAgY29uc3QgcnggPSBwLnJ4ICogc2NhbGVGYWN0b3I7XG4gICAgICBjb25zdCByeSA9IHAucnkgKiBzY2FsZUZhY3RvcjtcbiAgICAgIGNvbnN0IG94ID0gcC5vZmZzZXRYICogc2NhbGVGYWN0b3I7XG5cbiAgICAgIGcubGluZVN0eWxlKDEuMiwgcC5zcHJpdGUudGV4dHVyZS5rZXkgPT09ICdzZWRuYScgPyAweGZiNzE4NSA6IDB4NGRlMmZmLCAwLjI2KTtcbiAgICAgIGcuc3Ryb2tlRWxsaXBzZShveCwgMCwgcnggKiAyLCByeSAqIDIpO1xuXG4gICAgICBjb25zdCB4ID0gb3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHJ4O1xuICAgICAgY29uc3QgeSA9IE1hdGguc2luKHAuYW5nbGUpICogcnk7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNjYW5uZXJTdGFnZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU21vb3RoIGNvbnZleW9yIHNsaWRlLWluXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuc2NhblNsaWRlT2Zmc2V0KSA+IDAuNSkge1xuICAgICAgdGhpcy5zY2FuU2xpZGVPZmZzZXQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zY2FuU2xpZGVPZmZzZXQsIDAsIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2FuU2xpZGVPZmZzZXQgPSAwO1xuICAgIH1cblxuICAgIGxldCBzaGFrZVggPSAwO1xuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBkdCk7XG4gICAgICBzaGFrZVggPSBNYXRoLnNpbih0aGlzLnNoYWtlVGltZXIgKiA1MikgKiA5ICogKHRoaXMuc2hha2VUaW1lciAvIDAuMzUpO1xuICAgIH1cblxuICAgIHRoaXMuc3BlY2ltZW5TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zY2FuU2xpZGVPZmZzZXQgKyBzaGFrZVgsIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuOCkgKiA0KTtcbiAgICB0aGlzLnNwZWNpbWVuU3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4wODtcblxuICAgIGNvbnN0IGcgPSB0aGlzLnNjYW5uZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgciA9IHRoaXMuc3RhZ2VSYWRpdXM7XG4gICAgY29uc3QgYWNjZW50ID0gdGhpcy5zaGFrZVRpbWVyID4gMCA/IDB4ZmI3MTg1IDogdGhpcy5hY3RpdmVTcGVjaW1lbj8uYWNjZW50Q29sb3IgPz8gMHg0ZGUyZmY7XG5cbiAgICAvLyBPdXRlciB0ZWxlbWV0cnkgcmluZ1xuICAgIGcubGluZVN0eWxlKDEuNSwgYWNjZW50LCAwLjM1KTtcbiAgICBnLnN0cm9rZUNpcmNsZSgwLCAwLCByICogMS4xMik7XG5cbiAgICAvLyBSb3RhdGluZyBkYXNoZWQgc2Nhbm5lciBhcmNcbiAgICBjb25zdCBhcmNTdGFydCA9IHRoaXMuc2ltVGltZSAqIDAuNTU7XG4gICAgZy5saW5lU3R5bGUoMi41LCBhY2NlbnQsIDAuNzIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoMCwgMCwgciAqIDEuMCwgYXJjU3RhcnQsIGFyY1N0YXJ0ICsgMS4xKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoMCwgMCwgciAqIDEuMCwgYXJjU3RhcnQgKyBNYXRoLlBJLCBhcmNTdGFydCArIE1hdGguUEkgKyAxLjEpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSW5uZXIgc3VidGxlIG9yYml0YWwgbGFuZSBlbGxpcHNlXG4gICAgZy5saW5lU3R5bGUoMS4yLCAweDk0YTNiOCwgMC4yNSk7XG4gICAgZy5zdHJva2VFbGxpcHNlKDAsIDAsIHIgKiAyLjU1LCByICogMS4wNSk7XG5cbiAgICAvLyBWaXN1YWwgbmVpZ2hib3Job29kIGNsdWU6IGRlYnJpcyBiZWx0IHZzIGNsZWFyIGxhbmUgdnMgaG9zdCBtb29uIG9yYml0XG4gICAgaWYgKHRoaXMuYWN0aXZlU3BlY2ltZW4/Lmhhc0RlYnJpc0xhbmUpIHtcbiAgICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpc0RvdHMpIHtcbiAgICAgICAgZC5hbmdsZSArPSBkLnNwZWVkICogZHQ7XG4gICAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3MoZC5hbmdsZSkgKiAociAqIDEuMjQgKyBkLnJhZGl1c09mZnNldCk7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4oZC5hbmdsZSkgKiAociAqIDAuNTIgKyBkLnJhZGl1c09mZnNldCAqIDAuMzgpO1xuICAgICAgICBnLmZpbGxTdHlsZShkLmNvbG9yLCAwLjcyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGR4LCBkeSwgZC5zaXplKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlU3BlY2ltZW4/Lm9yYml0c0hvc3RCb2R5KSB7XG4gICAgICAvLyBTaG93IENoYXJvbiBvcmJpdGluZyBQbHV0byBiYXJ5Y2VudGVyIVxuICAgICAgY29uc3QgYnggPSAtciAqIDAuOTU7XG4gICAgICBjb25zdCBieSA9IC1yICogMC40MjtcbiAgICAgIHRoaXMuaG9zdE1pbmlTcHJpdGUuc2V0UG9zaXRpb24oYngsIGJ5KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgzNGQzOTksIDAuNTUpO1xuICAgICAgZy5saW5lQmV0d2VlbihieCwgYnksIHRoaXMuc3BlY2ltZW5TcHJpdGUueCwgdGhpcy5zcGVjaW1lblNwcml0ZS55KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgciAqIDEuMDYpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVTcGVjaW1lbj8uY3JpdGVyaWEuY2xlYXJlZE9yYml0KSB7XG4gICAgICAvLyBDcmlzcCBjbGVhciBnbG93aW5nIG9yYml0IGhhbG8gZm9yIE5lcHR1bmUhXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC41NSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoMCwgMCwgciAqIDIuNTUsIHIgKiAxLjA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhdW1lYUxhYihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuaGF1bWVhUHJvZ3Jlc3M7XG4gICAgLy8gU2xpZ2h0IGdlbnRsZSBkZWNheSBpZiBub3QgeWV0IGNvbXBsZXRlIHNvIHBsYXllciBmZWVscyBtb21lbnR1bSwgYnV0IG5ldmVyIGJlbG93IDBcbiAgICBpZiAoIXRoaXMuaGF1bWVhQ29tcGxldGVkICYmICF0aGlzLmRyYWdTcGluQWN0aXZlICYmIHAgPiAwKSB7XG4gICAgICB0aGlzLmhhdW1lYVByb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5oYXVtZWFQcm9ncmVzcyAtIGR0ICogMC4wNDUpO1xuICAgICAgdGhpcy5lbWl0SGF1bWVhU3RhdHVzKCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3BpblJhdGUgPSAwLjYgKyBwICogOC41O1xuICAgIHRoaXMuaGF1bWVhQW5nbGUgKz0gc3BpblJhdGUgKiBkdDtcblxuICAgIGNvbnN0IGJhc2VTY2FsZSA9IE1hdGgubWF4KDAuMzIsIE1hdGgubWluKDAuNjgsICh0aGlzLnN0YWdlUmFkaXVzICogMS40NSkgLyAzMjApKTtcbiAgICBjb25zdCBzdHJldGNoWCA9IDEuMCArIHAgKiAwLjU4O1xuICAgIGNvbnN0IHNxdWFzaFkgPSAxLjAgLSBwICogMC4yNztcblxuICAgIHRoaXMuaGF1bWVhU3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIHN0cmV0Y2hYLCBiYXNlU2NhbGUgKiBzcXVhc2hZKTtcbiAgICB0aGlzLmhhdW1lYVNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmhhdW1lYUFuZ2xlICogMC4yNSkgKiAwLjA4KTtcbiAgICAvLyBTdWJ0bGUgc2hpbW1lciBvZiBzdXJmYWNlIHNwaW5cbiAgICB0aGlzLmhhdW1lYVNwcml0ZS5zZXRGbGlwWChNYXRoLmNvcyh0aGlzLmhhdW1lYUFuZ2xlKSA8IDApO1xuXG4gICAgLy8gRHJhdyBIYXVtZWEncyBmYWludCBpY3kgcmluZyAoYmFjayBoYWxmIGJlaGluZCBwbGFuZXQsIGZyb250IGhhbGYgaW4gZnJvbnQhKVxuICAgIHRoaXMuaGF1bWVhUmluZ0JhY2suY2xlYXIoKTtcbiAgICB0aGlzLmhhdW1lYVJpbmdGcm9udC5jbGVhcigpO1xuICAgIHRoaXMuaGF1bWVhTW9vbnNHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHJpbmdBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKChwIC0gMC40NSkgLyAwLjU1LCAwLCAwLjkyKTtcbiAgICBjb25zdCByeCA9IHRoaXMuc3RhZ2VSYWRpdXMgKiAoMS4yOCArIHAgKiAwLjI0KTtcbiAgICBjb25zdCByeSA9IHRoaXMuc3RhZ2VSYWRpdXMgKiAwLjM0O1xuXG4gICAgaWYgKHJpbmdBbHBoYSA+IDAuMDIpIHtcbiAgICAgIHRoaXMuaGF1bWVhUmluZ0JhY2subGluZVN0eWxlKDUsIDB4NjdlOGY5LCByaW5nQWxwaGEgKiAwLjU1KTtcbiAgICAgIHRoaXMuaGF1bWVhUmluZ0JhY2suYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmhhdW1lYVJpbmdCYWNrLmFyYygwLCAwLCByeCwgTWF0aC5QSSwgTWF0aC5QSSAqIDIsIGZhbHNlKTtcbiAgICAgIHRoaXMuaGF1bWVhUmluZ0JhY2suc3Ryb2tlUGF0aCgpO1xuICAgICAgdGhpcy5oYXVtZWFSaW5nQmFjay5zZXRTY2FsZSgxLCByeSAvIHJ4KTtcblxuICAgICAgdGhpcy5oYXVtZWFSaW5nRnJvbnQubGluZVN0eWxlKDUsIDB4YmFlNmZkLCByaW5nQWxwaGEgKiAwLjg4KTtcbiAgICAgIHRoaXMuaGF1bWVhUmluZ0Zyb250LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5oYXVtZWFSaW5nRnJvbnQuYXJjKDAsIDAsIHJ4LCAwLCBNYXRoLlBJLCBmYWxzZSk7XG4gICAgICB0aGlzLmhhdW1lYVJpbmdGcm9udC5zdHJva2VQYXRoKCk7XG4gICAgICB0aGlzLmhhdW1lYVJpbmdGcm9udC5zZXRTY2FsZSgxLCByeSAvIHJ4KTtcblxuICAgICAgLy8gT3JiaXRpbmcgbW9vbnMgSGlcdTAyQkJpYWthICYgTmFtYWthXG4gICAgICBjb25zdCBtMWEgPSB0aGlzLnNpbVRpbWUgKiAxLjQ7XG4gICAgICBjb25zdCBtMmEgPSB0aGlzLnNpbVRpbWUgKiAyLjMgKyAyLjE7XG4gICAgICB0aGlzLmhhdW1lYU1vb25zR2Z4LmZpbGxTdHlsZSgweGUwZjJmZSwgcmluZ0FscGhhKTtcbiAgICAgIHRoaXMuaGF1bWVhTW9vbnNHZnguZmlsbENpcmNsZShNYXRoLmNvcyhtMWEpICogcnggKiAxLjE4LCBNYXRoLnNpbihtMWEpICogcnkgKiAxLjI1LCA1KTtcbiAgICAgIHRoaXMuaGF1bWVhTW9vbnNHZnguZmlsbFN0eWxlKDB4ZmVmMDhhLCByaW5nQWxwaGEgKiAwLjkpO1xuICAgICAgdGhpcy5oYXVtZWFNb29uc0dmeC5maWxsQ2lyY2xlKE1hdGguY29zKG0yYSkgKiByeCAqIDAuOTIsIE1hdGguc2luKG0yYSkgKiByeSAqIDAuOTIsIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gU3BpbiBndWlkZSByaW5nXG4gICAgdGhpcy5oYXVtZWFNb29uc0dmeC5saW5lU3R5bGUoMS41LCAweGZiYmYyNCwgMC4zNSArIHAgKiAwLjQpO1xuICAgIHRoaXMuaGF1bWVhTW9vbnNHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHRoaXMuc3RhZ2VSYWRpdXMgKiAxLjA1KTtcblxuICAgIHRoaXMuaGF1bWVhTGFiZWwuc2V0VGV4dChcbiAgICAgIHRoaXMuaGF1bWVhQ29tcGxldGVkXG4gICAgICAgID8gJzMuOWggSkFDT0JJIEVMTElQU09JRCBcdTIwMjIgUklORyAmIE1PT05TIFJFVkVBTEVEJ1xuICAgICAgICA6IHAgPiAwLjVcbiAgICAgICAgPyAnUklORyBFTUVSR0lORyBcdTIwMTQgS0VFUCBTUElOTklORyEnXG4gICAgICAgIDogJ0RSQUcgT1IgVEFQIFRPIFNQSU4gSEFVTUVBJ1xuICAgICk7XG4gICAgdGhpcy5oYXVtZWFMYWJlbC5zZXRDb2xvcih0aGlzLmhhdW1lYUNvbXBsZXRlZCA/ICcjMzRkMzk5JyA6ICcjNjdlOGY5Jyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNlZG5hTGFiKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcngsIHJ5LCBmb2N1c1gsIGZvY3VzWSB9ID0gdGhpcy5zZWRuYUVsbGlwc2U7XG4gICAgY29uc3QgZyA9IHRoaXMuc2VkbmFHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VuIGF0IGZvY3VzXG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuMjIpO1xuICAgIGcuZmlsbENpcmNsZShmb2N1c1gsIGZvY3VzWSwgMTgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmJiZjI0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoZm9jdXNYLCBmb2N1c1ksIDcpO1xuXG4gICAgLy8gMi4gTmVwdHVuZSBPcmJpdCAoMzAgQVUpICYgS3VpcGVyIEJlbHQgcmluZyAoMzBcdTIwMTM1MCBBVSkgXHUyMDE0IHRpbnkgaW5uZXIgY2lyY2xlIHRvIHNob3cgc2NhbGUhXG4gICAgY29uc3QgbmVwUiA9IE1hdGgubWF4KDIwLCByeCAqIDAuMTQpO1xuICAgIGNvbnN0IGtiUiA9IE1hdGgubWF4KDMwLCByeCAqIDAuMjEpO1xuICAgIGcubGluZVN0eWxlKDEuNiwgMHgzOGJkZjgsIDAuNyk7XG4gICAgZy5zdHJva2VDaXJjbGUoZm9jdXNYLCBmb2N1c1ksIG5lcFIpO1xuICAgIGcubGluZVN0eWxlKDUsIDB4NGRlMmZmLCAwLjE4KTtcbiAgICBnLnN0cm9rZUNpcmNsZShmb2N1c1gsIGZvY3VzWSwga2JSKTtcblxuICAgIC8vIDMuIEZhaW50IHRhcmdldCBndWlkZSBmb3IgU2VkbmEncyBleHRyZW1lIDExLDQwMC15ZWFyIGRldGFjaGVkIGVsbGlwc2VcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmI3MTg1LCAwLjI1KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDIsIHJ5ICogMik7XG5cbiAgICAvLyA0LiBEcmF3biBwbG90dGVkIHNlZ21lbnRzIGJldHdlZW4gaGl0IHdheXBvaW50c1xuICAgIGNvbnN0IGhpdENvdW50ID0gdGhpcy5zZWRuYU5leHRJZHg7XG4gICAgaWYgKGhpdENvdW50ID4gMSkge1xuICAgICAgZy5saW5lU3R5bGUoMy4yLCAweGZiNzE4NSwgMC45Mik7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXRDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHdwID0gdGhpcy5zZWRuYVdheXBvaW50c1tpXTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHdwLngsIHdwLnkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHdwLngsIHdwLnkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2VkbmFDb21wbGV0ZWQpIHtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlZG5hQ29tcGxldGVkKSB7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDM0ZDM5OSwgMC44NSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDIsIHJ5ICogMik7XG4gICAgICB0aGlzLnNlZG5hT3JiaXRBbmdsZSAtPSBkdCAqIDAuODU7XG4gICAgfVxuXG4gICAgLy8gNS4gUmVuZGVyIGludGVyYWN0aXZlIHdheXBvaW50c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zZWRuYVdheXBvaW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgd3AgPSB0aGlzLnNlZG5hV2F5cG9pbnRzW2ldO1xuICAgICAgY29uc3QgaXNOZXh0ID0gaSA9PT0gdGhpcy5zZWRuYU5leHRJZHggJiYgIXRoaXMuc2VkbmFDb21wbGV0ZWQ7XG4gICAgICBpZiAod3AuaGl0KSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzRkMzk5LCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHdwLngsIHdwLnksIDcpO1xuICAgICAgfSBlbHNlIGlmIChpc05leHQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxMyArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDYpICogNDtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZiYmYyNCwgMC45KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUod3AueCwgd3AueSwgcHVsc2UpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZiYmYyNCwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZSh3cC54LCB3cC55LCA4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg5NGEzYjgsIDAuNTUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZSh3cC54LCB3cC55LCA4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBQb3NpdGlvbiBTZWRuYSBzcHJpdGUgYWxvbmcgZWxsaXBzZVxuICAgIGNvbnN0IHN4ID0gY3ggKyBNYXRoLmNvcyh0aGlzLnNlZG5hT3JiaXRBbmdsZSkgKiByeDtcbiAgICBjb25zdCBzeSA9IGN5ICsgTWF0aC5zaW4odGhpcy5zZWRuYU9yYml0QW5nbGUpICogcnk7XG4gICAgdGhpcy5zZWRuYVNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBTcGVjaW1lbiwgVGllckluZm8gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUSUVSUzogVGllckluZm9bXSA9IFtcbiAge1xuICAgIHRpZXI6IDEsXG4gICAgdGl0bGU6ICdUaWVyIDE6IFRoZSAyMDA2IFBsYW5ldCBEZWJhdGUnLFxuICAgIHNob3J0TmFtZTogJ1RpZXIgMTogMjAwNiBEZWJhdGUnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGlzY292ZXJpbmcgRXJpcyBmb3JjZWQgYXN0cm9ub21lcnMgdG8gd3JpdGUgdGhlIDMgb2ZmaWNpYWwgSUFVIHBsYW5ldCBydWxlcy4nXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAyLFxuICAgIHRpdGxlOiAnVGllciAyOiBUaGUgS3VpcGVyIEJlbHQgWm9vJyxcbiAgICBzaG9ydE5hbWU6ICdUaWVyIDI6IEt1aXBlciBab28nLFxuICAgIGRlc2NyaXB0aW9uOiAnTWVldCBmYXN0LXNwaW5uaW5nIHJpbmdlZCBIYXVtZWEsIGZyb3N0eSBNYWtlbWFrZSwgcm9ja3kgQ2VyZXMsIGFuZCBnaWFudCBtb29uIENoYXJvbi4nXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAzLFxuICAgIHRpdGxlOiAnVGllciAzOiBUaGUgRGV0YWNoZWQgRnJvbnRpZXInLFxuICAgIHNob3J0TmFtZTogJ1RpZXIgMzogRGVlcCBGcm9udGllcicsXG4gICAgZGVzY3JpcHRpb246ICdFeHBsb3JlIGljeSBjb21ldHMgYW5kIGNoYXJ0IFNlZG5hXHUyMDE5cyBiaXphcnJlIDExLDQwMC15ZWFyIGRldGFjaGVkIG9yYml0LidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RW50cnk+ID0ge1xuICBpYXVfcnVsZXM6IHtcbiAgICBpZDogJ2lhdV9ydWxlcycsXG4gICAgdGVybTogJ1RoZSAzIElBVSBQbGFuZXQgUnVsZXMgKDIwMDYpJyxcbiAgICBraWNrZXI6ICdBc3Ryb25vbXkgQ29uY2VwdCBVbmxvY2tlZCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbiAyMDA2LCB0aGUgSW50ZXJuYXRpb25hbCBBc3Ryb25vbWljYWwgVW5pb24gZGVmaW5lZCBhIGZ1bGwgUGxhbmV0IHdpdGggMyBzaW1wbGUgdGVzdHM6ICgxKSBpdCBvcmJpdHMgdGhlIFN1biBkaXJlY3RseSwgKDIpIGl0cyBncmF2aXR5IHB1bGxzIGl0IGludG8gYSByb3VuZCBzaGFwZSwgYW5kICgzKSBpdCBoYXMgY2xlYXJlZCBpdHMgb3JiaXRhbCBuZWlnaGJvcmhvb2Qgb2Ygcml2YWwgZGVicmlzLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdUaGluayBvZiBhIFBsYW5ldCBsaWtlIGEgc25vd3Bsb3cgdGhhdCBjbGVhcmVkIGl0cyB3aG9sZSBsYW5lXHUyMDE0d2hpbGUgYSBEd2FyZiBQbGFuZXQgaXMgYSByb3VuZCBjYXIgc2hhcmluZyBhIGJ1c3kgaGlnaHdheSEnXG4gIH0sXG4gIGNsZWFyZWRfbmVpZ2hib3Job29kOiB7XG4gICAgaWQ6ICdjbGVhcmVkX25laWdoYm9yaG9vZCcsXG4gICAgdGVybTogJ0NsZWFyZWQgSXRzIE9yYml0YWwgTmVpZ2hib3Job29kJyxcbiAgICBraWNrZXI6ICdJQVUgQ3JpdGVyaW9uICMzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgZnVsbCBwbGFuZXQgaXMgc28gbWFzc2l2ZSB0aGF0IGl0cyBncmF2aXR5IHN3ZWVwcyB1cCwgZmxpbmdzIGF3YXksIG9yIGNhcHR1cmVzIGFsbW9zdCBldmVyeSBvdGhlciBiaWcgb2JqZWN0IGFsb25nIGl0cyBwYXRoIGFyb3VuZCB0aGUgU3VuLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdOZXB0dW5lIHdlaWdocyB0aG91c2FuZHMgb2YgdGltZXMgbW9yZSB0aGFuIGFsbCBuZWFyYnkgS3VpcGVyIEJlbHQgb2JqZWN0cyBjb21iaW5lZCwgc28gaXRzIGxhbmUgaXMgY2xlYXIuIFBsdXRvIHNoYXJlcyBpdHMgbGFuZSB3aXRoIHRob3VzYW5kcyBvZiBpY3kgY291c2lucy4nXG4gIH0sXG4gIGh5ZHJvc3RhdGljX2VxdWlsaWJyaXVtOiB7XG4gICAgaWQ6ICdoeWRyb3N0YXRpY19lcXVpbGlicml1bScsXG4gICAgdGVybTogJ0h5ZHJvc3RhdGljIEVxdWlsaWJyaXVtIChSb3VuZG5lc3MpJyxcbiAgICBraWNrZXI6ICdJQVUgQ3JpdGVyaW9uICMyJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1doZW4gYSBzcGFjZSBib2R5IGhhcyBlbm91Z2ggbWFzcywgaXRzIG93biBncmF2aXR5IHB1bGxzIGVxdWFsbHkgZnJvbSBldmVyeSBkaXJlY3Rpb24gdG93YXJkIHRoZSBjZW50ZXJcdTIwMTRjcnVzaGluZyBqYWdnZWQgcm9jayBhbmQgaWNlIGludG8gYSBzbW9vdGggc3BoZXJlIChvciBzcGlubmluZyBvdmFsKS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnU21hbGwgYXN0ZXJvaWRzIGxpa2UgVmVzdGEgYXJlIGxpa2UgcmlnaWQgcGViYmxlcyB0aGF0IHN0YXkgbHVtcHk7IGJpZ2dlciB3b3JsZHMgbGlrZSBDZXJlcyBvciBQbHV0byBhY3QgbGlrZSBzb2Z0IGNsYXkgc3F1ZWV6ZWQgaW50byBhIGJhbGwuJ1xuICB9LFxuICBqYWNvYmlfZWxsaXBzb2lkOiB7XG4gICAgaWQ6ICdqYWNvYmlfZWxsaXBzb2lkJyxcbiAgICB0ZXJtOiAnSmFjb2JpIEVsbGlwc29pZCAmIER3YXJmIFBsYW5ldCBSaW5nJyxcbiAgICBraWNrZXI6ICdIYXVtZWEgU3BpbiBEaXNjb3ZlcnknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSGF1bWVhIGNvbXBsZXRlcyBhIGZ1bGwgc3BpbiBpbiBqdXN0IDMuOSBob3Vyc1x1MjAxNGZhc3RlciB0aGFuIGFueSBvdGhlciBsYXJnZSBTb2xhciBTeXN0ZW0gYm9keSEgVGhhdCByYXBpZCBzcGluIHN0cmV0Y2hlcyBpdCBpbnRvIGFuIGVnZy1zaGFwZWQgSmFjb2JpIGVsbGlwc29pZCBhbmQgaGVscGVkIGZvcm0gYSBjcmlzcCBpY3kgcmluZyBhcm91bmQgaXQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1NwaW4gYSBiYWxsIG9mIHBpenphIGRvdWdoIGZhc3QgZW5vdWdoIGFuZCBpdHMgZXF1YXRvciBidWxnZXMgb3V0d2FyZFx1MjAxNEhhdW1lYSBpcyBkb2luZyB0aGF0IHdpdGggc29saWQgcm9jayBhbmQgd2F0ZXIgaWNlISdcbiAgfSxcbiAgZGV0YWNoZWRfb3JiaXQ6IHtcbiAgICBpZDogJ2RldGFjaGVkX29yYml0JyxcbiAgICB0ZXJtOiAnRGV0YWNoZWQgRWxsaXB0aWNhbCBPcmJpdCcsXG4gICAga2lja2VyOiAnU2VkbmEgRnJvbnRpZXIgRGlzY292ZXJ5JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1NlZG5hIGZvbGxvd3MgYSB3aWxkbHkgc3RyZXRjaGVkIDExLDQwMC15ZWFyIG9yYml0IGZyb20gNzYgQVUgb3V0IHRvIDkzNyBBVS4gRXZlbiBhdCBpdHMgY2xvc2VzdCBwb2ludCwgaXQgc3RheXMgZmFyIGJleW9uZCBOZXB0dW5lXHUyMDE0c28gTmVwdHVuZVx1MjAxOXMgZ3Jhdml0eSBjYW4gbmV2ZXIgdHVnIGl0LicsXG4gICAgYW5hbG9neTpcbiAgICAgICdJZiBOZXB0dW5lXHUyMDE5cyBvcmJpdCB3ZXJlIGEgZGlubmVyIHBsYXRlLCBTZWRuYVx1MjAxOXMgcGF0aCB3b3VsZCBsb29wIGFsbCB0aGUgd2F5IGFjcm9zcyB0aGUgZGluaW5nIHJvb20gYW5kIGJhY2shJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgU1BFQ0lNRU5TOiBTcGVjaW1lbltdID0gW1xuICB7XG4gICAgaWQ6ICdwbHV0bycsXG4gICAgY29kZTogJ0tCTy0xMzQzNDAnLFxuICAgIG5hbWU6ICdQbHV0bycsXG4gICAgc3ByaXRlS2V5OiAncGx1dG8nLFxuICAgIHRpZXI6IDEsXG4gICAgcmVnaW9uOiAnS3VpcGVyIEJlbHQgXHUyMDIyIDM5LjUgQVUnLFxuICAgIGRpc3RhbmNlQXU6ICczOS41IEFVJyxcbiAgICBkaWFtZXRlckttOiAnMiwzNzcga20nLFxuICAgIG9yYml0UGVyaW9kOiAnMjQ4IHlycycsXG4gICAgc2hhcGVMYWJlbDogJ1JvdW5kIFNwaGVyZScsXG4gICAgbGFuZUxhYmVsOiAnQ3Jvd2RlZCBLdWlwZXIgQmVsdCcsXG4gICAgY2x1ZTogJ09yYml0cyB0aGUgU3VuIGRpcmVjdGx5IGFuZCBpcyBwdWxsZWQgcm91bmQgYnkgZ3Jhdml0eSwgd2l0aCBhIGJyaWdodCBuaXRyb2dlbi1pY2UgaGVhcnRcdTIwMTRidXQgc2hhcmVzIHRoZSBLdWlwZXIgQmVsdCB3aXRoIHRob3VzYW5kcyBvZiBpY3kgbmVpZ2hib3JzLicsXG4gICAgZnVuRmFjdDogJ1BsdXRvXHUyMDE5cyBmYW1vdXMgaGVhcnQtc2hhcGVkIGdsYWNpZXIsIFRvbWJhdWdoIFJlZ2lvLCBpcyBtYWRlIG9mIHNsb3dseSBjb252ZWN0aW5nIGZyb3plbiBuaXRyb2dlbiEnLFxuICAgIGNyaXRlcmlhOiB7IG9yYml0c1N1bjogdHJ1ZSwgaXNSb3VuZDogdHJ1ZSwgY2xlYXJlZE9yYml0OiBmYWxzZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnZHdhcmZfcGxhbmV0JyxcbiAgICBzdGFtcExhYmVsOiAnRFdBUkYgUExBTkVUIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDEwMCxcbiAgICBoYXNEZWJyaXNMYW5lOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweGZiYmYyNCxcbiAgICBhY2NlbnRIZXg6ICcjZmJiZjI0J1xuICB9LFxuICB7XG4gICAgaWQ6ICduZXB0dW5lJyxcbiAgICBjb2RlOiAnU09MLTA4JyxcbiAgICBuYW1lOiAnTmVwdHVuZScsXG4gICAgc3ByaXRlS2V5OiAnbmVwdHVuZScsXG4gICAgdGllcjogMSxcbiAgICByZWdpb246ICdPdXRlciBTeXN0ZW0gXHUyMDIyIDMwLjEgQVUnLFxuICAgIGRpc3RhbmNlQXU6ICczMC4xIEFVJyxcbiAgICBkaWFtZXRlckttOiAnNDksMjQ0IGttJyxcbiAgICBvcmJpdFBlcmlvZDogJzE2NSB5cnMnLFxuICAgIHNoYXBlTGFiZWw6ICdSb3VuZCBJY2UgR2lhbnQnLFxuICAgIGxhbmVMYWJlbDogJ0NsZWFyZWQgT3JiaXQgTGFuZScsXG4gICAgY2x1ZTogJ09yYml0cyB0aGUgU3VuIGRpcmVjdGx5LCBpcyBtYXNzaXZlbHkgcm91bmQsIGFuZCBpdHMgaHVnZSBncmF2aXR5IGNvbXBsZXRlbHkgZG9taW5hdGVzIGFuZCBjbGVhcnMgaXRzIG9yYml0YWwgcGF0aC4nLFxuICAgIGZ1bkZhY3Q6ICdOZXB0dW5lXHUyMDE5cyBncmF2aXR5IHNoZXBoZXJkcyB0aGUgaW5uZXIgZWRnZSBvZiB0aGUgS3VpcGVyIEJlbHQgYW5kIGxvY2tzIFBsdXRvIGludG8gYSAyOjMgb3JiaXRhbCByZXNvbmFuY2UuJyxcbiAgICBjcml0ZXJpYTogeyBvcmJpdHNTdW46IHRydWUsIGlzUm91bmQ6IHRydWUsIGNsZWFyZWRPcmJpdDogdHJ1ZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAncGxhbmV0JyxcbiAgICBzdGFtcExhYmVsOiAnUExBTkVUIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDEwMCxcbiAgICBoYXNEZWJyaXNMYW5lOiBmYWxzZSxcbiAgICBhY2NlbnRDb2xvcjogMHgzOGJkZjgsXG4gICAgYWNjZW50SGV4OiAnIzM4YmRmOCcsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdjbGVhcmVkX25laWdoYm9yaG9vZCdcbiAgfSxcbiAge1xuICAgIGlkOiAnZXJpcycsXG4gICAgY29kZTogJ1NETy0xMzYxOTknLFxuICAgIG5hbWU6ICdFcmlzJyxcbiAgICBzcHJpdGVLZXk6ICdlcmlzJyxcbiAgICB0aWVyOiAxLFxuICAgIHJlZ2lvbjogJ1NjYXR0ZXJlZCBEaXNjIFx1MjAyMiA2Ny44IEFVJyxcbiAgICBkaXN0YW5jZUF1OiAnNjcuOCBBVScsXG4gICAgZGlhbWV0ZXJLbTogJzIsMzI2IGttJyxcbiAgICBvcmJpdFBlcmlvZDogJzU1OSB5cnMnLFxuICAgIHNoYXBlTGFiZWw6ICdSb3VuZCBJY2UgV29ybGQnLFxuICAgIGxhbmVMYWJlbDogJ0Nyb3dkZWQgU2NhdHRlcmVkIERpc2MnLFxuICAgIGNsdWU6ICdQbHV0b1x1MjAxOXMgbmVhci10d2luIGluIHNpemUgYW5kIGV2ZW4gbW9yZSBtYXNzaXZlISBEaXNjb3ZlcmluZyBFcmlzIGluIDIwMDUgc3BhcmtlZCB0aGUgMjAwNiBJQVUgcGxhbmV0IGRlZmluaXRpb24uIFNoYXJlcyBpdHMgaWN5IHpvbmUgd2l0aCBvdGhlciBzY2F0dGVyZWQgYm9kaWVzLicsXG4gICAgZnVuRmFjdDogJ0VyaXMgaXMgc28gY29sZCAoXHUyMjEyMjQzXHUwMEIwQykgdGhhdCBpdHMgdGhpbiBhdG1vc3BoZXJlIGZyZWV6ZXMgZGlyZWN0bHkgb250byB0aGUgZ3JvdW5kIGFzIHJlZmxlY3RpdmUgd2hpdGUgZnJvc3QuJyxcbiAgICBjcml0ZXJpYTogeyBvcmJpdHNTdW46IHRydWUsIGlzUm91bmQ6IHRydWUsIGNsZWFyZWRPcmJpdDogZmFsc2UgfSxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ2R3YXJmX3BsYW5ldCcsXG4gICAgc3RhbXBMYWJlbDogJ0RXQVJGIFBMQU5FVCBWRVJJRklFRCcsXG4gICAgcmV3YXJkUmVwOiAxMjAsXG4gICAgaGFzRGVicmlzTGFuZTogdHJ1ZSxcbiAgICBhY2NlbnRDb2xvcjogMHg2N2U4ZjksXG4gICAgYWNjZW50SGV4OiAnIzY3ZThmOSdcbiAgfSxcbiAge1xuICAgIGlkOiAndmVzdGEnLFxuICAgIGNvZGU6ICdBU1QtMDAwMDQnLFxuICAgIG5hbWU6ICc0IFZlc3RhJyxcbiAgICBzcHJpdGVLZXk6ICd2ZXN0YScsXG4gICAgdGllcjogMSxcbiAgICByZWdpb246ICdBc3Rlcm9pZCBCZWx0IFx1MjAyMiAyLjM2IEFVJyxcbiAgICBkaXN0YW5jZUF1OiAnMi4zNiBBVScsXG4gICAgZGlhbWV0ZXJLbTogJzUyNSBrbScsXG4gICAgb3JiaXRQZXJpb2Q6ICczLjYgeXJzJyxcbiAgICBzaGFwZUxhYmVsOiAnTHVtcHkgJiBJcnJlZ3VsYXInLFxuICAgIGxhbmVMYWJlbDogJ0Nyb3dkZWQgQXN0ZXJvaWQgQmVsdCcsXG4gICAgY2x1ZTogJ09yYml0cyB0aGUgU3VuIGluc2lkZSB0aGUgQXN0ZXJvaWQgQmVsdCwgYnV0IGxhY2tzIGVub3VnaCBncmF2aXR5IHRvIGNydXNoIGl0cyBqYWdnZWQgcm9ja3kgcmlkZ2VzIGFuZCBnaWFudCBpbXBhY3QgYmFzaW4gaW50byBhIHJvdW5kIHNwaGVyZS4nLFxuICAgIGZ1bkZhY3Q6ICdWZXN0YVx1MjAxOXMgc291dGgtcG9sZSBjcmF0ZXIgUmhlYXNpbHZpYSBpcyBuZWFybHkgNTAwIGttIHdpZGVcdTIwMTRhbG1vc3QgYXMgd2lkZSBhcyBWZXN0YSBpdHNlbGYhJyxcbiAgICBjcml0ZXJpYTogeyBvcmJpdHNTdW46IHRydWUsIGlzUm91bmQ6IGZhbHNlLCBjbGVhcmVkT3JiaXQ6IGZhbHNlIH0sXG4gICAgY2xhc3NpZmljYXRpb246ICdzbWFsbF9ib2R5JyxcbiAgICBzdGFtcExhYmVsOiAnU01BTEwgQk9EWSBWRVJJRklFRCcsXG4gICAgcmV3YXJkUmVwOiAxMTAsXG4gICAgaGFzRGVicmlzTGFuZTogdHJ1ZSxcbiAgICBhY2NlbnRDb2xvcjogMHhhNzhiZmEsXG4gICAgYWNjZW50SGV4OiAnI2E3OGJmYScsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdoeWRyb3N0YXRpY19lcXVpbGlicml1bSdcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VyZXMnLFxuICAgIGNvZGU6ICdBU1QtMDAwMDEnLFxuICAgIG5hbWU6ICdDZXJlcycsXG4gICAgc3ByaXRlS2V5OiAnY2VyZXMnLFxuICAgIHRpZXI6IDIsXG4gICAgcmVnaW9uOiAnQXN0ZXJvaWQgQmVsdCBcdTIwMjIgMi43NyBBVScsXG4gICAgZGlzdGFuY2VBdTogJzIuNzcgQVUnLFxuICAgIGRpYW1ldGVyS206ICc5Mzkga20nLFxuICAgIG9yYml0UGVyaW9kOiAnNC42IHlycycsXG4gICAgc2hhcGVMYWJlbDogJ1JvdW5kIFNwaGVyZScsXG4gICAgbGFuZUxhYmVsOiAnQ3Jvd2RlZCBBc3Rlcm9pZCBCZWx0JyxcbiAgICBjbHVlOiAnVGhlIGxhcmdlc3Qgb2JqZWN0IGluIHRoZSBBc3Rlcm9pZCBCZWx0XHUyMDE0bWFzc2l2ZSBlbm91Z2ggZm9yIGdyYXZpdHkgdG8gcHVsbCBpdCByb3VuZCwgeWV0IGl0IHN0aWxsIHNoYXJlcyB0aGUgYmVsdCB3aXRoIG1pbGxpb25zIG9mIHJvY2t5IGFzdGVyb2lkcy4nLFxuICAgIGZ1bkZhY3Q6ICdUaGUgYnJpZ2h0IHdoaXRlIHNwb3RzIGluIENlcmVzXHUyMDE5cyBPY2NhdG9yIENyYXRlciBhcmUgc2FsdHkgbWluZXJhbCBkZXBvc2l0cyBsZWZ0IGJlaGluZCBieSBhbmNpZW50IGljeSBicmluZXMuJyxcbiAgICBjcml0ZXJpYTogeyBvcmJpdHNTdW46IHRydWUsIGlzUm91bmQ6IHRydWUsIGNsZWFyZWRPcmJpdDogZmFsc2UgfSxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ2R3YXJmX3BsYW5ldCcsXG4gICAgc3RhbXBMYWJlbDogJ0RXQVJGIFBMQU5FVCBWRVJJRklFRCcsXG4gICAgcmV3YXJkUmVwOiAxMjAsXG4gICAgaGFzRGVicmlzTGFuZTogdHJ1ZSxcbiAgICBhY2NlbnRDb2xvcjogMHg5NGEzYjgsXG4gICAgYWNjZW50SGV4OiAnIzk0YTNiOCdcbiAgfSxcbiAge1xuICAgIGlkOiAnaGF1bWVhJyxcbiAgICBjb2RlOiAnS0JPLTEzNjEwOCcsXG4gICAgbmFtZTogJ0hhdW1lYScsXG4gICAgc3ByaXRlS2V5OiAnaGF1bWVhJyxcbiAgICB0aWVyOiAyLFxuICAgIHJlZ2lvbjogJ0t1aXBlciBCZWx0IFx1MjAyMiA0My4yIEFVJyxcbiAgICBkaXN0YW5jZUF1OiAnNDMuMiBBVScsXG4gICAgZGlhbWV0ZXJLbTogJ34xLDU2MCBrbScsXG4gICAgb3JiaXRQZXJpb2Q6ICcyODQgeXJzJyxcbiAgICBzaGFwZUxhYmVsOiAnU3Bpbm5pbmcgRWxsaXBzb2lkJyxcbiAgICBsYW5lTGFiZWw6ICdDcm93ZGVkIEt1aXBlciBCZWx0JyxcbiAgICBjbHVlOiAnT3JiaXRzIHRoZSBTdW4gaW4gdGhlIEt1aXBlciBCZWx0LiBJdHMgMy45LWhvdXIgc3BpbiBzdHJldGNoZXMgaXRzIHJvdW5kIGVxdWlsaWJyaXVtIHNoYXBlIGludG8gYW4gZWdnLWxpa2UgZWxsaXBzb2lkIHN1cnJvdW5kZWQgYnkgYSBmYWludCByaW5nIScsXG4gICAgZnVuRmFjdDogJ0hhdW1lYSBpcyB0aGUgZmlyc3Qga25vd24gS3VpcGVyIEJlbHQgb2JqZWN0IGRpc2NvdmVyZWQgdG8gaGF2ZSBpdHMgb3duIHBsYW5ldGFyeSByaW5nXHUyMDE0cGx1cyB0d28gaWN5IG1vb25zLCBIaVx1MDJCQmlha2EgYW5kIE5hbWFrYSEnLFxuICAgIGNyaXRlcmlhOiB7IG9yYml0c1N1bjogdHJ1ZSwgaXNSb3VuZDogdHJ1ZSwgY2xlYXJlZE9yYml0OiBmYWxzZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnZHdhcmZfcGxhbmV0JyxcbiAgICBzdGFtcExhYmVsOiAnRFdBUkYgUExBTkVUIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDE1MCxcbiAgICBoYXNEZWJyaXNMYW5lOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweDM4YmRmOCxcbiAgICBhY2NlbnRIZXg6ICcjMzhiZGY4JyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ2phY29iaV9lbGxpcHNvaWQnLFxuICAgIG1pbmlMYWI6ICdoYXVtZWFfc3BpbidcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFrZW1ha2UnLFxuICAgIGNvZGU6ICdLQk8tMTM2NDcyJyxcbiAgICBuYW1lOiAnTWFrZW1ha2UnLFxuICAgIHNwcml0ZUtleTogJ21ha2VtYWtlJyxcbiAgICB0aWVyOiAyLFxuICAgIHJlZ2lvbjogJ0t1aXBlciBCZWx0IFx1MjAyMiA0NS44IEFVJyxcbiAgICBkaXN0YW5jZUF1OiAnNDUuOCBBVScsXG4gICAgZGlhbWV0ZXJLbTogJzEsNDMwIGttJyxcbiAgICBvcmJpdFBlcmlvZDogJzMwNiB5cnMnLFxuICAgIHNoYXBlTGFiZWw6ICdSb3VuZCBJY2UgV29ybGQnLFxuICAgIGxhbmVMYWJlbDogJ0Nyb3dkZWQgS3VpcGVyIEJlbHQnLFxuICAgIGNsdWU6ICdPcmJpdHMgdGhlIFN1biBkaXJlY3RseSBhcyBhIGJyaWdodCwgcm91bmQgY29wcGVyLWZyb3N0ZWQgd29ybGQgaW4gdGhlIGNsYXNzaWNhbCBLdWlwZXIgQmVsdCBhbG9uZ3NpZGUgdGhvdXNhbmRzIG9mIGljeSBuZWlnaGJvcnMuJyxcbiAgICBmdW5GYWN0OiAnTWFrZW1ha2UgaXMgdGhlIHNlY29uZC1icmlnaHRlc3Qgb2JqZWN0IGluIHRoZSBLdWlwZXIgQmVsdCBhZnRlciBQbHV0byBhbmQgd2FzIG5hbWVkIGFmdGVyIHRoZSBjcmVhdGlvbiBkZWl0eSBvZiBSYXBhIE51aS4nLFxuICAgIGNyaXRlcmlhOiB7IG9yYml0c1N1bjogdHJ1ZSwgaXNSb3VuZDogdHJ1ZSwgY2xlYXJlZE9yYml0OiBmYWxzZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnZHdhcmZfcGxhbmV0JyxcbiAgICBzdGFtcExhYmVsOiAnRFdBUkYgUExBTkVUIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDEzMCxcbiAgICBoYXNEZWJyaXNMYW5lOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweGY5NzMxNixcbiAgICBhY2NlbnRIZXg6ICcjZjk3MzE2J1xuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFyb24nLFxuICAgIGNvZGU6ICdQTFUtSScsXG4gICAgbmFtZTogJ0NoYXJvbicsXG4gICAgc3ByaXRlS2V5OiAnY2hhcm9uJyxcbiAgICB0aWVyOiAyLFxuICAgIHJlZ2lvbjogJ1BsdXRvIFN5c3RlbSBcdTIwMjIgMzkuNSBBVScsXG4gICAgZGlzdGFuY2VBdTogJzM5LjUgQVUnLFxuICAgIGRpYW1ldGVyS206ICcxLDIxMiBrbScsXG4gICAgb3JiaXRQZXJpb2Q6ICc2LjQgZGF5cyAoUGx1dG8pJyxcbiAgICBzaGFwZUxhYmVsOiAnUm91bmQgU3BoZXJlJyxcbiAgICBsYW5lTGFiZWw6ICdPcmJpdHMgUGx1dG8nLFxuICAgIGNsdWU6ICdMYXJnZSBhbmQgcm91bmQgZW5vdWdoIGZvciBoeWRyb3N0YXRpYyBlcXVpbGlicml1bVx1MjAxNGJ1dCB3YXRjaCBDcml0ZXJpb24gIzEhIENoYXJvbiBvcmJpdHMgUGx1dG8gKHRoZWlyIHNoYXJlZCBjZW50ZXIgb2YgbWFzcyksIG5vdCB0aGUgU3VuIGRpcmVjdGx5LicsXG4gICAgZnVuRmFjdDogJ0NoYXJvblx1MjAxOXMgZGFyayByZWQgbm9ydGggcG9sZSAoXHUyMDFDTW9yZG9yIE1hY3VsYVx1MjAxRCkgaXMgc3RhaW5lZCBieSBtZXRoYW5lIGdhcyBlc2NhcGluZyBmcm9tIFBsdXRvXHUyMDE5cyBhdG1vc3BoZXJlIScsXG4gICAgY3JpdGVyaWE6IHsgb3JiaXRzU3VuOiBmYWxzZSwgaXNSb3VuZDogdHJ1ZSwgY2xlYXJlZE9yYml0OiBmYWxzZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnbW9vbicsXG4gICAgc3RhbXBMYWJlbDogJ01PT04gVkVSSUZJRUQnLFxuICAgIHJld2FyZFJlcDogMTQwLFxuICAgIGhhc0RlYnJpc0xhbmU6IGZhbHNlLFxuICAgIG9yYml0c0hvc3RCb2R5OiAnUGx1dG8nLFxuICAgIGFjY2VudENvbG9yOiAweDM0ZDM5OSxcbiAgICBhY2NlbnRIZXg6ICcjMzRkMzk5J1xuICB9LFxuICB7XG4gICAgaWQ6ICdoYWxsZXknLFxuICAgIGNvZGU6ICcxUC9IQUxMRVknLFxuICAgIG5hbWU6ICdDb21ldCBIYWxsZXknLFxuICAgIHNwcml0ZUtleTogJ2hhbGxleScsXG4gICAgdGllcjogMyxcbiAgICByZWdpb246ICdPdXRlclx1MjAxM0lubmVyIE9yYml0JyxcbiAgICBkaXN0YW5jZUF1OiAnMC42XHUyMDEzMzUgQVUnLFxuICAgIGRpYW1ldGVyS206ICcxNSBcdTAwRDcgOCBrbScsXG4gICAgb3JiaXRQZXJpb2Q6ICc3NiB5cnMnLFxuICAgIHNoYXBlTGFiZWw6ICdQZWFudXQtU2hhcGVkIENvcmUnLFxuICAgIGxhbmVMYWJlbDogJ0Nyb3NzZXMgUGxhbmV0YXJ5IExhbmVzJyxcbiAgICBjbHVlOiAnT3JiaXRzIHRoZSBTdW4gb24gYSBsb25nIGVsbGlwdGljYWwgbG9vcCwgYnV0IGl0cyB0aW55IDE1LWttIGljeSBudWNsZXVzIGhhcyBmYXIgdG9vIGxpdHRsZSBncmF2aXR5IHRvIGJlY29tZSByb3VuZCBvciBjbGVhciBhbnkgb3JiaXRhbCBsYW5lLicsXG4gICAgZnVuRmFjdDogJ0hhbGxleVx1MjAxOXMgbnVjbGV1cyBpcyBkYXJrZXIgdGhhbiBjb2FsXHUyMDE0aXQgb25seSBsb29rcyBicmlnaHQgbmVhciB0aGUgU3VuIHdoZW4gc3VubGlnaHQgdmFwb3JpemVzIGl0cyBpY2UgaW50byBhIGdsb3dpbmcgY29tYSBhbmQgdGFpbC4nLFxuICAgIGNyaXRlcmlhOiB7IG9yYml0c1N1bjogdHJ1ZSwgaXNSb3VuZDogZmFsc2UsIGNsZWFyZWRPcmJpdDogZmFsc2UgfSxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ3NtYWxsX2JvZHknLFxuICAgIHN0YW1wTGFiZWw6ICdTTUFMTCBCT0RZIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDEzMCxcbiAgICBoYXNEZWJyaXNMYW5lOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweGMwODRmYyxcbiAgICBhY2NlbnRIZXg6ICcjYzA4NGZjJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzZWRuYScsXG4gICAgY29kZTogJ0RFVC05MDM3NycsXG4gICAgbmFtZTogJ1NlZG5hJyxcbiAgICBzcHJpdGVLZXk6ICdzZWRuYScsXG4gICAgdGllcjogMyxcbiAgICByZWdpb246ICdEZXRhY2hlZCBEaXNjIFx1MjAyMiA3Nlx1MjAxMzkzNyBBVScsXG4gICAgZGlzdGFuY2VBdTogJzc2XHUyMDEzOTM3IEFVJyxcbiAgICBkaWFtZXRlckttOiAnfjEsMDAwIGttJyxcbiAgICBvcmJpdFBlcmlvZDogJzExLDQwMCB5cnMnLFxuICAgIHNoYXBlTGFiZWw6ICdSb3VuZCBDcmltc29uIFdvcmxkJyxcbiAgICBsYW5lTGFiZWw6ICdEZXRhY2hlZCBPdXRlciBGcm9udGllcicsXG4gICAgY2x1ZTogJ09yYml0cyB0aGUgU3VuIG9uIGEgbWluZC1iZW5kaW5nIDExLDQwMC15ZWFyIGRldGFjaGVkIGVsbGlwc2UhIE1hc3NpdmUgZW5vdWdoIHRvIGJlIHJvdW5kLCBidXQgZmFyIHRvbyBzbWFsbCB0byBjbGVhciB0aGUgdmFzdCBvdXRlciBmcm9udGllci4nLFxuICAgIGZ1bkZhY3Q6ICdTZWRuYSBpcyBvbmUgb2YgdGhlIHJlZGRlc3Qgb2JqZWN0cyBpbiB0aGUgU29sYXIgU3lzdGVtIGFuZCB3b25cdTIwMTl0IHJlYWNoIGl0cyBjbG9zZXN0IHBvaW50IHRvIHRoZSBTdW4gYWdhaW4gdW50aWwgdGhlIHllYXIgMjA3Ni4nLFxuICAgIGNyaXRlcmlhOiB7IG9yYml0c1N1bjogdHJ1ZSwgaXNSb3VuZDogdHJ1ZSwgY2xlYXJlZE9yYml0OiBmYWxzZSB9LFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnZHdhcmZfcGxhbmV0JyxcbiAgICBzdGFtcExhYmVsOiAnRFdBUkYgUExBTkVUIFZFUklGSUVEJyxcbiAgICByZXdhcmRSZXA6IDIwMCxcbiAgICBoYXNEZWJyaXNMYW5lOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweGZiNzE4NSxcbiAgICBhY2NlbnRIZXg6ICcjZmI3MTg1JyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ2RldGFjaGVkX29yYml0JyxcbiAgICBtaW5pTGFiOiAnc2VkbmFfb3JiaXQnXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9MSVNUOiBDb25jZXB0RW50cnlbXSA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2xhc3NpZmljYXRpb25UaXRsZShjOiBTcGVjaW1lblsnY2xhc3NpZmljYXRpb24nXSk6IHN0cmluZyB7XG4gIHN3aXRjaCAoYykge1xuICAgIGNhc2UgJ3BsYW5ldCc6XG4gICAgICByZXR1cm4gJ1BsYW5ldCc7XG4gICAgY2FzZSAnZHdhcmZfcGxhbmV0JzpcbiAgICAgIHJldHVybiAnRHdhcmYgUGxhbmV0JztcbiAgICBjYXNlICdzbWFsbF9ib2R5JzpcbiAgICAgIHJldHVybiAnU21hbGwgU29sYXIgU3lzdGVtIEJvZHknO1xuICAgIGNhc2UgJ21vb24nOlxuICAgICAgcmV0dXJuICdNb29uJztcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2Nvc21vcy5tcDMnLFxuICB0b2dnbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3RvZ2dsZS53YXYnLFxuICBzY2FuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuLndhdicsXG4gIHN0YW1wX29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcF9vay53YXYnLFxuICBjb25mZXR0aTogJ2Fzc2V0cy9hdWRpby9zZnhfY29uZmV0dGkud2F2JyxcbiAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG4gIHNwaW46ICdhc3NldHMvYXVkaW8vc2Z4X3NwaW4ud2F2JyxcbiAgd2F5cG9pbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3dheXBvaW50LndhdicsXG4gIHRpZXJ1cDogJ2Fzc2V0cy9hdWRpby9zZnhfdGllcnVwLndhdicsXG4gIHBvcHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3B1cC53YXYnXG59O1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAna3VpcGVyX3pvb19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvXG4gICAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBuby1vcCBpZiBhdWRpbyBmYWlscyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudFxuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6ICd0b2dnbGUnIHwgJ3NjYW4nIHwgJ3N0YW1wX29rJyB8ICdjb25mZXR0aScgfCAnZXJyb3InIHwgJ3NwaW4nIHwgJ3dheXBvaW50JyB8ICd0aWVydXAnIHwgJ3BvcHVwJyxcbiAgICByYXRlID0gMS4wXG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQge1xuICBkZWxldGVTdGF0ZSxcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGVcbn0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdrdWlwZXJfem9vX3NhdmVfdjEnO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnaGlnaF9zY29yZSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICByZXB1dGF0aW9uOiAwLFxuICBjYXRhbG9nZWRJZHM6IFtdLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBjb21wbGV0ZWRMYWJzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbiAgY3VycmVudEluZGV4OiAwLFxuICBjb3JyZWN0Rmlyc3RUcnk6IDAsXG4gIHRvdGFsQXR0ZW1wdHM6IDBcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgLi4uREVGQVVMVF9TQVZFLFxuICAgIC4uLnJhdyxcbiAgICByZXB1dGF0aW9uOiBOdW1iZXIuaXNGaW5pdGUocmF3LnJlcHV0YXRpb24pID8gTWF0aC5tYXgoMCwgcmF3LnJlcHV0YXRpb24hKSA6IDAsXG4gICAgY3VycmVudEluZGV4OiBOdW1iZXIuaXNGaW5pdGUocmF3LmN1cnJlbnRJbmRleCkgPyBNYXRoLm1heCgwLCByYXcuY3VycmVudEluZGV4ISkgOiAwLFxuICAgIGNvcnJlY3RGaXJzdFRyeTogTnVtYmVyLmlzRmluaXRlKHJhdy5jb3JyZWN0Rmlyc3RUcnkpID8gTWF0aC5tYXgoMCwgcmF3LmNvcnJlY3RGaXJzdFRyeSEpIDogMCxcbiAgICB0b3RhbEF0dGVtcHRzOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsQXR0ZW1wdHMpID8gTWF0aC5tYXgoMCwgcmF3LnRvdGFsQXR0ZW1wdHMhKSA6IDAsXG4gICAgY2F0YWxvZ2VkSWRzOiBBcnJheS5pc0FycmF5KHJhdy5jYXRhbG9nZWRJZHMpID8gcmF3LmNhdGFsb2dlZElkcyA6IFtdLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IHJhdy5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICBjb21wbGV0ZWRMYWJzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRMYWJzKSA/IHJhdy5jb21wbGV0ZWRMYWJzIDogW10sXG4gICAgdHV0b3JpYWxEb25lOiBCb29sZWFuKHJhdy50dXRvcmlhbERvbmUpXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3MoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBkYXRhKTtcbiAgY29uc3QgcHJldkJlc3QgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gIGlmIChkYXRhLnJlcHV0YXRpb24gPiBwcmV2QmVzdCkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgZGF0YS5yZXB1dGF0aW9uKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY2xlYXJQcm9ncmVzcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBTQVZFX0tFWVxuICB9KTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIEdMT1NTQVJZX0xJU1QsIFNQRUNJTUVOUywgVElFUlMsIGdldENsYXNzaWZpY2F0aW9uVGl0bGUgfSBmcm9tICcuLi9kYXRhL3NwZWNpbWVucyc7XG5pbXBvcnQgeyBDbGFzc2lmaWNhdGlvbiwgR2FtZVNjcmVlbiwgTWluaUxhYlR5cGUsIFNhdmVEYXRhLCBTcGVjaW1lbiB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IENvc21vc1NjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0Nvc21vc1NjZW5lJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgY2xlYXJQcm9ncmVzcywgREVGQVVMVF9TQVZFLCBwZXJzaXN0UHJvZ3Jlc3MgfSBmcm9tICcuLi9zdG9yYWdlJztcblxuaW50ZXJmYWNlIENyaXRlcmlhQW5zd2VycyB7XG4gIG9yYml0c1N1bjogYm9vbGVhbiB8IG51bGw7XG4gIGlzUm91bmQ6IGJvb2xlYW4gfCBudWxsO1xuICBjbGVhcmVkT3JiaXQ6IGJvb2xlYW4gfCBudWxsO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IENvc21vc1NjZW5lO1xuICBwcml2YXRlIGJ1czogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBhbnN3ZXJzOiBDcml0ZXJpYUFuc3dlcnMgPSB7IG9yYml0c1N1bjogbnVsbCwgaXNSb3VuZDogbnVsbCwgY2xlYXJlZE9yYml0OiBudWxsIH07XG4gIHByaXZhdGUgYXR0ZW1wdGVkQ3VycmVudCA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZUxhYjogTWluaUxhYlR5cGUgPSBudWxsO1xuICBwcml2YXRlIGlzQWR2YW5jaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFiUG9wdXBUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZS1nYW1lJykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuXG4gIHByaXZhdGUgaHVkVGllck5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpZXItbmFtZScpITtcbiAgcHJpdmF0ZSBodWRQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgaHVkVGllckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpZXItZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRSZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcCcpITtcbiAgcHJpdmF0ZSBidG5GaWVsZEd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maWVsZC1ndWlkZScpITtcbiAgcHJpdmF0ZSBidG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG5cbiAgcHJpdmF0ZSBjb252ZXlvclN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnZleW9yLXN0cmlwJykhO1xuICBwcml2YXRlIHN0YWdlRmVlZGJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtZmVlZGJhY2snKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHNvcnRlclBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NvcnRlci1wYW5lbCcpITtcbiAgcHJpdmF0ZSBtaW5pbGFiUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluaWxhYi1wYW5lbCcpITtcblxuICBwcml2YXRlIHNwQ29kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcC1jb2RlJykhO1xuICBwcml2YXRlIHNwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcC1uYW1lJykhO1xuICBwcml2YXRlIHNwUmVnaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwLXJlZ2lvbicpITtcbiAgcHJpdmF0ZSBzcERpYW1ldGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwLWRpYW1ldGVyJykhO1xuICBwcml2YXRlIHNwT3JiaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Atb3JiaXQnKSE7XG4gIHByaXZhdGUgc3BTaGFwZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcC1zaGFwZScpITtcbiAgcHJpdmF0ZSBzcExhbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3AtbGFuZScpITtcbiAgcHJpdmF0ZSBzcENsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3AtY2x1ZScpITtcblxuICBwcml2YXRlIGxhYkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1iYWRnZScpITtcbiAgcHJpdmF0ZSBsYWJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItdGl0bGUnKSE7XG4gIHByaXZhdGUgbGFiRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItZGVzYycpITtcbiAgcHJpdmF0ZSBsYWJNZXRlckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1tZXRlci1sYWJlbCcpITtcbiAgcHJpdmF0ZSBsYWJNZXRlclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItbWV0ZXItdmFsJykhO1xuICBwcml2YXRlIGxhYlByb2dyZXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItcHJvZ3Jlc3MtZmlsbCcpITtcbiAgcHJpdmF0ZSBidG5MYWJBY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhYi1hY3Rpb24nKSE7XG4gIHByaXZhdGUgYnRuTGFiQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhYi1jb250aW51ZScpITtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IENvc21vc1NjZW5lLCBidXM6IEV2ZW50RW1pdHRlciwgaW5pdGlhbFNhdmU6IFNhdmVEYXRhKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICAgIHRoaXMuc2F2ZSA9IGluaXRpYWxTYXZlO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcblxuICAgIC8vIFNob3cgQ29udGludWUgYnV0dG9uIGlmIHJldHVybmluZyBwbGF5ZXIgaGFzIHByb2dyZXNzXG4gICAgaWYgKHRoaXMuc2F2ZS5jYXRhbG9nZWRJZHMubGVuZ3RoID4gMCAmJiB0aGlzLnNhdmUuY2F0YWxvZ2VkSWRzLmxlbmd0aCA8IFNQRUNJTUVOUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydE5ld09yUmVzdW1lKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydE5ld09yUmVzdW1lKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5GaWVsZEd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3BvcHVwJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCd6b28nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdwb3B1cCcpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWxXaXphcmQoMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ3JpdGVyaW9uIFlFUy9OTyB0b2dnbGUgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcueW4tYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGNyaXQgPSBidG4uZGF0YXNldC5jcml0IGFzIGtleW9mIENyaXRlcmlhQW5zd2VycztcbiAgICAgICAgY29uc3QgdmFsID0gYnRuLmRhdGFzZXQudmFsID09PSAndHJ1ZSc7XG4gICAgICAgIHRoaXMuYW5zd2Vyc1tjcml0XSA9IHZhbDtcbiAgICAgICAgc291bmQucGxheVNmeCgndG9nZ2xlJywgdmFsID8gMS4wOCA6IDAuOTIpO1xuICAgICAgICB0aGlzLnJlbmRlckNyaXRlcmlhU3RhdGUoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xhc3NpZmljYXRpb24gU3RhbXAgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3RhbXAtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IHN0YW1wID0gYnRuLmRhdGFzZXQuc3RhbXAgYXMgQ2xhc3NpZmljYXRpb247XG4gICAgICAgIHRoaXMuaGFuZGxlU3RhbXBBdHRlbXB0KHN0YW1wKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTWluaS1MYWIgYWN0aW9uIGJ1dHRvbnNcbiAgICB0aGlzLmJ0bkxhYkFjdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5hY3RpdmVMYWIgPT09ICdoYXVtZWFfc3BpbicpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5ib29zdEhhdW1lYVNwaW4oMC4xOCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTGFiID09PSAnc2VkbmFfb3JiaXQnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUucGxvdE5leHRTZWRuYVdheXBvaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxhYkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZmluaXNoTWluaUxhYkFuZFJldHVyblRvU3BlY2ltZW4oKTtcbiAgICB9KTtcblxuICAgIC8vIExpc3RlbiB0byBNaW5pLUxhYiBwcm9ncmVzcyBmcm9tIENvc21vc1NjZW5lXG4gICAgdGhpcy5idXMub24oJ2xhYjpoYXVtZWEnLCAoZGF0YTogeyBwcm9ncmVzczogbnVtYmVyOyBob3VyczogbnVtYmVyOyBjb21wbGV0ZWQ6IGJvb2xlYW4gfSkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTGFiICE9PSAnaGF1bWVhX3NwaW4nKSByZXR1cm47XG4gICAgICB0aGlzLmxhYk1ldGVyVmFsLnRleHRDb250ZW50ID0gYCR7ZGF0YS5ob3Vycy50b0ZpeGVkKDEpfSBocnNgO1xuICAgICAgdGhpcy5sYWJQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKGRhdGEucHJvZ3Jlc3MgKiAxMDApfSVgO1xuICAgICAgaWYgKGRhdGEuY29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMub25MYWJDb21wbGV0ZWQoJ2hhdW1lYV9zcGluJywgJ0phY29iaSBFbGxpcHNvaWQgJiBSaW5nIERldGVjdGVkISArMTUwIFJlcHV0YXRpb24nLCAxNTAsICdqYWNvYmlfZWxsaXBzb2lkJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbignbGFiOnNlZG5hJywgKGRhdGE6IHsgcGxvdHRlZDogbnVtYmVyOyB0b3RhbDogbnVtYmVyOyBjb21wbGV0ZWQ6IGJvb2xlYW4gfSkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTGFiICE9PSAnc2VkbmFfb3JiaXQnKSByZXR1cm47XG4gICAgICB0aGlzLmxhYk1ldGVyVmFsLnRleHRDb250ZW50ID0gYCR7ZGF0YS5wbG90dGVkfSAvICR7ZGF0YS50b3RhbH1gO1xuICAgICAgdGhpcy5sYWJQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKChkYXRhLnBsb3R0ZWQgLyBNYXRoLm1heCgxLCBkYXRhLnRvdGFsKSkgKiAxMDApfSVgO1xuICAgICAgaWYgKGRhdGEuY29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMub25MYWJDb21wbGV0ZWQoJ3NlZG5hX29yYml0JywgJzExLDQwMC1ZZWFyIERldGFjaGVkIE9yYml0IExvY2tlZCEgKzIwMCBSZXB1dGF0aW9uJywgMjAwLCAnZGV0YWNoZWRfb3JiaXQnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7IC4uLnRoaXMuc2F2ZSB9O1xuICB9XG5cbiAgcHVibGljIGdldFNjcmVlbigpOiBHYW1lU2NyZWVuIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW47XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudFNwZWNpbWVuKCk6IFNwZWNpbWVuIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5jdXJyZW50SW5kZXggPj0gU1BFQ0lNRU5TLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIFNQRUNJTUVOU1t0aGlzLnNhdmUuY3VycmVudEluZGV4XTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVMYWIoKTogTWluaUxhYlR5cGUge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUxhYjtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld09yUmVzdW1lKHJlc3VtZTogYm9vbGVhbiwgc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXJlc3VtZSkge1xuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgIHNlZW5Db25jZXB0czogWy4uLnRoaXMuc2F2ZS5zZWVuQ29uY2VwdHNdLFxuICAgICAgICB0dXRvcmlhbERvbmU6IHNraXBUdXRvcmlhbCB8fCB0aGlzLnNhdmUudHV0b3JpYWxEb25lXG4gICAgICB9O1xuICAgICAgdm9pZCBjbGVhclByb2dyZXNzKCk7XG4gICAgfSBlbHNlIGlmIChza2lwVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgdGhpcy5sb2FkQ3VycmVudFNwZWNpbWVuKCk7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbERvbmUgJiYgIXNraXBUdXRvcmlhbCkge1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWxXaXphcmQoMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ3VycmVudFNwZWNpbWVuKCk6IHZvaWQge1xuICAgIHRoaXMuaXNBZHZhbmNpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmF0dGVtcHRlZEN1cnJlbnQgPSBmYWxzZTtcbiAgICB0aGlzLmFuc3dlcnMgPSB7IG9yYml0c1N1bjogbnVsbCwgaXNSb3VuZDogbnVsbCwgY2xlYXJlZE9yYml0OiBudWxsIH07XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcblxuICAgIGlmICh0aGlzLnNhdmUuY3VycmVudEluZGV4ID49IFNQRUNJTUVOUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMub3BlbkV4cGVkaXRpb25Db21wbGV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNwID0gU1BFQ0lNRU5TW3RoaXMuc2F2ZS5jdXJyZW50SW5kZXhdO1xuICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgdGhpcy5yZW5kZXJDb252ZXlvclN0cmlwKCk7XG5cbiAgICAvLyBDaGVjayBpZiBzcGVjaW1lbiBoYXMgYW4gdW5jb21wbGV0ZWQgTWluaS1MYWIgZmlyc3QhXG4gICAgaWYgKHNwLm1pbmlMYWIgJiYgIXRoaXMuc2F2ZS5jb21wbGV0ZWRMYWJzLmluY2x1ZGVzKHNwLm1pbmlMYWIpKSB7XG4gICAgICB0aGlzLm9wZW5NaW5pTGFiKHNwLm1pbmlMYWIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlTGFiID0gbnVsbDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1pbmlsYWJQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNvcnRlclBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zcENvZGUudGV4dENvbnRlbnQgPSBgU1BFQ0lNRU4gIyR7U3RyaW5nKHRoaXMuc2F2ZS5jdXJyZW50SW5kZXggKyAxKS5wYWRTdGFydCgyLCAnMCcpfSBcdTIwMjIgJHtzcC5jb2RlfWA7XG4gICAgdGhpcy5zcE5hbWUudGV4dENvbnRlbnQgPSBzcC5uYW1lO1xuICAgIHRoaXMuc3BSZWdpb24udGV4dENvbnRlbnQgPSBzcC5yZWdpb247XG4gICAgdGhpcy5zcERpYW1ldGVyLnRleHRDb250ZW50ID0gc3AuZGlhbWV0ZXJLbTtcbiAgICB0aGlzLnNwT3JiaXQudGV4dENvbnRlbnQgPSBzcC5vcmJpdFBlcmlvZDtcbiAgICB0aGlzLnNwU2hhcGUudGV4dENvbnRlbnQgPSBzcC5zaGFwZUxhYmVsO1xuICAgIHRoaXMuc3BMYW5lLnRleHRDb250ZW50ID0gc3AubGFuZUxhYmVsO1xuICAgIHRoaXMuc3BDbHVlLnRleHRDb250ZW50ID0gc3AuY2x1ZTtcblxuICAgIHRoaXMucmVuZGVyQ3JpdGVyaWFTdGF0ZSgpO1xuICAgIHRoaXMuc2NlbmUuc2hvd1NwZWNpbWVuKHNwKTtcblxuICAgIC8vIEF1dG8tdHJpZ2dlciBuZXcgS1x1MjAxMzEyIGNvbmNlcHQgcG9wLXVwIGlmIHVuc2VlbiAoYWZ0ZXIgdHV0b3JpYWwgaXMgZG9uZSlcbiAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsRG9uZSAmJiBzcC5jb25jZXB0VHJpZ2dlciAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhzcC5jb25jZXB0VHJpZ2dlcikpIHtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRQb3B1cChzcC5jb25jZXB0VHJpZ2dlcik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5NaW5pTGFiKGxhYjogRXhjbHVkZTxNaW5pTGFiVHlwZSwgbnVsbD4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYWJQb3B1cFRpbWVyKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMubGFiUG9wdXBUaW1lcik7XG4gICAgICB0aGlzLmxhYlBvcHVwVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB0aGlzLmFjdGl2ZUxhYiA9IGxhYjtcbiAgICB0aGlzLnNjcmVlbiA9ICdtaW5pbGFiJztcbiAgICB0aGlzLnNvcnRlclBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubWluaWxhYlBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuTGFiQWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuTGFiQ29udGludWUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgaWYgKGxhYiA9PT0gJ2hhdW1lYV9zcGluJykge1xuICAgICAgdGhpcy5sYWJCYWRnZS50ZXh0Q29udGVudCA9ICdJTlRFUkFDVElWRSBNSU5JLUxBQiBcdTIwMjIgSEFVTUVBJztcbiAgICAgIHRoaXMubGFiVGl0bGUudGV4dENvbnRlbnQgPSAnSGF1bWVhIFNwaW4gTGFiJztcbiAgICAgIHRoaXMubGFiRGVzYy50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnU3dpcGUgYWNyb3NzIEhhdW1lYSBvciB0YXAgXCJTcGluIEZhc3RlciFcIiB0byBhY2NlbGVyYXRlIGl0cyByb3RhdGlvbiBkb3duIHRvIDMuOSBob3Vyc1x1MjAxNHN0cmV0Y2hpbmcgaXQgaW50byBhbiBlZ2ctc2hhcGVkIEphY29iaSBlbGxpcHNvaWQgYW5kIHJldmVhbGluZyBpdHMgcmluZyEnXG4gICAgICAgIDogJ0RyYWcgYWNyb3NzIEhhdW1lYSBvciBjbGljayBcIlNwaW4gRmFzdGVyIVwiIHRvIGFjY2VsZXJhdGUgaXRzIHJvdGF0aW9uIGRvd24gdG8gMy45IGhvdXJzXHUyMDE0c3RyZXRjaGluZyBpdCBpbnRvIGFuIGVnZy1zaGFwZWQgSmFjb2JpIGVsbGlwc29pZCBhbmQgcmV2ZWFsaW5nIGl0cyByaW5nISc7XG4gICAgICB0aGlzLmxhYk1ldGVyTGFiZWwudGV4dENvbnRlbnQgPSAnUm90YXRpb24gUGVyaW9kIChUYXJnZXQ6IDMuOSBocnMpJztcbiAgICAgIHRoaXMubGFiTWV0ZXJWYWwudGV4dENvbnRlbnQgPSAnMjQuMCBocnMnO1xuICAgICAgdGhpcy5sYWJQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgICAgdGhpcy5idG5MYWJBY3Rpb24udGV4dENvbnRlbnQgPSAnU3BpbiBGYXN0ZXIhJztcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRIYXVtZWFMYWIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJCYWRnZS50ZXh0Q29udGVudCA9ICdJTlRFUkFDVElWRSBNSU5JLUxBQiBcdTIwMjIgU0VETkEnO1xuICAgICAgdGhpcy5sYWJUaXRsZS50ZXh0Q29udGVudCA9ICdTZWRuYSBPcmJpdCBNYXBwZXInO1xuICAgICAgdGhpcy5sYWJEZXNjLnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgICA/ICdUYXAgZWFjaCBnbG93aW5nIHdheXBvaW50IChvciB0YXAgXCJQbG90IFdheXBvaW50XCIpIHRvIHRyYWNlIFNlZG5hXHUyMDE5cyAxMSw0MDAteWVhciBkZXRhY2hlZCBvcmJpdCBzdHJldGNoaW5nIDkzNyBBVSBmYXIgYmV5b25kIE5lcHR1bmUgYW5kIHRoZSBLdWlwZXIgQmVsdCEnXG4gICAgICAgIDogJ0NsaWNrIGVhY2ggZ2xvd2luZyB3YXlwb2ludCBvbiB0aGUgbWFwIChvciBjbGljayBcIlBsb3QgV2F5cG9pbnRcIikgdG8gdHJhY2UgU2VkbmFcdTIwMTlzIDExLDQwMC15ZWFyIGRldGFjaGVkIG9yYml0IHN0cmV0Y2hpbmcgOTM3IEFVIGZhciBiZXlvbmQgdGhlIEt1aXBlciBCZWx0ISc7XG4gICAgICB0aGlzLmxhYk1ldGVyTGFiZWwudGV4dENvbnRlbnQgPSAnRGV0YWNoZWQgT3JiaXQgV2F5cG9pbnRzJztcbiAgICAgIHRoaXMubGFiTWV0ZXJWYWwudGV4dENvbnRlbnQgPSAnMCAvIDYnO1xuICAgICAgdGhpcy5sYWJQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgICAgdGhpcy5idG5MYWJBY3Rpb24udGV4dENvbnRlbnQgPSAnUGxvdCBOZXh0IFdheXBvaW50JztcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRTZWRuYUxhYigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb21wbGV0ZUFjdGl2ZUxhYk5vdygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVMYWIgPT09ICdoYXVtZWFfc3BpbicpIHtcbiAgICAgIHRoaXMuc2NlbmUuYm9vc3RIYXVtZWFTcGluKDEuMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUxhYiA9PT0gJ3NlZG5hX29yYml0Jykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgdGhpcy5zY2VuZS5wbG90TmV4dFNlZG5hV2F5cG9pbnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uTGFiQ29tcGxldGVkKGxhYklkOiBzdHJpbmcsIHRvYXN0OiBzdHJpbmcsIGJvbnVzUmVwOiBudW1iZXIsIGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZmlyc3RUaW1lID0gIXRoaXMuc2F2ZS5jb21wbGV0ZWRMYWJzLmluY2x1ZGVzKGxhYklkKTtcbiAgICBpZiAoZmlyc3RUaW1lKSB7XG4gICAgICB0aGlzLnNhdmUuY29tcGxldGVkTGFicy5wdXNoKGxhYklkKTtcbiAgICAgIHRoaXMuc2F2ZS5yZXB1dGF0aW9uICs9IGJvbnVzUmVwO1xuICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5zYXZlKTtcbiAgICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5MYWJBY3Rpb24uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5idG5MYWJDb250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayh0b2FzdCwgJ3N1Y2Nlc3MnKTtcblxuICAgIGlmIChmaXJzdFRpbWUgJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgICAgdGhpcy5sYWJQb3B1cFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmxhYlBvcHVwVGltZXIgPSBudWxsO1xuICAgICAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAoY29uY2VwdElkKTtcbiAgICAgIH0sIDY1MCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hNaW5pTGFiQW5kUmV0dXJuVG9TcGVjaW1lbigpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUxhYiA9IG51bGw7XG4gICAgdGhpcy5sb2FkQ3VycmVudFNwZWNpbWVuKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNyaXRlcmlhU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgbWFwOiB7IGtleToga2V5b2YgQ3JpdGVyaWFBbnN3ZXJzOyByb3dJZDogc3RyaW5nIH1bXSA9IFtcbiAgICAgIHsga2V5OiAnb3JiaXRzU3VuJywgcm93SWQ6ICdyb3ctc3VuJyB9LFxuICAgICAgeyBrZXk6ICdpc1JvdW5kJywgcm93SWQ6ICdyb3ctcm91bmQnIH0sXG4gICAgICB7IGtleTogJ2NsZWFyZWRPcmJpdCcsIHJvd0lkOiAncm93LWNsZWFyZWQnIH1cbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCB7IGtleSwgcm93SWQgfSBvZiBtYXApIHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKHJvd0lkKSE7XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLmFuc3dlcnNba2V5XTtcbiAgICAgIHJvdy5jbGFzc0xpc3QudG9nZ2xlKCdhbnN3ZXJlZC15ZXMnLCB2YWwgPT09IHRydWUpO1xuICAgICAgcm93LmNsYXNzTGlzdC50b2dnbGUoJ2Fuc3dlcmVkLW5vJywgdmFsID09PSBmYWxzZSk7XG5cbiAgICAgIHJvdy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnluLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBjb25zdCBiVmFsID0gYnRuLmRhdGFzZXQudmFsID09PSAndHJ1ZSc7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC15ZXMnLCB2YWwgPT09IHRydWUgJiYgYlZhbCk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC1ubycsIHZhbCA9PT0gZmFsc2UgJiYgIWJWYWwpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdGFtcEF0dGVtcHQoc3RhbXA6IENsYXNzaWZpY2F0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNBZHZhbmNpbmcpIHJldHVybjtcbiAgICBjb25zdCBzcCA9IHRoaXMuZ2V0Q3VycmVudFNwZWNpbWVuKCk7XG4gICAgaWYgKCFzcCkgcmV0dXJuO1xuXG4gICAgLy8gUmVxdWlyZSBhbGwgMyBJQVUgY3JpdGVyaWEgdG8gYmUgdG9nZ2xlZCBmaXJzdFxuICAgIGlmICh0aGlzLmFuc3dlcnMub3JiaXRzU3VuID09PSBudWxsIHx8IHRoaXMuYW5zd2Vycy5pc1JvdW5kID09PSBudWxsIHx8IHRoaXMuYW5zd2Vycy5jbGVhcmVkT3JiaXQgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlcldyb25nRmVlZGJhY2soKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdUZXN0IGFsbCAzIElBVSBjcml0ZXJpYSAoWUVTIC8gTk8pIGJlZm9yZSBzdGFtcGluZyEnLCAnZXJyb3InKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmUudG90YWxBdHRlbXB0cysrO1xuXG4gICAgLy8gVmFsaWRhdGUgdGhlIDMgY3JpdGVyaWEgYWdhaW5zdCBhY3R1YWwgc2NpZW5jZVxuICAgIGNvbnN0IG1pc21hdGNoZXM6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKHRoaXMuYW5zd2Vycy5vcmJpdHNTdW4gIT09IHNwLmNyaXRlcmlhLm9yYml0c1N1bikge1xuICAgICAgbWlzbWF0Y2hlcy5wdXNoKFxuICAgICAgICBzcC5jcml0ZXJpYS5vcmJpdHNTdW5cbiAgICAgICAgICA/IGBDcml0ZXJpb24gIzE6ICR7c3AubmFtZX0gb3JiaXRzIHRoZSBTdW4gZGlyZWN0bHkuYFxuICAgICAgICAgIDogYENyaXRlcmlvbiAjMTogJHtzcC5uYW1lfSBvcmJpdHMgJHtzcC5vcmJpdHNIb3N0Qm9keSA/PyAnYW5vdGhlciB3b3JsZCd9LCBub3QgdGhlIFN1biBkaXJlY3RseSFgXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAodGhpcy5hbnN3ZXJzLmlzUm91bmQgIT09IHNwLmNyaXRlcmlhLmlzUm91bmQpIHtcbiAgICAgIG1pc21hdGNoZXMucHVzaChcbiAgICAgICAgc3AuY3JpdGVyaWEuaXNSb3VuZFxuICAgICAgICAgID8gYENyaXRlcmlvbiAjMjogJHtzcC5uYW1lfSBoYXMgZW5vdWdoIGdyYXZpdHkgdG8gcHVsbCBpbnRvIGEgcm91bmQgZXF1aWxpYnJpdW0gc2hhcGUuYFxuICAgICAgICAgIDogYENyaXRlcmlvbiAjMjogTG9vayBhdCAke3NwLm5hbWV9J3MgbHVtcHkgc2hhcGVcdTIwMTR0b28gc21hbGwgZm9yIGdyYXZpdHkgdG8gcHVsbCBpdCByb3VuZCFgXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAodGhpcy5hbnN3ZXJzLmNsZWFyZWRPcmJpdCAhPT0gc3AuY3JpdGVyaWEuY2xlYXJlZE9yYml0KSB7XG4gICAgICBtaXNtYXRjaGVzLnB1c2goXG4gICAgICAgIHNwLmNyaXRlcmlhLmNsZWFyZWRPcmJpdFxuICAgICAgICAgID8gYENyaXRlcmlvbiAjMzogJHtzcC5uYW1lfSdzIGh1Z2UgZ3Jhdml0eSBoYXMgY2xlYXJlZCBpdHMgb3JiaXRhbCBsYW5lLmBcbiAgICAgICAgICA6IGBDcml0ZXJpb24gIzM6ICR7c3AubmFtZX0gc2hhcmVzIGl0cyBvcmJpdGFsIG5laWdoYm9yaG9vZCB3aXRoIG1hbnkgbmVpZ2hib3JzLmBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKG1pc21hdGNoZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5hdHRlbXB0ZWRDdXJyZW50ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlcldyb25nRmVlZGJhY2soKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKG1pc21hdGNoZXNbMF0sICdlcnJvcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZhbGlkYXRlIGNsYXNzaWZpY2F0aW9uIG1hdGNoZXMgdGhlIDMgY3JpdGVyaWFcbiAgICBpZiAoc3RhbXAgIT09IHNwLmNsYXNzaWZpY2F0aW9uKSB7XG4gICAgICB0aGlzLmF0dGVtcHRlZEN1cnJlbnQgPSB0cnVlO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyV3JvbmdGZWVkYmFjaygpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2sodGhpcy5nZXRTdGFtcEhpbnQoc3ApLCAnZXJyb3InKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTVUNDRVNTIVxuICAgIHRoaXMuaXNBZHZhbmNpbmcgPSB0cnVlO1xuICAgIGNvbnN0IHByZXZUaWVyID0gc3AudGllcjtcbiAgICBpZiAoIXRoaXMuYXR0ZW1wdGVkQ3VycmVudCkge1xuICAgICAgdGhpcy5zYXZlLmNvcnJlY3RGaXJzdFRyeSsrO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2F2ZS5jYXRhbG9nZWRJZHMuaW5jbHVkZXMoc3AuaWQpKSB7XG4gICAgICB0aGlzLnNhdmUuY2F0YWxvZ2VkSWRzLnB1c2goc3AuaWQpO1xuICAgICAgdGhpcy5zYXZlLnJlcHV0YXRpb24gKz0gc3AucmV3YXJkUmVwO1xuICAgIH1cblxuICAgIHRoaXMuc2NlbmUudHJpZ2dlclZlcmlmaWVkU3RhbXAoc3Auc3RhbXBMYWJlbCwgc3AuYWNjZW50SGV4LCBzcC5hY2NlbnRDb2xvcik7XG4gICAgdGhpcy5zaG93RmVlZGJhY2soYCR7c3Auc3RhbXBMYWJlbH0hICske3NwLnJld2FyZFJlcH0gUmVzZWFyY2ggUmVwdXRhdGlvbiBcdTIwMTQgJHtzcC5mdW5GYWN0fWAsICdzdWNjZXNzJyk7XG4gICAgdGhpcy51cGRhdGVUb3BIdWQoKTtcblxuICAgIHRoaXMuc2F2ZS5jdXJyZW50SW5kZXggPSBNYXRoLm1pbihTUEVDSU1FTlMubGVuZ3RoLCB0aGlzLnNhdmUuY3VycmVudEluZGV4ICsgMSk7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5zYXZlKTtcblxuICAgIGNvbnN0IG5leHRTcCA9IHRoaXMuZ2V0Q3VycmVudFNwZWNpbWVuKCk7XG4gICAgY29uc3QgdGllclVwID0gbmV4dFNwICYmIG5leHRTcC50aWVyID4gcHJldlRpZXI7XG5cbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAodGllclVwICYmIG5leHRTcCkge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCd0aWVydXAnKTtcbiAgICAgICAgdGhpcy5zaG93VGllclVubG9ja2VkTW9kYWwobmV4dFNwLnRpZXIsICgpID0+IHRoaXMubG9hZEN1cnJlbnRTcGVjaW1lbigpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9hZEN1cnJlbnRTcGVjaW1lbigpO1xuICAgICAgfVxuICAgIH0sIDE1NTApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGFtcEhpbnQoc3A6IFNwZWNpbWVuKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKHNwLmNsYXNzaWZpY2F0aW9uKSB7XG4gICAgICBjYXNlICdwbGFuZXQnOlxuICAgICAgICByZXR1cm4gJ0FsbCAzIFlFUyAoT3JiaXRzIFN1biArIFJvdW5kICsgQ2xlYXJlZCBPcmJpdCkgPSBmdWxsIFBMQU5FVCEnO1xuICAgICAgY2FzZSAnZHdhcmZfcGxhbmV0JzpcbiAgICAgICAgcmV0dXJuICdPcmJpdHMgU3VuIChZRVMpICsgUm91bmQgKFlFUykgKyBDbGVhcmVkIE9yYml0IChOTykgPSBEV0FSRiBQTEFORVQhJztcbiAgICAgIGNhc2UgJ3NtYWxsX2JvZHknOlxuICAgICAgICByZXR1cm4gJ09yYml0cyBTdW4gKFlFUykgKyBSb3VuZCAoTk8pID0gU01BTEwgU09MQVIgU1lTVEVNIEJPRFkhJztcbiAgICAgIGNhc2UgJ21vb24nOlxuICAgICAgICByZXR1cm4gJ0RvZXMgbm90IG9yYml0IHRoZSBTdW4gZGlyZWN0bHkgKG9yYml0cyBhbm90aGVyIHdvcmxkKSA9IE1PT04hJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvcEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBkb25lID0gdGhpcy5zYXZlLmNhdGFsb2dlZElkcy5sZW5ndGg7XG4gICAgY29uc3QgdG90YWwgPSBTUEVDSU1FTlMubGVuZ3RoO1xuICAgIGNvbnN0IGN1clNwID0gdGhpcy5nZXRDdXJyZW50U3BlY2ltZW4oKTtcbiAgICBjb25zdCB0aWVyTnVtID0gY3VyU3AgPyBjdXJTcC50aWVyIDogMztcbiAgICBjb25zdCB0aWVySW5mbyA9IFRJRVJTW3RpZXJOdW0gLSAxXTtcblxuICAgIHRoaXMuaHVkVGllck5hbWUudGV4dENvbnRlbnQgPSB0aWVySW5mby5zaG9ydE5hbWU7XG4gICAgdGhpcy5odWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke2RvbmV9LyR7dG90YWx9YDtcbiAgICB0aGlzLmh1ZFRpZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZCgoZG9uZSAvIHRvdGFsKSAqIDEwMCl9JWA7XG4gICAgdGhpcy5odWRSZXAudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnJlcHV0YXRpb24pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb252ZXlvclN0cmlwKCk6IHZvaWQge1xuICAgIHRoaXMuY29udmV5b3JTdHJpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJxdWV1ZS1sYWJlbFwiPlF1ZXVlPC9zcGFuPmA7XG4gICAgU1BFQ0lNRU5TLmZvckVhY2goKHNwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmUuY2F0YWxvZ2VkSWRzLmluY2x1ZGVzKHNwLmlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGlkeCA9PT0gdGhpcy5zYXZlLmN1cnJlbnRJbmRleDtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gYHF1ZXVlLWNoaXAke2FjdGl2ZSA/ICcgYWN0aXZlJyA6ICcnfSR7ZG9uZSA/ICcgZG9uZScgOiAnJ31gO1xuICAgICAgY2hpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJxdWV1ZS1kb3RcIj48L3NwYW4+PHNwYW4+JHtkb25lIHx8IGFjdGl2ZSA/IHNwLm5hbWUgOiBgVCR7c3AudGllcn0gPz8/YH08L3NwYW4+YDtcbiAgICAgIHRoaXMuY29udmV5b3JTdHJpcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZlZWRiYWNrKG1zZzogc3RyaW5nLCB0eXBlOiAnaW5mbycgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lcikge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zdGFnZUZlZWRiYWNrLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuc3RhZ2VGZWVkYmFjay5jbGFzc05hbWUgPSB0eXBlID09PSAnaW5mbycgPyAnJyA6IHR5cGU7XG4gICAgdGhpcy5zdGFnZUZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc291bmQuaXNNdXRlZCgpID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTic7XG4gIH1cblxuICAvLyA9PT09PSBNT0RBTFM6IFRVVE9SSUFMLCBDT05DRVBUIFBPUC1VUFMsIFRJRVIgVVAsIEZJRUxEIEdVSURFLCBDT01QTEVURSA9PT09PVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKGh0bWw6IHN0cmluZywgd2lkZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NOYW1lID0gd2lkZSA/ICdtb2RhbC1jYXJkIHdpZGUnIDogJ21vZGFsLWNhcmQnO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VUdXRvcmlhbEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVHV0b3JpYWxXaXphcmQoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBzdGVwO1xuICAgIGNvbnN0IHN0ZXBzID0gW1xuICAgICAge1xuICAgICAgICBraWNrZXI6ICdUVVRPUklBTCAxLzMgXHUyMDIyIFdFTENPTUUnLFxuICAgICAgICBib2R5OiAnSW4gMjAwNSwgZGlzY292ZXJpbmcgRXJpcyBzcGFya2VkIHRoZSAzIElBVSBwbGFuZXQgcnVsZXMuIEluc3BlY3QgZWFjaCBvdXRlci1zeXN0ZW0gd29ybGQgb24gdGhlIHNjYW5uZXIgYW5kIHRlc3QgYWxsIDMgY3JpdGVyaWEhJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2lja2VyOiAnVFVUT1JJQUwgMi8zIFx1MjAyMiAzIElBVSBDUklURVJJQScsXG4gICAgICAgIGJvZHk6ICdUb2dnbGUgWUVTIG9yIE5PIG9uIHRoZSByaWdodCBwYW5lbDogKDEpIE9yYml0cyB0aGUgU3VuPyAoMikgUm91bmQgYnkgZ3Jhdml0eT8gKDMpIENsZWFyZWQgaXRzIG9yYml0PyBXYXRjaCB0aGUgZmxvYXRpbmcgYmVsdCByb2NrcyBmb3IgYSBjbHVlISdcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpY2tlcjogJ1RVVE9SSUFMIDMvMyBcdTIwMjIgU1RBTVAgJiBVTkxPQ0sgTEFCUycsXG4gICAgICAgIGJvZHk6ICdTdGFtcCBQbGFuZXQsIER3YXJmIFBsYW5ldCwgU21hbGwgQm9keSwgb3IgTW9vbiB0byBlYXJuIFJlcHV0YXRpb24gYW5kIHVubG9jayBIYXVtZWEgU3BpbiBMYWIgJiBTZWRuYSBPcmJpdCBNYXBwZXIhJ1xuICAgICAgfVxuICAgIF07XG5cbiAgICBjb25zdCBjdXIgPSBzdGVwc1tzdGVwXTtcbiAgICBjb25zdCBpc0xhc3QgPSBzdGVwID09PSBzdGVwcy5sZW5ndGggLSAxO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWJhbm5lci1oZWFkXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtjdXIua2lja2VyfTwvc3Bhbj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtnYXA6NnB4O1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtc2tpcFwiIGNsYXNzPVwiaHVkLWJ0blwiIHN0eWxlPVwibWluLWhlaWdodDozMHB4O3BhZGRpbmc6MnB4IDlweDtmb250LXNpemU6MTFweDtcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzBweDtwYWRkaW5nOjNweCAxMnB4O2ZvbnQtc2l6ZToxMXB4O2JvcmRlci1yYWRpdXM6N3B4O1wiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICR7aXNMYXN0ID8gJ0dvdCBJdCcgOiAnTmV4dCd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFubmVyLWJvZHlcIj4ke2N1ci5ib2R5fTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3RvZ2dsZScpO1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsQmFubmVyKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd0b2dnbGUnLCAxLjEpO1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICAgICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdpYXVfcnVsZXMnKSkge1xuICAgICAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgnaWF1X3J1bGVzJyk7XG4gICAgICAgIH1cbiAgICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsQmFubmVyKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5UdXRvcmlhbFdpemFyZChzdGVwICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dDb25jZXB0UG9wdXAoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWMpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyh0aGlzLnNhdmUpO1xuICAgIH1cbiAgICBzb3VuZC5wbGF5U2Z4KCdwb3B1cCcpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7Yy5raWNrZXJ9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Yy50ZXJtfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2Muc3VtbWFyeX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiYW5hbG9neS1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgQW5hbG9neTo8L3N0cm9uZz4gJHtjLmFuYWxvZ3l9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJjb25jZXB0LW9rXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHN0eWxlPVwicGFkZGluZzoxMHB4IDI0cHg7Zm9udC1zaXplOjE1cHg7XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd0b2dnbGUnKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VGllclVubG9ja2VkTW9kYWwodGllcjogMSB8IDIgfCAzLCBvbkRvbmU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBjb25zdCBpbmZvID0gVElFUlNbdGllciAtIDFdO1xuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIiBzdHlsZT1cImNvbG9yOiNmYmJmMjQ7XCI+UmVzZWFyY2ggTWlsZXN0b25lIFJlYWNoZWQ8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtpbmZvLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2luZm8uZGVzY3JpcHRpb259PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImFuYWxvZ3ktYm94XCI+TmV3IG91dGVyLXN5c3RlbSBjYW5kaWRhdGVzIGhhdmUgZW50ZXJlZCB0aGUgY29udmV5b3Igc2Nhbm5lciBxdWV1ZSE8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cInRpZXItY29udGludWVcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgc3R5bGU9XCJwYWRkaW5nOjEwcHggMjRweDtmb250LXNpemU6MTVweDtcIiB0eXBlPVwiYnV0dG9uXCI+Q29udGludWUgRXhwZWRpdGlvbjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGllci1jb250aW51ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3RvZ2dsZScsIDEuMTIpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBvbkRvbmUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkZpZWxkR3VpZGUodGFiOiAnem9vJyB8ICdnbG9zc2FyeScpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gdGhpcy5zYXZlLmNhdGFsb2dlZElkcy5sZW5ndGg7XG4gICAgY29uc3Qgem9vQ2FyZHMgPSBTUEVDSU1FTlMubWFwKChzcCkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUuY2F0YWxvZ2VkSWRzLmluY2x1ZGVzKHNwLmlkKTtcbiAgICAgIGNvbnN0IGxhYkJ0biA9XG4gICAgICAgIHNwLm1pbmlMYWIgJiYgKHVubG9ja2VkIHx8IHRoaXMuc2F2ZS5jb21wbGV0ZWRMYWJzLmluY2x1ZGVzKHNwLm1pbmlMYWIpKVxuICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5IHJlcGxheS1sYWItYnRuXCIgZGF0YS1sYWI9XCIke3NwLm1pbmlMYWJ9XCIgc3R5bGU9XCJwYWRkaW5nOjZweCAxMHB4O21pbi1oZWlnaHQ6MzRweDtmb250LXNpemU6MTJweDtcIiB0eXBlPVwiYnV0dG9uXCI+UmVwbGF5ICR7XG4gICAgICAgICAgICAgIHNwLm1pbmlMYWIgPT09ICdoYXVtZWFfc3BpbicgPyAnU3BpbiBMYWInIDogJ09yYml0IE1hcCdcbiAgICAgICAgICAgIH08L2J1dHRvbj5gXG4gICAgICAgICAgOiAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1jYXJkJHt1bmxvY2tlZCA/ICcgdW5sb2NrZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cImd1aWRlLXRodW1iJHt1bmxvY2tlZCA/ICcnIDogJyBsb2NrZWQnfVwiIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7c3Auc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCIke3VubG9ja2VkID8gc3AubmFtZSA6ICdMb2NrZWQnfVwiIC8+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwO2ZvbnQtc2l6ZToxNXB4O2NvbG9yOiR7dW5sb2NrZWQgPyAnI2ZmZicgOiAnIzY0NzQ4Yid9O1wiPiR7dW5sb2NrZWQgPyBzcC5uYW1lIDogJ1VuZGlzY292ZXJlZCd9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LWZhbWlseTp2YXIoLS1mb250LW1vbm8pO2ZvbnQtc2l6ZToxMXB4O2NvbG9yOiR7dW5sb2NrZWQgPyBzcC5hY2NlbnRIZXggOiAnIzQ3NTU2OSd9O1wiPlxuICAgICAgICAgICAgICAgICR7dW5sb2NrZWQgPyBnZXRDbGFzc2lmaWNhdGlvblRpdGxlKHNwLmNsYXNzaWZpY2F0aW9uKSA6IGBUaWVyICR7c3AudGllcn0gQ2FuZGlkYXRlYH1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6I2NiZDVlMTtsaW5lLWhlaWdodDoxLjM1O1wiPlxuICAgICAgICAgICAgJHt1bmxvY2tlZCA/IHNwLmZ1bkZhY3QgOiAnQ2xhc3NpZnkgZWFybGllciBzcGVjaW1lbnMgdG8gdW5sb2NrIHRoaXMgZG9zc2llci4nfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7bGFiQnRufVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBjb25zdCBnbG9zc2FyeUNhcmRzID0gR0xPU1NBUllfTElTVC5tYXAoXG4gICAgICAoYykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2MudGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOiNkMWQ5ZTY7bGluZS1oZWlnaHQ6MS40O21hcmdpbi1ib3R0b206NnB4O1wiPiR7Yy5zdW1tYXJ5fTwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6I2ZkZTY4YTtsaW5lLWhlaWdodDoxLjM1O1wiPjxzdHJvbmc+VGhpbmsgb2YgaXQgbGlrZTo8L3N0cm9uZz4gJHtjLmFuYWxvZ3l9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjEwcHg7XCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPklBVSBUYXhvbm9teSBSZWZlcmVuY2U8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkZpZWxkIEd1aWRlICgke3VubG9ja2VkQ291bnR9LyR7U1BFQ0lNRU5TLmxlbmd0aH0pPC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gaWQ9XCJndWlkZS1jbG9zZVwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidGFiLXJvd1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwidGFiLXpvb1wiIGNsYXNzPVwidGFiLWJ0biR7dGFiID09PSAnem9vJyA/ICcgYWN0aXZlJyA6ICcnfVwiIHR5cGU9XCJidXR0b25cIj5TcGVjaW1lbiBab288L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cInRhYi1nbG9zc2FyeVwiIGNsYXNzPVwidGFiLWJ0biR7dGFiID09PSAnZ2xvc3NhcnknID8gJyBhY3RpdmUnIDogJyd9XCIgdHlwZT1cImJ1dHRvblwiPkFzdHJvbm9teSBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiJHt0YWIgPT09ICd6b28nID8gJ2d1aWRlLWdyaWQnIDogJyd9XCIgc3R5bGU9XCJkaXNwbGF5OiR7dGFiID09PSAnem9vJyA/ICdncmlkJyA6ICdmbGV4J307ZmxleC1kaXJlY3Rpb246Y29sdW1uO2dhcDoxMHB4O1wiPlxuICAgICAgICAke3RhYiA9PT0gJ3pvbycgPyB6b29DYXJkcyA6IGdsb3NzYXJ5Q2FyZHN9XG4gICAgICA8L2Rpdj5cbiAgICBgLFxuICAgICAgdHJ1ZVxuICAgICk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd0b2dnbGUnKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItem9vJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgndG9nZ2xlJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCd6b28nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgndG9nZ2xlJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCdnbG9zc2FyeScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucmVwbGF5LWxhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbGFiID0gYnRuLmRhdGFzZXQubGFiIGFzIEV4Y2x1ZGU8TWluaUxhYlR5cGUsIG51bGw+O1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5vcGVuTWluaUxhYihsYWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5FeHBlZGl0aW9uQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnY29tcGxldGUnO1xuICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgdGhpcy5yZW5kZXJDb252ZXlvclN0cmlwKCk7XG4gICAgdGhpcy5zY2VuZS5zZXRNb2RlKCd0aXRsZScpO1xuICAgIHNvdW5kLnBsYXlTZngoJ3RpZXJ1cCcpO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKCh0aGlzLnNhdmUuY29ycmVjdEZpcnN0VHJ5IC8gTWF0aC5tYXgoMSwgU1BFQ0lNRU5TLmxlbmd0aCkpICogMTAwKTtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCIgc3R5bGU9XCJjb2xvcjojMzRkMzk5O1wiPk91dGVyIFNvbGFyIFN5c3RlbSBDYXRhbG9nIENvbXBsZXRlITwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NYXN0ZXIgS3VpcGVyIEJlbHQgVGF4b25vbWlzdDwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgWW91IHRlc3RlZCBhbGwgJHtTUEVDSU1FTlMubGVuZ3RofSB3b3JsZHMgYWdhaW5zdCB0aGUgMyBJQVUgcGxhbmV0IGNyaXRlcmlhLCBzcHVuIEhhdW1lYSBpbnRvIGFuIGVnZy1zaGFwZWQgSmFjb2JpIGVsbGlwc29pZCB3aXRoIGl0cyBpY3kgcmluZywgYW5kIG1hcHBlZCBTZWRuYVx1MjAxOXMgMTEsNDAwLXllYXIgZGV0YWNoZWQgb3JiaXQhXG4gICAgICA8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWtcIj5SZXNlYXJjaCBSZXB1dGF0aW9uPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS12XCIgc3R5bGU9XCJjb2xvcjojZmJiZjI0O2ZvbnQtc2l6ZToxOHB4O1wiPiR7dGhpcy5zYXZlLnJlcHV0YXRpb259IHB0czwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWtcIj5GaXJzdC1UcnkgQWNjdXJhY3k8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LXZcIiBzdHlsZT1cImNvbG9yOiMzNGQzOTk7Zm9udC1zaXplOjE4cHg7XCI+JHthY2N1cmFjeX0lPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJkb25lLWd1aWRlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkV4cGxvcmUgRmllbGQgR3VpZGU8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImRvbmUtcmVzdGFydFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBzdHlsZT1cInBhZGRpbmc6MTBweCAyMnB4O2ZvbnQtc2l6ZToxNXB4O1wiIHR5cGU9XCJidXR0b25cIj5OZXcgRXhwZWRpdGlvbjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9uZS1ndWlkZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3BvcHVwJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCd6b28nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9uZS1yZXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgndG9nZ2xlJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc3RhcnROZXdPclJlc3VtZShmYWxzZSwgdHJ1ZSk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMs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SyxLQUFLO0FBQy9DLDRCQUFzQixhQUFhLE1BQU0sSUFBSyxnQkFBZ0IsQ0FBQztBQUcvRCxhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGdCQUFNLE9BQU8sSUFBSyxnQkFBZ0I7QUFDbEMsZ0JBQU0sUUFBUSxJQUFLLG1CQUFtQjtBQUN0QyxnQkFBTSxTQUFTLElBQUssVUFBVTtBQUM5QixnQkFBTSxlQUNKLFdBQVcsYUFBYSxhQUFhLFdBQVcsWUFBWSxZQUFZO0FBQzFFLGlCQUFPO0FBQUEsWUFDTCxRQUFRO0FBQUEsWUFDUixPQUFPLEtBQUs7QUFBQSxZQUNaLE9BQU87QUFBQSxZQUNQLE1BQU0sUUFBUSxNQUFNLE9BQU87QUFBQSxZQUMzQixtQkFBbUIsUUFBUSxNQUFNLEtBQUs7QUFBQSxZQUN0QyxnQkFBZ0IsS0FBSyxhQUFhO0FBQUEsWUFDbEMsZ0JBQWdCLFVBQVU7QUFBQSxZQUMxQixXQUFXLElBQUssYUFBYTtBQUFBLFlBQzdCLFFBQVE7QUFBQSxjQUNOLEdBQUcsS0FBSyxNQUFNLFlBQVksTUFBTSxRQUFRLEdBQUc7QUFBQSxjQUMzQyxHQUFHLEtBQUssTUFBTSxZQUFZLE1BQU0sU0FBUyxHQUFHO0FBQUEsY0FDNUMsWUFBWSxLQUFLO0FBQUEsWUFDbkI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0EsSUFBSSxTQUFpQjtBQUNuQixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHdCQUFZLGVBQWUsRUFBRTtBQUFBLFVBQy9CO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUTtBQUNOLGVBQUssTUFBTSxNQUFNLGFBQWE7QUFBQSxRQUNoQztBQUFBLFFBQ0EsU0FBUztBQUNQLGVBQUssTUFBTSxPQUFPLGFBQWE7QUFBQSxRQUNqQztBQUFBLFFBQ0EsVUFBVSxlQUFlLE9BQU87QUFDOUIsZUFBSyxpQkFBaUIsT0FBTyxZQUFZO0FBQUEsUUFDM0M7QUFBQSxRQUNBLFlBQVksS0FBaUM7QUFDM0MsZUFBSyxZQUFZLEdBQUc7QUFBQSxRQUN0QjtBQUFBLFFBQ0EscUJBQXFCO0FBQ25CLGVBQUsscUJBQXFCO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBRUQsV0FBTyxpQkFBaUIsZ0JBQWdCLE1BQU07QUFDNUMsNEJBQXNCO0FBQUEsSUFDeEIsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
