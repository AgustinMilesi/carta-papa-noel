import type { SealStyle } from '../types';

interface WaxSealProps {
  style: SealStyle;
  size?: number;
  className?: string;
}

const SEAL_PALETTES: Record<
  SealStyle,
  { outer: string; mid: string; inner: string; highlight: string; emblem: string }
> = {
  'gold-santa': {
    outer: '#8E6B24',
    mid: '#C9A452',
    inner: '#B28B3A',
    highlight: '#FFF6D8',
    emblem: '#FFFFFF',
  },
  'crimson-star': {
    outer: '#68120F',
    mid: '#E1251B',
    inner: '#9B231E',
    highlight: '#F5E1A4',
    emblem: '#FFFFFF',
  },
  'emerald-holly': {
    outer: '#004235',
    mid: '#006853',
    inner: '#005241',
    highlight: '#F5E1A4',
    emblem: '#48A888',
  },
  'royal-snowflake': {
    outer: '#1D6B53',
    mid: '#48A888',
    inner: '#2F886B',
    highlight: '#FFFFFF',
    emblem: '#F5E1A4',
  },
};

export function WaxSeal({ style, size = 84, className = '' }: WaxSealProps) {
  const p = SEAL_PALETTES[style] || SEAL_PALETTES['gold-santa'];
  const gradId = `wax-grad-${style}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-label="Sello de lacre navideño"
      style={{ filter: 'drop-shadow(0 8px 14px rgba(64, 12, 10, 0.36))' }}
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor={p.highlight} stopOpacity="0.95" />
          <stop offset="30%" stopColor={p.mid} />
          <stop offset="82%" stopColor={p.inner} />
          <stop offset="100%" stopColor={p.outer} />
        </radialGradient>
      </defs>

      <path
        d="M60 6 C72 5, 82 12, 91 16 C100 20, 108 30, 111 41 C115 52, 114 64, 110 75 C107 86, 100 96, 90 103 C80 110, 69 114, 57 113 C45 113, 34 109, 25 101 C16 93, 10 83, 8 71 C5 59, 7 47, 12 36 C16 25, 24 16, 35 12 C44 8, 51 7, 60 6 Z"
        fill={`url(#${gradId})`}
      />

      <circle
        cx="60"
        cy="60"
        r="41"
        fill="none"
        stroke={p.highlight}
        strokeOpacity="0.62"
        strokeWidth="2.4"
      />
      <circle
        cx="60"
        cy="60"
        r="36"
        fill={p.inner}
        fillOpacity="0.68"
        stroke={p.outer}
        strokeWidth="2"
      />

      {/* Gold Santa: Iconic 8-ray star + PN */}
      {style === 'gold-santa' && (
        <g>
          <path
            d="M60 28 L63 54 L88 60 L63 66 L60 92 L57 66 L32 60 L57 54 Z"
            fill={p.highlight}
            opacity="0.28"
          />
          <text
            x="60"
            y="67"
            textAnchor="middle"
            fontFamily="Cinzel Decorative, Georgia, serif"
            fontWeight="700"
            fontSize="24"
            fill={p.emblem}
          >
            PN
          </text>
          <text
            x="60"
            y="84"
            textAnchor="middle"
            fontFamily="Montserrat, sans-serif"
            fontWeight="700"
            fontSize="7.5"
            letterSpacing="1.5"
            fill={p.highlight}
          >
            NAVIDAD
          </text>
        </g>
      )}

      {/* Crimson Star: Sharp Navidad Esperanza 8-ray starburst */}
      {style === 'crimson-star' && (
        <g>
          <path
            d="M42 42 L60 54 L78 42 L66 60 L78 78 L60 66 L42 78 L54 60 Z"
            fill="#F5E1A4"
          />
          <path
            d="M60 28 L63.5 56.5 L92 60 L63.5 63.5 L60 92 L56.5 63.5 L28 60 L56.5 56.5 Z"
            fill="#FFFFFF"
          />
        </g>
      )}

      {/* Emerald Holly: Geometric Holly + Scarlet Berries */}
      {style === 'emerald-holly' && (
        <g>
          <path
            d="M60 60 C46 54, 38 42, 42 35 C50 38, 57 47, 60 60 Z M60 60 C74 54, 82 42, 78 35 C70 38, 63 47, 60 60 Z M60 60 C46 66, 38 78, 43 84 C52 80, 58 72, 60 60 Z M60 60 C74 66, 82 78, 77 84 C68 80, 62 72, 60 60 Z"
            fill={p.emblem}
          />
          <circle cx="60" cy="55" r="5" fill="#E1251B" />
          <circle cx="54.5" cy="64" r="4.8" fill="#E1251B" />
          <circle cx="65.5" cy="64" r="4.8" fill="#E1251B" />
        </g>
      )}

      {/* Mint Teal Geometric Star */}
      {style === 'royal-snowflake' && (
        <g>
          <polygon points="60,30 67,51 88,60 67,69 60,90 53,69 32,60 53,51" fill="#F5E1A4" />
          <polygon points="41,41 60,48 79,41 72,60 79,79 60,72 41,79 48,60" fill="#006853" />
          <path d="M60 47 Q62 58 73 60 Q62 62 60 73 Q58 62 47 60 Q58 58 60 47 Z" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}
