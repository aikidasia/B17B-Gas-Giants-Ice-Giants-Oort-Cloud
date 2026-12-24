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

  // ../tmp/pf-build-phaser-shim-jn9BaS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jn9BaS/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/education.ts
  var EDUCATION_CONCEPTS = {
    laplace_resonance: {
      id: "laplace_resonance",
      category: "Orbital Mechanics",
      title: "1:2:4 Laplace Orbital Resonance",
      summary: "Every time Ganymede orbits Jupiter once, Europa orbits twice, and Io orbits four times. Because they line up in the same spots again and again, Europa and Ganymede give Io rhythmic gravitational tugs\u2014just like pushing a friend on a swing at the exact right moment!",
      realWorldScience: "Without Europa and Ganymede pulling on it, Io\u2019s orbit would become a smooth circle and its volcanoes would eventually freeze solid. The 1:2:4 resonance keeps Io\u2019s orbit slightly oval (eccentric)."
    },
    tidal_flexing: {
      id: "tidal_flexing",
      category: "Planetary Geophysics",
      title: "Tidal Flexing: 100-Meter Rock Tides",
      summary: "Because Io\u2019s orbit is oval, Jupiter\u2019s colossal gravity pulls harder when Io swings closer and relaxes when Io swings farther away. This squeezes and stretches Io like warm clay, bending its solid rock crust up and down by up to 100 meters every 42 hours!",
      realWorldScience: "That constant bending creates enormous friction deep underground\u2014a process called tidal heating\u2014generating ~100 terawatts of power, enough to melt rock into a global magma ocean."
    },
    volcanic_plumes: {
      id: "volcanic_plumes",
      category: "Volcanology",
      title: "400 Sulfur Volcanoes & Umbrella Plumes",
      summary: "Io is the most volcanically active world in our Solar System, with over 400 active volcanoes! Because Io has almost no atmosphere and weak gravity, eruptions blast sulfur gas and frost up to 300 km into space before raining back down in giant umbrella-shaped arcs.",
      realWorldScience: "Sulfur compounds paint Io\u2019s surface in vivid yellows, oranges, reds, and black basaltic lava flows. Volcanoes like Pele, Tvashtar, and Loki Patera are monitored by real planetary scientists."
    },
    plasma_torus: {
      id: "plasma_torus",
      category: "Space Weather",
      title: "Io\u2019s Plasma Torus & Jupiter\u2019s Auroras",
      summary: "Every second, Io\u2019s volcanoes leak about 1 ton of sulfur and oxygen gas into space. Jupiter\u2019s fast-spinning magnetic field strips electrons from this gas, turning it into a glowing donut-shaped ring called the Io Plasma Torus!",
      realWorldScience: "An invisible electric highway (the Io Flux Tube) carries millions of amps of current from the plasma torus straight into Jupiter\u2019s poles, powering permanent, blazing auroras bigger than Earth."
    },
    crustal_fissure: {
      id: "crustal_fissure",
      category: "Hazard Response",
      title: "Crustal Fissure Event",
      summary: "Extreme tidal flexing can crack Io\u2019s rocky crust open, releasing sudden magma vents and seismic shockwaves. Geophysicists deploy pressure-relief telemetry protocols to stabilize monitoring stations.",
      realWorldScience: "Real lava curtains on Io can stretch for tens of kilometers along tectonic fractures, glowing brighter than any volcano on Earth in infrared telescope images."
    },
    radiation_surge: {
      id: "radiation_surge",
      category: "Hardware Protection",
      title: "Jovian Radiation Surge",
      summary: "Jupiter\u2019s magnetic field traps high-energy charged particles around Io\u2019s orbit. During a radiation surge, you must reroute probe power to electromagnetic shields so delicate electronics do not fry!",
      realWorldScience: "NASA\u2019s Galileo and Juno spacecraft had to carry thick titanium radiation vaults just to survive brief flybys near Io\u2019s intense radiation belts."
    },
    signal_reboot: {
      id: "signal_reboot",
      category: "Deep-Space Comms",
      title: "Plasma Torus Signal Reboot",
      summary: "Dense clouds of charged sulfur ions in the plasma torus scramble radio waves. Tune the frequency slider into the clear lock band to re-establish your satellite telemetry link.",
      realWorldScience: "Deep-space engineers use the Deep Space Network (DSN) to track frequency shifts and cut through planetary plasma interference over 600 million km away."
    },
    resonance_shift: {
      id: "resonance_shift",
      category: "Orbital Dynamics",
      title: "Resonance Shift Perturbation",
      summary: "A strong three-moon conjunction has nudged Io\u2019s orbital parameters out of calibration! Re-tune your Eccentricity and Resonance Pull sliders back into the highlighted green target band.",
      realWorldScience: "Over millions of years, Io, Europa, and Ganymede exchange tiny amounts of orbital energy, causing Io\u2019s tidal heating to wax and wane in rhythmic cycles."
    },
    plume_surge: {
      id: "plume_surge",
      category: "Emergency Operations",
      title: "Mega-Plume Surge (>300 km)",
      summary: "A giant caldera eruption has doubled plume height, hurling volcanic debris high into orbital lanes! Trigger an immediate Plume Evacuation Alert to move survey drones out of the blast umbrella.",
      realWorldScience: "In 2007, the New Horizons spacecraft photographed a 330-kilometer-tall umbrella plume erupting from Io\u2019s Tvashtar volcano\u2014more than 35 times taller than Mount Everest!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      stepLabel: "Step 1 of 4 \u2022 Mission Briefing",
      title: "Welcome to the Io Observatory!",
      instruction: "You are a tidal-volcanism geophysicist monitoring Jupiter\u2019s moon Io. Watch Io, Europa, and Ganymede orbit in a 1:2:4 Laplace resonance\u2014notice the golden gravity beams whenever they align!",
      hint: 'Click "Next" to begin tuning Io\u2019s orbit.'
    },
    {
      id: "tune_orbit",
      stepLabel: "Step 2 of 4 \u2022 Tidal Heating",
      title: "Tune Eccentricity & Resonance",
      instruction: "Drag the Orbital Eccentricity and Laplace Resonance sliders at the bottom into the green target bands. This kneads Io\u2019s rocky crust up to ~90\u2013100 meters and powers its 400 sulfur volcanoes!",
      hint: "Adjust both sliders into the green zone (or click Next when ready).",
      checkComplete: (s) => s.inOptimalZone
    },
    {
      id: "inspect_crust",
      stepLabel: "Step 3 of 4 \u2022 Crustal Flexing & Plumes",
      title: "Inspect Io\u2019s Flexing Crust",
      instruction: 'Tap "Io Crust" or "Split" in the top bar to watch Io\u2019s solid rock surface flex up and down over a glowing magma ocean while umbrella-shaped sulfur plumes shoot 300 km into space!',
      hint: "Switch to Io Crust or Split view to complete this step.",
      checkComplete: (s) => s.viewMode === "surface" || s.viewMode === "split"
    },
    {
      id: "ready",
      stepLabel: "Step 4 of 4 \u2022 Live Monitoring",
      title: "Protect the Probe & Gather Data",
      instruction: "Keep Io in the optimal tidal zone to collect Research Data up to 100%. Respond quickly to volcanic fissures, radiation surges, signal reboots, resonance shifts, and plume surges!",
      hint: 'Click "Begin Research" to start full operations.'
    }
  ];
  var MISSION_PHASES = [
    {
      index: 0,
      name: "Phase 1: Resonance Calibration",
      threshold: 0,
      toolUnlocked: "Orbital Resonance Tuner",
      objectiveText: "Keep Eccentricity & Resonance Pull in the green band to power Io\u2019s 100m rock tides.",
      conceptToTrigger: "laplace_resonance"
    },
    {
      index: 1,
      name: "Phase 2: Plume Telemetry",
      threshold: 20,
      toolUnlocked: "Crustal Flex & Plume Spectrometer",
      objectiveText: "Monitor 400 active sulfur volcanoes and vent any sudden Crustal Fissures.",
      conceptToTrigger: "volcanic_plumes"
    },
    {
      index: 2,
      name: "Phase 3: Plasma Torus Mapping",
      threshold: 45,
      toolUnlocked: "Shield Router & Frequency Tuner",
      objectiveText: "Trace Io\u2019s glowing Plasma Torus feeding Jupiter\u2019s auroras while weathering radiation.",
      conceptToTrigger: "plasma_torus"
    },
    {
      index: 3,
      name: "Phase 4: Crisis Operations",
      threshold: 70,
      toolUnlocked: "Orbital Evacuation Beacon",
      objectiveText: "Stabilize Resonance Shifts and Mega-Plume Surges to protect your research probe."
    },
    {
      index: 4,
      name: "Phase 5: Final Certification",
      threshold: 90,
      toolUnlocked: "Deep-Space Data Uplink",
      objectiveText: "Reach 100% Research Data to earn Master Geophysicist Certification!"
    }
  ];
  function createInitialVolcanoes() {
    return [
      {
        id: "loki",
        name: "Loki Patera",
        angleRad: -0.55,
        radiusFrac: 0.62,
        baseActivity: 1.15,
        plumeHeightKm: 180,
        surging: false,
        evacuated: false
      },
      {
        id: "pele",
        name: "Pele",
        angleRad: 0.72,
        radiusFrac: 0.74,
        baseActivity: 1.25,
        plumeHeightKm: 240,
        surging: false,
        evacuated: false
      },
      {
        id: "tvashtar",
        name: "Tvashtar",
        angleRad: -1.95,
        radiusFrac: 0.78,
        baseActivity: 1.2,
        plumeHeightKm: 260,
        surging: false,
        evacuated: false
      },
      {
        id: "prometheus",
        name: "Prometheus",
        angleRad: 2.35,
        radiusFrac: 0.68,
        baseActivity: 0.95,
        plumeHeightKm: 150,
        surging: false,
        evacuated: false
      },
      {
        id: "pillan",
        name: "Pillan Patera",
        angleRad: 1.48,
        radiusFrac: 0.56,
        baseActivity: 1.05,
        plumeHeightKm: 170,
        surging: false,
        evacuated: false
      }
    ];
  }

  // src/systems/simulation.ts
  var HAZARD_ROTATION = [
    "crustal_fissure",
    "radiation_surge",
    "signal_reboot",
    "resonance_shift",
    "plume_surge"
  ];
  var SimulationEngine = class extends eventemitter3_default {
    state;
    hazardCycleIdx = 0;
    eruptionAudioCooldown = 0;
    constructor() {
      super();
      this.state = this.createInitialState();
    }
    createInitialState() {
      return {
        screen: "title",
        viewMode: "orbital",
        sandboxMode: false,
        paused: false,
        timeScale: 1,
        eccentricity: 22e-4,
        // Starts slightly below target so player tunes into optimal 0.0036..0.0052
        resonancePull: 48,
        // Target 65..88%
        targetEccMin: 36e-4,
        targetEccMax: 54e-4,
        targetResMin: 65,
        targetResMax: 88,
        simTimeDays: 0,
        ioAngle: 0.35,
        europaAngle: 2.25,
        ganymedeAngle: 4.35,
        probeAngle: 1.4,
        conjunctionStrength: 0,
        tidalFlexMeters: 42,
        tidalHeatingTW: 44,
        magmaPressure: 46,
        activeVolcanoes: 180,
        maxPlumeKm: 135,
        plasmaTorusIntensity: 0.42,
        auroraIntensity: 0.45,
        inOptimalZone: false,
        shieldPower: 40,
        shieldBoosted: false,
        probeIntegrity: 100,
        signalStrength: 100,
        researchProgress: 0,
        score: 0,
        phaseIndex: 0,
        hazardsResolved: 0,
        peakFlexMeters: 0,
        peakPlumeKm: 0,
        volcanoes: createInitialVolcanoes(),
        activeHazard: null,
        hazardCooldown: 11,
        tutorialActive: false,
        tutorialStepIndex: 0,
        seenConcepts: [],
        pendingConcept: null,
        glossaryOpen: false,
        lastEventMessage: "",
        lastEventNonce: 0
      };
    }
    startMission(skipTutorial = false) {
      const prevSeen = [...this.state.seenConcepts];
      this.state = this.createInitialState();
      this.state.screen = "playing";
      this.state.seenConcepts = prevSeen;
      this.state.tutorialActive = !skipTutorial;
      this.state.tutorialStepIndex = 0;
      this.hazardCycleIdx = 0;
      this.recomputeGeophysics(0);
      this.emit("stateChanged", this.state);
    }
    restartMission() {
      this.state = this.createInitialState();
      this.state.screen = "playing";
      this.state.tutorialActive = false;
      this.state.eccentricity = 42e-4;
      this.state.resonancePull = 76;
      this.hazardCycleIdx = 0;
      this.recomputeGeophysics(0);
      this.emit("stateChanged", this.state);
    }
    continueSandbox() {
      this.state.screen = "playing";
      this.state.sandboxMode = true;
      this.state.paused = false;
      this.postToast("Sandbox Mode Active \u2014 Experiment freely with Io\u2019s orbit!");
      this.emit("stateChanged", this.state);
    }
    setViewMode(mode) {
      this.state.viewMode = mode;
      if (mode === "surface" || mode === "split") {
        this.maybeTriggerConcept("tidal_flexing");
      }
      this.checkTutorialAutoAdvance();
      this.emit("stateChanged", this.state);
    }
    setEccentricity(val) {
      this.state.eccentricity = Math.max(0, Math.min(0.012, val));
      this.recomputeGeophysics(0);
      this.checkResonanceShiftResolution();
      this.checkTutorialAutoAdvance();
      this.emit("stateChanged", this.state);
    }
    setResonancePull(val) {
      this.state.resonancePull = Math.max(0, Math.min(100, val));
      this.recomputeGeophysics(0);
      this.checkResonanceShiftResolution();
      this.checkTutorialAutoAdvance();
      this.emit("stateChanged", this.state);
    }
    setTimeScale(scale) {
      this.state.timeScale = scale;
      this.state.paused = scale === 0;
      this.emit("stateChanged", this.state);
    }
    togglePause() {
      this.state.paused = !this.state.paused;
      this.emit("stateChanged", this.state);
    }
    openGlossary(open) {
      this.state.glossaryOpen = open;
      this.emit("stateChanged", this.state);
    }
    dismissConcept() {
      this.state.pendingConcept = null;
      this.emit("stateChanged", this.state);
    }
    advanceTutorial() {
      if (!this.state.tutorialActive) return;
      if (this.state.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
        this.state.tutorialStepIndex += 1;
      } else {
        this.state.tutorialActive = false;
        this.postToast("Observatory Online! Keep Io in the green tidal zone.");
        this.maybeTriggerConcept("laplace_resonance");
      }
      this.emit("stateChanged", this.state);
    }
    skipTutorial() {
      this.state.tutorialActive = false;
      if (!this.state.inOptimalZone) {
        this.state.eccentricity = 42e-4;
        this.state.resonancePull = 76;
        this.recomputeGeophysics(0);
      }
      this.postToast("Tutorial Skipped \u2014 Full Geophysicist Controls Active");
      this.emit("stateChanged", this.state);
    }
    checkTutorialAutoAdvance() {
      if (!this.state.tutorialActive) return;
      const step = TUTORIAL_STEPS[this.state.tutorialStepIndex];
      if (step?.checkComplete && step.checkComplete(this.state)) {
        this.state.tutorialStepIndex += 1;
        if (this.state.tutorialStepIndex >= TUTORIAL_STEPS.length) {
          this.state.tutorialActive = false;
        }
      }
    }
    maybeTriggerConcept(id) {
      if (this.state.screen !== "playing") return;
      if (this.state.tutorialActive) return;
      if (this.state.seenConcepts.includes(id)) return;
      this.state.seenConcepts.push(id);
      this.state.pendingConcept = id;
      this.emit("conceptTriggered", id);
    }
    // --- Hazard Player Actions ---
    ventCrustalFissure() {
      const h = this.state.activeHazard;
      if (!h || h.type !== "crustal_fissure" || h.resolved) return false;
      this.resolveActiveHazard("Crustal fissure vented! Magma pressure stabilized.");
      return true;
    }
    toggleShieldBoost(active) {
      const next = active !== void 0 ? active : !this.state.shieldBoosted;
      this.state.shieldBoosted = next;
      if (next) {
        this.emit("shieldBoosted");
      }
      this.emit("stateChanged", this.state);
    }
    setSignalFrequency(freqMHz) {
      const h = this.state.activeHazard;
      if (!h || h.type !== "signal_reboot" || h.resolved) return;
      h.currentFreqMHz = freqMHz;
      const target = h.targetFreqMHz ?? 180;
      const diff = Math.abs(freqMHz - target);
      this.state.signalStrength = Math.max(12, Math.round(100 - diff * 1.4));
      if (diff <= 5) {
        this.resolveActiveHazard(`Telemetry locked at ${target} MHz!`);
      } else {
        this.emit("stateChanged", this.state);
      }
    }
    triggerPlumeEvacuation() {
      const h = this.state.activeHazard;
      if (!h || h.type !== "plume_surge" || h.resolved) return false;
      for (const v of this.state.volcanoes) {
        if (v.surging) {
          v.evacuated = true;
          v.surging = false;
        }
      }
      this.resolveActiveHazard("Evacuation alert sent! Orbital drones cleared the 300 km plume.");
      return true;
    }
    checkResonanceShiftResolution() {
      const h = this.state.activeHazard;
      if (!h || h.type !== "resonance_shift" || h.resolved) return;
      if (this.state.inOptimalZone) {
        this.resolveActiveHazard("Laplace resonance re-locked! Tidal flexing nominal.");
      }
    }
    resolveActiveHazard(message) {
      const h = this.state.activeHazard;
      if (!h) return;
      const type = h.type;
      h.resolved = true;
      this.state.activeHazard = null;
      this.state.hazardsResolved += 1;
      this.state.score += 250;
      this.state.researchProgress = Math.min(100, this.state.researchProgress + 7.5);
      this.state.signalStrength = 100;
      this.state.shieldBoosted = false;
      this.state.hazardCooldown = 14;
      this.postToast(message);
      this.emit("hazardResolved", type);
      this.checkPhaseAndVictory();
      this.emit("stateChanged", this.state);
    }
    triggerHazard(type) {
      if (this.state.screen !== "playing") return;
      for (const v of this.state.volcanoes) {
        v.surging = false;
        v.evacuated = false;
      }
      let hazard;
      switch (type) {
        case "crustal_fissure":
          hazard = {
            type,
            title: "Crustal Fissure Detected",
            description: "Sudden magma vents cracked open Io\u2019s crust! Vent magma pressure before seismic shockwaves damage sensors.",
            timeRemaining: 16,
            maxTime: 16,
            fissureAngleRad: (Math.random() - 0.5) * Math.PI * 1.4,
            resolved: false
          };
          this.emit("eruptionPulse");
          break;
        case "radiation_surge":
          hazard = {
            type,
            title: "Jovian Radiation Surge",
            description: "High-energy particles from Jupiter\u2019s magnetosphere are spiking! Boost electromagnetic shields above 80%.",
            timeRemaining: 15,
            maxTime: 15,
            shieldThreshold: 80,
            resolved: false
          };
          break;
        case "signal_reboot": {
          const targetFreq = 135 + Math.floor(Math.random() * 90);
          const startFreq = targetFreq > 180 ? 125 : 230;
          this.state.signalStrength = 22;
          hazard = {
            type,
            title: "Plasma Torus Signal Loss",
            description: `Charged sulfur ions scrambled comms! Tune the frequency slider to ${targetFreq} MHz (\xB15 MHz) to lock the satellite link.`,
            timeRemaining: 18,
            maxTime: 18,
            targetFreqMHz: targetFreq,
            currentFreqMHz: startFreq,
            resolved: false
          };
          break;
        }
        case "resonance_shift": {
          const shiftHigh = this.state.eccentricity < 55e-4;
          this.state.targetEccMin = shiftHigh ? 52e-4 : 32e-4;
          this.state.targetEccMax = shiftHigh ? 72e-4 : 5e-3;
          this.state.targetResMin = shiftHigh ? 70 : 58;
          this.state.targetResMax = shiftHigh ? 92 : 80;
          this.state.eccentricity = shiftHigh ? 24e-4 : 82e-4;
          this.state.resonancePull = shiftHigh ? 45 : 94;
          this.recomputeGeophysics(0);
          hazard = {
            type,
            title: "Laplace Resonance Shift",
            description: "A strong Europa-Ganymede tug shifted Jupiter\u2019s pull! Re-tune Eccentricity and Resonance Pull into the new green zone.",
            timeRemaining: 18,
            maxTime: 18,
            resolved: false
          };
          break;
        }
        case "plume_surge": {
          const chosen = this.state.volcanoes[Math.floor(Math.random() * this.state.volcanoes.length)];
          chosen.surging = true;
          chosen.evacuated = false;
          hazard = {
            type,
            title: `Mega-Plume Surge: ${chosen.name}`,
            description: `${chosen.name}\u2019s umbrella plume just doubled past 300 km! Send an urgent Evacuation Alert to clear orbital drones.`,
            timeRemaining: 15,
            maxTime: 15,
            targetVolcanoId: chosen.id,
            resolved: false
          };
          this.emit("eruptionPulse");
          break;
        }
      }
      this.state.activeHazard = hazard;
      this.maybeTriggerConcept(type);
      this.emit("hazardStarted", hazard);
      this.emit("stateChanged", this.state);
    }
    postToast(message) {
      this.state.lastEventMessage = message;
      this.state.lastEventNonce += 1;
    }
    step(dtSeconds) {
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      if (dt <= 0) return;
      if (this.state.screen === "title") {
        this.advanceOrbits(dt * 0.65);
        this.recomputeGeophysics(dt);
        return;
      }
      if (this.state.screen !== "playing") return;
      if (this.state.paused || this.state.pendingConcept || this.state.glossaryOpen) return;
      const scaledDt = dt * this.state.timeScale;
      this.advanceOrbits(scaledDt);
      this.recomputeGeophysics(scaledDt);
      if (this.eruptionAudioCooldown > 0) {
        this.eruptionAudioCooldown -= dt;
      }
      if (this.state.shieldBoosted) {
        this.state.shieldPower = Math.min(100, this.state.shieldPower + 38 * dt);
      } else {
        this.state.shieldPower = Math.max(25, this.state.shieldPower - 14 * dt);
      }
      if (!this.state.tutorialActive) {
        const linkFactor = this.state.signalStrength / 100;
        const zoneBonus = this.state.inOptimalZone ? 2.4 : 0.45;
        const gain = zoneBonus * linkFactor * scaledDt;
        if (!this.state.sandboxMode) {
          this.state.researchProgress = Math.min(100, this.state.researchProgress + gain);
        }
        this.state.score += Math.round(gain * 18);
        if (this.state.activeHazard) {
          this.updateActiveHazard(dt);
        } else {
          this.state.hazardCooldown -= dt;
          if (this.state.hazardCooldown <= 0) {
            const nextType = HAZARD_ROTATION[this.hazardCycleIdx % HAZARD_ROTATION.length];
            this.hazardCycleIdx += 1;
            this.triggerHazard(nextType);
          }
        }
        this.checkPhaseAndVictory();
      }
      this.emit("stateChanged", this.state);
    }
    advanceOrbits(dt) {
      const ioOmega = Math.PI * 2 / 8;
      const europaOmega = ioOmega / 2;
      const ganymedeOmega = ioOmega / 4;
      this.state.simTimeDays += dt * (1.769 / 8);
      this.state.ioAngle = (this.state.ioAngle + ioOmega * dt) % (Math.PI * 2);
      this.state.europaAngle = (this.state.europaAngle + europaOmega * dt) % (Math.PI * 2);
      this.state.ganymedeAngle = (this.state.ganymedeAngle + ganymedeOmega * dt) % (Math.PI * 2);
      this.state.probeAngle = (this.state.probeAngle + ioOmega * 1.35 * dt) % (Math.PI * 2);
      const dIE = Math.abs(Math.cos((this.state.ioAngle - this.state.europaAngle) / 2));
      const dIG = Math.abs(Math.cos((this.state.ioAngle - this.state.ganymedeAngle) / 2));
      const rawAlign = Math.max(Math.pow(dIE, 10), Math.pow(dIG, 10));
      this.state.conjunctionStrength = rawAlign * (this.state.resonancePull / 100);
    }
    recomputeGeophysics(dt) {
      const eccNorm = this.state.eccentricity / 41e-4;
      const resFactor = 0.25 + 0.95 * (this.state.resonancePull / 100);
      const orbitalPulse = 0.85 + 0.15 * Math.cos(this.state.ioAngle);
      const flex = Math.min(130, Math.max(2, 82 * eccNorm * resFactor * orbitalPulse));
      this.state.tidalFlexMeters = Math.round(flex * 10) / 10;
      if (this.state.tidalFlexMeters > this.state.peakFlexMeters) {
        this.state.peakFlexMeters = this.state.tidalFlexMeters;
      }
      const heating = Math.min(220, Math.max(4, 92 * eccNorm * resFactor));
      this.state.tidalHeatingTW = Math.round(heating);
      const fissureSpike = this.state.activeHazard?.type === "crustal_fissure" ? 24 : 0;
      this.state.magmaPressure = Math.min(100, Math.round(heating * 0.62 + fissureSpike));
      const targetVolc = Math.min(420, Math.max(12, Math.round(heating * 3.85)));
      this.state.activeVolcanoes = targetVolc;
      let maxPlume = 0;
      for (const v of this.state.volcanoes) {
        const surgeMult = v.surging ? 1.95 : 1;
        const wave = 0.92 + 0.08 * Math.sin(this.state.simTimeDays * 8 + v.angleRad * 3);
        const km = Math.min(380, Math.round(185 * (heating / 100) * v.baseActivity * surgeMult * wave));
        v.plumeHeightKm = Math.max(15, km);
        if (v.plumeHeightKm > maxPlume) maxPlume = v.plumeHeightKm;
      }
      this.state.maxPlumeKm = maxPlume;
      if (maxPlume > this.state.peakPlumeKm) {
        this.state.peakPlumeKm = maxPlume;
      }
      const torusTarget = Math.min(1, Math.max(0.12, maxPlume / 260));
      const lerpRate = dt > 0 ? Math.min(1, dt * 1.5) : 1;
      this.state.plasmaTorusIntensity += (torusTarget - this.state.plasmaTorusIntensity) * lerpRate;
      this.state.auroraIntensity = Math.min(
        1,
        this.state.plasmaTorusIntensity * (0.85 + 0.25 * this.state.conjunctionStrength)
      );
      this.state.inOptimalZone = this.state.eccentricity >= this.state.targetEccMin && this.state.eccentricity <= this.state.targetEccMax && this.state.resonancePull >= this.state.targetResMin && this.state.resonancePull <= this.state.targetResMax;
    }
    updateActiveHazard(dt) {
      const h = this.state.activeHazard;
      if (!h) return;
      h.timeRemaining = Math.max(0, h.timeRemaining - dt);
      if (h.type === "radiation_surge" && this.state.shieldPower >= (h.shieldThreshold ?? 80)) {
        this.resolveActiveHazard("Electromagnetic shields held! Radiation surge deflected.");
        return;
      }
      if (h.type === "resonance_shift" && this.state.inOptimalZone) {
        this.resolveActiveHazard("Orbital resonance recalibrated!");
        return;
      }
      if (h.timeRemaining <= 0) {
        const failedType = h.type;
        this.state.activeHazard = null;
        this.state.hazardCooldown = 12;
        this.state.signalStrength = 100;
        this.state.shieldBoosted = false;
        for (const v of this.state.volcanoes) {
          v.surging = false;
        }
        if (!this.state.sandboxMode) {
          this.state.probeIntegrity = Math.max(0, this.state.probeIntegrity - 22);
        }
        this.postToast(`Hazard Impact! Probe Integrity dropped to ${this.state.probeIntegrity}%`);
        this.emit("hazardFailed", failedType);
        if (this.state.probeIntegrity <= 0 && !this.state.sandboxMode) {
          this.state.screen = "gameover";
          this.emit("gameover");
        }
      }
    }
    checkPhaseAndVictory() {
      if (this.state.sandboxMode) return;
      let newPhase = 0;
      for (let i = MISSION_PHASES.length - 1; i >= 0; i--) {
        if (this.state.researchProgress >= MISSION_PHASES[i].threshold) {
          newPhase = i;
          break;
        }
      }
      if (newPhase > this.state.phaseIndex) {
        this.state.phaseIndex = newPhase;
        const phase = MISSION_PHASES[newPhase];
        this.postToast(`Unlocked: ${phase.toolUnlocked}!`);
        if (phase.conceptToTrigger) {
          this.maybeTriggerConcept(phase.conceptToTrigger);
        }
        this.emit("phaseAdvanced", newPhase);
      }
      if (this.state.researchProgress >= 100 && this.state.screen === "playing") {
        this.state.screen = "victory";
        this.state.activeHazard = null;
        this.state.score += 1e3 + this.state.probeIntegrity * 10;
        this.emit("victory");
      }
    }
  };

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

  // src/systems/audio.ts
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "io_volcanic_resonance_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async preload() {
      if (this.loaded) return;
      await this.audio.load({
        bgm: "assets/audio/bgm_io_ambient.mp3",
        success: "assets/audio/sfx_success.wav",
        click: "assets/audio/sfx_click.wav",
        alert: "assets/audio/sfx_alert.wav",
        eruption: "assets/audio/sfx_eruption.wav",
        shield: "assets/audio/sfx_shield.wav",
        damage: "assets/audio/sfx_damage.wav"
      });
      this.loaded = true;
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playSuccess() {
      this.audio.playSfx("success", { volume: 0.85, minGapMs: 120 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.45, jitter: 0.06, minGapMs: 50 });
    }
    playAlert() {
      this.audio.playSfx("alert", { volume: 0.65, minGapMs: 300 });
    }
    playEruption() {
      this.audio.playSfx("eruption", { volume: 0.55, jitter: 0.08, minGapMs: 400 });
    }
    playShield() {
      this.audio.playSfx("shield", { volume: 0.65, minGapMs: 250 });
    }
    playDamage() {
      this.audio.playSfx("damage", { volume: 0.72, minGapMs: 250 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/SimulationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var SimulationScene = class extends import_phaser.default.Scene {
    sim;
    onInteractSurface;
    // Display objects
    bgImage;
    orbitalGfx;
    surfaceGfx;
    jupiterSprite;
    ioOrbitSprite;
    europaSprite;
    ganymedeSprite;
    probeSprite;
    ioCloseSprite;
    labelJupiter;
    labelIo;
    labelEuropa;
    labelGanymede;
    labelCrustHeader;
    labelCrustSub;
    volcanoLabels = [];
    plasmaParticles = [];
    hitZoneSurface;
    damageFlashAlpha = 0;
    constructor() {
      super({ key: "SimulationScene" });
    }
    bindEngine(sim, onInteractSurface) {
      this.sim = sim;
      this.onInteractSurface = onInteractSurface;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("jupiter", "assets/sprites/jupiter.png");
      this.load.image("io", "assets/sprites/io.png");
      this.load.image("europa", "assets/sprites/europa.png");
      this.load.image("ganymede", "assets/sprites/ganymede.png");
      this.load.image("probe", "assets/sprites/probe.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5);
      this.orbitalGfx = this.add.graphics();
      this.surfaceGfx = this.add.graphics();
      this.jupiterSprite = this.add.image(0, 0, "jupiter").setDepth(4);
      this.ioOrbitSprite = this.add.image(0, 0, "io").setDepth(6);
      this.europaSprite = this.add.image(0, 0, "europa").setDepth(6);
      this.ganymedeSprite = this.add.image(0, 0, "ganymede").setDepth(6);
      this.probeSprite = this.add.image(0, 0, "probe").setDepth(7);
      this.ioCloseSprite = this.add.image(0, 0, "io").setDepth(5).setVisible(false);
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fae588",
        stroke: "#0d0b14",
        strokeThickness: 4
      };
      this.labelJupiter = this.add.text(0, 0, "JUPITER", { ...labelStyle, color: "#ffcaa0" }).setOrigin(0.5).setDepth(9);
      this.labelIo = this.add.text(0, 0, "IO (4:1)", { ...labelStyle, color: "#f4d03f" }).setOrigin(0.5).setDepth(9);
      this.labelEuropa = this.add.text(0, 0, "EUROPA (2:1)", { ...labelStyle, color: "#a5e8ff" }).setOrigin(0.5).setDepth(9);
      this.labelGanymede = this.add.text(0, 0, "GANYMEDE (1:1)", { ...labelStyle, color: "#d7cfc2" }).setOrigin(0.5).setDepth(9);
      this.labelCrustHeader = this.add.text(0, 0, "IO TIDAL FLEXING & SULFUR PLUMES", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f4d03f",
        stroke: "#0d0b14",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(9).setVisible(false);
      this.labelCrustSub = this.add.text(0, 0, "Solid Rock Crust Flexing Over Magma Ocean", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#b8e8ff",
        stroke: "#0d0b14",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(9).setVisible(false);
      this.volcanoLabels = [];
      for (let i = 0; i < 5; i++) {
        const vt = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ffdf85",
          stroke: "#0d0b14",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(10).setVisible(false);
        this.volcanoLabels.push(vt);
      }
      this.plasmaParticles = [];
      for (let i = 0; i < 68; i++) {
        const r = Math.random();
        this.plasmaParticles.push({
          angle: Math.random() * Math.PI * 2,
          radialOffset: (Math.random() - 0.5) * 26,
          speed: 0.35 + Math.random() * 0.55,
          size: 1.5 + Math.random() * 2.5,
          hue: r < 0.55 ? "cyan" : r < 0.85 ? "violet" : "sulfur"
        });
      }
      this.hitZoneSurface = this.add.zone(0, 0, 260, 260).setInteractive({ useHandCursor: true }).setDepth(12);
      this.hitZoneSurface.on("pointerdown", () => {
        if (!this.sim) return;
        const h = this.sim.state.activeHazard;
        if (h?.type === "crustal_fissure") {
          this.sim.ventCrustalFissure();
          this.onInteractSurface?.();
        } else if (h?.type === "plume_surge") {
          this.sim.triggerPlumeEvacuation();
          this.onInteractSurface?.();
        }
      });
      if (this.sim) {
        this.sim.on("hazardFailed", this.handleDamageFlash, this);
      }
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", this.handleShutdown, this);
    }
    handleDamageFlash() {
      this.damageFlashAlpha = 0.55;
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      if (this.sim) {
        this.sim.off("hazardFailed", this.handleDamageFlash, this);
      }
    }
    layout(w, h) {
      if (!this.bgImage) return;
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.sim.step(dt);
      if (this.damageFlashAlpha > 0) {
        this.damageFlashAlpha = Math.max(0, this.damageFlashAlpha - dt * 1.4);
      }
      for (const p of this.plasmaParticles) {
        p.angle = (p.angle + p.speed * dt * (0.4 + this.sim.state.timeScale * 0.6)) % (Math.PI * 2);
      }
      this.renderWorld(this.sim.state);
    }
    renderWorld(state) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.orbitalGfx.clear();
      this.surfaceGfx.clear();
      const topPad = w < 600 ? 102 : 76;
      const bottomPad = w < 600 ? 118 : 106;
      const availH = Math.max(180, h - topPad - bottomPad);
      const centerY = topPad + availH * 0.5;
      const showOrbital = state.viewMode === "orbital" || state.viewMode === "split";
      const showSurface = state.viewMode === "surface" || state.viewMode === "split";
      this.jupiterSprite.setVisible(showOrbital);
      this.ioOrbitSprite.setVisible(showOrbital);
      this.europaSprite.setVisible(showOrbital);
      this.ganymedeSprite.setVisible(showOrbital);
      this.probeSprite.setVisible(showOrbital);
      this.labelJupiter.setVisible(showOrbital);
      this.labelIo.setVisible(showOrbital);
      this.labelEuropa.setVisible(showOrbital);
      this.labelGanymede.setVisible(showOrbital);
      this.ioCloseSprite.setVisible(showSurface);
      this.labelCrustHeader.setVisible(showSurface);
      this.labelCrustSub.setVisible(showSurface);
      this.hitZoneSurface.setVisible(showSurface);
      for (const vt of this.volcanoLabels) vt.setVisible(showSurface);
      if (showOrbital) {
        const cx = state.viewMode === "split" && w >= 720 ? w * 0.28 : w * 0.5;
        const cy = state.viewMode === "split" && w < 720 ? topPad + availH * 0.28 : centerY;
        const boxW = state.viewMode === "split" && w >= 720 ? w * 0.52 : w * 0.94;
        const boxH = state.viewMode === "split" && w < 720 ? availH * 0.52 : availH * 0.96;
        this.drawOrbitalSystem(state, cx, cy, Math.min(boxW, boxH));
      }
      if (showSurface) {
        const cx = state.viewMode === "split" && w >= 720 ? w * 0.74 : w * 0.5;
        const cy = state.viewMode === "split" && w < 720 ? topPad + availH * 0.73 : centerY;
        const boxW = state.viewMode === "split" && w >= 720 ? w * 0.46 : w * 0.92;
        const boxH = state.viewMode === "split" && w < 720 ? availH * 0.48 : availH * 0.94;
        this.drawSurfaceAndCrust(state, cx, cy, Math.min(boxW, boxH));
      }
      if (state.viewMode === "split") {
        this.surfaceGfx.lineStyle(1.5, 16044095, 0.28);
        if (w >= 720) {
          this.surfaceGfx.lineBetween(w * 0.52, topPad + 10, w * 0.52, h - bottomPad - 10);
        } else {
          this.surfaceGfx.lineBetween(20, topPad + availH * 0.52, w - 20, topPad + availH * 0.52);
        }
      }
      if (this.damageFlashAlpha > 0) {
        this.surfaceGfx.fillStyle(16726862, this.damageFlashAlpha * 0.45);
        this.surfaceGfx.fillRect(0, 0, w, h);
      }
    }
    drawOrbitalSystem(state, cx, cy, maxDim) {
      const g = this.orbitalGfx;
      const maxR = Math.max(95, maxDim * 0.46);
      const ioA = maxR * 0.44;
      const visEcc = Math.min(0.42, state.eccentricity * 30);
      const ioB = ioA * Math.sqrt(1 - visEcc * visEcc);
      const ioFocusOffset = ioA * visEcc;
      const europaR = maxR * 0.71;
      const ganymedeR = maxR * 0.96;
      const torusAlpha = 0.08 + state.plasmaTorusIntensity * 0.24;
      g.lineStyle(Math.max(10, maxR * 0.12), 5038335, torusAlpha * 0.55);
      g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);
      g.lineStyle(Math.max(5, maxR * 0.055), 11037695, torusAlpha * 0.7);
      g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);
      for (const p of this.plasmaParticles) {
        const px = cx - ioFocusOffset + Math.cos(p.angle) * (ioA + p.radialOffset * 0.5);
        const py = cy + Math.sin(p.angle) * (ioB + p.radialOffset * 0.5);
        const color = p.hue === "cyan" ? 5038335 : p.hue === "violet" ? 12616956 : 16044095;
        g.fillStyle(color, 0.22 + state.plasmaTorusIntensity * 0.58);
        g.fillCircle(px, py, p.size);
      }
      g.lineStyle(1.5, 16044095, state.inOptimalZone ? 0.65 : 0.35);
      g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);
      g.lineStyle(1.2, 9167615, 0.28);
      g.strokeCircle(cx, cy, europaR);
      g.lineStyle(1.2, 13353652, 0.24);
      g.strokeCircle(cx, cy, ganymedeR);
      const ioX = cx - ioFocusOffset + Math.cos(state.ioAngle) * ioA;
      const ioY = cy + Math.sin(state.ioAngle) * ioB;
      const europaX = cx + Math.cos(state.europaAngle) * europaR;
      const europaY = cy + Math.sin(state.europaAngle) * europaR;
      const ganyX = cx + Math.cos(state.ganymedeAngle) * ganymedeR;
      const ganyY = cy + Math.sin(state.ganymedeAngle) * ganymedeR;
      if (state.conjunctionStrength > 0.12) {
        const beamAlpha = Math.min(0.85, state.conjunctionStrength * 0.9);
        g.lineStyle(2.5, 16044095, beamAlpha);
        g.lineBetween(ioX, ioY, europaX, europaY);
        g.lineStyle(2, 16749645, beamAlpha * 0.75);
        g.lineBetween(europaX, europaY, ganyX, ganyY);
      }
      const ctrlX = (cx + ioX) * 0.5 - (ioY - cy) * 0.28;
      const ctrlY = (cy + ioY) * 0.5 + (ioX - cx) * 0.28;
      const curve = new import_phaser.default.Curves.QuadraticBezier(
        new import_phaser.default.Math.Vector2(ioX, ioY),
        new import_phaser.default.Math.Vector2(ctrlX, ctrlY),
        new import_phaser.default.Math.Vector2(cx, cy)
      );
      const pts = curve.getPoints(16);
      g.lineStyle(2.5, 5038335, 0.28 + state.auroraIntensity * 0.55);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
      const jupSize = Math.max(54, maxR * 0.42);
      this.jupiterSprite.setPosition(cx, cy).setDisplaySize(jupSize, jupSize);
      this.jupiterSprite.rotation += 25e-4;
      const auroraR = jupSize * 0.34;
      const pulse = 0.85 + 0.15 * Math.sin(state.simTimeDays * 14);
      g.lineStyle(4, 5038335, (0.25 + state.auroraIntensity * 0.65) * pulse);
      g.strokeEllipse(cx, cy, auroraR * 1.45, auroraR * 1.15);
      g.lineStyle(2, 14194431, (0.2 + state.auroraIntensity * 0.55) * pulse);
      g.strokeEllipse(cx, cy, auroraR * 1.18, auroraR * 0.92);
      if (state.activeHazard?.type === "radiation_surge") {
        const surgePulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.012);
        g.lineStyle(3, 16729943, 0.35 + surgePulse * 0.45);
        g.strokeCircle(cx, cy, ioA * (0.85 + surgePulse * 0.2));
      }
      const ioSize = Math.max(24, maxR * 0.16);
      const eurSize = Math.max(20, maxR * 0.13);
      const ganySize = Math.max(26, maxR * 0.17);
      const angleToJup = Math.atan2(cy - ioY, cx - ioX);
      const flexStretch = 1 + state.tidalFlexMeters / 100 * 0.14;
      this.ioOrbitSprite.setPosition(ioX, ioY).setDisplaySize(ioSize * flexStretch, ioSize / Math.sqrt(flexStretch)).setRotation(angleToJup);
      const plumeScale = state.maxPlumeKm / 300 * (ioSize * 0.72);
      for (let i = 0; i < 3; i++) {
        const pAng = angleToJup + i * 2.1 + 0.4;
        const sx = ioX + Math.cos(pAng) * (ioSize * 0.48);
        const sy = ioY + Math.sin(pAng) * (ioSize * 0.48);
        const tx = ioX + Math.cos(pAng) * (ioSize * 0.48 + plumeScale);
        const ty = ioY + Math.sin(pAng) * (ioSize * 0.48 + plumeScale);
        g.lineStyle(2, 16749645, 0.75);
        g.lineBetween(sx, sy, tx, ty);
        g.fillStyle(16044095, 0.5);
        g.fillCircle(tx, ty, Math.max(2.5, plumeScale * 0.25));
      }
      this.europaSprite.setPosition(europaX, europaY).setDisplaySize(eurSize, eurSize);
      this.ganymedeSprite.setPosition(ganyX, ganyY).setDisplaySize(ganySize, ganySize);
      const probeDist = ioSize * 0.95 + 14;
      const probeX = ioX + Math.cos(state.probeAngle) * probeDist;
      const probeY = ioY + Math.sin(state.probeAngle) * probeDist;
      const probeSize = Math.max(22, maxR * 0.13);
      this.probeSprite.setPosition(probeX, probeY).setDisplaySize(probeSize, probeSize).setRotation(state.probeAngle + Math.PI * 0.5);
      const shieldAlpha = state.shieldBoosted ? 0.8 : 0.25;
      g.lineStyle(state.shieldBoosted ? 3 : 1.5, 5038335, shieldAlpha);
      g.strokeCircle(probeX, probeY, probeSize * 0.72);
      if (state.shieldBoosted) {
        g.fillStyle(5038335, 0.18);
        g.fillCircle(probeX, probeY, probeSize * 0.72);
      }
      this.labelJupiter.setPosition(cx, cy + jupSize * 0.56 + 9);
      this.labelIo.setPosition(ioX, ioY + ioSize * 0.55 + 11);
      this.labelEuropa.setPosition(europaX, europaY + eurSize * 0.55 + 10);
      this.labelGanymede.setPosition(ganyX, ganyY + ganySize * 0.55 + 10);
    }
    drawSurfaceAndCrust(state, cx, cy, maxDim) {
      const g = this.surfaceGfx;
      const ioDiameter = Math.max(115, Math.min(226, maxDim * 0.48));
      const ioRadius = ioDiameter * 0.5;
      const ioCenterY = cy - maxDim * 0.08;
      this.labelCrustHeader.setPosition(cx, ioCenterY - ioRadius - 34);
      const bulgePhase = Math.cos(state.ioAngle);
      const bulgeFactor = 1 + state.tidalFlexMeters / 100 * 0.085 * bulgePhase;
      this.ioCloseSprite.setPosition(cx, ioCenterY).setDisplaySize(ioDiameter * bulgeFactor, ioDiameter / bulgeFactor);
      this.hitZoneSurface.setPosition(cx, ioCenterY).setSize(ioDiameter * 1.25, ioDiameter * 1.25);
      const arrowLen = 18 + state.tidalFlexMeters / 100 * 26;
      g.lineStyle(2.5, 16044095, 0.65);
      g.lineBetween(cx - ioRadius - 12, ioCenterY, cx - ioRadius - 12 - arrowLen, ioCenterY);
      g.lineBetween(cx + ioRadius + 12, ioCenterY, cx + ioRadius + 12 + arrowLen, ioCenterY);
      for (let i = 0; i < state.volcanoes.length; i++) {
        const v = state.volcanoes[i];
        const vx = cx + Math.cos(v.angleRad) * (ioRadius * v.radiusFrac);
        const vy = ioCenterY + Math.sin(v.angleRad) * (ioRadius * v.radiusFrac);
        const calderaColor = v.surging ? 16726862 : 16739115;
        g.fillStyle(calderaColor, 0.92);
        g.fillCircle(vx, vy, v.surging ? 7.5 : 5);
        g.fillStyle(16044095, 0.95);
        g.fillCircle(vx, vy, v.surging ? 3.5 : 2.2);
        const plumeLen = Math.max(16, v.plumeHeightKm / 300 * (ioRadius * 0.68));
        const nx = Math.cos(v.angleRad);
        const ny = Math.sin(v.angleRad);
        const tipX = vx + nx * plumeLen;
        const tipY = vy + ny * plumeLen;
        g.lineStyle(v.surging ? 5 : 3, v.surging ? 16729943 : 16749645, 0.85);
        g.lineBetween(vx, vy, tipX, tipY);
        const canopyR = plumeLen * 0.45;
        const arcStart = v.angleRad - Math.PI * 0.55;
        const arcEnd = v.angleRad + Math.PI * 0.55;
        g.lineStyle(v.surging ? 4.5 : 3, v.surging ? 16757575 : 16442760, 0.78);
        g.beginPath();
        g.arc(tipX - nx * canopyR * 0.35, tipY - ny * canopyR * 0.35, canopyR, arcStart, arcEnd, false);
        g.strokePath();
        const lbl = this.volcanoLabels[i];
        if (lbl) {
          lbl.setText(`${v.name} (${v.plumeHeightKm}km)`);
          lbl.setColor(v.surging ? "#ff6b6b" : "#fae588");
          lbl.setPosition(tipX + nx * 16, tipY + ny * 14);
        }
      }
      if (state.activeHazard?.type === "crustal_fissure") {
        const pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.015);
        const ang = state.activeHazard.fissureAngleRad ?? 0.3;
        const x1 = cx - Math.cos(ang) * ioRadius * 0.65;
        const y1 = ioCenterY - Math.sin(ang) * ioRadius * 0.65;
        const x2 = cx + Math.cos(ang) * ioRadius * 0.65;
        const y2 = ioCenterY + Math.sin(ang) * ioRadius * 0.65;
        g.lineStyle(7, 16726862, 0.5 + pulse * 0.5);
        g.lineBetween(x1, y1, x2, y2);
        g.lineStyle(2.5, 16774049, 0.95);
        g.lineBetween(x1, y1, x2, y2);
      }
      const graphW = Math.min(340, maxDim * 0.88);
      const graphH = 62;
      const gx = cx - graphW * 0.5;
      const gy = ioCenterY + ioRadius + 26;
      g.fillStyle(1249054, 0.88);
      g.fillRoundedRect(gx, gy, graphW, graphH, 10);
      g.lineStyle(1.5, 16044095, 0.4);
      g.strokeRoundedRect(gx, gy, graphW, graphH, 10);
      const magmaY = gy + graphH * 0.58;
      g.fillStyle(16734751, 0.55 + state.magmaPressure / 100 * 0.35);
      g.fillRoundedRect(gx + 3, magmaY, graphW - 6, graphH - (magmaY - gy) - 3, 6);
      const ampPx = Math.min(18, state.tidalFlexMeters / 100 * 16);
      const phase = state.simTimeDays * 10;
      g.lineStyle(5, 3879752, 0.95);
      g.beginPath();
      for (let px = 0; px <= graphW - 12; px += 6) {
        const t = px / (graphW - 12);
        const yOff = Math.sin(t * Math.PI * 2 + phase) * ampPx;
        const drawX = gx + 6 + px;
        const drawY = magmaY - 4 + yOff;
        if (px === 0) g.moveTo(drawX, drawY);
        else g.lineTo(drawX, drawY);
      }
      g.strokePath();
      g.lineStyle(2, 16044095, 0.95);
      g.beginPath();
      for (let px = 0; px <= graphW - 12; px += 6) {
        const t = px / (graphW - 12);
        const yOff = Math.sin(t * Math.PI * 2 + phase) * ampPx;
        const drawX = gx + 6 + px;
        const drawY = magmaY - 7 + yOff;
        if (px === 0) g.moveTo(drawX, drawY);
        else g.lineTo(drawX, drawY);
      }
      g.strokePath();
      this.labelCrustSub.setText(`CRUST FLEX: \xB1${state.tidalFlexMeters.toFixed(0)}m  \u2022  MAGMA: ${state.magmaPressure}%`).setPosition(cx, gy + 12);
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    toastEl;
    sim;
    sound;
    // Persistent DOM refs
    titleOverlay;
    topHud;
    midHud;
    bottomHud;
    modalHost;
    // Dynamic elements updated on state change
    phaseLabelEl;
    progressPctEl;
    progressFillEl;
    valFlexEl;
    valVolcEl;
    valPlumeEl;
    valIntegrityEl;
    objectiveChipEl;
    hazardContainerEl;
    tutorialContainerEl;
    eccSlider;
    eccValEl;
    eccTargetEl;
    resSlider;
    resValEl;
    resTargetEl;
    controlDeckEl;
    viewBtns = {};
    timeBtns = {};
    muteBtn;
    lastToastNonce = 0;
    toastTimeout = null;
    renderedHazardKey = "";
    renderedModalKey = "";
    renderedTutorialKey = "";
    deckCollapsed = false;
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.root = document.getElementById("ui-root");
      this.buildSkeleton();
      this.bindEvents();
      this.render(this.sim.state);
    }
    buildSkeleton() {
      this.root.innerHTML = "";
      this.titleOverlay = document.createElement("div");
      this.titleOverlay.className = "title-overlay";
      this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-badge">Jovian Geophysics Observatory</div>
        <h1 class="title-heading">IO: VOLCANIC RESONANCE</h1>
        <p class="title-subtitle">
          Step into the role of a tidal-volcanism geophysicist. Tune Jupiter\u2019s 1:2:4 Laplace orbital resonance, flex Io\u2019s solid rock crust by 100 meters, and monitor 400 active sulfur volcanoes!
        </p>
        <div class="title-pills">
          <span class="title-pill">1:2:4 Laplace Resonance</span>
          <span class="title-pill">100m Rock Tides</span>
          <span class="title-pill">300 km Sulfur Plumes</span>
          <span class="title-pill">Plasma Torus &amp; Auroras</span>
        </div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button id="btn-launch-mission" class="btn-primary">Launch Mission</button>
        </div>
      </div>
    `;
      this.topHud = document.createElement("div");
      this.topHud.className = "top-hud hidden";
      this.topHud.innerHTML = `
      <div class="hud-group interactive">
        <div class="mission-block">
          <div class="mission-title-row">
            <span id="hud-phase-label">Phase 1: Resonance Calibration</span>
            <span id="hud-progress-pct">0%</span>
          </div>
          <div class="progress-track">
            <div id="hud-progress-fill" class="progress-fill"></div>
          </div>
        </div>
        <div class="telemetry-metrics">
          <div class="metric">
            <span class="metric-label">Crust Flex</span>
            <span id="val-flex" class="metric-val warn">42 m</span>
          </div>
          <div class="metric">
            <span class="metric-label">Volcanoes</span>
            <span id="val-volc" class="metric-val hot">180</span>
          </div>
          <div class="metric">
            <span class="metric-label">Max Plume</span>
            <span id="val-plume" class="metric-val plasma">135 km</span>
          </div>
          <div class="metric">
            <span class="metric-label">Probe</span>
            <span id="val-integrity" class="metric-val good">100%</span>
          </div>
        </div>
      </div>
      <div class="hud-group interactive view-bar">
        <button id="btn-view-orbital" class="btn-secondary active" title="Orbital Resonance View (1)">Orbit</button>
        <button id="btn-view-surface" class="btn-secondary" title="Io Crust & Plumes View (2)">Io Crust</button>
        <button id="btn-view-split" class="btn-secondary" title="Split Dual View (3)">Split</button>
        <button id="btn-glossary" class="btn-secondary" title="K-12 Science Field Guide">Guide</button>
        <button id="btn-mute" class="btn-secondary" title="Toggle Audio">SFX: ON</button>
      </div>
    `;
      this.midHud = document.createElement("div");
      this.midHud.className = "mid-hud hidden";
      this.midHud.innerHTML = `
      <div id="objective-chip" class="objective-chip"></div>
      <div id="toast-banner" class="toast-banner"></div>
      <div id="hazard-container" class="interactive" style="width:100%; display:flex; justify-content:center;"></div>
      <div id="tutorial-container" class="interactive" style="width:100%; display:flex; justify-content:center;"></div>
    `;
      this.toastEl = this.midHud.querySelector("#toast-banner");
      this.bottomHud = document.createElement("div");
      this.bottomHud.className = "bottom-hud hidden";
      this.bottomHud.innerHTML = `
      <div id="control-deck" class="control-deck interactive">
        <button id="btn-toggle-deck" class="btn-secondary deck-toggle-btn">Controls</button>
        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-label">Orbital Eccentricity (e)</span>
            <span id="ecc-val" class="slider-value">0.0022</span>
          </div>
          <div class="slider-wrap">
            <div id="ecc-target" class="target-zone-bar"></div>
            <input id="ecc-slider" type="range" min="0" max="0.012" step="0.0001" value="0.0022" />
          </div>
        </div>
        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-label">Laplace Resonance Pull</span>
            <span id="res-val" class="slider-value">48%</span>
          </div>
          <div class="slider-wrap">
            <div id="res-target" class="target-zone-bar"></div>
            <input id="res-slider" type="range" min="0" max="100" step="1" value="48" />
          </div>
        </div>
        <div class="time-controls">
          <button id="btn-t-0" class="btn-secondary" title="Pause (Space)">Pause</button>
          <button id="btn-t-05" class="btn-secondary">0.5\xD7</button>
          <button id="btn-t-1" class="btn-secondary active">1\xD7</button>
          <button id="btn-t-2" class="btn-secondary">2\xD7</button>
        </div>
      </div>
    `;
      this.modalHost = document.createElement("div");
      this.modalHost.className = "hidden";
      this.root.appendChild(this.titleOverlay);
      this.root.appendChild(this.topHud);
      this.root.appendChild(this.midHud);
      this.root.appendChild(this.bottomHud);
      this.root.appendChild(this.modalHost);
      this.phaseLabelEl = this.topHud.querySelector("#hud-phase-label");
      this.progressPctEl = this.topHud.querySelector("#hud-progress-pct");
      this.progressFillEl = this.topHud.querySelector("#hud-progress-fill");
      this.valFlexEl = this.topHud.querySelector("#val-flex");
      this.valVolcEl = this.topHud.querySelector("#val-volc");
      this.valPlumeEl = this.topHud.querySelector("#val-plume");
      this.valIntegrityEl = this.topHud.querySelector("#val-integrity");
      this.objectiveChipEl = this.midHud.querySelector("#objective-chip");
      this.hazardContainerEl = this.midHud.querySelector("#hazard-container");
      this.tutorialContainerEl = this.midHud.querySelector("#tutorial-container");
      this.controlDeckEl = this.bottomHud.querySelector("#control-deck");
      this.eccSlider = this.bottomHud.querySelector("#ecc-slider");
      this.eccValEl = this.bottomHud.querySelector("#ecc-val");
      this.eccTargetEl = this.bottomHud.querySelector("#ecc-target");
      this.resSlider = this.bottomHud.querySelector("#res-slider");
      this.resValEl = this.bottomHud.querySelector("#res-val");
      this.resTargetEl = this.bottomHud.querySelector("#res-target");
      this.viewBtns = {
        orbital: this.topHud.querySelector("#btn-view-orbital"),
        surface: this.topHud.querySelector("#btn-view-surface"),
        split: this.topHud.querySelector("#btn-view-split")
      };
      this.timeBtns = {
        0: this.bottomHud.querySelector("#btn-t-0"),
        0.5: this.bottomHud.querySelector("#btn-t-05"),
        1: this.bottomHud.querySelector("#btn-t-1"),
        2: this.bottomHud.querySelector("#btn-t-2")
      };
      this.muteBtn = this.topHud.querySelector("#btn-mute");
    }
    bindEvents() {
      const launchBtn = this.titleOverlay.querySelector("#btn-launch-mission");
      launchBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSuccess();
        this.sim.startMission(false);
      });
      this.viewBtns.orbital.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.setViewMode("orbital");
      });
      this.viewBtns.surface.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.setViewMode("surface");
      });
      this.viewBtns.split.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.setViewMode("split");
      });
      this.topHud.querySelector("#btn-glossary").addEventListener("click", () => {
        this.sound.playClick();
        this.sim.openGlossary(!this.sim.state.glossaryOpen);
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.muteBtn.textContent = muted ? "SFX: OFF" : "SFX: ON";
      });
      this.eccSlider.addEventListener("input", () => {
        this.sim.setEccentricity(parseFloat(this.eccSlider.value));
      });
      this.resSlider.addEventListener("input", () => {
        this.sim.setResonancePull(parseFloat(this.resSlider.value));
      });
      for (const scale of [0, 0.5, 1, 2]) {
        this.timeBtns[scale].addEventListener("click", () => {
          this.sound.playClick();
          this.sim.setTimeScale(scale);
        });
      }
      const deckToggle = this.bottomHud.querySelector("#btn-toggle-deck");
      deckToggle.addEventListener("click", () => {
        this.deckCollapsed = !this.deckCollapsed;
        this.controlDeckEl.classList.toggle("collapsed", this.deckCollapsed);
        deckToggle.textContent = this.deckCollapsed ? "Show Controls" : "Hide Controls";
      });
      this.sim.on("stateChanged", (s) => this.render(s));
    }
    render(state) {
      const isTitle = state.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.midHud.classList.toggle("hidden", isTitle);
      this.bottomHud.classList.toggle("hidden", isTitle);
      if (isTitle) {
        this.modalHost.classList.add("hidden");
        return;
      }
      if (state.lastEventNonce !== this.lastToastNonce && state.lastEventMessage) {
        this.lastToastNonce = state.lastEventNonce;
        this.showToast(state.lastEventMessage);
      }
      const phase = MISSION_PHASES[state.phaseIndex] ?? MISSION_PHASES[0];
      this.phaseLabelEl.textContent = state.sandboxMode ? "Free Sandbox Mode" : phase.name;
      const pct = Math.round(state.researchProgress);
      this.progressPctEl.textContent = state.sandboxMode ? `Score ${state.score}` : `${pct}%`;
      this.progressFillEl.style.width = `${state.sandboxMode ? 100 : pct}%`;
      this.valFlexEl.textContent = `${state.tidalFlexMeters.toFixed(0)} m`;
      this.valVolcEl.textContent = `${state.activeVolcanoes}`;
      this.valPlumeEl.textContent = `${state.maxPlumeKm} km`;
      this.valIntegrityEl.textContent = `${state.probeIntegrity}%`;
      this.valIntegrityEl.className = `metric-val ${state.probeIntegrity > 60 ? "good" : state.probeIntegrity > 30 ? "warn" : "hot"}`;
      ["orbital", "surface", "split"].forEach((m) => {
        this.viewBtns[m].classList.toggle("active", state.viewMode === m);
      });
      [0, 0.5, 1, 2].forEach((t) => {
        const isActive = t === 0 ? state.paused : !state.paused && state.timeScale === t;
        this.timeBtns[t].classList.toggle("active", isActive);
      });
      this.muteBtn.textContent = this.sound.isMuted() ? "SFX: OFF" : "SFX: ON";
      if (document.activeElement !== this.eccSlider) {
        this.eccSlider.value = state.eccentricity.toFixed(4);
      }
      this.eccValEl.textContent = state.eccentricity.toFixed(4);
      const eccMinPct = state.targetEccMin / 0.012 * 100;
      const eccMaxPct = state.targetEccMax / 0.012 * 100;
      this.eccTargetEl.style.left = `${eccMinPct}%`;
      this.eccTargetEl.style.width = `${Math.max(4, eccMaxPct - eccMinPct)}%`;
      if (document.activeElement !== this.resSlider) {
        this.resSlider.value = String(Math.round(state.resonancePull));
      }
      this.resValEl.textContent = `${Math.round(state.resonancePull)}%`;
      this.resTargetEl.style.left = `${state.targetResMin}%`;
      this.resTargetEl.style.width = `${Math.max(4, state.targetResMax - state.targetResMin)}%`;
      if (state.activeHazard) {
        this.objectiveChipEl.classList.add("hidden");
      } else {
        this.objectiveChipEl.classList.remove("hidden");
        const zoneStatus = state.inOptimalZone ? '<strong style="color:#4ade80">OPTIMAL TIDAL ZONE</strong>' : '<strong style="color:#f4d03f">TUNE SLIDERS TO GREEN ZONE</strong>';
        this.objectiveChipEl.innerHTML = `${zoneStatus} \u2022 ${phase.objectiveText}`;
      }
      this.renderHazardBanner(state);
      this.renderTutorial(state);
      this.renderModals(state);
    }
    renderHazardBanner(state) {
      const h = state.activeHazard;
      if (!h) {
        if (this.renderedHazardKey !== "") {
          this.renderedHazardKey = "";
          this.hazardContainerEl.innerHTML = "";
        }
        return;
      }
      const key = `${h.type}:${h.targetFreqMHz ?? 0}:${h.targetVolcanoId ?? ""}`;
      if (this.renderedHazardKey !== key) {
        this.renderedHazardKey = key;
        let actionHtml = "";
        if (h.type === "crustal_fissure") {
          actionHtml = `<button id="btn-haz-vent" class="btn-hazard">Vent Magma Pressure</button>`;
        } else if (h.type === "radiation_surge") {
          actionHtml = `
          <button id="btn-haz-shield" class="btn-hazard">Boost Shields</button>
          <span id="haz-shield-readout" class="freq-readout">Shield: ${Math.round(state.shieldPower)}% / ${h.shieldThreshold}%</span>
        `;
        } else if (h.type === "signal_reboot") {
          actionHtml = `
          <div class="freq-tuner">
            <input id="haz-freq-slider" type="range" min="120" max="240" step="1" value="${h.currentFreqMHz ?? 150}" />
            <span id="haz-freq-readout" class="freq-readout">${h.currentFreqMHz ?? 150} / ${h.targetFreqMHz} MHz</span>
          </div>
        `;
        } else if (h.type === "resonance_shift") {
          actionHtml = `<span class="freq-readout" style="color:#f4d03f">Tune bottom Eccentricity &amp; Resonance sliders into green bands!</span>`;
        } else if (h.type === "plume_surge") {
          actionHtml = `<button id="btn-haz-evac" class="btn-hazard">Issue Plume Evacuation Alert</button>`;
        }
        this.hazardContainerEl.innerHTML = `
        <div class="hazard-banner">
          <div class="hazard-header">
            <span class="hazard-title">\u26A0 ${h.title}</span>
            <span id="haz-timer" class="hazard-timer">${h.timeRemaining.toFixed(1)}s</span>
          </div>
          <div class="hazard-desc">${h.description}</div>
          <div class="hazard-actions">${actionHtml}</div>
        </div>
      `;
        const ventBtn = this.hazardContainerEl.querySelector("#btn-haz-vent");
        ventBtn?.addEventListener("click", () => this.sim.ventCrustalFissure());
        const shieldBtn = this.hazardContainerEl.querySelector("#btn-haz-shield");
        shieldBtn?.addEventListener("click", () => this.sim.toggleShieldBoost(true));
        const evacBtn = this.hazardContainerEl.querySelector("#btn-haz-evac");
        evacBtn?.addEventListener("click", () => this.sim.triggerPlumeEvacuation());
        const freqSlider = this.hazardContainerEl.querySelector("#haz-freq-slider");
        freqSlider?.addEventListener("input", () => {
          this.sim.setSignalFrequency(parseFloat(freqSlider.value));
        });
      }
      const timerEl = this.hazardContainerEl.querySelector("#haz-timer");
      if (timerEl) timerEl.textContent = `${h.timeRemaining.toFixed(1)}s`;
      const shieldReadout = this.hazardContainerEl.querySelector("#haz-shield-readout");
      if (shieldReadout) {
        shieldReadout.textContent = `Shield: ${Math.round(state.shieldPower)}% / ${h.shieldThreshold ?? 80}%`;
      }
      const freqReadout = this.hazardContainerEl.querySelector("#haz-freq-readout");
      if (freqReadout) {
        freqReadout.textContent = `${Math.round(h.currentFreqMHz ?? 150)} / ${h.targetFreqMHz} MHz`;
      }
    }
    renderTutorial(state) {
      if (!state.tutorialActive || state.screen !== "playing") {
        if (this.renderedTutorialKey !== "") {
          this.renderedTutorialKey = "";
          this.tutorialContainerEl.innerHTML = "";
        }
        return;
      }
      const step = TUTORIAL_STEPS[state.tutorialStepIndex];
      const key = step ? step.id : "";
      if (this.renderedTutorialKey === key) return;
      this.renderedTutorialKey = key;
      const isLast = state.tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
      this.tutorialContainerEl.innerHTML = `
      <div class="tutorial-card">
        <div class="tutorial-head">
          <span class="tutorial-step">${step.stepLabel}</span>
          <button id="btn-tut-skip" class="btn-secondary" style="min-height:30px; padding:4px 10px; font-size:12px;">Skip</button>
        </div>
        <div style="font-weight:700; font-size:16px; color:#f4d03f; margin-bottom:4px;">${step.title}</div>
        <div class="tutorial-text">${step.instruction}</div>
        <div class="tutorial-actions">
          <span style="font-size:12px; color:#b8e8ff;">${step.hint}</span>
          <button id="btn-tut-next" class="btn-primary" style="min-height:38px; padding:7px 18px; font-size:14px;">${isLast ? "Begin Research" : "Next"}</button>
        </div>
      </div>
    `;
      this.tutorialContainerEl.querySelector("#btn-tut-next")?.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.advanceTutorial();
      });
      this.tutorialContainerEl.querySelector("#btn-tut-skip")?.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.skipTutorial();
      });
    }
    renderModals(state) {
      let modalKey = "";
      if (state.screen === "victory") modalKey = "victory";
      else if (state.screen === "gameover") modalKey = "gameover";
      else if (state.glossaryOpen) modalKey = "glossary";
      else if (state.pendingConcept) modalKey = `concept:${state.pendingConcept}`;
      if (modalKey === "") {
        if (this.renderedModalKey !== "") {
          this.renderedModalKey = "";
          this.modalHost.className = "hidden";
          this.modalHost.innerHTML = "";
        }
        return;
      }
      if (this.renderedModalKey === modalKey) return;
      this.renderedModalKey = modalKey;
      this.modalHost.className = "modal-backdrop";
      if (state.screen === "victory") {
        this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">Mission Accomplished</div>
          <h2 class="modal-title">Master Geophysicist Certified!</h2>
          <p class="modal-body">
            You successfully mapped Io\u2019s 1:2:4 Laplace resonance, measured 100-meter solid rock tides, tracked 300 km sulfur plumes, and protected the probe through Jupiter\u2019s harsh plasma torus!
          </p>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">Research Score</div><div class="value">${state.score}</div></div>
            <div class="stat-box"><div class="label">Hazards Resolved</div><div class="value">${state.hazardsResolved}</div></div>
            <div class="stat-box"><div class="label">Peak Crust Flex</div><div class="value">${state.peakFlexMeters.toFixed(0)} m</div></div>
            <div class="stat-box"><div class="label">Peak Plume</div><div class="value">${state.peakPlumeKm} km</div></div>
          </div>
          <div class="modal-footer">
            <button id="btn-sandbox" class="btn-secondary">Continue Sandbox</button>
            <button id="btn-replay" class="btn-primary" style="font-size:15px; padding:10px 20px;">Play Again</button>
          </div>
        </div>
      `;
        this.modalHost.querySelector("#btn-sandbox")?.addEventListener("click", () => {
          this.sound.playClick();
          this.sim.continueSandbox();
        });
        this.modalHost.querySelector("#btn-replay")?.addEventListener("click", () => {
          this.sound.playSuccess();
          this.sim.restartMission();
        });
        return;
      }
      if (state.screen === "gameover") {
        this.modalHost.innerHTML = `
        <div class="modal-card" style="border-color:#ff4757;">
          <div class="modal-tag" style="color:#ff6b6b;">Telemetry Lost</div>
          <h2 class="modal-title" style="color:#ff6b6b;">Research Probe Offline</h2>
          <p class="modal-body">
            Jupiter\u2019s intense radiation and Io\u2019s volcanic hazards overwhelmed the observatory probe. Recalibrate your instruments and launch a fresh survey!
          </p>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">Research Data</div><div class="value">${Math.round(state.researchProgress)}%</div></div>
            <div class="stat-box"><div class="label">Hazards Resolved</div><div class="value">${state.hazardsResolved}</div></div>
          </div>
          <div class="modal-footer">
            <button id="btn-retry" class="btn-primary" style="font-size:15px; padding:10px 22px;">Relaunch Probe</button>
          </div>
        </div>
      `;
        this.modalHost.querySelector("#btn-retry")?.addEventListener("click", () => {
          this.sound.playSuccess();
          this.sim.restartMission();
        });
        return;
      }
      if (state.glossaryOpen) {
        const items = Object.keys(EDUCATION_CONCEPTS).map((id) => {
          const c = EDUCATION_CONCEPTS[id];
          return `
            <div class="glossary-item">
              <h4>${c.title}</h4>
              <p>${c.summary}</p>
            </div>
          `;
        }).join("");
        this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">K\u201312 Science Field Guide</div>
          <h2 class="modal-title">Io Geophysics Glossary</h2>
          <div class="glossary-list">${items}</div>
          <div class="modal-footer">
            <button id="btn-close-glossary" class="btn-primary" style="font-size:15px; padding:10px 22px;">Back to Observatory</button>
          </div>
        </div>
      `;
        this.modalHost.querySelector("#btn-close-glossary")?.addEventListener("click", () => {
          this.sound.playClick();
          this.sim.openGlossary(false);
        });
        return;
      }
      if (state.pendingConcept) {
        const concept = EDUCATION_CONCEPTS[state.pendingConcept];
        this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">Science Discovery \u2022 ${concept.category}</div>
          <h2 class="modal-title">${concept.title}</h2>
          <p class="modal-body">${concept.summary}</p>
          <div class="modal-science-box">
            <strong>Real-World Science:</strong> ${concept.realWorldScience}
          </div>
          <div class="modal-footer">
            <button id="btn-dismiss-concept" class="btn-primary" style="font-size:15px; padding:10px 22px;">Got It!</button>
          </div>
        </div>
      `;
        this.modalHost.querySelector("#btn-dismiss-concept")?.addEventListener("click", () => {
          this.sound.playClick();
          this.sim.dismissConcept();
        });
      }
    }
    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("show");
      if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, 3200);
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sim = new SimulationEngine();
    const sound = new SoundController();
    void sound.preload();
    sim.on("hazardStarted", () => sound.playAlert());
    sim.on("hazardResolved", () => sound.playSuccess());
    sim.on("hazardFailed", () => sound.playDamage());
    sim.on("phaseAdvanced", () => sound.playSuccess());
    sim.on("eruptionPulse", () => sound.playEruption());
    sim.on("shieldBoosted", () => sound.playShield());
    sim.on("victory", () => sound.playSuccess());
    sim.on("gameover", () => sound.playDamage());
    const unlockOnce = () => {
      sound.unlockAndStartBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const scene = new SimulationScene();
    scene.bindEngine(sim, () => sound.playSuccess());
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0d0b14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    new HudController(sim, sound);
    window.addEventListener("keydown", (e) => {
      if (sim.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        sound.unlockAndStartBgm();
        sound.playSuccess();
        sim.startMission(false);
        return;
      }
      if (sim.state.screen !== "playing") return;
      if (e.key === "1") sim.setViewMode("orbital");
      else if (e.key === "2") sim.setViewMode("surface");
      else if (e.key === "3") sim.setViewMode("split");
      else if (e.key === " ") {
        e.preventDefault();
        sim.togglePause();
      } else if (e.key.toLowerCase() === "s") {
        sim.toggleShieldBoost(true);
      } else if (e.key.toLowerCase() === "e") {
        sim.ventCrustalFissure();
        sim.triggerPlumeEvacuation();
      } else if (e.key === "Escape") {
        if (sim.state.glossaryOpen) sim.openGlossary(false);
        else if (sim.state.pendingConcept) sim.dismissConcept();
      }
    });
    window.game = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen,
          score: s.score,
          lives: Math.ceil(s.probeIntegrity / 25),
          phase: s.phaseIndex + 1,
          researchProgress: Math.round(s.researchProgress),
          tidalFlexMeters: s.tidalFlexMeters,
          maxPlumeKm: s.maxPlumeKm,
          activeVolcanoes: s.activeVolcanoes,
          viewMode: s.viewMode,
          activeHazard: s.activeHazard ? s.activeHazard.type : null,
          player: {
            probeIntegrity: s.probeIntegrity,
            eccentricity: s.eccentricity,
            resonancePull: s.resonancePull
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setTimeScale(0);
      },
      resume() {
        sim.setTimeScale(1);
      },
      startMission() {
        sim.startMission(true);
      },
      setView(mode) {
        sim.setViewMode(mode);
      },
      triggerHazard(type) {
        sim.triggerHazard(type);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpuOUJhUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc3lzdGVtcy9zaW11bGF0aW9uLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1NpbXVsYXRpb25TY2VuZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBTaW11bGF0aW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaW11bGF0aW9uU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgeyBIYXphcmRUeXBlLCBWaWV3TW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBpZiBmb250cyBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBTaW11bGF0aW9uRW5naW5lKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICAvLyBXaXJlIHNpbXVsYXRpb24gYXVkaW8gY3Vlc1xuICBzaW0ub24oJ2hhemFyZFN0YXJ0ZWQnLCAoKSA9PiBzb3VuZC5wbGF5QWxlcnQoKSk7XG4gIHNpbS5vbignaGF6YXJkUmVzb2x2ZWQnLCAoKSA9PiBzb3VuZC5wbGF5U3VjY2VzcygpKTtcbiAgc2ltLm9uKCdoYXphcmRGYWlsZWQnLCAoKSA9PiBzb3VuZC5wbGF5RGFtYWdlKCkpO1xuICBzaW0ub24oJ3BoYXNlQWR2YW5jZWQnLCAoKSA9PiBzb3VuZC5wbGF5U3VjY2VzcygpKTtcbiAgc2ltLm9uKCdlcnVwdGlvblB1bHNlJywgKCkgPT4gc291bmQucGxheUVydXB0aW9uKCkpO1xuICBzaW0ub24oJ3NoaWVsZEJvb3N0ZWQnLCAoKSA9PiBzb3VuZC5wbGF5U2hpZWxkKCkpO1xuICBzaW0ub24oJ3ZpY3RvcnknLCAoKSA9PiBzb3VuZC5wbGF5U3VjY2VzcygpKTtcbiAgc2ltLm9uKCdnYW1lb3ZlcicsICgpID0+IHNvdW5kLnBsYXlEYW1hZ2UoKSk7XG5cbiAgLy8gVW5sb2NrIGF1ZGlvIG9uIGFueSBmaXJzdCBwb2ludGVyL2tleWJvYXJkIGludGVyYWN0aW9uXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IFNpbXVsYXRpb25TY2VuZSgpO1xuICBzY2VuZS5iaW5kRW5naW5lKHNpbSwgKCkgPT4gc291bmQucGxheVN1Y2Nlc3MoKSk7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGQwYjE0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBzb3VuZCk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGdlb3BoeXNpY2lzdHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlTdWNjZXNzKCk7XG4gICAgICBzaW0uc3RhcnRNaXNzaW9uKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUua2V5ID09PSAnMScpIHNpbS5zZXRWaWV3TW9kZSgnb3JiaXRhbCcpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHNpbS5zZXRWaWV3TW9kZSgnc3VyZmFjZScpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHNpbS5zZXRWaWV3TW9kZSgnc3BsaXQnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdzJykge1xuICAgICAgc2ltLnRvZ2dsZVNoaWVsZEJvb3N0KHRydWUpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2UnKSB7XG4gICAgICBzaW0udmVudENydXN0YWxGaXNzdXJlKCk7XG4gICAgICBzaW0udHJpZ2dlclBsdW1lRXZhY3VhdGlvbigpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAoc2ltLnN0YXRlLmdsb3NzYXJ5T3Blbikgc2ltLm9wZW5HbG9zc2FyeShmYWxzZSk7XG4gICAgICBlbHNlIGlmIChzaW0uc3RhdGUucGVuZGluZ0NvbmNlcHQpIHNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzID0gc2ltLnN0YXRlO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLmNlaWwocy5wcm9iZUludGVncml0eSAvIDI1KSxcbiAgICAgICAgcGhhc2U6IHMucGhhc2VJbmRleCArIDEsXG4gICAgICAgIHJlc2VhcmNoUHJvZ3Jlc3M6IE1hdGgucm91bmQocy5yZXNlYXJjaFByb2dyZXNzKSxcbiAgICAgICAgdGlkYWxGbGV4TWV0ZXJzOiBzLnRpZGFsRmxleE1ldGVycyxcbiAgICAgICAgbWF4UGx1bWVLbTogcy5tYXhQbHVtZUttLFxuICAgICAgICBhY3RpdmVWb2xjYW5vZXM6IHMuYWN0aXZlVm9sY2Fub2VzLFxuICAgICAgICB2aWV3TW9kZTogcy52aWV3TW9kZSxcbiAgICAgICAgYWN0aXZlSGF6YXJkOiBzLmFjdGl2ZUhhemFyZCA/IHMuYWN0aXZlSGF6YXJkLnR5cGUgOiBudWxsLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBwcm9iZUludGVncml0eTogcy5wcm9iZUludGVncml0eSxcbiAgICAgICAgICBlY2NlbnRyaWNpdHk6IHMuZWNjZW50cmljaXR5LFxuICAgICAgICAgIHJlc29uYW5jZVB1bGw6IHMucmVzb25hbmNlUHVsbCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0VGltZVNjYWxlKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFRpbWVTY2FsZSgxKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIHNpbS5zdGFydE1pc3Npb24odHJ1ZSk7XG4gICAgfSxcbiAgICBzZXRWaWV3KG1vZGU6IFZpZXdNb2RlKSB7XG4gICAgICBzaW0uc2V0Vmlld01vZGUobW9kZSk7XG4gICAgfSxcbiAgICB0cmlnZ2VySGF6YXJkKHR5cGU6IEhhemFyZFR5cGUpIHtcbiAgICAgIHNpbS50cmlnZ2VySGF6YXJkKHR5cGUpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IENvbmNlcHRJZCwgRWR1Y2F0aW9uQ29uY2VwdCwgTWlzc2lvblBoYXNlLCBUdXRvcmlhbFN0ZXAsIFZvbGNhbm9Ob2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRURVQ0FUSU9OX0NPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBFZHVjYXRpb25Db25jZXB0PiA9IHtcbiAgbGFwbGFjZV9yZXNvbmFuY2U6IHtcbiAgICBpZDogJ2xhcGxhY2VfcmVzb25hbmNlJyxcbiAgICBjYXRlZ29yeTogJ09yYml0YWwgTWVjaGFuaWNzJyxcbiAgICB0aXRsZTogJzE6Mjo0IExhcGxhY2UgT3JiaXRhbCBSZXNvbmFuY2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlcnkgdGltZSBHYW55bWVkZSBvcmJpdHMgSnVwaXRlciBvbmNlLCBFdXJvcGEgb3JiaXRzIHR3aWNlLCBhbmQgSW8gb3JiaXRzIGZvdXIgdGltZXMuIEJlY2F1c2UgdGhleSBsaW5lIHVwIGluIHRoZSBzYW1lIHNwb3RzIGFnYWluIGFuZCBhZ2FpbiwgRXVyb3BhIGFuZCBHYW55bWVkZSBnaXZlIElvIHJoeXRobWljIGdyYXZpdGF0aW9uYWwgdHVnc1x1MjAxNGp1c3QgbGlrZSBwdXNoaW5nIGEgZnJpZW5kIG9uIGEgc3dpbmcgYXQgdGhlIGV4YWN0IHJpZ2h0IG1vbWVudCEnLFxuICAgIHJlYWxXb3JsZFNjaWVuY2U6XG4gICAgICAnV2l0aG91dCBFdXJvcGEgYW5kIEdhbnltZWRlIHB1bGxpbmcgb24gaXQsIElvXHUyMDE5cyBvcmJpdCB3b3VsZCBiZWNvbWUgYSBzbW9vdGggY2lyY2xlIGFuZCBpdHMgdm9sY2Fub2VzIHdvdWxkIGV2ZW50dWFsbHkgZnJlZXplIHNvbGlkLiBUaGUgMToyOjQgcmVzb25hbmNlIGtlZXBzIElvXHUyMDE5cyBvcmJpdCBzbGlnaHRseSBvdmFsIChlY2NlbnRyaWMpLicsXG4gIH0sXG4gIHRpZGFsX2ZsZXhpbmc6IHtcbiAgICBpZDogJ3RpZGFsX2ZsZXhpbmcnLFxuICAgIGNhdGVnb3J5OiAnUGxhbmV0YXJ5IEdlb3BoeXNpY3MnLFxuICAgIHRpdGxlOiAnVGlkYWwgRmxleGluZzogMTAwLU1ldGVyIFJvY2sgVGlkZXMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQmVjYXVzZSBJb1x1MjAxOXMgb3JiaXQgaXMgb3ZhbCwgSnVwaXRlclx1MjAxOXMgY29sb3NzYWwgZ3Jhdml0eSBwdWxscyBoYXJkZXIgd2hlbiBJbyBzd2luZ3MgY2xvc2VyIGFuZCByZWxheGVzIHdoZW4gSW8gc3dpbmdzIGZhcnRoZXIgYXdheS4gVGhpcyBzcXVlZXplcyBhbmQgc3RyZXRjaGVzIElvIGxpa2Ugd2FybSBjbGF5LCBiZW5kaW5nIGl0cyBzb2xpZCByb2NrIGNydXN0IHVwIGFuZCBkb3duIGJ5IHVwIHRvIDEwMCBtZXRlcnMgZXZlcnkgNDIgaG91cnMhJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ1RoYXQgY29uc3RhbnQgYmVuZGluZyBjcmVhdGVzIGVub3Jtb3VzIGZyaWN0aW9uIGRlZXAgdW5kZXJncm91bmRcdTIwMTRhIHByb2Nlc3MgY2FsbGVkIHRpZGFsIGhlYXRpbmdcdTIwMTRnZW5lcmF0aW5nIH4xMDAgdGVyYXdhdHRzIG9mIHBvd2VyLCBlbm91Z2ggdG8gbWVsdCByb2NrIGludG8gYSBnbG9iYWwgbWFnbWEgb2NlYW4uJyxcbiAgfSxcbiAgdm9sY2FuaWNfcGx1bWVzOiB7XG4gICAgaWQ6ICd2b2xjYW5pY19wbHVtZXMnLFxuICAgIGNhdGVnb3J5OiAnVm9sY2Fub2xvZ3knLFxuICAgIHRpdGxlOiAnNDAwIFN1bGZ1ciBWb2xjYW5vZXMgJiBVbWJyZWxsYSBQbHVtZXMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSW8gaXMgdGhlIG1vc3Qgdm9sY2FuaWNhbGx5IGFjdGl2ZSB3b3JsZCBpbiBvdXIgU29sYXIgU3lzdGVtLCB3aXRoIG92ZXIgNDAwIGFjdGl2ZSB2b2xjYW5vZXMhIEJlY2F1c2UgSW8gaGFzIGFsbW9zdCBubyBhdG1vc3BoZXJlIGFuZCB3ZWFrIGdyYXZpdHksIGVydXB0aW9ucyBibGFzdCBzdWxmdXIgZ2FzIGFuZCBmcm9zdCB1cCB0byAzMDAga20gaW50byBzcGFjZSBiZWZvcmUgcmFpbmluZyBiYWNrIGRvd24gaW4gZ2lhbnQgdW1icmVsbGEtc2hhcGVkIGFyY3MuJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ1N1bGZ1ciBjb21wb3VuZHMgcGFpbnQgSW9cdTIwMTlzIHN1cmZhY2UgaW4gdml2aWQgeWVsbG93cywgb3JhbmdlcywgcmVkcywgYW5kIGJsYWNrIGJhc2FsdGljIGxhdmEgZmxvd3MuIFZvbGNhbm9lcyBsaWtlIFBlbGUsIFR2YXNodGFyLCBhbmQgTG9raSBQYXRlcmEgYXJlIG1vbml0b3JlZCBieSByZWFsIHBsYW5ldGFyeSBzY2llbnRpc3RzLicsXG4gIH0sXG4gIHBsYXNtYV90b3J1czoge1xuICAgIGlkOiAncGxhc21hX3RvcnVzJyxcbiAgICBjYXRlZ29yeTogJ1NwYWNlIFdlYXRoZXInLFxuICAgIHRpdGxlOiAnSW9cdTIwMTlzIFBsYXNtYSBUb3J1cyAmIEp1cGl0ZXJcdTIwMTlzIEF1cm9yYXMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlcnkgc2Vjb25kLCBJb1x1MjAxOXMgdm9sY2Fub2VzIGxlYWsgYWJvdXQgMSB0b24gb2Ygc3VsZnVyIGFuZCBveHlnZW4gZ2FzIGludG8gc3BhY2UuIEp1cGl0ZXJcdTIwMTlzIGZhc3Qtc3Bpbm5pbmcgbWFnbmV0aWMgZmllbGQgc3RyaXBzIGVsZWN0cm9ucyBmcm9tIHRoaXMgZ2FzLCB0dXJuaW5nIGl0IGludG8gYSBnbG93aW5nIGRvbnV0LXNoYXBlZCByaW5nIGNhbGxlZCB0aGUgSW8gUGxhc21hIFRvcnVzIScsXG4gICAgcmVhbFdvcmxkU2NpZW5jZTpcbiAgICAgICdBbiBpbnZpc2libGUgZWxlY3RyaWMgaGlnaHdheSAodGhlIElvIEZsdXggVHViZSkgY2FycmllcyBtaWxsaW9ucyBvZiBhbXBzIG9mIGN1cnJlbnQgZnJvbSB0aGUgcGxhc21hIHRvcnVzIHN0cmFpZ2h0IGludG8gSnVwaXRlclx1MjAxOXMgcG9sZXMsIHBvd2VyaW5nIHBlcm1hbmVudCwgYmxhemluZyBhdXJvcmFzIGJpZ2dlciB0aGFuIEVhcnRoLicsXG4gIH0sXG4gIGNydXN0YWxfZmlzc3VyZToge1xuICAgIGlkOiAnY3J1c3RhbF9maXNzdXJlJyxcbiAgICBjYXRlZ29yeTogJ0hhemFyZCBSZXNwb25zZScsXG4gICAgdGl0bGU6ICdDcnVzdGFsIEZpc3N1cmUgRXZlbnQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXh0cmVtZSB0aWRhbCBmbGV4aW5nIGNhbiBjcmFjayBJb1x1MjAxOXMgcm9ja3kgY3J1c3Qgb3BlbiwgcmVsZWFzaW5nIHN1ZGRlbiBtYWdtYSB2ZW50cyBhbmQgc2Vpc21pYyBzaG9ja3dhdmVzLiBHZW9waHlzaWNpc3RzIGRlcGxveSBwcmVzc3VyZS1yZWxpZWYgdGVsZW1ldHJ5IHByb3RvY29scyB0byBzdGFiaWxpemUgbW9uaXRvcmluZyBzdGF0aW9ucy4nLFxuICAgIHJlYWxXb3JsZFNjaWVuY2U6XG4gICAgICAnUmVhbCBsYXZhIGN1cnRhaW5zIG9uIElvIGNhbiBzdHJldGNoIGZvciB0ZW5zIG9mIGtpbG9tZXRlcnMgYWxvbmcgdGVjdG9uaWMgZnJhY3R1cmVzLCBnbG93aW5nIGJyaWdodGVyIHRoYW4gYW55IHZvbGNhbm8gb24gRWFydGggaW4gaW5mcmFyZWQgdGVsZXNjb3BlIGltYWdlcy4nLFxuICB9LFxuICByYWRpYXRpb25fc3VyZ2U6IHtcbiAgICBpZDogJ3JhZGlhdGlvbl9zdXJnZScsXG4gICAgY2F0ZWdvcnk6ICdIYXJkd2FyZSBQcm90ZWN0aW9uJyxcbiAgICB0aXRsZTogJ0pvdmlhbiBSYWRpYXRpb24gU3VyZ2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSnVwaXRlclx1MjAxOXMgbWFnbmV0aWMgZmllbGQgdHJhcHMgaGlnaC1lbmVyZ3kgY2hhcmdlZCBwYXJ0aWNsZXMgYXJvdW5kIElvXHUyMDE5cyBvcmJpdC4gRHVyaW5nIGEgcmFkaWF0aW9uIHN1cmdlLCB5b3UgbXVzdCByZXJvdXRlIHByb2JlIHBvd2VyIHRvIGVsZWN0cm9tYWduZXRpYyBzaGllbGRzIHNvIGRlbGljYXRlIGVsZWN0cm9uaWNzIGRvIG5vdCBmcnkhJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ05BU0FcdTIwMTlzIEdhbGlsZW8gYW5kIEp1bm8gc3BhY2VjcmFmdCBoYWQgdG8gY2FycnkgdGhpY2sgdGl0YW5pdW0gcmFkaWF0aW9uIHZhdWx0cyBqdXN0IHRvIHN1cnZpdmUgYnJpZWYgZmx5YnlzIG5lYXIgSW9cdTIwMTlzIGludGVuc2UgcmFkaWF0aW9uIGJlbHRzLicsXG4gIH0sXG4gIHNpZ25hbF9yZWJvb3Q6IHtcbiAgICBpZDogJ3NpZ25hbF9yZWJvb3QnLFxuICAgIGNhdGVnb3J5OiAnRGVlcC1TcGFjZSBDb21tcycsXG4gICAgdGl0bGU6ICdQbGFzbWEgVG9ydXMgU2lnbmFsIFJlYm9vdCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdEZW5zZSBjbG91ZHMgb2YgY2hhcmdlZCBzdWxmdXIgaW9ucyBpbiB0aGUgcGxhc21hIHRvcnVzIHNjcmFtYmxlIHJhZGlvIHdhdmVzLiBUdW5lIHRoZSBmcmVxdWVuY3kgc2xpZGVyIGludG8gdGhlIGNsZWFyIGxvY2sgYmFuZCB0byByZS1lc3RhYmxpc2ggeW91ciBzYXRlbGxpdGUgdGVsZW1ldHJ5IGxpbmsuJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ0RlZXAtc3BhY2UgZW5naW5lZXJzIHVzZSB0aGUgRGVlcCBTcGFjZSBOZXR3b3JrIChEU04pIHRvIHRyYWNrIGZyZXF1ZW5jeSBzaGlmdHMgYW5kIGN1dCB0aHJvdWdoIHBsYW5ldGFyeSBwbGFzbWEgaW50ZXJmZXJlbmNlIG92ZXIgNjAwIG1pbGxpb24ga20gYXdheS4nLFxuICB9LFxuICByZXNvbmFuY2Vfc2hpZnQ6IHtcbiAgICBpZDogJ3Jlc29uYW5jZV9zaGlmdCcsXG4gICAgY2F0ZWdvcnk6ICdPcmJpdGFsIER5bmFtaWNzJyxcbiAgICB0aXRsZTogJ1Jlc29uYW5jZSBTaGlmdCBQZXJ0dXJiYXRpb24nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBzdHJvbmcgdGhyZWUtbW9vbiBjb25qdW5jdGlvbiBoYXMgbnVkZ2VkIElvXHUyMDE5cyBvcmJpdGFsIHBhcmFtZXRlcnMgb3V0IG9mIGNhbGlicmF0aW9uISBSZS10dW5lIHlvdXIgRWNjZW50cmljaXR5IGFuZCBSZXNvbmFuY2UgUHVsbCBzbGlkZXJzIGJhY2sgaW50byB0aGUgaGlnaGxpZ2h0ZWQgZ3JlZW4gdGFyZ2V0IGJhbmQuJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ092ZXIgbWlsbGlvbnMgb2YgeWVhcnMsIElvLCBFdXJvcGEsIGFuZCBHYW55bWVkZSBleGNoYW5nZSB0aW55IGFtb3VudHMgb2Ygb3JiaXRhbCBlbmVyZ3ksIGNhdXNpbmcgSW9cdTIwMTlzIHRpZGFsIGhlYXRpbmcgdG8gd2F4IGFuZCB3YW5lIGluIHJoeXRobWljIGN5Y2xlcy4nLFxuICB9LFxuICBwbHVtZV9zdXJnZToge1xuICAgIGlkOiAncGx1bWVfc3VyZ2UnLFxuICAgIGNhdGVnb3J5OiAnRW1lcmdlbmN5IE9wZXJhdGlvbnMnLFxuICAgIHRpdGxlOiAnTWVnYS1QbHVtZSBTdXJnZSAoPjMwMCBrbSknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBnaWFudCBjYWxkZXJhIGVydXB0aW9uIGhhcyBkb3VibGVkIHBsdW1lIGhlaWdodCwgaHVybGluZyB2b2xjYW5pYyBkZWJyaXMgaGlnaCBpbnRvIG9yYml0YWwgbGFuZXMhIFRyaWdnZXIgYW4gaW1tZWRpYXRlIFBsdW1lIEV2YWN1YXRpb24gQWxlcnQgdG8gbW92ZSBzdXJ2ZXkgZHJvbmVzIG91dCBvZiB0aGUgYmxhc3QgdW1icmVsbGEuJyxcbiAgICByZWFsV29ybGRTY2llbmNlOlxuICAgICAgJ0luIDIwMDcsIHRoZSBOZXcgSG9yaXpvbnMgc3BhY2VjcmFmdCBwaG90b2dyYXBoZWQgYSAzMzAta2lsb21ldGVyLXRhbGwgdW1icmVsbGEgcGx1bWUgZXJ1cHRpbmcgZnJvbSBJb1x1MjAxOXMgVHZhc2h0YXIgdm9sY2Fub1x1MjAxNG1vcmUgdGhhbiAzNSB0aW1lcyB0YWxsZXIgdGhhbiBNb3VudCBFdmVyZXN0IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICd3ZWxjb21lJyxcbiAgICBzdGVwTGFiZWw6ICdTdGVwIDEgb2YgNCBcdTIwMjIgTWlzc2lvbiBCcmllZmluZycsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBJbyBPYnNlcnZhdG9yeSEnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ1lvdSBhcmUgYSB0aWRhbC12b2xjYW5pc20gZ2VvcGh5c2ljaXN0IG1vbml0b3JpbmcgSnVwaXRlclx1MjAxOXMgbW9vbiBJby4gV2F0Y2ggSW8sIEV1cm9wYSwgYW5kIEdhbnltZWRlIG9yYml0IGluIGEgMToyOjQgTGFwbGFjZSByZXNvbmFuY2VcdTIwMTRub3RpY2UgdGhlIGdvbGRlbiBncmF2aXR5IGJlYW1zIHdoZW5ldmVyIHRoZXkgYWxpZ24hJyxcbiAgICBoaW50OiAnQ2xpY2sgXCJOZXh0XCIgdG8gYmVnaW4gdHVuaW5nIElvXHUyMDE5cyBvcmJpdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dW5lX29yYml0JyxcbiAgICBzdGVwTGFiZWw6ICdTdGVwIDIgb2YgNCBcdTIwMjIgVGlkYWwgSGVhdGluZycsXG4gICAgdGl0bGU6ICdUdW5lIEVjY2VudHJpY2l0eSAmIFJlc29uYW5jZScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnRHJhZyB0aGUgT3JiaXRhbCBFY2NlbnRyaWNpdHkgYW5kIExhcGxhY2UgUmVzb25hbmNlIHNsaWRlcnMgYXQgdGhlIGJvdHRvbSBpbnRvIHRoZSBncmVlbiB0YXJnZXQgYmFuZHMuIFRoaXMga25lYWRzIElvXHUyMDE5cyByb2NreSBjcnVzdCB1cCB0byB+OTBcdTIwMTMxMDAgbWV0ZXJzIGFuZCBwb3dlcnMgaXRzIDQwMCBzdWxmdXIgdm9sY2Fub2VzIScsXG4gICAgaGludDogJ0FkanVzdCBib3RoIHNsaWRlcnMgaW50byB0aGUgZ3JlZW4gem9uZSAob3IgY2xpY2sgTmV4dCB3aGVuIHJlYWR5KS4nLFxuICAgIGNoZWNrQ29tcGxldGU6IChzKSA9PiBzLmluT3B0aW1hbFpvbmUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luc3BlY3RfY3J1c3QnLFxuICAgIHN0ZXBMYWJlbDogJ1N0ZXAgMyBvZiA0IFx1MjAyMiBDcnVzdGFsIEZsZXhpbmcgJiBQbHVtZXMnLFxuICAgIHRpdGxlOiAnSW5zcGVjdCBJb1x1MjAxOXMgRmxleGluZyBDcnVzdCcsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnVGFwIFwiSW8gQ3J1c3RcIiBvciBcIlNwbGl0XCIgaW4gdGhlIHRvcCBiYXIgdG8gd2F0Y2ggSW9cdTIwMTlzIHNvbGlkIHJvY2sgc3VyZmFjZSBmbGV4IHVwIGFuZCBkb3duIG92ZXIgYSBnbG93aW5nIG1hZ21hIG9jZWFuIHdoaWxlIHVtYnJlbGxhLXNoYXBlZCBzdWxmdXIgcGx1bWVzIHNob290IDMwMCBrbSBpbnRvIHNwYWNlIScsXG4gICAgaGludDogJ1N3aXRjaCB0byBJbyBDcnVzdCBvciBTcGxpdCB2aWV3IHRvIGNvbXBsZXRlIHRoaXMgc3RlcC4nLFxuICAgIGNoZWNrQ29tcGxldGU6IChzKSA9PiBzLnZpZXdNb2RlID09PSAnc3VyZmFjZScgfHwgcy52aWV3TW9kZSA9PT0gJ3NwbGl0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVhZHknLFxuICAgIHN0ZXBMYWJlbDogJ1N0ZXAgNCBvZiA0IFx1MjAyMiBMaXZlIE1vbml0b3JpbmcnLFxuICAgIHRpdGxlOiAnUHJvdGVjdCB0aGUgUHJvYmUgJiBHYXRoZXIgRGF0YScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnS2VlcCBJbyBpbiB0aGUgb3B0aW1hbCB0aWRhbCB6b25lIHRvIGNvbGxlY3QgUmVzZWFyY2ggRGF0YSB1cCB0byAxMDAlLiBSZXNwb25kIHF1aWNrbHkgdG8gdm9sY2FuaWMgZmlzc3VyZXMsIHJhZGlhdGlvbiBzdXJnZXMsIHNpZ25hbCByZWJvb3RzLCByZXNvbmFuY2Ugc2hpZnRzLCBhbmQgcGx1bWUgc3VyZ2VzIScsXG4gICAgaGludDogJ0NsaWNrIFwiQmVnaW4gUmVzZWFyY2hcIiB0byBzdGFydCBmdWxsIG9wZXJhdGlvbnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OX1BIQVNFUzogTWlzc2lvblBoYXNlW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnUGhhc2UgMTogUmVzb25hbmNlIENhbGlicmF0aW9uJyxcbiAgICB0aHJlc2hvbGQ6IDAsXG4gICAgdG9vbFVubG9ja2VkOiAnT3JiaXRhbCBSZXNvbmFuY2UgVHVuZXInLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdLZWVwIEVjY2VudHJpY2l0eSAmIFJlc29uYW5jZSBQdWxsIGluIHRoZSBncmVlbiBiYW5kIHRvIHBvd2VyIElvXHUyMDE5cyAxMDBtIHJvY2sgdGlkZXMuJyxcbiAgICBjb25jZXB0VG9UcmlnZ2VyOiAnbGFwbGFjZV9yZXNvbmFuY2UnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ1BoYXNlIDI6IFBsdW1lIFRlbGVtZXRyeScsXG4gICAgdGhyZXNob2xkOiAyMCxcbiAgICB0b29sVW5sb2NrZWQ6ICdDcnVzdGFsIEZsZXggJiBQbHVtZSBTcGVjdHJvbWV0ZXInLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdNb25pdG9yIDQwMCBhY3RpdmUgc3VsZnVyIHZvbGNhbm9lcyBhbmQgdmVudCBhbnkgc3VkZGVuIENydXN0YWwgRmlzc3VyZXMuJyxcbiAgICBjb25jZXB0VG9UcmlnZ2VyOiAndm9sY2FuaWNfcGx1bWVzJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdQaGFzZSAzOiBQbGFzbWEgVG9ydXMgTWFwcGluZycsXG4gICAgdGhyZXNob2xkOiA0NSxcbiAgICB0b29sVW5sb2NrZWQ6ICdTaGllbGQgUm91dGVyICYgRnJlcXVlbmN5IFR1bmVyJyxcbiAgICBvYmplY3RpdmVUZXh0OiAnVHJhY2UgSW9cdTIwMTlzIGdsb3dpbmcgUGxhc21hIFRvcnVzIGZlZWRpbmcgSnVwaXRlclx1MjAxOXMgYXVyb3JhcyB3aGlsZSB3ZWF0aGVyaW5nIHJhZGlhdGlvbi4nLFxuICAgIGNvbmNlcHRUb1RyaWdnZXI6ICdwbGFzbWFfdG9ydXMnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ1BoYXNlIDQ6IENyaXNpcyBPcGVyYXRpb25zJyxcbiAgICB0aHJlc2hvbGQ6IDcwLFxuICAgIHRvb2xVbmxvY2tlZDogJ09yYml0YWwgRXZhY3VhdGlvbiBCZWFjb24nLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdTdGFiaWxpemUgUmVzb25hbmNlIFNoaWZ0cyBhbmQgTWVnYS1QbHVtZSBTdXJnZXMgdG8gcHJvdGVjdCB5b3VyIHJlc2VhcmNoIHByb2JlLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNCxcbiAgICBuYW1lOiAnUGhhc2UgNTogRmluYWwgQ2VydGlmaWNhdGlvbicsXG4gICAgdGhyZXNob2xkOiA5MCxcbiAgICB0b29sVW5sb2NrZWQ6ICdEZWVwLVNwYWNlIERhdGEgVXBsaW5rJyxcbiAgICBvYmplY3RpdmVUZXh0OiAnUmVhY2ggMTAwJSBSZXNlYXJjaCBEYXRhIHRvIGVhcm4gTWFzdGVyIEdlb3BoeXNpY2lzdCBDZXJ0aWZpY2F0aW9uIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFZvbGNhbm9lcygpOiBWb2xjYW5vTm9kZVtdIHtcbiAgcmV0dXJuIFtcbiAgICB7XG4gICAgICBpZDogJ2xva2knLFxuICAgICAgbmFtZTogJ0xva2kgUGF0ZXJhJyxcbiAgICAgIGFuZ2xlUmFkOiAtMC41NSxcbiAgICAgIHJhZGl1c0ZyYWM6IDAuNjIsXG4gICAgICBiYXNlQWN0aXZpdHk6IDEuMTUsXG4gICAgICBwbHVtZUhlaWdodEttOiAxODAsXG4gICAgICBzdXJnaW5nOiBmYWxzZSxcbiAgICAgIGV2YWN1YXRlZDogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3BlbGUnLFxuICAgICAgbmFtZTogJ1BlbGUnLFxuICAgICAgYW5nbGVSYWQ6IDAuNzIsXG4gICAgICByYWRpdXNGcmFjOiAwLjc0LFxuICAgICAgYmFzZUFjdGl2aXR5OiAxLjI1LFxuICAgICAgcGx1bWVIZWlnaHRLbTogMjQwLFxuICAgICAgc3VyZ2luZzogZmFsc2UsXG4gICAgICBldmFjdWF0ZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0dmFzaHRhcicsXG4gICAgICBuYW1lOiAnVHZhc2h0YXInLFxuICAgICAgYW5nbGVSYWQ6IC0xLjk1LFxuICAgICAgcmFkaXVzRnJhYzogMC43OCxcbiAgICAgIGJhc2VBY3Rpdml0eTogMS4yLFxuICAgICAgcGx1bWVIZWlnaHRLbTogMjYwLFxuICAgICAgc3VyZ2luZzogZmFsc2UsXG4gICAgICBldmFjdWF0ZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwcm9tZXRoZXVzJyxcbiAgICAgIG5hbWU6ICdQcm9tZXRoZXVzJyxcbiAgICAgIGFuZ2xlUmFkOiAyLjM1LFxuICAgICAgcmFkaXVzRnJhYzogMC42OCxcbiAgICAgIGJhc2VBY3Rpdml0eTogMC45NSxcbiAgICAgIHBsdW1lSGVpZ2h0S206IDE1MCxcbiAgICAgIHN1cmdpbmc6IGZhbHNlLFxuICAgICAgZXZhY3VhdGVkOiBmYWxzZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncGlsbGFuJyxcbiAgICAgIG5hbWU6ICdQaWxsYW4gUGF0ZXJhJyxcbiAgICAgIGFuZ2xlUmFkOiAxLjQ4LFxuICAgICAgcmFkaXVzRnJhYzogMC41NixcbiAgICAgIGJhc2VBY3Rpdml0eTogMS4wNSxcbiAgICAgIHBsdW1lSGVpZ2h0S206IDE3MCxcbiAgICAgIHN1cmdpbmc6IGZhbHNlLFxuICAgICAgZXZhY3VhdGVkOiBmYWxzZSxcbiAgICB9LFxuICBdO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBBY3RpdmVIYXphcmQsXG4gIENvbmNlcHRJZCxcbiAgSGF6YXJkVHlwZSxcbiAgU2ltdWxhdGlvblN0YXRlLFxuICBWaWV3TW9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgY3JlYXRlSW5pdGlhbFZvbGNhbm9lcyxcbiAgTUlTU0lPTl9QSEFTRVMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSkgPT4gdm9pZDtcbiAgaGF6YXJkU3RhcnRlZDogKGhhemFyZDogQWN0aXZlSGF6YXJkKSA9PiB2b2lkO1xuICBoYXphcmRSZXNvbHZlZDogKHR5cGU6IEhhemFyZFR5cGUpID0+IHZvaWQ7XG4gIGhhemFyZEZhaWxlZDogKHR5cGU6IEhhemFyZFR5cGUpID0+IHZvaWQ7XG4gIHBoYXNlQWR2YW5jZWQ6IChwaGFzZUluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIGNvbmNlcHRUcmlnZ2VyZWQ6IChjb25jZXB0SWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgZXJ1cHRpb25QdWxzZTogKCkgPT4gdm9pZDtcbiAgc2hpZWxkQm9vc3RlZDogKCkgPT4gdm9pZDtcbiAgdmljdG9yeTogKCkgPT4gdm9pZDtcbiAgZ2FtZW92ZXI6ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IEhBWkFSRF9ST1RBVElPTjogSGF6YXJkVHlwZVtdID0gW1xuICAnY3J1c3RhbF9maXNzdXJlJyxcbiAgJ3JhZGlhdGlvbl9zdXJnZScsXG4gICdzaWduYWxfcmVib290JyxcbiAgJ3Jlc29uYW5jZV9zaGlmdCcsXG4gICdwbHVtZV9zdXJnZScsXG5dO1xuXG5leHBvcnQgY2xhc3MgU2ltdWxhdGlvbkVuZ2luZSBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHVibGljIHN0YXRlOiBTaW11bGF0aW9uU3RhdGU7XG4gIHByaXZhdGUgaGF6YXJkQ3ljbGVJZHggPSAwO1xuICBwcml2YXRlIGVydXB0aW9uQXVkaW9Db29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YXRlKCk6IFNpbXVsYXRpb25TdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHZpZXdNb2RlOiAnb3JiaXRhbCcsXG4gICAgICBzYW5kYm94TW9kZTogZmFsc2UsXG4gICAgICBwYXVzZWQ6IGZhbHNlLFxuICAgICAgdGltZVNjYWxlOiAxLFxuXG4gICAgICBlY2NlbnRyaWNpdHk6IDAuMDAyMiwgLy8gU3RhcnRzIHNsaWdodGx5IGJlbG93IHRhcmdldCBzbyBwbGF5ZXIgdHVuZXMgaW50byBvcHRpbWFsIDAuMDAzNi4uMC4wMDUyXG4gICAgICByZXNvbmFuY2VQdWxsOiA0OCwgLy8gVGFyZ2V0IDY1Li44OCVcbiAgICAgIHRhcmdldEVjY01pbjogMC4wMDM2LFxuICAgICAgdGFyZ2V0RWNjTWF4OiAwLjAwNTQsXG4gICAgICB0YXJnZXRSZXNNaW46IDY1LFxuICAgICAgdGFyZ2V0UmVzTWF4OiA4OCxcblxuICAgICAgc2ltVGltZURheXM6IDAsXG4gICAgICBpb0FuZ2xlOiAwLjM1LFxuICAgICAgZXVyb3BhQW5nbGU6IDIuMjUsXG4gICAgICBnYW55bWVkZUFuZ2xlOiA0LjM1LFxuICAgICAgcHJvYmVBbmdsZTogMS40LFxuICAgICAgY29uanVuY3Rpb25TdHJlbmd0aDogMCxcblxuICAgICAgdGlkYWxGbGV4TWV0ZXJzOiA0MixcbiAgICAgIHRpZGFsSGVhdGluZ1RXOiA0NCxcbiAgICAgIG1hZ21hUHJlc3N1cmU6IDQ2LFxuICAgICAgYWN0aXZlVm9sY2Fub2VzOiAxODAsXG4gICAgICBtYXhQbHVtZUttOiAxMzUsXG4gICAgICBwbGFzbWFUb3J1c0ludGVuc2l0eTogMC40MixcbiAgICAgIGF1cm9yYUludGVuc2l0eTogMC40NSxcbiAgICAgIGluT3B0aW1hbFpvbmU6IGZhbHNlLFxuXG4gICAgICBzaGllbGRQb3dlcjogNDAsXG4gICAgICBzaGllbGRCb29zdGVkOiBmYWxzZSxcbiAgICAgIHByb2JlSW50ZWdyaXR5OiAxMDAsXG4gICAgICBzaWduYWxTdHJlbmd0aDogMTAwLFxuICAgICAgcmVzZWFyY2hQcm9ncmVzczogMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgcGhhc2VJbmRleDogMCxcbiAgICAgIGhhemFyZHNSZXNvbHZlZDogMCxcbiAgICAgIHBlYWtGbGV4TWV0ZXJzOiAwLFxuICAgICAgcGVha1BsdW1lS206IDAsXG5cbiAgICAgIHZvbGNhbm9lczogY3JlYXRlSW5pdGlhbFZvbGNhbm9lcygpLFxuICAgICAgYWN0aXZlSGF6YXJkOiBudWxsLFxuICAgICAgaGF6YXJkQ29vbGRvd246IDExLFxuXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogZmFsc2UsXG4gICAgICB0dXRvcmlhbFN0ZXBJbmRleDogMCxcbiAgICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgICBwZW5kaW5nQ29uY2VwdDogbnVsbCxcbiAgICAgIGdsb3NzYXJ5T3BlbjogZmFsc2UsXG5cbiAgICAgIGxhc3RFdmVudE1lc3NhZ2U6ICcnLFxuICAgICAgbGFzdEV2ZW50Tm9uY2U6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2U2VlbiA9IFsuLi50aGlzLnN0YXRlLnNlZW5Db25jZXB0c107XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMgPSBwcmV2U2VlbjtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gIXNraXBUdXRvcmlhbDtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLmhhemFyZEN5Y2xlSWR4ID0gMDtcbiAgICB0aGlzLnJlY29tcHV0ZUdlb3BoeXNpY3MoMCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0TWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPSAwLjAwNDI7XG4gICAgdGhpcy5zdGF0ZS5yZXNvbmFuY2VQdWxsID0gNzY7XG4gICAgdGhpcy5oYXphcmRDeWNsZUlkeCA9IDA7XG4gICAgdGhpcy5yZWNvbXB1dGVHZW9waHlzaWNzKDApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgY29udGludWVTYW5kYm94KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUuc2FuZGJveE1vZGUgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wb3N0VG9hc3QoJ1NhbmRib3ggTW9kZSBBY3RpdmUgXHUyMDE0IEV4cGVyaW1lbnQgZnJlZWx5IHdpdGggSW9cdTIwMTlzIG9yYml0IScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Vmlld01vZGUobW9kZTogVmlld01vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnZpZXdNb2RlID0gbW9kZTtcbiAgICBpZiAobW9kZSA9PT0gJ3N1cmZhY2UnIHx8IG1vZGUgPT09ICdzcGxpdCcpIHtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgndGlkYWxfZmxleGluZycpO1xuICAgIH1cbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxBdXRvQWR2YW5jZSgpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0RWNjZW50cmljaXR5KHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPSBNYXRoLm1heCgwLjAsIE1hdGgubWluKDAuMDEyLCB2YWwpKTtcbiAgICB0aGlzLnJlY29tcHV0ZUdlb3BoeXNpY3MoMCk7XG4gICAgdGhpcy5jaGVja1Jlc29uYW5jZVNoaWZ0UmVzb2x1dGlvbigpO1xuICAgIHRoaXMuY2hlY2tUdXRvcmlhbEF1dG9BZHZhbmNlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZXNvbmFuY2VQdWxsKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5yZXNvbmFuY2VQdWxsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB2YWwpKTtcbiAgICB0aGlzLnJlY29tcHV0ZUdlb3BoeXNpY3MoMCk7XG4gICAgdGhpcy5jaGVja1Jlc29uYW5jZVNoaWZ0UmVzb2x1dGlvbigpO1xuICAgIHRoaXMuY2hlY2tUdXRvcmlhbEF1dG9BZHZhbmNlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaW1lU2NhbGUoc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudGltZVNjYWxlID0gc2NhbGU7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBzY2FsZSA9PT0gMDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gIXRoaXMuc3RhdGUucGF1c2VkO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkdsb3NzYXJ5KG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmdsb3NzYXJ5T3BlbiA9IG9wZW47XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXBJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwSW5kZXggKz0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5wb3N0VG9hc3QoJ09ic2VydmF0b3J5IE9ubGluZSEgS2VlcCBJbyBpbiB0aGUgZ3JlZW4gdGlkYWwgem9uZS4nKTtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnbGFwbGFjZV9yZXNvbmFuY2UnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIC8vIEdlbnRseSBudWRnZSBpbnRvIGEgZ29vZCBzdGFydGluZyBvcmJpdCBpZiBzdGlsbCB1bnRvdWNoZWRcbiAgICBpZiAoIXRoaXMuc3RhdGUuaW5PcHRpbWFsWm9uZSkge1xuICAgICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPSAwLjAwNDI7XG4gICAgICB0aGlzLnN0YXRlLnJlc29uYW5jZVB1bGwgPSA3NjtcbiAgICAgIHRoaXMucmVjb21wdXRlR2VvcGh5c2ljcygwKTtcbiAgICB9XG4gICAgdGhpcy5wb3N0VG9hc3QoJ1R1dG9yaWFsIFNraXBwZWQgXHUyMDE0IEZ1bGwgR2VvcGh5c2ljaXN0IENvbnRyb2xzIEFjdGl2ZScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHV0b3JpYWxBdXRvQWR2YW5jZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgaWYgKHN0ZXA/LmNoZWNrQ29tcGxldGUgJiYgc3RlcC5jaGVja0NvbXBsZXRlKHRoaXMuc3RhdGUpKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcEluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICB0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0ID0gaWQ7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcmVkJywgaWQpO1xuICB9XG5cbiAgLy8gLS0tIEhhemFyZCBQbGF5ZXIgQWN0aW9ucyAtLS1cblxuICBwdWJsaWMgdmVudENydXN0YWxGaXNzdXJlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGggPSB0aGlzLnN0YXRlLmFjdGl2ZUhhemFyZDtcbiAgICBpZiAoIWggfHwgaC50eXBlICE9PSAnY3J1c3RhbF9maXNzdXJlJyB8fCBoLnJlc29sdmVkKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5yZXNvbHZlQWN0aXZlSGF6YXJkKCdDcnVzdGFsIGZpc3N1cmUgdmVudGVkISBNYWdtYSBwcmVzc3VyZSBzdGFiaWxpemVkLicpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNoaWVsZEJvb3N0KGFjdGl2ZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gYWN0aXZlICE9PSB1bmRlZmluZWQgPyBhY3RpdmUgOiAhdGhpcy5zdGF0ZS5zaGllbGRCb29zdGVkO1xuICAgIHRoaXMuc3RhdGUuc2hpZWxkQm9vc3RlZCA9IG5leHQ7XG4gICAgaWYgKG5leHQpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2hpZWxkQm9vc3RlZCcpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHNldFNpZ25hbEZyZXF1ZW5jeShmcmVxTUh6OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQ7XG4gICAgaWYgKCFoIHx8IGgudHlwZSAhPT0gJ3NpZ25hbF9yZWJvb3QnIHx8IGgucmVzb2x2ZWQpIHJldHVybjtcbiAgICBoLmN1cnJlbnRGcmVxTUh6ID0gZnJlcU1IejtcbiAgICBjb25zdCB0YXJnZXQgPSBoLnRhcmdldEZyZXFNSHogPz8gMTgwO1xuICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyhmcmVxTUh6IC0gdGFyZ2V0KTtcbiAgICB0aGlzLnN0YXRlLnNpZ25hbFN0cmVuZ3RoID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQoMTAwIC0gZGlmZiAqIDEuNCkpO1xuICAgIGlmIChkaWZmIDw9IDUpIHtcbiAgICAgIHRoaXMucmVzb2x2ZUFjdGl2ZUhhemFyZChgVGVsZW1ldHJ5IGxvY2tlZCBhdCAke3RhcmdldH0gTUh6IWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUGx1bWVFdmFjdWF0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGggPSB0aGlzLnN0YXRlLmFjdGl2ZUhhemFyZDtcbiAgICBpZiAoIWggfHwgaC50eXBlICE9PSAncGx1bWVfc3VyZ2UnIHx8IGgucmVzb2x2ZWQpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5zdGF0ZS52b2xjYW5vZXMpIHtcbiAgICAgIGlmICh2LnN1cmdpbmcpIHtcbiAgICAgICAgdi5ldmFjdWF0ZWQgPSB0cnVlO1xuICAgICAgICB2LnN1cmdpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZXNvbHZlQWN0aXZlSGF6YXJkKCdFdmFjdWF0aW9uIGFsZXJ0IHNlbnQhIE9yYml0YWwgZHJvbmVzIGNsZWFyZWQgdGhlIDMwMCBrbSBwbHVtZS4nKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tSZXNvbmFuY2VTaGlmdFJlc29sdXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgaCA9IHRoaXMuc3RhdGUuYWN0aXZlSGF6YXJkO1xuICAgIGlmICghaCB8fCBoLnR5cGUgIT09ICdyZXNvbmFuY2Vfc2hpZnQnIHx8IGgucmVzb2x2ZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5pbk9wdGltYWxab25lKSB7XG4gICAgICB0aGlzLnJlc29sdmVBY3RpdmVIYXphcmQoJ0xhcGxhY2UgcmVzb25hbmNlIHJlLWxvY2tlZCEgVGlkYWwgZmxleGluZyBub21pbmFsLicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUFjdGl2ZUhhemFyZChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQ7XG4gICAgaWYgKCFoKSByZXR1cm47XG4gICAgY29uc3QgdHlwZSA9IGgudHlwZTtcbiAgICBoLnJlc29sdmVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUhhemFyZCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5oYXphcmRzUmVzb2x2ZWQgKz0gMTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDI1MDtcbiAgICB0aGlzLnN0YXRlLnJlc2VhcmNoUHJvZ3Jlc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdGUucmVzZWFyY2hQcm9ncmVzcyArIDcuNSk7XG4gICAgdGhpcy5zdGF0ZS5zaWduYWxTdHJlbmd0aCA9IDEwMDtcbiAgICB0aGlzLnN0YXRlLnNoaWVsZEJvb3N0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmhhemFyZENvb2xkb3duID0gMTQ7XG4gICAgdGhpcy5wb3N0VG9hc3QobWVzc2FnZSk7XG4gICAgdGhpcy5lbWl0KCdoYXphcmRSZXNvbHZlZCcsIHR5cGUpO1xuICAgIHRoaXMuY2hlY2tQaGFzZUFuZFZpY3RvcnkoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIYXphcmQodHlwZTogSGF6YXJkVHlwZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgLy8gUmVzZXQgYW55IHByaW9yIHN1cmdlIGZsYWdzXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMuc3RhdGUudm9sY2Fub2VzKSB7XG4gICAgICB2LnN1cmdpbmcgPSBmYWxzZTtcbiAgICAgIHYuZXZhY3VhdGVkID0gZmFsc2U7XG4gICAgfVxuXG4gICAgbGV0IGhhemFyZDogQWN0aXZlSGF6YXJkO1xuICAgIHN3aXRjaCAodHlwZSkge1xuICAgICAgY2FzZSAnY3J1c3RhbF9maXNzdXJlJzpcbiAgICAgICAgaGF6YXJkID0ge1xuICAgICAgICAgIHR5cGUsXG4gICAgICAgICAgdGl0bGU6ICdDcnVzdGFsIEZpc3N1cmUgRGV0ZWN0ZWQnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ1N1ZGRlbiBtYWdtYSB2ZW50cyBjcmFja2VkIG9wZW4gSW9cdTIwMTlzIGNydXN0ISBWZW50IG1hZ21hIHByZXNzdXJlIGJlZm9yZSBzZWlzbWljIHNob2Nrd2F2ZXMgZGFtYWdlIHNlbnNvcnMuJyxcbiAgICAgICAgICB0aW1lUmVtYWluaW5nOiAxNixcbiAgICAgICAgICBtYXhUaW1lOiAxNixcbiAgICAgICAgICBmaXNzdXJlQW5nbGVSYWQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIE1hdGguUEkgKiAxLjQsXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmVtaXQoJ2VydXB0aW9uUHVsc2UnKTtcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ3JhZGlhdGlvbl9zdXJnZSc6XG4gICAgICAgIGhhemFyZCA9IHtcbiAgICAgICAgICB0eXBlLFxuICAgICAgICAgIHRpdGxlOiAnSm92aWFuIFJhZGlhdGlvbiBTdXJnZScsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnSGlnaC1lbmVyZ3kgcGFydGljbGVzIGZyb20gSnVwaXRlclx1MjAxOXMgbWFnbmV0b3NwaGVyZSBhcmUgc3Bpa2luZyEgQm9vc3QgZWxlY3Ryb21hZ25ldGljIHNoaWVsZHMgYWJvdmUgODAlLicsXG4gICAgICAgICAgdGltZVJlbWFpbmluZzogMTUsXG4gICAgICAgICAgbWF4VGltZTogMTUsXG4gICAgICAgICAgc2hpZWxkVGhyZXNob2xkOiA4MCxcbiAgICAgICAgICByZXNvbHZlZDogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdzaWduYWxfcmVib290Jzoge1xuICAgICAgICBjb25zdCB0YXJnZXRGcmVxID0gMTM1ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogOTApOyAvLyAxMzUuLjIyNSBNSHpcbiAgICAgICAgY29uc3Qgc3RhcnRGcmVxID0gdGFyZ2V0RnJlcSA+IDE4MCA/IDEyNSA6IDIzMDtcbiAgICAgICAgdGhpcy5zdGF0ZS5zaWduYWxTdHJlbmd0aCA9IDIyO1xuICAgICAgICBoYXphcmQgPSB7XG4gICAgICAgICAgdHlwZSxcbiAgICAgICAgICB0aXRsZTogJ1BsYXNtYSBUb3J1cyBTaWduYWwgTG9zcycsXG4gICAgICAgICAgZGVzY3JpcHRpb246IGBDaGFyZ2VkIHN1bGZ1ciBpb25zIHNjcmFtYmxlZCBjb21tcyEgVHVuZSB0aGUgZnJlcXVlbmN5IHNsaWRlciB0byAke3RhcmdldEZyZXF9IE1IeiAoXHUwMEIxNSBNSHopIHRvIGxvY2sgdGhlIHNhdGVsbGl0ZSBsaW5rLmAsXG4gICAgICAgICAgdGltZVJlbWFpbmluZzogMTgsXG4gICAgICAgICAgbWF4VGltZTogMTgsXG4gICAgICAgICAgdGFyZ2V0RnJlcU1IejogdGFyZ2V0RnJlcSxcbiAgICAgICAgICBjdXJyZW50RnJlcU1Iejogc3RhcnRGcmVxLFxuICAgICAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgICAgfTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3Jlc29uYW5jZV9zaGlmdCc6IHtcbiAgICAgICAgLy8gU2hpZnQgdGFyZ2V0IGJhbmQgc2xpZ2h0bHkgYW5kIG51ZGdlIHBsYXllciBzbGlkZXJzIG91dCBvZiB6b25lXG4gICAgICAgIGNvbnN0IHNoaWZ0SGlnaCA9IHRoaXMuc3RhdGUuZWNjZW50cmljaXR5IDwgMC4wMDU1O1xuICAgICAgICB0aGlzLnN0YXRlLnRhcmdldEVjY01pbiA9IHNoaWZ0SGlnaCA/IDAuMDA1MiA6IDAuMDAzMjtcbiAgICAgICAgdGhpcy5zdGF0ZS50YXJnZXRFY2NNYXggPSBzaGlmdEhpZ2ggPyAwLjAwNzIgOiAwLjAwNTA7XG4gICAgICAgIHRoaXMuc3RhdGUudGFyZ2V0UmVzTWluID0gc2hpZnRIaWdoID8gNzAgOiA1ODtcbiAgICAgICAgdGhpcy5zdGF0ZS50YXJnZXRSZXNNYXggPSBzaGlmdEhpZ2ggPyA5MiA6IDgwO1xuICAgICAgICB0aGlzLnN0YXRlLmVjY2VudHJpY2l0eSA9IHNoaWZ0SGlnaCA/IDAuMDAyNCA6IDAuMDA4MjtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvbmFuY2VQdWxsID0gc2hpZnRIaWdoID8gNDUgOiA5NDtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVHZW9waHlzaWNzKDApO1xuICAgICAgICBoYXphcmQgPSB7XG4gICAgICAgICAgdHlwZSxcbiAgICAgICAgICB0aXRsZTogJ0xhcGxhY2UgUmVzb25hbmNlIFNoaWZ0JyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdBIHN0cm9uZyBFdXJvcGEtR2FueW1lZGUgdHVnIHNoaWZ0ZWQgSnVwaXRlclx1MjAxOXMgcHVsbCEgUmUtdHVuZSBFY2NlbnRyaWNpdHkgYW5kIFJlc29uYW5jZSBQdWxsIGludG8gdGhlIG5ldyBncmVlbiB6b25lLicsXG4gICAgICAgICAgdGltZVJlbWFpbmluZzogMTgsXG4gICAgICAgICAgbWF4VGltZTogMTgsXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgY2FzZSAncGx1bWVfc3VyZ2UnOiB7XG4gICAgICAgIGNvbnN0IGNob3NlbiA9IHRoaXMuc3RhdGUudm9sY2Fub2VzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMuc3RhdGUudm9sY2Fub2VzLmxlbmd0aCldO1xuICAgICAgICBjaG9zZW4uc3VyZ2luZyA9IHRydWU7XG4gICAgICAgIGNob3Nlbi5ldmFjdWF0ZWQgPSBmYWxzZTtcbiAgICAgICAgaGF6YXJkID0ge1xuICAgICAgICAgIHR5cGUsXG4gICAgICAgICAgdGl0bGU6IGBNZWdhLVBsdW1lIFN1cmdlOiAke2Nob3Nlbi5uYW1lfWAsXG4gICAgICAgICAgZGVzY3JpcHRpb246IGAke2Nob3Nlbi5uYW1lfVx1MjAxOXMgdW1icmVsbGEgcGx1bWUganVzdCBkb3VibGVkIHBhc3QgMzAwIGttISBTZW5kIGFuIHVyZ2VudCBFdmFjdWF0aW9uIEFsZXJ0IHRvIGNsZWFyIG9yYml0YWwgZHJvbmVzLmAsXG4gICAgICAgICAgdGltZVJlbWFpbmluZzogMTUsXG4gICAgICAgICAgbWF4VGltZTogMTUsXG4gICAgICAgICAgdGFyZ2V0Vm9sY2Fub0lkOiBjaG9zZW4uaWQsXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmVtaXQoJ2VydXB0aW9uUHVsc2UnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQgPSBoYXphcmQ7XG4gICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KHR5cGUpO1xuICAgIHRoaXMuZW1pdCgnaGF6YXJkU3RhcnRlZCcsIGhhemFyZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBwb3N0VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5sYXN0RXZlbnRNZXNzYWdlID0gbWVzc2FnZTtcbiAgICB0aGlzLnN0YXRlLmxhc3RFdmVudE5vbmNlICs9IDE7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWNvbmRzLCAwKSwgMC4xKTtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIGFuaW1hdGUgdGhlIEpvdmlhbiBvcmJpdGFsIGRhbmNlIGdlbnRseSFcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYWR2YW5jZU9yYml0cyhkdCAqIDAuNjUpO1xuICAgICAgdGhpcy5yZWNvbXB1dGVHZW9waHlzaWNzKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnBhdXNlZCB8fCB0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0IHx8IHRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuKSByZXR1cm47XG5cbiAgICBjb25zdCBzY2FsZWREdCA9IGR0ICogdGhpcy5zdGF0ZS50aW1lU2NhbGU7XG4gICAgdGhpcy5hZHZhbmNlT3JiaXRzKHNjYWxlZER0KTtcbiAgICB0aGlzLnJlY29tcHV0ZUdlb3BoeXNpY3Moc2NhbGVkRHQpO1xuXG4gICAgaWYgKHRoaXMuZXJ1cHRpb25BdWRpb0Nvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5lcnVwdGlvbkF1ZGlvQ29vbGRvd24gLT0gZHQ7XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIGNoYXJnaW5nIC8gZHJhaW5pbmdcbiAgICBpZiAodGhpcy5zdGF0ZS5zaGllbGRCb29zdGVkKSB7XG4gICAgICB0aGlzLnN0YXRlLnNoaWVsZFBvd2VyID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLnNoaWVsZFBvd2VyICsgMzggKiBkdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuc2hpZWxkUG93ZXIgPSBNYXRoLm1heCgyNSwgdGhpcy5zdGF0ZS5zaGllbGRQb3dlciAtIDE0ICogZHQpO1xuICAgIH1cblxuICAgIC8vIFJlc2VhcmNoIHByb2dyZXNzICYgc2NvcmUgYWNjcnVhbCAod2hlbiB0dXRvcmlhbCBpc24ndCBibG9ja2luZylcbiAgICBpZiAoIXRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGxpbmtGYWN0b3IgPSB0aGlzLnN0YXRlLnNpZ25hbFN0cmVuZ3RoIC8gMTAwO1xuICAgICAgY29uc3Qgem9uZUJvbnVzID0gdGhpcy5zdGF0ZS5pbk9wdGltYWxab25lID8gMi40IDogMC40NTtcbiAgICAgIGNvbnN0IGdhaW4gPSB6b25lQm9udXMgKiBsaW5rRmFjdG9yICogc2NhbGVkRHQ7XG4gICAgICBpZiAoIXRoaXMuc3RhdGUuc2FuZGJveE1vZGUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNlYXJjaFByb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLnJlc2VhcmNoUHJvZ3Jlc3MgKyBnYWluKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gTWF0aC5yb3VuZChnYWluICogMTgpO1xuXG4gICAgICAvLyBVcGRhdGUgYWN0aXZlIGhhemFyZCBvciBzY2hlZHVsZSBuZXh0IG9uZVxuICAgICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlSGF6YXJkKSB7XG4gICAgICAgIHRoaXMudXBkYXRlQWN0aXZlSGF6YXJkKGR0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUuaGF6YXJkQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmhhemFyZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICBjb25zdCBuZXh0VHlwZSA9IEhBWkFSRF9ST1RBVElPTlt0aGlzLmhhemFyZEN5Y2xlSWR4ICUgSEFaQVJEX1JPVEFUSU9OLmxlbmd0aF07XG4gICAgICAgICAgdGhpcy5oYXphcmRDeWNsZUlkeCArPSAxO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckhhemFyZChuZXh0VHlwZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5jaGVja1BoYXNlQW5kVmljdG9yeSgpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VPcmJpdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFRydWUgMToyOjQgTGFwbGFjZSByZXNvbmFuY2UgYW5ndWxhciB2ZWxvY2l0aWVzXG4gICAgLy8gSW8gY29tcGxldGVzIDEgb3JiaXQgKDEuNzY5IEVhcnRoIGRheXMpIGV2ZXJ5IH44IHNlY29uZHMgYXQgMXggc3BlZWRcbiAgICBjb25zdCBpb09tZWdhID0gKE1hdGguUEkgKiAyKSAvIDguMDtcbiAgICBjb25zdCBldXJvcGFPbWVnYSA9IGlvT21lZ2EgLyAyLjA7XG4gICAgY29uc3QgZ2FueW1lZGVPbWVnYSA9IGlvT21lZ2EgLyA0LjA7XG5cbiAgICB0aGlzLnN0YXRlLnNpbVRpbWVEYXlzICs9IGR0ICogKDEuNzY5IC8gOC4wKTtcbiAgICB0aGlzLnN0YXRlLmlvQW5nbGUgPSAodGhpcy5zdGF0ZS5pb0FuZ2xlICsgaW9PbWVnYSAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgdGhpcy5zdGF0ZS5ldXJvcGFBbmdsZSA9ICh0aGlzLnN0YXRlLmV1cm9wYUFuZ2xlICsgZXVyb3BhT21lZ2EgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIHRoaXMuc3RhdGUuZ2FueW1lZGVBbmdsZSA9ICh0aGlzLnN0YXRlLmdhbnltZWRlQW5nbGUgKyBnYW55bWVkZU9tZWdhICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICB0aGlzLnN0YXRlLnByb2JlQW5nbGUgPSAodGhpcy5zdGF0ZS5wcm9iZUFuZ2xlICsgaW9PbWVnYSAqIDEuMzUgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgLy8gTWVhc3VyZSBJby1FdXJvcGEgYW5kIElvLUdhbnltZWRlIGNvbmp1bmN0aW9uIGFsaWdubWVudCAoMC4uMSlcbiAgICBjb25zdCBkSUUgPSBNYXRoLmFicyhNYXRoLmNvcygodGhpcy5zdGF0ZS5pb0FuZ2xlIC0gdGhpcy5zdGF0ZS5ldXJvcGFBbmdsZSkgLyAyKSk7XG4gICAgY29uc3QgZElHID0gTWF0aC5hYnMoTWF0aC5jb3MoKHRoaXMuc3RhdGUuaW9BbmdsZSAtIHRoaXMuc3RhdGUuZ2FueW1lZGVBbmdsZSkgLyAyKSk7XG4gICAgY29uc3QgcmF3QWxpZ24gPSBNYXRoLm1heChNYXRoLnBvdyhkSUUsIDEwKSwgTWF0aC5wb3coZElHLCAxMCkpO1xuICAgIHRoaXMuc3RhdGUuY29uanVuY3Rpb25TdHJlbmd0aCA9IHJhd0FsaWduICogKHRoaXMuc3RhdGUucmVzb25hbmNlUHVsbCAvIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUdlb3BoeXNpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVjY05vcm0gPSB0aGlzLnN0YXRlLmVjY2VudHJpY2l0eSAvIDAuMDA0MTsgLy8gMS4wID0gcmVhbCBJb1xuICAgIGNvbnN0IHJlc0ZhY3RvciA9IDAuMjUgKyAwLjk1ICogKHRoaXMuc3RhdGUucmVzb25hbmNlUHVsbCAvIDEwMCk7XG5cbiAgICAvLyBUaWRhbCBmbGV4aW5nIHBlYWtzIG5lYXIgMTAwbSBhdCByZWFsIElvIGVjY2VudHJpY2l0eSArIHN0cm9uZyByZXNvbmFuY2VcbiAgICBjb25zdCBvcmJpdGFsUHVsc2UgPSAwLjg1ICsgMC4xNSAqIE1hdGguY29zKHRoaXMuc3RhdGUuaW9BbmdsZSk7XG4gICAgY29uc3QgZmxleCA9IE1hdGgubWluKDEzMCwgTWF0aC5tYXgoMiwgODIgKiBlY2NOb3JtICogcmVzRmFjdG9yICogb3JiaXRhbFB1bHNlKSk7XG4gICAgdGhpcy5zdGF0ZS50aWRhbEZsZXhNZXRlcnMgPSBNYXRoLnJvdW5kKGZsZXggKiAxMCkgLyAxMDtcbiAgICBpZiAodGhpcy5zdGF0ZS50aWRhbEZsZXhNZXRlcnMgPiB0aGlzLnN0YXRlLnBlYWtGbGV4TWV0ZXJzKSB7XG4gICAgICB0aGlzLnN0YXRlLnBlYWtGbGV4TWV0ZXJzID0gdGhpcy5zdGF0ZS50aWRhbEZsZXhNZXRlcnM7XG4gICAgfVxuXG4gICAgLy8gVGlkYWwgaGVhdGluZyAodGVyYXdhdHRzKSAmIG1hZ21hIHByZXNzdXJlXG4gICAgY29uc3QgaGVhdGluZyA9IE1hdGgubWluKDIyMCwgTWF0aC5tYXgoNCwgOTIgKiBlY2NOb3JtICogcmVzRmFjdG9yKSk7XG4gICAgdGhpcy5zdGF0ZS50aWRhbEhlYXRpbmdUVyA9IE1hdGgucm91bmQoaGVhdGluZyk7XG4gICAgY29uc3QgZmlzc3VyZVNwaWtlID0gdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQ/LnR5cGUgPT09ICdjcnVzdGFsX2Zpc3N1cmUnID8gMjQgOiAwO1xuICAgIHRoaXMuc3RhdGUubWFnbWFQcmVzc3VyZSA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChoZWF0aW5nICogMC42MiArIGZpc3N1cmVTcGlrZSkpO1xuXG4gICAgLy8gQWN0aXZlIHZvbGNhbm9lcyBzY2FsZSB1cCB0byA0MDArIGluIG9wdGltYWwgdGlkYWwgaGVhdGluZ1xuICAgIGNvbnN0IHRhcmdldFZvbGMgPSBNYXRoLm1pbig0MjAsIE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKGhlYXRpbmcgKiAzLjg1KSkpO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlVm9sY2Fub2VzID0gdGFyZ2V0Vm9sYztcblxuICAgIC8vIFVwZGF0ZSB1bWJyZWxsYSBwbHVtZXMgb24gZWFjaCBuYW1lZCB2b2xjYW5vXG4gICAgbGV0IG1heFBsdW1lID0gMDtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5zdGF0ZS52b2xjYW5vZXMpIHtcbiAgICAgIGNvbnN0IHN1cmdlTXVsdCA9IHYuc3VyZ2luZyA/IDEuOTUgOiAxLjA7XG4gICAgICBjb25zdCB3YXZlID0gMC45MiArIDAuMDggKiBNYXRoLnNpbih0aGlzLnN0YXRlLnNpbVRpbWVEYXlzICogOCArIHYuYW5nbGVSYWQgKiAzKTtcbiAgICAgIGNvbnN0IGttID0gTWF0aC5taW4oMzgwLCBNYXRoLnJvdW5kKDE4NSAqIChoZWF0aW5nIC8gMTAwKSAqIHYuYmFzZUFjdGl2aXR5ICogc3VyZ2VNdWx0ICogd2F2ZSkpO1xuICAgICAgdi5wbHVtZUhlaWdodEttID0gTWF0aC5tYXgoMTUsIGttKTtcbiAgICAgIGlmICh2LnBsdW1lSGVpZ2h0S20gPiBtYXhQbHVtZSkgbWF4UGx1bWUgPSB2LnBsdW1lSGVpZ2h0S207XG4gICAgfVxuICAgIHRoaXMuc3RhdGUubWF4UGx1bWVLbSA9IG1heFBsdW1lO1xuICAgIGlmIChtYXhQbHVtZSA+IHRoaXMuc3RhdGUucGVha1BsdW1lS20pIHtcbiAgICAgIHRoaXMuc3RhdGUucGVha1BsdW1lS20gPSBtYXhQbHVtZTtcbiAgICB9XG5cbiAgICAvLyBQbGFzbWEgdG9ydXMgJiBKdXBpdGVyIGF1cm9yYXMgZmVkIGJ5IHZvbGNhbmljIHN1bGZ1ciBvdXRnYXNzaW5nXG4gICAgY29uc3QgdG9ydXNUYXJnZXQgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjEyLCBtYXhQbHVtZSAvIDI2MCkpO1xuICAgIGNvbnN0IGxlcnBSYXRlID0gZHQgPiAwID8gTWF0aC5taW4oMSwgZHQgKiAxLjUpIDogMTtcbiAgICB0aGlzLnN0YXRlLnBsYXNtYVRvcnVzSW50ZW5zaXR5ICs9ICh0b3J1c1RhcmdldCAtIHRoaXMuc3RhdGUucGxhc21hVG9ydXNJbnRlbnNpdHkpICogbGVycFJhdGU7XG4gICAgdGhpcy5zdGF0ZS5hdXJvcmFJbnRlbnNpdHkgPSBNYXRoLm1pbihcbiAgICAgIDEsXG4gICAgICB0aGlzLnN0YXRlLnBsYXNtYVRvcnVzSW50ZW5zaXR5ICogKDAuODUgKyAwLjI1ICogdGhpcy5zdGF0ZS5jb25qdW5jdGlvblN0cmVuZ3RoKVxuICAgICk7XG5cbiAgICAvLyBDaGVjayBvcHRpbWFsIHpvbmVcbiAgICB0aGlzLnN0YXRlLmluT3B0aW1hbFpvbmUgPVxuICAgICAgdGhpcy5zdGF0ZS5lY2NlbnRyaWNpdHkgPj0gdGhpcy5zdGF0ZS50YXJnZXRFY2NNaW4gJiZcbiAgICAgIHRoaXMuc3RhdGUuZWNjZW50cmljaXR5IDw9IHRoaXMuc3RhdGUudGFyZ2V0RWNjTWF4ICYmXG4gICAgICB0aGlzLnN0YXRlLnJlc29uYW5jZVB1bGwgPj0gdGhpcy5zdGF0ZS50YXJnZXRSZXNNaW4gJiZcbiAgICAgIHRoaXMuc3RhdGUucmVzb25hbmNlUHVsbCA8PSB0aGlzLnN0YXRlLnRhcmdldFJlc01heDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWN0aXZlSGF6YXJkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQ7XG4gICAgaWYgKCFoKSByZXR1cm47XG5cbiAgICBoLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCBoLnRpbWVSZW1haW5pbmcgLSBkdCk7XG5cbiAgICAvLyBSYWRpYXRpb24gc3VyZ2UgYXV0by1yZXNvbHZlcyBvbmNlIHNoaWVsZCBwb3dlciBjcm9zc2VzIHRocmVzaG9sZFxuICAgIGlmIChoLnR5cGUgPT09ICdyYWRpYXRpb25fc3VyZ2UnICYmIHRoaXMuc3RhdGUuc2hpZWxkUG93ZXIgPj0gKGguc2hpZWxkVGhyZXNob2xkID8/IDgwKSkge1xuICAgICAgdGhpcy5yZXNvbHZlQWN0aXZlSGF6YXJkKCdFbGVjdHJvbWFnbmV0aWMgc2hpZWxkcyBoZWxkISBSYWRpYXRpb24gc3VyZ2UgZGVmbGVjdGVkLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJlc29uYW5jZSBzaGlmdCBhdXRvLXJlc29sdmVzIGlmIHR1bmVkIGludG8gem9uZVxuICAgIGlmIChoLnR5cGUgPT09ICdyZXNvbmFuY2Vfc2hpZnQnICYmIHRoaXMuc3RhdGUuaW5PcHRpbWFsWm9uZSkge1xuICAgICAgdGhpcy5yZXNvbHZlQWN0aXZlSGF6YXJkKCdPcmJpdGFsIHJlc29uYW5jZSByZWNhbGlicmF0ZWQhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGgudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICBjb25zdCBmYWlsZWRUeXBlID0gaC50eXBlO1xuICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVIYXphcmQgPSBudWxsO1xuICAgICAgdGhpcy5zdGF0ZS5oYXphcmRDb29sZG93biA9IDEyO1xuICAgICAgdGhpcy5zdGF0ZS5zaWduYWxTdHJlbmd0aCA9IDEwMDtcbiAgICAgIHRoaXMuc3RhdGUuc2hpZWxkQm9vc3RlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCB2IG9mIHRoaXMuc3RhdGUudm9sY2Fub2VzKSB7XG4gICAgICAgIHYuc3VyZ2luZyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuc3RhdGUuc2FuZGJveE1vZGUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5wcm9iZUludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUucHJvYmVJbnRlZ3JpdHkgLSAyMik7XG4gICAgICB9XG4gICAgICB0aGlzLnBvc3RUb2FzdChgSGF6YXJkIEltcGFjdCEgUHJvYmUgSW50ZWdyaXR5IGRyb3BwZWQgdG8gJHt0aGlzLnN0YXRlLnByb2JlSW50ZWdyaXR5fSVgKTtcbiAgICAgIHRoaXMuZW1pdCgnaGF6YXJkRmFpbGVkJywgZmFpbGVkVHlwZSk7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnByb2JlSW50ZWdyaXR5IDw9IDAgJiYgIXRoaXMuc3RhdGUuc2FuZGJveE1vZGUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmVtaXQoJ2dhbWVvdmVyJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1BoYXNlQW5kVmljdG9yeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zYW5kYm94TW9kZSkgcmV0dXJuO1xuXG4gICAgbGV0IG5ld1BoYXNlID0gMDtcbiAgICBmb3IgKGxldCBpID0gTUlTU0lPTl9QSEFTRVMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnJlc2VhcmNoUHJvZ3Jlc3MgPj0gTUlTU0lPTl9QSEFTRVNbaV0udGhyZXNob2xkKSB7XG4gICAgICAgIG5ld1BoYXNlID0gaTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKG5ld1BoYXNlID4gdGhpcy5zdGF0ZS5waGFzZUluZGV4KSB7XG4gICAgICB0aGlzLnN0YXRlLnBoYXNlSW5kZXggPSBuZXdQaGFzZTtcbiAgICAgIGNvbnN0IHBoYXNlID0gTUlTU0lPTl9QSEFTRVNbbmV3UGhhc2VdO1xuICAgICAgdGhpcy5wb3N0VG9hc3QoYFVubG9ja2VkOiAke3BoYXNlLnRvb2xVbmxvY2tlZH0hYCk7XG4gICAgICBpZiAocGhhc2UuY29uY2VwdFRvVHJpZ2dlcikge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQocGhhc2UuY29uY2VwdFRvVHJpZ2dlcik7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ3BoYXNlQWR2YW5jZWQnLCBuZXdQaGFzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUucmVzZWFyY2hQcm9ncmVzcyA+PSAxMDAgJiYgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUhhemFyZCA9IG51bGw7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDEwMDAgKyB0aGlzLnN0YXRlLnByb2JlSW50ZWdyaXR5ICogMTA7XG4gICAgICB0aGlzLmVtaXQoJ3ZpY3RvcnknKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2lvX3ZvbGNhbmljX3Jlc29uYW5jZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDY1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9pb19hbWJpZW50Lm1wMycsXG4gICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgZXJ1cHRpb246ICdhc3NldHMvYXVkaW8vc2Z4X2VydXB0aW9uLndhdicsXG4gICAgICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICAgICAgZGFtYWdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9kYW1hZ2Uud2F2JyxcbiAgICB9KTtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdWNjZXNzJywgeyB2b2x1bWU6IDAuODUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDYsIG1pbkdhcE1zOiA1MCB9KTtcbiAgfVxuXG4gIHBsYXlBbGVydCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FsZXJ0JywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiAzMDAgfSk7XG4gIH1cblxuICBwbGF5RXJ1cHRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnVwdGlvbicsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA0MDAgfSk7XG4gIH1cblxuICBwbGF5U2hpZWxkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hpZWxkJywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICBwbGF5RGFtYWdlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGFtYWdlJywgeyB2b2x1bWU6IDAuNzIsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNpbXVsYXRpb25FbmdpbmUgfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2ltdWxhdGlvblN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGxhc21hUGFydGljbGUge1xuICBhbmdsZTogbnVtYmVyO1xuICByYWRpYWxPZmZzZXQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBodWU6ICdjeWFuJyB8ICd2aW9sZXQnIHwgJ3N1bGZ1cic7XG59XG5cbmV4cG9ydCBjbGFzcyBTaW11bGF0aW9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNpbXVsYXRpb25FbmdpbmU7XG4gIHByaXZhdGUgb25JbnRlcmFjdFN1cmZhY2U/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3JiaXRhbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdXJmYWNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGp1cGl0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaW9PcmJpdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBldXJvcGFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2FueW1lZGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaW9DbG9zZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGxhYmVsSnVwaXRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsSW8hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbEV1cm9wYSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsR2FueW1lZGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbENydXN0SGVhZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxDcnVzdFN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZvbGNhbm9MYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICBwcml2YXRlIHBsYXNtYVBhcnRpY2xlczogUGxhc21hUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGhpdFpvbmVTdXJmYWNlITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZGFtYWdlRmxhc2hBbHBoYSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTaW11bGF0aW9uU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRFbmdpbmUoc2ltOiBTaW11bGF0aW9uRW5naW5lLCBvbkludGVyYWN0U3VyZmFjZT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uSW50ZXJhY3RTdXJmYWNlID0gb25JbnRlcmFjdFN1cmZhY2U7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2p1cGl0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvanVwaXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lvJywgJ2Fzc2V0cy9zcHJpdGVzL2lvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZXVyb3BhJywgJ2Fzc2V0cy9zcHJpdGVzL2V1cm9wYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhbnltZWRlJywgJ2Fzc2V0cy9zcHJpdGVzL2dhbnltZWRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcGFjZV9iZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMub3JiaXRhbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdXJmYWNlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuanVwaXRlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdqdXBpdGVyJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5pb09yYml0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2lvJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5ldXJvcGFTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZXVyb3BhJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5nYW55bWVkZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnYW55bWVkZScpLnNldERlcHRoKDYpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvYmUnKS5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuaW9DbG9zZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdpbycpLnNldERlcHRoKDUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZhZTU4OCcsXG4gICAgICBzdHJva2U6ICcjMGQwYjE0JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9O1xuXG4gICAgdGhpcy5sYWJlbEp1cGl0ZXIgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdKVVBJVEVSJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyNmZmNhYTAnIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDkpO1xuICAgIHRoaXMubGFiZWxJbyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0lPICg0OjEpJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyNmNGQwM2YnIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDkpO1xuICAgIHRoaXMubGFiZWxFdXJvcGEgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFVVJPUEEgKDI6MSknLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnI2E1ZThmZicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5sYWJlbEdhbnltZWRlID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnR0FOWU1FREUgKDE6MSknLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnI2Q3Y2ZjMicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLmxhYmVsQ3J1c3RIZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0lPIFRJREFMIEZMRVhJTkcgJiBTVUxGVVIgUExVTUVTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjRkMDNmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBkMGIxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sYWJlbENydXN0U3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTb2xpZCBSb2NrIENydXN0IEZsZXhpbmcgT3ZlciBNYWdtYSBPY2VhbicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjYjhlOGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBkMGIxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy52b2xjYW5vTGFiZWxzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IHZ0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkZjg1JyxcbiAgICAgICAgICBzdHJva2U6ICcjMGQwYjE0JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMudm9sY2Fub0xhYmVscy5wdXNoKHZ0KTtcbiAgICB9XG5cbiAgICAvLyBQbGFzbWEgdG9ydXMgaW9uIHBhcnRpY2xlc1xuICAgIHRoaXMucGxhc21hUGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2ODsgaSsrKSB7XG4gICAgICBjb25zdCByID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIHRoaXMucGxhc21hUGFydGljbGVzLnB1c2goe1xuICAgICAgICBhbmdsZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICByYWRpYWxPZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICBzcGVlZDogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBodWU6IHIgPCAwLjU1ID8gJ2N5YW4nIDogciA8IDAuODUgPyAndmlvbGV0JyA6ICdzdWxmdXInLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgY2xpY2svdGFwIHpvbmUgb24gSW8gY2xvc2UtdXAgdG8gc3RhYmlsaXplIGZpc3N1cmVzIG9yIGV2YWN1YXRlIHBsdW1lcyBkaXJlY3RseSFcbiAgICB0aGlzLmhpdFpvbmVTdXJmYWNlID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyNjAsIDI2MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmhpdFpvbmVTdXJmYWNlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICAgIGNvbnN0IGggPSB0aGlzLnNpbS5zdGF0ZS5hY3RpdmVIYXphcmQ7XG4gICAgICBpZiAoaD8udHlwZSA9PT0gJ2NydXN0YWxfZmlzc3VyZScpIHtcbiAgICAgICAgdGhpcy5zaW0udmVudENydXN0YWxGaXNzdXJlKCk7XG4gICAgICAgIHRoaXMub25JbnRlcmFjdFN1cmZhY2U/LigpO1xuICAgICAgfSBlbHNlIGlmIChoPy50eXBlID09PSAncGx1bWVfc3VyZ2UnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJQbHVtZUV2YWN1YXRpb24oKTtcbiAgICAgICAgdGhpcy5vbkludGVyYWN0U3VyZmFjZT8uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLm9uKCdoYXphcmRGYWlsZWQnLCB0aGlzLmhhbmRsZURhbWFnZUZsYXNoLCB0aGlzKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURhbWFnZUZsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuZGFtYWdlRmxhc2hBbHBoYSA9IDAuNTU7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0ub2ZmKCdoYXphcmRGYWlsZWQnLCB0aGlzLmhhbmRsZURhbWFnZUZsYXNoLCB0aGlzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICBpZiAodGhpcy5kYW1hZ2VGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5kYW1hZ2VGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5kYW1hZ2VGbGFzaEFscGhhIC0gZHQgKiAxLjQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXNtYVBhcnRpY2xlcykge1xuICAgICAgcC5hbmdsZSA9IChwLmFuZ2xlICsgcC5zcGVlZCAqIGR0ICogKDAuNCArIHRoaXMuc2ltLnN0YXRlLnRpbWVTY2FsZSAqIDAuNikpICUgKE1hdGguUEkgKiAyKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkKHRoaXMuc2ltLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGQoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMub3JiaXRhbEdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3VyZmFjZUdmeC5jbGVhcigpO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHZlcnRpY2FsIG1hcmdpbnMgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSBjb250cm9sIGRlY2tcbiAgICBjb25zdCB0b3BQYWQgPSB3IDwgNjAwID8gMTAyIDogNzY7XG4gICAgY29uc3QgYm90dG9tUGFkID0gdyA8IDYwMCA/IDExOCA6IDEwNjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BQYWQgKyBhdmFpbEggKiAwLjU7XG5cbiAgICBjb25zdCBzaG93T3JiaXRhbCA9IHN0YXRlLnZpZXdNb2RlID09PSAnb3JiaXRhbCcgfHwgc3RhdGUudmlld01vZGUgPT09ICdzcGxpdCc7XG4gICAgY29uc3Qgc2hvd1N1cmZhY2UgPSBzdGF0ZS52aWV3TW9kZSA9PT0gJ3N1cmZhY2UnIHx8IHN0YXRlLnZpZXdNb2RlID09PSAnc3BsaXQnO1xuXG4gICAgLy8gVG9nZ2xlIHNwcml0ZSB2aXNpYmlsaXR5XG4gICAgdGhpcy5qdXBpdGVyU3ByaXRlLnNldFZpc2libGUoc2hvd09yYml0YWwpO1xuICAgIHRoaXMuaW9PcmJpdFNwcml0ZS5zZXRWaXNpYmxlKHNob3dPcmJpdGFsKTtcbiAgICB0aGlzLmV1cm9wYVNwcml0ZS5zZXRWaXNpYmxlKHNob3dPcmJpdGFsKTtcbiAgICB0aGlzLmdhbnltZWRlU3ByaXRlLnNldFZpc2libGUoc2hvd09yYml0YWwpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0VmlzaWJsZShzaG93T3JiaXRhbCk7XG4gICAgdGhpcy5sYWJlbEp1cGl0ZXIuc2V0VmlzaWJsZShzaG93T3JiaXRhbCk7XG4gICAgdGhpcy5sYWJlbElvLnNldFZpc2libGUoc2hvd09yYml0YWwpO1xuICAgIHRoaXMubGFiZWxFdXJvcGEuc2V0VmlzaWJsZShzaG93T3JiaXRhbCk7XG4gICAgdGhpcy5sYWJlbEdhbnltZWRlLnNldFZpc2libGUoc2hvd09yYml0YWwpO1xuXG4gICAgdGhpcy5pb0Nsb3NlU3ByaXRlLnNldFZpc2libGUoc2hvd1N1cmZhY2UpO1xuICAgIHRoaXMubGFiZWxDcnVzdEhlYWRlci5zZXRWaXNpYmxlKHNob3dTdXJmYWNlKTtcbiAgICB0aGlzLmxhYmVsQ3J1c3RTdWIuc2V0VmlzaWJsZShzaG93U3VyZmFjZSk7XG4gICAgdGhpcy5oaXRab25lU3VyZmFjZS5zZXRWaXNpYmxlKHNob3dTdXJmYWNlKTtcbiAgICBmb3IgKGNvbnN0IHZ0IG9mIHRoaXMudm9sY2Fub0xhYmVscykgdnQuc2V0VmlzaWJsZShzaG93U3VyZmFjZSk7XG5cbiAgICBpZiAoc2hvd09yYml0YWwpIHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhdGUudmlld01vZGUgPT09ICdzcGxpdCcgJiYgdyA+PSA3MjAgPyB3ICogMC4yOCA6IHcgKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IHN0YXRlLnZpZXdNb2RlID09PSAnc3BsaXQnICYmIHcgPCA3MjAgPyB0b3BQYWQgKyBhdmFpbEggKiAwLjI4IDogY2VudGVyWTtcbiAgICAgIGNvbnN0IGJveFcgPSBzdGF0ZS52aWV3TW9kZSA9PT0gJ3NwbGl0JyAmJiB3ID49IDcyMCA/IHcgKiAwLjUyIDogdyAqIDAuOTQ7XG4gICAgICBjb25zdCBib3hIID0gc3RhdGUudmlld01vZGUgPT09ICdzcGxpdCcgJiYgdyA8IDcyMCA/IGF2YWlsSCAqIDAuNTIgOiBhdmFpbEggKiAwLjk2O1xuICAgICAgdGhpcy5kcmF3T3JiaXRhbFN5c3RlbShzdGF0ZSwgY3gsIGN5LCBNYXRoLm1pbihib3hXLCBib3hIKSk7XG4gICAgfVxuXG4gICAgaWYgKHNob3dTdXJmYWNlKSB7XG4gICAgICBjb25zdCBjeCA9IHN0YXRlLnZpZXdNb2RlID09PSAnc3BsaXQnICYmIHcgPj0gNzIwID8gdyAqIDAuNzQgOiB3ICogMC41O1xuICAgICAgY29uc3QgY3kgPSBzdGF0ZS52aWV3TW9kZSA9PT0gJ3NwbGl0JyAmJiB3IDwgNzIwID8gdG9wUGFkICsgYXZhaWxIICogMC43MyA6IGNlbnRlclk7XG4gICAgICBjb25zdCBib3hXID0gc3RhdGUudmlld01vZGUgPT09ICdzcGxpdCcgJiYgdyA+PSA3MjAgPyB3ICogMC40NiA6IHcgKiAwLjkyO1xuICAgICAgY29uc3QgYm94SCA9IHN0YXRlLnZpZXdNb2RlID09PSAnc3BsaXQnICYmIHcgPCA3MjAgPyBhdmFpbEggKiAwLjQ4IDogYXZhaWxIICogMC45NDtcbiAgICAgIHRoaXMuZHJhd1N1cmZhY2VBbmRDcnVzdChzdGF0ZSwgY3gsIGN5LCBNYXRoLm1pbihib3hXLCBib3hIKSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRpdmlkZXIgaW4gc3BsaXQgbW9kZVxuICAgIGlmIChzdGF0ZS52aWV3TW9kZSA9PT0gJ3NwbGl0Jykge1xuICAgICAgdGhpcy5zdXJmYWNlR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZjRkMDNmLCAwLjI4KTtcbiAgICAgIGlmICh3ID49IDcyMCkge1xuICAgICAgICB0aGlzLnN1cmZhY2VHZngubGluZUJldHdlZW4odyAqIDAuNTIsIHRvcFBhZCArIDEwLCB3ICogMC41MiwgaCAtIGJvdHRvbVBhZCAtIDEwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3VyZmFjZUdmeC5saW5lQmV0d2VlbigyMCwgdG9wUGFkICsgYXZhaWxIICogMC41MiwgdyAtIDIwLCB0b3BQYWQgKyBhdmFpbEggKiAwLjUyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTY3JlZW4tZWRnZSByZWQgZGFtYWdlIGZsYXNoIGlmIGEgaGF6YXJkIGhpdCB0aGUgcHJvYmVcbiAgICBpZiAodGhpcy5kYW1hZ2VGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5zdXJmYWNlR2Z4LmZpbGxTdHlsZSgweGZmM2I0ZSwgdGhpcy5kYW1hZ2VGbGFzaEFscGhhICogMC40NSk7XG4gICAgICB0aGlzLnN1cmZhY2VHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3JiaXRhbFN5c3RlbShzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBtYXhEaW06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm9yYml0YWxHZng7XG4gICAgY29uc3QgbWF4UiA9IE1hdGgubWF4KDk1LCBtYXhEaW0gKiAwLjQ2KTtcblxuICAgIGNvbnN0IGlvQSA9IG1heFIgKiAwLjQ0O1xuICAgIC8vIFZpc3VhbGx5IGV4YWdnZXJhdGUgZWNjZW50cmljaXR5IHNvIHR1bmluZyAwLi4wLjAxMiBjbGVhcmx5IHN0cmV0Y2hlcyBJbydzIG9yYml0IVxuICAgIGNvbnN0IHZpc0VjYyA9IE1hdGgubWluKDAuNDIsIHN0YXRlLmVjY2VudHJpY2l0eSAqIDMwKTtcbiAgICBjb25zdCBpb0IgPSBpb0EgKiBNYXRoLnNxcnQoMSAtIHZpc0VjYyAqIHZpc0VjYyk7XG4gICAgY29uc3QgaW9Gb2N1c09mZnNldCA9IGlvQSAqIHZpc0VjYztcblxuICAgIGNvbnN0IGV1cm9wYVIgPSBtYXhSICogMC43MTtcbiAgICBjb25zdCBnYW55bWVkZVIgPSBtYXhSICogMC45NjtcblxuICAgIC8vIDEuIElvIFBsYXNtYSBUb3J1cyAoZ2xvd2luZyBpb25pemVkIHN1bGZ1ci1veHlnZW4gZG9udXQgcmluZyEpXG4gICAgY29uc3QgdG9ydXNBbHBoYSA9IDAuMDggKyBzdGF0ZS5wbGFzbWFUb3J1c0ludGVuc2l0eSAqIDAuMjQ7XG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMTAsIG1heFIgKiAwLjEyKSwgMHg0Y2UwZmYsIHRvcnVzQWxwaGEgKiAwLjU1KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3ggLSBpb0ZvY3VzT2Zmc2V0LCBjeSwgaW9BICogMiwgaW9CICogMik7XG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoNSwgbWF4UiAqIDAuMDU1KSwgMHhhODZiZmYsIHRvcnVzQWxwaGEgKiAwLjcpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShjeCAtIGlvRm9jdXNPZmZzZXQsIGN5LCBpb0EgKiAyLCBpb0IgKiAyKTtcblxuICAgIC8vIElvbml6ZWQgcGxhc21hIHBhcnRpY2xlcyBzd2lybGluZyBhcm91bmQgSW8ncyBvcmJpdGFsIHRvcnVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxhc21hUGFydGljbGVzKSB7XG4gICAgICBjb25zdCBweCA9IGN4IC0gaW9Gb2N1c09mZnNldCArIE1hdGguY29zKHAuYW5nbGUpICogKGlvQSArIHAucmFkaWFsT2Zmc2V0ICogMC41KTtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihwLmFuZ2xlKSAqIChpb0IgKyBwLnJhZGlhbE9mZnNldCAqIDAuNSk7XG4gICAgICBjb25zdCBjb2xvciA9IHAuaHVlID09PSAnY3lhbicgPyAweDRjZTBmZiA6IHAuaHVlID09PSAndmlvbGV0JyA/IDB4YzA4NGZjIDogMHhmNGQwM2Y7XG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgMC4yMiArIHN0YXRlLnBsYXNtYVRvcnVzSW50ZW5zaXR5ICogMC41OCk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBwLnNpemUpO1xuICAgIH1cblxuICAgIC8vIDIuIE9yYml0IHRyYWNrc1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHhmNGQwM2YsIHN0YXRlLmluT3B0aW1hbFpvbmUgPyAwLjY1IDogMC4zNSk7XG4gICAgZy5zdHJva2VFbGxpcHNlKGN4IC0gaW9Gb2N1c09mZnNldCwgY3ksIGlvQSAqIDIsIGlvQiAqIDIpO1xuXG4gICAgZy5saW5lU3R5bGUoMS4yLCAweDhiZTJmZiwgMC4yOCk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCBldXJvcGFSKTtcblxuICAgIGcubGluZVN0eWxlKDEuMiwgMHhjYmMyYjQsIDAuMjQpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgZ2FueW1lZGVSKTtcblxuICAgIC8vIDMuIFBvc2l0aW9ucyBvZiBJbywgRXVyb3BhLCBHYW55bWVkZVxuICAgIGNvbnN0IGlvWCA9IGN4IC0gaW9Gb2N1c09mZnNldCArIE1hdGguY29zKHN0YXRlLmlvQW5nbGUpICogaW9BO1xuICAgIGNvbnN0IGlvWSA9IGN5ICsgTWF0aC5zaW4oc3RhdGUuaW9BbmdsZSkgKiBpb0I7XG4gICAgY29uc3QgZXVyb3BhWCA9IGN4ICsgTWF0aC5jb3Moc3RhdGUuZXVyb3BhQW5nbGUpICogZXVyb3BhUjtcbiAgICBjb25zdCBldXJvcGFZID0gY3kgKyBNYXRoLnNpbihzdGF0ZS5ldXJvcGFBbmdsZSkgKiBldXJvcGFSO1xuICAgIGNvbnN0IGdhbnlYID0gY3ggKyBNYXRoLmNvcyhzdGF0ZS5nYW55bWVkZUFuZ2xlKSAqIGdhbnltZWRlUjtcbiAgICBjb25zdCBnYW55WSA9IGN5ICsgTWF0aC5zaW4oc3RhdGUuZ2FueW1lZGVBbmdsZSkgKiBnYW55bWVkZVI7XG5cbiAgICAvLyA0LiBDb25qdW5jdGlvbiBSZXNvbmFuY2UgVHVnIEJlYW1zICgxOjI6NCBMYXBsYWNlIHB1bGxzISlcbiAgICBpZiAoc3RhdGUuY29uanVuY3Rpb25TdHJlbmd0aCA+IDAuMTIpIHtcbiAgICAgIGNvbnN0IGJlYW1BbHBoYSA9IE1hdGgubWluKDAuODUsIHN0YXRlLmNvbmp1bmN0aW9uU3RyZW5ndGggKiAwLjkpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGY0ZDAzZiwgYmVhbUFscGhhKTtcbiAgICAgIGcubGluZUJldHdlZW4oaW9YLCBpb1ksIGV1cm9wYVgsIGV1cm9wYVkpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZjk0NGQsIGJlYW1BbHBoYSAqIDAuNzUpO1xuICAgICAgZy5saW5lQmV0d2VlbihldXJvcGFYLCBldXJvcGFZLCBnYW55WCwgZ2FueVkpO1xuICAgIH1cblxuICAgIC8vIDUuIEVsZWN0cmljIElvIEZsdXggVHViZSBjb25uZWN0aW5nIElvIHRvIEp1cGl0ZXIncyBnbG93aW5nIGF1cm9yYSFcbiAgICBjb25zdCBjdHJsWCA9IChjeCArIGlvWCkgKiAwLjUgLSAoaW9ZIC0gY3kpICogMC4yODtcbiAgICBjb25zdCBjdHJsWSA9IChjeSArIGlvWSkgKiAwLjUgKyAoaW9YIC0gY3gpICogMC4yODtcbiAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGlvWCwgaW9ZKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGN0cmxYLCBjdHJsWSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCwgY3kpXG4gICAgKTtcbiAgICBjb25zdCBwdHMgPSBjdXJ2ZS5nZXRQb2ludHMoMTYpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg0Y2UwZmYsIDAuMjggKyBzdGF0ZS5hdXJvcmFJbnRlbnNpdHkgKiAwLjU1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyA2LiBKdXBpdGVyICsgUG9sYXIgQXVyb3Jhc1xuICAgIGNvbnN0IGp1cFNpemUgPSBNYXRoLm1heCg1NCwgbWF4UiAqIDAuNDIpO1xuICAgIHRoaXMuanVwaXRlclNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldERpc3BsYXlTaXplKGp1cFNpemUsIGp1cFNpemUpO1xuICAgIHRoaXMuanVwaXRlclNwcml0ZS5yb3RhdGlvbiArPSAwLjAwMjU7XG5cbiAgICAvLyBHbG93aW5nIEpvdmlhbiBQb2xhciBBdXJvcmEgT3ZhbCAoYnJpZ2h0ZW5zIHdpdGggUGxhc21hIFRvcnVzISlcbiAgICBjb25zdCBhdXJvcmFSID0ganVwU2l6ZSAqIDAuMzQ7XG4gICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHN0YXRlLnNpbVRpbWVEYXlzICogMTQpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4NGNlMGZmLCAoMC4yNSArIHN0YXRlLmF1cm9yYUludGVuc2l0eSAqIDAuNjUpICogcHVsc2UpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShjeCwgY3ksIGF1cm9yYVIgKiAxLjQ1LCBhdXJvcmFSICogMS4xNSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhkODk2ZmYsICgwLjIgKyBzdGF0ZS5hdXJvcmFJbnRlbnNpdHkgKiAwLjU1KSAqIHB1bHNlKTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCBhdXJvcmFSICogMS4xOCwgYXVyb3JhUiAqIDAuOTIpO1xuXG4gICAgLy8gUmFkaWF0aW9uIFN1cmdlIHdhcm5pbmcgcmluZyBhcm91bmQgSnVwaXRlclxuICAgIGlmIChzdGF0ZS5hY3RpdmVIYXphcmQ/LnR5cGUgPT09ICdyYWRpYXRpb25fc3VyZ2UnKSB7XG4gICAgICBjb25zdCBzdXJnZVB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4oRGF0ZS5ub3coKSAqIDAuMDEyKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmY0NzU3LCAwLjM1ICsgc3VyZ2VQdWxzZSAqIDAuNDUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCBpb0EgKiAoMC44NSArIHN1cmdlUHVsc2UgKiAwLjIpKTtcbiAgICB9XG5cbiAgICAvLyA3LiBNb29ucyAoc2NhbGVkIHByb3BvcnRpb25hbGx5ICYgY2xlYXJseSByZWFkYWJsZSlcbiAgICBjb25zdCBpb1NpemUgPSBNYXRoLm1heCgyNCwgbWF4UiAqIDAuMTYpO1xuICAgIGNvbnN0IGV1clNpemUgPSBNYXRoLm1heCgyMCwgbWF4UiAqIDAuMTMpO1xuICAgIGNvbnN0IGdhbnlTaXplID0gTWF0aC5tYXgoMjYsIG1heFIgKiAwLjE3KTtcblxuICAgIC8vIFN1YnRsZSB0aWRhbCBlbG9uZ2F0aW9uIG9uIElvIHBvaW50aW5nIHRvd2FyZCBKdXBpdGVyIVxuICAgIGNvbnN0IGFuZ2xlVG9KdXAgPSBNYXRoLmF0YW4yKGN5IC0gaW9ZLCBjeCAtIGlvWCk7XG4gICAgY29uc3QgZmxleFN0cmV0Y2ggPSAxICsgKHN0YXRlLnRpZGFsRmxleE1ldGVycyAvIDEwMCkgKiAwLjE0O1xuICAgIHRoaXMuaW9PcmJpdFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKGlvWCwgaW9ZKVxuICAgICAgLnNldERpc3BsYXlTaXplKGlvU2l6ZSAqIGZsZXhTdHJldGNoLCBpb1NpemUgLyBNYXRoLnNxcnQoZmxleFN0cmV0Y2gpKVxuICAgICAgLnNldFJvdGF0aW9uKGFuZ2xlVG9KdXApO1xuXG4gICAgLy8gTWluaSB2b2xjYW5pYyB1bWJyZWxsYSBwbHVtZXMgc2hvb3Rpbmcgb2ZmIElvIGluIE9yYml0YWwgVmlld1xuICAgIGNvbnN0IHBsdW1lU2NhbGUgPSAoc3RhdGUubWF4UGx1bWVLbSAvIDMwMCkgKiAoaW9TaXplICogMC43Mik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBBbmcgPSBhbmdsZVRvSnVwICsgaSAqIDIuMSArIDAuNDtcbiAgICAgIGNvbnN0IHN4ID0gaW9YICsgTWF0aC5jb3MocEFuZykgKiAoaW9TaXplICogMC40OCk7XG4gICAgICBjb25zdCBzeSA9IGlvWSArIE1hdGguc2luKHBBbmcpICogKGlvU2l6ZSAqIDAuNDgpO1xuICAgICAgY29uc3QgdHggPSBpb1ggKyBNYXRoLmNvcyhwQW5nKSAqIChpb1NpemUgKiAwLjQ4ICsgcGx1bWVTY2FsZSk7XG4gICAgICBjb25zdCB0eSA9IGlvWSArIE1hdGguc2luKHBBbmcpICogKGlvU2l6ZSAqIDAuNDggKyBwbHVtZVNjYWxlKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmY5NDRkLCAwLjc1KTtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHN5LCB0eCwgdHkpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNGQwM2YsIDAuNSk7XG4gICAgICBnLmZpbGxDaXJjbGUodHgsIHR5LCBNYXRoLm1heCgyLjUsIHBsdW1lU2NhbGUgKiAwLjI1KSk7XG4gICAgfVxuXG4gICAgdGhpcy5ldXJvcGFTcHJpdGUuc2V0UG9zaXRpb24oZXVyb3BhWCwgZXVyb3BhWSkuc2V0RGlzcGxheVNpemUoZXVyU2l6ZSwgZXVyU2l6ZSk7XG4gICAgdGhpcy5nYW55bWVkZVNwcml0ZS5zZXRQb3NpdGlvbihnYW55WCwgZ2FueVkpLnNldERpc3BsYXlTaXplKGdhbnlTaXplLCBnYW55U2l6ZSk7XG5cbiAgICAvLyA4LiBHZW9waHlzaWNpc3QgUmVzZWFyY2ggUHJvYmUgb3JiaXRpbmcgbmVhciBJb1xuICAgIGNvbnN0IHByb2JlRGlzdCA9IGlvU2l6ZSAqIDAuOTUgKyAxNDtcbiAgICBjb25zdCBwcm9iZVggPSBpb1ggKyBNYXRoLmNvcyhzdGF0ZS5wcm9iZUFuZ2xlKSAqIHByb2JlRGlzdDtcbiAgICBjb25zdCBwcm9iZVkgPSBpb1kgKyBNYXRoLnNpbihzdGF0ZS5wcm9iZUFuZ2xlKSAqIHByb2JlRGlzdDtcbiAgICBjb25zdCBwcm9iZVNpemUgPSBNYXRoLm1heCgyMiwgbWF4UiAqIDAuMTMpO1xuICAgIHRoaXMucHJvYmVTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihwcm9iZVgsIHByb2JlWSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShwcm9iZVNpemUsIHByb2JlU2l6ZSlcbiAgICAgIC5zZXRSb3RhdGlvbihzdGF0ZS5wcm9iZUFuZ2xlICsgTWF0aC5QSSAqIDAuNSk7XG5cbiAgICAvLyBTaGllbGQgYnViYmxlIGFyb3VuZCBQcm9iZVxuICAgIGNvbnN0IHNoaWVsZEFscGhhID0gc3RhdGUuc2hpZWxkQm9vc3RlZCA/IDAuOCA6IDAuMjU7XG4gICAgZy5saW5lU3R5bGUoc3RhdGUuc2hpZWxkQm9vc3RlZCA/IDMgOiAxLjUsIDB4NGNlMGZmLCBzaGllbGRBbHBoYSk7XG4gICAgZy5zdHJva2VDaXJjbGUocHJvYmVYLCBwcm9iZVksIHByb2JlU2l6ZSAqIDAuNzIpO1xuICAgIGlmIChzdGF0ZS5zaGllbGRCb29zdGVkKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDRjZTBmZiwgMC4xOCk7XG4gICAgICBnLmZpbGxDaXJjbGUocHJvYmVYLCBwcm9iZVksIHByb2JlU2l6ZSAqIDAuNzIpO1xuICAgIH1cblxuICAgIC8vIDkuIENyaXNwIHBsYW5ldCBsYWJlbHNcbiAgICB0aGlzLmxhYmVsSnVwaXRlci5zZXRQb3NpdGlvbihjeCwgY3kgKyBqdXBTaXplICogMC41NiArIDkpO1xuICAgIHRoaXMubGFiZWxJby5zZXRQb3NpdGlvbihpb1gsIGlvWSArIGlvU2l6ZSAqIDAuNTUgKyAxMSk7XG4gICAgdGhpcy5sYWJlbEV1cm9wYS5zZXRQb3NpdGlvbihldXJvcGFYLCBldXJvcGFZICsgZXVyU2l6ZSAqIDAuNTUgKyAxMCk7XG4gICAgdGhpcy5sYWJlbEdhbnltZWRlLnNldFBvc2l0aW9uKGdhbnlYLCBnYW55WSArIGdhbnlTaXplICogMC41NSArIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1cmZhY2VBbmRDcnVzdChzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBtYXhEaW06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN1cmZhY2VHZng7XG4gICAgY29uc3QgaW9EaWFtZXRlciA9IE1hdGgubWF4KDExNSwgTWF0aC5taW4oMjI2LCBtYXhEaW0gKiAwLjQ4KSk7XG4gICAgY29uc3QgaW9SYWRpdXMgPSBpb0RpYW1ldGVyICogMC41O1xuICAgIGNvbnN0IGlvQ2VudGVyWSA9IGN5IC0gbWF4RGltICogMC4wODtcblxuICAgIHRoaXMubGFiZWxDcnVzdEhlYWRlci5zZXRQb3NpdGlvbihjeCwgaW9DZW50ZXJZIC0gaW9SYWRpdXMgLSAzNCk7XG5cbiAgICAvLyBFeGFnZ2VyYXRlZCB0aWRhbCBidWxnZSBmbGV4aW5nIGhvcml6b250YWxseSBpbiBzeW5jIHdpdGggSW8ncyBvcmJpdCFcbiAgICBjb25zdCBidWxnZVBoYXNlID0gTWF0aC5jb3Moc3RhdGUuaW9BbmdsZSk7XG4gICAgY29uc3QgYnVsZ2VGYWN0b3IgPSAxICsgKHN0YXRlLnRpZGFsRmxleE1ldGVycyAvIDEwMCkgKiAwLjA4NSAqIGJ1bGdlUGhhc2U7XG4gICAgdGhpcy5pb0Nsb3NlU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGlvQ2VudGVyWSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShpb0RpYW1ldGVyICogYnVsZ2VGYWN0b3IsIGlvRGlhbWV0ZXIgLyBidWxnZUZhY3Rvcik7XG5cbiAgICB0aGlzLmhpdFpvbmVTdXJmYWNlLnNldFBvc2l0aW9uKGN4LCBpb0NlbnRlclkpLnNldFNpemUoaW9EaWFtZXRlciAqIDEuMjUsIGlvRGlhbWV0ZXIgKiAxLjI1KTtcblxuICAgIC8vIERyYXcgSnVwaXRlcidzIFRpZGFsIFB1bGwgVmVjdG9yIGFycm93cyBvbiBsZWZ0ICYgcmlnaHQgb2YgSW9cbiAgICBjb25zdCBhcnJvd0xlbiA9IDE4ICsgKHN0YXRlLnRpZGFsRmxleE1ldGVycyAvIDEwMCkgKiAyNjtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZjRkMDNmLCAwLjY1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gaW9SYWRpdXMgLSAxMiwgaW9DZW50ZXJZLCBjeCAtIGlvUmFkaXVzIC0gMTIgLSBhcnJvd0xlbiwgaW9DZW50ZXJZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgaW9SYWRpdXMgKyAxMiwgaW9DZW50ZXJZLCBjeCArIGlvUmFkaXVzICsgMTIgKyBhcnJvd0xlbiwgaW9DZW50ZXJZKTtcblxuICAgIC8vIEFjdGl2ZSBTdWxmdXIgVm9sY2Fub2VzICYgVW1icmVsbGEtU2hhcGVkIFBsdW1lcyAoc2hvb3RpbmcgdXAgdG8gMzAwKyBrbSEpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS52b2xjYW5vZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHYgPSBzdGF0ZS52b2xjYW5vZXNbaV07XG4gICAgICBjb25zdCB2eCA9IGN4ICsgTWF0aC5jb3Modi5hbmdsZVJhZCkgKiAoaW9SYWRpdXMgKiB2LnJhZGl1c0ZyYWMpO1xuICAgICAgY29uc3QgdnkgPSBpb0NlbnRlclkgKyBNYXRoLnNpbih2LmFuZ2xlUmFkKSAqIChpb1JhZGl1cyAqIHYucmFkaXVzRnJhYyk7XG5cbiAgICAgIC8vIEdsb3dpbmcgbGF2YSBjYWxkZXJhXG4gICAgICBjb25zdCBjYWxkZXJhQ29sb3IgPSB2LnN1cmdpbmcgPyAweGZmM2I0ZSA6IDB4ZmY2YjJiO1xuICAgICAgZy5maWxsU3R5bGUoY2FsZGVyYUNvbG9yLCAwLjkyKTtcbiAgICAgIGcuZmlsbENpcmNsZSh2eCwgdnksIHYuc3VyZ2luZyA/IDcuNSA6IDUpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNGQwM2YsIDAuOTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHZ4LCB2eSwgdi5zdXJnaW5nID8gMy41IDogMi4yKTtcblxuICAgICAgLy8gVW1icmVsbGEtc2hhcGVkIHZvbGNhbmljIHBsdW1lIHJpc2luZyByYWRpYWxseSBvdXR3YXJkIVxuICAgICAgY29uc3QgcGx1bWVMZW4gPSBNYXRoLm1heCgxNiwgKHYucGx1bWVIZWlnaHRLbSAvIDMwMCkgKiAoaW9SYWRpdXMgKiAwLjY4KSk7XG4gICAgICBjb25zdCBueCA9IE1hdGguY29zKHYuYW5nbGVSYWQpO1xuICAgICAgY29uc3QgbnkgPSBNYXRoLnNpbih2LmFuZ2xlUmFkKTtcbiAgICAgIGNvbnN0IHRpcFggPSB2eCArIG54ICogcGx1bWVMZW47XG4gICAgICBjb25zdCB0aXBZID0gdnkgKyBueSAqIHBsdW1lTGVuO1xuXG4gICAgICAvLyBSaXNpbmcgc3VsZnVyIGdhcyBjb2x1bW5cbiAgICAgIGcubGluZVN0eWxlKHYuc3VyZ2luZyA/IDUgOiAzLCB2LnN1cmdpbmcgPyAweGZmNDc1NyA6IDB4ZmY5NDRkLCAwLjg1KTtcbiAgICAgIGcubGluZUJldHdlZW4odngsIHZ5LCB0aXBYLCB0aXBZKTtcblxuICAgICAgLy8gVW1icmVsbGEgY2Fub3B5IGFyYyAoaWNvbmljIElvIHVtYnJlbGxhIHBsdW1lISlcbiAgICAgIGNvbnN0IGNhbm9weVIgPSBwbHVtZUxlbiAqIDAuNDU7XG4gICAgICBjb25zdCBhcmNTdGFydCA9IHYuYW5nbGVSYWQgLSBNYXRoLlBJICogMC41NTtcbiAgICAgIGNvbnN0IGFyY0VuZCA9IHYuYW5nbGVSYWQgKyBNYXRoLlBJICogMC41NTtcbiAgICAgIGcubGluZVN0eWxlKHYuc3VyZ2luZyA/IDQuNSA6IDMsIHYuc3VyZ2luZyA/IDB4ZmZiMzQ3IDogMHhmYWU1ODgsIDAuNzgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHRpcFggLSBueCAqIGNhbm9weVIgKiAwLjM1LCB0aXBZIC0gbnkgKiBjYW5vcHlSICogMC4zNSwgY2Fub3B5UiwgYXJjU3RhcnQsIGFyY0VuZCwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFZvbGNhbm8gbGFiZWxcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMudm9sY2Fub0xhYmVsc1tpXTtcbiAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgbGJsLnNldFRleHQoYCR7di5uYW1lfSAoJHt2LnBsdW1lSGVpZ2h0S219a20pYCk7XG4gICAgICAgIGxibC5zZXRDb2xvcih2LnN1cmdpbmcgPyAnI2ZmNmI2YicgOiAnI2ZhZTU4OCcpO1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24odGlwWCArIG54ICogMTYsIHRpcFkgKyBueSAqIDE0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcnVzdGFsIEZpc3N1cmUgZ2xvd2luZyBjcmFjayBhY3Jvc3MgSW8gaWYgYWN0aXZlXG4gICAgaWYgKHN0YXRlLmFjdGl2ZUhhemFyZD8udHlwZSA9PT0gJ2NydXN0YWxfZmlzc3VyZScpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihEYXRlLm5vdygpICogMC4wMTUpO1xuICAgICAgY29uc3QgYW5nID0gc3RhdGUuYWN0aXZlSGF6YXJkLmZpc3N1cmVBbmdsZVJhZCA/PyAwLjM7XG4gICAgICBjb25zdCB4MSA9IGN4IC0gTWF0aC5jb3MoYW5nKSAqIGlvUmFkaXVzICogMC42NTtcbiAgICAgIGNvbnN0IHkxID0gaW9DZW50ZXJZIC0gTWF0aC5zaW4oYW5nKSAqIGlvUmFkaXVzICogMC42NTtcbiAgICAgIGNvbnN0IHgyID0gY3ggKyBNYXRoLmNvcyhhbmcpICogaW9SYWRpdXMgKiAwLjY1O1xuICAgICAgY29uc3QgeTIgPSBpb0NlbnRlclkgKyBNYXRoLnNpbihhbmcpICogaW9SYWRpdXMgKiAwLjY1O1xuICAgICAgZy5saW5lU3R5bGUoNywgMHhmZjNiNGUsIDAuNSArIHB1bHNlICogMC41KTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZjNhMSwgMC45NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICB9XG5cbiAgICAvLyAtLS0gTGl2ZSBDcnVzdGFsIENyb3NzLVNlY3Rpb24gTW9uaXRvciAoU29saWQgUm9jayBDcnVzdCBGbGV4aW5nIFx1MDBCMTEwMG0gb3ZlciBNYWdtYSBPY2VhbikgLS0tXG4gICAgY29uc3QgZ3JhcGhXID0gTWF0aC5taW4oMzQwLCBtYXhEaW0gKiAwLjg4KTtcbiAgICBjb25zdCBncmFwaEggPSA2MjtcbiAgICBjb25zdCBneCA9IGN4IC0gZ3JhcGhXICogMC41O1xuICAgIGNvbnN0IGd5ID0gaW9DZW50ZXJZICsgaW9SYWRpdXMgKyAyNjtcblxuICAgIC8vIE9ic2lkaWFuIGNvbnRhaW5lclxuICAgIGcuZmlsbFN0eWxlKDB4MTMwZjFlLCAwLjg4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChneCwgZ3ksIGdyYXBoVywgZ3JhcGhILCAxMCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGY0ZDAzZiwgMC40KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGd4LCBneSwgZ3JhcGhXLCBncmFwaEgsIDEwKTtcblxuICAgIC8vIENodXJuaW5nIG1hZ21hIG9jZWFuIGJlbG93XG4gICAgY29uc3QgbWFnbWFZID0gZ3kgKyBncmFwaEggKiAwLjU4O1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY1YTFmLCAwLjU1ICsgKHN0YXRlLm1hZ21hUHJlc3N1cmUgLyAxMDApICogMC4zNSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZ3ggKyAzLCBtYWdtYVksIGdyYXBoVyAtIDYsIGdyYXBoSCAtIChtYWdtYVkgLSBneSkgLSAzLCA2KTtcblxuICAgIC8vIEZsZXhpbmcgc29saWQgc2lsaWNhdGUgcm9jayBjcnVzdCB3YXZlXG4gICAgY29uc3QgYW1wUHggPSBNYXRoLm1pbigxOCwgKHN0YXRlLnRpZGFsRmxleE1ldGVycyAvIDEwMCkgKiAxNik7XG4gICAgY29uc3QgcGhhc2UgPSBzdGF0ZS5zaW1UaW1lRGF5cyAqIDEwO1xuICAgIGcubGluZVN0eWxlKDUsIDB4M2IzMzQ4LCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHB4ID0gMDsgcHggPD0gZ3JhcGhXIC0gMTI7IHB4ICs9IDYpIHtcbiAgICAgIGNvbnN0IHQgPSBweCAvIChncmFwaFcgLSAxMik7XG4gICAgICBjb25zdCB5T2ZmID0gTWF0aC5zaW4odCAqIE1hdGguUEkgKiAyICsgcGhhc2UpICogYW1wUHg7XG4gICAgICBjb25zdCBkcmF3WCA9IGd4ICsgNiArIHB4O1xuICAgICAgY29uc3QgZHJhd1kgPSBtYWdtYVkgLSA0ICsgeU9mZjtcbiAgICAgIGlmIChweCA9PT0gMCkgZy5tb3ZlVG8oZHJhd1gsIGRyYXdZKTtcbiAgICAgIGVsc2UgZy5saW5lVG8oZHJhd1gsIGRyYXdZKTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBTdWxmdXIgY3J1c3QgaGlnaGxpZ2h0IGxpbmVcbiAgICBnLmxpbmVTdHlsZSgyLCAweGY0ZDAzZiwgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBweCA9IDA7IHB4IDw9IGdyYXBoVyAtIDEyOyBweCArPSA2KSB7XG4gICAgICBjb25zdCB0ID0gcHggLyAoZ3JhcGhXIC0gMTIpO1xuICAgICAgY29uc3QgeU9mZiA9IE1hdGguc2luKHQgKiBNYXRoLlBJICogMiArIHBoYXNlKSAqIGFtcFB4O1xuICAgICAgY29uc3QgZHJhd1ggPSBneCArIDYgKyBweDtcbiAgICAgIGNvbnN0IGRyYXdZID0gbWFnbWFZIC0gNyArIHlPZmY7XG4gICAgICBpZiAocHggPT09IDApIGcubW92ZVRvKGRyYXdYLCBkcmF3WSk7XG4gICAgICBlbHNlIGcubGluZVRvKGRyYXdYLCBkcmF3WSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5sYWJlbENydXN0U3ViXG4gICAgICAuc2V0VGV4dChgQ1JVU1QgRkxFWDogXHUwMEIxJHtzdGF0ZS50aWRhbEZsZXhNZXRlcnMudG9GaXhlZCgwKX1tICBcdTIwMjIgIE1BR01BOiAke3N0YXRlLm1hZ21hUHJlc3N1cmV9JWApXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGd5ICsgMTIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4uL3N5c3RlbXMvc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7XG4gIEVEVUNBVElPTl9DT05DRVBUUyxcbiAgTUlTU0lPTl9QSEFTRVMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBDb25jZXB0SWQsIFNpbXVsYXRpb25TdGF0ZSwgVmlld01vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW06IFNpbXVsYXRpb25FbmdpbmU7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kQ29udHJvbGxlcjtcblxuICAvLyBQZXJzaXN0ZW50IERPTSByZWZzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wSHVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlkSHVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYm90dG9tSHVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxIb3N0ITogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gRHluYW1pYyBlbGVtZW50cyB1cGRhdGVkIG9uIHN0YXRlIGNoYW5nZVxuICBwcml2YXRlIHBoYXNlTGFiZWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2dyZXNzUGN0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc0ZpbGxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEZsZXhFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFZvbGNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFBsdW1lRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxJbnRlZ3JpdHlFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZUNoaXBFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhhemFyZENvbnRhaW5lckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxDb250YWluZXJFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWNjU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlY2NWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVjY1RhcmdldEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZXNWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc1RhcmdldEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbERlY2tFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdmlld0J0bnM6IFJlY29yZDxWaWV3TW9kZSwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0ge30gYXMgUmVjb3JkPFZpZXdNb2RlLCBIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgdGltZUJ0bnM6IFJlY29yZDxudW1iZXIsIEhUTUxCdXR0b25FbGVtZW50PiA9IHt9IGFzIFJlY29yZDxudW1iZXIsIEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0VG9hc3ROb25jZSA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZW5kZXJlZEhhemFyZEtleSA9ICcnO1xuICBwcml2YXRlIHJlbmRlcmVkTW9kYWxLZXkgPSAnJztcbiAgcHJpdmF0ZSByZW5kZXJlZFR1dG9yaWFsS2V5ID0gJyc7XG4gIHByaXZhdGUgZGVja0NvbGxhcHNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogU2ltdWxhdGlvbkVuZ2luZSwgc291bmQ6IFNvdW5kQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLnJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gICAgdGhpcy5idWlsZFNrZWxldG9uKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNrZWxldG9uKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIDEuIFRpdGxlIE92ZXJsYXkgKGRpc21pc3NlcyBjbGVhbmx5IG9uIGZpcnN0IGNsaWNrL3RhcClcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTmFtZSA9ICd0aXRsZS1vdmVybGF5JztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFkZ2VcIj5Kb3ZpYW4gR2VvcGh5c2ljcyBPYnNlcnZhdG9yeTwvZGl2PlxuICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+SU86IFZPTENBTklDIFJFU09OQU5DRTwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICBTdGVwIGludG8gdGhlIHJvbGUgb2YgYSB0aWRhbC12b2xjYW5pc20gZ2VvcGh5c2ljaXN0LiBUdW5lIEp1cGl0ZXJcdTIwMTlzIDE6Mjo0IExhcGxhY2Ugb3JiaXRhbCByZXNvbmFuY2UsIGZsZXggSW9cdTIwMTlzIHNvbGlkIHJvY2sgY3J1c3QgYnkgMTAwIG1ldGVycywgYW5kIG1vbml0b3IgNDAwIGFjdGl2ZSBzdWxmdXIgdm9sY2Fub2VzIVxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsc1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtcGlsbFwiPjE6Mjo0IExhcGxhY2UgUmVzb25hbmNlPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtcGlsbFwiPjEwMG0gUm9jayBUaWRlczwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLXBpbGxcIj4zMDAga20gU3VsZnVyIFBsdW1lczwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLXBpbGxcIj5QbGFzbWEgVG9ydXMgJmFtcDsgQXVyb3Jhczwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGp1c3RpZnktY29udGVudDpjZW50ZXI7IGdhcDoxMHB4OyBmbGV4LXdyYXA6d3JhcDtcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWxhdW5jaC1taXNzaW9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPkxhdW5jaCBNaXNzaW9uPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIDIuIFRvcCBIVURcbiAgICB0aGlzLnRvcEh1ZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTmFtZSA9ICd0b3AtaHVkIGhpZGRlbic7XG4gICAgdGhpcy50b3BIdWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlzc2lvbi1ibG9ja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzaW9uLXRpdGxlLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJodWQtcGhhc2UtbGFiZWxcIj5QaGFzZSAxOiBSZXNvbmFuY2UgQ2FsaWJyYXRpb248L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cImh1ZC1wcm9ncmVzcy1wY3RcIj4wJTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3Jlc3MtdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgaWQ9XCJodWQtcHJvZ3Jlc3MtZmlsbFwiIGNsYXNzPVwicHJvZ3Jlc3MtZmlsbFwiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1tZXRyaWNzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpY1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5DcnVzdCBGbGV4PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtZmxleFwiIGNsYXNzPVwibWV0cmljLXZhbCB3YXJuXCI+NDIgbTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1sYWJlbFwiPlZvbGNhbm9lczwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwidmFsLXZvbGNcIiBjbGFzcz1cIm1ldHJpYy12YWwgaG90XCI+MTgwPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLWxhYmVsXCI+TWF4IFBsdW1lPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtcGx1bWVcIiBjbGFzcz1cIm1ldHJpYy12YWwgcGxhc21hXCI+MTM1IGttPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLWxhYmVsXCI+UHJvYmU8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cInZhbC1pbnRlZ3JpdHlcIiBjbGFzcz1cIm1ldHJpYy12YWwgZ29vZFwiPjEwMCU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwIGludGVyYWN0aXZlIHZpZXctYmFyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tdmlldy1vcmJpdGFsXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5IGFjdGl2ZVwiIHRpdGxlPVwiT3JiaXRhbCBSZXNvbmFuY2UgVmlldyAoMSlcIj5PcmJpdDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXZpZXctc3VyZmFjZVwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHRpdGxlPVwiSW8gQ3J1c3QgJiBQbHVtZXMgVmlldyAoMilcIj5JbyBDcnVzdDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXZpZXctc3BsaXRcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0aXRsZT1cIlNwbGl0IER1YWwgVmlldyAoMylcIj5TcGxpdDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWdsb3NzYXJ5XCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdGl0bGU9XCJLLTEyIFNjaWVuY2UgRmllbGQgR3VpZGVcIj5HdWlkZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW11dGVcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPlNGWDogT048L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyAzLiBNaWQgSFVEIChPYmplY3RpdmUgY2hpcCwgVG9hc3QgQmFubmVyLCBBY3RpdmUgSGF6YXJkIEJhbm5lciwgVHV0b3JpYWwgQ2FyZClcbiAgICB0aGlzLm1pZEh1ZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMubWlkSHVkLmNsYXNzTmFtZSA9ICdtaWQtaHVkIGhpZGRlbic7XG4gICAgdGhpcy5taWRIdWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBpZD1cIm9iamVjdGl2ZS1jaGlwXCIgY2xhc3M9XCJvYmplY3RpdmUtY2hpcFwiPjwvZGl2PlxuICAgICAgPGRpdiBpZD1cInRvYXN0LWJhbm5lclwiIGNsYXNzPVwidG9hc3QtYmFubmVyXCI+PC9kaXY+XG4gICAgICA8ZGl2IGlkPVwiaGF6YXJkLWNvbnRhaW5lclwiIGNsYXNzPVwiaW50ZXJhY3RpdmVcIiBzdHlsZT1cIndpZHRoOjEwMCU7IGRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OmNlbnRlcjtcIj48L2Rpdj5cbiAgICAgIDxkaXYgaWQ9XCJ0dXRvcmlhbC1jb250YWluZXJcIiBjbGFzcz1cImludGVyYWN0aXZlXCIgc3R5bGU9XCJ3aWR0aDoxMDAlOyBkaXNwbGF5OmZsZXg7IGp1c3RpZnktY29udGVudDpjZW50ZXI7XCI+PC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnRvYXN0RWwgPSB0aGlzLm1pZEh1ZC5xdWVyeVNlbGVjdG9yKCcjdG9hc3QtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICAvLyA0LiBCb3R0b20gQ29udHJvbCBEZWNrXG4gICAgdGhpcy5ib3R0b21IdWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLmJvdHRvbUh1ZC5jbGFzc05hbWUgPSAnYm90dG9tLWh1ZCBoaWRkZW4nO1xuICAgIHRoaXMuYm90dG9tSHVkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgaWQ9XCJjb250cm9sLWRlY2tcIiBjbGFzcz1cImNvbnRyb2wtZGVjayBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRvZ2dsZS1kZWNrXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5IGRlY2stdG9nZ2xlLWJ0blwiPkNvbnRyb2xzPC9idXR0b24+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbGFiZWxcIj5PcmJpdGFsIEVjY2VudHJpY2l0eSAoZSk8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cImVjYy12YWxcIiBjbGFzcz1cInNsaWRlci12YWx1ZVwiPjAuMDAyMjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXdyYXBcIj5cbiAgICAgICAgICAgIDxkaXYgaWQ9XCJlY2MtdGFyZ2V0XCIgY2xhc3M9XCJ0YXJnZXQtem9uZS1iYXJcIj48L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cImVjYy1zbGlkZXJcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMC4wMTJcIiBzdGVwPVwiMC4wMDAxXCIgdmFsdWU9XCIwLjAwMjJcIiAvPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPkxhcGxhY2UgUmVzb25hbmNlIFB1bGw8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cInJlcy12YWxcIiBjbGFzcz1cInNsaWRlci12YWx1ZVwiPjQ4JTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXdyYXBcIj5cbiAgICAgICAgICAgIDxkaXYgaWQ9XCJyZXMtdGFyZ2V0XCIgY2xhc3M9XCJ0YXJnZXQtem9uZS1iYXJcIj48L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cInJlcy1zbGlkZXJcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjFcIiB2YWx1ZT1cIjQ4XCIgLz5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aW1lLWNvbnRyb2xzXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10LTBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0aXRsZT1cIlBhdXNlIChTcGFjZSlcIj5QYXVzZTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdC0wNVwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiPjAuNVx1MDBENzwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdC0xXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5IGFjdGl2ZVwiPjFcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXQtMlwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiPjJcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gNS4gTW9kYWwgSG9zdCAoQ29uY2VwdCBQb3AtVXBzLCBHbG9zc2FyeSwgVmljdG9yeS9HYW1lT3ZlcilcbiAgICB0aGlzLm1vZGFsSG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMubW9kYWxIb3N0LmNsYXNzTmFtZSA9ICdoaWRkZW4nO1xuXG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMudGl0bGVPdmVybGF5KTtcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy50b3BIdWQpO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLm1pZEh1ZCk7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMuYm90dG9tSHVkKTtcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5tb2RhbEhvc3QpO1xuXG4gICAgLy8gR3JhYiByZWZzXG4gICAgdGhpcy5waGFzZUxhYmVsRWwgPSB0aGlzLnRvcEh1ZC5xdWVyeVNlbGVjdG9yKCcjaHVkLXBoYXNlLWxhYmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5wcm9ncmVzc1BjdEVsID0gdGhpcy50b3BIdWQucXVlcnlTZWxlY3RvcignI2h1ZC1wcm9ncmVzcy1wY3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnByb2dyZXNzRmlsbEVsID0gdGhpcy50b3BIdWQucXVlcnlTZWxlY3RvcignI2h1ZC1wcm9ncmVzcy1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy52YWxGbGV4RWwgPSB0aGlzLnRvcEh1ZC5xdWVyeVNlbGVjdG9yKCcjdmFsLWZsZXgnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnZhbFZvbGNFbCA9IHRoaXMudG9wSHVkLnF1ZXJ5U2VsZWN0b3IoJyN2YWwtdm9sYycpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudmFsUGx1bWVFbCA9IHRoaXMudG9wSHVkLnF1ZXJ5U2VsZWN0b3IoJyN2YWwtcGx1bWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnZhbEludGVncml0eUVsID0gdGhpcy50b3BIdWQucXVlcnlTZWxlY3RvcignI3ZhbC1pbnRlZ3JpdHknKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMub2JqZWN0aXZlQ2hpcEVsID0gdGhpcy5taWRIdWQucXVlcnlTZWxlY3RvcignI29iamVjdGl2ZS1jaGlwJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5oYXphcmRDb250YWluZXJFbCA9IHRoaXMubWlkSHVkLnF1ZXJ5U2VsZWN0b3IoJyNoYXphcmQtY29udGFpbmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50dXRvcmlhbENvbnRhaW5lckVsID0gdGhpcy5taWRIdWQucXVlcnlTZWxlY3RvcignI3R1dG9yaWFsLWNvbnRhaW5lcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gICAgdGhpcy5jb250cm9sRGVja0VsID0gdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2NvbnRyb2wtZGVjaycpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuZWNjU2xpZGVyID0gdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2VjYy1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuZWNjVmFsRWwgPSB0aGlzLmJvdHRvbUh1ZC5xdWVyeVNlbGVjdG9yKCcjZWNjLXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuZWNjVGFyZ2V0RWwgPSB0aGlzLmJvdHRvbUh1ZC5xdWVyeVNlbGVjdG9yKCcjZWNjLXRhcmdldCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMucmVzU2xpZGVyID0gdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI3Jlcy1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMucmVzVmFsRWwgPSB0aGlzLmJvdHRvbUh1ZC5xdWVyeVNlbGVjdG9yKCcjcmVzLXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMucmVzVGFyZ2V0RWwgPSB0aGlzLmJvdHRvbUh1ZC5xdWVyeVNlbGVjdG9yKCcjcmVzLXRhcmdldCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gICAgdGhpcy52aWV3QnRucyA9IHtcbiAgICAgIG9yYml0YWw6IHRoaXMudG9wSHVkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tdmlldy1vcmJpdGFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICBzdXJmYWNlOiB0aGlzLnRvcEh1ZC5xdWVyeVNlbGVjdG9yKCcjYnRuLXZpZXctc3VyZmFjZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgc3BsaXQ6IHRoaXMudG9wSHVkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tdmlldy1zcGxpdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIH07XG5cbiAgICB0aGlzLnRpbWVCdG5zID0ge1xuICAgICAgMDogdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2J0bi10LTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIDAuNTogdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2J0bi10LTA1JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICAxOiB0aGlzLmJvdHRvbUh1ZC5xdWVyeVNlbGVjdG9yKCcjYnRuLXQtMScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgMjogdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2J0bi10LTInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICB9O1xuXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy50b3BIdWQucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgbGF1bmNoQnRuID0gdGhpcy50aXRsZU92ZXJsYXkucXVlcnlTZWxlY3RvcignI2J0bi1sYXVuY2gtbWlzc2lvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGxhdW5jaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVN1Y2Nlc3MoKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TWlzc2lvbihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnZpZXdCdG5zLm9yYml0YWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2V0Vmlld01vZGUoJ29yYml0YWwnKTtcbiAgICB9KTtcbiAgICB0aGlzLnZpZXdCdG5zLnN1cmZhY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2V0Vmlld01vZGUoJ3N1cmZhY2UnKTtcbiAgICB9KTtcbiAgICB0aGlzLnZpZXdCdG5zLnNwbGl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnNldFZpZXdNb2RlKCdzcGxpdCcpO1xuICAgIH0pO1xuXG4gICAgKHRoaXMudG9wSHVkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudCkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ub3Blbkdsb3NzYXJ5KCF0aGlzLnNpbS5zdGF0ZS5nbG9zc2FyeU9wZW4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJztcbiAgICB9KTtcblxuICAgIHRoaXMuZWNjU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2V0RWNjZW50cmljaXR5KHBhcnNlRmxvYXQodGhpcy5lY2NTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlc1NsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFJlc29uYW5jZVB1bGwocGFyc2VGbG9hdCh0aGlzLnJlc1NsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBzY2FsZSBvZiBbMCwgMC41LCAxLCAyXSkge1xuICAgICAgdGhpcy50aW1lQnRuc1tzY2FsZV0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLnNldFRpbWVTY2FsZShzY2FsZSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBkZWNrVG9nZ2xlID0gdGhpcy5ib3R0b21IdWQucXVlcnlTZWxlY3RvcignI2J0bi10b2dnbGUtZGVjaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGRlY2tUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmRlY2tDb2xsYXBzZWQgPSAhdGhpcy5kZWNrQ29sbGFwc2VkO1xuICAgICAgdGhpcy5jb250cm9sRGVja0VsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsIHRoaXMuZGVja0NvbGxhcHNlZCk7XG4gICAgICBkZWNrVG9nZ2xlLnRleHRDb250ZW50ID0gdGhpcy5kZWNrQ29sbGFwc2VkID8gJ1Nob3cgQ29udHJvbHMnIDogJ0hpZGUgQ29udHJvbHMnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIChzKSA9PiB0aGlzLnJlbmRlcihzKSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLm1pZEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmJvdHRvbUh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcblxuICAgIGlmIChpc1RpdGxlKSB7XG4gICAgICB0aGlzLm1vZGFsSG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUb2FzdCBub3RpZmljYXRpb25cbiAgICBpZiAoc3RhdGUubGFzdEV2ZW50Tm9uY2UgIT09IHRoaXMubGFzdFRvYXN0Tm9uY2UgJiYgc3RhdGUubGFzdEV2ZW50TWVzc2FnZSkge1xuICAgICAgdGhpcy5sYXN0VG9hc3ROb25jZSA9IHN0YXRlLmxhc3RFdmVudE5vbmNlO1xuICAgICAgdGhpcy5zaG93VG9hc3Qoc3RhdGUubGFzdEV2ZW50TWVzc2FnZSk7XG4gICAgfVxuXG4gICAgLy8gVG9wIEhVRCByZWFkb3V0c1xuICAgIGNvbnN0IHBoYXNlID0gTUlTU0lPTl9QSEFTRVNbc3RhdGUucGhhc2VJbmRleF0gPz8gTUlTU0lPTl9QSEFTRVNbMF07XG4gICAgdGhpcy5waGFzZUxhYmVsRWwudGV4dENvbnRlbnQgPSBzdGF0ZS5zYW5kYm94TW9kZSA/ICdGcmVlIFNhbmRib3ggTW9kZScgOiBwaGFzZS5uYW1lO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoc3RhdGUucmVzZWFyY2hQcm9ncmVzcyk7XG4gICAgdGhpcy5wcm9ncmVzc1BjdEVsLnRleHRDb250ZW50ID0gc3RhdGUuc2FuZGJveE1vZGUgPyBgU2NvcmUgJHtzdGF0ZS5zY29yZX1gIDogYCR7cGN0fSVgO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsRWwuc3R5bGUud2lkdGggPSBgJHtzdGF0ZS5zYW5kYm94TW9kZSA/IDEwMCA6IHBjdH0lYDtcblxuICAgIHRoaXMudmFsRmxleEVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUudGlkYWxGbGV4TWV0ZXJzLnRvRml4ZWQoMCl9IG1gO1xuICAgIHRoaXMudmFsVm9sY0VsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuYWN0aXZlVm9sY2Fub2VzfWA7XG4gICAgdGhpcy52YWxQbHVtZUVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUubWF4UGx1bWVLbX0ga21gO1xuICAgIHRoaXMudmFsSW50ZWdyaXR5RWwudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5wcm9iZUludGVncml0eX0lYDtcbiAgICB0aGlzLnZhbEludGVncml0eUVsLmNsYXNzTmFtZSA9IGBtZXRyaWMtdmFsICR7XG4gICAgICBzdGF0ZS5wcm9iZUludGVncml0eSA+IDYwID8gJ2dvb2QnIDogc3RhdGUucHJvYmVJbnRlZ3JpdHkgPiAzMCA/ICd3YXJuJyA6ICdob3QnXG4gICAgfWA7XG5cbiAgICAvLyBWaWV3IGJ1dHRvbnNcbiAgICAoWydvcmJpdGFsJywgJ3N1cmZhY2UnLCAnc3BsaXQnXSBhcyBWaWV3TW9kZVtdKS5mb3JFYWNoKChtKSA9PiB7XG4gICAgICB0aGlzLnZpZXdCdG5zW21dLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLnZpZXdNb2RlID09PSBtKTtcbiAgICB9KTtcblxuICAgIC8vIFRpbWUgYnV0dG9uc1xuICAgIChbMCwgMC41LCAxLCAyXSBhcyBjb25zdCkuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgY29uc3QgaXNBY3RpdmUgPSB0ID09PSAwID8gc3RhdGUucGF1c2VkIDogIXN0YXRlLnBhdXNlZCAmJiBzdGF0ZS50aW1lU2NhbGUgPT09IHQ7XG4gICAgICB0aGlzLnRpbWVCdG5zW3RdLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzQWN0aXZlKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJztcblxuICAgIC8vIFNsaWRlcnMgJiBncmVlbiB0YXJnZXQgem9uZSBiYXJzXG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuZWNjU2xpZGVyKSB7XG4gICAgICB0aGlzLmVjY1NsaWRlci52YWx1ZSA9IHN0YXRlLmVjY2VudHJpY2l0eS50b0ZpeGVkKDQpO1xuICAgIH1cbiAgICB0aGlzLmVjY1ZhbEVsLnRleHRDb250ZW50ID0gc3RhdGUuZWNjZW50cmljaXR5LnRvRml4ZWQoNCk7XG4gICAgY29uc3QgZWNjTWluUGN0ID0gKHN0YXRlLnRhcmdldEVjY01pbiAvIDAuMDEyKSAqIDEwMDtcbiAgICBjb25zdCBlY2NNYXhQY3QgPSAoc3RhdGUudGFyZ2V0RWNjTWF4IC8gMC4wMTIpICogMTAwO1xuICAgIHRoaXMuZWNjVGFyZ2V0RWwuc3R5bGUubGVmdCA9IGAke2VjY01pblBjdH0lYDtcbiAgICB0aGlzLmVjY1RhcmdldEVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoNCwgZWNjTWF4UGN0IC0gZWNjTWluUGN0KX0lYDtcblxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnJlc1NsaWRlcikge1xuICAgICAgdGhpcy5yZXNTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzdGF0ZS5yZXNvbmFuY2VQdWxsKSk7XG4gICAgfVxuICAgIHRoaXMucmVzVmFsRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLnJlc29uYW5jZVB1bGwpfSVgO1xuICAgIHRoaXMucmVzVGFyZ2V0RWwuc3R5bGUubGVmdCA9IGAke3N0YXRlLnRhcmdldFJlc01pbn0lYDtcbiAgICB0aGlzLnJlc1RhcmdldEVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoNCwgc3RhdGUudGFyZ2V0UmVzTWF4IC0gc3RhdGUudGFyZ2V0UmVzTWluKX0lYDtcblxuICAgIC8vIE9iamVjdGl2ZSBjaGlwXG4gICAgaWYgKHN0YXRlLmFjdGl2ZUhhemFyZCkge1xuICAgICAgdGhpcy5vYmplY3RpdmVDaGlwRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlQ2hpcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3Qgem9uZVN0YXR1cyA9IHN0YXRlLmluT3B0aW1hbFpvbmVcbiAgICAgICAgPyAnPHN0cm9uZyBzdHlsZT1cImNvbG9yOiM0YWRlODBcIj5PUFRJTUFMIFRJREFMIFpPTkU8L3N0cm9uZz4nXG4gICAgICAgIDogJzxzdHJvbmcgc3R5bGU9XCJjb2xvcjojZjRkMDNmXCI+VFVORSBTTElERVJTIFRPIEdSRUVOIFpPTkU8L3N0cm9uZz4nO1xuICAgICAgdGhpcy5vYmplY3RpdmVDaGlwRWwuaW5uZXJIVE1MID0gYCR7em9uZVN0YXR1c30gXHUyMDIyICR7cGhhc2Uub2JqZWN0aXZlVGV4dH1gO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBIYXphcmQgQmFubmVyXG4gICAgdGhpcy5yZW5kZXJIYXphcmRCYW5uZXIoc3RhdGUpO1xuXG4gICAgLy8gVHV0b3JpYWwgQ2FyZFxuICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoc3RhdGUpO1xuXG4gICAgLy8gTW9kYWxzIChDb25jZXB0IC8gR2xvc3NhcnkgLyBWaWN0b3J5IC8gR2FtZU92ZXIpXG4gICAgdGhpcy5yZW5kZXJNb2RhbHMoc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIYXphcmRCYW5uZXIoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGggPSBzdGF0ZS5hY3RpdmVIYXphcmQ7XG4gICAgaWYgKCFoKSB7XG4gICAgICBpZiAodGhpcy5yZW5kZXJlZEhhemFyZEtleSAhPT0gJycpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlZEhhemFyZEtleSA9ICcnO1xuICAgICAgICB0aGlzLmhhemFyZENvbnRhaW5lckVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGtleSA9IGAke2gudHlwZX06JHtoLnRhcmdldEZyZXFNSHogPz8gMH06JHtoLnRhcmdldFZvbGNhbm9JZCA/PyAnJ31gO1xuICAgIGlmICh0aGlzLnJlbmRlcmVkSGF6YXJkS2V5ICE9PSBrZXkpIHtcbiAgICAgIHRoaXMucmVuZGVyZWRIYXphcmRLZXkgPSBrZXk7XG4gICAgICBsZXQgYWN0aW9uSHRtbCA9ICcnO1xuICAgICAgaWYgKGgudHlwZSA9PT0gJ2NydXN0YWxfZmlzc3VyZScpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8YnV0dG9uIGlkPVwiYnRuLWhhei12ZW50XCIgY2xhc3M9XCJidG4taGF6YXJkXCI+VmVudCBNYWdtYSBQcmVzc3VyZTwvYnV0dG9uPmA7XG4gICAgICB9IGVsc2UgaWYgKGgudHlwZSA9PT0gJ3JhZGlhdGlvbl9zdXJnZScpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGBcbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWhhei1zaGllbGRcIiBjbGFzcz1cImJ0bi1oYXphcmRcIj5Cb29zdCBTaGllbGRzPC9idXR0b24+XG4gICAgICAgICAgPHNwYW4gaWQ9XCJoYXotc2hpZWxkLXJlYWRvdXRcIiBjbGFzcz1cImZyZXEtcmVhZG91dFwiPlNoaWVsZDogJHtNYXRoLnJvdW5kKHN0YXRlLnNoaWVsZFBvd2VyKX0lIC8gJHtoLnNoaWVsZFRocmVzaG9sZH0lPC9zcGFuPlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIGlmIChoLnR5cGUgPT09ICdzaWduYWxfcmVib290Jykge1xuICAgICAgICBhY3Rpb25IdG1sID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmcmVxLXR1bmVyXCI+XG4gICAgICAgICAgICA8aW5wdXQgaWQ9XCJoYXotZnJlcS1zbGlkZXJcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIxMjBcIiBtYXg9XCIyNDBcIiBzdGVwPVwiMVwiIHZhbHVlPVwiJHtoLmN1cnJlbnRGcmVxTUh6ID8/IDE1MH1cIiAvPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJoYXotZnJlcS1yZWFkb3V0XCIgY2xhc3M9XCJmcmVxLXJlYWRvdXRcIj4ke2guY3VycmVudEZyZXFNSHogPz8gMTUwfSAvICR7aC50YXJnZXRGcmVxTUh6fSBNSHo8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2UgaWYgKGgudHlwZSA9PT0gJ3Jlc29uYW5jZV9zaGlmdCcpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8c3BhbiBjbGFzcz1cImZyZXEtcmVhZG91dFwiIHN0eWxlPVwiY29sb3I6I2Y0ZDAzZlwiPlR1bmUgYm90dG9tIEVjY2VudHJpY2l0eSAmYW1wOyBSZXNvbmFuY2Ugc2xpZGVycyBpbnRvIGdyZWVuIGJhbmRzITwvc3Bhbj5gO1xuICAgICAgfSBlbHNlIGlmIChoLnR5cGUgPT09ICdwbHVtZV9zdXJnZScpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8YnV0dG9uIGlkPVwiYnRuLWhhei1ldmFjXCIgY2xhc3M9XCJidG4taGF6YXJkXCI+SXNzdWUgUGx1bWUgRXZhY3VhdGlvbiBBbGVydDwvYnV0dG9uPmA7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuaGF6YXJkQ29udGFpbmVyRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaGF6YXJkLWJhbm5lclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoYXphcmQtaGVhZGVyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImhhemFyZC10aXRsZVwiPlx1MjZBMCAke2gudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJoYXotdGltZXJcIiBjbGFzcz1cImhhemFyZC10aW1lclwiPiR7aC50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9czwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGF6YXJkLWRlc2NcIj4ke2guZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhhemFyZC1hY3Rpb25zXCI+JHthY3Rpb25IdG1sfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IHZlbnRCdG4gPSB0aGlzLmhhemFyZENvbnRhaW5lckVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4taGF6LXZlbnQnKTtcbiAgICAgIHZlbnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0udmVudENydXN0YWxGaXNzdXJlKCkpO1xuXG4gICAgICBjb25zdCBzaGllbGRCdG4gPSB0aGlzLmhhemFyZENvbnRhaW5lckVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4taGF6LXNoaWVsZCcpO1xuICAgICAgc2hpZWxkQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZVNoaWVsZEJvb3N0KHRydWUpKTtcblxuICAgICAgY29uc3QgZXZhY0J0biA9IHRoaXMuaGF6YXJkQ29udGFpbmVyRWwucXVlcnlTZWxlY3RvcignI2J0bi1oYXotZXZhYycpO1xuICAgICAgZXZhY0J0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS50cmlnZ2VyUGx1bWVFdmFjdWF0aW9uKCkpO1xuXG4gICAgICBjb25zdCBmcmVxU2xpZGVyID0gdGhpcy5oYXphcmRDb250YWluZXJFbC5xdWVyeVNlbGVjdG9yKCcjaGF6LWZyZXEtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgICBmcmVxU2xpZGVyPy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0U2lnbmFsRnJlcXVlbmN5KHBhcnNlRmxvYXQoZnJlcVNsaWRlci52YWx1ZSkpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTGl2ZSB1cGRhdGVzIGluc2lkZSBoYXphcmQgYmFubmVyXG4gICAgY29uc3QgdGltZXJFbCA9IHRoaXMuaGF6YXJkQ29udGFpbmVyRWwucXVlcnlTZWxlY3RvcignI2hhei10aW1lcicpO1xuICAgIGlmICh0aW1lckVsKSB0aW1lckVsLnRleHRDb250ZW50ID0gYCR7aC50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9c2A7XG5cbiAgICBjb25zdCBzaGllbGRSZWFkb3V0ID0gdGhpcy5oYXphcmRDb250YWluZXJFbC5xdWVyeVNlbGVjdG9yKCcjaGF6LXNoaWVsZC1yZWFkb3V0Jyk7XG4gICAgaWYgKHNoaWVsZFJlYWRvdXQpIHtcbiAgICAgIHNoaWVsZFJlYWRvdXQudGV4dENvbnRlbnQgPSBgU2hpZWxkOiAke01hdGgucm91bmQoc3RhdGUuc2hpZWxkUG93ZXIpfSUgLyAke2guc2hpZWxkVGhyZXNob2xkID8/IDgwfSVgO1xuICAgIH1cblxuICAgIGNvbnN0IGZyZXFSZWFkb3V0ID0gdGhpcy5oYXphcmRDb250YWluZXJFbC5xdWVyeVNlbGVjdG9yKCcjaGF6LWZyZXEtcmVhZG91dCcpO1xuICAgIGlmIChmcmVxUmVhZG91dCkge1xuICAgICAgZnJlcVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGguY3VycmVudEZyZXFNSHogPz8gMTUwKX0gLyAke2gudGFyZ2V0RnJlcU1Ien0gTUh6YDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoIXN0YXRlLnR1dG9yaWFsQWN0aXZlIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5yZW5kZXJlZFR1dG9yaWFsS2V5ICE9PSAnJykge1xuICAgICAgICB0aGlzLnJlbmRlcmVkVHV0b3JpYWxLZXkgPSAnJztcbiAgICAgICAgdGhpcy50dXRvcmlhbENvbnRhaW5lckVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGF0ZS50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgY29uc3Qga2V5ID0gc3RlcCA/IHN0ZXAuaWQgOiAnJztcbiAgICBpZiAodGhpcy5yZW5kZXJlZFR1dG9yaWFsS2V5ID09PSBrZXkpIHJldHVybjtcbiAgICB0aGlzLnJlbmRlcmVkVHV0b3JpYWxLZXkgPSBrZXk7XG5cbiAgICBjb25zdCBpc0xhc3QgPSBzdGF0ZS50dXRvcmlhbFN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIHRoaXMudHV0b3JpYWxDb250YWluZXJFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHV0b3JpYWwtc3RlcFwiPiR7c3RlcC5zdGVwTGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LXNraXBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzBweDsgcGFkZGluZzo0cHggMTBweDsgZm9udC1zaXplOjEycHg7XCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDsgZm9udC1zaXplOjE2cHg7IGNvbG9yOiNmNGQwM2Y7IG1hcmdpbi1ib3R0b206NHB4O1wiPiR7c3RlcC50aXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLXRleHRcIj4ke3N0ZXAuaW5zdHJ1Y3Rpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6I2I4ZThmZjtcIj4ke3N0ZXAuaGludH08L3NwYW4+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzhweDsgcGFkZGluZzo3cHggMThweDsgZm9udC1zaXplOjE0cHg7XCI+JHtpc0xhc3QgPyAnQmVnaW4gUmVzZWFyY2gnIDogJ05leHQnfTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnR1dG9yaWFsQ29udGFpbmVyRWwucXVlcnlTZWxlY3RvcignI2J0bi10dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnR1dG9yaWFsQ29udGFpbmVyRWwucXVlcnlTZWxlY3RvcignI2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWxzKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBsZXQgbW9kYWxLZXkgPSAnJztcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScpIG1vZGFsS2V5ID0gJ3ZpY3RvcnknO1xuICAgIGVsc2UgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgbW9kYWxLZXkgPSAnZ2FtZW92ZXInO1xuICAgIGVsc2UgaWYgKHN0YXRlLmdsb3NzYXJ5T3BlbikgbW9kYWxLZXkgPSAnZ2xvc3NhcnknO1xuICAgIGVsc2UgaWYgKHN0YXRlLnBlbmRpbmdDb25jZXB0KSBtb2RhbEtleSA9IGBjb25jZXB0OiR7c3RhdGUucGVuZGluZ0NvbmNlcHR9YDtcblxuICAgIGlmIChtb2RhbEtleSA9PT0gJycpIHtcbiAgICAgIGlmICh0aGlzLnJlbmRlcmVkTW9kYWxLZXkgIT09ICcnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZWRNb2RhbEtleSA9ICcnO1xuICAgICAgICB0aGlzLm1vZGFsSG9zdC5jbGFzc05hbWUgPSAnaGlkZGVuJztcbiAgICAgICAgdGhpcy5tb2RhbEhvc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucmVuZGVyZWRNb2RhbEtleSA9PT0gbW9kYWxLZXkpIHJldHVybjtcbiAgICB0aGlzLnJlbmRlcmVkTW9kYWxLZXkgPSBtb2RhbEtleTtcbiAgICB0aGlzLm1vZGFsSG9zdC5jbGFzc05hbWUgPSAnbW9kYWwtYmFja2Ryb3AnO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLm1vZGFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPk1pc3Npb24gQWNjb21wbGlzaGVkPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NYXN0ZXIgR2VvcGh5c2ljaXN0IENlcnRpZmllZCE8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgICAgWW91IHN1Y2Nlc3NmdWxseSBtYXBwZWQgSW9cdTIwMTlzIDE6Mjo0IExhcGxhY2UgcmVzb25hbmNlLCBtZWFzdXJlZCAxMDAtbWV0ZXIgc29saWQgcm9jayB0aWRlcywgdHJhY2tlZCAzMDAga20gc3VsZnVyIHBsdW1lcywgYW5kIHByb3RlY3RlZCB0aGUgcHJvYmUgdGhyb3VnaCBKdXBpdGVyXHUyMDE5cyBoYXJzaCBwbGFzbWEgdG9ydXMhXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0cy1ncmlkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwibGFiZWxcIj5SZXNlYXJjaCBTY29yZTwvZGl2PjxkaXYgY2xhc3M9XCJ2YWx1ZVwiPiR7c3RhdGUuc2NvcmV9PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwibGFiZWxcIj5IYXphcmRzIFJlc29sdmVkPC9kaXY+PGRpdiBjbGFzcz1cInZhbHVlXCI+JHtzdGF0ZS5oYXphcmRzUmVzb2x2ZWR9PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwibGFiZWxcIj5QZWFrIENydXN0IEZsZXg8L2Rpdj48ZGl2IGNsYXNzPVwidmFsdWVcIj4ke3N0YXRlLnBlYWtGbGV4TWV0ZXJzLnRvRml4ZWQoMCl9IG08L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxkaXYgY2xhc3M9XCJsYWJlbFwiPlBlYWsgUGx1bWU8L2Rpdj48ZGl2IGNsYXNzPVwidmFsdWVcIj4ke3N0YXRlLnBlYWtQbHVtZUttfSBrbTwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tc2FuZGJveFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiPkNvbnRpbnVlIFNhbmRib3g8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVwbGF5XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7IHBhZGRpbmc6MTBweCAyMHB4O1wiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbEhvc3QucXVlcnlTZWxlY3RvcignI2J0bi1zYW5kYm94Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5jb250aW51ZVNhbmRib3goKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5tb2RhbEhvc3QucXVlcnlTZWxlY3RvcignI2J0bi1yZXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVN1Y2Nlc3MoKTtcbiAgICAgICAgdGhpcy5zaW0ucmVzdGFydE1pc3Npb24oKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMubW9kYWxIb3N0LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIiBzdHlsZT1cImJvcmRlci1jb2xvcjojZmY0NzU3O1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIiBzdHlsZT1cImNvbG9yOiNmZjZiNmI7XCI+VGVsZW1ldHJ5IExvc3Q8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiIHN0eWxlPVwiY29sb3I6I2ZmNmI2YjtcIj5SZXNlYXJjaCBQcm9iZSBPZmZsaW5lPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICAgIEp1cGl0ZXJcdTIwMTlzIGludGVuc2UgcmFkaWF0aW9uIGFuZCBJb1x1MjAxOXMgdm9sY2FuaWMgaGF6YXJkcyBvdmVyd2hlbG1lZCB0aGUgb2JzZXJ2YXRvcnkgcHJvYmUuIFJlY2FsaWJyYXRlIHlvdXIgaW5zdHJ1bWVudHMgYW5kIGxhdW5jaCBhIGZyZXNoIHN1cnZleSFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXRzLWdyaWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxkaXYgY2xhc3M9XCJsYWJlbFwiPlJlc2VhcmNoIERhdGE8L2Rpdj48ZGl2IGNsYXNzPVwidmFsdWVcIj4ke01hdGgucm91bmQoc3RhdGUucmVzZWFyY2hQcm9ncmVzcyl9JTwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PGRpdiBjbGFzcz1cImxhYmVsXCI+SGF6YXJkcyBSZXNvbHZlZDwvZGl2PjxkaXYgY2xhc3M9XCJ2YWx1ZVwiPiR7c3RhdGUuaGF6YXJkc1Jlc29sdmVkfTwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmV0cnlcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgc3R5bGU9XCJmb250LXNpemU6MTVweDsgcGFkZGluZzoxMHB4IDIycHg7XCI+UmVsYXVuY2ggUHJvYmU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbEhvc3QucXVlcnlTZWxlY3RvcignI2J0bi1yZXRyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U3VjY2VzcygpO1xuICAgICAgICB0aGlzLnNpbS5yZXN0YXJ0TWlzc2lvbigpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLmdsb3NzYXJ5T3Blbikge1xuICAgICAgY29uc3QgaXRlbXMgPSAoT2JqZWN0LmtleXMoRURVQ0FUSU9OX0NPTkNFUFRTKSBhcyBDb25jZXB0SWRbXSlcbiAgICAgICAgLm1hcCgoaWQpID0+IHtcbiAgICAgICAgICBjb25zdCBjID0gRURVQ0FUSU9OX0NPTkNFUFRTW2lkXTtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICAgICAgPGg0PiR7Yy50aXRsZX08L2g0PlxuICAgICAgICAgICAgICA8cD4ke2Muc3VtbWFyeX08L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG4gICAgICB0aGlzLm1vZGFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPktcdTIwMTMxMiBTY2llbmNlIEZpZWxkIEd1aWRlPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5JbyBHZW9waHlzaWNzIEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktbGlzdFwiPiR7aXRlbXN9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1nbG9zc2FyeVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4OyBwYWRkaW5nOjEwcHggMjJweDtcIj5CYWNrIHRvIE9ic2VydmF0b3J5PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMubW9kYWxIb3N0LnF1ZXJ5U2VsZWN0b3IoJyNidG4tY2xvc2UtZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLm9wZW5HbG9zc2FyeShmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RhdGUucGVuZGluZ0NvbmNlcHQpIHtcbiAgICAgIGNvbnN0IGNvbmNlcHQgPSBFRFVDQVRJT05fQ09OQ0VQVFNbc3RhdGUucGVuZGluZ0NvbmNlcHRdO1xuICAgICAgdGhpcy5tb2RhbEhvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5TY2llbmNlIERpc2NvdmVyeSBcdTIwMjIgJHtjb25jZXB0LmNhdGVnb3J5fTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRpdGxlfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjb25jZXB0LnN1bW1hcnl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1zY2llbmNlLWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7Y29uY2VwdC5yZWFsV29ybGRTY2llbmNlfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tZGlzbWlzcy1jb25jZXB0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7IHBhZGRpbmc6MTBweCAyMnB4O1wiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbEhvc3QucXVlcnlTZWxlY3RvcignI2J0bi1kaXNtaXNzLWNvbmNlcHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDMyMDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtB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
