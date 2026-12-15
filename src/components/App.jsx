"use client";
import { useState, useContext, useTransition, useRef, useEffect } from "react";
import { Toast } from "./Notifications";
import { useRouter } from "next/navigation";
import Link, { NavigationProgress } from "./Link";
import styles from "./Navigation.module.css";
import {
  ArrowRight,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Compass,
  Users,
  Repeat2,
  Network,
} from "lucide-react";
import { Landing } from "./Landing";
import Features from "./Features";
import Footer, { Brand } from "./Footer";
import Circles from "./Circles";
import { Account, Avatar, Edit } from "./Profiles";
import { Marketplace, Profile } from "./Marketplace";
import { Dashboard, Exchanges } from "./Exchanges";

export default function App(props) {
  const { view, me, counts } = props;
  const router = useRouter();
  const [open, toggle] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    menu.current.querySelector("a")?.focus();
    function dismiss(event) {
      if (
        !menu.current?.contains(event.target) &&
        !trigger.current?.contains(event.target)
      )
        toggle(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const [saving, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();
  const busy = saving || pending;
  const notify = useContext(Toast);
  async function submit(action, data, message, url, onError) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.ok)
        throw new Error(result.error || "Please try again.");
      notify(message, false, result);
      startTransition(() => {
        if (url) router.replace(url);
        router.refresh();
      });
    } catch (e) {
      const error =
        e instanceof TypeError
          ? "Unable to connect. Check your connection and retry."
          : e.message;
      if (onError) onError(error);
      else notify(error, true);
    } finally {
      setBusy(false);
    }
  }
  const ctx = { ...props, submit, busy };
  const nav = me
    ? [
        ["Dashboard", "/dashboard", LayoutDashboard],
        ["Explore skills", "/explore", Compass],
        ["Smart matches", "/matches", Users],
        ["Skill Circles", "/circles", Network, counts.invites],
        ["My exchanges", "/exchanges", Repeat2, counts.incoming],
      ]
    : [
        ["Explore skills", "/explore"],
        ["Features", "/features"],
        ["How it works", "/#how"],
      ];
  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            toggle(false);
            trigger.current.focus();
          }
        }}
      >
        <div className="wrap row relative">
          <Brand />
          <nav
            ref={menu}
            id="navigation"
            aria-label="Main"
            className={(open ? "open " : "") + (me ? "member" : "")}
          >
            {nav.map(([text, url, Icon, count]) => (
              <Link
                onClick={() => toggle(false)}
                className={url === "/" + view ? "active" : ""}
                aria-current={url === "/" + view ? "page" : undefined}
                key={text}
                href={url}
              >
                {Icon && <Icon size={17} aria-hidden />}
                {text}
                {!!count && (
                  <span className="count">
                    {count}
                    <span className="sr-only"> pending invitations</span>
                  </span>
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 sm:gap-6 font-bold">
            {me ? (
              <>
                <Link
                  aria-label="My profile"
                  title="My profile"
                  className={
                    view === "edit" ||
                    (view === "profile" && me.id === props.target)
                      ? "rounded-full ring-2 ring-orange-500 ring-offset-2"
                      : ""
                  }
                  href="/profile"
                >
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
              ref={trigger}
              aria-controls="navigation"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
              {!open && !!(counts.incoming + counts.invites) && (
                <span className="count">
                  {counts.incoming + counts.invites}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      {pending && <NavigationProgress />}
      <main className={`${styles.page} ${view === "home" ? "" : "wrap py-12"}`}>
        {view === "home" && <Landing {...ctx} />}
        {view === "features" && <Features me={me} />}
        {["register", "login"].includes(view) && <Account {...ctx} />}
        {view === "edit" && <Edit {...ctx} />}
        {view === "profile" && <Profile {...ctx} />}
        {["explore", "matches"].includes(view) && <Marketplace {...ctx} />}
        {view === "dashboard" && <Dashboard {...ctx} />}
        {view === "circles" && <Circles {...ctx} />}
        {view === "exchanges" && <Exchanges {...ctx} />}
      </main>
      <Footer compact={!!me} />
    </>
  );
}
