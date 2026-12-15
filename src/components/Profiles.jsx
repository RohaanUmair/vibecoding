import Image from "next/image";
import Link from "./Link";
import { useState } from "react";
import { Plus, X, ArrowRight, Check } from "lucide-react";
import { avatarCount, avatarPath } from "@/lib/avatars";

export function Avatar({ p, size = 56 }) {
  return (
    <Image
      unoptimized
      src={avatarPath(p.avatar)}
      alt={p.name}
      width={size}
      height={size}
      style={{ height: size, width: size }}
      className="rounded-full object-cover"
    />
  );
}
function AvatarPicker({ value, onChange }) {
  const [expanded, expand] = useState(false);
  const choices = Array.from({ length: avatarCount }, (_, i) => i + 1);
  const visible = expanded
    ? choices
    : [...choices.slice(0, 5), value > 6 ? value : 6];
  return (
    <fieldset className="min-w-0">
      <legend className="font-bold">Choose your avatar</legend>
      <div className="grid grid-cols-6 gap-2 sm:gap-3 my-3">
        {visible.map((id) => (
          <label key={id} className="avatar-option" title={`Avatar ${id}`}>
            <input
              type="radio"
              name="avatar"
              className="sr-only"
              checked={value === id}
              onChange={() => onChange(id)}
              value={id}
              aria-label={`Avatar ${id}`}
            />
            <Image
              unoptimized
              alt=""
              width={80}
              height={80}
              className="rounded-full w-full"
              src={avatarPath(id)}
            />
            {value === id && (
              <span>
                <Check aria-hidden size={12} strokeWidth={3} />
              </span>
            )}
          </label>
        ))}
      </div>
      <button
        type="button"
        className="underline font-semibold text-sm"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        {expanded ? "Show fewer avatars" : `Show all ${avatarCount} avatars`}
      </button>
    </fieldset>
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
  const [avatar, setAvatar] = useState(1);
  const send = (data) =>
    submit(
      view,
      data,
      login ? "Welcome back!" : "Account created",
      login ? "/dashboard" : "/edit?setup=1",
    );
  return (
    <section className="panel mx-auto max-w-md stack">
      <h2>{login ? "Log in" : "Create your account"}</h2>
      <p>
        {login
          ? "Pick up your exchanges or try a demo account below."
          : "Next, choose what you can teach and what you’d like to learn."}
      </p>
      <form onSubmit={form(send)} className="stack">
        {!login && <AvatarPicker value={avatar} onChange={setAvatar} />}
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
              <Avatar p={{ name, avatar: [1, 2, 17, 18][i] }} size={30} />
              Log in as {name}
            </button>
          ))}
        </>
      )}
    </section>
  );
}
function SkillPicker({ kind, skills, setSkills, options }) {
  const [draft, setDraft] = useState("");
  const [error, warn] = useState("");
  const label = kind === "teach" ? "I can teach" : "I want to learn";
  const contains = (name) =>
    skills.some((s) => s.toLowerCase() === name.toLowerCase());
  const suggestions = options
    .filter(
      (s) =>
        !contains(s) && s.toLowerCase().includes(draft.trim().toLowerCase()),
    )
    .slice(0, 6);
  function add(value) {
    const name = value.trim();
    if (!name || name.length > 40 || name.includes(","))
      return warn("Enter one skill, up to 40 characters.");
    if (contains(name)) return warn("Already added. Choose another skill.");
    if (skills.length >= 12)
      return warn("Remove a skill before adding another.");
    setSkills([...skills, name]);
    setDraft("");
    warn("");
  }
  return (
    <fieldset className="space-y-3 min-w-0">
      <legend className="font-extrabold">
        {label}{" "}
        <span className="text-sm font-medium">· {skills.length}/12</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <button
            key={s}
            className={"chip inline " + kind}
            type="button"
            aria-label={"Remove " + s}
            onClick={() => {
              setSkills(skills.filter((x) => x !== s));
              warn("");
            }}
          >
            {s}
            <X size={15} />
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          aria-label={label}
          placeholder="Search or type a new skill"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            warn("");
          }}
          onKeyDown={(e) => {
            if (
              (e.key === "Enter" || e.key === ",") &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              add(draft);
            }
          }}
        />
        <button
          type="button"
          className="btn compact"
          disabled={!draft.trim()}
          onClick={() => add(draft)}
        >
          <Plus size={16} />
          Add
        </button>
      </div>
      {error && (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            type="button"
            className="suggestion"
            key={s}
            onClick={() => add(s)}
          >
            + {s}
          </button>
        ))}
      </div>
      {draft.trim() && (
        <p className="text-xs">Press Enter or Add to include this skill.</p>
      )}
    </fieldset>
  );
}
export function Edit({ me, submit, busy, people, setup }) {
  const [avatar, set] = useState(me.avatar);
  const [step, next] = useState(0);
  const [skills, update] = useState({ teach: me.teach, learn: me.learn });
  const options = [...new Set(people.flatMap((p) => [...p.teach, ...p.learn]))];
  const kinds = ["teach", "learn"];
  const picker = (k) => (
    <SkillPicker
      key={k}
      kind={k}
      skills={skills[k]}
      setSkills={(items) => update({ ...skills, [k]: items })}
      options={options}
    />
  );
  const save = form((data) =>
    submit(
      "profile",
      {
        ...data,
        avatar,
        teach: skills.teach.join(","),
        learn: skills.learn.join(","),
      },
      setup ? "Profile ready. Meet your matches!" : "Profile saved",
      setup ? "/matches" : "/profile",
    ),
  );
  if (setup)
    return (
      <section className="panel stack max-w-xl mx-auto">
        <span className="eyebrow self-start" role="status">
          Step {step + 1} of 3
        </span>
        <ol aria-label="Profile setup" className="flex gap-2 text-sm">
          {["Teach", "Learn", "Find partners"].map((label, i) => {
            const ready = i < 2 && skills[kinds[i]].length > 0;
            return (
              <li
                key={label}
                aria-current={step === i ? "step" : undefined}
                className={
                  "flex-1 " + (step === i ? "font-extrabold" : "text-stone-600")
                }
              >
                <div
                  className={
                    "h-2 rounded-full mb-2 transition-colors " +
                    (ready
                      ? "bg-emerald-600"
                      : step === i
                        ? "bg-[#ff7045]"
                        : "bg-stone-200")
                  }
                />
                {ready && "✓ "}
                {label}
              </li>
            );
          })}
        </ol>
        <h2>
          {
            [
              "What can you teach?",
              "What would you like to learn?",
              "Discover your partners",
            ][step]
          }
        </h2>
        {step < 2 ? (
          <>
            <p>
              Choose at least one suggestion or add your own. You can change
              these later.
            </p>
            {picker(kinds[step])}
          </>
        ) : (
          <p>
            Tell partners where you study, then see who can teach you{" "}
            {skills.learn.join(", ")} in return for {skills.teach.join(", ")}.
          </p>
        )}
        <form
          id="setup"
          className={step === 2 ? "stack" : "hidden"}
          onSubmit={save}
        >
          <input type="hidden" name="name" value={me.name} />
          <input type="hidden" name="bio" value={me.bio} />
          <input type="hidden" name="semester" value={me.semester} />
          {["university", "department"].map((k) => (
            <label key={k} className="capitalize">
              {k}
              <input
                required
                minLength={2}
                maxLength={k === "university" ? 100 : 80}
                name={k}
                defaultValue={me[k]}
              />
            </label>
          ))}
        </form>
        <div className="flex gap-3 flex-wrap">
          {step > 0 && (
            <button className="btn" onClick={() => next(step - 1)}>
              Back
            </button>
          )}
          {step < 2 ? (
            <button
              className="btn primary"
              disabled={!skills[kinds[step]].length}
              onClick={() => next(step + 1)}
            >
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="submit"
              form="setup"
              disabled={busy}
              className="btn primary"
            >
              Find my matches
            </button>
          )}
        </div>
        <Link className="underline text-sm" href="/dashboard">
          Set up later
        </Link>
      </section>
    );
  return (
    <form className="panel max-w-2xl mx-auto stack" onSubmit={save}>
      <h2>Edit profile</h2>
      <p>
        Choose skills to personalize your matches. Select a suggestion or type
        your own and press Add.
      </p>
      {kinds.map(picker)}
      <AvatarPicker value={avatar} onChange={set} />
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
      <button className="btn primary" disabled={busy}>
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
