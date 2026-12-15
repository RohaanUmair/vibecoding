"use client";
import { useState, useContext, useTransition } from "react";
import { Toast } from "./Notifications";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Infinity as Loop, ArrowRight, LogOut, Menu, X } from "lucide-react";
import { Landing } from "./Landing";
import Circles from "./Circles";
import { Account, Avatar, Edit } from "./Profiles";
import { Marketplace, Profile, Dashboard, Exchanges } from "./Marketplace";

export default function App(props) {
  const { view, me } = props;
  const router = useRouter();
  const [open, toggle] = useState(false);
  const [saving, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();
  const busy = saving || pending;
  const notify = useContext(Toast);
  async function submit(action, data, message, url) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      notify(message);
      startTransition(() => {
        if (url) router.replace(url);
        router.refresh();
      });
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  const ctx = { ...props, submit, busy };
  const nav = me
    ? [
        ["Dashboard", "/dashboard"],
        ["Explore", "/explore"],
        ["Smart matches", "/matches"],
        ["Skill Circles", "/circles"],
        ["My exchanges", "/exchanges"],
      ]
    : [
        ["Explore skills", "/explore"],
        ["How it works", "/#how"],
      ];
  return (
    <>
      <header>
        <div className="wrap row relative">
          <Link href="/" className="brand">
            <Loop size={46} strokeWidth={3.2} />
            SkillLoop
          </Link>
          <nav className={open ? "open" : ""}>
            {nav.map(([text, url]) => (
              <Link
                onClick={() => toggle(false)}
                className={url === "/" + view ? "active" : ""}
                key={text}
                href={url}
              >
                {text}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 sm:gap-6 font-bold">
            {me ? (
              <>
                <Link aria-label="My profile" href="/profile">
                  <Avatar p={me} size={39} />
                </Link>
                <button
                  aria-label="Log out"
                  title="Log out"
                  disabled={busy}
                  onClick={() => submit("logout", {}, "Logged out", "/")}
                >
                  <LogOut size={21} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/register" className="btn primary compact">
                  Get started <ArrowRight size={17} />
                </Link>
              </>
            )}
            <button
              className="lg:hidden"
              aria-label="Toggle navigation"
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className={view === "home" ? "" : "wrap py-12"}>
        {view === "home" && <Landing {...ctx} />}
        {["register", "login"].includes(view) && <Account {...ctx} />}
        {view === "edit" && <Edit {...ctx} />}
        {view === "profile" && <Profile {...ctx} />}
        {["explore", "matches"].includes(view) && <Marketplace {...ctx} />}
        {view === "dashboard" && <Dashboard {...ctx} />}
        {view === "circles" && <Circles {...ctx} />}
        {view === "exchanges" && <Exchanges {...ctx} />}
      </main>
    </>
  );
}
