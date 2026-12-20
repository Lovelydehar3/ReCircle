# ReCircle — Design System

Reference: our own **TechPlus** UI (dark theme, glassy cards, icon navbar, mobile bottom nav, dark modals, toasts). Use the TechPlus tokens directly (black canvas, #111 cards, Inter, purple/violet accent). Features are different, the look is the same.

> **Palette:** purple accent from TechPlus (`accent-*` tokens in `client/src/index.css`). Green only for FREE/success, red only for errors. No other hues; SELL and REQUEST tags are neutral or purple.

## 1. Tokens

Put these in `client/src/index.css` (Tailwind v4). `@theme static` keeps every token available to utilities.

```css
@import "tailwindcss";

@theme static {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;

  /* surfaces (TechPlus: black canvas, #111 raised cards) */
  --color-canvas: #000000;          /* page background */
  --color-surface: #111111;         /* cards */
  --color-surface-2: #1a1a1d;       /* raised / hover */
  --color-line: rgb(255 255 255 / 0.1);
  --color-ink: #ffffff;             /* primary text on dark */
  --color-ink-dim: #a1a1aa;         /* secondary text on dark */

  /* brand purple (TechPlus) */
  --color-accent-300: #d8b4fe;
  --color-accent-400: #a855f7;      /* text/icons on dark (TechPlus secondary) */
  --color-accent-500: #8b5cf6;      /* strong surface, borders, glow */
  --color-accent-600: #7c3aed;      /* buttons with white text (contrast 5.7:1) */
  --color-accent-700: #6d28d9;      /* hover */

  /* semantic (status only) */
  --color-sell: #34d399;            /* FREE price, positive status */
  --color-danger: #f87171;
  --color-success: #22c55e;

  /* dark form panel surfaces (auth card, modals) */
  --color-paper: #111111;
  --color-paper-ink: #ffffff;
  --color-field: #1c1c20;           /* input fill */
}

@layer base {
  body {
    background:
      radial-gradient(900px 420px at 50% -80px, rgb(139 92 246 / 0.20), transparent 70%),
      var(--color-canvas);
    color: var(--color-ink);
  }
}
```

Radius: cards `rounded-3xl` (large panels `rounded-[2rem]`), inputs and tiles `rounded-xl`, chips and primary buttons `rounded-full`.
Borders: `border border-line`. Shadows are subtle; depth comes from borders and the purple glow.
Font: Inter. Headings are **uppercase, bold, tight tracking**. Small labels are uppercase with wide tracking (`text-[11px] tracking-[0.2em]`).

## 2. Components (copy the TechPlus patterns)

**Section heading:** a 4px-wide rounded accent bar on the left, big uppercase title, then a small widest-tracking subtitle under it.
Example: `| LATEST POSTS` / `CAMPUS DEVICE EXCHANGE`.

**Filter chips:** horizontal scroll row, no wrap, with the `scrollbar-slim` utility so the scrollbar stays thin. Pill shape, uppercase, `text-xs`, wide tracking. Inactive: `bg-surface border-line text-ink-dim`. Active: `bg-accent-600 text-white`.

**Search input:** full-width on mobile, max ~560px on desktop. `rounded-full` or `rounded-2xl`, search icon on the left, `bg-surface border-line`, focus ring `ring-2 ring-accent-500`.

**Post card (feed):**
- `bg-surface border-line rounded-3xl`, hover `border-white/25`.
- Top row: avatar initials (`bg-accent-600/20 text-accent-300`), owner name, department · year, relative time on the right.
- Image area: `DeviceArt` illustration fallback at `aspect-[4/3]` (`sm:aspect-[16/10]`).
- Overlay tag on the image: SELL is a purple pill (`bg-accent-600 text-white`, tag icon); REQUEST is dark glass (`bg-black/60 text-white`, hand-heart icon). Neither uses amber.
- Title (bold), 2-line description, meta chips (`border-line`), contact-method icons tinted purple (`bg-accent-600/15 text-accent-400`).
- Price: big and bold. `FREE` in green (`text-sell`); `₹1,200` in white (`text-ink`); REQUEST shows "Budget ₹x" or "Open budget" in `text-accent-300`.
- Whole card is a link that opens the detail.

**Navbar (desktop, sticky, h-16):**
- Left: white rounded-lg logo square with the purple recycle icon (`bg-white text-accent-600`), wordmark `RECIRCLE`, a thin vertical divider, then **two small icon buttons** with a purple-tinted background (`bg-accent-600/15 text-accent-400`): *Free items* (gift) and *Requests* (hand-heart).
- Centre: icon-only nav buttons (Home, Create, Dashboard, Admin if admin). The **active** item shows its label next to the icon, `text-accent-400` icon and a 2px accent underline (`bg-accent-500`).
- Right: avatar initials (purple tint), name, a small uppercase role/status line, and a logout icon button.
- `bg-canvas/80 backdrop-blur border-b border-line`.

**Mobile (below 768px):**
- Top bar: logo and wordmark on the left, the two quick-filter icon buttons and logout on the right.
- **Floating bottom nav:** fixed, `bottom-4`, centred, `rounded-full`, `bg-surface/80 backdrop-blur border-line`, icons only with a tiny uppercase label under the active one in `accent-400`; active pill `bg-accent-600/15`. Add `pb-28` to page content so nothing hides behind it. Respect `env(safe-area-inset-bottom)`.
- Filter chips stay a horizontal scroll row. Cards are single column and full width.

**Buttons:**
- Primary: `bg-accent-600 hover:bg-accent-700 text-white rounded-full font-semibold`, full width in forms.
- Secondary: `bg-surface-2 text-ink border-line`.
- Icon button: 40px square, `rounded-xl`, `aria-label` required.
- Disabled and loading states are mandatory (spinner, prevent double submit).

**Auth screens (split layout):**
- Left (desktop only): three columns of sample listing cards (photo + SELL/REQUEST badge + title, no prices) drifting slowly — outer columns up (45s / 48s), middle column down (52s) — behind canvas fades at the top, bottom and right. Hidden below `lg`.
- Right: centred logo, then a **dark card** (`bg-paper border border-line rounded-[2rem] p-6 sm:p-8`): uppercase bold title, uppercase small labels, inputs with the dark fill (`bg-field rounded-xl`), a show/hide password icon, full-width purple pill button, purple text link (`text-accent-400`), and the account switch link in the footer below the card.
- On mobile the left side disappears and the card fills the width.

**Modal (post detail on desktop):**
- Dark blurred backdrop. Dark panel `bg-surface border-line rounded-[2rem]`, max-w-2xl.
- Header: bold title and a circular close button on the right. Body scrolls. Footer: **Close** (secondary) and the main action (primary contact button).
- Info shown as small tiles: `bg-surface-2 border-line rounded-xl p-3`, uppercase tiny label above a bold value (Category, Condition, Age, Price, Final price when done, Posted by).
- Done state: green-tinted deal card (`border-sell/30 bg-sell/10`, label `text-sell`) with final price, done time and tagged student name (never email).
- Owner of an `ACTIVE` post sees an **Owner actions** card with "Mark as done". It opens a small form: final price (prefilled with the listed price; hint "0 if you gave it for free") and an optional counterparty email ("Tag the student you dealt with"), inline validation, Cancel + purple submit with spinner/disabled while sending.
- On mobile the detail is a full page (`/post/:id`), not a modal.

**Toast:** bottom-right (bottom-centre above the nav on mobile). Dark card `bg-surface-2 border-line rounded-2xl`, a small round badge on the left (`OK` green or `!` red) and the message, auto-dismiss after 3s.

**Skeleton:** a large rounded block with a slow shimmer in `surface` to `surface-2`. Use it for the feed, my posts and dashboard while loading.

- `/dashboard` is a single column (`max-w-4xl`), **no sidebar**. From top to bottom:
  - **Profile header card** (`rounded-[2rem] border-line bg-surface`): rounded-square initials avatar with an accent ring (no green tick), uppercase name, email, chips for department, year and `SINCE <MON YYYY>`, and a desktop-only "New post" button.
  - **Stat tiles** (2 columns on phones, 3 from `md`): 6 dark tiles, small uppercase label above a big number in `accent-400`. Labels: Total posts, Done deals, Bought, Sold, Fulfilled requests, Earned from my sales (₹). Footnote explains earnings are self-reported from done SELL final prices and fulfilled requests are not part of earnings.
  - **Impact card:** "E-waste kept in use" with a purple `ESTIMATE` pill, estimated kg avoided and devices reused in two columns, footnote that it is a rough category-weight estimate and not a measured value. Zero-deal state adds a gentle line to mark a deal done.
  - **Tabs:** horizontal chip row (scrolls on small screens) for My posts, Bought, Sold, Fulfilled. Active chip is filled `accent-600`; others are `surface` with `border-line`. My posts uses the S4 list/cards; history tabs use compact DONE cards with final price, done time and student name (never email), with loading skeleton, empty state per tab, error retry and cursor pagination.
  - My posts cards: compact dark cards (`bg-surface border-line rounded-3xl`) with SELL/REQUEST pill, status badge (ACTIVE purple-tinted, DONE green-tinted), title, category (plus "Dealt with <name>" for tagged DONE posts), price or final price, and relative time. Loading skeleton, empty state with "Create your first post", error state with Retry, and cursor pagination via an IntersectionObserver sentinel.
  - Tabs are URL-driven (`/dashboard?tab=bought|sold|fulfilled`; unknown values fall back to My posts) so refresh and back/forward keep the tab.

**Empty states:** a large icon, one line of text, one button ("Create the first post").

## 3. Screen map (TechPlus → ReCircle)

| TechPlus | ReCircle |
|---|---|
| Latest News feed with category chips and search | Home feed with type/category chips and search |
| Flame (trending) quick button | Free items quick filter |
| People quick button | Requests quick filter |
| Hackathon detail modal (dark, tiles, Register Now) | Post detail modal (dark, tiles, Contact buttons) |
| Profile page with stat tiles | Dashboard with profile header, stat tiles, impact estimate and history tabs |
| Admin shield icon | Admin page (admin only) |
| Login split screen | Login and Register split screens with photo mosaic |

## 4. Responsive rules

- Mobile-first: write base classes for phones, then `md:` and `lg:`.
- Test widths: 360, 390, 768, 1280. No horizontal scroll at any of them.
- Container: `max-w-6xl mx-auto px-4 md:px-6`. Feed is 1 column on phones, 2 on `md`, and 3 on `xl` only if cards stay readable. Otherwise keep a single centred column of max-w-2xl like Reddit.
- Touch targets at least 44px. No hover-only interactions.
- Use `min-h-dvh` instead of `h-screen` on mobile.
- Images (later) use `aspect-[4/3]`, `object-cover` and lazy loading.

## 5. Motion

- Subtle only: 150–200ms transitions on hover and focus, skeleton shimmer, toast entrance and modal fade.
- The decorative auth mosaic columns keep drifting even when `prefers-reduced-motion: reduce` is on; every other animation and transition is shortened/stopped by the global reduced-motion rule.

## 6. Do not

- No blue or amber hues. No rainbow gradients. Brand is the TechPlus purple; green is only for FREE/success and red only for errors.
- No light-theme auth card or modal panels; keep them dark (`bg-surface` / `bg-paper`).
- No emojis in the UI chrome (icons from `lucide-react` only).
- No text smaller than 11px, and never grey text on grey surface below 4.5:1 contrast.
