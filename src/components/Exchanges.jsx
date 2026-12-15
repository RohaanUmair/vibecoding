import Link from "next/link";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Inbox, ArrowRight } from "lucide-react";
import {
  Identity,
  Partner,
  CircleLink,
  ProfileGuide,
  activeWith,
} from "./Marketplace";
import { Progress, Confirmed } from "./Progress";
import { groups } from "./Landing";

const states = ["pending", "accepted", "rejected", "completed"];
function needsAction(e, id) {
  return (
    (e.status === "pending" && e.recipient === id) ||
    (e.status === "accepted" &&
      e.lessons.some((l) => l.status === "pending" && l.proposer !== id))
  );
}
const other = (e, me, people) =>
  people.find((p) => p.id === (e.sender === me.id ? e.recipient : e.sender));
function Activity({ items, people, me, busy, submit }) {
  return items.map((e) => {
    const incoming = e.recipient === me.id;
    const p = other(e, me, people);
    const act = (status) =>
      submit(
        "status",
        { id: e.id, status },
        status === "completed"
          ? "Exchange completed. Leave a review in Completed."
          : status === "accepted"
            ? "Request accepted. Schedule a session in In Progress."
            : "Request declined.",
      );
    const needs = needsAction(e, me.id);
    return (
      <article
        key={e.id}
        id={"exchange-" + e.id}
        className={"panel stack " + (needs ? "attention" : "")}
      >
        <div className="row flex-wrap gap-3">
          <Link href={"/profile/" + p.id}>
            <Identity p={p} />
          </Link>
          <span
            className={
              "chip inline capitalize " + (incoming ? "teach" : "learn")
            }
          >
            {incoming ? (
              <>
                <ArrowDownLeft size={16} />
                Incoming
              </>
            ) : (
              <>
                <ArrowUpRight size={16} />
                Outgoing
              </>
            )}{" "}
            · {e.status}
          </span>
        </div>
        <div>
          You teach <b>{incoming ? e.want : e.offer}</b> · You learn{" "}
          <b>{incoming ? e.offer : e.want}</b>
        </div>
        {e.message && <p>“{e.message}”</p>}
        {needs && (
          <strong>
            {e.status === "pending"
              ? "Your turn: respond to this request."
              : "Your turn: review the proposed session."}
          </strong>
        )}
        {e.status === "pending" && !incoming && (
          <p>Waiting for {p.name} to respond.</p>
        )}
        <Progress e={e} me={me} busy={busy} submit={submit} />
        {incoming && e.status === "pending" && (
          <div className="flex flex-wrap gap-3">
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => act("accepted")}
            >
              Accept request
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() => act("rejected")}
            >
              Decline request
            </button>
          </div>
        )}
        {e.status === "accepted" && (
          <button
            className="btn self-start"
            disabled={busy}
            onClick={() => act("completed")}
          >
            Mark exchange completed
          </button>
        )}
      </article>
    );
  });
}
export function Exchanges(props) {
  const { me, exchanges, tab } = props;
  const [direction, change] = useState("");
  const [status, set] = useState(states.includes(tab) ? tab : "");
  const [current, select] = useState(
    ["action", "progress", "completed"].includes(tab) ? tab : "all",
  );
  const tabs = [
    ["action", "Needs Action", (e) => needsAction(e, me.id)],
    [
      "progress",
      "In Progress",
      (e) =>
        e.status === "accepted" ||
        (e.status === "pending" && e.sender === me.id),
    ],
    ["completed", "Completed", (e) => e.status === "completed"],
    ["all", "All", () => true],
  ];
  const items = exchanges
    .filter(tabs.find((t) => t[0] === current)[2])
    .filter(
      (e) =>
        (!direction || e[direction] === me.id) &&
        (!status || e.status === status),
    );
  return (
    <section className="max-w-3xl mx-auto stack">
      <h2>My exchanges</h2>
      <p>
        Respond to requests, schedule learning sessions and review completed
        exchanges.
      </p>
      <div
        role="group"
        aria-label="Exchange views"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {tabs.map(([key, name, test]) => (
          <button
            key={key}
            aria-pressed={current === key}
            className={"btn filter-btn " + (current === key ? "primary" : "")}
            onClick={() => {
              select(key);
              change("");
              set("");
            }}
          >
            {name} · {exchanges.filter(test).length}
          </button>
        ))}
      </div>
      <div className="flex gap-3">
        <select
          value={direction}
          aria-label="Direction"
          onChange={(e) => change(e.target.value)}
        >
          <option value="">Both directions</option>
          <option value="recipient">Incoming</option>
          <option value="sender">Outgoing</option>
        </select>
        {current === "all" && (
          <select
            value={status}
            aria-label="Status"
            className="capitalize"
            onChange={(e) => set(e.target.value)}
          >
            <option value="">All statuses</option>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      {items.length ? (
        <Activity {...props} items={items} />
      ) : (
        <div className="panel stack">
          <h3>
            {direction || status
              ? "No exchanges with these filters."
              : current === "action"
                ? "You’re all caught up."
                : current === "completed"
                  ? "No completed exchanges yet."
                  : "No exchanges here yet."}
          </h3>
          {direction || status ? (
            <button
              className="inline"
              onClick={() => {
                change("");
                set("");
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link className="inline" href="/matches">
              Find a partner →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
export function Dashboard(props) {
  const { me, people, exchanges, counts } = props;
  const waiting = exchanges.filter((e) => needsAction(e, me.id));
  const available = people.filter(
    (p) => p.mutual && !activeWith(exchanges, p.id),
  );
  const top = available[0] || people.find((p) => p.mutual);
  const first = me.name.split(" ")[0];
  return (
    <section className="stack">
      <div className="row flex-wrap gap-3">
        <h2>Welcome, {first}!</h2>
        <Link className="btn compact" href="/profile">
          My profile
        </Link>
      </div>
      <ProfileGuide me={me} />
      {waiting.length ? (
        <section className="panel stack attention">
          <div className="row gap-2 flex-wrap">
            <h3 className="inline">
              <Inbox />
              Needs your attention · {waiting.length}
            </h3>
            <Link className="btn primary compact" href="/exchanges?tab=action">
              Review requests <ArrowRight size={16} />
            </Link>
          </div>
          {waiting.slice(0, 3).map((e) => (
            <Link
              key={e.id}
              href={"/exchanges#exchange-" + e.id}
              className="row gap-3 font-semibold"
            >
              <span>
                {other(e, me, people).name}{" "}
                {e.status === "pending"
                  ? `offers ${e.offer} for ${e.want}`
                  : "proposed a session"}
              </span>
              <ArrowRight className="shrink-0" size={17} />
            </Link>
          ))}
        </section>
      ) : (
        <p>
          No requests need a reply.{" "}
          {top
            ? "Check your top match or plan your next session."
            : "Explore skills or try a three-way exchange."}
        </p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {states.map((s, i) => (
          <Link
            href={"/exchanges?tab=" + s}
            className="panel capitalize font-bold stat"
            style={{ background: groups[i][2] }}
            key={s}
          >
            <div className="row">
              {s}
              <ArrowUpRight size={18} />
            </div>
            <h2>{exchanges.filter((e) => e.status === s).length}</h2>
          </Link>
        ))}
      </div>
      <Confirmed {...props} />
      <div className="grid gap-5 lg:grid-cols-2">
        {top ? (
          <Partner {...props} p={top} featured />
        ) : (
          <aside className="panel stack">
            <h3>Find your first mutual match</h3>
            <p>
              List what you’d like to learn and what you can teach in return.
            </p>
            <Link href="/explore" className="inline">
              Browse all students →
            </Link>
          </aside>
        )}
        <div className="stack">
          <CircleLink count={counts.invites} />
          <Link href="/matches" className="btn">
            See all smart matches <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      <div className="row mt-4">
        <h3>Recent activity</h3>
        <Link className="inline" href="/exchanges">
          View all →
        </Link>
      </div>
      {exchanges.length ? (
        <Activity {...props} items={exchanges.slice(0, 3)} />
      ) : (
        <p>
          Your exchange requests will appear here when you connect with a
          partner.
        </p>
      )}
    </section>
  );
}
