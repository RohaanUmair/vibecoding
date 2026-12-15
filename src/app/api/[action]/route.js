import { db, hash, student } from "@/lib/db.mjs";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { recordActivity, reputation } from "@/lib/activity.mjs";
import { avatarCount } from "@/lib/avatars";

function check(valid, error, status = 400) {
  if (!valid) throw Response.json({ error }, { status });
}
function text(value, label, max, min = 0) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.trim().length <= max,
    `${label} must be ${min}–${max} characters.`,
  );
  return value.trim();
}
function list(value) {
  const items = text(value, "Skill list", 500)
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  check(
    items.length <= 12 && items.every((x) => x.length <= 40),
    "Use up to 12 skills of 40 characters each.",
  );
  return JSON.stringify([
    ...new Map(items.map((x) => [x.toLowerCase(), x])).values(),
  ]);
}
function number(value, max = Number.MAX_SAFE_INTEGER, min = 1) {
  const n = Number(value);
  check(Number.isSafeInteger(n) && n >= min && n <= max, "Invalid number.");
  return n;
}
function authenticate(action, b) {
  const email = text(b.email, "Email", 254, 5).toLowerCase();
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email.");
  check(
    typeof b.password === "string" &&
      b.password.length >= 8 &&
      b.password.length <= 128,
    "Use 8–128 characters for your password.",
  );
  if (action === "register") {
    const name = text(b.name, "Name", 70, 2);
    return db
      .prepare(
        "INSERT INTO students(name,email,password,avatar) VALUES(?,?,?,?)",
      )
      .run(name, email, hash(b.password), number(b.avatar ?? 1, avatarCount))
      .lastInsertRowid;
  }
  const p = db
    .prepare("SELECT id,password FROM students WHERE email=?")
    .get(email);
  const candidate = hash(b.password, p?.password.split(":")[0]);
  check(
    p && timingSafeEqual(Buffer.from(candidate), Buffer.from(p.password)),
    "Incorrect email or password.",
    401,
  );
  return p.id;
}
function update(action, b, id) {
  switch (action) {
    case "circle":
    case "vote":
    case "lesson":
    case "respond":
    case "review":
      return recordActivity(action, b, id, { check, number, text });
    case "profile":
      db.prepare(
        "UPDATE students SET name=?,university=?,department=?,semester=?,bio=?,avatar=?,teach=?,learn=? WHERE id=?",
      ).run(
        text(b.name, "Name", 70, 2),
        text(b.university, "University", 100, 2),
        text(b.department, "Department", 80, 2),
        number(b.semester, 20),
        text(b.bio, "Bio", 500),
        number(b.avatar, avatarCount),
        list(b.teach),
        list(b.learn),
        id,
      );
      break;
    case "request": {
      const target = number(b.recipient);
      const skills = db.prepare("SELECT teach FROM students WHERE id=?");
      check(
        target !== id &&
          JSON.parse(skills.get(id).teach).includes(b.offer) &&
          JSON.parse(skills.get(target)?.teach || "[]").includes(b.want),
        "Choose available skills from both profiles.",
      );
      db.prepare(
        "INSERT INTO exchanges(sender,recipient,offer,want,message,updated) VALUES(?,?,?,?,?,?)",
      ).run(
        id,
        target,
        b.offer,
        b.want,
        text(b.message ?? "", "Message", 500),
        Date.now(),
      );
      break;
    }
    case "status": {
      const exchange = number(b.id);
      const previous = b.status === "completed" ? reputation(id).badges : [];
      check(
        ["accepted", "rejected", "completed"].includes(b.status),
        "Invalid status.",
      );
      const result = db
        .prepare(
          `UPDATE exchanges SET status=?,updated=? WHERE id=? AND
 ((status='pending' AND recipient=? AND ? IN ('accepted','rejected')) OR
 (status='accepted' AND ?='completed' AND (sender=? OR recipient=?)))`,
        )
        .run(b.status, Date.now(), exchange, id, b.status, b.status, id, id);
      check(
        result.changes,
        "This action is unavailable. Refresh to check the latest status.",
        403,
      );
      if (b.status === "completed") {
        db.prepare(
          "UPDATE lessons SET status='cancelled' WHERE exchange=? AND status='pending'",
        ).run(exchange);
        return {
          milestone: "exchange",
          badges: reputation(id).badges.filter(
            (badge) => !previous.includes(badge),
          ),
        };
      }
      break;
    }
    default:
      check(false, "Unknown action.", 404);
  }
}
export async function POST(request, { params }) {
  try {
    const { action } = await params;
    const origin = request.headers.get("origin");
    check(
      !origin || new URL(origin).host === request.headers.get("host"),
      "Invalid origin.",
      403,
    );
    check(
      request.headers.get("content-type")?.split(";")[0] === "application/json",
      "Expected JSON.",
    );
    const body = await request.json().catch(() => null);
    check(body && typeof body === "object", "Invalid request.");
    const jar = await cookies();
    const token = jar.get("skillloop")?.value;
    if (action === "login" || action === "register" || action === "logout") {
      const id = action === "logout" ? null : authenticate(action, body);
      db.prepare("DELETE FROM sessions WHERE token=? OR expires<=?").run(
        token || "",
        Date.now(),
      );
      if (id) {
        const key = randomBytes(32).toString("hex");
        const ttl = 604800;
        db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
          key,
          id,
          Date.now() + ttl * 1000,
        );
        jar.set("skillloop", key, {
          httpOnly: true,
          path: "/",
          sameSite: "lax",
          secure: request.nextUrl.protocol === "https:",
          maxAge: ttl,
        });
      } else jar.delete("skillloop");
    } else {
      const id = student(token);
      check(id, "Please log in again.", 401);
      const outcome = db
        .transaction(() => update(action, body, id))
        .immediate();
      return Response.json({ ok: true, ...outcome });
    }
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Response) return error;
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE")
      return Response.json(
        {
          error: error.message.includes("students.email")
            ? "Email already registered."
            : "An active exchange already exists with this student.",
        },
        { status: 409 },
      );
    console.error(error);
    return Response.json(
      { error: "Something went wrong. Please retry." },
      { status: 500 },
    );
  }
}
