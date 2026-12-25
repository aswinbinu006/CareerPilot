import React from 'react';

/**
 * Original Monochrome Ink + Spot-Color Editorial Illustrations
 * Cobalt Manga Editorial V1.0 — always framed as crisp printed ink artwork
 * so line weight, contrast, and hair/skin separation stay razor-sharp in light & dark themes.
 */

export function HeroEditorialIllustration({ className = '' }) {
  return (
    <div className={`bg-[#FAF9F5] text-[#171717] overflow-hidden flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 360 280"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-full h-full max-w-full max-h-full block"
      >
        <defs>
          <pattern id="cm-halftone" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.05" fill="#171717" opacity="0.11" />
          </pattern>
          <pattern id="cm-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#171717" strokeWidth="0.85" opacity="0.14" />
          </pattern>
        </defs>

        {/* Subtle halftone print sky */}
        <rect width="360" height="280" fill="url(#cm-halftone)" />

        {/* Editorial drafting grid frame */}
        <rect x="14" y="14" width="332" height="252" stroke="#171717" strokeWidth="1" opacity="0.18" />

        {/* Golden solar compass disc */}
        <circle cx="268" cy="84" r="52" fill="#F4C430" stroke="#171717" strokeWidth="2" />
        <g stroke="#171717" strokeWidth="1.2" opacity="0.32">
          <line x1="268" y1="18" x2="268" y2="6" />
          <line x1="316" y1="36" x2="334" y2="18" />
          <line x1="334" y1="84" x2="352" y2="84" />
          <line x1="220" y1="36" x2="202" y2="18" />
          <line x1="202" y1="84" x2="184" y2="84" />
        </g>

        {/* Compass rose inside golden disc */}
        <path
          d="M268 48 L276 76 L304 84 L276 92 L268 120 L260 92 L232 84 L260 76 Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="1.8"
        />
        <circle cx="268" cy="84" r="5" fill="#2448D8" stroke="#171717" strokeWidth="1.4" />

        {/* Three diverging editorial pathway trajectories */}
        <path
          d="M180 210 C196 156, 232 132, 336 126"
          stroke="#2448D8"
          strokeWidth="2.8"
          strokeDasharray="7 4"
        />
        <path d="M180 210 C208 176, 250 162, 344 160" stroke="#397D54" strokeWidth="2" />
        <path d="M180 210 C216 192, 268 188, 346 190" stroke="#B9363E" strokeWidth="1.75" />

        {/* Drafting horizon & hatched desk plane */}
        <rect x="0" y="210" width="360" height="70" fill="url(#cm-hatch)" />
        <line x1="0" y1="210" x2="360" y2="210" stroke="#171717" strokeWidth="2.2" />

        {/* Abstracted editorial architectural / campus skyline silhouette */}
        <g stroke="#171717" strokeWidth="1.2" opacity="0.22" fill="#FFFFFF">
          <rect x="24" y="168" width="26" height="42" />
          <rect x="54" y="150" width="20" height="60" />
          <rect x="300" y="176" width="34" height="34" />
        </g>

        {/* Styled Editorial Ink Figure (3/4 back-side view looking forward toward horizon) */}
        {/* Cobalt jacket shoulders */}
        <path
          d="M34 280 C38 232, 62 194, 108 182 L152 182 C188 194, 206 232, 212 280 Z"
          fill="#2448D8"
          stroke="#171717"
          strokeWidth="2.2"
        />
        {/* Jacket seam & ink hatching lines */}
        <path d="M80 202 L106 244 L106 280" stroke="#171717" strokeWidth="1.6" fill="none" />
        <path d="M168 202 L148 244 L148 280" stroke="#171717" strokeWidth="1.6" fill="none" />
        {/* Crisp shirt collar & tie */}
        <polygon points="106,182 128,230 150,182" fill="#FFFFFF" stroke="#171717" strokeWidth="1.8" />
        <polygon points="124,186 132,186 130,224 126,224" fill="#F4C430" stroke="#171717" strokeWidth="1.2" />

        {/* Messenger bag strap across chest */}
        <path d="M74 194 L164 280" stroke="#171717" strokeWidth="10" />
        <path d="M74 194 L164 280" stroke="#171717" strokeWidth="2" />

        {/* Neck */}
        <path d="M116 154 H140 V184 H116 Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2" />
        {/* Shadow hatch under chin */}
        <line x1="118" y1="164" x2="138" y2="158" stroke="#171717" strokeWidth="1.5" opacity="0.25" />

        {/* Clean editorial profile head */}
        <path
          d="M96 116 C96 80, 152 78, 160 112 L162 126 L168 134 L161 139 C159 154, 146 164, 128 164 C108 164, 96 144, 96 116 Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="2.2"
        />
        {/* Crisp manga ink hair mass (layered locks facing right) */}
        <path
          d="M90 128 C82 88, 108 60, 144 66 C168 70, 174 90, 166 108 C154 98, 140 96, 126 102 C118 118, 114 134, 104 146 C96 142, 92 136, 90 128 Z"
          fill="#171717"
        />
        {/* Expressive minimal side-profile eye & brow */}
        <line x1="142" y1="118" x2="157" y2="117" stroke="#171717" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="147" y="123" width="6" height="4" rx="1" fill="#171717" />
        {/* Subtle glasses frame */}
        <rect x="142" y="120" width="17" height="12" rx="1" stroke="#171717" strokeWidth="1.6" fill="none" />
        <line x1="120" y1="126" x2="142" y2="124" stroke="#171717" strokeWidth="1.5" />

        {/* Open field notebook on desk */}
        <polygon points="196,214 268,198 278,248 206,264" fill="#FFFFFF" stroke="#171717" strokeWidth="2" />
        <line x1="212" y1="224" x2="256" y2="214" stroke="#171717" strokeWidth="1.3" opacity="0.5" />
        <line x1="215" y1="234" x2="259" y2="224" stroke="#171717" strokeWidth="1.3" opacity="0.5" />
        <line x1="218" y1="244" x2="248" y2="237" stroke="#2448D8" strokeWidth="2" />
        {/* Drafting pen */}
        <line x1="262" y1="256" x2="296" y2="208" stroke="#171717" strokeWidth="4" strokeLinecap="round" />
        <line x1="262" y1="256" x2="296" y2="208" stroke="#F4C430" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function CrossroadsIllustration({ className = '' }) {
  return (
    <div className={`bg-[#FAF9F5] text-[#171717] overflow-hidden flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 360 190"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-full h-full max-w-full max-h-full block"
      >
        <defs>
          <pattern id="cm-cross-dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#171717" opacity="0.12" />
          </pattern>
        </defs>
        <rect width="360" height="190" fill="url(#cm-cross-dots)" />

        <line x1="180" y1="185" x2="180" y2="24" stroke="#171717" strokeWidth="5" />
        <circle cx="180" cy="22" r="7" fill="#F4C430" stroke="#171717" strokeWidth="2" />

        <path d="M180 42 H296 L310 56 L296 70 H180 Z" fill="#2448D8" stroke="#171717" strokeWidth="2" />
        <text x="200" y="61" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          PCM · Build
        </text>

        <path d="M180 76 H66 L52 90 L66 104 H180 Z" fill="#397D54" stroke="#171717" strokeWidth="2" />
        <text x="80" y="95" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          PCB · Care
        </text>

        <path d="M180 110 H292 L306 124 L292 138 H180 Z" fill="#F4C430" stroke="#171717" strokeWidth="2" />
        <text x="196" y="129" fill="#171717" fontSize="12" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          Com · Ledger
        </text>

        <path d="M180 144 H62 L48 158 L62 172 H180 Z" fill="#B9363E" stroke="#171717" strokeWidth="2" />
        <text x="78" y="163" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          Arts · Law
        </text>

        <line x1="20" y1="185" x2="340" y2="185" stroke="#171717" strokeWidth="2" />
      </svg>
    </div>
  );
}

export function StreamIllustration({ stream, className = '' }) {
  return (
    <div className={`bg-[#FAF9F5] text-[#171717] overflow-hidden flex items-center justify-center ${className}`}>
      {stream === 'pcm' && (
        <svg viewBox="0 0 180 96" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" className="w-full h-full max-w-full max-h-full block">
          <rect x="6" y="8" width="168" height="80" stroke="#171717" strokeWidth="1" opacity="0.18" />
          <polygon points="90,16 128,36 90,56 52,36" fill="#2448D8" fillOpacity="0.16" stroke="#171717" strokeWidth="1.75" />
          <polygon points="52,36 90,56 90,82 52,62" fill="#2448D8" fillOpacity="0.32" stroke="#171717" strokeWidth="1.75" />
          <polygon points="128,36 90,56 90,82 128,62" fill="#2448D8" stroke="#171717" strokeWidth="1.75" />
          <circle cx="32" cy="28" r="4" fill="#2448D8" />
          <line x1="36" y1="28" x2="52" y2="36" stroke="#171717" strokeWidth="1.5" />
          <circle cx="148" cy="68" r="4" fill="#F4C430" stroke="#171717" strokeWidth="1.5" />
          <line x1="128" y1="62" x2="144" y2="68" stroke="#171717" strokeWidth="1.5" />
        </svg>
      )}
      {stream === 'pcb' && (
        <svg viewBox="0 0 180 96" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" className="w-full h-full max-w-full max-h-full block">
          <rect x="6" y="8" width="168" height="80" stroke="#171717" strokeWidth="1" opacity="0.18" />
          <path d="M40 20 C68 20, 74 76, 102 76 C128 76, 134 20, 152 20" stroke="#397D54" strokeWidth="2.5" />
          <path d="M40 76 C68 76, 74 20, 102 20 C128 20, 134 76, 152 76" stroke="#171717" strokeWidth="1.75" />
          <line x1="58" y1="30" x2="58" y2="66" stroke="#171717" strokeWidth="1.5" />
          <line x1="118" y1="30" x2="118" y2="66" stroke="#171717" strokeWidth="1.5" />
          <circle cx="102" cy="48" r="10" fill="#397D54" stroke="#171717" strokeWidth="1.75" />
          <path d="M102 43 V53 M97 48 H107" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      )}
      {stream === 'commerce' && (
        <svg viewBox="0 0 180 96" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" className="w-full h-full max-w-full max-h-full block">
          <rect x="6" y="8" width="168" height="80" stroke="#171717" strokeWidth="1" opacity="0.18" />
          <rect x="34" y="56" width="22" height="24" fill="#171717" opacity="0.16" stroke="#171717" strokeWidth="1.6" />
          <rect x="64" y="42" width="22" height="38" fill="#F4C430" stroke="#171717" strokeWidth="1.6" />
          <rect x="94" y="28" width="22" height="52" fill="#171717" stroke="#171717" strokeWidth="1.6" />
          <rect x="124" y="20" width="22" height="60" fill="#F4C430" stroke="#171717" strokeWidth="1.6" />
          <line x1="22" y1="80" x2="158" y2="80" stroke="#171717" strokeWidth="2" />
          <path d="M36 48 L75 34 L105 22 L135 14" stroke="#2448D8" strokeWidth="2" />
          <circle cx="135" cy="14" r="3.5" fill="#2448D8" />
        </svg>
      )}
      {stream === 'arts' && (
        <svg viewBox="0 0 180 96" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" className="w-full h-full max-w-full max-h-full block">
          <rect x="6" y="8" width="168" height="80" stroke="#171717" strokeWidth="1" opacity="0.18" />
          <path d="M90 14 L118 52 L102 80 H78 L62 52 Z" fill="#B9363E" stroke="#171717" strokeWidth="1.8" />
          <line x1="90" y1="14" x2="90" y2="54" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="90" cy="54" r="4.5" fill="#FFFFFF" stroke="#171717" strokeWidth="1.5" />
          <path d="M28 74 H60 M120 74 H152" stroke="#171717" strokeWidth="1.75" />
          <circle cx="40" cy="36" r="10" fill="none" stroke="#B9363E" strokeWidth="1.75" />
          <rect x="132" y="28" width="18" height="18" fill="#F4C430" stroke="#171717" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}

export function GuideCompassBadge({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="2" fill="#2448D8" stroke="#171717" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="9.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M16 7.5 L19.2 16 L16 24.5 L12.8 16 Z" fill="#F4C430" stroke="#171717" strokeWidth="1" />
      <circle cx="16" cy="16" r="2" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Small original pixel-art compass mascot — secondary brand detail only.
 */
export function PixelCompassMascot({ className = '' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="0" y="0" width="16" height="16" fill="#171717" />
      <rect x="1" y="1" width="14" height="14" fill="#2448D8" />
      <rect x="3" y="3" width="10" height="10" fill="#F5F3ED" />
      <rect x="4" y="4" width="8" height="8" fill="#171717" />
      <rect x="5" y="5" width="6" height="6" fill="#F5F3ED" />
      {/* Golden compass needle */}
      <rect x="7" y="4" width="2" height="3" fill="#F4C430" />
      <rect x="7" y="9" width="2" height="3" fill="#B9363E" />
      <rect x="4" y="7" width="3" height="2" fill="#2448D8" />
      <rect x="9" y="7" width="3" height="2" fill="#2448D8" />
      <rect x="7" y="7" width="2" height="2" fill="#171717" />
    </svg>
  );
}
