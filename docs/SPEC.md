# ReCircle — Product & Technical Spec (MVP)

This is the single source of truth. If code and this file disagree, ask before changing either.

## 1. One-line idea

A free campus feed where students post **SELL** (price may be 0) or **REQUEST** for electronics, contact each other directly, and mark the post **Done**. Each student gets a dashboard with history, earnings and an estimated environment impact.

## 2. Objectives

1. Reduce e-waste by keeping working devices in use on campus.
2. Make reuse effortless (one feed, two post types, one-tap contact).
3. Make devices affordable for students (free or low price, no fees).
4. Show impact per student (bought, sold, earned, e-waste avoided).
5. Keep it trusted (reports, admin moderation, and an optional email-domain gate that can be switched on later).

## 3. Scope

**In (MVP):** auth, create post (SELL/REQUEST), infinite feed, filters and search, post detail with contact, Done flow with optional counterparty tag, history, dashboard with earnings and impact estimate, report and admin moderation, seed script, responsive UI, deploy.

**After MVP:** image upload (Cloudinary), email verification, notifications.

**Out (do not build):** payments, delivery or pickup, chat, EcoPoints, events, recyclers or collectors, Redis, queues, WebSockets, ML, maps, multi-college support, TypeScript.

## 4. Roles

| Role | Can do |
|------|--------|
| STUDENT | Everything in the app except admin routes |
| ADMIN | Remove any post, ban or unban users, view reports and campus stats |

## 5. Data rules

### User
| Field | Rule |
|---|---|
| name | string 2–60, required |
| email | lowercase, unique, valid. If `ALLOWED_EMAIL_DOMAINS` is set, the domain must be in it. **Unset or empty = any email is allowed** (current proof-of-concept mode, personal emails) |
| passwordHash | bcrypt (cost 10), never returned by the API |
| department | string 2–60, required |
| year | integer 1–4, required |
| hostel | string ≤ 40, optional |
| rollNo | string ≤ 20, optional |
| role | `STUDENT` (default) or `ADMIN` |
| isBanned | boolean, default false (banned users cannot log in or post) |

Password rule: min 8 chars.

### Post
| Field | Rule |
|---|---|
| type | `SELL` or `REQUEST`, required |
| title | 3–80, required (device name, e.g. "Redmi Note 10") |
| category | `PHONE`, `LAPTOP`, `TABLET`, `CHARGER`, `EARPHONES`, `BATTERY`, `ACCESSORY`, `OTHER` |
| brand | ≤ 40, optional |
| model | ≤ 60, optional |
| ageYears | number 0–20. **Required for SELL**, optional for REQUEST (max age wanted) |
| condition | `LIKE_NEW`, `GOOD`, `FAIR`, `SCRAP`. **Required for SELL**, optional for REQUEST |
| description | 10–1000, required |
| price | number ≥ 0 and ≤ 200000. **SELL:** 0 means free. **REQUEST:** the budget, 0 means open budget |
| contact.instagram | handle `^[A-Za-z0-9._]{1,30}$` (strip a leading `@`) |
| contact.email | valid email |
| contact.phone | Indian mobile `^[6-9]\d{9}$` |
| contact rule | **at least one** of the three is required, otherwise 400 |
| images | array, empty in MVP (schema ready for `{ url, publicId }`, max 3) |
| status | `ACTIVE` (default), `DONE`, `REMOVED` |
| doneAt, finalPrice, counterparty | set only when marked Done |

Limits: a user can create at most 20 posts per day and have at most 30 ACTIVE posts.

### Report
`{ post, reporter, reason (3–200), createdAt }`, unique on `(post, reporter)`.

## 6. Key behaviours

### Feed
- `GET /posts` returns only `ACTIVE` posts, newest first.
- **Cursor pagination**: sort by `createdAt` desc then `_id` desc. The cursor is base64 of `createdAtISO_id`. Next page query: `createdAt < c` OR (`createdAt == c` AND `_id < id`). Default limit 12, max 30. Response: `{ items, nextCursor }` (`nextCursor` is null at the end).
- Filters: `type`, `category`, `free=true` (price 0), `q` (case-insensitive match on title, brand, model; **escape regex characters**).
- The **list does not include contact details**. It includes `contactMethods: ["instagram","phone"]` so the card can show icons.
- Each item includes `owner: { _id, name, department, year }` only.

### Post detail
- `GET /posts/:id` (authenticated) includes the full `contact`.
- Returns 404 for `REMOVED` posts unless the requester is admin. `DONE` posts are visible to the owner, the counterparty and admin.
- A `DONE` post includes `doneAt`, `finalPrice` and `counterparty: { _id, name }` (name only, never email).

### Done flow
`POST /posts/:id/done` body `{ finalPrice?: number >= 0, counterpartyEmail?: string }`
- Only the owner can do it, and only while `ACTIVE`. Missing or `REMOVED` posts return 404; a non-owner gets 403.
- Must be **atomic**: `findOneAndUpdate({ _id, owner, status: "ACTIVE" }, {...})`. If no document is returned, respond 409. This prevents double submit (including concurrent requests).
- `finalPrice` defaults to the post price; `0` is allowed.
- `counterpartyEmail` (trimmed, lowercased) must belong to an existing, non-banned user and **not the owner** (case-insensitive). It is stored as the `counterparty` user id. Responses only show `{ _id, name }` — never the email.
- Sets `status = DONE`, `doneAt`, `finalPrice`, and `counterparty` when one was tagged.
- Returns the updated post detail. The post disappears from the feed and appears in history.

### My posts
`GET /posts/mine?cursor=`
- Returns the requester's `ACTIVE` and `DONE` posts (never `REMOVED`), newest first, cursor pagination as above.
- Each item is a card summary with `contactMethods` only (no `contact` values). `DONE` items also include `doneAt`, `finalPrice` and `counterparty: { _id, name }` when tagged.

### Roles in a deal
| Post type | Owner | Counterparty |
|---|---|---|
| SELL | seller (earns) | buyer |
| REQUEST | requester (receives) | fulfiller (gives) |

- One DONE post = one deal. For each user, their deal role comes from whether they are the owner or the tagged counterparty (an untagged deal only has the owner's record).
- Earnings = sum of `finalPrice` (falling back to `price` when `finalPrice` is missing) over the user's **own DONE SELL posts only**. A REQUEST where the user is the counterparty is **not** counted in earnings.
- Earnings are **self-reported** by the owner (no payment system). Say this in the UI footnote.
- `fulfilled` is a subset of `sold`: DONE REQUESTs where I am the counterparty. Those deals appear in both the `sold` and `fulfilled` tabs/counters but count **once** in `doneDeals`.
- Each DONE post is counted at most once per user even if a legacy record has the same user as owner and counterparty.

### History tabs
`GET /users/me/history?tab=bought|sold|fulfilled&cursor=`
- Only `DONE` posts with a `doneAt` date appear. `tab` is required; any other value (including `requests`) returns 400.
- `bought`: SELL posts where I am the counterparty, plus my own DONE REQUESTs.
- `sold`: my own DONE SELLs, plus REQUESTs where I am the counterparty.
- `fulfilled`: REQUEST posts where I am the counterparty (a subset of `sold`).
- Cursor pagination (newest `doneAt` first, `_id` tie-break). Default limit 12, max 30.
- Each item: `{ _id, type, category, title, finalPrice, doneAt, counterparty: { _id, name } | null }` — names only, never emails or contact details.

### Dashboard stats
`GET /users/me/stats` (auth required) returns:
```json
{
  "totalPosts": 7,
  "doneDeals": 4,
  "bought": 2,
  "sold": 2,
  "fulfilled": 1,
  "earned": 16500,
  "doneByCategory": { "PHONE": 2, "LAPTOP": 1, "CHARGER": 1 }
}
```
- `totalPosts`: my posts with status `ACTIVE` or `DONE` (never `REMOVED`).
- `doneDeals`: DONE posts with `doneAt` where I am the owner or the counterparty. Counts each post document once.
- `bought`, `sold`, `fulfilled`: same filters as the history tabs, so the counters always match the list totals. Normally `bought + sold = doneDeals` (disjoint) and `fulfilled <= sold`.
- `earned`: sum of `finalPrice` (fallback `price`) of my own DONE SELL posts; `0` when none.
- `doneByCategory`: `{ CATEGORY: count }` over the same DONE deals as `doneDeals`; values sum to `doneDeals`.
- Never returns contact details, emails or password hashes.

### Environment impact (client-side estimate)
- File: `client/src/lib/impact.js`, weight table + `estimateImpactKg(doneByCategory)`.
- Average kg per device: PHONE 0.2, LAPTOP 2.2, TABLET 0.5, CHARGER 0.1, EARPHONES 0.05, BATTERY 0.3, ACCESSORY 0.1, OTHER 0.5 (fallback 0.5).
- A reuse event = one DONE post (deal), counted once per user in `doneByCategory`.
- Estimated kg = Σ `count × weight`, rounded to 2 decimals. All-time only; no campus share or monthly window.
- UI: card titled "E-waste kept in use" with an `ESTIMATE` pill and the footnote "not a measured value" / rough estimate. Never present it as exact.

### Report and moderation
- `POST /posts/:id/report` with a reason. A user cannot report their own post.
- Admin: list reports, remove a post (`status = REMOVED`), ban or unban a user (`isBanned`).

## 7. API contract

Base `/api/v1`. All routes need `Authorization: Bearer <jwt>` except the first three.
Error shape: `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }`.
Status codes: 400 validation, 401 no/invalid token, 403 not allowed, 404 not found, 409 conflict, 429 rate limit.

| Endpoint | Method | Notes |
|---|---|---|
| `/health` | GET | Public |
| `/auth/register` | POST | Public. Optional domain check (only when `ALLOWED_EMAIL_DOMAINS` is set). Returns `{ token, user }` |
| `/auth/login` | POST | Public. Same error for wrong email or password. Returns `{ token, user }` |
| `/auth/me` | GET | Current user |
| `/posts` | GET | Feed (see section 6) |
| `/posts` | POST | Create |
| `/posts/mine` | GET | Owner's ACTIVE and DONE posts (see section 6) |
| `/posts/:id` | GET | Detail with contact |
| `/posts/:id` | PATCH | Owner only, ACTIVE only. Cannot change `type` |
| `/posts/:id` | DELETE | Owner (ACTIVE) or admin. Hard delete |
| `/posts/:id/done` | POST | See Done flow. Body uses `counterpartyEmail` |
| `/posts/:id/report` | POST | |
| `/users/search?q=` | GET | Min 2 chars, max 8 results, returns `{ _id, name, department, year }` only, excludes self |
| `/users/me` | PATCH | name, department, year, hostel, rollNo |
| `/users/me/stats` | GET | Dashboard counts, earnings and `doneByCategory` (see section 6) |
| `/users/me/history` | GET | `?tab=bought\|sold\|fulfilled` required (see section 6) |
| `/admin/reports` | GET | Admin |
| `/admin/posts/:id/remove` | PATCH | Admin |
| `/admin/users/:id/ban` | PATCH | Admin, body `{ isBanned: boolean }` |
| `/admin/stats` | GET | Admin: totals by category and by day (last 30 days) |

## 8. Pages and routes (client)

| Route | Page | Access |
|---|---|---|
| `/` | Login (split layout with photo mosaic; `/login` is an alias) | Public; redirects to `/home` if logged in |
| `/login`, `/register` | Auth pages (split layout) | Public |
| `/home` | Feed | Auth |
| `/create` | Create post (Sell / Request switch) | Auth |
| `/post/:id` | Post detail (modal on desktop, page on mobile) | Auth |
| `/dashboard` | Profile header, stats tiles, impact estimate card and tabs (My posts, Bought, Sold, Fulfilled) | Auth |
| `/admin` | Reports, users, stats | Admin |
| `*` | 404 | Public |

Navigation items: Home, Create, Dashboard, Admin (admin only). Quick-filter icon buttons next to the logo: **Free items** (gift icon) and **Requests** (hand-heart icon).

## 9. Non-functional requirements

- **Responsive:** mobile-first. Must work at 360px, 390px, 768px, 1280px with no horizontal scroll.
- **Loading and errors:** skeletons for lists, a friendly empty state, a toast for every success and error, and a "server is waking up" message when the first request takes over 3 seconds (Render free tier sleeps).
- **Accessibility:** labels on inputs, visible focus ring, buttons are real `<button>`s, colour contrast at least 4.5:1 for normal text, `aria-label` on icon-only buttons.
- **Security:** see `AGENTS.md`. Never pass `req.body` or `req.query` straight into a Mongo query.
- **Indexes:** `Post {status:1, createdAt:-1, _id:-1}`, `Post {owner:1, status:1, createdAt:-1}`, `Post {counterparty:1, status:1}`, `User {email:1} unique`, `Report {post:1, reporter:1} unique`.
- **Seed script:** `npm run seed` creates 1 admin, 8 students and about 30 posts (mixed types, categories and some DONE) so every screen has data. Seed emails use `@example.com`. The admin password comes from `SEED_ADMIN_PASSWORD` (no admin password is committed anywhere), because the deployed demo is public.
- **Tests are destructive:** the Jest setup must refuse to run if `MONGO_URI_TEST` equals `MONGO_URI` or its database name does not end with `_test`.
- **Rate limits:** auth routes 60 requests per 15 minutes per IP (many students share one campus or hotspot IP, so a tight limit would lock out a live demo).

## 10. Environment variables

Server: `PORT`, `MONGO_URI`, `MONGO_URI_TEST`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `ALLOWED_EMAIL_DOMAINS` (optional, comma separated, empty = any email), `SEED_ADMIN_PASSWORD`.
Client: `VITE_API_URL`.
Commit only `.env.example`, never `.env`.

## 11. Build slices and acceptance criteria

Build one slice at a time. A slice is done only when every point is checked manually (and by test where noted).

**S0: Setup and shell**
- Server runs, `GET /health` returns 200, Mongo connects, `.env.example` exists.
- Client runs with the Tailwind theme from `DESIGN.md`, router, layout shell with the desktop navbar and the mobile bottom nav, toast component.
- Both lint and build pass.

**S1: Auth**
- With `ALLOWED_EMAIL_DOMAINS` set, an allowed domain registers and a disallowed one returns 400. With it empty, any valid email registers.
- Duplicate email returns 409. Wrong password gives the same message as wrong email.
- Token is stored, `/auth/me` restores the session on refresh, logout clears it, protected routes redirect to `/login`.
- Banned user cannot log in. *(Jest + Supertest for register, login and the optional domain gate.)*

**S2: Create post and feed**
- Creating a post without any contact is rejected on both client and server.
- Price 0 is accepted. Negative price is rejected.
- Feed shows newest first and loads the next page on scroll with **no duplicates**, even when two posts share a timestamp.
- Skeletons, empty state and error state all render.

**S3: Detail, filters, search**
- Detail shows contact buttons (Instagram link, `mailto:`, `tel:`), only when logged in.
- Type chips, category chips, Free only and search all combine correctly. Searching `(` or `.*` does not crash.

**S4: Done flow and history**
- Only the owner sees the Done button. A second request on the same post returns 409; two concurrent requests produce exactly one 200 and one 409.
- Tagging yourself is rejected. Tagging another user by email puts the post in their bought/sold history and only shows their name.
- Done posts leave the feed immediately; "My posts" on `/dashboard` lists the user's ACTIVE and DONE posts.
- *(Supertest for the Done rules, the concurrent race, `/posts/mine` and `bought|sold|fulfilled`.)*

**S5: Dashboard**
- `/dashboard` (no sidebar) shows the profile header, six stat tiles (2-column grid on mobile), the impact estimate card and tabs for My posts, Bought, Sold, Fulfilled.
- `GET /users/me/stats` counts (totalPosts, doneDeals, bought, sold, fulfilled, earned, doneByCategory) match hand-checked data and the history tab totals. `doneDeals` counts each deal once (`bought + sold` normally); `fulfilled` deals are also in `sold`; `earned` is the sum of `finalPrice` of my own DONE SELLs only; `doneByCategory` sums to `doneDeals`. *(Jest + Supertest.)*
- Impact estimate card is titled "E-waste kept in use", labelled `ESTIMATE`, and says it is not a measured value. kg = Σ category weights from `doneByCategory` (client `impact.js`).
- New user sees zeros, a 0 kg estimate with guidance, and empty states for My posts and each history tab.
- Marking a post Done refreshes stats, impact, history and My posts without a reload; history cards never show emails.

**S6: Report and admin**
- A user can report once per post. Admin can remove a post and ban a user. A banned user's session is rejected on the next request.

**S7: Images** *(after MVP)*
- Up to 3 images per post via Cloudinary, shown on card and detail, with a placeholder when none.

**S8: Polish and deploy**
- Responsive audit at 360, 390, 768, 1280. No console errors.
- Deployed on Vercel and Render. SPA refresh on a deep link works. CORS correct. Demo script written.

## 12. Open questions

- Email gating is **off** for the proof of concept (personal emails are fine). To restrict to a college later, set `ALLOWED_EMAIL_DOMAINS` and add email verification, because a domain check alone does not prove the student owns the address. No college name or domain appears anywhere in code, seed data or UI text.
- Department list: free text or a fixed dropdown for the college?
