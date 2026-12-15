import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db, profiles, student } from "@/lib/db.mjs";
import { circlesFor, exchangesFor, reputation } from "@/lib/activity.mjs";
import { rank } from "@/lib/matches";
import App from "@/components/App";

const pages = {
  home: [
    "SkillLoop — Trade skills, not money.",
    "Meet students who want to swap skills. Teach what you know and learn something new for free.",
  ],
  features: [
    "Features",
    "Discover reciprocal matching, three-way Skill Circles, learning sessions and student reviews.",
  ],
  login: [
    "Log in",
    "Sign in to manage your exchanges or try a SkillLoop demo account.",
  ],
  register: [
    "Create an account",
    "Join SkillLoop, choose an avatar and find students to learn with.",
  ],
  explore: [
    "Explore skills",
    "Search the student marketplace by name, skill or teaching category.",
  ],
  matches: [
    "Smart matches",
    "See how your teaching skills and learning goals match other students.",
  ],
  circles: [
    "Skill Circles",
    "Find three-way skill exchanges and respond to circle invitations.",
  ],
  dashboard: [
    "Dashboard",
    "Check incoming requests, upcoming sessions and recommended partners.",
  ],
  exchanges: [
    "My exchanges",
    "Manage requests, schedule sessions, track progress and review your partners.",
  ],
  profile: [
    "Student profile",
    "See teaching skills, learning goals, student reviews and achievements.",
  ],
  edit: [
    "Edit profile",
    "Update your student details, avatar and skills to improve your matches.",
  ],
};

export async function generateMetadata({ params, searchParams }) {
  const view = (await params).path?.[0] || "home";
  if (!Object.hasOwn(pages, view)) return {};
  let [title, description] = pages[view];
  if (view === "edit" && (await searchParams).setup === "1")
    title = "Set up your profile";
  return {
    title: view === "home" ? title : `${title} · SkillLoop`,
    description,
  };
}

export default async function Page({ params, searchParams }) {
  const path = (await params).path || [];
  const view = path[0] || "home";
  const query = await searchParams;
  const id = student((await cookies()).get("skillloop")?.value);
  if (
    path.length > 1 &&
    !(view === "profile" && path.length === 2 && /^\d+$/.test(path[1]))
  )
    notFound();
  if (!Object.hasOwn(pages, view)) notFound();
  if (
    !id &&
    !(
      ["home", "features", "register", "login", "explore"].includes(view) ||
      (view === "profile" && path[1])
    )
  )
    redirect("/login");
  if (id && ["login", "register"].includes(view)) redirect("/dashboard");
  const all = profiles(),
    me = all.find((p) => p.id === id) || null;
  const target = Number(path[1] || id);
  if (view === "profile" && !all.some((p) => p.id === target)) notFound();
  let exchanges = [];
  if (id && ["dashboard", "exchanges"].includes(view))
    exchanges = exchangesFor(id);
  else if (id && ["profile", "explore", "matches"].includes(view)) {
    exchanges = db
      .prepare(
        `SELECT id,sender,recipient,status FROM exchanges
      WHERE (sender=? OR recipient=?) AND status IN ('accepted','pending')`,
      )
      .all(id, id);
  }
  const counts = id
    ? db
        .prepare(
          `SELECT
    (SELECT count(*) FROM exchanges WHERE recipient=? AND status='pending') incoming,
    (SELECT count(*) FROM circle_members m JOIN circles c ON c.id=m.circle
     WHERE m.student=? AND m.decision='pending' AND c.status='pending') invites`,
        )
        .get(id, id)
    : {};
  return (
    <App
      key={path.join("/") + JSON.stringify(query)}
      view={view}
      people={rank(me, all)}
      me={me}
      target={target}
      circles={view === "circles" ? circlesFor(id, all) : null}
      reputation={view === "profile" ? reputation(target) : null}
      exchanges={exchanges}
      counts={counts}
      setup={query.setup === "1"}
      tab={String(query.tab || "")}
      now={new Date().getTime()}
      category={String(query.category || "")}
    />
  );
}
