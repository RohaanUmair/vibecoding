# SkillLoop

**Trade skills, not money.** A student skill marketplace built with Next.js App Router, JavaScript, Tailwind CSS and SQLite.

## Run locally

Use Node.js 24 LTS and npm. Run from the project root:

```sh
npm ci
npm run db:init
npm run dev
```

Open [localhost:3000](http://localhost:3000). No API keys or separate database server are needed. If a native `better-sqlite3` binary is unavailable, npm needs Python 3, make and a C++ compiler.

## Demo

Choose a demo button on `/login` or enter these credentials:

| Student     | Email               | Password     |
| ----------- | ------------------- | ------------ |
| Maya Chen   | maya@skillloop.test | SkillLoop123 |
| Alex Rivera | alex@skillloop.test | SkillLoop123 |
| Iris Shah   | iris@skillloop.test | SkillLoop123 |
| Kai Reyes   | kai@skillloop.test  | SkillLoop123 |

### Try Skill Circles

1. As Maya, open **Skill Circles** and propose the loop with Iris and Kai. Maya teaches Iris Figma, Iris teaches Kai Robotics, and Kai teaches Maya Python.
2. Sign in as Iris and accept under **Your circles**. The proposal stays pending with two approvals.
3. Accept as Kai to activate it. Refresh other windows to see the result. A decline closes the proposal instead.

`src/lib/circles.mjs` indexes learners by normalized skill, then builds directed teacher → learner edges. Starting at the signed-in student, it follows two edges and checks for an edge back. Self-edges are excluded. A sorted triple of IDs collapses equivalent groups, preferring more distinct skills. The server recalculates the proposed flow and saves an ordered skill snapshot. A unique trio key prevents repeat proposals, including declined groups. The proposer accepts automatically; only invited students with a pending vote can respond.

### Try a one-to-one exchange

1. Log in as Maya. Open **Smart matches** and select Alex, a 100% match.
2. Offer UI Design for Python, add a meeting suggestion and send the request.
3. In a private browser window, log in as Alex. Open **My exchanges → Incoming** and accept.
4. Refresh Maya’s exchanges. Expand **Propose a learning session**, enter a future local time, duration (1–480 minutes), meeting link or location and optional notes. Alex can confirm or decline. Confirmed sessions appear on both dashboards while the exchange is accepted. Times are stored as epoch milliseconds and shown in each browser’s time zone.
5. Either student can mark the exchange completed without scheduling. This cancels unanswered proposals. Each student can publish one 1–5 star review with optional feedback. The progress bar reflects the exchange state, session outcomes and number of reviews.

Only the recipient can accept or reject a pending exchange. A pair can have one pending or accepted exchange at a time. A partial unique index allows one pending session per exchange. Reviews use a composite exchange/author key and the server derives the recipient. Profiles calculate average ratings and completed exchanges from saved activity. Badges: First Exchange (1 completion), Active Learner (3 completions), Skill Mentor (at least 3 ratings averaging 4 or higher), Community Contributor (5 distinct completed partners).

## Data and matching

`npm run db:init` and `npm run seed` use the same idempotent initializer as the app. First use creates `data/skillloop.sqlite`, 18 fictional profiles and seven sample exchanges. The transactional SQLite `user_version` 2 migration adds `circles`, `circle_members`, `lessons`, `reviews` and the two new demo profiles without overwriting existing accounts. Rerunning preserves edits and sessions. Use a writable persistent disk. To try a separate demo database, run `SKILLLOOP_DB=data/demo.sqlite npm run dev` on macOS/Linux.

Edit skills as comma-separated names. Matching ignores case and surrounding spaces. Each direction earns up to 50 points based on the proportion of that student's desired skills covered by the other student. Empty lists earn zero. Mutual matches sort ahead of one-way matches, then by score. Category filters use offered skill names.

Pages load data on the server. POST handlers under `/api/[action]` validate mutations. Passwords use salted scrypt. Random, HTTP-only session cookies expire after seven days and use the Secure flag over HTTPS. Demo credentials are public; use this seed for demonstrations.

## Checks and production

```sh
node --test tests/circles.test.mjs
npm run lint
npm run build
npm start
```

Fonts and portrait thumbnails are served locally. Demo portraits: [Random User](https://randomuser.me/photos).
