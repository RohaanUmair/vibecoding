import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { profiles, student } from "@/lib/db.mjs";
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
  const exchanges =
    id && ["dashboard", "exchanges", "profile"].includes(view)
      ? exchangesFor(id)
      : [];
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
      category={String(query.category || "")}
    />
  );
}
