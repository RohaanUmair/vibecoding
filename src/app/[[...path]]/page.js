import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db, profiles, student } from "@/lib/db.mjs";
import { circlesFor, exchangesFor, reputation } from "@/lib/activity.mjs";
import { rank } from "@/lib/matches";
import App from "@/components/App";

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
  if (
    ![
      "home",
      "register",
      "login",
      "explore",
      "profile",
      "edit",
      "dashboard",
      "matches",
      "circles",
      "exchanges",
    ].includes(view)
  )
    notFound();
  if (
    !id &&
    !(
      ["home", "register", "login", "explore"].includes(view) ||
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
