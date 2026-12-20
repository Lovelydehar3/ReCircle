# AGENTS.md — Working rules for ReCircle

You are building **ReCircle**, a free campus feed for students for buying, selling, donating and requesting electronics. Time is very short and bugs are expensive, so work in small, verified steps.

## Read first, every session
1. `docs/SPEC.md` — scope, data rules, API contract, acceptance criteria. **Source of truth.**
2. `docs/DESIGN.md` — colours, components, responsive rules.
3. This file.

If anything is unclear or two files disagree, **ask before coding**. Do not guess.

## Stack (fixed, do not change or add without asking)
- Client: React (Vite) + JavaScript, Tailwind CSS v4, React Router, TanStack Query, react-hook-form + zod, lucide-react.
- Server: Node.js + Express + Mongoose (MongoDB Atlas), JWT (Bearer), bcrypt, Zod, helmet, cors, express-rate-limit.
- Tests: Jest + Supertest on the server for auth and the Done rules. Manual checks for UI.
- **Do not add**: TypeScript, Redux, Redis, queues, Socket.io, payment gateways, EcoPoints, events, collectors/recyclers, multi-college support. They are out of scope.
- Any new npm package needs a one-line reason and my approval first.

## How to work
1. **One slice at a time** (S0 to S8 in `docs/SPEC.md`). Never start the next slice before the current one passes its acceptance criteria.
2. **Plan before code.** For each slice, first post a short plan: files to create or change, endpoints, edge cases. Wait for "go".
3. Build vertically: model → validator → service → controller → route → client API function → UI. Then run it.
4. **Verify before saying done.** Run lint and build, start both apps, exercise the feature (curl/Postman for APIs, browser for UI), and check each acceptance bullet. Report what you actually ran and saw. Never claim something works without running it.
5. Keep changes small. Do not refactor unrelated code. Do not rewrite files you were not asked to touch.
6. When a slice is finished, reply with: **what changed (files), how to run/test it, acceptance checklist with pass/fail, known gaps.**

## Debugging protocol
- Reproduce first. Read the actual error and stack trace.
- Find the **root cause** before changing code. No random fixes, no "try this" loops.
- Make the smallest fix, then re-run the failing case and the neighbouring cases.
- If the same fix fails twice, stop and explain what you know and what you don't.

## Backend rules
- Structure: `routes → controllers → services → models`. Controllers stay thin; business rules live in services.
- **Validate every input with Zod** (body, query, params) before use. Never pass `req.body` or `req.query` straight into a Mongo query. Escape user text before building a regex.
- Auth middleware on every route except `/health`, `/auth/register`, `/auth/login`. Check **ownership** for edit, delete and done. Role check for admin routes. Check `isBanned` on every authenticated request.
- Never return `passwordHash`. Never return `contact` from the feed list endpoint.
- Done must be **atomic** (`findOneAndUpdate` with `status: "ACTIVE"` in the filter, 409 if nothing matched).
- Feed uses **cursor pagination** (`createdAt` + `_id`). Never `skip`.
- Consistent error shape `{ message, errors? }` and a central error handler. No stack traces in production responses.
- Secrets only from env. Commit `.env.example`, never `.env`.
- Rate-limit auth routes and post creation.
- Add the indexes listed in the spec.

## Frontend rules
- Follow `docs/DESIGN.md` exactly. Use the TechPlus tokens (black/#111 surfaces, Inter, purple/violet accent). Green is only for FREE and success, red only for errors.
- **Mobile-first.** Check 360, 390, 768 and 1280px. No horizontal scroll. Bottom nav on phones, top navbar on desktop.
- Every list has loading (skeleton), empty and error states. Every form has validation messages, a disabled/loading submit, and a toast on success or failure.
- Server data goes through TanStack Query (`useInfiniteQuery` for the feed with an IntersectionObserver sentinel). No `useEffect` fetching for lists.
- One API client in `src/lib/api.js` that attaches the token and handles 401 by logging out.
- Accessible: labels on inputs, `aria-label` on icon buttons, visible focus rings, semantic elements.
- Do not store anything sensitive in localStorage except the JWT.
- Never render user text with `dangerouslySetInnerHTML`.

## Git rules
- Work on a branch per slice: `feature/s1-auth`, `feature/s2-feed`, and so on. Never commit directly to `main`.
- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`. Small, focused commits.
- Never commit `.env`, `node_modules`, build output or secrets. Keep `.gitignore` correct from the first commit.
- Do not push, open a PR or merge unless I ask.

## Skills
Skills are installed in this repo. Load the relevant one **before** the matching work:
| Work | Skill |
|---|---|
| New UI, pages, components | `frontend-design`, then `web-design-guidelines` to review |
| React code | `vercel-react-best-practices` |
| Responsive layouts | `tailwind-responsive-ui` |
| Express API, auth, middleware | `nodejs-backend-patterns` |
| Schemas, indexes, aggregations | `mongodb-schema-design`, `mongodb-query-optimizer` |
| Any bug or failing test | `systematic-debugging` |
| Branches, commits, PRs | `git-workflow` |

**Precedence:** `docs/SPEC.md` and `docs/DESIGN.md` override any skill. If a skill suggests a different palette, stack or structure, ignore that part.

## Definition of done (every slice)
- [ ] Acceptance criteria in `docs/SPEC.md` all checked
- [ ] Lint and build pass on client and server
- [ ] No console errors or warnings in the browser
- [ ] Works at 360px and 1280px
- [ ] No secrets or debug logs committed
- [ ] Summary posted (changes, how to test, results, known gaps)
