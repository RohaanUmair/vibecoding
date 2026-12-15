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

1. Log in as Maya. Open **Smart matches** and select Alex, a 100% match.
2. Offer UI Design for Python, add a meeting suggestion and send the request.
3. In a private browser window, log in as Alex. Open **My exchanges → Incoming** and accept.
4. Refresh Maya’s exchanges. Either student can mark an accepted exchange completed. Only the recipient can accept or reject a pending request. A pair can have one pending or accepted exchange at a time.

## Data and matching

`npm run db:init` and `npm run seed` use the same idempotent initializer as the app. First use creates `data/skillloop.sqlite`, 16 fictional profiles and seven sample exchanges. Rerunning preserves edits and sessions. Use a writable persistent disk. To try a separate demo database, run `SKILLLOOP_DB=data/demo.sqlite npm run dev` on macOS/Linux.

Edit skills as comma-separated names. Matching ignores case and surrounding spaces. Each direction earns up to 50 points based on the proportion of that student's desired skills covered by the other student. Empty lists earn zero. Mutual matches sort ahead of one-way matches, then by score. Category filters use offered skill names.

Pages load data on the server. POST handlers under `/api/[action]` validate mutations. Passwords use salted scrypt. Random, HTTP-only session cookies expire after seven days and use the Secure flag over HTTPS. Demo credentials are public; use this seed for demonstrations.

## Checks and production

```sh
npm run lint
npm run build
npm start
```

Fonts and portrait thumbnails are served locally. Demo portraits: [Random User](https://randomuser.me/photos).
