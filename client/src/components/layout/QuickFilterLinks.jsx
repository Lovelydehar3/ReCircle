import { Link } from 'react-router-dom';
import { Gift, HandHeart } from 'lucide-react';

const BASE =
  'inline-flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 transition-all duration-200 hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/15 hover:text-[#c4b5fd] hover:shadow-[0_0_20px_rgba(124,58,237,0.25)]';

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
