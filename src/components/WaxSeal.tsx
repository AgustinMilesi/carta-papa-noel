import type { SealStyle } from '../types';

interface WaxSealProps {
  style: SealStyle;
  size?: number;
  className?: string;
}

const SEAL_PALETTES: Record<
  SealStyle,
  { outer: string; mid: string; inner: string; highlight: string; emblem: string; label: string }
> = {
  'gold-santa': {
    outer: '#8d5b0d',
    mid: '#d79a26',
    inner: '#b47816',
    highlight: '#fff2be',
    emblem: '#fff8de',
    label: 'PN',
  },
  'crimson-star': {
    outer: '#5d0917',
    mid: '#b1132c',
    inner: '#880c20',
    highlight: '#ff9eb0',
    emblem: '#ffe8a8',
    label: '★',
  },
  'emerald-holly': {
    outer: '#093827',
    mid: '#147251',
    inner: '#0c5239',
    highlight: '#98f5ce',
    emblem: '#ffe6a3',
    label: '❄',
  },
  'royal-snowflake': {
    outer: '#11244d',
    mid: '#234c9b',
    inner: '#183775',
    highlight: '#b8d7ff',
    emblem: '#fff3c9',
    label: '✦',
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
      style={{ filter: 'drop-shadow(0 8px 14px rgba(42, 10, 8, 0.38))' }}
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor={p.highlight} stopOpacity="0.95" />
          <stop offset="28%" stopColor={p.mid} />
          <stop offset="82%" stopColor={p.inner} />
          <stop offset="100%" stopColor={p.outer} />
        </radialGradient>
      </defs>

      {/* Organic scalloped wax blob */}
      <path
        d="M60 6 C72 5, 82 12, 91 16 C100 20, 108 30, 111 41 C115 52, 114 64, 110 75 C107 86, 100 96, 90 103 C80 110, 69 114, 57 113 C45 113, 34 109, 25 101 C16 93, 10 83, 8 71 C5 59, 7 47, 12 36 C16 25, 24 16, 35 12 C44 8, 51 7, 60 6 Z"
        fill={`url(#${gradId})`}
      />

      {/* Raised inner rim */}
      <circle
        cx="60"
        cy="60"
        r="41"
        fill="none"
        stroke={p.highlight}
        strokeOpacity="0.52"
        strokeWidth="2.4"
      />
      <circle
        cx="60"
        cy="60"
        r="36"
        fill={p.inner}
        fillOpacity="0.65"
        stroke={p.outer}
        strokeWidth="2"
      />

      {/* Center Emblem */}
      {style === 'gold-santa' && (
        <g fill={p.emblem}>
          <path d="M60 32 L65 48 L82 49 L68 59 L73 76 L60 66 L47 76 L52 59 L38 49 L55 48 Z" opacity="0.22" />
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
            fontFamily="Georgia, serif"
            fontSize="8.5"
            letterSpacing="1.6"
            fill={p.highlight}
          >
            POLO NORTE
          </text>
        </g>
      )}

      {style === 'crimson-star' && (
        <path
          d="M60 31 L67 50 L87 51 L71 63 L77 83 L60 71 L43 83 L49 63 L33 51 L53 50 Z"
          fill={p.emblem}
          stroke={p.outer}
          strokeWidth="1.2"
        />
      )}

      {style === 'emerald-holly' && (
        <g>
          <path
            d="M60 60 C46 54, 38 42, 42 35 C50 38, 57 47, 60 60 Z M60 60 C74 54, 82 42, 78 35 C70 38, 63 47, 60 60 Z M60 60 C46 66, 38 78, 43 84 C52 80, 58 72, 60 60 Z M60 60 C74 66, 82 78, 77 84 C68 80, 62 72, 60 60 Z"
            fill={p.emblem}
            opacity="0.92"
          />
          <circle cx="60" cy="56" r="5" fill="#e63950" />
          <circle cx="55" cy="64" r="4.8" fill="#d62839" />
          <circle cx="65" cy="64" r="4.8" fill="#d62839" />
        </g>
      )}

      {style === 'royal-snowflake' && (
        <g stroke={p.emblem} strokeWidth="3.2" strokeLinecap="round">
          <line x1="60" y1="34" x2="60" y2="86" />
          <line x1="37" y1="47" x2="83" y2="73" />
          <line x1="83" y1="47" x2="37" y2="73" />
          <circle cx="60" cy="60" r="6" fill={p.emblem} />
        </g>
      )}
    </svg>
  );
}
