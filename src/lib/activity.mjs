import { db, profiles } from "./db.mjs";
import { discover } from "./circles.mjs";

export function circlesFor(id, people) {
  const saved = db
    .prepare(
      `SELECT c.* FROM circles c JOIN circle_members m ON c.id=m.circle
 WHERE m.student=? ORDER BY c.id DESC`,
    )
    .all(id);
  const members = db.prepare(
    "SELECT student,skill,decision FROM circle_members WHERE circle=? ORDER BY position",
  );
  const seen = new Set(saved.map((c) => c.trio));
  return {
    saved: saved.map((c) => ({ ...c, members: members.all(c.id) })),
    suggestions: discover(id, people).filter((c) => !seen.has(c.trio)),
  };
}

export function exchangesFor(id) {
  const exchanges = db
    .prepare(
      "SELECT * FROM exchanges WHERE sender=? OR recipient=? ORDER BY updated DESC,id DESC",
    )
    .all(id, id);
  const lessons = db.prepare(
    "SELECT * FROM lessons WHERE exchange=? ORDER BY starts DESC",
  );
  const reviews = db.prepare(
    "SELECT author,stars FROM reviews WHERE exchange=?",
  );
  return exchanges.map((e) => ({
    ...e,
    lessons: lessons.all(e.id),
    reviews: reviews.all(e.id),
  }));
}

export function reputation(id) {
  const { completed, partners } = db
    .prepare(
      `SELECT count(*) completed,count(distinct case when sender=? then recipient else sender end) partners
 FROM exchanges WHERE status='completed' AND (sender=? OR recipient=?)`,
    )
    .get(id, id, id);
  const reviews = db
    .prepare(
      `SELECT name,stars,feedback FROM reviews JOIN students ON students.id=reviews.author WHERE recipient=? ORDER BY created DESC`,
    )
    .all(id);
  const average = reviews.length
    ? reviews.reduce((n, r) => n + r.stars, 0) / reviews.length
    : null;
  const badges = [];
  if (completed) badges.push("First Exchange");
  if (completed >= 3) badges.push("Active Learner");
  if (reviews.length >= 3 && average >= 4) badges.push("Skill Mentor");
  if (partners >= 5) badges.push("Community Contributor");
  return { completed, reviews, average, badges };
}

// Called within the route handler's immediate transaction.
export function recordActivity(action, b, id, { check, number, text }) {
  if (action === "circle") {
    const match = discover(id, profiles()).find((c) => c.trio === b.trio);
    check(
      match && JSON.stringify(match.members) === b.flow,
      "Skills have changed. Refresh your circles.",
      409,
    );
    const circle = db
      .prepare("INSERT OR IGNORE INTO circles(trio) VALUES(?)")
      .run(match.trio);
    check(circle.changes, "This circle already exists.", 409);
    const add = db.prepare("INSERT INTO circle_members VALUES(?,?,?,?,?)");
    match.members.forEach((m, i) =>
      add.run(
        circle.lastInsertRowid,
        m.student,
        i,
        m.skill,
        i === 0 ? "accepted" : "pending",
      ),
    );
    return;
  }
  const key = number(b.id);
  if (action === "vote") {
    check(
      ["accepted", "declined"].includes(b.status),
      "Choose accept or decline.",
    );
    const result = db
      .prepare(
        `UPDATE circle_members SET decision=? WHERE student=? AND circle=? AND decision='pending'
    AND EXISTS(SELECT 1 FROM circles WHERE id=? AND status='pending')`,
      )
      .run(b.status, id, key, key);
    check(result.changes, "No pending invitation.", 403);
    const circle = db
      .prepare(
        `UPDATE circles SET status=CASE WHEN ?='declined' THEN 'declined'
   WHEN (SELECT count(*) FROM circle_members WHERE circle=? AND decision='accepted')=3 THEN 'active'
   ELSE 'pending' END WHERE id=? RETURNING status`,
      )
      .get(b.status, key, key);
    return circle.status === "active" ? { milestone: "circle" } : undefined;
  }
  const e = db
    .prepare("SELECT * FROM exchanges WHERE id=? AND (sender=? OR recipient=?)")
    .get(key, id, id);
  check(e, "Exchange unavailable.", 403);
  const partner = e.sender === id ? e.recipient : e.sender;
  if (action === "review") {
    check(e.status === "completed", "Complete the exchange first.", 403);
    const saved = db
      .prepare("INSERT OR IGNORE INTO reviews VALUES(?,?,?,?,?,?)")
      .run(
        key,
        id,
        partner,
        number(b.stars, 5),
        text(b.feedback ?? "", "Feedback", 600),
        Date.now(),
      );
    check(saved.changes, "You already reviewed this exchange.", 409);
  } else {
    check(
      e.status === "accepted",
      "Only accepted exchanges can be scheduled.",
      403,
    );
    if (action === "lesson") {
      const starts = number(b.starts, 8640000000000000);
      check(starts > Date.now(), "Choose a future date and time.");
      check(["online", "in-person"].includes(b.mode), "Select a meeting mode.");
      const place = text(b.place, "Link or location", 500, 1);
      if (b.mode === "online")
        check(
          URL.canParse(place) && /^https?:\/\//i.test(place),
          "Enter a valid HTTP or HTTPS link.",
        );
      const saved = db
        .prepare(
          "INSERT OR IGNORE INTO lessons(exchange,proposer,starts,minutes,mode,place,notes) VALUES(?,?,?,?,?,?,?)",
        )
        .run(
          key,
          id,
          starts,
          number(b.minutes, 480),
          b.mode,
          place,
          text(b.notes ?? "", "Notes", 600),
        );
      check(saved.changes, "Respond to the pending session first.", 409);
    } else {
      check(
        ["confirmed", "declined"].includes(b.status),
        "Choose confirm or decline.",
      );
      const saved = db
        .prepare(
          `UPDATE lessons SET status=? WHERE id=? AND exchange=? AND proposer=? AND status='pending'
       AND (starts>? OR ?='declined')`,
        )
        .run(b.status, number(b.lesson), key, partner, Date.now(), b.status);
      check(
        saved.changes,
        "Only the invited student can respond. Past sessions can only be declined.",
        403,
      );
    }
  }
  db.prepare("UPDATE exchanges SET updated=? WHERE id=?").run(Date.now(), key);
}
