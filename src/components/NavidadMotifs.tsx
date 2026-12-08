import type { CSSProperties } from 'react';

/**
 * Geometric SVG motif kit inspired by the "Navidad Esperanza" visual identity:
 * Pantone 7627 C (#9B231E), 485 C (#E1251B), 7407 C (#C9A452),
 * 7401 C (#F5E1A4), 336 C (#006853), 7723 C (#48A888) + brilliant white sparkles.
 */

export function StarburstEight({
  size = 42,
  color = '#FFFFFF',
  accent = '#F5E1A4',
  className = '',
  style,
}: {
  size?: number;
  color?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Diagonal rays */}
      <path
        d="M32 32 L14 14 L29 29 Z M32 32 L50 14 L35 29 Z M32 32 L50 50 L35 35 Z M32 32 L14 50 L29 35 Z"
        fill={accent}
        opacity="0.95"
      />
      <path
        d="M15 15 L32 28 L49 15 L36 32 L49 49 L32 36 L15 49 L28 32 Z"
        fill={accent}
        opacity="0.9"
      />
      {/* Main cardinal spikes */}
      <path
        d="M32 3 L35.2 28.8 L61 32 L35.2 35.2 L32 61 L28.8 35.2 L3 32 L28.8 28.8 Z"
        fill={color}
      />
    </svg>
  );
}

export function DiamondSparkle({
  size = 24,
  color = '#FFFFFF',
  className = '',
  style,
}: {
  size?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M20 1 Q22 18 39 20 Q22 22 20 39 Q18 22 1 20 Q18 18 20 1 Z"
        fill={color}
      />
    </svg>
  );
}

export function LayeredGoldStar({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Cream 4-point base */}
      <polygon points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" fill="#F5E1A4" />
      {/* Gold rotated square star */}
      <polygon points="13,13 32,19 51,13 45,32 51,51 32,45 13,51 19,32" fill="#C9A452" />
      {/* Crisp white inner diamond sparkle */}
      <path d="M32 21 Q34 30 43 32 Q34 34 32 43 Q30 34 21 32 Q30 30 32 21 Z" fill="#FFFFFF" />
    </svg>
  );
}

/** Hanging geometric Navidad Esperanza ornament banner across the top */
export function HangingOrnamentsGarland() {
  return (
    <div className="esperanza-garland" aria-hidden="true">
      <svg className="garland-svg" viewBox="0 0 1100 104" preserveAspectRatio="xMidYMin meet">
        <defs>
          <linearGradient id="goldSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5E1A4" />
            <stop offset="50%" stopColor="#C9A452" />
            <stop offset="100%" stopColor="#FFF5D6" />
          </linearGradient>
          <filter id="sparkGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Delicate gold hanging wire */}
        <path
          d="M0 8 Q138 26 275 10 T550 10 T825 10 T1100 8"
          fill="none"
          stroke="rgba(245, 225, 164, 0.65)"
          strokeWidth="1.6"
        />

        {/* Ornament 1: Mint & Emerald Striped Sphere */}
        <g transform="translate(72, 10)">
          <g className="ornament-sway-1">
            <line x1="0" y1="0" x2="0" y2="24" stroke="#F5E1A4" strokeWidth="1.4" />
            <rect x="-6" y="22" width="12" height="6" rx="2" fill="#C9A452" />
            <clipPath id="clipOrb1">
              <circle cx="0" cy="48" r="20" />
            </clipPath>
            <g clipPath="url(#clipOrb1)">
              <circle cx="0" cy="48" r="20" fill="#48A888" />
              <rect x="-22" y="34" width="44" height="6" fill="#006853" />
              <rect x="-22" y="45" width="44" height="7" fill="#F5E1A4" />
              <rect x="-22" y="57" width="44" height="6" fill="#006853" />
            </g>
            <circle cx="0" cy="48" r="20" fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="1" />
          </g>
        </g>

        {/* Twinkling 8-ray star left */}
        <g transform="translate(154, 28)" filter="url(#sparkGlow)">
          <g className="star-pulse-1">
            <path d="M0 -13 L1.8 -1.8 L13 0 L1.8 1.8 L0 13 L-1.8 1.8 L-13 0 L-1.8 -1.8 Z" fill="#FFFFFF" />
            <path d="M-7 -7 L0 -2 L7 -7 L2 0 L7 7 L0 2 L-7 7 L-2 0 Z" fill="#F5E1A4" />
          </g>
        </g>

        {/* Ornament 2: Golden Onion Finial with Crimson Diamond Windows */}
        <g transform="translate(232, 12)">
          <g className="ornament-sway-2">
            <line x1="0" y1="0" x2="0" y2="18" stroke="#F5E1A4" strokeWidth="1.4" />
            <path
              d="M0 18 C6 29, 22 35, 22 46 C22 57, 6 63, 0 74 C-6 63, -22 57, -22 46 C-22 35, -6 29, 0 18 Z"
              fill="url(#goldSheen)"
            />
            <rect x="-20" y="41" width="40" height="9" fill="#FFF7DF" opacity="0.94" />
            <circle cx="-11" cy="45.5" r="3" fill="#9B231E" />
            <circle cx="0" cy="45.5" r="3" fill="#E1251B" />
            <circle cx="11" cy="45.5" r="3" fill="#9B231E" />
            <circle cx="0" cy="80" r="2.8" fill="#E1251B" />
          </g>
        </g>

        {/* Ornament 3: Diagonal Striped Teardrop Finial */}
        <g transform="translate(362, 10)">
          <g className="ornament-sway-3">
            <line x1="0" y1="0" x2="0" y2="18" stroke="#F5E1A4" strokeWidth="1.3" />
            <clipPath id="clipDrop1">
              <path d="M0 18 C12 33, 15 46, 13 59 C10 68, 4 75, 0 80 C-4 75, -10 68, -13 59 C-15 46, -12 33, 0 18 Z" />
            </clipPath>
            <g clipPath="url(#clipDrop1)">
              <rect x="-18" y="16" width="36" height="66" fill="#006853" />
              <g stroke="#F5E1A4" strokeWidth="4.5">
                <line x1="-20" y1="26" x2="20" y2="8" />
                <line x1="-20" y1="40" x2="20" y2="22" />
                <line x1="-20" y1="54" x2="20" y2="36" />
                <line x1="-20" y1="68" x2="20" y2="50" />
                <line x1="-20" y1="82" x2="20" y2="64" />
              </g>
              <g stroke="#48A888" strokeWidth="2.8">
                <line x1="-20" y1="33" x2="20" y2="15" />
                <line x1="-20" y1="47" x2="20" y2="29" />
                <line x1="-20" y1="61" x2="20" y2="43" />
                <line x1="-20" y1="75" x2="20" y2="57" />
              </g>
            </g>
          </g>
        </g>

        {/* Center Twinkling Starburst */}
        <g transform="translate(550, 22)" filter="url(#sparkGlow)">
          <g className="star-pulse-2">
            <path d="M0 -15 L2 -2 L15 0 L2 2 L0 15 L-2 2 L-15 0 L-2 -2 Z" fill="#FFFFFF" />
            <circle cx="0" cy="0" r="2.5" fill="#F5E1A4" />
          </g>
        </g>

        {/* Ornament 4: Scarlet Radial Wheel Ornament */}
        <g transform="translate(738, 10)">
          <g className="ornament-sway-2">
            <line x1="0" y1="0" x2="0" y2="18" stroke="#F5E1A4" strokeWidth="1.4" />
            <polygon points="0,16 5.5,27 -5.5,27" fill="#C9A452" />
            <circle cx="0" cy="48" r="19" fill="#E1251B" stroke="#F5E1A4" strokeWidth="1.3" />
            <g stroke="#FFFFFF" strokeWidth="1.5">
              <line x1="0" y1="34" x2="0" y2="62" />
              <line x1="-14" y1="48" x2="14" y2="48" />
              <line x1="-9.5" y1="38.5" x2="9.5" y2="57.5" />
              <line x1="9.5" y1="38.5" x2="-9.5" y2="57.5" />
            </g>
            <circle cx="0" cy="48" r="2.8" fill="#F5E1A4" />
            <polygon points="0,78 5.5,68 -5.5,68" fill="#C9A452" />
          </g>
        </g>

        {/* Ornament 5: Emerald Chevron Bauble */}
        <g transform="translate(868, 12)">
          <g className="ornament-sway-1">
            <line x1="0" y1="0" x2="0" y2="22" stroke="#F5E1A4" strokeWidth="1.4" />
            <rect x="-6" y="20" width="12" height="6" rx="2" fill="#C9A452" />
            <clipPath id="clipOrb2">
              <circle cx="0" cy="46" r="20" />
            </clipPath>
            <g clipPath="url(#clipOrb2)">
              <circle cx="0" cy="46" r="20" fill="#006853" />
              <rect x="-22" y="37" width="44" height="18" fill="#48A888" />
              <polygon points="-20,55 -10,37 0,55" fill="#C9A452" />
              <polygon points="0,55 10,37 20,55" fill="#F5E1A4" />
            </g>
          </g>
        </g>

        {/* Twinkling 8-ray star right */}
        <g transform="translate(948, 28)" filter="url(#sparkGlow)">
          <g className="star-pulse-1">
            <path d="M0 -13 L1.8 -1.8 L13 0 L1.8 1.8 L0 13 L-1.8 1.8 L-13 0 L-1.8 -1.8 Z" fill="#FFFFFF" />
            <path d="M-7 -7 L0 -2 L7 -7 L2 0 L7 7 L0 2 L-7 7 L-2 0 Z" fill="#F5E1A4" />
          </g>
        </g>

        {/* Ornament 6: Layered Gold Christmas Tree */}
        <g transform="translate(1028, 10)">
          <g className="ornament-sway-3">
            <line x1="0" y1="0" x2="0" y2="20" stroke="#F5E1A4" strokeWidth="1.4" />
            <path d="M0 20 L12 38 Q0 43 -12 38 Z" fill="#C9A452" />
            <path d="M0 34 L16 54 Q0 60 -16 54 Z" fill="#F5E1A4" />
            <path d="M0 50 L20 71 Q0 78 -20 71 Z" fill="#C9A452" />
            <path d="M0 12 L2 18 L8 20 L2 22 L0 28 L-2 22 L-8 20 L-2 18 Z" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Iconic geometric tile quilt ribbon straight out of Slides 6-8 of Navidad Esperanza!
 * Used as a vibrant, joyful brand frame on Auth, Header, Letter, and Envelope.
 */
export function EsperanzaMosaicRibbon({ height = 38 }: { height?: number }) {
  return (
    <div
      style={{
        width: '100%',
        height,
        overflow: 'hidden',
        clipPath:
          'polygon(0.5% 4%, 25% 0%, 54% 3%, 82% 0%, 99.6% 5%, 100% 54%, 99.4% 96%, 71% 100%, 38% 96%, 0.4% 99%, 0% 48%)',
        filter: 'drop-shadow(0 4px 10px rgba(64, 8, 6, 0.32))',
      }}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 600 50"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Tile 1: Mint dots */}
        <rect x="0" y="0" width="50" height="50" fill="#48A888" />
        <circle cx="14" cy="14" r="4" fill="#006853" />
        <circle cx="36" cy="14" r="4" fill="#006853" />
        <circle cx="14" cy="36" r="4" fill="#006853" />
        <circle cx="36" cy="36" r="4" fill="#006853" />

        {/* Tile 2: Gold/Red X with cream dots */}
        <rect x="50" y="0" width="50" height="50" fill="#E1251B" />
        <polygon points="50,0 100,0 75,25" fill="#C9A452" />
        <polygon points="50,50 100,50 75,25" fill="#C9A452" />
        <polygon points="100,0 100,50 75,25" fill="#9B231E" />
        <circle cx="75" cy="11" r="2.8" fill="#FFFFFF" />
        <circle cx="75" cy="39" r="2.8" fill="#FFFFFF" />
        <circle cx="61" cy="25" r="2.8" fill="#FFFFFF" />
        <circle cx="89" cy="25" r="2.8" fill="#FFFFFF" />

        {/* Tile 3: Emerald + Gold quatrefoil */}
        <rect x="100" y="0" width="50" height="50" fill="#006853" />
        <path d="M125 4 A21 21 0 0 1 146 25 A21 21 0 0 0 125 4 Z" fill="#F5E1A4" />
        <path d="M104 25 Q125 25 125 4 Q146 4 146 25 Q125 25 125 46 Q104 46 104 25 Z" fill="#C9A452" opacity="0.92" />
        <path d="M125 11 Q128 22 139 25 Q128 28 125 39 Q122 28 111 25 Q122 22 125 11 Z" fill="#006853" />

        {/* Tile 4: Harlequin gold diamonds */}
        <rect x="150" y="0" width="50" height="50" fill="#FFFFFF" />
        <polygon points="150,0 162,25 150,50" fill="#C9A452" />
        <polygon points="175,0 187,25 175,50 163,25" fill="#C9A452" />
        <polygon points="200,0 200,50 188,25" fill="#C9A452" />

        {/* Tile 5: Scarlet starburst */}
        <rect x="200" y="0" width="50" height="50" fill="#E1251B" />
        <polygon points="200,50 250,50 250,0" fill="#9B231E" opacity="0.45" />
        <path d="M225 4 Q229 21 246 25 Q229 29 225 46 Q221 29 204 25 Q221 21 225 4 Z" fill="#FFFFFF" />
        <path d="M225 15 Q227 23 235 25 Q227 27 225 35 Q223 27 215 25 Q223 23 225 15 Z" fill="#C9A452" />

        {/* Tile 6: Emerald zigzag */}
        <rect x="250" y="0" width="50" height="50" fill="#006853" />
        <polyline points="250,14 262,6 275,14 287,6 300,14" fill="none" stroke="#F5E1A4" strokeWidth="3.2" />
        <polyline points="250,27 262,19 275,27 287,19 300,27" fill="none" stroke="#E1251B" strokeWidth="3.2" />
        <polyline points="250,40 262,32 275,40 287,32 300,40" fill="none" stroke="#48A888" strokeWidth="3.2" />

        {/* Tile 7: Cream Poinsettia flower */}
        <rect x="300" y="0" width="50" height="50" fill="#F5E1A4" />
        <path d="M325 7 Q331 18 325 25 Q319 18 325 7 Z M325 43 Q331 32 325 25 Q319 32 325 43 Z M307 25 Q318 19 325 25 Q318 31 307 25 Z M343 25 Q332 19 325 25 Q332 31 343 25 Z" fill="#E1251B" />
        <path d="M312 12 Q322 16 325 25 Q316 22 312 12 Z M338 12 Q328 16 325 25 Q334 22 338 12 Z M312 38 Q322 34 325 25 Q316 28 312 38 Z M338 38 Q328 34 325 25 Q334 28 338 38 Z" fill="#9B231E" />
        <circle cx="325" cy="23" r="2.2" fill="#F5E1A4" />
        <circle cx="323" cy="26.5" r="2.2" fill="#F5E1A4" />
        <circle cx="327" cy="26.5" r="2.2" fill="#F5E1A4" />

        {/* Tile 8: Diagonal mint & cream stripes */}
        <rect x="350" y="0" width="50" height="50" fill="#F5E1A4" />
        <g stroke="#48A888" strokeWidth="7">
          <line x1="345" y1="15" x2="365" y2="-5" />
          <line x1="345" y1="35" x2="385" y2="-5" />
          <line x1="345" y1="55" x2="405" y2="-5" />
          <line x1="365" y1="55" x2="405" y2="15" />
          <line x1="385" y1="55" x2="405" y2="35" />
        </g>

        {/* Tile 9: Deep red layered gold star */}
        <rect x="400" y="0" width="50" height="50" fill="#9B231E" />
        <polygon points="425,5 431,19 445,25 431,31 425,45 419,31 405,25 419,19" fill="#F5E1A4" />
        <polygon points="411,11 425,16 439,11 434,25 439,39 425,34 411,39 416,25" fill="#C9A452" />
        <path d="M425 17 Q426.5 23.5 433 25 Q426.5 26.5 425 33 Q423.5 26.5 417 25 Q423.5 23.5 425 17 Z" fill="#FFFFFF" />

        {/* Tile 10: Emerald leaves */}
        <rect x="450" y="0" width="50" height="50" fill="#006853" />
        <path d="M453 4 Q474 4 475 24 Q454 24 453 4 Z" fill="#F5E1A4" />
        <path d="M497 4 Q476 4 475 24 Q496 24 497 4 Z" fill="#48A888" />
        <path d="M453 26 Q474 26 475 46 Q454 46 453 26 Z" fill="#48A888" />
        <path d="M497 26 Q476 26 475 46 Q496 46 497 26 Z" fill="#F5E1A4" />

        {/* Tile 11: Gold dots */}
        <rect x="500" y="0" width="50" height="50" fill="#C9A452" />
        <circle cx="513" cy="13" r="3.6" fill="#FFFFFF" />
        <circle cx="525" cy="13" r="3.6" fill="#FFFFFF" />
        <circle cx="537" cy="13" r="3.6" fill="#FFFFFF" />
        <circle cx="513" cy="25" r="3.6" fill="#FFFFFF" />
        <circle cx="525" cy="25" r="3.6" fill="#FFFFFF" />
        <circle cx="537" cy="25" r="3.6" fill="#FFFFFF" />
        <circle cx="513" cy="37" r="3.6" fill="#FFFFFF" />
        <circle cx="525" cy="37" r="3.6" fill="#FFFFFF" />
        <circle cx="537" cy="37" r="3.6" fill="#FFFFFF" />

        {/* Tile 12: Red + Cream diamond checkerboard */}
        <rect x="550" y="0" width="50" height="50" fill="#E1251B" />
        <polygon points="562,0 575,12 562,25 550,12" fill="#F5E1A4" />
        <polygon points="587,0 600,12 587,25 575,12" fill="#48A888" />
        <polygon points="562,25 575,37 562,50 550,37" fill="#48A888" />
        <polygon points="587,25 600,37 587,50 575,37" fill="#F5E1A4" />
      </svg>
    </div>
  );
}
