import { useState, useRef, useLayoutEffect, useId } from "react";
import Link from "./Link";
import {
  ArrowRight,
  Search,
  BookOpen,
  GraduationCap,
  Network,
  Star,
  X,
} from "lucide-react";
import { Avatar, form } from "./Profiles";
import { groups, categoryOf } from "./Landing";
import { Reputation } from "./Progress";

export function Identity({ p }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <Avatar p={p} />
      <div className="min-w-0">
        <h3>{p.name}</h3>
        <p className="text-sm">{p.university}</p>
      </div>
    </div>
  );
}
function Skills({ p, own = false }) {
  return (
    <div className="space-y-4">
      {["teach", "learn"].map((k) => (
        <div key={k}>
          <strong className="inline text-sm">
            {k === "teach" ? (
              <>
                <GraduationCap size={17} />
                {own ? "I can teach" : "Can teach"}
              </>
            ) : (
              <>
                <BookOpen size={17} />
                {own ? "I want to learn" : "Wants to learn"}
              </>
            )}
          </strong>
          <div className="flex flex-wrap gap-2 mt-2">
            {p[k].length ? (
              p[k].map((s) => (
                <span key={s} className={"chip " + k}>
                  {s}
                </span>
              ))
            ) : (
              <p className="text-sm">No skills listed yet</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
function Reason({ p }) {
  if (!p.score) return null;
  const first = p.name.split(" ")[0];
  return (
    <div
      className={
        "rounded-xl p-3 text-sm space-y-1 " +
        (p.mutual ? "teach" : "bg-[#ffedb4]")
      }
    >
      <strong>
        {p.score}% ·{" "}
        {p.score === 100
          ? "You’re a perfect match!"
          : p.mutual
            ? "You can teach each other"
            : "A match in one direction"}
      </strong>
      {!!p.give.length && (
        <div>
          You can teach {first} <b>{p.give.join(", ")}</b>.
        </div>
      )}
      {!!p.get.length && (
        <div>
          You can learn <b>{p.get.join(", ")}</b> from {first}.
        </div>
      )}
      {!p.mutual && (
        <div>
          {p.get.length
            ? `${first} hasn’t asked for a skill you teach yet.`
            : `${first} doesn’t list a skill you want to learn yet.`}
        </div>
      )}
    </div>
  );
}
export function ProfileGuide({ me }) {
  if (
    !me ||
    (me.teach.length && me.learn.length && me.department && me.university)
  )
    return null;
  const fresh = !me.teach.length && !me.learn.length && !me.university;
  return (
    <aside className="panel stack attention">
      <h3>Complete your profile</h3>
      <p>
        Add your university, department and at least one skill in each list so
        partners can find you.
      </p>
      <Link
        href={fresh ? "/edit?setup=1" : "/edit"}
        className="btn primary self-start"
      >
        {fresh ? "Start setup" : "Finish my profile"} <ArrowRight size={17} />
      </Link>
    </aside>
  );
}
export function CircleLink({ count = 0 }) {
  return (
    <aside className="panel stack circle-callout">
      <h3 className="inline">
        <Network />
        Skill Circles
      </h3>
      <p>
        {count
          ? `You have ${count} pending circle ${count === 1 ? "invitation" : "invitations"}.`
          : "No two-way match? Teach one student and learn from another in a three-person exchange."}
      </p>
      <Link className="btn self-start mt-auto" href="/circles">
        {count ? "Review invitations" : "Explore Skill Circles"}{" "}
        <ArrowRight size={18} />
      </Link>
    </aside>
  );
}
export function activeWith(exchanges, id) {
  return exchanges.find(
    (e) =>
      [e.sender, e.recipient].includes(id) &&
      ["pending", "accepted"].includes(e.status),
  );
}
function Request({ p, me, exchanges, submit, busy, profile }) {
  const [open, set] = useState(false);
  if (!me)
    return profile ? (
      <Link className="btn primary" href="/login">
        Log in to exchange
      </Link>
    ) : null;
  const active = activeWith(exchanges, p.id);
  if (active)
    return (
      <Link className="btn compact" href={"/exchanges#exchange-" + active.id}>
        {active.status === "accepted"
          ? "View exchange"
          : active.recipient === me.id
            ? "Review request"
            : "View sent request"}
      </Link>
    );
  if (!p.teach.length)
    return profile ? <p>No skills available to request yet.</p> : null;
  if (!me.teach.length)
    return profile ? (
      <Link className="btn" href="/edit">
        Add a skill to send requests
      </Link>
    ) : null;
  return (
    <>
      <button
        className="btn primary compact"
        aria-haspopup="dialog"
        onClick={() => set(true)}
      >
        Request exchange
      </button>
      {open && (
        <RequestDialog
          p={p}
          me={me}
          submit={submit}
          busy={busy}
          dismiss={() => set(false)}
        />
      )}
    </>
  );
}
function RequestDialog({ p, me, submit, busy, dismiss }) {
  const ref = useRef(null);
  const title = useId();
  const [error, setError] = useState("");
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="panel request-dialog"
      ref={ref}
      aria-labelledby={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) dismiss();
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) dismiss();
      }}
    >
      <form
        className="stack"
        onSubmit={form((data) =>
          submit(
            "request",
            { ...data, recipient: p.id },
            `Request sent to ${p.name}.`,
            "/exchanges",
            setError,
          ),
        )}
      >
        <div className="row gap-2">
          <h3 id={title}>Request an exchange</h3>
          <button
            type="button"
            className="p-2"
            aria-label="Close request"
            disabled={busy}
            onClick={dismiss}
          >
            <X size={21} />
          </button>
        </div>
        <Identity p={p} />
        <label>
          You offer
          <select name="offer" defaultValue={p.give[0]}>
            {me.teach.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          You request
          <select name="want" defaultValue={p.get[0]}>
            {p.teach.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Message (optional)
          <textarea
            name="message"
            maxLength={500}
            placeholder="Introduce yourself and suggest a time…"
          />
        </label>
        {error && (
          <p role="alert" className="text-red-800">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={dismiss}
          >
            Cancel
          </button>
          <button disabled={busy} className="btn primary">
            {busy ? "Sending…" : "Send request"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
export function Partner({ p, featured = false, ...props }) {
  return (
    <article className={"panel stack " + (featured ? "featured" : "")}>
      {featured && (
        <strong className="inline text-sm">
          <Star size={18} fill="#ffdf7e" />
          Your top two-way match
        </strong>
      )}
      <Link href={"/profile/" + p.id}>
        <Identity p={p} />
      </Link>
      {props.view === "explore" ? (
        <>
          <Skills p={p} />
          <Reason p={p} />
        </>
      ) : (
        <>
          <Reason p={p} />
          <Skills p={p} />
        </>
      )}
      <div className="flex flex-wrap items-center gap-3 mt-auto justify-between">
        <Link className="inline text-sm" href={"/profile/" + p.id}>
          View profile <ArrowRight size={16} />
        </Link>
        <Request p={p} {...props} />
      </div>
    </article>
  );
}
export function Marketplace(props) {
  const { view, people, me, category } = props;
  const matches = view === "matches";
  const [q, search] = useState("");
  const [group, filter] = useState(category);
  const list = people.filter(
    (p) =>
      (!matches || p.score) &&
      (!group || p.teach.some((s) => categoryOf(s) === group)) &&
      [p.name, ...p.teach, ...p.learn].some((x) =>
        x.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  );
  const filtered = !!(q || group);
  return (
    <section className="stack">
      <div>
        <h2>{matches ? "Smart matches" : "Explore skills"}</h2>
        <p className="mt-2 max-w-3xl">
          {matches
            ? "Your best matches teach what you want to learn and want to learn from you. At 100%, you cover every skill on each other’s wish list."
            : "Browse the whole community. Search by student or skill, then narrow your results by what students teach."}
        </p>
      </div>
      {matches && <ProfileGuide me={me} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_240px]">
        <label>
          <span className="inline text-sm">
            <Search size={16} />
            Search students
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Name or skill, e.g. Python"
          />
        </label>
        <label>
          <span className="text-sm">Teaching category</span>
          <select
            aria-label="Skill category"
            value={group}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All categories</option>
            {[...groups.map((g) => g[0]), "Other"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="row">
        <strong role="status">
          {list.length} {list.length === 1 ? "student" : "students"} found
        </strong>
        {filtered && (
          <button
            className="underline"
            onClick={() => {
              search("");
              filter("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {matches && !list.some((p) => p.mutual) && (
        <CircleLink count={props.counts.invites} />
      )}
      {!list.length ? (
        <p>
          {filtered ? (
            "Try a broader search or clear your filters."
          ) : (
            <>
              No matches yet.{" "}
              <Link className="underline" href="/explore">
                Browse all students
              </Link>
            </>
          )}
        </p>
      ) : (
        <div className="cards">
          {list.map((p, i) => (
            <Partner
              key={p.id}
              {...props}
              p={p}
              featured={matches && i === 0 && p.mutual}
            />
          ))}
        </div>
      )}
    </section>
  );
}
export function Profile(props) {
  const { me, target, people, reputation } = props;
  const own = me?.id === target;
  const p = own ? me : people.find((x) => x.id === target);
  return (
    <div className="max-w-3xl mx-auto stack">
      <div className="row flex-wrap gap-3">
        <h2>{own ? "My profile" : "Student profile"}</h2>
        {own ? (
          <Link href="/edit" className="btn primary compact">
            Edit profile
          </Link>
        ) : (
          <Link href="/explore" className="inline">
            Explore skills →
          </Link>
        )}
      </div>
      {own && <ProfileGuide me={me} />}
      <section className="panel stack">
        <Identity p={p} />
        {p.department && (
          <p>
            {p.department} · Semester {p.semester}
          </p>
        )}
        {p.bio && <p>{p.bio}</p>}
        <Reason p={p} />
        <Skills p={p} own={own} />
        {own && (
          <Link href="/matches" className="inline">
            See my skill matches →
          </Link>
        )}
      </section>
      {!own && <Request p={p} {...props} profile />}
      <Reputation data={reputation} />
    </div>
  );
}
