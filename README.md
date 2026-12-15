# SkillLoop

**Trade skills, not money.** SkillLoop connects students who can teach each other without payments. Built for AIRICE '26 — Air University Karachi Campus.

## Quick start for hackathon judges

Install Git and [Node.js 24 LTS](https://nodejs.org/) (includes npm). Then run:

```sh
git clone https://github.com/RohaanUmair/vibecoding.git
cd vibecoding
npm ci
npm run db:init
npm run dev
```

Open [localhost:3000/login](http://localhost:3000/login) and select **Log in as Maya**. If port 3000 is busy, use the local URL printed in the terminal.

- Open **Smart matches** to see Maya’s 100% match with Alex.
- Open **Skill Circles** to try the three-way exchange with Iris and Kai. See the [demo walkthrough](#demo) for all four accounts.

The database initializes locally with sample data. No `.env` file, API keys or separate database server are required. If npm needs to compile `better-sqlite3`, install Python 3, make and a C++ compiler.

## Features

| Page                                                    | What students can do                                                                                                                                                                                                          |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home `/` and [Features](http://localhost:3000/features) | Explore skill categories, see how exchanges work and follow an illustrated three-student loop.                                                                                                                                |
| `/register`, `/login`                                   | Register with a cartoon avatar, log in, try a demo account or log out.                                                                                                                                                        |
| `/edit?setup=1`                                         | Follow three steps to add teaching skills, choose learning goals and discover partners.                                                                                                                                       |
| `/profile`, `/profile/[id]`, `/edit`                    | Show university, department, semester, bio and skills. Pick from 30 avatars and manage up to 12 skills per list with suggestions, custom entries and removable chips. View completed exchanges, ratings, feedback and badges. |
| `/explore`                                              | Browse the public marketplace, search by name or skill, filter by teaching category, see result counts and request a swap from a student card.                                                                                |
| `/matches`                                              | Compare compatibility percentages, teaching and learning overlaps, mutual and one-sided matches and perfect matches.                                                                                                          |
| `/circles`                                              | Discover graph-based three-way exchanges, see the teaching flow, propose a circle and track votes.                                                                                                                            |
| `/dashboard`                                            | Prioritize requests and invitations, check live statistics, review upcoming sessions and recent activity, and find a recommended partner.                                                                                     |
| `/exchanges`                                            | Manage incoming and outgoing swaps in Needs Action, In Progress, Completed and All. Follow timelines, propose online or in-person sessions, confirm or decline, mark swaps complete and publish star reviews.                 |

The responsive interface includes navigation counts, request dialogs with optional introductions, success and error messages, page transition feedback and reduced-motion support. Visitors can browse the marketplace and individual profiles; personal pages and exchange actions require a session.

## Technology stack

- Next.js 16 App Router, React 19, JavaScript and JSX. Server components load page data; Next.js route handlers validate writes.
- Tailwind CSS 4, CSS modules, Lucide icons and locally hosted Manrope fonts and cartoon avatars.
- Node.js with `better-sqlite3` and SQLite in WAL mode. Parameterized queries, transactions and database constraints protect exchange state. No external services are required at runtime.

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
3. In a private browser window, log in as Alex. Open **My exchanges → Needs Action** and accept Maya’s request.
4. Refresh Maya’s exchanges. Expand **Propose a learning session**, enter a future local time, duration (1–480 minutes), meeting link or location and optional notes. Alex can confirm or decline. Confirmed sessions appear on both dashboards while the exchange is accepted. Times are stored as epoch milliseconds and shown in each browser’s time zone.
5. Either student can mark the exchange completed without scheduling. This cancels unanswered proposals. Each student can publish one 1–5 star review with optional feedback. The progress bar reflects the exchange state, session outcomes and number of reviews.

Only the recipient can accept or reject a pending exchange. A pair can have one pending or accepted exchange at a time. A partial unique index allows one pending session per exchange. Reviews use a composite exchange/author key and the server derives the recipient. Profiles calculate average ratings and completed exchanges from saved activity. Badges: First Exchange (1 completion), Active Learner (3 completions), Skill Mentor (at least 3 ratings averaging 4 or higher), Community Contributor (5 distinct completed partners).

## Data and matching

`npm run db:init` and `npm run seed` use the same idempotent initializer as the app. First use creates `data/skillloop.sqlite`, 18 fictional profiles and seven sample exchanges. The transactional SQLite `user_version` 2 migration adds `circles`, `circle_members`, `lessons`, `reviews` and the two new demo profiles without overwriting existing accounts. Rerunning preserves edits and sessions. Use a writable persistent disk. To try a separate demo database, run `SKILLLOOP_DB=data/demo.sqlite npm run dev` on macOS/Linux.

**Reciprocal matching** (`src/lib/matches.js`): saved skill names are trimmed and deduplicated. Compare them case-insensitively and exclude the signed-in student. Each direction earns up to 50 points based on the fraction of the learner's goals covered by the teacher. Empty lists earn zero. Round the sum to the nearest percentage. Covering two of two goals in one direction and one of two in the other gives 75%. Mutual matches sort ahead of one-way matches, then by score. Category filters use offered skill names. Three-way matching is described under **Try Skill Circles** above.

Pages load data on the server. POST handlers under `/api/[action]` validate mutations. Passwords use salted scrypt. Random, HTTP-only session cookies expire after seven days and use the Secure flag over HTTPS. Demo credentials are public; use this seed for demonstrations.

## Checks and production

```sh
node --test tests/circles.test.mjs
npm run lint
npm run build
npm start
```

Fonts and the 30 cartoon avatars in `public/avatars` are served locally. Students can choose an avatar during registration or change it in Edit profile. The version 3 migration assigns avatars to accounts that previously used initials.

Avatar artwork: [Adventurer by Lisa Wischofsky](https://www.figma.com/community/file/1184595184137881796), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Generated locally using DiceBear with custom colors, features and scaling, then converted to WebP.
