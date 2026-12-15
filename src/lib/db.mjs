import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { randomBytes, scryptSync } from "node:crypto";

mkdirSync("data", { recursive: true });
export const db = new Database(
  process.env.SKILLLOOP_DB || "data/skillloop.sqlite",
);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS students(
 id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
 name TEXT NOT NULL, university TEXT DEFAULT '', department TEXT DEFAULT '',
 semester INTEGER DEFAULT 1, bio TEXT DEFAULT '', avatar INTEGER DEFAULT 0,
 teach TEXT DEFAULT '[]', learn TEXT DEFAULT '[]');
CREATE TABLE IF NOT EXISTS sessions(
 token TEXT PRIMARY KEY, student INTEGER REFERENCES students, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS exchanges(
 id INTEGER PRIMARY KEY, sender INTEGER NOT NULL REFERENCES students,
 recipient INTEGER NOT NULL REFERENCES students, offer TEXT NOT NULL, want TEXT NOT NULL,
 message TEXT DEFAULT '', status TEXT DEFAULT 'pending' CHECK(status IN ('pending','accepted','completed','rejected')),
 updated INTEGER NOT NULL, CHECK(sender!=recipient));
CREATE UNIQUE INDEX IF NOT EXISTS active_pair ON exchanges(min(sender,recipient),max(sender,recipient))
 WHERE status IN ('pending','accepted');
`);
export function hash(password, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
const people = [
  [
    "Maya Chen",
    "Visual Design",
    "UI Design,Figma",
    "Python,Photography",
    "I design apps for student clubs and love sharing my Figma workflow.",
  ],
  [
    "Alex Rivera",
    "Computer Science",
    "Python,Photography",
    "UI Design,Figma",
    "I build small Python tools and shoot street portraits on weekends.",
  ],
  [
    "Sara Ahmed",
    "Media Studies",
    "Photography,Video Editing",
    "Figma,Writing",
    "Campus photographer looking to improve my visual storytelling.",
  ],
  [
    "Ethan Brooks",
    "Software Engineering",
    "Web Development,JavaScript",
    "UI Design,Spanish",
    "Let’s build your first portfolio site together.",
  ],
  [
    "Nina Patel",
    "Music",
    "Guitar,Music Theory",
    "Photography,Python",
    "I play rhythm guitar in a student band. Beginners welcome!",
  ],
  [
    "Daniel Kim",
    "Mathematics",
    "Calculus,Statistics",
    "Guitar,UI Design",
    "I help first years make sense of derivatives and data.",
  ],
  [
    "Olivia James",
    "Modern Languages",
    "Spanish,French",
    "Python,Writing",
    "I run a weekly conversation circle at the library.",
  ],
  [
    "Leo Park",
    "Data Science",
    "Python,Excel",
    "Figma,Calculus",
    "Happy to teach data cleaning with real examples.",
  ],
  [
    "Amelia Davis",
    "English",
    "Writing,Public Speaking",
    "Photography,Spanish",
    "Debate coach and editor of our student paper.",
  ],
  [
    "Omar Ali",
    "Fine Arts",
    "Illustration,Graphic Design",
    "Web Development,Python",
    "I sketch campus life and design gig posters.",
  ],
  [
    "Sofia Rossi",
    "Business",
    "Marketing,Excel",
    "UI Design,Public Speaking",
    "I manage social media for our entrepreneurship society.",
  ],
  [
    "Ben Wilson",
    "Music",
    "Piano,Guitar",
    "Video Editing,Spanish",
    "Classically trained pianist learning to record covers.",
  ],
  [
    "Zara Malik",
    "Computer Science",
    "Python,JavaScript",
    "UI Design,Figma",
    "I mentor our coding club and enjoy pair programming.",
  ],
  [
    "Noah Wright",
    "Film",
    "Video Editing,Photography",
    "Figma,Guitar",
    "I make short documentaries with friends.",
  ],
  [
    "Grace Li",
    "Design",
    "Figma,UI Design",
    "Python,Photography",
    "Let’s practice prototyping and usability testing.",
  ],
  [
    "Lucas Silva",
    "Economics",
    "Statistics,Spanish",
    "Excel,Piano",
    "Bilingual tutor interested in economic modeling.",
  ],
];
db.transaction(() => {
  if (db.pragma("user_version", { simple: true }) >= 1) return;
  const insert = db.prepare(
    "INSERT INTO students(name,department,teach,learn,bio,email,password,university,semester,avatar) VALUES(?,?,?,?,?,?,?,?,?,?)",
  );
  people.forEach(([name, dept, t, l, bio], i) =>
    insert.run(
      name,
      dept,
      JSON.stringify(t.split(",")),
      JSON.stringify(l.split(",")),
      bio,
      name.split(" ")[0].toLowerCase() + "@skillloop.test",
      hash(i < 2 ? "SkillLoop123" : randomBytes(32)),
      ["Westbridge University", "Lakeview College", "Northfield University"][
        i % 3
      ],
      (i % 8) + 1,
      i + 1,
    ),
  );
  const examples = [
    [3, 1, "Photography", "Figma", "pending"],
    [1, 8, "Figma", "Python", "accepted"],
    [1, 14, "Figma", "Photography", "completed"],
    [1, 4, "UI Design", "JavaScript", "rejected"],
    [15, 2, "UI Design", "Python", "pending"],
    [2, 9, "Photography", "Writing", "completed"],
    [1, 13, "UI Design", "Python", "pending"],
  ];
  examples.forEach(([a, b, t, l, s], i) =>
    db
      .prepare(
        "INSERT INTO exchanges(sender,recipient,offer,want,status,message,updated) VALUES(?,?,?,?,?,?,?)",
      )
      .run(
        a,
        b,
        t,
        l,
        s,
        "Would you like to meet at the library this week?",
        Date.now() - 3600000 * (i + 1),
      ),
  );
  db.pragma("user_version = 1");
}).immediate();

export function student(token) {
  return db
    .prepare("SELECT student FROM sessions WHERE token=? AND expires>?")
    .get(token || "", Date.now())?.student;
}
export function profiles() {
  return db
    .prepare(
      "SELECT id,name,department,university,semester,bio,avatar,teach,learn FROM students",
    )
    .all()
    .map((p) => ({
      ...p,
      teach: JSON.parse(p.teach),
      learn: JSON.parse(p.learn),
    }));
}
