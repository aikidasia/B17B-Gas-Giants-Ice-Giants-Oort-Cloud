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

  // ../tmp/pf-build-phaser-shim-DKSsKn/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DKSsKn/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/GrandTourScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/solarSystem.ts
  var LAUNCH_YEAR = 1977.63;
  var INTERSTELLAR_WORLD_RADIUS = 458;
  var MU_SUN = 52e4;
  var BASE_BUS_WATTS = 110;
  var SUBSYSTEM_WATTS = {
    cameras: 120,
    science: 100,
    transmitter: 140,
    heater: 90
  };
  var PLANETS = [
    {
      id: "earth",
      name: "Earth",
      au: 1,
      worldRadius: 72,
      periodYears: 1,
      flybyYear: LAUNCH_YEAR,
      flybyAngleRad: 135 * Math.PI / 180,
      soiRadius: 22,
      spriteKey: "earth",
      displaySize: 28,
      colorHex: 6210246,
      accentCss: "#5ec2c6",
      gravityBoostKmS: 0,
      discoveries: ["Titan IIIE-Centaur Launch Injection"]
    },
    {
      id: "jupiter",
      name: "Jupiter",
      au: 5.2,
      worldRadius: 152,
      periodYears: 11.86,
      flybyYear: 1979.52,
      // Jul 1979
      flybyAngleRad: 40 * Math.PI / 180,
      soiRadius: 42,
      spriteKey: "jupiter",
      displaySize: 54,
      colorHex: 16038210,
      accentCss: "#f4b942",
      gravityBoostKmS: 10.2,
      discoveries: [
        "Great Red Spot Storm Mosaic",
        "Active Volcanoes on Io",
        "Europa Cracked Ice Crust"
      ]
    },
    {
      id: "saturn",
      name: "Saturn",
      au: 9.54,
      worldRadius: 232,
      periodYears: 29.46,
      flybyYear: 1981.65,
      // Aug 1981
      flybyAngleRad: -22 * Math.PI / 180,
      soiRadius: 42,
      spriteKey: "saturn",
      displaySize: 66,
      colorHex: 16045453,
      accentCss: "#f4d58d",
      gravityBoostKmS: 9.4,
      discoveries: [
        "Braided F-Ring & Dark Spokes",
        "Enceladus Smooth Ice Plains",
        "Titan Dense Nitrogen Haze"
      ]
    },
    {
      id: "uranus",
      name: "Uranus",
      au: 19.19,
      worldRadius: 318,
      periodYears: 84.01,
      flybyYear: 1986.06,
      // Jan 1986
      flybyAngleRad: -92 * Math.PI / 180,
      soiRadius: 40,
      spriteKey: "uranus",
      displaySize: 44,
      colorHex: 8118258,
      accentCss: "#7bdff2",
      gravityBoostKmS: 6.8,
      discoveries: [
        "10 New Moons & Faint Rings",
        "59\xB0 Tilted Magnetic Field",
        "Miranda Giant Ice Cliffs"
      ]
    },
    {
      id: "neptune",
      name: "Neptune",
      au: 30.07,
      worldRadius: 404,
      periodYears: 164.79,
      flybyYear: 1989.65,
      // Aug 1989
      flybyAngleRad: -152 * Math.PI / 180,
      soiRadius: 42,
      spriteKey: "neptune",
      displaySize: 44,
      colorHex: 6062335,
      accentCss: "#7fa1ff",
      gravityBoostKmS: 5.5,
      discoveries: [
        "Great Dark Spot Supersonic Winds",
        "Triton Nitrogen Ice Geysers",
        "Faint Adams Ring Arcs"
      ]
    }
  ];
  var PLANET_BY_ID = {
    earth: PLANETS[0],
    jupiter: PLANETS[1],
    saturn: PLANETS[2],
    uranus: PLANETS[3],
    neptune: PLANETS[4]
  };
  var GRAND_TOUR_SEQUENCE = [
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "interstellar"
  ];
  function getPlanetAngle(planet, year) {
    const omega = -(2 * Math.PI) / planet.periodYears;
    return planet.flybyAngleRad + omega * (year - planet.flybyYear);
  }
  function getPlanetPosition(planet, year) {
    const angle = getPlanetAngle(planet, year);
    return {
      x: Math.cos(angle) * planet.worldRadius,
      y: Math.sin(angle) * planet.worldRadius
    };
  }
  var RADIUS_KNOTS = [
    [0, 0],
    [72, 1],
    [152, 5.2],
    [232, 9.54],
    [318, 19.19],
    [404, 30.07],
    [458, 36]
  ];
  function worldRadiusToAU(r) {
    if (r <= 0) return 0;
    for (let i = 0; i < RADIUS_KNOTS.length - 1; i++) {
      const [r0, a0] = RADIUS_KNOTS[i];
      const [r1, a1] = RADIUS_KNOTS[i + 1];
      if (r <= r1) {
        const t = (r - r0) / (r1 - r0);
        return a0 + t * (a1 - a0);
      }
    }
    const [rLast, aLast] = RADIUS_KNOTS[RADIUS_KNOTS.length - 1];
    return aLast + (r - rLast) * 0.12;
  }
  function computeLightDelayMinutes(vx, vy, earthX, earthY) {
    const rV = Math.hypot(vx, vy);
    const auV = worldRadiusToAU(rV);
    const angV = Math.atan2(vy, vx);
    const angE = Math.atan2(earthY, earthX);
    const distAU = Math.sqrt(
      Math.max(0.01, 1 + auV * auV - 2 * auV * Math.cos(angV - angE))
    );
    return distAU * 8.317;
  }
  function formatLightDelay(minutes) {
    if (minutes < 60) {
      const m2 = Math.floor(minutes);
      const s = Math.round((minutes - m2) * 60);
      return `${m2}m ${String(s).padStart(2, "0")}s`;
    }
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes - h * 60);
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }
  var MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function formatMissionDate(yearFloat) {
    const y = Math.floor(yearFloat);
    const mIdx = Math.min(11, Math.max(0, Math.floor((yearFloat - y) * 12)));
    return `${MONTH_NAMES[mIdx]} ${y}`;
  }
  function computeRtgWatts(missionYear) {
    const elapsed = Math.max(0, missionYear - LAUNCH_YEAR);
    return Math.max(310, Math.round(470 - elapsed * 10.5));
  }

  // src/scenes/GrandTourScene.ts
  var GrandTourScene = class extends import_phaser.default.Scene {
    sim;
    onReadyCb;
    bgImage;
    orbitGraphics;
    dynamicGraphics;
    fxGraphics;
    sunSprite;
    voyagerSprite;
    planetSprites;
    planetLabels;
    orbitLabels = [];
    interstellarLabel;
    radioWaveLabel;
    callouts = [];
    particles = [];
    userZoom = 1;
    pulsePhase = 0;
    draggingAim = false;
    boundResize;
    simListeners = [];
    constructor() {
      super({ key: "GrandTourScene" });
    }
    setDependencies(sim, onReady) {
      this.sim = sim;
      this.onReadyCb = onReady;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_poster_bg.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("earth", "assets/sprites/earth.png");
      this.load.image("jupiter", "assets/sprites/jupiter.png");
      this.load.image("saturn", "assets/sprites/saturn.png");
      this.load.image("uranus", "assets/sprites/uranus.png");
      this.load.image("neptune", "assets/sprites/neptune.png");
      this.load.image("voyager", "assets/sprites/voyager.png");
      this.load.image("golden_record", "assets/sprites/golden_record.png");
    }
    create() {
      this.callouts = [];
      this.particles = [];
      this.orbitLabels = [];
      this.planetSprites = /* @__PURE__ */ new Map();
      this.planetLabels = /* @__PURE__ */ new Map();
      this.userZoom = 1;
      this.draggingAim = false;
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);
      this.orbitGraphics = this.add.graphics().setDepth(-10);
      this.drawStaticPosterOrbits();
      this.dynamicGraphics = this.add.graphics().setDepth(0);
      this.sunSprite = this.add.image(0, 0, "sun").setDisplaySize(68, 68).setDepth(2);
      for (const p of PLANETS) {
        const sprite = this.add.image(0, 0, p.spriteKey).setDisplaySize(p.displaySize, p.displaySize).setDepth(5);
        this.planetSprites.set(p.id, sprite);
        const label = this.add.text(0, 0, p.name.toUpperCase(), {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#f4f1de",
          stroke: "#0b1026",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(8);
        this.planetLabels.set(p.id, label);
      }
      this.voyagerSprite = this.add.image(0, 0, "voyager").setDisplaySize(34, 34).setDepth(12);
      this.fxGraphics = this.add.graphics().setDepth(14);
      this.radioWaveLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#5ec2c6",
        backgroundColor: "rgba(11, 16, 38, 0.85)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 1).setDepth(16).setVisible(false);
      this.cameras.main.centerOn(0, 0);
      this.applyResponsiveLayout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.applyResponsiveLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.input.on("wheel", (_pointer, _go, _dx, dy) => {
        if (this.sim.screen !== "playing" || this.sim.pausedByModal) return;
        this.userZoom = import_phaser.default.Math.Clamp(this.userZoom * (dy > 0 ? 0.92 : 1.09), 0.75, 2.6);
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing" || this.sim.pausedByModal) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const d = import_phaser.default.Math.Distance.Between(worldPt.x, worldPt.y, this.sim.vxPos, this.sim.vyPos);
        if (d < 520) {
          this.draggingAim = true;
          this.updateAimFromPointer(worldPt.x, worldPt.y);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingAim || !pointer.isDown) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updateAimFromPointer(worldPt.x, worldPt.y);
      });
      this.input.on("pointerup", () => {
        this.draggingAim = false;
      });
      const onSlingshot = (planetId, boostKmS, x, y) => {
        this.spawnBurst(x, y, 24, 16038210, 70);
        this.spawnCallout(x, y - 26, `+${boostKmS.toFixed(1)} km/s ${PLANET_BY_ID[planetId].name.toUpperCase()} SLINGSHOT!`, "#f4b942");
      };
      const onBurn = (x, y) => {
        this.spawnBurst(x, y, 16, 14711391, 55);
        this.spawnCallout(x, y - 22, "THRUSTER BURN", "#e07a5f");
      };
      const onTapeCapture = (planetId, _disc) => {
        const p = getPlanetPosition(PLANET_BY_ID[planetId], this.sim.missionYear);
        this.spawnBurst(p.x, p.y, 10, 6210246, 40);
        this.spawnCallout(this.sim.vxPos, this.sim.vyPos - 24, "\u{1F4FC} DATA RECORDED", "#72d687");
      };
      this.sim.on("slingshot", onSlingshot);
      this.sim.on("burn", onBurn);
      this.sim.on("tapeCapture", onTapeCapture);
      this.simListeners = [
        () => this.sim.off("slingshot", onSlingshot),
        () => this.sim.off("burn", onBurn),
        () => this.sim.off("tapeCapture", onTapeCapture)
      ];
      this.events.once("shutdown", () => {
        if (this.boundResize) this.scale.off("resize", this.boundResize);
        this.simListeners.forEach((unsub) => unsub());
        this.simListeners = [];
      });
      this.syncVisuals(0.016);
      if (this.onReadyCb) {
        this.onReadyCb();
      }
    }
    updateAimFromPointer(wx, wy) {
      const dx = wx - this.sim.vxPos;
      const dy = wy - this.sim.vyPos;
      if (Math.hypot(dx, dy) < 12) return;
      const deg = Math.atan2(dy, dx) * 180 / Math.PI;
      this.sim.setAim(Math.round(deg * 2) / 2, this.sim.aimThrustPct);
    }
    drawStaticPosterOrbits() {
      const g = this.orbitGraphics;
      g.clear();
      g.lineStyle(1, 2504038, 0.35);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        g.beginPath();
        g.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
        g.lineTo(Math.cos(a) * (INTERSTELLAR_WORLD_RADIUS + 20), Math.sin(a) * (INTERSTELLAR_WORLD_RADIUS + 20));
        g.strokePath();
      }
      for (const p of PLANETS) {
        g.lineStyle(1.3, 16038210, p.id === "earth" ? 0.36 : 0.28);
        g.strokeCircle(0, 0, p.worldRadius);
        const auTxt = this.add.text(p.worldRadius + 4, 4, `${p.au.toFixed(1)} AU`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          color: "#a6b2d4"
        }).setAlpha(0.75).setDepth(-8);
        this.orbitLabels.push(auTxt);
      }
      g.lineStyle(1.8, 6210246, 0.38);
      const segments = 72;
      for (let i = 0; i < segments; i += 2) {
        const a0 = i / segments * Math.PI * 2;
        const a1 = (i + 1) / segments * Math.PI * 2;
        g.beginPath();
        g.arc(0, 0, INTERSTELLAR_WORLD_RADIUS, a0, a1, false);
        g.strokePath();
      }
      this.interstellarLabel = this.add.text(0, -INTERSTELLAR_WORLD_RADIUS - 14, "\u2726 INTERSTELLAR SPACE BOUNDARY (36 AU) \u2726", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#5ec2c6"
      }).setOrigin(0.5, 1).setAlpha(0.85).setDepth(-8);
    }
    applyResponsiveLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      if (this.bgImage) {
        this.bgImage.setPosition(width * 0.5, height * 0.5);
        const scaleX = width / this.bgImage.width;
        const scaleY = height / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const hudReserveH = width < 640 ? 225 : 210;
      const availH = Math.max(240, height - hudReserveH);
      const availW = Math.max(260, width - 32);
      const baseZoom = Math.min(availW / 980, availH / 960);
      cam.setZoom(import_phaser.default.Math.Clamp(baseZoom * this.userZoom, 0.28, 2.4));
    }
    spawnBurst(x, y, count, color, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color,
          size: 2.2 + Math.random() * 2.8
        });
      }
    }
    spawnCallout(x, y, message, colorHex) {
      const t = this.add.text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: colorHex,
        stroke: "#0b1026",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.callouts.push({ text: t, age: 0, maxAge: 2 });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.pulsePhase += dt * 3;
      if (this.sim.screen === "title") {
        this.sunSprite.rotation += dt * 0.08;
        this.syncVisuals(dt);
        return;
      }
      this.sim.step(dt);
      this.syncVisuals(dt);
    }
    syncVisuals(dt) {
      const g = this.dynamicGraphics;
      g.clear();
      this.sunSprite.rotation += dt * 0.1;
      const targetLeg = this.sim.targetLeg;
      for (const p of PLANETS) {
        const pos = getPlanetPosition(p, this.sim.missionYear);
        const sprite = this.planetSprites.get(p.id);
        const label = this.planetLabels.get(p.id);
        if (sprite) {
          sprite.setPosition(pos.x, pos.y);
        }
        if (label) {
          label.setPosition(pos.x, pos.y + p.displaySize * 0.5 + 4);
        }
        if (p.id !== "earth") {
          const isTarget = targetLeg === p.id;
          const isVisited = this.sim.visitedPlanets.includes(p.id);
          const isInside = this.sim.inSoiOf === p.id;
          const locked = isTarget && this.sim.trajectoryLocked;
          const ringColor = isInside ? 16038210 : locked ? 7526023 : isVisited ? 6210246 : isTarget ? 16038210 : 4938892;
          const ringAlpha = isInside ? 0.85 : locked ? 0.72 + Math.sin(this.pulsePhase * 2) * 0.15 : isTarget ? 0.45 + Math.sin(this.pulsePhase) * 0.12 : 0.2;
          g.lineStyle(isInside || locked ? 2.4 : 1.4, ringColor, ringAlpha);
          g.strokeCircle(pos.x, pos.y, p.soiRadius);
          if (isInside || locked) {
            g.fillStyle(ringColor, isInside ? 0.16 : 0.08);
            g.fillCircle(pos.x, pos.y, p.soiRadius);
          }
        }
      }
      if (this.sim.trail.length > 1) {
        for (let i = 1; i < this.sim.trail.length; i++) {
          const prev = this.sim.trail[i - 1];
          const curr = this.sim.trail[i];
          g.lineStyle(curr.boost ? 4.2 : 2.6, curr.boost ? 14711391 : 16038210, curr.boost ? 0.95 : 0.82);
          g.beginPath();
          g.moveTo(prev.x, prev.y);
          g.lineTo(curr.x, curr.y);
          g.strokePath();
        }
      }
      const pred = this.sim.lastPrediction;
      if (this.sim.screen === "playing" && pred.points.length > 1) {
        const predColor = pred.lockedTarget ? 7526023 : 16038210;
        g.lineStyle(2, predColor, pred.lockedTarget ? 0.85 : 0.55);
        for (let i = 0; i < pred.points.length - 1; i += 2) {
          const a = pred.points[i];
          const b = pred.points[i + 1];
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokePath();
        }
        if (pred.ghostTargetPos && targetLeg !== "interstellar") {
          const tp = PLANET_BY_ID[targetLeg];
          const gx = pred.ghostTargetPos.x;
          const gy = pred.ghostTargetPos.y;
          g.lineStyle(1.8, pred.lockedTarget ? 7526023 : 16038210, 0.7);
          g.strokeCircle(gx, gy, tp.soiRadius * 0.72);
          g.beginPath();
          g.moveTo(gx - 7, gy);
          g.lineTo(gx + 7, gy);
          g.moveTo(gx, gy - 7);
          g.lineTo(gx, gy + 7);
          g.strokePath();
        }
      }
      if (this.sim.screen === "playing" && (!this.sim.launched || this.sim.timeWarp === 0 || this.draggingAim)) {
        const rad = this.sim.aimAngleDeg * Math.PI / 180;
        const len = 34 + (this.sim.aimThrustPct - 40) * 0.35;
        const ax = this.sim.vxPos + Math.cos(rad) * len;
        const ay = this.sim.vyPos + Math.sin(rad) * len;
        g.lineStyle(2.5, 14711391, 0.9);
        g.beginPath();
        g.moveTo(this.sim.vxPos, this.sim.vyPos);
        g.lineTo(ax, ay);
        g.strokePath();
        g.fillStyle(14711391, 1);
        g.fillCircle(ax, ay, 4);
      }
      const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.sim.missionYear);
      let showedWaveLabel = false;
      for (const pulse of this.sim.radioPulses) {
        const px = import_phaser.default.Math.Linear(pulse.originX, earthPos.x, pulse.progress);
        const py = import_phaser.default.Math.Linear(pulse.originY, earthPos.y, pulse.progress);
        g.lineStyle(1.4, 6210246, 0.32);
        g.beginPath();
        g.moveTo(pulse.originX, pulse.originY);
        g.lineTo(earthPos.x, earthPos.y);
        g.strokePath();
        const waveAngle = Math.atan2(earthPos.y - pulse.originY, earthPos.x - pulse.originX);
        for (let w = 0; w < 3; w++) {
          g.lineStyle(2.4 - w * 0.5, 6210246, 0.92 - w * 0.24);
          g.beginPath();
          g.arc(px, py, 10 + w * 7, waveAngle - 0.7, waveAngle + 0.7, false);
          g.strokePath();
        }
        g.fillStyle(16052702, 0.95);
        g.fillCircle(px, py, 4);
        if (!showedWaveLabel) {
          showedWaveLabel = true;
          this.radioWaveLabel.setPosition(px, py - 18).setText(`\u{1F4E1} DSN SIGNAL \xB7 ${formatLightDelay(pulse.lightDelayMin)}`).setVisible(true);
        }
      }
      if (!showedWaveLabel) {
        this.radioWaveLabel.setVisible(false);
      }
      this.voyagerSprite.setPosition(this.sim.vxPos, this.sim.vyPos);
      this.voyagerSprite.setRotation(this.sim.launched ? this.sim.headingRad : this.sim.aimAngleDeg * Math.PI / 180);
      this.fxGraphics.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        this.fxGraphics.fillStyle(pt.color, alpha);
        this.fxGraphics.fillCircle(pt.x, pt.y, pt.size * alpha);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        if (c.age >= c.maxAge) {
          c.text.destroy();
          this.callouts.splice(i, 1);
          continue;
        }
        c.text.y -= dt * 18;
        c.text.setAlpha(Math.min(1, (1 - c.age / c.maxAge) * 1.6));
      }
      const cam = this.cameras.main;
      const width = this.scale.width;
      const height = this.scale.height;
      const hudReserveH = width < 640 ? 255 : 265;
      const availH = Math.max(220, height - hudReserveH);
      const availW = Math.max(240, width - 36);
      const overviewZoom = Math.min(availW / 980, availH / 980);
      if (this.sim.cameraMode === "follow" && this.sim.screen === "playing") {
        const targetZoom = import_phaser.default.Math.Clamp(overviewZoom * 2.1 * this.userZoom, 0.7, 2.8);
        cam.setZoom(import_phaser.default.Math.Linear(cam.zoom, targetZoom, Math.min(1, dt * 6)));
        const targetScrollX = this.sim.vxPos - width * 0.5;
        const targetScrollY = this.sim.vyPos - height * 0.5 + 32 / cam.zoom;
        cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 6));
        cam.scrollY = import_phaser.default.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 6));
      } else {
        const targetZoom = import_phaser.default.Math.Clamp(overviewZoom * this.userZoom, 0.28, 2.4);
        cam.setZoom(import_phaser.default.Math.Linear(cam.zoom, targetZoom, Math.min(1, dt * 6)));
        const centerOffsetY = (width < 640 ? 26 : 36) / Math.max(0.3, cam.zoom);
        const targetScrollX = -width * 0.5;
        const targetScrollY = -height * 0.5 + centerOffsetY;
        cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 6));
        cam.scrollY = import_phaser.default.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 6));
      }
      if (this.bgImage) {
        this.bgImage.setPosition(width * 0.5, height * 0.5);
        const baseScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
        this.bgImage.setScale(baseScale / Math.max(0.25, cam.zoom));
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
  var MissionAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "voyager1977_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/grand_tour_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
      }
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getCtxAndOut() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playClick(pitch = 660) {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.35, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playSwitch(on) {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(on ? 380 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(on ? 680 : 260, now + 0.065);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playBurn() {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const bufSize = Math.floor(a.ctx.sampleRate * 0.45);
      const buf = a.ctx.createBuffer(1, bufSize, a.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 0.7);
      }
      const noise = a.ctx.createBufferSource();
      noise.buffer = buf;
      const filter = a.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.45);
      filter.Q.value = 1.4;
      const gain = a.ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.45);
      noise.connect(filter).connect(gain).connect(a.out);
      noise.start(now);
    }
    playSlingshot() {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const notes = [261.63, 329.63, 392, 523.25];
      notes.forEach((freq, idx) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.07;
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t0 + 0.35);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.14, t0 + 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.42);
        osc.connect(gain).connect(a.out);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    }
    playTapeCapture() {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.11, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.07);
        osc.connect(gain).connect(a.out);
        osc.start(t0);
        osc.stop(t0 + 0.08);
      });
    }
    playRadioPing(received = false) {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const seq = received ? [523.25, 659.25, 783.99, 1046.5] : [1046.5, 783.99];
      seq.forEach((freq, i) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sine";
        const t0 = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.13, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.22);
        osc.connect(gain).connect(a.out);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      });
    }
    playWarning() {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(175, now + 0.09);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.21);
    }
    playVictoryFanfare() {
      const a = this.getCtxAndOut();
      if (!a) return;
      const now = a.ctx.currentTime;
      const chord = [261.63, 329.63, 392, 493.88, 523.25, 659.25];
      chord.forEach((freq, i) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "triangle";
        const t0 = now + i * 0.1;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.14, t0 + 0.06);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.9);
        osc.connect(gain).connect(a.out);
        osc.start(t0);
        osc.stop(t0 + 0.95);
      });
    }
  };

  // src/data/education.ts
  var INTRO_TUTORIAL_STEPS = [
    {
      id: "tut_1",
      tag: "STEP 1 OF 3 \xB7 MISSION BRIEFING",
      title: "The Once-in-176-Years Alignment",
      body: "It is August 1977. For the first time since Thomas Jefferson was president, Jupiter, Saturn, Uranus, and Neptune are lined up on the same side of the Sun. As Voyager 2 Mission Director, you will chain all four planets into one historic 12-year Grand Tour!",
      glossaryTerm: "ASTRONOMICAL UNIT (AU)",
      glossaryText: "1 AU is the average distance from Earth to the Sun (about 150 million km). Neptune orbits 30 times farther away at 30.1 AU!",
      realWorldText: "Without this rare 176-year alignment, reaching Neptune with 1970s rockets would have taken over 30 years of flight time."
    },
    {
      id: "tut_2",
      tag: "STEP 2 OF 3 \xB7 TRAJECTORY & SLINGSHOTS",
      title: "Plot Your Launch & Gravity Assists",
      body: `Use the Angle and Thrust sliders (or tap "JPL Aim" for NASA's computed solution) until the dotted gold path locks onto Jupiter's glowing Gravity Assist ring. Then press "Launch Voyager" and use the 1x\u2013100x time-warp buttons to fast-forward across the years!`,
      glossaryTerm: "SPHERE OF INFLUENCE (SOI)",
      glossaryText: "The invisible gravity zone around a planet where its pull becomes strong enough to bend and slingshot a passing spacecraft.",
      realWorldText: "Voyager 2 launched on August 20, 1977 from Cape Canaveral aboard a Titan IIIE-Centaur rocket."
    },
    {
      id: "tut_3",
      tag: "STEP 3 OF 3 \xB7 POWER & DEEP SPACE RADIO",
      title: "Manage RTG Power & 8-Track Tape Data",
      body: 'Keep Cameras and Science ON during planet flybys to fill your 8-track tape recorder. Afterward, turn Cameras OFF and Radio Tx ON to stay inside your shrinking RTG wattage budget\u2014then click "Playback to Earth (DSN)" to beam discoveries home across hours of light-time delay!',
      glossaryTerm: "DEEP SPACE NETWORK (DSN)",
      glossaryText: "Giant 70-meter dish antennas in California, Spain, and Australia that listen for faint radio whispers from spacecraft billions of kilometers away.",
      realWorldText: "Even today, NASA's Deep Space Network still communicates with Voyager 2 more than 20 billion km from Earth!"
    }
  ];
  var CONCEPT_WIZARDS = {
    gravity_assist: {
      id: "gravity_assist",
      tag: "NEW CONCEPT \xB7 ORBITAL MECHANICS",
      title: "Gravity Assist: The Cosmic Slingshot!",
      body: "Voyager 2 is entering Jupiter's Sphere of Influence! By swinging behind a moving planet, Voyager borrows a tiny fraction of the planet's orbital momentum\u2014gaining a huge speed boost and bending toward Saturn without burning extra rocket fuel.",
      glossaryTerm: "GRAVITY ASSIST (SLINGSHOT)",
      glossaryText: "Using a planet's gravity and motion around the Sun to speed up and redirect a spacecraft\u2014like a skateboarder grabbing onto a moving bus and letting go.",
      realWorldText: "Jupiter's gravity boost accelerated Voyager 2 by roughly 10 km/s, cutting decades off the trip to Saturn, Uranus, and Neptune."
    },
    tape_and_delay: {
      id: "tape_and_delay",
      tag: "NEW CONCEPT \xB7 TELEMETRY & LIGHT SPEED",
      title: "8-Track Tape Recorder & Light-Time Delay",
      body: `Your cameras and instruments just recorded priceless planetary science onto Voyager's onboard 8-track digital tape! Switch Radio Tx ON (and turn Cameras OFF if wattage is tight) then press "Playback to Earth (DSN)" to transmit the data home.`,
      glossaryTerm: "LIGHT-TIME DELAY",
      glossaryText: "Radio waves travel at the speed of light (300,000 km/s), yet space is so vast that a message takes 43 minutes from Jupiter and over 4 hours from Neptune!",
      realWorldText: "Voyager 2 carries an 8-track magnetic tape recorder holding about 64 megabytes\u2014smaller than a single modern smartphone photo album\u2014reused at every planet."
    },
    rtg_power: {
      id: "rtg_power",
      tag: "NEW CONCEPT \xB7 SPACECRAFT POWER",
      title: "Dwindling RTG Nuclear Power",
      body: "Far from the Sun, sunlight is too dim for solar panels. Voyager runs on Plutonium-238 RTGs that slowly lose ~4 watts every year. You can no longer run every instrument at once\u2014toggle Cameras, Science, Radio Tx, and the Heater strategically!",
      glossaryTerm: "RTG (RADIOISOTOPE THERMOELECTRIC GENERATOR)",
      glossaryText: 'A "nuclear battery" that turns natural heat from decaying plutonium into steady electricity\u2014no moving parts, working in total darkness for decades.',
      realWorldText: "Beyond Saturn (9.5 AU), temperatures plunge below -180\xB0C. Real JPL engineers had to turn off instruments and heaters one by one to keep Voyager alive."
    },
    golden_record: {
      id: "golden_record",
      tag: "MILESTONE \xB7 INTERSTELLAR AMBASSADOR",
      title: "The Golden Record Enters Interstellar Space",
      body: "Neptune's final gravity assist has flung Voyager 2 onto a permanent escape path out of our Solar System! Bolted to its side is a gold-plated copper phonograph disc\u2014humanity's time capsule for any distant cosmic traveler.",
      glossaryTerm: "INTERSTELLAR SPACE",
      glossaryText: "The vast region between stars beyond the Sun's protective magnetic bubble (the heliosphere), where solar wind gives way to galactic space.",
      realWorldText: "Chaired by planetary scientists in 1977, the Golden Record holds greetings in 55 languages, whale songs, Bach, Chuck Berry, and a pulsar map showing Earth's location."
    }
  };
  var FIELD_GUIDE_CARDS = [
    ...INTRO_TUTORIAL_STEPS,
    CONCEPT_WIZARDS.gravity_assist,
    CONCEPT_WIZARDS.rtg_power,
    CONCEPT_WIZARDS.tape_and_delay,
    CONCEPT_WIZARDS.golden_record
  ];

  // src/systems/hud.ts
  var HudController = class {
    sim;
    audio;
    // Overlays
    titleOverlay = document.getElementById("title-overlay");
    uiLayer = document.getElementById("ui-layer");
    modalBackdrop = document.getElementById("modal-backdrop");
    victoryOverlay = document.getElementById("victory-overlay");
    toastContainer = document.getElementById("toast-container");
    // Buttons
    btnLaunchMission = document.getElementById("btn-launch-mission");
    btnCamMode = document.getElementById("btn-cam-mode");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    btnReset = document.getElementById("btn-reset");
    btnExecuteBurn = document.getElementById("btn-execute-burn");
    btnAutoAim = document.getElementById("btn-auto-aim");
    btnTransmit = document.getElementById("btn-transmit");
    btnPlayAgain = document.getElementById("btn-play-again");
    // Telemetry values
    hudDate = document.getElementById("hud-date");
    hudAu = document.getElementById("hud-au");
    hudSpeed = document.getElementById("hud-speed");
    hudScore = document.getElementById("hud-score");
    // Nav controls
    navCardTitle = document.getElementById("nav-card-title");
    navLockBadge = document.getElementById("nav-lock-badge");
    sliderAngle = document.getElementById("slider-angle");
    sliderThrust = document.getElementById("slider-thrust");
    valAngle = document.getElementById("val-angle");
    valThrust = document.getElementById("val-thrust");
    // RTG Power
    rtgStatusBadge = document.getElementById("rtg-status-badge");
    rtgMeterFill = document.getElementById("rtg-meter-fill");
    powerSwitches = Array.from(document.querySelectorAll(".power-switch"));
    // Tape & DSN
    tapeBadge = document.getElementById("tape-badge");
    tapeMeterFill = document.getElementById("tape-meter-fill");
    hudLightDelay = document.getElementById("hud-light-delay");
    hudDsnState = document.getElementById("hud-dsn-state");
    // Speed buttons & mobile tabs
    speedBtns = Array.from(document.querySelectorAll(".speed-btn"));
    mobileTabBtns = Array.from(document.querySelectorAll("#deck-mobile-tabs button"));
    deckCards = Array.from(document.querySelectorAll(".deck-card"));
    // Modal state
    modalTag = document.getElementById("modal-tag");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalGlossaryTerm = document.getElementById("modal-glossary-term");
    modalGlossaryText = document.getElementById("modal-glossary-text");
    modalRealWorldText = document.getElementById("modal-realworld-text");
    modalDots = document.getElementById("modal-dots");
    btnModalPrev = document.getElementById("btn-modal-prev");
    btnModalNext = document.getElementById("btn-modal-next");
    // Inline onboarding bar (never overlaps bottom HUD controls!)
    onboardingBar = document.getElementById("onboarding-bar");
    obTag = document.getElementById("ob-tag");
    obTitle = document.getElementById("ob-title");
    obBody = document.getElementById("ob-body");
    obGlossary = document.getElementById("ob-glossary");
    obDots = document.getElementById("ob-dots");
    btnObSkip = document.getElementById("btn-ob-skip");
    btnObNext = document.getElementById("btn-ob-next");
    obIndex = 0;
    activeModalCards = [];
    activeModalIndex = 0;
    introShownOnce = false;
    hudRafId = 0;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindDomEvents();
      this.bindSimEvents();
      this.hydrateSavedHighScore();
      this.startHudLoop();
    }
    isModalOpen() {
      return !this.modalBackdrop.classList.contains("hidden");
    }
    enableStartButton() {
      this.btnLaunchMission.disabled = false;
    }
    async hydrateSavedHighScore() {
      try {
        const saved = await loadState("voyager1977_high_score", 0);
        if (Number.isFinite(saved) && saved > this.sim.highScore) {
          this.sim.highScore = saved;
        }
      } catch {
      }
    }
    persistHighScore() {
      void saveState("voyager1977_high_score", this.sim.highScore);
    }
    startMission(skipIntro = false) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick(740);
      this.titleOverlay.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
      this.modalBackdrop.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
      this.sim.reset(true);
      this.syncSlidersFromSim();
      if (!skipIntro && !this.introShownOnce) {
        this.introShownOnce = true;
        this.openOnboardingBar();
      } else {
        this.onboardingBar.classList.add("hidden");
      }
    }
    openOnboardingBar() {
      this.obIndex = 0;
      this.onboardingBar.classList.remove("hidden");
      this.renderOnboardingStep();
    }
    renderOnboardingStep() {
      const card = INTRO_TUTORIAL_STEPS[this.obIndex];
      if (!card) return;
      this.obTag.textContent = card.tag;
      this.obTitle.textContent = card.title;
      this.obBody.textContent = card.body;
      this.obGlossary.textContent = `${card.glossaryTerm}: ${card.glossaryText}`;
      this.btnObNext.textContent = this.obIndex === INTRO_TUTORIAL_STEPS.length - 1 ? "Start Tour!" : "Next \u2192";
      this.obDots.innerHTML = "";
      INTRO_TUTORIAL_STEPS.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = `step-dot${idx === this.obIndex ? " active" : ""}`;
        this.obDots.appendChild(dot);
      });
    }
    bindDomEvents() {
      this.btnLaunchMission.addEventListener("click", () => this.startMission(false));
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.playClick(740);
        this.startMission(true);
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.playClick(520);
        this.victoryOverlay.classList.add("hidden");
        this.closeModal();
        this.sim.reset(true);
        this.syncSlidersFromSim();
        this.showToast("\u21BA Mission Reset to August 1977 Launch Window", "gold");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      this.btnCamMode.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.cameraMode = this.sim.cameraMode === "overview" ? "follow" : "overview";
        this.btnCamMode.innerHTML = this.sim.cameraMode === "overview" ? '\u25CE <span class="btn-txt">Overview</span>' : '\u2726 <span class="btn-txt">Follow</span>';
        this.btnCamMode.classList.toggle("active", this.sim.cameraMode === "follow");
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.playClick();
        this.openModalSequence(FIELD_GUIDE_CARDS);
      });
      this.sliderAngle.addEventListener("input", () => {
        this.sim.setAim(parseFloat(this.sliderAngle.value), parseFloat(this.sliderThrust.value));
      });
      this.sliderThrust.addEventListener("input", () => {
        this.sim.setAim(parseFloat(this.sliderAngle.value), parseFloat(this.sliderThrust.value));
      });
      this.btnAutoAim.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick(880);
        this.sim.applyJplAutoAim();
        this.syncSlidersFromSim();
        const targetName = this.sim.targetLeg === "interstellar" ? "Interstellar Escape" : PLANET_BY_ID[this.sim.targetLeg].name;
        this.showToast(`\u{1F3AF} JPL Solution Computed for ${targetName}!`, "green");
      });
      this.btnExecuteBurn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.executeBurn();
      });
      this.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick(600);
          const spd = parseFloat(btn.dataset.speed || "1");
          this.sim.setTimeWarp(spd);
        });
      });
      this.powerSwitches.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const sys = btn.dataset.sys;
          const nextOn = this.sim.toggleSubsystem(sys);
          this.audio.playSwitch(nextOn);
        });
      });
      this.btnTransmit.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerDsnTransmission();
      });
      this.mobileTabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.playClick(700);
          const targetId = btn.dataset.tab;
          this.mobileTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
          this.deckCards.forEach((c) => c.classList.toggle("mobile-active", c.id === targetId));
        });
      });
      this.btnModalPrev.addEventListener("click", () => {
        this.audio.playClick(540);
        if (this.activeModalIndex > 0) {
          this.activeModalIndex--;
          this.renderModalCard();
        }
      });
      this.btnModalNext.addEventListener("click", () => {
        this.audio.playClick(720);
        if (this.activeModalIndex < this.activeModalCards.length - 1) {
          this.activeModalIndex++;
          this.renderModalCard();
        } else {
          this.closeModal();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") return;
        if (this.isModalOpen()) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            this.btnModalNext.click();
          }
          return;
        }
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.setTimeWarp(this.sim.timeWarp === 0 ? 5 : 0);
        } else if (e.key === "1") {
          this.sim.setTimeWarp(1);
        } else if (e.key === "2") {
          this.sim.setTimeWarp(5);
        } else if (e.key === "3") {
          this.sim.setTimeWarp(20);
        } else if (e.key === "4") {
          this.sim.setTimeWarp(100);
        } else if (e.key === "t" || e.key === "T") {
          this.sim.triggerDsnTransmission();
        } else if (e.key === "c" || e.key === "C") {
          this.btnCamMode.click();
        } else if (e.key === "m" || e.key === "M") {
          this.btnMute.click();
        }
      });
    }
    bindSimEvents() {
      this.sim.on("toast", (msg, tone) => this.showToast(msg, tone));
      this.sim.on("burn", () => this.audio.playBurn());
      this.sim.on("slingshot", () => {
        this.audio.playSlingshot();
        this.syncSlidersFromSim();
        this.persistHighScore();
      });
      this.sim.on("tapeCapture", () => this.audio.playTapeCapture());
      this.sim.on("radioSent", () => this.audio.playRadioPing(false));
      this.sim.on("radioReceived", () => {
        this.audio.playRadioPing(true);
        this.persistHighScore();
      });
      this.sim.on("brownout", () => this.audio.playWarning());
      this.sim.on("wizard", (wizardId) => {
        const card = CONCEPT_WIZARDS[wizardId];
        if (card) this.openModalSequence([card]);
      });
      this.sim.on("victory", () => {
        this.audio.playVictoryFanfare();
        this.persistHighScore();
        this.showVictoryOverlay();
      });
    }
    openModalSequence(cards) {
      this.activeModalCards = cards;
      this.activeModalIndex = 0;
      this.sim.pausedByModal = true;
      this.onboardingBar.classList.add("hidden");
      this.uiLayer.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
      this.renderModalCard();
    }
    renderModalCard() {
      const card = this.activeModalCards[this.activeModalIndex];
      if (!card) return;
      this.modalTag.textContent = card.tag;
      this.modalTitle.textContent = card.title;
      this.modalBody.textContent = card.body;
      this.modalGlossaryTerm.textContent = `PLAIN-ENGLISH GLOSSARY \xB7 ${card.glossaryTerm}`;
      this.modalGlossaryText.textContent = card.glossaryText;
      this.modalRealWorldText.textContent = card.realWorldText;
      this.btnModalPrev.classList.toggle("hidden", this.activeModalIndex === 0);
      const isLast = this.activeModalIndex === this.activeModalCards.length - 1;
      this.btnModalNext.textContent = isLast ? "Got It!" : "Next \u2192";
      this.modalDots.innerHTML = "";
      if (this.activeModalCards.length > 1) {
        this.activeModalCards.forEach((_, idx) => {
          const dot = document.createElement("span");
          dot.className = `step-dot${idx === this.activeModalIndex ? " active" : ""}`;
          this.modalDots.appendChild(dot);
        });
      }
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      if (this.sim.screen === "playing") {
        this.uiLayer.classList.remove("hidden");
      }
      this.sim.pausedByModal = false;
    }
    showVictoryOverlay() {
      this.closeModal();
      const snap = this.sim.getSnapshot();
      const years = Math.max(0.1, snap.missionYear - LAUNCH_YEAR);
      document.getElementById("v-score").textContent = `${snap.score} PTS`;
      document.getElementById("v-speed").textContent = `${snap.peakSpeedKmS.toFixed(1)} km/s`;
      document.getElementById("v-assists").textContent = `${snap.visitedPlanets.length} / 4`;
      document.getElementById("v-years").textContent = `${years.toFixed(1)} yrs`;
      this.victoryOverlay.classList.remove("hidden");
    }
    showToast(msg, tone) {
      const el = document.createElement("div");
      el.className = `toast toast-${tone}`;
      el.textContent = msg;
      this.toastContainer.appendChild(el);
      while (this.toastContainer.children.length > 2) {
        this.toastContainer.firstChild?.remove();
      }
      window.setTimeout(() => {
        el.remove();
      }, 3600);
    }
    syncSlidersFromSim() {
      this.sliderAngle.value = String(this.sim.aimAngleDeg);
      this.sliderThrust.value = String(this.sim.aimThrustPct);
    }
    startHudLoop() {
      const tick = () => {
        if (this.sim.screen === "playing") {
          this.renderHud(this.sim.getSnapshot());
        }
        this.hudRafId = window.requestAnimationFrame(tick);
      };
      this.hudRafId = window.requestAnimationFrame(tick);
    }
    renderHud(s) {
      this.hudDate.textContent = formatMissionDate(s.missionYear);
      this.hudAu.textContent = `${s.distanceAU.toFixed(2)} AU`;
      this.hudSpeed.textContent = `${s.speedKmS.toFixed(1)} km/s`;
      this.hudScore.textContent = `${s.score} PTS`;
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
      const legs = [
        ["pill-jupiter", s.visitedPlanets.includes("jupiter"), s.targetLeg === "jupiter"],
        ["pill-saturn", s.visitedPlanets.includes("saturn"), s.targetLeg === "saturn"],
        ["pill-uranus", s.visitedPlanets.includes("uranus"), s.targetLeg === "uranus"],
        ["pill-neptune", s.visitedPlanets.includes("neptune"), s.targetLeg === "neptune"],
        ["pill-interstellar", s.screen === "gameover", s.targetLeg === "interstellar"]
      ];
      for (const [id, done, current] of legs) {
        const el = document.getElementById(id);
        if (!el) continue;
        el.classList.toggle("done", done);
        el.classList.toggle("current", !done && current);
      }
      this.navCardTitle.textContent = s.launched ? "Course Correction (TCM)" : "1977 Launch Window";
      this.btnExecuteBurn.textContent = s.launched ? "Fire Thrusters" : "Launch Voyager";
      const targetName = s.targetLeg === "interstellar" ? "INTERSTELLAR" : PLANET_BY_ID[s.targetLeg].name.toUpperCase();
      this.navLockBadge.textContent = s.trajectoryLocked ? `LOCKED: ${targetName}` : `AIM FOR ${targetName}`;
      this.navLockBadge.className = `deck-badge ${s.trajectoryLocked ? "ok" : ""}`;
      if (document.activeElement !== this.sliderAngle) {
        this.sliderAngle.value = String(s.aimAngleDeg);
      }
      this.valAngle.textContent = `${s.aimAngleDeg.toFixed(1)}\xB0`;
      this.valThrust.textContent = `${Math.round(s.aimThrustPct)}%`;
      this.speedBtns.forEach((btn) => {
        const v = parseFloat(btn.dataset.speed || "1");
        btn.classList.toggle("active", Math.abs(v - s.timeWarp) < 0.01);
      });
      const pct = Math.min(100, Math.round(s.rtgUsedW / Math.max(1, s.rtgAvailableW) * 100));
      this.rtgStatusBadge.textContent = s.brownout ? `OVERLOAD ${s.rtgUsedW}/${s.rtgAvailableW}W` : `${s.rtgUsedW} / ${s.rtgAvailableW} W`;
      this.rtgStatusBadge.className = `deck-badge ${s.brownout ? "warn" : "ok"}`;
      this.rtgMeterFill.style.width = `${pct}%`;
      this.rtgMeterFill.classList.toggle("overload", s.brownout);
      this.powerSwitches.forEach((btn) => {
        const sys = btn.dataset.sys;
        const on = s.subsystems[sys];
        btn.classList.toggle("on", on && !s.brownout);
        btn.classList.toggle("brownout", on && s.brownout);
      });
      const tapePct = Math.round(s.tapePercent);
      this.tapeBadge.textContent = `${tapePct}% FULL${s.pendingDiscoveries.length > 0 ? ` (${s.pendingDiscoveries.length})` : ""}`;
      this.tapeBadge.className = `deck-badge ${tapePct >= 25 ? "ok" : ""}`;
      this.tapeMeterFill.style.width = `${tapePct}%`;
      this.hudLightDelay.textContent = formatLightDelay(s.lightDelayMin);
      if (s.activePulses > 0) {
        this.hudDsnState.textContent = "IN TRANSIT";
        this.hudDsnState.style.color = "#5ec2c6";
      } else if (s.coldPenalty) {
        this.hudDsnState.textContent = "COLD! HEATER OFF";
        this.hudDsnState.style.color = "#e07a5f";
      } else if (tapePct >= 15 && !s.subsystems.transmitter) {
        this.hudDsnState.textContent = "ENABLE RADIO TX";
        this.hudDsnState.style.color = "#f4b942";
      } else {
        this.hudDsnState.textContent = "DSN READY";
        this.hudDsnState.style.color = "#72d687";
      }
    }
    dispose() {
      window.cancelAnimationFrame(this.hudRafId);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/simulation.ts
  var OrbitalSimulation = class extends eventemitter3_default {
    screen = "title";
    launched = false;
    missionYear = LAUNCH_YEAR;
    timeWarp = 1;
    pausedByModal = false;
    // Voyager kinematics in world units & world-units/year
    vxPos = 0;
    vyPos = 0;
    vxVel = 0;
    vyVel = 0;
    headingRad = 0;
    // Displayed physical speed (km/s) with gravity-assist boosts
    speedKmS = 11.2;
    peakSpeedKmS = 11.2;
    gravityBonusKmS = 0;
    // Navigation & aim sliders
    aimAngleDeg = 0;
    aimThrustPct = 100;
    trajectoryLocked = false;
    lastPrediction = {
      points: [],
      lockedTarget: null,
      ghostTargetPos: null,
      interceptYear: null
    };
    // Grand Tour progression
    legIndex = 0;
    visitedPlanets = [];
    inSoiOf = null;
    soiEncountered = /* @__PURE__ */ new Set();
    soiTimerYears = 0;
    soiSlingshotApplied = /* @__PURE__ */ new Set();
    triggeredWizards = /* @__PURE__ */ new Set();
    // Trail history for poster arc
    trail = [];
    trailSampleAccum = 0;
    // RTG Power & Subsystems
    subsystems = {
      cameras: true,
      science: true,
      transmitter: false,
      heater: false
    };
    rtgAvailableW = 470;
    rtgUsedW = 330;
    brownout = false;
    coldPenalty = false;
    brownoutWarned = false;
    // 8-Track Tape Recorder & DSN Radio
    tapePercent = 0;
    pendingDiscoveries = [];
    collectedDiscoveries = /* @__PURE__ */ new Set();
    radioPulses = [];
    nextPulseId = 1;
    // Score & Camera
    score = 0;
    highScore = 0;
    cameraMode = "overview";
    constructor() {
      super();
      this.reset(false);
    }
    get targetLeg() {
      return GRAND_TOUR_SEQUENCE[Math.min(this.legIndex, GRAND_TOUR_SEQUENCE.length - 1)];
    }
    reset(keepScreenPlaying = true) {
      this.screen = keepScreenPlaying ? "playing" : "title";
      this.launched = false;
      this.missionYear = LAUNCH_YEAR;
      this.timeWarp = 1;
      this.pausedByModal = false;
      const earthPos = getPlanetPosition(PLANET_BY_ID.earth, LAUNCH_YEAR);
      this.vxPos = earthPos.x;
      this.vyPos = earthPos.y;
      this.vxVel = 0;
      this.vyVel = 0;
      this.headingRad = -0.35;
      this.speedKmS = 11.2;
      this.peakSpeedKmS = 11.2;
      this.gravityBonusKmS = 0;
      this.legIndex = 0;
      this.visitedPlanets = [];
      this.inSoiOf = null;
      this.soiEncountered.clear();
      this.soiSlingshotApplied.clear();
      this.soiTimerYears = 0;
      this.triggeredWizards.clear();
      this.trail = [{ x: earthPos.x, y: earthPos.y, boost: false }];
      this.trailSampleAccum = 0;
      this.subsystems = {
        cameras: true,
        science: true,
        transmitter: false,
        heater: false
      };
      this.rtgAvailableW = computeRtgWatts(LAUNCH_YEAR);
      this.recalcPower();
      this.brownoutWarned = false;
      this.tapePercent = 0;
      this.pendingDiscoveries = [];
      this.collectedDiscoveries.clear();
      this.radioPulses = [];
      this.score = 0;
      const sol = this.computeOptimalBurn();
      this.aimAngleDeg = Math.round((sol.angleDeg + 7) * 2) / 2;
      this.aimThrustPct = Math.round(sol.thrustPct);
      this.updatePrediction();
    }
    setAim(angleDeg, thrustPct) {
      this.aimAngleDeg = Math.max(-180, Math.min(180, angleDeg));
      this.aimThrustPct = Math.max(40, Math.min(160, thrustPct));
      this.updatePrediction();
    }
    /** Computes the optimal burn angle & thrust % to intercept the current target planet's SOI. */
    computeOptimalBurn() {
      const leg = this.targetLeg;
      if (leg === "interstellar") {
        const outAngle = Math.atan2(this.vyPos, this.vxPos);
        return { angleDeg: outAngle * 180 / Math.PI, thrustPct: 120 };
      }
      const planet = PLANET_BY_ID[leg];
      const distApprox = Math.max(40, planet.worldRadius - Math.hypot(this.vxPos, this.vyPos));
      const estFlightYears = Math.max(0.45, Math.min(4.8, planet.flybyYear - this.missionYear > 0.35 ? planet.flybyYear - this.missionYear : distApprox / 55));
      let bestAngle = 0;
      let bestThrust = 100;
      let bestDist = Infinity;
      const targetFuture = getPlanetPosition(planet, this.missionYear + estFlightYears);
      const baseAngleDeg = Math.atan2(targetFuture.y - this.vyPos, targetFuture.x - this.vxPos) * 180 / Math.PI;
      for (let da = -45; da <= 45; da += 5) {
        for (let th = 65; th <= 145; th += 10) {
          const ang = this.wrapDeg(baseAngleDeg + da);
          const minD = this.evaluateMinDistanceToTarget(ang, th, leg);
          if (minD < bestDist) {
            bestDist = minD;
            bestAngle = ang;
            bestThrust = th;
          }
        }
      }
      const coarseA = bestAngle;
      const coarseT = bestThrust;
      for (let da = -6; da <= 6; da += 1) {
        for (let dt = -10; dt <= 10; dt += 2) {
          const ang = this.wrapDeg(coarseA + da);
          const th = Math.max(40, Math.min(160, coarseT + dt));
          const minD = this.evaluateMinDistanceToTarget(ang, th, leg);
          if (minD < bestDist) {
            bestDist = minD;
            bestAngle = ang;
            bestThrust = th;
          }
        }
      }
      return {
        angleDeg: Math.round(bestAngle * 2) / 2,
        thrustPct: Math.round(bestThrust)
      };
    }
    applyJplAutoAim() {
      const sol = this.computeOptimalBurn();
      this.aimAngleDeg = sol.angleDeg;
      this.aimThrustPct = sol.thrustPct;
      this.updatePrediction();
    }
    wrapDeg(d) {
      let x = ((d + 180) % 360 + 360) % 360 - 180;
      if (x < -180) x += 360;
      return x;
    }
    /** Converts (aimAngleDeg, aimThrustPct) into a candidate velocity vector (launch or mid-course burn). */
    getCandidateVelocity(angleDeg, thrustPct) {
      const rad = angleDeg * Math.PI / 180;
      if (!this.launched) {
        const speed2 = 112 * (thrustPct / 100);
        return { vx: Math.cos(rad) * speed2, vy: Math.sin(rad) * speed2 };
      }
      const currentSpeed = Math.max(68, Math.hypot(this.vxVel, this.vyVel));
      const speed = currentSpeed * (0.65 + 0.35 * (thrustPct / 100));
      return { vx: Math.cos(rad) * speed, vy: Math.sin(rad) * speed };
    }
    evaluateMinDistanceToTarget(angleDeg, thrustPct, leg) {
      const planet = PLANET_BY_ID[leg];
      let x = this.vxPos;
      let y = this.vyPos;
      const v = this.getCandidateVelocity(angleDeg, thrustPct);
      let vx = v.vx;
      let vy = v.vy;
      let t = this.missionYear;
      const dt = 0.025;
      let minD = Infinity;
      for (let i = 0; i < 220; i++) {
        const r2 = Math.max(400, x * x + y * y);
        const r = Math.sqrt(r2);
        const ax1 = -MU_SUN * x / (r2 * r);
        const ay1 = -MU_SUN * y / (r2 * r);
        const xm = x + vx * (dt * 0.5);
        const ym = y + vy * (dt * 0.5);
        const rm2 = Math.max(400, xm * xm + ym * ym);
        const rm = Math.sqrt(rm2);
        const ax2 = -MU_SUN * xm / (rm2 * rm);
        const ay2 = -MU_SUN * ym / (rm2 * rm);
        x += (vx + ax1 * (dt * 0.5)) * dt;
        y += (vy + ay1 * (dt * 0.5)) * dt;
        vx += ax2 * dt;
        vy += ay2 * dt;
        t += dt;
        const p = getPlanetPosition(planet, t);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < minD) minD = d;
        if (r > INTERSTELLAR_WORLD_RADIUS + 40) break;
      }
      return minD;
    }
    updatePrediction() {
      const leg = this.targetLeg;
      const points = [];
      let x = this.vxPos;
      let y = this.vyPos;
      const v = this.getCandidateVelocity(this.aimAngleDeg, this.aimThrustPct);
      let vx = v.vx;
      let vy = v.vy;
      let t = this.missionYear;
      const dt = 0.025;
      let lockedTarget = null;
      let ghostTargetPos = null;
      let interceptYear = null;
      let bestDist = Infinity;
      const targetPlanet = leg !== "interstellar" ? PLANET_BY_ID[leg] : null;
      for (let i = 0; i < 210; i++) {
        if (i % 2 === 0) points.push({ x, y });
        const r2 = Math.max(400, x * x + y * y);
        const r = Math.sqrt(r2);
        const ax1 = -MU_SUN * x / (r2 * r);
        const ay1 = -MU_SUN * y / (r2 * r);
        const xm = x + vx * (dt * 0.5);
        const ym = y + vy * (dt * 0.5);
        const rm2 = Math.max(400, xm * xm + ym * ym);
        const rm = Math.sqrt(rm2);
        const ax2 = -MU_SUN * xm / (rm2 * rm);
        const ay2 = -MU_SUN * ym / (rm2 * rm);
        x += (vx + ax1 * (dt * 0.5)) * dt;
        y += (vy + ay1 * (dt * 0.5)) * dt;
        vx += ax2 * dt;
        vy += ay2 * dt;
        t += dt;
        if (targetPlanet) {
          const p = getPlanetPosition(targetPlanet, t);
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < bestDist) {
            bestDist = d;
            ghostTargetPos = p;
            interceptYear = t;
          }
          if (d <= targetPlanet.soiRadius * 0.92 && !lockedTarget) {
            lockedTarget = leg;
            ghostTargetPos = p;
            interceptYear = t;
            points.push({ x, y });
            break;
          }
        } else if (r >= INTERSTELLAR_WORLD_RADIUS) {
          lockedTarget = "interstellar";
          points.push({ x, y });
          break;
        }
        if (r > INTERSTELLAR_WORLD_RADIUS + 50) break;
      }
      this.trajectoryLocked = lockedTarget !== null;
      this.lastPrediction = { points, lockedTarget, ghostTargetPos, interceptYear };
      return this.lastPrediction;
    }
    executeBurn() {
      const v = this.getCandidateVelocity(this.aimAngleDeg, this.aimThrustPct);
      this.vxVel = v.vx;
      this.vyVel = v.vy;
      this.headingRad = Math.atan2(this.vyVel, this.vxVel);
      if (!this.launched) {
        this.launched = true;
        this.timeWarp = Math.max(this.timeWarp, 5);
        this.emit("burn", this.vxPos, this.vyPos);
        this.emit("toast", "\u{1F680} Voyager 2 Launched! August 20, 1977 \u2014 En route to Jupiter!", "gold");
      } else {
        this.emit("burn", this.vxPos, this.vyPos);
        this.emit("toast", "\u{1F525} Course Correction Burn Executed (TCM)", "gold");
      }
      this.updatePrediction();
    }
    setTimeWarp(warp) {
      this.timeWarp = warp;
    }
    toggleSubsystem(sys) {
      this.subsystems[sys] = !this.subsystems[sys];
      this.recalcPower();
      return this.subsystems[sys];
    }
    recalcPower() {
      this.rtgAvailableW = computeRtgWatts(this.missionYear);
      let used = BASE_BUS_WATTS;
      if (this.subsystems.cameras) used += SUBSYSTEM_WATTS.cameras;
      if (this.subsystems.science) used += SUBSYSTEM_WATTS.science;
      if (this.subsystems.transmitter) used += SUBSYSTEM_WATTS.transmitter;
      if (this.subsystems.heater) used += SUBSYSTEM_WATTS.heater;
      this.rtgUsedW = used;
      const wasBrownout = this.brownout;
      this.brownout = this.rtgUsedW > this.rtgAvailableW;
      if (this.brownout && !wasBrownout) {
        this.emit("brownout");
        this.emit("toast", "\u26A1 RTG Overload! Turn off a subsystem to restore power.", "danger");
      }
      if (!this.brownout) {
        this.brownoutWarned = false;
      }
      const au = worldRadiusToAU(Math.hypot(this.vxPos, this.vyPos));
      this.coldPenalty = au > 9 && !this.subsystems.heater;
    }
    triggerDsnTransmission() {
      if (this.tapePercent < 5 && this.pendingDiscoveries.length === 0) {
        this.emit("toast", "\u{1F4FC} Tape recorder is empty! Capture planet data during a flyby first.", "gold");
        return false;
      }
      if (!this.subsystems.transmitter) {
        this.emit("toast", "\u{1F4E1} Turn ON the Radio Tx switch in RTG Power to transmit!", "danger");
        return false;
      }
      if (this.brownout) {
        this.emit("toast", "\u26A1 Power overload! Turn off Cameras or Science to power Radio Tx.", "danger");
        return false;
      }
      const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
      const delayMin = computeLightDelayMinutes(this.vxPos, this.vyPos, earthPos.x, earthPos.y);
      const visualDuration = Math.max(1.8, Math.min(5.5, 1.4 + delayMin / 65));
      const payload = Math.round(this.tapePercent * 8 + this.pendingDiscoveries.length * 150);
      const pulse = {
        id: this.nextPulseId++,
        originX: this.vxPos,
        originY: this.vyPos,
        progress: 0,
        durationSec: visualDuration,
        lightDelayMin: delayMin,
        sciencePayload: payload,
        discoveries: [...this.pendingDiscoveries]
      };
      this.radioPulses.push(pulse);
      this.tapePercent = 0;
      this.pendingDiscoveries = [];
      this.emit("radioSent", pulse);
      this.emit(
        "toast",
        `\u{1F4E1} Beaming data to Earth! Light-time delay: ${Math.round(delayMin)} min`,
        "teal"
      );
      return true;
    }
    /** Advances the simulation by `realDtSec` seconds of wall-clock time. */
    step(realDtSec) {
      if (this.screen !== "playing" || this.pausedByModal) return;
      for (let i = this.radioPulses.length - 1; i >= 0; i--) {
        const p = this.radioPulses[i];
        p.progress += realDtSec / p.durationSec;
        if (p.progress >= 1) {
          this.radioPulses.splice(i, 1);
          this.score += p.sciencePayload;
          if (this.score > this.highScore) this.highScore = this.score;
          this.emit("radioReceived", p);
          const headline = p.discoveries.length > 0 ? p.discoveries[0] : "Deep Space Telemetry";
          this.emit("toast", `\u{1F6F0}\uFE0F DSN Received: ${headline} (+${p.sciencePayload} PTS)`, "green");
        }
      }
      if (!this.launched || this.timeWarp <= 0) {
        if (!this.launched) {
          const e = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
          this.vxPos = e.x;
          this.vyPos = e.y;
        }
        return;
      }
      const effectiveWarp = this.inSoiOf ? Math.min(this.timeWarp, 6) : this.timeWarp;
      const totalSimYears = realDtSec * 0.04 * effectiveWarp;
      const subSteps = Math.max(1, Math.min(24, Math.ceil(totalSimYears / 4e-3)));
      const dt = totalSimYears / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.integrateStep(dt);
        if (this.screen !== "playing" || this.pausedByModal) break;
      }
      this.recalcPower();
      if (!this.brownoutWarned && this.brownout) {
        this.brownoutWarned = true;
      }
      if (this.rtgAvailableW <= 425 && !this.triggeredWizards.has("rtg_power")) {
        this.triggeredWizards.add("rtg_power");
        this.emit("wizard", "rtg_power");
      }
    }
    integrateStep(dt) {
      this.missionYear += dt;
      const r2 = Math.max(400, this.vxPos * this.vxPos + this.vyPos * this.vyPos);
      const r = Math.sqrt(r2);
      const ax1 = -MU_SUN * this.vxPos / (r2 * r);
      const ay1 = -MU_SUN * this.vyPos / (r2 * r);
      const xm = this.vxPos + this.vxVel * (dt * 0.5);
      const ym = this.vyPos + this.vyVel * (dt * 0.5);
      const rm2 = Math.max(400, xm * xm + ym * ym);
      const rm = Math.sqrt(rm2);
      const ax2 = -MU_SUN * xm / (rm2 * rm);
      const ay2 = -MU_SUN * ym / (rm2 * rm);
      this.vxPos += (this.vxVel + ax1 * (dt * 0.5)) * dt;
      this.vyPos += (this.vyVel + ay1 * (dt * 0.5)) * dt;
      this.vxVel += ax2 * dt;
      this.vyVel += ay2 * dt;
      let activeSoi = null;
      for (const planet of PLANETS) {
        if (planet.id === "earth") continue;
        const pPos = getPlanetPosition(planet, this.missionYear);
        const dx = pPos.x - this.vxPos;
        const dy = pPos.y - this.vyPos;
        const dist = Math.hypot(dx, dy);
        if (dist <= planet.soiRadius) {
          activeSoi = planet.id;
          if (!this.soiEncountered.has(planet.id)) {
            this.soiEncountered.add(planet.id);
            this.soiTimerYears = 0;
            if (planet.id === "jupiter" && !this.triggeredWizards.has("gravity_assist")) {
              this.triggeredWizards.add("gravity_assist");
              this.emit("wizard", "gravity_assist");
            }
          }
          const pull = 2800 / Math.max(180, dist * dist);
          this.vxVel += dx / Math.max(1, dist) * pull * dt;
          this.vyVel += dy / Math.max(1, dist) * pull * dt;
          this.soiTimerYears += dt;
          this.recordFlybyScience(planet.id, dt);
          if (!this.soiSlingshotApplied.has(planet.id) && (dist < planet.soiRadius * 0.72 || this.soiTimerYears > 0.08)) {
            this.applyGravityAssist(planet.id);
          }
        }
      }
      this.inSoiOf = activeSoi;
      if (!activeSoi && this.subsystems.science && !this.brownout && this.tapePercent < 100) {
        const rate = this.coldPenalty ? 2.5 : 6;
        this.tapePercent = Math.min(100, this.tapePercent + rate * dt);
      }
      this.headingRad = Math.atan2(this.vyVel, this.vxVel);
      const worldSpeed = Math.hypot(this.vxVel, this.vyVel);
      this.speedKmS = Math.round((8.5 + worldSpeed * 0.14 + this.gravityBonusKmS) * 10) / 10;
      if (this.speedKmS > this.peakSpeedKmS) this.peakSpeedKmS = this.speedKmS;
      this.trailSampleAccum += dt;
      if (this.trailSampleAccum >= 0.03) {
        this.trailSampleAccum = 0;
        this.trail.push({ x: this.vxPos, y: this.vyPos, boost: activeSoi !== null });
        if (this.trail.length > 700) this.trail.shift();
      }
      const distFromSun = Math.hypot(this.vxPos, this.vyPos);
      if (distFromSun >= INTERSTELLAR_WORLD_RADIUS && this.visitedPlanets.includes("neptune")) {
        this.completeGrandTour();
      } else if (distFromSun >= INTERSTELLAR_WORLD_RADIUS + 45 && !this.visitedPlanets.includes("neptune")) {
        this.emit("toast", '\u26A0\uFE0F Drifted past outer planets! Tap "JPL Aim" & Course Correct back toward target.', "danger");
        this.timeWarp = 0;
      }
    }
    recordFlybyScience(planetId, dt) {
      if (this.brownout) return;
      const planet = PLANET_BY_ID[planetId];
      const camActive = this.subsystems.cameras;
      const sciActive = this.subsystems.science;
      if (!camActive && !sciActive) return;
      const coldFactor = this.coldPenalty ? 0.55 : 1;
      const fillRate = ((camActive ? 140 : 0) + (sciActive ? 85 : 0)) * coldFactor;
      this.tapePercent = Math.min(100, this.tapePercent + fillRate * dt);
      for (const disc of planet.discoveries) {
        const key = `${planetId}:${disc}`;
        if (!this.collectedDiscoveries.has(key)) {
          this.collectedDiscoveries.add(key);
          this.pendingDiscoveries.push(`${planet.name}: ${disc}`);
          this.emit("tapeCapture", planetId, disc);
          break;
        }
      }
      if (planetId === "jupiter" && !this.triggeredWizards.has("tape_and_delay") && this.tapePercent >= 25) {
        this.triggeredWizards.add("tape_and_delay");
        this.emit("wizard", "tape_and_delay");
      }
    }
    applyGravityAssist(planetId) {
      this.soiSlingshotApplied.add(planetId);
      const planet = PLANET_BY_ID[planetId];
      if (!this.visitedPlanets.includes(planetId)) {
        this.visitedPlanets.push(planetId);
        this.score += 500;
        if (this.score > this.highScore) this.highScore = this.score;
      }
      if (this.targetLeg === planetId) {
        this.legIndex = Math.min(GRAND_TOUR_SEQUENCE.length - 1, this.legIndex + 1);
      }
      this.gravityBonusKmS += planet.gravityBoostKmS;
      const nextSol = this.computeOptimalBurn();
      const exitAngle = nextSol.angleDeg + (this.targetLeg === "interstellar" ? 0 : 2.5);
      const exitV = this.getCandidateVelocity(exitAngle, nextSol.thrustPct);
      this.vxVel = exitV.vx;
      this.vyVel = exitV.vy;
      this.headingRad = Math.atan2(this.vyVel, this.vxVel);
      this.aimAngleDeg = Math.round(exitAngle * 2) / 2;
      this.aimThrustPct = Math.round(nextSol.thrustPct);
      this.updatePrediction();
      this.emit("slingshot", planetId, planet.gravityBoostKmS, this.vxPos, this.vyPos);
      const nextName = this.targetLeg === "interstellar" ? "INTERSTELLAR SPACE" : PLANET_BY_ID[this.targetLeg].name.toUpperCase();
      this.emit(
        "toast",
        `\u2728 ${planet.name.toUpperCase()} GRAVITY ASSIST! +${planet.gravityBoostKmS.toFixed(1)} km/s \u2192 Slingshotting to ${nextName}!`,
        "gold"
      );
    }
    completeGrandTour() {
      if (this.tapePercent > 0 || this.pendingDiscoveries.length > 0) {
        this.score += Math.round(this.tapePercent * 8 + this.pendingDiscoveries.length * 150);
        this.tapePercent = 0;
        this.pendingDiscoveries = [];
      }
      this.score += 1e3;
      if (this.score > this.highScore) this.highScore = this.score;
      this.screen = "gameover";
      if (!this.triggeredWizards.has("golden_record")) {
        this.triggeredWizards.add("golden_record");
      }
      this.emit("victory");
    }
    getSnapshot() {
      const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
      const distAU = worldRadiusToAU(Math.hypot(this.vxPos, this.vyPos));
      const lightDelayMin = computeLightDelayMinutes(this.vxPos, this.vyPos, earthPos.x, earthPos.y);
      return {
        screen: this.screen,
        launched: this.launched,
        missionYear: this.missionYear,
        distanceAU: distAU,
        speedKmS: this.speedKmS,
        peakSpeedKmS: this.peakSpeedKmS,
        score: this.score,
        highScore: this.highScore,
        timeWarp: this.timeWarp,
        targetLeg: this.targetLeg,
        visitedPlanets: [...this.visitedPlanets],
        rtgAvailableW: this.rtgAvailableW,
        rtgUsedW: this.rtgUsedW,
        brownout: this.brownout,
        coldPenalty: this.coldPenalty,
        subsystems: { ...this.subsystems },
        tapePercent: this.tapePercent,
        pendingDiscoveries: [...this.pendingDiscoveries],
        lightDelayMin,
        activePulses: this.radioPulses.length,
        inSoiOf: this.inSoiOf,
        trajectoryLocked: this.trajectoryLocked,
        aimAngleDeg: this.aimAngleDeg,
        aimThrustPct: this.aimThrustPct,
        cameraMode: this.cameraMode,
        voyagerX: this.vxPos,
        voyagerY: this.vyPos
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new OrbitalSimulation();
    const audio = new MissionAudio();
    void audio.init();
    const hud = new HudController(sim, audio);
    const scene = new GrandTourScene();
    scene.setDependencies(sim, () => {
      hud.enableStartButton();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1026",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "default"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        const s = sim.getSnapshot();
        return {
          screen: s.screen,
          score: s.score,
          lives: 1,
          player: {
            x: Math.round(s.voyagerX * 10) / 10,
            y: Math.round(s.voyagerY * 10) / 10,
            au: Math.round(s.distanceAU * 100) / 100,
            speedKmS: s.speedKmS,
            targetLeg: s.targetLeg
          },
          missionYear: Math.round(s.missionYear * 100) / 100,
          launched: s.launched,
          rtgAvailableW: s.rtgAvailableW,
          rtgUsedW: s.rtgUsedW,
          tapePercent: Math.round(s.tapePercent),
          visitedCount: s.visitedPlanets.length,
          modalOpen: hud.isModalOpen()
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        scene.syncVisuals(0.016);
      },
      pause() {
        sim.setTimeWarp(0);
      },
      resume() {
        sim.setTimeWarp(5);
      },
      startMission() {
        hud.startMission(true);
      },
      autoAimAndLaunch() {
        if (hud.isModalOpen()) hud.closeModal();
        sim.applyJplAutoAim();
        hud.syncSlidersFromSim();
        sim.executeBurn();
        scene.syncVisuals(0.016);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURLU3NLbi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0dyYW5kVG91clNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3NvbGFyU3lzdGVtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3N5c3RlbXMvaHVkLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N5c3RlbXMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR3JhbmRUb3VyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HcmFuZFRvdXJTY2VuZSc7XG5pbXBvcnQgeyBNaXNzaW9uQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9odWQnO1xuaW1wb3J0IHsgT3JiaXRhbFNpbXVsYXRpb24gfSBmcm9tICcuL3N5c3RlbXMvc2ltdWxhdGlvbic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIG9mZmxpbmUgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMvV2ViR0wgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCBsb2FkaW5nIHRocm93cyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgT3JiaXRhbFNpbXVsYXRpb24oKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgTWlzc2lvbkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuICBjb25zdCBzY2VuZSA9IG5ldyBHcmFuZFRvdXJTY2VuZSgpO1xuICBzY2VuZS5zZXREZXBlbmRlbmNpZXMoc2ltLCAoKSA9PiB7XG4gICAgaHVkLmVuYWJsZVN0YXJ0QnV0dG9uKCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTAyNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdkZWZhdWx0JyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiB2ZXJpZmljYXRpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKHMudm95YWdlclggKiAxMCkgLyAxMCxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHMudm95YWdlclkgKiAxMCkgLyAxMCxcbiAgICAgICAgICBhdTogTWF0aC5yb3VuZChzLmRpc3RhbmNlQVUgKiAxMDApIC8gMTAwLFxuICAgICAgICAgIHNwZWVkS21TOiBzLnNwZWVkS21TLFxuICAgICAgICAgIHRhcmdldExlZzogcy50YXJnZXRMZWcsXG4gICAgICAgIH0sXG4gICAgICAgIG1pc3Npb25ZZWFyOiBNYXRoLnJvdW5kKHMubWlzc2lvblllYXIgKiAxMDApIC8gMTAwLFxuICAgICAgICBsYXVuY2hlZDogcy5sYXVuY2hlZCxcbiAgICAgICAgcnRnQXZhaWxhYmxlVzogcy5ydGdBdmFpbGFibGVXLFxuICAgICAgICBydGdVc2VkVzogcy5ydGdVc2VkVyxcbiAgICAgICAgdGFwZVBlcmNlbnQ6IE1hdGgucm91bmQocy50YXBlUGVyY2VudCksXG4gICAgICAgIHZpc2l0ZWRDb3VudDogcy52aXNpdGVkUGxhbmV0cy5sZW5ndGgsXG4gICAgICAgIG1vZGFsT3BlbjogaHVkLmlzTW9kYWxPcGVuKCksXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHNjZW5lLnN5bmNWaXN1YWxzKDAuMDE2KTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFRpbWVXYXJwKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFRpbWVXYXJwKDUpO1xuICAgIH0sXG4gICAgc3RhcnRNaXNzaW9uKCkge1xuICAgICAgaHVkLnN0YXJ0TWlzc2lvbih0cnVlKTtcbiAgICB9LFxuICAgIGF1dG9BaW1BbmRMYXVuY2goKSB7XG4gICAgICBpZiAoaHVkLmlzTW9kYWxPcGVuKCkpIGh1ZC5jbG9zZU1vZGFsKCk7XG4gICAgICBzaW0uYXBwbHlKcGxBdXRvQWltKCk7XG4gICAgICBodWQuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgICBzaW0uZXhlY3V0ZUJ1cm4oKTtcbiAgICAgIHNjZW5lLnN5bmNWaXN1YWxzKDAuMDE2KTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBmb3JtYXRMaWdodERlbGF5LFxuICBnZXRQbGFuZXRQb3NpdGlvbixcbiAgSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyxcbiAgUExBTkVUX0JZX0lELFxuICBQTEFORVRTLFxufSBmcm9tICcuLi9kYXRhL3NvbGFyU3lzdGVtJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IFBsYW5ldElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdyYW5kVG91clNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBPcmJpdGFsU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBvblJlYWR5Q2I/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvcmJpdEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3VuU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZveWFnZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxhbmV0U3ByaXRlcyE6IE1hcDxQbGFuZXRJZCwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPjtcbiAgcHJpdmF0ZSBwbGFuZXRMYWJlbHMhOiBNYXA8UGxhbmV0SWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PjtcbiAgcHJpdmF0ZSBvcmJpdExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGludGVyc3RlbGxhckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmFkaW9XYXZlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSB1c2VyWm9vbSA9IDE7XG4gIHByaXZhdGUgcHVsc2VQaGFzZSA9IDA7XG4gIHByaXZhdGUgZHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZT86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBzaW1MaXN0ZW5lcnM6IEFycmF5PCgpID0+IHZvaWQ+ID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHcmFuZFRvdXJTY2VuZScgfSk7XG4gIH1cblxuICBzZXREZXBlbmRlbmNpZXMoc2ltOiBPcmJpdGFsU2ltdWxhdGlvbiwgb25SZWFkeT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IG9uUmVhZHk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX3Bvc3Rlcl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1bicsICdhc3NldHMvc3ByaXRlcy9zdW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlYXJ0aCcsICdhc3NldHMvc3ByaXRlcy9lYXJ0aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2p1cGl0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvanVwaXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhdHVybicsICdhc3NldHMvc3ByaXRlcy9zYXR1cm4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd1cmFudXMnLCAnYXNzZXRzL3Nwcml0ZXMvdXJhbnVzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmVwdHVuZScsICdhc3NldHMvc3ByaXRlcy9uZXB0dW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm95YWdlcicsICdhc3NldHMvc3ByaXRlcy92b3lhZ2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZGVuX3JlY29yZCcsICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fcmVjb3JkLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMub3JiaXRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZXMgPSBuZXcgTWFwKCk7XG4gICAgdGhpcy5wbGFuZXRMYWJlbHMgPSBuZXcgTWFwKCk7XG4gICAgdGhpcy51c2VyWm9vbSA9IDE7XG4gICAgdGhpcy5kcmFnZ2luZ0FpbSA9IGZhbHNlO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZSBwaW5uZWQgdG8gY2FtZXJhIHZpZXdwb3J0IChzY3JvbGxGYWN0b3IgMClcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2VfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCgtMjApO1xuXG4gICAgLy8gMi4gU3RhdGljIG9yYml0YWwgcmluZ3MgJiBwb3N0ZXIgZ3JpZFxuICAgIHRoaXMub3JiaXRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoLTEwKTtcbiAgICB0aGlzLmRyYXdTdGF0aWNQb3N0ZXJPcmJpdHMoKTtcblxuICAgIC8vIDMuIER5bmFtaWMgdHJhamVjdG9yaWVzLCBTT0kgaGlnaGxpZ2h0cywgcmFkaW8gcHVsc2VzXG4gICAgdGhpcy5keW5hbWljR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuXG4gICAgLy8gNC4gU3VuIGF0IHdvcmxkIG9yaWdpbiAoMCwgMClcbiAgICB0aGlzLnN1blNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdW4nKS5zZXREaXNwbGF5U2l6ZSg2OCwgNjgpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gNS4gUGxhbmV0cyAmIGxhYmVsc1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBwLnNwcml0ZUtleSkuc2V0RGlzcGxheVNpemUocC5kaXNwbGF5U2l6ZSwgcC5kaXNwbGF5U2l6ZSkuc2V0RGVwdGgoNSk7XG4gICAgICB0aGlzLnBsYW5ldFNwcml0ZXMuc2V0KHAuaWQsIHNwcml0ZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgcC5uYW1lLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmNGYxZGUnLFxuICAgICAgICAgIHN0cm9rZTogJyMwYjEwMjYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMucGxhbmV0TGFiZWxzLnNldChwLmlkLCBsYWJlbCk7XG4gICAgfVxuXG4gICAgLy8gNi4gVm95YWdlciAyIHByb2JlIHNwcml0ZVxuICAgIHRoaXMudm95YWdlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2b3lhZ2VyJykuc2V0RGlzcGxheVNpemUoMzQsIDM0KS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyA3LiBGWCBwYXJ0aWNsZXMgZ3JhcGhpY3NcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDguIFJhZGlvIHdhdmUgbGlnaHQtZGVsYXkgZmxvYXRpbmcgbGFiZWxcbiAgICB0aGlzLnJhZGlvV2F2ZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzVlYzJjNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsIDE2LCAzOCwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDkuIENhbWVyYSAmIHJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oMCwgMCk7XG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIC8vIDEwLiBJbnRlcmFjdGl2ZSBkaXJlY3QtdG91Y2ggLyBtb3VzZSBhaW1pbmcgJiB3aGVlbCB6b29tXG4gICAgdGhpcy5pbnB1dC5vbignd2hlZWwnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ286IHVua25vd24sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkQnlNb2RhbCkgcmV0dXJuO1xuICAgICAgdGhpcy51c2VyWm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudXNlclpvb20gKiAoZHkgPiAwID8gMC45MiA6IDEuMDkpLCAwLjc1LCAyLjYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3b3JsZFB0LngsIHdvcmxkUHQueSwgdGhpcy5zaW0udnhQb3MsIHRoaXMuc2ltLnZ5UG9zKTtcbiAgICAgIC8vIEFsbG93IGRyYWdnaW5nIGFueXdoZXJlIGluIHRoZSBvcmJpdGFsIGZpZWxkIHRvIHN0ZWVyIHRoZSBhaW0gYW5nbGUgc21vb3RobHlcbiAgICAgIGlmIChkIDwgNTIwKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdBaW0gPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Qb2ludGVyKHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdBaW0gfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Qb2ludGVyKHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIDExLiBCaW5kIHNpbXVsYXRpb24gRlggZXZlbnRzXG4gICAgY29uc3Qgb25TbGluZ3Nob3QgPSAocGxhbmV0SWQ6IFBsYW5ldElkLCBib29zdEttUzogbnVtYmVyLCB4OiBudW1iZXIsIHk6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHgsIHksIDI0LCAweGY0Yjk0MiwgNzApO1xuICAgICAgdGhpcy5zcGF3bkNhbGxvdXQoeCwgeSAtIDI2LCBgKyR7Ym9vc3RLbVMudG9GaXhlZCgxKX0ga20vcyAke1BMQU5FVF9CWV9JRFtwbGFuZXRJZF0ubmFtZS50b1VwcGVyQ2FzZSgpfSBTTElOR1NIT1QhYCwgJyNmNGI5NDInKTtcbiAgICB9O1xuICAgIGNvbnN0IG9uQnVybiA9ICh4OiBudW1iZXIsIHk6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHgsIHksIDE2LCAweGUwN2E1ZiwgNTUpO1xuICAgICAgdGhpcy5zcGF3bkNhbGxvdXQoeCwgeSAtIDIyLCAnVEhSVVNURVIgQlVSTicsICcjZTA3YTVmJyk7XG4gICAgfTtcbiAgICBjb25zdCBvblRhcGVDYXB0dXJlID0gKHBsYW5ldElkOiBQbGFuZXRJZCwgX2Rpc2M6IHN0cmluZykgPT4ge1xuICAgICAgY29uc3QgcCA9IGdldFBsYW5ldFBvc2l0aW9uKFBMQU5FVF9CWV9JRFtwbGFuZXRJZF0sIHRoaXMuc2ltLm1pc3Npb25ZZWFyKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChwLngsIHAueSwgMTAsIDB4NWVjMmM2LCA0MCk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnNpbS52eFBvcywgdGhpcy5zaW0udnlQb3MgLSAyNCwgJ1x1RDgzRFx1RENGQyBEQVRBIFJFQ09SREVEJywgJyM3MmQ2ODcnKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zaW0ub24oJ3NsaW5nc2hvdCcsIG9uU2xpbmdzaG90KTtcbiAgICB0aGlzLnNpbS5vbignYnVybicsIG9uQnVybik7XG4gICAgdGhpcy5zaW0ub24oJ3RhcGVDYXB0dXJlJywgb25UYXBlQ2FwdHVyZSk7XG4gICAgdGhpcy5zaW1MaXN0ZW5lcnMgPSBbXG4gICAgICAoKSA9PiB0aGlzLnNpbS5vZmYoJ3NsaW5nc2hvdCcsIG9uU2xpbmdzaG90KSxcbiAgICAgICgpID0+IHRoaXMuc2ltLm9mZignYnVybicsIG9uQnVybiksXG4gICAgICAoKSA9PiB0aGlzLnNpbS5vZmYoJ3RhcGVDYXB0dXJlJywgb25UYXBlQ2FwdHVyZSksXG4gICAgXTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemUpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICAgIHRoaXMuc2ltTGlzdGVuZXJzLmZvckVhY2goKHVuc3ViKSA9PiB1bnN1YigpKTtcbiAgICAgIHRoaXMuc2ltTGlzdGVuZXJzID0gW107XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIHJlbmRlclxuICAgIHRoaXMuc3luY1Zpc3VhbHMoMC4wMTYpO1xuXG4gICAgaWYgKHRoaXMub25SZWFkeUNiKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWltRnJvbVBvaW50ZXIod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gd3ggLSB0aGlzLnNpbS52eFBvcztcbiAgICBjb25zdCBkeSA9IHd5IC0gdGhpcy5zaW0udnlQb3M7XG4gICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA8IDEyKSByZXR1cm47XG4gICAgY29uc3QgZGVnID0gKE1hdGguYXRhbjIoZHksIGR4KSAqIDE4MCkgLyBNYXRoLlBJO1xuICAgIHRoaXMuc2ltLnNldEFpbShNYXRoLnJvdW5kKGRlZyAqIDIpIC8gMiwgdGhpcy5zaW0uYWltVGhydXN0UGN0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY1Bvc3Rlck9yYml0cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5vcmJpdEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSByYWRpYWwgY29vcmRpbmF0ZSBjcm9zc2hhaXJzIChyZXRybyBhc3Ryb25vbWljYWwgcG9zdGVyIGdyaWQpXG4gICAgZy5saW5lU3R5bGUoMSwgMHgyNjM1NjYsIDAuMzUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA2O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKE1hdGguY29zKGEpICogNDQsIE1hdGguc2luKGEpICogNDQpO1xuICAgICAgZy5saW5lVG8oTWF0aC5jb3MoYSkgKiAoSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyArIDIwKSwgTWF0aC5zaW4oYSkgKiAoSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyArIDIwKSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBDb25jZW50cmljIHBsYW5ldGFyeSBvcmJpdCByaW5nc1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLjMsIDB4ZjRiOTQyLCBwLmlkID09PSAnZWFydGgnID8gMC4zNiA6IDAuMjgpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgcC53b3JsZFJhZGl1cyk7XG5cbiAgICAgIGNvbnN0IGF1VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocC53b3JsZFJhZGl1cyArIDQsIDQsIGAke3AuYXUudG9GaXhlZCgxKX0gQVVgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjYTZiMmQ0JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldEFscGhhKDAuNzUpXG4gICAgICAgIC5zZXREZXB0aCgtOCk7XG4gICAgICB0aGlzLm9yYml0TGFiZWxzLnB1c2goYXVUeHQpO1xuICAgIH1cblxuICAgIC8vIEludGVyc3RlbGxhciBTcGFjZSBib3VuZGFyeSBkYXNoZWQgY2lyY2xlXG4gICAgZy5saW5lU3R5bGUoMS44LCAweDVlYzJjNiwgMC4zOCk7XG4gICAgY29uc3Qgc2VnbWVudHMgPSA3MjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ21lbnRzOyBpICs9IDIpIHtcbiAgICAgIGNvbnN0IGEwID0gKGkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGExID0gKChpICsgMSkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYygwLCAwLCBJTlRFUlNURUxMQVJfV09STERfUkFESVVTLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJzdGVsbGFyTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLUlOVEVSU1RFTExBUl9XT1JMRF9SQURJVVMgLSAxNCwgJ1x1MjcyNiBJTlRFUlNURUxMQVIgU1BBQ0UgQk9VTkRBUlkgKDM2IEFVKSBcdTI3MjYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzVlYzJjNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0QWxwaGEoMC44NSlcbiAgICAgIC5zZXREZXB0aCgtOCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UmVzcG9uc2l2ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGltYWdlIGFjcm9zcyBlbnRpcmUgdmlld3BvcnQgY2xlYW5seVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgYmFzZSBvdmVydmlldyB6b29tIHNvIHRoZSBlbnRpcmUgOTYwLXVuaXQgc29sYXIgc3lzdGVtIGZpdHMgY29tZm9ydGFibHkgYWJvdmUgYm90dG9tIEhVRFxuICAgIGNvbnN0IGh1ZFJlc2VydmVIID0gd2lkdGggPCA2NDAgPyAyMjUgOiAyMTA7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQgLSBodWRSZXNlcnZlSCk7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjYwLCB3aWR0aCAtIDMyKTtcbiAgICBjb25zdCBiYXNlWm9vbSA9IE1hdGgubWluKGF2YWlsVyAvIDk4MCwgYXZhaWxIIC8gOTYwKTtcbiAgICBjYW0uc2V0Wm9vbShQaGFzZXIuTWF0aC5DbGFtcChiYXNlWm9vbSAqIHRoaXMudXNlclpvb20sIDAuMjgsIDIuNCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBzcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3AgPSBzcGVlZCAqICgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuODUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDIuOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9ySGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNvbG9ySGV4LFxuICAgICAgICBzdHJva2U6ICcjMGIxMDI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7IHRleHQ6IHQsIGFnZTogMCwgbWF4QWdlOiAyLjAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnB1bHNlUGhhc2UgKz0gZHQgKiAzLjA7XG5cbiAgICAvLyBHZW50bGUgdGl0bGUgc2NyZWVuIGFtYmllbnQgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zdW5TcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjA4O1xuICAgICAgdGhpcy5zeW5jVmlzdWFscyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy5zeW5jVmlzdWFscyhkdCk7XG4gIH1cblxuICBwdWJsaWMgc3luY1Zpc3VhbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmR5bmFtaWNHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBSb3RhdGUgU3VuIGNvcm9uYSBzbG93bHlcbiAgICB0aGlzLnN1blNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMTtcblxuICAgIC8vIFVwZGF0ZSBwbGFuZXQgcG9zaXRpb25zICYgU09JIHJpbmdzXG4gICAgY29uc3QgdGFyZ2V0TGVnID0gdGhpcy5zaW0udGFyZ2V0TGVnO1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBjb25zdCBwb3MgPSBnZXRQbGFuZXRQb3NpdGlvbihwLCB0aGlzLnNpbS5taXNzaW9uWWVhcik7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnBsYW5ldFNwcml0ZXMuZ2V0KHAuaWQpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLnBsYW5ldExhYmVscy5nZXQocC5pZCk7XG4gICAgICBpZiAoc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgfVxuICAgICAgaWYgKGxhYmVsKSB7XG4gICAgICAgIGxhYmVsLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIHAuZGlzcGxheVNpemUgKiAwLjUgKyA0KTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBTcGhlcmUgb2YgSW5mbHVlbmNlIChTT0kpIHJpbmcgZm9yIG91dGVyIHBsYW5ldHNcbiAgICAgIGlmIChwLmlkICE9PSAnZWFydGgnKSB7XG4gICAgICAgIGNvbnN0IGlzVGFyZ2V0ID0gdGFyZ2V0TGVnID09PSBwLmlkO1xuICAgICAgICBjb25zdCBpc1Zpc2l0ZWQgPSB0aGlzLnNpbS52aXNpdGVkUGxhbmV0cy5pbmNsdWRlcyhwLmlkKTtcbiAgICAgICAgY29uc3QgaXNJbnNpZGUgPSB0aGlzLnNpbS5pblNvaU9mID09PSBwLmlkO1xuICAgICAgICBjb25zdCBsb2NrZWQgPSBpc1RhcmdldCAmJiB0aGlzLnNpbS50cmFqZWN0b3J5TG9ja2VkO1xuXG4gICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGlzSW5zaWRlXG4gICAgICAgICAgPyAweGY0Yjk0MlxuICAgICAgICAgIDogbG9ja2VkXG4gICAgICAgICAgICA/IDB4NzJkNjg3XG4gICAgICAgICAgICA6IGlzVmlzaXRlZFxuICAgICAgICAgICAgICA/IDB4NWVjMmM2XG4gICAgICAgICAgICAgIDogaXNUYXJnZXRcbiAgICAgICAgICAgICAgICA/IDB4ZjRiOTQyXG4gICAgICAgICAgICAgICAgOiAweDRiNWM4YztcbiAgICAgICAgY29uc3QgcmluZ0FscGhhID0gaXNJbnNpZGVcbiAgICAgICAgICA/IDAuODVcbiAgICAgICAgICA6IGxvY2tlZFxuICAgICAgICAgICAgPyAwLjcyICsgTWF0aC5zaW4odGhpcy5wdWxzZVBoYXNlICogMikgKiAwLjE1XG4gICAgICAgICAgICA6IGlzVGFyZ2V0XG4gICAgICAgICAgICAgID8gMC40NSArIE1hdGguc2luKHRoaXMucHVsc2VQaGFzZSkgKiAwLjEyXG4gICAgICAgICAgICAgIDogMC4yO1xuXG4gICAgICAgIGcubGluZVN0eWxlKGlzSW5zaWRlIHx8IGxvY2tlZCA/IDIuNCA6IDEuNCwgcmluZ0NvbG9yLCByaW5nQWxwaGEpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHAuc29pUmFkaXVzKTtcblxuICAgICAgICBpZiAoaXNJbnNpZGUgfHwgbG9ja2VkKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUocmluZ0NvbG9yLCBpc0luc2lkZSA/IDAuMTYgOiAwLjA4KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCBwLnNvaVJhZGl1cyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IFZveWFnZXIncyBoaXN0b3JpY2FsIGZsaWdodCB0cmFpbCAoZ29sZCwgZ2xvd2luZyBhbWJlciBkdXJpbmcgZ3Jhdml0eS1hc3Npc3Qgc2xpbmdzaG90cylcbiAgICBpZiAodGhpcy5zaW0udHJhaWwubGVuZ3RoID4gMSkge1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0aGlzLnNpbS50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy5zaW0udHJhaWxbaSAtIDFdO1xuICAgICAgICBjb25zdCBjdXJyID0gdGhpcy5zaW0udHJhaWxbaV07XG4gICAgICAgIGcubGluZVN0eWxlKGN1cnIuYm9vc3QgPyA0LjIgOiAyLjYsIGN1cnIuYm9vc3QgPyAweGUwN2E1ZiA6IDB4ZjRiOTQyLCBjdXJyLmJvb3N0ID8gMC45NSA6IDAuODIpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwcmV2LngsIHByZXYueSk7XG4gICAgICAgIGcubGluZVRvKGN1cnIueCwgY3Vyci55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBsaXZlIHByZWRpY3RlZCB0cmFqZWN0b3J5IGFyYyAoZG90dGVkIGdvbGQgb3IgZW1lcmFsZC1ncmVlbiB3aGVuIGxvY2tlZCEpXG4gICAgY29uc3QgcHJlZCA9IHRoaXMuc2ltLmxhc3RQcmVkaWN0aW9uO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBwcmVkLnBvaW50cy5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCBwcmVkQ29sb3IgPSBwcmVkLmxvY2tlZFRhcmdldCA/IDB4NzJkNjg3IDogMHhmNGI5NDI7XG4gICAgICBnLmxpbmVTdHlsZSgyLjAsIHByZWRDb2xvciwgcHJlZC5sb2NrZWRUYXJnZXQgPyAwLjg1IDogMC41NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHByZWQucG9pbnRzLmxlbmd0aCAtIDE7IGkgKz0gMikge1xuICAgICAgICBjb25zdCBhID0gcHJlZC5wb2ludHNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBwcmVkLnBvaW50c1tpICsgMV07XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgZy5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBnaG9zdCBmdXR1cmUgcGxhbmV0IGludGVyY2VwdCBwb3NpdGlvbiBzbyBwbGF5ZXIgY2FuIGFpbSBhaGVhZCBvZiBtb3ZpbmcgcGxhbmV0IVxuICAgICAgaWYgKHByZWQuZ2hvc3RUYXJnZXRQb3MgJiYgdGFyZ2V0TGVnICE9PSAnaW50ZXJzdGVsbGFyJykge1xuICAgICAgICBjb25zdCB0cCA9IFBMQU5FVF9CWV9JRFt0YXJnZXRMZWddO1xuICAgICAgICBjb25zdCBneCA9IHByZWQuZ2hvc3RUYXJnZXRQb3MueDtcbiAgICAgICAgY29uc3QgZ3kgPSBwcmVkLmdob3N0VGFyZ2V0UG9zLnk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuOCwgcHJlZC5sb2NrZWRUYXJnZXQgPyAweDcyZDY4NyA6IDB4ZjRiOTQyLCAwLjcpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShneCwgZ3ksIHRwLnNvaVJhZGl1cyAqIDAuNzIpO1xuICAgICAgICAvLyBTbWFsbCBjcm9zc2hhaXIgYXQgaW50ZXJjZXB0IHBvaW50XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGd4IC0gNywgZ3kpO1xuICAgICAgICBnLmxpbmVUbyhneCArIDcsIGd5KTtcbiAgICAgICAgZy5tb3ZlVG8oZ3gsIGd5IC0gNyk7XG4gICAgICAgIGcubGluZVRvKGd4LCBneSArIDcpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBaW0gdmVjdG9yIGFycm93IGV4dGVuZGluZyBmcm9tIFZveWFnZXIgd2hlbiBwcmUtbGF1bmNoIG9yIHBhdXNlZFxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAoIXRoaXMuc2ltLmxhdW5jaGVkIHx8IHRoaXMuc2ltLnRpbWVXYXJwID09PSAwIHx8IHRoaXMuZHJhZ2dpbmdBaW0pKSB7XG4gICAgICBjb25zdCByYWQgPSAodGhpcy5zaW0uYWltQW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGxlbiA9IDM0ICsgKHRoaXMuc2ltLmFpbVRocnVzdFBjdCAtIDQwKSAqIDAuMzU7XG4gICAgICBjb25zdCBheCA9IHRoaXMuc2ltLnZ4UG9zICsgTWF0aC5jb3MocmFkKSAqIGxlbjtcbiAgICAgIGNvbnN0IGF5ID0gdGhpcy5zaW0udnlQb3MgKyBNYXRoLnNpbihyYWQpICogbGVuO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGUwN2E1ZiwgMC45KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0aGlzLnNpbS52eFBvcywgdGhpcy5zaW0udnlQb3MpO1xuICAgICAgZy5saW5lVG8oYXgsIGF5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgZy5maWxsU3R5bGUoMHhlMDdhNWYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGF4LCBheSwgNCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBhY3RpdmUgRFNOIFJhZGlvIFdhdmUgUHVsc2VzIHRyYXZlbGluZyBiYWNrIHRvIEVhcnRoIVxuICAgIGNvbnN0IGVhcnRoUG9zID0gZ2V0UGxhbmV0UG9zaXRpb24oUExBTkVUX0JZX0lELmVhcnRoLCB0aGlzLnNpbS5taXNzaW9uWWVhcik7XG4gICAgbGV0IHNob3dlZFdhdmVMYWJlbCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgcHVsc2Ugb2YgdGhpcy5zaW0ucmFkaW9QdWxzZXMpIHtcbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHB1bHNlLm9yaWdpblgsIGVhcnRoUG9zLngsIHB1bHNlLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHB1bHNlLm9yaWdpblksIGVhcnRoUG9zLnksIHB1bHNlLnByb2dyZXNzKTtcblxuICAgICAgLy8gRmFpbnQgYmVhbSBsaW5lXG4gICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4NWVjMmM2LCAwLjMyKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdWxzZS5vcmlnaW5YLCBwdWxzZS5vcmlnaW5ZKTtcbiAgICAgIGcubGluZVRvKGVhcnRoUG9zLngsIGVhcnRoUG9zLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFRyYXZlbGluZyBnbG93aW5nIHJhZGlvIHdhdmUgcGFja2V0XG4gICAgICBjb25zdCB3YXZlQW5nbGUgPSBNYXRoLmF0YW4yKGVhcnRoUG9zLnkgLSBwdWxzZS5vcmlnaW5ZLCBlYXJ0aFBvcy54IC0gcHVsc2Uub3JpZ2luWCk7XG4gICAgICBmb3IgKGxldCB3ID0gMDsgdyA8IDM7IHcrKykge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjQgLSB3ICogMC41LCAweDVlYzJjNiwgMC45MiAtIHcgKiAwLjI0KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5hcmMocHgsIHB5LCAxMCArIHcgKiA3LCB3YXZlQW5nbGUgLSAwLjcsIHdhdmVBbmdsZSArIDAuNywgZmFsc2UpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjRmMWRlLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShweCwgcHksIDQpO1xuXG4gICAgICBpZiAoIXNob3dlZFdhdmVMYWJlbCkge1xuICAgICAgICBzaG93ZWRXYXZlTGFiZWwgPSB0cnVlO1xuICAgICAgICB0aGlzLnJhZGlvV2F2ZUxhYmVsXG4gICAgICAgICAgLnNldFBvc2l0aW9uKHB4LCBweSAtIDE4KVxuICAgICAgICAgIC5zZXRUZXh0KGBcdUQ4M0RcdURDRTEgRFNOIFNJR05BTCBcdTAwQjcgJHtmb3JtYXRMaWdodERlbGF5KHB1bHNlLmxpZ2h0RGVsYXlNaW4pfWApXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghc2hvd2VkV2F2ZUxhYmVsKSB7XG4gICAgICB0aGlzLnJhZGlvV2F2ZUxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBWb3lhZ2VyIDIgc3ByaXRlIHBvc2l0aW9uICYgcm90YXRpb25cbiAgICB0aGlzLnZveWFnZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zaW0udnhQb3MsIHRoaXMuc2ltLnZ5UG9zKTtcbiAgICB0aGlzLnZveWFnZXJTcHJpdGUuc2V0Um90YXRpb24odGhpcy5zaW0ubGF1bmNoZWQgPyB0aGlzLnNpbS5oZWFkaW5nUmFkIDogKHRoaXMuc2ltLmFpbUFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODApO1xuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIHRoaXMuZnhHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocHQubGlmZSA+PSBwdC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwdC54ICs9IHB0LnZ4ICogZHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwdC5saWZlIC8gcHQubWF4TGlmZTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUocHQuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHB0LnNpemUgKiBhbHBoYSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5hZ2UgKz0gZHQ7XG4gICAgICBpZiAoYy5hZ2UgPj0gYy5tYXhBZ2UpIHtcbiAgICAgICAgYy50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYy50ZXh0LnkgLT0gZHQgKiAxODtcbiAgICAgIGMudGV4dC5zZXRBbHBoYShNYXRoLm1pbigxLCAoMSAtIGMuYWdlIC8gYy5tYXhBZ2UpICogMS42KSk7XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGNhbWVyYSB0cmFja2luZ1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IHdpZHRoID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoZWlnaHQgPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBodWRSZXNlcnZlSCA9IHdpZHRoIDwgNjQwID8gMjU1IDogMjY1O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaGVpZ2h0IC0gaHVkUmVzZXJ2ZUgpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSAzNik7XG4gICAgY29uc3Qgb3ZlcnZpZXdab29tID0gTWF0aC5taW4oYXZhaWxXIC8gOTgwLCBhdmFpbEggLyA5ODApO1xuXG4gICAgaWYgKHRoaXMuc2ltLmNhbWVyYU1vZGUgPT09ICdmb2xsb3cnICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCB0YXJnZXRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAob3ZlcnZpZXdab29tICogMi4xICogdGhpcy51c2VyWm9vbSwgMC43LCAyLjgpO1xuICAgICAgY2FtLnNldFpvb20oUGhhc2VyLk1hdGguTGluZWFyKGNhbS56b29tLCB0YXJnZXRab29tLCBNYXRoLm1pbigxLCBkdCAqIDYpKSk7XG4gICAgICBjb25zdCB0YXJnZXRTY3JvbGxYID0gdGhpcy5zaW0udnhQb3MgLSB3aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IHRhcmdldFNjcm9sbFkgPSB0aGlzLnNpbS52eVBvcyAtIGhlaWdodCAqIDAuNSArIDMyIC8gY2FtLnpvb207XG4gICAgICBjYW0uc2Nyb2xsWCA9IFBoYXNlci5NYXRoLkxpbmVhcihjYW0uc2Nyb2xsWCwgdGFyZ2V0U2Nyb2xsWCwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgICBjYW0uc2Nyb2xsWSA9IFBoYXNlci5NYXRoLkxpbmVhcihjYW0uc2Nyb2xsWSwgdGFyZ2V0U2Nyb2xsWSwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcmdldFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChvdmVydmlld1pvb20gKiB0aGlzLnVzZXJab29tLCAwLjI4LCAyLjQpO1xuICAgICAgY2FtLnNldFpvb20oUGhhc2VyLk1hdGguTGluZWFyKGNhbS56b29tLCB0YXJnZXRab29tLCBNYXRoLm1pbigxLCBkdCAqIDYpKSk7XG4gICAgICAvLyBDZW50ZXIgc29sYXIgc3lzdGVtIGNsZWFubHkgaW4gdGhlIG9wZW4gYmFuZCBiZXR3ZWVuIHRvcCBIVUQgKH45NnB4KSBhbmQgYm90dG9tIGRlY2sgKH4xNzVweClcbiAgICAgIGNvbnN0IGNlbnRlck9mZnNldFkgPSAod2lkdGggPCA2NDAgPyAyNiA6IDM2KSAvIE1hdGgubWF4KDAuMywgY2FtLnpvb20pO1xuICAgICAgY29uc3QgdGFyZ2V0U2Nyb2xsWCA9IC13aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IHRhcmdldFNjcm9sbFkgPSAtaGVpZ2h0ICogMC41ICsgY2VudGVyT2Zmc2V0WTtcbiAgICAgIGNhbS5zY3JvbGxYID0gUGhhc2VyLk1hdGguTGluZWFyKGNhbS5zY3JvbGxYLCB0YXJnZXRTY3JvbGxYLCBNYXRoLm1pbigxLCBkdCAqIDYpKTtcbiAgICAgIGNhbS5zY3JvbGxZID0gUGhhc2VyLk1hdGguTGluZWFyKGNhbS5zY3JvbGxZLCB0YXJnZXRTY3JvbGxZLCBNYXRoLm1pbigxLCBkdCAqIDYpKTtcbiAgICB9XG5cbiAgICAvLyBLZWVwIGZ1bGwtYmxlZWQgYmFja2dyb3VuZCBmaWxsaW5nIDEwMCUgb2Ygdmlld3BvcnQgcmVnYXJkbGVzcyBvZiBjYW1lcmEgem9vbVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KTtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBoZWlnaHQgLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShiYXNlU2NhbGUgLyBNYXRoLm1heCgwLjI1LCBjYW0uem9vbSkpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFBsYW5ldENvbmZpZywgUGxhbmV0SWQsIExlZ1RhcmdldCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExBVU5DSF9ZRUFSID0gMTk3Ny42MzsgLy8gQXVnIDIwLCAxOTc3XG5leHBvcnQgY29uc3QgSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyA9IDQ1ODtcbmV4cG9ydCBjb25zdCBNVV9TVU4gPSA1MjAwMDA7IC8vIFR1bmVkIGhlbGlvY2VudHJpYyBncmF2aXR5IGNvbnN0YW50IGluIGRpc3BsYXktd29ybGQgdW5pdHNeMyAvIHlyXjJcblxuZXhwb3J0IGNvbnN0IEJBU0VfQlVTX1dBVFRTID0gMTEwO1xuZXhwb3J0IGNvbnN0IFNVQlNZU1RFTV9XQVRUUyA9IHtcbiAgY2FtZXJhczogMTIwLFxuICBzY2llbmNlOiAxMDAsXG4gIHRyYW5zbWl0dGVyOiAxNDAsXG4gIGhlYXRlcjogOTAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgUExBTkVUUzogUGxhbmV0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2VhcnRoJyxcbiAgICBuYW1lOiAnRWFydGgnLFxuICAgIGF1OiAxLjAsXG4gICAgd29ybGRSYWRpdXM6IDcyLFxuICAgIHBlcmlvZFllYXJzOiAxLjAsXG4gICAgZmx5YnlZZWFyOiBMQVVOQ0hfWUVBUixcbiAgICBmbHlieUFuZ2xlUmFkOiAoMTM1ICogTWF0aC5QSSkgLyAxODAsXG4gICAgc29pUmFkaXVzOiAyMixcbiAgICBzcHJpdGVLZXk6ICdlYXJ0aCcsXG4gICAgZGlzcGxheVNpemU6IDI4LFxuICAgIGNvbG9ySGV4OiAweDVlYzJjNixcbiAgICBhY2NlbnRDc3M6ICcjNWVjMmM2JyxcbiAgICBncmF2aXR5Qm9vc3RLbVM6IDAsXG4gICAgZGlzY292ZXJpZXM6IFsnVGl0YW4gSUlJRS1DZW50YXVyIExhdW5jaCBJbmplY3Rpb24nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnanVwaXRlcicsXG4gICAgbmFtZTogJ0p1cGl0ZXInLFxuICAgIGF1OiA1LjIsXG4gICAgd29ybGRSYWRpdXM6IDE1MixcbiAgICBwZXJpb2RZZWFyczogMTEuODYsXG4gICAgZmx5YnlZZWFyOiAxOTc5LjUyLCAvLyBKdWwgMTk3OVxuICAgIGZseWJ5QW5nbGVSYWQ6ICg0MCAqIE1hdGguUEkpIC8gMTgwLFxuICAgIHNvaVJhZGl1czogNDIsXG4gICAgc3ByaXRlS2V5OiAnanVwaXRlcicsXG4gICAgZGlzcGxheVNpemU6IDU0LFxuICAgIGNvbG9ySGV4OiAweGY0Yjk0MixcbiAgICBhY2NlbnRDc3M6ICcjZjRiOTQyJyxcbiAgICBncmF2aXR5Qm9vc3RLbVM6IDEwLjIsXG4gICAgZGlzY292ZXJpZXM6IFtcbiAgICAgICdHcmVhdCBSZWQgU3BvdCBTdG9ybSBNb3NhaWMnLFxuICAgICAgJ0FjdGl2ZSBWb2xjYW5vZXMgb24gSW8nLFxuICAgICAgJ0V1cm9wYSBDcmFja2VkIEljZSBDcnVzdCcsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2F0dXJuJyxcbiAgICBuYW1lOiAnU2F0dXJuJyxcbiAgICBhdTogOS41NCxcbiAgICB3b3JsZFJhZGl1czogMjMyLFxuICAgIHBlcmlvZFllYXJzOiAyOS40NixcbiAgICBmbHlieVllYXI6IDE5ODEuNjUsIC8vIEF1ZyAxOTgxXG4gICAgZmx5YnlBbmdsZVJhZDogKC0yMiAqIE1hdGguUEkpIC8gMTgwLFxuICAgIHNvaVJhZGl1czogNDIsXG4gICAgc3ByaXRlS2V5OiAnc2F0dXJuJyxcbiAgICBkaXNwbGF5U2l6ZTogNjYsXG4gICAgY29sb3JIZXg6IDB4ZjRkNThkLFxuICAgIGFjY2VudENzczogJyNmNGQ1OGQnLFxuICAgIGdyYXZpdHlCb29zdEttUzogOS40LFxuICAgIGRpc2NvdmVyaWVzOiBbXG4gICAgICAnQnJhaWRlZCBGLVJpbmcgJiBEYXJrIFNwb2tlcycsXG4gICAgICAnRW5jZWxhZHVzIFNtb290aCBJY2UgUGxhaW5zJyxcbiAgICAgICdUaXRhbiBEZW5zZSBOaXRyb2dlbiBIYXplJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1cmFudXMnLFxuICAgIG5hbWU6ICdVcmFudXMnLFxuICAgIGF1OiAxOS4xOSxcbiAgICB3b3JsZFJhZGl1czogMzE4LFxuICAgIHBlcmlvZFllYXJzOiA4NC4wMSxcbiAgICBmbHlieVllYXI6IDE5ODYuMDYsIC8vIEphbiAxOTg2XG4gICAgZmx5YnlBbmdsZVJhZDogKC05MiAqIE1hdGguUEkpIC8gMTgwLFxuICAgIHNvaVJhZGl1czogNDAsXG4gICAgc3ByaXRlS2V5OiAndXJhbnVzJyxcbiAgICBkaXNwbGF5U2l6ZTogNDQsXG4gICAgY29sb3JIZXg6IDB4N2JkZmYyLFxuICAgIGFjY2VudENzczogJyM3YmRmZjInLFxuICAgIGdyYXZpdHlCb29zdEttUzogNi44LFxuICAgIGRpc2NvdmVyaWVzOiBbXG4gICAgICAnMTAgTmV3IE1vb25zICYgRmFpbnQgUmluZ3MnLFxuICAgICAgJzU5XHUwMEIwIFRpbHRlZCBNYWduZXRpYyBGaWVsZCcsXG4gICAgICAnTWlyYW5kYSBHaWFudCBJY2UgQ2xpZmZzJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICduZXB0dW5lJyxcbiAgICBuYW1lOiAnTmVwdHVuZScsXG4gICAgYXU6IDMwLjA3LFxuICAgIHdvcmxkUmFkaXVzOiA0MDQsXG4gICAgcGVyaW9kWWVhcnM6IDE2NC43OSxcbiAgICBmbHlieVllYXI6IDE5ODkuNjUsIC8vIEF1ZyAxOTg5XG4gICAgZmx5YnlBbmdsZVJhZDogKC0xNTIgKiBNYXRoLlBJKSAvIDE4MCxcbiAgICBzb2lSYWRpdXM6IDQyLFxuICAgIHNwcml0ZUtleTogJ25lcHR1bmUnLFxuICAgIGRpc3BsYXlTaXplOiA0NCxcbiAgICBjb2xvckhleDogMHg1YzgwZmYsXG4gICAgYWNjZW50Q3NzOiAnIzdmYTFmZicsXG4gICAgZ3Jhdml0eUJvb3N0S21TOiA1LjUsXG4gICAgZGlzY292ZXJpZXM6IFtcbiAgICAgICdHcmVhdCBEYXJrIFNwb3QgU3VwZXJzb25pYyBXaW5kcycsXG4gICAgICAnVHJpdG9uIE5pdHJvZ2VuIEljZSBHZXlzZXJzJyxcbiAgICAgICdGYWludCBBZGFtcyBSaW5nIEFyY3MnLFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUExBTkVUX0JZX0lEOiBSZWNvcmQ8UGxhbmV0SWQsIFBsYW5ldENvbmZpZz4gPSB7XG4gIGVhcnRoOiBQTEFORVRTWzBdLFxuICBqdXBpdGVyOiBQTEFORVRTWzFdLFxuICBzYXR1cm46IFBMQU5FVFNbMl0sXG4gIHVyYW51czogUExBTkVUU1szXSxcbiAgbmVwdHVuZTogUExBTkVUU1s0XSxcbn07XG5cbmV4cG9ydCBjb25zdCBHUkFORF9UT1VSX1NFUVVFTkNFOiBMZWdUYXJnZXRbXSA9IFtcbiAgJ2p1cGl0ZXInLFxuICAnc2F0dXJuJyxcbiAgJ3VyYW51cycsXG4gICduZXB0dW5lJyxcbiAgJ2ludGVyc3RlbGxhcicsXG5dO1xuXG4vKiogQ291bnRlci1jbG9ja3dpc2Ugb3JiaXRhbCBhbmdsZSBvZiBhIHBsYW5ldCBhdCBhIGdpdmVuIG1pc3Npb24geWVhciAoc2NyZWVuLXNwYWNlOiAteSBpcyB1cCkuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGxhbmV0QW5nbGUocGxhbmV0OiBQbGFuZXRDb25maWcsIHllYXI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IG9tZWdhID0gLSgyICogTWF0aC5QSSkgLyBwbGFuZXQucGVyaW9kWWVhcnM7XG4gIHJldHVybiBwbGFuZXQuZmx5YnlBbmdsZVJhZCArIG9tZWdhICogKHllYXIgLSBwbGFuZXQuZmx5YnlZZWFyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBsYW5ldFBvc2l0aW9uKHBsYW5ldDogUGxhbmV0Q29uZmlnLCB5ZWFyOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICBjb25zdCBhbmdsZSA9IGdldFBsYW5ldEFuZ2xlKHBsYW5ldCwgeWVhcik7XG4gIHJldHVybiB7XG4gICAgeDogTWF0aC5jb3MoYW5nbGUpICogcGxhbmV0LndvcmxkUmFkaXVzLFxuICAgIHk6IE1hdGguc2luKGFuZ2xlKSAqIHBsYW5ldC53b3JsZFJhZGl1cyxcbiAgfTtcbn1cblxuLyoqIFBpZWNld2lzZS1saW5lYXIgc21vb3RoIG1hcHBpbmcgZnJvbSBkaXNwbGF5IHdvcmxkIHJhZGl1cyB0byBBc3Ryb25vbWljYWwgVW5pdHMgKEFVKS4gKi9cbmNvbnN0IFJBRElVU19LTk9UUzogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIFswLCAwXSxcbiAgWzcyLCAxLjBdLFxuICBbMTUyLCA1LjJdLFxuICBbMjMyLCA5LjU0XSxcbiAgWzMxOCwgMTkuMTldLFxuICBbNDA0LCAzMC4wN10sXG4gIFs0NTgsIDM2LjBdLFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHdvcmxkUmFkaXVzVG9BVShyOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAociA8PSAwKSByZXR1cm4gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBSQURJVVNfS05PVFMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgY29uc3QgW3IwLCBhMF0gPSBSQURJVVNfS05PVFNbaV07XG4gICAgY29uc3QgW3IxLCBhMV0gPSBSQURJVVNfS05PVFNbaSArIDFdO1xuICAgIGlmIChyIDw9IHIxKSB7XG4gICAgICBjb25zdCB0ID0gKHIgLSByMCkgLyAocjEgLSByMCk7XG4gICAgICByZXR1cm4gYTAgKyB0ICogKGExIC0gYTApO1xuICAgIH1cbiAgfVxuICBjb25zdCBbckxhc3QsIGFMYXN0XSA9IFJBRElVU19LTk9UU1tSQURJVVNfS05PVFMubGVuZ3RoIC0gMV07XG4gIHJldHVybiBhTGFzdCArIChyIC0gckxhc3QpICogMC4xMjtcbn1cblxuLyoqIFJlYWwgYXN0cm9ub21pY2FsIG9uZS13YXkgbGlnaHQtdGltZSBkZWxheSBpbiBtaW51dGVzICgxIEFVIFx1MjI0OCA4LjMxNyBsaWdodC1taW51dGVzKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGlnaHREZWxheU1pbnV0ZXMoXG4gIHZ4OiBudW1iZXIsXG4gIHZ5OiBudW1iZXIsXG4gIGVhcnRoWDogbnVtYmVyLFxuICBlYXJ0aFk6IG51bWJlcixcbik6IG51bWJlciB7XG4gIGNvbnN0IHJWID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICBjb25zdCBhdVYgPSB3b3JsZFJhZGl1c1RvQVUoclYpO1xuICBjb25zdCBhbmdWID0gTWF0aC5hdGFuMih2eSwgdngpO1xuICBjb25zdCBhbmdFID0gTWF0aC5hdGFuMihlYXJ0aFksIGVhcnRoWCk7XG4gIC8vIExhdyBvZiBjb3NpbmVzIGluIHRydWUgQVUgc3BhY2UgYmV0d2VlbiBFYXJ0aCAoMSBBVSkgYW5kIFZveWFnZXIgKGF1VilcbiAgY29uc3QgZGlzdEFVID0gTWF0aC5zcXJ0KFxuICAgIE1hdGgubWF4KDAuMDEsIDEgKyBhdVYgKiBhdVYgLSAyICogYXVWICogTWF0aC5jb3MoYW5nViAtIGFuZ0UpKSxcbiAgKTtcbiAgcmV0dXJuIGRpc3RBVSAqIDguMzE3O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0TGlnaHREZWxheShtaW51dGVzOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAobWludXRlcyA8IDYwKSB7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3IobWludXRlcyk7XG4gICAgY29uc3QgcyA9IE1hdGgucm91bmQoKG1pbnV0ZXMgLSBtKSAqIDYwKTtcbiAgICByZXR1cm4gYCR7bX1tICR7U3RyaW5nKHMpLnBhZFN0YXJ0KDIsICcwJyl9c2A7XG4gIH1cbiAgY29uc3QgaCA9IE1hdGguZmxvb3IobWludXRlcyAvIDYwKTtcbiAgY29uc3QgbSA9IE1hdGgucm91bmQobWludXRlcyAtIGggKiA2MCk7XG4gIHJldHVybiBgJHtofWggJHtTdHJpbmcobSkucGFkU3RhcnQoMiwgJzAnKX1tYDtcbn1cblxuY29uc3QgTU9OVEhfTkFNRVMgPSBbJ0pBTicsICdGRUInLCAnTUFSJywgJ0FQUicsICdNQVknLCAnSlVOJywgJ0pVTCcsICdBVUcnLCAnU0VQJywgJ09DVCcsICdOT1YnLCAnREVDJ107XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRNaXNzaW9uRGF0ZSh5ZWFyRmxvYXQ6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHkgPSBNYXRoLmZsb29yKHllYXJGbG9hdCk7XG4gIGNvbnN0IG1JZHggPSBNYXRoLm1pbigxMSwgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcigoeWVhckZsb2F0IC0geSkgKiAxMikpKTtcbiAgcmV0dXJuIGAke01PTlRIX05BTUVTW21JZHhdfSAke3l9YDtcbn1cblxuLyoqIFJlYWxpc3RpYyBWb3lhZ2VyIDIgUlRHIGVsZWN0cmljYWwgb3V0cHV0IChzdGFydHMgfjQ3MCBXIGluIDE5NzcsIGRlY2F5cyB+OS41IFcveXIgaW4gZ2FtZSBwYWNpbmcgc28gcG93ZXIgYnVkZ2V0aW5nIGJlY29tZXMgZW5nYWdpbmcgYnkgU2F0dXJuL1VyYW51cy9OZXB0dW5lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUnRnV2F0dHMobWlzc2lvblllYXI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGVsYXBzZWQgPSBNYXRoLm1heCgwLCBtaXNzaW9uWWVhciAtIExBVU5DSF9ZRUFSKTtcbiAgcmV0dXJuIE1hdGgubWF4KDMxMCwgTWF0aC5yb3VuZCg0NzAgLSBlbGFwc2VkICogMTAuNSkpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE1pc3Npb25BdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3ZveWFnZXIxOTc3X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9ncmFuZF90b3VyX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZE91dCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlDbGljayhwaXRjaCA9IDY2MCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGEuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHBpdGNoLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShwaXRjaCAqIDEuMzUsIG5vdyArIDAuMDQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNTUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDYpO1xuICB9XG5cbiAgcGxheVN3aXRjaChvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGEuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShvbiA/IDM4MCA6IDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUob24gPyA2ODAgOiAyNjAsIG5vdyArIDAuMDY1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNzUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgcGxheUJ1cm4oKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgLy8gRmlsdGVyZWQgbm9pc2UgYnVyc3QgZm9yIHJvY2tldCB0aHJ1c3RlclxuICAgIGNvbnN0IGJ1ZlNpemUgPSBNYXRoLmZsb29yKGEuY3R4LnNhbXBsZVJhdGUgKiAwLjQ1KTtcbiAgICBjb25zdCBidWYgPSBhLmN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmU2l6ZSwgYS5jdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZlNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5wb3coMSAtIGkgLyBidWZTaXplLCAwLjcpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGEuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGEuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTYwLCBub3cgKyAwLjQ1KTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNDtcblxuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNDUpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIHBsYXlTbGluZ3Nob3QoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA1MjMuMjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpZHggKiAwLjA3O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0MCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDEuMTIsIHQwICsgMC4zNSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0MCArIDAuMDQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQwICsgMC40Mik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVRhcGVDYXB0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIFs4ODAsIDExNzQuNjZdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0MCArIDAuMDcpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjA4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlSYWRpb1BpbmcocmVjZWl2ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHNlcSA9IHJlY2VpdmVkID8gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV0gOiBbMTA0Ni41LCA3ODMuOTldO1xuICAgIHNlcS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0MCA9IG5vdyArIGkgKiAwLjA4O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0MCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMywgdDApO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQwICsgMC4yMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuMjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTc1LCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjEpO1xuICB9XG5cbiAgcGxheVZpY3RvcnlGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNDkzLjg4LCA1MjMuMjUsIDY1OS4yNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQwID0gbm93ICsgaSAqIDAuMTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0MCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdDAgKyAwLjA2KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0MCArIDAuOSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuOTUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRWR1Y2F0aW9uYWxDYXJkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSU5UUk9fVFVUT1JJQUxfU1RFUFM6IEVkdWNhdGlvbmFsQ2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICd0dXRfMScsXG4gICAgdGFnOiAnU1RFUCAxIE9GIDMgXHUwMEI3IE1JU1NJT04gQlJJRUZJTkcnLFxuICAgIHRpdGxlOiAnVGhlIE9uY2UtaW4tMTc2LVllYXJzIEFsaWdubWVudCcsXG4gICAgYm9keTogJ0l0IGlzIEF1Z3VzdCAxOTc3LiBGb3IgdGhlIGZpcnN0IHRpbWUgc2luY2UgVGhvbWFzIEplZmZlcnNvbiB3YXMgcHJlc2lkZW50LCBKdXBpdGVyLCBTYXR1cm4sIFVyYW51cywgYW5kIE5lcHR1bmUgYXJlIGxpbmVkIHVwIG9uIHRoZSBzYW1lIHNpZGUgb2YgdGhlIFN1bi4gQXMgVm95YWdlciAyIE1pc3Npb24gRGlyZWN0b3IsIHlvdSB3aWxsIGNoYWluIGFsbCBmb3VyIHBsYW5ldHMgaW50byBvbmUgaGlzdG9yaWMgMTIteWVhciBHcmFuZCBUb3VyIScsXG4gICAgZ2xvc3NhcnlUZXJtOiAnQVNUUk9OT01JQ0FMIFVOSVQgKEFVKScsXG4gICAgZ2xvc3NhcnlUZXh0OiAnMSBBVSBpcyB0aGUgYXZlcmFnZSBkaXN0YW5jZSBmcm9tIEVhcnRoIHRvIHRoZSBTdW4gKGFib3V0IDE1MCBtaWxsaW9uIGttKS4gTmVwdHVuZSBvcmJpdHMgMzAgdGltZXMgZmFydGhlciBhd2F5IGF0IDMwLjEgQVUhJyxcbiAgICByZWFsV29ybGRUZXh0OiAnV2l0aG91dCB0aGlzIHJhcmUgMTc2LXllYXIgYWxpZ25tZW50LCByZWFjaGluZyBOZXB0dW5lIHdpdGggMTk3MHMgcm9ja2V0cyB3b3VsZCBoYXZlIHRha2VuIG92ZXIgMzAgeWVhcnMgb2YgZmxpZ2h0IHRpbWUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzInLFxuICAgIHRhZzogJ1NURVAgMiBPRiAzIFx1MDBCNyBUUkFKRUNUT1JZICYgU0xJTkdTSE9UUycsXG4gICAgdGl0bGU6ICdQbG90IFlvdXIgTGF1bmNoICYgR3Jhdml0eSBBc3Npc3RzJyxcbiAgICBib2R5OiAnVXNlIHRoZSBBbmdsZSBhbmQgVGhydXN0IHNsaWRlcnMgKG9yIHRhcCBcIkpQTCBBaW1cIiBmb3IgTkFTQVxcJ3MgY29tcHV0ZWQgc29sdXRpb24pIHVudGlsIHRoZSBkb3R0ZWQgZ29sZCBwYXRoIGxvY2tzIG9udG8gSnVwaXRlclxcJ3MgZ2xvd2luZyBHcmF2aXR5IEFzc2lzdCByaW5nLiBUaGVuIHByZXNzIFwiTGF1bmNoIFZveWFnZXJcIiBhbmQgdXNlIHRoZSAxeFx1MjAxMzEwMHggdGltZS13YXJwIGJ1dHRvbnMgdG8gZmFzdC1mb3J3YXJkIGFjcm9zcyB0aGUgeWVhcnMhJyxcbiAgICBnbG9zc2FyeVRlcm06ICdTUEhFUkUgT0YgSU5GTFVFTkNFIChTT0kpJyxcbiAgICBnbG9zc2FyeVRleHQ6ICdUaGUgaW52aXNpYmxlIGdyYXZpdHkgem9uZSBhcm91bmQgYSBwbGFuZXQgd2hlcmUgaXRzIHB1bGwgYmVjb21lcyBzdHJvbmcgZW5vdWdoIHRvIGJlbmQgYW5kIHNsaW5nc2hvdCBhIHBhc3Npbmcgc3BhY2VjcmFmdC4nLFxuICAgIHJlYWxXb3JsZFRleHQ6ICdWb3lhZ2VyIDIgbGF1bmNoZWQgb24gQXVndXN0IDIwLCAxOTc3IGZyb20gQ2FwZSBDYW5hdmVyYWwgYWJvYXJkIGEgVGl0YW4gSUlJRS1DZW50YXVyIHJvY2tldC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfMycsXG4gICAgdGFnOiAnU1RFUCAzIE9GIDMgXHUwMEI3IFBPV0VSICYgREVFUCBTUEFDRSBSQURJTycsXG4gICAgdGl0bGU6ICdNYW5hZ2UgUlRHIFBvd2VyICYgOC1UcmFjayBUYXBlIERhdGEnLFxuICAgIGJvZHk6ICdLZWVwIENhbWVyYXMgYW5kIFNjaWVuY2UgT04gZHVyaW5nIHBsYW5ldCBmbHlieXMgdG8gZmlsbCB5b3VyIDgtdHJhY2sgdGFwZSByZWNvcmRlci4gQWZ0ZXJ3YXJkLCB0dXJuIENhbWVyYXMgT0ZGIGFuZCBSYWRpbyBUeCBPTiB0byBzdGF5IGluc2lkZSB5b3VyIHNocmlua2luZyBSVEcgd2F0dGFnZSBidWRnZXRcdTIwMTR0aGVuIGNsaWNrIFwiUGxheWJhY2sgdG8gRWFydGggKERTTilcIiB0byBiZWFtIGRpc2NvdmVyaWVzIGhvbWUgYWNyb3NzIGhvdXJzIG9mIGxpZ2h0LXRpbWUgZGVsYXkhJyxcbiAgICBnbG9zc2FyeVRlcm06ICdERUVQIFNQQUNFIE5FVFdPUksgKERTTiknLFxuICAgIGdsb3NzYXJ5VGV4dDogJ0dpYW50IDcwLW1ldGVyIGRpc2ggYW50ZW5uYXMgaW4gQ2FsaWZvcm5pYSwgU3BhaW4sIGFuZCBBdXN0cmFsaWEgdGhhdCBsaXN0ZW4gZm9yIGZhaW50IHJhZGlvIHdoaXNwZXJzIGZyb20gc3BhY2VjcmFmdCBiaWxsaW9ucyBvZiBraWxvbWV0ZXJzIGF3YXkuJyxcbiAgICByZWFsV29ybGRUZXh0OiAnRXZlbiB0b2RheSwgTkFTQVxcJ3MgRGVlcCBTcGFjZSBOZXR3b3JrIHN0aWxsIGNvbW11bmljYXRlcyB3aXRoIFZveWFnZXIgMiBtb3JlIHRoYW4gMjAgYmlsbGlvbiBrbSBmcm9tIEVhcnRoIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9XSVpBUkRTOiBSZWNvcmQ8c3RyaW5nLCBFZHVjYXRpb25hbENhcmQ+ID0ge1xuICBncmF2aXR5X2Fzc2lzdDoge1xuICAgIGlkOiAnZ3Jhdml0eV9hc3Npc3QnLFxuICAgIHRhZzogJ05FVyBDT05DRVBUIFx1MDBCNyBPUkJJVEFMIE1FQ0hBTklDUycsXG4gICAgdGl0bGU6ICdHcmF2aXR5IEFzc2lzdDogVGhlIENvc21pYyBTbGluZ3Nob3QhJyxcbiAgICBib2R5OiAnVm95YWdlciAyIGlzIGVudGVyaW5nIEp1cGl0ZXJcXCdzIFNwaGVyZSBvZiBJbmZsdWVuY2UhIEJ5IHN3aW5naW5nIGJlaGluZCBhIG1vdmluZyBwbGFuZXQsIFZveWFnZXIgYm9ycm93cyBhIHRpbnkgZnJhY3Rpb24gb2YgdGhlIHBsYW5ldFxcJ3Mgb3JiaXRhbCBtb21lbnR1bVx1MjAxNGdhaW5pbmcgYSBodWdlIHNwZWVkIGJvb3N0IGFuZCBiZW5kaW5nIHRvd2FyZCBTYXR1cm4gd2l0aG91dCBidXJuaW5nIGV4dHJhIHJvY2tldCBmdWVsLicsXG4gICAgZ2xvc3NhcnlUZXJtOiAnR1JBVklUWSBBU1NJU1QgKFNMSU5HU0hPVCknLFxuICAgIGdsb3NzYXJ5VGV4dDogJ1VzaW5nIGEgcGxhbmV0XFwncyBncmF2aXR5IGFuZCBtb3Rpb24gYXJvdW5kIHRoZSBTdW4gdG8gc3BlZWQgdXAgYW5kIHJlZGlyZWN0IGEgc3BhY2VjcmFmdFx1MjAxNGxpa2UgYSBza2F0ZWJvYXJkZXIgZ3JhYmJpbmcgb250byBhIG1vdmluZyBidXMgYW5kIGxldHRpbmcgZ28uJyxcbiAgICByZWFsV29ybGRUZXh0OiAnSnVwaXRlclxcJ3MgZ3Jhdml0eSBib29zdCBhY2NlbGVyYXRlZCBWb3lhZ2VyIDIgYnkgcm91Z2hseSAxMCBrbS9zLCBjdXR0aW5nIGRlY2FkZXMgb2ZmIHRoZSB0cmlwIHRvIFNhdHVybiwgVXJhbnVzLCBhbmQgTmVwdHVuZS4nLFxuICB9LFxuICB0YXBlX2FuZF9kZWxheToge1xuICAgIGlkOiAndGFwZV9hbmRfZGVsYXknLFxuICAgIHRhZzogJ05FVyBDT05DRVBUIFx1MDBCNyBURUxFTUVUUlkgJiBMSUdIVCBTUEVFRCcsXG4gICAgdGl0bGU6ICc4LVRyYWNrIFRhcGUgUmVjb3JkZXIgJiBMaWdodC1UaW1lIERlbGF5JyxcbiAgICBib2R5OiAnWW91ciBjYW1lcmFzIGFuZCBpbnN0cnVtZW50cyBqdXN0IHJlY29yZGVkIHByaWNlbGVzcyBwbGFuZXRhcnkgc2NpZW5jZSBvbnRvIFZveWFnZXJcXCdzIG9uYm9hcmQgOC10cmFjayBkaWdpdGFsIHRhcGUhIFN3aXRjaCBSYWRpbyBUeCBPTiAoYW5kIHR1cm4gQ2FtZXJhcyBPRkYgaWYgd2F0dGFnZSBpcyB0aWdodCkgdGhlbiBwcmVzcyBcIlBsYXliYWNrIHRvIEVhcnRoIChEU04pXCIgdG8gdHJhbnNtaXQgdGhlIGRhdGEgaG9tZS4nLFxuICAgIGdsb3NzYXJ5VGVybTogJ0xJR0hULVRJTUUgREVMQVknLFxuICAgIGdsb3NzYXJ5VGV4dDogJ1JhZGlvIHdhdmVzIHRyYXZlbCBhdCB0aGUgc3BlZWQgb2YgbGlnaHQgKDMwMCwwMDAga20vcyksIHlldCBzcGFjZSBpcyBzbyB2YXN0IHRoYXQgYSBtZXNzYWdlIHRha2VzIDQzIG1pbnV0ZXMgZnJvbSBKdXBpdGVyIGFuZCBvdmVyIDQgaG91cnMgZnJvbSBOZXB0dW5lIScsXG4gICAgcmVhbFdvcmxkVGV4dDogJ1ZveWFnZXIgMiBjYXJyaWVzIGFuIDgtdHJhY2sgbWFnbmV0aWMgdGFwZSByZWNvcmRlciBob2xkaW5nIGFib3V0IDY0IG1lZ2FieXRlc1x1MjAxNHNtYWxsZXIgdGhhbiBhIHNpbmdsZSBtb2Rlcm4gc21hcnRwaG9uZSBwaG90byBhbGJ1bVx1MjAxNHJldXNlZCBhdCBldmVyeSBwbGFuZXQuJyxcbiAgfSxcbiAgcnRnX3Bvd2VyOiB7XG4gICAgaWQ6ICdydGdfcG93ZXInLFxuICAgIHRhZzogJ05FVyBDT05DRVBUIFx1MDBCNyBTUEFDRUNSQUZUIFBPV0VSJyxcbiAgICB0aXRsZTogJ0R3aW5kbGluZyBSVEcgTnVjbGVhciBQb3dlcicsXG4gICAgYm9keTogJ0ZhciBmcm9tIHRoZSBTdW4sIHN1bmxpZ2h0IGlzIHRvbyBkaW0gZm9yIHNvbGFyIHBhbmVscy4gVm95YWdlciBydW5zIG9uIFBsdXRvbml1bS0yMzggUlRHcyB0aGF0IHNsb3dseSBsb3NlIH40IHdhdHRzIGV2ZXJ5IHllYXIuIFlvdSBjYW4gbm8gbG9uZ2VyIHJ1biBldmVyeSBpbnN0cnVtZW50IGF0IG9uY2VcdTIwMTR0b2dnbGUgQ2FtZXJhcywgU2NpZW5jZSwgUmFkaW8gVHgsIGFuZCB0aGUgSGVhdGVyIHN0cmF0ZWdpY2FsbHkhJyxcbiAgICBnbG9zc2FyeVRlcm06ICdSVEcgKFJBRElPSVNPVE9QRSBUSEVSTU9FTEVDVFJJQyBHRU5FUkFUT1IpJyxcbiAgICBnbG9zc2FyeVRleHQ6ICdBIFwibnVjbGVhciBiYXR0ZXJ5XCIgdGhhdCB0dXJucyBuYXR1cmFsIGhlYXQgZnJvbSBkZWNheWluZyBwbHV0b25pdW0gaW50byBzdGVhZHkgZWxlY3RyaWNpdHlcdTIwMTRubyBtb3ZpbmcgcGFydHMsIHdvcmtpbmcgaW4gdG90YWwgZGFya25lc3MgZm9yIGRlY2FkZXMuJyxcbiAgICByZWFsV29ybGRUZXh0OiAnQmV5b25kIFNhdHVybiAoOS41IEFVKSwgdGVtcGVyYXR1cmVzIHBsdW5nZSBiZWxvdyAtMTgwXHUwMEIwQy4gUmVhbCBKUEwgZW5naW5lZXJzIGhhZCB0byB0dXJuIG9mZiBpbnN0cnVtZW50cyBhbmQgaGVhdGVycyBvbmUgYnkgb25lIHRvIGtlZXAgVm95YWdlciBhbGl2ZS4nLFxuICB9LFxuICBnb2xkZW5fcmVjb3JkOiB7XG4gICAgaWQ6ICdnb2xkZW5fcmVjb3JkJyxcbiAgICB0YWc6ICdNSUxFU1RPTkUgXHUwMEI3IElOVEVSU1RFTExBUiBBTUJBU1NBRE9SJyxcbiAgICB0aXRsZTogJ1RoZSBHb2xkZW4gUmVjb3JkIEVudGVycyBJbnRlcnN0ZWxsYXIgU3BhY2UnLFxuICAgIGJvZHk6ICdOZXB0dW5lXFwncyBmaW5hbCBncmF2aXR5IGFzc2lzdCBoYXMgZmx1bmcgVm95YWdlciAyIG9udG8gYSBwZXJtYW5lbnQgZXNjYXBlIHBhdGggb3V0IG9mIG91ciBTb2xhciBTeXN0ZW0hIEJvbHRlZCB0byBpdHMgc2lkZSBpcyBhIGdvbGQtcGxhdGVkIGNvcHBlciBwaG9ub2dyYXBoIGRpc2NcdTIwMTRodW1hbml0eVxcJ3MgdGltZSBjYXBzdWxlIGZvciBhbnkgZGlzdGFudCBjb3NtaWMgdHJhdmVsZXIuJyxcbiAgICBnbG9zc2FyeVRlcm06ICdJTlRFUlNURUxMQVIgU1BBQ0UnLFxuICAgIGdsb3NzYXJ5VGV4dDogJ1RoZSB2YXN0IHJlZ2lvbiBiZXR3ZWVuIHN0YXJzIGJleW9uZCB0aGUgU3VuXFwncyBwcm90ZWN0aXZlIG1hZ25ldGljIGJ1YmJsZSAodGhlIGhlbGlvc3BoZXJlKSwgd2hlcmUgc29sYXIgd2luZCBnaXZlcyB3YXkgdG8gZ2FsYWN0aWMgc3BhY2UuJyxcbiAgICByZWFsV29ybGRUZXh0OiAnQ2hhaXJlZCBieSBwbGFuZXRhcnkgc2NpZW50aXN0cyBpbiAxOTc3LCB0aGUgR29sZGVuIFJlY29yZCBob2xkcyBncmVldGluZ3MgaW4gNTUgbGFuZ3VhZ2VzLCB3aGFsZSBzb25ncywgQmFjaCwgQ2h1Y2sgQmVycnksIGFuZCBhIHB1bHNhciBtYXAgc2hvd2luZyBFYXJ0aFxcJ3MgbG9jYXRpb24uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBGSUVMRF9HVUlERV9DQVJEUzogRWR1Y2F0aW9uYWxDYXJkW10gPSBbXG4gIC4uLklOVFJPX1RVVE9SSUFMX1NURVBTLFxuICBDT05DRVBUX1dJWkFSRFMuZ3Jhdml0eV9hc3Npc3QsXG4gIENPTkNFUFRfV0laQVJEUy5ydGdfcG93ZXIsXG4gIENPTkNFUFRfV0laQVJEUy50YXBlX2FuZF9kZWxheSxcbiAgQ09OQ0VQVF9XSVpBUkRTLmdvbGRlbl9yZWNvcmQsXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBDT05DRVBUX1dJWkFSRFMsXG4gIEZJRUxEX0dVSURFX0NBUkRTLFxuICBJTlRST19UVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHtcbiAgZm9ybWF0TGlnaHREZWxheSxcbiAgZm9ybWF0TWlzc2lvbkRhdGUsXG4gIExBVU5DSF9ZRUFSLFxuICBQTEFORVRfQllfSUQsXG59IGZyb20gJy4uL2RhdGEvc29sYXJTeXN0ZW0nO1xuaW1wb3J0IHsgRWR1Y2F0aW9uYWxDYXJkLCBNaXNzaW9uU25hcHNob3QsIFN1YnN5c3RlbUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgTWlzc2lvbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBPcmJpdGFsU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IE9yYml0YWxTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBNaXNzaW9uQXVkaW87XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWNvbnRhaW5lcicpITtcblxuICAvLyBCdXR0b25zXG4gIHByaXZhdGUgYnRuTGF1bmNoTWlzc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoLW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DYW1Nb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYW0tbW9kZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5FeGVjdXRlQnVybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhlY3V0ZS1idXJuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQXV0b0FpbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXV0by1haW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UcmFuc21pdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHJhbnNtaXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBUZWxlbWV0cnkgdmFsdWVzXG4gIHByaXZhdGUgaHVkRGF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF0ZScpITtcbiAgcHJpdmF0ZSBodWRBdSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXUnKSE7XG4gIHByaXZhdGUgaHVkU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNwZWVkJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcblxuICAvLyBOYXYgY29udHJvbHNcbiAgcHJpdmF0ZSBuYXZDYXJkVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmF2LWNhcmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgbmF2TG9ja0JhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25hdi1sb2NrLWJhZGdlJykhO1xuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbmdsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyVGhydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci10aHJ1c3QnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbmdsZScpITtcbiAgcHJpdmF0ZSB2YWxUaHJ1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRocnVzdCcpITtcblxuICAvLyBSVEcgUG93ZXJcbiAgcHJpdmF0ZSBydGdTdGF0dXNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydGctc3RhdHVzLWJhZGdlJykhO1xuICBwcml2YXRlIHJ0Z01ldGVyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydGctbWV0ZXItZmlsbCcpITtcbiAgcHJpdmF0ZSBwb3dlclN3aXRjaGVzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBvd2VyLXN3aXRjaCcpKTtcblxuICAvLyBUYXBlICYgRFNOXG4gIHByaXZhdGUgdGFwZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcGUtYmFkZ2UnKSE7XG4gIHByaXZhdGUgdGFwZU1ldGVyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXBlLW1ldGVyLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkTGlnaHREZWxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGlnaHQtZGVsYXknKSE7XG4gIHByaXZhdGUgaHVkRHNuU3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRzbi1zdGF0ZScpITtcblxuICAvLyBTcGVlZCBidXR0b25zICYgbW9iaWxlIHRhYnNcbiAgcHJpdmF0ZSBzcGVlZEJ0bnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3BlZWQtYnRuJykpO1xuICBwcml2YXRlIG1vYmlsZVRhYkJ0bnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjZGVjay1tb2JpbGUtdGFicyBidXR0b24nKSk7XG4gIHByaXZhdGUgZGVja0NhcmRzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmRlY2stY2FyZCcpKTtcblxuICAvLyBNb2RhbCBzdGF0ZVxuICBwcml2YXRlIG1vZGFsVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRhZycpITtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIG1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhO1xuICBwcml2YXRlIG1vZGFsR2xvc3NhcnlUZXJtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWdsb3NzYXJ5LXRlcm0nKSE7XG4gIHByaXZhdGUgbW9kYWxHbG9zc2FyeVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ2xvc3NhcnktdGV4dCcpITtcbiAgcHJpdmF0ZSBtb2RhbFJlYWxXb3JsZFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbHdvcmxkLXRleHQnKSE7XG4gIHByaXZhdGUgbW9kYWxEb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWRvdHMnKSE7XG4gIHByaXZhdGUgYnRuTW9kYWxQcmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1wcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTW9kYWxOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gSW5saW5lIG9uYm9hcmRpbmcgYmFyIChuZXZlciBvdmVybGFwcyBib3R0b20gSFVEIGNvbnRyb2xzISlcbiAgcHJpdmF0ZSBvbmJvYXJkaW5nQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29uYm9hcmRpbmctYmFyJykhO1xuICBwcml2YXRlIG9iVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iLXRhZycpITtcbiAgcHJpdmF0ZSBvYlRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iLXRpdGxlJykhO1xuICBwcml2YXRlIG9iQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYi1ib2R5JykhO1xuICBwcml2YXRlIG9iR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2ItZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgb2JEb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iLWRvdHMnKSE7XG4gIHByaXZhdGUgYnRuT2JTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vYi1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuT2JOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vYi1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb2JJbmRleCA9IDA7XG5cbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbENhcmRzOiBFZHVjYXRpb25hbENhcmRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZU1vZGFsSW5kZXggPSAwO1xuICBwcml2YXRlIGludHJvU2hvd25PbmNlID0gZmFsc2U7XG4gIHByaXZhdGUgaHVkUmFmSWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogT3JiaXRhbFNpbXVsYXRpb24sIGF1ZGlvOiBNaXNzaW9uQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlZEhpZ2hTY29yZSgpO1xuICAgIHRoaXMuc3RhcnRIdWRMb29wKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBlbmFibGVTdGFydEJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkxhdW5jaE1pc3Npb24uZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmVkSGlnaFNjb3JlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KCd2b3lhZ2VyMTk3N19oaWdoX3Njb3JlJywgMCk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHNhdmVkKSAmJiBzYXZlZCA+IHRoaXMuc2ltLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLnNpbS5oaWdoU2NvcmUgPSBzYXZlZDtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGZhbGxiYWNrIGVycm9yXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0SGlnaFNjb3JlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKCd2b3lhZ2VyMTk3N19oaWdoX3Njb3JlJywgdGhpcy5zaW0uaGlnaFNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oc2tpcEludHJvID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNzQwKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0ucmVzZXQodHJ1ZSk7XG4gICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcblxuICAgIGlmICghc2tpcEludHJvICYmICF0aGlzLmludHJvU2hvd25PbmNlKSB7XG4gICAgICB0aGlzLmludHJvU2hvd25PbmNlID0gdHJ1ZTtcbiAgICAgIHRoaXMub3Blbk9uYm9hcmRpbmdCYXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vbmJvYXJkaW5nQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3Blbk9uYm9hcmRpbmdCYXIoKTogdm9pZCB7XG4gICAgdGhpcy5vYkluZGV4ID0gMDtcbiAgICB0aGlzLm9uYm9hcmRpbmdCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJPbmJvYXJkaW5nU3RlcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPbmJvYXJkaW5nU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkID0gSU5UUk9fVFVUT1JJQUxfU1RFUFNbdGhpcy5vYkluZGV4XTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLm9iVGFnLnRleHRDb250ZW50ID0gY2FyZC50YWc7XG4gICAgdGhpcy5vYlRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLm9iQm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLm9iR2xvc3NhcnkudGV4dENvbnRlbnQgPSBgJHtjYXJkLmdsb3NzYXJ5VGVybX06ICR7Y2FyZC5nbG9zc2FyeVRleHR9YDtcbiAgICB0aGlzLmJ0bk9iTmV4dC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLm9iSW5kZXggPT09IElOVFJPX1RVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgVG91ciEnIDogJ05leHQgXHUyMTkyJztcbiAgICB0aGlzLm9iRG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBJTlRST19UVVRPUklBTF9TVEVQUy5mb3JFYWNoKChfLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSBgc3RlcC1kb3Qke2lkeCA9PT0gdGhpcy5vYkluZGV4ID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIHRoaXMub2JEb3RzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5MYXVuY2hNaXNzaW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE1pc3Npb24oZmFsc2UpKTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNzQwKTtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDUyMCk7XG4gICAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNpbS5yZXNldCh0cnVlKTtcbiAgICAgIHRoaXMuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnXHUyMUJBIE1pc3Npb24gUmVzZXQgdG8gQXVndXN0IDE5NzcgTGF1bmNoIFdpbmRvdycsICdnb2xkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2FtTW9kZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5jYW1lcmFNb2RlID0gdGhpcy5zaW0uY2FtZXJhTW9kZSA9PT0gJ292ZXJ2aWV3JyA/ICdmb2xsb3cnIDogJ292ZXJ2aWV3JztcbiAgICAgIHRoaXMuYnRuQ2FtTW9kZS5pbm5lckhUTUwgPVxuICAgICAgICB0aGlzLnNpbS5jYW1lcmFNb2RlID09PSAnb3ZlcnZpZXcnXG4gICAgICAgICAgPyAnXHUyNUNFIDxzcGFuIGNsYXNzPVwiYnRuLXR4dFwiPk92ZXJ2aWV3PC9zcGFuPidcbiAgICAgICAgICA6ICdcdTI3MjYgPHNwYW4gY2xhc3M9XCJidG4tdHh0XCI+Rm9sbG93PC9zcGFuPic7XG4gICAgICB0aGlzLmJ0bkNhbU1vZGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uY2FtZXJhTW9kZSA9PT0gJ2ZvbGxvdycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5Nb2RhbFNlcXVlbmNlKEZJRUxEX0dVSURFX0NBUkRTKTtcbiAgICB9KTtcblxuICAgIC8vIFRyYWplY3Rvcnkgc2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyQW5nbGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zZXRBaW0ocGFyc2VGbG9hdCh0aGlzLnNsaWRlckFuZ2xlLnZhbHVlKSwgcGFyc2VGbG9hdCh0aGlzLnNsaWRlclRocnVzdC52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyVGhydXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2V0QWltKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSksIHBhcnNlRmxvYXQodGhpcy5zbGlkZXJUaHJ1c3QudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQXV0b0FpbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKDg4MCk7XG4gICAgICB0aGlzLnNpbS5hcHBseUpwbEF1dG9BaW0oKTtcbiAgICAgIHRoaXMuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgICBjb25zdCB0YXJnZXROYW1lID1cbiAgICAgICAgdGhpcy5zaW0udGFyZ2V0TGVnID09PSAnaW50ZXJzdGVsbGFyJ1xuICAgICAgICAgID8gJ0ludGVyc3RlbGxhciBFc2NhcGUnXG4gICAgICAgICAgOiBQTEFORVRfQllfSURbdGhpcy5zaW0udGFyZ2V0TGVnXS5uYW1lO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFx1RDgzQ1x1REZBRiBKUEwgU29sdXRpb24gQ29tcHV0ZWQgZm9yICR7dGFyZ2V0TmFtZX0hYCwgJ2dyZWVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkV4ZWN1dGVCdXJuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uZXhlY3V0ZUJ1cm4oKTtcbiAgICB9KTtcblxuICAgIC8vIFRpbWUgd2FycCBidXR0b25zXG4gICAgdGhpcy5zcGVlZEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNjAwKTtcbiAgICAgICAgY29uc3Qgc3BkID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5zcGVlZCB8fCAnMScpO1xuICAgICAgICB0aGlzLnNpbS5zZXRUaW1lV2FycChzcGQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBSVEcgUG93ZXIgc3dpdGNoZXNcbiAgICB0aGlzLnBvd2VyU3dpdGNoZXMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3Qgc3lzID0gYnRuLmRhdGFzZXQuc3lzIGFzIFN1YnN5c3RlbUlkO1xuICAgICAgICBjb25zdCBuZXh0T24gPSB0aGlzLnNpbS50b2dnbGVTdWJzeXN0ZW0oc3lzKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoKG5leHRPbik7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIERTTiBQbGF5YmFjayBidXR0b25cbiAgICB0aGlzLmJ0blRyYW5zbWl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlckRzblRyYW5zbWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIHRhYiBzd2l0Y2hlclxuICAgIHRoaXMubW9iaWxlVGFiQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNzAwKTtcbiAgICAgICAgY29uc3QgdGFyZ2V0SWQgPSBidG4uZGF0YXNldC50YWIhO1xuICAgICAgICB0aGlzLm1vYmlsZVRhYkJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgICAgICAgdGhpcy5kZWNrQ2FyZHMuZm9yRWFjaCgoYykgPT4gYy5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtYWN0aXZlJywgYy5pZCA9PT0gdGFyZ2V0SWQpKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kYWwgbmF2aWdhdGlvblxuICAgIHRoaXMuYnRuTW9kYWxQcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNTQwKTtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsSW5kZXggPiAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlTW9kYWxJbmRleC0tO1xuICAgICAgICB0aGlzLnJlbmRlck1vZGFsQ2FyZCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnRuTW9kYWxOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soNzIwKTtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsSW5kZXggPCB0aGlzLmFjdGl2ZU1vZGFsQ2FyZHMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmFjdGl2ZU1vZGFsSW5kZXgrKztcbiAgICAgICAgdGhpcy5yZW5kZXJNb2RhbENhcmQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmJ0bk1vZGFsTmV4dC5jbGljaygpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNpbS5zZXRUaW1lV2FycCh0aGlzLnNpbS50aW1lV2FycCA9PT0gMCA/IDUgOiAwKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRUaW1lV2FycCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRUaW1lV2FycCg1KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRUaW1lV2FycCgyMCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0VGltZVdhcnAoMTAwKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICd0JyB8fCBlLmtleSA9PT0gJ1QnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJEc25UcmFuc21pc3Npb24oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdjJyB8fCBlLmtleSA9PT0gJ0MnKSB7XG4gICAgICAgIHRoaXMuYnRuQ2FtTW9kZS5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5idG5NdXRlLmNsaWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKG1zZywgdG9uZSkgPT4gdGhpcy5zaG93VG9hc3QobXNnLCB0b25lKSk7XG4gICAgdGhpcy5zaW0ub24oJ2J1cm4nLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlCdXJuKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdzbGluZ3Nob3QnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTbGluZ3Nob3QoKTtcbiAgICAgIHRoaXMuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgICB0aGlzLnBlcnNpc3RIaWdoU2NvcmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbigndGFwZUNhcHR1cmUnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlUYXBlQ2FwdHVyZSgpKTtcbiAgICB0aGlzLnNpbS5vbigncmFkaW9TZW50JywgKCkgPT4gdGhpcy5hdWRpby5wbGF5UmFkaW9QaW5nKGZhbHNlKSk7XG4gICAgdGhpcy5zaW0ub24oJ3JhZGlvUmVjZWl2ZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSYWRpb1BpbmcodHJ1ZSk7XG4gICAgICB0aGlzLnBlcnNpc3RIaWdoU2NvcmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignYnJvd25vdXQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nKCkpO1xuICAgIHRoaXMuc2ltLm9uKCd3aXphcmQnLCAod2l6YXJkSWQpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX1dJWkFSRFNbd2l6YXJkSWRdO1xuICAgICAgaWYgKGNhcmQpIHRoaXMub3Blbk1vZGFsU2VxdWVuY2UoW2NhcmRdKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbigndmljdG9yeScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVZpY3RvcnlGYW5mYXJlKCk7XG4gICAgICB0aGlzLnBlcnNpc3RIaWdoU2NvcmUoKTtcbiAgICAgIHRoaXMuc2hvd1ZpY3RvcnlPdmVybGF5KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbFNlcXVlbmNlKGNhcmRzOiBFZHVjYXRpb25hbENhcmRbXSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxDYXJkcyA9IGNhcmRzO1xuICAgIHRoaXMuYWN0aXZlTW9kYWxJbmRleCA9IDA7XG4gICAgdGhpcy5zaW0ucGF1c2VkQnlNb2RhbCA9IHRydWU7XG4gICAgdGhpcy5vbmJvYXJkaW5nQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJNb2RhbENhcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWxDYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFjdGl2ZU1vZGFsQ2FyZHNbdGhpcy5hY3RpdmVNb2RhbEluZGV4XTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsVGFnLnRleHRDb250ZW50ID0gY2FyZC50YWc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLm1vZGFsR2xvc3NhcnlUZXJtLnRleHRDb250ZW50ID0gYFBMQUlOLUVOR0xJU0ggR0xPU1NBUlkgXHUwMEI3ICR7Y2FyZC5nbG9zc2FyeVRlcm19YDtcbiAgICB0aGlzLm1vZGFsR2xvc3NhcnlUZXh0LnRleHRDb250ZW50ID0gY2FyZC5nbG9zc2FyeVRleHQ7XG4gICAgdGhpcy5tb2RhbFJlYWxXb3JsZFRleHQudGV4dENvbnRlbnQgPSBjYXJkLnJlYWxXb3JsZFRleHQ7XG5cbiAgICB0aGlzLmJ0bk1vZGFsUHJldi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLmFjdGl2ZU1vZGFsSW5kZXggPT09IDApO1xuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuYWN0aXZlTW9kYWxJbmRleCA9PT0gdGhpcy5hY3RpdmVNb2RhbENhcmRzLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5idG5Nb2RhbE5leHQudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnR290IEl0IScgOiAnTmV4dCBcdTIxOTInO1xuXG4gICAgdGhpcy5tb2RhbERvdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kYWxDYXJkcy5sZW5ndGggPiAxKSB7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsQ2FyZHMuZm9yRWFjaCgoXywgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgZG90LmNsYXNzTmFtZSA9IGBzdGVwLWRvdCR7aWR4ID09PSB0aGlzLmFjdGl2ZU1vZGFsSW5kZXggPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgICB0aGlzLm1vZGFsRG90cy5hcHBlbmRDaGlsZChkb3QpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICB0aGlzLnNpbS5wYXVzZWRCeU1vZGFsID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCB5ZWFycyA9IE1hdGgubWF4KDAuMSwgc25hcC5taXNzaW9uWWVhciAtIExBVU5DSF9ZRUFSKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndi1zY29yZScpIS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9IFBUU2A7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Ytc3BlZWQnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBlYWtTcGVlZEttUy50b0ZpeGVkKDEpfSBrbS9zYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndi1hc3Npc3RzJykhLnRleHRDb250ZW50ID0gYCR7c25hcC52aXNpdGVkUGxhbmV0cy5sZW5ndGh9IC8gNGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3YteWVhcnMnKSEudGV4dENvbnRlbnQgPSBgJHt5ZWFycy50b0ZpeGVkKDEpfSB5cnNgO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZywgdG9uZTogJ2dvbGQnIHwgJ3RlYWwnIHwgJ2RhbmdlcicgfCAnZ3JlZW4nKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC5jbGFzc05hbWUgPSBgdG9hc3QgdG9hc3QtJHt0b25lfWA7XG4gICAgZWwudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hcHBlbmRDaGlsZChlbCk7XG4gICAgLy8gS2VlcCBtYXggMiBzaW11bHRhbmVvdXMgdG9hc3RzXG4gICAgd2hpbGUgKHRoaXMudG9hc3RDb250YWluZXIuY2hpbGRyZW4ubGVuZ3RoID4gMikge1xuICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5maXJzdENoaWxkPy5yZW1vdmUoKTtcbiAgICB9XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgZWwucmVtb3ZlKCk7XG4gICAgfSwgMzYwMCk7XG4gIH1cblxuICBwdWJsaWMgc3luY1NsaWRlcnNGcm9tU2ltKCk6IHZvaWQge1xuICAgIHRoaXMuc2xpZGVyQW5nbGUudmFsdWUgPSBTdHJpbmcodGhpcy5zaW0uYWltQW5nbGVEZWcpO1xuICAgIHRoaXMuc2xpZGVyVGhydXN0LnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLmFpbVRocnVzdFBjdCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0SHVkTG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucmVuZGVySHVkKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5odWRSYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLmh1ZFJhZklkID0gd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKHM6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkRGF0ZS50ZXh0Q29udGVudCA9IGZvcm1hdE1pc3Npb25EYXRlKHMubWlzc2lvblllYXIpO1xuICAgIHRoaXMuaHVkQXUudGV4dENvbnRlbnQgPSBgJHtzLmRpc3RhbmNlQVUudG9GaXhlZCgyKX0gQVVgO1xuICAgIHRoaXMuaHVkU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzLnNwZWVkS21TLnRvRml4ZWQoMSl9IGttL3NgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzLnNjb3JlfSBQVFNgO1xuXG4gICAgLy8gU3luYyBtdXRlIGJ1dHRvblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG5cbiAgICAvLyBNaXNzaW9uIHByb2dyZXNzaW9uIHBpbGxzXG4gICAgY29uc3QgbGVnczogQXJyYXk8W3N0cmluZywgYm9vbGVhbiwgYm9vbGVhbl0+ID0gW1xuICAgICAgWydwaWxsLWp1cGl0ZXInLCBzLnZpc2l0ZWRQbGFuZXRzLmluY2x1ZGVzKCdqdXBpdGVyJyksIHMudGFyZ2V0TGVnID09PSAnanVwaXRlciddLFxuICAgICAgWydwaWxsLXNhdHVybicsIHMudmlzaXRlZFBsYW5ldHMuaW5jbHVkZXMoJ3NhdHVybicpLCBzLnRhcmdldExlZyA9PT0gJ3NhdHVybiddLFxuICAgICAgWydwaWxsLXVyYW51cycsIHMudmlzaXRlZFBsYW5ldHMuaW5jbHVkZXMoJ3VyYW51cycpLCBzLnRhcmdldExlZyA9PT0gJ3VyYW51cyddLFxuICAgICAgWydwaWxsLW5lcHR1bmUnLCBzLnZpc2l0ZWRQbGFuZXRzLmluY2x1ZGVzKCduZXB0dW5lJyksIHMudGFyZ2V0TGVnID09PSAnbmVwdHVuZSddLFxuICAgICAgWydwaWxsLWludGVyc3RlbGxhcicsIHMuc2NyZWVuID09PSAnZ2FtZW92ZXInLCBzLnRhcmdldExlZyA9PT0gJ2ludGVyc3RlbGxhciddLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbaWQsIGRvbmUsIGN1cnJlbnRdIG9mIGxlZ3MpIHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgICAgaWYgKCFlbCkgY29udGludWU7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgZG9uZSk7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdjdXJyZW50JywgIWRvbmUgJiYgY3VycmVudCk7XG4gICAgfVxuXG4gICAgLy8gTmF2IGNhcmRcbiAgICB0aGlzLm5hdkNhcmRUaXRsZS50ZXh0Q29udGVudCA9IHMubGF1bmNoZWQgPyAnQ291cnNlIENvcnJlY3Rpb24gKFRDTSknIDogJzE5NzcgTGF1bmNoIFdpbmRvdyc7XG4gICAgdGhpcy5idG5FeGVjdXRlQnVybi50ZXh0Q29udGVudCA9IHMubGF1bmNoZWQgPyAnRmlyZSBUaHJ1c3RlcnMnIDogJ0xhdW5jaCBWb3lhZ2VyJztcbiAgICBjb25zdCB0YXJnZXROYW1lID1cbiAgICAgIHMudGFyZ2V0TGVnID09PSAnaW50ZXJzdGVsbGFyJyA/ICdJTlRFUlNURUxMQVInIDogUExBTkVUX0JZX0lEW3MudGFyZ2V0TGVnXS5uYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5uYXZMb2NrQmFkZ2UudGV4dENvbnRlbnQgPSBzLnRyYWplY3RvcnlMb2NrZWRcbiAgICAgID8gYExPQ0tFRDogJHt0YXJnZXROYW1lfWBcbiAgICAgIDogYEFJTSBGT1IgJHt0YXJnZXROYW1lfWA7XG4gICAgdGhpcy5uYXZMb2NrQmFkZ2UuY2xhc3NOYW1lID0gYGRlY2stYmFkZ2UgJHtzLnRyYWplY3RvcnlMb2NrZWQgPyAnb2snIDogJyd9YDtcblxuICAgIC8vIEtlZXAgc2xpZGVyIGxhYmVscyBpbiBzeW5jIChpbmNsdWRpbmcgd2hlbiB1c2VyIGRyYWdzIGRpcmVjdGx5IG9uIGNhbnZhcylcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJBbmdsZSkge1xuICAgICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyhzLmFpbUFuZ2xlRGVnKTtcbiAgICB9XG4gICAgdGhpcy52YWxBbmdsZS50ZXh0Q29udGVudCA9IGAke3MuYWltQW5nbGVEZWcudG9GaXhlZCgxKX1cdTAwQjBgO1xuICAgIHRoaXMudmFsVGhydXN0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzLmFpbVRocnVzdFBjdCl9JWA7XG5cbiAgICAvLyBTcGVlZCBidXR0b25zXG4gICAgdGhpcy5zcGVlZEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCB2ID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5zcGVlZCB8fCAnMScpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIE1hdGguYWJzKHYgLSBzLnRpbWVXYXJwKSA8IDAuMDEpO1xuICAgIH0pO1xuXG4gICAgLy8gUlRHIFBvd2VyIGNhcmRcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHMucnRnVXNlZFcgLyBNYXRoLm1heCgxLCBzLnJ0Z0F2YWlsYWJsZVcpKSAqIDEwMCkpO1xuICAgIHRoaXMucnRnU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSBzLmJyb3dub3V0XG4gICAgICA/IGBPVkVSTE9BRCAke3MucnRnVXNlZFd9LyR7cy5ydGdBdmFpbGFibGVXfVdgXG4gICAgICA6IGAke3MucnRnVXNlZFd9IC8gJHtzLnJ0Z0F2YWlsYWJsZVd9IFdgO1xuICAgIHRoaXMucnRnU3RhdHVzQmFkZ2UuY2xhc3NOYW1lID0gYGRlY2stYmFkZ2UgJHtzLmJyb3dub3V0ID8gJ3dhcm4nIDogJ29rJ31gO1xuICAgIHRoaXMucnRnTWV0ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIHRoaXMucnRnTWV0ZXJGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ292ZXJsb2FkJywgcy5icm93bm91dCk7XG5cbiAgICB0aGlzLnBvd2VyU3dpdGNoZXMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBzeXMgPSBidG4uZGF0YXNldC5zeXMgYXMgU3Vic3lzdGVtSWQ7XG4gICAgICBjb25zdCBvbiA9IHMuc3Vic3lzdGVtc1tzeXNdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgb24gJiYgIXMuYnJvd25vdXQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2Jyb3dub3V0Jywgb24gJiYgcy5icm93bm91dCk7XG4gICAgfSk7XG5cbiAgICAvLyBUYXBlICYgRFNOIGNhcmRcbiAgICBjb25zdCB0YXBlUGN0ID0gTWF0aC5yb3VuZChzLnRhcGVQZXJjZW50KTtcbiAgICB0aGlzLnRhcGVCYWRnZS50ZXh0Q29udGVudCA9IGAke3RhcGVQY3R9JSBGVUxMJHtzLnBlbmRpbmdEaXNjb3Zlcmllcy5sZW5ndGggPiAwID8gYCAoJHtzLnBlbmRpbmdEaXNjb3Zlcmllcy5sZW5ndGh9KWAgOiAnJ31gO1xuICAgIHRoaXMudGFwZUJhZGdlLmNsYXNzTmFtZSA9IGBkZWNrLWJhZGdlICR7dGFwZVBjdCA+PSAyNSA/ICdvaycgOiAnJ31gO1xuICAgIHRoaXMudGFwZU1ldGVyRmlsbC5zdHlsZS53aWR0aCA9IGAke3RhcGVQY3R9JWA7XG4gICAgdGhpcy5odWRMaWdodERlbGF5LnRleHRDb250ZW50ID0gZm9ybWF0TGlnaHREZWxheShzLmxpZ2h0RGVsYXlNaW4pO1xuXG4gICAgaWYgKHMuYWN0aXZlUHVsc2VzID4gMCkge1xuICAgICAgdGhpcy5odWREc25TdGF0ZS50ZXh0Q29udGVudCA9ICdJTiBUUkFOU0lUJztcbiAgICAgIHRoaXMuaHVkRHNuU3RhdGUuc3R5bGUuY29sb3IgPSAnIzVlYzJjNic7XG4gICAgfSBlbHNlIGlmIChzLmNvbGRQZW5hbHR5KSB7XG4gICAgICB0aGlzLmh1ZERzblN0YXRlLnRleHRDb250ZW50ID0gJ0NPTEQhIEhFQVRFUiBPRkYnO1xuICAgICAgdGhpcy5odWREc25TdGF0ZS5zdHlsZS5jb2xvciA9ICcjZTA3YTVmJztcbiAgICB9IGVsc2UgaWYgKHRhcGVQY3QgPj0gMTUgJiYgIXMuc3Vic3lzdGVtcy50cmFuc21pdHRlcikge1xuICAgICAgdGhpcy5odWREc25TdGF0ZS50ZXh0Q29udGVudCA9ICdFTkFCTEUgUkFESU8gVFgnO1xuICAgICAgdGhpcy5odWREc25TdGF0ZS5zdHlsZS5jb2xvciA9ICcjZjRiOTQyJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWREc25TdGF0ZS50ZXh0Q29udGVudCA9ICdEU04gUkVBRFknO1xuICAgICAgdGhpcy5odWREc25TdGF0ZS5zdHlsZS5jb2xvciA9ICcjNzJkNjg3JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5odWRSYWZJZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQkFTRV9CVVNfV0FUVFMsXG4gIGNvbXB1dGVMaWdodERlbGF5TWludXRlcyxcbiAgY29tcHV0ZVJ0Z1dhdHRzLFxuICBnZXRQbGFuZXRQb3NpdGlvbixcbiAgR1JBTkRfVE9VUl9TRVFVRU5DRSxcbiAgSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyxcbiAgTEFVTkNIX1lFQVIsXG4gIE1VX1NVTixcbiAgUExBTkVUX0JZX0lELFxuICBQTEFORVRTLFxuICBTVUJTWVNURU1fV0FUVFMsXG4gIHdvcmxkUmFkaXVzVG9BVSxcbn0gZnJvbSAnLi4vZGF0YS9zb2xhclN5c3RlbSc7XG5pbXBvcnQge1xuICBMZWdUYXJnZXQsXG4gIE1pc3Npb25TbmFwc2hvdCxcbiAgUGxhbmV0SWQsXG4gIFJhZGlvUHVsc2UsXG4gIFNjcmVlblN0YXRlLFxuICBTdWJzeXN0ZW1JZCxcbiAgU3Vic3lzdGVtc1N0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUHJlZGljdGVkUG9pbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQcmVkaWN0aW9uUmVzdWx0IHtcbiAgcG9pbnRzOiBQcmVkaWN0ZWRQb2ludFtdO1xuICBsb2NrZWRUYXJnZXQ6IExlZ1RhcmdldCB8IG51bGw7XG4gIGdob3N0VGFyZ2V0UG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsO1xuICBpbnRlcmNlcHRZZWFyOiBudW1iZXIgfCBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHRvYXN0OiAobXNnOiBzdHJpbmcsIHRvbmU6ICdnb2xkJyB8ICd0ZWFsJyB8ICdkYW5nZXInIHwgJ2dyZWVuJykgPT4gdm9pZDtcbiAgd2l6YXJkOiAod2l6YXJkSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgc2xpbmdzaG90OiAocGxhbmV0SWQ6IFBsYW5ldElkLCBib29zdEttUzogbnVtYmVyLCB4OiBudW1iZXIsIHk6IG51bWJlcikgPT4gdm9pZDtcbiAgYnVybjogKHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB2b2lkO1xuICB0YXBlQ2FwdHVyZTogKHBsYW5ldElkOiBQbGFuZXRJZCwgZGlzY292ZXJ5OiBzdHJpbmcpID0+IHZvaWQ7XG4gIHJhZGlvU2VudDogKHB1bHNlOiBSYWRpb1B1bHNlKSA9PiB2b2lkO1xuICByYWRpb1JlY2VpdmVkOiAocHVsc2U6IFJhZGlvUHVsc2UpID0+IHZvaWQ7XG4gIHZpY3Rvcnk6ICgpID0+IHZvaWQ7XG4gIGJyb3dub3V0OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBsYXVuY2hlZCA9IGZhbHNlO1xuICBtaXNzaW9uWWVhciA9IExBVU5DSF9ZRUFSO1xuICB0aW1lV2FycCA9IDE7XG4gIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcblxuICAvLyBWb3lhZ2VyIGtpbmVtYXRpY3MgaW4gd29ybGQgdW5pdHMgJiB3b3JsZC11bml0cy95ZWFyXG4gIHZ4UG9zID0gMDtcbiAgdnlQb3MgPSAwO1xuICB2eFZlbCA9IDA7XG4gIHZ5VmVsID0gMDtcbiAgaGVhZGluZ1JhZCA9IDA7XG5cbiAgLy8gRGlzcGxheWVkIHBoeXNpY2FsIHNwZWVkIChrbS9zKSB3aXRoIGdyYXZpdHktYXNzaXN0IGJvb3N0c1xuICBzcGVlZEttUyA9IDExLjI7XG4gIHBlYWtTcGVlZEttUyA9IDExLjI7XG4gIGdyYXZpdHlCb251c0ttUyA9IDA7XG5cbiAgLy8gTmF2aWdhdGlvbiAmIGFpbSBzbGlkZXJzXG4gIGFpbUFuZ2xlRGVnID0gMDtcbiAgYWltVGhydXN0UGN0ID0gMTAwO1xuICB0cmFqZWN0b3J5TG9ja2VkID0gZmFsc2U7XG4gIGxhc3RQcmVkaWN0aW9uOiBQcmVkaWN0aW9uUmVzdWx0ID0ge1xuICAgIHBvaW50czogW10sXG4gICAgbG9ja2VkVGFyZ2V0OiBudWxsLFxuICAgIGdob3N0VGFyZ2V0UG9zOiBudWxsLFxuICAgIGludGVyY2VwdFllYXI6IG51bGwsXG4gIH07XG5cbiAgLy8gR3JhbmQgVG91ciBwcm9ncmVzc2lvblxuICBsZWdJbmRleCA9IDA7XG4gIHZpc2l0ZWRQbGFuZXRzOiBQbGFuZXRJZFtdID0gW107XG4gIGluU29pT2Y6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc29pRW5jb3VudGVyZWQgPSBuZXcgU2V0PFBsYW5ldElkPigpO1xuICBwcml2YXRlIHNvaVRpbWVyWWVhcnMgPSAwO1xuICBwcml2YXRlIHNvaVNsaW5nc2hvdEFwcGxpZWQgPSBuZXcgU2V0PFBsYW5ldElkPigpO1xuICBwcml2YXRlIHRyaWdnZXJlZFdpemFyZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBUcmFpbCBoaXN0b3J5IGZvciBwb3N0ZXIgYXJjXG4gIHRyYWlsOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBib29zdDogYm9vbGVhbiB9PiA9IFtdO1xuICBwcml2YXRlIHRyYWlsU2FtcGxlQWNjdW0gPSAwO1xuXG4gIC8vIFJURyBQb3dlciAmIFN1YnN5c3RlbXNcbiAgc3Vic3lzdGVtczogU3Vic3lzdGVtc1N0YXRlID0ge1xuICAgIGNhbWVyYXM6IHRydWUsXG4gICAgc2NpZW5jZTogdHJ1ZSxcbiAgICB0cmFuc21pdHRlcjogZmFsc2UsXG4gICAgaGVhdGVyOiBmYWxzZSxcbiAgfTtcbiAgcnRnQXZhaWxhYmxlVyA9IDQ3MDtcbiAgcnRnVXNlZFcgPSAzMzA7XG4gIGJyb3dub3V0ID0gZmFsc2U7XG4gIGNvbGRQZW5hbHR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYnJvd25vdXRXYXJuZWQgPSBmYWxzZTtcblxuICAvLyA4LVRyYWNrIFRhcGUgUmVjb3JkZXIgJiBEU04gUmFkaW9cbiAgdGFwZVBlcmNlbnQgPSAwO1xuICBwZW5kaW5nRGlzY292ZXJpZXM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgY29sbGVjdGVkRGlzY292ZXJpZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcmFkaW9QdWxzZXM6IFJhZGlvUHVsc2VbXSA9IFtdO1xuICBwcml2YXRlIG5leHRQdWxzZUlkID0gMTtcblxuICAvLyBTY29yZSAmIENhbWVyYVxuICBzY29yZSA9IDA7XG4gIGhpZ2hTY29yZSA9IDA7XG4gIGNhbWVyYU1vZGU6ICdvdmVydmlldycgfCAnZm9sbG93JyA9ICdvdmVydmlldyc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnJlc2V0KGZhbHNlKTtcbiAgfVxuXG4gIGdldCB0YXJnZXRMZWcoKTogTGVnVGFyZ2V0IHtcbiAgICByZXR1cm4gR1JBTkRfVE9VUl9TRVFVRU5DRVtNYXRoLm1pbih0aGlzLmxlZ0luZGV4LCBHUkFORF9UT1VSX1NFUVVFTkNFLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHJlc2V0KGtlZXBTY3JlZW5QbGF5aW5nID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0ga2VlcFNjcmVlblBsYXlpbmcgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMubGF1bmNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1pc3Npb25ZZWFyID0gTEFVTkNIX1lFQVI7XG4gICAgdGhpcy50aW1lV2FycCA9IDE7XG4gICAgdGhpcy5wYXVzZWRCeU1vZGFsID0gZmFsc2U7XG5cbiAgICBjb25zdCBlYXJ0aFBvcyA9IGdldFBsYW5ldFBvc2l0aW9uKFBMQU5FVF9CWV9JRC5lYXJ0aCwgTEFVTkNIX1lFQVIpO1xuICAgIHRoaXMudnhQb3MgPSBlYXJ0aFBvcy54O1xuICAgIHRoaXMudnlQb3MgPSBlYXJ0aFBvcy55O1xuICAgIHRoaXMudnhWZWwgPSAwO1xuICAgIHRoaXMudnlWZWwgPSAwO1xuICAgIHRoaXMuaGVhZGluZ1JhZCA9IC0wLjM1O1xuXG4gICAgdGhpcy5zcGVlZEttUyA9IDExLjI7XG4gICAgdGhpcy5wZWFrU3BlZWRLbVMgPSAxMS4yO1xuICAgIHRoaXMuZ3Jhdml0eUJvbnVzS21TID0gMDtcblxuICAgIHRoaXMubGVnSW5kZXggPSAwO1xuICAgIHRoaXMudmlzaXRlZFBsYW5ldHMgPSBbXTtcbiAgICB0aGlzLmluU29pT2YgPSBudWxsO1xuICAgIHRoaXMuc29pRW5jb3VudGVyZWQuY2xlYXIoKTtcbiAgICB0aGlzLnNvaVNsaW5nc2hvdEFwcGxpZWQuY2xlYXIoKTtcbiAgICB0aGlzLnNvaVRpbWVyWWVhcnMgPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkV2l6YXJkcy5jbGVhcigpO1xuXG4gICAgdGhpcy50cmFpbCA9IFt7IHg6IGVhcnRoUG9zLngsIHk6IGVhcnRoUG9zLnksIGJvb3N0OiBmYWxzZSB9XTtcbiAgICB0aGlzLnRyYWlsU2FtcGxlQWNjdW0gPSAwO1xuXG4gICAgdGhpcy5zdWJzeXN0ZW1zID0ge1xuICAgICAgY2FtZXJhczogdHJ1ZSxcbiAgICAgIHNjaWVuY2U6IHRydWUsXG4gICAgICB0cmFuc21pdHRlcjogZmFsc2UsXG4gICAgICBoZWF0ZXI6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5ydGdBdmFpbGFibGVXID0gY29tcHV0ZVJ0Z1dhdHRzKExBVU5DSF9ZRUFSKTtcbiAgICB0aGlzLnJlY2FsY1Bvd2VyKCk7XG4gICAgdGhpcy5icm93bm91dFdhcm5lZCA9IGZhbHNlO1xuXG4gICAgdGhpcy50YXBlUGVyY2VudCA9IDA7XG4gICAgdGhpcy5wZW5kaW5nRGlzY292ZXJpZXMgPSBbXTtcbiAgICB0aGlzLmNvbGxlY3RlZERpc2NvdmVyaWVzLmNsZWFyKCk7XG4gICAgdGhpcy5yYWRpb1B1bHNlcyA9IFtdO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuXG4gICAgLy8gUHJlLWFpbSBuZWFyIEp1cGl0ZXIgKHNsaWdodGx5IG9mZnNldCBieSB+OFx1MDBCMCBzbyBwbGF5ZXIgY2FuIHR3ZWFrIG9yIGNsaWNrIEpQTCBBaW0pXG4gICAgY29uc3Qgc29sID0gdGhpcy5jb21wdXRlT3B0aW1hbEJ1cm4oKTtcbiAgICB0aGlzLmFpbUFuZ2xlRGVnID0gTWF0aC5yb3VuZCgoc29sLmFuZ2xlRGVnICsgNykgKiAyKSAvIDI7XG4gICAgdGhpcy5haW1UaHJ1c3RQY3QgPSBNYXRoLnJvdW5kKHNvbC50aHJ1c3RQY3QpO1xuICAgIHRoaXMudXBkYXRlUHJlZGljdGlvbigpO1xuICB9XG5cbiAgc2V0QWltKGFuZ2xlRGVnOiBudW1iZXIsIHRocnVzdFBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5haW1BbmdsZURlZyA9IE1hdGgubWF4KC0xODAsIE1hdGgubWluKDE4MCwgYW5nbGVEZWcpKTtcbiAgICB0aGlzLmFpbVRocnVzdFBjdCA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbigxNjAsIHRocnVzdFBjdCkpO1xuICAgIHRoaXMudXBkYXRlUHJlZGljdGlvbigpO1xuICB9XG5cbiAgLyoqIENvbXB1dGVzIHRoZSBvcHRpbWFsIGJ1cm4gYW5nbGUgJiB0aHJ1c3QgJSB0byBpbnRlcmNlcHQgdGhlIGN1cnJlbnQgdGFyZ2V0IHBsYW5ldCdzIFNPSS4gKi9cbiAgY29tcHV0ZU9wdGltYWxCdXJuKCk6IHsgYW5nbGVEZWc6IG51bWJlcjsgdGhydXN0UGN0OiBudW1iZXIgfSB7XG4gICAgY29uc3QgbGVnID0gdGhpcy50YXJnZXRMZWc7XG4gICAgaWYgKGxlZyA9PT0gJ2ludGVyc3RlbGxhcicpIHtcbiAgICAgIGNvbnN0IG91dEFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLnZ5UG9zLCB0aGlzLnZ4UG9zKTtcbiAgICAgIHJldHVybiB7IGFuZ2xlRGVnOiAob3V0QW5nbGUgKiAxODApIC8gTWF0aC5QSSwgdGhydXN0UGN0OiAxMjAgfTtcbiAgICB9XG5cbiAgICBjb25zdCBwbGFuZXQgPSBQTEFORVRfQllfSURbbGVnXTtcbiAgICAvLyBFc3RpbWF0ZSBmbGlnaHQgdGltZSBiYXNlZCBvbiByZW1haW5pbmcgaGlzdG9yaWMgc2NoZWR1bGUgb3IgZGlzdGFuY2VcbiAgICBjb25zdCBkaXN0QXBwcm94ID0gTWF0aC5tYXgoNDAsIHBsYW5ldC53b3JsZFJhZGl1cyAtIE1hdGguaHlwb3QodGhpcy52eFBvcywgdGhpcy52eVBvcykpO1xuICAgIGNvbnN0IGVzdEZsaWdodFllYXJzID0gTWF0aC5tYXgoMC40NSwgTWF0aC5taW4oNC44LCBwbGFuZXQuZmx5YnlZZWFyIC0gdGhpcy5taXNzaW9uWWVhciA+IDAuMzUgPyBwbGFuZXQuZmx5YnlZZWFyIC0gdGhpcy5taXNzaW9uWWVhciA6IGRpc3RBcHByb3ggLyA1NSkpO1xuXG4gICAgLy8gQ29hcnNlLXRvLWZpbmUgc2VhcmNoIHVzaW5nIGV4YWN0IHNhbWUgUksyIHByZWRpY3RvclxuICAgIGxldCBiZXN0QW5nbGUgPSAwO1xuICAgIGxldCBiZXN0VGhydXN0ID0gMTAwO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuXG4gICAgY29uc3QgdGFyZ2V0RnV0dXJlID0gZ2V0UGxhbmV0UG9zaXRpb24ocGxhbmV0LCB0aGlzLm1pc3Npb25ZZWFyICsgZXN0RmxpZ2h0WWVhcnMpO1xuICAgIGNvbnN0IGJhc2VBbmdsZURlZyA9IChNYXRoLmF0YW4yKHRhcmdldEZ1dHVyZS55IC0gdGhpcy52eVBvcywgdGFyZ2V0RnV0dXJlLnggLSB0aGlzLnZ4UG9zKSAqIDE4MCkgLyBNYXRoLlBJO1xuXG4gICAgLy8gQ29hcnNlIGdyaWRcbiAgICBmb3IgKGxldCBkYSA9IC00NTsgZGEgPD0gNDU7IGRhICs9IDUpIHtcbiAgICAgIGZvciAobGV0IHRoID0gNjU7IHRoIDw9IDE0NTsgdGggKz0gMTApIHtcbiAgICAgICAgY29uc3QgYW5nID0gdGhpcy53cmFwRGVnKGJhc2VBbmdsZURlZyArIGRhKTtcbiAgICAgICAgY29uc3QgbWluRCA9IHRoaXMuZXZhbHVhdGVNaW5EaXN0YW5jZVRvVGFyZ2V0KGFuZywgdGgsIGxlZyk7XG4gICAgICAgIGlmIChtaW5EIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IG1pbkQ7XG4gICAgICAgICAgYmVzdEFuZ2xlID0gYW5nO1xuICAgICAgICAgIGJlc3RUaHJ1c3QgPSB0aDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZpbmUgZ3JpZCBhcm91bmQgY29hcnNlIHdpbm5lclxuICAgIGNvbnN0IGNvYXJzZUEgPSBiZXN0QW5nbGU7XG4gICAgY29uc3QgY29hcnNlVCA9IGJlc3RUaHJ1c3Q7XG4gICAgZm9yIChsZXQgZGEgPSAtNjsgZGEgPD0gNjsgZGEgKz0gMSkge1xuICAgICAgZm9yIChsZXQgZHQgPSAtMTA7IGR0IDw9IDEwOyBkdCArPSAyKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IHRoaXMud3JhcERlZyhjb2Fyc2VBICsgZGEpO1xuICAgICAgICBjb25zdCB0aCA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbigxNjAsIGNvYXJzZVQgKyBkdCkpO1xuICAgICAgICBjb25zdCBtaW5EID0gdGhpcy5ldmFsdWF0ZU1pbkRpc3RhbmNlVG9UYXJnZXQoYW5nLCB0aCwgbGVnKTtcbiAgICAgICAgaWYgKG1pbkQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gbWluRDtcbiAgICAgICAgICBiZXN0QW5nbGUgPSBhbmc7XG4gICAgICAgICAgYmVzdFRocnVzdCA9IHRoO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGFuZ2xlRGVnOiBNYXRoLnJvdW5kKGJlc3RBbmdsZSAqIDIpIC8gMixcbiAgICAgIHRocnVzdFBjdDogTWF0aC5yb3VuZChiZXN0VGhydXN0KSxcbiAgICB9O1xuICB9XG5cbiAgYXBwbHlKcGxBdXRvQWltKCk6IHZvaWQge1xuICAgIGNvbnN0IHNvbCA9IHRoaXMuY29tcHV0ZU9wdGltYWxCdXJuKCk7XG4gICAgdGhpcy5haW1BbmdsZURlZyA9IHNvbC5hbmdsZURlZztcbiAgICB0aGlzLmFpbVRocnVzdFBjdCA9IHNvbC50aHJ1c3RQY3Q7XG4gICAgdGhpcy51cGRhdGVQcmVkaWN0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIHdyYXBEZWcoZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBsZXQgeCA9ICgoZCArIDE4MCkgJSAzNjAgKyAzNjApICUgMzYwIC0gMTgwO1xuICAgIGlmICh4IDwgLTE4MCkgeCArPSAzNjA7XG4gICAgcmV0dXJuIHg7XG4gIH1cblxuICAvKiogQ29udmVydHMgKGFpbUFuZ2xlRGVnLCBhaW1UaHJ1c3RQY3QpIGludG8gYSBjYW5kaWRhdGUgdmVsb2NpdHkgdmVjdG9yIChsYXVuY2ggb3IgbWlkLWNvdXJzZSBidXJuKS4gKi9cbiAgcHJpdmF0ZSBnZXRDYW5kaWRhdGVWZWxvY2l0eShhbmdsZURlZzogbnVtYmVyLCB0aHJ1c3RQY3Q6IG51bWJlcik6IHsgdng6IG51bWJlcjsgdnk6IG51bWJlciB9IHtcbiAgICBjb25zdCByYWQgPSAoYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBpZiAoIXRoaXMubGF1bmNoZWQpIHtcbiAgICAgIC8vIExhdW5jaCB2ZWxvY2l0eSBmcm9tIEVhcnRoOiBiYXNlIH4xMTIgd29ybGQtdW5pdHMveXIgc2NhbGVkIGJ5IHRocnVzdFBjdFxuICAgICAgY29uc3Qgc3BlZWQgPSAxMTIgKiAodGhydXN0UGN0IC8gMTAwKTtcbiAgICAgIHJldHVybiB7IHZ4OiBNYXRoLmNvcyhyYWQpICogc3BlZWQsIHZ5OiBNYXRoLnNpbihyYWQpICogc3BlZWQgfTtcbiAgICB9XG4gICAgLy8gTWlkLWNvdXJzZSBUcmFqZWN0b3J5IENvcnJlY3Rpb24gTWFuZXV2ZXIgKFRDTSk6IHNldHMgbmV3IGNydWlzZSB2ZWN0b3IgYmxlbmRlZCBzbW9vdGhseVxuICAgIGNvbnN0IGN1cnJlbnRTcGVlZCA9IE1hdGgubWF4KDY4LCBNYXRoLmh5cG90KHRoaXMudnhWZWwsIHRoaXMudnlWZWwpKTtcbiAgICBjb25zdCBzcGVlZCA9IGN1cnJlbnRTcGVlZCAqICgwLjY1ICsgMC4zNSAqICh0aHJ1c3RQY3QgLyAxMDApKTtcbiAgICByZXR1cm4geyB2eDogTWF0aC5jb3MocmFkKSAqIHNwZWVkLCB2eTogTWF0aC5zaW4ocmFkKSAqIHNwZWVkIH07XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlTWluRGlzdGFuY2VUb1RhcmdldChhbmdsZURlZzogbnVtYmVyLCB0aHJ1c3RQY3Q6IG51bWJlciwgbGVnOiBQbGFuZXRJZCk6IG51bWJlciB7XG4gICAgY29uc3QgcGxhbmV0ID0gUExBTkVUX0JZX0lEW2xlZ107XG4gICAgbGV0IHggPSB0aGlzLnZ4UG9zO1xuICAgIGxldCB5ID0gdGhpcy52eVBvcztcbiAgICBjb25zdCB2ID0gdGhpcy5nZXRDYW5kaWRhdGVWZWxvY2l0eShhbmdsZURlZywgdGhydXN0UGN0KTtcbiAgICBsZXQgdnggPSB2LnZ4O1xuICAgIGxldCB2eSA9IHYudnk7XG4gICAgbGV0IHQgPSB0aGlzLm1pc3Npb25ZZWFyO1xuICAgIGNvbnN0IGR0ID0gMC4wMjU7XG4gICAgbGV0IG1pbkQgPSBJbmZpbml0eTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjIwOyBpKyspIHtcbiAgICAgIGNvbnN0IHIyID0gTWF0aC5tYXgoNDAwLCB4ICogeCArIHkgKiB5KTtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLnNxcnQocjIpO1xuICAgICAgY29uc3QgYXgxID0gKC1NVV9TVU4gKiB4KSAvIChyMiAqIHIpO1xuICAgICAgY29uc3QgYXkxID0gKC1NVV9TVU4gKiB5KSAvIChyMiAqIHIpO1xuXG4gICAgICBjb25zdCB4bSA9IHggKyB2eCAqIChkdCAqIDAuNSk7XG4gICAgICBjb25zdCB5bSA9IHkgKyB2eSAqIChkdCAqIDAuNSk7XG4gICAgICBjb25zdCBybTIgPSBNYXRoLm1heCg0MDAsIHhtICogeG0gKyB5bSAqIHltKTtcbiAgICAgIGNvbnN0IHJtID0gTWF0aC5zcXJ0KHJtMik7XG4gICAgICBjb25zdCBheDIgPSAoLU1VX1NVTiAqIHhtKSAvIChybTIgKiBybSk7XG4gICAgICBjb25zdCBheTIgPSAoLU1VX1NVTiAqIHltKSAvIChybTIgKiBybSk7XG5cbiAgICAgIHggKz0gKHZ4ICsgYXgxICogKGR0ICogMC41KSkgKiBkdDtcbiAgICAgIHkgKz0gKHZ5ICsgYXkxICogKGR0ICogMC41KSkgKiBkdDtcbiAgICAgIHZ4ICs9IGF4MiAqIGR0O1xuICAgICAgdnkgKz0gYXkyICogZHQ7XG4gICAgICB0ICs9IGR0O1xuXG4gICAgICBjb25zdCBwID0gZ2V0UGxhbmV0UG9zaXRpb24ocGxhbmV0LCB0KTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBwLngsIHkgLSBwLnkpO1xuICAgICAgaWYgKGQgPCBtaW5EKSBtaW5EID0gZDtcbiAgICAgIGlmIChyID4gSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyArIDQwKSBicmVhaztcbiAgICB9XG4gICAgcmV0dXJuIG1pbkQ7XG4gIH1cblxuICB1cGRhdGVQcmVkaWN0aW9uKCk6IFByZWRpY3Rpb25SZXN1bHQge1xuICAgIGNvbnN0IGxlZyA9IHRoaXMudGFyZ2V0TGVnO1xuICAgIGNvbnN0IHBvaW50czogUHJlZGljdGVkUG9pbnRbXSA9IFtdO1xuICAgIGxldCB4ID0gdGhpcy52eFBvcztcbiAgICBsZXQgeSA9IHRoaXMudnlQb3M7XG4gICAgY29uc3QgdiA9IHRoaXMuZ2V0Q2FuZGlkYXRlVmVsb2NpdHkodGhpcy5haW1BbmdsZURlZywgdGhpcy5haW1UaHJ1c3RQY3QpO1xuICAgIGxldCB2eCA9IHYudng7XG4gICAgbGV0IHZ5ID0gdi52eTtcbiAgICBsZXQgdCA9IHRoaXMubWlzc2lvblllYXI7XG4gICAgY29uc3QgZHQgPSAwLjAyNTtcblxuICAgIGxldCBsb2NrZWRUYXJnZXQ6IExlZ1RhcmdldCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBnaG9zdFRhcmdldFBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGludGVyY2VwdFllYXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuXG4gICAgY29uc3QgdGFyZ2V0UGxhbmV0ID0gbGVnICE9PSAnaW50ZXJzdGVsbGFyJyA/IFBMQU5FVF9CWV9JRFtsZWddIDogbnVsbDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjEwOyBpKyspIHtcbiAgICAgIGlmIChpICUgMiA9PT0gMCkgcG9pbnRzLnB1c2goeyB4LCB5IH0pO1xuXG4gICAgICBjb25zdCByMiA9IE1hdGgubWF4KDQwMCwgeCAqIHggKyB5ICogeSk7XG4gICAgICBjb25zdCByID0gTWF0aC5zcXJ0KHIyKTtcbiAgICAgIGNvbnN0IGF4MSA9ICgtTVVfU1VOICogeCkgLyAocjIgKiByKTtcbiAgICAgIGNvbnN0IGF5MSA9ICgtTVVfU1VOICogeSkgLyAocjIgKiByKTtcblxuICAgICAgY29uc3QgeG0gPSB4ICsgdnggKiAoZHQgKiAwLjUpO1xuICAgICAgY29uc3QgeW0gPSB5ICsgdnkgKiAoZHQgKiAwLjUpO1xuICAgICAgY29uc3Qgcm0yID0gTWF0aC5tYXgoNDAwLCB4bSAqIHhtICsgeW0gKiB5bSk7XG4gICAgICBjb25zdCBybSA9IE1hdGguc3FydChybTIpO1xuICAgICAgY29uc3QgYXgyID0gKC1NVV9TVU4gKiB4bSkgLyAocm0yICogcm0pO1xuICAgICAgY29uc3QgYXkyID0gKC1NVV9TVU4gKiB5bSkgLyAocm0yICogcm0pO1xuXG4gICAgICB4ICs9ICh2eCArIGF4MSAqIChkdCAqIDAuNSkpICogZHQ7XG4gICAgICB5ICs9ICh2eSArIGF5MSAqIChkdCAqIDAuNSkpICogZHQ7XG4gICAgICB2eCArPSBheDIgKiBkdDtcbiAgICAgIHZ5ICs9IGF5MiAqIGR0O1xuICAgICAgdCArPSBkdDtcblxuICAgICAgaWYgKHRhcmdldFBsYW5ldCkge1xuICAgICAgICBjb25zdCBwID0gZ2V0UGxhbmV0UG9zaXRpb24odGFyZ2V0UGxhbmV0LCB0KTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIHAueCwgeSAtIHAueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgZ2hvc3RUYXJnZXRQb3MgPSBwO1xuICAgICAgICAgIGludGVyY2VwdFllYXIgPSB0O1xuICAgICAgICB9XG4gICAgICAgIGlmIChkIDw9IHRhcmdldFBsYW5ldC5zb2lSYWRpdXMgKiAwLjkyICYmICFsb2NrZWRUYXJnZXQpIHtcbiAgICAgICAgICBsb2NrZWRUYXJnZXQgPSBsZWc7XG4gICAgICAgICAgZ2hvc3RUYXJnZXRQb3MgPSBwO1xuICAgICAgICAgIGludGVyY2VwdFllYXIgPSB0O1xuICAgICAgICAgIHBvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChyID49IElOVEVSU1RFTExBUl9XT1JMRF9SQURJVVMpIHtcbiAgICAgICAgbG9ja2VkVGFyZ2V0ID0gJ2ludGVyc3RlbGxhcic7XG4gICAgICAgIHBvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGlmIChyID4gSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyArIDUwKSBicmVhaztcbiAgICB9XG5cbiAgICB0aGlzLnRyYWplY3RvcnlMb2NrZWQgPSBsb2NrZWRUYXJnZXQgIT09IG51bGw7XG4gICAgdGhpcy5sYXN0UHJlZGljdGlvbiA9IHsgcG9pbnRzLCBsb2NrZWRUYXJnZXQsIGdob3N0VGFyZ2V0UG9zLCBpbnRlcmNlcHRZZWFyIH07XG4gICAgcmV0dXJuIHRoaXMubGFzdFByZWRpY3Rpb247XG4gIH1cblxuICBleGVjdXRlQnVybigpOiB2b2lkIHtcbiAgICBjb25zdCB2ID0gdGhpcy5nZXRDYW5kaWRhdGVWZWxvY2l0eSh0aGlzLmFpbUFuZ2xlRGVnLCB0aGlzLmFpbVRocnVzdFBjdCk7XG4gICAgdGhpcy52eFZlbCA9IHYudng7XG4gICAgdGhpcy52eVZlbCA9IHYudnk7XG4gICAgdGhpcy5oZWFkaW5nUmFkID0gTWF0aC5hdGFuMih0aGlzLnZ5VmVsLCB0aGlzLnZ4VmVsKTtcblxuICAgIGlmICghdGhpcy5sYXVuY2hlZCkge1xuICAgICAgdGhpcy5sYXVuY2hlZCA9IHRydWU7XG4gICAgICB0aGlzLnRpbWVXYXJwID0gTWF0aC5tYXgodGhpcy50aW1lV2FycCwgNSk7XG4gICAgICB0aGlzLmVtaXQoJ2J1cm4nLCB0aGlzLnZ4UG9zLCB0aGlzLnZ5UG9zKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnXHVEODNEXHVERTgwIFZveWFnZXIgMiBMYXVuY2hlZCEgQXVndXN0IDIwLCAxOTc3IFx1MjAxNCBFbiByb3V0ZSB0byBKdXBpdGVyIScsICdnb2xkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnYnVybicsIHRoaXMudnhQb3MsIHRoaXMudnlQb3MpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdcdUQ4M0RcdUREMjUgQ291cnNlIENvcnJlY3Rpb24gQnVybiBFeGVjdXRlZCAoVENNKScsICdnb2xkJyk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlUHJlZGljdGlvbigpO1xuICB9XG5cbiAgc2V0VGltZVdhcnAod2FycDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lV2FycCA9IHdhcnA7XG4gIH1cblxuICB0b2dnbGVTdWJzeXN0ZW0oc3lzOiBTdWJzeXN0ZW1JZCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc3Vic3lzdGVtc1tzeXNdID0gIXRoaXMuc3Vic3lzdGVtc1tzeXNdO1xuICAgIHRoaXMucmVjYWxjUG93ZXIoKTtcbiAgICByZXR1cm4gdGhpcy5zdWJzeXN0ZW1zW3N5c107XG4gIH1cblxuICBwcml2YXRlIHJlY2FsY1Bvd2VyKCk6IHZvaWQge1xuICAgIHRoaXMucnRnQXZhaWxhYmxlVyA9IGNvbXB1dGVSdGdXYXR0cyh0aGlzLm1pc3Npb25ZZWFyKTtcbiAgICBsZXQgdXNlZCA9IEJBU0VfQlVTX1dBVFRTO1xuICAgIGlmICh0aGlzLnN1YnN5c3RlbXMuY2FtZXJhcykgdXNlZCArPSBTVUJTWVNURU1fV0FUVFMuY2FtZXJhcztcbiAgICBpZiAodGhpcy5zdWJzeXN0ZW1zLnNjaWVuY2UpIHVzZWQgKz0gU1VCU1lTVEVNX1dBVFRTLnNjaWVuY2U7XG4gICAgaWYgKHRoaXMuc3Vic3lzdGVtcy50cmFuc21pdHRlcikgdXNlZCArPSBTVUJTWVNURU1fV0FUVFMudHJhbnNtaXR0ZXI7XG4gICAgaWYgKHRoaXMuc3Vic3lzdGVtcy5oZWF0ZXIpIHVzZWQgKz0gU1VCU1lTVEVNX1dBVFRTLmhlYXRlcjtcbiAgICB0aGlzLnJ0Z1VzZWRXID0gdXNlZDtcblxuICAgIGNvbnN0IHdhc0Jyb3dub3V0ID0gdGhpcy5icm93bm91dDtcbiAgICB0aGlzLmJyb3dub3V0ID0gdGhpcy5ydGdVc2VkVyA+IHRoaXMucnRnQXZhaWxhYmxlVztcbiAgICBpZiAodGhpcy5icm93bm91dCAmJiAhd2FzQnJvd25vdXQpIHtcbiAgICAgIHRoaXMuZW1pdCgnYnJvd25vdXQnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnXHUyNkExIFJURyBPdmVybG9hZCEgVHVybiBvZmYgYSBzdWJzeXN0ZW0gdG8gcmVzdG9yZSBwb3dlci4nLCAnZGFuZ2VyJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5icm93bm91dCkge1xuICAgICAgdGhpcy5icm93bm91dFdhcm5lZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGF1ID0gd29ybGRSYWRpdXNUb0FVKE1hdGguaHlwb3QodGhpcy52eFBvcywgdGhpcy52eVBvcykpO1xuICAgIHRoaXMuY29sZFBlbmFsdHkgPSBhdSA+IDkuMCAmJiAhdGhpcy5zdWJzeXN0ZW1zLmhlYXRlcjtcbiAgfVxuXG4gIHRyaWdnZXJEc25UcmFuc21pc3Npb24oKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudGFwZVBlcmNlbnQgPCA1ICYmIHRoaXMucGVuZGluZ0Rpc2NvdmVyaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdcdUQ4M0RcdURDRkMgVGFwZSByZWNvcmRlciBpcyBlbXB0eSEgQ2FwdHVyZSBwbGFuZXQgZGF0YSBkdXJpbmcgYSBmbHlieSBmaXJzdC4nLCAnZ29sZCcpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3Vic3lzdGVtcy50cmFuc21pdHRlcikge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdcdUQ4M0RcdURDRTEgVHVybiBPTiB0aGUgUmFkaW8gVHggc3dpdGNoIGluIFJURyBQb3dlciB0byB0cmFuc21pdCEnLCAnZGFuZ2VyJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICh0aGlzLmJyb3dub3V0KSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1x1MjZBMSBQb3dlciBvdmVybG9hZCEgVHVybiBvZmYgQ2FtZXJhcyBvciBTY2llbmNlIHRvIHBvd2VyIFJhZGlvIFR4LicsICdkYW5nZXInKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBlYXJ0aFBvcyA9IGdldFBsYW5ldFBvc2l0aW9uKFBMQU5FVF9CWV9JRC5lYXJ0aCwgdGhpcy5taXNzaW9uWWVhcik7XG4gICAgY29uc3QgZGVsYXlNaW4gPSBjb21wdXRlTGlnaHREZWxheU1pbnV0ZXModGhpcy52eFBvcywgdGhpcy52eVBvcywgZWFydGhQb3MueCwgZWFydGhQb3MueSk7XG4gICAgLy8gVmlzdWFsIHRyYXZlbCBkdXJhdGlvbiBpbiByZWFsIHNlY29uZHMgKDIuMHMgYXQgSnVwaXRlciB1cCB0byA1LjVzIGF0IE5lcHR1bmUpXG4gICAgY29uc3QgdmlzdWFsRHVyYXRpb24gPSBNYXRoLm1heCgxLjgsIE1hdGgubWluKDUuNSwgMS40ICsgZGVsYXlNaW4gLyA2NSkpO1xuXG4gICAgY29uc3QgcGF5bG9hZCA9IE1hdGgucm91bmQodGhpcy50YXBlUGVyY2VudCAqIDggKyB0aGlzLnBlbmRpbmdEaXNjb3Zlcmllcy5sZW5ndGggKiAxNTApO1xuICAgIGNvbnN0IHB1bHNlOiBSYWRpb1B1bHNlID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFB1bHNlSWQrKyxcbiAgICAgIG9yaWdpblg6IHRoaXMudnhQb3MsXG4gICAgICBvcmlnaW5ZOiB0aGlzLnZ5UG9zLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvblNlYzogdmlzdWFsRHVyYXRpb24sXG4gICAgICBsaWdodERlbGF5TWluOiBkZWxheU1pbixcbiAgICAgIHNjaWVuY2VQYXlsb2FkOiBwYXlsb2FkLFxuICAgICAgZGlzY292ZXJpZXM6IFsuLi50aGlzLnBlbmRpbmdEaXNjb3Zlcmllc10sXG4gICAgfTtcblxuICAgIHRoaXMucmFkaW9QdWxzZXMucHVzaChwdWxzZSk7XG4gICAgdGhpcy50YXBlUGVyY2VudCA9IDA7XG4gICAgdGhpcy5wZW5kaW5nRGlzY292ZXJpZXMgPSBbXTtcblxuICAgIHRoaXMuZW1pdCgncmFkaW9TZW50JywgcHVsc2UpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgXHVEODNEXHVEQ0UxIEJlYW1pbmcgZGF0YSB0byBFYXJ0aCEgTGlnaHQtdGltZSBkZWxheTogJHtNYXRoLnJvdW5kKGRlbGF5TWluKX0gbWluYCxcbiAgICAgICd0ZWFsJyxcbiAgICApO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLyoqIEFkdmFuY2VzIHRoZSBzaW11bGF0aW9uIGJ5IGByZWFsRHRTZWNgIHNlY29uZHMgb2Ygd2FsbC1jbG9jayB0aW1lLiAqL1xuICBzdGVwKHJlYWxEdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG5cbiAgICAvLyBBbHdheXMgYWR2YW5jZSBhY3RpdmUgRFNOIHJhZGlvIHB1bHNlcyBpbiByZWFsIHRpbWUgc28gcGxheWVycyBzZWUgc2lnbmFscyBjcm9zcyBzcGFjZVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJhZGlvUHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5yYWRpb1B1bHNlc1tpXTtcbiAgICAgIHAucHJvZ3Jlc3MgKz0gcmVhbER0U2VjIC8gcC5kdXJhdGlvblNlYztcbiAgICAgIGlmIChwLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5yYWRpb1B1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gcC5zY2llbmNlUGF5bG9hZDtcbiAgICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICB0aGlzLmVtaXQoJ3JhZGlvUmVjZWl2ZWQnLCBwKTtcbiAgICAgICAgY29uc3QgaGVhZGxpbmUgPSBwLmRpc2NvdmVyaWVzLmxlbmd0aCA+IDAgPyBwLmRpc2NvdmVyaWVzWzBdIDogJ0RlZXAgU3BhY2UgVGVsZW1ldHJ5JztcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBcdUQ4M0RcdURFRjBcdUZFMEYgRFNOIFJlY2VpdmVkOiAke2hlYWRsaW5lfSAoKyR7cC5zY2llbmNlUGF5bG9hZH0gUFRTKWAsICdncmVlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5sYXVuY2hlZCB8fCB0aGlzLnRpbWVXYXJwIDw9IDApIHtcbiAgICAgIC8vIEtlZXAgVm95YWdlciBhbmNob3JlZCB0byBFYXJ0aCBwcmUtbGF1bmNoXG4gICAgICBpZiAoIXRoaXMubGF1bmNoZWQpIHtcbiAgICAgICAgY29uc3QgZSA9IGdldFBsYW5ldFBvc2l0aW9uKFBMQU5FVF9CWV9JRC5lYXJ0aCwgdGhpcy5taXNzaW9uWWVhcik7XG4gICAgICAgIHRoaXMudnhQb3MgPSBlLng7XG4gICAgICAgIHRoaXMudnlQb3MgPSBlLnk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMXggPSAwLjA0IG1pc3Npb24geWVhcnMvc2VjICh+MTQuNiBkYXlzL3NlYyksIDEwMHggPSA0LjAgbWlzc2lvbiB5ZWFycy9zZWMgKGNsYW1wZWQgc21vb3RobHkgaW5zaWRlIFNPSSlcbiAgICBjb25zdCBlZmZlY3RpdmVXYXJwID0gdGhpcy5pblNvaU9mID8gTWF0aC5taW4odGhpcy50aW1lV2FycCwgNikgOiB0aGlzLnRpbWVXYXJwO1xuICAgIGNvbnN0IHRvdGFsU2ltWWVhcnMgPSByZWFsRHRTZWMgKiAwLjA0ICogZWZmZWN0aXZlV2FycDtcbiAgICBjb25zdCBzdWJTdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgubWluKDI0LCBNYXRoLmNlaWwodG90YWxTaW1ZZWFycyAvIDAuMDA0KSkpO1xuICAgIGNvbnN0IGR0ID0gdG90YWxTaW1ZZWFycyAvIHN1YlN0ZXBzO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdWJTdGVwczsgcysrKSB7XG4gICAgICB0aGlzLmludGVncmF0ZVN0ZXAoZHQpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSBicmVhaztcbiAgICB9XG5cbiAgICAvLyBSZWNhbGN1bGF0ZSBwb3dlciAmIHVwZGF0ZSBsaXZlIHByZXZpZXdcbiAgICB0aGlzLnJlY2FsY1Bvd2VyKCk7XG4gICAgaWYgKCF0aGlzLmJyb3dub3V0V2FybmVkICYmIHRoaXMuYnJvd25vdXQpIHtcbiAgICAgIHRoaXMuYnJvd25vdXRXYXJuZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgUlRHIHBvd2VyIGVkdWNhdGlvbmFsIHdpemFyZCBvbmNlIFJURyBkcm9wcyBiZWxvdyA0MjVXIChhcm91bmQgSnVwaXRlci0+U2F0dXJuKVxuICAgIGlmICh0aGlzLnJ0Z0F2YWlsYWJsZVcgPD0gNDI1ICYmICF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdydGdfcG93ZXInKSkge1xuICAgICAgdGhpcy50cmlnZ2VyZWRXaXphcmRzLmFkZCgncnRnX3Bvd2VyJyk7XG4gICAgICB0aGlzLmVtaXQoJ3dpemFyZCcsICdydGdfcG93ZXInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGludGVncmF0ZVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvblllYXIgKz0gZHQ7XG5cbiAgICAvLyBIZWxpb2NlbnRyaWMgc29sYXIgZ3Jhdml0eSAoUksyKVxuICAgIGNvbnN0IHIyID0gTWF0aC5tYXgoNDAwLCB0aGlzLnZ4UG9zICogdGhpcy52eFBvcyArIHRoaXMudnlQb3MgKiB0aGlzLnZ5UG9zKTtcbiAgICBjb25zdCByID0gTWF0aC5zcXJ0KHIyKTtcbiAgICBjb25zdCBheDEgPSAoLU1VX1NVTiAqIHRoaXMudnhQb3MpIC8gKHIyICogcik7XG4gICAgY29uc3QgYXkxID0gKC1NVV9TVU4gKiB0aGlzLnZ5UG9zKSAvIChyMiAqIHIpO1xuXG4gICAgY29uc3QgeG0gPSB0aGlzLnZ4UG9zICsgdGhpcy52eFZlbCAqIChkdCAqIDAuNSk7XG4gICAgY29uc3QgeW0gPSB0aGlzLnZ5UG9zICsgdGhpcy52eVZlbCAqIChkdCAqIDAuNSk7XG4gICAgY29uc3Qgcm0yID0gTWF0aC5tYXgoNDAwLCB4bSAqIHhtICsgeW0gKiB5bSk7XG4gICAgY29uc3Qgcm0gPSBNYXRoLnNxcnQocm0yKTtcbiAgICBjb25zdCBheDIgPSAoLU1VX1NVTiAqIHhtKSAvIChybTIgKiBybSk7XG4gICAgY29uc3QgYXkyID0gKC1NVV9TVU4gKiB5bSkgLyAocm0yICogcm0pO1xuXG4gICAgdGhpcy52eFBvcyArPSAodGhpcy52eFZlbCArIGF4MSAqIChkdCAqIDAuNSkpICogZHQ7XG4gICAgdGhpcy52eVBvcyArPSAodGhpcy52eVZlbCArIGF5MSAqIChkdCAqIDAuNSkpICogZHQ7XG4gICAgdGhpcy52eFZlbCArPSBheDIgKiBkdDtcbiAgICB0aGlzLnZ5VmVsICs9IGF5MiAqIGR0O1xuXG4gICAgLy8gQ2hlY2sgcGxhbmV0YXJ5IFNwaGVyZSBvZiBJbmZsdWVuY2UgKFNPSSkgZW5jb3VudGVyc1xuICAgIGxldCBhY3RpdmVTb2k6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBwbGFuZXQgb2YgUExBTkVUUykge1xuICAgICAgaWYgKHBsYW5ldC5pZCA9PT0gJ2VhcnRoJykgY29udGludWU7XG4gICAgICBjb25zdCBwUG9zID0gZ2V0UGxhbmV0UG9zaXRpb24ocGxhbmV0LCB0aGlzLm1pc3Npb25ZZWFyKTtcbiAgICAgIGNvbnN0IGR4ID0gcFBvcy54IC0gdGhpcy52eFBvcztcbiAgICAgIGNvbnN0IGR5ID0gcFBvcy55IC0gdGhpcy52eVBvcztcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgIGlmIChkaXN0IDw9IHBsYW5ldC5zb2lSYWRpdXMpIHtcbiAgICAgICAgYWN0aXZlU29pID0gcGxhbmV0LmlkO1xuXG4gICAgICAgIC8vIEZpcnN0IGVudHJ5IGludG8gdGhpcyBwbGFuZXQncyBTT0lcbiAgICAgICAgaWYgKCF0aGlzLnNvaUVuY291bnRlcmVkLmhhcyhwbGFuZXQuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zb2lFbmNvdW50ZXJlZC5hZGQocGxhbmV0LmlkKTtcbiAgICAgICAgICB0aGlzLnNvaVRpbWVyWWVhcnMgPSAwO1xuXG4gICAgICAgICAgaWYgKHBsYW5ldC5pZCA9PT0gJ2p1cGl0ZXInICYmICF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdncmF2aXR5X2Fzc2lzdCcpKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdncmF2aXR5X2Fzc2lzdCcpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCd3aXphcmQnLCAnZ3Jhdml0eV9hc3Npc3QnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBHZW50bGUgaW53YXJkIGdyYXZpdGF0aW9uYWwgcHVsbCBmb3IgdmlzdWFsIGN1cnZlZCBzbGluZ3Nob3QgYXJjXG4gICAgICAgIGNvbnN0IHB1bGwgPSAyODAwIC8gTWF0aC5tYXgoMTgwLCBkaXN0ICogZGlzdCk7XG4gICAgICAgIHRoaXMudnhWZWwgKz0gKGR4IC8gTWF0aC5tYXgoMSwgZGlzdCkpICogcHVsbCAqIGR0O1xuICAgICAgICB0aGlzLnZ5VmVsICs9IChkeSAvIE1hdGgubWF4KDEsIGRpc3QpKSAqIHB1bGwgKiBkdDtcblxuICAgICAgICB0aGlzLnNvaVRpbWVyWWVhcnMgKz0gZHQ7XG5cbiAgICAgICAgLy8gUmVjb3JkIHBsYW5ldGFyeSBzY2llbmNlIG9udG8gOC10cmFjayB0YXBlIHdoaWxlIGluc2lkZSBTT0khXG4gICAgICAgIHRoaXMucmVjb3JkRmx5YnlTY2llbmNlKHBsYW5ldC5pZCwgZHQpO1xuXG4gICAgICAgIC8vIEFwcGx5IHRoZSBHcmF2aXR5LUFzc2lzdCBTbGluZ3Nob3QgYm9vc3QgbmVhciBjbG9zZXN0IGFwcHJvYWNoXG4gICAgICAgIGlmICghdGhpcy5zb2lTbGluZ3Nob3RBcHBsaWVkLmhhcyhwbGFuZXQuaWQpICYmIChkaXN0IDwgcGxhbmV0LnNvaVJhZGl1cyAqIDAuNzIgfHwgdGhpcy5zb2lUaW1lclllYXJzID4gMC4wOCkpIHtcbiAgICAgICAgICB0aGlzLmFwcGx5R3Jhdml0eUFzc2lzdChwbGFuZXQuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5pblNvaU9mID0gYWN0aXZlU29pO1xuXG4gICAgLy8gR2VudGxlIGNydWlzZSBzY2llbmNlIGNhcHR1cmUgd2hlbiBTY2llbmNlIFN1aXRlIGlzIE9OIGFuZCBoZWFsdGh5XG4gICAgaWYgKCFhY3RpdmVTb2kgJiYgdGhpcy5zdWJzeXN0ZW1zLnNjaWVuY2UgJiYgIXRoaXMuYnJvd25vdXQgJiYgdGhpcy50YXBlUGVyY2VudCA8IDEwMCkge1xuICAgICAgY29uc3QgcmF0ZSA9IHRoaXMuY29sZFBlbmFsdHkgPyAyLjUgOiA2LjA7XG4gICAgICB0aGlzLnRhcGVQZXJjZW50ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRhcGVQZXJjZW50ICsgcmF0ZSAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgaGVhZGluZyAmIGRpc3BsYXllZCBzcGVlZCAoa20vcylcbiAgICB0aGlzLmhlYWRpbmdSYWQgPSBNYXRoLmF0YW4yKHRoaXMudnlWZWwsIHRoaXMudnhWZWwpO1xuICAgIGNvbnN0IHdvcmxkU3BlZWQgPSBNYXRoLmh5cG90KHRoaXMudnhWZWwsIHRoaXMudnlWZWwpO1xuICAgIHRoaXMuc3BlZWRLbVMgPSBNYXRoLnJvdW5kKCg4LjUgKyB3b3JsZFNwZWVkICogMC4xNCArIHRoaXMuZ3Jhdml0eUJvbnVzS21TKSAqIDEwKSAvIDEwO1xuICAgIGlmICh0aGlzLnNwZWVkS21TID4gdGhpcy5wZWFrU3BlZWRLbVMpIHRoaXMucGVha1NwZWVkS21TID0gdGhpcy5zcGVlZEttUztcblxuICAgIC8vIFJlY29yZCB0cmFpbCBwb2x5bGluZVxuICAgIHRoaXMudHJhaWxTYW1wbGVBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy50cmFpbFNhbXBsZUFjY3VtID49IDAuMDMpIHtcbiAgICAgIHRoaXMudHJhaWxTYW1wbGVBY2N1bSA9IDA7XG4gICAgICB0aGlzLnRyYWlsLnB1c2goeyB4OiB0aGlzLnZ4UG9zLCB5OiB0aGlzLnZ5UG9zLCBib29zdDogYWN0aXZlU29pICE9PSBudWxsIH0pO1xuICAgICAgaWYgKHRoaXMudHJhaWwubGVuZ3RoID4gNzAwKSB0aGlzLnRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgSW50ZXJzdGVsbGFyIFNwYWNlIGNvbXBsZXRpb24hXG4gICAgY29uc3QgZGlzdEZyb21TdW4gPSBNYXRoLmh5cG90KHRoaXMudnhQb3MsIHRoaXMudnlQb3MpO1xuICAgIGlmIChkaXN0RnJvbVN1biA+PSBJTlRFUlNURUxMQVJfV09STERfUkFESVVTICYmIHRoaXMudmlzaXRlZFBsYW5ldHMuaW5jbHVkZXMoJ25lcHR1bmUnKSkge1xuICAgICAgdGhpcy5jb21wbGV0ZUdyYW5kVG91cigpO1xuICAgIH0gZWxzZSBpZiAoZGlzdEZyb21TdW4gPj0gSU5URVJTVEVMTEFSX1dPUkxEX1JBRElVUyArIDQ1ICYmICF0aGlzLnZpc2l0ZWRQbGFuZXRzLmluY2x1ZGVzKCduZXB0dW5lJykpIHtcbiAgICAgIC8vIFNhZmV0eSBuZXQ6IGlmIHBsYXllciBmbGV3IGNvbXBsZXRlbHkgcGFzdCBOZXB0dW5lIHdpdGhvdXQgdmlzaXRpbmcgaXQsIGdlbnRseSBudWRnZS93YXJuXG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1x1MjZBMFx1RkUwRiBEcmlmdGVkIHBhc3Qgb3V0ZXIgcGxhbmV0cyEgVGFwIFwiSlBMIEFpbVwiICYgQ291cnNlIENvcnJlY3QgYmFjayB0b3dhcmQgdGFyZ2V0LicsICdkYW5nZXInKTtcbiAgICAgIHRoaXMudGltZVdhcnAgPSAwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkRmx5YnlTY2llbmNlKHBsYW5ldElkOiBQbGFuZXRJZCwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJyb3dub3V0KSByZXR1cm47XG4gICAgY29uc3QgcGxhbmV0ID0gUExBTkVUX0JZX0lEW3BsYW5ldElkXTtcbiAgICBjb25zdCBjYW1BY3RpdmUgPSB0aGlzLnN1YnN5c3RlbXMuY2FtZXJhcztcbiAgICBjb25zdCBzY2lBY3RpdmUgPSB0aGlzLnN1YnN5c3RlbXMuc2NpZW5jZTtcbiAgICBpZiAoIWNhbUFjdGl2ZSAmJiAhc2NpQWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCBjb2xkRmFjdG9yID0gdGhpcy5jb2xkUGVuYWx0eSA/IDAuNTUgOiAxLjA7XG4gICAgY29uc3QgZmlsbFJhdGUgPSAoKGNhbUFjdGl2ZSA/IDE0MCA6IDApICsgKHNjaUFjdGl2ZSA/IDg1IDogMCkpICogY29sZEZhY3RvcjtcbiAgICB0aGlzLnRhcGVQZXJjZW50ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRhcGVQZXJjZW50ICsgZmlsbFJhdGUgKiBkdCk7XG5cbiAgICAvLyBVbmxvY2sgcGxhbmV0IGRpc2NvdmVyaWVzIG9udG8gdGhlIHRhcGVcbiAgICBmb3IgKGNvbnN0IGRpc2Mgb2YgcGxhbmV0LmRpc2NvdmVyaWVzKSB7XG4gICAgICBjb25zdCBrZXkgPSBgJHtwbGFuZXRJZH06JHtkaXNjfWA7XG4gICAgICBpZiAoIXRoaXMuY29sbGVjdGVkRGlzY292ZXJpZXMuaGFzKGtleSkpIHtcbiAgICAgICAgdGhpcy5jb2xsZWN0ZWREaXNjb3Zlcmllcy5hZGQoa2V5KTtcbiAgICAgICAgdGhpcy5wZW5kaW5nRGlzY292ZXJpZXMucHVzaChgJHtwbGFuZXQubmFtZX06ICR7ZGlzY31gKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0YXBlQ2FwdHVyZScsIHBsYW5ldElkLCBkaXNjKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHBsYW5ldElkID09PSAnanVwaXRlcicgJiYgIXRoaXMudHJpZ2dlcmVkV2l6YXJkcy5oYXMoJ3RhcGVfYW5kX2RlbGF5JykgJiYgdGhpcy50YXBlUGVyY2VudCA+PSAyNSkge1xuICAgICAgdGhpcy50cmlnZ2VyZWRXaXphcmRzLmFkZCgndGFwZV9hbmRfZGVsYXknKTtcbiAgICAgIHRoaXMuZW1pdCgnd2l6YXJkJywgJ3RhcGVfYW5kX2RlbGF5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUdyYXZpdHlBc3Npc3QocGxhbmV0SWQ6IFBsYW5ldElkKTogdm9pZCB7XG4gICAgdGhpcy5zb2lTbGluZ3Nob3RBcHBsaWVkLmFkZChwbGFuZXRJZCk7XG4gICAgY29uc3QgcGxhbmV0ID0gUExBTkVUX0JZX0lEW3BsYW5ldElkXTtcblxuICAgIGlmICghdGhpcy52aXNpdGVkUGxhbmV0cy5pbmNsdWRlcyhwbGFuZXRJZCkpIHtcbiAgICAgIHRoaXMudmlzaXRlZFBsYW5ldHMucHVzaChwbGFuZXRJZCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwMDtcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIEdyYW5kIFRvdXIgbGVnIGlmIHRoaXMgd2FzIG91ciBjdXJyZW50IHRhcmdldFxuICAgIGlmICh0aGlzLnRhcmdldExlZyA9PT0gcGxhbmV0SWQpIHtcbiAgICAgIHRoaXMubGVnSW5kZXggPSBNYXRoLm1pbihHUkFORF9UT1VSX1NFUVVFTkNFLmxlbmd0aCAtIDEsIHRoaXMubGVnSW5kZXggKyAxKTtcbiAgICB9XG5cbiAgICAvLyBBcHBseSBwaHlzaWNhbCBzcGVlZCBzdXJnZSAmIGJlbmQgdmVsb2NpdHkgdG93YXJkIHRoZSBuZXh0IG91dGVyIHBsYW5ldCFcbiAgICB0aGlzLmdyYXZpdHlCb251c0ttUyArPSBwbGFuZXQuZ3Jhdml0eUJvb3N0S21TO1xuICAgIGNvbnN0IG5leHRTb2wgPSB0aGlzLmNvbXB1dGVPcHRpbWFsQnVybigpO1xuICAgIC8vIEJlbmQgVm95YWdlciBjbG9zZWx5IGFsb25nIHRoZSBzbGluZ3Nob3QgZXhpdCB2ZWN0b3IgKHdpdGggYSBzbWFsbCB+M1x1MDBCMCBwbGF5ZXIgdHdlYWsgb3Bwb3J0dW5pdHkpXG4gICAgY29uc3QgZXhpdEFuZ2xlID0gbmV4dFNvbC5hbmdsZURlZyArICh0aGlzLnRhcmdldExlZyA9PT0gJ2ludGVyc3RlbGxhcicgPyAwIDogMi41KTtcbiAgICBjb25zdCBleGl0ViA9IHRoaXMuZ2V0Q2FuZGlkYXRlVmVsb2NpdHkoZXhpdEFuZ2xlLCBuZXh0U29sLnRocnVzdFBjdCk7XG4gICAgdGhpcy52eFZlbCA9IGV4aXRWLnZ4O1xuICAgIHRoaXMudnlWZWwgPSBleGl0Vi52eTtcbiAgICB0aGlzLmhlYWRpbmdSYWQgPSBNYXRoLmF0YW4yKHRoaXMudnlWZWwsIHRoaXMudnhWZWwpO1xuXG4gICAgLy8gUHJlLXNldCBhaW0gc2xpZGVycyB0byB0aGUgbmV3IG91dGdvaW5nIGhlYWRpbmcgc28gQ291cnNlIENvcnJlY3Rpb24gaXMgaW50dWl0aXZlXG4gICAgdGhpcy5haW1BbmdsZURlZyA9IE1hdGgucm91bmQoZXhpdEFuZ2xlICogMikgLyAyO1xuICAgIHRoaXMuYWltVGhydXN0UGN0ID0gTWF0aC5yb3VuZChuZXh0U29sLnRocnVzdFBjdCk7XG4gICAgdGhpcy51cGRhdGVQcmVkaWN0aW9uKCk7XG5cbiAgICB0aGlzLmVtaXQoJ3NsaW5nc2hvdCcsIHBsYW5ldElkLCBwbGFuZXQuZ3Jhdml0eUJvb3N0S21TLCB0aGlzLnZ4UG9zLCB0aGlzLnZ5UG9zKTtcbiAgICBjb25zdCBuZXh0TmFtZSA9IHRoaXMudGFyZ2V0TGVnID09PSAnaW50ZXJzdGVsbGFyJyA/ICdJTlRFUlNURUxMQVIgU1BBQ0UnIDogUExBTkVUX0JZX0lEW3RoaXMudGFyZ2V0TGVnXS5uYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5lbWl0KFxuICAgICAgJ3RvYXN0JyxcbiAgICAgIGBcdTI3MjggJHtwbGFuZXQubmFtZS50b1VwcGVyQ2FzZSgpfSBHUkFWSVRZIEFTU0lTVCEgKyR7cGxhbmV0LmdyYXZpdHlCb29zdEttUy50b0ZpeGVkKDEpfSBrbS9zIFx1MjE5MiBTbGluZ3Nob3R0aW5nIHRvICR7bmV4dE5hbWV9IWAsXG4gICAgICAnZ29sZCcsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVHcmFuZFRvdXIoKTogdm9pZCB7XG4gICAgLy8gQXV0by1jcmVkaXQgYW55IHVucGxheWVkIHRhcGUgZGlzY292ZXJpZXMgb24gdmljdG9yeSBzbyBwbGF5ZXIgZ2V0cyBmdWxsIGNyZWRpdFxuICAgIGlmICh0aGlzLnRhcGVQZXJjZW50ID4gMCB8fCB0aGlzLnBlbmRpbmdEaXNjb3Zlcmllcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy50YXBlUGVyY2VudCAqIDggKyB0aGlzLnBlbmRpbmdEaXNjb3Zlcmllcy5sZW5ndGggKiAxNTApO1xuICAgICAgdGhpcy50YXBlUGVyY2VudCA9IDA7XG4gICAgICB0aGlzLnBlbmRpbmdEaXNjb3ZlcmllcyA9IFtdO1xuICAgIH1cbiAgICB0aGlzLnNjb3JlICs9IDEwMDA7IC8vIEdyYW5kIFRvdXIgSW50ZXJzdGVsbGFyIENvbXBsZXRpb24gQm9udXNcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuXG4gICAgaWYgKCF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdnb2xkZW5fcmVjb3JkJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlcmVkV2l6YXJkcy5hZGQoJ2dvbGRlbl9yZWNvcmQnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCd2aWN0b3J5Jyk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBNaXNzaW9uU25hcHNob3Qge1xuICAgIGNvbnN0IGVhcnRoUG9zID0gZ2V0UGxhbmV0UG9zaXRpb24oUExBTkVUX0JZX0lELmVhcnRoLCB0aGlzLm1pc3Npb25ZZWFyKTtcbiAgICBjb25zdCBkaXN0QVUgPSB3b3JsZFJhZGl1c1RvQVUoTWF0aC5oeXBvdCh0aGlzLnZ4UG9zLCB0aGlzLnZ5UG9zKSk7XG4gICAgY29uc3QgbGlnaHREZWxheU1pbiA9IGNvbXB1dGVMaWdodERlbGF5TWludXRlcyh0aGlzLnZ4UG9zLCB0aGlzLnZ5UG9zLCBlYXJ0aFBvcy54LCBlYXJ0aFBvcy55KTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGF1bmNoZWQ6IHRoaXMubGF1bmNoZWQsXG4gICAgICBtaXNzaW9uWWVhcjogdGhpcy5taXNzaW9uWWVhcixcbiAgICAgIGRpc3RhbmNlQVU6IGRpc3RBVSxcbiAgICAgIHNwZWVkS21TOiB0aGlzLnNwZWVkS21TLFxuICAgICAgcGVha1NwZWVkS21TOiB0aGlzLnBlYWtTcGVlZEttUyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIHRpbWVXYXJwOiB0aGlzLnRpbWVXYXJwLFxuICAgICAgdGFyZ2V0TGVnOiB0aGlzLnRhcmdldExlZyxcbiAgICAgIHZpc2l0ZWRQbGFuZXRzOiBbLi4udGhpcy52aXNpdGVkUGxhbmV0c10sXG4gICAgICBydGdBdmFpbGFibGVXOiB0aGlzLnJ0Z0F2YWlsYWJsZVcsXG4gICAgICBydGdVc2VkVzogdGhpcy5ydGdVc2VkVyxcbiAgICAgIGJyb3dub3V0OiB0aGlzLmJyb3dub3V0LFxuICAgICAgY29sZFBlbmFsdHk6IHRoaXMuY29sZFBlbmFsdHksXG4gICAgICBzdWJzeXN0ZW1zOiB7IC4uLnRoaXMuc3Vic3lzdGVtcyB9LFxuICAgICAgdGFwZVBlcmNlbnQ6IHRoaXMudGFwZVBlcmNlbnQsXG4gICAgICBwZW5kaW5nRGlzY292ZXJpZXM6IFsuLi50aGlzLnBlbmRpbmdEaXNjb3Zlcmllc10sXG4gICAgICBsaWdodERlbGF5TWluLFxuICAgICAgYWN0aXZlUHVsc2VzOiB0aGlzLnJhZGlvUHVsc2VzLmxlbmd0aCxcbiAgICAgIGluU29pT2Y6IHRoaXMuaW5Tb2lPZixcbiAgICAgIHRyYWplY3RvcnlMb2NrZWQ6IHRoaXMudHJhamVjdG9yeUxvY2tlZCxcbiAgICAgIGFpbUFuZ2xlRGVnOiB0aGlzLmFpbUFuZ2xlRGVnLFxuICAgICAgYWltVGhydXN0UGN0OiB0aGlzLmFpbVRocnVzdFBjdCxcbiAgICAgIGNhbWVyYU1vZGU6IHRoaXMuY2FtZXJhTW9kZSxcbiAgICAgIHZveWFnZXJYOiB0aGlzLnZ4UG9zLFxuICAgICAgdm95YWdlclk6IHRoaXMudnlQb3MsXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtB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LENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixjQUFNLElBQUksSUFBSSxZQUFZO0FBQzFCLGVBQU87QUFBQSxVQUNMLFFBQVEsRUFBRTtBQUFBLFVBQ1YsT0FBTyxFQUFFO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixHQUFHLEtBQUssTUFBTSxFQUFFLFdBQVcsRUFBRSxJQUFJO0FBQUEsWUFDakMsR0FBRyxLQUFLLE1BQU0sRUFBRSxXQUFXLEVBQUUsSUFBSTtBQUFBLFlBQ2pDLElBQUksS0FBSyxNQUFNLEVBQUUsYUFBYSxHQUFHLElBQUk7QUFBQSxZQUNyQyxVQUFVLEVBQUU7QUFBQSxZQUNaLFdBQVcsRUFBRTtBQUFBLFVBQ2Y7QUFBQSxVQUNBLGFBQWEsS0FBSyxNQUFNLEVBQUUsY0FBYyxHQUFHLElBQUk7QUFBQSxVQUMvQyxVQUFVLEVBQUU7QUFBQSxVQUNaLGVBQWUsRUFBRTtBQUFBLFVBQ2pCLFVBQVUsRUFBRTtBQUFBLFVBQ1osYUFBYSxLQUFLLE1BQU0sRUFBRSxXQUFXO0FBQUEsVUFDckMsY0FBYyxFQUFFLGVBQWU7QUFBQSxVQUMvQixXQUFXLElBQUksWUFBWTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxjQUFNLFlBQVksS0FBSztBQUFBLE1BQ3pCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxZQUFZLENBQUM7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksWUFBWSxDQUFDO0FBQUEsTUFDbkI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWEsSUFBSTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsWUFBSSxJQUFJLFlBQVksRUFBRyxLQUFJLFdBQVc7QUFDdEMsWUFBSSxnQkFBZ0I7QUFDcEIsWUFBSSxtQkFBbUI7QUFDdkIsWUFBSSxZQUFZO0FBQ2hCLGNBQU0sWUFBWSxLQUFLO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAibSIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgInNwZWVkIiwgIlBoYXNlciJdCn0K
