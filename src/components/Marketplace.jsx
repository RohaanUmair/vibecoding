import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar, form } from "./Profiles";
import { groups, categoryOf } from "./Landing";
import { Progress, Confirmed, Reputation } from "./Progress";

const states = ["pending", "accepted", "rejected", "completed"];
function Skills({ p }) {
  return (
    <>
      {["teach", "learn"].map((k) => (
        <div key={k}>
          <strong className="text-sm">
            {k === "teach" ? "Can teach" : "Wants to learn"}
          </strong>
          <div className="flex gap-2 flex-wrap mt-2">
            {p[k].length
              ? p[k].map((x) => (
                  <span className={"chip " + k} key={x}>
                    {x}
                  </span>
                ))
              : "No skills listed"}
          </div>
        </div>
      ))}
    </>
  );
}
function Reason({ p }) {
  if (!p.score) return null;
  return (
    <div className="text-sm space-y-1">
      <strong className="text-emerald-800">
        {p.score}%{" "}
        {p.score === 100
          ? "· Perfect match"
          : p.mutual
            ? "· Mutual match"
            : "match"}
      </strong>
      {!!p.give.length && <p>You can teach {p.give.join(", ")}</p>}
      {!!p.get.length && <p>You can learn {p.get.join(", ")}</p>}
    </div>
  );
}
function Identity({ p }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar p={p} />
      <div className="min-w-0">
        <h3>{p.name}</h3>
        <p className="text-sm">{p.university}</p>
      </div>
    </div>
  );
}
function Cards({ list }) {
  if (!list.length) return <p>No students found. Try a different skill.</p>;
  return (
    <div className="cards">
      {list.map((p) => (
        <article className="panel stack" key={p.id}>
          <Identity p={p} />
          <Skills p={p} />
          <Reason p={p} />
          <Link className="inline mt-auto" href={"/profile/" + p.id}>
            View profile <ArrowRight size={18} />
          </Link>
        </article>
      ))}
    </div>
  );
}
function Recommendations({ me, people }) {
  if (!me.teach.length || !me.learn.length)
    return (
      <Link href="/edit" className="inline">
        Add skills to teach and learn for better matches →
      </Link>
    );
  if (!people.some((p) => p.score))
    return (
      <Link href="/explore" className="inline">
        No matches yet. Explore all students →
      </Link>
    );
  return null;
}
export function Marketplace({ view, people, me, category }) {
  const matches = view === "matches";
  const [q, search] = useState("");
  const [group, filter] = useState(category);
  const list = people.filter(
    (p) =>
      (!matches || p.score) &&
      (!group || p.teach.some((s) => categoryOf(s) === group)) &&
      [p.name, ...p.teach, ...p.learn].some((x) =>
        x.toLowerCase().includes(q.toLowerCase().trim()),
      ),
  );
  return (
    <section className="stack">
      <h2>{matches ? "Smart matches" : "Explore skills"}</h2>
      {matches && (
        <>
          <p>
            Mutual matches come first. Each student’s learning goals count for
            half the score.
          </p>
          <Recommendations me={me} people={people} />
        </>
      )}
      <div className="grid gap-3 sm:grid-cols-[1fr_240px] mb-3">
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          aria-label="Search"
          placeholder="Search by name or skill"
        />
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
      </div>
      <Cards list={list} />
    </section>
  );
}
export function Profile({
  me,
  target,
  people,
  exchanges,
  busy,
  submit,
  reputation,
}) {
  const own = me?.id === target;
  const p = own ? me : people.find((x) => x.id === target);
  const active = exchanges.some(
    (e) =>
      [e.sender, e.recipient].includes(target) &&
      ["accepted", "pending"].includes(e.status),
  );
  return (
    <div className="max-w-2xl mx-auto stack">
      <section className="panel stack">
        <Identity p={p} />
        <p>
          {p.department} · Semester {p.semester}
        </p>
        <p>{p.bio}</p>
        <Skills p={p} />
        <Reason p={p} />
        {own && (
          <Link href="/edit" className="btn primary">
            Edit profile
          </Link>
        )}
      </section>
      <Reputation data={reputation} />
      {!own &&
        (!me ? (
          <Link className="btn primary" href="/login">
            Log in to exchange
          </Link>
        ) : active ? (
          <Link className="btn" href="/exchanges">
            View active exchange
          </Link>
        ) : !me.teach.length ? (
          <Link className="btn" href="/edit">
            Add a skill to send requests
          </Link>
        ) : !p.teach.length ? (
          <p>No skills available to request yet.</p>
        ) : (
          <form
            className="panel stack"
            onSubmit={form((data) =>
              submit(
                "request",
                { ...data, recipient: p.id },
                "Request sent",
                "/exchanges",
              ),
            )}
          >
            <h3>Request an exchange</h3>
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
            <button disabled={busy} className="btn primary">
              {busy ? "Sending…" : "Send request"}
            </button>
          </form>
        ))}
    </div>
  );
}
function Activity({ items, people, me, busy, submit }) {
  if (!items.length) return <p>No exchanges here yet.</p>;
  return items.map((e) => {
    const incoming = e.recipient === me.id;
    const p = people.find((x) => x.id === (incoming ? e.sender : e.recipient));
    const act = (status) =>
      submit("status", { id: e.id, status }, "Exchange " + status);
    return (
      <article key={e.id} id={"exchange-" + e.id} className="panel stack">
        <div className="row flex-wrap gap-2">
          <Link href={"/profile/" + p.id}>
            <Identity p={p} />
          </Link>
          <span className={"chip capitalize " + e.status}>
            {incoming ? "Incoming" : "Outgoing"} · {e.status}
          </span>
        </div>
        <div>
          You teach <b>{incoming ? e.want : e.offer}</b> · You learn{" "}
          <b>{incoming ? e.offer : e.want}</b>
        </div>
        {e.message && <p>{e.message}</p>}
        <Progress e={e} me={me} busy={busy} submit={submit} />
        {incoming && e.status === "pending" && (
          <div className="flex gap-3">
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => act("accepted")}
            >
              Accept
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() => act("rejected")}
            >
              Reject
            </button>
          </div>
        )}
        {e.status === "accepted" && (
          <button
            className="btn self-start"
            disabled={busy}
            onClick={() => act("completed")}
          >
            Mark completed
          </button>
        )}
      </article>
    );
  });
}
export function Exchanges(props) {
  const [status, set] = useState("");
  const [direction, change] = useState("");
  const items = props.exchanges.filter(
    (e) =>
      (!status || e.status === status) &&
      (!direction || e[direction] === props.me.id),
  );
  return (
    <section className="max-w-3xl mx-auto stack">
      <h2>My exchanges</h2>
      <div className="flex gap-3">
        <select aria-label="Direction" onChange={(e) => change(e.target.value)}>
          <option value="">All requests</option>
          <option value="recipient">Incoming</option>
          <option value="sender">Outgoing</option>
        </select>
        <select
          aria-label="Status"
          className="capitalize"
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All statuses</option>
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <Activity {...props} items={items} />
    </section>
  );
}
export function Dashboard(props) {
  const { me, people, exchanges } = props;
  const top = people.filter((p) => p.score).slice(0, 3);
  return (
    <section className="stack">
      <div className="row flex-wrap gap-3">
        <h2>Welcome, {me.name.split(" ")[0]}!</h2>
        <Link className="btn" href="/profile">
          My profile
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {states.map((s, i) => (
          <div
            className="panel capitalize font-bold"
            style={{ background: groups[i][2] }}
            key={s}
          >
            {s}
            <h2>{exchanges.filter((e) => e.status === s).length}</h2>
          </div>
        ))}
      </div>
      <Confirmed {...props} />
      <div className="row mt-6">
        <h3>Recommended partners</h3>
        <Link className="inline" href="/matches">
          All matches →
        </Link>
      </div>
      <Recommendations {...props} />
      {!!top.length && <Cards list={top} />}
      <div className="row mt-6">
        <h3>Recent activity</h3>
        <Link className="inline" href="/exchanges">
          View all →
        </Link>
      </div>
      <Activity {...props} items={exchanges.slice(0, 3)} />
    </section>
  );
}
