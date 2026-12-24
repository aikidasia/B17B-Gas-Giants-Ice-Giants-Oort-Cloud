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

  // src/data/dimensions.ts
  var DIMENSIONS = [
    {
      id: "temperature",
      index: 1,
      title: "Surface Temperature",
      question: "Sort from Coldest to Hottest Average Surface",
      lowLabel: "COLDEST",
      highLabel: "HOTTEST",
      unit: "\xB0C",
      curatorTool: "Infrared Spectrometer",
      introPopup: {
        kicker: "DIMENSION 01 \u2022 THERMAL PHYSICS",
        title: "Distance Isn\u2019t Everything!",
        body: "You might guess the planet closest to the Sun is always the hottest. Watch closely for atmospheres that trigger a [[greenhouse_effect|Greenhouse Effect]]!",
        tip: "Read each card\u2019s clue before placing it on the Balance Scale Fulcrum from Coldest (left) to Hottest (right)."
      },
      cards: [
        {
          worldId: "triton",
          clue: "Frozen nitrogen-ice moon orbiting far-off Neptune.",
          exactValue: -235,
          displayValue: "-235 \xB0C",
          gaugeRatio: 0.08,
          funFact: "Coldest measured surface in the Solar System \u2014 nitrogen freezes solid!"
        },
        {
          worldId: "mercury",
          clue: "Closest to the Sun, but almost no air to hold heat at night.",
          exactValue: 167,
          displayValue: "+167 \xB0C",
          gaugeRatio: 0.56,
          funFact: "Swings from +430 \xB0C in daylight to -180 \xB0C at night."
        },
        {
          worldId: "venus",
          clue: "Second from the Sun, wrapped in a thick 96% CO\u2082 blanket.",
          exactValue: 464,
          displayValue: "+464 \xB0C",
          gaugeRatio: 1,
          funFact: "Hot enough to melt lead \u2014 day and night, all year round!"
        }
      ],
      mechanism: {
        title: "Runaway Greenhouse Trapping",
        subtitle: "Why Venus Out-Bakes Closer Mercury",
        diagramType: "greenhouse",
        scientistNotes: "Even though Mercury orbits nearly twice as close to the Sun, it has virtually no atmosphere, so heat escapes straight back into space every night. Venus is wrapped in an ultra-dense carbon dioxide blanket that drives a [[greenhouse_effect|Runaway Greenhouse Effect]], trapping outgoing infrared heat until its surface stays hotter than a pizza oven at +464 \xB0C.",
        realWorldConnection: "On Earth, a mild greenhouse effect keeps oceans liquid instead of frozen \u2014 and tracking carbon dioxide levels helps climate scientists keep Earth\u2019s energy budget balanced."
      }
    },
    {
      id: "density",
      index: 2,
      title: "Bulk Density",
      question: "Sort from Least Dense (Floats!) to Densest World",
      lowLabel: "LEAST DENSE",
      highLabel: "DENSEST",
      unit: "g/cm\xB3",
      curatorTool: "Gravimetric Density Scanner",
      introPopup: {
        kicker: "DIMENSION 02 \u2022 PLANETARY INTERIORS",
        title: "Could a Giant Planet Float?",
        body: "[[bulk_density|Bulk Density]] measures how tightly a world\u2019s mass is packed. Water has a density of 1.0 g/cm\xB3 \u2014 anything less dense would float in a giant bathtub!",
        tip: "Compare fluffy gas worlds against rocky planets with heavy metallic cores."
      },
      cards: [
        {
          worldId: "saturn",
          clue: "Huge hydrogen-helium giant with lighter internal compression.",
          exactValue: 0.687,
          displayValue: "0.687 g/cm\xB3",
          gaugeRatio: 0.12,
          funFact: "Less dense than liquid water (1.0 g/cm\xB3) \u2014 Saturn would float!"
        },
        {
          worldId: "jupiter",
          clue: "318\xD7 Earth\u2019s mass squeezes its hydrogen gas much tighter.",
          exactValue: 1.33,
          displayValue: "1.33 g/cm\xB3",
          gaugeRatio: 0.28,
          funFact: "Extreme weight compresses Jupiter\u2019s gas into liquid metallic hydrogen."
        },
        {
          worldId: "mars",
          clue: "Smaller rocky planet with a lighter, less compressed core.",
          exactValue: 3.93,
          displayValue: "3.93 g/cm\xB3",
          gaugeRatio: 0.72,
          funFact: "Made of silicate rock and a smaller iron-sulfide core."
        },
        {
          worldId: "earth",
          clue: "Large iron-nickel core squeezed tight by strong self-gravity.",
          exactValue: 5.51,
          displayValue: "5.51 g/cm\xB3",
          gaugeRatio: 1,
          funFact: "Densest planet in the Solar System \u2014 beating even iron-rich Mercury!"
        }
      ],
      mechanism: {
        title: "Core Iron Fraction & Hydrogen Compressibility",
        subtitle: "Why Saturn Floats While Earth Sinks Like Iron",
        diagramType: "density",
        scientistNotes: "Earth tops the density chart thanks to its huge [[core_iron_fraction|Core Iron Fraction]] plus gravitational self-compression squeezing its interior. Meanwhile, Saturn is mostly lightweight hydrogen gas, and because it has less mass than Jupiter, [[hydrogen_compressibility|Hydrogen Compressibility]] doesn\u2019t crush it as tightly \u2014 leaving its average density at 0.687 g/cm\xB3, lighter than water!",
        realWorldConnection: "Ships made of steel float for the same bulk-density reason: hollow air inside lowers the ship\u2019s average density below water\u2019s 1.0 g/cm\xB3."
      }
    },
    {
      id: "rotation",
      index: 3,
      title: "Rotation Speed",
      question: "Sort from Slowest Spin (Longest Day) to Fastest Spin",
      lowLabel: "SLOWEST SPIN",
      highLabel: "FASTEST SPIN",
      unit: "Spin Rate",
      curatorTool: "Doppler Spin Radar",
      introPopup: {
        kicker: "DIMENSION 03 \u2022 SPIN DYNAMICS",
        title: "Fastest & Slowest Planetary Days",
        body: "As giant clouds of gas collapsed into planets, [[angular_momentum|Angular Momentum]] made them spin faster \u2014 unless ancient collisions or solar tides braked them!",
        tip: "Slowest rotation (longest day) goes on the left; fastest whirlwind spin goes on the right."
      },
      cards: [
        {
          worldId: "venus",
          clue: "Spins backward so slowly that one day is longer than its year!",
          exactValue: 1,
          // 1 / 243 days (slowest)
          displayValue: "243 Earth days",
          gaugeRatio: 0.06,
          funFact: "Rotates retrograde (backwards) \u2014 the Sun rises in the west!"
        },
        {
          worldId: "mars",
          clue: "Rocky world with a day almost identical to Earth\u2019s.",
          exactValue: 23.4,
          // ~24h 37m
          displayValue: "24h 37m",
          gaugeRatio: 0.42,
          funFact: 'Mars rovers run on "Sols" \u2014 just 37 minutes longer than an Earth day.'
        },
        {
          worldId: "saturn",
          clue: "Rapidly spinning gas giant noticeably flattened at its poles.",
          exactValue: 54,
          // 10h 33m
          displayValue: "10h 33m",
          gaugeRatio: 0.86,
          funFact: "Fast spin bulges Saturn\u2019s equator nearly 10% wider than its poles."
        },
        {
          worldId: "jupiter",
          clue: "Colossal gas giant completing a full turn in under 10 hours!",
          exactValue: 60.5,
          // 9h 55m
          displayValue: "9h 55m",
          gaugeRatio: 1,
          funFact: "Fastest-spinning planet \u2014 cloud tops race at ~45,000 km/h!"
        }
      ],
      mechanism: {
        title: "Angular Momentum Conservation & Braking",
        subtitle: "Why Massive Jupiter Completes a Day in Under 10 Hours",
        diagramType: "rotation",
        scientistNotes: "Jupiter pulled in a colossal swirling disk of gas during its birth. By [[angular_momentum|Angular Momentum]] conservation, pulling all that mass inward sped up its spin dramatically \u2014 just like a figure skater pulling in their arms. In contrast, Venus\u2019s ultra-thick atmosphere and solar gravitational tides acted like brakes over billions of years, slowing its spin to a 243-day crawl.",
        realWorldConnection: "Try spinning gently on a swivel chair with arms outstretched, then tuck your arms in \u2014 you\u2019ll instantly speed up from the exact same physics!"
      }
    },
    {
      id: "mountain",
      index: 4,
      title: "Tallest Mountain Peak",
      question: "Sort from Shortest Peak to Tallest Solar System Volcano",
      lowLabel: "SHORTEST PEAK",
      highLabel: "TALLEST PEAK",
      unit: "km",
      curatorTool: "Orbital Laser Altimeter",
      introPopup: {
        kicker: "DIMENSION 04 \u2022 PLANETARY GEOLOGY",
        title: "How High Can a Mountain Grow?",
        body: "On Earth, moving [[plate_tectonics|Plate Tectonics]] and strong gravity limit how tall a volcano can pile up. On smaller worlds, rock can climb into the stratosphere!",
        tip: "Compare famous peaks from Earth, Venus, Mars, and even the asteroid belt."
      },
      cards: [
        {
          worldId: "ceres",
          clue: "Ahuna Mons \u2014 an icy cryo-volcano on a tiny asteroid-belt dwarf.",
          exactValue: 4,
          displayValue: "4.0 km",
          gaugeRatio: 0.18,
          funFact: "Built by salty mud and ice erupting onto Ceres\u2019s surface!"
        },
        {
          worldId: "earth",
          clue: "Mt. Everest rises 8.85 km above sea level (Mauna Kea ~10.2 km base-to-peak).",
          exactValue: 8.85,
          displayValue: "8.85 km",
          gaugeRatio: 0.4,
          funFact: "Earth\u2019s strong gravity and erosion cap mountain heights."
        },
        {
          worldId: "venus",
          clue: "Maxwell Montes \u2014 towering mountain range pushed up by crustal folding.",
          exactValue: 11,
          displayValue: "11.0 km",
          gaugeRatio: 0.54,
          funFact: 'Capped with metallic "snow" of lead and bismuth sulfide!'
        },
        {
          worldId: "mars",
          clue: "Olympus Mons \u2014 a shield volcano nearly 3\xD7 taller than Mt. Everest!",
          exactValue: 21.9,
          displayValue: "21.9 km",
          gaugeRatio: 1,
          funFact: "As wide as Arizona \u2014 its summit pokes above most of Mars\u2019s air!"
        }
      ],
      mechanism: {
        title: "Low Gravity & Stationary Crust Hotspots",
        subtitle: "How Mars Built Olympus Mons 21.9 km Tall",
        diagramType: "mountain",
        scientistNotes: "Mars has two superpowers for growing mega-volcanoes: its gravity is only 38% of Earth\u2019s (so giant rock stacks don\u2019t sag under their own weight), and Mars lacks active [[plate_tectonics|Plate Tectonics]]. Because the Martian crust stayed parked over one magma plume for hundreds of millions of years, lava piled straight up in the exact same spot.",
        realWorldConnection: "On Earth, the Pacific tectonic plate drifts over a magma hotspot \u2014 that\u2019s why Hawaii is a long chain of medium islands instead of one single mega-volcano!"
      }
    },
    {
      id: "canyon",
      index: 5,
      title: "Deepest Canyon / Rift",
      question: "Sort from Shallowest to Deepest Planetary Chasm",
      lowLabel: "SHALLOWEST",
      highLabel: "DEEPEST",
      unit: "km deep",
      curatorTool: "Radar Topography Mapper",
      introPopup: {
        kicker: "DIMENSION 05 \u2022 TECTONIC CHASMS",
        title: "Rivers vs. Planet-Splitting Rifts",
        body: "Water carved the Grand Canyon, but the Solar System\u2019s most extreme chasms were torn open by [[crustal_rifting|Crustal Rifting]] and plunging tectonic plates!",
        tip: "Compare famous canyons and trenches from shallowest to deepest."
      },
      cards: [
        {
          worldId: "earth",
          clue: "Grand Canyon (continental river gorge carved by the Colorado River).",
          exactValue: 1.8,
          displayValue: "1.8 km",
          gaugeRatio: 0.16,
          funFact: "Carved over ~6 million years by flowing water and uplift."
        },
        {
          worldId: "mercury",
          clue: "Great Valley \u2014 a giant trough buckled when Mercury\u2019s iron core shrank.",
          exactValue: 3,
          displayValue: "3.0 km",
          gaugeRatio: 0.3,
          funFact: "Over 1,000 km long, formed as Mercury cooled and wrinkled!"
        },
        {
          worldId: "mars",
          clue: "Valles Marineris \u2014 a colossal 4,000 km tectonic rift scar across Mars.",
          exactValue: 7,
          displayValue: "7.0 km",
          gaugeRatio: 0.66,
          funFact: "Long enough to stretch from New York to Los Angeles!"
        },
        {
          worldId: "pluto",
          clue: "Wait \u2014 Earth\u2019s Mariana Trench is 11 km deep! Compare Pluto\u2019s icy Tartarus Dorsa vs. Valles Marineris? Here, Neptune\u2019s ocean-trench rival: Earth\u2019s Mariana Trench!",
          exactValue: 11,
          displayValue: "11.0 km",
          gaugeRatio: 1,
          funFact: "Wait \u2014 let\u2019s use real distinct worlds so no planet repeats in one round!"
        }
      ],
      mechanism: {
        title: "Crustal Stretching & Subduction Rifting",
        subtitle: "How Tectonic Forces Rip Open Kilometer-Deep Chasms",
        diagramType: "canyon",
        scientistNotes: "Valles Marineris on Mars wasn\u2019t carved by a river \u2014 it was ripped open by [[crustal_rifting|Crustal Rifting]] when the nearby Tharsis volcanic bulge swelled and stretched the crust until it cracked 7 km deep. On Earth, active [[plate_tectonics|Plate Tectonics]] dives one ocean slab beneath another to form the 11 km-deep Mariana Trench!",
        realWorldConnection: "Africa\u2019s Great Rift Valley is a real-life version of crustal stretching happening right now \u2014 slowly splitting East Africa apart over millions of years."
      }
    },
    {
      id: "gravity",
      index: 6,
      title: "Surface Gravity",
      question: "Sort from Weakest Pull to Strongest Gravity",
      lowLabel: "WEAKEST PULL",
      highLabel: "STRONGEST PULL",
      unit: "m/s\xB2",
      curatorTool: "Accelerometer Probe",
      introPopup: {
        kicker: "DIMENSION 06 \u2022 GRAVITATIONAL PULL",
        title: "Mass vs. Size: The Gravity Balance",
        body: "Surface gravity depends on BOTH mass and radius via the [[inverse_square_law|Inverse Square Law]]. A huge planet with puffier layers doesn\u2019t always have 100\xD7 Earth\u2019s gravity!",
        tip: "Sort from the lightest moon-bounce gravity to the heaviest gas-giant pull."
      },
      cards: [
        {
          worldId: "pluto",
          clue: "Tiny icy dwarf planet \u2014 a 45 kg student weighs less than 3 kg here!",
          exactValue: 0.62,
          displayValue: "0.62 m/s\xB2",
          gaugeRatio: 0.06,
          funFact: "Just 6% of Earth\u2019s gravity \u2014 you could jump over a house!"
        },
        {
          worldId: "moon",
          clue: "Earth\u2019s rocky satellite where Apollo astronauts bounded effortlessly.",
          exactValue: 1.62,
          displayValue: "1.62 m/s\xB2",
          gaugeRatio: 0.14,
          funFact: "About 1/6th of Earth\u2019s gravity."
        },
        {
          worldId: "earth",
          clue: "Our home benchmark: 1.00 g of steady downward pull.",
          exactValue: 9.81,
          displayValue: "9.81 m/s\xB2",
          gaugeRatio: 0.44,
          funFact: "Perfectly balanced to hold a breathable atmosphere and liquid seas."
        },
        {
          worldId: "jupiter",
          clue: "318\xD7 Earth\u2019s mass, though its wide radius spreads out the pull.",
          exactValue: 24.8,
          displayValue: "24.8 m/s\xB2",
          gaugeRatio: 1,
          funFact: "2.5\xD7 Earth\u2019s gravity at the cloud tops \u2014 you\u2019d feel 2.5\xD7 heavier!"
        }
      ],
      mechanism: {
        title: "Mass-to-Radius Ratio (Inverse Square Law)",
        subtitle: "Why Jupiter Has 318\xD7 Earth\u2019s Mass But Only 2.5\xD7 Its Surface Gravity",
        diagramType: "gravity",
        scientistNotes: "Gravity pulls harder when a planet has more mass, but weakens quickly with distance from the center according to the [[inverse_square_law|Inverse Square Law]] (g = G \xD7 Mass \xF7 Radius\xB2). Jupiter is 318 times more massive than Earth, yet its cloud tops sit 11 times farther from its core \u2014 dividing that gravity by 11\xB2 = 121 so surface gravity is just 2.5\xD7 Earth\u2019s!",
        realWorldConnection: "Engineers use the exact same gravity formula to calculate how strong spacecraft thrusters must be to land safely on the Moon vs. Mars."
      }
    },
    {
      id: "pressure",
      index: 7,
      title: "Atmospheric Pressure",
      question: "Sort from Near-Vacuum to Crushing Surface Pressure",
      lowLabel: "VACUUM",
      highLabel: "CRUSHING",
      unit: "bar",
      curatorTool: "Barometric Descent Sensor",
      introPopup: {
        kicker: "DIMENSION 07 \u2022 ATMOSPHERIC WEIGHT",
        title: "The Weight of an Ocean of Air",
        body: "[[atmospheric_pressure|Atmospheric Pressure]] is the total weight of air stacked above your head. Earth sea level is 1.0 bar \u2014 some worlds have practically zero, while one crushes titanium!",
        tip: "Sort from airless vacuum to deep-ocean-like surface pressure."
      },
      cards: [
        {
          worldId: "mercury",
          clue: "Scorched rock whose weak gravity & solar wind stripped away its air.",
          exactValue: 1e-7,
          displayValue: "~0 bar",
          gaugeRatio: 0.04,
          funFact: "Only a whisper-thin exosphere of atoms knocked off the rock."
        },
        {
          worldId: "mars",
          clue: "Thin CO\u2082 sky \u2014 less than 1% of Earth\u2019s air pressure.",
          exactValue: 6e-3,
          displayValue: "0.006 bar",
          gaugeRatio: 0.14,
          funFact: "So thin that liquid water instantly boils or freezes on the surface."
        },
        {
          worldId: "earth",
          clue: "Comfortable nitrogen-oxygen blanket supporting clouds and life.",
          exactValue: 1,
          displayValue: "1.0 bar",
          gaugeRatio: 0.34,
          funFact: "About 1 kilogram of air pushes on every square centimeter of your skin."
        },
        {
          worldId: "venus",
          clue: "Colossal CO\u2082 atmosphere pressing like 900 meters underwater!",
          exactValue: 92,
          displayValue: "92 bar",
          gaugeRatio: 1,
          funFact: "Crushed early robotic landers within minutes to two hours!"
        }
      ],
      mechanism: {
        title: "Atmospheric Mass & Gravity Retention",
        subtitle: "Why Venus Crushes Landers While Mars Barely Holds a Breeze",
        diagramType: "pressure",
        scientistNotes: "[[atmospheric_pressure|Atmospheric Pressure]] depends on how much gas a planet holds and how strongly gravity pulls it down. Venus outgassed massive volcanoes of heavy CO\u2082 with no liquid oceans to absorb it, stacking 92 times Earth\u2019s air mass overhead. Mars\u2019s weaker gravity and lost magnetic shield let the solar wind strip most of its ancient air away.",
        realWorldConnection: "Scuba divers feel pressure climb by +1 bar for every 10 meters they dive \u2014 standing on Venus feels like diving nearly a full kilometer beneath Earth\u2019s ocean!"
      }
    },
    {
      id: "orbit",
      index: 8,
      title: "Orbital Speed",
      question: "Sort from Slowest Outer Orbit to Fastest Inner Sprint",
      lowLabel: "SLOWEST ORBIT",
      highLabel: "FASTEST ORBIT",
      unit: "km/s",
      curatorTool: "Keplerian Telemetry Array",
      introPopup: {
        kicker: "DIMENSION 08 \u2022 ORBITAL MECHANICS",
        title: "Racing Around the Sun",
        body: "According to [[keplers_third_law|Kepler\u2019s Third Law]], the closer a planet orbits to the Sun, the harder solar gravity pulls \u2014 so it must race faster to avoid falling in!",
        tip: "Sort from the calm outer-system cruiser to the blistering inner-system sprinter."
      },
      cards: [
        {
          worldId: "neptune",
          clue: "30\xD7 farther from the Sun than Earth \u2014 takes 165 years per lap!",
          exactValue: 5.4,
          displayValue: "5.4 km/s",
          gaugeRatio: 0.12,
          funFact: "Completed only ONE full orbit since its discovery in 1846!"
        },
        {
          worldId: "jupiter",
          clue: "Middle-system giant cruising 5.2\xD7 farther from the Sun than Earth.",
          exactValue: 13.1,
          displayValue: "13.1 km/s",
          gaugeRatio: 0.3,
          funFact: "Takes nearly 12 Earth years to loop around the Sun once."
        },
        {
          worldId: "earth",
          clue: "Orbits 150 million km from the Sun at over 107,000 km/h!",
          exactValue: 29.8,
          displayValue: "29.8 km/s",
          gaugeRatio: 0.64,
          funFact: "Right now you are flying ~30 km every single second around the Sun!"
        },
        {
          worldId: "mercury",
          clue: "Hugs the Sun closely and completes a full year in just 88 days!",
          exactValue: 47.4,
          displayValue: "47.4 km/s",
          gaugeRatio: 1,
          funFact: "Fastest planet in the Solar System \u2014 nearly 9\xD7 faster than Neptune!"
        }
      ],
      mechanism: {
        title: "Kepler's Third Law & Solar Gravity",
        subtitle: "Why Inner Worlds Sprint While Outer Giants Glide",
        diagramType: "orbit",
        scientistNotes: "An orbit is a continuous balance between forward speed and the Sun\u2019s inward gravity. Near the Sun, gravity is intense, so Mercury must rocket at 47.4 km/s to stay aloft. Far out at Neptune, solar gravity is 900\xD7 weaker \u2014 so [[keplers_third_law|Kepler\u2019s Third Law]] sets Neptune\u2019s orbital speed to a leisurely 5.4 km/s.",
        realWorldConnection: "The International Space Station orbits close to Earth at 7.7 km/s (90 minutes per lap), while distant weather satellites orbit much higher and slower so they match Earth\u2019s 24-hour spin."
      }
    },
    {
      id: "tilt",
      index: 9,
      title: "Axial Tilt",
      question: "Sort from Upright Spin to Extreme Sideways Roll",
      lowLabel: "UPRIGHT (0\xB0)",
      highLabel: "SIDEWAYS (98\xB0)",
      unit: "\xB0",
      curatorTool: "Gyroscopic Axis Tracker",
      introPopup: {
        kicker: "DIMENSION 09 \u2022 SEASONS & IMPACTS",
        title: "Why Planets Lean",
        body: "[[axial_tilt|Axial Tilt]] gives planets their seasons. Most worlds tilt gently, but giant ancient collisions knocked one ice giant completely onto its side!",
        tip: "Sort from almost zero tilt (no seasons) to the wildest sideways roll."
      },
      cards: [
        {
          worldId: "mercury",
          clue: "Spins almost straight up-and-down \u2014 virtually zero seasons!",
          exactValue: 0.03,
          displayValue: "0.03\xB0",
          gaugeRatio: 0.05,
          funFact: "Permanently shadowed polar craters hide water ice right near the Sun!"
        },
        {
          worldId: "jupiter",
          clue: "Barely leans at all, keeping its cloud bands steady year-round.",
          exactValue: 3.1,
          displayValue: "3.1\xB0",
          gaugeRatio: 0.12,
          funFact: "Almost no seasonal change across its 12-year orbit."
        },
        {
          worldId: "earth",
          clue: "Gentle lean that creates spring, summer, autumn, and winter.",
          exactValue: 23.4,
          displayValue: "23.4\xB0",
          gaugeRatio: 0.36,
          funFact: "Our large Moon helps stabilize Earth\u2019s tilt for steady climates!"
        },
        {
          worldId: "uranus",
          clue: "Rolls on its side along its orbit with 42-year polar summers!",
          exactValue: 97.8,
          displayValue: "97.8\xB0",
          gaugeRatio: 1,
          funFact: "Its rings and moons orbit vertically like a cosmic bullseye!"
        }
      ],
      mechanism: {
        title: "Giant Protoplanetary Impact History",
        subtitle: "How a Cosmic Collision Knocked Uranus Sideways",
        diagramType: "tilt",
        scientistNotes: "Planets formed spinning roughly upright from the same flat solar nebula. Scientists think Uranus suffered one or more colossal impacts from Earth-sized protoplanets billions of years ago, knocking its [[axial_tilt|Axial Tilt]] to an astonishing 97.8\xB0 so each pole faces the Sun continuously for 42 Earth years at a time!",
        realWorldConnection: "Earth\u2019s 23.4\xB0 tilt is the real reason we have summer and winter \u2014 not distance from the Sun! In fact, Earth is slightly closer to the Sun in January."
      }
    },
    {
      id: "escape",
      index: 10,
      title: "Escape Velocity",
      question: "Sort from Easiest Liftoff to Deepest Gravity Well",
      lowLabel: "EASIEST LIFTOFF",
      highLabel: "DEEPEST WELL",
      unit: "km/s",
      curatorTool: "Launch Delta-V Calculator",
      introPopup: {
        kicker: "DIMENSION 10 \u2022 ROCKET PHYSICS",
        title: "Breaking Free Into Space",
        body: "[[escape_velocity|Escape Velocity]] is the speed a rocket needs to break completely free from a world\u2019s gravity well without falling back.",
        tip: "Final Dimension! Sort from the easiest dwarf-planet hop to the most extreme giant-planet escape."
      },
      cards: [
        {
          worldId: "ceres",
          clue: "Tiny asteroid-belt dwarf \u2014 a fast jet plane could nearly escape!",
          exactValue: 0.51,
          displayValue: "0.51 km/s",
          gaugeRatio: 0.05,
          funFact: "Just 510 meters per second \u2014 NASA\u2019s Dawn probe orbited it with gentle ion thrusters!"
        },
        {
          worldId: "moon",
          clue: "Small lunar gravity well \u2014 Apollo\u2019s tiny ascent module lifted off easily.",
          exactValue: 2.38,
          displayValue: "2.38 km/s",
          gaugeRatio: 0.12,
          funFact: "Less than a quarter of Earth\u2019s escape speed."
        },
        {
          worldId: "earth",
          clue: "Requires huge multi-stage rockets reaching 40,270 km/h to leave.",
          exactValue: 11.2,
          displayValue: "11.2 km/s",
          gaugeRatio: 0.34,
          funFact: "That\u2019s over 32 times the speed of sound!"
        },
        {
          worldId: "jupiter",
          clue: "Deepest planetary gravity well in the entire Solar System!",
          exactValue: 59.5,
          displayValue: "59.5 km/s",
          gaugeRatio: 1,
          funFact: "Over 5\xD7 Earth\u2019s escape speed \u2014 traps even lightweight hydrogen gas forever!"
        }
      ],
      mechanism: {
        title: "Gravitational Potential Well Depth",
        subtitle: "Why Giant Planets Hold Thick Hydrogen While Tiny Worlds Lose Their Air",
        diagramType: "escape",
        scientistNotes: "[[escape_velocity|Escape Velocity]] measures how deep a planet\u2019s gravity well is (v\u2091 = \u221A(2GM \xF7 R)). Because Jupiter\u2019s escape velocity is a staggering 59.5 km/s, even fast-moving hydrogen gas molecules cannot escape to space \u2014 which is why Jupiter kept a massive atmosphere while tiny Ceres (0.51 km/s) lost its gases long ago.",
        realWorldConnection: "Rocket engineers plan multi-stage rockets and Moon/Mars refueling bases specifically because escaping Earth\u2019s 11.2 km/s gravity well uses far more fuel than launching from the Moon\u2019s 2.38 km/s well!"
      }
    }
  ];
  DIMENSIONS[4].cards = [
    {
      worldId: "moon",
      clue: "Vallis Schr\xF6teri \u2014 a winding volcanic lava-channel valley on the Moon.",
      exactValue: 1,
      displayValue: "1.0 km",
      gaugeRatio: 0.12,
      funFact: "Carved by ancient rivers of super-hot flowing basalt lava!"
    },
    {
      worldId: "mercury",
      clue: "Great Valley \u2014 a giant trough buckled when Mercury\u2019s iron core shrank.",
      exactValue: 3,
      displayValue: "3.0 km",
      gaugeRatio: 0.32,
      funFact: "Over 1,000 km long, formed as Mercury cooled and wrinkled!"
    },
    {
      worldId: "mars",
      clue: "Valles Marineris \u2014 a colossal 4,000 km tectonic rift scar across Mars.",
      exactValue: 7,
      displayValue: "7.0 km",
      gaugeRatio: 0.68,
      funFact: "Deepest land canyon in the Solar System \u2014 stretches across a whole continent!"
    },
    {
      worldId: "earth",
      clue: "Mariana Trench \u2014 ocean floor dragged deep down by a diving tectonic plate.",
      exactValue: 11,
      displayValue: "11.0 km",
      gaugeRatio: 1,
      funFact: "Deeper than Mt. Everest is tall \u2014 hidden beneath the Pacific Ocean!"
    }
  ];

  // src/data/glossary.ts
  var GLOSSARY = {
    greenhouse_effect: {
      id: "greenhouse_effect",
      term: "Greenhouse Effect",
      definition: "When gases like carbon dioxide let sunlight in but trap outgoing heat (infrared energy) near a planet\u2019s surface.",
      analogy: "Like a parked car in the sun with its windows rolled up \u2014 heat gets in easily but cannot escape."
    },
    bulk_density: {
      id: "bulk_density",
      term: "Bulk Density",
      definition: "How tightly packed a planet\u2019s total mass is inside its total volume, measured in grams per cubic centimeter (g/cm\xB3).",
      analogy: "A bowling ball and a beach ball can be the same size, but the bowling ball has much higher density because its insides are packed heavier."
    },
    core_iron_fraction: {
      id: "core_iron_fraction",
      term: "Core Iron Fraction",
      definition: "The share of a rocky planet\u2019s mass made of dense iron and nickel sunk deep into its metallic core.",
      analogy: "Like a chocolate truffle with a heavy steel marble hidden at the center \u2014 the bigger the metal core, the denser the world."
    },
    hydrogen_compressibility: {
      id: "hydrogen_compressibility",
      term: "Hydrogen Compressibility",
      definition: "Hydrogen gas is super fluffy at low gravity, but under colossal weight (like inside Jupiter) it squeezes into dense liquid metal.",
      analogy: "A single pillow is light and airy, but stacking 1,000 pillows on top of it crushes the bottom pillow flat and dense."
    },
    angular_momentum: {
      id: "angular_momentum",
      term: "Angular Momentum",
      definition: "The spinning momentum of a rotating object. As a giant gas cloud shrinks to form a planet, it spins faster to conserve this momentum.",
      analogy: "Like an ice skater pulling their arms inward to spin dramatically faster."
    },
    plate_tectonics: {
      id: "plate_tectonics",
      term: "Plate Tectonics",
      definition: "The slow movement of giant slabs of a planet\u2019s outer crust floating over hotter rock below.",
      analogy: "Like conveyor-belt rafts drifting across a pool \u2014 on Earth, moving plates carry volcanoes away from hot magma plumes."
    },
    crustal_rifting: {
      id: "crustal_rifting",
      term: "Crustal Rifting",
      definition: "When a planet\u2019s rigid outer rock layer stretches and cracks apart under huge internal tension, opening a gigantic canyon.",
      analogy: "Like pulling the crust of a freshly baked loaf of bread apart until a deep split opens across the top."
    },
    inverse_square_law: {
      id: "inverse_square_law",
      term: "Inverse Square Law",
      definition: "Gravity grows stronger with more mass, but weakens rapidly as you move farther from a planet\u2019s center (by distance squared).",
      analogy: "Standing twice as far from a campfire makes its warmth feel four times weaker \u2014 gravity drops off the exact same way."
    },
    atmospheric_pressure: {
      id: "atmospheric_pressure",
      term: "Atmospheric Pressure",
      definition: "The total weight of all the air pressing down on every square centimeter of a planet\u2019s surface, measured in bars (Earth = 1 bar).",
      analogy: "Like diving deep in a swimming pool \u2014 the deeper the column of fluid above you, the stronger it squeezes."
    },
    keplers_third_law: {
      id: "keplers_third_law",
      term: "Kepler's Third Law",
      definition: "A law of orbital motion showing that planets closer to the Sun feel stronger gravity and must zip around much faster to stay in orbit.",
      analogy: "Like a coin spiraling faster and faster as it rolls closer to the center of a wishing-well funnel."
    },
    axial_tilt: {
      id: "axial_tilt",
      term: "Axial Tilt",
      definition: "The angle between a planet\u2019s spinning pole and straight up-and-down relative to its orbit around the Sun.",
      analogy: "Like a spinning top leaning slightly to one side \u2014 Uranus leans so far it practically rolls on its side!"
    },
    escape_velocity: {
      id: "escape_velocity",
      term: "Escape Velocity",
      definition: "The minimum launch speed needed to break completely free from a world\u2019s gravitational pull without ever falling back.",
      analogy: "Like throwing a ball upward out of a deep valley \u2014 the deeper the valley, the harder you must throw to clear the rim."
    }
  };
  var GLOSSARY_LIST = Object.values(GLOSSARY);
  function renderGlossaryHTML(raw) {
    const escaped = raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return escaped.replace(
      /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/g,
      (_match, termId, label) => `<button type="button" class="glossary-term" data-term="${termId}">${label}</button>`
    );
  }

  // src/data/worlds.ts
  var WORLDS = {
    mercury: {
      id: "mercury",
      name: "Mercury",
      category: "Rocky Planet",
      sprite: "assets/sprites/planets/mercury.png",
      accent: "#94A3B8",
      shortTag: "Closest to Sun"
    },
    venus: {
      id: "venus",
      name: "Venus",
      category: "Rocky Planet",
      sprite: "assets/sprites/planets/venus.png",
      accent: "#F59E0B",
      shortTag: "Dense CO\u2082 Shroud"
    },
    earth: {
      id: "earth",
      name: "Earth",
      category: "Rocky Planet",
      sprite: "assets/sprites/planets/earth.png",
      accent: "#38BDF8",
      shortTag: "Iron Core & Oceans"
    },
    mars: {
      id: "mars",
      name: "Mars",
      category: "Rocky Planet",
      sprite: "assets/sprites/planets/mars.png",
      accent: "#F43F5E",
      shortTag: "Red Desert World"
    },
    jupiter: {
      id: "jupiter",
      name: "Jupiter",
      category: "Gas Giant",
      sprite: "assets/sprites/planets/jupiter.png",
      accent: "#FB923C",
      shortTag: "Massive Gas Giant"
    },
    saturn: {
      id: "saturn",
      name: "Saturn",
      category: "Gas Giant",
      sprite: "assets/sprites/planets/saturn.png",
      accent: "#FBBF24",
      shortTag: "Ringed Gas Giant"
    },
    uranus: {
      id: "uranus",
      name: "Uranus",
      category: "Ice Giant",
      sprite: "assets/sprites/planets/uranus.png",
      accent: "#22D3EE",
      shortTag: "Tilted Ice Giant"
    },
    neptune: {
      id: "neptune",
      name: "Neptune",
      category: "Ice Giant",
      sprite: "assets/sprites/planets/neptune.png",
      accent: "#60A5FA",
      shortTag: "Distant Ice Giant"
    },
    moon: {
      id: "moon",
      name: "Moon",
      category: "Earth Moon",
      sprite: "assets/sprites/planets/moon.png",
      accent: "#CBD5E1",
      shortTag: "Cratered Satellite"
    },
    pluto: {
      id: "pluto",
      name: "Pluto",
      category: "Dwarf Planet",
      sprite: "assets/sprites/planets/pluto.png",
      accent: "#E2A99A",
      shortTag: "Kuiper Belt World"
    },
    ceres: {
      id: "ceres",
      name: "Ceres",
      category: "Dwarf Planet",
      sprite: "assets/sprites/planets/ceres.png",
      accent: "#9CA3AF",
      shortTag: "Asteroid Belt Dwarf"
    },
    triton: {
      id: "triton",
      name: "Triton",
      category: "Neptune Moon",
      sprite: "assets/sprites/planets/triton.png",
      accent: "#F472B6",
      shortTag: "Nitrogen-Ice Moon"
    }
  };

  // src/diagrams.ts
  function renderMechanismDiagram(type) {
    switch (type) {
      case "greenhouse":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Runaway Greenhouse diagram">
        <defs>
          <radialGradient id="vg" cx="50%" cy="100%" r="75%">
            <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#0B1020" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <circle cx="140" cy="185" r="95" fill="url(#vg)" stroke="#F59E0B" stroke-width="2"/>
        <path d="M 30 92 Q 140 50 250 92" fill="none" stroke="#FBBF24" stroke-width="6" stroke-opacity="0.35"/>
        <path d="M 30 92 Q 140 50 250 92" fill="none" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="5 4"/>
        <text x="140" y="64" text-anchor="middle" fill="#FCD34D" font-size="10" font-weight="700">THICK CO\u2082 BLANKET (96%)</text>
        <!-- Sunlight in -->
        <line x1="62" y1="14" x2="96" y2="115" stroke="#38BDF8" stroke-width="2.5"/>
        <polygon points="98,120 90,111 99,109" fill="#38BDF8"/>
        <text x="48" y="28" fill="#38BDF8" font-size="9" font-weight="700">SUNLIGHT</text>
        <!-- Trapped Infrared bouncing -->
        <polyline points="118,118 142,82 164,118 188,84 206,116" fill="none" stroke="#F43F5E" stroke-width="2.5" stroke-linecap="round"/>
        <text x="200" y="42" fill="#FDA4AF" font-size="9" font-weight="700">HEAT TRAPPED</text>
        <text x="140" y="138" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">VENUS SURFACE: +464 \xB0C</text>
      </svg>`;
      case "density":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Bulk Density diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Water line -->
        <rect x="12" y="74" width="256" height="64" rx="6" fill="#0EA5E9" fill-opacity="0.18" stroke="#38BDF8" stroke-opacity="0.4"/>
        <line x1="12" y1="74" x2="268" y2="74" stroke="#38BDF8" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="140" y="66" text-anchor="middle" fill="#38BDF8" font-size="9" font-weight="700">WATER DENSITY = 1.00 g/cm\xB3</text>
        <!-- Saturn floating -->
        <g transform="translate(80,68)">
          <ellipse cx="0" cy="0" rx="34" ry="8" fill="none" stroke="#FBBF24" stroke-width="3" transform="rotate(-14)"/>
          <circle cx="0" cy="0" r="18" fill="#F59E0B"/>
          <text x="0" y="-26" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">SATURN 0.69</text>
          <text x="0" y="32" text-anchor="middle" fill="#10B981" font-size="9" font-weight="700">FLOATS!</text>
        </g>
        <!-- Earth sinking -->
        <g transform="translate(200,108)">
          <circle cx="0" cy="0" r="18" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
          <circle cx="0" cy="0" r="9" fill="#F43F5E"/>
          <text x="0" y="-24" text-anchor="middle" fill="#BAE6FD" font-size="9" font-weight="700">EARTH 5.51</text>
          <text x="0" y="29" text-anchor="middle" fill="#FDA4AF" font-size="8" font-weight="700">IRON CORE SINKS</text>
        </g>
      </svg>`;
      case "rotation":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Angular Momentum diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Wide slow cloud -->
        <g transform="translate(72,76)">
          <ellipse cx="0" cy="0" rx="44" ry="18" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 4"/>
          <circle cx="0" cy="0" r="10" fill="#FB923C" fill-opacity="0.5"/>
          <text x="0" y="-32" text-anchor="middle" fill="#CBD5E1" font-size="9" font-weight="700">WIDE GAS CLOUD</text>
          <text x="0" y="34" text-anchor="middle" fill="#94A3B8" font-size="9">Slow Spin</text>
        </g>
        <!-- Arrow -->
        <path d="M 124 76 L 154 76" stroke="#38BDF8" stroke-width="2.5"/>
        <polygon points="158,76 149,71 149,81" fill="#38BDF8"/>
        <!-- Compact fast Jupiter -->
        <g transform="translate(206,76)">
          <ellipse cx="0" cy="0" rx="28" ry="23" fill="#FB923C" stroke="#FED7AA" stroke-width="1.5"/>
          <line x1="-26" y1="-6" x2="26" y2="-6" stroke="#9A3412" stroke-width="3"/>
          <line x1="-27" y1="6" x2="27" y2="6" stroke="#FEF3C7" stroke-width="3"/>
          <path d="M -36 -16 A 40 14 0 0 1 36 -16" fill="none" stroke="#10B981" stroke-width="2.5"/>
          <polygon points="38,-14 30,-20 34,-11" fill="#10B981"/>
          <text x="0" y="-36" text-anchor="middle" fill="#6EE7B7" font-size="9" font-weight="700">JUPITER: 9h 55m</text>
          <text x="0" y="42" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">FAST SPIN!</text>
        </g>
      </svg>`;
      case "mountain":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Olympus Mons Hotspot diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Crust -->
        <rect x="14" y="114" width="252" height="22" rx="4" fill="#7C2D12"/>
        <!-- Olympus Mons -->
        <path d="M 32 114 L 118 34 L 162 34 L 248 114 Z" fill="#F43F5E" fill-opacity="0.35" stroke="#FB7185" stroke-width="2"/>
        <!-- Stationary magma plume -->
        <path d="M 134 140 L 134 36 M 146 140 L 146 36" stroke="#F59E0B" stroke-width="4"/>
        <circle cx="140" cy="34" r="6" fill="#FDE047"/>
        <!-- Everest comparison -->
        <path d="M 18 114 L 36 82 L 54 114 Z" fill="#38BDF8" fill-opacity="0.5" stroke="#7DD3FC" stroke-width="1.5"/>
        <text x="36" y="75" text-anchor="middle" fill="#7DD3FC" font-size="8" font-weight="700">EVEREST</text>
        <text x="36" y="65" text-anchor="middle" fill="#7DD3FC" font-size="8">8.8 km</text>
        <text x="140" y="22" text-anchor="middle" fill="#FDE68A" font-size="10" font-weight="700">OLYMPUS MONS: 21.9 km</text>
        <text x="140" y="129" text-anchor="middle" fill="#FED7AA" font-size="9" font-weight="700">STATIONARY CRUST + LOW GRAVITY (0.38g)</text>
      </svg>`;
      case "canyon":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Crustal Rifting diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Left & Right crust pulling apart -->
        <polygon points="14,52 108,52 126,118 14,118" fill="#9A3412" stroke="#FB923C" stroke-width="1.5"/>
        <polygon points="172,52 266,52 266,118 154,118" fill="#9A3412" stroke="#FB923C" stroke-width="1.5"/>
        <rect x="120" y="106" width="40" height="14" fill="#431407"/>
        <!-- Tension arrows -->
        <path d="M 92 34 L 46 34" stroke="#38BDF8" stroke-width="3"/>
        <polygon points="40,34 50,28 50,40" fill="#38BDF8"/>
        <path d="M 188 34 L 234 34" stroke="#38BDF8" stroke-width="3"/>
        <polygon points="240,34 230,28 230,40" fill="#38BDF8"/>
        <text x="140" y="24" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="700">CRUST STRETCHING APART</text>
        <line x1="140" y1="52" x2="140" y2="106" stroke="#F43F5E" stroke-width="2" stroke-dasharray="3 3"/>
        <text x="140" y="84" text-anchor="middle" fill="#FDA4AF" font-size="10" font-weight="700">7 km</text>
        <text x="140" y="138" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">VALLES MARINERIS \u2022 4,000 km RIFT</text>
      </svg>`;
      case "gravity":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Inverse Square Law Gravity diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <circle cx="80" cy="82" r="22" fill="#38BDF8" fill-opacity="0.3" stroke="#38BDF8" stroke-width="2"/>
        <text x="80" y="85" text-anchor="middle" fill="#E0F2FE" font-size="9" font-weight="700">EARTH</text>
        <text x="80" y="124" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="700">1.0\xD7 g (9.8 m/s\xB2)</text>
        <circle cx="202" cy="76" r="42" fill="#FB923C" fill-opacity="0.28" stroke="#FB923C" stroke-width="2"/>
        <line x1="202" y1="76" x2="244" y2="76" stroke="#FDE047" stroke-width="2"/>
        <text x="223" y="70" text-anchor="middle" fill="#FDE047" font-size="8" font-weight="700">11\xD7 R</text>
        <text x="202" y="96" text-anchor="middle" fill="#FED7AA" font-size="9" font-weight="700">JUPITER (318\xD7 M)</text>
        <text x="202" y="134" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">ONLY 2.5\xD7 g AT CLOUD TOPS</text>
        <text x="140" y="20" text-anchor="middle" fill="#38BDF8" font-size="10" font-weight="700">g = G \xB7 Mass / Radius\xB2</text>
      </svg>`;
      case "pressure":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Atmospheric Pressure diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Mars bar -->
        <rect x="34" y="114" width="44" height="6" rx="2" fill="#F43F5E"/>
        <text x="56" y="134" text-anchor="middle" fill="#CBD5E1" font-size="9" font-weight="700">MARS</text>
        <text x="56" y="106" text-anchor="middle" fill="#FDA4AF" font-size="8">0.006 bar</text>
        <!-- Earth bar -->
        <rect x="118" y="92" width="44" height="28" rx="3" fill="#38BDF8"/>
        <text x="140" y="134" text-anchor="middle" fill="#CBD5E1" font-size="9" font-weight="700">EARTH</text>
        <text x="140" y="84" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="700">1.0 bar</text>
        <!-- Venus column -->
        <rect x="202" y="26" width="44" height="94" rx="3" fill="#F59E0B"/>
        <path d="M 224 10 L 224 22 M 214 14 L 224 22 L 234 14" stroke="#FDE047" stroke-width="2" fill="none"/>
        <text x="224" y="134" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">VENUS</text>
        <text x="224" y="56" text-anchor="middle" fill="#0B1020" font-size="10" font-weight="800">92</text>
        <text x="224" y="68" text-anchor="middle" fill="#0B1020" font-size="8" font-weight="800">BAR</text>
      </svg>`;
      case "orbit":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Kepler's Third Law diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <circle cx="140" cy="75" r="14" fill="#F59E0B"/>
        <circle cx="140" cy="75" r="32" fill="none" stroke="#38BDF8" stroke-width="2"/>
        <circle cx="140" cy="75" r="60" fill="none" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4 4"/>
        <!-- Mercury fast -->
        <circle cx="172" cy="75" r="5" fill="#CBD5E1"/>
        <path d="M 172 68 A 32 32 0 0 0 156 47" fill="none" stroke="#10B981" stroke-width="2.5"/>
        <text x="196" y="42" fill="#6EE7B7" font-size="9" font-weight="700">MERCURY 47.4 km/s</text>
        <!-- Neptune slow -->
        <circle cx="80" cy="75" r="7" fill="#60A5FA"/>
        <text x="16" y="136" fill="#93C5FD" font-size="9" font-weight="700">NEPTUNE 5.4 km/s (WEAKER PULL)</text>
      </svg>`;
      case "tilt":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Axial Tilt diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Earth 23.4 -->
        <g transform="translate(82,78)">
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#475569" stroke-dasharray="3 3"/>
          <g transform="rotate(23.4)">
            <line x1="0" y1="-38" x2="0" y2="38" stroke="#38BDF8" stroke-width="2"/>
            <circle cx="0" cy="0" r="22" fill="#0284C7" stroke="#7DD3FC" stroke-width="1.5"/>
          </g>
          <text x="0" y="56" text-anchor="middle" fill="#BAE6FD" font-size="9" font-weight="700">EARTH: 23.4\xB0</text>
        </g>
        <!-- Uranus 97.8 -->
        <g transform="translate(198,78)">
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#475569" stroke-dasharray="3 3"/>
          <g transform="rotate(97.8)">
            <line x1="0" y1="-40" x2="0" y2="40" stroke="#F43F5E" stroke-width="2.5"/>
            <ellipse cx="0" cy="0" rx="34" ry="7" fill="none" stroke="#67E8F9" stroke-width="2"/>
            <circle cx="0" cy="0" r="21" fill="#06B6D4" stroke="#A5F3FC" stroke-width="1.5"/>
          </g>
          <text x="0" y="56" text-anchor="middle" fill="#FDA4AF" font-size="9" font-weight="700">URANUS: 97.8\xB0 ROLL</text>
        </g>
      </svg>`;
      case "escape":
        return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Gravity Potential Well diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Shallow Moon well -->
        <path d="M 16 42 Q 60 42 74 68 Q 88 42 126 42" fill="none" stroke="#38BDF8" stroke-width="2.5"/>
        <circle cx="74" cy="64" r="5" fill="#CBD5E1"/>
        <text x="74" y="28" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="700">MOON: 2.4 km/s</text>
        <!-- Deep Jupiter well -->
        <path d="M 136 42 Q 186 42 204 128 Q 222 42 266 42" fill="none" stroke="#F59E0B" stroke-width="2.5"/>
        <circle cx="204" cy="120" r="8" fill="#FB923C"/>
        <line x1="204" y1="108" x2="204" y2="30" stroke="#10B981" stroke-width="2" stroke-dasharray="4 3"/>
        <polygon points="204,22 199,32 209,32" fill="#10B981"/>
        <text x="204" y="16" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">JUPITER: 59.5 km/s</text>
      </svg>`;
    }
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
  var AtlasAudio = class {
    mgr;
    unlocked = false;
    bgmLoaded = false;
    bgmStarted = false;
    padOscs = [];
    padGain = null;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "solar_extremes_atlas_muted",
        defaultSfxMinGapMs: 35
      });
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && this.unlocked && !this.bgmStarted) {
        this.startBgm();
      }
      return next;
    }
    async unlockAndStart() {
      if (!this.unlocked) {
        this.unlocked = true;
        await this.mgr.unlock();
        try {
          const res = await this.mgr.load({
            bgm: "assets/audio/cosmos_bgm.mp3"
          });
          this.bgmLoaded = res.loaded.includes("bgm");
        } catch {
          this.bgmLoaded = false;
        }
      }
      if (!this.bgmStarted && !this.mgr.isMuted()) {
        this.startBgm();
      }
    }
    startBgm() {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
        return;
      }
      const ctx = this.mgr.context;
      const bgmBus = this.mgr.bgmGain;
      if (!ctx || !bgmBus || this.padOscs.length > 0) return;
      const gain = ctx.createGain();
      gain.gain.value = 0.08;
      gain.connect(bgmBus);
      this.padGain = gain;
      const freqs = [110, 164.81, 220, 329.63];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.connect(gain);
        osc.start();
        this.padOscs.push(osc);
      }
    }
    playClick() {
      this.synthTone(640, 820, 0.055, "sine", 0.14);
    }
    playPickup() {
      this.synthTone(390, 580, 0.085, "triangle", 0.18);
    }
    playPlace(slotIndex) {
      const base = 330 + slotIndex * 65;
      this.synthTone(base, base * 1.18, 0.11, "triangle", 0.22);
      this.synthTone(base * 2.5, base * 2.2, 0.06, "sine", 0.09, 0.02);
    }
    playTilt() {
      this.synthTone(190, 245, 0.12, "sine", 0.09);
    }
    playHint() {
      this.synthTone(523.25, 659.25, 0.12, "sine", 0.18, 0);
      this.synthTone(783.99, 1046.5, 0.16, "triangle", 0.18, 0.09);
    }
    playCorrect() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.synthTone(n, n, 0.24, "triangle", 0.22, i * 0.08);
      });
    }
    playWrong() {
      this.synthTone(220, 175, 0.16, "sawtooth", 0.14, 0);
      this.synthTone(175, 145, 0.22, "sawtooth", 0.12, 0.11);
    }
    playUnlock() {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, i) => {
        this.synthTone(n, n * 1.01, 0.34, "triangle", 0.2, i * 0.075);
      });
    }
    synthTone(startFreq, endFreq, durationSec, type, peakGain, delaySec = 0) {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.015, durationSec * 0.25));
      gain.gain.exponentialRampToValueAtTime(1e-4, now + durationSec);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    }
    dispose() {
      for (const o of this.padOscs) {
        try {
          o.stop();
        } catch {
        }
      }
      this.padOscs = [];
      this.padGain?.disconnect();
      this.mgr.dispose();
    }
  };

  // src/backdrop.ts
  var CosmosBackdrop = class {
    canvas;
    ctx;
    bgImg;
    bgLoaded = false;
    stars = [];
    particles = [];
    width = 1280;
    height = 720;
    time = 0;
    rafId = 0;
    lastTs = 0;
    paused = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D context for cosmos-canvas");
      }
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/cosmos_bg.png";
      this.resize();
      this.seedStars();
      window.addEventListener("resize", this.handleResize);
    }
    handleResize = () => {
      this.resize();
      this.seedStars();
    };
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    seedStars() {
      const count = Math.min(95, Math.max(40, Math.floor(this.width * this.height / 14e3)));
      const tints = ["#E2E8F0", "#BAE6FD", "#FDE68A", "#C4B5FD"];
      this.stars = [];
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 0.6 + Math.random() * 1.4,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.4,
          tint: tints[i % tints.length]
        });
      }
    }
    burst(x, y, color = "#38BDF8", count = 28) {
      const cx = x ?? this.width * 0.5;
      const cy = y ?? this.height * 0.44;
      const palette = [color, "#38BDF8", "#10B981", "#F59E0B"];
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const spd = 70 + Math.random() * 210;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          r: 2 + Math.random() * 3.2,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.55,
          color: palette[i % palette.length]
        });
      }
    }
    start() {
      if (this.rafId) return;
      this.lastTs = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
        this.lastTs = ts;
        if (!this.paused) {
          this.step(dt);
        }
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    step(dt) {
      this.time += dt;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 80 * dt;
      }
    }
    setPaused(paused) {
      this.paused = paused;
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.fillStyle = "#0B1020";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded) {
        const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
        const dw = this.bgImg.width * scale;
        const dh = this.bgImg.height * scale;
        const dx = (this.width - dw) * 0.5;
        const dy = (this.height - dh) * 0.5;
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const ringR = Math.min(this.width, this.height) * 0.44;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.03);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      for (const s of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(this.time * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * tw;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.handleResize);
    }
  };

  // src/game.ts
  var SAVE_KEY = "solar_extremes_atlas_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedDimensions: [],
    seenIntros: [],
    tutorialCompleted: false,
    score: 0,
    streak: 0,
    bestStreak: 0,
    energy: 100,
    currentDimensionIndex: 0
  };
  function shuffleCards(cards) {
    const arr = [...cards];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const alreadySorted = arr.every((c, idx) => idx === 0 || arr[idx - 1].exactValue <= c.exactValue);
    if (alreadySorted && arr.length >= 2) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }
  var SolarExtremesGame = class {
    audio;
    backdrop;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    // Current round state
    currentDimIdx = 0;
    trayOrder = [];
    slots = [];
    lockedSlots = [];
    wrongSlots = [];
    revealed = false;
    selectedCardId = null;
    tutorialStep = 0;
    // 0 = off, 1 = pick/drag first card, 2 = place rest, 3 = weigh
    // Drag state
    draggingId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    dragGhostEl = null;
    dragSourceSlot = null;
    // Toast timer
    toastTimer = 0;
    dossierTab = "records";
    unsubscribeAutoSave = null;
    // Cached DOM refs
    el = {
      titleScreen: document.getElementById("title-screen"),
      titleUnlockedCount: document.getElementById("title-unlocked-count"),
      titleControlHint: document.getElementById("title-control-hint"),
      btnStart: document.getElementById("btn-start"),
      btnTitleDossier: document.getElementById("btn-title-dossier"),
      gameShell: document.getElementById("game-shell"),
      btnDimPicker: document.getElementById("btn-dim-picker"),
      hudDimIndex: document.getElementById("hud-dim-index"),
      hudDimTitle: document.getElementById("hud-dim-title"),
      hudEnergyVal: document.getElementById("hud-energy-val"),
      hudEnergyFill: document.getElementById("hud-energy-fill"),
      hudScore: document.getElementById("hud-score"),
      hudStreak: document.getElementById("hud-streak"),
      hudStreakChip: document.getElementById("hud-streak-chip"),
      btnDossier: document.getElementById("btn-dossier"),
      hudDossierCount: document.getElementById("hud-dossier-count"),
      btnMute: document.getElementById("btn-mute"),
      tutorialBanner: document.getElementById("tutorial-banner"),
      tutorialStepTag: document.getElementById("tutorial-step-tag"),
      tutorialText: document.getElementById("tutorial-text"),
      btnSkipTutorial: document.getElementById("btn-skip-tutorial"),
      dimCategoryTag: document.getElementById("dim-category-tag"),
      dimToolTag: document.getElementById("dim-tool-tag"),
      dimQuestion: document.getElementById("dim-question"),
      btnConceptInfo: document.getElementById("btn-concept-info"),
      specLowLabel: document.getElementById("spec-low-label"),
      specStatusText: document.getElementById("spec-status-text"),
      specHighLabel: document.getElementById("spec-high-label"),
      fulcrumBeam: document.getElementById("fulcrum-beam"),
      slotsRow: document.getElementById("slots-row"),
      btnHint: document.getElementById("btn-hint"),
      btnWeigh: document.getElementById("btn-weigh"),
      btnClear: document.getElementById("btn-clear"),
      trayInstruction: document.getElementById("tray-instruction"),
      cardTray: document.getElementById("card-tray"),
      dimPickerModal: document.getElementById("dim-picker-modal"),
      dimPickerGrid: document.getElementById("dim-picker-grid"),
      btnClosePicker: document.getElementById("btn-close-picker"),
      conceptModal: document.getElementById("concept-modal"),
      conceptKicker: document.getElementById("concept-kicker"),
      conceptTitle: document.getElementById("concept-title"),
      conceptBody: document.getElementById("concept-body"),
      conceptTip: document.getElementById("concept-tip"),
      btnConceptOk: document.getElementById("btn-concept-ok"),
      unlockModal: document.getElementById("unlock-modal"),
      unlockTitle: document.getElementById("unlock-title"),
      unlockSubtitle: document.getElementById("unlock-subtitle"),
      unlockEnergyBadge: document.getElementById("unlock-energy-badge"),
      unlockDiagramBox: document.getElementById("unlock-diagram-box"),
      unlockNotes: document.getElementById("unlock-notes"),
      unlockRealworld: document.getElementById("unlock-realworld"),
      unlockRecordsStrip: document.getElementById("unlock-records-strip"),
      btnUnlockDossier: document.getElementById("btn-unlock-dossier"),
      btnUnlockNext: document.getElementById("btn-unlock-next"),
      dossierModal: document.getElementById("dossier-modal"),
      dossierTabCount: document.getElementById("dossier-tab-count"),
      tabRecords: document.getElementById("tab-records"),
      tabGlossary: document.getElementById("tab-glossary"),
      dossierBody: document.getElementById("dossier-body"),
      btnCloseDossier: document.getElementById("btn-close-dossier"),
      victoryModal: document.getElementById("victory-modal"),
      victoryScore: document.getElementById("victory-score"),
      victoryStreak: document.getElementById("victory-streak"),
      btnVictoryDossier: document.getElementById("btn-victory-dossier"),
      btnVictoryReplay: document.getElementById("btn-victory-replay"),
      glossaryPopover: document.getElementById("glossary-popover"),
      glossaryPopTerm: document.getElementById("glossary-pop-term"),
      glossaryPopDef: document.getElementById("glossary-pop-def"),
      glossaryPopAnalogy: document.getElementById("glossary-pop-analogy"),
      glossaryPopClose: document.getElementById("glossary-pop-close"),
      toast: document.getElementById("toast")
    };
    constructor() {
      const canvas = document.getElementById("cosmos-canvas");
      this.backdrop = new CosmosBackdrop(canvas);
      this.audio = new AtlasAudio();
      this.bindEvents();
      this.updateDeviceCopy();
      this.backdrop.start();
      this.registerWindowHandle();
    }
    async init() {
      await this.hydrateSave();
      this.updateMuteButton();
      this.el.titleUnlockedCount.textContent = String(this.save.unlockedDimensions.length);
      if (this.save.unlockedDimensions.length > 0) {
        this.el.btnStart.textContent = "CONTINUE CURATING";
      }
      this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
        intervalMs: 12e3
      });
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, null);
        if (raw && typeof raw === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            unlockedDimensions: Array.isArray(raw.unlockedDimensions) ? raw.unlockedDimensions : [],
            seenIntros: Array.isArray(raw.seenIntros) ? raw.seenIntros : [],
            score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
            streak: Number.isFinite(raw.streak) ? Number(raw.streak) : 0,
            bestStreak: Number.isFinite(raw.bestStreak) ? Number(raw.bestStreak) : 0,
            energy: Number.isFinite(raw.energy) ? Math.max(20, Math.min(100, Number(raw.energy))) : 100,
            currentDimensionIndex: Number.isFinite(raw.currentDimensionIndex) && Number(raw.currentDimensionIndex) >= 0 && Number(raw.currentDimensionIndex) < DIMENSIONS.length ? Number(raw.currentDimensionIndex) : 0
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
    }
    persistSave() {
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      if (isCoarse) {
        this.el.titleControlHint.textContent = "Drag cards or tap to select & place on the fulcrum";
        this.el.trayInstruction.textContent = "Drag a card or tap to select, then tap a slot";
      }
    }
    bindEvents() {
      const unlockOnce = () => {
        this.audio.unlockAndStart().catch(() => {
        });
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      this.el.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStart().catch(() => {
        });
        this.audio.playClick();
        this.startGame();
      });
      this.el.btnTitleDossier.addEventListener("click", () => {
        this.audio.unlockAndStart().catch(() => {
        });
        this.audio.playClick();
        this.openDossier();
      });
      this.el.btnDimPicker.addEventListener("click", () => {
        this.audio.playClick();
        this.openDimPicker();
      });
      this.el.btnClosePicker.addEventListener("click", () => {
        this.audio.playClick();
        this.el.dimPickerModal.classList.add("hidden");
      });
      this.el.btnDossier.addEventListener("click", () => {
        this.audio.playClick();
        this.openDossier();
      });
      this.el.btnCloseDossier.addEventListener("click", () => {
        this.audio.playClick();
        this.el.dossierModal.classList.add("hidden");
      });
      this.el.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStart().catch(() => {
        });
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.el.btnConceptInfo.addEventListener("click", () => {
        this.audio.playClick();
        this.showConceptModal(this.getCurrentDim());
      });
      this.el.btnConceptOk.addEventListener("click", () => {
        this.audio.playClick();
        this.el.conceptModal.classList.add("hidden");
      });
      this.el.btnSkipTutorial.addEventListener("click", () => {
        this.audio.playClick();
        this.save.tutorialCompleted = true;
        this.tutorialStep = 0;
        this.el.tutorialBanner.classList.add("hidden");
        this.persistSave();
      });
      this.el.btnHint.addEventListener("click", () => this.useScanHint());
      this.el.btnWeigh.addEventListener("click", () => this.weighHypothesis());
      this.el.btnClear.addEventListener("click", () => {
        this.audio.playClick();
        this.clearUnlockedSlots();
      });
      this.el.btnUnlockDossier.addEventListener("click", () => {
        this.audio.playClick();
        this.el.unlockModal.classList.add("hidden");
        this.openDossier();
      });
      this.el.btnUnlockNext.addEventListener("click", () => {
        this.audio.playClick();
        this.el.unlockModal.classList.add("hidden");
        this.advanceToNextDimension();
      });
      this.el.tabRecords.addEventListener("click", () => {
        this.audio.playClick();
        this.dossierTab = "records";
        this.renderDossier();
      });
      this.el.tabGlossary.addEventListener("click", () => {
        this.audio.playClick();
        this.dossierTab = "glossary";
        this.renderDossier();
      });
      this.el.btnVictoryDossier.addEventListener("click", () => {
        this.audio.playClick();
        this.el.victoryModal.classList.add("hidden");
        this.openDossier();
      });
      this.el.btnVictoryReplay.addEventListener("click", () => {
        this.audio.playClick();
        this.el.victoryModal.classList.add("hidden");
        this.screen = "playing";
        this.loadDimension(0, false);
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        if (!target) return;
        const btn = target.closest(".glossary-term");
        if (btn) {
          e.stopPropagation();
          const termId = btn.dataset.term;
          if (termId && GLOSSARY[termId]) {
            this.audio.playClick();
            this.showGlossaryPopover(termId, btn);
          }
          return;
        }
        if (!this.el.glossaryPopover.classList.contains("hidden") && !target.closest("#glossary-popover")) {
          this.el.glossaryPopover.classList.add("hidden");
        }
      });
      this.el.glossaryPopClose.addEventListener("click", () => {
        this.el.glossaryPopover.classList.add("hidden");
      });
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerUp);
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.el.glossaryPopover.classList.add("hidden");
          this.el.dimPickerModal.classList.add("hidden");
          this.el.dossierModal.classList.add("hidden");
          this.el.conceptModal.classList.add("hidden");
          return;
        }
        if (this.screen !== "playing") return;
        const modalOpen = !this.el.conceptModal.classList.contains("hidden") || !this.el.unlockModal.classList.contains("hidden") || !this.el.dossierModal.classList.contains("hidden") || !this.el.dimPickerModal.classList.contains("hidden");
        if (modalOpen) {
          if ((e.key === "Enter" || e.key === " ") && !this.el.conceptModal.classList.contains("hidden")) {
            e.preventDefault();
            this.el.conceptModal.classList.add("hidden");
          }
          return;
        }
        if (this.revealed) return;
        const unplaced = this.trayOrder.filter((id) => !this.slots.includes(id));
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          if (unplaced.length > 0) {
            const curIdx = this.selectedCardId ? unplaced.indexOf(this.selectedCardId) : -1;
            this.selectedCardId = unplaced[(curIdx + 1) % unplaced.length];
            this.audio.playPickup();
            this.renderArena();
          }
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          if (unplaced.length > 0) {
            const curIdx = this.selectedCardId ? unplaced.indexOf(this.selectedCardId) : 0;
            this.selectedCardId = unplaced[(curIdx - 1 + unplaced.length) % unplaced.length];
            this.audio.playPickup();
            this.renderArena();
          }
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!this.el.btnWeigh.disabled) {
            this.weighHypothesis();
          } else {
            const cardToPlace = this.selectedCardId ?? unplaced[0];
            const openSlot = this.slots.findIndex((s) => s === null);
            if (cardToPlace && openSlot !== -1) {
              this.placeCardInSlot(cardToPlace, openSlot);
            }
          }
        }
      });
    }
    startGame() {
      this.screen = "playing";
      this.el.titleScreen.classList.add("hidden");
      this.el.gameShell.classList.remove("hidden");
      const firstUnsolved = DIMENSIONS.findIndex((d) => !this.save.unlockedDimensions.includes(d.id));
      const startIdx = firstUnsolved >= 0 ? firstUnsolved : this.save.currentDimensionIndex;
      this.loadDimension(startIdx, startIdx > 0);
    }
    getCurrentDim() {
      return DIMENSIONS[this.currentDimIdx];
    }
    loadDimension(index, triggerIntro) {
      this.currentDimIdx = Math.max(0, Math.min(DIMENSIONS.length - 1, index));
      this.save.currentDimensionIndex = this.currentDimIdx;
      const dim = this.getCurrentDim();
      this.trayOrder = shuffleCards(dim.cards).map((c) => c.worldId);
      this.slots = new Array(dim.cards.length).fill(null);
      this.lockedSlots = new Array(dim.cards.length).fill(false);
      this.wrongSlots = new Array(dim.cards.length).fill(false);
      this.revealed = false;
      this.selectedCardId = null;
      this.el.fulcrumBeam.classList.remove("balanced", "error-shake");
      this.el.fulcrumBeam.style.transform = "rotate(0deg)";
      if (!this.save.tutorialCompleted && this.currentDimIdx === 0) {
        this.tutorialStep = 1;
        this.updateTutorialBanner();
      } else {
        this.tutorialStep = 0;
        this.el.tutorialBanner.classList.add("hidden");
      }
      this.renderHud();
      this.renderArena();
      if (triggerIntro && !this.save.seenIntros.includes(dim.id)) {
        this.save.seenIntros.push(dim.id);
        this.persistSave();
        this.showConceptModal(dim);
      }
    }
    updateTutorialBanner() {
      if (this.tutorialStep <= 0 || this.save.tutorialCompleted) {
        this.el.tutorialBanner.classList.add("hidden");
        return;
      }
      this.el.tutorialBanner.classList.remove("hidden");
      this.el.tutorialStepTag.textContent = `TUTORIAL ${this.tutorialStep}/3`;
      if (this.tutorialStep === 1) {
        this.el.tutorialText.innerHTML = renderGlossaryHTML(
          "Step 1: Drag a planet card (or tap it, then tap a slot) onto the Fulcrum! Tip: check for [[greenhouse_effect|Greenhouse Effect]] clues."
        );
      } else if (this.tutorialStep === 2) {
        this.el.tutorialText.textContent = "Step 2: Great! Read each clue and place the remaining cards from Coldest (Slot 1) to Hottest (Slot 3).";
      } else if (this.tutorialStep === 3) {
        this.el.tutorialText.textContent = 'Step 3: All slots filled! Press "Weigh & Verify" to test your physics hypothesis and unlock the causal mechanism.';
      }
    }
    advanceTutorialProgress() {
      if (this.tutorialStep <= 0 || this.save.tutorialCompleted) return;
      const placed = this.slots.filter(Boolean).length;
      if (placed >= this.slots.length) {
        this.tutorialStep = 3;
      } else if (placed >= 1) {
        this.tutorialStep = 2;
      } else {
        this.tutorialStep = 1;
      }
      this.updateTutorialBanner();
    }
    renderHud() {
      const dim = this.getCurrentDim();
      this.el.hudDimIndex.textContent = `${String(dim.index).padStart(2, "0")}/${DIMENSIONS.length}`;
      this.el.hudDimTitle.textContent = dim.title;
      this.el.hudScore.textContent = String(this.save.score);
      this.el.hudStreak.textContent = String(this.save.streak);
      this.el.hudStreakChip.classList.toggle("hot", this.save.streak >= 2);
      this.el.hudEnergyVal.textContent = `${Math.round(this.save.energy)}%`;
      this.el.hudEnergyFill.style.width = `${Math.max(0, Math.min(100, this.save.energy))}%`;
      this.el.hudEnergyFill.classList.toggle("low", this.save.energy <= 30);
      this.el.hudDossierCount.textContent = `${this.save.unlockedDimensions.length}/${DIMENSIONS.length}`;
      this.el.titleUnlockedCount.textContent = String(this.save.unlockedDimensions.length);
    }
    renderArena() {
      const dim = this.getCurrentDim();
      this.el.dimCategoryTag.textContent = `DIMENSION ${dim.index} OF ${DIMENSIONS.length}`;
      this.el.dimToolTag.textContent = `TOOL: ${dim.curatorTool.toUpperCase()}`;
      this.el.dimQuestion.textContent = dim.question;
      this.el.specLowLabel.textContent = `\u25C0 ${dim.lowLabel}`;
      this.el.specHighLabel.textContent = `${dim.highLabel} \u25B6`;
      const placedCount = this.slots.filter(Boolean).length;
      this.el.specStatusText.textContent = this.revealed ? "Balanced! Exact physical records unlocked" : placedCount === this.slots.length ? "Scale ready \u2014 press Weigh & Verify!" : `Placed ${placedCount} of ${this.slots.length} worlds`;
      this.el.slotsRow.style.setProperty("--slot-count", String(dim.cards.length));
      this.el.slotsRow.innerHTML = "";
      this.slots.forEach((worldId, slotIdx) => {
        const slotEl = document.createElement("div");
        slotEl.className = "fulcrum-slot";
        slotEl.dataset.slotIndex = String(slotIdx);
        if (worldId) slotEl.classList.add("filled");
        if (this.lockedSlots[slotIdx]) slotEl.classList.add("locked-correct");
        if (this.wrongSlots[slotIdx]) slotEl.classList.add("wrong-slot");
        if (this.selectedCardId && !this.lockedSlots[slotIdx]) {
          slotEl.classList.add("target-ready");
        }
        const rankBadge = document.createElement("span");
        rankBadge.className = "slot-rank-badge";
        rankBadge.textContent = `#${slotIdx + 1}`;
        slotEl.appendChild(rankBadge);
        if (worldId) {
          const cardData = dim.cards.find((c) => c.worldId === worldId);
          slotEl.appendChild(this.buildCardElement(cardData, slotIdx, this.lockedSlots[slotIdx]));
        } else {
          const empty = document.createElement("div");
          empty.className = "slot-empty-hint";
          empty.textContent = slotIdx === 0 ? dim.lowLabel : slotIdx === this.slots.length - 1 ? dim.highLabel : `Rank #${slotIdx + 1}`;
          slotEl.appendChild(empty);
        }
        slotEl.addEventListener("click", (e) => {
          if (e.target.closest(".glossary-term")) return;
          this.handleSlotClick(slotIdx);
        });
        this.el.slotsRow.appendChild(slotEl);
      });
      this.el.cardTray.innerHTML = "";
      const unplaced = this.trayOrder.filter((id) => !this.slots.includes(id));
      if (unplaced.length === 0) {
        const doneMsg = document.createElement("div");
        doneMsg.className = "tray-empty-msg";
        doneMsg.textContent = this.revealed ? "\u2726 All records verified on the Balance Scale Fulcrum!" : "\u2726 All cards placed! Press WEIGH & VERIFY to test your sorting.";
        this.el.cardTray.appendChild(doneMsg);
      } else {
        for (const id of unplaced) {
          const cardData = dim.cards.find((c) => c.worldId === id);
          this.el.cardTray.appendChild(this.buildCardElement(cardData, null, false));
        }
      }
      this.el.btnWeigh.disabled = this.revealed || placedCount < this.slots.length;
      this.el.btnHint.disabled = this.revealed || this.save.energy < 20;
      this.el.btnClear.disabled = this.revealed || placedCount === 0;
      this.updateBeamTilt();
    }
    buildCardElement(cardData, slotIndex, isLocked) {
      const world = WORLDS[cardData.worldId];
      const cardEl = document.createElement("div");
      cardEl.className = "planet-card";
      cardEl.dataset.worldId = cardData.worldId;
      if (this.selectedCardId === cardData.worldId) cardEl.classList.add("selected");
      if (isLocked || this.revealed) cardEl.classList.add("locked");
      const showVal = this.revealed || isLocked;
      const fillPct = showVal ? Math.round(cardData.gaugeRatio * 100) : 14;
      cardEl.innerHTML = `
      ${isLocked ? '<span class="card-lock-badge">\u2713 LOCKED</span>' : ""}
      <div class="card-top">
        <img class="card-sprite" src="${world.sprite}" alt="${world.name}" draggable="false" />
        <div class="card-identity">
          <div class="card-name">${world.name}</div>
          <div class="card-type">${world.category}</div>
        </div>
      </div>
      <div class="card-clue">${showVal ? cardData.funFact : cardData.clue}</div>
      <div class="card-gauge-wrap">
        <div class="card-gauge-head">
          <span>${showVal ? "MEASURED" : "TELEMETRY"}</span>
          <span class="card-gauge-val">${showVal ? cardData.displayValue : "???"}</span>
        </div>
        <div class="card-gauge-track">
          <div class="card-gauge-fill ${showVal ? "revealed" : ""}" style="width: ${fillPct}%"></div>
        </div>
      </div>
    `;
      if (!isLocked && !this.revealed) {
        cardEl.addEventListener("pointerdown", (e) => this.onCardPointerDown(e, cardData.worldId, slotIndex));
      }
      return cardEl;
    }
    updateBeamTilt() {
      if (this.revealed) {
        this.el.fulcrumBeam.style.transform = "rotate(0deg)";
        this.el.fulcrumBeam.classList.add("balanced");
        return;
      }
      const n = this.slots.length;
      const mid = (n - 1) / 2;
      let torque = 0;
      this.slots.forEach((id, idx) => {
        if (id) {
          torque += idx - mid;
        }
      });
      const deg = Math.max(-4.5, Math.min(4.5, torque * 1.4));
      this.el.fulcrumBeam.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    }
    // ===== Pointer Drag-and-Drop + Click-to-Select =====
    onCardPointerDown(e, worldId, sourceSlot) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.stopPropagation();
      this.draggingId = worldId;
      this.dragSourceSlot = sourceSlot;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
    }
    onPointerMove = (e) => {
      if (!this.draggingId) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        this.selectedCardId = null;
        this.audio.playPickup();
        this.createDragGhost(this.draggingId, e.clientX, e.clientY);
        const sourceEl = document.querySelector(
          `.planet-card[data-world-id="${this.draggingId}"]`
        );
        sourceEl?.classList.add("dragging-source");
      }
      if (this.dragMoved && this.dragGhostEl) {
        this.dragGhostEl.style.left = `${e.clientX}px`;
        this.dragGhostEl.style.top = `${e.clientY}px`;
        this.highlightHoveredSlot(e.clientX, e.clientY);
      }
    };
    onPointerUp = (e) => {
      if (!this.draggingId) return;
      const draggedId = this.draggingId;
      const sourceSlot = this.dragSourceSlot;
      const wasDrag = this.dragMoved;
      this.draggingId = null;
      this.dragSourceSlot = null;
      this.dragMoved = false;
      if (this.dragGhostEl) {
        this.dragGhostEl.remove();
        this.dragGhostEl = null;
      }
      document.querySelectorAll(".fulcrum-slot.drag-over").forEach((s) => s.classList.remove("drag-over"));
      if (wasDrag) {
        const dropSlot = this.findSlotAtPoint(e.clientX, e.clientY);
        if (dropSlot !== null && !this.lockedSlots[dropSlot]) {
          this.placeCardInSlot(draggedId, dropSlot);
        } else if (sourceSlot !== null && this.isPointOverTray(e.clientX, e.clientY)) {
          this.slots[sourceSlot] = null;
          this.wrongSlots[sourceSlot] = false;
          this.audio.playTilt();
          this.advanceTutorialProgress();
          this.renderArena();
        } else {
          this.renderArena();
        }
      } else {
        this.handleCardTap(draggedId, sourceSlot);
      }
    };
    createDragGhost(worldId, x, y) {
      const dim = this.getCurrentDim();
      const cardData = dim.cards.find((c) => c.worldId === worldId);
      if (!cardData) return;
      const ghost = this.buildCardElement(cardData, null, false);
      ghost.classList.add("drag-ghost");
      ghost.style.left = `${x}px`;
      ghost.style.top = `${y}px`;
      document.body.appendChild(ghost);
      this.dragGhostEl = ghost;
    }
    findSlotAtPoint(x, y) {
      const slotEls = document.querySelectorAll(".fulcrum-slot");
      for (const el of slotEls) {
        const r = el.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          return Number(el.dataset.slotIndex);
        }
      }
      return null;
    }
    isPointOverTray(x, y) {
      const r = this.el.cardTray.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }
    highlightHoveredSlot(x, y) {
      const hovered = this.findSlotAtPoint(x, y);
      document.querySelectorAll(".fulcrum-slot").forEach((el) => {
        const idx = Number(el.dataset.slotIndex);
        el.classList.toggle("drag-over", hovered === idx && !this.lockedSlots[idx]);
      });
    }
    handleCardTap(worldId, sourceSlot) {
      if (this.selectedCardId === worldId) {
        if (sourceSlot !== null && !this.lockedSlots[sourceSlot]) {
          this.slots[sourceSlot] = null;
          this.wrongSlots[sourceSlot] = false;
          this.audio.playTilt();
        }
        this.selectedCardId = null;
        this.advanceTutorialProgress();
        this.renderArena();
        return;
      }
      if (this.selectedCardId && sourceSlot !== null && !this.lockedSlots[sourceSlot]) {
        this.placeCardInSlot(this.selectedCardId, sourceSlot);
        return;
      }
      this.selectedCardId = worldId;
      this.audio.playPickup();
      this.renderArena();
    }
    handleSlotClick(slotIdx) {
      if (this.revealed || this.lockedSlots[slotIdx]) return;
      if (this.selectedCardId) {
        this.placeCardInSlot(this.selectedCardId, slotIdx);
      }
    }
    placeCardInSlot(worldId, targetSlot) {
      if (this.lockedSlots[targetSlot]) return;
      const prevSlot = this.slots.indexOf(worldId);
      const displaced = this.slots[targetSlot];
      if (prevSlot !== -1) {
        this.slots[prevSlot] = displaced ?? null;
        this.wrongSlots[prevSlot] = false;
      }
      this.slots[targetSlot] = worldId;
      this.wrongSlots[targetSlot] = false;
      this.selectedCardId = null;
      this.audio.playPlace(targetSlot);
      navigator.vibrate?.(12);
      this.advanceTutorialProgress();
      this.renderArena();
    }
    clearUnlockedSlots() {
      for (let i = 0; i < this.slots.length; i++) {
        if (!this.lockedSlots[i]) {
          this.slots[i] = null;
          this.wrongSlots[i] = false;
        }
      }
      this.selectedCardId = null;
      this.advanceTutorialProgress();
      this.renderArena();
    }
    // ===== Scan Hint Tool =====
    useScanHint() {
      if (this.revealed) return;
      if (this.save.energy < 20) {
        this.showToast("Not enough Curator Energy (need 20\u26A1)", "error");
        return;
      }
      const dim = this.getCurrentDim();
      const sortedIds = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue).map((c) => c.worldId);
      let targetIdx = sortedIds.findIndex(
        (id, idx) => !this.lockedSlots[idx] && this.slots[idx] !== id
      );
      if (targetIdx === -1) {
        targetIdx = this.lockedSlots.findIndex((locked) => !locked);
      }
      if (targetIdx === -1) return;
      const correctId = sortedIds[targetIdx];
      const prevIdx = this.slots.indexOf(correctId);
      const displaced = this.slots[targetIdx];
      if (prevIdx !== -1 && prevIdx !== targetIdx) {
        this.slots[prevIdx] = displaced ?? null;
      }
      this.slots[targetIdx] = correctId;
      this.lockedSlots[targetIdx] = true;
      this.wrongSlots[targetIdx] = false;
      this.save.energy = Math.max(0, this.save.energy - 20);
      this.selectedCardId = null;
      this.audio.playHint();
      this.showToast(
        `${dim.curatorTool} locked ${WORLDS[correctId].name} at Rank #${targetIdx + 1}!`,
        "success"
      );
      this.advanceTutorialProgress();
      this.renderHud();
      this.renderArena();
      this.persistSave();
    }
    // ===== Weigh & Verify =====
    weighHypothesis() {
      if (this.revealed || this.slots.some((s) => s === null)) return;
      const dim = this.getCurrentDim();
      const expectedIds = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue).map((c) => c.worldId);
      let allCorrect = true;
      let rightCount = 0;
      this.slots.forEach((id, idx) => {
        if (id === expectedIds[idx]) {
          this.lockedSlots[idx] = true;
          this.wrongSlots[idx] = false;
          rightCount++;
        } else {
          this.wrongSlots[idx] = true;
          allCorrect = false;
        }
      });
      if (allCorrect) {
        this.onDimensionSolved(dim);
      } else {
        this.save.streak = 0;
        this.save.energy = Math.max(15, this.save.energy - 12);
        this.audio.playWrong();
        navigator.vibrate?.([20, 40, 20]);
        this.el.fulcrumBeam.classList.remove("error-shake");
        void this.el.fulcrumBeam.offsetWidth;
        this.el.fulcrumBeam.classList.add("error-shake");
        this.showToast(
          rightCount > 0 ? `${rightCount} world${rightCount > 1 ? "s" : ""} locked in! Swap the red-bordered cards and weigh again.` : "Not balanced yet \u2014 check the clues and swap the highlighted cards!",
          "error"
        );
        this.renderHud();
        this.renderArena();
        this.persistSave();
      }
    }
    onDimensionSolved(dim) {
      this.revealed = true;
      const isFirstUnlock = !this.save.unlockedDimensions.includes(dim.id);
      if (isFirstUnlock) {
        this.save.unlockedDimensions.push(dim.id);
      }
      this.save.streak += 1;
      this.save.bestStreak = Math.max(this.save.bestStreak, this.save.streak);
      const energyGain = isFirstUnlock ? 30 : 15;
      this.save.energy = Math.min(100, this.save.energy + energyGain);
      const points = (isFirstUnlock ? 250 : 100) + this.save.streak * 25;
      this.save.score += points;
      if (!this.save.tutorialCompleted && this.currentDimIdx === 0) {
        this.save.tutorialCompleted = true;
        this.tutorialStep = 0;
        this.el.tutorialBanner.classList.add("hidden");
      }
      this.audio.playCorrect();
      this.backdrop.burst(void 0, void 0, "#10B981", 36);
      navigator.vibrate?.(25);
      this.renderHud();
      this.renderArena();
      this.persistSave();
      setTimeout(() => {
        this.audio.playUnlock();
        this.showUnlockModal(dim, energyGain);
      }, 620);
    }
    showUnlockModal(dim, energyGain) {
      this.el.unlockTitle.textContent = dim.mechanism.title;
      this.el.unlockSubtitle.textContent = dim.mechanism.subtitle;
      this.el.unlockEnergyBadge.textContent = `+${energyGain}\u26A1 ENERGY`;
      this.el.unlockDiagramBox.innerHTML = renderMechanismDiagram(dim.mechanism.diagramType);
      this.el.unlockNotes.innerHTML = renderGlossaryHTML(dim.mechanism.scientistNotes);
      this.el.unlockRealworld.innerHTML = renderGlossaryHTML(dim.mechanism.realWorldConnection);
      const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
      this.el.unlockRecordsStrip.innerHTML = sorted.map((c, idx) => {
        const w = WORLDS[c.worldId];
        return `<div class="record-mini-card">
          <img src="${w.sprite}" alt="${w.name}" />
          <div>
            <div class="record-mini-name">#${idx + 1} ${w.name}</div>
            <div class="record-mini-val">${c.displayValue}</div>
          </div>
        </div>`;
      }).join("");
      const allUnlocked = this.save.unlockedDimensions.length >= DIMENSIONS.length;
      this.el.btnUnlockNext.textContent = allUnlocked ? "CLAIM CURATOR RANK \u2605" : "NEXT DIMENSION \u25B6";
      this.el.unlockModal.classList.remove("hidden");
    }
    advanceToNextDimension() {
      if (this.save.unlockedDimensions.length >= DIMENSIONS.length) {
        this.showVictoryModal();
        return;
      }
      for (let offset = 1; offset <= DIMENSIONS.length; offset++) {
        const idx = (this.currentDimIdx + offset) % DIMENSIONS.length;
        if (!this.save.unlockedDimensions.includes(DIMENSIONS[idx].id)) {
          this.loadDimension(idx, true);
          return;
        }
      }
      this.loadDimension((this.currentDimIdx + 1) % DIMENSIONS.length, true);
    }
    showVictoryModal() {
      this.screen = "gameover";
      this.el.victoryScore.textContent = String(this.save.score);
      this.el.victoryStreak.textContent = String(this.save.bestStreak);
      this.el.victoryModal.classList.remove("hidden");
      this.backdrop.burst(void 0, void 0, "#F59E0B", 48);
    }
    // ===== Pop-Up Explanation Dialogue =====
    showConceptModal(dim) {
      this.el.conceptKicker.textContent = dim.introPopup.kicker;
      this.el.conceptTitle.textContent = dim.introPopup.title;
      this.el.conceptBody.innerHTML = renderGlossaryHTML(dim.introPopup.body);
      this.el.conceptTip.textContent = `Curator Tip: ${dim.introPopup.tip}`;
      this.el.conceptModal.classList.remove("hidden");
    }
    // ===== Dimension Picker =====
    openDimPicker() {
      this.el.dimPickerGrid.innerHTML = "";
      DIMENSIONS.forEach((dim, idx) => {
        const solved = this.save.unlockedDimensions.includes(dim.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dim-pick-btn";
        if (idx === this.currentDimIdx) btn.classList.add("active");
        if (solved) btn.classList.add("solved");
        btn.innerHTML = `
        <div>
          <div class="dim-pick-num">DIMENSION ${String(dim.index).padStart(2, "0")}</div>
          <div class="dim-pick-name">${dim.title}</div>
        </div>
        <span class="dim-pick-status">${solved ? "\u2713 UNLOCKED" : "OPEN"}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playClick();
          this.el.dimPickerModal.classList.add("hidden");
          this.loadDimension(idx, true);
        });
        this.el.dimPickerGrid.appendChild(btn);
      });
      this.el.dimPickerModal.classList.remove("hidden");
    }
    // ===== Atlas Dossier =====
    openDossier() {
      this.renderDossier();
      this.el.dossierModal.classList.remove("hidden");
    }
    renderDossier() {
      this.el.dossierTabCount.textContent = String(this.save.unlockedDimensions.length);
      this.el.tabRecords.classList.toggle("active", this.dossierTab === "records");
      this.el.tabGlossary.classList.toggle("active", this.dossierTab === "glossary");
      if (this.dossierTab === "glossary") {
        this.el.dossierBody.innerHTML = GLOSSARY_LIST.map(
          (g) => `<div class="dossier-entry">
          <div class="dossier-entry-title accent-cyan">${g.term}</div>
          <div class="dossier-entry-text">${g.definition}</div>
          <div class="glossary-pop-analogy">Analogy: ${g.analogy}</div>
        </div>`
        ).join("");
        return;
      }
      this.el.dossierBody.innerHTML = DIMENSIONS.map((dim) => {
        const unlocked = this.save.unlockedDimensions.includes(dim.id);
        if (!unlocked) {
          return `<div class="dossier-entry locked">
          <div class="dossier-entry-head">
            <span class="dossier-entry-num">DIMENSION ${String(dim.index).padStart(2, "0")}</span>
            <span class="dossier-entry-num">LOCKED</span>
          </div>
          <div class="dossier-entry-title">${dim.title}</div>
          <div class="dossier-entry-text">Sort this dimension on the Balance Scale Fulcrum to unlock its causal mechanism and scientist notes.</div>
        </div>`;
        }
        const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
        const top = sorted[sorted.length - 1];
        const low = sorted[0];
        return `<div class="dossier-entry">
        <div class="dossier-entry-head">
          <span class="dossier-entry-num">DIMENSION ${String(dim.index).padStart(2, "0")}</span>
          <span class="dossier-entry-num accent-emerald">\u2713 VERIFIED</span>
        </div>
        <div class="dossier-entry-title">${dim.title}</div>
        <div class="dossier-entry-mech">${dim.mechanism.title}</div>
        ${renderMechanismDiagram(dim.mechanism.diagramType)}
        <div class="dossier-entry-text"><strong>Extremes:</strong> ${WORLDS[low.worldId].name} (${low.displayValue}) \u2192 ${WORLDS[top.worldId].name} (${top.displayValue})</div>
        <div class="dossier-entry-text">${renderGlossaryHTML(dim.mechanism.scientistNotes)}</div>
        <div class="glossary-pop-analogy"><strong>Real World:</strong> ${dim.mechanism.realWorldConnection}</div>
      </div>`;
      }).join("");
    }
    // ===== Glossary Popover =====
    showGlossaryPopover(termId, anchor) {
      const entry = GLOSSARY[termId];
      if (!entry) return;
      this.el.glossaryPopTerm.textContent = entry.term;
      this.el.glossaryPopDef.textContent = entry.definition;
      this.el.glossaryPopAnalogy.textContent = `Real-Life Analogy: ${entry.analogy}`;
      const pop = this.el.glossaryPopover;
      pop.classList.remove("hidden");
      const rect = anchor.getBoundingClientRect();
      const popRect = pop.getBoundingClientRect();
      const left = Math.max(
        12,
        Math.min(window.innerWidth - popRect.width - 12, rect.left + rect.width / 2 - popRect.width / 2)
      );
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow > popRect.height + 16 ? rect.bottom + 8 : Math.max(12, rect.top - popRect.height - 8);
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    }
    showToast(msg, variant = "info") {
      window.clearTimeout(this.toastTimer);
      this.el.toast.textContent = msg;
      this.el.toast.className = `toast ${variant}`;
      this.toastTimer = window.setTimeout(() => {
        this.el.toast.classList.add("hidden");
      }, 3e3);
    }
    updateMuteButton() {
      this.el.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    autoSolveCurrent() {
      if (this.screen !== "playing") this.startGame();
      this.el.conceptModal.classList.add("hidden");
      const dim = this.getCurrentDim();
      const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
      this.slots = sorted.map((c) => c.worldId);
      this.renderArena();
      this.weighHypothesis();
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          const dim = self.getCurrentDim();
          return {
            screen: self.screen,
            score: self.save.score,
            lives: Math.max(1, Math.ceil(self.save.energy / 20)),
            player: {
              dimensionIndex: self.currentDimIdx,
              dimensionId: dim.id,
              unlockedCount: self.save.unlockedDimensions.length,
              streak: self.save.streak,
              energy: self.save.energy,
              tutorialStep: self.tutorialStep,
              placedCount: self.slots.filter(Boolean).length,
              requiredCount: self.slots.length
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.backdrop.step(dt);
          }
          self.backdrop.render();
        },
        pause() {
          self.paused = true;
          self.backdrop.setPaused(true);
        },
        resume() {
          self.paused = false;
          self.backdrop.setPaused(false);
        },
        startGame() {
          self.startGame();
        },
        openDossier() {
          self.openDossier();
        },
        selectDimension(index) {
          self.loadDimension(index, false);
        },
        autoSolveCurrent() {
          self.autoSolveCurrent();
        }
      };
      window.game = handle;
    }
    dispose() {
      this.unsubscribeAutoSave?.();
      this.backdrop.dispose();
      this.audio.dispose();
      window.removeEventListener("pointermove", this.onPointerMove);
      window.removeEventListener("pointerup", this.onPointerUp);
      window.removeEventListener("pointercancel", this.onPointerUp);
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
    const game = new SolarExtremesGame();
    await game.init();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      boot().catch((err) => console.error("Solar Extremes Atlas boot error:", err));
    });
  } else {
    boot().catch((err) => console.error("Solar Extremes Atlas boot error:", err));
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9kaW1lbnNpb25zLnRzIiwgIi4uL3NyYy9kYXRhL2dsb3NzYXJ5LnRzIiwgIi4uL3NyYy9kYXRhL3dvcmxkcy50cyIsICIuLi9zcmMvZGlhZ3JhbXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2JhY2tkcm9wLnRzIiwgIi4uL3NyYy9nYW1lLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBEaW1lbnNpb25Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBESU1FTlNJT05TOiBEaW1lbnNpb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAndGVtcGVyYXR1cmUnLFxuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnU3VyZmFjZSBUZW1wZXJhdHVyZScsXG4gICAgcXVlc3Rpb246ICdTb3J0IGZyb20gQ29sZGVzdCB0byBIb3R0ZXN0IEF2ZXJhZ2UgU3VyZmFjZScsXG4gICAgbG93TGFiZWw6ICdDT0xERVNUJyxcbiAgICBoaWdoTGFiZWw6ICdIT1RURVNUJyxcbiAgICB1bml0OiAnXHUwMEIwQycsXG4gICAgY3VyYXRvclRvb2w6ICdJbmZyYXJlZCBTcGVjdHJvbWV0ZXInLFxuICAgIGludHJvUG9wdXA6IHtcbiAgICAgIGtpY2tlcjogJ0RJTUVOU0lPTiAwMSBcdTIwMjIgVEhFUk1BTCBQSFlTSUNTJyxcbiAgICAgIHRpdGxlOiAnRGlzdGFuY2UgSXNuXHUyMDE5dCBFdmVyeXRoaW5nIScsXG4gICAgICBib2R5OiAnWW91IG1pZ2h0IGd1ZXNzIHRoZSBwbGFuZXQgY2xvc2VzdCB0byB0aGUgU3VuIGlzIGFsd2F5cyB0aGUgaG90dGVzdC4gV2F0Y2ggY2xvc2VseSBmb3IgYXRtb3NwaGVyZXMgdGhhdCB0cmlnZ2VyIGEgW1tncmVlbmhvdXNlX2VmZmVjdHxHcmVlbmhvdXNlIEVmZmVjdF1dIScsXG4gICAgICB0aXA6ICdSZWFkIGVhY2ggY2FyZFx1MjAxOXMgY2x1ZSBiZWZvcmUgcGxhY2luZyBpdCBvbiB0aGUgQmFsYW5jZSBTY2FsZSBGdWxjcnVtIGZyb20gQ29sZGVzdCAobGVmdCkgdG8gSG90dGVzdCAocmlnaHQpLicsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICB3b3JsZElkOiAndHJpdG9uJyxcbiAgICAgICAgY2x1ZTogJ0Zyb3plbiBuaXRyb2dlbi1pY2UgbW9vbiBvcmJpdGluZyBmYXItb2ZmIE5lcHR1bmUuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogLTIzNSxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnLTIzNSBcdTAwQjBDJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC4wOCxcbiAgICAgICAgZnVuRmFjdDogJ0NvbGRlc3QgbWVhc3VyZWQgc3VyZmFjZSBpbiB0aGUgU29sYXIgU3lzdGVtIFx1MjAxNCBuaXRyb2dlbiBmcmVlemVzIHNvbGlkIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnbWVyY3VyeScsXG4gICAgICAgIGNsdWU6ICdDbG9zZXN0IHRvIHRoZSBTdW4sIGJ1dCBhbG1vc3Qgbm8gYWlyIHRvIGhvbGQgaGVhdCBhdCBuaWdodC4nLFxuICAgICAgICBleGFjdFZhbHVlOiAxNjcsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJysxNjcgXHUwMEIwQycsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuNTYsXG4gICAgICAgIGZ1bkZhY3Q6ICdTd2luZ3MgZnJvbSArNDMwIFx1MDBCMEMgaW4gZGF5bGlnaHQgdG8gLTE4MCBcdTAwQjBDIGF0IG5pZ2h0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAndmVudXMnLFxuICAgICAgICBjbHVlOiAnU2Vjb25kIGZyb20gdGhlIFN1biwgd3JhcHBlZCBpbiBhIHRoaWNrIDk2JSBDT1x1MjA4MiBibGFua2V0LicsXG4gICAgICAgIGV4YWN0VmFsdWU6IDQ2NCxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnKzQ2NCBcdTAwQjBDJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnSG90IGVub3VnaCB0byBtZWx0IGxlYWQgXHUyMDE0IGRheSBhbmQgbmlnaHQsIGFsbCB5ZWFyIHJvdW5kIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ1J1bmF3YXkgR3JlZW5ob3VzZSBUcmFwcGluZycsXG4gICAgICBzdWJ0aXRsZTogJ1doeSBWZW51cyBPdXQtQmFrZXMgQ2xvc2VyIE1lcmN1cnknLFxuICAgICAgZGlhZ3JhbVR5cGU6ICdncmVlbmhvdXNlJyxcbiAgICAgIHNjaWVudGlzdE5vdGVzOlxuICAgICAgICAnRXZlbiB0aG91Z2ggTWVyY3VyeSBvcmJpdHMgbmVhcmx5IHR3aWNlIGFzIGNsb3NlIHRvIHRoZSBTdW4sIGl0IGhhcyB2aXJ0dWFsbHkgbm8gYXRtb3NwaGVyZSwgc28gaGVhdCBlc2NhcGVzIHN0cmFpZ2h0IGJhY2sgaW50byBzcGFjZSBldmVyeSBuaWdodC4gVmVudXMgaXMgd3JhcHBlZCBpbiBhbiB1bHRyYS1kZW5zZSBjYXJib24gZGlveGlkZSBibGFua2V0IHRoYXQgZHJpdmVzIGEgW1tncmVlbmhvdXNlX2VmZmVjdHxSdW5hd2F5IEdyZWVuaG91c2UgRWZmZWN0XV0sIHRyYXBwaW5nIG91dGdvaW5nIGluZnJhcmVkIGhlYXQgdW50aWwgaXRzIHN1cmZhY2Ugc3RheXMgaG90dGVyIHRoYW4gYSBwaXp6YSBvdmVuIGF0ICs0NjQgXHUwMEIwQy4nLFxuICAgICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICAgJ09uIEVhcnRoLCBhIG1pbGQgZ3JlZW5ob3VzZSBlZmZlY3Qga2VlcHMgb2NlYW5zIGxpcXVpZCBpbnN0ZWFkIG9mIGZyb3plbiBcdTIwMTQgYW5kIHRyYWNraW5nIGNhcmJvbiBkaW94aWRlIGxldmVscyBoZWxwcyBjbGltYXRlIHNjaWVudGlzdHMga2VlcCBFYXJ0aFx1MjAxOXMgZW5lcmd5IGJ1ZGdldCBiYWxhbmNlZC4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlbnNpdHknLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnQnVsayBEZW5zaXR5JyxcbiAgICBxdWVzdGlvbjogJ1NvcnQgZnJvbSBMZWFzdCBEZW5zZSAoRmxvYXRzISkgdG8gRGVuc2VzdCBXb3JsZCcsXG4gICAgbG93TGFiZWw6ICdMRUFTVCBERU5TRScsXG4gICAgaGlnaExhYmVsOiAnREVOU0VTVCcsXG4gICAgdW5pdDogJ2cvY21cdTAwQjMnLFxuICAgIGN1cmF0b3JUb29sOiAnR3JhdmltZXRyaWMgRGVuc2l0eSBTY2FubmVyJyxcbiAgICBpbnRyb1BvcHVwOiB7XG4gICAgICBraWNrZXI6ICdESU1FTlNJT04gMDIgXHUyMDIyIFBMQU5FVEFSWSBJTlRFUklPUlMnLFxuICAgICAgdGl0bGU6ICdDb3VsZCBhIEdpYW50IFBsYW5ldCBGbG9hdD8nLFxuICAgICAgYm9keTogJ1tbYnVsa19kZW5zaXR5fEJ1bGsgRGVuc2l0eV1dIG1lYXN1cmVzIGhvdyB0aWdodGx5IGEgd29ybGRcdTIwMTlzIG1hc3MgaXMgcGFja2VkLiBXYXRlciBoYXMgYSBkZW5zaXR5IG9mIDEuMCBnL2NtXHUwMEIzIFx1MjAxNCBhbnl0aGluZyBsZXNzIGRlbnNlIHdvdWxkIGZsb2F0IGluIGEgZ2lhbnQgYmF0aHR1YiEnLFxuICAgICAgdGlwOiAnQ29tcGFyZSBmbHVmZnkgZ2FzIHdvcmxkcyBhZ2FpbnN0IHJvY2t5IHBsYW5ldHMgd2l0aCBoZWF2eSBtZXRhbGxpYyBjb3Jlcy4nLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ3NhdHVybicsXG4gICAgICAgIGNsdWU6ICdIdWdlIGh5ZHJvZ2VuLWhlbGl1bSBnaWFudCB3aXRoIGxpZ2h0ZXIgaW50ZXJuYWwgY29tcHJlc3Npb24uJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMC42ODcsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzAuNjg3IGcvY21cdTAwQjMnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjEyLFxuICAgICAgICBmdW5GYWN0OiAnTGVzcyBkZW5zZSB0aGFuIGxpcXVpZCB3YXRlciAoMS4wIGcvY21cdTAwQjMpIFx1MjAxNCBTYXR1cm4gd291bGQgZmxvYXQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdqdXBpdGVyJyxcbiAgICAgICAgY2x1ZTogJzMxOFx1MDBENyBFYXJ0aFx1MjAxOXMgbWFzcyBzcXVlZXplcyBpdHMgaHlkcm9nZW4gZ2FzIG11Y2ggdGlnaHRlci4nLFxuICAgICAgICBleGFjdFZhbHVlOiAxLjMzLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcxLjMzIGcvY21cdTAwQjMnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjI4LFxuICAgICAgICBmdW5GYWN0OiAnRXh0cmVtZSB3ZWlnaHQgY29tcHJlc3NlcyBKdXBpdGVyXHUyMDE5cyBnYXMgaW50byBsaXF1aWQgbWV0YWxsaWMgaHlkcm9nZW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtYXJzJyxcbiAgICAgICAgY2x1ZTogJ1NtYWxsZXIgcm9ja3kgcGxhbmV0IHdpdGggYSBsaWdodGVyLCBsZXNzIGNvbXByZXNzZWQgY29yZS4nLFxuICAgICAgICBleGFjdFZhbHVlOiAzLjkzLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICczLjkzIGcvY21cdTAwQjMnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjcyLFxuICAgICAgICBmdW5GYWN0OiAnTWFkZSBvZiBzaWxpY2F0ZSByb2NrIGFuZCBhIHNtYWxsZXIgaXJvbi1zdWxmaWRlIGNvcmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdlYXJ0aCcsXG4gICAgICAgIGNsdWU6ICdMYXJnZSBpcm9uLW5pY2tlbCBjb3JlIHNxdWVlemVkIHRpZ2h0IGJ5IHN0cm9uZyBzZWxmLWdyYXZpdHkuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogNS41MSxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnNS41MSBnL2NtXHUwMEIzJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnRGVuc2VzdCBwbGFuZXQgaW4gdGhlIFNvbGFyIFN5c3RlbSBcdTIwMTQgYmVhdGluZyBldmVuIGlyb24tcmljaCBNZXJjdXJ5IScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ0NvcmUgSXJvbiBGcmFjdGlvbiAmIEh5ZHJvZ2VuIENvbXByZXNzaWJpbGl0eScsXG4gICAgICBzdWJ0aXRsZTogJ1doeSBTYXR1cm4gRmxvYXRzIFdoaWxlIEVhcnRoIFNpbmtzIExpa2UgSXJvbicsXG4gICAgICBkaWFncmFtVHlwZTogJ2RlbnNpdHknLFxuICAgICAgc2NpZW50aXN0Tm90ZXM6XG4gICAgICAgICdFYXJ0aCB0b3BzIHRoZSBkZW5zaXR5IGNoYXJ0IHRoYW5rcyB0byBpdHMgaHVnZSBbW2NvcmVfaXJvbl9mcmFjdGlvbnxDb3JlIElyb24gRnJhY3Rpb25dXSBwbHVzIGdyYXZpdGF0aW9uYWwgc2VsZi1jb21wcmVzc2lvbiBzcXVlZXppbmcgaXRzIGludGVyaW9yLiBNZWFud2hpbGUsIFNhdHVybiBpcyBtb3N0bHkgbGlnaHR3ZWlnaHQgaHlkcm9nZW4gZ2FzLCBhbmQgYmVjYXVzZSBpdCBoYXMgbGVzcyBtYXNzIHRoYW4gSnVwaXRlciwgW1toeWRyb2dlbl9jb21wcmVzc2liaWxpdHl8SHlkcm9nZW4gQ29tcHJlc3NpYmlsaXR5XV0gZG9lc25cdTIwMTl0IGNydXNoIGl0IGFzIHRpZ2h0bHkgXHUyMDE0IGxlYXZpbmcgaXRzIGF2ZXJhZ2UgZGVuc2l0eSBhdCAwLjY4NyBnL2NtXHUwMEIzLCBsaWdodGVyIHRoYW4gd2F0ZXIhJyxcbiAgICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAgICdTaGlwcyBtYWRlIG9mIHN0ZWVsIGZsb2F0IGZvciB0aGUgc2FtZSBidWxrLWRlbnNpdHkgcmVhc29uOiBob2xsb3cgYWlyIGluc2lkZSBsb3dlcnMgdGhlIHNoaXBcdTIwMTlzIGF2ZXJhZ2UgZGVuc2l0eSBiZWxvdyB3YXRlclx1MjAxOXMgMS4wIGcvY21cdTAwQjMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb3RhdGlvbicsXG4gICAgaW5kZXg6IDMsXG4gICAgdGl0bGU6ICdSb3RhdGlvbiBTcGVlZCcsXG4gICAgcXVlc3Rpb246ICdTb3J0IGZyb20gU2xvd2VzdCBTcGluIChMb25nZXN0IERheSkgdG8gRmFzdGVzdCBTcGluJyxcbiAgICBsb3dMYWJlbDogJ1NMT1dFU1QgU1BJTicsXG4gICAgaGlnaExhYmVsOiAnRkFTVEVTVCBTUElOJyxcbiAgICB1bml0OiAnU3BpbiBSYXRlJyxcbiAgICBjdXJhdG9yVG9vbDogJ0RvcHBsZXIgU3BpbiBSYWRhcicsXG4gICAgaW50cm9Qb3B1cDoge1xuICAgICAga2lja2VyOiAnRElNRU5TSU9OIDAzIFx1MjAyMiBTUElOIERZTkFNSUNTJyxcbiAgICAgIHRpdGxlOiAnRmFzdGVzdCAmIFNsb3dlc3QgUGxhbmV0YXJ5IERheXMnLFxuICAgICAgYm9keTogJ0FzIGdpYW50IGNsb3VkcyBvZiBnYXMgY29sbGFwc2VkIGludG8gcGxhbmV0cywgW1thbmd1bGFyX21vbWVudHVtfEFuZ3VsYXIgTW9tZW50dW1dXSBtYWRlIHRoZW0gc3BpbiBmYXN0ZXIgXHUyMDE0IHVubGVzcyBhbmNpZW50IGNvbGxpc2lvbnMgb3Igc29sYXIgdGlkZXMgYnJha2VkIHRoZW0hJyxcbiAgICAgIHRpcDogJ1Nsb3dlc3Qgcm90YXRpb24gKGxvbmdlc3QgZGF5KSBnb2VzIG9uIHRoZSBsZWZ0OyBmYXN0ZXN0IHdoaXJsd2luZCBzcGluIGdvZXMgb24gdGhlIHJpZ2h0LicsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICB3b3JsZElkOiAndmVudXMnLFxuICAgICAgICBjbHVlOiAnU3BpbnMgYmFja3dhcmQgc28gc2xvd2x5IHRoYXQgb25lIGRheSBpcyBsb25nZXIgdGhhbiBpdHMgeWVhciEnLFxuICAgICAgICBleGFjdFZhbHVlOiAxLCAvLyAxIC8gMjQzIGRheXMgKHNsb3dlc3QpXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzI0MyBFYXJ0aCBkYXlzJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC4wNixcbiAgICAgICAgZnVuRmFjdDogJ1JvdGF0ZXMgcmV0cm9ncmFkZSAoYmFja3dhcmRzKSBcdTIwMTQgdGhlIFN1biByaXNlcyBpbiB0aGUgd2VzdCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ21hcnMnLFxuICAgICAgICBjbHVlOiAnUm9ja3kgd29ybGQgd2l0aCBhIGRheSBhbG1vc3QgaWRlbnRpY2FsIHRvIEVhcnRoXHUyMDE5cy4nLFxuICAgICAgICBleGFjdFZhbHVlOiAyMy40LCAvLyB+MjRoIDM3bVxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcyNGggMzdtJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC40MixcbiAgICAgICAgZnVuRmFjdDogJ01hcnMgcm92ZXJzIHJ1biBvbiBcIlNvbHNcIiBcdTIwMTQganVzdCAzNyBtaW51dGVzIGxvbmdlciB0aGFuIGFuIEVhcnRoIGRheS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ3NhdHVybicsXG4gICAgICAgIGNsdWU6ICdSYXBpZGx5IHNwaW5uaW5nIGdhcyBnaWFudCBub3RpY2VhYmx5IGZsYXR0ZW5lZCBhdCBpdHMgcG9sZXMuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogNTQuMCwgLy8gMTBoIDMzbVxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcxMGggMzNtJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC44NixcbiAgICAgICAgZnVuRmFjdDogJ0Zhc3Qgc3BpbiBidWxnZXMgU2F0dXJuXHUyMDE5cyBlcXVhdG9yIG5lYXJseSAxMCUgd2lkZXIgdGhhbiBpdHMgcG9sZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdqdXBpdGVyJyxcbiAgICAgICAgY2x1ZTogJ0NvbG9zc2FsIGdhcyBnaWFudCBjb21wbGV0aW5nIGEgZnVsbCB0dXJuIGluIHVuZGVyIDEwIGhvdXJzIScsXG4gICAgICAgIGV4YWN0VmFsdWU6IDYwLjUsIC8vIDloIDU1bVxuICAgICAgICBkaXNwbGF5VmFsdWU6ICc5aCA1NW0nLFxuICAgICAgICBnYXVnZVJhdGlvOiAxLjAsXG4gICAgICAgIGZ1bkZhY3Q6ICdGYXN0ZXN0LXNwaW5uaW5nIHBsYW5ldCBcdTIwMTQgY2xvdWQgdG9wcyByYWNlIGF0IH40NSwwMDAga20vaCEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1lY2hhbmlzbToge1xuICAgICAgdGl0bGU6ICdBbmd1bGFyIE1vbWVudHVtIENvbnNlcnZhdGlvbiAmIEJyYWtpbmcnLFxuICAgICAgc3VidGl0bGU6ICdXaHkgTWFzc2l2ZSBKdXBpdGVyIENvbXBsZXRlcyBhIERheSBpbiBVbmRlciAxMCBIb3VycycsXG4gICAgICBkaWFncmFtVHlwZTogJ3JvdGF0aW9uJyxcbiAgICAgIHNjaWVudGlzdE5vdGVzOlxuICAgICAgICAnSnVwaXRlciBwdWxsZWQgaW4gYSBjb2xvc3NhbCBzd2lybGluZyBkaXNrIG9mIGdhcyBkdXJpbmcgaXRzIGJpcnRoLiBCeSBbW2FuZ3VsYXJfbW9tZW50dW18QW5ndWxhciBNb21lbnR1bV1dIGNvbnNlcnZhdGlvbiwgcHVsbGluZyBhbGwgdGhhdCBtYXNzIGlud2FyZCBzcGVkIHVwIGl0cyBzcGluIGRyYW1hdGljYWxseSBcdTIwMTQganVzdCBsaWtlIGEgZmlndXJlIHNrYXRlciBwdWxsaW5nIGluIHRoZWlyIGFybXMuIEluIGNvbnRyYXN0LCBWZW51c1x1MjAxOXMgdWx0cmEtdGhpY2sgYXRtb3NwaGVyZSBhbmQgc29sYXIgZ3Jhdml0YXRpb25hbCB0aWRlcyBhY3RlZCBsaWtlIGJyYWtlcyBvdmVyIGJpbGxpb25zIG9mIHllYXJzLCBzbG93aW5nIGl0cyBzcGluIHRvIGEgMjQzLWRheSBjcmF3bC4nLFxuICAgICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICAgJ1RyeSBzcGlubmluZyBnZW50bHkgb24gYSBzd2l2ZWwgY2hhaXIgd2l0aCBhcm1zIG91dHN0cmV0Y2hlZCwgdGhlbiB0dWNrIHlvdXIgYXJtcyBpbiBcdTIwMTQgeW91XHUyMDE5bGwgaW5zdGFudGx5IHNwZWVkIHVwIGZyb20gdGhlIGV4YWN0IHNhbWUgcGh5c2ljcyEnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vdW50YWluJyxcbiAgICBpbmRleDogNCxcbiAgICB0aXRsZTogJ1RhbGxlc3QgTW91bnRhaW4gUGVhaycsXG4gICAgcXVlc3Rpb246ICdTb3J0IGZyb20gU2hvcnRlc3QgUGVhayB0byBUYWxsZXN0IFNvbGFyIFN5c3RlbSBWb2xjYW5vJyxcbiAgICBsb3dMYWJlbDogJ1NIT1JURVNUIFBFQUsnLFxuICAgIGhpZ2hMYWJlbDogJ1RBTExFU1QgUEVBSycsXG4gICAgdW5pdDogJ2ttJyxcbiAgICBjdXJhdG9yVG9vbDogJ09yYml0YWwgTGFzZXIgQWx0aW1ldGVyJyxcbiAgICBpbnRyb1BvcHVwOiB7XG4gICAgICBraWNrZXI6ICdESU1FTlNJT04gMDQgXHUyMDIyIFBMQU5FVEFSWSBHRU9MT0dZJyxcbiAgICAgIHRpdGxlOiAnSG93IEhpZ2ggQ2FuIGEgTW91bnRhaW4gR3Jvdz8nLFxuICAgICAgYm9keTogJ09uIEVhcnRoLCBtb3ZpbmcgW1twbGF0ZV90ZWN0b25pY3N8UGxhdGUgVGVjdG9uaWNzXV0gYW5kIHN0cm9uZyBncmF2aXR5IGxpbWl0IGhvdyB0YWxsIGEgdm9sY2FubyBjYW4gcGlsZSB1cC4gT24gc21hbGxlciB3b3JsZHMsIHJvY2sgY2FuIGNsaW1iIGludG8gdGhlIHN0cmF0b3NwaGVyZSEnLFxuICAgICAgdGlwOiAnQ29tcGFyZSBmYW1vdXMgcGVha3MgZnJvbSBFYXJ0aCwgVmVudXMsIE1hcnMsIGFuZCBldmVuIHRoZSBhc3Rlcm9pZCBiZWx0LicsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnY2VyZXMnLFxuICAgICAgICBjbHVlOiAnQWh1bmEgTW9ucyBcdTIwMTQgYW4gaWN5IGNyeW8tdm9sY2FubyBvbiBhIHRpbnkgYXN0ZXJvaWQtYmVsdCBkd2FyZi4nLFxuICAgICAgICBleGFjdFZhbHVlOiA0LjAsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzQuMCBrbScsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuMTgsXG4gICAgICAgIGZ1bkZhY3Q6ICdCdWlsdCBieSBzYWx0eSBtdWQgYW5kIGljZSBlcnVwdGluZyBvbnRvIENlcmVzXHUyMDE5cyBzdXJmYWNlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnZWFydGgnLFxuICAgICAgICBjbHVlOiAnTXQuIEV2ZXJlc3QgcmlzZXMgOC44NSBrbSBhYm92ZSBzZWEgbGV2ZWwgKE1hdW5hIEtlYSB+MTAuMiBrbSBiYXNlLXRvLXBlYWspLicsXG4gICAgICAgIGV4YWN0VmFsdWU6IDguODUsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzguODUga20nLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjQwLFxuICAgICAgICBmdW5GYWN0OiAnRWFydGhcdTIwMTlzIHN0cm9uZyBncmF2aXR5IGFuZCBlcm9zaW9uIGNhcCBtb3VudGFpbiBoZWlnaHRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAndmVudXMnLFxuICAgICAgICBjbHVlOiAnTWF4d2VsbCBNb250ZXMgXHUyMDE0IHRvd2VyaW5nIG1vdW50YWluIHJhbmdlIHB1c2hlZCB1cCBieSBjcnVzdGFsIGZvbGRpbmcuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMTEuMCxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnMTEuMCBrbScsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuNTQsXG4gICAgICAgIGZ1bkZhY3Q6ICdDYXBwZWQgd2l0aCBtZXRhbGxpYyBcInNub3dcIiBvZiBsZWFkIGFuZCBiaXNtdXRoIHN1bGZpZGUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtYXJzJyxcbiAgICAgICAgY2x1ZTogJ09seW1wdXMgTW9ucyBcdTIwMTQgYSBzaGllbGQgdm9sY2FubyBuZWFybHkgM1x1MDBENyB0YWxsZXIgdGhhbiBNdC4gRXZlcmVzdCEnLFxuICAgICAgICBleGFjdFZhbHVlOiAyMS45LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcyMS45IGttJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnQXMgd2lkZSBhcyBBcml6b25hIFx1MjAxNCBpdHMgc3VtbWl0IHBva2VzIGFib3ZlIG1vc3Qgb2YgTWFyc1x1MjAxOXMgYWlyIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ0xvdyBHcmF2aXR5ICYgU3RhdGlvbmFyeSBDcnVzdCBIb3RzcG90cycsXG4gICAgICBzdWJ0aXRsZTogJ0hvdyBNYXJzIEJ1aWx0IE9seW1wdXMgTW9ucyAyMS45IGttIFRhbGwnLFxuICAgICAgZGlhZ3JhbVR5cGU6ICdtb3VudGFpbicsXG4gICAgICBzY2llbnRpc3ROb3RlczpcbiAgICAgICAgJ01hcnMgaGFzIHR3byBzdXBlcnBvd2VycyBmb3IgZ3Jvd2luZyBtZWdhLXZvbGNhbm9lczogaXRzIGdyYXZpdHkgaXMgb25seSAzOCUgb2YgRWFydGhcdTIwMTlzIChzbyBnaWFudCByb2NrIHN0YWNrcyBkb25cdTIwMTl0IHNhZyB1bmRlciB0aGVpciBvd24gd2VpZ2h0KSwgYW5kIE1hcnMgbGFja3MgYWN0aXZlIFtbcGxhdGVfdGVjdG9uaWNzfFBsYXRlIFRlY3Rvbmljc11dLiBCZWNhdXNlIHRoZSBNYXJ0aWFuIGNydXN0IHN0YXllZCBwYXJrZWQgb3ZlciBvbmUgbWFnbWEgcGx1bWUgZm9yIGh1bmRyZWRzIG9mIG1pbGxpb25zIG9mIHllYXJzLCBsYXZhIHBpbGVkIHN0cmFpZ2h0IHVwIGluIHRoZSBleGFjdCBzYW1lIHNwb3QuJyxcbiAgICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAgICdPbiBFYXJ0aCwgdGhlIFBhY2lmaWMgdGVjdG9uaWMgcGxhdGUgZHJpZnRzIG92ZXIgYSBtYWdtYSBob3RzcG90IFx1MjAxNCB0aGF0XHUyMDE5cyB3aHkgSGF3YWlpIGlzIGEgbG9uZyBjaGFpbiBvZiBtZWRpdW0gaXNsYW5kcyBpbnN0ZWFkIG9mIG9uZSBzaW5nbGUgbWVnYS12b2xjYW5vIScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FueW9uJyxcbiAgICBpbmRleDogNSxcbiAgICB0aXRsZTogJ0RlZXBlc3QgQ2FueW9uIC8gUmlmdCcsXG4gICAgcXVlc3Rpb246ICdTb3J0IGZyb20gU2hhbGxvd2VzdCB0byBEZWVwZXN0IFBsYW5ldGFyeSBDaGFzbScsXG4gICAgbG93TGFiZWw6ICdTSEFMTE9XRVNUJyxcbiAgICBoaWdoTGFiZWw6ICdERUVQRVNUJyxcbiAgICB1bml0OiAna20gZGVlcCcsXG4gICAgY3VyYXRvclRvb2w6ICdSYWRhciBUb3BvZ3JhcGh5IE1hcHBlcicsXG4gICAgaW50cm9Qb3B1cDoge1xuICAgICAga2lja2VyOiAnRElNRU5TSU9OIDA1IFx1MjAyMiBURUNUT05JQyBDSEFTTVMnLFxuICAgICAgdGl0bGU6ICdSaXZlcnMgdnMuIFBsYW5ldC1TcGxpdHRpbmcgUmlmdHMnLFxuICAgICAgYm9keTogJ1dhdGVyIGNhcnZlZCB0aGUgR3JhbmQgQ2FueW9uLCBidXQgdGhlIFNvbGFyIFN5c3RlbVx1MjAxOXMgbW9zdCBleHRyZW1lIGNoYXNtcyB3ZXJlIHRvcm4gb3BlbiBieSBbW2NydXN0YWxfcmlmdGluZ3xDcnVzdGFsIFJpZnRpbmddXSBhbmQgcGx1bmdpbmcgdGVjdG9uaWMgcGxhdGVzIScsXG4gICAgICB0aXA6ICdDb21wYXJlIGZhbW91cyBjYW55b25zIGFuZCB0cmVuY2hlcyBmcm9tIHNoYWxsb3dlc3QgdG8gZGVlcGVzdC4nLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ2VhcnRoJyxcbiAgICAgICAgY2x1ZTogJ0dyYW5kIENhbnlvbiAoY29udGluZW50YWwgcml2ZXIgZ29yZ2UgY2FydmVkIGJ5IHRoZSBDb2xvcmFkbyBSaXZlcikuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMS44LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcxLjgga20nLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjE2LFxuICAgICAgICBmdW5GYWN0OiAnQ2FydmVkIG92ZXIgfjYgbWlsbGlvbiB5ZWFycyBieSBmbG93aW5nIHdhdGVyIGFuZCB1cGxpZnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtZXJjdXJ5JyxcbiAgICAgICAgY2x1ZTogJ0dyZWF0IFZhbGxleSBcdTIwMTQgYSBnaWFudCB0cm91Z2ggYnVja2xlZCB3aGVuIE1lcmN1cnlcdTIwMTlzIGlyb24gY29yZSBzaHJhbmsuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMy4wLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICczLjAga20nLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjMwLFxuICAgICAgICBmdW5GYWN0OiAnT3ZlciAxLDAwMCBrbSBsb25nLCBmb3JtZWQgYXMgTWVyY3VyeSBjb29sZWQgYW5kIHdyaW5rbGVkIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnbWFycycsXG4gICAgICAgIGNsdWU6ICdWYWxsZXMgTWFyaW5lcmlzIFx1MjAxNCBhIGNvbG9zc2FsIDQsMDAwIGttIHRlY3RvbmljIHJpZnQgc2NhciBhY3Jvc3MgTWFycy4nLFxuICAgICAgICBleGFjdFZhbHVlOiA3LjAsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzcuMCBrbScsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuNjYsXG4gICAgICAgIGZ1bkZhY3Q6ICdMb25nIGVub3VnaCB0byBzdHJldGNoIGZyb20gTmV3IFlvcmsgdG8gTG9zIEFuZ2VsZXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdwbHV0bycsXG4gICAgICAgIGNsdWU6ICdXYWl0IFx1MjAxNCBFYXJ0aFx1MjAxOXMgTWFyaWFuYSBUcmVuY2ggaXMgMTEga20gZGVlcCEgQ29tcGFyZSBQbHV0b1x1MjAxOXMgaWN5IFRhcnRhcnVzIERvcnNhIHZzLiBWYWxsZXMgTWFyaW5lcmlzPyBIZXJlLCBOZXB0dW5lXHUyMDE5cyBvY2Vhbi10cmVuY2ggcml2YWw6IEVhcnRoXHUyMDE5cyBNYXJpYW5hIFRyZW5jaCEnLFxuICAgICAgICBleGFjdFZhbHVlOiAxMS4wLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcxMS4wIGttJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnV2FpdCBcdTIwMTQgbGV0XHUyMDE5cyB1c2UgcmVhbCBkaXN0aW5jdCB3b3JsZHMgc28gbm8gcGxhbmV0IHJlcGVhdHMgaW4gb25lIHJvdW5kIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ0NydXN0YWwgU3RyZXRjaGluZyAmIFN1YmR1Y3Rpb24gUmlmdGluZycsXG4gICAgICBzdWJ0aXRsZTogJ0hvdyBUZWN0b25pYyBGb3JjZXMgUmlwIE9wZW4gS2lsb21ldGVyLURlZXAgQ2hhc21zJyxcbiAgICAgIGRpYWdyYW1UeXBlOiAnY2FueW9uJyxcbiAgICAgIHNjaWVudGlzdE5vdGVzOlxuICAgICAgICAnVmFsbGVzIE1hcmluZXJpcyBvbiBNYXJzIHdhc25cdTIwMTl0IGNhcnZlZCBieSBhIHJpdmVyIFx1MjAxNCBpdCB3YXMgcmlwcGVkIG9wZW4gYnkgW1tjcnVzdGFsX3JpZnRpbmd8Q3J1c3RhbCBSaWZ0aW5nXV0gd2hlbiB0aGUgbmVhcmJ5IFRoYXJzaXMgdm9sY2FuaWMgYnVsZ2Ugc3dlbGxlZCBhbmQgc3RyZXRjaGVkIHRoZSBjcnVzdCB1bnRpbCBpdCBjcmFja2VkIDcga20gZGVlcC4gT24gRWFydGgsIGFjdGl2ZSBbW3BsYXRlX3RlY3Rvbmljc3xQbGF0ZSBUZWN0b25pY3NdXSBkaXZlcyBvbmUgb2NlYW4gc2xhYiBiZW5lYXRoIGFub3RoZXIgdG8gZm9ybSB0aGUgMTEga20tZGVlcCBNYXJpYW5hIFRyZW5jaCEnLFxuICAgICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICAgJ0FmcmljYVx1MjAxOXMgR3JlYXQgUmlmdCBWYWxsZXkgaXMgYSByZWFsLWxpZmUgdmVyc2lvbiBvZiBjcnVzdGFsIHN0cmV0Y2hpbmcgaGFwcGVuaW5nIHJpZ2h0IG5vdyBcdTIwMTQgc2xvd2x5IHNwbGl0dGluZyBFYXN0IEFmcmljYSBhcGFydCBvdmVyIG1pbGxpb25zIG9mIHllYXJzLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3Jhdml0eScsXG4gICAgaW5kZXg6IDYsXG4gICAgdGl0bGU6ICdTdXJmYWNlIEdyYXZpdHknLFxuICAgIHF1ZXN0aW9uOiAnU29ydCBmcm9tIFdlYWtlc3QgUHVsbCB0byBTdHJvbmdlc3QgR3Jhdml0eScsXG4gICAgbG93TGFiZWw6ICdXRUFLRVNUIFBVTEwnLFxuICAgIGhpZ2hMYWJlbDogJ1NUUk9OR0VTVCBQVUxMJyxcbiAgICB1bml0OiAnbS9zXHUwMEIyJyxcbiAgICBjdXJhdG9yVG9vbDogJ0FjY2VsZXJvbWV0ZXIgUHJvYmUnLFxuICAgIGludHJvUG9wdXA6IHtcbiAgICAgIGtpY2tlcjogJ0RJTUVOU0lPTiAwNiBcdTIwMjIgR1JBVklUQVRJT05BTCBQVUxMJyxcbiAgICAgIHRpdGxlOiAnTWFzcyB2cy4gU2l6ZTogVGhlIEdyYXZpdHkgQmFsYW5jZScsXG4gICAgICBib2R5OiAnU3VyZmFjZSBncmF2aXR5IGRlcGVuZHMgb24gQk9USCBtYXNzIGFuZCByYWRpdXMgdmlhIHRoZSBbW2ludmVyc2Vfc3F1YXJlX2xhd3xJbnZlcnNlIFNxdWFyZSBMYXddXS4gQSBodWdlIHBsYW5ldCB3aXRoIHB1ZmZpZXIgbGF5ZXJzIGRvZXNuXHUyMDE5dCBhbHdheXMgaGF2ZSAxMDBcdTAwRDcgRWFydGhcdTIwMTlzIGdyYXZpdHkhJyxcbiAgICAgIHRpcDogJ1NvcnQgZnJvbSB0aGUgbGlnaHRlc3QgbW9vbi1ib3VuY2UgZ3Jhdml0eSB0byB0aGUgaGVhdmllc3QgZ2FzLWdpYW50IHB1bGwuJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdwbHV0bycsXG4gICAgICAgIGNsdWU6ICdUaW55IGljeSBkd2FyZiBwbGFuZXQgXHUyMDE0IGEgNDUga2cgc3R1ZGVudCB3ZWlnaHMgbGVzcyB0aGFuIDMga2cgaGVyZSEnLFxuICAgICAgICBleGFjdFZhbHVlOiAwLjYyLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcwLjYyIG0vc1x1MDBCMicsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuMDYsXG4gICAgICAgIGZ1bkZhY3Q6ICdKdXN0IDYlIG9mIEVhcnRoXHUyMDE5cyBncmF2aXR5IFx1MjAxNCB5b3UgY291bGQganVtcCBvdmVyIGEgaG91c2UhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtb29uJyxcbiAgICAgICAgY2x1ZTogJ0VhcnRoXHUyMDE5cyByb2NreSBzYXRlbGxpdGUgd2hlcmUgQXBvbGxvIGFzdHJvbmF1dHMgYm91bmRlZCBlZmZvcnRsZXNzbHkuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMS42MixcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnMS42MiBtL3NcdTAwQjInLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjE0LFxuICAgICAgICBmdW5GYWN0OiAnQWJvdXQgMS82dGggb2YgRWFydGhcdTIwMTlzIGdyYXZpdHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdlYXJ0aCcsXG4gICAgICAgIGNsdWU6ICdPdXIgaG9tZSBiZW5jaG1hcms6IDEuMDAgZyBvZiBzdGVhZHkgZG93bndhcmQgcHVsbC4nLFxuICAgICAgICBleGFjdFZhbHVlOiA5LjgxLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICc5LjgxIG0vc1x1MDBCMicsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuNDQsXG4gICAgICAgIGZ1bkZhY3Q6ICdQZXJmZWN0bHkgYmFsYW5jZWQgdG8gaG9sZCBhIGJyZWF0aGFibGUgYXRtb3NwaGVyZSBhbmQgbGlxdWlkIHNlYXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdqdXBpdGVyJyxcbiAgICAgICAgY2x1ZTogJzMxOFx1MDBENyBFYXJ0aFx1MjAxOXMgbWFzcywgdGhvdWdoIGl0cyB3aWRlIHJhZGl1cyBzcHJlYWRzIG91dCB0aGUgcHVsbC4nLFxuICAgICAgICBleGFjdFZhbHVlOiAyNC44LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcyNC44IG0vc1x1MDBCMicsXG4gICAgICAgIGdhdWdlUmF0aW86IDEuMCxcbiAgICAgICAgZnVuRmFjdDogJzIuNVx1MDBENyBFYXJ0aFx1MjAxOXMgZ3Jhdml0eSBhdCB0aGUgY2xvdWQgdG9wcyBcdTIwMTQgeW91XHUyMDE5ZCBmZWVsIDIuNVx1MDBENyBoZWF2aWVyIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ01hc3MtdG8tUmFkaXVzIFJhdGlvIChJbnZlcnNlIFNxdWFyZSBMYXcpJyxcbiAgICAgIHN1YnRpdGxlOiAnV2h5IEp1cGl0ZXIgSGFzIDMxOFx1MDBENyBFYXJ0aFx1MjAxOXMgTWFzcyBCdXQgT25seSAyLjVcdTAwRDcgSXRzIFN1cmZhY2UgR3Jhdml0eScsXG4gICAgICBkaWFncmFtVHlwZTogJ2dyYXZpdHknLFxuICAgICAgc2NpZW50aXN0Tm90ZXM6XG4gICAgICAgICdHcmF2aXR5IHB1bGxzIGhhcmRlciB3aGVuIGEgcGxhbmV0IGhhcyBtb3JlIG1hc3MsIGJ1dCB3ZWFrZW5zIHF1aWNrbHkgd2l0aCBkaXN0YW5jZSBmcm9tIHRoZSBjZW50ZXIgYWNjb3JkaW5nIHRvIHRoZSBbW2ludmVyc2Vfc3F1YXJlX2xhd3xJbnZlcnNlIFNxdWFyZSBMYXddXSAoZyA9IEcgXHUwMEQ3IE1hc3MgXHUwMEY3IFJhZGl1c1x1MDBCMikuIEp1cGl0ZXIgaXMgMzE4IHRpbWVzIG1vcmUgbWFzc2l2ZSB0aGFuIEVhcnRoLCB5ZXQgaXRzIGNsb3VkIHRvcHMgc2l0IDExIHRpbWVzIGZhcnRoZXIgZnJvbSBpdHMgY29yZSBcdTIwMTQgZGl2aWRpbmcgdGhhdCBncmF2aXR5IGJ5IDExXHUwMEIyID0gMTIxIHNvIHN1cmZhY2UgZ3Jhdml0eSBpcyBqdXN0IDIuNVx1MDBENyBFYXJ0aFx1MjAxOXMhJyxcbiAgICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAgICdFbmdpbmVlcnMgdXNlIHRoZSBleGFjdCBzYW1lIGdyYXZpdHkgZm9ybXVsYSB0byBjYWxjdWxhdGUgaG93IHN0cm9uZyBzcGFjZWNyYWZ0IHRocnVzdGVycyBtdXN0IGJlIHRvIGxhbmQgc2FmZWx5IG9uIHRoZSBNb29uIHZzLiBNYXJzLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJlc3N1cmUnLFxuICAgIGluZGV4OiA3LFxuICAgIHRpdGxlOiAnQXRtb3NwaGVyaWMgUHJlc3N1cmUnLFxuICAgIHF1ZXN0aW9uOiAnU29ydCBmcm9tIE5lYXItVmFjdXVtIHRvIENydXNoaW5nIFN1cmZhY2UgUHJlc3N1cmUnLFxuICAgIGxvd0xhYmVsOiAnVkFDVVVNJyxcbiAgICBoaWdoTGFiZWw6ICdDUlVTSElORycsXG4gICAgdW5pdDogJ2JhcicsXG4gICAgY3VyYXRvclRvb2w6ICdCYXJvbWV0cmljIERlc2NlbnQgU2Vuc29yJyxcbiAgICBpbnRyb1BvcHVwOiB7XG4gICAgICBraWNrZXI6ICdESU1FTlNJT04gMDcgXHUyMDIyIEFUTU9TUEhFUklDIFdFSUdIVCcsXG4gICAgICB0aXRsZTogJ1RoZSBXZWlnaHQgb2YgYW4gT2NlYW4gb2YgQWlyJyxcbiAgICAgIGJvZHk6ICdbW2F0bW9zcGhlcmljX3ByZXNzdXJlfEF0bW9zcGhlcmljIFByZXNzdXJlXV0gaXMgdGhlIHRvdGFsIHdlaWdodCBvZiBhaXIgc3RhY2tlZCBhYm92ZSB5b3VyIGhlYWQuIEVhcnRoIHNlYSBsZXZlbCBpcyAxLjAgYmFyIFx1MjAxNCBzb21lIHdvcmxkcyBoYXZlIHByYWN0aWNhbGx5IHplcm8sIHdoaWxlIG9uZSBjcnVzaGVzIHRpdGFuaXVtIScsXG4gICAgICB0aXA6ICdTb3J0IGZyb20gYWlybGVzcyB2YWN1dW0gdG8gZGVlcC1vY2Vhbi1saWtlIHN1cmZhY2UgcHJlc3N1cmUuJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtZXJjdXJ5JyxcbiAgICAgICAgY2x1ZTogJ1Njb3JjaGVkIHJvY2sgd2hvc2Ugd2VhayBncmF2aXR5ICYgc29sYXIgd2luZCBzdHJpcHBlZCBhd2F5IGl0cyBhaXIuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMC4wMDAwMDAxLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICd+MCBiYXInLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjA0LFxuICAgICAgICBmdW5GYWN0OiAnT25seSBhIHdoaXNwZXItdGhpbiBleG9zcGhlcmUgb2YgYXRvbXMga25vY2tlZCBvZmYgdGhlIHJvY2suJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtYXJzJyxcbiAgICAgICAgY2x1ZTogJ1RoaW4gQ09cdTIwODIgc2t5IFx1MjAxNCBsZXNzIHRoYW4gMSUgb2YgRWFydGhcdTIwMTlzIGFpciBwcmVzc3VyZS4nLFxuICAgICAgICBleGFjdFZhbHVlOiAwLjAwNixcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnMC4wMDYgYmFyJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC4xNCxcbiAgICAgICAgZnVuRmFjdDogJ1NvIHRoaW4gdGhhdCBsaXF1aWQgd2F0ZXIgaW5zdGFudGx5IGJvaWxzIG9yIGZyZWV6ZXMgb24gdGhlIHN1cmZhY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdlYXJ0aCcsXG4gICAgICAgIGNsdWU6ICdDb21mb3J0YWJsZSBuaXRyb2dlbi1veHlnZW4gYmxhbmtldCBzdXBwb3J0aW5nIGNsb3VkcyBhbmQgbGlmZS4nLFxuICAgICAgICBleGFjdFZhbHVlOiAxLjAsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzEuMCBiYXInLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjM0LFxuICAgICAgICBmdW5GYWN0OiAnQWJvdXQgMSBraWxvZ3JhbSBvZiBhaXIgcHVzaGVzIG9uIGV2ZXJ5IHNxdWFyZSBjZW50aW1ldGVyIG9mIHlvdXIgc2tpbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ3ZlbnVzJyxcbiAgICAgICAgY2x1ZTogJ0NvbG9zc2FsIENPXHUyMDgyIGF0bW9zcGhlcmUgcHJlc3NpbmcgbGlrZSA5MDAgbWV0ZXJzIHVuZGVyd2F0ZXIhJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogOTIuMCxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnOTIgYmFyJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnQ3J1c2hlZCBlYXJseSByb2JvdGljIGxhbmRlcnMgd2l0aGluIG1pbnV0ZXMgdG8gdHdvIGhvdXJzIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogJ0F0bW9zcGhlcmljIE1hc3MgJiBHcmF2aXR5IFJldGVudGlvbicsXG4gICAgICBzdWJ0aXRsZTogJ1doeSBWZW51cyBDcnVzaGVzIExhbmRlcnMgV2hpbGUgTWFycyBCYXJlbHkgSG9sZHMgYSBCcmVlemUnLFxuICAgICAgZGlhZ3JhbVR5cGU6ICdwcmVzc3VyZScsXG4gICAgICBzY2llbnRpc3ROb3RlczpcbiAgICAgICAgJ1tbYXRtb3NwaGVyaWNfcHJlc3N1cmV8QXRtb3NwaGVyaWMgUHJlc3N1cmVdXSBkZXBlbmRzIG9uIGhvdyBtdWNoIGdhcyBhIHBsYW5ldCBob2xkcyBhbmQgaG93IHN0cm9uZ2x5IGdyYXZpdHkgcHVsbHMgaXQgZG93bi4gVmVudXMgb3V0Z2Fzc2VkIG1hc3NpdmUgdm9sY2Fub2VzIG9mIGhlYXZ5IENPXHUyMDgyIHdpdGggbm8gbGlxdWlkIG9jZWFucyB0byBhYnNvcmIgaXQsIHN0YWNraW5nIDkyIHRpbWVzIEVhcnRoXHUyMDE5cyBhaXIgbWFzcyBvdmVyaGVhZC4gTWFyc1x1MjAxOXMgd2Vha2VyIGdyYXZpdHkgYW5kIGxvc3QgbWFnbmV0aWMgc2hpZWxkIGxldCB0aGUgc29sYXIgd2luZCBzdHJpcCBtb3N0IG9mIGl0cyBhbmNpZW50IGFpciBhd2F5LicsXG4gICAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgICAnU2N1YmEgZGl2ZXJzIGZlZWwgcHJlc3N1cmUgY2xpbWIgYnkgKzEgYmFyIGZvciBldmVyeSAxMCBtZXRlcnMgdGhleSBkaXZlIFx1MjAxNCBzdGFuZGluZyBvbiBWZW51cyBmZWVscyBsaWtlIGRpdmluZyBuZWFybHkgYSBmdWxsIGtpbG9tZXRlciBiZW5lYXRoIEVhcnRoXHUyMDE5cyBvY2VhbiEnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ29yYml0JyxcbiAgICBpbmRleDogOCxcbiAgICB0aXRsZTogJ09yYml0YWwgU3BlZWQnLFxuICAgIHF1ZXN0aW9uOiAnU29ydCBmcm9tIFNsb3dlc3QgT3V0ZXIgT3JiaXQgdG8gRmFzdGVzdCBJbm5lciBTcHJpbnQnLFxuICAgIGxvd0xhYmVsOiAnU0xPV0VTVCBPUkJJVCcsXG4gICAgaGlnaExhYmVsOiAnRkFTVEVTVCBPUkJJVCcsXG4gICAgdW5pdDogJ2ttL3MnLFxuICAgIGN1cmF0b3JUb29sOiAnS2VwbGVyaWFuIFRlbGVtZXRyeSBBcnJheScsXG4gICAgaW50cm9Qb3B1cDoge1xuICAgICAga2lja2VyOiAnRElNRU5TSU9OIDA4IFx1MjAyMiBPUkJJVEFMIE1FQ0hBTklDUycsXG4gICAgICB0aXRsZTogJ1JhY2luZyBBcm91bmQgdGhlIFN1bicsXG4gICAgICBib2R5OiAnQWNjb3JkaW5nIHRvIFtba2VwbGVyc190aGlyZF9sYXd8S2VwbGVyXHUyMDE5cyBUaGlyZCBMYXddXSwgdGhlIGNsb3NlciBhIHBsYW5ldCBvcmJpdHMgdG8gdGhlIFN1biwgdGhlIGhhcmRlciBzb2xhciBncmF2aXR5IHB1bGxzIFx1MjAxNCBzbyBpdCBtdXN0IHJhY2UgZmFzdGVyIHRvIGF2b2lkIGZhbGxpbmcgaW4hJyxcbiAgICAgIHRpcDogJ1NvcnQgZnJvbSB0aGUgY2FsbSBvdXRlci1zeXN0ZW0gY3J1aXNlciB0byB0aGUgYmxpc3RlcmluZyBpbm5lci1zeXN0ZW0gc3ByaW50ZXIuJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICduZXB0dW5lJyxcbiAgICAgICAgY2x1ZTogJzMwXHUwMEQ3IGZhcnRoZXIgZnJvbSB0aGUgU3VuIHRoYW4gRWFydGggXHUyMDE0IHRha2VzIDE2NSB5ZWFycyBwZXIgbGFwIScsXG4gICAgICAgIGV4YWN0VmFsdWU6IDUuNCxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnNS40IGttL3MnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjEyLFxuICAgICAgICBmdW5GYWN0OiAnQ29tcGxldGVkIG9ubHkgT05FIGZ1bGwgb3JiaXQgc2luY2UgaXRzIGRpc2NvdmVyeSBpbiAxODQ2IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnanVwaXRlcicsXG4gICAgICAgIGNsdWU6ICdNaWRkbGUtc3lzdGVtIGdpYW50IGNydWlzaW5nIDUuMlx1MDBENyBmYXJ0aGVyIGZyb20gdGhlIFN1biB0aGFuIEVhcnRoLicsXG4gICAgICAgIGV4YWN0VmFsdWU6IDEzLjEsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzEzLjEga20vcycsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuMzAsXG4gICAgICAgIGZ1bkZhY3Q6ICdUYWtlcyBuZWFybHkgMTIgRWFydGggeWVhcnMgdG8gbG9vcCBhcm91bmQgdGhlIFN1biBvbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnZWFydGgnLFxuICAgICAgICBjbHVlOiAnT3JiaXRzIDE1MCBtaWxsaW9uIGttIGZyb20gdGhlIFN1biBhdCBvdmVyIDEwNywwMDAga20vaCEnLFxuICAgICAgICBleGFjdFZhbHVlOiAyOS44LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcyOS44IGttL3MnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjY0LFxuICAgICAgICBmdW5GYWN0OiAnUmlnaHQgbm93IHlvdSBhcmUgZmx5aW5nIH4zMCBrbSBldmVyeSBzaW5nbGUgc2Vjb25kIGFyb3VuZCB0aGUgU3VuIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnbWVyY3VyeScsXG4gICAgICAgIGNsdWU6ICdIdWdzIHRoZSBTdW4gY2xvc2VseSBhbmQgY29tcGxldGVzIGEgZnVsbCB5ZWFyIGluIGp1c3QgODggZGF5cyEnLFxuICAgICAgICBleGFjdFZhbHVlOiA0Ny40LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICc0Ny40IGttL3MnLFxuICAgICAgICBnYXVnZVJhdGlvOiAxLjAsXG4gICAgICAgIGZ1bkZhY3Q6ICdGYXN0ZXN0IHBsYW5ldCBpbiB0aGUgU29sYXIgU3lzdGVtIFx1MjAxNCBuZWFybHkgOVx1MDBENyBmYXN0ZXIgdGhhbiBOZXB0dW5lIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWVjaGFuaXNtOiB7XG4gICAgICB0aXRsZTogXCJLZXBsZXIncyBUaGlyZCBMYXcgJiBTb2xhciBHcmF2aXR5XCIsXG4gICAgICBzdWJ0aXRsZTogJ1doeSBJbm5lciBXb3JsZHMgU3ByaW50IFdoaWxlIE91dGVyIEdpYW50cyBHbGlkZScsXG4gICAgICBkaWFncmFtVHlwZTogJ29yYml0JyxcbiAgICAgIHNjaWVudGlzdE5vdGVzOlxuICAgICAgICAnQW4gb3JiaXQgaXMgYSBjb250aW51b3VzIGJhbGFuY2UgYmV0d2VlbiBmb3J3YXJkIHNwZWVkIGFuZCB0aGUgU3VuXHUyMDE5cyBpbndhcmQgZ3Jhdml0eS4gTmVhciB0aGUgU3VuLCBncmF2aXR5IGlzIGludGVuc2UsIHNvIE1lcmN1cnkgbXVzdCByb2NrZXQgYXQgNDcuNCBrbS9zIHRvIHN0YXkgYWxvZnQuIEZhciBvdXQgYXQgTmVwdHVuZSwgc29sYXIgZ3Jhdml0eSBpcyA5MDBcdTAwRDcgd2Vha2VyIFx1MjAxNCBzbyBbW2tlcGxlcnNfdGhpcmRfbGF3fEtlcGxlclx1MjAxOXMgVGhpcmQgTGF3XV0gc2V0cyBOZXB0dW5lXHUyMDE5cyBvcmJpdGFsIHNwZWVkIHRvIGEgbGVpc3VyZWx5IDUuNCBrbS9zLicsXG4gICAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgICAnVGhlIEludGVybmF0aW9uYWwgU3BhY2UgU3RhdGlvbiBvcmJpdHMgY2xvc2UgdG8gRWFydGggYXQgNy43IGttL3MgKDkwIG1pbnV0ZXMgcGVyIGxhcCksIHdoaWxlIGRpc3RhbnQgd2VhdGhlciBzYXRlbGxpdGVzIG9yYml0IG11Y2ggaGlnaGVyIGFuZCBzbG93ZXIgc28gdGhleSBtYXRjaCBFYXJ0aFx1MjAxOXMgMjQtaG91ciBzcGluLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGlsdCcsXG4gICAgaW5kZXg6IDksXG4gICAgdGl0bGU6ICdBeGlhbCBUaWx0JyxcbiAgICBxdWVzdGlvbjogJ1NvcnQgZnJvbSBVcHJpZ2h0IFNwaW4gdG8gRXh0cmVtZSBTaWRld2F5cyBSb2xsJyxcbiAgICBsb3dMYWJlbDogJ1VQUklHSFQgKDBcdTAwQjApJyxcbiAgICBoaWdoTGFiZWw6ICdTSURFV0FZUyAoOThcdTAwQjApJyxcbiAgICB1bml0OiAnXHUwMEIwJyxcbiAgICBjdXJhdG9yVG9vbDogJ0d5cm9zY29waWMgQXhpcyBUcmFja2VyJyxcbiAgICBpbnRyb1BvcHVwOiB7XG4gICAgICBraWNrZXI6ICdESU1FTlNJT04gMDkgXHUyMDIyIFNFQVNPTlMgJiBJTVBBQ1RTJyxcbiAgICAgIHRpdGxlOiAnV2h5IFBsYW5ldHMgTGVhbicsXG4gICAgICBib2R5OiAnW1theGlhbF90aWx0fEF4aWFsIFRpbHRdXSBnaXZlcyBwbGFuZXRzIHRoZWlyIHNlYXNvbnMuIE1vc3Qgd29ybGRzIHRpbHQgZ2VudGx5LCBidXQgZ2lhbnQgYW5jaWVudCBjb2xsaXNpb25zIGtub2NrZWQgb25lIGljZSBnaWFudCBjb21wbGV0ZWx5IG9udG8gaXRzIHNpZGUhJyxcbiAgICAgIHRpcDogJ1NvcnQgZnJvbSBhbG1vc3QgemVybyB0aWx0IChubyBzZWFzb25zKSB0byB0aGUgd2lsZGVzdCBzaWRld2F5cyByb2xsLicsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICB3b3JsZElkOiAnbWVyY3VyeScsXG4gICAgICAgIGNsdWU6ICdTcGlucyBhbG1vc3Qgc3RyYWlnaHQgdXAtYW5kLWRvd24gXHUyMDE0IHZpcnR1YWxseSB6ZXJvIHNlYXNvbnMhJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMC4wMyxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnMC4wM1x1MDBCMCcsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuMDUsXG4gICAgICAgIGZ1bkZhY3Q6ICdQZXJtYW5lbnRseSBzaGFkb3dlZCBwb2xhciBjcmF0ZXJzIGhpZGUgd2F0ZXIgaWNlIHJpZ2h0IG5lYXIgdGhlIFN1biEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ2p1cGl0ZXInLFxuICAgICAgICBjbHVlOiAnQmFyZWx5IGxlYW5zIGF0IGFsbCwga2VlcGluZyBpdHMgY2xvdWQgYmFuZHMgc3RlYWR5IHllYXItcm91bmQuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMy4xLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICczLjFcdTAwQjAnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjEyLFxuICAgICAgICBmdW5GYWN0OiAnQWxtb3N0IG5vIHNlYXNvbmFsIGNoYW5nZSBhY3Jvc3MgaXRzIDEyLXllYXIgb3JiaXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdlYXJ0aCcsXG4gICAgICAgIGNsdWU6ICdHZW50bGUgbGVhbiB0aGF0IGNyZWF0ZXMgc3ByaW5nLCBzdW1tZXIsIGF1dHVtbiwgYW5kIHdpbnRlci4nLFxuICAgICAgICBleGFjdFZhbHVlOiAyMy40LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcyMy40XHUwMEIwJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC4zNixcbiAgICAgICAgZnVuRmFjdDogJ091ciBsYXJnZSBNb29uIGhlbHBzIHN0YWJpbGl6ZSBFYXJ0aFx1MjAxOXMgdGlsdCBmb3Igc3RlYWR5IGNsaW1hdGVzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JsZElkOiAndXJhbnVzJyxcbiAgICAgICAgY2x1ZTogJ1JvbGxzIG9uIGl0cyBzaWRlIGFsb25nIGl0cyBvcmJpdCB3aXRoIDQyLXllYXIgcG9sYXIgc3VtbWVycyEnLFxuICAgICAgICBleGFjdFZhbHVlOiA5Ny44LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICc5Ny44XHUwMEIwJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMS4wLFxuICAgICAgICBmdW5GYWN0OiAnSXRzIHJpbmdzIGFuZCBtb29ucyBvcmJpdCB2ZXJ0aWNhbGx5IGxpa2UgYSBjb3NtaWMgYnVsbHNleWUhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtZWNoYW5pc206IHtcbiAgICAgIHRpdGxlOiAnR2lhbnQgUHJvdG9wbGFuZXRhcnkgSW1wYWN0IEhpc3RvcnknLFxuICAgICAgc3VidGl0bGU6ICdIb3cgYSBDb3NtaWMgQ29sbGlzaW9uIEtub2NrZWQgVXJhbnVzIFNpZGV3YXlzJyxcbiAgICAgIGRpYWdyYW1UeXBlOiAndGlsdCcsXG4gICAgICBzY2llbnRpc3ROb3RlczpcbiAgICAgICAgJ1BsYW5ldHMgZm9ybWVkIHNwaW5uaW5nIHJvdWdobHkgdXByaWdodCBmcm9tIHRoZSBzYW1lIGZsYXQgc29sYXIgbmVidWxhLiBTY2llbnRpc3RzIHRoaW5rIFVyYW51cyBzdWZmZXJlZCBvbmUgb3IgbW9yZSBjb2xvc3NhbCBpbXBhY3RzIGZyb20gRWFydGgtc2l6ZWQgcHJvdG9wbGFuZXRzIGJpbGxpb25zIG9mIHllYXJzIGFnbywga25vY2tpbmcgaXRzIFtbYXhpYWxfdGlsdHxBeGlhbCBUaWx0XV0gdG8gYW4gYXN0b25pc2hpbmcgOTcuOFx1MDBCMCBzbyBlYWNoIHBvbGUgZmFjZXMgdGhlIFN1biBjb250aW51b3VzbHkgZm9yIDQyIEVhcnRoIHllYXJzIGF0IGEgdGltZSEnLFxuICAgICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICAgJ0VhcnRoXHUyMDE5cyAyMy40XHUwMEIwIHRpbHQgaXMgdGhlIHJlYWwgcmVhc29uIHdlIGhhdmUgc3VtbWVyIGFuZCB3aW50ZXIgXHUyMDE0IG5vdCBkaXN0YW5jZSBmcm9tIHRoZSBTdW4hIEluIGZhY3QsIEVhcnRoIGlzIHNsaWdodGx5IGNsb3NlciB0byB0aGUgU3VuIGluIEphbnVhcnkuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdlc2NhcGUnLFxuICAgIGluZGV4OiAxMCxcbiAgICB0aXRsZTogJ0VzY2FwZSBWZWxvY2l0eScsXG4gICAgcXVlc3Rpb246ICdTb3J0IGZyb20gRWFzaWVzdCBMaWZ0b2ZmIHRvIERlZXBlc3QgR3Jhdml0eSBXZWxsJyxcbiAgICBsb3dMYWJlbDogJ0VBU0lFU1QgTElGVE9GRicsXG4gICAgaGlnaExhYmVsOiAnREVFUEVTVCBXRUxMJyxcbiAgICB1bml0OiAna20vcycsXG4gICAgY3VyYXRvclRvb2w6ICdMYXVuY2ggRGVsdGEtViBDYWxjdWxhdG9yJyxcbiAgICBpbnRyb1BvcHVwOiB7XG4gICAgICBraWNrZXI6ICdESU1FTlNJT04gMTAgXHUyMDIyIFJPQ0tFVCBQSFlTSUNTJyxcbiAgICAgIHRpdGxlOiAnQnJlYWtpbmcgRnJlZSBJbnRvIFNwYWNlJyxcbiAgICAgIGJvZHk6ICdbW2VzY2FwZV92ZWxvY2l0eXxFc2NhcGUgVmVsb2NpdHldXSBpcyB0aGUgc3BlZWQgYSByb2NrZXQgbmVlZHMgdG8gYnJlYWsgY29tcGxldGVseSBmcmVlIGZyb20gYSB3b3JsZFx1MjAxOXMgZ3Jhdml0eSB3ZWxsIHdpdGhvdXQgZmFsbGluZyBiYWNrLicsXG4gICAgICB0aXA6ICdGaW5hbCBEaW1lbnNpb24hIFNvcnQgZnJvbSB0aGUgZWFzaWVzdCBkd2FyZi1wbGFuZXQgaG9wIHRvIHRoZSBtb3N0IGV4dHJlbWUgZ2lhbnQtcGxhbmV0IGVzY2FwZS4nLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ2NlcmVzJyxcbiAgICAgICAgY2x1ZTogJ1RpbnkgYXN0ZXJvaWQtYmVsdCBkd2FyZiBcdTIwMTQgYSBmYXN0IGpldCBwbGFuZSBjb3VsZCBuZWFybHkgZXNjYXBlIScsXG4gICAgICAgIGV4YWN0VmFsdWU6IDAuNTEsXG4gICAgICAgIGRpc3BsYXlWYWx1ZTogJzAuNTEga20vcycsXG4gICAgICAgIGdhdWdlUmF0aW86IDAuMDUsXG4gICAgICAgIGZ1bkZhY3Q6ICdKdXN0IDUxMCBtZXRlcnMgcGVyIHNlY29uZCBcdTIwMTQgTkFTQVx1MjAxOXMgRGF3biBwcm9iZSBvcmJpdGVkIGl0IHdpdGggZ2VudGxlIGlvbiB0aHJ1c3RlcnMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdtb29uJyxcbiAgICAgICAgY2x1ZTogJ1NtYWxsIGx1bmFyIGdyYXZpdHkgd2VsbCBcdTIwMTQgQXBvbGxvXHUyMDE5cyB0aW55IGFzY2VudCBtb2R1bGUgbGlmdGVkIG9mZiBlYXNpbHkuJyxcbiAgICAgICAgZXhhY3RWYWx1ZTogMi4zOCxcbiAgICAgICAgZGlzcGxheVZhbHVlOiAnMi4zOCBrbS9zJyxcbiAgICAgICAgZ2F1Z2VSYXRpbzogMC4xMixcbiAgICAgICAgZnVuRmFjdDogJ0xlc3MgdGhhbiBhIHF1YXJ0ZXIgb2YgRWFydGhcdTIwMTlzIGVzY2FwZSBzcGVlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29ybGRJZDogJ2VhcnRoJyxcbiAgICAgICAgY2x1ZTogJ1JlcXVpcmVzIGh1Z2UgbXVsdGktc3RhZ2Ugcm9ja2V0cyByZWFjaGluZyA0MCwyNzAga20vaCB0byBsZWF2ZS4nLFxuICAgICAgICBleGFjdFZhbHVlOiAxMS4yLFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICcxMS4yIGttL3MnLFxuICAgICAgICBnYXVnZVJhdGlvOiAwLjM0LFxuICAgICAgICBmdW5GYWN0OiAnVGhhdFx1MjAxOXMgb3ZlciAzMiB0aW1lcyB0aGUgc3BlZWQgb2Ygc291bmQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmxkSWQ6ICdqdXBpdGVyJyxcbiAgICAgICAgY2x1ZTogJ0RlZXBlc3QgcGxhbmV0YXJ5IGdyYXZpdHkgd2VsbCBpbiB0aGUgZW50aXJlIFNvbGFyIFN5c3RlbSEnLFxuICAgICAgICBleGFjdFZhbHVlOiA1OS41LFxuICAgICAgICBkaXNwbGF5VmFsdWU6ICc1OS41IGttL3MnLFxuICAgICAgICBnYXVnZVJhdGlvOiAxLjAsXG4gICAgICAgIGZ1bkZhY3Q6ICdPdmVyIDVcdTAwRDcgRWFydGhcdTIwMTlzIGVzY2FwZSBzcGVlZCBcdTIwMTQgdHJhcHMgZXZlbiBsaWdodHdlaWdodCBoeWRyb2dlbiBnYXMgZm9yZXZlciEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1lY2hhbmlzbToge1xuICAgICAgdGl0bGU6ICdHcmF2aXRhdGlvbmFsIFBvdGVudGlhbCBXZWxsIERlcHRoJyxcbiAgICAgIHN1YnRpdGxlOiAnV2h5IEdpYW50IFBsYW5ldHMgSG9sZCBUaGljayBIeWRyb2dlbiBXaGlsZSBUaW55IFdvcmxkcyBMb3NlIFRoZWlyIEFpcicsXG4gICAgICBkaWFncmFtVHlwZTogJ2VzY2FwZScsXG4gICAgICBzY2llbnRpc3ROb3RlczpcbiAgICAgICAgJ1tbZXNjYXBlX3ZlbG9jaXR5fEVzY2FwZSBWZWxvY2l0eV1dIG1lYXN1cmVzIGhvdyBkZWVwIGEgcGxhbmV0XHUyMDE5cyBncmF2aXR5IHdlbGwgaXMgKHZcdTIwOTEgPSBcdTIyMUEoMkdNIFx1MDBGNyBSKSkuIEJlY2F1c2UgSnVwaXRlclx1MjAxOXMgZXNjYXBlIHZlbG9jaXR5IGlzIGEgc3RhZ2dlcmluZyA1OS41IGttL3MsIGV2ZW4gZmFzdC1tb3ZpbmcgaHlkcm9nZW4gZ2FzIG1vbGVjdWxlcyBjYW5ub3QgZXNjYXBlIHRvIHNwYWNlIFx1MjAxNCB3aGljaCBpcyB3aHkgSnVwaXRlciBrZXB0IGEgbWFzc2l2ZSBhdG1vc3BoZXJlIHdoaWxlIHRpbnkgQ2VyZXMgKDAuNTEga20vcykgbG9zdCBpdHMgZ2FzZXMgbG9uZyBhZ28uJyxcbiAgICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAgICdSb2NrZXQgZW5naW5lZXJzIHBsYW4gbXVsdGktc3RhZ2Ugcm9ja2V0cyBhbmQgTW9vbi9NYXJzIHJlZnVlbGluZyBiYXNlcyBzcGVjaWZpY2FsbHkgYmVjYXVzZSBlc2NhcGluZyBFYXJ0aFx1MjAxOXMgMTEuMiBrbS9zIGdyYXZpdHkgd2VsbCB1c2VzIGZhciBtb3JlIGZ1ZWwgdGhhbiBsYXVuY2hpbmcgZnJvbSB0aGUgTW9vblx1MjAxOXMgMi4zOCBrbS9zIHdlbGwhJyxcbiAgICB9LFxuICB9LFxuXTtcblxuLy8gQ2xlYW4gdXAgRGltZW5zaW9uIDUgY2FyZCA0IChyZXBsYWNlIHBsYWNlaG9sZGVyIGNsdWUgd2l0aCBNYXJpYW5hIFRyZW5jaCAvIEVhcnRoIHZzLiBkaXN0aW5jdCB3b3JsZHMhKVxuLy8gTGV0J3MgbWFrZSBzdXJlIERpbWVuc2lvbiA1IHVzZXMgNCBkaXN0aW5jdCB3b3JsZHMgY2xlYW5seTpcbi8vIE1vb24gKFZhbGxpcyBTY2hyb3RlcmkgfjEuMCBrbSksIE1lcmN1cnkgKEdyZWF0IFZhbGxleSB+My4wIGttKSwgTWFycyAoVmFsbGVzIE1hcmluZXJpcyB+Ny4wIGttKSwgRWFydGggKE1hcmlhbmEgVHJlbmNoIH4xMS4wIGttKSFcbkRJTUVOU0lPTlNbNF0uY2FyZHMgPSBbXG4gIHtcbiAgICB3b3JsZElkOiAnbW9vbicsXG4gICAgY2x1ZTogJ1ZhbGxpcyBTY2hyXHUwMEY2dGVyaSBcdTIwMTQgYSB3aW5kaW5nIHZvbGNhbmljIGxhdmEtY2hhbm5lbCB2YWxsZXkgb24gdGhlIE1vb24uJyxcbiAgICBleGFjdFZhbHVlOiAxLjAsXG4gICAgZGlzcGxheVZhbHVlOiAnMS4wIGttJyxcbiAgICBnYXVnZVJhdGlvOiAwLjEyLFxuICAgIGZ1bkZhY3Q6ICdDYXJ2ZWQgYnkgYW5jaWVudCByaXZlcnMgb2Ygc3VwZXItaG90IGZsb3dpbmcgYmFzYWx0IGxhdmEhJyxcbiAgfSxcbiAge1xuICAgIHdvcmxkSWQ6ICdtZXJjdXJ5JyxcbiAgICBjbHVlOiAnR3JlYXQgVmFsbGV5IFx1MjAxNCBhIGdpYW50IHRyb3VnaCBidWNrbGVkIHdoZW4gTWVyY3VyeVx1MjAxOXMgaXJvbiBjb3JlIHNocmFuay4nLFxuICAgIGV4YWN0VmFsdWU6IDMuMCxcbiAgICBkaXNwbGF5VmFsdWU6ICczLjAga20nLFxuICAgIGdhdWdlUmF0aW86IDAuMzIsXG4gICAgZnVuRmFjdDogJ092ZXIgMSwwMDAga20gbG9uZywgZm9ybWVkIGFzIE1lcmN1cnkgY29vbGVkIGFuZCB3cmlua2xlZCEnLFxuICB9LFxuICB7XG4gICAgd29ybGRJZDogJ21hcnMnLFxuICAgIGNsdWU6ICdWYWxsZXMgTWFyaW5lcmlzIFx1MjAxNCBhIGNvbG9zc2FsIDQsMDAwIGttIHRlY3RvbmljIHJpZnQgc2NhciBhY3Jvc3MgTWFycy4nLFxuICAgIGV4YWN0VmFsdWU6IDcuMCxcbiAgICBkaXNwbGF5VmFsdWU6ICc3LjAga20nLFxuICAgIGdhdWdlUmF0aW86IDAuNjgsXG4gICAgZnVuRmFjdDogJ0RlZXBlc3QgbGFuZCBjYW55b24gaW4gdGhlIFNvbGFyIFN5c3RlbSBcdTIwMTQgc3RyZXRjaGVzIGFjcm9zcyBhIHdob2xlIGNvbnRpbmVudCEnLFxuICB9LFxuICB7XG4gICAgd29ybGRJZDogJ2VhcnRoJyxcbiAgICBjbHVlOiAnTWFyaWFuYSBUcmVuY2ggXHUyMDE0IG9jZWFuIGZsb29yIGRyYWdnZWQgZGVlcCBkb3duIGJ5IGEgZGl2aW5nIHRlY3RvbmljIHBsYXRlLicsXG4gICAgZXhhY3RWYWx1ZTogMTEuMCxcbiAgICBkaXNwbGF5VmFsdWU6ICcxMS4wIGttJyxcbiAgICBnYXVnZVJhdGlvOiAxLjAsXG4gICAgZnVuRmFjdDogJ0RlZXBlciB0aGFuIE10LiBFdmVyZXN0IGlzIHRhbGwgXHUyMDE0IGhpZGRlbiBiZW5lYXRoIHRoZSBQYWNpZmljIE9jZWFuIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEdsb3NzYXJ5VGVybSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBSZWNvcmQ8c3RyaW5nLCBHbG9zc2FyeVRlcm0+ID0ge1xuICBncmVlbmhvdXNlX2VmZmVjdDoge1xuICAgIGlkOiAnZ3JlZW5ob3VzZV9lZmZlY3QnLFxuICAgIHRlcm06ICdHcmVlbmhvdXNlIEVmZmVjdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGdhc2VzIGxpa2UgY2FyYm9uIGRpb3hpZGUgbGV0IHN1bmxpZ2h0IGluIGJ1dCB0cmFwIG91dGdvaW5nIGhlYXQgKGluZnJhcmVkIGVuZXJneSkgbmVhciBhIHBsYW5ldFx1MjAxOXMgc3VyZmFjZS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnTGlrZSBhIHBhcmtlZCBjYXIgaW4gdGhlIHN1biB3aXRoIGl0cyB3aW5kb3dzIHJvbGxlZCB1cCBcdTIwMTQgaGVhdCBnZXRzIGluIGVhc2lseSBidXQgY2Fubm90IGVzY2FwZS4nLFxuICB9LFxuICBidWxrX2RlbnNpdHk6IHtcbiAgICBpZDogJ2J1bGtfZGVuc2l0eScsXG4gICAgdGVybTogJ0J1bGsgRGVuc2l0eScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgdGlnaHRseSBwYWNrZWQgYSBwbGFuZXRcdTIwMTlzIHRvdGFsIG1hc3MgaXMgaW5zaWRlIGl0cyB0b3RhbCB2b2x1bWUsIG1lYXN1cmVkIGluIGdyYW1zIHBlciBjdWJpYyBjZW50aW1ldGVyIChnL2NtXHUwMEIzKS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnQSBib3dsaW5nIGJhbGwgYW5kIGEgYmVhY2ggYmFsbCBjYW4gYmUgdGhlIHNhbWUgc2l6ZSwgYnV0IHRoZSBib3dsaW5nIGJhbGwgaGFzIG11Y2ggaGlnaGVyIGRlbnNpdHkgYmVjYXVzZSBpdHMgaW5zaWRlcyBhcmUgcGFja2VkIGhlYXZpZXIuJyxcbiAgfSxcbiAgY29yZV9pcm9uX2ZyYWN0aW9uOiB7XG4gICAgaWQ6ICdjb3JlX2lyb25fZnJhY3Rpb24nLFxuICAgIHRlcm06ICdDb3JlIElyb24gRnJhY3Rpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHNoYXJlIG9mIGEgcm9ja3kgcGxhbmV0XHUyMDE5cyBtYXNzIG1hZGUgb2YgZGVuc2UgaXJvbiBhbmQgbmlja2VsIHN1bmsgZGVlcCBpbnRvIGl0cyBtZXRhbGxpYyBjb3JlLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGEgY2hvY29sYXRlIHRydWZmbGUgd2l0aCBhIGhlYXZ5IHN0ZWVsIG1hcmJsZSBoaWRkZW4gYXQgdGhlIGNlbnRlciBcdTIwMTQgdGhlIGJpZ2dlciB0aGUgbWV0YWwgY29yZSwgdGhlIGRlbnNlciB0aGUgd29ybGQuJyxcbiAgfSxcbiAgaHlkcm9nZW5fY29tcHJlc3NpYmlsaXR5OiB7XG4gICAgaWQ6ICdoeWRyb2dlbl9jb21wcmVzc2liaWxpdHknLFxuICAgIHRlcm06ICdIeWRyb2dlbiBDb21wcmVzc2liaWxpdHknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSHlkcm9nZW4gZ2FzIGlzIHN1cGVyIGZsdWZmeSBhdCBsb3cgZ3Jhdml0eSwgYnV0IHVuZGVyIGNvbG9zc2FsIHdlaWdodCAobGlrZSBpbnNpZGUgSnVwaXRlcikgaXQgc3F1ZWV6ZXMgaW50byBkZW5zZSBsaXF1aWQgbWV0YWwuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0Egc2luZ2xlIHBpbGxvdyBpcyBsaWdodCBhbmQgYWlyeSwgYnV0IHN0YWNraW5nIDEsMDAwIHBpbGxvd3Mgb24gdG9wIG9mIGl0IGNydXNoZXMgdGhlIGJvdHRvbSBwaWxsb3cgZmxhdCBhbmQgZGVuc2UuJyxcbiAgfSxcbiAgYW5ndWxhcl9tb21lbnR1bToge1xuICAgIGlkOiAnYW5ndWxhcl9tb21lbnR1bScsXG4gICAgdGVybTogJ0FuZ3VsYXIgTW9tZW50dW0nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHNwaW5uaW5nIG1vbWVudHVtIG9mIGEgcm90YXRpbmcgb2JqZWN0LiBBcyBhIGdpYW50IGdhcyBjbG91ZCBzaHJpbmtzIHRvIGZvcm0gYSBwbGFuZXQsIGl0IHNwaW5zIGZhc3RlciB0byBjb25zZXJ2ZSB0aGlzIG1vbWVudHVtLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGFuIGljZSBza2F0ZXIgcHVsbGluZyB0aGVpciBhcm1zIGlud2FyZCB0byBzcGluIGRyYW1hdGljYWxseSBmYXN0ZXIuJyxcbiAgfSxcbiAgcGxhdGVfdGVjdG9uaWNzOiB7XG4gICAgaWQ6ICdwbGF0ZV90ZWN0b25pY3MnLFxuICAgIHRlcm06ICdQbGF0ZSBUZWN0b25pY3MnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHNsb3cgbW92ZW1lbnQgb2YgZ2lhbnQgc2xhYnMgb2YgYSBwbGFuZXRcdTIwMTlzIG91dGVyIGNydXN0IGZsb2F0aW5nIG92ZXIgaG90dGVyIHJvY2sgYmVsb3cuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgY29udmV5b3ItYmVsdCByYWZ0cyBkcmlmdGluZyBhY3Jvc3MgYSBwb29sIFx1MjAxNCBvbiBFYXJ0aCwgbW92aW5nIHBsYXRlcyBjYXJyeSB2b2xjYW5vZXMgYXdheSBmcm9tIGhvdCBtYWdtYSBwbHVtZXMuJyxcbiAgfSxcbiAgY3J1c3RhbF9yaWZ0aW5nOiB7XG4gICAgaWQ6ICdjcnVzdGFsX3JpZnRpbmcnLFxuICAgIHRlcm06ICdDcnVzdGFsIFJpZnRpbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2hlbiBhIHBsYW5ldFx1MjAxOXMgcmlnaWQgb3V0ZXIgcm9jayBsYXllciBzdHJldGNoZXMgYW5kIGNyYWNrcyBhcGFydCB1bmRlciBodWdlIGludGVybmFsIHRlbnNpb24sIG9wZW5pbmcgYSBnaWdhbnRpYyBjYW55b24uJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgcHVsbGluZyB0aGUgY3J1c3Qgb2YgYSBmcmVzaGx5IGJha2VkIGxvYWYgb2YgYnJlYWQgYXBhcnQgdW50aWwgYSBkZWVwIHNwbGl0IG9wZW5zIGFjcm9zcyB0aGUgdG9wLicsXG4gIH0sXG4gIGludmVyc2Vfc3F1YXJlX2xhdzoge1xuICAgIGlkOiAnaW52ZXJzZV9zcXVhcmVfbGF3JyxcbiAgICB0ZXJtOiAnSW52ZXJzZSBTcXVhcmUgTGF3JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0dyYXZpdHkgZ3Jvd3Mgc3Ryb25nZXIgd2l0aCBtb3JlIG1hc3MsIGJ1dCB3ZWFrZW5zIHJhcGlkbHkgYXMgeW91IG1vdmUgZmFydGhlciBmcm9tIGEgcGxhbmV0XHUyMDE5cyBjZW50ZXIgKGJ5IGRpc3RhbmNlIHNxdWFyZWQpLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdTdGFuZGluZyB0d2ljZSBhcyBmYXIgZnJvbSBhIGNhbXBmaXJlIG1ha2VzIGl0cyB3YXJtdGggZmVlbCBmb3VyIHRpbWVzIHdlYWtlciBcdTIwMTQgZ3Jhdml0eSBkcm9wcyBvZmYgdGhlIGV4YWN0IHNhbWUgd2F5LicsXG4gIH0sXG4gIGF0bW9zcGhlcmljX3ByZXNzdXJlOiB7XG4gICAgaWQ6ICdhdG1vc3BoZXJpY19wcmVzc3VyZScsXG4gICAgdGVybTogJ0F0bW9zcGhlcmljIFByZXNzdXJlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSB0b3RhbCB3ZWlnaHQgb2YgYWxsIHRoZSBhaXIgcHJlc3NpbmcgZG93biBvbiBldmVyeSBzcXVhcmUgY2VudGltZXRlciBvZiBhIHBsYW5ldFx1MjAxOXMgc3VyZmFjZSwgbWVhc3VyZWQgaW4gYmFycyAoRWFydGggPSAxIGJhcikuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgZGl2aW5nIGRlZXAgaW4gYSBzd2ltbWluZyBwb29sIFx1MjAxNCB0aGUgZGVlcGVyIHRoZSBjb2x1bW4gb2YgZmx1aWQgYWJvdmUgeW91LCB0aGUgc3Ryb25nZXIgaXQgc3F1ZWV6ZXMuJyxcbiAgfSxcbiAga2VwbGVyc190aGlyZF9sYXc6IHtcbiAgICBpZDogJ2tlcGxlcnNfdGhpcmRfbGF3JyxcbiAgICB0ZXJtOiBcIktlcGxlcidzIFRoaXJkIExhd1wiLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBsYXcgb2Ygb3JiaXRhbCBtb3Rpb24gc2hvd2luZyB0aGF0IHBsYW5ldHMgY2xvc2VyIHRvIHRoZSBTdW4gZmVlbCBzdHJvbmdlciBncmF2aXR5IGFuZCBtdXN0IHppcCBhcm91bmQgbXVjaCBmYXN0ZXIgdG8gc3RheSBpbiBvcmJpdC4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnTGlrZSBhIGNvaW4gc3BpcmFsaW5nIGZhc3RlciBhbmQgZmFzdGVyIGFzIGl0IHJvbGxzIGNsb3NlciB0byB0aGUgY2VudGVyIG9mIGEgd2lzaGluZy13ZWxsIGZ1bm5lbC4nLFxuICB9LFxuICBheGlhbF90aWx0OiB7XG4gICAgaWQ6ICdheGlhbF90aWx0JyxcbiAgICB0ZXJtOiAnQXhpYWwgVGlsdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgYW5nbGUgYmV0d2VlbiBhIHBsYW5ldFx1MjAxOXMgc3Bpbm5pbmcgcG9sZSBhbmQgc3RyYWlnaHQgdXAtYW5kLWRvd24gcmVsYXRpdmUgdG8gaXRzIG9yYml0IGFyb3VuZCB0aGUgU3VuLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGEgc3Bpbm5pbmcgdG9wIGxlYW5pbmcgc2xpZ2h0bHkgdG8gb25lIHNpZGUgXHUyMDE0IFVyYW51cyBsZWFucyBzbyBmYXIgaXQgcHJhY3RpY2FsbHkgcm9sbHMgb24gaXRzIHNpZGUhJyxcbiAgfSxcbiAgZXNjYXBlX3ZlbG9jaXR5OiB7XG4gICAgaWQ6ICdlc2NhcGVfdmVsb2NpdHknLFxuICAgIHRlcm06ICdFc2NhcGUgVmVsb2NpdHknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIG1pbmltdW0gbGF1bmNoIHNwZWVkIG5lZWRlZCB0byBicmVhayBjb21wbGV0ZWx5IGZyZWUgZnJvbSBhIHdvcmxkXHUyMDE5cyBncmF2aXRhdGlvbmFsIHB1bGwgd2l0aG91dCBldmVyIGZhbGxpbmcgYmFjay4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnTGlrZSB0aHJvd2luZyBhIGJhbGwgdXB3YXJkIG91dCBvZiBhIGRlZXAgdmFsbGV5IFx1MjAxNCB0aGUgZGVlcGVyIHRoZSB2YWxsZXksIHRoZSBoYXJkZXIgeW91IG11c3QgdGhyb3cgdG8gY2xlYXIgdGhlIHJpbS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0xJU1Q6IEdsb3NzYXJ5VGVybVtdID0gT2JqZWN0LnZhbHVlcyhHTE9TU0FSWSk7XG5cbi8qKlxuICogQ29udmVydHMgdGV4dCBjb250YWluaW5nIFtbdGVybUlkfERpc3BsYXkgTGFiZWxdXSBpbnRvIHNhZmUgSFRNTCB3aXRoIGludGVyYWN0aXZlXG4gKiB1bmRlcmxpbmVkIHZvY2FidWxhcnkgYnV0dG9ucyB0aGF0IG9wZW4gdGhlIEstMTIgZ2xvc3NhcnkgcG9wb3Zlci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckdsb3NzYXJ5SFRNTChyYXc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IGVzY2FwZWQgPSByYXdcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpO1xuICByZXR1cm4gZXNjYXBlZC5yZXBsYWNlKFxuICAgIC9cXFtcXFsoW2EtejAtOV9dKylcXHwoW15cXF1dKylcXF1cXF0vZyxcbiAgICAoX21hdGNoLCB0ZXJtSWQ6IHN0cmluZywgbGFiZWw6IHN0cmluZykgPT5cbiAgICAgIGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIiBkYXRhLXRlcm09XCIke3Rlcm1JZH1cIj4ke2xhYmVsfTwvYnV0dG9uPmBcbiAgKTtcbn1cbiIsICJpbXBvcnQgeyBXb3JsZElkLCBXb3JsZEluZm8gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFJlY29yZDxXb3JsZElkLCBXb3JsZEluZm8+ID0ge1xuICBtZXJjdXJ5OiB7XG4gICAgaWQ6ICdtZXJjdXJ5JyxcbiAgICBuYW1lOiAnTWVyY3VyeScsXG4gICAgY2F0ZWdvcnk6ICdSb2NreSBQbGFuZXQnLFxuICAgIHNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldHMvbWVyY3VyeS5wbmcnLFxuICAgIGFjY2VudDogJyM5NEEzQjgnLFxuICAgIHNob3J0VGFnOiAnQ2xvc2VzdCB0byBTdW4nLFxuICB9LFxuICB2ZW51czoge1xuICAgIGlkOiAndmVudXMnLFxuICAgIG5hbWU6ICdWZW51cycsXG4gICAgY2F0ZWdvcnk6ICdSb2NreSBQbGFuZXQnLFxuICAgIHNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldHMvdmVudXMucG5nJyxcbiAgICBhY2NlbnQ6ICcjRjU5RTBCJyxcbiAgICBzaG9ydFRhZzogJ0RlbnNlIENPXHUyMDgyIFNocm91ZCcsXG4gIH0sXG4gIGVhcnRoOiB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBjYXRlZ29yeTogJ1JvY2t5IFBsYW5ldCcsXG4gICAgc3ByaXRlOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0cy9lYXJ0aC5wbmcnLFxuICAgIGFjY2VudDogJyMzOEJERjgnLFxuICAgIHNob3J0VGFnOiAnSXJvbiBDb3JlICYgT2NlYW5zJyxcbiAgfSxcbiAgbWFyczoge1xuICAgIGlkOiAnbWFycycsXG4gICAgbmFtZTogJ01hcnMnLFxuICAgIGNhdGVnb3J5OiAnUm9ja3kgUGxhbmV0JyxcbiAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRzL21hcnMucG5nJyxcbiAgICBhY2NlbnQ6ICcjRjQzRjVFJyxcbiAgICBzaG9ydFRhZzogJ1JlZCBEZXNlcnQgV29ybGQnLFxuICB9LFxuICBqdXBpdGVyOiB7XG4gICAgaWQ6ICdqdXBpdGVyJyxcbiAgICBuYW1lOiAnSnVwaXRlcicsXG4gICAgY2F0ZWdvcnk6ICdHYXMgR2lhbnQnLFxuICAgIHNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldHMvanVwaXRlci5wbmcnLFxuICAgIGFjY2VudDogJyNGQjkyM0MnLFxuICAgIHNob3J0VGFnOiAnTWFzc2l2ZSBHYXMgR2lhbnQnLFxuICB9LFxuICBzYXR1cm46IHtcbiAgICBpZDogJ3NhdHVybicsXG4gICAgbmFtZTogJ1NhdHVybicsXG4gICAgY2F0ZWdvcnk6ICdHYXMgR2lhbnQnLFxuICAgIHNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldHMvc2F0dXJuLnBuZycsXG4gICAgYWNjZW50OiAnI0ZCQkYyNCcsXG4gICAgc2hvcnRUYWc6ICdSaW5nZWQgR2FzIEdpYW50JyxcbiAgfSxcbiAgdXJhbnVzOiB7XG4gICAgaWQ6ICd1cmFudXMnLFxuICAgIG5hbWU6ICdVcmFudXMnLFxuICAgIGNhdGVnb3J5OiAnSWNlIEdpYW50JyxcbiAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRzL3VyYW51cy5wbmcnLFxuICAgIGFjY2VudDogJyMyMkQzRUUnLFxuICAgIHNob3J0VGFnOiAnVGlsdGVkIEljZSBHaWFudCcsXG4gIH0sXG4gIG5lcHR1bmU6IHtcbiAgICBpZDogJ25lcHR1bmUnLFxuICAgIG5hbWU6ICdOZXB0dW5lJyxcbiAgICBjYXRlZ29yeTogJ0ljZSBHaWFudCcsXG4gICAgc3ByaXRlOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0cy9uZXB0dW5lLnBuZycsXG4gICAgYWNjZW50OiAnIzYwQTVGQScsXG4gICAgc2hvcnRUYWc6ICdEaXN0YW50IEljZSBHaWFudCcsXG4gIH0sXG4gIG1vb246IHtcbiAgICBpZDogJ21vb24nLFxuICAgIG5hbWU6ICdNb29uJyxcbiAgICBjYXRlZ29yeTogJ0VhcnRoIE1vb24nLFxuICAgIHNwcml0ZTogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldHMvbW9vbi5wbmcnLFxuICAgIGFjY2VudDogJyNDQkQ1RTEnLFxuICAgIHNob3J0VGFnOiAnQ3JhdGVyZWQgU2F0ZWxsaXRlJyxcbiAgfSxcbiAgcGx1dG86IHtcbiAgICBpZDogJ3BsdXRvJyxcbiAgICBuYW1lOiAnUGx1dG8nLFxuICAgIGNhdGVnb3J5OiAnRHdhcmYgUGxhbmV0JyxcbiAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRzL3BsdXRvLnBuZycsXG4gICAgYWNjZW50OiAnI0UyQTk5QScsXG4gICAgc2hvcnRUYWc6ICdLdWlwZXIgQmVsdCBXb3JsZCcsXG4gIH0sXG4gIGNlcmVzOiB7XG4gICAgaWQ6ICdjZXJlcycsXG4gICAgbmFtZTogJ0NlcmVzJyxcbiAgICBjYXRlZ29yeTogJ0R3YXJmIFBsYW5ldCcsXG4gICAgc3ByaXRlOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0cy9jZXJlcy5wbmcnLFxuICAgIGFjY2VudDogJyM5Q0EzQUYnLFxuICAgIHNob3J0VGFnOiAnQXN0ZXJvaWQgQmVsdCBEd2FyZicsXG4gIH0sXG4gIHRyaXRvbjoge1xuICAgIGlkOiAndHJpdG9uJyxcbiAgICBuYW1lOiAnVHJpdG9uJyxcbiAgICBjYXRlZ29yeTogJ05lcHR1bmUgTW9vbicsXG4gICAgc3ByaXRlOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0cy90cml0b24ucG5nJyxcbiAgICBhY2NlbnQ6ICcjRjQ3MkI2JyxcbiAgICBzaG9ydFRhZzogJ05pdHJvZ2VuLUljZSBNb29uJyxcbiAgfSxcbn07XG4iLCAiaW1wb3J0IHsgRGlhZ3JhbVR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqXG4gKiBHZW5lcmF0ZXMgY3Jpc3AsIGx1bWlub3VzIDJEIGluZm9ncmFwaGljIFNWRyBtaW5pLWRpYWdyYW1zIGV4cGxhaW5pbmcgZWFjaFxuICogY2F1c2FsIHBoeXNpY3MgbWVjaGFuaXNtIGluIHRoZSB1bmxvY2sgbW9kYWwgYW5kIEF0bGFzIERvc3NpZXIuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJNZWNoYW5pc21EaWFncmFtKHR5cGU6IERpYWdyYW1UeXBlKTogc3RyaW5nIHtcbiAgc3dpdGNoICh0eXBlKSB7XG4gICAgY2FzZSAnZ3JlZW5ob3VzZSc6XG4gICAgICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTUwXCIgY2xhc3M9XCJtZWNoLXN2Z1wiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiUnVuYXdheSBHcmVlbmhvdXNlIGRpYWdyYW1cIj5cbiAgICAgICAgPGRlZnM+XG4gICAgICAgICAgPHJhZGlhbEdyYWRpZW50IGlkPVwidmdcIiBjeD1cIjUwJVwiIGN5PVwiMTAwJVwiIHI9XCI3NSVcIj5cbiAgICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjAlXCIgc3RvcC1jb2xvcj1cIiNGNTlFMEJcIiBzdG9wLW9wYWNpdHk9XCIwLjVcIi8+XG4gICAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIxMDAlXCIgc3RvcC1jb2xvcj1cIiMwQjEwMjBcIiBzdG9wLW9wYWNpdHk9XCIwXCIvPlxuICAgICAgICAgIDwvcmFkaWFsR3JhZGllbnQ+XG4gICAgICAgIDwvZGVmcz5cbiAgICAgICAgPHJlY3Qgd2lkdGg9XCIyODBcIiBoZWlnaHQ9XCIxNTBcIiByeD1cIjEwXCIgZmlsbD1cIiMwQjEzMjZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIxNDBcIiBjeT1cIjE4NVwiIHI9XCI5NVwiIGZpbGw9XCJ1cmwoI3ZnKVwiIHN0cm9rZT1cIiNGNTlFMEJcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTSAzMCA5MiBRIDE0MCA1MCAyNTAgOTJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCI2XCIgc3Ryb2tlLW9wYWNpdHk9XCIwLjM1XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTSAzMCA5MiBRIDE0MCA1MCAyNTAgOTJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGNTlFMEJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiBzdHJva2UtZGFzaGFycmF5PVwiNSA0XCIvPlxuICAgICAgICA8dGV4dCB4PVwiMTQwXCIgeT1cIjY0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZDRDM0RFwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5USElDSyBDT1x1MjA4MiBCTEFOS0VUICg5NiUpPC90ZXh0PlxuICAgICAgICA8IS0tIFN1bmxpZ2h0IGluIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjYyXCIgeTE9XCIxNFwiIHgyPVwiOTZcIiB5Mj1cIjExNVwiIHN0cm9rZT1cIiMzOEJERjhcIiBzdHJva2Utd2lkdGg9XCIyLjVcIi8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjk4LDEyMCA5MCwxMTEgOTksMTA5XCIgZmlsbD1cIiMzOEJERjhcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCI0OFwiIHk9XCIyOFwiIGZpbGw9XCIjMzhCREY4XCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+U1VOTElHSFQ8L3RleHQ+XG4gICAgICAgIDwhLS0gVHJhcHBlZCBJbmZyYXJlZCBib3VuY2luZyAtLT5cbiAgICAgICAgPHBvbHlsaW5lIHBvaW50cz1cIjExOCwxMTggMTQyLDgyIDE2NCwxMTggMTg4LDg0IDIwNiwxMTZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGNDNGNUVcIiBzdHJva2Utd2lkdGg9XCIyLjVcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8dGV4dCB4PVwiMjAwXCIgeT1cIjQyXCIgZmlsbD1cIiNGREE0QUZcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5IRUFUIFRSQVBQRUQ8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiMTM4XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjExXCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5WRU5VUyBTVVJGQUNFOiArNDY0IFx1MDBCMEM8L3RleHQ+XG4gICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAnZGVuc2l0eSc6XG4gICAgICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTUwXCIgY2xhc3M9XCJtZWNoLXN2Z1wiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiQnVsayBEZW5zaXR5IGRpYWdyYW1cIj5cbiAgICAgICAgPHJlY3Qgd2lkdGg9XCIyODBcIiBoZWlnaHQ9XCIxNTBcIiByeD1cIjEwXCIgZmlsbD1cIiMwQjEzMjZcIi8+XG4gICAgICAgIDwhLS0gV2F0ZXIgbGluZSAtLT5cbiAgICAgICAgPHJlY3QgeD1cIjEyXCIgeT1cIjc0XCIgd2lkdGg9XCIyNTZcIiBoZWlnaHQ9XCI2NFwiIHJ4PVwiNlwiIGZpbGw9XCIjMEVBNUU5XCIgZmlsbC1vcGFjaXR5PVwiMC4xOFwiIHN0cm9rZT1cIiMzOEJERjhcIiBzdHJva2Utb3BhY2l0eT1cIjAuNFwiLz5cbiAgICAgICAgPGxpbmUgeDE9XCIxMlwiIHkxPVwiNzRcIiB4Mj1cIjI2OFwiIHkyPVwiNzRcIiBzdHJva2U9XCIjMzhCREY4XCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1kYXNoYXJyYXk9XCI2IDRcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiNjZcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMzhCREY4XCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+V0FURVIgREVOU0lUWSA9IDEuMDAgZy9jbVx1MDBCMzwvdGV4dD5cbiAgICAgICAgPCEtLSBTYXR1cm4gZmxvYXRpbmcgLS0+XG4gICAgICAgIDxnIHRyYW5zZm9ybT1cInRyYW5zbGF0ZSg4MCw2OClcIj5cbiAgICAgICAgICA8ZWxsaXBzZSBjeD1cIjBcIiBjeT1cIjBcIiByeD1cIjM0XCIgcnk9XCI4XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRkJCRjI0XCIgc3Ryb2tlLXdpZHRoPVwiM1wiIHRyYW5zZm9ybT1cInJvdGF0ZSgtMTQpXCIvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIwXCIgY3k9XCIwXCIgcj1cIjE4XCIgZmlsbD1cIiNGNTlFMEJcIi8+XG4gICAgICAgICAgPHRleHQgeD1cIjBcIiB5PVwiLTI2XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPlNBVFVSTiAwLjY5PC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIwXCIgeT1cIjMyXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzEwQjk4MVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkZMT0FUUyE8L3RleHQ+XG4gICAgICAgIDwvZz5cbiAgICAgICAgPCEtLSBFYXJ0aCBzaW5raW5nIC0tPlxuICAgICAgICA8ZyB0cmFuc2Zvcm09XCJ0cmFuc2xhdGUoMjAwLDEwOClcIj5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiMFwiIGN5PVwiMFwiIHI9XCIxOFwiIGZpbGw9XCIjMzhCREY4XCIgc3Ryb2tlPVwiI0UwRjJGRVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiMFwiIGN5PVwiMFwiIHI9XCI5XCIgZmlsbD1cIiNGNDNGNUVcIi8+XG4gICAgICAgICAgPHRleHQgeD1cIjBcIiB5PVwiLTI0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0JBRTZGRFwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkVBUlRIIDUuNTE8L3RleHQ+XG4gICAgICAgICAgPHRleHQgeD1cIjBcIiB5PVwiMjlcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjRkRBNEFGXCIgZm9udC1zaXplPVwiOFwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+SVJPTiBDT1JFIFNJTktTPC90ZXh0PlxuICAgICAgICA8L2c+XG4gICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAncm90YXRpb24nOlxuICAgICAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgMjgwIDE1MFwiIGNsYXNzPVwibWVjaC1zdmdcIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIkFuZ3VsYXIgTW9tZW50dW0gZGlhZ3JhbVwiPlxuICAgICAgICA8cmVjdCB3aWR0aD1cIjI4MFwiIGhlaWdodD1cIjE1MFwiIHJ4PVwiMTBcIiBmaWxsPVwiIzBCMTMyNlwiLz5cbiAgICAgICAgPCEtLSBXaWRlIHNsb3cgY2xvdWQgLS0+XG4gICAgICAgIDxnIHRyYW5zZm9ybT1cInRyYW5zbGF0ZSg3Miw3NilcIj5cbiAgICAgICAgICA8ZWxsaXBzZSBjeD1cIjBcIiBjeT1cIjBcIiByeD1cIjQ0XCIgcnk9XCIxOFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtZGFzaGFycmF5PVwiNCA0XCIvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIwXCIgY3k9XCIwXCIgcj1cIjEwXCIgZmlsbD1cIiNGQjkyM0NcIiBmaWxsLW9wYWNpdHk9XCIwLjVcIi8+XG4gICAgICAgICAgPHRleHQgeD1cIjBcIiB5PVwiLTMyXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0NCRDVFMVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPldJREUgR0FTIENMT1VEPC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIwXCIgeT1cIjM0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzk0QTNCOFwiIGZvbnQtc2l6ZT1cIjlcIj5TbG93IFNwaW48L3RleHQ+XG4gICAgICAgIDwvZz5cbiAgICAgICAgPCEtLSBBcnJvdyAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0gMTI0IDc2IEwgMTU0IDc2XCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjIuNVwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiMTU4LDc2IDE0OSw3MSAxNDksODFcIiBmaWxsPVwiIzM4QkRGOFwiLz5cbiAgICAgICAgPCEtLSBDb21wYWN0IGZhc3QgSnVwaXRlciAtLT5cbiAgICAgICAgPGcgdHJhbnNmb3JtPVwidHJhbnNsYXRlKDIwNiw3NilcIj5cbiAgICAgICAgICA8ZWxsaXBzZSBjeD1cIjBcIiBjeT1cIjBcIiByeD1cIjI4XCIgcnk9XCIyM1wiIGZpbGw9XCIjRkI5MjNDXCIgc3Ryb2tlPVwiI0ZFRDdBQVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgICA8bGluZSB4MT1cIi0yNlwiIHkxPVwiLTZcIiB4Mj1cIjI2XCIgeTI9XCItNlwiIHN0cm9rZT1cIiM5QTM0MTJcIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICAgIDxsaW5lIHgxPVwiLTI3XCIgeTE9XCI2XCIgeDI9XCIyN1wiIHkyPVwiNlwiIHN0cm9rZT1cIiNGRUYzQzdcIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICAgIDxwYXRoIGQ9XCJNIC0zNiAtMTYgQSA0MCAxNCAwIDAgMSAzNiAtMTZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMxMEI5ODFcIiBzdHJva2Utd2lkdGg9XCIyLjVcIi8+XG4gICAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiMzgsLTE0IDMwLC0yMCAzNCwtMTFcIiBmaWxsPVwiIzEwQjk4MVwiLz5cbiAgICAgICAgICA8dGV4dCB4PVwiMFwiIHk9XCItMzZcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjNkVFN0I3XCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+SlVQSVRFUjogOWggNTVtPC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIwXCIgeT1cIjQyXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkZBU1QgU1BJTiE8L3RleHQ+XG4gICAgICAgIDwvZz5cbiAgICAgIDwvc3ZnPmA7XG5cbiAgICBjYXNlICdtb3VudGFpbic6XG4gICAgICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTUwXCIgY2xhc3M9XCJtZWNoLXN2Z1wiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiT2x5bXB1cyBNb25zIEhvdHNwb3QgZGlhZ3JhbVwiPlxuICAgICAgICA8cmVjdCB3aWR0aD1cIjI4MFwiIGhlaWdodD1cIjE1MFwiIHJ4PVwiMTBcIiBmaWxsPVwiIzBCMTMyNlwiLz5cbiAgICAgICAgPCEtLSBDcnVzdCAtLT5cbiAgICAgICAgPHJlY3QgeD1cIjE0XCIgeT1cIjExNFwiIHdpZHRoPVwiMjUyXCIgaGVpZ2h0PVwiMjJcIiByeD1cIjRcIiBmaWxsPVwiIzdDMkQxMlwiLz5cbiAgICAgICAgPCEtLSBPbHltcHVzIE1vbnMgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDMyIDExNCBMIDExOCAzNCBMIDE2MiAzNCBMIDI0OCAxMTQgWlwiIGZpbGw9XCIjRjQzRjVFXCIgZmlsbC1vcGFjaXR5PVwiMC4zNVwiIHN0cm9rZT1cIiNGQjcxODVcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8IS0tIFN0YXRpb25hcnkgbWFnbWEgcGx1bWUgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDEzNCAxNDAgTCAxMzQgMzYgTSAxNDYgMTQwIEwgMTQ2IDM2XCIgc3Ryb2tlPVwiI0Y1OUUwQlwiIHN0cm9rZS13aWR0aD1cIjRcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIxNDBcIiBjeT1cIjM0XCIgcj1cIjZcIiBmaWxsPVwiI0ZERTA0N1wiLz5cbiAgICAgICAgPCEtLSBFdmVyZXN0IGNvbXBhcmlzb24gLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDE4IDExNCBMIDM2IDgyIEwgNTQgMTE0IFpcIiBmaWxsPVwiIzM4QkRGOFwiIGZpbGwtb3BhY2l0eT1cIjAuNVwiIHN0cm9rZT1cIiM3REQzRkNcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIzNlwiIHk9XCI3NVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiM3REQzRkNcIiBmb250LXNpemU9XCI4XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5FVkVSRVNUPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMzZcIiB5PVwiNjVcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjN0REM0ZDXCIgZm9udC1zaXplPVwiOFwiPjguOCBrbTwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjE0MFwiIHk9XCIyMlwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNGREU2OEFcIiBmb250LXNpemU9XCIxMFwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+T0xZTVBVUyBNT05TOiAyMS45IGttPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTQwXCIgeT1cIjEyOVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNGRUQ3QUFcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5TVEFUSU9OQVJZIENSVVNUICsgTE9XIEdSQVZJVFkgKDAuMzhnKTwvdGV4dD5cbiAgICAgIDwvc3ZnPmA7XG5cbiAgICBjYXNlICdjYW55b24nOlxuICAgICAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgMjgwIDE1MFwiIGNsYXNzPVwibWVjaC1zdmdcIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIkNydXN0YWwgUmlmdGluZyBkaWFncmFtXCI+XG4gICAgICAgIDxyZWN0IHdpZHRoPVwiMjgwXCIgaGVpZ2h0PVwiMTUwXCIgcng9XCIxMFwiIGZpbGw9XCIjMEIxMzI2XCIvPlxuICAgICAgICA8IS0tIExlZnQgJiBSaWdodCBjcnVzdCBwdWxsaW5nIGFwYXJ0IC0tPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIxNCw1MiAxMDgsNTIgMTI2LDExOCAxNCwxMThcIiBmaWxsPVwiIzlBMzQxMlwiIHN0cm9rZT1cIiNGQjkyM0NcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjE3Miw1MiAyNjYsNTIgMjY2LDExOCAxNTQsMTE4XCIgZmlsbD1cIiM5QTM0MTJcIiBzdHJva2U9XCIjRkI5MjNDXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICA8cmVjdCB4PVwiMTIwXCIgeT1cIjEwNlwiIHdpZHRoPVwiNDBcIiBoZWlnaHQ9XCIxNFwiIGZpbGw9XCIjNDMxNDA3XCIvPlxuICAgICAgICA8IS0tIFRlbnNpb24gYXJyb3dzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTSA5MiAzNCBMIDQ2IDM0XCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjNcIi8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjQwLDM0IDUwLDI4IDUwLDQwXCIgZmlsbD1cIiMzOEJERjhcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDE4OCAzNCBMIDIzNCAzNFwiIHN0cm9rZT1cIiMzOEJERjhcIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIyNDAsMzQgMjMwLDI4IDIzMCw0MFwiIGZpbGw9XCIjMzhCREY4XCIvPlxuICAgICAgICA8dGV4dCB4PVwiMTQwXCIgeT1cIjI0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzdERDNGQ1wiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkNSVVNUIFNUUkVUQ0hJTkcgQVBBUlQ8L3RleHQ+XG4gICAgICAgIDxsaW5lIHgxPVwiMTQwXCIgeTE9XCI1MlwiIHgyPVwiMTQwXCIgeTI9XCIxMDZcIiBzdHJva2U9XCIjRjQzRjVFXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzIDNcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiODRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjRkRBNEFGXCIgZm9udC1zaXplPVwiMTBcIiBmb250LXdlaWdodD1cIjcwMFwiPjcga208L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiMTM4XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPlZBTExFUyBNQVJJTkVSSVMgXHUyMDIyIDQsMDAwIGttIFJJRlQ8L3RleHQ+XG4gICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAnZ3Jhdml0eSc6XG4gICAgICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTUwXCIgY2xhc3M9XCJtZWNoLXN2Z1wiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiSW52ZXJzZSBTcXVhcmUgTGF3IEdyYXZpdHkgZGlhZ3JhbVwiPlxuICAgICAgICA8cmVjdCB3aWR0aD1cIjI4MFwiIGhlaWdodD1cIjE1MFwiIHJ4PVwiMTBcIiBmaWxsPVwiIzBCMTMyNlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjgwXCIgY3k9XCI4MlwiIHI9XCIyMlwiIGZpbGw9XCIjMzhCREY4XCIgZmlsbC1vcGFjaXR5PVwiMC4zXCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCI4MFwiIHk9XCI4NVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNFMEYyRkVcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5FQVJUSDwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjgwXCIgeT1cIjEyNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiM3REQzRkNcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj4xLjBcdTAwRDcgZyAoOS44IG0vc1x1MDBCMik8L3RleHQ+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIyMDJcIiBjeT1cIjc2XCIgcj1cIjQyXCIgZmlsbD1cIiNGQjkyM0NcIiBmaWxsLW9wYWNpdHk9XCIwLjI4XCIgc3Ryb2tlPVwiI0ZCOTIzQ1wiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiMjAyXCIgeTE9XCI3NlwiIHgyPVwiMjQ0XCIgeTI9XCI3NlwiIHN0cm9rZT1cIiNGREUwNDdcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8dGV4dCB4PVwiMjIzXCIgeT1cIjcwXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTA0N1wiIGZvbnQtc2l6ZT1cIjhcIiBmb250LXdlaWdodD1cIjcwMFwiPjExXHUwMEQ3IFI8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIyMDJcIiB5PVwiOTZcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjRkVEN0FBXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+SlVQSVRFUiAoMzE4XHUwMEQ3IE0pPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMjAyXCIgeT1cIjEzNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNGREU2OEFcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5PTkxZIDIuNVx1MDBENyBnIEFUIENMT1VEIFRPUFM8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiMjBcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMzhCREY4XCIgZm9udC1zaXplPVwiMTBcIiBmb250LXdlaWdodD1cIjcwMFwiPmcgPSBHIFx1MDBCNyBNYXNzIC8gUmFkaXVzXHUwMEIyPC90ZXh0PlxuICAgICAgPC9zdmc+YDtcblxuICAgIGNhc2UgJ3ByZXNzdXJlJzpcbiAgICAgIHJldHVybiBgPHN2ZyB2aWV3Qm94PVwiMCAwIDI4MCAxNTBcIiBjbGFzcz1cIm1lY2gtc3ZnXCIgcm9sZT1cImltZ1wiIGFyaWEtbGFiZWw9XCJBdG1vc3BoZXJpYyBQcmVzc3VyZSBkaWFncmFtXCI+XG4gICAgICAgIDxyZWN0IHdpZHRoPVwiMjgwXCIgaGVpZ2h0PVwiMTUwXCIgcng9XCIxMFwiIGZpbGw9XCIjMEIxMzI2XCIvPlxuICAgICAgICA8IS0tIE1hcnMgYmFyIC0tPlxuICAgICAgICA8cmVjdCB4PVwiMzRcIiB5PVwiMTE0XCIgd2lkdGg9XCI0NFwiIGhlaWdodD1cIjZcIiByeD1cIjJcIiBmaWxsPVwiI0Y0M0Y1RVwiLz5cbiAgICAgICAgPHRleHQgeD1cIjU2XCIgeT1cIjEzNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNDQkQ1RTFcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5NQVJTPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiNTZcIiB5PVwiMTA2XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZEQTRBRlwiIGZvbnQtc2l6ZT1cIjhcIj4wLjAwNiBiYXI8L3RleHQ+XG4gICAgICAgIDwhLS0gRWFydGggYmFyIC0tPlxuICAgICAgICA8cmVjdCB4PVwiMTE4XCIgeT1cIjkyXCIgd2lkdGg9XCI0NFwiIGhlaWdodD1cIjI4XCIgcng9XCIzXCIgZmlsbD1cIiMzOEJERjhcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiMTM0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0NCRDVFMVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkVBUlRIPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTQwXCIgeT1cIjg0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzdERDNGQ1wiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPjEuMCBiYXI8L3RleHQ+XG4gICAgICAgIDwhLS0gVmVudXMgY29sdW1uIC0tPlxuICAgICAgICA8cmVjdCB4PVwiMjAyXCIgeT1cIjI2XCIgd2lkdGg9XCI0NFwiIGhlaWdodD1cIjk0XCIgcng9XCIzXCIgZmlsbD1cIiNGNTlFMEJcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDIyNCAxMCBMIDIyNCAyMiBNIDIxNCAxNCBMIDIyNCAyMiBMIDIzNCAxNFwiIHN0cm9rZT1cIiNGREUwNDdcIiBzdHJva2Utd2lkdGg9XCIyXCIgZmlsbD1cIm5vbmVcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIyMjRcIiB5PVwiMTM0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPlZFTlVTPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMjI0XCIgeT1cIjU2XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzBCMTAyMFwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC13ZWlnaHQ9XCI4MDBcIj45MjwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjIyNFwiIHk9XCI2OFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiMwQjEwMjBcIiBmb250LXNpemU9XCI4XCIgZm9udC13ZWlnaHQ9XCI4MDBcIj5CQVI8L3RleHQ+XG4gICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAnb3JiaXQnOlxuICAgICAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgMjgwIDE1MFwiIGNsYXNzPVwibWVjaC1zdmdcIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIktlcGxlcidzIFRoaXJkIExhdyBkaWFncmFtXCI+XG4gICAgICAgIDxyZWN0IHdpZHRoPVwiMjgwXCIgaGVpZ2h0PVwiMTUwXCIgcng9XCIxMFwiIGZpbGw9XCIjMEIxMzI2XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMTQwXCIgY3k9XCI3NVwiIHI9XCIxNFwiIGZpbGw9XCIjRjU5RTBCXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMTQwXCIgY3k9XCI3NVwiIHI9XCIzMlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIxNDBcIiBjeT1cIjc1XCIgcj1cIjYwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNjQ3NDhCXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQgNFwiLz5cbiAgICAgICAgPCEtLSBNZXJjdXJ5IGZhc3QgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIxNzJcIiBjeT1cIjc1XCIgcj1cIjVcIiBmaWxsPVwiI0NCRDVFMVwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0gMTcyIDY4IEEgMzIgMzIgMCAwIDAgMTU2IDQ3XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMTBCOTgxXCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICA8dGV4dCB4PVwiMTk2XCIgeT1cIjQyXCIgZmlsbD1cIiM2RUU3QjdcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5NRVJDVVJZIDQ3LjQga20vczwvdGV4dD5cbiAgICAgICAgPCEtLSBOZXB0dW5lIHNsb3cgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI4MFwiIGN5PVwiNzVcIiByPVwiN1wiIGZpbGw9XCIjNjBBNUZBXCIvPlxuICAgICAgICA8dGV4dCB4PVwiMTZcIiB5PVwiMTM2XCIgZmlsbD1cIiM5M0M1RkRcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5ORVBUVU5FIDUuNCBrbS9zIChXRUFLRVIgUFVMTCk8L3RleHQ+XG4gICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAndGlsdCc6XG4gICAgICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTUwXCIgY2xhc3M9XCJtZWNoLXN2Z1wiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiQXhpYWwgVGlsdCBkaWFncmFtXCI+XG4gICAgICAgIDxyZWN0IHdpZHRoPVwiMjgwXCIgaGVpZ2h0PVwiMTUwXCIgcng9XCIxMFwiIGZpbGw9XCIjMEIxMzI2XCIvPlxuICAgICAgICA8IS0tIEVhcnRoIDIzLjQgLS0+XG4gICAgICAgIDxnIHRyYW5zZm9ybT1cInRyYW5zbGF0ZSg4Miw3OClcIj5cbiAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIi00NFwiIHgyPVwiMFwiIHkyPVwiNDRcIiBzdHJva2U9XCIjNDc1NTY5XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMgM1wiLz5cbiAgICAgICAgICA8ZyB0cmFuc2Zvcm09XCJyb3RhdGUoMjMuNClcIj5cbiAgICAgICAgICAgIDxsaW5lIHgxPVwiMFwiIHkxPVwiLTM4XCIgeDI9XCIwXCIgeTI9XCIzOFwiIHN0cm9rZT1cIiMzOEJERjhcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICAgICAgPGNpcmNsZSBjeD1cIjBcIiBjeT1cIjBcIiByPVwiMjJcIiBmaWxsPVwiIzAyODRDN1wiIHN0cm9rZT1cIiM3REQzRkNcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgICAgPC9nPlxuICAgICAgICAgIDx0ZXh0IHg9XCIwXCIgeT1cIjU2XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0JBRTZGRFwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkVBUlRIOiAyMy40XHUwMEIwPC90ZXh0PlxuICAgICAgICA8L2c+XG4gICAgICAgIDwhLS0gVXJhbnVzIDk3LjggLS0+XG4gICAgICAgIDxnIHRyYW5zZm9ybT1cInRyYW5zbGF0ZSgxOTgsNzgpXCI+XG4gICAgICAgICAgPGxpbmUgeDE9XCIwXCIgeTE9XCItNDRcIiB4Mj1cIjBcIiB5Mj1cIjQ0XCIgc3Ryb2tlPVwiIzQ3NTU2OVwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzIDNcIi8+XG4gICAgICAgICAgPGcgdHJhbnNmb3JtPVwicm90YXRlKDk3LjgpXCI+XG4gICAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIi00MFwiIHgyPVwiMFwiIHkyPVwiNDBcIiBzdHJva2U9XCIjRjQzRjVFXCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICAgICAgPGVsbGlwc2UgY3g9XCIwXCIgY3k9XCIwXCIgcng9XCIzNFwiIHJ5PVwiN1wiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzY3RThGOVwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiMFwiIGN5PVwiMFwiIHI9XCIyMVwiIGZpbGw9XCIjMDZCNkQ0XCIgc3Ryb2tlPVwiI0E1RjNGQ1wiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgICA8L2c+XG4gICAgICAgICAgPHRleHQgeD1cIjBcIiB5PVwiNTZcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjRkRBNEFGXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCI+VVJBTlVTOiA5Ny44XHUwMEIwIFJPTEw8L3RleHQ+XG4gICAgICAgIDwvZz5cbiAgICAgIDwvc3ZnPmA7XG5cbiAgICBjYXNlICdlc2NhcGUnOlxuICAgICAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgMjgwIDE1MFwiIGNsYXNzPVwibWVjaC1zdmdcIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIkdyYXZpdHkgUG90ZW50aWFsIFdlbGwgZGlhZ3JhbVwiPlxuICAgICAgICA8cmVjdCB3aWR0aD1cIjI4MFwiIGhlaWdodD1cIjE1MFwiIHJ4PVwiMTBcIiBmaWxsPVwiIzBCMTMyNlwiLz5cbiAgICAgICAgPCEtLSBTaGFsbG93IE1vb24gd2VsbCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0gMTYgNDIgUSA2MCA0MiA3NCA2OCBRIDg4IDQyIDEyNiA0MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjIuNVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc0XCIgY3k9XCI2NFwiIHI9XCI1XCIgZmlsbD1cIiNDQkQ1RTFcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCI3NFwiIHk9XCIyOFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiM3REQzRkNcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIj5NT09OOiAyLjQga20vczwvdGV4dD5cbiAgICAgICAgPCEtLSBEZWVwIEp1cGl0ZXIgd2VsbCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0gMTM2IDQyIFEgMTg2IDQyIDIwNCAxMjggUSAyMjIgNDIgMjY2IDQyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRjU5RTBCXCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMjA0XCIgY3k9XCIxMjBcIiByPVwiOFwiIGZpbGw9XCIjRkI5MjNDXCIvPlxuICAgICAgICA8bGluZSB4MT1cIjIwNFwiIHkxPVwiMTA4XCIgeDI9XCIyMDRcIiB5Mj1cIjMwXCIgc3Ryb2tlPVwiIzEwQjk4MVwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtZGFzaGFycmF5PVwiNCAzXCIvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIyMDQsMjIgMTk5LDMyIDIwOSwzMlwiIGZpbGw9XCIjMTBCOTgxXCIvPlxuICAgICAgICA8dGV4dCB4PVwiMjA0XCIgeT1cIjE2XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiI0ZERTY4QVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiPkpVUElURVI6IDU5LjUga20vczwvdGV4dD5cbiAgICAgIDwvc3ZnPmA7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBBdGxhc0F1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYWRPc2NzOiBPc2NpbGxhdG9yTm9kZVtdID0gW107XG4gIHByaXZhdGUgcGFkR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29sYXJfZXh0cmVtZXNfYXRsYXNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiB0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLnVubG9jaygpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21vc19iZ20ubXAzJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgIXRoaXMubWdyLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5zdGFydEJnbSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gV2ViIEF1ZGlvIEFQSSBzeW50aGVzaXplZCBhbWJpZW50IGNvc21pYyBwYWQgZmFsbGJhY2sgaWYgYXVkaW8gZmlsZSBkZWNvZGUgaXMgdW5hdmFpbGFibGVcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJnbUJ1cyA9IHRoaXMubWdyLmJnbUdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJnbUJ1cyB8fCB0aGlzLnBhZE9zY3MubGVuZ3RoID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDg7XG4gICAgZ2Fpbi5jb25uZWN0KGJnbUJ1cyk7XG4gICAgdGhpcy5wYWRHYWluID0gZ2FpbjtcbiAgICBjb25zdCBmcmVxcyA9IFsxMTAsIDE2NC44MSwgMjIwLCAzMjkuNjNdO1xuICAgIGZvciAoY29uc3QgZiBvZiBmcmVxcykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IGY7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIG9zYy5zdGFydCgpO1xuICAgICAgdGhpcy5wYWRPc2NzLnB1c2gob3NjKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDY0MCwgODIwLCAwLjA1NSwgJ3NpbmUnLCAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGlja3VwKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDM5MCwgNTgwLCAwLjA4NSwgJ3RyaWFuZ2xlJywgMC4xOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlKHNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IDMzMCArIHNsb3RJbmRleCAqIDY1O1xuICAgIHRoaXMuc3ludGhUb25lKGJhc2UsIGJhc2UgKiAxLjE4LCAwLjExLCAndHJpYW5nbGUnLCAwLjIyKTtcbiAgICAvLyBTdWJ0bGUgZnVsY3J1bSBtZXRhbGxpYyBjbGlua1xuICAgIHRoaXMuc3ludGhUb25lKGJhc2UgKiAyLjUsIGJhc2UgKiAyLjIsIDAuMDYsICdzaW5lJywgMC4wOSwgMC4wMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpbHQoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoMTkwLCAyNDUsIDAuMTIsICdzaW5lJywgMC4wOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoNTIzLjI1LCA2NTkuMjUsIDAuMTIsICdzaW5lJywgMC4xOCwgMCk7XG4gICAgdGhpcy5zeW50aFRvbmUoNzgzLjk5LCAxMDQ2LjUsIDAuMTYsICd0cmlhbmdsZScsIDAuMTgsIDAuMDkpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb3JyZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5zeW50aFRvbmUobiwgbiwgMC4yNCwgJ3RyaWFuZ2xlJywgMC4yMiwgaSAqIDAuMDgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXcm9uZygpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSgyMjAsIDE3NSwgMC4xNiwgJ3Nhd3Rvb3RoJywgMC4xNCwgMCk7XG4gICAgdGhpcy5zeW50aFRvbmUoMTc1LCAxNDUsIDAuMjIsICdzYXd0b290aCcsIDAuMTIsIDAuMTEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlVbmxvY2soKTogdm9pZCB7XG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNSwgODgwLCAxMTA4LjczXTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpKSA9PiB7XG4gICAgICB0aGlzLnN5bnRoVG9uZShuLCBuICogMS4wMSwgMC4zNCwgJ3RyaWFuZ2xlJywgMC4yLCBpICogMC4wNzUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW50aFRvbmUoXG4gICAgc3RhcnRGcmVxOiBudW1iZXIsXG4gICAgZW5kRnJlcTogbnVtYmVyLFxuICAgIGR1cmF0aW9uU2VjOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUsXG4gICAgcGVha0dhaW46IG51bWJlcixcbiAgICBkZWxheVNlYyA9IDBcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZSArIGRlbGF5U2VjO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoc3RhcnRGcmVxLCBub3cpO1xuICAgIGlmIChlbmRGcmVxICE9PSBzdGFydEZyZXEpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCgyMCwgZW5kRnJlcSksIG5vdyArIGR1cmF0aW9uU2VjKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIG5vdyArIE1hdGgubWluKDAuMDE1LCBkdXJhdGlvblNlYyAqIDAuMjUpKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uU2VjKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvblNlYyArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBvIG9mIHRoaXMucGFkT3Njcykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgby5zdG9wKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucGFkT3NjcyA9IFtdO1xuICAgIHRoaXMucGFkR2Fpbj8uZGlzY29ubmVjdCgpO1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBTdGFyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgdGludDogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIENvc21vc0JhY2tkcm9wIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNvbnRleHQgZm9yIGNvc21vcy1jYW52YXMnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3Ntb3NfYmcucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZWVkU3RhcnMoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB0aGlzLnNlZWRTdGFycygpO1xuICB9O1xuXG4gIHByaXZhdGUgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkU3RhcnMoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSBNYXRoLm1pbig5NSwgTWF0aC5tYXgoNDAsIE1hdGguZmxvb3IoKHRoaXMud2lkdGggKiB0aGlzLmhlaWdodCkgLyAxNDAwMCkpKTtcbiAgICBjb25zdCB0aW50cyA9IFsnI0UyRThGMCcsICcjQkFFNkZEJywgJyNGREU2OEEnLCAnI0M0QjVGRCddO1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHI6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICB0aW50OiB0aW50c1tpICUgdGludHMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBidXJzdCh4PzogbnVtYmVyLCB5PzogbnVtYmVyLCBjb2xvciA9ICcjMzhCREY4JywgY291bnQgPSAyOCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0geCA/PyB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0geSA/PyB0aGlzLmhlaWdodCAqIDAuNDQ7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFtjb2xvciwgJyMzOEJERjgnLCAnIzEwQjk4MScsICcjRjU5RTBCJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zNTtcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDM1LFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuMixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJhZklkKSByZXR1cm47XG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ID0gcC52eSAqIDAuOTYgKyA4MCAqIGR0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gQmFzZSBkZWVwIHNwYWNlIGZpbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwQjEwMjAnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBDb3Zlci1maXQgZ2VuZXJhdGVkIGNvc21pYyBhc3Ryb2xhYmUgYmFja2Ryb3BcbiAgICBpZiAodGhpcy5iZ0xvYWRlZCkge1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gdGhpcy5iZ0ltZy53aWR0aCwgdGhpcy5oZWlnaHQgLyB0aGlzLmJnSW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gdGhpcy5iZ0ltZy5oZWlnaHQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHRoaXMud2lkdGggLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLmhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHJvdGF0aW5nIG9ic2VydmF0b3J5IGNvb3JkaW5hdGUgcmluZ1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IHJpbmdSID0gTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC40NDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKHRoaXMudGltZSAqIDAuMDMpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wOSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgMTJdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByaW5nUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVHdpbmtsaW5nIHN0YXJzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3ID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzLmFscGhhICogdHc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy50aW50O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLngsIHMueSwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gQ2VsZWJyYXRpb24gcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgRElNRU5TSU9OUyB9IGZyb20gJy4vZGF0YS9kaW1lbnNpb25zJztcbmltcG9ydCB7IEdMT1NTQVJZLCBHTE9TU0FSWV9MSVNULCByZW5kZXJHbG9zc2FyeUhUTUwgfSBmcm9tICcuL2RhdGEvZ2xvc3NhcnknO1xuaW1wb3J0IHsgV09STERTIH0gZnJvbSAnLi9kYXRhL3dvcmxkcyc7XG5pbXBvcnQgeyByZW5kZXJNZWNoYW5pc21EaWFncmFtIH0gZnJvbSAnLi9kaWFncmFtcyc7XG5pbXBvcnQgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDb3Ntb3NCYWNrZHJvcCB9IGZyb20gJy4vYmFja2Ryb3AnO1xuaW1wb3J0IHsgRGltZW5zaW9uQ2FyZCwgRGltZW5zaW9uQ29uZmlnLCBHYW1lSGFuZGxlLCBHYW1lU2NyZWVuLCBTYXZlU3RhdGUsIFdvcmxkSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc29sYXJfZXh0cmVtZXNfYXRsYXNfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVTdGF0ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWREaW1lbnNpb25zOiBbXSxcbiAgc2VlbkludHJvczogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgc2NvcmU6IDAsXG4gIHN0cmVhazogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgZW5lcmd5OiAxMDAsXG4gIGN1cnJlbnREaW1lbnNpb25JbmRleDogMCxcbn07XG5cbmZ1bmN0aW9uIHNodWZmbGVDYXJkcyhjYXJkczogRGltZW5zaW9uQ2FyZFtdKTogRGltZW5zaW9uQ2FyZFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLmNhcmRzXTtcbiAgLy8gRGV0ZXJtaW5pc3RpYy1mZWVsaW5nIHNodWZmbGUgdGhhdCBndWFyYW50ZWVzIGl0IGRvZXNuJ3Qgc3RhcnQgYWxyZWFkeSBzb2x2ZWRcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIGNvbnN0IGFscmVhZHlTb3J0ZWQgPSBhcnIuZXZlcnkoKGMsIGlkeCkgPT4gaWR4ID09PSAwIHx8IGFycltpZHggLSAxXS5leGFjdFZhbHVlIDw9IGMuZXhhY3RWYWx1ZSk7XG4gIGlmIChhbHJlYWR5U29ydGVkICYmIGFyci5sZW5ndGggPj0gMikge1xuICAgIFthcnJbMF0sIGFyclthcnIubGVuZ3RoIC0gMV1dID0gW2FyclthcnIubGVuZ3RoIC0gMV0sIGFyclswXV07XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuZXhwb3J0IGNsYXNzIFNvbGFyRXh0cmVtZXNHYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXRsYXNBdWRpbztcbiAgcHJpdmF0ZSBiYWNrZHJvcDogQ29zbW9zQmFja2Ryb3A7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZVN0YXRlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBDdXJyZW50IHJvdW5kIHN0YXRlXG4gIHByaXZhdGUgY3VycmVudERpbUlkeCA9IDA7XG4gIHByaXZhdGUgdHJheU9yZGVyOiBXb3JsZElkW10gPSBbXTtcbiAgcHJpdmF0ZSBzbG90czogKFdvcmxkSWQgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgbG9ja2VkU2xvdHM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHdyb25nU2xvdHM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHJldmVhbGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWQ6IFdvcmxkSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwID0gb2ZmLCAxID0gcGljay9kcmFnIGZpcnN0IGNhcmQsIDIgPSBwbGFjZSByZXN0LCAzID0gd2VpZ2hcblxuICAvLyBEcmFnIHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdJZDogV29ybGRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdHaG9zdEVsOiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTb3VyY2VTbG90OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBUb2FzdCB0aW1lclxuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIGRvc3NpZXJUYWI6ICdyZWNvcmRzJyB8ICdnbG9zc2FyeScgPSAncmVjb3Jkcyc7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZzXG4gIHByaXZhdGUgZWwgPSB7XG4gICAgdGl0bGVTY3JlZW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSEsXG4gICAgdGl0bGVVbmxvY2tlZENvdW50OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtdW5sb2NrZWQtY291bnQnKSEsXG4gICAgdGl0bGVDb250cm9sSGludDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2wtaGludCcpISxcbiAgICBidG5TdGFydDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0blRpdGxlRG9zc2llcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1kb3NzaWVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG5cbiAgICBnYW1lU2hlbGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXNoZWxsJykhLFxuICAgIGJ0bkRpbVBpY2tlcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaW0tcGlja2VyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgaHVkRGltSW5kZXg6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGltLWluZGV4JykhLFxuICAgIGh1ZERpbVRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpbS10aXRsZScpISxcbiAgICBodWRFbmVyZ3lWYWw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZW5lcmd5LXZhbCcpISxcbiAgICBodWRFbmVyZ3lGaWxsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVuZXJneS1maWxsJykhLFxuICAgIGh1ZFNjb3JlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhLFxuICAgIGh1ZFN0cmVhazogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSEsXG4gICAgaHVkU3RyZWFrQ2hpcDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWstY2hpcCcpISxcbiAgICBidG5Eb3NzaWVyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRvc3NpZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBodWREb3NzaWVyQ291bnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZG9zc2llci1jb3VudCcpISxcbiAgICBidG5NdXRlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcblxuICAgIHR1dG9yaWFsQmFubmVyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhLFxuICAgIHR1dG9yaWFsU3RlcFRhZzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAtdGFnJykhLFxuICAgIHR1dG9yaWFsVGV4dDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRleHQnKSEsXG4gICAgYnRuU2tpcFR1dG9yaWFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcblxuICAgIGRpbUNhdGVnb3J5VGFnOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLWNhdGVnb3J5LXRhZycpISxcbiAgICBkaW1Ub29sVGFnOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLXRvb2wtdGFnJykhLFxuICAgIGRpbVF1ZXN0aW9uOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLXF1ZXN0aW9uJykhLFxuICAgIGJ0bkNvbmNlcHRJbmZvOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtaW5mbycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuXG4gICAgc3BlY0xvd0xhYmVsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1sb3ctbGFiZWwnKSEsXG4gICAgc3BlY1N0YXR1c1RleHQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLXN0YXR1cy10ZXh0JykhLFxuICAgIHNwZWNIaWdoTGFiZWw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLWhpZ2gtbGFiZWwnKSEsXG4gICAgZnVsY3J1bUJlYW06IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdWxjcnVtLWJlYW0nKSEsXG4gICAgc2xvdHNSb3c6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90cy1yb3cnKSEsXG5cbiAgICBidG5IaW50OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5XZWlnaDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13ZWlnaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0bkNsZWFyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdHJheUluc3RydWN0aW9uOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJheS1pbnN0cnVjdGlvbicpISxcbiAgICBjYXJkVHJheTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtdHJheScpISxcblxuICAgIGRpbVBpY2tlck1vZGFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLXBpY2tlci1tb2RhbCcpISxcbiAgICBkaW1QaWNrZXJHcmlkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLXBpY2tlci1ncmlkJykhLFxuICAgIGJ0bkNsb3NlUGlja2VyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXBpY2tlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuXG4gICAgY29uY2VwdE1vZGFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpISxcbiAgICBjb25jZXB0S2lja2VyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1raWNrZXInKSEsXG4gICAgY29uY2VwdFRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpISxcbiAgICBjb25jZXB0Qm9keTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpISxcbiAgICBjb25jZXB0VGlwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXAnKSEsXG4gICAgYnRuQ29uY2VwdE9rOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcblxuICAgIHVubG9ja01vZGFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLW1vZGFsJykhLFxuICAgIHVubG9ja1RpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLXRpdGxlJykhLFxuICAgIHVubG9ja1N1YnRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLXN1YnRpdGxlJykhLFxuICAgIHVubG9ja0VuZXJneUJhZGdlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLWVuZXJneS1iYWRnZScpISxcbiAgICB1bmxvY2tEaWFncmFtQm94OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLWRpYWdyYW0tYm94JykhLFxuICAgIHVubG9ja05vdGVzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLW5vdGVzJykhLFxuICAgIHVubG9ja1JlYWx3b3JsZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VubG9jay1yZWFsd29ybGQnKSEsXG4gICAgdW5sb2NrUmVjb3Jkc1N0cmlwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5sb2NrLXJlY29yZHMtc3RyaXAnKSEsXG4gICAgYnRuVW5sb2NrRG9zc2llcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11bmxvY2stZG9zc2llcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0blVubG9ja05leHQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdW5sb2NrLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcblxuICAgIGRvc3NpZXJNb2RhbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItbW9kYWwnKSEsXG4gICAgZG9zc2llclRhYkNvdW50OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci10YWItY291bnQnKSEsXG4gICAgdGFiUmVjb3JkczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1yZWNvcmRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdGFiR2xvc3Nhcnk6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBkb3NzaWVyQm9keTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItYm9keScpISxcbiAgICBidG5DbG9zZURvc3NpZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZG9zc2llcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuXG4gICAgdmljdG9yeU1vZGFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpISxcbiAgICB2aWN0b3J5U2NvcmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykhLFxuICAgIHZpY3RvcnlTdHJlYWs6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN0cmVhaycpISxcbiAgICBidG5WaWN0b3J5RG9zc2llcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWRvc3NpZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5WaWN0b3J5UmVwbGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpY3RvcnktcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG5cbiAgICBnbG9zc2FyeVBvcG92ZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1wb3BvdmVyJykhLFxuICAgIGdsb3NzYXJ5UG9wVGVybTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LXBvcC10ZXJtJykhLFxuICAgIGdsb3NzYXJ5UG9wRGVmOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktcG9wLWRlZicpISxcbiAgICBnbG9zc2FyeVBvcEFuYWxvZ3k6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1wb3AtYW5hbG9neScpISxcbiAgICBnbG9zc2FyeVBvcENsb3NlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktcG9wLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG5cbiAgICB0b2FzdDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0JykhLFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3Ntb3MtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5iYWNrZHJvcCA9IG5ldyBDb3Ntb3NCYWNrZHJvcChjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXRsYXNBdWRpbygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlQ29weSgpO1xuICAgIHRoaXMuYmFja2Ryb3Auc3RhcnQoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5lbC50aXRsZVVubG9ja2VkQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnVubG9ja2VkRGltZW5zaW9ucy5sZW5ndGgpO1xuICAgIGlmICh0aGlzLnNhdmUudW5sb2NrZWREaW1lbnNpb25zLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZWwuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnQ09OVElOVUUgQ1VSQVRJTkcnO1xuICAgIH1cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlU3RhdGU+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ucmF3LFxuICAgICAgICAgIHVubG9ja2VkRGltZW5zaW9uczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWREaW1lbnNpb25zKSA/IHJhdy51bmxvY2tlZERpbWVuc2lvbnMgOiBbXSxcbiAgICAgICAgICBzZWVuSW50cm9zOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuSW50cm9zKSA/IHJhdy5zZWVuSW50cm9zIDogW10sXG4gICAgICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTnVtYmVyKHJhdy5zY29yZSkgOiAwLFxuICAgICAgICAgIHN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdy5zdHJlYWspID8gTnVtYmVyKHJhdy5zdHJlYWspIDogMCxcbiAgICAgICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTnVtYmVyKHJhdy5iZXN0U3RyZWFrKSA6IDAsXG4gICAgICAgICAgZW5lcmd5OiBOdW1iZXIuaXNGaW5pdGUocmF3LmVuZXJneSkgPyBNYXRoLm1heCgyMCwgTWF0aC5taW4oMTAwLCBOdW1iZXIocmF3LmVuZXJneSkpKSA6IDEwMCxcbiAgICAgICAgICBjdXJyZW50RGltZW5zaW9uSW5kZXg6XG4gICAgICAgICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LmN1cnJlbnREaW1lbnNpb25JbmRleCkgJiZcbiAgICAgICAgICAgIE51bWJlcihyYXcuY3VycmVudERpbWVuc2lvbkluZGV4KSA+PSAwICYmXG4gICAgICAgICAgICBOdW1iZXIocmF3LmN1cnJlbnREaW1lbnNpb25JbmRleCkgPCBESU1FTlNJT05TLmxlbmd0aFxuICAgICAgICAgICAgICA/IE51bWJlcihyYXcuY3VycmVudERpbWVuc2lvbkluZGV4KVxuICAgICAgICAgICAgICA6IDAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy5lbC50aXRsZUNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgY2FyZHMgb3IgdGFwIHRvIHNlbGVjdCAmIHBsYWNlIG9uIHRoZSBmdWxjcnVtJztcbiAgICAgIHRoaXMuZWwudHJheUluc3RydWN0aW9uLnRleHRDb250ZW50ID0gJ0RyYWcgYSBjYXJkIG9yIHRhcCB0byBzZWxlY3QsIHRoZW4gdGFwIGEgc2xvdCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIEZpcnN0IGdlc3R1cmUgYXVkaW8gdW5sb2NrXG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgICAvLyBUaXRsZSBhY3Rpb25zXG4gICAgdGhpcy5lbC5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuVGl0bGVEb3NzaWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5Eb3NzaWVyKCk7XG4gICAgfSk7XG5cbiAgICAvLyBIVUQgY29udHJvbHNcbiAgICB0aGlzLmVsLmJ0bkRpbVBpY2tlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5EaW1QaWNrZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsLmJ0bkNsb3NlUGlja2VyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZWwuZGltUGlja2VyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbC5idG5Eb3NzaWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRvc3NpZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsLmJ0bkNsb3NlRG9zc2llci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsLmRvc3NpZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgQnJpZWZcbiAgICB0aGlzLmVsLmJ0bkNvbmNlcHRJbmZvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbCh0aGlzLmdldEN1cnJlbnREaW0oKSk7XG4gICAgfSk7XG4gICAgdGhpcy5lbC5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5lbC5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBza2lwXG4gICAgdGhpcy5lbC5idG5Ta2lwVHV0b3JpYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuZWwudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBcmVuYSBBY3Rpb24gQmFyXG4gICAgdGhpcy5lbC5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy51c2VTY2FuSGludCgpKTtcbiAgICB0aGlzLmVsLmJ0bldlaWdoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy53ZWlnaEh5cG90aGVzaXMoKSk7XG4gICAgdGhpcy5lbC5idG5DbGVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsZWFyVW5sb2NrZWRTbG90cygpO1xuICAgIH0pO1xuXG4gICAgLy8gVW5sb2NrIG1vZGFsXG4gICAgdGhpcy5lbC5idG5VbmxvY2tEb3NzaWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZWwudW5sb2NrTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9wZW5Eb3NzaWVyKCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbC5idG5VbmxvY2tOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZWwudW5sb2NrTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHREaW1lbnNpb24oKTtcbiAgICB9KTtcblxuICAgIC8vIERvc3NpZXIgdGFic1xuICAgIHRoaXMuZWwudGFiUmVjb3Jkcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmRvc3NpZXJUYWIgPSAncmVjb3Jkcyc7XG4gICAgICB0aGlzLnJlbmRlckRvc3NpZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsLnRhYkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZG9zc2llclRhYiA9ICdnbG9zc2FyeSc7XG4gICAgICB0aGlzLnJlbmRlckRvc3NpZXIoKTtcbiAgICB9KTtcblxuICAgIC8vIFZpY3RvcnkgbW9kYWxcbiAgICB0aGlzLmVsLmJ0blZpY3RvcnlEb3NzaWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZWwudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuRG9zc2llcigpO1xuICAgIH0pO1xuICAgIHRoaXMuZWwuYnRuVmljdG9yeVJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5sb2FkRGltZW5zaW9uKDAsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5IHRlcm0gZGVsZWdhdGVkIGNsaWNrcyAod29ya3MgaW4gaW50cm8gbW9kYWwsIHVubG9jayBtb2RhbCwgZG9zc2llcilcbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgICAgY29uc3QgYnRuID0gdGFyZ2V0LmNsb3Nlc3QoJy5nbG9zc2FyeS10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKGJ0bikge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBjb25zdCB0ZXJtSWQgPSBidG4uZGF0YXNldC50ZXJtO1xuICAgICAgICBpZiAodGVybUlkICYmIEdMT1NTQVJZW3Rlcm1JZF0pIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc2hvd0dsb3NzYXJ5UG9wb3Zlcih0ZXJtSWQsIGJ0bik7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICAhdGhpcy5lbC5nbG9zc2FyeVBvcG92ZXIuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJlxuICAgICAgICAhdGFyZ2V0LmNsb3Nlc3QoJyNnbG9zc2FyeS1wb3BvdmVyJylcbiAgICAgICkge1xuICAgICAgICB0aGlzLmVsLmdsb3NzYXJ5UG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWwuZ2xvc3NhcnlQb3BDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWwuZ2xvc3NhcnlQb3BvdmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIGxpc3RlbmVycyBvbiB3aW5kb3dcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHRoaXMub25Qb2ludGVyVXApO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChFc2NhcGUgY2xvc2VzIHBvcG92ZXJzL21vZGFscywgQXJyb3dzL1dBU0Qgc2VsZWN0IGNhcmQsIFNwYWNlL0VudGVyIHBsYWNlcyBvciB3ZWlnaHMpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmVsLmdsb3NzYXJ5UG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5lbC5kaW1QaWNrZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5lbC5kb3NzaWVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuZWwuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICAgICF0aGlzLmVsLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLmVsLnVubG9ja01vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICAgIXRoaXMuZWwuZG9zc2llck1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICAgIXRoaXMuZWwuZGltUGlja2VyTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcblxuICAgICAgaWYgKG1vZGFsT3Blbikge1xuICAgICAgICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmICF0aGlzLmVsLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZWwuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucmV2ZWFsZWQpIHJldHVybjtcblxuICAgICAgY29uc3QgdW5wbGFjZWQgPSB0aGlzLnRyYXlPcmRlci5maWx0ZXIoKGlkKSA9PiAhdGhpcy5zbG90cy5pbmNsdWRlcyhpZCkpO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodW5wbGFjZWQubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNvbnN0IGN1cklkeCA9IHRoaXMuc2VsZWN0ZWRDYXJkSWQgPyB1bnBsYWNlZC5pbmRleE9mKHRoaXMuc2VsZWN0ZWRDYXJkSWQpIDogLTE7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IHVucGxhY2VkWyhjdXJJZHggKyAxKSAlIHVucGxhY2VkLmxlbmd0aF07XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGlja3VwKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJBcmVuYSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodW5wbGFjZWQubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNvbnN0IGN1cklkeCA9IHRoaXMuc2VsZWN0ZWRDYXJkSWQgPyB1bnBsYWNlZC5pbmRleE9mKHRoaXMuc2VsZWN0ZWRDYXJkSWQpIDogMDtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gdW5wbGFjZWRbKGN1cklkeCAtIDEgKyB1bnBsYWNlZC5sZW5ndGgpICUgdW5wbGFjZWQubGVuZ3RoXTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQaWNrdXAoKTtcbiAgICAgICAgICB0aGlzLnJlbmRlckFyZW5hKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICghdGhpcy5lbC5idG5XZWlnaC5kaXNhYmxlZCkge1xuICAgICAgICAgIHRoaXMud2VpZ2hIeXBvdGhlc2lzKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgY2FyZFRvUGxhY2UgPSB0aGlzLnNlbGVjdGVkQ2FyZElkID8/IHVucGxhY2VkWzBdO1xuICAgICAgICAgIGNvbnN0IG9wZW5TbG90ID0gdGhpcy5zbG90cy5maW5kSW5kZXgoKHMpID0+IHMgPT09IG51bGwpO1xuICAgICAgICAgIGlmIChjYXJkVG9QbGFjZSAmJiBvcGVuU2xvdCAhPT0gLTEpIHtcbiAgICAgICAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KGNhcmRUb1BsYWNlLCBvcGVuU2xvdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWwudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbC5nYW1lU2hlbGwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBGaW5kIGZpcnN0IHVuc29sdmVkIGRpbWVuc2lvbiwgb3Igc2F2ZWQgaW5kZXhcbiAgICBjb25zdCBmaXJzdFVuc29sdmVkID0gRElNRU5TSU9OUy5maW5kSW5kZXgoKGQpID0+ICF0aGlzLnNhdmUudW5sb2NrZWREaW1lbnNpb25zLmluY2x1ZGVzKGQuaWQpKTtcbiAgICBjb25zdCBzdGFydElkeCA9IGZpcnN0VW5zb2x2ZWQgPj0gMCA/IGZpcnN0VW5zb2x2ZWQgOiB0aGlzLnNhdmUuY3VycmVudERpbWVuc2lvbkluZGV4O1xuICAgIC8vIE9uIERpbWVuc2lvbiAxLCB0aGUgaW50ZXJhY3RpdmUgdHV0b3JpYWwgYmFubmVyIGd1aWRlcyB0aGUgcGxheWVyIGltbWVkaWF0ZWx5IHdpdGhvdXQgYmxvY2tpbmcgdGhlIGFyZW5hXG4gICAgdGhpcy5sb2FkRGltZW5zaW9uKHN0YXJ0SWR4LCBzdGFydElkeCA+IDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50RGltKCk6IERpbWVuc2lvbkNvbmZpZyB7XG4gICAgcmV0dXJuIERJTUVOU0lPTlNbdGhpcy5jdXJyZW50RGltSWR4XTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkRGltZW5zaW9uKGluZGV4OiBudW1iZXIsIHRyaWdnZXJJbnRybzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudERpbUlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKERJTUVOU0lPTlMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnNhdmUuY3VycmVudERpbWVuc2lvbkluZGV4ID0gdGhpcy5jdXJyZW50RGltSWR4O1xuICAgIGNvbnN0IGRpbSA9IHRoaXMuZ2V0Q3VycmVudERpbSgpO1xuXG4gICAgdGhpcy50cmF5T3JkZXIgPSBzaHVmZmxlQ2FyZHMoZGltLmNhcmRzKS5tYXAoKGMpID0+IGMud29ybGRJZCk7XG4gICAgdGhpcy5zbG90cyA9IG5ldyBBcnJheShkaW0uY2FyZHMubGVuZ3RoKS5maWxsKG51bGwpO1xuICAgIHRoaXMubG9ja2VkU2xvdHMgPSBuZXcgQXJyYXkoZGltLmNhcmRzLmxlbmd0aCkuZmlsbChmYWxzZSk7XG4gICAgdGhpcy53cm9uZ1Nsb3RzID0gbmV3IEFycmF5KGRpbS5jYXJkcy5sZW5ndGgpLmZpbGwoZmFsc2UpO1xuICAgIHRoaXMucmV2ZWFsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcblxuICAgIHRoaXMuZWwuZnVsY3J1bUJlYW0uY2xhc3NMaXN0LnJlbW92ZSgnYmFsYW5jZWQnLCAnZXJyb3Itc2hha2UnKTtcbiAgICB0aGlzLmVsLmZ1bGNydW1CZWFtLnN0eWxlLnRyYW5zZm9ybSA9ICdyb3RhdGUoMGRlZyknO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgb24gRGltZW5zaW9uIDEgZm9yIGZpcnN0LXRpbWUgcGxheWVyc1xuICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkICYmIHRoaXMuY3VycmVudERpbUlkeCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbEJhbm5lcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLmVsLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJBcmVuYSgpO1xuXG4gICAgaWYgKHRyaWdnZXJJbnRybyAmJiAhdGhpcy5zYXZlLnNlZW5JbnRyb3MuaW5jbHVkZXMoZGltLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5JbnRyb3MucHVzaChkaW0uaWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKGRpbSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbEJhbm5lcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPD0gMCB8fCB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuZWwudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZWwudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbC50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHt0aGlzLnR1dG9yaWFsU3RlcH0vM2A7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLmVsLnR1dG9yaWFsVGV4dC5pbm5lckhUTUwgPSByZW5kZXJHbG9zc2FyeUhUTUwoXG4gICAgICAgICdTdGVwIDE6IERyYWcgYSBwbGFuZXQgY2FyZCAob3IgdGFwIGl0LCB0aGVuIHRhcCBhIHNsb3QpIG9udG8gdGhlIEZ1bGNydW0hIFRpcDogY2hlY2sgZm9yIFtbZ3JlZW5ob3VzZV9lZmZlY3R8R3JlZW5ob3VzZSBFZmZlY3RdXSBjbHVlcy4nXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMuZWwudHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1N0ZXAgMjogR3JlYXQhIFJlYWQgZWFjaCBjbHVlIGFuZCBwbGFjZSB0aGUgcmVtYWluaW5nIGNhcmRzIGZyb20gQ29sZGVzdCAoU2xvdCAxKSB0byBIb3R0ZXN0IChTbG90IDMpLic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy5lbC50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnU3RlcCAzOiBBbGwgc2xvdHMgZmlsbGVkISBQcmVzcyBcIldlaWdoICYgVmVyaWZ5XCIgdG8gdGVzdCB5b3VyIHBoeXNpY3MgaHlwb3RoZXNpcyBhbmQgdW5sb2NrIHRoZSBjYXVzYWwgbWVjaGFuaXNtLic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWxQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPD0gMCB8fCB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnNsb3RzLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG4gICAgaWYgKHBsYWNlZCA+PSB0aGlzLnNsb3RzLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH0gZWxzZSBpZiAocGxhY2VkID49IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsQmFubmVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmdldEN1cnJlbnREaW0oKTtcbiAgICB0aGlzLmVsLmh1ZERpbUluZGV4LnRleHRDb250ZW50ID0gYCR7U3RyaW5nKGRpbS5pbmRleCkucGFkU3RhcnQoMiwgJzAnKX0vJHtESU1FTlNJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuZWwuaHVkRGltVGl0bGUudGV4dENvbnRlbnQgPSBkaW0udGl0bGU7XG4gICAgdGhpcy5lbC5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuc2NvcmUpO1xuICAgIHRoaXMuZWwuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZS5zdHJlYWspO1xuICAgIHRoaXMuZWwuaHVkU3RyZWFrQ2hpcC5jbGFzc0xpc3QudG9nZ2xlKCdob3QnLCB0aGlzLnNhdmUuc3RyZWFrID49IDIpO1xuICAgIHRoaXMuZWwuaHVkRW5lcmd5VmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNhdmUuZW5lcmd5KX0lYDtcbiAgICB0aGlzLmVsLmh1ZEVuZXJneUZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMuc2F2ZS5lbmVyZ3kpKX0lYDtcbiAgICB0aGlzLmVsLmh1ZEVuZXJneUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgdGhpcy5zYXZlLmVuZXJneSA8PSAzMCk7XG4gICAgdGhpcy5lbC5odWREb3NzaWVyQ291bnQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmUudW5sb2NrZWREaW1lbnNpb25zLmxlbmd0aH0vJHtESU1FTlNJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuZWwudGl0bGVVbmxvY2tlZENvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMubGVuZ3RoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJlbmEoKTogdm9pZCB7XG4gICAgY29uc3QgZGltID0gdGhpcy5nZXRDdXJyZW50RGltKCk7XG4gICAgdGhpcy5lbC5kaW1DYXRlZ29yeVRhZy50ZXh0Q29udGVudCA9IGBESU1FTlNJT04gJHtkaW0uaW5kZXh9IE9GICR7RElNRU5TSU9OUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsLmRpbVRvb2xUYWcudGV4dENvbnRlbnQgPSBgVE9PTDogJHtkaW0uY3VyYXRvclRvb2wudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMuZWwuZGltUXVlc3Rpb24udGV4dENvbnRlbnQgPSBkaW0ucXVlc3Rpb247XG4gICAgdGhpcy5lbC5zcGVjTG93TGFiZWwudGV4dENvbnRlbnQgPSBgXHUyNUMwICR7ZGltLmxvd0xhYmVsfWA7XG4gICAgdGhpcy5lbC5zcGVjSGlnaExhYmVsLnRleHRDb250ZW50ID0gYCR7ZGltLmhpZ2hMYWJlbH0gXHUyNUI2YDtcblxuICAgIGNvbnN0IHBsYWNlZENvdW50ID0gdGhpcy5zbG90cy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIHRoaXMuZWwuc3BlY1N0YXR1c1RleHQudGV4dENvbnRlbnQgPSB0aGlzLnJldmVhbGVkXG4gICAgICA/ICdCYWxhbmNlZCEgRXhhY3QgcGh5c2ljYWwgcmVjb3JkcyB1bmxvY2tlZCdcbiAgICAgIDogcGxhY2VkQ291bnQgPT09IHRoaXMuc2xvdHMubGVuZ3RoXG4gICAgICAgID8gJ1NjYWxlIHJlYWR5IFx1MjAxNCBwcmVzcyBXZWlnaCAmIFZlcmlmeSEnXG4gICAgICAgIDogYFBsYWNlZCAke3BsYWNlZENvdW50fSBvZiAke3RoaXMuc2xvdHMubGVuZ3RofSB3b3JsZHNgO1xuXG4gICAgLy8gUmVuZGVyIGZ1bGNydW0gc2xvdHNcbiAgICB0aGlzLmVsLnNsb3RzUm93LnN0eWxlLnNldFByb3BlcnR5KCctLXNsb3QtY291bnQnLCBTdHJpbmcoZGltLmNhcmRzLmxlbmd0aCkpO1xuICAgIHRoaXMuZWwuc2xvdHNSb3cuaW5uZXJIVE1MID0gJyc7XG5cbiAgICB0aGlzLnNsb3RzLmZvckVhY2goKHdvcmxkSWQsIHNsb3RJZHgpID0+IHtcbiAgICAgIGNvbnN0IHNsb3RFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdEVsLmNsYXNzTmFtZSA9ICdmdWxjcnVtLXNsb3QnO1xuICAgICAgc2xvdEVsLmRhdGFzZXQuc2xvdEluZGV4ID0gU3RyaW5nKHNsb3RJZHgpO1xuICAgICAgaWYgKHdvcmxkSWQpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgIGlmICh0aGlzLmxvY2tlZFNsb3RzW3Nsb3RJZHhdKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnbG9ja2VkLWNvcnJlY3QnKTtcbiAgICAgIGlmICh0aGlzLndyb25nU2xvdHNbc2xvdElkeF0pIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCd3cm9uZy1zbG90Jyk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCAmJiAhdGhpcy5sb2NrZWRTbG90c1tzbG90SWR4XSkge1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LmFkZCgndGFyZ2V0LXJlYWR5Jyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJhbmtCYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHJhbmtCYWRnZS5jbGFzc05hbWUgPSAnc2xvdC1yYW5rLWJhZGdlJztcbiAgICAgIHJhbmtCYWRnZS50ZXh0Q29udGVudCA9IGAjJHtzbG90SWR4ICsgMX1gO1xuICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKHJhbmtCYWRnZSk7XG5cbiAgICAgIGlmICh3b3JsZElkKSB7XG4gICAgICAgIGNvbnN0IGNhcmREYXRhID0gZGltLmNhcmRzLmZpbmQoKGMpID0+IGMud29ybGRJZCA9PT0gd29ybGRJZCkhO1xuICAgICAgICBzbG90RWwuYXBwZW5kQ2hpbGQodGhpcy5idWlsZENhcmRFbGVtZW50KGNhcmREYXRhLCBzbG90SWR4LCB0aGlzLmxvY2tlZFNsb3RzW3Nsb3RJZHhdKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlbXB0eS5jbGFzc05hbWUgPSAnc2xvdC1lbXB0eS1oaW50JztcbiAgICAgICAgZW1wdHkudGV4dENvbnRlbnQgPVxuICAgICAgICAgIHNsb3RJZHggPT09IDBcbiAgICAgICAgICAgID8gZGltLmxvd0xhYmVsXG4gICAgICAgICAgICA6IHNsb3RJZHggPT09IHRoaXMuc2xvdHMubGVuZ3RoIC0gMVxuICAgICAgICAgICAgICA/IGRpbS5oaWdoTGFiZWxcbiAgICAgICAgICAgICAgOiBgUmFuayAjJHtzbG90SWR4ICsgMX1gO1xuICAgICAgICBzbG90RWwuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgICAgfVxuXG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCcuZ2xvc3NhcnktdGVybScpKSByZXR1cm47XG4gICAgICAgIHRoaXMuaGFuZGxlU2xvdENsaWNrKHNsb3RJZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZWwuc2xvdHNSb3cuYXBwZW5kQ2hpbGQoc2xvdEVsKTtcbiAgICB9KTtcblxuICAgIC8vIFJlbmRlciB1bnBsYWNlZCB0cmF5XG4gICAgdGhpcy5lbC5jYXJkVHJheS5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCB1bnBsYWNlZCA9IHRoaXMudHJheU9yZGVyLmZpbHRlcigoaWQpID0+ICF0aGlzLnNsb3RzLmluY2x1ZGVzKGlkKSk7XG4gICAgaWYgKHVucGxhY2VkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgZG9uZU1zZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZG9uZU1zZy5jbGFzc05hbWUgPSAndHJheS1lbXB0eS1tc2cnO1xuICAgICAgZG9uZU1zZy50ZXh0Q29udGVudCA9IHRoaXMucmV2ZWFsZWRcbiAgICAgICAgPyAnXHUyNzI2IEFsbCByZWNvcmRzIHZlcmlmaWVkIG9uIHRoZSBCYWxhbmNlIFNjYWxlIEZ1bGNydW0hJ1xuICAgICAgICA6ICdcdTI3MjYgQWxsIGNhcmRzIHBsYWNlZCEgUHJlc3MgV0VJR0ggJiBWRVJJRlkgdG8gdGVzdCB5b3VyIHNvcnRpbmcuJztcbiAgICAgIHRoaXMuZWwuY2FyZFRyYXkuYXBwZW5kQ2hpbGQoZG9uZU1zZyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgdW5wbGFjZWQpIHtcbiAgICAgICAgY29uc3QgY2FyZERhdGEgPSBkaW0uY2FyZHMuZmluZCgoYykgPT4gYy53b3JsZElkID09PSBpZCkhO1xuICAgICAgICB0aGlzLmVsLmNhcmRUcmF5LmFwcGVuZENoaWxkKHRoaXMuYnVpbGRDYXJkRWxlbWVudChjYXJkRGF0YSwgbnVsbCwgZmFsc2UpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnV0dG9uc1xuICAgIHRoaXMuZWwuYnRuV2VpZ2guZGlzYWJsZWQgPSB0aGlzLnJldmVhbGVkIHx8IHBsYWNlZENvdW50IDwgdGhpcy5zbG90cy5sZW5ndGg7XG4gICAgdGhpcy5lbC5idG5IaW50LmRpc2FibGVkID0gdGhpcy5yZXZlYWxlZCB8fCB0aGlzLnNhdmUuZW5lcmd5IDwgMjA7XG4gICAgdGhpcy5lbC5idG5DbGVhci5kaXNhYmxlZCA9IHRoaXMucmV2ZWFsZWQgfHwgcGxhY2VkQ291bnQgPT09IDA7XG5cbiAgICB0aGlzLnVwZGF0ZUJlYW1UaWx0KCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2FyZEVsZW1lbnQoXG4gICAgY2FyZERhdGE6IERpbWVuc2lvbkNhcmQsXG4gICAgc2xvdEluZGV4OiBudW1iZXIgfCBudWxsLFxuICAgIGlzTG9ja2VkOiBib29sZWFuXG4gICk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEU1tjYXJkRGF0YS53b3JsZElkXTtcbiAgICBjb25zdCBjYXJkRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjYXJkRWwuY2xhc3NOYW1lID0gJ3BsYW5ldC1jYXJkJztcbiAgICBjYXJkRWwuZGF0YXNldC53b3JsZElkID0gY2FyZERhdGEud29ybGRJZDtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gY2FyZERhdGEud29ybGRJZCkgY2FyZEVsLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgaWYgKGlzTG9ja2VkIHx8IHRoaXMucmV2ZWFsZWQpIGNhcmRFbC5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcblxuICAgIGNvbnN0IHNob3dWYWwgPSB0aGlzLnJldmVhbGVkIHx8IGlzTG9ja2VkO1xuICAgIGNvbnN0IGZpbGxQY3QgPSBzaG93VmFsID8gTWF0aC5yb3VuZChjYXJkRGF0YS5nYXVnZVJhdGlvICogMTAwKSA6IDE0O1xuXG4gICAgY2FyZEVsLmlubmVySFRNTCA9IGBcbiAgICAgICR7aXNMb2NrZWQgPyAnPHNwYW4gY2xhc3M9XCJjYXJkLWxvY2stYmFkZ2VcIj5cdTI3MTMgTE9DS0VEPC9zcGFuPicgOiAnJ31cbiAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcFwiPlxuICAgICAgICA8aW1nIGNsYXNzPVwiY2FyZC1zcHJpdGVcIiBzcmM9XCIke3dvcmxkLnNwcml0ZX1cIiBhbHQ9XCIke3dvcmxkLm5hbWV9XCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1pZGVudGl0eVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLW5hbWVcIj4ke3dvcmxkLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdHlwZVwiPiR7d29ybGQuY2F0ZWdvcnl9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1jbHVlXCI+JHtzaG93VmFsID8gY2FyZERhdGEuZnVuRmFjdCA6IGNhcmREYXRhLmNsdWV9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1nYXVnZS13cmFwXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWdhdWdlLWhlYWRcIj5cbiAgICAgICAgICA8c3Bhbj4ke3Nob3dWYWwgPyAnTUVBU1VSRUQnIDogJ1RFTEVNRVRSWSd9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1nYXVnZS12YWxcIj4ke3Nob3dWYWwgPyBjYXJkRGF0YS5kaXNwbGF5VmFsdWUgOiAnPz8/J308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1nYXVnZS10cmFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWdhdWdlLWZpbGwgJHtzaG93VmFsID8gJ3JldmVhbGVkJyA6ICcnfVwiIHN0eWxlPVwid2lkdGg6ICR7ZmlsbFBjdH0lXCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGlmICghaXNMb2NrZWQgJiYgIXRoaXMucmV2ZWFsZWQpIHtcbiAgICAgIGNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLm9uQ2FyZFBvaW50ZXJEb3duKGUsIGNhcmREYXRhLndvcmxkSWQsIHNsb3RJbmRleCkpO1xuICAgIH1cblxuICAgIHJldHVybiBjYXJkRWw7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJlYW1UaWx0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJldmVhbGVkKSB7XG4gICAgICB0aGlzLmVsLmZ1bGNydW1CZWFtLnN0eWxlLnRyYW5zZm9ybSA9ICdyb3RhdGUoMGRlZyknO1xuICAgICAgdGhpcy5lbC5mdWxjcnVtQmVhbS5jbGFzc0xpc3QuYWRkKCdiYWxhbmNlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBuID0gdGhpcy5zbG90cy5sZW5ndGg7XG4gICAgY29uc3QgbWlkID0gKG4gLSAxKSAvIDI7XG4gICAgbGV0IHRvcnF1ZSA9IDA7XG4gICAgdGhpcy5zbG90cy5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWQpIHtcbiAgICAgICAgdG9ycXVlICs9IGlkeCAtIG1pZDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBjb25zdCBkZWcgPSBNYXRoLm1heCgtNC41LCBNYXRoLm1pbig0LjUsIHRvcnF1ZSAqIDEuNCkpO1xuICAgIHRoaXMuZWwuZnVsY3J1bUJlYW0uc3R5bGUudHJhbnNmb3JtID0gYHJvdGF0ZSgke2RlZy50b0ZpeGVkKDIpfWRlZylgO1xuICB9XG5cbiAgLy8gPT09PT0gUG9pbnRlciBEcmFnLWFuZC1Ecm9wICsgQ2xpY2stdG8tU2VsZWN0ID09PT09XG4gIHByaXZhdGUgb25DYXJkUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50LCB3b3JsZElkOiBXb3JsZElkLCBzb3VyY2VTbG90OiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcbiAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuXG4gICAgdGhpcy5kcmFnZ2luZ0lkID0gd29ybGRJZDtcbiAgICB0aGlzLmRyYWdTb3VyY2VTbG90ID0gc291cmNlU2xvdDtcbiAgICB0aGlzLmRyYWdTdGFydFggPSBlLmNsaWVudFg7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gZS5jbGllbnRZO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nSWQpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICBpZiAoIXRoaXMuZHJhZ01vdmVkICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UGlja3VwKCk7XG4gICAgICB0aGlzLmNyZWF0ZURyYWdHaG9zdCh0aGlzLmRyYWdnaW5nSWQsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGNvbnN0IHNvdXJjZUVsID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihcbiAgICAgICAgYC5wbGFuZXQtY2FyZFtkYXRhLXdvcmxkLWlkPVwiJHt0aGlzLmRyYWdnaW5nSWR9XCJdYFxuICAgICAgKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBzb3VyY2VFbD8uY2xhc3NMaXN0LmFkZCgnZHJhZ2dpbmctc291cmNlJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJhZ01vdmVkICYmIHRoaXMuZHJhZ0dob3N0RWwpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUubGVmdCA9IGAke2UuY2xpZW50WH1weGA7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgICB0aGlzLmhpZ2hsaWdodEhvdmVyZWRTbG90KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcCA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRyYWdnZWRJZCA9IHRoaXMuZHJhZ2dpbmdJZDtcbiAgICBjb25zdCBzb3VyY2VTbG90ID0gdGhpcy5kcmFnU291cmNlU2xvdDtcbiAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5kcmFnTW92ZWQ7XG5cbiAgICB0aGlzLmRyYWdnaW5nSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NvdXJjZVNsb3QgPSBudWxsO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5kcmFnR2hvc3RFbCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwgPSBudWxsO1xuICAgIH1cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuZnVsY3J1bS1zbG90LmRyYWctb3ZlcicpLmZvckVhY2goKHMpID0+IHMuY2xhc3NMaXN0LnJlbW92ZSgnZHJhZy1vdmVyJykpO1xuXG4gICAgaWYgKHdhc0RyYWcpIHtcbiAgICAgIGNvbnN0IGRyb3BTbG90ID0gdGhpcy5maW5kU2xvdEF0UG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGRyb3BTbG90ICE9PSBudWxsICYmICF0aGlzLmxvY2tlZFNsb3RzW2Ryb3BTbG90XSkge1xuICAgICAgICB0aGlzLnBsYWNlQ2FyZEluU2xvdChkcmFnZ2VkSWQsIGRyb3BTbG90KTtcbiAgICAgIH0gZWxzZSBpZiAoc291cmNlU2xvdCAhPT0gbnVsbCAmJiB0aGlzLmlzUG9pbnRPdmVyVHJheShlLmNsaWVudFgsIGUuY2xpZW50WSkpIHtcbiAgICAgICAgdGhpcy5zbG90c1tzb3VyY2VTbG90XSA9IG51bGw7XG4gICAgICAgIHRoaXMud3JvbmdTbG90c1tzb3VyY2VTbG90XSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUaWx0KCk7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBcmVuYSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW5kZXJBcmVuYSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUcmVhdCBhcyBhIGNsZWFuIGNsaWNrL3RhcCB0byBzZWxlY3Qgb3Igc3dhcFxuICAgICAgdGhpcy5oYW5kbGVDYXJkVGFwKGRyYWdnZWRJZCwgc291cmNlU2xvdCk7XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgY3JlYXRlRHJhZ0dob3N0KHdvcmxkSWQ6IFdvcmxkSWQsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZGltID0gdGhpcy5nZXRDdXJyZW50RGltKCk7XG4gICAgY29uc3QgY2FyZERhdGEgPSBkaW0uY2FyZHMuZmluZCgoYykgPT4gYy53b3JsZElkID09PSB3b3JsZElkKTtcbiAgICBpZiAoIWNhcmREYXRhKSByZXR1cm47XG4gICAgY29uc3QgZ2hvc3QgPSB0aGlzLmJ1aWxkQ2FyZEVsZW1lbnQoY2FyZERhdGEsIG51bGwsIGZhbHNlKTtcbiAgICBnaG9zdC5jbGFzc0xpc3QuYWRkKCdkcmFnLWdob3N0Jyk7XG4gICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke3h9cHhgO1xuICAgIGdob3N0LnN0eWxlLnRvcCA9IGAke3l9cHhgO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuICAgIHRoaXMuZHJhZ0dob3N0RWwgPSBnaG9zdDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNsb3RBdFBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3Qgc2xvdEVscyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuZnVsY3J1bS1zbG90Jyk7XG4gICAgZm9yIChjb25zdCBlbCBvZiBzbG90RWxzKSB7XG4gICAgICBjb25zdCByID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoeCA+PSByLmxlZnQgJiYgeCA8PSByLnJpZ2h0ICYmIHkgPj0gci50b3AgJiYgeSA8PSByLmJvdHRvbSkge1xuICAgICAgICByZXR1cm4gTnVtYmVyKGVsLmRhdGFzZXQuc2xvdEluZGV4KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGlzUG9pbnRPdmVyVHJheSh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHIgPSB0aGlzLmVsLmNhcmRUcmF5LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB4ID49IHIubGVmdCAmJiB4IDw9IHIucmlnaHQgJiYgeSA+PSByLnRvcCAmJiB5IDw9IHIuYm90dG9tO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHRIb3ZlcmVkU2xvdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhvdmVyZWQgPSB0aGlzLmZpbmRTbG90QXRQb2ludCh4LCB5KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmZ1bGNydW0tc2xvdCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZWwuZGF0YXNldC5zbG90SW5kZXgpO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnZHJhZy1vdmVyJywgaG92ZXJlZCA9PT0gaWR4ICYmICF0aGlzLmxvY2tlZFNsb3RzW2lkeF0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDYXJkVGFwKHdvcmxkSWQ6IFdvcmxkSWQsIHNvdXJjZVNsb3Q6IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gd29ybGRJZCkge1xuICAgICAgLy8gVGFwcGluZyBhbiBhbHJlYWR5LXNlbGVjdGVkIGNhcmQgaW4gYSBzbG90IHJldHVybnMgaXQgdG8gdHJheTsgb3RoZXJ3aXNlIGRlc2VsZWN0c1xuICAgICAgaWYgKHNvdXJjZVNsb3QgIT09IG51bGwgJiYgIXRoaXMubG9ja2VkU2xvdHNbc291cmNlU2xvdF0pIHtcbiAgICAgICAgdGhpcy5zbG90c1tzb3VyY2VTbG90XSA9IG51bGw7XG4gICAgICAgIHRoaXMud3JvbmdTbG90c1tzb3VyY2VTbG90XSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUaWx0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMucmVuZGVyQXJlbmEoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCAmJiBzb3VyY2VTbG90ICE9PSBudWxsICYmICF0aGlzLmxvY2tlZFNsb3RzW3NvdXJjZVNsb3RdKSB7XG4gICAgICAvLyBTd2FwIHNlbGVjdGVkIGNhcmQgaW50byB0aGlzIHNsb3RcbiAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHNvdXJjZVNsb3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSB3b3JsZElkO1xuICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgIHRoaXMucmVuZGVyQXJlbmEoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2xvdENsaWNrKHNsb3RJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnJldmVhbGVkIHx8IHRoaXMubG9ja2VkU2xvdHNbc2xvdElkeF0pIHJldHVybjtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCkge1xuICAgICAgdGhpcy5wbGFjZUNhcmRJblNsb3QodGhpcy5zZWxlY3RlZENhcmRJZCwgc2xvdElkeCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUNhcmRJblNsb3Qod29ybGRJZDogV29ybGRJZCwgdGFyZ2V0U2xvdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubG9ja2VkU2xvdHNbdGFyZ2V0U2xvdF0pIHJldHVybjtcblxuICAgIGNvbnN0IHByZXZTbG90ID0gdGhpcy5zbG90cy5pbmRleE9mKHdvcmxkSWQpO1xuICAgIGNvbnN0IGRpc3BsYWNlZCA9IHRoaXMuc2xvdHNbdGFyZ2V0U2xvdF07XG5cbiAgICBpZiAocHJldlNsb3QgIT09IC0xKSB7XG4gICAgICB0aGlzLnNsb3RzW3ByZXZTbG90XSA9IGRpc3BsYWNlZCA/PyBudWxsO1xuICAgICAgdGhpcy53cm9uZ1Nsb3RzW3ByZXZTbG90XSA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnNsb3RzW3RhcmdldFNsb3RdID0gd29ybGRJZDtcbiAgICB0aGlzLndyb25nU2xvdHNbdGFyZ2V0U2xvdF0gPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVBsYWNlKHRhcmdldFNsb3QpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnJlbmRlckFyZW5hKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVW5sb2NrZWRTbG90cygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICghdGhpcy5sb2NrZWRTbG90c1tpXSkge1xuICAgICAgICB0aGlzLnNsb3RzW2ldID0gbnVsbDtcbiAgICAgICAgdGhpcy53cm9uZ1Nsb3RzW2ldID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnJlbmRlckFyZW5hKCk7XG4gIH1cblxuICAvLyA9PT09PSBTY2FuIEhpbnQgVG9vbCA9PT09PVxuICBwcml2YXRlIHVzZVNjYW5IaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJldmVhbGVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2F2ZS5lbmVyZ3kgPCAyMCkge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ05vdCBlbm91Z2ggQ3VyYXRvciBFbmVyZ3kgKG5lZWQgMjBcdTI2QTEpJywgJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGRpbSA9IHRoaXMuZ2V0Q3VycmVudERpbSgpO1xuICAgIGNvbnN0IHNvcnRlZElkcyA9IFsuLi5kaW0uY2FyZHNdXG4gICAgICAuc29ydCgoYSwgYikgPT4gYS5leGFjdFZhbHVlIC0gYi5leGFjdFZhbHVlKVxuICAgICAgLm1hcCgoYykgPT4gYy53b3JsZElkKTtcblxuICAgIC8vIEZpbmQgZmlyc3QgdW5sb2NrZWQgc2xvdCB0aGF0IGlzbid0IGFscmVhZHkgcmlnaHRcbiAgICBsZXQgdGFyZ2V0SWR4ID0gc29ydGVkSWRzLmZpbmRJbmRleChcbiAgICAgIChpZCwgaWR4KSA9PiAhdGhpcy5sb2NrZWRTbG90c1tpZHhdICYmIHRoaXMuc2xvdHNbaWR4XSAhPT0gaWRcbiAgICApO1xuICAgIGlmICh0YXJnZXRJZHggPT09IC0xKSB7XG4gICAgICB0YXJnZXRJZHggPSB0aGlzLmxvY2tlZFNsb3RzLmZpbmRJbmRleCgobG9ja2VkKSA9PiAhbG9ja2VkKTtcbiAgICB9XG4gICAgaWYgKHRhcmdldElkeCA9PT0gLTEpIHJldHVybjtcblxuICAgIGNvbnN0IGNvcnJlY3RJZCA9IHNvcnRlZElkc1t0YXJnZXRJZHhdO1xuICAgIC8vIE1vdmUgd2hhdGV2ZXIgd2FzIGluIHRhcmdldElkeCBvdXQsIGFuZCBtb3ZlIGNvcnJlY3RJZCBmcm9tIHdoZXJldmVyIGl0IHdhc1xuICAgIGNvbnN0IHByZXZJZHggPSB0aGlzLnNsb3RzLmluZGV4T2YoY29ycmVjdElkKTtcbiAgICBjb25zdCBkaXNwbGFjZWQgPSB0aGlzLnNsb3RzW3RhcmdldElkeF07XG4gICAgaWYgKHByZXZJZHggIT09IC0xICYmIHByZXZJZHggIT09IHRhcmdldElkeCkge1xuICAgICAgdGhpcy5zbG90c1twcmV2SWR4XSA9IGRpc3BsYWNlZCA/PyBudWxsO1xuICAgIH1cbiAgICB0aGlzLnNsb3RzW3RhcmdldElkeF0gPSBjb3JyZWN0SWQ7XG4gICAgdGhpcy5sb2NrZWRTbG90c1t0YXJnZXRJZHhdID0gdHJ1ZTtcbiAgICB0aGlzLndyb25nU2xvdHNbdGFyZ2V0SWR4XSA9IGZhbHNlO1xuICAgIHRoaXMuc2F2ZS5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLnNhdmUuZW5lcmd5IC0gMjApO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5SGludCgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgYCR7ZGltLmN1cmF0b3JUb29sfSBsb2NrZWQgJHtXT1JMRFNbY29ycmVjdElkXS5uYW1lfSBhdCBSYW5rICMke3RhcmdldElkeCArIDF9IWAsXG4gICAgICAnc3VjY2VzcydcbiAgICApO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyQXJlbmEoKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gIH1cblxuICAvLyA9PT09PSBXZWlnaCAmIFZlcmlmeSA9PT09PVxuICBwcml2YXRlIHdlaWdoSHlwb3RoZXNpcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZXZlYWxlZCB8fCB0aGlzLnNsb3RzLnNvbWUoKHMpID0+IHMgPT09IG51bGwpKSByZXR1cm47XG4gICAgY29uc3QgZGltID0gdGhpcy5nZXRDdXJyZW50RGltKCk7XG4gICAgY29uc3QgZXhwZWN0ZWRJZHMgPSBbLi4uZGltLmNhcmRzXVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGEuZXhhY3RWYWx1ZSAtIGIuZXhhY3RWYWx1ZSlcbiAgICAgIC5tYXAoKGMpID0+IGMud29ybGRJZCk7XG5cbiAgICBsZXQgYWxsQ29ycmVjdCA9IHRydWU7XG4gICAgbGV0IHJpZ2h0Q291bnQgPSAwO1xuICAgIHRoaXMuc2xvdHMuZm9yRWFjaCgoaWQsIGlkeCkgPT4ge1xuICAgICAgaWYgKGlkID09PSBleHBlY3RlZElkc1tpZHhdKSB7XG4gICAgICAgIHRoaXMubG9ja2VkU2xvdHNbaWR4XSA9IHRydWU7XG4gICAgICAgIHRoaXMud3JvbmdTbG90c1tpZHhdID0gZmFsc2U7XG4gICAgICAgIHJpZ2h0Q291bnQrKztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMud3JvbmdTbG90c1tpZHhdID0gdHJ1ZTtcbiAgICAgICAgYWxsQ29ycmVjdCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKGFsbENvcnJlY3QpIHtcbiAgICAgIHRoaXMub25EaW1lbnNpb25Tb2x2ZWQoZGltKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIGVuZXJneSBkcmFpbiwga2VlcCBjb3JyZWN0IGNhcmRzIGxvY2tlZCB0byBlbmNvdXJhZ2UgbGVhcm5pbmchXG4gICAgICB0aGlzLnNhdmUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc2F2ZS5lbmVyZ3kgPSBNYXRoLm1heCgxNSwgdGhpcy5zYXZlLmVuZXJneSAtIDEyKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVdyb25nKCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgNDAsIDIwXSk7XG5cbiAgICAgIHRoaXMuZWwuZnVsY3J1bUJlYW0uY2xhc3NMaXN0LnJlbW92ZSgnZXJyb3Itc2hha2UnKTtcbiAgICAgIHZvaWQgdGhpcy5lbC5mdWxjcnVtQmVhbS5vZmZzZXRXaWR0aDtcbiAgICAgIHRoaXMuZWwuZnVsY3J1bUJlYW0uY2xhc3NMaXN0LmFkZCgnZXJyb3Itc2hha2UnKTtcblxuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIHJpZ2h0Q291bnQgPiAwXG4gICAgICAgICAgPyBgJHtyaWdodENvdW50fSB3b3JsZCR7cmlnaHRDb3VudCA+IDEgPyAncycgOiAnJ30gbG9ja2VkIGluISBTd2FwIHRoZSByZWQtYm9yZGVyZWQgY2FyZHMgYW5kIHdlaWdoIGFnYWluLmBcbiAgICAgICAgICA6ICdOb3QgYmFsYW5jZWQgeWV0IFx1MjAxNCBjaGVjayB0aGUgY2x1ZXMgYW5kIHN3YXAgdGhlIGhpZ2hsaWdodGVkIGNhcmRzIScsXG4gICAgICAgICdlcnJvcidcbiAgICAgICk7XG4gICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgICAgdGhpcy5yZW5kZXJBcmVuYSgpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25EaW1lbnNpb25Tb2x2ZWQoZGltOiBEaW1lbnNpb25Db25maWcpOiB2b2lkIHtcbiAgICB0aGlzLnJldmVhbGVkID0gdHJ1ZTtcbiAgICBjb25zdCBpc0ZpcnN0VW5sb2NrID0gIXRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMuaW5jbHVkZXMoZGltLmlkKTtcbiAgICBpZiAoaXNGaXJzdFVubG9jaykge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkRGltZW5zaW9ucy5wdXNoKGRpbS5pZCk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlLnN0cmVhayArPSAxO1xuICAgIHRoaXMuc2F2ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTdHJlYWssIHRoaXMuc2F2ZS5zdHJlYWspO1xuXG4gICAgY29uc3QgZW5lcmd5R2FpbiA9IGlzRmlyc3RVbmxvY2sgPyAzMCA6IDE1O1xuICAgIHRoaXMuc2F2ZS5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2F2ZS5lbmVyZ3kgKyBlbmVyZ3lHYWluKTtcblxuICAgIGNvbnN0IHBvaW50cyA9IChpc0ZpcnN0VW5sb2NrID8gMjUwIDogMTAwKSArIHRoaXMuc2F2ZS5zdHJlYWsgKiAyNTtcbiAgICB0aGlzLnNhdmUuc2NvcmUgKz0gcG9pbnRzO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgJiYgdGhpcy5jdXJyZW50RGltSWR4ID09PSAwKSB7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy5lbC50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlDb3JyZWN0KCk7XG4gICAgdGhpcy5iYWNrZHJvcC5idXJzdCh1bmRlZmluZWQsIHVuZGVmaW5lZCwgJyMxMEI5ODEnLCAzNik7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG5cbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyQXJlbmEoKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICAvLyBPcGVuIENhdXNhbCBNZWNoYW5pc20gVW5sb2NrIG1vZGFsIGFmdGVyIGEgYnJpZWYgdmlzdWFsIGNlbGVicmF0aW9uIGJlYXRcbiAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVubG9jaygpO1xuICAgICAgdGhpcy5zaG93VW5sb2NrTW9kYWwoZGltLCBlbmVyZ3lHYWluKTtcbiAgICB9LCA2MjApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VW5sb2NrTW9kYWwoZGltOiBEaW1lbnNpb25Db25maWcsIGVuZXJneUdhaW46IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWwudW5sb2NrVGl0bGUudGV4dENvbnRlbnQgPSBkaW0ubWVjaGFuaXNtLnRpdGxlO1xuICAgIHRoaXMuZWwudW5sb2NrU3VidGl0bGUudGV4dENvbnRlbnQgPSBkaW0ubWVjaGFuaXNtLnN1YnRpdGxlO1xuICAgIHRoaXMuZWwudW5sb2NrRW5lcmd5QmFkZ2UudGV4dENvbnRlbnQgPSBgKyR7ZW5lcmd5R2Fpbn1cdTI2QTEgRU5FUkdZYDtcbiAgICB0aGlzLmVsLnVubG9ja0RpYWdyYW1Cb3guaW5uZXJIVE1MID0gcmVuZGVyTWVjaGFuaXNtRGlhZ3JhbShkaW0ubWVjaGFuaXNtLmRpYWdyYW1UeXBlKTtcbiAgICB0aGlzLmVsLnVubG9ja05vdGVzLmlubmVySFRNTCA9IHJlbmRlckdsb3NzYXJ5SFRNTChkaW0ubWVjaGFuaXNtLnNjaWVudGlzdE5vdGVzKTtcbiAgICB0aGlzLmVsLnVubG9ja1JlYWx3b3JsZC5pbm5lckhUTUwgPSByZW5kZXJHbG9zc2FyeUhUTUwoZGltLm1lY2hhbmlzbS5yZWFsV29ybGRDb25uZWN0aW9uKTtcblxuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi5kaW0uY2FyZHNdLnNvcnQoKGEsIGIpID0+IGEuZXhhY3RWYWx1ZSAtIGIuZXhhY3RWYWx1ZSk7XG4gICAgdGhpcy5lbC51bmxvY2tSZWNvcmRzU3RyaXAuaW5uZXJIVE1MID0gc29ydGVkXG4gICAgICAubWFwKChjLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgdyA9IFdPUkxEU1tjLndvcmxkSWRdO1xuICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9XCJyZWNvcmQtbWluaS1jYXJkXCI+XG4gICAgICAgICAgPGltZyBzcmM9XCIke3cuc3ByaXRlfVwiIGFsdD1cIiR7dy5uYW1lfVwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWNvcmQtbWluaS1uYW1lXCI+IyR7aWR4ICsgMX0gJHt3Lm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVjb3JkLW1pbmktdmFsXCI+JHtjLmRpc3BsYXlWYWx1ZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBhbGxVbmxvY2tlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMubGVuZ3RoID49IERJTUVOU0lPTlMubGVuZ3RoO1xuICAgIHRoaXMuZWwuYnRuVW5sb2NrTmV4dC50ZXh0Q29udGVudCA9IGFsbFVubG9ja2VkXG4gICAgICA/ICdDTEFJTSBDVVJBVE9SIFJBTksgXHUyNjA1J1xuICAgICAgOiAnTkVYVCBESU1FTlNJT04gXHUyNUI2JztcblxuICAgIHRoaXMuZWwudW5sb2NrTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHREaW1lbnNpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMubGVuZ3RoID49IERJTUVOU0lPTlMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNob3dWaWN0b3J5TW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gSnVtcCB0byBuZXh0IHVuc29sdmVkIGRpbWVuc2lvblxuICAgIGZvciAobGV0IG9mZnNldCA9IDE7IG9mZnNldCA8PSBESU1FTlNJT05TLmxlbmd0aDsgb2Zmc2V0KyspIHtcbiAgICAgIGNvbnN0IGlkeCA9ICh0aGlzLmN1cnJlbnREaW1JZHggKyBvZmZzZXQpICUgRElNRU5TSU9OUy5sZW5ndGg7XG4gICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMuaW5jbHVkZXMoRElNRU5TSU9OU1tpZHhdLmlkKSkge1xuICAgICAgICB0aGlzLmxvYWREaW1lbnNpb24oaWR4LCB0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmxvYWREaW1lbnNpb24oKHRoaXMuY3VycmVudERpbUlkeCArIDEpICUgRElNRU5TSU9OUy5sZW5ndGgsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmVsLnZpY3RvcnlTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuc2NvcmUpO1xuICAgIHRoaXMuZWwudmljdG9yeVN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5lbC52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5iYWNrZHJvcC5idXJzdCh1bmRlZmluZWQsIHVuZGVmaW5lZCwgJyNGNTlFMEInLCA0OCk7XG4gIH1cblxuICAvLyA9PT09PSBQb3AtVXAgRXhwbGFuYXRpb24gRGlhbG9ndWUgPT09PT1cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKGRpbTogRGltZW5zaW9uQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5lbC5jb25jZXB0S2lja2VyLnRleHRDb250ZW50ID0gZGltLmludHJvUG9wdXAua2lja2VyO1xuICAgIHRoaXMuZWwuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZGltLmludHJvUG9wdXAudGl0bGU7XG4gICAgdGhpcy5lbC5jb25jZXB0Qm9keS5pbm5lckhUTUwgPSByZW5kZXJHbG9zc2FyeUhUTUwoZGltLmludHJvUG9wdXAuYm9keSk7XG4gICAgdGhpcy5lbC5jb25jZXB0VGlwLnRleHRDb250ZW50ID0gYEN1cmF0b3IgVGlwOiAke2RpbS5pbnRyb1BvcHVwLnRpcH1gO1xuICAgIHRoaXMuZWwuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgLy8gPT09PT0gRGltZW5zaW9uIFBpY2tlciA9PT09PVxuICBwcml2YXRlIG9wZW5EaW1QaWNrZXIoKTogdm9pZCB7XG4gICAgdGhpcy5lbC5kaW1QaWNrZXJHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIERJTUVOU0lPTlMuZm9yRWFjaCgoZGltLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZERpbWVuc2lvbnMuaW5jbHVkZXMoZGltLmlkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZGltLXBpY2stYnRuJztcbiAgICAgIGlmIChpZHggPT09IHRoaXMuY3VycmVudERpbUlkeCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKHNvbHZlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NvbHZlZCcpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGltLXBpY2stbnVtXCI+RElNRU5TSU9OICR7U3RyaW5nKGRpbS5pbmRleCkucGFkU3RhcnQoMiwgJzAnKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGltLXBpY2stbmFtZVwiPiR7ZGltLnRpdGxlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJkaW0tcGljay1zdGF0dXNcIj4ke3NvbHZlZCA/ICdcdTI3MTMgVU5MT0NLRUQnIDogJ09QRU4nfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZWwuZGltUGlja2VyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMubG9hZERpbWVuc2lvbihpZHgsIHRydWUpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVsLmRpbVBpY2tlckdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsLmRpbVBpY2tlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgLy8gPT09PT0gQXRsYXMgRG9zc2llciA9PT09PVxuICBwdWJsaWMgb3BlbkRvc3NpZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJEb3NzaWVyKCk7XG4gICAgdGhpcy5lbC5kb3NzaWVyTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRvc3NpZXIoKTogdm9pZCB7XG4gICAgdGhpcy5lbC5kb3NzaWVyVGFiQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnVubG9ja2VkRGltZW5zaW9ucy5sZW5ndGgpO1xuICAgIHRoaXMuZWwudGFiUmVjb3Jkcy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmRvc3NpZXJUYWIgPT09ICdyZWNvcmRzJyk7XG4gICAgdGhpcy5lbC50YWJHbG9zc2FyeS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmRvc3NpZXJUYWIgPT09ICdnbG9zc2FyeScpO1xuXG4gICAgaWYgKHRoaXMuZG9zc2llclRhYiA9PT0gJ2dsb3NzYXJ5Jykge1xuICAgICAgdGhpcy5lbC5kb3NzaWVyQm9keS5pbm5lckhUTUwgPSBHTE9TU0FSWV9MSVNULm1hcChcbiAgICAgICAgKGcpID0+IGA8ZGl2IGNsYXNzPVwiZG9zc2llci1lbnRyeVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb3NzaWVyLWVudHJ5LXRpdGxlIGFjY2VudC1jeWFuXCI+JHtnLnRlcm19PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnktdGV4dFwiPiR7Zy5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1wb3AtYW5hbG9neVwiPkFuYWxvZ3k6ICR7Zy5hbmFsb2d5fTwvZGl2PlxuICAgICAgICA8L2Rpdj5gXG4gICAgICApLmpvaW4oJycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZWwuZG9zc2llckJvZHkuaW5uZXJIVE1MID0gRElNRU5TSU9OUy5tYXAoKGRpbSkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWREaW1lbnNpb25zLmluY2x1ZGVzKGRpbS5pZCk7XG4gICAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnkgbG9ja2VkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnktaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb3NzaWVyLWVudHJ5LW51bVwiPkRJTUVOU0lPTiAke1N0cmluZyhkaW0uaW5kZXgpLnBhZFN0YXJ0KDIsICcwJyl9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb3NzaWVyLWVudHJ5LW51bVwiPkxPQ0tFRDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1lbnRyeS10aXRsZVwiPiR7ZGltLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb3NzaWVyLWVudHJ5LXRleHRcIj5Tb3J0IHRoaXMgZGltZW5zaW9uIG9uIHRoZSBCYWxhbmNlIFNjYWxlIEZ1bGNydW0gdG8gdW5sb2NrIGl0cyBjYXVzYWwgbWVjaGFuaXNtIGFuZCBzY2llbnRpc3Qgbm90ZXMuPC9kaXY+XG4gICAgICAgIDwvZGl2PmA7XG4gICAgICB9XG4gICAgICBjb25zdCBzb3J0ZWQgPSBbLi4uZGltLmNhcmRzXS5zb3J0KChhLCBiKSA9PiBhLmV4YWN0VmFsdWUgLSBiLmV4YWN0VmFsdWUpO1xuICAgICAgY29uc3QgdG9wID0gc29ydGVkW3NvcnRlZC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IGxvdyA9IHNvcnRlZFswXTtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnktaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG9zc2llci1lbnRyeS1udW1cIj5ESU1FTlNJT04gJHtTdHJpbmcoZGltLmluZGV4KS5wYWRTdGFydCgyLCAnMCcpfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRvc3NpZXItZW50cnktbnVtIGFjY2VudC1lbWVyYWxkXCI+XHUyNzEzIFZFUklGSUVEPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnktdGl0bGVcIj4ke2RpbS50aXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZW50cnktbWVjaFwiPiR7ZGltLm1lY2hhbmlzbS50aXRsZX08L2Rpdj5cbiAgICAgICAgJHtyZW5kZXJNZWNoYW5pc21EaWFncmFtKGRpbS5tZWNoYW5pc20uZGlhZ3JhbVR5cGUpfVxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1lbnRyeS10ZXh0XCI+PHN0cm9uZz5FeHRyZW1lczo8L3N0cm9uZz4gJHtXT1JMRFNbbG93LndvcmxkSWRdLm5hbWV9ICgke2xvdy5kaXNwbGF5VmFsdWV9KSBcdTIxOTIgJHtXT1JMRFNbdG9wLndvcmxkSWRdLm5hbWV9ICgke3RvcC5kaXNwbGF5VmFsdWV9KTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1lbnRyeS10ZXh0XCI+JHtyZW5kZXJHbG9zc2FyeUhUTUwoZGltLm1lY2hhbmlzbS5zY2llbnRpc3ROb3Rlcyl9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1wb3AtYW5hbG9neVwiPjxzdHJvbmc+UmVhbCBXb3JsZDo8L3N0cm9uZz4gJHtkaW0ubWVjaGFuaXNtLnJlYWxXb3JsZENvbm5lY3Rpb259PC9kaXY+XG4gICAgICA8L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuICB9XG5cbiAgLy8gPT09PT0gR2xvc3NhcnkgUG9wb3ZlciA9PT09PVxuICBwcml2YXRlIHNob3dHbG9zc2FyeVBvcG92ZXIodGVybUlkOiBzdHJpbmcsIGFuY2hvcjogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IEdMT1NTQVJZW3Rlcm1JZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuZWwuZ2xvc3NhcnlQb3BUZXJtLnRleHRDb250ZW50ID0gZW50cnkudGVybTtcbiAgICB0aGlzLmVsLmdsb3NzYXJ5UG9wRGVmLnRleHRDb250ZW50ID0gZW50cnkuZGVmaW5pdGlvbjtcbiAgICB0aGlzLmVsLmdsb3NzYXJ5UG9wQW5hbG9neS50ZXh0Q29udGVudCA9IGBSZWFsLUxpZmUgQW5hbG9neTogJHtlbnRyeS5hbmFsb2d5fWA7XG5cbiAgICBjb25zdCBwb3AgPSB0aGlzLmVsLmdsb3NzYXJ5UG9wb3ZlcjtcbiAgICBwb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCByZWN0ID0gYW5jaG9yLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHBvcFJlY3QgPSBwb3AuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgbGVmdCA9IE1hdGgubWF4KFxuICAgICAgMTIsXG4gICAgICBNYXRoLm1pbih3aW5kb3cuaW5uZXJXaWR0aCAtIHBvcFJlY3Qud2lkdGggLSAxMiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIgLSBwb3BSZWN0LndpZHRoIC8gMilcbiAgICApO1xuICAgIGNvbnN0IHNwYWNlQmVsb3cgPSB3aW5kb3cuaW5uZXJIZWlnaHQgLSByZWN0LmJvdHRvbTtcbiAgICBjb25zdCB0b3AgPVxuICAgICAgc3BhY2VCZWxvdyA+IHBvcFJlY3QuaGVpZ2h0ICsgMTZcbiAgICAgICAgPyByZWN0LmJvdHRvbSArIDhcbiAgICAgICAgOiBNYXRoLm1heCgxMiwgcmVjdC50b3AgLSBwb3BSZWN0LmhlaWdodCAtIDgpO1xuXG4gICAgcG9wLnN0eWxlLmxlZnQgPSBgJHtsZWZ0fXB4YDtcbiAgICBwb3Auc3R5bGUudG9wID0gYCR7dG9wfXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCB2YXJpYW50OiAnaW5mbycgfCAnc3VjY2VzcycgfCAnZXJyb3InID0gJ2luZm8nKTogdm9pZCB7XG4gICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMuZWwudG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5lbC50b2FzdC5jbGFzc05hbWUgPSBgdG9hc3QgJHt2YXJpYW50fWA7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5lbC50b2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCAzMDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgYXV0b1NvbHZlQ3VycmVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB0aGlzLmVsLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmdldEN1cnJlbnREaW0oKTtcbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4uZGltLmNhcmRzXS5zb3J0KChhLCBiKSA9PiBhLmV4YWN0VmFsdWUgLSBiLmV4YWN0VmFsdWUpO1xuICAgIHRoaXMuc2xvdHMgPSBzb3J0ZWQubWFwKChjKSA9PiBjLndvcmxkSWQpO1xuICAgIHRoaXMucmVuZGVyQXJlbmEoKTtcbiAgICB0aGlzLndlaWdoSHlwb3RoZXNpcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IGRpbSA9IHNlbGYuZ2V0Q3VycmVudERpbSgpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2F2ZS5zY29yZSxcbiAgICAgICAgICBsaXZlczogTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlbGYuc2F2ZS5lbmVyZ3kgLyAyMCkpLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgZGltZW5zaW9uSW5kZXg6IHNlbGYuY3VycmVudERpbUlkeCxcbiAgICAgICAgICAgIGRpbWVuc2lvbklkOiBkaW0uaWQsXG4gICAgICAgICAgICB1bmxvY2tlZENvdW50OiBzZWxmLnNhdmUudW5sb2NrZWREaW1lbnNpb25zLmxlbmd0aCxcbiAgICAgICAgICAgIHN0cmVhazogc2VsZi5zYXZlLnN0cmVhayxcbiAgICAgICAgICAgIGVuZXJneTogc2VsZi5zYXZlLmVuZXJneSxcbiAgICAgICAgICAgIHR1dG9yaWFsU3RlcDogc2VsZi50dXRvcmlhbFN0ZXAsXG4gICAgICAgICAgICBwbGFjZWRDb3VudDogc2VsZi5zbG90cy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoLFxuICAgICAgICAgICAgcmVxdWlyZWRDb3VudDogc2VsZi5zbG90cy5sZW5ndGgsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuYmFja2Ryb3Auc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5iYWNrZHJvcC5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLmJhY2tkcm9wLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYuYmFja2Ryb3Auc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgb3BlbkRvc3NpZXIoKSB7XG4gICAgICAgIHNlbGYub3BlbkRvc3NpZXIoKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3REaW1lbnNpb24oaW5kZXg6IG51bWJlcikge1xuICAgICAgICBzZWxmLmxvYWREaW1lbnNpb24oaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBhdXRvU29sdmVDdXJyZW50KCkge1xuICAgICAgICBzZWxmLmF1dG9Tb2x2ZUN1cnJlbnQoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy5iYWNrZHJvcC5kaXNwb3NlKCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNvbGFyRXh0cmVtZXNHYW1lIH0gZnJvbSAnLi9nYW1lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IHJlYWRpbmVzcyBjaGVjayBmYWlsc1xuICB9XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBTb2xhckV4dHJlbWVzR2FtZSgpO1xuICBhd2FpdCBnYW1lLmluaXQoKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICAgIGJvb3QoKS5jYXRjaCgoZXJyKSA9PiBjb25zb2xlLmVycm9yKCdTb2xhciBFeHRyZW1lcyBBdGxhcyBib290IGVycm9yOicsIGVycikpO1xuICB9KTtcbn0gZWxzZSB7XG4gIGJvb3QoKS5jYXRjaCgoZXJyKSA9PiBjb25zb2xlLmVycm9yKCdTb2xhciBFeHRyZW1lcyBBdGxhcyBib290IGVycm9yOicsIGVycikpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFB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
