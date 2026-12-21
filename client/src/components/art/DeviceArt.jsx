// Original, dependency-free device illustrations used until real photos arrive.
// Each category gets its own tint so the feed reads like a visual grid.

const TINTS = {
  PHONE: ['var(--color-accent-900)', 'var(--color-accent-400)'],
  LAPTOP: ['#1e3a8a', 'var(--color-alt-500)'],
  TABLET: ['var(--color-accent-800)', '#c084fc'],
  CHARGER: ['#064e3b', '#34d399'],
  EARPHONES: ['#831843', '#f472b6'],
  BATTERY: ['#78350f', '#fbbf24'],
  ACCESSORY: ['#134e4a', '#2dd4bf'],
  ASSIGNMENT: ['#3f3f46', '#a1a1aa'],
  BOOKS: ['var(--color-accent-900)', 'var(--color-accent-400)'],
  PYQ: ['#27272a', 'var(--color-accent-500)'],
  DRAFTER: ['#27272a', '#d4d4d8'],
  OTHER: ['#27272a', '#a1a1aa'],
};

const STROKE = { fill: 'none', stroke: '#fff', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Shape({ category }) {
  switch (category) {
    case 'PHONE':
      return (
        <g {...STROKE}>
          <rect x="68" y="34" width="64" height="132" rx="12" />
          <path d="M92 48h16" />
          <circle cx="100" cy="150" r="4" />
          <path d="M84 84l16 22 16-22" opacity=".7" />
        </g>
      );
    case 'LAPTOP':
      return (
        <g {...STROKE}>
          <rect x="46" y="52" width="108" height="72" rx="8" />
          <path d="M28 142h144l-10 -18H38z" />
          <path d="M84 88l-10 8 10 8M116 88l10 8-10 8" opacity=".7" />
        </g>
      );
    case 'TABLET':
      return (
        <g {...STROKE}>
          <rect x="44" y="44" width="112" height="112" rx="14" />
          <circle cx="100" cy="142" r="4" />
          <path d="M72 76h56M72 96h40M72 116h48" opacity=".7" />
        </g>
      );
    case 'CHARGER':
      return (
        <g {...STROKE}>
          <rect x="70" y="70" width="60" height="52" rx="10" />
          <path d="M84 70V48M116 70V48" />
          <path d="M100 122v22c0 10 8 16 18 16h22" />
          <path d="M104 84l-8 14h12l-8 14" opacity=".8" />
        </g>
      );
      case 'ASSIGNMENT':
    case 'BOOKS':
    case 'PYQ':
      return (
        <g {...STROKE}>
          <rect x="54" y="42" width="92" height="116" rx="8" />
          <path d="M68 42v116M82 68h44M82 88h44M82 108h32" opacity=".8" />
        </g>
      );
    case 'DRAFTER':
      return (
        <g {...STROKE}>
          <path d="M50 140l50-92 50 92H50z" />
          <path d="M100 48l-16 92M84 140h64" opacity=".8" />
        </g>
      );
    case 'EARPHONES':
      return (
        <g {...STROKE}>
          <path d="M56 112c0-30 18-52 44-52s44 22 44 52" />
          <rect x="44" y="108" width="24" height="44" rx="10" />
          <rect x="132" y="108" width="24" height="44" rx="10" />
        </g>
      );
    case 'BATTERY':
      return (
        <g {...STROKE}>
          <rect x="44" y="72" width="104" height="60" rx="10" />
          <path d="M156 92v20" />
          <path d="M64 92v20M82 92v20M100 92v20" opacity=".75" />
        </g>
      );
    case 'ACCESSORY':
      return (
        <g {...STROKE}>
          <path d="M56 70a20 20 0 1 1 20 20H56z" />
          <path d="M144 130a20 20 0 1 1-20-20h20z" />
          <path d="M80 90l40 20" opacity=".7" />
        </g>
      );
    default:
      return (
        <g {...STROKE}>
          <path d="M100 44l50 28v56l-50 28-50-28V72z" />
          <path d="M100 100l50-28M100 100l-50-28M100 100v56" opacity=".7" />
        </g>
      );
  }
}

export default function DeviceArt({ category = 'OTHER', className = '' }) {
  const [from, to] = TINTS[category] || TINTS.OTHER;
  const id = `art-${category}`;
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`${id}-bg`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="200">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
          <radialGradient id={`${id}-glow`} gradientUnits="userSpaceOnUse" cx="100" cy="80" r="130">
            <stop offset="0" stopColor="#fff" stopOpacity=".28" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-600" y="-600" width="1400" height="1400" fill={`url(#${id}-bg)`} />
        <rect x="-600" y="-600" width="1400" height="1400" fill={`url(#${id}-glow)`} />
        <circle cx="168" cy="30" r="46" fill="#fff" opacity=".06" />
        <circle cx="24" cy="176" r="60" fill="#000" opacity=".12" />
        <Shape category={category} />
      </svg>
    </div>
  );
}
