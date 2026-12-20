import DeviceArt from '../art/DeviceArt';

// Sample listings shown on the logged-out screen. Purely decorative.
const COLUMNS = [
  [
    { photo: 'laptop-1', category: 'LAPTOP' },
    { photo: 'charger-1', category: 'CHARGER' },
    { photo: 'phone-1', category: 'PHONE' },
    { photo: 'battery-1', category: 'BATTERY' },
  ],
  [
    { photo: 'earphones-1', category: 'EARPHONES' },
    { photo: 'tablet-1', category: 'TABLET' },
    { photo: 'phone-2', category: 'PHONE' },
    { photo: 'laptop-2', category: 'LAPTOP' },
  ],
  [
    { photo: 'tablet-2', category: 'TABLET' },
    { photo: 'accessory-1', category: 'ACCESSORY' },
    { photo: 'battery-2', category: 'BATTERY' },
    { photo: 'earphones-2', category: 'EARPHONES' },
  ],
];

// Middle column drifts down; outer columns stay aligned and drift up in sync.
const COLUMN_STYLES = [
  { animation: 'animate-drift-up', offset: 'mt-0', duration: '45s' },
  { animation: 'animate-drift-down', offset: '-mt-24', duration: '52s' },
  { animation: 'animate-drift-up', offset: 'mt-0', duration: '45s' },
];

function MosaicCard({ item }) {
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
