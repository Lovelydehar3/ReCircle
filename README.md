# ♻️ ReCircle — Campus Device Exchange

> A free campus-style marketplace where students buy, sell, donate and request second-hand electronics, so working devices get reused instead of becoming e-waste.

![Stack](https://img.shields.io/badge/stack-MERN-blue) ![Status](https://img.shields.io/badge/status-in%20development-orange) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📌 Table of Contents
1. [Problem](#-problem)
2. [Solution](#-solution)
3. [Objectives](#-objectives)
4. [Features](#-features-mvp)
5. [How It Works](#-how-it-works)
6. [Environment Impact](#-environment-impact-estimate)
7. [Tech Stack](#-tech-stack)
8. [Architecture](#-architecture)
9. [Data Model](#-data-model)
10. [API Overview](#-api-overview)
11. [Folder Structure](#-folder-structure)
12. [Design System](#-design-system)
13. [Security](#-security)
14. [Roadmap](#-roadmap)
15. [Setup](#-setup)
16. [Docs](#-docs)
17. [Future Ideas](#-future-ideas)
18. [Contributing](#-contributing)

---

## 🌍 Problem

- Students keep old phones, chargers, laptops and earphones in drawers because they don't know who needs them.
- Other students at the same college are looking for exactly those devices and buy new ones.
- Working devices end up as e-waste, and most e-waste in India is handled by the unorganized sector.
- There is no simple, trusted, campus-only place to give a device a second life.

## 💡 Solution

ReCircle is a **free feed** where students post either:

- **SELL**: "I have this device" (price can be **₹0** for a free giveaway), or
- **REQUEST**: "I need this device".

Students contact each other directly (Instagram, email or phone), meet on campus, and the poster marks the post **Done**. Every user gets a dashboard with their history, earnings and an estimate of the e-waste they helped avoid.

No payments, no commissions, no delivery. It stays on campus.

## 🎯 Objectives

1. **Reduce e-waste at the source:** keep working devices in use inside the campus instead of the bin.
2. **Make reuse effortless:** one feed, two post types, contact in one tap.
3. **Make devices affordable for students:** free and low-price second-hand electronics, no fees.
4. **Show impact:** every student sees what they bought, sold, earned and how much e-waste they avoided.
5. **Build a trusted community:** reporting and admin moderation, with an optional email-domain gate that can be switched on later.

---

## ✨ Features (MVP)

| Area | What the user gets |
|------|--------------------|
| **Auth** | Sign up with email + password, verify a 6-digit OTP sent by email, log in, and reset a forgotten password with an OTP. An optional email-domain restriction can be enabled later. |
| **Home feed** | Instagram/Reddit-style infinite scroll. Newest first. `SELL` and `REQUEST` tags. |
| **Create post** | Choose Sell or Request. Device name, category, age, condition, description, price (0 allowed) and at least one contact (Instagram, email or phone). |
| **Filters & search** | By type, category, free only, and text search. |
| **Done flow** | Owner taps **Done**, enters the final price and optionally tags the other student. The post leaves the feed and goes to history. |
| **Dashboard** | Profile, active posts, history (Bought, Sold, Requests, Fulfilled), earnings, spending and the monthly impact card. |
| **Moderation** | Report button on every post. Admin can remove posts and ban users. |
| **Responsive** | Mobile-first UI with a bottom navigation bar on phones. |

Photos (Cloudinary) are added right after the MVP.

## 🔄 How It Works

```
Register / Login
   │
   ├── Browse feed ──► open a post ──► tap Contact (Instagram / Email / Phone)
   │
   ├── Create ──► SELL (price may be 0)  or  REQUEST
   │
   └── Done ──► post leaves the feed ──► appears in both users' history
                                         (earnings + impact update)
```

## 🌱 Environment Impact (estimate)

The impact card is a **temporary, clearly-labelled estimate**:

- Each category has an average device weight (for example phone 0.2 kg, laptop 2.2 kg).
- Every **Done** post counts as one reuse event for the owner and the tagged student.
- The dashboard shows devices reused this month, approximate kg of e-waste avoided, and the user's share of the campus total.

The formula lives in one file (`server/src/utils/impact.js`) so it can be improved later without touching the rest of the app.

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS v4, React Router, TanStack Query, lucide-react |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT (Bearer), bcrypt |
| Validation | Zod (server and client forms) |
| Storage (after MVP) | Cloudinary |
| Hosting | Vercel (client), Render (server), Atlas free tier |
| Testing | Jest, Supertest for critical flows; Postman collection for the rest |

Everything runs on free tiers.

## 🏗️ Architecture

```mermaid
flowchart LR
    A[React + Vite client] -->|REST + Bearer JWT| B[Express API]
    B --> C[(MongoDB Atlas)]
    B -.after MVP.-> D[Cloudinary - images]
```

- **API layers:** routes → controllers → services → models. Business rules live in services.
- **Feed pagination:** cursor-based (`createdAt` + `_id`), never `skip`, so infinite scroll has no duplicates.
- **Stats:** MongoDB aggregation pipelines. No extra services.

## 🗄️ Data Model

**User** `{ name, email, passwordHash, department, year, hostel?, rollNo?, role: STUDENT|ADMIN, isBanned, createdAt }`

**Post**
```js
{
  owner, type: "SELL" | "REQUEST",
  title, category, brand?, model?, ageYears?, condition?,
  description, price,                       // 0 = free
  contact: { instagram?, email?, phone? },  // at least one required
  images: [],                               // filled after MVP
  status: "ACTIVE" | "DONE" | "REMOVED",
  doneAt?, finalPrice?, counterparty?,
  createdAt
}
```

**Report** `{ post, reporter, reason, createdAt }`

Full field rules and validation: [`docs/SPEC.md`](docs/SPEC.md).

## 🔌 API Overview

Base URL: `/api/v1` (all routes except register/login/health need a Bearer token)

| Module | Endpoint | Method | Description |
|--------|----------|--------|-------------|
| Auth | `/auth/register` | POST | Disabled (410); use the OTP flow below |
| Auth | `/auth/register/request-otp` | POST | Start signup and email a 6-digit OTP |
| Auth | `/auth/register/verify` | POST | Verify OTP and create the account |
| Auth | `/auth/register/resend-otp` | POST | Resend signup OTP (60s cooldown, max 5) |
| Auth | `/auth/forgot-password` | POST | Email a reset OTP (same response for every email) |
| Auth | `/auth/reset-password` | POST | Verify OTP and set a new password |
| Auth | `/auth/login` | POST | Login, returns JWT |
| Auth | `/auth/me` | GET | Current user |
| Posts | `/posts` | GET | Feed (cursor, type, category, free, q) |
| Posts | `/posts` | POST | Create a post |
| Posts | `/posts/:id` | GET / PATCH / DELETE | Detail (with contact) / edit / delete (owner) |
| Posts | `/posts/:id/done` | POST | Mark done (final price, optional counterparty) |
| Posts | `/posts/:id/report` | POST | Report a post |
| Users | `/users/search?q=` | GET | Find a student to tag |
| Users | `/users/me/dashboard` | GET | Stats, earnings, impact |
| Users | `/users/me/history` | GET | Bought / Sold / Requests / Fulfilled |
| Admin | `/admin/reports`, `/admin/posts/:id/remove`, `/admin/users/:id/ban` | GET / PATCH | Moderation |

## 📁 Folder Structure

```
recircle/
├── client/
│   ├── src/
│   │   ├── components/   # ui/, layout/, posts/
│   │   ├── pages/
│   │   ├── context/      # AuthContext
│   │   ├── hooks/
│   │   └── lib/          # api client, formatters
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/  models/  routes/  controllers/
│   │   ├── services/  middlewares/  validators/  utils/
│   │   └── seed/
│   └── package.json
├── docs/                 # SPEC.md, DESIGN.md, SKILLS.md, OPENCODE_PROMPT.md
├── AGENTS.md             # rules for the AI coding agent
└── README.md
```

## 🎨 Design System

Dark, glassy, rounded UI with a **blue** accent. Top navbar with icon buttons on desktop, floating bottom navigation on phones, white modals, toast notifications and uppercase pill filters. `SELL` is green, `REQUEST` is amber, and blue is the brand colour. Details in [`docs/DESIGN.md`](docs/DESIGN.md).

## 🔐 Security

- Passwords hashed with bcrypt. JWT with 7-day expiry. Signup and password reset require a 6-digit email OTP (hashed at rest, 10-minute expiry, 5 attempts, 60-second resend cooldown). Password reset invalidates older tokens.
- Optional registration gate by email domain (`ALLOWED_EMAIL_DOMAINS`, empty = open signup).
- Every input is validated with Zod before it reaches Mongo.
- Ownership checks on edit, delete and done. Role check on admin routes.
- Contact details are returned only by the authenticated post-detail endpoint, never in the feed list.
- helmet, CORS limited to `CLIENT_URL`, and rate limits on auth and post creation.
- Reports plus admin removal and ban.

## 🗺️ Roadmap

### Phase 1: MVP
- [ ] Project setup, layout shell (navbar, bottom nav, toasts)
- [ ] Auth (register, login, protected routes)
- [ ] Create post and infinite-scroll feed
- [ ] Post detail, filters, search
- [ ] Done flow and history
- [ ] Dashboard (earnings, impact)
- [ ] Report and admin moderation
- [ ] Seed data, responsive audit, deploy

### Phase 2
- [ ] Image upload (Cloudinary)
- [ ] Email verification (via an email API)
- [ ] Notifications

## ⚙️ Setup

```bash
# 1. Clone
git clone https://github.com/<your-username>/recircle.git
cd recircle

# 2. Server
cd server
npm install
cp .env.example .env     # fill in values
npm run seed             # demo users and posts
npm run dev

# 3. Client (new terminal)
cd ../client
npm install
cp .env.example .env
npm run dev
```

**server/.env.example**
```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
# optional, comma separated; empty = any email can register
ALLOWED_EMAIL_DOMAINS=
MONGO_URI_TEST=mongodb+srv://.../recircle_test
SEED_ADMIN_PASSWORD=choose_a_strong_one
# Brevo HTTP API (required in production; empty key prints OTP to console in development)
BREVO_API_KEY=
MAIL_FROM_EMAIL=no-reply@example.com
MAIL_FROM_NAME=ReCircle
```

**client/.env.example**
```
VITE_API_URL=http://localhost:5000/api/v1
```

Demo accounts created by the seed script are listed in the seed output.

## 🚀 Deployment

### MongoDB Atlas

1. Create a cluster and a **separate application database user** (not your Atlas admin account).
2. Give the user read/write access only to the ReCircle database.
3. In **Network Access**, add `0.0.0.0/0` for the initial Render deployment. Restrict later if a fixed IP/VPC is available.
4. Keep production and test databases separate. Store the production URI in `MONGO_URI`; never commit it.

### Render (API)

1. Create a Render Web Service from this repository.
2. Render reads `render.yaml`; set `rootDir: server` automatically.
3. Set these secret/environment values in the Render dashboard:
   - `MONGO_URI`
   - `JWT_SECRET` (at least 32 characters)
   - `CLIENT_URL` = the exact Vercel origin(s), comma separated
   - `ALLOWED_EMAIL_DOMAINS` = optional; empty allows any valid email
   - `DNS_SERVERS` = optional comma-separated DNS servers
   - `JWT_EXPIRES_IN=7d`
   - `NODE_ENV=production`
   - `BREVO_API_KEY` = Brevo API key (required in production)
   - `MAIL_FROM_EMAIL` = verified Brevo sender email (required in production)
   - `MAIL_FROM_NAME` = sender name, for example `ReCircle`
4. Render runs `npm ci`, `npm start`, and health-checks `/api/v1/health`.

### Vercel (client)

1. Create a Vercel project with **Root Directory** set to `client`.
2. Set `VITE_API_URL=https://<render-service>.onrender.com/api/v1`.
3. Deploy. `client/vercel.json` rewrites deep routes to `index.html`.
4. Copy the deployed Vercel origin (for example `https://recircle.vercel.app`) into Render's `CLIENT_URL`. No trailing slash is required.

### Production smoke test

```bash
# Server
NODE_ENV=production npm start
curl https://<render-service>.onrender.com/api/v1/health

# Login
curl -X POST https://<render-service>.onrender.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@example.com","password":"your-password"}'
```

## 📚 Docs

- [`docs/SPEC.md`](docs/SPEC.md): scope, data rules, API contract, acceptance criteria
- [`docs/DESIGN.md`](docs/DESIGN.md): colours, components, responsive rules
- [`docs/SKILLS.md`](docs/SKILLS.md): AI agent skills used and how to install them
- [`AGENTS.md`](AGENTS.md): working rules for the AI coding agent

## 🚀 Future Ideas

- ♻️ EcoPoints and rewards redeemable for college events and certificates
- 🏫 Event organizer portal and department/hostel leaderboards
- 🔎 Lost & Found for devices on campus
- 💬 In-app chat between students
- 📍 Campus e-waste collection points with a certified recycler handover
- 🤖 Price estimator and auto-detect device type from a photo
- 🌐 Multi-language support (Hindi, Punjabi, English)

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature`
2. Commit using Conventional Commits: `git commit -m "feat: add your feature"`
3. Push and open a Pull Request

## 📄 License

MIT License.

---

*Built with 💙 so working devices get a second life.*
