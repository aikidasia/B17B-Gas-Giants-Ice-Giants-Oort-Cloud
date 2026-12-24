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

  // ../tmp/pf-build-phaser-shim-fgKIZI/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-fgKIZI/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/RadarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var PAINT_THEMES = {
    cyan: {
      id: "cyan",
      name: "Deep Cyan Telemetry",
      description: "Standard observatory radar palette with crisp cyan arcs.",
      unlockScore: 0,
      cssClass: "theme-cyan",
      primaryHex: 2282478,
      secondaryHex: 16096779,
      gridHex: 3718648,
      hyperbolaHex: 2282478,
      ellipseHex: 16096779,
      swatchColor: "#22d3ee",
      swatchSecondary: "#f59e0b"
    },
    amber: {
      id: "amber",
      name: "Solar Amber Flare",
      description: "High-contrast golden solar telemetry inspired by perihelion passes.",
      unlockScore: 150,
      cssClass: "theme-amber",
      primaryHex: 16498468,
      secondaryHex: 3718648,
      gridHex: 16096779,
      hyperbolaHex: 16498468,
      ellipseHex: 3718648,
      swatchColor: "#fbbf24",
      swatchSecondary: "#38bdf8"
    },
    violet: {
      id: "violet",
      name: "Pulsar Violet Array",
      description: "Deep-space radio telescope magenta and cyan interstellar glow.",
      unlockScore: 350,
      cssClass: "theme-violet",
      primaryHex: 15235577,
      secondaryHex: 2282478,
      gridHex: 11032055,
      hyperbolaHex: 15235577,
      ellipseHex: 2282478,
      swatchColor: "#e879f9",
      swatchSecondary: "#22d3ee"
    },
    emerald: {
      id: "emerald",
      name: "Emerald Astrometry",
      description: "Classic phosphor radar green tuned for rapid comet tracking.",
      unlockScore: 550,
      cssClass: "theme-emerald",
      primaryHex: 3462041,
      secondaryHex: 16498468,
      gridHex: 1096065,
      hyperbolaHex: 3462041,
      ellipseHex: 16498468,
      swatchColor: "#34d399",
      swatchSecondary: "#fbbf24"
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "tut_1",
      badge: "INTERACTIVE TUTORIAL \xB7 1 OF 3",
      title: "Welcome to the Coordinate Radar Plotter",
      body: "You are an Interstellar Object Tracker! The glowing golden star in the center is our Sun, and each dashed ring measures 1 Astronomical Unit (1 AU = Earth\u2019s distance from the Sun).",
      analogy: "Think of the radar like a top-down map of our Solar System neighborhood\u2014watching for visitors passing through!"
    },
    {
      id: "tut_2",
      badge: "INTERACTIVE TUTORIAL \xB7 2 OF 3",
      title: "Eccentricity (e): Bound vs. Interstellar",
      body: "Eccentricity (e) measures how stretched an orbit is. If e is less than 1 (e < 1), the object is trapped in a closed loop around the Sun. If e is greater than 1 (e > 1), its path is an open Hyperbola\u2014it came from another star!",
      analogy: "Analogy: Roll a marble gently into a bowl (e < 1) and it loops forever. Roll it super fast (e > 1) and it curves around once and shoots right out!",
      formula: "e < 1.00 = Bound Ellipse  |  e > 1.00 = Interstellar Hyperbola"
    },
    {
      id: "tut_3",
      badge: "INTERACTIVE TUTORIAL \xB7 3 OF 3",
      title: "Plot, Scan, and Scramble the Interceptor",
      body: "Every mission has 3 quick steps: (1) Fit the glowing orbital arc to the radar blips, (2) Run a Spectroscopic Ice Scan to test scientific hypotheses, and (3) Fly the Comet Interceptor probe to capture close-up data while dodging micro-meteoroids!",
      analogy: "Real-world link: Space agencies are building a real Comet Interceptor probe to wait in space and chase future interstellar visitors!"
    }
  ];
  var CONCEPT_EXPLAINERS = {
    plot_basics: {
      id: "plot_basics",
      badge: "NEW CONCEPT \xB7 PERIHELION & DOPPLER SHIFT",
      title: "Fitting the Orbit & Reading Doppler Arrows",
      body: "Slide Eccentricity (e) and Perihelion (q, the closest point to the Sun) until your glowing dashed arc lines up with the observed radar blips. Notice the colored velocity arrow: blue means moving toward the Sun (faster), and orange-red means moving away!",
      analogy: "Doppler Shift is just like a siren changing pitch as an ambulance passes\u2014except astronomers measure shifts in starlight to clock an object\u2019s speed!",
      formula: "Perihelion (q) = Closest approach to the Sun in AU"
    },
    scan_outgassing: {
      id: "scan_outgassing",
      badge: "NEW CONCEPT \xB7 SPECTROSCOPY & OUTGASSING",
      title: "Testing Non-Gravitational Outgassing",
      body: "When sunlight warms frozen gases on a comet or interstellar visitor, the ice turns directly into gas jets\u2014a process called Outgassing. Those jets act like tiny rocket thrusters! A Spectroscopic Scan splits reflected light into a chemical fingerprint to see what gases are present.",
      analogy: "Analogy: Outgassing is like letting go of an untied balloon\u2014escaping gas gently pushes the object off a gravity-only track."
    },
    intercept_probe: {
      id: "intercept_probe",
      badge: "NEW SYSTEM \xB7 COMET INTERCEPTOR PROBE",
      title: "Scramble the Rapid-Response Probe!",
      body: "Steer your probe from Earth\u2019s orbit (1 AU) into the pulsing ring around the visitor before it escapes past the outer radar ring! Hold inside the ring for 1 second to complete the Data Lock while dodging micro-meteoroid swarms.",
      analogy: "Controls: Use WASD / Arrow Keys or Click & Drag directly on the radar to fly. Press SPACE (or tap ION BOOST) for a quick thruster burst!"
    },
    borisov_intro: {
      id: "borisov_intro",
      badge: "MISSION 02 BRIEFING \xB7 2I/BORISOV (2019)",
      title: "An Unmistakable Interstellar Comet!",
      body: "Unlike mysterious, dry-looking \u2019Oumuamua, our second interstellar visitor\u2014Comet 2I/Borisov\u2014arrived on an extreme hyperbolic path (e > 2.2) with a bright, glowing icy coma and tail!",
      analogy: "Compare its orbit and chemical fingerprint with \u2019Oumuamua to see how different two visitors from other star systems can be."
    },
    bound_contrast: {
      id: "bound_contrast",
      badge: "MISSION 03 BRIEFING \xB7 BOUND VS. UNBOUND",
      title: "Spot the Solar System Resident!",
      body: "Not every fast comet comes from another star! Watch the radar blips carefully: if the curve bends back into a closed oval (e < 1), this comet belongs to our own Solar System.",
      analogy: "Real astronomers check e < 1 vs. e > 1 first whenever a new object appears on sky-survey telescopes!"
    }
  };
  var ENCYCLOPEDIA_ENTRIES = [
    {
      id: "log_oumuamua",
      category: "INTERSTELLAR VISITOR \xB7 2017",
      title: "1I/'Oumuamua (e = 1.20)",
      summary: "Discovered by the Pan-STARRS telescope in Hawaii, \u2019Oumuamua (\u201Cscout\u201D in Hawaiian) was the first known interstellar object to pass through our Solar System. It tumbled end-over-end, looked elongated (~400 m long), and showed a mysterious extra push away from the Sun without a visible dust tail.",
      realWorld: "Leading studies suggest trapped hydrogen (H\u2082) or nitrogen (N\u2082) ice gently outgassed in sunlight, acting like an invisible thruster."
    },
    {
      id: "log_borisov",
      category: "INTERSTELLAR COMET \xB7 2019",
      title: "Comet 2I/Borisov (e = 3.36)",
      summary: "Spotted by amateur astronomer Gennady Borisov, 2I/Borisov was the first clearly active interstellar comet. It boasted a frosty coma and tail packed with Carbon Monoxide (CO) and water ice (H\u2082O).",
      realWorld: "Its extra-high CO gas ratio hints that it formed in a very cold outer region of another star\u2019s planet-forming disk."
    },
    {
      id: "log_eccentricity",
      category: "ORBITAL MECHANICS",
      title: "Eccentricity (e < 1 vs. e > 1)",
      summary: "Eccentricity (e) describes the shape of an orbit. A circle has e = 0; stretched ovals (ellipses) have 0 < e < 1 and stay bound to the Sun. Paths with e > 1 are open hyperbolas\u2014meaning the object moves faster than solar escape speed and leaves forever.",
      realWorld: "Earth\u2019s orbit has e = 0.017 (almost a circle), while \u2019Oumuamua had e = 1.20 and 2I/Borisov reached e = 3.36!"
    },
    {
      id: "log_perihelion",
      category: "ORBITAL MECHANICS",
      title: "Perihelion (q) & Escape Speed",
      summary: "Perihelion is the point where an orbiting body passes closest to the Sun. Because solar gravity pulls strongest there, comets and interstellar visitors whip around perihelion at their peak speed.",
      realWorld: "At perihelion (0.25 AU), \u2019Oumuamua rocketed past the Sun at 87.7 km/s\u2014over 196,000 mph!"
    },
    {
      id: "log_outgassing",
      category: "ASTROPHYSICS",
      title: "Outgassing & Non-Gravitational Push",
      summary: "When frozen volatile ices (water, CO, N\u2082, or H\u2082) warm up near the Sun, they sublimate straight from solid ice into gas. Jets of escaping gas push the object slightly faster or off its gravity-only path.",
      realWorld: "Astronomers also test Solar Radiation Pressure (light pushing on thin surfaces) whenever an object accelerates without a dusty tail."
    },
    {
      id: "log_doppler",
      category: "OBSERVATIONAL TOOLS",
      title: "Doppler Shift & Spectroscopy",
      summary: "Light waves stretch slightly redder when an object moves away (redshift) and compress slightly bluer when it approaches (blueshift). Splitting that light into a spectrum also reveals exact chemical fingerprints of ice and rock.",
      realWorld: "Observatories combine Doppler velocity vectors with telescope positions to calculate e and q within days of discovery."
    },
    {
      id: "log_interceptor",
      category: "SPACEFLIGHT MISSION",
      title: "Rapid-Response Comet Interceptor",
      summary: "Because interstellar visitors zip past so quickly, there isn\u2019t time to build a rocket after spotting one. A rapid-response probe waits in space at Earth\u2019s Sun-Earth L2 point, ready to fire its thrusters when a fresh target is discovered.",
      realWorld: "ESA and JAXA\u2019s real Comet Interceptor mission uses this exact \u201Cwait-in-space\u201D strategy to chase a pristine comet or interstellar visitor!"
    }
  ];
  var CURATED_MISSIONS = [
    {
      id: "oumuamua",
      code: "MISSION 01",
      name: "1I/'Oumuamua",
      year: "2017",
      spriteKey: "oumuamua",
      orbitClass: "interstellar",
      eccentricity: 1.2,
      perihelionAU: 0.45,
      omegaRad: -0.65,
      direction: 1,
      tumbleRate: 2.2,
      hasComa: false,
      hasNonGravPush: true,
      scanSubtitle: "Measure 'Oumuamua's faint light spectrum and unusual acceleration",
      anomalyBadge: "NON-GRAV PUSH \xB7 NO DUST TAIL",
      spectrum: [
        { label: "H\u2082 / N\u2082 Ice", percent: 76, color: "#22d3ee" },
        { label: "Non-Grav Push", percent: 84, color: "#f59e0b" },
        { label: "H\u2082O Dust Tail", percent: 8, color: "#64748b" },
        { label: "CO Gas Coma", percent: 12, color: "#818cf8" },
        { label: "Reddish Rock", percent: 68, color: "#fb7185" }
      ],
      hypothesisQuestion: "\u2019Oumuamua sped up slightly leaving the Sun, yet telescopes saw no dusty comet tail. Which hypothesis best fits the spectroscopic scan?",
      hypotheses: [
        {
          id: "h_ice",
          title: "H\u2082 / N\u2082 Volatile Ice Outgassing",
          detail: "Invisible trapped hydrogen or nitrogen ice sublimated in sunlight, creating a gentle rocket push.",
          isCorrect: true,
          feedback: "Spot on! High H\u2082/N\u2082 volatile ice + non-gravitational push with almost no dust matches leading astrophysical models of \u2019Oumuamua!"
        },
        {
          id: "h_sail",
          title: "Solar Radiation Pressure (Light Sail)",
          detail: "Sunlight pushing directly on an ultra-thin, pancake-like body.",
          isCorrect: true,
          isPartial: true,
          feedback: "Interesting! Astronomers genuinely debated solar radiation pressure too\u2014it works if the object is paper-thin, though invisible H\u2082/N\u2082 ice outgassing is the leading natural explanation. Telemetry accepted!"
        },
        {
          id: "h_grav",
          title: "Purely Solar Gravity Only",
          detail: "No extra forces at all\u2014only the Sun\u2019s gravity shaped its path.",
          isCorrect: false,
          feedback: "Check the orange Non-Grav Push bar (84%)! Gravity alone cannot explain the extra outward acceleration measured by telescopes. Try another hypothesis!"
        }
      ],
      unlockLogIds: ["log_oumuamua", "log_eccentricity", "log_outgassing"],
      summaryText: "You plotted \u2019Oumuamua\u2019s unmistakable hyperbolic path (e = 1.20), analyzed its invisible outgassing push, and intercepted close-up tumbling imagery!",
      meteoroidCount: 5,
      targetSpeedFactor: 0.95
    },
    {
      id: "borisov",
      code: "MISSION 02",
      name: "Comet 2I/Borisov",
      year: "2019",
      spriteKey: "borisov",
      orbitClass: "interstellar",
      eccentricity: 2.3,
      perihelionAU: 1.15,
      omegaRad: 0.55,
      direction: -1,
      tumbleRate: 0.3,
      hasComa: true,
      hasNonGravPush: true,
      scanSubtitle: "Inspect 2I/Borisov\u2019s bright glowing coma and icy tail chemistry",
      anomalyBadge: "HYPERBOLIC ICY COMET \xB7 HIGH CO",
      spectrum: [
        { label: "CO Gas Coma", percent: 92, color: "#38bdf8" },
        { label: "H\u2082O Water Ice", percent: 78, color: "#22d3ee" },
        { label: "CN Cyanogen", percent: 64, color: "#e879f9" },
        { label: "Silicate Dust", percent: 55, color: "#fbbf24" },
        { label: "Metallic Core", percent: 18, color: "#94a3b8" }
      ],
      hypothesisQuestion: "2I/Borisov shows a bright coma packed with Carbon Monoxide (CO) and Water Ice on a steep e > 2 hyperbola. What does this reveal?",
      hypotheses: [
        {
          id: "b_comet",
          title: "Cold-Disk Interstellar Comet Outgassing",
          detail: "Formed in a freezing outer disk around another star, preserving lots of CO ice that boils off near our Sun.",
          isCorrect: true,
          feedback: "Correct! The huge CO and H\u2082O peaks prove 2I/Borisov is a pristine icy comet ejected from a cold region of another star system!"
        },
        {
          id: "b_rock",
          title: "Dry Metallic Inner-Belt Asteroid",
          detail: "A solid iron-stone asteroid with no frozen gases.",
          isCorrect: false,
          feedback: "Look at the CO (92%) and H\u2082O (78%) bars\u2014this visitor is bursting with volatile ices, not a dry metal rock!"
        },
        {
          id: "b_captured",
          title: "Bound Local Comet (e < 1)",
          detail: "A regular Solar System comet looping gently around the Sun.",
          isCorrect: false,
          feedback: "Remember Phase 1! Its eccentricity is far above 1.0, meaning it is moving way too fast to be bound to our Sun."
        }
      ],
      unlockLogIds: ["log_borisov", "log_doppler", "log_interceptor"],
      summaryText: "Comet 2I/Borisov\u2019s cold-disk CO ice signature and blazing hyperbolic escape trajectory are now archived in your Planetary Encyclopedia!",
      meteoroidCount: 7,
      targetSpeedFactor: 1.08
    },
    {
      id: "bound_comet",
      code: "MISSION 03",
      name: "C/2026-K2 Sol-Runner",
      year: "2026",
      spriteKey: "borisov",
      orbitClass: "bound",
      eccentricity: 0.65,
      perihelionAU: 0.7,
      omegaRad: -1.35,
      direction: 1,
      tumbleRate: 0.35,
      hasComa: true,
      hasNonGravPush: false,
      scanSubtitle: "Compare a bound Solar System comet against interstellar visitors",
      anomalyBadge: "BOUND ELLIPSE \xB7 WATER-RICH",
      spectrum: [
        { label: "H\u2082O Water Ice", percent: 88, color: "#22d3ee" },
        { label: "Silicate Dust", percent: 72, color: "#fbbf24" },
        { label: "CO Gas Coma", percent: 26, color: "#818cf8" },
        { label: "CN Cyanogen", percent: 34, color: "#e879f9" },
        { label: "Non-Grav Push", percent: 22, color: "#f59e0b" }
      ],
      hypothesisQuestion: "This comet has e = 0.65 (closed ellipse) and mostly Water Ice with lower CO than 2I/Borisov. What is its origin?",
      hypotheses: [
        {
          id: "c_bound",
          title: "Bound Solar System Periodic Comet",
          detail: "Gravity holds it in a repeating elliptical loop around our Sun, warming its water ice each pass.",
          isCorrect: true,
          feedback: "Exact match! With e < 1 and classic Solar System water-ice ratios, this comet is a returning local resident!"
        },
        {
          id: "c_inter",
          title: "Unbound Interstellar Rogue",
          detail: "Escaping the Solar System forever on a hyperbola.",
          isCorrect: false,
          feedback: "Check its eccentricity (e = 0.65)! Any orbit with e < 1 stays gravitationally bound to the Sun."
        },
        {
          id: "c_sail",
          title: "Artificial Reflective Probe",
          detail: "A dustless metallic foil pushed purely by sunlight.",
          isCorrect: false,
          feedback: "Strong H\u2082O ice (88%) and silicate dust (72%) are classic signatures of a natural icy comet!"
        }
      ],
      unlockLogIds: ["log_perihelion"],
      summaryText: "Great contrast study! Comparing bound elliptical comets (e < 1) with hyperbolic visitors (e > 1) sharpens real-world sky-survey tracking.",
      meteoroidCount: 8,
      targetSpeedFactor: 1
    }
  ];
  var PROC_NAMES_INTER = ["3I/Vega-Drift", "4I/Lyra-Shard", "5I/Cygnus-Wisp", "6I/Altair-Runner", "7I/Sirius-Frost"];
  var PROC_NAMES_BOUND = ["P/2027-A4", "C/2028-M9", "P/2029-V2", "C/2030-R7"];
  function generateProceduralMission(missionNumber) {
    const isInterstellar = missionNumber % 3 !== 0;
    const seed = missionNumber * 7919;
    const rand = (offset) => {
      const x = Math.sin(seed + offset * 131.7) * 1e4;
      return x - Math.floor(x);
    };
    const e = isInterstellar ? Number((1.24 + rand(1) * 1.16).toFixed(2)) : Number((0.4 + rand(1) * 0.44).toFixed(2));
    const q = Number((0.45 + rand(2) * 1.15).toFixed(2));
    const omega = (rand(3) * 2 - 1) * Math.PI * 0.85;
    const direction = rand(4) > 0.5 ? 1 : -1;
    const isIcy = rand(5) > 0.42;
    const name = isInterstellar ? PROC_NAMES_INTER[(missionNumber - 4) % PROC_NAMES_INTER.length] : PROC_NAMES_BOUND[(missionNumber - 4) % PROC_NAMES_BOUND.length];
    return {
      id: `proc_${missionNumber}`,
      code: `MISSION ${String(missionNumber).padStart(2, "0")}`,
      name,
      year: String(2026 + missionNumber),
      spriteKey: isIcy ? "borisov" : "oumuamua",
      orbitClass: isInterstellar ? "interstellar" : "bound",
      eccentricity: e,
      perihelionAU: q,
      omegaRad: omega,
      direction,
      tumbleRate: isIcy ? 0.35 : 2.1,
      hasComa: isIcy,
      hasNonGravPush: isInterstellar && !isIcy,
      scanSubtitle: `Analyze ${name}'s spectroscopic signature and orbital energy`,
      anomalyBadge: isInterstellar ? isIcy ? "HYPERBOLIC ICY COMET" : "HYPERBOLIC TUMBLER" : "BOUND ELLIPTICAL TRACK",
      spectrum: isIcy ? [
        { label: "H\u2082O Water Ice", percent: Math.round(70 + rand(6) * 24), color: "#22d3ee" },
        { label: "CO Gas Coma", percent: Math.round((isInterstellar ? 72 : 25) + rand(7) * 20), color: "#38bdf8" },
        { label: "Silicate Dust", percent: Math.round(45 + rand(8) * 30), color: "#fbbf24" },
        { label: "CN Cyanogen", percent: Math.round(35 + rand(9) * 35), color: "#e879f9" }
      ] : [
        { label: "H\u2082 / N\u2082 Ice", percent: Math.round(65 + rand(6) * 25), color: "#22d3ee" },
        { label: "Non-Grav Push", percent: Math.round(68 + rand(7) * 22), color: "#f59e0b" },
        { label: "Reddish Rock", percent: Math.round(60 + rand(8) * 25), color: "#fb7185" },
        { label: "H\u2082O Dust Tail", percent: Math.round(6 + rand(9) * 14), color: "#64748b" }
      ],
      hypothesisQuestion: isInterstellar ? isIcy ? `${name} is on an unbound hyperbola (e = ${e.toFixed(2)}) with strong CO and H\u2082O ice peaks. What is it?` : `${name} is tumbling on an unbound hyperbola (e = ${e.toFixed(2)}) with a non-gravitational push and no dust tail. Best explanation?` : `${name} follows a closed orbit (e = ${e.toFixed(2)}) with steady water-ice outgassing. How should we classify it?`,
      hypotheses: isInterstellar ? isIcy ? [
        {
          id: "p_ok",
          title: "Interstellar Icy Comet (e > 1)",
          detail: "Active frozen gases from another star system escaping the Sun.",
          isCorrect: true,
          feedback: `Confirmed! ${name} is an active interstellar comet passing through our Solar System!`
        },
        {
          id: "p_no1",
          title: "Bound Inner-Belt Asteroid (e < 1)",
          detail: "A dry local rock in a circular orbit.",
          isCorrect: false,
          feedback: "Look at both e > 1 and the high volatile ice peaks\u2014try again!"
        }
      ] : [
        {
          id: "p_ok",
          title: "Volatile-Ice Interstellar Tumbler (e > 1)",
          detail: "Unbound visitor gently accelerated by invisible H\u2082/N\u2082 ice outgassing.",
          isCorrect: true,
          feedback: `Confirmed! ${name} shows \u2019Oumuamua-like tumbling and invisible volatile outgassing!`
        },
        {
          id: "p_no1",
          title: "Gravity-Only Bound Planetoid",
          detail: "Trapped around the Sun with zero outgassing.",
          isCorrect: false,
          feedback: "Both e > 1 and the high Non-Grav Push bar rule out a bound gravity-only rock!"
        }
      ] : [
        {
          id: "p_ok",
          title: "Bound Periodic Solar System Comet (e < 1)",
          detail: "Gravitationally bound to the Sun on a repeating elliptical loop.",
          isCorrect: true,
          feedback: `Exact! With e = ${e.toFixed(2)} < 1, ${name} stays in our Solar System!`
        },
        {
          id: "p_no1",
          title: "Unbound Hyperbolic Visitor (e > 1)",
          detail: "Moving above escape speed from another star.",
          isCorrect: false,
          feedback: "Remember: e < 1 means a closed, bound ellipse around our Sun!"
        }
      ],
      unlockLogIds: [],
      summaryText: `Telemetry captured for ${name} (e = ${e.toFixed(2)}, q = ${q.toFixed(2)} AU). Deep-space catalog updated!`,
      meteoroidCount: Math.min(12, 6 + Math.floor(missionNumber / 2)),
      targetSpeedFactor: Math.min(1.35, 1 + (missionNumber - 3) * 0.05)
    };
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/orbits.ts
  function conicRadiusAU(e, qAU, theta, omega) {
    const denom = 1 + e * Math.cos(theta - omega);
    if (denom <= 0.04) return 99;
    return qAU * (1 + e) / denom;
  }
  function maxTrueAnomaly(e, qAU, maxRadiusAU = 4.6) {
    if (e < 0.999) return Math.PI;
    const asymptote = Math.acos(-1 / e) - 0.04;
    const cosNu = (qAU * (1 + e) / maxRadiusAU - 1) / e;
    if (cosNu >= -1 && cosNu <= 1) {
      return Math.min(asymptote, Math.acos(cosNu));
    }
    return asymptote;
  }
  function sampleOrbitPoints(e, qAU, omega, maxRadiusAU = 4.5, steps = 96) {
    const nuMax = maxTrueAnomaly(e, qAU, maxRadiusAU);
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const nu = -nuMax + t * (2 * nuMax);
      const theta = omega + nu;
      const rAU = conicRadiusAU(e, qAU, theta, omega);
      if (rAU > maxRadiusAU * 1.15) continue;
      pts.push({
        xAU: rAU * Math.cos(theta),
        yAU: rAU * Math.sin(theta),
        rAU,
        theta
      });
    }
    return pts;
  }
  function evaluateOrbitAt(e, qAU, omega, u, direction, maxRadiusAU = 4.3) {
    const nuMax = maxTrueAnomaly(e, qAU, maxRadiusAU);
    const nu = u * nuMax * direction;
    const theta = omega + nu;
    const rAU = Math.min(maxRadiusAU * 1.1, conicRadiusAU(e, qAU, theta, omega));
    const xAU = rAU * Math.cos(theta);
    const yAU = rAU * Math.sin(theta);
    const eps = 0.015 * direction;
    const theta2 = omega + nu + eps;
    const r2 = Math.min(maxRadiusAU * 1.1, conicRadiusAU(e, qAU, theta2, omega));
    const dx = r2 * Math.cos(theta2) - xAU;
    const dy = r2 * Math.sin(theta2) - yAU;
    const len = Math.hypot(dx, dy) || 1;
    const term = Math.max(0.05, 2 / Math.max(0.15, rAU) - (1 - e) / Math.max(0.15, qAU));
    const speedKmS = 29.78 * Math.sqrt(term);
    return {
      xAU,
      yAU,
      rAU,
      vxDir: dx / len,
      vyDir: dy / len,
      speedKmS
    };
  }
  function computeFitMatchPercent(playerE, playerQ, targetE, targetQ) {
    const eDiff = Math.abs(playerE - targetE);
    const qDiff = Math.abs(playerQ - targetQ);
    const err = eDiff / 0.55 * 0.62 + qDiff / 0.65 * 0.38;
    const score = Math.max(0, Math.min(100, Math.round((1 - err) * 100)));
    return score;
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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.65,
    muteStorageKey: "interstellar_intercept_muted",
    defaultSfxMinGapMs: 55
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    try {
      await audio.load({
        bgm: "assets/audio/bgm_deep_space.mp3",
        click: "assets/audio/sfx_click.wav",
        lock: "assets/audio/sfx_lock.wav",
        scan: "assets/audio/sfx_scan.wav",
        boost: "assets/audio/sfx_boost.wav",
        hit: "assets/audio/sfx_hit.wav",
        complete: "assets/audio/sfx_complete.wav",
        error: "assets/audio/sfx_error.wav"
      });
    } catch {
    }
  }
  function unlockAndStartBgm() {
    try {
      audio.unlock();
      if (!bgmStarted) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
    }
  }
  function playSfx(key, volume = 0.7) {
    try {
      audio.playSfx(key, { volume, jitter: 0.04 });
    } catch {
    }
  }
  function toggleMute() {
    return audio.toggleMute();
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/storage.ts
  var STORAGE_KEY = "interstellar_intercept_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    missionsCompleted: 0,
    unlockedLogs: [],
    unlockedPaints: ["cyan"],
    activePaint: "cyan",
    seenExplainers: [],
    tutorialDone: false
  };
  var currentSave = structuredClone(DEFAULT_SAVE);
  async function hydrateSave() {
    try {
      const raw = await loadState(STORAGE_KEY, DEFAULT_SAVE);
      const validPaints = Array.isArray(raw.unlockedPaints) ? raw.unlockedPaints.filter((p) => p in PAINT_THEMES) : ["cyan"];
      if (!validPaints.includes("cyan")) validPaints.unshift("cyan");
      const activePaint = raw.activePaint && raw.activePaint in PAINT_THEMES && validPaints.includes(raw.activePaint) ? raw.activePaint : "cyan";
      currentSave = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore) : 0,
        missionsCompleted: Number.isFinite(raw.missionsCompleted) ? Math.max(0, raw.missionsCompleted) : 0,
        unlockedLogs: Array.isArray(raw.unlockedLogs) ? [...new Set(raw.unlockedLogs)] : [],
        unlockedPaints: [...new Set(validPaints)],
        activePaint,
        seenExplainers: Array.isArray(raw.seenExplainers) ? [...new Set(raw.seenExplainers)] : [],
        tutorialDone: Boolean(raw.tutorialDone)
      };
    } catch {
      currentSave = structuredClone(DEFAULT_SAVE);
    }
    return currentSave;
  }
  function getSave() {
    return currentSave;
  }
  function persistSave(patch) {
    if (patch) {
      currentSave = { ...currentSave, ...patch };
    }
    void saveState(STORAGE_KEY, currentSave).catch(() => {
    });
  }
  function startAutoSave() {
    return registerAutoSave(() => ({ [STORAGE_KEY]: currentSave }), {
      intervalMs: 12e3,
      key: STORAGE_KEY
    });
  }

  // src/scenes/RadarScene.ts
  var RadarScene = class extends import_phaser.default.Scene {
    screen = "title";
    phase = "plot";
    missionIndex = 0;
    currentMission = CURATED_MISSIONS[0];
    score = 0;
    highScore = 0;
    paused = false;
    // Radar projection
    cx = 640;
    cy = 340;
    auScale = 75;
    maxRadarAU = 4.2;
    // Theme
    themeId = "cyan";
    theme = PAINT_THEMES.cyan;
    // Display objects
    bgImage;
    gridGfx;
    orbitGfx;
    fxGfx;
    sunSprite;
    targetSprite;
    probeSprite;
    auLabels = [];
    earthLabel;
    targetLabel;
    // Simulation state
    simTime = 0;
    radarAngle = 0;
    earthAngle = 0.8;
    // Target state
    targetU = -0.35;
    targetXAU = 1.5;
    targetYAU = -1.2;
    targetRAU = 1.9;
    targetSpeedKmS = 42;
    targetVxDir = 1;
    targetVyDir = 0;
    // Phase 1: Plot state
    playerE = 0.65;
    playerQ = 1;
    plotMatchPct = 0;
    // Phase 2: Scan wave state
    scanWaveRadiusAU = -1;
    scanWaveAlpha = 0;
    // Phase 3: Intercept state
    probeXAU = 1;
    probeYAU = 0;
    probeVxAU = 0;
    probeVyAU = 0;
    probeAngle = 0;
    probeShields = 3;
    maxShields = 3;
    probeInvuln = 0;
    boostEnergy = 1;
    boostActiveTimer = 0;
    lockProgress = 0;
    lockDuration = 1;
    interceptElapsed = 0;
    interceptMaxTime = 42;
    meteoroids = [];
    particles = [];
    // Input state
    cursors;
    wasd;
    pointerDown = false;
    pointerTargetAU = null;
    telemetryEmitAccum = 0;
    constructor() {
      super("RadarScene");
    }
    init() {
      this.screen = "title";
      this.phase = "plot";
      this.paused = false;
      this.simTime = 0;
      this.meteoroids = [];
      this.particles = [];
      this.pointerDown = false;
      this.pointerTargetAU = null;
      const save = getSave();
      this.highScore = save.highScore;
      this.themeId = save.activePaint;
      this.theme = PAINT_THEMES[this.themeId] || PAINT_THEMES.cyan;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("oumuamua", "assets/sprites/oumuamua.png");
      this.load.image("borisov", "assets/sprites/borisov.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("meteoroid", "assets/sprites/meteoroid.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(1);
      this.orbitGfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(4);
      this.sunSprite = this.add.image(0, 0, "sun").setDepth(3);
      this.targetSprite = this.add.image(0, 0, "oumuamua").setDepth(5);
      this.probeSprite = this.add.image(0, 0, "probe").setDepth(6).setVisible(false);
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#7dd3fc",
        stroke: "#030712",
        strokeThickness: 3
      };
      this.auLabels = [1, 2, 3, 4].map(
        (au) => this.add.text(0, 0, `${au} AU`, labelStyle).setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.7)
      );
      this.earthLabel = this.add.text(0, 0, "EARTH", { ...labelStyle, fontSize: "11px", color: "#93c5fd" }).setOrigin(0.5, 0).setDepth(3);
      this.targetLabel = this.add.text(0, 0, "1I/'Oumuamua", {
        ...labelStyle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 1).setDepth(7);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          SHIFT: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT)
        };
      }
      this.input.on("pointerdown", (p) => {
        if (this.screen !== "playing" || this.paused) return;
        if (this.phase === "intercept") {
          this.pointerDown = true;
          this.pointerTargetAU = this.screenToAU(p.x, p.y);
        }
      });
      this.input.on("pointermove", (p) => {
        if (this.pointerDown && this.phase === "intercept" && !this.paused) {
          this.pointerTargetAU = this.screenToAU(p.x, p.y);
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
        this.pointerTargetAU = null;
      });
      const onStartGame = () => this.startNewSession();
      const onPlotChanged = (e, q) => this.handlePlotChanged(e, q);
      const onLockOrbit = (selectedClass) => this.handleLockOrbit(selectedClass);
      const onRunScan = () => this.handleRunScan();
      const onHypothesisPassed = (bonus) => this.handleHypothesisPassed(bonus);
      const onTriggerBoost = () => this.triggerBoost();
      const onNextMission = () => this.loadMission(this.missionIndex + 1);
      const onRetryIntercept = () => this.startInterceptPhase();
      const onSetPaint = (paintId) => this.applyTheme(paintId);
      const onSetPaused = (paused) => {
        this.paused = paused;
      };
      gameEvents.on("ui:startGame", onStartGame);
      gameEvents.on("ui:plotChanged", onPlotChanged);
      gameEvents.on("ui:lockOrbit", onLockOrbit);
      gameEvents.on("ui:runScan", onRunScan);
      gameEvents.on("ui:hypothesisPassed", onHypothesisPassed);
      gameEvents.on("ui:triggerBoost", onTriggerBoost);
      gameEvents.on("ui:nextMission", onNextMission);
      gameEvents.on("ui:retryIntercept", onRetryIntercept);
      gameEvents.on("ui:setPaint", onSetPaint);
      gameEvents.on("ui:setPaused", onSetPaused);
      const onResize = () => this.updateLayout();
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        gameEvents.off("ui:startGame", onStartGame);
        gameEvents.off("ui:plotChanged", onPlotChanged);
        gameEvents.off("ui:lockOrbit", onLockOrbit);
        gameEvents.off("ui:runScan", onRunScan);
        gameEvents.off("ui:hypothesisPassed", onHypothesisPassed);
        gameEvents.off("ui:triggerBoost", onTriggerBoost);
        gameEvents.off("ui:nextMission", onNextMission);
        gameEvents.off("ui:retryIntercept", onRetryIntercept);
        gameEvents.off("ui:setPaint", onSetPaint);
        gameEvents.off("ui:setPaused", onSetPaused);
        this.clearMeteoroids();
      });
      this.updateLayout();
      this.renderFrame();
    }
    applyTheme(paintId) {
      if (!(paintId in PAINT_THEMES)) return;
      this.themeId = paintId;
      this.theme = PAINT_THEMES[paintId];
      persistSave({ activePaint: paintId });
    }
    startNewSession() {
      this.screen = "playing";
      this.score = 0;
      gameEvents.emit("game:scoreChanged", this.score, this.highScore);
      this.loadMission(0);
    }
    loadMission(index) {
      this.missionIndex = index;
      this.currentMission = index < CURATED_MISSIONS.length ? CURATED_MISSIONS[index] : generateProceduralMission(index + 1);
      this.phase = "plot";
      this.clearMeteoroids();
      this.particles = [];
      this.probeSprite.setVisible(false);
      this.scanWaveRadiusAU = -1;
      this.scanWaveAlpha = 0;
      this.targetSprite.setTexture(this.currentMission.spriteKey);
      this.targetSprite.setVisible(true);
      this.targetLabel.setText(this.currentMission.name).setVisible(true);
      this.playerE = this.currentMission.orbitClass === "interstellar" ? 0.68 : 1.48;
      this.playerQ = Number(
        Math.max(0.35, Math.min(2, this.currentMission.perihelionAU + 0.45)).toFixed(2)
      );
      this.targetU = -0.32;
      this.updateTargetPosition();
      this.plotMatchPct = computeFitMatchPercent(
        this.playerE,
        this.playerQ,
        this.currentMission.eccentricity,
        this.currentMission.perihelionAU
      );
      this.updateLayout();
      gameEvents.emit("game:missionLoaded", this.currentMission, index);
      gameEvents.emit("game:phaseChanged", "plot");
      gameEvents.emit(
        "game:plotTelemetry",
        this.plotMatchPct,
        this.targetSpeedKmS,
        this.playerE,
        this.playerQ
      );
    }
    handlePlotChanged(e, q) {
      if (this.phase !== "plot") return;
      this.playerE = e;
      this.playerQ = q;
      this.plotMatchPct = computeFitMatchPercent(
        this.playerE,
        this.playerQ,
        this.currentMission.eccentricity,
        this.currentMission.perihelionAU
      );
      gameEvents.emit(
        "game:plotTelemetry",
        this.plotMatchPct,
        this.targetSpeedKmS,
        this.playerE,
        this.playerQ
      );
    }
    handleLockOrbit(selectedClass) {
      if (this.phase !== "plot") return;
      if (selectedClass !== this.currentMission.orbitClass) {
        playSfx("error", 0.65);
        return;
      }
      const accuracyBonus = Math.round(50 + this.plotMatchPct * 0.5);
      this.addScore(accuracyBonus);
      playSfx("lock", 0.75);
      this.phase = "scan";
      this.updateLayout();
      gameEvents.emit("game:phaseChanged", "scan");
    }
    handleRunScan() {
      if (this.phase !== "scan") return;
      this.scanWaveRadiusAU = 0.2;
      this.scanWaveAlpha = 1;
      playSfx("scan", 0.75);
    }
    handleHypothesisPassed(bonusPoints) {
      if (this.phase !== "scan") return;
      this.addScore(bonusPoints);
      playSfx("lock", 0.75);
      this.startInterceptPhase();
    }
    startInterceptPhase() {
      this.phase = "intercept";
      this.probeShields = this.maxShields;
      this.probeInvuln = 0;
      this.boostEnergy = 1;
      this.boostActiveTimer = 0;
      this.lockProgress = 0;
      this.interceptElapsed = 0;
      this.particles = [];
      this.pointerDown = false;
      this.pointerTargetAU = null;
      this.targetU = -0.52;
      this.updateTargetPosition();
      const startAngle = this.earthAngle;
      this.probeXAU = Math.cos(startAngle) * 1;
      this.probeYAU = Math.sin(startAngle) * 1;
      this.probeVxAU = 0;
      this.probeVyAU = 0;
      this.probeAngle = Math.atan2(this.targetYAU - this.probeYAU, this.targetXAU - this.probeXAU);
      this.probeSprite.setVisible(true);
      this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.spawnMeteoroids(this.currentMission.meteoroidCount);
      this.updateLayout();
      gameEvents.emit("game:phaseChanged", "intercept");
    }
    spawnMeteoroids(count) {
      this.clearMeteoroids();
      for (let i = 0; i < count; i++) {
        const angle = i / count * Math.PI * 2 + 0.4;
        const dist = 1.55 + i % 3 * 0.72;
        const xAU = Math.cos(angle) * dist;
        const yAU = Math.sin(angle) * dist;
        const speed = 0.24 + i % 4 * 0.08;
        const moveAngle = angle + Math.PI * 0.65 + (i % 2 === 0 ? 0.25 : -0.25);
        const sprite = this.add.image(0, 0, "meteoroid").setDepth(5);
        this.meteoroids.push({
          sprite,
          xAU,
          yAU,
          vxAU: Math.cos(moveAngle) * speed,
          vyAU: Math.sin(moveAngle) * speed,
          radiusAU: 0.14 + i % 2 * 0.03,
          rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.9 + i % 3 * 0.4)
        });
      }
    }
    clearMeteoroids() {
      for (const m of this.meteoroids) {
        if (m.sprite && m.sprite.scene) {
          m.sprite.destroy();
        }
      }
      this.meteoroids = [];
    }
    triggerBoost() {
      if (this.screen !== "playing" || this.phase !== "intercept" || this.paused) return;
      if (this.boostEnergy < 0.35 || this.boostActiveTimer > 0) return;
      this.boostEnergy = Math.max(0, this.boostEnergy - 0.42);
      this.boostActiveTimer = 0.48;
      playSfx("boost", 0.7);
    }
    addScore(points) {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        persistSave({ highScore: this.highScore });
      }
      gameEvents.emit("game:scoreChanged", this.score, this.highScore);
    }
    auToScreen(xAU, yAU) {
      return {
        x: this.cx + xAU * this.auScale,
        y: this.cy + yAU * this.auScale
      };
    }
    screenToAU(x, y) {
      return {
        x: (x - this.cx) / this.auScale,
        y: (y - this.cy) / this.auScale
      };
    }
    updateLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const isCompactH = h < 480;
      const topSafe = this.screen === "title" ? 20 : isCompactH ? 48 : 66;
      let bottomSafe = 20;
      if (this.screen === "playing") {
        if (this.phase === "plot") bottomSafe = isCompactH ? 116 : w < 560 ? 275 : 168;
        else if (this.phase === "scan") bottomSafe = isCompactH ? 130 : w < 560 ? 290 : 210;
        else if (this.phase === "intercept") bottomSafe = isCompactH ? 88 : 118;
      }
      const availW = Math.max(200, w - 32);
      const availH = Math.max(160, h - topSafe - bottomSafe);
      this.cx = w * 0.5;
      this.cy = topSafe + availH * 0.5;
      this.auScale = Math.min(availW, availH) / (this.maxRadarAU * 2.08);
      const sunDisplay = Math.max(30, Math.min(62, this.auScale * 0.68));
      if (this.sunSprite) {
        this.sunSprite.setPosition(this.cx, this.cy).setDisplaySize(sunDisplay, sunDisplay);
      }
      const targetBase = Math.max(24, Math.min(48, this.auScale * 0.54));
      if (this.targetSprite) {
        if (this.currentMission.spriteKey === "oumuamua") {
          this.targetSprite.setDisplaySize(targetBase * 1.15, targetBase * 0.32);
        } else {
          this.targetSprite.setDisplaySize(targetBase * 1.2, targetBase * 0.62);
        }
      }
      const probeDisplay = Math.max(24, Math.min(44, this.auScale * 0.52));
      if (this.probeSprite) {
        this.probeSprite.setDisplaySize(probeDisplay, probeDisplay);
      }
      for (const m of this.meteoroids) {
        const mSize = Math.max(18, Math.min(34, m.radiusAU * 2.2 * this.auScale));
        m.sprite.setDisplaySize(mSize, mSize);
      }
      this.auLabels.forEach((lbl, idx) => {
        const au = idx + 1;
        lbl.setPosition(this.cx + 16, this.cy - au * this.auScale + 8);
        lbl.setVisible(this.auScale * au > 26);
      });
    }
    updateTargetPosition() {
      const pos = evaluateOrbitAt(
        this.currentMission.eccentricity,
        this.currentMission.perihelionAU,
        this.currentMission.omegaRad,
        this.targetU,
        this.currentMission.direction,
        this.maxRadarAU
      );
      this.targetXAU = pos.xAU;
      this.targetYAU = pos.yAU;
      this.targetRAU = pos.rAU;
      this.targetSpeedKmS = pos.speedKmS;
      this.targetVxDir = pos.vxDir;
      this.targetVyDir = pos.vyDir;
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) {
        this.renderFrame();
        return;
      }
      this.simTime += dt;
      this.radarAngle = (this.radarAngle + dt * 0.65) % (Math.PI * 2);
      this.earthAngle = (this.earthAngle + dt * 0.14) % (Math.PI * 2);
      if (this.screen === "title") {
        this.targetU += dt * 0.16;
        if (this.targetU > 0.85) this.targetU = -0.85;
        this.updateTargetPosition();
        this.renderFrame();
        return;
      }
      if (this.scanWaveAlpha > 0) {
        this.scanWaveRadiusAU += dt * 3.4;
        this.scanWaveAlpha = Math.max(0, this.scanWaveAlpha - dt * 0.85);
      }
      if (this.phase === "plot" || this.phase === "scan") {
        this.targetU += dt * 0.12;
        if (this.targetU > 0.58) this.targetU = -0.58;
        this.updateTargetPosition();
        if (this.currentMission.hasComa && Math.random() < 0.35) {
          this.particles.push({
            xAU: this.targetXAU,
            yAU: this.targetYAU,
            vxAU: -this.targetVxDir * 0.25 + (Math.random() - 0.5) * 0.08,
            vyAU: -this.targetVyDir * 0.25 + (Math.random() - 0.5) * 0.08,
            life: 0.7,
            maxLife: 0.7,
            size: 3.5,
            color: 6809849
          });
        }
      } else if (this.phase === "intercept") {
        this.stepIntercept(dt);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.xAU += p.vxAU * dt;
        p.yAU += p.vyAU * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      this.renderFrame();
    }
    stepIntercept(dt) {
      this.interceptElapsed += dt;
      const speedRate = 0.036 * this.currentMission.targetSpeedFactor;
      this.targetU += dt * speedRate;
      this.updateTargetPosition();
      const remainingSec = Math.max(0, this.interceptMaxTime - this.interceptElapsed);
      if (this.targetU >= 0.96 || remainingSec <= 0) {
        this.finishIntercept(false, "The visitor escaped past the outer radar perimeter!");
        return;
      }
      if (this.boostActiveTimer > 0) {
        this.boostActiveTimer = Math.max(0, this.boostActiveTimer - dt);
      } else {
        this.boostEnergy = Math.min(1, this.boostEnergy + dt * 0.24);
      }
      if (this.probeInvuln > 0) {
        this.probeInvuln = Math.max(0, this.probeInvuln - dt);
        if (this.probeInvuln === 0) {
          this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      let ax = 0;
      let ay = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) ax -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) ax += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) ay -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) ay += 1;
      if (this.wasd?.SPACE && import_phaser.default.Input.Keyboard.JustDown(this.wasd.SPACE) || this.wasd?.SHIFT && import_phaser.default.Input.Keyboard.JustDown(this.wasd.SHIFT)) {
        this.triggerBoost();
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.2) ax += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.2) ay += pad.axes[1];
        if (pad.buttons[0]?.pressed) this.triggerBoost();
      }
      if (ax === 0 && ay === 0 && this.pointerDown && this.pointerTargetAU) {
        const dx = this.pointerTargetAU.x - this.probeXAU;
        const dy = this.pointerTargetAU.y - this.probeYAU;
        const d = Math.hypot(dx, dy);
        if (d > 0.08) {
          ax = dx / d;
          ay = dy / d;
        }
      }
      const mag = Math.hypot(ax, ay);
      if (mag > 0.01) {
        ax /= mag;
        ay /= mag;
        const accel = this.boostActiveTimer > 0 ? 5.2 : 2.9;
        this.probeVxAU += ax * accel * dt;
        this.probeVyAU += ay * accel * dt;
        this.probeAngle = Math.atan2(ay, ax);
        this.particles.push({
          xAU: this.probeXAU - Math.cos(this.probeAngle) * 0.14,
          yAU: this.probeYAU - Math.sin(this.probeAngle) * 0.14,
          vxAU: -Math.cos(this.probeAngle) * (this.boostActiveTimer > 0 ? 1.4 : 0.7) + (Math.random() - 0.5) * 0.2,
          vyAU: -Math.sin(this.probeAngle) * (this.boostActiveTimer > 0 ? 1.4 : 0.7) + (Math.random() - 0.5) * 0.2,
          life: 0.35,
          maxLife: 0.35,
          size: this.boostActiveTimer > 0 ? 4.5 : 3,
          color: this.boostActiveTimer > 0 ? this.theme.secondaryHex : this.theme.primaryHex
        });
      }
      const damping = Math.exp(-2.1 * dt);
      this.probeVxAU *= damping;
      this.probeVyAU *= damping;
      const maxSpeed = this.boostActiveTimer > 0 ? 2.4 : 1.38;
      const speed = Math.hypot(this.probeVxAU, this.probeVyAU);
      if (speed > maxSpeed) {
        this.probeVxAU = this.probeVxAU / speed * maxSpeed;
        this.probeVyAU = this.probeVyAU / speed * maxSpeed;
      }
      this.probeXAU += this.probeVxAU * dt;
      this.probeYAU += this.probeVyAU * dt;
      const probeR = Math.hypot(this.probeXAU, this.probeYAU);
      if (probeR > this.maxRadarAU - 0.15) {
        const k = (this.maxRadarAU - 0.15) / probeR;
        this.probeXAU *= k;
        this.probeYAU *= k;
      } else if (probeR < 0.36) {
        const k = 0.36 / (probeR || 0.01);
        this.probeXAU *= k;
        this.probeYAU *= k;
      }
      for (const m of this.meteoroids) {
        m.xAU += m.vxAU * dt;
        m.yAU += m.vyAU * dt;
        m.sprite.rotation += m.rotSpeed * dt;
        const mr = Math.hypot(m.xAU, m.yAU);
        if (mr > this.maxRadarAU + 0.25) {
          m.xAU = -m.xAU * 0.9;
          m.yAU = -m.yAU * 0.9;
        }
        if (this.probeInvuln <= 0) {
          const dist = Math.hypot(m.xAU - this.probeXAU, m.yAU - this.probeYAU);
          if (dist < m.radiusAU * 0.78 + 0.12) {
            this.handleProbeHit(m);
            if (this.phase !== "intercept") return;
          }
        }
      }
      const distToTarget = Math.hypot(this.targetXAU - this.probeXAU, this.targetYAU - this.probeYAU);
      const interceptRadius = 0.44;
      if (distToTarget <= interceptRadius) {
        this.lockProgress = Math.min(this.lockDuration, this.lockProgress + dt);
        if (this.lockProgress >= this.lockDuration) {
          this.finishIntercept(true, this.currentMission.summaryText);
          return;
        }
      } else {
        this.lockProgress = Math.max(0, this.lockProgress - dt * 0.45);
      }
      this.telemetryEmitAccum += dt;
      if (this.telemetryEmitAccum >= 0.065) {
        this.telemetryEmitAccum = 0;
        gameEvents.emit("game:interceptTelemetry", {
          shields: this.probeShields,
          maxShields: this.maxShields,
          distAU: distToTarget,
          escapeSec: Math.ceil(remainingSec),
          lockPct: Math.round(this.lockProgress / this.lockDuration * 100),
          boostPct: Math.round(this.boostEnergy * 100)
        });
      }
    }
    handleProbeHit(m) {
      this.probeShields = Math.max(0, this.probeShields - 1);
      this.probeInvuln = 1.1;
      playSfx("hit", 0.8);
      this.cameras.main.shake(160, 8e-3);
      this.probeSprite.setTint(16729190).setTintMode(import_phaser.default.TintModes.FILL);
      const dx = this.probeXAU - m.xAU;
      const dy = this.probeYAU - m.yAU;
      const d = Math.hypot(dx, dy) || 1;
      this.probeVxAU = dx / d * 1.1;
      this.probeVyAU = dy / d * 1.1;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2;
        this.particles.push({
          xAU: this.probeXAU,
          yAU: this.probeYAU,
          vxAU: Math.cos(a) * 0.9,
          vyAU: Math.sin(a) * 0.9,
          life: 0.4,
          maxLife: 0.4,
          size: 3.5,
          color: 16478597
        });
      }
      if (this.probeShields <= 0) {
        this.finishIntercept(
          false,
          "Micro-meteoroid impacts depleted the probe shields! Re-launching from Earth L2."
        );
      }
    }
    finishIntercept(success, reason) {
      this.pointerDown = false;
      this.pointerTargetAU = null;
      if (!success) {
        this.phase = "failed";
        playSfx("error", 0.75);
        gameEvents.emit("game:phaseChanged", "failed");
        gameEvents.emit("game:missionResult", {
          success: false,
          scoreGained: 0,
          newlyUnlockedLogs: [],
          newlyUnlockedPaints: [],
          reason
        });
        return;
      }
      this.phase = "complete";
      playSfx("complete", 0.85);
      const shieldBonus = this.probeShields * 30;
      const missionPoints = 120 + shieldBonus;
      this.addScore(missionPoints);
      const save = getSave();
      const newlyUnlockedLogs = [];
      for (const logId of this.currentMission.unlockLogIds) {
        if (!save.unlockedLogs.includes(logId)) {
          save.unlockedLogs.push(logId);
          newlyUnlockedLogs.push(logId);
        }
      }
      const newlyUnlockedPaints = [];
      for (const theme of Object.values(PAINT_THEMES)) {
        if (this.score >= theme.unlockScore && !save.unlockedPaints.includes(theme.id)) {
          save.unlockedPaints.push(theme.id);
          newlyUnlockedPaints.push(theme.id);
        }
      }
      persistSave({
        highScore: this.highScore,
        missionsCompleted: save.missionsCompleted + 1,
        unlockedLogs: save.unlockedLogs,
        unlockedPaints: save.unlockedPaints
      });
      gameEvents.emit("game:phaseChanged", "complete");
      gameEvents.emit("game:missionResult", {
        success: true,
        scoreGained: missionPoints,
        newlyUnlockedLogs,
        newlyUnlockedPaints,
        reason
      });
    }
    renderFrame() {
      this.gridGfx.clear();
      this.orbitGfx.clear();
      this.fxGfx.clear();
      for (let au = 1; au <= 4; au++) {
        const rPx = au * this.auScale;
        const isEarthRing = au === 1;
        this.gridGfx.lineStyle(
          isEarthRing ? 1.5 : 1,
          isEarthRing ? 6333946 : this.theme.gridHex,
          isEarthRing ? 0.38 : 0.18
        );
        this.gridGfx.strokeCircle(this.cx, this.cy, rPx);
      }
      const outerR = this.maxRadarAU * this.auScale;
      this.gridGfx.lineStyle(1, this.theme.gridHex, 0.1);
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = deg * Math.PI / 180;
        this.gridGfx.beginPath();
        this.gridGfx.moveTo(this.cx + Math.cos(rad) * 24, this.cy + Math.sin(rad) * 24);
        this.gridGfx.lineTo(this.cx + Math.cos(rad) * outerR, this.cy + Math.sin(rad) * outerR);
        this.gridGfx.strokePath();
      }
      this.gridGfx.fillStyle(this.theme.primaryHex, 0.06);
      this.gridGfx.slice(
        this.cx,
        this.cy,
        outerR,
        this.radarAngle - 0.28,
        this.radarAngle,
        false
      );
      this.gridGfx.fillPath();
      this.gridGfx.lineStyle(1.5, this.theme.primaryHex, 0.28);
      this.gridGfx.beginPath();
      this.gridGfx.moveTo(this.cx, this.cy);
      this.gridGfx.lineTo(
        this.cx + Math.cos(this.radarAngle) * outerR,
        this.cy + Math.sin(this.radarAngle) * outerR
      );
      this.gridGfx.strokePath();
      const earthPos = this.auToScreen(Math.cos(this.earthAngle), Math.sin(this.earthAngle));
      this.gridGfx.fillStyle(6333946, 1);
      this.gridGfx.fillCircle(earthPos.x, earthPos.y, 4.5);
      this.gridGfx.lineStyle(1.5, 9684477, 0.55);
      this.gridGfx.strokeCircle(earthPos.x, earthPos.y, 8);
      this.earthLabel.setPosition(earthPos.x, earthPos.y + 10);
      const sunPulse = 1 + Math.sin(this.simTime * 3) * 0.07;
      this.fxGfx.fillStyle(16096779, 0.14);
      this.fxGfx.fillCircle(this.cx, this.cy, this.auScale * 0.48 * sunPulse);
      if (this.screen === "title") {
        this.drawLuminousOrbit(1.2, 0.55, -0.65, this.theme.hyperbolaHex, 0.9, false);
        this.drawLuminousOrbit(0.62, 0.95, 0.9, this.theme.ellipseHex, 0.65, true);
      } else if (this.phase === "plot") {
        const blipUs = [-0.84, -0.42, 0.08, 0.64];
        for (const u of blipUs) {
          const pt = evaluateOrbitAt(
            this.currentMission.eccentricity,
            this.currentMission.perihelionAU,
            this.currentMission.omegaRad,
            u,
            this.currentMission.direction,
            this.maxRadarAU
          );
          const s = this.auToScreen(pt.xAU, pt.yAU);
          const pulse = 7 + Math.sin(this.simTime * 5 + u * 8) * 2;
          this.orbitGfx.lineStyle(1.5, 16498468, 0.85);
          this.orbitGfx.strokeCircle(s.x, s.y, pulse);
          this.orbitGfx.fillStyle(16707722, 1);
          this.orbitGfx.fillCircle(s.x, s.y, 3.2);
        }
        const playerColor = this.playerE >= 1 ? this.theme.hyperbolaHex : this.theme.ellipseHex;
        this.drawLuminousOrbit(
          this.playerE,
          this.playerQ,
          this.currentMission.omegaRad,
          playerColor,
          0.95,
          true
        );
      } else {
        const orbitColor = this.currentMission.orbitClass === "interstellar" ? this.theme.hyperbolaHex : this.theme.ellipseHex;
        this.drawLuminousOrbit(
          this.currentMission.eccentricity,
          this.currentMission.perihelionAU,
          this.currentMission.omegaRad,
          orbitColor,
          0.95,
          false
        );
      }
      const targetScreen = this.auToScreen(this.targetXAU, this.targetYAU);
      this.targetSprite.setPosition(targetScreen.x, targetScreen.y);
      if (this.currentMission.tumbleRate > 1) {
        this.targetSprite.rotation = this.simTime * this.currentMission.tumbleRate;
      } else {
        this.targetSprite.rotation = Math.atan2(this.targetVyDir, this.targetVxDir);
      }
      this.targetLabel.setPosition(targetScreen.x, targetScreen.y - 22);
      const radialDot = (this.targetXAU * this.targetVxDir + this.targetYAU * this.targetVyDir) / (this.targetRAU || 1);
      const dopplerColor = radialDot < 0 ? 3718648 : 16486972;
      const arrowLen = Math.min(54, Math.max(26, this.targetSpeedKmS * 0.65));
      const ax2 = targetScreen.x + this.targetVxDir * arrowLen;
      const ay2 = targetScreen.y + this.targetVyDir * arrowLen;
      this.fxGfx.lineStyle(2.5, dopplerColor, 0.9);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(targetScreen.x, targetScreen.y);
      this.fxGfx.lineTo(ax2, ay2);
      this.fxGfx.strokePath();
      const ang = Math.atan2(this.targetVyDir, this.targetVxDir);
      this.fxGfx.fillStyle(dopplerColor, 0.95);
      this.fxGfx.fillTriangle(
        ax2,
        ay2,
        ax2 - Math.cos(ang - 0.5) * 8,
        ay2 - Math.sin(ang - 0.5) * 8,
        ax2 - Math.cos(ang + 0.5) * 8,
        ay2 - Math.sin(ang + 0.5) * 8
      );
      if (this.scanWaveAlpha > 0) {
        this.fxGfx.lineStyle(3, this.theme.primaryHex, this.scanWaveAlpha);
        this.fxGfx.strokeCircle(this.cx, this.cy, this.scanWaveRadiusAU * this.auScale);
        this.fxGfx.lineStyle(1.5, 16777215, this.scanWaveAlpha * 0.6);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(earthPos.x, earthPos.y);
        this.fxGfx.lineTo(targetScreen.x, targetScreen.y);
        this.fxGfx.strokePath();
      }
      if (this.phase === "intercept" || this.phase === "complete") {
        const ringR = 0.44 * this.auScale;
        const pulse = 1 + Math.sin(this.simTime * 6) * 0.06;
        const locking = this.lockProgress > 0.02;
        this.fxGfx.lineStyle(2.2, locking ? 3462041 : this.theme.primaryHex, 0.85);
        this.fxGfx.strokeCircle(targetScreen.x, targetScreen.y, ringR * pulse);
        if (locking) {
          const arcEnd = -Math.PI / 2 + this.lockProgress / this.lockDuration * Math.PI * 2;
          this.fxGfx.lineStyle(4.5, 3462041, 1);
          this.fxGfx.beginPath();
          this.fxGfx.arc(targetScreen.x, targetScreen.y, ringR + 6, -Math.PI / 2, arcEnd, false);
          this.fxGfx.strokePath();
        }
        const probeScreen = this.auToScreen(this.probeXAU, this.probeYAU);
        this.probeSprite.setPosition(probeScreen.x, probeScreen.y);
        this.probeSprite.rotation = this.probeAngle;
        if (locking) {
          this.fxGfx.lineStyle(3, 3462041, 0.8);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(probeScreen.x, probeScreen.y);
          this.fxGfx.lineTo(targetScreen.x, targetScreen.y);
          this.fxGfx.strokePath();
        }
        for (const m of this.meteoroids) {
          const ms = this.auToScreen(m.xAU, m.yAU);
          m.sprite.setPosition(ms.x, ms.y);
          this.fxGfx.lineStyle(1, 16478597, 0.35);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(ms.x, ms.y);
          this.fxGfx.lineTo(ms.x + m.vxAU * this.auScale * 0.55, ms.y + m.vyAU * this.auScale * 0.55);
          this.fxGfx.strokePath();
        }
      }
      for (const p of this.particles) {
        const ps = this.auToScreen(p.xAU, p.yAU);
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(ps.x, ps.y, p.size * alpha);
      }
    }
    drawLuminousOrbit(e, qAU, omega, color, alpha, dashed) {
      const pts = sampleOrbitPoints(e, qAU, omega, this.maxRadarAU, 92);
      if (pts.length < 2) return;
      const strokeCurve = (lineWidth, lineAlpha) => {
        this.orbitGfx.lineStyle(lineWidth, color, lineAlpha);
        for (let i = 0; i < pts.length - 1; i++) {
          if (dashed && i % 3 === 2) continue;
          const p1 = this.auToScreen(pts[i].xAU, pts[i].yAU);
          const p2 = this.auToScreen(pts[i + 1].xAU, pts[i + 1].yAU);
          this.orbitGfx.beginPath();
          this.orbitGfx.moveTo(p1.x, p1.y);
          this.orbitGfx.lineTo(p2.x, p2.y);
          this.orbitGfx.strokePath();
        }
      };
      strokeCurve(6, alpha * 0.2);
      strokeCurve(2.2, alpha);
    }
  };

  // src/ui.ts
  var UIController = class {
    currentMission = null;
    selectedClass = null;
    currentMatchPct = 0;
    explainerQueue = [];
    isTutorialMode = false;
    tutorialIndex = 0;
    // Cached DOM references
    screenTitle = document.getElementById("screen-title");
    hudTop = document.getElementById("hud-top");
    panelPlot = document.getElementById("panel-plot");
    panelScan = document.getElementById("panel-scan");
    panelIntercept = document.getElementById("panel-intercept");
    hudMissionCode = document.getElementById("hud-mission-code");
    hudMissionName = document.getElementById("hud-mission-name");
    hudPhaseLabel = document.getElementById("hud-phase-label");
    hudScore = document.getElementById("hud-score");
    badgeLogs = document.getElementById("badge-logs");
    btnMute = document.getElementById("btn-mute");
    sliderE = document.getElementById("slider-e");
    sliderQ = document.getElementById("slider-q");
    valE = document.getElementById("val-e");
    valQ = document.getElementById("val-q");
    valSpeed = document.getElementById("val-speed");
    plotMatchPct = document.getElementById("plot-match-pct");
    plotMatchBar = document.getElementById("plot-match-bar");
    orbitTypeReadout = document.getElementById("orbit-type-readout");
    btnClassBound = document.getElementById("btn-class-bound");
    btnClassInter = document.getElementById("btn-class-interstellar");
    btnLockOrbit = document.getElementById("btn-lock-orbit");
    scanPrompt = document.getElementById("scan-prompt");
    btnRunScan = document.getElementById("btn-run-scan");
    scanResultsWrap = document.getElementById("scan-results-wrap");
    scanAnomalyBadge = document.getElementById("scan-anomaly-badge");
    spectrumBars = document.getElementById("spectrum-bars");
    hypothesisQuestion = document.getElementById("hypothesis-question");
    hypothesisChoices = document.getElementById("hypothesis-choices");
    hypothesisFeedback = document.getElementById("hypothesis-feedback");
    hudShields = document.getElementById("hud-shields");
    hudDist = document.getElementById("hud-dist");
    hudEscape = document.getElementById("hud-escape");
    hudLockBar = document.getElementById("hud-lock-bar");
    boostMeterFill = document.getElementById("boost-meter-fill");
    interceptHint = document.getElementById("intercept-hint");
    modalExplainer = document.getElementById("modal-explainer");
    explainerBadge = document.getElementById("explainer-badge");
    explainerStep = document.getElementById("explainer-step");
    explainerTitle = document.getElementById("explainer-title");
    explainerBody = document.getElementById("explainer-body");
    explainerAnalogy = document.getElementById("explainer-analogy");
    explainerFormula = document.getElementById("explainer-formula");
    btnExplainerSkip = document.getElementById("btn-explainer-skip");
    btnExplainerNext = document.getElementById("btn-explainer-next");
    modalResult = document.getElementById("modal-result");
    resultBadge = document.getElementById("result-badge");
    resultTitle = document.getElementById("result-title");
    resultSummary = document.getElementById("result-summary");
    resultRewards = document.getElementById("result-rewards");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnResultSecondary = document.getElementById("btn-result-secondary");
    modalEncyclopedia = document.getElementById("modal-encyclopedia");
    encyclopediaList = document.getElementById("encyclopedia-list");
    modalPaint = document.getElementById("modal-paint");
    paintGrid = document.getElementById("paint-grid");
    lastResultWasSuccess = true;
    mount() {
      this.applyBodyTheme(getSave().activePaint);
      this.updateLogsBadge();
      this.updateMuteIcon();
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.interceptHint.textContent = "Drag anywhere on the radar to steer \xB7 Tap ION BOOST";
      }
      document.getElementById("btn-start").addEventListener("click", () => {
        void initAudio().then(() => unlockAndStartBgm());
        unlockAndStartBgm();
        playSfx("lock", 0.7);
        this.screenTitle.classList.add("hidden");
        this.hudTop.classList.remove("hidden");
        gameEvents.emit("ui:startGame");
        this.maybeStartTutorial();
      });
      document.getElementById("btn-encyclopedia").addEventListener("click", () => {
        playSfx("click");
        this.openEncyclopedia();
      });
      document.getElementById("btn-enc-close").addEventListener("click", () => {
        playSfx("click");
        this.modalEncyclopedia.classList.add("hidden");
        this.syncModalState();
        gameEvents.emit("ui:setPaused", false);
      });
      document.getElementById("btn-paint").addEventListener("click", () => {
        playSfx("click");
        this.openPaintPicker();
      });
      document.getElementById("btn-paint-close").addEventListener("click", () => {
        playSfx("click");
        this.modalPaint.classList.add("hidden");
        this.syncModalState();
        gameEvents.emit("ui:setPaused", false);
      });
      this.btnMute.addEventListener("click", () => {
        toggleMute();
        this.updateMuteIcon();
      });
      const onSliderChange = () => {
        const e = parseFloat(this.sliderE.value);
        const q = parseFloat(this.sliderQ.value);
        this.renderPlotValues(e, q);
        gameEvents.emit("ui:plotChanged", e, q);
      };
      this.sliderE.addEventListener("input", onSliderChange);
      this.sliderQ.addEventListener("input", onSliderChange);
      this.btnClassBound.addEventListener("click", () => {
        playSfx("click");
        this.selectedClass = "bound";
        this.btnClassBound.classList.add("selected");
        this.btnClassInter.classList.remove("selected");
        this.updateLockButton();
      });
      this.btnClassInter.addEventListener("click", () => {
        playSfx("click");
        this.selectedClass = "interstellar";
        this.btnClassInter.classList.add("selected");
        this.btnClassBound.classList.remove("selected");
        this.updateLockButton();
      });
      this.btnLockOrbit.addEventListener("click", () => {
        if (!this.selectedClass) return;
        gameEvents.emit("ui:lockOrbit", this.selectedClass);
      });
      this.btnRunScan.addEventListener("click", () => {
        gameEvents.emit("ui:runScan");
        this.btnRunScan.disabled = true;
        this.btnRunScan.classList.remove("pulse-btn");
        this.btnRunScan.textContent = "SCAN COMPLETE";
        this.revealSpectralData();
      });
      document.getElementById("btn-ion-boost").addEventListener("click", () => {
        gameEvents.emit("ui:triggerBoost");
      });
      this.btnExplainerNext.addEventListener("click", () => {
        playSfx("click");
        this.advanceExplainer();
      });
      this.btnExplainerSkip.addEventListener("click", () => {
        playSfx("click");
        this.isTutorialMode = false;
        persistSave({ tutorialDone: true });
        this.explainerQueue = [];
        this.closeExplainer();
      });
      this.btnResultPrimary.addEventListener("click", () => {
        playSfx("click");
        this.modalResult.classList.add("hidden");
        if (this.lastResultWasSuccess) {
          gameEvents.emit("ui:nextMission");
        } else {
          gameEvents.emit("ui:retryIntercept");
        }
      });
      this.btnResultSecondary.addEventListener("click", () => {
        playSfx("click");
        this.modalResult.classList.add("hidden");
        this.openEncyclopedia();
      });
      gameEvents.on("game:missionLoaded", (mission, index) => {
        this.currentMission = mission;
        this.hudMissionCode.textContent = mission.code;
        this.hudMissionName.textContent = `${mission.name} (${mission.year})`;
        this.selectedClass = null;
        this.btnClassBound.classList.remove("selected");
        this.btnClassInter.classList.remove("selected");
        if (index === 1) {
          this.triggerConceptExplainer("borisov_intro");
        } else if (index === 2) {
          this.triggerConceptExplainer("bound_contrast");
        }
      });
      gameEvents.on("game:phaseChanged", (phase) => this.handlePhaseChanged(phase));
      gameEvents.on("game:scoreChanged", (score) => {
        this.hudScore.textContent = String(score);
      });
      gameEvents.on("game:plotTelemetry", (matchPct, speedKmS, e, q) => {
        this.currentMatchPct = matchPct;
        this.sliderE.value = e.toFixed(2);
        this.sliderQ.value = q.toFixed(2);
        this.renderPlotValues(e, q);
        this.plotMatchPct.textContent = `${matchPct}%`;
        this.plotMatchBar.style.width = `${matchPct}%`;
        this.valSpeed.textContent = `${speedKmS.toFixed(1)} km/s`;
        this.updateLockButton();
      });
      gameEvents.on("game:interceptTelemetry", (data) => {
        this.hudDist.textContent = `${data.distAU.toFixed(2)} AU`;
        this.hudEscape.textContent = `${data.escapeSec}s`;
        this.hudLockBar.style.width = `${data.lockPct}%`;
        this.boostMeterFill.style.width = `${data.boostPct}%`;
        const pips = this.hudShields.querySelectorAll(".pip");
        pips.forEach((pip, i) => {
          pip.classList.toggle("active", i < data.shields);
        });
      });
      gameEvents.on("game:missionResult", (res) => this.showMissionResult(res));
    }
    renderPlotValues(e, q) {
      this.valE.textContent = e.toFixed(2);
      this.valQ.textContent = `${q.toFixed(2)} AU`;
      if (e < 1) {
        this.orbitTypeReadout.innerHTML = `<span class="readout-tag">e &lt; 1.00 \xB7 ELLIPTICAL</span><span class="readout-desc">Bound to our Sun's gravity</span>`;
      } else {
        this.orbitTypeReadout.innerHTML = '<span class="readout-tag" style="color: var(--accent-strong)">e &gt; 1.00 \xB7 HYPERBOLIC</span><span class="readout-desc">Unbound visitor from another star!</span>';
      }
    }
    updateLockButton() {
      const ready = this.currentMatchPct >= 84 && this.selectedClass !== null;
      this.btnLockOrbit.disabled = !ready;
    }
    handlePhaseChanged(phase) {
      this.panelPlot.classList.toggle("hidden", phase !== "plot");
      this.panelScan.classList.toggle("hidden", phase !== "scan");
      this.panelIntercept.classList.toggle("hidden", phase !== "intercept");
      const dot1 = document.getElementById("phase-dot-1");
      const dot2 = document.getElementById("phase-dot-2");
      const dot3 = document.getElementById("phase-dot-3");
      dot1.className = "phase-dot " + (phase === "plot" ? "active" : "done");
      dot2.className = "phase-dot " + (phase === "scan" ? "active" : phase === "plot" ? "" : "done");
      dot3.className = "phase-dot " + (phase === "intercept" ? "active" : phase === "complete" ? "done" : "");
      if (phase === "plot") {
        this.hudPhaseLabel.textContent = "PLOT ORBIT";
        if (getSave().tutorialDone) {
          this.triggerConceptExplainer("plot_basics");
        }
      } else if (phase === "scan") {
        this.hudPhaseLabel.textContent = "SPECTRAL SCAN";
        this.setupScanPanel();
        this.triggerConceptExplainer("scan_outgassing");
      } else if (phase === "intercept") {
        this.hudPhaseLabel.textContent = "INTERCEPT";
        this.triggerConceptExplainer("intercept_probe");
      }
    }
    setupScanPanel() {
      if (!this.currentMission) return;
      this.scanPrompt.textContent = this.currentMission.scanSubtitle;
      this.btnRunScan.disabled = false;
      this.btnRunScan.textContent = "RUN SPECTRAL SCAN";
      this.btnRunScan.classList.add("pulse-btn");
      this.scanResultsWrap.classList.add("hidden");
      this.hypothesisFeedback.classList.add("hidden");
    }
    revealSpectralData() {
      if (!this.currentMission) return;
      this.scanResultsWrap.classList.remove("hidden");
      this.scanAnomalyBadge.textContent = this.currentMission.anomalyBadge;
      this.spectrumBars.innerHTML = "";
      for (const ch of this.currentMission.spectrum) {
        const row = document.createElement("div");
        row.className = "spec-row";
        row.innerHTML = `
        <span>${ch.label}</span>
        <div class="spec-track"><div class="spec-fill" style="width: 0%; background: ${ch.color};"></div></div>
        <strong class="mono">${ch.percent}%</strong>
      `;
        this.spectrumBars.appendChild(row);
        requestAnimationFrame(() => {
          const fill = row.querySelector(".spec-fill");
          if (fill) fill.style.width = `${ch.percent}%`;
        });
      }
      this.hypothesisQuestion.textContent = this.currentMission.hypothesisQuestion;
      this.hypothesisChoices.innerHTML = "";
      this.hypothesisFeedback.classList.add("hidden");
      for (const hyp of this.currentMission.hypotheses) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hypo-btn";
        btn.innerHTML = `<strong>${hyp.title}</strong><br/><span style="color:var(--text-muted);font-size:12px;">${hyp.detail}</span>`;
        btn.addEventListener("click", () => {
          this.hypothesisFeedback.classList.remove("hidden", "error");
          this.hypothesisFeedback.textContent = hyp.feedback;
          if (hyp.isCorrect) {
            btn.classList.add("correct");
            const allBtns = this.hypothesisChoices.querySelectorAll("button");
            allBtns.forEach((b) => b.disabled = true);
            const bonus = hyp.isPartial ? 65 : 90;
            setTimeout(() => {
              gameEvents.emit("ui:hypothesisPassed", bonus);
            }, 1100);
          } else {
            btn.classList.add("wrong");
            this.hypothesisFeedback.classList.add("error");
            playSfx("error", 0.65);
          }
        });
        this.hypothesisChoices.appendChild(btn);
      }
    }
    maybeStartTutorial() {
      if (getSave().tutorialDone) return;
      this.isTutorialMode = true;
      this.tutorialIndex = 0;
      this.showExplainerCard(TUTORIAL_STEPS[0], true, "1 / 3");
    }
    triggerConceptExplainer(id) {
      const save = getSave();
      if (save.seenExplainers.includes(id)) return;
      const card = CONCEPT_EXPLAINERS[id];
      if (!card) return;
      save.seenExplainers.push(id);
      persistSave({ seenExplainers: save.seenExplainers });
      if (!this.modalExplainer.classList.contains("hidden")) {
        this.explainerQueue.push(card);
      } else {
        this.showExplainerCard(card, false, "");
      }
    }
    showExplainerCard(card, isTutorial, stepLabel) {
      gameEvents.emit("ui:setPaused", true);
      this.explainerBadge.textContent = card.badge;
      this.explainerStep.textContent = stepLabel;
      this.explainerTitle.textContent = card.title;
      this.explainerBody.textContent = card.body;
      this.explainerAnalogy.textContent = card.analogy;
      if (card.formula) {
        this.explainerFormula.textContent = card.formula;
        this.explainerFormula.classList.remove("hidden");
      } else {
        this.explainerFormula.classList.add("hidden");
      }
      this.btnExplainerSkip.classList.toggle("hidden", !isTutorial);
      this.btnExplainerNext.textContent = isTutorial && this.tutorialIndex < TUTORIAL_STEPS.length - 1 ? "NEXT STEP" : "GOT IT";
      this.modalExplainer.classList.remove("hidden");
      this.syncModalState();
    }
    advanceExplainer() {
      if (this.isTutorialMode) {
        this.tutorialIndex++;
        if (this.tutorialIndex < TUTORIAL_STEPS.length) {
          this.showExplainerCard(
            TUTORIAL_STEPS[this.tutorialIndex],
            true,
            `${this.tutorialIndex + 1} / ${TUTORIAL_STEPS.length}`
          );
          return;
        }
        this.isTutorialMode = false;
        persistSave({ tutorialDone: true });
        this.closeExplainer();
        this.triggerConceptExplainer("plot_basics");
        return;
      }
      if (this.explainerQueue.length > 0) {
        const next = this.explainerQueue.shift();
        this.showExplainerCard(next, false, "");
        return;
      }
      this.closeExplainer();
    }
    closeExplainer() {
      this.modalExplainer.classList.add("hidden");
      this.syncModalState();
      gameEvents.emit("ui:setPaused", false);
    }
    showMissionResult(res) {
      this.lastResultWasSuccess = res.success;
      this.resultBadge.textContent = res.success ? "INTERCEPT COMPLETE" : "INTERCEPT WINDOW MISSED";
      this.resultTitle.textContent = res.success ? `${this.currentMission?.name || "Visitor"} Logged!` : "Probe Recall Initiated";
      this.resultSummary.textContent = res.reason;
      this.resultRewards.innerHTML = "";
      if (res.success) {
        const ptsChip = document.createElement("div");
        ptsChip.className = "reward-chip";
        ptsChip.textContent = `+${res.scoreGained} Telemetry Points Earned`;
        this.resultRewards.appendChild(ptsChip);
        if (res.newlyUnlockedLogs.length > 0) {
          const logChip = document.createElement("div");
          logChip.className = "reward-chip";
          logChip.textContent = `Unlocked ${res.newlyUnlockedLogs.length} Planetary Encyclopedia Log(s)!`;
          this.resultRewards.appendChild(logChip);
        }
        for (const paintId of res.newlyUnlockedPaints) {
          const paintChip = document.createElement("div");
          paintChip.className = "reward-chip";
          paintChip.textContent = `New Sensor Paint Job Unlocked: ${PAINT_THEMES[paintId].name}!`;
          this.resultRewards.appendChild(paintChip);
        }
      }
      this.btnResultPrimary.textContent = res.success ? "NEXT MISSION" : "RETRY INTERCEPT";
      this.btnResultSecondary.classList.toggle("hidden", !res.success);
      this.updateLogsBadge();
      this.modalResult.classList.remove("hidden");
      this.syncModalState();
    }
    openEncyclopedia() {
      gameEvents.emit("ui:setPaused", true);
      const unlocked = getSave().unlockedLogs;
      this.encyclopediaList.innerHTML = "";
      for (const entry of ENCYCLOPEDIA_ENTRIES) {
        const isUnlocked = unlocked.includes(entry.id);
        const card = document.createElement("div");
        card.className = `enc-item ${isUnlocked ? "unlocked" : "locked"}`;
        card.innerHTML = isUnlocked ? `
          <span class="enc-cat">${entry.category}</span>
          <strong class="enc-name">${entry.title}</strong>
          <p class="enc-desc">${entry.summary}</p>
          <p class="enc-desc" style="color:#fde68a;"><strong>Real-World Science:</strong> ${entry.realWorld}</p>
        ` : `
          <span class="enc-cat">LOCKED LOG</span>
          <strong class="enc-name">${entry.title}</strong>
          <p class="enc-desc">Complete intercept missions to unlock this planetary encyclopedia entry.</p>
        `;
        this.encyclopediaList.appendChild(card);
      }
      this.modalEncyclopedia.classList.remove("hidden");
      this.syncModalState();
    }
    openPaintPicker() {
      gameEvents.emit("ui:setPaused", true);
      const save = getSave();
      this.paintGrid.innerHTML = "";
      for (const theme of Object.values(PAINT_THEMES)) {
        const isUnlocked = save.unlockedPaints.includes(theme.id);
        const isActive = save.activePaint === theme.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `paint-option ${isActive ? "active" : ""}`;
        btn.disabled = !isUnlocked;
        btn.innerHTML = `
        <div class="paint-swatch-row">
          <span class="paint-swatch" style="background:${theme.swatchColor}; box-shadow:0 0 8px ${theme.swatchColor};"></span>
          <span class="paint-swatch" style="background:${theme.swatchSecondary};"></span>
          <strong>${theme.name}</strong>
        </div>
        <span style="font-size:12px;color:var(--text-muted);">${isUnlocked ? isActive ? "Equipped" : theme.description : `Unlock at ${theme.unlockScore} pts`}</span>
      `;
        btn.addEventListener("click", () => {
          playSfx("lock", 0.6);
          this.applyBodyTheme(theme.id);
          gameEvents.emit("ui:setPaint", theme.id);
          this.openPaintPicker();
        });
        this.paintGrid.appendChild(btn);
      }
      this.modalPaint.classList.remove("hidden");
      this.syncModalState();
    }
    syncModalState() {
      const anyOpen = !this.modalExplainer.classList.contains("hidden") || !this.modalResult.classList.contains("hidden") || !this.modalEncyclopedia.classList.contains("hidden") || !this.modalPaint.classList.contains("hidden");
      document.body.classList.toggle("modal-open", anyOpen);
    }
    applyBodyTheme(paintId) {
      document.body.classList.remove("theme-cyan", "theme-amber", "theme-violet", "theme-emerald");
      const theme = PAINT_THEMES[paintId] || PAINT_THEMES.cyan;
      document.body.classList.add(theme.cssClass);
    }
    updateLogsBadge() {
      const count = getSave().unlockedLogs.length;
      this.badgeLogs.textContent = `${count}/${ENCYCLOPEDIA_ENTRIES.length}`;
    }
    updateMuteIcon() {
      this.btnMute.textContent = isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    await hydrateSave();
    startAutoSave();
    void initAudio();
    const radarScene = new RadarScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050a14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [radarScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          radarScene.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          radarScene.paused = false;
        });
      }
    });
    const ui = new UIController();
    ui.mount();
    window.game = {
      get state() {
        const save = getSave();
        return {
          screen: radarScene.screen,
          phase: radarScene.phase,
          missionIndex: radarScene.missionIndex,
          missionName: radarScene.currentMission.name,
          score: radarScene.score,
          highScore: radarScene.highScore,
          lives: radarScene.probeShields,
          player: {
            x: Number(radarScene.probeXAU.toFixed(3)),
            y: Number(radarScene.probeYAU.toFixed(3)),
            vx: Number(radarScene.probeVxAU.toFixed(3)),
            vy: Number(radarScene.probeVyAU.toFixed(3)),
            boost: Number(radarScene.boostEnergy.toFixed(2))
          },
          target: {
            x: Number(radarScene.targetXAU.toFixed(3)),
            y: Number(radarScene.targetYAU.toFixed(3)),
            rAU: Number(radarScene.targetRAU.toFixed(3)),
            speedKmS: Number(radarScene.targetSpeedKmS.toFixed(1))
          },
          plotMatchPct: radarScene.plotMatchPct,
          activePaint: save.activePaint,
          unlockedLogsCount: save.unlockedLogs.length
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          radarScene.stepSimulation(dt);
        }
      },
      pause() {
        radarScene.paused = true;
      },
      resume() {
        radarScene.paused = false;
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWZnS0laSS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL1JhZGFyU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZXZlbnRzLnRzIiwgIi4uL3NyYy9vcmJpdHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJhZGFyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SYWRhclNjZW5lJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmUsIGdldFNhdmUsIHN0YXJ0QXV0b1NhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgaW5pdEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGN1c3RvbSBvZmZsaW5lIENoYWtyYVBldGNoIGZvbnQgaWYgYXZhaWxhYmxlXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGF3YWl0IGh5ZHJhdGVTYXZlKCk7XG4gIHN0YXJ0QXV0b1NhdmUoKTtcbiAgdm9pZCBpbml0QXVkaW8oKTtcblxuICBjb25zdCByYWRhclNjZW5lID0gbmV3IFJhZGFyU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDUwYTE0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbcmFkYXJTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgcmFkYXJTY2VuZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHJhZGFyU2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IHVpID0gbmV3IFVJQ29udHJvbGxlcigpO1xuICB1aS5tb3VudCgpO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcmFkYXJTY2VuZS5zY3JlZW4sXG4gICAgICAgIHBoYXNlOiByYWRhclNjZW5lLnBoYXNlLFxuICAgICAgICBtaXNzaW9uSW5kZXg6IHJhZGFyU2NlbmUubWlzc2lvbkluZGV4LFxuICAgICAgICBtaXNzaW9uTmFtZTogcmFkYXJTY2VuZS5jdXJyZW50TWlzc2lvbi5uYW1lLFxuICAgICAgICBzY29yZTogcmFkYXJTY2VuZS5zY29yZSxcbiAgICAgICAgaGlnaFNjb3JlOiByYWRhclNjZW5lLmhpZ2hTY29yZSxcbiAgICAgICAgbGl2ZXM6IHJhZGFyU2NlbmUucHJvYmVTaGllbGRzLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBOdW1iZXIocmFkYXJTY2VuZS5wcm9iZVhBVS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICB5OiBOdW1iZXIocmFkYXJTY2VuZS5wcm9iZVlBVS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICB2eDogTnVtYmVyKHJhZGFyU2NlbmUucHJvYmVWeEFVLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHZ5OiBOdW1iZXIocmFkYXJTY2VuZS5wcm9iZVZ5QVUudG9GaXhlZCgzKSksXG4gICAgICAgICAgYm9vc3Q6IE51bWJlcihyYWRhclNjZW5lLmJvb3N0RW5lcmd5LnRvRml4ZWQoMikpLFxuICAgICAgICB9LFxuICAgICAgICB0YXJnZXQ6IHtcbiAgICAgICAgICB4OiBOdW1iZXIocmFkYXJTY2VuZS50YXJnZXRYQVUudG9GaXhlZCgzKSksXG4gICAgICAgICAgeTogTnVtYmVyKHJhZGFyU2NlbmUudGFyZ2V0WUFVLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHJBVTogTnVtYmVyKHJhZGFyU2NlbmUudGFyZ2V0UkFVLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHNwZWVkS21TOiBOdW1iZXIocmFkYXJTY2VuZS50YXJnZXRTcGVlZEttUy50b0ZpeGVkKDEpKSxcbiAgICAgICAgfSxcbiAgICAgICAgcGxvdE1hdGNoUGN0OiByYWRhclNjZW5lLnBsb3RNYXRjaFBjdCxcbiAgICAgICAgYWN0aXZlUGFpbnQ6IHNhdmUuYWN0aXZlUGFpbnQsXG4gICAgICAgIHVubG9ja2VkTG9nc0NvdW50OiBzYXZlLnVubG9ja2VkTG9ncy5sZW5ndGgsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcmFkYXJTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHJhZGFyU2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHJhZGFyU2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ1VSQVRFRF9NSVNTSU9OUywgZ2VuZXJhdGVQcm9jZWR1cmFsTWlzc2lvbiwgUEFJTlRfVEhFTUVTIH0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBnYW1lRXZlbnRzIH0gZnJvbSAnLi4vZXZlbnRzJztcbmltcG9ydCB7IGNvbXB1dGVGaXRNYXRjaFBlcmNlbnQsIGV2YWx1YXRlT3JiaXRBdCwgc2FtcGxlT3JiaXRQb2ludHMgfSBmcm9tICcuLi9vcmJpdHMnO1xuaW1wb3J0IHsgcGxheVNmeCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIE1pc3Npb25EYXRhLCBNaXNzaW9uUGhhc2UsIE9yYml0Q2xhc3MsIFBhaW50VGhlbWUsIFBhaW50VGhlbWVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIE1ldGVvcm9pZCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4QVU6IG51bWJlcjtcbiAgeUFVOiBudW1iZXI7XG4gIHZ4QVU6IG51bWJlcjtcbiAgdnlBVTogbnVtYmVyO1xuICByYWRpdXNBVTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHJhaWxQYXJ0aWNsZSB7XG4gIHhBVTogbnVtYmVyO1xuICB5QVU6IG51bWJlcjtcbiAgdnhBVTogbnVtYmVyO1xuICB2eUFVOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBSYWRhclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwaGFzZTogTWlzc2lvblBoYXNlID0gJ3Bsb3QnO1xuICBwdWJsaWMgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHVibGljIGN1cnJlbnRNaXNzaW9uOiBNaXNzaW9uRGF0YSA9IENVUkFURURfTUlTU0lPTlNbMF07XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBoaWdoU2NvcmUgPSAwO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUmFkYXIgcHJvamVjdGlvblxuICBwcml2YXRlIGN4ID0gNjQwO1xuICBwcml2YXRlIGN5ID0gMzQwO1xuICBwcml2YXRlIGF1U2NhbGUgPSA3NTtcbiAgcHJpdmF0ZSByZWFkb25seSBtYXhSYWRhckFVID0gNC4yO1xuXG4gIC8vIFRoZW1lXG4gIHByaXZhdGUgdGhlbWVJZDogUGFpbnRUaGVtZUlkID0gJ2N5YW4nO1xuICBwcml2YXRlIHRoZW1lOiBQYWludFRoZW1lID0gUEFJTlRfVEhFTUVTLmN5YW47XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yYml0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN1blNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YXJnZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXVMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBlYXJ0aExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGFyZ2V0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcmFkYXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgZWFydGhBbmdsZSA9IDAuODtcblxuICAvLyBUYXJnZXQgc3RhdGVcbiAgcHJpdmF0ZSB0YXJnZXRVID0gLTAuMzU7XG4gIHB1YmxpYyB0YXJnZXRYQVUgPSAxLjU7XG4gIHB1YmxpYyB0YXJnZXRZQVUgPSAtMS4yO1xuICBwdWJsaWMgdGFyZ2V0UkFVID0gMS45O1xuICBwdWJsaWMgdGFyZ2V0U3BlZWRLbVMgPSA0MjtcbiAgcHJpdmF0ZSB0YXJnZXRWeERpciA9IDE7XG4gIHByaXZhdGUgdGFyZ2V0VnlEaXIgPSAwO1xuXG4gIC8vIFBoYXNlIDE6IFBsb3Qgc3RhdGVcbiAgcHJpdmF0ZSBwbGF5ZXJFID0gMC42NTtcbiAgcHJpdmF0ZSBwbGF5ZXJRID0gMS4wO1xuICBwdWJsaWMgcGxvdE1hdGNoUGN0ID0gMDtcblxuICAvLyBQaGFzZSAyOiBTY2FuIHdhdmUgc3RhdGVcbiAgcHJpdmF0ZSBzY2FuV2F2ZVJhZGl1c0FVID0gLTE7XG4gIHByaXZhdGUgc2NhbldhdmVBbHBoYSA9IDA7XG5cbiAgLy8gUGhhc2UgMzogSW50ZXJjZXB0IHN0YXRlXG4gIHB1YmxpYyBwcm9iZVhBVSA9IDEuMDtcbiAgcHVibGljIHByb2JlWUFVID0gMC4wO1xuICBwdWJsaWMgcHJvYmVWeEFVID0gMDtcbiAgcHVibGljIHByb2JlVnlBVSA9IDA7XG4gIHByaXZhdGUgcHJvYmVBbmdsZSA9IDA7XG4gIHB1YmxpYyBwcm9iZVNoaWVsZHMgPSAzO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heFNoaWVsZHMgPSAzO1xuICBwcml2YXRlIHByb2JlSW52dWxuID0gMDtcbiAgcHVibGljIGJvb3N0RW5lcmd5ID0gMS4wO1xuICBwcml2YXRlIGJvb3N0QWN0aXZlVGltZXIgPSAwO1xuICBwcml2YXRlIGxvY2tQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgbG9ja0R1cmF0aW9uID0gMS4wO1xuICBwcml2YXRlIGludGVyY2VwdEVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IGludGVyY2VwdE1heFRpbWUgPSA0MjtcbiAgcHJpdmF0ZSBtZXRlb3JvaWRzOiBNZXRlb3JvaWRbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogVHJhaWxQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZD86IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNISUZUOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHBvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcG9pbnRlclRhcmdldEFVOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlFbWl0QWNjdW0gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdSYWRhclNjZW5lJyk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBoYXNlID0gJ3Bsb3QnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLm1ldGVvcm9pZHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJUYXJnZXRBVSA9IG51bGw7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gc2F2ZS5oaWdoU2NvcmU7XG4gICAgdGhpcy50aGVtZUlkID0gc2F2ZS5hY3RpdmVQYWludDtcbiAgICB0aGlzLnRoZW1lID0gUEFJTlRfVEhFTUVTW3RoaXMudGhlbWVJZF0gfHwgUEFJTlRfVEhFTUVTLmN5YW47XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VuJywgJ2Fzc2V0cy9zcHJpdGVzL3N1bi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ291bXVhbXVhJywgJ2Fzc2V0cy9zcHJpdGVzL291bXVhbXVhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9yaXNvdicsICdhc3NldHMvc3ByaXRlcy9ib3Jpc292LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtZXRlb3JvaWQnLCAnYXNzZXRzL3Nwcml0ZXMvbWV0ZW9yb2lkLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcGFjZV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLm9yYml0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMuc3VuU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1bicpLnNldERlcHRoKDMpO1xuICAgIHRoaXMudGFyZ2V0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ291bXVhbXVhJykuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcm9iZScpLnNldERlcHRoKDYpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgc3Ryb2tlOiAnIzAzMDcxMicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfTtcblxuICAgIHRoaXMuYXVMYWJlbHMgPSBbMSwgMiwgMywgNF0ubWFwKChhdSkgPT5cbiAgICAgIHRoaXMuYWRkLnRleHQoMCwgMCwgYCR7YXV9IEFVYCwgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjcpXG4gICAgKTtcblxuICAgIHRoaXMuZWFydGhMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRUFSVEgnLCB7IC4uLmxhYmVsU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnIzkzYzVmZCcgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgdGhpcy50YXJnZXRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBcIjFJLydPdW11YW11YVwiLCB7XG4gICAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIFNISUZUOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIHN0ZWVyaW5nIGZvciBib3RoIG1vdXNlICYgbW9iaWxlIHRvdWNoXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2ludGVyY2VwdCcpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyRG93biA9IHRydWU7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldEFVID0gdGhpcy5zY3JlZW5Ub0FVKHAueCwgcC55KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMucG9pbnRlckRvd24gJiYgdGhpcy5waGFzZSA9PT0gJ2ludGVyY2VwdCcgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldEFVID0gdGhpcy5zY3JlZW5Ub0FVKHAueCwgcC55KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXRBVSA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBXaXJlIFVJIGV2ZW50c1xuICAgIGNvbnN0IG9uU3RhcnRHYW1lID0gKCkgPT4gdGhpcy5zdGFydE5ld1Nlc3Npb24oKTtcbiAgICBjb25zdCBvblBsb3RDaGFuZ2VkID0gKGU6IG51bWJlciwgcTogbnVtYmVyKSA9PiB0aGlzLmhhbmRsZVBsb3RDaGFuZ2VkKGUsIHEpO1xuICAgIGNvbnN0IG9uTG9ja09yYml0ID0gKHNlbGVjdGVkQ2xhc3M6IE9yYml0Q2xhc3MpID0+IHRoaXMuaGFuZGxlTG9ja09yYml0KHNlbGVjdGVkQ2xhc3MpO1xuICAgIGNvbnN0IG9uUnVuU2NhbiA9ICgpID0+IHRoaXMuaGFuZGxlUnVuU2NhbigpO1xuICAgIGNvbnN0IG9uSHlwb3RoZXNpc1Bhc3NlZCA9IChib251czogbnVtYmVyKSA9PiB0aGlzLmhhbmRsZUh5cG90aGVzaXNQYXNzZWQoYm9udXMpO1xuICAgIGNvbnN0IG9uVHJpZ2dlckJvb3N0ID0gKCkgPT4gdGhpcy50cmlnZ2VyQm9vc3QoKTtcbiAgICBjb25zdCBvbk5leHRNaXNzaW9uID0gKCkgPT4gdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCArIDEpO1xuICAgIGNvbnN0IG9uUmV0cnlJbnRlcmNlcHQgPSAoKSA9PiB0aGlzLnN0YXJ0SW50ZXJjZXB0UGhhc2UoKTtcbiAgICBjb25zdCBvblNldFBhaW50ID0gKHBhaW50SWQ6IFBhaW50VGhlbWVJZCkgPT4gdGhpcy5hcHBseVRoZW1lKHBhaW50SWQpO1xuICAgIGNvbnN0IG9uU2V0UGF1c2VkID0gKHBhdXNlZDogYm9vbGVhbikgPT4ge1xuICAgICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gICAgfTtcblxuICAgIGdhbWVFdmVudHMub24oJ3VpOnN0YXJ0R2FtZScsIG9uU3RhcnRHYW1lKTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTpwbG90Q2hhbmdlZCcsIG9uUGxvdENoYW5nZWQpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOmxvY2tPcmJpdCcsIG9uTG9ja09yYml0KTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTpydW5TY2FuJywgb25SdW5TY2FuKTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTpoeXBvdGhlc2lzUGFzc2VkJywgb25IeXBvdGhlc2lzUGFzc2VkKTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTp0cmlnZ2VyQm9vc3QnLCBvblRyaWdnZXJCb29zdCk7XG4gICAgZ2FtZUV2ZW50cy5vbigndWk6bmV4dE1pc3Npb24nLCBvbk5leHRNaXNzaW9uKTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTpyZXRyeUludGVyY2VwdCcsIG9uUmV0cnlJbnRlcmNlcHQpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOnNldFBhaW50Jywgb25TZXRQYWludCk7XG4gICAgZ2FtZUV2ZW50cy5vbigndWk6c2V0UGF1c2VkJywgb25TZXRQYXVzZWQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTpzdGFydEdhbWUnLCBvblN0YXJ0R2FtZSk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cGxvdENoYW5nZWQnLCBvblBsb3RDaGFuZ2VkKTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTpsb2NrT3JiaXQnLCBvbkxvY2tPcmJpdCk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cnVuU2NhbicsIG9uUnVuU2Nhbik7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6aHlwb3RoZXNpc1Bhc3NlZCcsIG9uSHlwb3RoZXNpc1Bhc3NlZCk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6dHJpZ2dlckJvb3N0Jywgb25UcmlnZ2VyQm9vc3QpO1xuICAgICAgZ2FtZUV2ZW50cy5vZmYoJ3VpOm5leHRNaXNzaW9uJywgb25OZXh0TWlzc2lvbik7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cmV0cnlJbnRlcmNlcHQnLCBvblJldHJ5SW50ZXJjZXB0KTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTpzZXRQYWludCcsIG9uU2V0UGFpbnQpO1xuICAgICAgZ2FtZUV2ZW50cy5vZmYoJ3VpOnNldFBhdXNlZCcsIG9uU2V0UGF1c2VkKTtcbiAgICAgIHRoaXMuY2xlYXJNZXRlb3JvaWRzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlUaGVtZShwYWludElkOiBQYWludFRoZW1lSWQpOiB2b2lkIHtcbiAgICBpZiAoIShwYWludElkIGluIFBBSU5UX1RIRU1FUykpIHJldHVybjtcbiAgICB0aGlzLnRoZW1lSWQgPSBwYWludElkO1xuICAgIHRoaXMudGhlbWUgPSBQQUlOVF9USEVNRVNbcGFpbnRJZF07XG4gICAgcGVyc2lzdFNhdmUoeyBhY3RpdmVQYWludDogcGFpbnRJZCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdTZXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTpzY29yZUNoYW5nZWQnLCB0aGlzLnNjb3JlLCB0aGlzLmhpZ2hTY29yZSk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE1pc3Npb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5jdXJyZW50TWlzc2lvbiA9XG4gICAgICBpbmRleCA8IENVUkFURURfTUlTU0lPTlMubGVuZ3RoXG4gICAgICAgID8gQ1VSQVRFRF9NSVNTSU9OU1tpbmRleF1cbiAgICAgICAgOiBnZW5lcmF0ZVByb2NlZHVyYWxNaXNzaW9uKGluZGV4ICsgMSk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3Bsb3QnO1xuICAgIHRoaXMuY2xlYXJNZXRlb3JvaWRzKCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2NhbldhdmVSYWRpdXNBVSA9IC0xO1xuICAgIHRoaXMuc2NhbldhdmVBbHBoYSA9IDA7XG5cbiAgICAvLyBTZXQgdmlzaXRvciBzcHJpdGVcbiAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXRUZXh0dXJlKHRoaXMuY3VycmVudE1pc3Npb24uc3ByaXRlS2V5KTtcbiAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudGFyZ2V0TGFiZWwuc2V0VGV4dCh0aGlzLmN1cnJlbnRNaXNzaW9uLm5hbWUpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBTdGFydCBwbGF5ZXIgc2xpZGVycyBpbnRlbnRpb25hbGx5IG9mZnNldCBzbyBwbGF5ZXIgYWN0aXZlbHkgZml0cyB0aGUgY3VydmVcbiAgICB0aGlzLnBsYXllckUgPSB0aGlzLmN1cnJlbnRNaXNzaW9uLm9yYml0Q2xhc3MgPT09ICdpbnRlcnN0ZWxsYXInID8gMC42OCA6IDEuNDg7XG4gICAgdGhpcy5wbGF5ZXJRID0gTnVtYmVyKFxuICAgICAgTWF0aC5tYXgoMC4zNSwgTWF0aC5taW4oMi4wLCB0aGlzLmN1cnJlbnRNaXNzaW9uLnBlcmloZWxpb25BVSArIDAuNDUpKS50b0ZpeGVkKDIpXG4gICAgKTtcbiAgICB0aGlzLnRhcmdldFUgPSAtMC4zMjtcbiAgICB0aGlzLnVwZGF0ZVRhcmdldFBvc2l0aW9uKCk7XG4gICAgdGhpcy5wbG90TWF0Y2hQY3QgPSBjb21wdXRlRml0TWF0Y2hQZXJjZW50KFxuICAgICAgdGhpcy5wbGF5ZXJFLFxuICAgICAgdGhpcy5wbGF5ZXJRLFxuICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5lY2NlbnRyaWNpdHksXG4gICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLnBlcmloZWxpb25BVVxuICAgICk7XG5cbiAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTptaXNzaW9uTG9hZGVkJywgdGhpcy5jdXJyZW50TWlzc2lvbiwgaW5kZXgpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTpwaGFzZUNoYW5nZWQnLCAncGxvdCcpO1xuICAgIGdhbWVFdmVudHMuZW1pdChcbiAgICAgICdnYW1lOnBsb3RUZWxlbWV0cnknLFxuICAgICAgdGhpcy5wbG90TWF0Y2hQY3QsXG4gICAgICB0aGlzLnRhcmdldFNwZWVkS21TLFxuICAgICAgdGhpcy5wbGF5ZXJFLFxuICAgICAgdGhpcy5wbGF5ZXJRXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGxvdENoYW5nZWQoZTogbnVtYmVyLCBxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3Bsb3QnKSByZXR1cm47XG4gICAgdGhpcy5wbGF5ZXJFID0gZTtcbiAgICB0aGlzLnBsYXllclEgPSBxO1xuICAgIHRoaXMucGxvdE1hdGNoUGN0ID0gY29tcHV0ZUZpdE1hdGNoUGVyY2VudChcbiAgICAgIHRoaXMucGxheWVyRSxcbiAgICAgIHRoaXMucGxheWVyUSxcbiAgICAgIHRoaXMuY3VycmVudE1pc3Npb24uZWNjZW50cmljaXR5LFxuICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5wZXJpaGVsaW9uQVVcbiAgICApO1xuICAgIGdhbWVFdmVudHMuZW1pdChcbiAgICAgICdnYW1lOnBsb3RUZWxlbWV0cnknLFxuICAgICAgdGhpcy5wbG90TWF0Y2hQY3QsXG4gICAgICB0aGlzLnRhcmdldFNwZWVkS21TLFxuICAgICAgdGhpcy5wbGF5ZXJFLFxuICAgICAgdGhpcy5wbGF5ZXJRXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTG9ja09yYml0KHNlbGVjdGVkQ2xhc3M6IE9yYml0Q2xhc3MpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3Bsb3QnKSByZXR1cm47XG4gICAgaWYgKHNlbGVjdGVkQ2xhc3MgIT09IHRoaXMuY3VycmVudE1pc3Npb24ub3JiaXRDbGFzcykge1xuICAgICAgcGxheVNmeCgnZXJyb3InLCAwLjY1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgYWNjdXJhY3lCb251cyA9IE1hdGgucm91bmQoNTAgKyB0aGlzLnBsb3RNYXRjaFBjdCAqIDAuNSk7XG4gICAgdGhpcy5hZGRTY29yZShhY2N1cmFjeUJvbnVzKTtcbiAgICBwbGF5U2Z4KCdsb2NrJywgMC43NSk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3NjYW4nO1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KCk7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOnBoYXNlQ2hhbmdlZCcsICdzY2FuJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJ1blNjYW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzY2FuJykgcmV0dXJuO1xuICAgIHRoaXMuc2NhbldhdmVSYWRpdXNBVSA9IDAuMjtcbiAgICB0aGlzLnNjYW5XYXZlQWxwaGEgPSAxLjA7XG4gICAgcGxheVNmeCgnc2NhbicsIDAuNzUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIeXBvdGhlc2lzUGFzc2VkKGJvbnVzUG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NjYW4nKSByZXR1cm47XG4gICAgdGhpcy5hZGRTY29yZShib251c1BvaW50cyk7XG4gICAgcGxheVNmeCgnbG9jaycsIDAuNzUpO1xuICAgIHRoaXMuc3RhcnRJbnRlcmNlcHRQaGFzZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEludGVyY2VwdFBoYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnaW50ZXJjZXB0JztcbiAgICB0aGlzLnByb2JlU2hpZWxkcyA9IHRoaXMubWF4U2hpZWxkcztcbiAgICB0aGlzLnByb2JlSW52dWxuID0gMDtcbiAgICB0aGlzLmJvb3N0RW5lcmd5ID0gMS4wO1xuICAgIHRoaXMuYm9vc3RBY3RpdmVUaW1lciA9IDA7XG4gICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuaW50ZXJjZXB0RWxhcHNlZCA9IDA7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0QVUgPSBudWxsO1xuXG4gICAgLy8gUGxhY2UgdGFyZ2V0IGFwcHJvYWNoaW5nIHBlcmloZWxpb24gc28gcGxheWVyIGhhcyBhIGRyYW1hdGljIGludGVyY2VwdCB3aW5kb3dcbiAgICB0aGlzLnRhcmdldFUgPSAtMC41MjtcbiAgICB0aGlzLnVwZGF0ZVRhcmdldFBvc2l0aW9uKCk7XG5cbiAgICAvLyBMYXVuY2ggcHJvYmUgZnJvbSBFYXJ0aCdzIDEgQVUgc3RhZ2luZyBvcmJpdFxuICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSB0aGlzLmVhcnRoQW5nbGU7XG4gICAgdGhpcy5wcm9iZVhBVSA9IE1hdGguY29zKHN0YXJ0QW5nbGUpICogMS4wO1xuICAgIHRoaXMucHJvYmVZQVUgPSBNYXRoLnNpbihzdGFydEFuZ2xlKSAqIDEuMDtcbiAgICB0aGlzLnByb2JlVnhBVSA9IDA7XG4gICAgdGhpcy5wcm9iZVZ5QVUgPSAwO1xuICAgIHRoaXMucHJvYmVBbmdsZSA9IE1hdGguYXRhbjIodGhpcy50YXJnZXRZQVUgLSB0aGlzLnByb2JlWUFVLCB0aGlzLnRhcmdldFhBVSAtIHRoaXMucHJvYmVYQVUpO1xuXG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG5cbiAgICB0aGlzLnNwYXduTWV0ZW9yb2lkcyh0aGlzLmN1cnJlbnRNaXNzaW9uLm1ldGVvcm9pZENvdW50KTtcbiAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTpwaGFzZUNoYW5nZWQnLCAnaW50ZXJjZXB0Jyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTWV0ZW9yb2lkcyhjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhck1ldGVvcm9pZHMoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAxLjU1ICsgKGkgJSAzKSAqIDAuNzI7XG4gICAgICBjb25zdCB4QVUgPSBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0O1xuICAgICAgY29uc3QgeUFVID0gTWF0aC5zaW4oYW5nbGUpICogZGlzdDtcbiAgICAgIGNvbnN0IHNwZWVkID0gMC4yNCArIChpICUgNCkgKiAwLjA4O1xuICAgICAgY29uc3QgbW92ZUFuZ2xlID0gYW5nbGUgKyBNYXRoLlBJICogMC42NSArIChpICUgMiA9PT0gMCA/IDAuMjUgOiAtMC4yNSk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtZXRlb3JvaWQnKS5zZXREZXB0aCg1KTtcbiAgICAgIHRoaXMubWV0ZW9yb2lkcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB4QVUsXG4gICAgICAgIHlBVSxcbiAgICAgICAgdnhBVTogTWF0aC5jb3MobW92ZUFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eUFVOiBNYXRoLnNpbihtb3ZlQW5nbGUpICogc3BlZWQsXG4gICAgICAgIHJhZGl1c0FVOiAwLjE0ICsgKGkgJSAyKSAqIDAuMDMsXG4gICAgICAgIHJvdFNwZWVkOiAoaSAlIDIgPT09IDAgPyAxIDogLTEpICogKDAuOSArIChpICUgMykgKiAwLjQpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck1ldGVvcm9pZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWV0ZW9yb2lkcykge1xuICAgICAgaWYgKG0uc3ByaXRlICYmIG0uc3ByaXRlLnNjZW5lKSB7XG4gICAgICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5tZXRlb3JvaWRzID0gW107XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJCb29zdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnaW50ZXJjZXB0JyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmJvb3N0RW5lcmd5IDwgMC4zNSB8fCB0aGlzLmJvb3N0QWN0aXZlVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5ib29zdEVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuYm9vc3RFbmVyZ3kgLSAwLjQyKTtcbiAgICB0aGlzLmJvb3N0QWN0aXZlVGltZXIgPSAwLjQ4O1xuICAgIHBsYXlTZngoJ2Jvb3N0JywgMC43KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBwZXJzaXN0U2F2ZSh7IGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUgfSk7XG4gICAgfVxuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTpzY29yZUNoYW5nZWQnLCB0aGlzLnNjb3JlLCB0aGlzLmhpZ2hTY29yZSk7XG4gIH1cblxuICBwcml2YXRlIGF1VG9TY3JlZW4oeEFVOiBudW1iZXIsIHlBVTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCArIHhBVSAqIHRoaXMuYXVTY2FsZSxcbiAgICAgIHk6IHRoaXMuY3kgKyB5QVUgKiB0aGlzLmF1U2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9BVSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6ICh4IC0gdGhpcy5jeCkgLyB0aGlzLmF1U2NhbGUsXG4gICAgICB5OiAoeSAtIHRoaXMuY3kpIC8gdGhpcy5hdVNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgICBjb25zdCBzY2FsZVkgPSBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkpO1xuICAgIH1cblxuICAgIGNvbnN0IGlzQ29tcGFjdEggPSBoIDwgNDgwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDIwIDogaXNDb21wYWN0SCA/IDQ4IDogNjY7XG4gICAgbGV0IGJvdHRvbVNhZmUgPSAyMDtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbG90JykgYm90dG9tU2FmZSA9IGlzQ29tcGFjdEggPyAxMTYgOiB3IDwgNTYwID8gMjc1IDogMTY4O1xuICAgICAgZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3NjYW4nKSBib3R0b21TYWZlID0gaXNDb21wYWN0SCA/IDEzMCA6IHcgPCA1NjAgPyAyOTAgOiAyMTA7XG4gICAgICBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJjZXB0JykgYm90dG9tU2FmZSA9IGlzQ29tcGFjdEggPyA4OCA6IDExODtcbiAgICB9XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSAzMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIHRoaXMuY3ggPSB3ICogMC41O1xuICAgIHRoaXMuY3kgPSB0b3BTYWZlICsgYXZhaWxIICogMC41O1xuICAgIHRoaXMuYXVTY2FsZSA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAvICh0aGlzLm1heFJhZGFyQVUgKiAyLjA4KTtcblxuICAgIC8vIFNjYWxlIHNwcml0ZXMgcHJvcG9ydGlvbmFsbHkgdG8gcmFkYXIgc2l6ZVxuICAgIGNvbnN0IHN1bkRpc3BsYXkgPSBNYXRoLm1heCgzMCwgTWF0aC5taW4oNjIsIHRoaXMuYXVTY2FsZSAqIDAuNjgpKTtcbiAgICBpZiAodGhpcy5zdW5TcHJpdGUpIHtcbiAgICAgIHRoaXMuc3VuU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3gsIHRoaXMuY3kpLnNldERpc3BsYXlTaXplKHN1bkRpc3BsYXksIHN1bkRpc3BsYXkpO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldEJhc2UgPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oNDgsIHRoaXMuYXVTY2FsZSAqIDAuNTQpKTtcbiAgICBpZiAodGhpcy50YXJnZXRTcHJpdGUpIHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRNaXNzaW9uLnNwcml0ZUtleSA9PT0gJ291bXVhbXVhJykge1xuICAgICAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXREaXNwbGF5U2l6ZSh0YXJnZXRCYXNlICogMS4xNSwgdGFyZ2V0QmFzZSAqIDAuMzIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50YXJnZXRTcHJpdGUuc2V0RGlzcGxheVNpemUodGFyZ2V0QmFzZSAqIDEuMiwgdGFyZ2V0QmFzZSAqIDAuNjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHByb2JlRGlzcGxheSA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbig0NCwgdGhpcy5hdVNjYWxlICogMC41MikpO1xuICAgIGlmICh0aGlzLnByb2JlU3ByaXRlKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldERpc3BsYXlTaXplKHByb2JlRGlzcGxheSwgcHJvYmVEaXNwbGF5KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tZXRlb3JvaWRzKSB7XG4gICAgICBjb25zdCBtU2l6ZSA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigzNCwgbS5yYWRpdXNBVSAqIDIuMiAqIHRoaXMuYXVTY2FsZSkpO1xuICAgICAgbS5zcHJpdGUuc2V0RGlzcGxheVNpemUobVNpemUsIG1TaXplKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBBVSByaW5nIGxhYmVscyBhbG9uZyB0b3AgdmVydGljYWwgYXhpc1xuICAgIHRoaXMuYXVMYWJlbHMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGF1ID0gaWR4ICsgMTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbih0aGlzLmN4ICsgMTYsIHRoaXMuY3kgLSBhdSAqIHRoaXMuYXVTY2FsZSArIDgpO1xuICAgICAgbGJsLnNldFZpc2libGUodGhpcy5hdVNjYWxlICogYXUgPiAyNik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRhcmdldFBvc2l0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IGV2YWx1YXRlT3JiaXRBdChcbiAgICAgIHRoaXMuY3VycmVudE1pc3Npb24uZWNjZW50cmljaXR5LFxuICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5wZXJpaGVsaW9uQVUsXG4gICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLm9tZWdhUmFkLFxuICAgICAgdGhpcy50YXJnZXRVLFxuICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5kaXJlY3Rpb24sXG4gICAgICB0aGlzLm1heFJhZGFyQVVcbiAgICApO1xuICAgIHRoaXMudGFyZ2V0WEFVID0gcG9zLnhBVTtcbiAgICB0aGlzLnRhcmdldFlBVSA9IHBvcy55QVU7XG4gICAgdGhpcy50YXJnZXRSQVUgPSBwb3MuckFVO1xuICAgIHRoaXMudGFyZ2V0U3BlZWRLbVMgPSBwb3Muc3BlZWRLbVM7XG4gICAgdGhpcy50YXJnZXRWeERpciA9IHBvcy52eERpcjtcbiAgICB0aGlzLnRhcmdldFZ5RGlyID0gcG9zLnZ5RGlyO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICB0aGlzLnJhZGFyQW5nbGUgPSAodGhpcy5yYWRhckFuZ2xlICsgZHQgKiAwLjY1KSAlIChNYXRoLlBJICogMik7XG4gICAgdGhpcy5lYXJ0aEFuZ2xlID0gKHRoaXMuZWFydGhBbmdsZSArIGR0ICogMC4xNCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBBbmltYXRlIGxpdmUgZGVtbyB2aXNpdG9yIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy50YXJnZXRVICs9IGR0ICogMC4xNjtcbiAgICAgIGlmICh0aGlzLnRhcmdldFUgPiAwLjg1KSB0aGlzLnRhcmdldFUgPSAtMC44NTtcbiAgICAgIHRoaXMudXBkYXRlVGFyZ2V0UG9zaXRpb24oKTtcbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTY2FuIHdhdmUgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuc2NhbldhdmVBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuc2NhbldhdmVSYWRpdXNBVSArPSBkdCAqIDMuNDtcbiAgICAgIHRoaXMuc2NhbldhdmVBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuc2NhbldhdmVBbHBoYSAtIGR0ICogMC44NSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbG90JyB8fCB0aGlzLnBoYXNlID09PSAnc2NhbicpIHtcbiAgICAgIC8vIEdlbnRsZSBvcmJpdGFsIHN3ZWVwIHByZXZpZXdcbiAgICAgIHRoaXMudGFyZ2V0VSArPSBkdCAqIDAuMTI7XG4gICAgICBpZiAodGhpcy50YXJnZXRVID4gMC41OCkgdGhpcy50YXJnZXRVID0gLTAuNTg7XG4gICAgICB0aGlzLnVwZGF0ZVRhcmdldFBvc2l0aW9uKCk7XG5cbiAgICAgIC8vIEVtaXQgY29tYSBwYXJ0aWNsZXMgaWYgaWN5IGNvbWV0XG4gICAgICBpZiAodGhpcy5jdXJyZW50TWlzc2lvbi5oYXNDb21hICYmIE1hdGgucmFuZG9tKCkgPCAwLjM1KSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHhBVTogdGhpcy50YXJnZXRYQVUsXG4gICAgICAgICAgeUFVOiB0aGlzLnRhcmdldFlBVSxcbiAgICAgICAgICB2eEFVOiAtdGhpcy50YXJnZXRWeERpciAqIDAuMjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA4LFxuICAgICAgICAgIHZ5QVU6IC10aGlzLnRhcmdldFZ5RGlyICogMC4yNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDgsXG4gICAgICAgICAgbGlmZTogMC43LFxuICAgICAgICAgIG1heExpZmU6IDAuNyxcbiAgICAgICAgICBzaXplOiAzLjUsXG4gICAgICAgICAgY29sb3I6IDB4NjdlOGY5LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdpbnRlcmNlcHQnKSB7XG4gICAgICB0aGlzLnN0ZXBJbnRlcmNlcHQoZHQpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBsaWdodHdlaWdodCB0cmFpbCBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAueEFVICs9IHAudnhBVSAqIGR0O1xuICAgICAgcC55QVUgKz0gcC52eUFVICogZHQ7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBJbnRlcmNlcHQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaW50ZXJjZXB0RWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEFkdmFuY2UgdGFyZ2V0IHZpc2l0b3IgYWxvbmcgaXRzIG9yYml0IHRvd2FyZCBlc2NhcGVcbiAgICBjb25zdCBzcGVlZFJhdGUgPSAwLjAzNiAqIHRoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0U3BlZWRGYWN0b3I7XG4gICAgdGhpcy50YXJnZXRVICs9IGR0ICogc3BlZWRSYXRlO1xuICAgIHRoaXMudXBkYXRlVGFyZ2V0UG9zaXRpb24oKTtcblxuICAgIC8vIENoZWNrIGVzY2FwZSBmYWlsdXJlIChoeXBlcmJvbGljIGV4aXRzIG91dGVyIHJpbmcsIG9yIHRpbWVyIGV4cGlyZXMpXG4gICAgY29uc3QgcmVtYWluaW5nU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlcmNlcHRNYXhUaW1lIC0gdGhpcy5pbnRlcmNlcHRFbGFwc2VkKTtcbiAgICBpZiAodGhpcy50YXJnZXRVID49IDAuOTYgfHwgcmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgIHRoaXMuZmluaXNoSW50ZXJjZXB0KGZhbHNlLCAnVGhlIHZpc2l0b3IgZXNjYXBlZCBwYXN0IHRoZSBvdXRlciByYWRhciBwZXJpbWV0ZXIhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVjaGFyZ2UgYm9vc3RcbiAgICBpZiAodGhpcy5ib29zdEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5ib29zdEFjdGl2ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ib29zdEFjdGl2ZVRpbWVyIC0gZHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJvb3N0RW5lcmd5ID0gTWF0aC5taW4oMSwgdGhpcy5ib29zdEVuZXJneSArIGR0ICogMC4yNCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucHJvYmVJbnZ1bG4gPiAwKSB7XG4gICAgICB0aGlzLnByb2JlSW52dWxuID0gTWF0aC5tYXgoMCwgdGhpcy5wcm9iZUludnVsbiAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnByb2JlSW52dWxuID09PSAwKSB7XG4gICAgICAgIHRoaXMucHJvYmVTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVhZCBrZXlib2FyZCArIGdhbWVwYWQgKyBwb2ludGVyIHN0ZWVyaW5nXG4gICAgbGV0IGF4ID0gMDtcbiAgICBsZXQgYXkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgYXggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkPy5ELmlzRG93bikgYXggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy53YXNkPy5XLmlzRG93bikgYXkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSBheSArPSAxO1xuXG4gICAgaWYgKFxuICAgICAgKHRoaXMud2FzZD8uU1BBQ0UgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMud2FzZC5TUEFDRSkpIHx8XG4gICAgICAodGhpcy53YXNkPy5TSElGVCAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy53YXNkLlNISUZUKSlcbiAgICApIHtcbiAgICAgIHRoaXMudHJpZ2dlckJvb3N0KCk7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgR2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiAwLjIpIGF4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gMC4yKSBheSArPSBwYWQuYXhlc1sxXTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgdGhpcy50cmlnZ2VyQm9vc3QoKTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyL3RvdWNoIGRyYWctdG8tc3RlZXJcbiAgICBpZiAoYXggPT09IDAgJiYgYXkgPT09IDAgJiYgdGhpcy5wb2ludGVyRG93biAmJiB0aGlzLnBvaW50ZXJUYXJnZXRBVSkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJUYXJnZXRBVS54IC0gdGhpcy5wcm9iZVhBVTtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyVGFyZ2V0QVUueSAtIHRoaXMucHJvYmVZQVU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGQgPiAwLjA4KSB7XG4gICAgICAgIGF4ID0gZHggLyBkO1xuICAgICAgICBheSA9IGR5IC8gZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KGF4LCBheSk7XG4gICAgaWYgKG1hZyA+IDAuMDEpIHtcbiAgICAgIGF4IC89IG1hZztcbiAgICAgIGF5IC89IG1hZztcbiAgICAgIGNvbnN0IGFjY2VsID0gdGhpcy5ib29zdEFjdGl2ZVRpbWVyID4gMCA/IDUuMiA6IDIuOTtcbiAgICAgIHRoaXMucHJvYmVWeEFVICs9IGF4ICogYWNjZWwgKiBkdDtcbiAgICAgIHRoaXMucHJvYmVWeUFVICs9IGF5ICogYWNjZWwgKiBkdDtcbiAgICAgIHRoaXMucHJvYmVBbmdsZSA9IE1hdGguYXRhbjIoYXksIGF4KTtcblxuICAgICAgLy8gVGhydXN0ZXIgZXhoYXVzdCBwYXJ0aWNsZVxuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHhBVTogdGhpcy5wcm9iZVhBVSAtIE1hdGguY29zKHRoaXMucHJvYmVBbmdsZSkgKiAwLjE0LFxuICAgICAgICB5QVU6IHRoaXMucHJvYmVZQVUgLSBNYXRoLnNpbih0aGlzLnByb2JlQW5nbGUpICogMC4xNCxcbiAgICAgICAgdnhBVTogLU1hdGguY29zKHRoaXMucHJvYmVBbmdsZSkgKiAodGhpcy5ib29zdEFjdGl2ZVRpbWVyID4gMCA/IDEuNCA6IDAuNykgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIsXG4gICAgICAgIHZ5QVU6IC1NYXRoLnNpbih0aGlzLnByb2JlQW5nbGUpICogKHRoaXMuYm9vc3RBY3RpdmVUaW1lciA+IDAgPyAxLjQgOiAwLjcpICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yLFxuICAgICAgICBsaWZlOiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjM1LFxuICAgICAgICBzaXplOiB0aGlzLmJvb3N0QWN0aXZlVGltZXIgPiAwID8gNC41IDogMyxcbiAgICAgICAgY29sb3I6IHRoaXMuYm9vc3RBY3RpdmVUaW1lciA+IDAgPyB0aGlzLnRoZW1lLnNlY29uZGFyeUhleCA6IHRoaXMudGhlbWUucHJpbWFyeUhleCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNtb290aCB0ZWxlbWV0cnkgZGFtcGluZyAmIG1heCBzcGVlZCBjYXBcbiAgICBjb25zdCBkYW1waW5nID0gTWF0aC5leHAoLTIuMSAqIGR0KTtcbiAgICB0aGlzLnByb2JlVnhBVSAqPSBkYW1waW5nO1xuICAgIHRoaXMucHJvYmVWeUFVICo9IGRhbXBpbmc7XG4gICAgY29uc3QgbWF4U3BlZWQgPSB0aGlzLmJvb3N0QWN0aXZlVGltZXIgPiAwID8gMi40IDogMS4zODtcbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QodGhpcy5wcm9iZVZ4QVUsIHRoaXMucHJvYmVWeUFVKTtcbiAgICBpZiAoc3BlZWQgPiBtYXhTcGVlZCkge1xuICAgICAgdGhpcy5wcm9iZVZ4QVUgPSAodGhpcy5wcm9iZVZ4QVUgLyBzcGVlZCkgKiBtYXhTcGVlZDtcbiAgICAgIHRoaXMucHJvYmVWeUFVID0gKHRoaXMucHJvYmVWeUFVIC8gc3BlZWQpICogbWF4U3BlZWQ7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9iZVhBVSArPSB0aGlzLnByb2JlVnhBVSAqIGR0O1xuICAgIHRoaXMucHJvYmVZQVUgKz0gdGhpcy5wcm9iZVZ5QVUgKiBkdDtcblxuICAgIC8vIEtlZXAgcHJvYmUgaW5zaWRlIHJhZGFyIGJvdW5kcyBhbmQgb3V0c2lkZSB0aGUgU3VuJ3MgY29yb25hXG4gICAgY29uc3QgcHJvYmVSID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlWEFVLCB0aGlzLnByb2JlWUFVKTtcbiAgICBpZiAocHJvYmVSID4gdGhpcy5tYXhSYWRhckFVIC0gMC4xNSkge1xuICAgICAgY29uc3QgayA9ICh0aGlzLm1heFJhZGFyQVUgLSAwLjE1KSAvIHByb2JlUjtcbiAgICAgIHRoaXMucHJvYmVYQVUgKj0gaztcbiAgICAgIHRoaXMucHJvYmVZQVUgKj0gaztcbiAgICB9IGVsc2UgaWYgKHByb2JlUiA8IDAuMzYpIHtcbiAgICAgIGNvbnN0IGsgPSAwLjM2IC8gKHByb2JlUiB8fCAwLjAxKTtcbiAgICAgIHRoaXMucHJvYmVYQVUgKj0gaztcbiAgICAgIHRoaXMucHJvYmVZQVUgKj0gaztcbiAgICB9XG5cbiAgICAvLyBNb3ZlIG1pY3JvLW1ldGVvcm9pZHMgYW5kIGNoZWNrIGNvbGxpc2lvbnNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tZXRlb3JvaWRzKSB7XG4gICAgICBtLnhBVSArPSBtLnZ4QVUgKiBkdDtcbiAgICAgIG0ueUFVICs9IG0udnlBVSAqIGR0O1xuICAgICAgbS5zcHJpdGUucm90YXRpb24gKz0gbS5yb3RTcGVlZCAqIGR0O1xuXG4gICAgICAvLyBXcmFwIG1ldGVvcm9pZHMgYXJvdW5kIHRoZSBvdXRlciByYWRhciBib3VuZGFyeVxuICAgICAgY29uc3QgbXIgPSBNYXRoLmh5cG90KG0ueEFVLCBtLnlBVSk7XG4gICAgICBpZiAobXIgPiB0aGlzLm1heFJhZGFyQVUgKyAwLjI1KSB7XG4gICAgICAgIG0ueEFVID0gLW0ueEFVICogMC45O1xuICAgICAgICBtLnlBVSA9IC1tLnlBVSAqIDAuOTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucHJvYmVJbnZ1bG4gPD0gMCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChtLnhBVSAtIHRoaXMucHJvYmVYQVUsIG0ueUFVIC0gdGhpcy5wcm9iZVlBVSk7XG4gICAgICAgIGlmIChkaXN0IDwgbS5yYWRpdXNBVSAqIDAuNzggKyAwLjEyKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVQcm9iZUhpdChtKTtcbiAgICAgICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2ludGVyY2VwdCcpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGludGVyY2VwdCByaW5nIHJlbmRlenZvdXNcbiAgICBjb25zdCBkaXN0VG9UYXJnZXQgPSBNYXRoLmh5cG90KHRoaXMudGFyZ2V0WEFVIC0gdGhpcy5wcm9iZVhBVSwgdGhpcy50YXJnZXRZQVUgLSB0aGlzLnByb2JlWUFVKTtcbiAgICBjb25zdCBpbnRlcmNlcHRSYWRpdXMgPSAwLjQ0O1xuICAgIGlmIChkaXN0VG9UYXJnZXQgPD0gaW50ZXJjZXB0UmFkaXVzKSB7XG4gICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKHRoaXMubG9ja0R1cmF0aW9uLCB0aGlzLmxvY2tQcm9ncmVzcyArIGR0KTtcbiAgICAgIGlmICh0aGlzLmxvY2tQcm9ncmVzcyA+PSB0aGlzLmxvY2tEdXJhdGlvbikge1xuICAgICAgICB0aGlzLmZpbmlzaEludGVyY2VwdCh0cnVlLCB0aGlzLmN1cnJlbnRNaXNzaW9uLnN1bW1hcnlUZXh0KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHRoaXMubG9ja1Byb2dyZXNzIC0gZHQgKiAwLjQ1KTtcbiAgICB9XG5cbiAgICAvLyBFbWl0IEhVRCB0ZWxlbWV0cnkgYXQgfjE1IEh6XG4gICAgdGhpcy50ZWxlbWV0cnlFbWl0QWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudGVsZW1ldHJ5RW1pdEFjY3VtID49IDAuMDY1KSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeUVtaXRBY2N1bSA9IDA7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ2dhbWU6aW50ZXJjZXB0VGVsZW1ldHJ5Jywge1xuICAgICAgICBzaGllbGRzOiB0aGlzLnByb2JlU2hpZWxkcyxcbiAgICAgICAgbWF4U2hpZWxkczogdGhpcy5tYXhTaGllbGRzLFxuICAgICAgICBkaXN0QVU6IGRpc3RUb1RhcmdldCxcbiAgICAgICAgZXNjYXBlU2VjOiBNYXRoLmNlaWwocmVtYWluaW5nU2VjKSxcbiAgICAgICAgbG9ja1BjdDogTWF0aC5yb3VuZCgodGhpcy5sb2NrUHJvZ3Jlc3MgLyB0aGlzLmxvY2tEdXJhdGlvbikgKiAxMDApLFxuICAgICAgICBib29zdFBjdDogTWF0aC5yb3VuZCh0aGlzLmJvb3N0RW5lcmd5ICogMTAwKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHJvYmVIaXQobTogTWV0ZW9yb2lkKTogdm9pZCB7XG4gICAgdGhpcy5wcm9iZVNoaWVsZHMgPSBNYXRoLm1heCgwLCB0aGlzLnByb2JlU2hpZWxkcyAtIDEpO1xuICAgIHRoaXMucHJvYmVJbnZ1bG4gPSAxLjE7XG4gICAgcGxheVNmeCgnaGl0JywgMC44KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNjAsIDAuMDA4KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFRpbnQoMHhmZjQ0NjYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG5cbiAgICAvLyBLbm9ja2JhY2sgYXdheSBmcm9tIG1ldGVvcm9pZFxuICAgIGNvbnN0IGR4ID0gdGhpcy5wcm9iZVhBVSAtIG0ueEFVO1xuICAgIGNvbnN0IGR5ID0gdGhpcy5wcm9iZVlBVSAtIG0ueUFVO1xuICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICB0aGlzLnByb2JlVnhBVSA9IChkeCAvIGQpICogMS4xO1xuICAgIHRoaXMucHJvYmVWeUFVID0gKGR5IC8gZCkgKiAxLjE7XG5cbiAgICAvLyBJbXBhY3Qgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAxMCkgKiBNYXRoLlBJICogMjtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4QVU6IHRoaXMucHJvYmVYQVUsXG4gICAgICAgIHlBVTogdGhpcy5wcm9iZVlBVSxcbiAgICAgICAgdnhBVTogTWF0aC5jb3MoYSkgKiAwLjksXG4gICAgICAgIHZ5QVU6IE1hdGguc2luKGEpICogMC45LFxuICAgICAgICBsaWZlOiAwLjQsXG4gICAgICAgIG1heExpZmU6IDAuNCxcbiAgICAgICAgc2l6ZTogMy41LFxuICAgICAgICBjb2xvcjogMHhmYjcxODUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wcm9iZVNoaWVsZHMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hJbnRlcmNlcHQoXG4gICAgICAgIGZhbHNlLFxuICAgICAgICAnTWljcm8tbWV0ZW9yb2lkIGltcGFjdHMgZGVwbGV0ZWQgdGhlIHByb2JlIHNoaWVsZHMhIFJlLWxhdW5jaGluZyBmcm9tIEVhcnRoIEwyLidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hJbnRlcmNlcHQoc3VjY2VzczogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0QVUgPSBudWxsO1xuXG4gICAgaWYgKCFzdWNjZXNzKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2ZhaWxlZCc7XG4gICAgICBwbGF5U2Z4KCdlcnJvcicsIDAuNzUpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOnBoYXNlQ2hhbmdlZCcsICdmYWlsZWQnKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTptaXNzaW9uUmVzdWx0Jywge1xuICAgICAgICBzdWNjZXNzOiBmYWxzZSxcbiAgICAgICAgc2NvcmVHYWluZWQ6IDAsXG4gICAgICAgIG5ld2x5VW5sb2NrZWRMb2dzOiBbXSxcbiAgICAgICAgbmV3bHlVbmxvY2tlZFBhaW50czogW10sXG4gICAgICAgIHJlYXNvbixcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnY29tcGxldGUnO1xuICAgIHBsYXlTZngoJ2NvbXBsZXRlJywgMC44NSk7XG4gICAgY29uc3Qgc2hpZWxkQm9udXMgPSB0aGlzLnByb2JlU2hpZWxkcyAqIDMwO1xuICAgIGNvbnN0IG1pc3Npb25Qb2ludHMgPSAxMjAgKyBzaGllbGRCb251cztcbiAgICB0aGlzLmFkZFNjb3JlKG1pc3Npb25Qb2ludHMpO1xuXG4gICAgLy8gVW5sb2NrIGVuY3ljbG9wZWRpYSBsb2dzICYgcGFpbnQgam9ic1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgY29uc3QgbmV3bHlVbmxvY2tlZExvZ3M6IHN0cmluZ1tdID0gW107XG4gICAgZm9yIChjb25zdCBsb2dJZCBvZiB0aGlzLmN1cnJlbnRNaXNzaW9uLnVubG9ja0xvZ0lkcykge1xuICAgICAgaWYgKCFzYXZlLnVubG9ja2VkTG9ncy5pbmNsdWRlcyhsb2dJZCkpIHtcbiAgICAgICAgc2F2ZS51bmxvY2tlZExvZ3MucHVzaChsb2dJZCk7XG4gICAgICAgIG5ld2x5VW5sb2NrZWRMb2dzLnB1c2gobG9nSWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG5ld2x5VW5sb2NrZWRQYWludHM6IFBhaW50VGhlbWVJZFtdID0gW107XG4gICAgZm9yIChjb25zdCB0aGVtZSBvZiBPYmplY3QudmFsdWVzKFBBSU5UX1RIRU1FUykpIHtcbiAgICAgIGlmICh0aGlzLnNjb3JlID49IHRoZW1lLnVubG9ja1Njb3JlICYmICFzYXZlLnVubG9ja2VkUGFpbnRzLmluY2x1ZGVzKHRoZW1lLmlkKSkge1xuICAgICAgICBzYXZlLnVubG9ja2VkUGFpbnRzLnB1c2godGhlbWUuaWQpO1xuICAgICAgICBuZXdseVVubG9ja2VkUGFpbnRzLnB1c2godGhlbWUuaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHBlcnNpc3RTYXZlKHtcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBtaXNzaW9uc0NvbXBsZXRlZDogc2F2ZS5taXNzaW9uc0NvbXBsZXRlZCArIDEsXG4gICAgICB1bmxvY2tlZExvZ3M6IHNhdmUudW5sb2NrZWRMb2dzLFxuICAgICAgdW5sb2NrZWRQYWludHM6IHNhdmUudW5sb2NrZWRQYWludHMsXG4gICAgfSk7XG5cbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2dhbWU6cGhhc2VDaGFuZ2VkJywgJ2NvbXBsZXRlJyk7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOm1pc3Npb25SZXN1bHQnLCB7XG4gICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgc2NvcmVHYWluZWQ6IG1pc3Npb25Qb2ludHMsXG4gICAgICBuZXdseVVubG9ja2VkTG9ncyxcbiAgICAgIG5ld2x5VW5sb2NrZWRQYWludHMsXG4gICAgICByZWFzb24sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZEdmeC5jbGVhcigpO1xuICAgIHRoaXMub3JiaXRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBDb29yZGluYXRlIFJhZGFyIEdyaWRcbiAgICBmb3IgKGxldCBhdSA9IDE7IGF1IDw9IDQ7IGF1KyspIHtcbiAgICAgIGNvbnN0IHJQeCA9IGF1ICogdGhpcy5hdVNjYWxlO1xuICAgICAgY29uc3QgaXNFYXJ0aFJpbmcgPSBhdSA9PT0gMTtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoXG4gICAgICAgIGlzRWFydGhSaW5nID8gMS41IDogMSxcbiAgICAgICAgaXNFYXJ0aFJpbmcgPyAweDYwYTVmYSA6IHRoaXMudGhlbWUuZ3JpZEhleCxcbiAgICAgICAgaXNFYXJ0aFJpbmcgPyAwLjM4IDogMC4xOFxuICAgICAgKTtcbiAgICAgIHRoaXMuZ3JpZEdmeC5zdHJva2VDaXJjbGUodGhpcy5jeCwgdGhpcy5jeSwgclB4KTtcbiAgICB9XG5cbiAgICAvLyBSYWRpYWwgYmVhcmluZyBsaW5lcyBldmVyeSAzMCBkZWdyZWVzXG4gICAgY29uc3Qgb3V0ZXJSID0gdGhpcy5tYXhSYWRhckFVICogdGhpcy5hdVNjYWxlO1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMSwgdGhpcy50aGVtZS5ncmlkSGV4LCAwLjEpO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDMwKSB7XG4gICAgICBjb25zdCByYWQgPSAoZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICB0aGlzLmdyaWRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmdyaWRHZngubW92ZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhyYWQpICogMjQsIHRoaXMuY3kgKyBNYXRoLnNpbihyYWQpICogMjQpO1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVUbyh0aGlzLmN4ICsgTWF0aC5jb3MocmFkKSAqIG91dGVyUiwgdGhpcy5jeSArIE1hdGguc2luKHJhZCkgKiBvdXRlclIpO1xuICAgICAgdGhpcy5ncmlkR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTd2VlcGluZyByYWRhciBiZWFtIHdlZGdlXG4gICAgdGhpcy5ncmlkR2Z4LmZpbGxTdHlsZSh0aGlzLnRoZW1lLnByaW1hcnlIZXgsIDAuMDYpO1xuICAgIHRoaXMuZ3JpZEdmeC5zbGljZShcbiAgICAgIHRoaXMuY3gsXG4gICAgICB0aGlzLmN5LFxuICAgICAgb3V0ZXJSLFxuICAgICAgdGhpcy5yYWRhckFuZ2xlIC0gMC4yOCxcbiAgICAgIHRoaXMucmFkYXJBbmdsZSxcbiAgICAgIGZhbHNlXG4gICAgKTtcbiAgICB0aGlzLmdyaWRHZnguZmlsbFBhdGgoKTtcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEuNSwgdGhpcy50aGVtZS5wcmltYXJ5SGV4LCAwLjI4KTtcbiAgICB0aGlzLmdyaWRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5ncmlkR2Z4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICB0aGlzLmdyaWRHZngubGluZVRvKFxuICAgICAgdGhpcy5jeCArIE1hdGguY29zKHRoaXMucmFkYXJBbmdsZSkgKiBvdXRlclIsXG4gICAgICB0aGlzLmN5ICsgTWF0aC5zaW4odGhpcy5yYWRhckFuZ2xlKSAqIG91dGVyUlxuICAgICk7XG4gICAgdGhpcy5ncmlkR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEVhcnRoIG1hcmtlciBhdCAxIEFVXG4gICAgY29uc3QgZWFydGhQb3MgPSB0aGlzLmF1VG9TY3JlZW4oTWF0aC5jb3ModGhpcy5lYXJ0aEFuZ2xlKSwgTWF0aC5zaW4odGhpcy5lYXJ0aEFuZ2xlKSk7XG4gICAgdGhpcy5ncmlkR2Z4LmZpbGxTdHlsZSgweDYwYTVmYSwgMSk7XG4gICAgdGhpcy5ncmlkR2Z4LmZpbGxDaXJjbGUoZWFydGhQb3MueCwgZWFydGhQb3MueSwgNC41KTtcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEuNSwgMHg5M2M1ZmQsIDAuNTUpO1xuICAgIHRoaXMuZ3JpZEdmeC5zdHJva2VDaXJjbGUoZWFydGhQb3MueCwgZWFydGhQb3MueSwgOCk7XG4gICAgdGhpcy5lYXJ0aExhYmVsLnNldFBvc2l0aW9uKGVhcnRoUG9zLngsIGVhcnRoUG9zLnkgKyAxMCk7XG5cbiAgICAvLyBTdWJ0bGUgU3VuIHB1bHNlIGhhbG9cbiAgICBjb25zdCBzdW5QdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzKSAqIDAuMDc7XG4gICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmNTllMGIsIDAuMTQpO1xuICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLmF1U2NhbGUgKiAwLjQ4ICogc3VuUHVsc2UpO1xuXG4gICAgLy8gMi4gTHVtaW5vdXMgT3JiaXRhbCBBcmNzXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBTaG93Y2FzZSBib3RoIGFuIGludGVyc3RlbGxhciBoeXBlcmJvbGEgYW5kIGEgYm91bmQgZWxsaXBzZSBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLmRyYXdMdW1pbm91c09yYml0KDEuMiwgMC41NSwgLTAuNjUsIHRoaXMudGhlbWUuaHlwZXJib2xhSGV4LCAwLjksIGZhbHNlKTtcbiAgICAgIHRoaXMuZHJhd0x1bWlub3VzT3JiaXQoMC42MiwgMC45NSwgMC45LCB0aGlzLnRoZW1lLmVsbGlwc2VIZXgsIDAuNjUsIHRydWUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3Bsb3QnKSB7XG4gICAgICAvLyBPYnNlcnZlZCByYWRhciBibGlwcyBhbG9uZyB0aGUgdHJ1ZSBoaWRkZW4gb3JiaXRcbiAgICAgIGNvbnN0IGJsaXBVcyA9IFstMC44NCwgLTAuNDIsIDAuMDgsIDAuNjRdO1xuICAgICAgZm9yIChjb25zdCB1IG9mIGJsaXBVcykge1xuICAgICAgICBjb25zdCBwdCA9IGV2YWx1YXRlT3JiaXRBdChcbiAgICAgICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLmVjY2VudHJpY2l0eSxcbiAgICAgICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLnBlcmloZWxpb25BVSxcbiAgICAgICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLm9tZWdhUmFkLFxuICAgICAgICAgIHUsXG4gICAgICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5kaXJlY3Rpb24sXG4gICAgICAgICAgdGhpcy5tYXhSYWRhckFVXG4gICAgICAgICk7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmF1VG9TY3JlZW4ocHQueEFVLCBwdC55QVUpO1xuICAgICAgICBjb25zdCBwdWxzZSA9IDcgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1ICsgdSAqIDgpICogMjtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMS41LCAweGZiYmYyNCwgMC44NSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKHMueCwgcy55LCBwdWxzZSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKDB4ZmVmMDhhLCAxKTtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCAzLjIpO1xuICAgICAgfVxuXG4gICAgICAvLyBQbGF5ZXIncyBsaXZlIGZpdHRlZCBjb25pYyBjdXJ2ZVxuICAgICAgY29uc3QgcGxheWVyQ29sb3IgPVxuICAgICAgICB0aGlzLnBsYXllckUgPj0gMS4wID8gdGhpcy50aGVtZS5oeXBlcmJvbGFIZXggOiB0aGlzLnRoZW1lLmVsbGlwc2VIZXg7XG4gICAgICB0aGlzLmRyYXdMdW1pbm91c09yYml0KFxuICAgICAgICB0aGlzLnBsYXllckUsXG4gICAgICAgIHRoaXMucGxheWVyUSxcbiAgICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5vbWVnYVJhZCxcbiAgICAgICAgcGxheWVyQ29sb3IsXG4gICAgICAgIDAuOTUsXG4gICAgICAgIHRydWVcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvY2tlZCB0cnVlIGx1bWlub3VzIG9yYml0XG4gICAgICBjb25zdCBvcmJpdENvbG9yID1cbiAgICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5vcmJpdENsYXNzID09PSAnaW50ZXJzdGVsbGFyJ1xuICAgICAgICAgID8gdGhpcy50aGVtZS5oeXBlcmJvbGFIZXhcbiAgICAgICAgICA6IHRoaXMudGhlbWUuZWxsaXBzZUhleDtcbiAgICAgIHRoaXMuZHJhd0x1bWlub3VzT3JiaXQoXG4gICAgICAgIHRoaXMuY3VycmVudE1pc3Npb24uZWNjZW50cmljaXR5LFxuICAgICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uLnBlcmloZWxpb25BVSxcbiAgICAgICAgdGhpcy5jdXJyZW50TWlzc2lvbi5vbWVnYVJhZCxcbiAgICAgICAgb3JiaXRDb2xvcixcbiAgICAgICAgMC45NSxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMy4gVGFyZ2V0IFZpc2l0b3IgU3ByaXRlICsgRG9wcGxlciBWZWxvY2l0eSBWZWN0b3IgQXJyb3dcbiAgICBjb25zdCB0YXJnZXRTY3JlZW4gPSB0aGlzLmF1VG9TY3JlZW4odGhpcy50YXJnZXRYQVUsIHRoaXMudGFyZ2V0WUFVKTtcbiAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXRQb3NpdGlvbih0YXJnZXRTY3JlZW4ueCwgdGFyZ2V0U2NyZWVuLnkpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRNaXNzaW9uLnR1bWJsZVJhdGUgPiAxKSB7XG4gICAgICB0aGlzLnRhcmdldFNwcml0ZS5yb3RhdGlvbiA9IHRoaXMuc2ltVGltZSAqIHRoaXMuY3VycmVudE1pc3Npb24udHVtYmxlUmF0ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50YXJnZXRTcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKHRoaXMudGFyZ2V0VnlEaXIsIHRoaXMudGFyZ2V0VnhEaXIpO1xuICAgIH1cbiAgICB0aGlzLnRhcmdldExhYmVsLnNldFBvc2l0aW9uKHRhcmdldFNjcmVlbi54LCB0YXJnZXRTY3JlZW4ueSAtIDIyKTtcblxuICAgIC8vIERvcHBsZXIgdmVsb2NpdHkgYXJyb3cgKGJsdWUtY3lhbiB3aGVuIGFwcHJvYWNoaW5nIFN1biwgd2FybSBhbWJlci1yZWQgd2hlbiByZWNlZGluZylcbiAgICBjb25zdCByYWRpYWxEb3QgPVxuICAgICAgKHRoaXMudGFyZ2V0WEFVICogdGhpcy50YXJnZXRWeERpciArIHRoaXMudGFyZ2V0WUFVICogdGhpcy50YXJnZXRWeURpcikgL1xuICAgICAgKHRoaXMudGFyZ2V0UkFVIHx8IDEpO1xuICAgIGNvbnN0IGRvcHBsZXJDb2xvciA9IHJhZGlhbERvdCA8IDAgPyAweDM4YmRmOCA6IDB4ZmI5MjNjO1xuICAgIGNvbnN0IGFycm93TGVuID0gTWF0aC5taW4oNTQsIE1hdGgubWF4KDI2LCB0aGlzLnRhcmdldFNwZWVkS21TICogMC42NSkpO1xuICAgIGNvbnN0IGF4MiA9IHRhcmdldFNjcmVlbi54ICsgdGhpcy50YXJnZXRWeERpciAqIGFycm93TGVuO1xuICAgIGNvbnN0IGF5MiA9IHRhcmdldFNjcmVlbi55ICsgdGhpcy50YXJnZXRWeURpciAqIGFycm93TGVuO1xuICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSwgZG9wcGxlckNvbG9yLCAwLjkpO1xuICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5meEdmeC5tb3ZlVG8odGFyZ2V0U2NyZWVuLngsIHRhcmdldFNjcmVlbi55KTtcbiAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhheDIsIGF5Mik7XG4gICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgLy8gQXJyb3doZWFkXG4gICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLnRhcmdldFZ5RGlyLCB0aGlzLnRhcmdldFZ4RGlyKTtcbiAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShkb3BwbGVyQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMuZnhHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgYXgyLFxuICAgICAgYXkyLFxuICAgICAgYXgyIC0gTWF0aC5jb3MoYW5nIC0gMC41KSAqIDgsXG4gICAgICBheTIgLSBNYXRoLnNpbihhbmcgLSAwLjUpICogOCxcbiAgICAgIGF4MiAtIE1hdGguY29zKGFuZyArIDAuNSkgKiA4LFxuICAgICAgYXkyIC0gTWF0aC5zaW4oYW5nICsgMC41KSAqIDhcbiAgICApO1xuXG4gICAgLy8gNC4gU3BlY3Ryb3Njb3BpYyBTY2FuIFdhdmUgKFBoYXNlIDIpXG4gICAgaWYgKHRoaXMuc2NhbldhdmVBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIHRoaXMudGhlbWUucHJpbWFyeUhleCwgdGhpcy5zY2FuV2F2ZUFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIHRoaXMuc2NhbldhdmVSYWRpdXNBVSAqIHRoaXMuYXVTY2FsZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCB0aGlzLnNjYW5XYXZlQWxwaGEgKiAwLjYpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKGVhcnRoUG9zLngsIGVhcnRoUG9zLnkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8odGFyZ2V0U2NyZWVuLngsIHRhcmdldFNjcmVlbi55KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDUuIFBoYXNlIDMgSW50ZXJjZXB0IFZpc3VhbHMgKFRhcmdldCBSaW5nLCBQcm9iZSwgRGF0YSBMb2NrIEJlYW0sIE1ldGVvcm9pZHMpXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdpbnRlcmNlcHQnIHx8IHRoaXMucGhhc2UgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIGNvbnN0IHJpbmdSID0gMC40NCAqIHRoaXMuYXVTY2FsZTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDYpICogMC4wNjtcbiAgICAgIGNvbnN0IGxvY2tpbmcgPSB0aGlzLmxvY2tQcm9ncmVzcyA+IDAuMDI7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjIsIGxvY2tpbmcgPyAweDM0ZDM5OSA6IHRoaXMudGhlbWUucHJpbWFyeUhleCwgMC44NSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZSh0YXJnZXRTY3JlZW4ueCwgdGFyZ2V0U2NyZWVuLnksIHJpbmdSICogcHVsc2UpO1xuXG4gICAgICBpZiAobG9ja2luZykge1xuICAgICAgICBjb25zdCBhcmNFbmQgPSAtTWF0aC5QSSAvIDIgKyAodGhpcy5sb2NrUHJvZ3Jlc3MgLyB0aGlzLmxvY2tEdXJhdGlvbikgKiBNYXRoLlBJICogMjtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNC41LCAweDM0ZDM5OSwgMSk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZnguYXJjKHRhcmdldFNjcmVlbi54LCB0YXJnZXRTY3JlZW4ueSwgcmluZ1IgKyA2LCAtTWF0aC5QSSAvIDIsIGFyY0VuZCwgZmFsc2UpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJvYmVTY3JlZW4gPSB0aGlzLmF1VG9TY3JlZW4odGhpcy5wcm9iZVhBVSwgdGhpcy5wcm9iZVlBVSk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHByb2JlU2NyZWVuLngsIHByb2JlU2NyZWVuLnkpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5yb3RhdGlvbiA9IHRoaXMucHJvYmVBbmdsZTtcblxuICAgICAgaWYgKGxvY2tpbmcpIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHgzNGQzOTksIDAuOCk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKHByb2JlU2NyZWVuLngsIHByb2JlU2NyZWVuLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyh0YXJnZXRTY3JlZW4ueCwgdGFyZ2V0U2NyZWVuLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBtZXRlb3JvaWRzIGFuZCBzdWJ0bGUgbW90aW9uIHdhcm5pbmcgdmVjdG9yc1xuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWV0ZW9yb2lkcykge1xuICAgICAgICBjb25zdCBtcyA9IHRoaXMuYXVUb1NjcmVlbihtLnhBVSwgbS55QVUpO1xuICAgICAgICBtLnNwcml0ZS5zZXRQb3NpdGlvbihtcy54LCBtcy55KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMSwgMHhmYjcxODUsIDAuMzUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhtcy54LCBtcy55KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8obXMueCArIG0udnhBVSAqIHRoaXMuYXVTY2FsZSAqIDAuNTUsIG1zLnkgKyBtLnZ5QVUgKiB0aGlzLmF1U2NhbGUgKiAwLjU1KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gTGlnaHR3ZWlnaHQgdHJhaWwgJiBpbXBhY3QgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBwcyA9IHRoaXMuYXVUb1NjcmVlbihwLnhBVSwgcC55QVUpO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHBzLngsIHBzLnksIHAuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMdW1pbm91c09yYml0KFxuICAgIGU6IG51bWJlcixcbiAgICBxQVU6IG51bWJlcixcbiAgICBvbWVnYTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBkYXNoZWQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcHRzID0gc2FtcGxlT3JiaXRQb2ludHMoZSwgcUFVLCBvbWVnYSwgdGhpcy5tYXhSYWRhckFVLCA5Mik7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICBjb25zdCBzdHJva2VDdXJ2ZSA9IChsaW5lV2lkdGg6IG51bWJlciwgbGluZUFscGhhOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKGxpbmVXaWR0aCwgY29sb3IsIGxpbmVBbHBoYSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgaWYgKGRhc2hlZCAmJiBpICUgMyA9PT0gMikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy5hdVRvU2NyZWVuKHB0c1tpXS54QVUsIHB0c1tpXS55QVUpO1xuICAgICAgICBjb25zdCBwMiA9IHRoaXMuYXVUb1NjcmVlbihwdHNbaSArIDFdLnhBVSwgcHRzW2kgKyAxXS55QVUpO1xuICAgICAgICB0aGlzLm9yYml0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm9yYml0R2Z4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBPdXRlciBuZW9uIGJsb29tIHBhc3MgKyBjcmlzcCBsdW1pbm91cyBjb3JlXG4gICAgc3Ryb2tlQ3VydmUoNiwgYWxwaGEgKiAwLjIpO1xuICAgIHN0cm9rZUN1cnZlKDIuMiwgYWxwaGEpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBFbmN5Y2xvcGVkaWFFbnRyeSxcbiAgRXhwbGFpbmVyQ2FyZCxcbiAgTWlzc2lvbkRhdGEsXG4gIFBhaW50VGhlbWUsXG4gIFBhaW50VGhlbWVJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQQUlOVF9USEVNRVM6IFJlY29yZDxQYWludFRoZW1lSWQsIFBhaW50VGhlbWU+ID0ge1xuICBjeWFuOiB7XG4gICAgaWQ6ICdjeWFuJyxcbiAgICBuYW1lOiAnRGVlcCBDeWFuIFRlbGVtZXRyeScsXG4gICAgZGVzY3JpcHRpb246ICdTdGFuZGFyZCBvYnNlcnZhdG9yeSByYWRhciBwYWxldHRlIHdpdGggY3Jpc3AgY3lhbiBhcmNzLicsXG4gICAgdW5sb2NrU2NvcmU6IDAsXG4gICAgY3NzQ2xhc3M6ICd0aGVtZS1jeWFuJyxcbiAgICBwcmltYXJ5SGV4OiAweDIyZDNlZSxcbiAgICBzZWNvbmRhcnlIZXg6IDB4ZjU5ZTBiLFxuICAgIGdyaWRIZXg6IDB4MzhiZGY4LFxuICAgIGh5cGVyYm9sYUhleDogMHgyMmQzZWUsXG4gICAgZWxsaXBzZUhleDogMHhmNTllMGIsXG4gICAgc3dhdGNoQ29sb3I6ICcjMjJkM2VlJyxcbiAgICBzd2F0Y2hTZWNvbmRhcnk6ICcjZjU5ZTBiJyxcbiAgfSxcbiAgYW1iZXI6IHtcbiAgICBpZDogJ2FtYmVyJyxcbiAgICBuYW1lOiAnU29sYXIgQW1iZXIgRmxhcmUnLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaC1jb250cmFzdCBnb2xkZW4gc29sYXIgdGVsZW1ldHJ5IGluc3BpcmVkIGJ5IHBlcmloZWxpb24gcGFzc2VzLicsXG4gICAgdW5sb2NrU2NvcmU6IDE1MCxcbiAgICBjc3NDbGFzczogJ3RoZW1lLWFtYmVyJyxcbiAgICBwcmltYXJ5SGV4OiAweGZiYmYyNCxcbiAgICBzZWNvbmRhcnlIZXg6IDB4MzhiZGY4LFxuICAgIGdyaWRIZXg6IDB4ZjU5ZTBiLFxuICAgIGh5cGVyYm9sYUhleDogMHhmYmJmMjQsXG4gICAgZWxsaXBzZUhleDogMHgzOGJkZjgsXG4gICAgc3dhdGNoQ29sb3I6ICcjZmJiZjI0JyxcbiAgICBzd2F0Y2hTZWNvbmRhcnk6ICcjMzhiZGY4JyxcbiAgfSxcbiAgdmlvbGV0OiB7XG4gICAgaWQ6ICd2aW9sZXQnLFxuICAgIG5hbWU6ICdQdWxzYXIgVmlvbGV0IEFycmF5JyxcbiAgICBkZXNjcmlwdGlvbjogJ0RlZXAtc3BhY2UgcmFkaW8gdGVsZXNjb3BlIG1hZ2VudGEgYW5kIGN5YW4gaW50ZXJzdGVsbGFyIGdsb3cuJyxcbiAgICB1bmxvY2tTY29yZTogMzUwLFxuICAgIGNzc0NsYXNzOiAndGhlbWUtdmlvbGV0JyxcbiAgICBwcmltYXJ5SGV4OiAweGU4NzlmOSxcbiAgICBzZWNvbmRhcnlIZXg6IDB4MjJkM2VlLFxuICAgIGdyaWRIZXg6IDB4YTg1NWY3LFxuICAgIGh5cGVyYm9sYUhleDogMHhlODc5ZjksXG4gICAgZWxsaXBzZUhleDogMHgyMmQzZWUsXG4gICAgc3dhdGNoQ29sb3I6ICcjZTg3OWY5JyxcbiAgICBzd2F0Y2hTZWNvbmRhcnk6ICcjMjJkM2VlJyxcbiAgfSxcbiAgZW1lcmFsZDoge1xuICAgIGlkOiAnZW1lcmFsZCcsXG4gICAgbmFtZTogJ0VtZXJhbGQgQXN0cm9tZXRyeScsXG4gICAgZGVzY3JpcHRpb246ICdDbGFzc2ljIHBob3NwaG9yIHJhZGFyIGdyZWVuIHR1bmVkIGZvciByYXBpZCBjb21ldCB0cmFja2luZy4nLFxuICAgIHVubG9ja1Njb3JlOiA1NTAsXG4gICAgY3NzQ2xhc3M6ICd0aGVtZS1lbWVyYWxkJyxcbiAgICBwcmltYXJ5SGV4OiAweDM0ZDM5OSxcbiAgICBzZWNvbmRhcnlIZXg6IDB4ZmJiZjI0LFxuICAgIGdyaWRIZXg6IDB4MTBiOTgxLFxuICAgIGh5cGVyYm9sYUhleDogMHgzNGQzOTksXG4gICAgZWxsaXBzZUhleDogMHhmYmJmMjQsXG4gICAgc3dhdGNoQ29sb3I6ICcjMzRkMzk5JyxcbiAgICBzd2F0Y2hTZWNvbmRhcnk6ICcjZmJiZjI0JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogRXhwbGFpbmVyQ2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICd0dXRfMScsXG4gICAgYmFkZ2U6ICdJTlRFUkFDVElWRSBUVVRPUklBTCBcdTAwQjcgMSBPRiAzJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gdGhlIENvb3JkaW5hdGUgUmFkYXIgUGxvdHRlcicsXG4gICAgYm9keTogJ1lvdSBhcmUgYW4gSW50ZXJzdGVsbGFyIE9iamVjdCBUcmFja2VyISBUaGUgZ2xvd2luZyBnb2xkZW4gc3RhciBpbiB0aGUgY2VudGVyIGlzIG91ciBTdW4sIGFuZCBlYWNoIGRhc2hlZCByaW5nIG1lYXN1cmVzIDEgQXN0cm9ub21pY2FsIFVuaXQgKDEgQVUgPSBFYXJ0aFx1MjAxOXMgZGlzdGFuY2UgZnJvbSB0aGUgU3VuKS4nLFxuICAgIGFuYWxvZ3k6ICdUaGluayBvZiB0aGUgcmFkYXIgbGlrZSBhIHRvcC1kb3duIG1hcCBvZiBvdXIgU29sYXIgU3lzdGVtIG5laWdoYm9yaG9vZFx1MjAxNHdhdGNoaW5nIGZvciB2aXNpdG9ycyBwYXNzaW5nIHRocm91Z2ghJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzInLFxuICAgIGJhZGdlOiAnSU5URVJBQ1RJVkUgVFVUT1JJQUwgXHUwMEI3IDIgT0YgMycsXG4gICAgdGl0bGU6ICdFY2NlbnRyaWNpdHkgKGUpOiBCb3VuZCB2cy4gSW50ZXJzdGVsbGFyJyxcbiAgICBib2R5OiAnRWNjZW50cmljaXR5IChlKSBtZWFzdXJlcyBob3cgc3RyZXRjaGVkIGFuIG9yYml0IGlzLiBJZiBlIGlzIGxlc3MgdGhhbiAxIChlIDwgMSksIHRoZSBvYmplY3QgaXMgdHJhcHBlZCBpbiBhIGNsb3NlZCBsb29wIGFyb3VuZCB0aGUgU3VuLiBJZiBlIGlzIGdyZWF0ZXIgdGhhbiAxIChlID4gMSksIGl0cyBwYXRoIGlzIGFuIG9wZW4gSHlwZXJib2xhXHUyMDE0aXQgY2FtZSBmcm9tIGFub3RoZXIgc3RhciEnLFxuICAgIGFuYWxvZ3k6ICdBbmFsb2d5OiBSb2xsIGEgbWFyYmxlIGdlbnRseSBpbnRvIGEgYm93bCAoZSA8IDEpIGFuZCBpdCBsb29wcyBmb3JldmVyLiBSb2xsIGl0IHN1cGVyIGZhc3QgKGUgPiAxKSBhbmQgaXQgY3VydmVzIGFyb3VuZCBvbmNlIGFuZCBzaG9vdHMgcmlnaHQgb3V0IScsXG4gICAgZm9ybXVsYTogJ2UgPCAxLjAwID0gQm91bmQgRWxsaXBzZSAgfCAgZSA+IDEuMDAgPSBJbnRlcnN0ZWxsYXIgSHlwZXJib2xhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzMnLFxuICAgIGJhZGdlOiAnSU5URVJBQ1RJVkUgVFVUT1JJQUwgXHUwMEI3IDMgT0YgMycsXG4gICAgdGl0bGU6ICdQbG90LCBTY2FuLCBhbmQgU2NyYW1ibGUgdGhlIEludGVyY2VwdG9yJyxcbiAgICBib2R5OiAnRXZlcnkgbWlzc2lvbiBoYXMgMyBxdWljayBzdGVwczogKDEpIEZpdCB0aGUgZ2xvd2luZyBvcmJpdGFsIGFyYyB0byB0aGUgcmFkYXIgYmxpcHMsICgyKSBSdW4gYSBTcGVjdHJvc2NvcGljIEljZSBTY2FuIHRvIHRlc3Qgc2NpZW50aWZpYyBoeXBvdGhlc2VzLCBhbmQgKDMpIEZseSB0aGUgQ29tZXQgSW50ZXJjZXB0b3IgcHJvYmUgdG8gY2FwdHVyZSBjbG9zZS11cCBkYXRhIHdoaWxlIGRvZGdpbmcgbWljcm8tbWV0ZW9yb2lkcyEnLFxuICAgIGFuYWxvZ3k6ICdSZWFsLXdvcmxkIGxpbms6IFNwYWNlIGFnZW5jaWVzIGFyZSBidWlsZGluZyBhIHJlYWwgQ29tZXQgSW50ZXJjZXB0b3IgcHJvYmUgdG8gd2FpdCBpbiBzcGFjZSBhbmQgY2hhc2UgZnV0dXJlIGludGVyc3RlbGxhciB2aXNpdG9ycyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfRVhQTEFJTkVSUzogUmVjb3JkPHN0cmluZywgRXhwbGFpbmVyQ2FyZD4gPSB7XG4gIHBsb3RfYmFzaWNzOiB7XG4gICAgaWQ6ICdwbG90X2Jhc2ljcycsXG4gICAgYmFkZ2U6ICdORVcgQ09OQ0VQVCBcdTAwQjcgUEVSSUhFTElPTiAmIERPUFBMRVIgU0hJRlQnLFxuICAgIHRpdGxlOiAnRml0dGluZyB0aGUgT3JiaXQgJiBSZWFkaW5nIERvcHBsZXIgQXJyb3dzJyxcbiAgICBib2R5OiAnU2xpZGUgRWNjZW50cmljaXR5IChlKSBhbmQgUGVyaWhlbGlvbiAocSwgdGhlIGNsb3Nlc3QgcG9pbnQgdG8gdGhlIFN1bikgdW50aWwgeW91ciBnbG93aW5nIGRhc2hlZCBhcmMgbGluZXMgdXAgd2l0aCB0aGUgb2JzZXJ2ZWQgcmFkYXIgYmxpcHMuIE5vdGljZSB0aGUgY29sb3JlZCB2ZWxvY2l0eSBhcnJvdzogYmx1ZSBtZWFucyBtb3ZpbmcgdG93YXJkIHRoZSBTdW4gKGZhc3RlciksIGFuZCBvcmFuZ2UtcmVkIG1lYW5zIG1vdmluZyBhd2F5IScsXG4gICAgYW5hbG9neTogJ0RvcHBsZXIgU2hpZnQgaXMganVzdCBsaWtlIGEgc2lyZW4gY2hhbmdpbmcgcGl0Y2ggYXMgYW4gYW1idWxhbmNlIHBhc3Nlc1x1MjAxNGV4Y2VwdCBhc3Ryb25vbWVycyBtZWFzdXJlIHNoaWZ0cyBpbiBzdGFybGlnaHQgdG8gY2xvY2sgYW4gb2JqZWN0XHUyMDE5cyBzcGVlZCEnLFxuICAgIGZvcm11bGE6ICdQZXJpaGVsaW9uIChxKSA9IENsb3Nlc3QgYXBwcm9hY2ggdG8gdGhlIFN1biBpbiBBVScsXG4gIH0sXG4gIHNjYW5fb3V0Z2Fzc2luZzoge1xuICAgIGlkOiAnc2Nhbl9vdXRnYXNzaW5nJyxcbiAgICBiYWRnZTogJ05FVyBDT05DRVBUIFx1MDBCNyBTUEVDVFJPU0NPUFkgJiBPVVRHQVNTSU5HJyxcbiAgICB0aXRsZTogJ1Rlc3RpbmcgTm9uLUdyYXZpdGF0aW9uYWwgT3V0Z2Fzc2luZycsXG4gICAgYm9keTogJ1doZW4gc3VubGlnaHQgd2FybXMgZnJvemVuIGdhc2VzIG9uIGEgY29tZXQgb3IgaW50ZXJzdGVsbGFyIHZpc2l0b3IsIHRoZSBpY2UgdHVybnMgZGlyZWN0bHkgaW50byBnYXMgamV0c1x1MjAxNGEgcHJvY2VzcyBjYWxsZWQgT3V0Z2Fzc2luZy4gVGhvc2UgamV0cyBhY3QgbGlrZSB0aW55IHJvY2tldCB0aHJ1c3RlcnMhIEEgU3BlY3Ryb3Njb3BpYyBTY2FuIHNwbGl0cyByZWZsZWN0ZWQgbGlnaHQgaW50byBhIGNoZW1pY2FsIGZpbmdlcnByaW50IHRvIHNlZSB3aGF0IGdhc2VzIGFyZSBwcmVzZW50LicsXG4gICAgYW5hbG9neTogJ0FuYWxvZ3k6IE91dGdhc3NpbmcgaXMgbGlrZSBsZXR0aW5nIGdvIG9mIGFuIHVudGllZCBiYWxsb29uXHUyMDE0ZXNjYXBpbmcgZ2FzIGdlbnRseSBwdXNoZXMgdGhlIG9iamVjdCBvZmYgYSBncmF2aXR5LW9ubHkgdHJhY2suJyxcbiAgfSxcbiAgaW50ZXJjZXB0X3Byb2JlOiB7XG4gICAgaWQ6ICdpbnRlcmNlcHRfcHJvYmUnLFxuICAgIGJhZGdlOiAnTkVXIFNZU1RFTSBcdTAwQjcgQ09NRVQgSU5URVJDRVBUT1IgUFJPQkUnLFxuICAgIHRpdGxlOiAnU2NyYW1ibGUgdGhlIFJhcGlkLVJlc3BvbnNlIFByb2JlIScsXG4gICAgYm9keTogJ1N0ZWVyIHlvdXIgcHJvYmUgZnJvbSBFYXJ0aFx1MjAxOXMgb3JiaXQgKDEgQVUpIGludG8gdGhlIHB1bHNpbmcgcmluZyBhcm91bmQgdGhlIHZpc2l0b3IgYmVmb3JlIGl0IGVzY2FwZXMgcGFzdCB0aGUgb3V0ZXIgcmFkYXIgcmluZyEgSG9sZCBpbnNpZGUgdGhlIHJpbmcgZm9yIDEgc2Vjb25kIHRvIGNvbXBsZXRlIHRoZSBEYXRhIExvY2sgd2hpbGUgZG9kZ2luZyBtaWNyby1tZXRlb3JvaWQgc3dhcm1zLicsXG4gICAgYW5hbG9neTogJ0NvbnRyb2xzOiBVc2UgV0FTRCAvIEFycm93IEtleXMgb3IgQ2xpY2sgJiBEcmFnIGRpcmVjdGx5IG9uIHRoZSByYWRhciB0byBmbHkuIFByZXNzIFNQQUNFIChvciB0YXAgSU9OIEJPT1NUKSBmb3IgYSBxdWljayB0aHJ1c3RlciBidXJzdCEnLFxuICB9LFxuICBib3Jpc292X2ludHJvOiB7XG4gICAgaWQ6ICdib3Jpc292X2ludHJvJyxcbiAgICBiYWRnZTogJ01JU1NJT04gMDIgQlJJRUZJTkcgXHUwMEI3IDJJL0JPUklTT1YgKDIwMTkpJyxcbiAgICB0aXRsZTogJ0FuIFVubWlzdGFrYWJsZSBJbnRlcnN0ZWxsYXIgQ29tZXQhJyxcbiAgICBib2R5OiAnVW5saWtlIG15c3RlcmlvdXMsIGRyeS1sb29raW5nIFx1MjAxOU91bXVhbXVhLCBvdXIgc2Vjb25kIGludGVyc3RlbGxhciB2aXNpdG9yXHUyMDE0Q29tZXQgMkkvQm9yaXNvdlx1MjAxNGFycml2ZWQgb24gYW4gZXh0cmVtZSBoeXBlcmJvbGljIHBhdGggKGUgPiAyLjIpIHdpdGggYSBicmlnaHQsIGdsb3dpbmcgaWN5IGNvbWEgYW5kIHRhaWwhJyxcbiAgICBhbmFsb2d5OiAnQ29tcGFyZSBpdHMgb3JiaXQgYW5kIGNoZW1pY2FsIGZpbmdlcnByaW50IHdpdGggXHUyMDE5T3VtdWFtdWEgdG8gc2VlIGhvdyBkaWZmZXJlbnQgdHdvIHZpc2l0b3JzIGZyb20gb3RoZXIgc3RhciBzeXN0ZW1zIGNhbiBiZS4nLFxuICB9LFxuICBib3VuZF9jb250cmFzdDoge1xuICAgIGlkOiAnYm91bmRfY29udHJhc3QnLFxuICAgIGJhZGdlOiAnTUlTU0lPTiAwMyBCUklFRklORyBcdTAwQjcgQk9VTkQgVlMuIFVOQk9VTkQnLFxuICAgIHRpdGxlOiAnU3BvdCB0aGUgU29sYXIgU3lzdGVtIFJlc2lkZW50IScsXG4gICAgYm9keTogJ05vdCBldmVyeSBmYXN0IGNvbWV0IGNvbWVzIGZyb20gYW5vdGhlciBzdGFyISBXYXRjaCB0aGUgcmFkYXIgYmxpcHMgY2FyZWZ1bGx5OiBpZiB0aGUgY3VydmUgYmVuZHMgYmFjayBpbnRvIGEgY2xvc2VkIG92YWwgKGUgPCAxKSwgdGhpcyBjb21ldCBiZWxvbmdzIHRvIG91ciBvd24gU29sYXIgU3lzdGVtLicsXG4gICAgYW5hbG9neTogJ1JlYWwgYXN0cm9ub21lcnMgY2hlY2sgZSA8IDEgdnMuIGUgPiAxIGZpcnN0IHdoZW5ldmVyIGEgbmV3IG9iamVjdCBhcHBlYXJzIG9uIHNreS1zdXJ2ZXkgdGVsZXNjb3BlcyEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEVOQ1lDTE9QRURJQV9FTlRSSUVTOiBFbmN5Y2xvcGVkaWFFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdsb2dfb3VtdWFtdWEnLFxuICAgIGNhdGVnb3J5OiAnSU5URVJTVEVMTEFSIFZJU0lUT1IgXHUwMEI3IDIwMTcnLFxuICAgIHRpdGxlOiBcIjFJLydPdW11YW11YSAoZSA9IDEuMjApXCIsXG4gICAgc3VtbWFyeTpcbiAgICAgICdEaXNjb3ZlcmVkIGJ5IHRoZSBQYW4tU1RBUlJTIHRlbGVzY29wZSBpbiBIYXdhaWksIFx1MjAxOU91bXVhbXVhIChcdTIwMUNzY291dFx1MjAxRCBpbiBIYXdhaWlhbikgd2FzIHRoZSBmaXJzdCBrbm93biBpbnRlcnN0ZWxsYXIgb2JqZWN0IHRvIHBhc3MgdGhyb3VnaCBvdXIgU29sYXIgU3lzdGVtLiBJdCB0dW1ibGVkIGVuZC1vdmVyLWVuZCwgbG9va2VkIGVsb25nYXRlZCAofjQwMCBtIGxvbmcpLCBhbmQgc2hvd2VkIGEgbXlzdGVyaW91cyBleHRyYSBwdXNoIGF3YXkgZnJvbSB0aGUgU3VuIHdpdGhvdXQgYSB2aXNpYmxlIGR1c3QgdGFpbC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdMZWFkaW5nIHN0dWRpZXMgc3VnZ2VzdCB0cmFwcGVkIGh5ZHJvZ2VuIChIXHUyMDgyKSBvciBuaXRyb2dlbiAoTlx1MjA4MikgaWNlIGdlbnRseSBvdXRnYXNzZWQgaW4gc3VubGlnaHQsIGFjdGluZyBsaWtlIGFuIGludmlzaWJsZSB0aHJ1c3Rlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfYm9yaXNvdicsXG4gICAgY2F0ZWdvcnk6ICdJTlRFUlNURUxMQVIgQ09NRVQgXHUwMEI3IDIwMTknLFxuICAgIHRpdGxlOiAnQ29tZXQgMkkvQm9yaXNvdiAoZSA9IDMuMzYpJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1Nwb3R0ZWQgYnkgYW1hdGV1ciBhc3Ryb25vbWVyIEdlbm5hZHkgQm9yaXNvdiwgMkkvQm9yaXNvdiB3YXMgdGhlIGZpcnN0IGNsZWFybHkgYWN0aXZlIGludGVyc3RlbGxhciBjb21ldC4gSXQgYm9hc3RlZCBhIGZyb3N0eSBjb21hIGFuZCB0YWlsIHBhY2tlZCB3aXRoIENhcmJvbiBNb25veGlkZSAoQ08pIGFuZCB3YXRlciBpY2UgKEhcdTIwODJPKS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdJdHMgZXh0cmEtaGlnaCBDTyBnYXMgcmF0aW8gaGludHMgdGhhdCBpdCBmb3JtZWQgaW4gYSB2ZXJ5IGNvbGQgb3V0ZXIgcmVnaW9uIG9mIGFub3RoZXIgc3Rhclx1MjAxOXMgcGxhbmV0LWZvcm1pbmcgZGlzay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfZWNjZW50cmljaXR5JyxcbiAgICBjYXRlZ29yeTogJ09SQklUQUwgTUVDSEFOSUNTJyxcbiAgICB0aXRsZTogJ0VjY2VudHJpY2l0eSAoZSA8IDEgdnMuIGUgPiAxKScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdFY2NlbnRyaWNpdHkgKGUpIGRlc2NyaWJlcyB0aGUgc2hhcGUgb2YgYW4gb3JiaXQuIEEgY2lyY2xlIGhhcyBlID0gMDsgc3RyZXRjaGVkIG92YWxzIChlbGxpcHNlcykgaGF2ZSAwIDwgZSA8IDEgYW5kIHN0YXkgYm91bmQgdG8gdGhlIFN1bi4gUGF0aHMgd2l0aCBlID4gMSBhcmUgb3BlbiBoeXBlcmJvbGFzXHUyMDE0bWVhbmluZyB0aGUgb2JqZWN0IG1vdmVzIGZhc3RlciB0aGFuIHNvbGFyIGVzY2FwZSBzcGVlZCBhbmQgbGVhdmVzIGZvcmV2ZXIuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRWFydGhcdTIwMTlzIG9yYml0IGhhcyBlID0gMC4wMTcgKGFsbW9zdCBhIGNpcmNsZSksIHdoaWxlIFx1MjAxOU91bXVhbXVhIGhhZCBlID0gMS4yMCBhbmQgMkkvQm9yaXNvdiByZWFjaGVkIGUgPSAzLjM2IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19wZXJpaGVsaW9uJyxcbiAgICBjYXRlZ29yeTogJ09SQklUQUwgTUVDSEFOSUNTJyxcbiAgICB0aXRsZTogJ1BlcmloZWxpb24gKHEpICYgRXNjYXBlIFNwZWVkJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1BlcmloZWxpb24gaXMgdGhlIHBvaW50IHdoZXJlIGFuIG9yYml0aW5nIGJvZHkgcGFzc2VzIGNsb3Nlc3QgdG8gdGhlIFN1bi4gQmVjYXVzZSBzb2xhciBncmF2aXR5IHB1bGxzIHN0cm9uZ2VzdCB0aGVyZSwgY29tZXRzIGFuZCBpbnRlcnN0ZWxsYXIgdmlzaXRvcnMgd2hpcCBhcm91bmQgcGVyaWhlbGlvbiBhdCB0aGVpciBwZWFrIHNwZWVkLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0F0IHBlcmloZWxpb24gKDAuMjUgQVUpLCBcdTIwMTlPdW11YW11YSByb2NrZXRlZCBwYXN0IHRoZSBTdW4gYXQgODcuNyBrbS9zXHUyMDE0b3ZlciAxOTYsMDAwIG1waCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfb3V0Z2Fzc2luZycsXG4gICAgY2F0ZWdvcnk6ICdBU1RST1BIWVNJQ1MnLFxuICAgIHRpdGxlOiAnT3V0Z2Fzc2luZyAmIE5vbi1HcmF2aXRhdGlvbmFsIFB1c2gnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiBmcm96ZW4gdm9sYXRpbGUgaWNlcyAod2F0ZXIsIENPLCBOXHUyMDgyLCBvciBIXHUyMDgyKSB3YXJtIHVwIG5lYXIgdGhlIFN1biwgdGhleSBzdWJsaW1hdGUgc3RyYWlnaHQgZnJvbSBzb2xpZCBpY2UgaW50byBnYXMuIEpldHMgb2YgZXNjYXBpbmcgZ2FzIHB1c2ggdGhlIG9iamVjdCBzbGlnaHRseSBmYXN0ZXIgb3Igb2ZmIGl0cyBncmF2aXR5LW9ubHkgcGF0aC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdBc3Ryb25vbWVycyBhbHNvIHRlc3QgU29sYXIgUmFkaWF0aW9uIFByZXNzdXJlIChsaWdodCBwdXNoaW5nIG9uIHRoaW4gc3VyZmFjZXMpIHdoZW5ldmVyIGFuIG9iamVjdCBhY2NlbGVyYXRlcyB3aXRob3V0IGEgZHVzdHkgdGFpbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfZG9wcGxlcicsXG4gICAgY2F0ZWdvcnk6ICdPQlNFUlZBVElPTkFMIFRPT0xTJyxcbiAgICB0aXRsZTogJ0RvcHBsZXIgU2hpZnQgJiBTcGVjdHJvc2NvcHknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnTGlnaHQgd2F2ZXMgc3RyZXRjaCBzbGlnaHRseSByZWRkZXIgd2hlbiBhbiBvYmplY3QgbW92ZXMgYXdheSAocmVkc2hpZnQpIGFuZCBjb21wcmVzcyBzbGlnaHRseSBibHVlciB3aGVuIGl0IGFwcHJvYWNoZXMgKGJsdWVzaGlmdCkuIFNwbGl0dGluZyB0aGF0IGxpZ2h0IGludG8gYSBzcGVjdHJ1bSBhbHNvIHJldmVhbHMgZXhhY3QgY2hlbWljYWwgZmluZ2VycHJpbnRzIG9mIGljZSBhbmQgcm9jay4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdPYnNlcnZhdG9yaWVzIGNvbWJpbmUgRG9wcGxlciB2ZWxvY2l0eSB2ZWN0b3JzIHdpdGggdGVsZXNjb3BlIHBvc2l0aW9ucyB0byBjYWxjdWxhdGUgZSBhbmQgcSB3aXRoaW4gZGF5cyBvZiBkaXNjb3ZlcnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbG9nX2ludGVyY2VwdG9yJyxcbiAgICBjYXRlZ29yeTogJ1NQQUNFRkxJR0hUIE1JU1NJT04nLFxuICAgIHRpdGxlOiAnUmFwaWQtUmVzcG9uc2UgQ29tZXQgSW50ZXJjZXB0b3InLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQmVjYXVzZSBpbnRlcnN0ZWxsYXIgdmlzaXRvcnMgemlwIHBhc3Qgc28gcXVpY2tseSwgdGhlcmUgaXNuXHUyMDE5dCB0aW1lIHRvIGJ1aWxkIGEgcm9ja2V0IGFmdGVyIHNwb3R0aW5nIG9uZS4gQSByYXBpZC1yZXNwb25zZSBwcm9iZSB3YWl0cyBpbiBzcGFjZSBhdCBFYXJ0aFx1MjAxOXMgU3VuLUVhcnRoIEwyIHBvaW50LCByZWFkeSB0byBmaXJlIGl0cyB0aHJ1c3RlcnMgd2hlbiBhIGZyZXNoIHRhcmdldCBpcyBkaXNjb3ZlcmVkLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0VTQSBhbmQgSkFYQVx1MjAxOXMgcmVhbCBDb21ldCBJbnRlcmNlcHRvciBtaXNzaW9uIHVzZXMgdGhpcyBleGFjdCBcdTIwMUN3YWl0LWluLXNwYWNlXHUyMDFEIHN0cmF0ZWd5IHRvIGNoYXNlIGEgcHJpc3RpbmUgY29tZXQgb3IgaW50ZXJzdGVsbGFyIHZpc2l0b3IhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDVVJBVEVEX01JU1NJT05TOiBNaXNzaW9uRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdvdW11YW11YScsXG4gICAgY29kZTogJ01JU1NJT04gMDEnLFxuICAgIG5hbWU6IFwiMUkvJ091bXVhbXVhXCIsXG4gICAgeWVhcjogJzIwMTcnLFxuICAgIHNwcml0ZUtleTogJ291bXVhbXVhJyxcbiAgICBvcmJpdENsYXNzOiAnaW50ZXJzdGVsbGFyJyxcbiAgICBlY2NlbnRyaWNpdHk6IDEuMjAsXG4gICAgcGVyaWhlbGlvbkFVOiAwLjQ1LFxuICAgIG9tZWdhUmFkOiAtMC42NSxcbiAgICBkaXJlY3Rpb246IDEsXG4gICAgdHVtYmxlUmF0ZTogMi4yLFxuICAgIGhhc0NvbWE6IGZhbHNlLFxuICAgIGhhc05vbkdyYXZQdXNoOiB0cnVlLFxuICAgIHNjYW5TdWJ0aXRsZTogXCJNZWFzdXJlICdPdW11YW11YSdzIGZhaW50IGxpZ2h0IHNwZWN0cnVtIGFuZCB1bnVzdWFsIGFjY2VsZXJhdGlvblwiLFxuICAgIGFub21hbHlCYWRnZTogJ05PTi1HUkFWIFBVU0ggXHUwMEI3IE5PIERVU1QgVEFJTCcsXG4gICAgc3BlY3RydW06IFtcbiAgICAgIHsgbGFiZWw6ICdIXHUyMDgyIC8gTlx1MjA4MiBJY2UnLCBwZXJjZW50OiA3NiwgY29sb3I6ICcjMjJkM2VlJyB9LFxuICAgICAgeyBsYWJlbDogJ05vbi1HcmF2IFB1c2gnLCBwZXJjZW50OiA4NCwgY29sb3I6ICcjZjU5ZTBiJyB9LFxuICAgICAgeyBsYWJlbDogJ0hcdTIwODJPIER1c3QgVGFpbCcsIHBlcmNlbnQ6IDgsIGNvbG9yOiAnIzY0NzQ4YicgfSxcbiAgICAgIHsgbGFiZWw6ICdDTyBHYXMgQ29tYScsIHBlcmNlbnQ6IDEyLCBjb2xvcjogJyM4MThjZjgnIH0sXG4gICAgICB7IGxhYmVsOiAnUmVkZGlzaCBSb2NrJywgcGVyY2VudDogNjgsIGNvbG9yOiAnI2ZiNzE4NScgfSxcbiAgICBdLFxuICAgIGh5cG90aGVzaXNRdWVzdGlvbjpcbiAgICAgIFwiXHUyMDE5T3VtdWFtdWEgc3BlZCB1cCBzbGlnaHRseSBsZWF2aW5nIHRoZSBTdW4sIHlldCB0ZWxlc2NvcGVzIHNhdyBubyBkdXN0eSBjb21ldCB0YWlsLiBXaGljaCBoeXBvdGhlc2lzIGJlc3QgZml0cyB0aGUgc3BlY3Ryb3Njb3BpYyBzY2FuP1wiLFxuICAgIGh5cG90aGVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoX2ljZScsXG4gICAgICAgIHRpdGxlOiAnSFx1MjA4MiAvIE5cdTIwODIgVm9sYXRpbGUgSWNlIE91dGdhc3NpbmcnLFxuICAgICAgICBkZXRhaWw6ICdJbnZpc2libGUgdHJhcHBlZCBoeWRyb2dlbiBvciBuaXRyb2dlbiBpY2Ugc3VibGltYXRlZCBpbiBzdW5saWdodCwgY3JlYXRpbmcgYSBnZW50bGUgcm9ja2V0IHB1c2guJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnU3BvdCBvbiEgSGlnaCBIXHUyMDgyL05cdTIwODIgdm9sYXRpbGUgaWNlICsgbm9uLWdyYXZpdGF0aW9uYWwgcHVzaCB3aXRoIGFsbW9zdCBubyBkdXN0IG1hdGNoZXMgbGVhZGluZyBhc3Ryb3BoeXNpY2FsIG1vZGVscyBvZiBcdTIwMTlPdW11YW11YSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoX3NhaWwnLFxuICAgICAgICB0aXRsZTogJ1NvbGFyIFJhZGlhdGlvbiBQcmVzc3VyZSAoTGlnaHQgU2FpbCknLFxuICAgICAgICBkZXRhaWw6ICdTdW5saWdodCBwdXNoaW5nIGRpcmVjdGx5IG9uIGFuIHVsdHJhLXRoaW4sIHBhbmNha2UtbGlrZSBib2R5LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaXNQYXJ0aWFsOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnSW50ZXJlc3RpbmchIEFzdHJvbm9tZXJzIGdlbnVpbmVseSBkZWJhdGVkIHNvbGFyIHJhZGlhdGlvbiBwcmVzc3VyZSB0b29cdTIwMTRpdCB3b3JrcyBpZiB0aGUgb2JqZWN0IGlzIHBhcGVyLXRoaW4sIHRob3VnaCBpbnZpc2libGUgSFx1MjA4Mi9OXHUyMDgyIGljZSBvdXRnYXNzaW5nIGlzIHRoZSBsZWFkaW5nIG5hdHVyYWwgZXhwbGFuYXRpb24uIFRlbGVtZXRyeSBhY2NlcHRlZCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoX2dyYXYnLFxuICAgICAgICB0aXRsZTogJ1B1cmVseSBTb2xhciBHcmF2aXR5IE9ubHknLFxuICAgICAgICBkZXRhaWw6ICdObyBleHRyYSBmb3JjZXMgYXQgYWxsXHUyMDE0b25seSB0aGUgU3VuXHUyMDE5cyBncmF2aXR5IHNoYXBlZCBpdHMgcGF0aC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnQ2hlY2sgdGhlIG9yYW5nZSBOb24tR3JhdiBQdXNoIGJhciAoODQlKSEgR3Jhdml0eSBhbG9uZSBjYW5ub3QgZXhwbGFpbiB0aGUgZXh0cmEgb3V0d2FyZCBhY2NlbGVyYXRpb24gbWVhc3VyZWQgYnkgdGVsZXNjb3Blcy4gVHJ5IGFub3RoZXIgaHlwb3RoZXNpcyEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHVubG9ja0xvZ0lkczogWydsb2dfb3VtdWFtdWEnLCAnbG9nX2VjY2VudHJpY2l0eScsICdsb2dfb3V0Z2Fzc2luZyddLFxuICAgIHN1bW1hcnlUZXh0OlxuICAgICAgXCJZb3UgcGxvdHRlZCBcdTIwMTlPdW11YW11YVx1MjAxOXMgdW5taXN0YWthYmxlIGh5cGVyYm9saWMgcGF0aCAoZSA9IDEuMjApLCBhbmFseXplZCBpdHMgaW52aXNpYmxlIG91dGdhc3NpbmcgcHVzaCwgYW5kIGludGVyY2VwdGVkIGNsb3NlLXVwIHR1bWJsaW5nIGltYWdlcnkhXCIsXG4gICAgbWV0ZW9yb2lkQ291bnQ6IDUsXG4gICAgdGFyZ2V0U3BlZWRGYWN0b3I6IDAuOTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jvcmlzb3YnLFxuICAgIGNvZGU6ICdNSVNTSU9OIDAyJyxcbiAgICBuYW1lOiAnQ29tZXQgMkkvQm9yaXNvdicsXG4gICAgeWVhcjogJzIwMTknLFxuICAgIHNwcml0ZUtleTogJ2Jvcmlzb3YnLFxuICAgIG9yYml0Q2xhc3M6ICdpbnRlcnN0ZWxsYXInLFxuICAgIGVjY2VudHJpY2l0eTogMi4zMCxcbiAgICBwZXJpaGVsaW9uQVU6IDEuMTUsXG4gICAgb21lZ2FSYWQ6IDAuNTUsXG4gICAgZGlyZWN0aW9uOiAtMSxcbiAgICB0dW1ibGVSYXRlOiAwLjMsXG4gICAgaGFzQ29tYTogdHJ1ZSxcbiAgICBoYXNOb25HcmF2UHVzaDogdHJ1ZSxcbiAgICBzY2FuU3VidGl0bGU6ICdJbnNwZWN0IDJJL0Jvcmlzb3ZcdTIwMTlzIGJyaWdodCBnbG93aW5nIGNvbWEgYW5kIGljeSB0YWlsIGNoZW1pc3RyeScsXG4gICAgYW5vbWFseUJhZGdlOiAnSFlQRVJCT0xJQyBJQ1kgQ09NRVQgXHUwMEI3IEhJR0ggQ08nLFxuICAgIHNwZWN0cnVtOiBbXG4gICAgICB7IGxhYmVsOiAnQ08gR2FzIENvbWEnLCBwZXJjZW50OiA5MiwgY29sb3I6ICcjMzhiZGY4JyB9LFxuICAgICAgeyBsYWJlbDogJ0hcdTIwODJPIFdhdGVyIEljZScsIHBlcmNlbnQ6IDc4LCBjb2xvcjogJyMyMmQzZWUnIH0sXG4gICAgICB7IGxhYmVsOiAnQ04gQ3lhbm9nZW4nLCBwZXJjZW50OiA2NCwgY29sb3I6ICcjZTg3OWY5JyB9LFxuICAgICAgeyBsYWJlbDogJ1NpbGljYXRlIER1c3QnLCBwZXJjZW50OiA1NSwgY29sb3I6ICcjZmJiZjI0JyB9LFxuICAgICAgeyBsYWJlbDogJ01ldGFsbGljIENvcmUnLCBwZXJjZW50OiAxOCwgY29sb3I6ICcjOTRhM2I4JyB9LFxuICAgIF0sXG4gICAgaHlwb3RoZXNpc1F1ZXN0aW9uOlxuICAgICAgJzJJL0Jvcmlzb3Ygc2hvd3MgYSBicmlnaHQgY29tYSBwYWNrZWQgd2l0aCBDYXJib24gTW9ub3hpZGUgKENPKSBhbmQgV2F0ZXIgSWNlIG9uIGEgc3RlZXAgZSA+IDIgaHlwZXJib2xhLiBXaGF0IGRvZXMgdGhpcyByZXZlYWw/JyxcbiAgICBoeXBvdGhlc2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9jb21ldCcsXG4gICAgICAgIHRpdGxlOiAnQ29sZC1EaXNrIEludGVyc3RlbGxhciBDb21ldCBPdXRnYXNzaW5nJyxcbiAgICAgICAgZGV0YWlsOiAnRm9ybWVkIGluIGEgZnJlZXppbmcgb3V0ZXIgZGlzayBhcm91bmQgYW5vdGhlciBzdGFyLCBwcmVzZXJ2aW5nIGxvdHMgb2YgQ08gaWNlIHRoYXQgYm9pbHMgb2ZmIG5lYXIgb3VyIFN1bi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdDb3JyZWN0ISBUaGUgaHVnZSBDTyBhbmQgSFx1MjA4Mk8gcGVha3MgcHJvdmUgMkkvQm9yaXNvdiBpcyBhIHByaXN0aW5lIGljeSBjb21ldCBlamVjdGVkIGZyb20gYSBjb2xkIHJlZ2lvbiBvZiBhbm90aGVyIHN0YXIgc3lzdGVtIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jfcm9jaycsXG4gICAgICAgIHRpdGxlOiAnRHJ5IE1ldGFsbGljIElubmVyLUJlbHQgQXN0ZXJvaWQnLFxuICAgICAgICBkZXRhaWw6ICdBIHNvbGlkIGlyb24tc3RvbmUgYXN0ZXJvaWQgd2l0aCBubyBmcm96ZW4gZ2FzZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ0xvb2sgYXQgdGhlIENPICg5MiUpIGFuZCBIXHUyMDgyTyAoNzglKSBiYXJzXHUyMDE0dGhpcyB2aXNpdG9yIGlzIGJ1cnN0aW5nIHdpdGggdm9sYXRpbGUgaWNlcywgbm90IGEgZHJ5IG1ldGFsIHJvY2shJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9jYXB0dXJlZCcsXG4gICAgICAgIHRpdGxlOiAnQm91bmQgTG9jYWwgQ29tZXQgKGUgPCAxKScsXG4gICAgICAgIGRldGFpbDogJ0EgcmVndWxhciBTb2xhciBTeXN0ZW0gY29tZXQgbG9vcGluZyBnZW50bHkgYXJvdW5kIHRoZSBTdW4uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1JlbWVtYmVyIFBoYXNlIDEhIEl0cyBlY2NlbnRyaWNpdHkgaXMgZmFyIGFib3ZlIDEuMCwgbWVhbmluZyBpdCBpcyBtb3Zpbmcgd2F5IHRvbyBmYXN0IHRvIGJlIGJvdW5kIHRvIG91ciBTdW4uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB1bmxvY2tMb2dJZHM6IFsnbG9nX2Jvcmlzb3YnLCAnbG9nX2RvcHBsZXInLCAnbG9nX2ludGVyY2VwdG9yJ10sXG4gICAgc3VtbWFyeVRleHQ6XG4gICAgICAnQ29tZXQgMkkvQm9yaXNvdlx1MjAxOXMgY29sZC1kaXNrIENPIGljZSBzaWduYXR1cmUgYW5kIGJsYXppbmcgaHlwZXJib2xpYyBlc2NhcGUgdHJhamVjdG9yeSBhcmUgbm93IGFyY2hpdmVkIGluIHlvdXIgUGxhbmV0YXJ5IEVuY3ljbG9wZWRpYSEnLFxuICAgIG1ldGVvcm9pZENvdW50OiA3LFxuICAgIHRhcmdldFNwZWVkRmFjdG9yOiAxLjA4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdib3VuZF9jb21ldCcsXG4gICAgY29kZTogJ01JU1NJT04gMDMnLFxuICAgIG5hbWU6ICdDLzIwMjYtSzIgU29sLVJ1bm5lcicsXG4gICAgeWVhcjogJzIwMjYnLFxuICAgIHNwcml0ZUtleTogJ2Jvcmlzb3YnLFxuICAgIG9yYml0Q2xhc3M6ICdib3VuZCcsXG4gICAgZWNjZW50cmljaXR5OiAwLjY1LFxuICAgIHBlcmloZWxpb25BVTogMC43MCxcbiAgICBvbWVnYVJhZDogLTEuMzUsXG4gICAgZGlyZWN0aW9uOiAxLFxuICAgIHR1bWJsZVJhdGU6IDAuMzUsXG4gICAgaGFzQ29tYTogdHJ1ZSxcbiAgICBoYXNOb25HcmF2UHVzaDogZmFsc2UsXG4gICAgc2NhblN1YnRpdGxlOiAnQ29tcGFyZSBhIGJvdW5kIFNvbGFyIFN5c3RlbSBjb21ldCBhZ2FpbnN0IGludGVyc3RlbGxhciB2aXNpdG9ycycsXG4gICAgYW5vbWFseUJhZGdlOiAnQk9VTkQgRUxMSVBTRSBcdTAwQjcgV0FURVItUklDSCcsXG4gICAgc3BlY3RydW06IFtcbiAgICAgIHsgbGFiZWw6ICdIXHUyMDgyTyBXYXRlciBJY2UnLCBwZXJjZW50OiA4OCwgY29sb3I6ICcjMjJkM2VlJyB9LFxuICAgICAgeyBsYWJlbDogJ1NpbGljYXRlIER1c3QnLCBwZXJjZW50OiA3MiwgY29sb3I6ICcjZmJiZjI0JyB9LFxuICAgICAgeyBsYWJlbDogJ0NPIEdhcyBDb21hJywgcGVyY2VudDogMjYsIGNvbG9yOiAnIzgxOGNmOCcgfSxcbiAgICAgIHsgbGFiZWw6ICdDTiBDeWFub2dlbicsIHBlcmNlbnQ6IDM0LCBjb2xvcjogJyNlODc5ZjknIH0sXG4gICAgICB7IGxhYmVsOiAnTm9uLUdyYXYgUHVzaCcsIHBlcmNlbnQ6IDIyLCBjb2xvcjogJyNmNTllMGInIH0sXG4gICAgXSxcbiAgICBoeXBvdGhlc2lzUXVlc3Rpb246XG4gICAgICAnVGhpcyBjb21ldCBoYXMgZSA9IDAuNjUgKGNsb3NlZCBlbGxpcHNlKSBhbmQgbW9zdGx5IFdhdGVyIEljZSB3aXRoIGxvd2VyIENPIHRoYW4gMkkvQm9yaXNvdi4gV2hhdCBpcyBpdHMgb3JpZ2luPycsXG4gICAgaHlwb3RoZXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NfYm91bmQnLFxuICAgICAgICB0aXRsZTogJ0JvdW5kIFNvbGFyIFN5c3RlbSBQZXJpb2RpYyBDb21ldCcsXG4gICAgICAgIGRldGFpbDogJ0dyYXZpdHkgaG9sZHMgaXQgaW4gYSByZXBlYXRpbmcgZWxsaXB0aWNhbCBsb29wIGFyb3VuZCBvdXIgU3VuLCB3YXJtaW5nIGl0cyB3YXRlciBpY2UgZWFjaCBwYXNzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ0V4YWN0IG1hdGNoISBXaXRoIGUgPCAxIGFuZCBjbGFzc2ljIFNvbGFyIFN5c3RlbSB3YXRlci1pY2UgcmF0aW9zLCB0aGlzIGNvbWV0IGlzIGEgcmV0dXJuaW5nIGxvY2FsIHJlc2lkZW50IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NfaW50ZXInLFxuICAgICAgICB0aXRsZTogJ1VuYm91bmQgSW50ZXJzdGVsbGFyIFJvZ3VlJyxcbiAgICAgICAgZGV0YWlsOiAnRXNjYXBpbmcgdGhlIFNvbGFyIFN5c3RlbSBmb3JldmVyIG9uIGEgaHlwZXJib2xhLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdDaGVjayBpdHMgZWNjZW50cmljaXR5IChlID0gMC42NSkhIEFueSBvcmJpdCB3aXRoIGUgPCAxIHN0YXlzIGdyYXZpdGF0aW9uYWxseSBib3VuZCB0byB0aGUgU3VuLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nfc2FpbCcsXG4gICAgICAgIHRpdGxlOiAnQXJ0aWZpY2lhbCBSZWZsZWN0aXZlIFByb2JlJyxcbiAgICAgICAgZGV0YWlsOiAnQSBkdXN0bGVzcyBtZXRhbGxpYyBmb2lsIHB1c2hlZCBwdXJlbHkgYnkgc3VubGlnaHQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1N0cm9uZyBIXHUyMDgyTyBpY2UgKDg4JSkgYW5kIHNpbGljYXRlIGR1c3QgKDcyJSkgYXJlIGNsYXNzaWMgc2lnbmF0dXJlcyBvZiBhIG5hdHVyYWwgaWN5IGNvbWV0IScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdW5sb2NrTG9nSWRzOiBbJ2xvZ19wZXJpaGVsaW9uJ10sXG4gICAgc3VtbWFyeVRleHQ6XG4gICAgICAnR3JlYXQgY29udHJhc3Qgc3R1ZHkhIENvbXBhcmluZyBib3VuZCBlbGxpcHRpY2FsIGNvbWV0cyAoZSA8IDEpIHdpdGggaHlwZXJib2xpYyB2aXNpdG9ycyAoZSA+IDEpIHNoYXJwZW5zIHJlYWwtd29ybGQgc2t5LXN1cnZleSB0cmFja2luZy4nLFxuICAgIG1ldGVvcm9pZENvdW50OiA4LFxuICAgIHRhcmdldFNwZWVkRmFjdG9yOiAxLjAsXG4gIH0sXG5dO1xuXG5jb25zdCBQUk9DX05BTUVTX0lOVEVSID0gWyczSS9WZWdhLURyaWZ0JywgJzRJL0x5cmEtU2hhcmQnLCAnNUkvQ3lnbnVzLVdpc3AnLCAnNkkvQWx0YWlyLVJ1bm5lcicsICc3SS9TaXJpdXMtRnJvc3QnXTtcbmNvbnN0IFBST0NfTkFNRVNfQk9VTkQgPSBbJ1AvMjAyNy1BNCcsICdDLzIwMjgtTTknLCAnUC8yMDI5LVYyJywgJ0MvMjAzMC1SNyddO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQcm9jZWR1cmFsTWlzc2lvbihtaXNzaW9uTnVtYmVyOiBudW1iZXIpOiBNaXNzaW9uRGF0YSB7XG4gIGNvbnN0IGlzSW50ZXJzdGVsbGFyID0gbWlzc2lvbk51bWJlciAlIDMgIT09IDA7XG4gIGNvbnN0IHNlZWQgPSBtaXNzaW9uTnVtYmVyICogNzkxOTtcbiAgY29uc3QgcmFuZCA9IChvZmZzZXQ6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IHggPSBNYXRoLnNpbihzZWVkICsgb2Zmc2V0ICogMTMxLjcpICogMTAwMDA7XG4gICAgcmV0dXJuIHggLSBNYXRoLmZsb29yKHgpO1xuICB9O1xuXG4gIGNvbnN0IGUgPSBpc0ludGVyc3RlbGxhclxuICAgID8gTnVtYmVyKCgxLjI0ICsgcmFuZCgxKSAqIDEuMTYpLnRvRml4ZWQoMikpXG4gICAgOiBOdW1iZXIoKDAuNDAgKyByYW5kKDEpICogMC40NCkudG9GaXhlZCgyKSk7XG4gIGNvbnN0IHEgPSBOdW1iZXIoKDAuNDUgKyByYW5kKDIpICogMS4xNSkudG9GaXhlZCgyKSk7XG4gIGNvbnN0IG9tZWdhID0gKHJhbmQoMykgKiAyIC0gMSkgKiBNYXRoLlBJICogMC44NTtcbiAgY29uc3QgZGlyZWN0aW9uOiAxIHwgLTEgPSByYW5kKDQpID4gMC41ID8gMSA6IC0xO1xuICBjb25zdCBpc0ljeSA9IHJhbmQoNSkgPiAwLjQyO1xuXG4gIGNvbnN0IG5hbWUgPSBpc0ludGVyc3RlbGxhclxuICAgID8gUFJPQ19OQU1FU19JTlRFUlsobWlzc2lvbk51bWJlciAtIDQpICUgUFJPQ19OQU1FU19JTlRFUi5sZW5ndGhdXG4gICAgOiBQUk9DX05BTUVTX0JPVU5EWyhtaXNzaW9uTnVtYmVyIC0gNCkgJSBQUk9DX05BTUVTX0JPVU5ELmxlbmd0aF07XG5cbiAgcmV0dXJuIHtcbiAgICBpZDogYHByb2NfJHttaXNzaW9uTnVtYmVyfWAsXG4gICAgY29kZTogYE1JU1NJT04gJHtTdHJpbmcobWlzc2lvbk51bWJlcikucGFkU3RhcnQoMiwgJzAnKX1gLFxuICAgIG5hbWUsXG4gICAgeWVhcjogU3RyaW5nKDIwMjYgKyBtaXNzaW9uTnVtYmVyKSxcbiAgICBzcHJpdGVLZXk6IGlzSWN5ID8gJ2Jvcmlzb3YnIDogJ291bXVhbXVhJyxcbiAgICBvcmJpdENsYXNzOiBpc0ludGVyc3RlbGxhciA/ICdpbnRlcnN0ZWxsYXInIDogJ2JvdW5kJyxcbiAgICBlY2NlbnRyaWNpdHk6IGUsXG4gICAgcGVyaWhlbGlvbkFVOiBxLFxuICAgIG9tZWdhUmFkOiBvbWVnYSxcbiAgICBkaXJlY3Rpb24sXG4gICAgdHVtYmxlUmF0ZTogaXNJY3kgPyAwLjM1IDogMi4xLFxuICAgIGhhc0NvbWE6IGlzSWN5LFxuICAgIGhhc05vbkdyYXZQdXNoOiBpc0ludGVyc3RlbGxhciAmJiAhaXNJY3ksXG4gICAgc2NhblN1YnRpdGxlOiBgQW5hbHl6ZSAke25hbWV9J3Mgc3BlY3Ryb3Njb3BpYyBzaWduYXR1cmUgYW5kIG9yYml0YWwgZW5lcmd5YCxcbiAgICBhbm9tYWx5QmFkZ2U6IGlzSW50ZXJzdGVsbGFyXG4gICAgICA/IGlzSWN5XG4gICAgICAgID8gJ0hZUEVSQk9MSUMgSUNZIENPTUVUJ1xuICAgICAgICA6ICdIWVBFUkJPTElDIFRVTUJMRVInXG4gICAgICA6ICdCT1VORCBFTExJUFRJQ0FMIFRSQUNLJyxcbiAgICBzcGVjdHJ1bTogaXNJY3lcbiAgICAgID8gW1xuICAgICAgICAgIHsgbGFiZWw6ICdIXHUyMDgyTyBXYXRlciBJY2UnLCBwZXJjZW50OiBNYXRoLnJvdW5kKDcwICsgcmFuZCg2KSAqIDI0KSwgY29sb3I6ICcjMjJkM2VlJyB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdDTyBHYXMgQ29tYScsIHBlcmNlbnQ6IE1hdGgucm91bmQoKGlzSW50ZXJzdGVsbGFyID8gNzIgOiAyNSkgKyByYW5kKDcpICogMjApLCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICAgICAgeyBsYWJlbDogJ1NpbGljYXRlIER1c3QnLCBwZXJjZW50OiBNYXRoLnJvdW5kKDQ1ICsgcmFuZCg4KSAqIDMwKSwgY29sb3I6ICcjZmJiZjI0JyB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdDTiBDeWFub2dlbicsIHBlcmNlbnQ6IE1hdGgucm91bmQoMzUgKyByYW5kKDkpICogMzUpLCBjb2xvcjogJyNlODc5ZjknIH0sXG4gICAgICAgIF1cbiAgICAgIDogW1xuICAgICAgICAgIHsgbGFiZWw6ICdIXHUyMDgyIC8gTlx1MjA4MiBJY2UnLCBwZXJjZW50OiBNYXRoLnJvdW5kKDY1ICsgcmFuZCg2KSAqIDI1KSwgY29sb3I6ICcjMjJkM2VlJyB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdOb24tR3JhdiBQdXNoJywgcGVyY2VudDogTWF0aC5yb3VuZCg2OCArIHJhbmQoNykgKiAyMiksIGNvbG9yOiAnI2Y1OWUwYicgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnUmVkZGlzaCBSb2NrJywgcGVyY2VudDogTWF0aC5yb3VuZCg2MCArIHJhbmQoOCkgKiAyNSksIGNvbG9yOiAnI2ZiNzE4NScgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnSFx1MjA4Mk8gRHVzdCBUYWlsJywgcGVyY2VudDogTWF0aC5yb3VuZCg2ICsgcmFuZCg5KSAqIDE0KSwgY29sb3I6ICcjNjQ3NDhiJyB9LFxuICAgICAgICBdLFxuICAgIGh5cG90aGVzaXNRdWVzdGlvbjogaXNJbnRlcnN0ZWxsYXJcbiAgICAgID8gaXNJY3lcbiAgICAgICAgPyBgJHtuYW1lfSBpcyBvbiBhbiB1bmJvdW5kIGh5cGVyYm9sYSAoZSA9ICR7ZS50b0ZpeGVkKDIpfSkgd2l0aCBzdHJvbmcgQ08gYW5kIEhcdTIwODJPIGljZSBwZWFrcy4gV2hhdCBpcyBpdD9gXG4gICAgICAgIDogYCR7bmFtZX0gaXMgdHVtYmxpbmcgb24gYW4gdW5ib3VuZCBoeXBlcmJvbGEgKGUgPSAke2UudG9GaXhlZCgyKX0pIHdpdGggYSBub24tZ3Jhdml0YXRpb25hbCBwdXNoIGFuZCBubyBkdXN0IHRhaWwuIEJlc3QgZXhwbGFuYXRpb24/YFxuICAgICAgOiBgJHtuYW1lfSBmb2xsb3dzIGEgY2xvc2VkIG9yYml0IChlID0gJHtlLnRvRml4ZWQoMil9KSB3aXRoIHN0ZWFkeSB3YXRlci1pY2Ugb3V0Z2Fzc2luZy4gSG93IHNob3VsZCB3ZSBjbGFzc2lmeSBpdD9gLFxuICAgIGh5cG90aGVzZXM6IGlzSW50ZXJzdGVsbGFyXG4gICAgICA/IGlzSWN5XG4gICAgICAgID8gW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBpZDogJ3Bfb2snLFxuICAgICAgICAgICAgICB0aXRsZTogJ0ludGVyc3RlbGxhciBJY3kgQ29tZXQgKGUgPiAxKScsXG4gICAgICAgICAgICAgIGRldGFpbDogJ0FjdGl2ZSBmcm96ZW4gZ2FzZXMgZnJvbSBhbm90aGVyIHN0YXIgc3lzdGVtIGVzY2FwaW5nIHRoZSBTdW4uJyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogYENvbmZpcm1lZCEgJHtuYW1lfSBpcyBhbiBhY3RpdmUgaW50ZXJzdGVsbGFyIGNvbWV0IHBhc3NpbmcgdGhyb3VnaCBvdXIgU29sYXIgU3lzdGVtIWAsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBpZDogJ3Bfbm8xJyxcbiAgICAgICAgICAgICAgdGl0bGU6ICdCb3VuZCBJbm5lci1CZWx0IEFzdGVyb2lkIChlIDwgMSknLFxuICAgICAgICAgICAgICBkZXRhaWw6ICdBIGRyeSBsb2NhbCByb2NrIGluIGEgY2lyY3VsYXIgb3JiaXQuJyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdMb29rIGF0IGJvdGggZSA+IDEgYW5kIHRoZSBoaWdoIHZvbGF0aWxlIGljZSBwZWFrc1x1MjAxNHRyeSBhZ2FpbiEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdXG4gICAgICAgIDogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBpZDogJ3Bfb2snLFxuICAgICAgICAgICAgICB0aXRsZTogJ1ZvbGF0aWxlLUljZSBJbnRlcnN0ZWxsYXIgVHVtYmxlciAoZSA+IDEpJyxcbiAgICAgICAgICAgICAgZGV0YWlsOiAnVW5ib3VuZCB2aXNpdG9yIGdlbnRseSBhY2NlbGVyYXRlZCBieSBpbnZpc2libGUgSFx1MjA4Mi9OXHUyMDgyIGljZSBvdXRnYXNzaW5nLicsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6IGBDb25maXJtZWQhICR7bmFtZX0gc2hvd3MgXHUyMDE5T3VtdWFtdWEtbGlrZSB0dW1ibGluZyBhbmQgaW52aXNpYmxlIHZvbGF0aWxlIG91dGdhc3NpbmchYCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIGlkOiAncF9ubzEnLFxuICAgICAgICAgICAgICB0aXRsZTogJ0dyYXZpdHktT25seSBCb3VuZCBQbGFuZXRvaWQnLFxuICAgICAgICAgICAgICBkZXRhaWw6ICdUcmFwcGVkIGFyb3VuZCB0aGUgU3VuIHdpdGggemVybyBvdXRnYXNzaW5nLicsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnQm90aCBlID4gMSBhbmQgdGhlIGhpZ2ggTm9uLUdyYXYgUHVzaCBiYXIgcnVsZSBvdXQgYSBib3VuZCBncmF2aXR5LW9ubHkgcm9jayEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdXG4gICAgICA6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3Bfb2snLFxuICAgICAgICAgICAgdGl0bGU6ICdCb3VuZCBQZXJpb2RpYyBTb2xhciBTeXN0ZW0gQ29tZXQgKGUgPCAxKScsXG4gICAgICAgICAgICBkZXRhaWw6ICdHcmF2aXRhdGlvbmFsbHkgYm91bmQgdG8gdGhlIFN1biBvbiBhIHJlcGVhdGluZyBlbGxpcHRpY2FsIGxvb3AuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiBgRXhhY3QhIFdpdGggZSA9ICR7ZS50b0ZpeGVkKDIpfSA8IDEsICR7bmFtZX0gc3RheXMgaW4gb3VyIFNvbGFyIFN5c3RlbSFgLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX25vMScsXG4gICAgICAgICAgICB0aXRsZTogJ1VuYm91bmQgSHlwZXJib2xpYyBWaXNpdG9yIChlID4gMSknLFxuICAgICAgICAgICAgZGV0YWlsOiAnTW92aW5nIGFib3ZlIGVzY2FwZSBzcGVlZCBmcm9tIGFub3RoZXIgc3Rhci4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUmVtZW1iZXI6IGUgPCAxIG1lYW5zIGEgY2xvc2VkLCBib3VuZCBlbGxpcHNlIGFyb3VuZCBvdXIgU3VuIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICB1bmxvY2tMb2dJZHM6IFtdLFxuICAgIHN1bW1hcnlUZXh0OiBgVGVsZW1ldHJ5IGNhcHR1cmVkIGZvciAke25hbWV9IChlID0gJHtlLnRvRml4ZWQoMil9LCBxID0gJHtxLnRvRml4ZWQoMil9IEFVKS4gRGVlcC1zcGFjZSBjYXRhbG9nIHVwZGF0ZWQhYCxcbiAgICBtZXRlb3JvaWRDb3VudDogTWF0aC5taW4oMTIsIDYgKyBNYXRoLmZsb29yKG1pc3Npb25OdW1iZXIgLyAyKSksXG4gICAgdGFyZ2V0U3BlZWRGYWN0b3I6IE1hdGgubWluKDEuMzUsIDEuMCArIChtaXNzaW9uTnVtYmVyIC0gMykgKiAwLjA1KSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBNaXNzaW9uRGF0YSwgTWlzc2lvblBoYXNlLCBPcmJpdENsYXNzLCBQYWludFRoZW1lSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBHYW1lRXZlbnRzIHtcbiAgJ3VpOnN0YXJ0R2FtZSc6ICgpID0+IHZvaWQ7XG4gICd1aTpwbG90Q2hhbmdlZCc6IChlOiBudW1iZXIsIHE6IG51bWJlcikgPT4gdm9pZDtcbiAgJ3VpOmxvY2tPcmJpdCc6IChzZWxlY3RlZENsYXNzOiBPcmJpdENsYXNzKSA9PiB2b2lkO1xuICAndWk6cnVuU2Nhbic6ICgpID0+IHZvaWQ7XG4gICd1aTpoeXBvdGhlc2lzUGFzc2VkJzogKGJvbnVzUG9pbnRzOiBudW1iZXIpID0+IHZvaWQ7XG4gICd1aTp0cmlnZ2VyQm9vc3QnOiAoKSA9PiB2b2lkO1xuICAndWk6bmV4dE1pc3Npb24nOiAoKSA9PiB2b2lkO1xuICAndWk6cmV0cnlJbnRlcmNlcHQnOiAoKSA9PiB2b2lkO1xuICAndWk6c2V0UGFpbnQnOiAocGFpbnRJZDogUGFpbnRUaGVtZUlkKSA9PiB2b2lkO1xuICAndWk6c2V0UGF1c2VkJzogKHBhdXNlZDogYm9vbGVhbikgPT4gdm9pZDtcblxuICAnZ2FtZTptaXNzaW9uTG9hZGVkJzogKG1pc3Npb246IE1pc3Npb25EYXRhLCBpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICAnZ2FtZTpwaGFzZUNoYW5nZWQnOiAocGhhc2U6IE1pc3Npb25QaGFzZSkgPT4gdm9pZDtcbiAgJ2dhbWU6c2NvcmVDaGFuZ2VkJzogKHNjb3JlOiBudW1iZXIsIGhpZ2hTY29yZTogbnVtYmVyKSA9PiB2b2lkO1xuICAnZ2FtZTpwbG90VGVsZW1ldHJ5JzogKG1hdGNoUGN0OiBudW1iZXIsIHNwZWVkS21TOiBudW1iZXIsIGU6IG51bWJlciwgcTogbnVtYmVyKSA9PiB2b2lkO1xuICAnZ2FtZTppbnRlcmNlcHRUZWxlbWV0cnknOiAoZGF0YToge1xuICAgIHNoaWVsZHM6IG51bWJlcjtcbiAgICBtYXhTaGllbGRzOiBudW1iZXI7XG4gICAgZGlzdEFVOiBudW1iZXI7XG4gICAgZXNjYXBlU2VjOiBudW1iZXI7XG4gICAgbG9ja1BjdDogbnVtYmVyO1xuICAgIGJvb3N0UGN0OiBudW1iZXI7XG4gIH0pID0+IHZvaWQ7XG4gICdnYW1lOm1pc3Npb25SZXN1bHQnOiAoZGF0YToge1xuICAgIHN1Y2Nlc3M6IGJvb2xlYW47XG4gICAgc2NvcmVHYWluZWQ6IG51bWJlcjtcbiAgICBuZXdseVVubG9ja2VkTG9nczogc3RyaW5nW107XG4gICAgbmV3bHlVbmxvY2tlZFBhaW50czogUGFpbnRUaGVtZUlkW107XG4gICAgcmVhc29uOiBzdHJpbmc7XG4gIH0pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjb25zdCBnYW1lRXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxHYW1lRXZlbnRzPigpO1xuIiwgImV4cG9ydCBpbnRlcmZhY2UgT3JiaXRQb2ludCB7XG4gIHhBVTogbnVtYmVyO1xuICB5QVU6IG51bWJlcjtcbiAgckFVOiBudW1iZXI7XG4gIHRoZXRhOiBudW1iZXI7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgaGVsaW9jZW50cmljIHJhZGl1cyByKHRoZXRhKSBpbiBBVSBmb3IgYSBjb25pYyBzZWN0aW9uIHdpdGggU3VuIGF0IGZvY3VzICgwLDApLlxuICogcih0aGV0YSkgPSBxICogKDEgKyBlKSAvICgxICsgZSAqIGNvcyh0aGV0YSAtIG9tZWdhKSlcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbmljUmFkaXVzQVUoZTogbnVtYmVyLCBxQVU6IG51bWJlciwgdGhldGE6IG51bWJlciwgb21lZ2E6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGRlbm9tID0gMSArIGUgKiBNYXRoLmNvcyh0aGV0YSAtIG9tZWdhKTtcbiAgaWYgKGRlbm9tIDw9IDAuMDQpIHJldHVybiA5OTtcbiAgcmV0dXJuIChxQVUgKiAoMSArIGUpKSAvIGRlbm9tO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIG1heGltdW0gdmFsaWQgdHJ1ZSBhbm9tYWx5IG9mZnNldCB8bnV8IGZvciBhIGNvbmljIHNvIGh5cGVyYm9sYXNcbiAqIHN0YXkgY2xlYW5seSBpbnNpZGUgbWF4UmFkaXVzQVUgd2l0aG91dCB3cmFwcGluZyBwYXN0IHRoZWlyIGFzeW1wdG90ZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1heFRydWVBbm9tYWx5KGU6IG51bWJlciwgcUFVOiBudW1iZXIsIG1heFJhZGl1c0FVID0gNC42KTogbnVtYmVyIHtcbiAgaWYgKGUgPCAwLjk5OSkgcmV0dXJuIE1hdGguUEk7XG4gIGNvbnN0IGFzeW1wdG90ZSA9IE1hdGguYWNvcygtMSAvIGUpIC0gMC4wNDtcbiAgLy8gQWxzbyBzb2x2ZSByKG51KSA9IG1heFJhZGl1c0FVID0+IGNvcyhudSkgPSAocSooMStlKS9tYXhSIC0gMSkvZVxuICBjb25zdCBjb3NOdSA9IChxQVUgKiAoMSArIGUpIC8gbWF4UmFkaXVzQVUgLSAxKSAvIGU7XG4gIGlmIChjb3NOdSA+PSAtMSAmJiBjb3NOdSA8PSAxKSB7XG4gICAgcmV0dXJuIE1hdGgubWluKGFzeW1wdG90ZSwgTWF0aC5hY29zKGNvc051KSk7XG4gIH1cbiAgcmV0dXJuIGFzeW1wdG90ZTtcbn1cblxuLyoqXG4gKiBTYW1wbGVzIHBvaW50cyBhbG9uZyBhIGNvbmljIHNlY3Rpb24gaW4gQVUgY29vcmRpbmF0ZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVPcmJpdFBvaW50cyhcbiAgZTogbnVtYmVyLFxuICBxQVU6IG51bWJlcixcbiAgb21lZ2E6IG51bWJlcixcbiAgbWF4UmFkaXVzQVUgPSA0LjUsXG4gIHN0ZXBzID0gOTZcbik6IE9yYml0UG9pbnRbXSB7XG4gIGNvbnN0IG51TWF4ID0gbWF4VHJ1ZUFub21hbHkoZSwgcUFVLCBtYXhSYWRpdXNBVSk7XG4gIGNvbnN0IHB0czogT3JiaXRQb2ludFtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgIGNvbnN0IG51ID0gLW51TWF4ICsgdCAqICgyICogbnVNYXgpO1xuICAgIGNvbnN0IHRoZXRhID0gb21lZ2EgKyBudTtcbiAgICBjb25zdCByQVUgPSBjb25pY1JhZGl1c0FVKGUsIHFBVSwgdGhldGEsIG9tZWdhKTtcbiAgICBpZiAockFVID4gbWF4UmFkaXVzQVUgKiAxLjE1KSBjb250aW51ZTtcbiAgICBwdHMucHVzaCh7XG4gICAgICB4QVU6IHJBVSAqIE1hdGguY29zKHRoZXRhKSxcbiAgICAgIHlBVTogckFVICogTWF0aC5zaW4odGhldGEpLFxuICAgICAgckFVLFxuICAgICAgdGhldGEsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHB0cztcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBwb2ludCBhbmQgdGFuZ2VudCBkaXJlY3Rpb24gb24gdGhlIG9yYml0IGF0IG5vcm1hbGl6ZWQgcHJvZ3Jlc3MgdSBpbiBbLTEsIDFdLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVPcmJpdEF0KFxuICBlOiBudW1iZXIsXG4gIHFBVTogbnVtYmVyLFxuICBvbWVnYTogbnVtYmVyLFxuICB1OiBudW1iZXIsXG4gIGRpcmVjdGlvbjogMSB8IC0xLFxuICBtYXhSYWRpdXNBVSA9IDQuM1xuKTogeyB4QVU6IG51bWJlcjsgeUFVOiBudW1iZXI7IHJBVTogbnVtYmVyOyB2eERpcjogbnVtYmVyOyB2eURpcjogbnVtYmVyOyBzcGVlZEttUzogbnVtYmVyIH0ge1xuICBjb25zdCBudU1heCA9IG1heFRydWVBbm9tYWx5KGUsIHFBVSwgbWF4UmFkaXVzQVUpO1xuICBjb25zdCBudSA9IHUgKiBudU1heCAqIGRpcmVjdGlvbjtcbiAgY29uc3QgdGhldGEgPSBvbWVnYSArIG51O1xuICBjb25zdCByQVUgPSBNYXRoLm1pbihtYXhSYWRpdXNBVSAqIDEuMSwgY29uaWNSYWRpdXNBVShlLCBxQVUsIHRoZXRhLCBvbWVnYSkpO1xuICBjb25zdCB4QVUgPSByQVUgKiBNYXRoLmNvcyh0aGV0YSk7XG4gIGNvbnN0IHlBVSA9IHJBVSAqIE1hdGguc2luKHRoZXRhKTtcblxuICAvLyBGaW5pdGUgZGlmZmVyZW5jZSBmb3IgdGFuZ2VudCBkaXJlY3Rpb25cbiAgY29uc3QgZXBzID0gMC4wMTUgKiBkaXJlY3Rpb247XG4gIGNvbnN0IHRoZXRhMiA9IG9tZWdhICsgbnUgKyBlcHM7XG4gIGNvbnN0IHIyID0gTWF0aC5taW4obWF4UmFkaXVzQVUgKiAxLjEsIGNvbmljUmFkaXVzQVUoZSwgcUFVLCB0aGV0YTIsIG9tZWdhKSk7XG4gIGNvbnN0IGR4ID0gcjIgKiBNYXRoLmNvcyh0aGV0YTIpIC0geEFVO1xuICBjb25zdCBkeSA9IHIyICogTWF0aC5zaW4odGhldGEyKSAtIHlBVTtcbiAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG5cbiAgLy8gVmlzLXZpdmEgZXF1YXRpb24gaW4ga20vcyAoRWFydGggY2lyY3VsYXIgb3JiaXRhbCBzcGVlZCB+IDI5Ljc4IGttL3MgYXQgMSBBVSlcbiAgLy8gdl4yID0gbXUgKiAoMi9yIC0gKDEgLSBlKSAvIHEpXG4gIGNvbnN0IHRlcm0gPSBNYXRoLm1heCgwLjA1LCAyIC8gTWF0aC5tYXgoMC4xNSwgckFVKSAtICgxIC0gZSkgLyBNYXRoLm1heCgwLjE1LCBxQVUpKTtcbiAgY29uc3Qgc3BlZWRLbVMgPSAyOS43OCAqIE1hdGguc3FydCh0ZXJtKTtcblxuICByZXR1cm4ge1xuICAgIHhBVSxcbiAgICB5QVUsXG4gICAgckFVLFxuICAgIHZ4RGlyOiBkeCAvIGxlbixcbiAgICB2eURpcjogZHkgLyBsZW4sXG4gICAgc3BlZWRLbVMsXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgaG93IHdlbGwgdGhlIHBsYXllcidzIGZpdHRlZCAoZSwgcSkgbWF0Y2hlcyB0aGUgdGFyZ2V0J3MgKGUsIHEpXG4gKiBvbiBhIDAuLjEwMCBzY2FsZSwgcmV3YXJkaW5nIGNsb3NlIGFsaWdubWVudCBpbiBib3RoIHNoYXBlIGFuZCBwZXJpaGVsaW9uLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUZpdE1hdGNoUGVyY2VudChcbiAgcGxheWVyRTogbnVtYmVyLFxuICBwbGF5ZXJROiBudW1iZXIsXG4gIHRhcmdldEU6IG51bWJlcixcbiAgdGFyZ2V0UTogbnVtYmVyXG4pOiBudW1iZXIge1xuICBjb25zdCBlRGlmZiA9IE1hdGguYWJzKHBsYXllckUgLSB0YXJnZXRFKTtcbiAgY29uc3QgcURpZmYgPSBNYXRoLmFicyhwbGF5ZXJRIC0gdGFyZ2V0USk7XG4gIC8vIFdlaWdodGVkIG5vcm1hbGl6ZWQgZXJyb3JcbiAgY29uc3QgZXJyID0gKGVEaWZmIC8gMC41NSkgKiAwLjYyICsgKHFEaWZmIC8gMC42NSkgKiAwLjM4O1xuICBjb25zdCBzY29yZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoMSAtIGVycikgKiAxMDApKSk7XG4gIHJldHVybiBzY29yZTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gIGJnbVZvbHVtZTogMC4zNCxcbiAgc2Z4Vm9sdW1lOiAwLjY1LFxuICBtdXRlU3RvcmFnZUtleTogJ2ludGVyc3RlbGxhcl9pbnRlcmNlcHRfbXV0ZWQnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZGVlcF9zcGFjZS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdicsXG4gICAgICBzY2FuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuLndhdicsXG4gICAgICBib29zdDogJ2Fzc2V0cy9hdWRpby9zZnhfYm9vc3Qud2F2JyxcbiAgICAgIGhpdDogJ2Fzc2V0cy9hdWRpby9zZnhfaGl0LndhdicsXG4gICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2JyxcbiAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgIH0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICB0cnkge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghYmdtU3RhcnRlZCkge1xuICAgICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgYXV0b3BsYXkgcmVzdHJpY3Rpb25zIGJlZm9yZSBnZXN0dXJlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlTZngoXG4gIGtleTogJ2NsaWNrJyB8ICdsb2NrJyB8ICdzY2FuJyB8ICdib29zdCcgfCAnaGl0JyB8ICdjb21wbGV0ZScgfCAnZXJyb3InLFxuICB2b2x1bWUgPSAwLjdcbik6IHZvaWQge1xuICB0cnkge1xuICAgIGF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFBhaW50VGhlbWVJZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFBBSU5UX1RIRU1FUyB9IGZyb20gJy4vZGF0YSc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2ludGVyc3RlbGxhcl9pbnRlcmNlcHRfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIG1pc3Npb25zQ29tcGxldGVkOiAwLFxuICB1bmxvY2tlZExvZ3M6IFtdLFxuICB1bmxvY2tlZFBhaW50czogWydjeWFuJ10sXG4gIGFjdGl2ZVBhaW50OiAnY3lhbicsXG4gIHNlZW5FeHBsYWluZXJzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbn07XG5cbmxldCBjdXJyZW50U2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGNvbnN0IHZhbGlkUGFpbnRzID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRQYWludHMpXG4gICAgICA/IHJhdy51bmxvY2tlZFBhaW50cy5maWx0ZXIoKHApOiBwIGlzIFBhaW50VGhlbWVJZCA9PiBwIGluIFBBSU5UX1RIRU1FUylcbiAgICAgIDogWydjeWFuJyBhcyBQYWludFRoZW1lSWRdO1xuICAgIGlmICghdmFsaWRQYWludHMuaW5jbHVkZXMoJ2N5YW4nKSkgdmFsaWRQYWludHMudW5zaGlmdCgnY3lhbicpO1xuXG4gICAgY29uc3QgYWN0aXZlUGFpbnQ6IFBhaW50VGhlbWVJZCA9XG4gICAgICByYXcuYWN0aXZlUGFpbnQgJiYgcmF3LmFjdGl2ZVBhaW50IGluIFBBSU5UX1RIRU1FUyAmJiB2YWxpZFBhaW50cy5pbmNsdWRlcyhyYXcuYWN0aXZlUGFpbnQpXG4gICAgICAgID8gcmF3LmFjdGl2ZVBhaW50XG4gICAgICAgIDogJ2N5YW4nO1xuXG4gICAgY3VycmVudFNhdmUgPSB7XG4gICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgIC4uLnJhdyxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LmhpZ2hTY29yZSEpIDogMCxcbiAgICAgIG1pc3Npb25zQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUocmF3Lm1pc3Npb25zQ29tcGxldGVkKVxuICAgICAgICA/IE1hdGgubWF4KDAsIHJhdy5taXNzaW9uc0NvbXBsZXRlZCEpXG4gICAgICAgIDogMCxcbiAgICAgIHVubG9ja2VkTG9nczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRMb2dzKSA/IFsuLi5uZXcgU2V0KHJhdy51bmxvY2tlZExvZ3MpXSA6IFtdLFxuICAgICAgdW5sb2NrZWRQYWludHM6IFsuLi5uZXcgU2V0KHZhbGlkUGFpbnRzKV0sXG4gICAgICBhY3RpdmVQYWludCxcbiAgICAgIHNlZW5FeHBsYWluZXJzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuRXhwbGFpbmVycykgPyBbLi4ubmV3IFNldChyYXcuc2VlbkV4cGxhaW5lcnMpXSA6IFtdLFxuICAgICAgdHV0b3JpYWxEb25lOiBCb29sZWFuKHJhdy50dXRvcmlhbERvbmUpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIGN1cnJlbnRTYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgcmV0dXJuIGN1cnJlbnRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjdXJyZW50U2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlKHBhdGNoPzogUGFydGlhbDxTYXZlRGF0YT4pOiB2b2lkIHtcbiAgaWYgKHBhdGNoKSB7XG4gICAgY3VycmVudFNhdmUgPSB7IC4uLmN1cnJlbnRTYXZlLCAuLi5wYXRjaCB9O1xuICB9XG4gIHZvaWQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCBjdXJyZW50U2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RhcnRBdXRvU2F2ZSgpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogY3VycmVudFNhdmUgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNUT1JBR0VfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQge1xuICBDT05DRVBUX0VYUExBSU5FUlMsXG4gIEVOQ1lDTE9QRURJQV9FTlRSSUVTLFxuICBQQUlOVF9USEVNRVMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4vZXZlbnRzJztcbmltcG9ydCB7IGluaXRBdWRpbywgaXNNdXRlZCwgcGxheVNmeCwgdG9nZ2xlTXV0ZSwgdW5sb2NrQW5kU3RhcnRCZ20gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgRXhwbGFpbmVyQ2FyZCwgTWlzc2lvbkRhdGEsIE1pc3Npb25QaGFzZSwgT3JiaXRDbGFzcywgUGFpbnRUaGVtZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGN1cnJlbnRNaXNzaW9uOiBNaXNzaW9uRGF0YSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkQ2xhc3M6IE9yYml0Q2xhc3MgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50TWF0Y2hQY3QgPSAwO1xuICBwcml2YXRlIGV4cGxhaW5lclF1ZXVlOiBFeHBsYWluZXJDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBpc1R1dG9yaWFsTW9kZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsSW5kZXggPSAwO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHNjcmVlblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmVlbi10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBwYW5lbFBsb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcGxvdCcpITtcbiAgcHJpdmF0ZSBwYW5lbFNjYW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtc2NhbicpITtcbiAgcHJpdmF0ZSBwYW5lbEludGVyY2VwdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1pbnRlcmNlcHQnKSE7XG5cbiAgcHJpdmF0ZSBodWRNaXNzaW9uQ29kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1jb2RlJykhO1xuICBwcml2YXRlIGh1ZE1pc3Npb25OYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkUGhhc2VMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGhhc2UtbGFiZWwnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGJhZGdlTG9ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWRnZS1sb2dzJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG5cbiAgcHJpdmF0ZSBzbGlkZXJFID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1lJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJRID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1xJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxFID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lJykhO1xuICBwcml2YXRlIHZhbFEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXEnKSE7XG4gIHByaXZhdGUgdmFsU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNwZWVkJykhO1xuICBwcml2YXRlIHBsb3RNYXRjaFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbG90LW1hdGNoLXBjdCcpITtcbiAgcHJpdmF0ZSBwbG90TWF0Y2hCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxvdC1tYXRjaC1iYXInKSE7XG4gIHByaXZhdGUgb3JiaXRUeXBlUmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC10eXBlLXJlYWRvdXQnKSE7XG4gIHByaXZhdGUgYnRuQ2xhc3NCb3VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtYm91bmQnKSE7XG4gIHByaXZhdGUgYnRuQ2xhc3NJbnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtaW50ZXJzdGVsbGFyJykhO1xuICBwcml2YXRlIGJ0bkxvY2tPcmJpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jay1vcmJpdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2NhblByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FuLXByb21wdCcpITtcbiAgcHJpdmF0ZSBidG5SdW5TY2FuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydW4tc2NhbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNjYW5SZXN1bHRzV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FuLXJlc3VsdHMtd3JhcCcpITtcbiAgcHJpdmF0ZSBzY2FuQW5vbWFseUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW4tYW5vbWFseS1iYWRnZScpITtcbiAgcHJpdmF0ZSBzcGVjdHJ1bUJhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3RydW0tYmFycycpITtcbiAgcHJpdmF0ZSBoeXBvdGhlc2lzUXVlc3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHlwb3RoZXNpcy1xdWVzdGlvbicpITtcbiAgcHJpdmF0ZSBoeXBvdGhlc2lzQ2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoeXBvdGhlc2lzLWNob2ljZXMnKSE7XG4gIHByaXZhdGUgaHlwb3RoZXNpc0ZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h5cG90aGVzaXMtZmVlZGJhY2snKSE7XG5cbiAgcHJpdmF0ZSBodWRTaGllbGRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGllbGRzJykhO1xuICBwcml2YXRlIGh1ZERpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpc3QnKSE7XG4gIHByaXZhdGUgaHVkRXNjYXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lc2NhcGUnKSE7XG4gIHByaXZhdGUgaHVkTG9ja0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbG9jay1iYXInKSE7XG4gIHByaXZhdGUgYm9vc3RNZXRlckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm9vc3QtbWV0ZXItZmlsbCcpITtcbiAgcHJpdmF0ZSBpbnRlcmNlcHRIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludGVyY2VwdC1oaW50JykhO1xuXG4gIHByaXZhdGUgbW9kYWxFeHBsYWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZXhwbGFpbmVyJykhO1xuICBwcml2YXRlIGV4cGxhaW5lckJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW5lci1iYWRnZScpITtcbiAgcHJpdmF0ZSBleHBsYWluZXJTdGVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW5lci1zdGVwJykhO1xuICBwcml2YXRlIGV4cGxhaW5lclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW5lci10aXRsZScpITtcbiAgcHJpdmF0ZSBleHBsYWluZXJCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW5lci1ib2R5JykhO1xuICBwcml2YXRlIGV4cGxhaW5lckFuYWxvZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbmVyLWFuYWxvZ3knKSE7XG4gIHByaXZhdGUgZXhwbGFpbmVyRm9ybXVsYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHBsYWluZXItZm9ybXVsYScpITtcbiAgcHJpdmF0ZSBidG5FeHBsYWluZXJTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1leHBsYWluZXItc2tpcCcpITtcbiAgcHJpdmF0ZSBidG5FeHBsYWluZXJOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1leHBsYWluZXItbmV4dCcpITtcblxuICBwcml2YXRlIG1vZGFsUmVzdWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJlc3VsdCcpITtcbiAgcHJpdmF0ZSByZXN1bHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgcmVzdWx0UmV3YXJkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtcmV3YXJkcycpITtcbiAgcHJpdmF0ZSBidG5SZXN1bHRQcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtcHJpbWFyeScpITtcbiAgcHJpdmF0ZSBidG5SZXN1bHRTZWNvbmRhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1zZWNvbmRhcnknKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbEVuY3ljbG9wZWRpYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1lbmN5Y2xvcGVkaWEnKSE7XG4gIHByaXZhdGUgZW5jeWNsb3BlZGlhTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmN5Y2xvcGVkaWEtbGlzdCcpITtcbiAgcHJpdmF0ZSBtb2RhbFBhaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXBhaW50JykhO1xuICBwcml2YXRlIHBhaW50R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWludC1ncmlkJykhO1xuXG4gIHByaXZhdGUgbGFzdFJlc3VsdFdhc1N1Y2Nlc3MgPSB0cnVlO1xuXG4gIHB1YmxpYyBtb3VudCgpOiB2b2lkIHtcbiAgICB0aGlzLmFwcGx5Qm9keVRoZW1lKGdldFNhdmUoKS5hY3RpdmVQYWludCk7XG4gICAgdGhpcy51cGRhdGVMb2dzQmFkZ2UoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG5cbiAgICAvLyBBZGFwdCBjb250cm9sIGNvcHkgZm9yIHRvdWNoIHZzIGRlc2t0b3BcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc1RvdWNoKSB7XG4gICAgICB0aGlzLmludGVyY2VwdEhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBhbnl3aGVyZSBvbiB0aGUgcmFkYXIgdG8gc3RlZXIgXHUwMEI3IFRhcCBJT04gQk9PU1QnO1xuICAgIH1cblxuICAgIC8vIFRpdGxlIENUQVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGluaXRBdWRpbygpLnRoZW4oKCkgPT4gdW5sb2NrQW5kU3RhcnRCZ20oKSk7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheVNmeCgnbG9jaycsIDAuNyk7XG4gICAgICB0aGlzLnNjcmVlblRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnN0YXJ0R2FtZScpO1xuICAgICAgdGhpcy5tYXliZVN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBiYXIgdXRpbGl0eSBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmN5Y2xvcGVkaWEnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuRW5jeWNsb3BlZGlhKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmMtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbEVuY3ljbG9wZWRpYS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6c2V0UGF1c2VkJywgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYWludCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5QYWludFBpY2tlcigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGFpbnQtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbFBhaW50LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxTdGF0ZSgpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpzZXRQYXVzZWQnLCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSAxIFNsaWRlcnMgJiBDbGFzc2lmaWNhdGlvblxuICAgIGNvbnN0IG9uU2xpZGVyQ2hhbmdlID0gKCkgPT4ge1xuICAgICAgY29uc3QgZSA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJFLnZhbHVlKTtcbiAgICAgIGNvbnN0IHEgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyUS52YWx1ZSk7XG4gICAgICB0aGlzLnJlbmRlclBsb3RWYWx1ZXMoZSwgcSk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnBsb3RDaGFuZ2VkJywgZSwgcSk7XG4gICAgfTtcbiAgICB0aGlzLnNsaWRlckUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNsaWRlckNoYW5nZSk7XG4gICAgdGhpcy5zbGlkZXJRLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgb25TbGlkZXJDaGFuZ2UpO1xuXG4gICAgdGhpcy5idG5DbGFzc0JvdW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9ICdib3VuZCc7XG4gICAgICB0aGlzLmJ0bkNsYXNzQm91bmQuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIHRoaXMuYnRuQ2xhc3NJbnRlci5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpO1xuICAgICAgdGhpcy51cGRhdGVMb2NrQnV0dG9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5DbGFzc0ludGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9ICdpbnRlcnN0ZWxsYXInO1xuICAgICAgdGhpcy5idG5DbGFzc0ludGVyLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICB0aGlzLmJ0bkNsYXNzQm91bmQuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICAgIHRoaXMudXBkYXRlTG9ja0J1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Mb2NrT3JiaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRDbGFzcykgcmV0dXJuO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpsb2NrT3JiaXQnLCB0aGlzLnNlbGVjdGVkQ2xhc3MpO1xuICAgIH0pO1xuXG4gICAgLy8gUGhhc2UgMiBTY2FuIEJ1dHRvblxuICAgIHRoaXMuYnRuUnVuU2Nhbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6cnVuU2NhbicpO1xuICAgICAgdGhpcy5idG5SdW5TY2FuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuUnVuU2Nhbi5jbGFzc0xpc3QucmVtb3ZlKCdwdWxzZS1idG4nKTtcbiAgICAgIHRoaXMuYnRuUnVuU2Nhbi50ZXh0Q29udGVudCA9ICdTQ0FOIENPTVBMRVRFJztcbiAgICAgIHRoaXMucmV2ZWFsU3BlY3RyYWxEYXRhKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSAzIElvbiBCb29zdCBCdXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWlvbi1ib29zdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6dHJpZ2dlckJvb3N0Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBFeHBsYWluZXIgTW9kYWwgQnV0dG9uc1xuICAgIHRoaXMuYnRuRXhwbGFpbmVyTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFkdmFuY2VFeHBsYWluZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkV4cGxhaW5lclNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5pc1R1dG9yaWFsTW9kZSA9IGZhbHNlO1xuICAgICAgcGVyc2lzdFNhdmUoeyB0dXRvcmlhbERvbmU6IHRydWUgfSk7XG4gICAgICB0aGlzLmV4cGxhaW5lclF1ZXVlID0gW107XG4gICAgICB0aGlzLmNsb3NlRXhwbGFpbmVyKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXN1bHQgTW9kYWwgQnV0dG9uc1xuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm1vZGFsUmVzdWx0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMubGFzdFJlc3VsdFdhc1N1Y2Nlc3MpIHtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpuZXh0TWlzc2lvbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpyZXRyeUludGVyY2VwdCcpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzdWx0U2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9wZW5FbmN5Y2xvcGVkaWEoKTtcbiAgICB9KTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBQaGFzZXIgR2FtZSBFdmVudHNcbiAgICBnYW1lRXZlbnRzLm9uKCdnYW1lOm1pc3Npb25Mb2FkZWQnLCAobWlzc2lvbiwgaW5kZXgpID0+IHtcbiAgICAgIHRoaXMuY3VycmVudE1pc3Npb24gPSBtaXNzaW9uO1xuICAgICAgdGhpcy5odWRNaXNzaW9uQ29kZS50ZXh0Q29udGVudCA9IG1pc3Npb24uY29kZTtcbiAgICAgIHRoaXMuaHVkTWlzc2lvbk5hbWUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLm5hbWV9ICgke21pc3Npb24ueWVhcn0pYDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9IG51bGw7XG4gICAgICB0aGlzLmJ0bkNsYXNzQm91bmQuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICAgIHRoaXMuYnRuQ2xhc3NJbnRlci5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpO1xuXG4gICAgICBpZiAoaW5kZXggPT09IDEpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdEV4cGxhaW5lcignYm9yaXNvdl9pbnRybycpO1xuICAgICAgfSBlbHNlIGlmIChpbmRleCA9PT0gMikge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0RXhwbGFpbmVyKCdib3VuZF9jb250cmFzdCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbignZ2FtZTpwaGFzZUNoYW5nZWQnLCAocGhhc2UpID0+IHRoaXMuaGFuZGxlUGhhc2VDaGFuZ2VkKHBoYXNlKSk7XG4gICAgZ2FtZUV2ZW50cy5vbignZ2FtZTpzY29yZUNoYW5nZWQnLCAoc2NvcmUpID0+IHtcbiAgICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIH0pO1xuICAgIGdhbWVFdmVudHMub24oJ2dhbWU6cGxvdFRlbGVtZXRyeScsIChtYXRjaFBjdCwgc3BlZWRLbVMsIGUsIHEpID0+IHtcbiAgICAgIHRoaXMuY3VycmVudE1hdGNoUGN0ID0gbWF0Y2hQY3Q7XG4gICAgICB0aGlzLnNsaWRlckUudmFsdWUgPSBlLnRvRml4ZWQoMik7XG4gICAgICB0aGlzLnNsaWRlclEudmFsdWUgPSBxLnRvRml4ZWQoMik7XG4gICAgICB0aGlzLnJlbmRlclBsb3RWYWx1ZXMoZSwgcSk7XG4gICAgICB0aGlzLnBsb3RNYXRjaFBjdC50ZXh0Q29udGVudCA9IGAke21hdGNoUGN0fSVgO1xuICAgICAgdGhpcy5wbG90TWF0Y2hCYXIuc3R5bGUud2lkdGggPSBgJHttYXRjaFBjdH0lYDtcbiAgICAgIHRoaXMudmFsU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzcGVlZEttUy50b0ZpeGVkKDEpfSBrbS9zYDtcbiAgICAgIHRoaXMudXBkYXRlTG9ja0J1dHRvbigpO1xuICAgIH0pO1xuICAgIGdhbWVFdmVudHMub24oJ2dhbWU6aW50ZXJjZXB0VGVsZW1ldHJ5JywgKGRhdGEpID0+IHtcbiAgICAgIHRoaXMuaHVkRGlzdC50ZXh0Q29udGVudCA9IGAke2RhdGEuZGlzdEFVLnRvRml4ZWQoMil9IEFVYDtcbiAgICAgIHRoaXMuaHVkRXNjYXBlLnRleHRDb250ZW50ID0gYCR7ZGF0YS5lc2NhcGVTZWN9c2A7XG4gICAgICB0aGlzLmh1ZExvY2tCYXIuc3R5bGUud2lkdGggPSBgJHtkYXRhLmxvY2tQY3R9JWA7XG4gICAgICB0aGlzLmJvb3N0TWV0ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7ZGF0YS5ib29zdFBjdH0lYDtcbiAgICAgIGNvbnN0IHBpcHMgPSB0aGlzLmh1ZFNoaWVsZHMucXVlcnlTZWxlY3RvckFsbCgnLnBpcCcpO1xuICAgICAgcGlwcy5mb3JFYWNoKChwaXAsIGkpID0+IHtcbiAgICAgICAgcGlwLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGkgPCBkYXRhLnNoaWVsZHMpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZ2FtZUV2ZW50cy5vbignZ2FtZTptaXNzaW9uUmVzdWx0JywgKHJlcykgPT4gdGhpcy5zaG93TWlzc2lvblJlc3VsdChyZXMpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxvdFZhbHVlcyhlOiBudW1iZXIsIHE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmFsRS50ZXh0Q29udGVudCA9IGUudG9GaXhlZCgyKTtcbiAgICB0aGlzLnZhbFEudGV4dENvbnRlbnQgPSBgJHtxLnRvRml4ZWQoMil9IEFVYDtcbiAgICBpZiAoZSA8IDEuMCkge1xuICAgICAgdGhpcy5vcmJpdFR5cGVSZWFkb3V0LmlubmVySFRNTCA9XG4gICAgICAgICc8c3BhbiBjbGFzcz1cInJlYWRvdXQtdGFnXCI+ZSAmbHQ7IDEuMDAgXHUwMEI3IEVMTElQVElDQUw8L3NwYW4+PHNwYW4gY2xhc3M9XCJyZWFkb3V0LWRlc2NcIj5Cb3VuZCB0byBvdXIgU3VuXFwncyBncmF2aXR5PC9zcGFuPic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3JiaXRUeXBlUmVhZG91dC5pbm5lckhUTUwgPVxuICAgICAgICAnPHNwYW4gY2xhc3M9XCJyZWFkb3V0LXRhZ1wiIHN0eWxlPVwiY29sb3I6IHZhcigtLWFjY2VudC1zdHJvbmcpXCI+ZSAmZ3Q7IDEuMDAgXHUwMEI3IEhZUEVSQk9MSUM8L3NwYW4+PHNwYW4gY2xhc3M9XCJyZWFkb3V0LWRlc2NcIj5VbmJvdW5kIHZpc2l0b3IgZnJvbSBhbm90aGVyIHN0YXIhPC9zcGFuPic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMb2NrQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5jdXJyZW50TWF0Y2hQY3QgPj0gODQgJiYgdGhpcy5zZWxlY3RlZENsYXNzICE9PSBudWxsO1xuICAgIHRoaXMuYnRuTG9ja09yYml0LmRpc2FibGVkID0gIXJlYWR5O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQaGFzZUNoYW5nZWQocGhhc2U6IE1pc3Npb25QaGFzZSk6IHZvaWQge1xuICAgIHRoaXMucGFuZWxQbG90LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAncGxvdCcpO1xuICAgIHRoaXMucGFuZWxTY2FuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnc2NhbicpO1xuICAgIHRoaXMucGFuZWxJbnRlcmNlcHQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdpbnRlcmNlcHQnKTtcblxuICAgIGNvbnN0IGRvdDEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtZG90LTEnKSE7XG4gICAgY29uc3QgZG90MiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZS1kb3QtMicpITtcbiAgICBjb25zdCBkb3QzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLWRvdC0zJykhO1xuXG4gICAgZG90MS5jbGFzc05hbWUgPSAncGhhc2UtZG90ICcgKyAocGhhc2UgPT09ICdwbG90JyA/ICdhY3RpdmUnIDogJ2RvbmUnKTtcbiAgICBkb3QyLmNsYXNzTmFtZSA9XG4gICAgICAncGhhc2UtZG90ICcgKyAocGhhc2UgPT09ICdzY2FuJyA/ICdhY3RpdmUnIDogcGhhc2UgPT09ICdwbG90JyA/ICcnIDogJ2RvbmUnKTtcbiAgICBkb3QzLmNsYXNzTmFtZSA9XG4gICAgICAncGhhc2UtZG90ICcgK1xuICAgICAgKHBoYXNlID09PSAnaW50ZXJjZXB0JyA/ICdhY3RpdmUnIDogcGhhc2UgPT09ICdjb21wbGV0ZScgPyAnZG9uZScgOiAnJyk7XG5cbiAgICBpZiAocGhhc2UgPT09ICdwbG90Jykge1xuICAgICAgdGhpcy5odWRQaGFzZUxhYmVsLnRleHRDb250ZW50ID0gJ1BMT1QgT1JCSVQnO1xuICAgICAgaWYgKGdldFNhdmUoKS50dXRvcmlhbERvbmUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdEV4cGxhaW5lcigncGxvdF9iYXNpY3MnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnc2NhbicpIHtcbiAgICAgIHRoaXMuaHVkUGhhc2VMYWJlbC50ZXh0Q29udGVudCA9ICdTUEVDVFJBTCBTQ0FOJztcbiAgICAgIHRoaXMuc2V0dXBTY2FuUGFuZWwoKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRFeHBsYWluZXIoJ3NjYW5fb3V0Z2Fzc2luZycpO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdpbnRlcmNlcHQnKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlTGFiZWwudGV4dENvbnRlbnQgPSAnSU5URVJDRVBUJztcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRFeHBsYWluZXIoJ2ludGVyY2VwdF9wcm9iZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBTY2FuUGFuZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRNaXNzaW9uKSByZXR1cm47XG4gICAgdGhpcy5zY2FuUHJvbXB0LnRleHRDb250ZW50ID0gdGhpcy5jdXJyZW50TWlzc2lvbi5zY2FuU3VidGl0bGU7XG4gICAgdGhpcy5idG5SdW5TY2FuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5SdW5TY2FuLnRleHRDb250ZW50ID0gJ1JVTiBTUEVDVFJBTCBTQ0FOJztcbiAgICB0aGlzLmJ0blJ1blNjYW4uY2xhc3NMaXN0LmFkZCgncHVsc2UtYnRuJyk7XG4gICAgdGhpcy5zY2FuUmVzdWx0c1dyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oeXBvdGhlc2lzRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJldmVhbFNwZWN0cmFsRGF0YSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudE1pc3Npb24pIHJldHVybjtcbiAgICB0aGlzLnNjYW5SZXN1bHRzV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjYW5Bbm9tYWx5QmFkZ2UudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRNaXNzaW9uLmFub21hbHlCYWRnZTtcblxuICAgIHRoaXMuc3BlY3RydW1CYXJzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2ggb2YgdGhpcy5jdXJyZW50TWlzc2lvbi5zcGVjdHJ1bSkge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3NwZWMtcm93JztcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPiR7Y2gubGFiZWx9PC9zcGFuPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3BlYy10cmFja1wiPjxkaXYgY2xhc3M9XCJzcGVjLWZpbGxcIiBzdHlsZT1cIndpZHRoOiAwJTsgYmFja2dyb3VuZDogJHtjaC5jb2xvcn07XCI+PC9kaXY+PC9kaXY+XG4gICAgICAgIDxzdHJvbmcgY2xhc3M9XCJtb25vXCI+JHtjaC5wZXJjZW50fSU8L3N0cm9uZz5cbiAgICAgIGA7XG4gICAgICB0aGlzLnNwZWN0cnVtQmFycy5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgICAgY29uc3QgZmlsbCA9IHJvdy5xdWVyeVNlbGVjdG9yKCcuc3BlYy1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICAgIGlmIChmaWxsKSBmaWxsLnN0eWxlLndpZHRoID0gYCR7Y2gucGVyY2VudH0lYDtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaHlwb3RoZXNpc1F1ZXN0aW9uLnRleHRDb250ZW50ID0gdGhpcy5jdXJyZW50TWlzc2lvbi5oeXBvdGhlc2lzUXVlc3Rpb247XG4gICAgdGhpcy5oeXBvdGhlc2lzQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmh5cG90aGVzaXNGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGZvciAoY29uc3QgaHlwIG9mIHRoaXMuY3VycmVudE1pc3Npb24uaHlwb3RoZXNlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdoeXBvLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtoeXAudGl0bGV9PC9zdHJvbmc+PGJyLz48c3BhbiBzdHlsZT1cImNvbG9yOnZhcigtLXRleHQtbXV0ZWQpO2ZvbnQtc2l6ZToxMnB4O1wiPiR7aHlwLmRldGFpbH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5oeXBvdGhlc2lzRmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuaHlwb3RoZXNpc0ZlZWRiYWNrLnRleHRDb250ZW50ID0gaHlwLmZlZWRiYWNrO1xuICAgICAgICBpZiAoaHlwLmlzQ29ycmVjdCkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICAgICAgY29uc3QgYWxsQnRucyA9IHRoaXMuaHlwb3RoZXNpc0Nob2ljZXMucXVlcnlTZWxlY3RvckFsbCgnYnV0dG9uJyk7XG4gICAgICAgICAgYWxsQnRucy5mb3JFYWNoKChiKSA9PiAoYi5kaXNhYmxlZCA9IHRydWUpKTtcbiAgICAgICAgICBjb25zdCBib251cyA9IGh5cC5pc1BhcnRpYWwgPyA2NSA6IDkwO1xuICAgICAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpoeXBvdGhlc2lzUGFzc2VkJywgYm9udXMpO1xuICAgICAgICAgIH0sIDExMDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgIHRoaXMuaHlwb3RoZXNpc0ZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2Vycm9yJyk7XG4gICAgICAgICAgcGxheVNmeCgnZXJyb3InLCAwLjY1KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmh5cG90aGVzaXNDaG9pY2VzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtYXliZVN0YXJ0VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKGdldFNhdmUoKS50dXRvcmlhbERvbmUpIHJldHVybjtcbiAgICB0aGlzLmlzVHV0b3JpYWxNb2RlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgIHRoaXMuc2hvd0V4cGxhaW5lckNhcmQoVFVUT1JJQUxfU1RFUFNbMF0sIHRydWUsICcxIC8gMycpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdEV4cGxhaW5lcihpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBpZiAoc2F2ZS5zZWVuRXhwbGFpbmVycy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9FWFBMQUlORVJTW2lkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcblxuICAgIHNhdmUuc2VlbkV4cGxhaW5lcnMucHVzaChpZCk7XG4gICAgcGVyc2lzdFNhdmUoeyBzZWVuRXhwbGFpbmVyczogc2F2ZS5zZWVuRXhwbGFpbmVycyB9KTtcblxuICAgIGlmICghdGhpcy5tb2RhbEV4cGxhaW5lci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmV4cGxhaW5lclF1ZXVlLnB1c2goY2FyZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd0V4cGxhaW5lckNhcmQoY2FyZCwgZmFsc2UsICcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dFeHBsYWluZXJDYXJkKGNhcmQ6IEV4cGxhaW5lckNhcmQsIGlzVHV0b3JpYWw6IGJvb2xlYW4sIHN0ZXBMYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpzZXRQYXVzZWQnLCB0cnVlKTtcbiAgICB0aGlzLmV4cGxhaW5lckJhZGdlLnRleHRDb250ZW50ID0gY2FyZC5iYWRnZTtcbiAgICB0aGlzLmV4cGxhaW5lclN0ZXAudGV4dENvbnRlbnQgPSBzdGVwTGFiZWw7XG4gICAgdGhpcy5leHBsYWluZXJUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5leHBsYWluZXJCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMuZXhwbGFpbmVyQW5hbG9neS50ZXh0Q29udGVudCA9IGNhcmQuYW5hbG9neTtcbiAgICBpZiAoY2FyZC5mb3JtdWxhKSB7XG4gICAgICB0aGlzLmV4cGxhaW5lckZvcm11bGEudGV4dENvbnRlbnQgPSBjYXJkLmZvcm11bGE7XG4gICAgICB0aGlzLmV4cGxhaW5lckZvcm11bGEuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXhwbGFpbmVyRm9ybXVsYS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgdGhpcy5idG5FeHBsYWluZXJTa2lwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1R1dG9yaWFsKTtcbiAgICB0aGlzLmJ0bkV4cGxhaW5lck5leHQudGV4dENvbnRlbnQgPVxuICAgICAgaXNUdXRvcmlhbCAmJiB0aGlzLnR1dG9yaWFsSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ05FWFQgU1RFUCcgOiAnR09UIElUJztcbiAgICB0aGlzLm1vZGFsRXhwbGFpbmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUV4cGxhaW5lcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1R1dG9yaWFsTW9kZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4Kys7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2hvd0V4cGxhaW5lckNhcmQoXG4gICAgICAgICAgVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbEluZGV4XSxcbiAgICAgICAgICB0cnVlLFxuICAgICAgICAgIGAke3RoaXMudHV0b3JpYWxJbmRleCArIDF9IC8gJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmlzVHV0b3JpYWxNb2RlID0gZmFsc2U7XG4gICAgICBwZXJzaXN0U2F2ZSh7IHR1dG9yaWFsRG9uZTogdHJ1ZSB9KTtcbiAgICAgIHRoaXMuY2xvc2VFeHBsYWluZXIoKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRFeHBsYWluZXIoJ3Bsb3RfYmFzaWNzJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZXhwbGFpbmVyUXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZXhwbGFpbmVyUXVldWUuc2hpZnQoKSE7XG4gICAgICB0aGlzLnNob3dFeHBsYWluZXJDYXJkKG5leHQsIGZhbHNlLCAnJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jbG9zZUV4cGxhaW5lcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUV4cGxhaW5lcigpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsRXhwbGFpbmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnNldFBhdXNlZCcsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01pc3Npb25SZXN1bHQocmVzOiB7XG4gICAgc3VjY2VzczogYm9vbGVhbjtcbiAgICBzY29yZUdhaW5lZDogbnVtYmVyO1xuICAgIG5ld2x5VW5sb2NrZWRMb2dzOiBzdHJpbmdbXTtcbiAgICBuZXdseVVubG9ja2VkUGFpbnRzOiBQYWludFRoZW1lSWRbXTtcbiAgICByZWFzb246IHN0cmluZztcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubGFzdFJlc3VsdFdhc1N1Y2Nlc3MgPSByZXMuc3VjY2VzcztcbiAgICB0aGlzLnJlc3VsdEJhZGdlLnRleHRDb250ZW50ID0gcmVzLnN1Y2Nlc3MgPyAnSU5URVJDRVBUIENPTVBMRVRFJyA6ICdJTlRFUkNFUFQgV0lORE9XIE1JU1NFRCc7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IHJlcy5zdWNjZXNzXG4gICAgICA/IGAke3RoaXMuY3VycmVudE1pc3Npb24/Lm5hbWUgfHwgJ1Zpc2l0b3InfSBMb2dnZWQhYFxuICAgICAgOiAnUHJvYmUgUmVjYWxsIEluaXRpYXRlZCc7XG4gICAgdGhpcy5yZXN1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gcmVzLnJlYXNvbjtcblxuICAgIHRoaXMucmVzdWx0UmV3YXJkcy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAocmVzLnN1Y2Nlc3MpIHtcbiAgICAgIGNvbnN0IHB0c0NoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHB0c0NoaXAuY2xhc3NOYW1lID0gJ3Jld2FyZC1jaGlwJztcbiAgICAgIHB0c0NoaXAudGV4dENvbnRlbnQgPSBgKyR7cmVzLnNjb3JlR2FpbmVkfSBUZWxlbWV0cnkgUG9pbnRzIEVhcm5lZGA7XG4gICAgICB0aGlzLnJlc3VsdFJld2FyZHMuYXBwZW5kQ2hpbGQocHRzQ2hpcCk7XG5cbiAgICAgIGlmIChyZXMubmV3bHlVbmxvY2tlZExvZ3MubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBsb2dDaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGxvZ0NoaXAuY2xhc3NOYW1lID0gJ3Jld2FyZC1jaGlwJztcbiAgICAgICAgbG9nQ2hpcC50ZXh0Q29udGVudCA9IGBVbmxvY2tlZCAke3Jlcy5uZXdseVVubG9ja2VkTG9ncy5sZW5ndGh9IFBsYW5ldGFyeSBFbmN5Y2xvcGVkaWEgTG9nKHMpIWA7XG4gICAgICAgIHRoaXMucmVzdWx0UmV3YXJkcy5hcHBlbmRDaGlsZChsb2dDaGlwKTtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBwYWludElkIG9mIHJlcy5uZXdseVVubG9ja2VkUGFpbnRzKSB7XG4gICAgICAgIGNvbnN0IHBhaW50Q2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBwYWludENoaXAuY2xhc3NOYW1lID0gJ3Jld2FyZC1jaGlwJztcbiAgICAgICAgcGFpbnRDaGlwLnRleHRDb250ZW50ID0gYE5ldyBTZW5zb3IgUGFpbnQgSm9iIFVubG9ja2VkOiAke1BBSU5UX1RIRU1FU1twYWludElkXS5uYW1lfSFgO1xuICAgICAgICB0aGlzLnJlc3VsdFJld2FyZHMuYXBwZW5kQ2hpbGQocGFpbnRDaGlwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkudGV4dENvbnRlbnQgPSByZXMuc3VjY2VzcyA/ICdORVhUIE1JU1NJT04nIDogJ1JFVFJZIElOVEVSQ0VQVCc7XG4gICAgdGhpcy5idG5SZXN1bHRTZWNvbmRhcnkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXJlcy5zdWNjZXNzKTtcbiAgICB0aGlzLnVwZGF0ZUxvZ3NCYWRnZSgpO1xuICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuRW5jeWNsb3BlZGlhKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMuZW1pdCgndWk6c2V0UGF1c2VkJywgdHJ1ZSk7XG4gICAgY29uc3QgdW5sb2NrZWQgPSBnZXRTYXZlKCkudW5sb2NrZWRMb2dzO1xuICAgIHRoaXMuZW5jeWNsb3BlZGlhTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgZW50cnkgb2YgRU5DWUNMT1BFRElBX0VOVFJJRVMpIHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSB1bmxvY2tlZC5pbmNsdWRlcyhlbnRyeS5pZCk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBlbmMtaXRlbSAke2lzVW5sb2NrZWQgPyAndW5sb2NrZWQnIDogJ2xvY2tlZCd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gaXNVbmxvY2tlZFxuICAgICAgICA/IGBcbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImVuYy1jYXRcIj4ke2VudHJ5LmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgICA8c3Ryb25nIGNsYXNzPVwiZW5jLW5hbWVcIj4ke2VudHJ5LnRpdGxlfTwvc3Ryb25nPlxuICAgICAgICAgIDxwIGNsYXNzPVwiZW5jLWRlc2NcIj4ke2VudHJ5LnN1bW1hcnl9PC9wPlxuICAgICAgICAgIDxwIGNsYXNzPVwiZW5jLWRlc2NcIiBzdHlsZT1cImNvbG9yOiNmZGU2OGE7XCI+PHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7ZW50cnkucmVhbFdvcmxkfTwvcD5cbiAgICAgICAgYFxuICAgICAgICA6IGBcbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImVuYy1jYXRcIj5MT0NLRUQgTE9HPC9zcGFuPlxuICAgICAgICAgIDxzdHJvbmcgY2xhc3M9XCJlbmMtbmFtZVwiPiR7ZW50cnkudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPHAgY2xhc3M9XCJlbmMtZGVzY1wiPkNvbXBsZXRlIGludGVyY2VwdCBtaXNzaW9ucyB0byB1bmxvY2sgdGhpcyBwbGFuZXRhcnkgZW5jeWNsb3BlZGlhIGVudHJ5LjwvcD5cbiAgICAgICAgYDtcbiAgICAgIHRoaXMuZW5jeWNsb3BlZGlhTGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsRW5jeWNsb3BlZGlhLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblBhaW50UGlja2VyKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMuZW1pdCgndWk6c2V0UGF1c2VkJywgdHJ1ZSk7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICB0aGlzLnBhaW50R3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgdGhlbWUgb2YgT2JqZWN0LnZhbHVlcyhQQUlOVF9USEVNRVMpKSB7XG4gICAgICBjb25zdCBpc1VubG9ja2VkID0gc2F2ZS51bmxvY2tlZFBhaW50cy5pbmNsdWRlcyh0aGVtZS5pZCk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IHNhdmUuYWN0aXZlUGFpbnQgPT09IHRoZW1lLmlkO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBwYWludC1vcHRpb24gJHtpc0FjdGl2ZSA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICFpc1VubG9ja2VkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInBhaW50LXN3YXRjaC1yb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhaW50LXN3YXRjaFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3RoZW1lLnN3YXRjaENvbG9yfTsgYm94LXNoYWRvdzowIDAgOHB4ICR7dGhlbWUuc3dhdGNoQ29sb3J9O1wiPjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhaW50LXN3YXRjaFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3RoZW1lLnN3YXRjaFNlY29uZGFyeX07XCI+PC9zcGFuPlxuICAgICAgICAgIDxzdHJvbmc+JHt0aGVtZS5uYW1lfTwvc3Ryb25nPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjp2YXIoLS10ZXh0LW11dGVkKTtcIj4ke1xuICAgICAgICAgIGlzVW5sb2NrZWRcbiAgICAgICAgICAgID8gaXNBY3RpdmVcbiAgICAgICAgICAgICAgPyAnRXF1aXBwZWQnXG4gICAgICAgICAgICAgIDogdGhlbWUuZGVzY3JpcHRpb25cbiAgICAgICAgICAgIDogYFVubG9jayBhdCAke3RoZW1lLnVubG9ja1Njb3JlfSBwdHNgXG4gICAgICAgIH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBwbGF5U2Z4KCdsb2NrJywgMC42KTtcbiAgICAgICAgdGhpcy5hcHBseUJvZHlUaGVtZSh0aGVtZS5pZCk7XG4gICAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6c2V0UGFpbnQnLCB0aGVtZS5pZCk7XG4gICAgICAgIHRoaXMub3BlblBhaW50UGlja2VyKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucGFpbnRHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbFBhaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFsU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgYW55T3BlbiA9XG4gICAgICAhdGhpcy5tb2RhbEV4cGxhaW5lci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5tb2RhbFJlc3VsdC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5tb2RhbEVuY3ljbG9wZWRpYS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5tb2RhbFBhaW50LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QudG9nZ2xlKCdtb2RhbC1vcGVuJywgYW55T3Blbik7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Qm9keVRoZW1lKHBhaW50SWQ6IFBhaW50VGhlbWVJZCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgndGhlbWUtY3lhbicsICd0aGVtZS1hbWJlcicsICd0aGVtZS12aW9sZXQnLCAndGhlbWUtZW1lcmFsZCcpO1xuICAgIGNvbnN0IHRoZW1lID0gUEFJTlRfVEhFTUVTW3BhaW50SWRdIHx8IFBBSU5UX1RIRU1FUy5jeWFuO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCh0aGVtZS5jc3NDbGFzcyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxvZ3NCYWRnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IGdldFNhdmUoKS51bmxvY2tlZExvZ3MubGVuZ3RoO1xuICAgIHRoaXMuYmFkZ2VMb2dzLnRleHRDb250ZW50ID0gYCR7Y291bnR9LyR7RU5DWUNMT1BFRElBX0VOVFJJRVMubGVuZ3RofWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IGlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMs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LENBQUMsQ0FBQztBQUFBLFlBQzNDLFVBQVUsT0FBTyxXQUFXLGVBQWUsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUN2RDtBQUFBLFVBQ0EsY0FBYyxXQUFXO0FBQUEsVUFDekIsYUFBYSxLQUFLO0FBQUEsVUFDbEIsbUJBQW1CLEtBQUssYUFBYTtBQUFBLFFBQ3ZDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxlQUFlLEVBQUU7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxTQUFTO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxTQUFTO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgImxvYWRlZCIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
