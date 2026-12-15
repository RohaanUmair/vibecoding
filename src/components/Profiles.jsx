import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function Avatar({ p, size = 56 }) {
  return p.avatar ? (
    <Image
      unoptimized
      src={`/people/${p.avatar}.jpg`}
      alt={p.name}
      width={size}
      height={size}
      style={{ height: size, width: size }}
      className="rounded-full object-cover"
    />
  ) : (
    <span
      style={{ width: size, height: size }}
      className="rounded-full bg-orange-200 grid place-items-center font-bold"
    >
      {p.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
export function form(handler) {
  return (event) => {
    event.preventDefault();
    handler(Object.fromEntries(new FormData(event.currentTarget)));
  };
}
export function Account({ view, busy, submit }) {
  const login = view === "login";
  const send = (data) =>
    submit(
      view,
      data,
      login ? "Welcome back!" : "Account created",
      login ? "/dashboard" : "/edit",
    );
  return (
    <section className="panel mx-auto max-w-md stack">
      <h2>{login ? "Log in" : "Create your account"}</h2>
      <form onSubmit={form(send)} className="stack">
        {!login && (
          <label>
            Name
            <input
              required
              minLength={2}
              maxLength={70}
              name="name"
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input required type="email" name="email" autoComplete="email" />
        </label>
        <label>
          Password
          <input
            required
            minLength={8}
            maxLength={128}
            type="password"
            name="password"
            placeholder="At least 8 characters"
            autoComplete={login ? "current-password" : "new-password"}
          />
        </label>
        <button disabled={busy} className="btn primary">
          {busy ? "Please wait…" : login ? "Log in" : "Create account"}
        </button>
      </form>
      <Link className="inline" href={login ? "/register" : "/login"}>
        {login ? "New here? Create an account" : "Already registered? Log in"}
      </Link>
      {login && (
        <>
          <hr />
          <h3>Try a demo account</h3>
          {["Maya", "Alex", "Iris", "Kai"].map((name, i) => (
            <button
              key={name}
              disabled={busy}
              className="btn"
              onClick={() =>
                send({
                  email: name.toLowerCase() + "@skillloop.test",
                  password: "SkillLoop123",
                })
              }
            >
              <Avatar p={{ name, avatar: i < 2 ? i + 1 : 0 }} size={30} />
              Log in as {name}
            </button>
          ))}
        </>
      )}
    </section>
  );
}
export function Edit({ me, submit, busy }) {
  const [avatar, set] = useState(me.avatar);
  return (
    <form
      className="panel max-w-2xl mx-auto stack"
      onSubmit={form((data) =>
        submit("profile", { ...data, avatar }, "Profile saved", "/profile"),
      )}
    >
      <h2>Edit profile</h2>
      <details>
        <summary className="cursor-pointer font-bold">
          <div className="inline-flex gap-3 items-center align-middle">
            <Avatar p={{ ...me, avatar }} /> Change avatar
          </div>
        </summary>
        <div className="flex flex-wrap gap-3 mt-4">
          {Array.from({ length: 17 }, (_, i) => (
            <button
              key={i}
              aria-label={`Avatar ${i}`}
              type="button"
              className={
                avatar === i ? "rounded-full ring-3 ring-orange-500" : ""
              }
              onClick={() => set(i)}
            >
              <Avatar p={{ ...me, avatar: i }} size={40} />
            </button>
          ))}
        </div>
      </details>
      {["name", "university", "department", "semester"].map((k) => (
        <label key={k} className="capitalize">
          {k}
          <input
            name={k}
            required
            defaultValue={me[k]}
            type={k === "semester" ? "number" : "text"}
            min={1}
            max={20}
          />
        </label>
      ))}
      <label>
        Bio
        <textarea name="bio" defaultValue={me.bio} maxLength={500} />
      </label>
      <p>Separate skills with commas. Add up to 12 per list.</p>
      {["teach", "learn"].map((k) => (
        <label key={k}>
          {k === "teach" ? "I can teach" : "I want to learn"}
          <input
            name={k}
            defaultValue={me[k].join(", ")}
            placeholder={
              k === "teach" ? "Python, Photography" : "UI Design, Guitar"
            }
          />
        </label>
      ))}
      <button className="btn primary" disabled={busy}>
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
