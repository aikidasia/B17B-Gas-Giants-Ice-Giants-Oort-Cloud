import { GlossaryEntry } from '../types';

export const GLOSSARY: Record<string, GlossaryEntry> = {
  chondrule: {
    id: 'chondrule',
    term: 'Chondrule',
    definition:
      'Tiny, round glassy droplets of melted rock (smaller than a pea) that formed in fiery dust clouds 4.56 billion years ago — before Earth even existed! Rocks packed with them are called Chondrites.',
    realWorld:
      'NASA and museum cosmochemists slice meteorites paper-thin (30 micrometers) to spot chondrules under polarized light, using them as time capsules from the birth of our Solar System.',
  },
  cai: {
    id: 'cai',
    term: 'CAI (Calcium-Aluminum Inclusion)',
    definition:
      'Irregular white mineral specks inside ancient meteorites. CAIs were the very first solid crystals to condense from hot gas around the newborn Sun, making them the oldest known solids in the Solar System.',
    realWorld:
      'By measuring radioactive decay inside CAIs, scientists pinned down the exact age of our Solar System: 4.567 billion years old.',
  },
  polarized_light: {
    id: 'polarized_light',
    term: 'Polarized Light (XPL)',
    definition:
      'A special microscope filter setting (Cross-Polarized Light) that makes colorless rock crystals glow in vivid rainbow hues depending on their crystal structure and thickness.',
    realWorld:
      'Geologists use petrographic microscopes with PPL (plain light) and XPL (cross-polarized light) toggles every day to tell olivine, pyroxene, and feldspar apart without destroying the rock.',
  },
  widmanstatten: {
    id: 'widmanstatten',
    term: 'Widmanstätten Pattern',
    definition:
      'A dazzling criss-cross geometric pattern of iron-nickel crystals (kamacite and taenite) that only grows when molten metal cools insanely slowly — just a few degrees every million years inside a shattered asteroid core!',
    realWorld:
      'No human furnace can wait millions of years to grow Widmanstätten crystals, so seeing this pattern is 100% proof that an iron rock came from outer space.',
  },
  snc_martian: {
    id: 'snc_martian',
    term: 'Martian SNC Meteorite',
    definition:
      'A rare volcanic basalt meteorite blasted off Mars by a giant asteroid impact. "SNC" stands for Shergotty, Nakhla, and Chassigny — the three classic towns where the first Martian meteorites fell.',
    realWorld:
      'Scientists proved SNC rocks came from Mars when they cracked open tiny glassy shock bubbles inside them and found trapped gas matching NASA’s Viking lander measurements of Mars’s atmosphere.',
  },
  anorthosite: {
    id: 'anorthosite',
    term: 'Lunar Anorthosite Breccia',
    definition:
      'A pale, chalky rock made of striped plagioclase feldspar crystals that floated to the top of the Moon’s ancient magma ocean, then got smashed and welded into angular chunks (breccia) by meteorite impacts.',
    realWorld:
      'The bright white highlands you see when you look up at the full Moon are made of anorthosite — the exact same rock brought back by Apollo astronauts!',
  },
  magnetism: {
    id: 'magnetism',
    term: 'Magnetic Susceptibility',
    definition:
      'How strongly a rock pulls on a magnet. Solid iron-nickel cores snap strongly to a magnet, stony chondrites have a moderate tug from tiny metal flecks, and Moon/Mars volcanic rocks barely pull at all.',
    realWorld:
      'Meteorite hunters in Antarctica carry pocket neodymium magnets and handheld susceptibility meters as their quickest first field test on the ice.',
  },
  density: {
    id: 'density',
    term: 'Density (Mass ÷ Volume)',
    definition:
      'How tightly packed the matter inside a rock is, measured in grams per cubic centimeter (g/cm³). We measure mass on a scale and volume by seeing how much water the rock pushes aside (displacement).',
    realWorld:
      'Iron meteorites (~7.8 g/cm³) feel surprisingly heavy in your hand — nearly three times denser than ordinary Earth crust or Lunar highland rock (~2.75 g/cm³)!',
  },
  noble_gas: {
    id: 'noble_gas',
    term: 'Noble-Gas Mass Spectrum',
    definition:
      'A chemical "fingerprint" of trapped gases like Argon (Ar), Nitrogen (N), and Xenon (Xe) sealed inside tiny bubbles of a meteorite. Heating the sample with a laser releases the gas so a spectrometer can weigh each isotope.',
    realWorld:
      'Because Mars, the Moon, and the ancient Solar Nebula each have totally different gas ratios, noble-gas mass spectrometry is the ultimate forensic DNA test for a meteorite’s home world.',
  },
};

export const GLOSSARY_LIST: GlossaryEntry[] = Object.values(GLOSSARY);
