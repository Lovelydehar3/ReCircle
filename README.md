<div align="center">

# ♻️ ReCircle

**A campus exchange for electronics, study material, lost and found items and hackathon teams**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Node](https://img.shields.io/badge/Node-%3E%3D20.19-339933?logo=nodedotjs&logoColor=white)

</div>

---

## Contents

1. [About](#1-about)
2. [Problem Statement](#2-problem-statement)
3. [Objectives](#3-objectives)
4. [Features](#4-features)
5. [Screenshots](#5-screenshots)
6. [Tech Stack](#6-tech-stack)
7. [Architecture](#7-architecture)
8. [Database Design](#8-database-design)
9. [API Reference](#9-api-reference)
10. [Project Structure](#10-project-structure)
11. [Setup](#11-setup)
12. [Testing](#12-testing)
13. [Deployment](#13-deployment)
14. [Program Outcomes Mapping](#14-program-outcomes-mapping)
15. [Limitations and Future Scope](#15-limitations-and-future-scope)

---

## 1. About

I built ReCircle so that students on one campus can pass on what they no longer use. A charger, a drafter or last semester's question papers can go to someone who needs them, without commissions or in-app payments. I added Lost & Found and hackathon team search because students usually handle both through crowded chat groups.

## 2. Problem Statement

- Working phones, chargers, laptops and earphones stay unused in drawers and eventually become e-waste.
- Books, notes and previous year papers lose their user after one semester, while juniors buy them again.
- Lost item messages and teammate requests get buried in chats and cannot be searched or closed.

## 3. Objectives

1. Give students one place to sell, donate and request electronics and study material.
2. Extend the useful life of devices and show an estimate of the e-waste kept in use.
3. Keep accounts verified through email OTP, with optional restriction to college email domains.
4. Ask only for details that suit each category, so posting stays quick.
5. Protect contact details by keeping them out of feed and list responses.
6. Provide searchable Lost & Found and team boards where posts can be edited and closed.
7. Deliver a responsive interface that works on phones and desktops.

## 4. Features

| Module | What it does |
|---|---|
| **Accounts** | OTP sign-up, resend OTP, login, password reset |
| **E-waste** | Sell, donate and request devices; search and filters; free items |
| **Study** | Assignments, books, PYQs, drafters and other material |
| **Lost & Found** | Lost and found posts with place, date, photo and contact |
| **Teams** | Team posts, join requests, accept or reject |
| **Dashboard** | My posts, history, earnings, impact estimate, colour themes |

Owners can edit active posts and mark them done. A marketplace post can also tag the other student by email. Each user can create up to 20 marketplace posts in 24 hours and keep 30 active.

### Details asked per category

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

### Images

A photo is optional. A user can upload a JPEG, PNG or WebP file, which is resized in the browser and stored on ImgBB, or paste an HTTPS image link. Uploaded images expire after 28 days by default.

### E-waste estimate

| Phone | Laptop | Tablet | Charger | Earphones | Battery | Accessory |
|---|---|---|---|---|---|---|
| 0.2 kg | 2.2 kg | 0.5 kg | 0.1 kg | 0.05 kg | 0.3 kg | 0.1 kg |

Each completed deal adds the weight for its category. Study material and "Other" are not counted. This is an approximation, not a measurement.

## 5. Screenshots

### Desktop

<table>
<tr><td align="center"><img src="docs/screenshots/desktop/01-login.png" width="420" alt="Login"><br><sub>Login</sub></td><td align="center"><img src="docs/screenshots/desktop/03-home.png" width="420" alt="E-waste feed"><br><sub>E-waste feed</sub></td></tr>
<tr><td align="center"><img src="docs/screenshots/desktop/05-lost-found.png" width="420" alt="Lost & Found"><br><sub>Lost & Found</sub></td><td align="center"><img src="docs/screenshots/desktop/06-teams.png" width="420" alt="Teams"><br><sub>Teams</sub></td></tr>
<tr><td align="center"><img src="docs/screenshots/desktop/07-dashboard.png" width="420" alt="Dashboard"><br><sub>Dashboard</sub></td><td align="center"><img src="docs/screenshots/desktop/12-post-detail.png" width="420" alt="Post details"><br><sub>Post details</sub></td></tr>
</table>

### Phone

<table>
<tr><td align="center"><img src="docs/screenshots/phone/01-login.png" width="220" alt="Login"><br><sub>Login</sub></td><td align="center"><img src="docs/screenshots/phone/05-lost-found.png" width="220" alt="Lost & Found"><br><sub>Lost & Found</sub></td><td align="center"><img src="docs/screenshots/phone/07-dashboard.png" width="220" alt="Dashboard"><br><sub>Dashboard</sub></td></tr>
</table>

## 6. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, TanStack Query |
| Forms and UI | React Hook Form, Zod, Framer Motion, Lucide |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| External services | Brevo (email), ImgBB (images) |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest |
| Hosting | Vercel (client), Render (API) |

## 7. Architecture

### 7.1 System overview

```mermaid
flowchart LR
    U([Student<br/>phone or desktop]) --> C[React client<br/>Vercel]
    C -->|HTTPS REST + JWT| A[Express API<br/>Render]
    A --> D[(MongoDB Atlas)]
    A -->|OTP email| M[Brevo]
    A -->|Image upload| I[ImgBB]
    C -.->|Loads images| I
```

The browser never sees the ImgBB or Brevo keys. Both services are called only by the API.

### 7.2 Backend layers

```mermaid
flowchart TD
    R[Request] --> MW[Helmet, CORS, JSON parser]
    MW --> RT[Routes]
    RT --> AU[Auth and rate limit middleware]
    AU --> CT[Controllers]
    CT --> V[Zod validators]
    CT --> S[Services]
    S --> MD[Mongoose models]
    MD --> DB[(MongoDB)]
    S --> EX[Brevo and ImgBB]
    CT -. errors .-> EH[Central error handler]
```

| Layer | Responsibility |
|---|---|
| Routes | Map URLs to controllers and attach middleware |
| Controllers | Validate input and send the response |
| Services | Business rules, ownership checks, database calls |
| Models | Schemas, constraints and indexes |

### 7.3 Frontend layers

```mermaid
flowchart TD
    P[Pages] --> CP[Components]
    P --> Q[TanStack Query cache]
    P --> CX[Auth and Toast context]
    Q --> L[API helpers in lib]
    L --> API[Express API]
```

### 7.4 Sign-up flow

```mermaid
sequenceDiagram
    actor S as Student
    participant C as Client
    participant A as API
    participant D as MongoDB
    participant B as Brevo
    S->>C: Enter details
    C->>A: POST /auth/register/request-otp
    A->>D: Save pending sign-up with hashed OTP
    A->>B: Send OTP email
    S->>C: Enter OTP
    C->>A: POST /auth/register/verify
    A->>D: Check OTP and create user
    A-->>C: JWT token and user
```

### 7.5 Publishing a post with a photo

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant I as ImgBB
    participant D as MongoDB
    C->>C: Resize photo
    C->>A: POST /uploads/image
    A->>I: Upload with expiry
    I-->>A: Image URL
    A-->>C: URL
    C->>A: POST /posts
    A->>A: Validate by category
    A->>D: Save post
    A-->>C: Post created
```

### 7.6 Post and request lifecycle

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Publish
    ACTIVE --> ACTIVE : Owner edits
    ACTIVE --> DONE : Owner marks done
    DONE --> [*]
```

```mermaid
stateDiagram-v2
    [*] --> PENDING : Student asks to join
    PENDING --> ACCEPTED : Owner accepts
    PENDING --> REJECTED : Owner rejects or closes the team
```

### 7.7 Design decisions

- **Cursor pagination** on creation time and ID keeps infinite scroll stable when new posts arrive.
- **One category rule set**, mirrored in client and server, controls which fields are shown and stored.
- **Atomic updates** filter by owner and status, so a closed post cannot be edited.
- **Stateless sessions** use JWT. A password reset invalidates older tokens.

## 8. Database Design

```mermaid
erDiagram
    USER ||--o{ POST : owns
    USER |o--o{ POST : "is tagged in"
    USER ||--o{ LOSTFOUNDPOST : owns
    USER ||--o{ TEAMPOST : owns
    USER ||--o{ TEAMREQUEST : sends
    TEAMPOST ||--o{ TEAMREQUEST : receives

    USER {
        string name
        string email UK
        string passwordHash
        string department
        number year
    }
    POST {
        string type
        string category
        string title
        number price
        string imageUrl
        string status
        objectId owner FK
        objectId counterparty FK
    }
    LOSTFOUNDPOST {
        string kind
        string itemName
        string place
        date eventDate
        string status
        objectId owner FK
    }
    TEAMPOST {
        string hackathonName
        date eventDate
        number spotsNeeded
        string mode
        string status
        objectId owner FK
    }
    TEAMREQUEST {
        objectId team FK
        objectId applicant FK
        string contact
        string status
    }
```

`PendingSignup` and `PasswordReset` hold hashed OTPs and are removed automatically after expiry. One student can send only one request to a team.

## 9. API Reference

Base URL: `/api/v1`. Routes marked 🔒 need `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API and database status |
| POST | `/auth/register/request-otp` | Start sign-up |
| POST | `/auth/register/verify` | Verify OTP and create account |
| POST | `/auth/register/resend-otp` | Resend OTP |
| POST | `/auth/login` | Log in |
| POST | `/auth/forgot-password` | Send reset OTP |
| POST | `/auth/reset-password` | Set new password |
| GET | `/auth/me` 🔒 | Current user |
| POST | `/uploads/image` 🔒 | Upload an image (up to 1.5 MB after resizing) |
| GET | `/posts` 🔒 | Feed: `section`, `type`, `category`, `free`, `q`, `cursor`, `limit` |
| POST | `/posts` 🔒 | Create post |
| GET | `/posts/mine` 🔒 | My posts |
| GET | `/posts/:id` 🔒 | Post details |
| PATCH | `/posts/:id` 🔒 | Edit post |
| POST | `/posts/:id/done` 🔒 | Mark done |
| GET | `/users/me/stats` 🔒 | Dashboard statistics |
| GET | `/users/me/history` 🔒 | History: `tab` is `bought`, `sold` or `fulfilled` |
| GET | `/lost-found` 🔒 | Feed: `kind`, `category`, `q`, `cursor`, `limit` |
| POST | `/lost-found` 🔒 | Create post |
| GET | `/lost-found/mine` 🔒 | My posts |
| GET | `/lost-found/:id` 🔒 | Details |
| PATCH | `/lost-found/:id` 🔒 | Edit post |
| POST | `/lost-found/:id/done` 🔒 | Mark done |
| GET | `/teams` 🔒 | Feed: `q`, `skill`, `mode`, `cursor`, `limit` |
| POST | `/teams` 🔒 | Create team |
| GET | `/teams/mine` 🔒 | My teams |
| GET | `/teams/requests/mine` 🔒 | My join requests |
| GET | `/teams/:id` 🔒 | Team details |
| PATCH | `/teams/:id` 🔒 | Edit team |
| POST | `/teams/:id/requests` 🔒 | Request to join |
| GET | `/teams/:id/requests` 🔒 | View requests (owner) |
| PATCH | `/teams/:id/requests/:requestId` 🔒 | Accept or reject (owner) |
| POST | `/teams/:id/done` 🔒 | Close team (owner) |

## 10. Project Structure

```text
ReCircle/
├── client/                                       # React single-page application
│   ├── public/                                   # Static assets
│   │   ├── ewaste/                               # Sample device photos and credits
│   │   └── favicon.svg                           # App icon
│   ├── src/                                      # Application source
│   │   ├── components/                           # Reusable UI
│   │   │   ├── art/                              # Fallback artwork
│   │   │   │   └── DeviceArt.jsx                 # Category artwork when a post has no photo
│   │   │   ├── auth/                             # Login and sign-up UI
│   │   │   │   ├── AuthLayout.jsx                # Shared auth page layout
│   │   │   │   ├── AuthLoader.jsx                # Session loading screen
│   │   │   │   ├── AuthMosaic.jsx                # Photo mosaic on auth pages
│   │   │   │   ├── formStyles.js                 # Shared form styles
│   │   │   │   └── PasswordInput.jsx             # Password field with show/hide
│   │   │   ├── dashboard/                        # Dashboard widgets
│   │   │   │   ├── DashboardUI.jsx               # Dashboard building blocks
│   │   │   │   ├── HistoryList.jsx               # Bought, sold and fulfilled list
│   │   │   │   ├── ImpactCard.jsx                # E-waste estimate card
│   │   │   │   ├── ListStates.jsx                # Loading, empty and error states
│   │   │   │   ├── MyPostsList.jsx               # User's own posts
│   │   │   │   ├── StatsPanel.jsx                # Activity statistics
│   │   │   │   └── ThemeSwitcher.jsx             # Colour theme picker
│   │   │   ├── detail/                           # Detail pages
│   │   │   │   └── DetailLayout.jsx              # Shared detail layout
│   │   │   ├── feed/                             # Feeds and cards
│   │   │   │   ├── FeedFilters.jsx               # Search and filter controls
│   │   │   │   ├── FeedLayout.jsx                # Feed grid and pagination
│   │   │   │   ├── FeedSkeleton.jsx              # Loading placeholders
│   │   │   │   ├── FeedStates.jsx                # Empty and error states
│   │   │   │   ├── LostFoundCard.jsx             # Lost & Found card
│   │   │   │   ├── PostCard.jsx                  # E-waste and Study card
│   │   │   │   └── TeamCard.jsx                  # Team card
│   │   │   ├── layout/                           # App frame and navigation
│   │   │   │   ├── AppShell.jsx                  # Page shell
│   │   │   │   ├── BottomNav.jsx                 # Mobile bottom navigation
│   │   │   │   ├── CreateMenu.jsx                # Create post menu
│   │   │   │   ├── MobileTopBar.jsx              # Mobile header
│   │   │   │   ├── Navbar.jsx                    # Desktop navigation
│   │   │   │   └── QuickFilterLinks.jsx          # Shortcut filters
│   │   │   ├── post/                             # Post actions
│   │   │   │   └── DoneForm.jsx                  # Mark as done form
│   │   │   ├── ui/                               # Base controls
│   │   │   │   ├── IconButton.jsx                # Icon button
│   │   │   │   ├── ImageUploadField.jsx          # Photo upload or image link
│   │   │   │   ├── RoundedSelect.jsx             # Custom dropdown
│   │   │   │   ├── SectionHeading.jsx            # Page headings
│   │   │   │   └── Toasts.jsx                    # Notifications
│   │   │   ├── PlaceholderPage.jsx               # Simple placeholder screen
│   │   │   └── ProtectedRoute.jsx                # Blocks pages without login
│   │   ├── context/                              # Global state
│   │   │   ├── auth-context.js                   # Auth context object
│   │   │   ├── AuthProvider.jsx                  # Session and user state
│   │   │   ├── toast-context.js                  # Toast context object
│   │   │   └── ToastProvider.jsx                 # Notification state
│   │   ├── hooks/                                # Custom hooks
│   │   │   ├── useAuth.js                        # Access auth state
│   │   │   ├── useCountdown.js                   # OTP resend timer
│   │   │   └── useToast.js                       # Show notifications
│   │   ├── lib/                                  # API calls and helpers
│   │   │   ├── api.js                            # HTTP client and error handling
│   │   │   ├── authSchemas.js                    # Auth form validation
│   │   │   ├── categoryFields.js                 # Category detail rules
│   │   │   ├── constants.js                      # Categories, conditions, departments
│   │   │   ├── impact.js                         # E-waste weight estimate
│   │   │   ├── motion.js                         # Animation presets
│   │   │   ├── postFormat.js                     # Price and time formatting
│   │   │   ├── postsApi.js                       # Post API calls
│   │   │   ├── postSchemas.js                    # Post form validation
│   │   │   ├── queryClient.js                    # TanStack Query setup
│   │   │   ├── redirect.js                       # Safe post-login redirect
│   │   │   ├── simpleFeaturesApi.js              # Lost & Found, Team and upload calls
│   │   │   └── theme.js                          # Theme selection and storage
│   │   ├── pages/                                # One file per screen
│   │   │   ├── CreateLostFound.jsx               # Create or edit Lost & Found
│   │   │   ├── CreatePost.jsx                    # Create or edit E-waste and Study posts
│   │   │   ├── CreateTeam.jsx                    # Create or edit a team
│   │   │   ├── Dashboard.jsx                     # User dashboard
│   │   │   ├── ForgotPassword.jsx                # Password reset
│   │   │   ├── Home.jsx                          # E-waste feed
│   │   │   ├── Login.jsx                         # Login
│   │   │   ├── LostFoundDetail.jsx               # Lost & Found details
│   │   │   ├── LostFoundFeed.jsx                 # Lost & Found feed
│   │   │   ├── NotFound.jsx                      # 404 page
│   │   │   ├── PostDetail.jsx                    # Post details
│   │   │   ├── Register.jsx                      # Sign up with OTP
│   │   │   ├── Study.jsx                         # Study material feed
│   │   │   ├── TeamDetail.jsx                    # Team details and requests
│   │   │   └── TeamsFeed.jsx                     # Team feed
│   │   ├── App.jsx                               # Route table
│   │   ├── index.css                             # Global styles
│   │   ├── main.jsx                              # App bootstrap and providers
│   │   └── themes.css                            # Teal, violet and rose colour themes
│   ├── .env.example                              # Client environment template
│   ├── eslint.config.js                          # Lint rules
│   ├── index.html                                # HTML entry point
│   ├── package-lock.json                         # Locked dependency versions
│   ├── package.json                              # Client dependencies and scripts
│   ├── vercel.json                               # SPA rewrite rule for Vercel
│   └── vite.config.js                            # Vite build config
├── docs/                                         # Design notes and screenshots
│   ├── screenshots/                              # Desktop and phone screenshots
│   ├── DESIGN.md                                 # UI design notes
│   └── SPEC.md                                   # Initial planning specification
├── server/                                       # Express REST API
│   ├── src/                                      # API source
│   │   ├── config/                               # Configuration
│   │   │   ├── db.js                             # MongoDB connection
│   │   │   └── env.js                            # Environment validation
│   │   ├── controllers/                          # Request handlers
│   │   │   ├── auth.controller.js                # Auth handlers
│   │   │   ├── health.controller.js              # Health check
│   │   │   ├── post.controller.js                # Post handlers
│   │   │   ├── simpleFeature.controller.js       # Lost & Found and Team handlers
│   │   │   ├── upload.controller.js              # Image upload handler
│   │   │   └── user.controller.js                # Stats and history handlers
│   │   ├── middlewares/                          # Cross-cutting logic
│   │   │   ├── auth.middleware.js                # JWT verification
│   │   │   ├── errorHandler.js                   # Consistent error responses
│   │   │   └── rateLimiters.js                   # Request limits
│   │   ├── models/                               # Mongoose schemas
│   │   │   ├── LostFoundPost.js                  # Lost or found item
│   │   │   ├── PasswordReset.js                  # Pending password reset
│   │   │   ├── PendingSignup.js                  # Sign-up awaiting OTP
│   │   │   ├── Post.js                           # E-waste or Study post
│   │   │   ├── TeamPost.js                       # Hackathon team
│   │   │   ├── TeamRequest.js                    # Join request
│   │   │   └── User.js                           # Student account
│   │   ├── routes/                               # URL to controller mapping
│   │   │   ├── auth.routes.js                    # /auth
│   │   │   ├── health.routes.js                  # /health
│   │   │   ├── index.js                          # Mounts all routers
│   │   │   ├── posts.routes.js                   # /posts
│   │   │   ├── simpleFeatures.routes.js          # /lost-found and /teams
│   │   │   ├── uploads.routes.js                 # /uploads
│   │   │   └── users.routes.js                   # /users
│   │   ├── services/                             # Business logic
│   │   │   ├── auth.service.js                   # OTP, login, reset
│   │   │   ├── mail.service.js                   # Brevo email
│   │   │   ├── post.service.js                   # Posts, stats, history
│   │   │   ├── simpleFeature.service.js          # Lost & Found and Teams
│   │   │   └── upload.service.js                 # ImgBB upload
│   │   ├── utils/                                # Shared helpers
│   │   │   ├── AppError.js                       # Application error class
│   │   │   ├── asyncHandler.js                   # Async error wrapper
│   │   │   ├── categoryFields.js                 # Category detail rules
│   │   │   ├── escapeRegex.js                    # Safe search text (other features)
│   │   │   ├── escapeRegExp.js                   # Safe search text (posts)
│   │   │   ├── otp.js                            # OTP generation and hashing
│   │   │   └── postConstants.js                  # Post enums and limits
│   │   ├── validators/                           # Zod request validation
│   │   │   ├── auth.validator.js                 # Auth inputs
│   │   │   ├── post.validator.js                 # Post inputs and cursors
│   │   │   ├── simpleFeature.validator.js        # Lost & Found and Team inputs
│   │   │   └── upload.validator.js               # Image type and size
│   │   ├── app.js                                # Express app and middleware
│   │   └── index.js                              # Connects database and starts server
│   ├── tests/                                    # Jest and Supertest tests
│   │   ├── helpers/                              # Test database helpers
│   │   │   ├── testDb.js                         # Connect and clear test database
│   │   │   └── testEnv.js                        # Refuses unsafe test databases
│   │   ├── auth.test.js
│   │   ├── authForgotPassword.test.js
│   │   ├── authLogin.test.js
│   │   ├── authOtp.test.js
│   │   ├── authResendOtp.test.js
│   │   ├── categoryFields.test.js
│   │   ├── errorHandler.test.js
│   │   ├── globalSetup.js                        # Test startup checks
│   │   ├── otpRateLimit.test.js
│   │   ├── postEdits.test.js
│   │   ├── postImageUrl.test.js
│   │   ├── posts.test.js
│   │   ├── postsDetail.test.js
│   │   ├── postsDone.test.js
│   │   ├── postSections.test.js
│   │   ├── postsFilters.test.js
│   │   ├── postsMineHistory.test.js
│   │   ├── postsRateLimit.test.js
│   │   ├── publishBugs.test.js
│   │   ├── rateLimit.test.js
│   │   ├── simpleFeatures.test.js
│   │   ├── uploads.test.js
│   │   └── userStats.test.js
│   ├── .env.example                              # Server environment template
│   ├── eslint.config.js                          # Lint rules
│   ├── jest.config.js                            # Test config
│   ├── package-lock.json                         # Locked dependency versions
│   └── package.json                              # Server dependencies and scripts
├── .gitignore                                    # Files kept out of Git
├── README.md                                     # Project documentation
└── render.yaml                                   # Render deployment config for the API
```

## 11. Setup

**Requirements:** Node.js 20.19 or newer and a MongoDB database.

```bash
git clone https://github.com/<your-username>/ReCircle.git
cd ReCircle

# Terminal 1: API
cd server
npm install
cp .env.example .env
npm run dev

# Terminal 2: client
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### Server variables

| Variable | Description |
|---|---|
| `NODE_ENV`, `PORT` | Environment and API port (default `5000`) |
| `MONGO_URI` | Database connection string (required) |
| `MONGO_URI_TEST` | Test database; name must end with `_test` |
| `JWT_SECRET` | At least 32 characters (required) |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed origins, comma-separated |
| `ALLOWED_EMAIL_DOMAINS` | Empty allows any email |
| `DNS_SERVERS` | Optional custom DNS servers |
| `BREVO_API_KEY`, `MAIL_FROM_EMAIL` | Required in production |
| `MAIL_FROM_NAME` | Sender name (default `ReCircle`) |
| `IMGBB_API_KEY` | Enables photo uploads |
| `IMGBB_EXPIRATION_SECONDS` | Image lifetime (default `2419200`) |

The client needs `VITE_API_URL=http://localhost:5000/api/v1`. In development, the OTP is printed in the server console when no Brevo key is set.

## 12. Testing

```bash
cd server && npm test && npm run lint
cd ../client && npm run lint && npm run build
```

The server tests cover authentication, OTP limits, posts, edits, uploads, category rules, teams, Lost & Found and statistics. Use a separate test database, because the tests clear it.

## 13. Deployment

**API (Render):** create the service from this repository using `render.yaml`, then set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL` and `IMGBB_API_KEY`. The health check path is `/api/v1/health`.

**Client (Vercel):** set the root directory to `client`, set `VITE_API_URL` to your Render URL ending in `/api/v1`, and add the Vercel URL to `CLIENT_URL` on Render.

## 14. Program Outcomes Mapping

| PO | Outcome | How this project addresses it |
|---|---|---|
| PO1 | Engineering knowledge | Web, database and networking concepts applied in a MERN application |
| PO2 | Problem analysis | Campus reuse, lost item and team search problems broken into modules |
| PO3 | Design and development of solutions | Layered API, responsive client and category-based forms |
| PO4 | Investigation of complex problems | Publishing bugs reproduced, fixed and covered by tests |
| PO5 | Modern tool usage | React, Express, MongoDB, Git, Jest, Vercel and Render |
| PO6 | Engineer and society | A shared, low-cost exchange for students |
| PO7 | Environment and sustainability | Device reuse and an e-waste estimate |
| PO8 | Ethics | Contact privacy, hashed passwords and credited images |
| PO10 | Communication | Documentation, diagrams and API reference |
| PO12 | Life-long learning | Adopting current versions of the stack and hosting tools |

PO9 (individual and team work) and PO11 (project management and finance) depend on how the project was organised, so they are not claimed here.

## 15. Limitations and Future Scope

**Current limitations:** no in-app chat or payments, no notifications, no moderation panel, uploaded images expire, and Team posts have no image.

**Future scope:** notifications for join requests, a report and moderation system, saved posts, and longer image storage.

---

**Image credits:** sample device photos are from Unsplash. See [`CREDITS.txt`](client/public/ewaste/CREDITS.txt).
