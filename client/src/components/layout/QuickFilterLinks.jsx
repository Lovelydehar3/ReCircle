import { Link } from 'react-router-dom';
import { Gift, HandHeart } from 'lucide-react';

const BASE =
  'inline-flex shrink-0 items-center justify-center rounded-xl bg-accent-600/15 text-accent-400 transition-colors duration-150 hover:bg-accent-600/25 hover:text-accent-300';

const SIZES = {
  desktop: 'h-10 w-10',
  mobile: 'h-11 w-11',
};

export default function QuickFilterLinks({ size = 'desktop' }) {
  const sizeClass = SIZES[size] || SIZES.desktop;

  return (
    <>
      <Link
        to="/home?free=true"
        aria-label="Show free items"
        title="Free items"
        className={`${BASE} ${sizeClass}`}
      >
        <Gift size={18} aria-hidden="true" />
      </Link>
      <Link
        to="/home?type=REQUEST"
        aria-label="Show requests"
        title="Requests"
        className={`${BASE} ${sizeClass}`}
      >
        <HandHeart size={18} aria-hidden="true" />
      </Link>
    </>
  );
}
