import { HandHeart, Tag } from 'lucide-react';
import DeviceArt from '../art/DeviceArt';

// Sample listings shown on the logged-out screen. Purely decorative.
const COLUMNS = [
  [
    { photo: 'laptop-1', category: 'LAPTOP', type: 'SELL', title: 'Old Dell laptop, works fine' },
    { photo: 'charger-1', category: 'CHARGER', type: 'REQUEST', title: 'Need a type-C charger' },
    { photo: 'phone-1', category: 'PHONE', type: 'SELL', title: 'Redmi Note, cracked screen' },
    { photo: 'battery-1', category: 'BATTERY', type: 'SELL', title: 'Power bank 10000 mAh' },
  ],
  [
    { photo: 'earphones-1', category: 'EARPHONES', type: 'SELL', title: 'Wired earphones, like new' },
    { photo: 'tablet-1', category: 'TABLET', type: 'REQUEST', title: 'Looking for a used tablet' },
    { photo: 'phone-2', category: 'PHONE', type: 'SELL', title: 'Spare phone for parts' },
    { photo: 'laptop-2', category: 'LAPTOP', type: 'REQUEST', title: 'Need a laptop for coding' },
  ],
  [
    { photo: 'tablet-2', category: 'TABLET', type: 'SELL', title: 'Samsung tab, 3 years old' },
    { photo: 'accessory-1', category: 'ACCESSORY', type: 'SELL', title: 'Keyboard and mouse combo' },
    { photo: 'battery-2', category: 'BATTERY', type: 'REQUEST', title: 'Laptop battery wanted' },
    { photo: 'earphones-2', category: 'EARPHONES', type: 'SELL', title: 'Bluetooth neckband' },
  ],
];

// Middle column drifts down, the outer ones drift up. Offsets stagger the rows.
const COLUMN_STYLES = [
  { animation: 'animate-drift-up', offset: 'mt-0', duration: '45s' },
  { animation: 'animate-drift-down', offset: '-mt-24', duration: '52s' },
  { animation: 'animate-drift-up', offset: 'mt-12', duration: '48s' },
];

function MosaicCard({ item }) {
  const isRequest = item.type === 'REQUEST';
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative aspect-[4/3]">
        <DeviceArt category={item.category} className="absolute inset-0" />
        {/* Real photo from client/public/ewaste; hidden if the file is missing. */}
        <img
          src={`/ewaste/${item.photo}.jpg`}
          alt=""
          loading="lazy"
          draggable="false"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="space-y-1 p-3">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
            isRequest ? 'bg-white/10 text-ink' : 'bg-accent-600/20 text-accent-300'
          }`}
        >
          {isRequest ? <HandHeart size={10} aria-hidden="true" /> : <Tag size={10} aria-hidden="true" />}
          {isRequest ? 'Request' : 'Sell'}
        </span>
        <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
      </div>
    </div>
  );
}

export default function AuthMosaic() {
  return (
    <aside aria-hidden="true" className="relative hidden overflow-hidden bg-canvas lg:block">
      <div className="absolute inset-0 grid grid-cols-3 gap-4 px-4">
        {COLUMNS.map((items, index) => {
          const style = COLUMN_STYLES[index];
          return (
            <div key={index} className={`overflow-hidden ${style.offset}`}>
              <div
                className={`flex flex-col gap-4 ${style.animation}`}
                style={{ animationDuration: style.duration }}
              >
                {/* Content repeated twice so the -50% loop is seamless. */}
                {[...items, ...items, ...items, ...items].map((item, i) => (
                  <MosaicCard key={i} item={item} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-canvas/70 to-transparent" />
    </aside>
  );
}
