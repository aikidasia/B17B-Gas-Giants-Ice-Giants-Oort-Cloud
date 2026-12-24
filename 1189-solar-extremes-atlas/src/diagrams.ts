import { DiagramType } from './types';

/**
 * Generates crisp, luminous 2D infographic SVG mini-diagrams explaining each
 * causal physics mechanism in the unlock modal and Atlas Dossier.
 */
export function renderMechanismDiagram(type: DiagramType): string {
  switch (type) {
    case 'greenhouse':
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
        <text x="140" y="64" text-anchor="middle" fill="#FCD34D" font-size="10" font-weight="700">THICK CO₂ BLANKET (96%)</text>
        <!-- Sunlight in -->
        <line x1="62" y1="14" x2="96" y2="115" stroke="#38BDF8" stroke-width="2.5"/>
        <polygon points="98,120 90,111 99,109" fill="#38BDF8"/>
        <text x="48" y="28" fill="#38BDF8" font-size="9" font-weight="700">SUNLIGHT</text>
        <!-- Trapped Infrared bouncing -->
        <polyline points="118,118 142,82 164,118 188,84 206,116" fill="none" stroke="#F43F5E" stroke-width="2.5" stroke-linecap="round"/>
        <text x="200" y="42" fill="#FDA4AF" font-size="9" font-weight="700">HEAT TRAPPED</text>
        <text x="140" y="138" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">VENUS SURFACE: +464 °C</text>
      </svg>`;

    case 'density':
      return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Bulk Density diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Water line -->
        <rect x="12" y="74" width="256" height="64" rx="6" fill="#0EA5E9" fill-opacity="0.18" stroke="#38BDF8" stroke-opacity="0.4"/>
        <line x1="12" y1="74" x2="268" y2="74" stroke="#38BDF8" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="140" y="66" text-anchor="middle" fill="#38BDF8" font-size="9" font-weight="700">WATER DENSITY = 1.00 g/cm³</text>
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

    case 'rotation':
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

    case 'mountain':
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

    case 'canyon':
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
        <text x="140" y="138" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">VALLES MARINERIS • 4,000 km RIFT</text>
      </svg>`;

    case 'gravity':
      return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Inverse Square Law Gravity diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <circle cx="80" cy="82" r="22" fill="#38BDF8" fill-opacity="0.3" stroke="#38BDF8" stroke-width="2"/>
        <text x="80" y="85" text-anchor="middle" fill="#E0F2FE" font-size="9" font-weight="700">EARTH</text>
        <text x="80" y="124" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="700">1.0× g (9.8 m/s²)</text>
        <circle cx="202" cy="76" r="42" fill="#FB923C" fill-opacity="0.28" stroke="#FB923C" stroke-width="2"/>
        <line x1="202" y1="76" x2="244" y2="76" stroke="#FDE047" stroke-width="2"/>
        <text x="223" y="70" text-anchor="middle" fill="#FDE047" font-size="8" font-weight="700">11× R</text>
        <text x="202" y="96" text-anchor="middle" fill="#FED7AA" font-size="9" font-weight="700">JUPITER (318× M)</text>
        <text x="202" y="134" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">ONLY 2.5× g AT CLOUD TOPS</text>
        <text x="140" y="20" text-anchor="middle" fill="#38BDF8" font-size="10" font-weight="700">g = G · Mass / Radius²</text>
      </svg>`;

    case 'pressure':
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

    case 'orbit':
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

    case 'tilt':
      return `<svg viewBox="0 0 280 150" class="mech-svg" role="img" aria-label="Axial Tilt diagram">
        <rect width="280" height="150" rx="10" fill="#0B1326"/>
        <!-- Earth 23.4 -->
        <g transform="translate(82,78)">
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#475569" stroke-dasharray="3 3"/>
          <g transform="rotate(23.4)">
            <line x1="0" y1="-38" x2="0" y2="38" stroke="#38BDF8" stroke-width="2"/>
            <circle cx="0" cy="0" r="22" fill="#0284C7" stroke="#7DD3FC" stroke-width="1.5"/>
          </g>
          <text x="0" y="56" text-anchor="middle" fill="#BAE6FD" font-size="9" font-weight="700">EARTH: 23.4°</text>
        </g>
        <!-- Uranus 97.8 -->
        <g transform="translate(198,78)">
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#475569" stroke-dasharray="3 3"/>
          <g transform="rotate(97.8)">
            <line x1="0" y1="-40" x2="0" y2="40" stroke="#F43F5E" stroke-width="2.5"/>
            <ellipse cx="0" cy="0" rx="34" ry="7" fill="none" stroke="#67E8F9" stroke-width="2"/>
            <circle cx="0" cy="0" r="21" fill="#06B6D4" stroke="#A5F3FC" stroke-width="1.5"/>
          </g>
          <text x="0" y="56" text-anchor="middle" fill="#FDA4AF" font-size="9" font-weight="700">URANUS: 97.8° ROLL</text>
        </g>
      </svg>`;

    case 'escape':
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
