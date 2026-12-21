# ♻️ ReCircle

**A campus exchange where students sell, donate and request electronics and study material, report lost and found items, and find hackathon teammates.**

![Stack](https://img.shields.io/badge/stack-MERN-blue)
![Node](https://img.shields.io/badge/node-%3E%3D20.19-green)

---

## 📌 Table of Contents

- [Problem](#-problem)
- [Solution](#-solution)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [App Pages](#-app-pages)
- [API Reference](#-api-reference)
- [Data Models](#-data-models)
- [Security](#-security)
- [Folder Structure](#-folder-structure)
- [Getting Started](#-getting-started)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Image Credits](#-image-credits)

---

## 🌍 Problem

- Students keep old phones, chargers, laptops and earphones in drawers, while others on the same campus buy new ones.
- Books, notes, previous year papers and drafters sit unused after a semester ends.
- Working devices end up as e-waste.
- Lost items and hackathon team searches get buried in chat groups.

## 💡 Solution

ReCircle brings these into one place with four sections:

| Section | What you can do |
|---|---|
| **E-waste** | Sell, donate or request electronics |
| **Study** | Sell, donate or request assignments, books, PYQs and drafters |
| **Lost & Found** | Post lost or found items on campus |
| **Teams** | Find hackathon teammates and manage join requests |

There are no in-app payments or commissions. Students contact each other directly and meet on campus.

---

## ✨ Features

### Accounts
- Sign up with a 6-digit OTP sent by email
- Resend OTP with a 60-second cooldown
- Log in and log out
- Forgot password and reset with an email OTP
- Optional restriction to chosen email domains

### E-waste and Study posts
- Two post types: **Sell** (price `0` means free) and **Request**
- Contact through Instagram, email or phone (at least one is required)
- Optional image: upload a photo (ImgBB, resized before upload) or paste an HTTPS image link
- Owners can edit active posts without changing between E-waste and Study
- The form and cards show only the details that suit the category (see below)
- Study posts without a photo get their own study-style card
- Infinite-scroll feed with type filter, category filter and search
- **Done** flow with final price and optional tagging of the other student by email
- Limits of 20 new posts in 24 hours and 30 active posts per user

#### Details by category

| Category | Details | Condition when selling |
|---|---|---|
| Phone, Laptop, Tablet | Brand, model, used for, pickup, accessories, bill, negotiable | Required |
| Charger, Earphones, Battery, Accessory, Other | Brand, model, used for, pickup, negotiable | Required |
| Books | Subject, author, semester, pickup, negotiable | Required (New to Fair) |
| Drafter | Brand, pickup, negotiable | Required (New to Fair) |
| Study: Other | Subject, semester, pickup, negotiable | Optional (New to Fair) |
| PYQ | Subject, semester, paper year, negotiable | Not asked |
| Assignment | Subject, semester, negotiable | Not asked |

Request posts do not ask for used for, accessories, bill or negotiable.

### Lost & Found
- **Lost** and **Found** posts with category, place, date, optional image (upload or link), and separate email/Instagram/phone contacts
- Contact actions on details open the matching email app, Instagram profile or phone dialer
- Owners can edit active posts; feed and dashboard lists never include contact values
- Filter by type and category, and search
- Owner marks the post done and can note who resolved it

### Hackathon Teams
- Create and edit active team posts with event date, skills, spots, mode (online, offline, hybrid) and preference
- Search by hackathon name, filter by skill and mode
- Students send join requests with a message, skills and contact
- Owner accepts or rejects requests
- Accepted applicants can see the owner's email
- Closing a team post rejects all pending requests

### Dashboard
- Profile and your own posts
- Bought, Sold and Fulfilled history
- Your Lost & Found posts, team posts and join requests
- Stats: total posts, done deals, bought, sold, fulfilled and earnings
- **E-waste kept in use:** an estimate in kg

#### How the e-waste estimate works

Each completed deal adds an approximate weight based on its category.

| Phone | Laptop | Tablet | Charger | Earphones | Battery | Accessory |
|---|---|---|---|---|---|---|
| 0.2 kg | 2.2 kg | 0.5 kg | 0.1 kg | 0.05 kg | 0.3 kg | 0.1 kg |

Study material and "Other" items are not counted. This is an estimate, not a measured value.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, TanStack Query |
| Forms and UI | React Hook Form, Zod, Framer Motion, Lucide icons |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcrypt |
| Email | Brevo HTTP API |
| Security | Helmet, CORS, express-rate-limit, Zod validation |
| Testing | Jest, Supertest |
| Hosting | Vercel (client), Render (API) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A[React client] -->|REST + JWT| B[Express API]
    B --> C[(MongoDB Atlas)]
    B --> D[Brevo email API]
```

- **Layers:** routes → controllers → services → models
- **Pagination:** cursor-based on the feeds, using creation time and ID
- **Stats:** MongoDB counts and aggregation

---

## 🧭 App Pages

| Path | Page |
|---|---|
| `/`, `/login` | Log in |
| `/register` | Sign up |
| `/forgot-password` | Reset password |
| `/home` | E-waste feed |
| `/study` | Study material feed |
| `/create` | New E-waste or Study post |
| `/post/:id` | Post details |
| `/lost-found`, `/lost-found/:id` | Lost & Found list and details |
| `/create/lost-found` | New Lost & Found post |
| `/teams`, `/teams/:id` | Team list and details |
| `/create/team` | New team post |
| `/dashboard` | Your dashboard |

---

## 🔌 API Reference

**Base URL:** `/api/v1`

Routes marked 🔒 need the header `Authorization: Bearer <token>`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API and database status |

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register/request-otp` | Start sign-up and send OTP |
| POST | `/auth/register/verify` | Verify OTP and create account |
| POST | `/auth/register/resend-otp` | Resend sign-up OTP |
| POST | `/auth/login` | Log in and get a token |
| POST | `/auth/forgot-password` | Send password reset OTP |
| POST | `/auth/reset-password` | Set a new password |
| GET | `/auth/me` 🔒 | Current user |

### Image uploads

| Method | Endpoint | Description |
|---|---|---|
| POST | `/uploads/image` 🔒 | Upload `{ image: "data:image/jpeg;base64,..." }` to ImgBB; accepts JPEG, PNG or WebP up to 1.5 MB decoded |

### Posts (E-waste and Study)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/posts` 🔒 | Feed. Query: `section`, `type`, `category`, `free`, `q`, `cursor`, `limit` |
| POST | `/posts` 🔒 | Create a post |
| GET | `/posts/mine` 🔒 | Your posts |
| GET | `/posts/:id` 🔒 | Post details with contact |
| PATCH | `/posts/:id` 🔒 | Edit an ACTIVE post (owner only; section cannot change) |
| POST | `/posts/:id/done` 🔒 | Mark as done (owner) |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me/stats` 🔒 | Dashboard stats |
| GET | `/users/me/history` 🔒 | History. Query: `tab=bought`, `sold` or `fulfilled` |

### Lost & Found

| Method | Endpoint | Description |
|---|---|---|
| GET | `/lost-found` 🔒 | Feed. Query: `kind`, `category`, `q`, `cursor`, `limit` |
| POST | `/lost-found` 🔒 | Create a post with optional separate contact methods |
| GET | `/lost-found/mine` 🔒 | Your posts (contact values omitted) |
| GET | `/lost-found/:id` 🔒 | Post details with contact methods |
| PATCH | `/lost-found/:id` 🔒 | Edit an ACTIVE post (owner only) |
| POST | `/lost-found/:id/done` 🔒 | Mark as done (owner) |

### Teams

| Method | Endpoint | Description |
|---|---|---|
| GET | `/teams` 🔒 | Feed. Query: `q`, `skill`, `mode`, `cursor`, `limit` |
| POST | `/teams` 🔒 | Create a team post |
| GET | `/teams/mine` 🔒 | Your team posts |
| GET | `/teams/requests/mine` 🔒 | Your join requests (contact values omitted) |
| GET | `/teams/:id` 🔒 | Team details; owner's email is visible only to accepted applicants |
| PATCH | `/teams/:id` 🔒 | Edit an ACTIVE team (owner only) |
| POST | `/teams/:id/requests` 🔒 | Request to join |
| GET | `/teams/:id/requests` 🔒 | View requests (owner) |
| PATCH | `/teams/:id/requests/:requestId` 🔒 | Accept or reject (owner) |
| POST | `/teams/:id/done` 🔒 | Close the team post (owner) |

---

## 🗄️ Data Models

| Model | Purpose | Main fields |
|---|---|---|
| `User` | Student account | name, email, passwordHash, department, year, hostel, rollNo |
| `Post` | E-waste and Study posts | type, title, category, price, contact, status, owner, counterparty |
| `LostFoundPost` | Lost and found items | kind, itemName, category, place, eventDate, contactEmail, contactInstagram, contactPhone, status |
| `TeamPost` | Hackathon team post | hackathonName, eventDate, skillsNeeded, spotsNeeded, mode, status |
| `TeamRequest` | Join request | team, applicant, message, skills, contact, status |
| `PendingSignup` | Sign-up awaiting OTP | email, otpHash, expiry, attempts |
| `PasswordReset` | Reset awaiting OTP | email, otpHash, expiry, attempts |

---

## 🔐 Security

- Passwords are hashed with bcrypt
- JWT sessions expire after 7 days by default, and a password reset invalidates older tokens
- OTPs are stored hashed, expire in 10 minutes and allow 5 attempts
- Request bodies and queries are validated with Zod
- Owner checks on done actions and team request decisions
- Feed and list responses omit contact values; detail responses show contact actions only where allowed (team owner email only for accepted applicants)
- Helmet headers, an allowed-origin CORS list and rate limits on sensitive routes

---

## 📁 Folder Structure

```
ReCircle/
├── client/                 # React app
│   ├── public/             # favicon and sample images
│   └── src/
│       ├── components/     # reusable UI
│       ├── context/        # auth and toast providers
│       ├── hooks/
│       ├── lib/            # API calls, schemas, helpers
│       └── pages/
├── server/                 # Express API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
└── render.yaml             # Render deployment config
```

---

## ⚙️ Getting Started

### Requirements

- Node.js 20.19 or newer
- A MongoDB connection string (for example MongoDB Atlas)
- A Brevo API key (optional in development)

### 1. Clone

```bash
git clone https://github.com/<your-username>/ReCircle.git
cd ReCircle
```

### 2. Start the API

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### 3. Start the client

In a new terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### Environment variables

**`server/.env`**

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | API port, default `5000` |
| `MONGO_URI` | MongoDB connection string (required) |
| `MONGO_URI_TEST` | Test database, name must end with `_test` |
| `JWT_SECRET` | At least 32 characters (required) |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CLIENT_URL` | Allowed client origins, comma-separated |
| `ALLOWED_EMAIL_DOMAINS` | Optional, empty allows any email |
| `DNS_SERVERS` | Optional custom DNS servers |
| `BREVO_API_KEY` | Required in production |
| `IMGBB_API_KEY` | Optional; enables authenticated image uploads |
| `IMGBB_EXPIRATION_SECONDS` | ImgBB image lifetime, default `2419200` (28 days), range `60`–`15552000` |
| `MAIL_FROM_EMAIL` | Verified sender, required in production |
| `MAIL_FROM_NAME` | Sender name, default `ReCircle` |

**`client/.env`**

```env
VITE_API_URL=http://localhost:5000/api/v1
```

> In development, if `BREVO_API_KEY` is empty, the OTP is printed in the server console.

---

## 🧪 Testing

```bash
cd server
npm test
npm run lint
```

For the client:

```bash
cd client
npm run lint
npm run build
```

---

## 🚀 Deployment

### API on Render

1. Create the service from this repository. `render.yaml` holds the configuration.
2. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `BREVO_API_KEY` and `MAIL_FROM_EMAIL`. Set `IMGBB_API_KEY` in Render to enable uploads; `IMGBB_EXPIRATION_SECONDS` defaults to 28 days.
3. Render checks `/api/v1/health`.

### Client on Vercel

1. Set the root directory to `client`.
2. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api/v1`.
3. Deploy, then add the Vercel URL to `CLIENT_URL` on Render.

---

## 🖼️ Image Credits

Sample device photos are from Unsplash. See [`client/public/ewaste/CREDITS.txt`](client/public/ewaste/CREDITS.txt).
