import { useState, useSyncExternalStore } from "react";
import Link from "./Link";
import { form } from "./Profiles";
import { Star, CalendarDays } from "lucide-react";

const subscribe = () => () => {};
function LocalTime({ starts }) {
  const date = new Date(starts);
  const time = useSyncExternalStore(
    subscribe,
    () =>
      date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    () => date.toUTCString(),
  );
  return (
    <strong>
      <time dateTime={date.toISOString()}>{time}</time>
    </strong>
  );
}

function Timeline({ e, me }) {
  const done = e.status === "completed";
  const scheduled = e.lessons.some((l) => l.status === "confirmed");
  const declined = e.lessons.some((l) => l.status === "declined");
  const proposed = e.lessons.some((l) => l.status === "pending");
  const reviewed = e.reviews.some((r) => r.author === me.id);
  const steps = [["Requested", true]];
  if (e.status === "rejected") steps.push(["Rejected", true]);
  else
    steps.push(
      ["Accepted", done || e.status === "accepted"],
      [
        scheduled
          ? "Scheduled"
          : done
            ? "Not scheduled"
            : proposed
              ? "Proposed"
              : declined
                ? "Declined"
                : "Scheduled",
        scheduled,
      ],
      ["Completed", done],
      [
        e.reviews.length ? `Reviewed (${e.reviews.length}/2)` : "Reviewed",
        reviewed,
      ],
    );
  return (
    <ol
      aria-label="Exchange progress"
      className="flex text-[10px] sm:text-xs text-center font-semibold"
    >
      {steps.map(([label, complete], index) => (
        <li
          key={label}
          className="flex-1 min-w-0"
          aria-current={
            index === steps.findLastIndex((s) => s[1]) ? "step" : undefined
          }
        >
          <div
            className={
              "rounded-full h-2 mb-2 mx-0.5 " +
              (["Rejected", "Declined"].includes(label)
                ? "bg-orange-400"
                : label === "Proposed"
                  ? "bg-amber-400"
                  : complete
                    ? "bg-emerald-600"
                    : "bg-stone-200")
            }
          />
          <span className={complete ? "font-extrabold" : "text-stone-600"}>
            {label}
          </span>
          {complete && <span className="sr-only"> reached</span>}
        </li>
      ))}
    </ol>
  );
}

function Schedule({ e, submit, busy }) {
  const [mode, set] = useState("online");
  return (
    <details>
      <summary className="cursor-pointer font-bold">
        Propose a learning session
      </summary>
      <form
        className="stack mt-4"
        onSubmit={form((data) =>
          submit(
            "lesson",
            { ...data, id: e.id, starts: new Date(data.time).getTime() },
            "Session proposed",
          ),
        )}
      >
        <label>
          Date and time (your local time)
          <input type="datetime-local" name="time" required />
        </label>
        <label>
          Duration in minutes
          <input
            type="number"
            name="minutes"
            defaultValue="60"
            min="1"
            max="480"
            required
          />
        </label>
        <label>
          Mode
          <select
            name="mode"
            value={mode}
            onChange={(event) => set(event.target.value)}
          >
            <option value="online">Online</option>
            <option value="in-person">In person</option>
          </select>
        </label>
        <label>
          {mode === "online" ? "Meeting link" : "Location"}
          <input
            key={mode}
            name="place"
            type={mode === "online" ? "url" : "text"}
            required
            maxLength={500}
          />
        </label>
        <label>
          Notes (optional)
          <textarea name="notes" maxLength={600} />
        </label>
        <button className="btn primary" disabled={busy}>
          Send proposal
        </button>
      </form>
    </details>
  );
}
function Lesson({ lesson: l, e, me, busy, submit }) {
  const respond = (status) =>
    submit("respond", { id: e.id, lesson: l.id, status }, "Session " + status);
  return (
    <div className="rounded-xl bg-stone-100 p-4 space-y-2">
      <div className="flex flex-wrap gap-2 items-center">
        <LocalTime starts={l.starts} />
        <span
          className={
            "chip capitalize " + (l.status === "confirmed" ? "accepted" : "")
          }
        >
          {l.status}
        </span>
      </div>
      <p>
        {l.minutes} min · {l.mode} ·{" "}
        {l.mode === "online" ? (
          <a
            className="underline"
            href={l.place}
            target="_blank"
            rel="noopener noreferrer"
          >
            {l.place}
          </a>
        ) : (
          l.place
        )}
      </p>
      {l.notes && <p>{l.notes}</p>}
      {l.status === "pending" &&
        (l.proposer === me.id ? (
          <p>Waiting for your partner.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              className="btn primary compact"
              disabled={busy}
              onClick={() => respond("confirmed")}
            >
              Confirm session
            </button>
            <button
              className="btn compact"
              disabled={busy}
              onClick={() => respond("declined")}
            >
              Decline
            </button>
          </div>
        ))}
    </div>
  );
}
export function Confirmed({ exchanges, people, me, now }) {
  const sessions = exchanges
    .filter((e) => e.status === "accepted")
    .flatMap((e) =>
      e.lessons
        .filter(
          (l) => l.status === "confirmed" && l.starts + l.minutes * 60000 > now,
        )
        .map((lesson) => ({ lesson, e })),
    )
    .sort((a, b) => a.lesson.starts - b.lesson.starts);
  if (!sessions.length)
    return exchanges.some((e) => e.status === "accepted") ? (
      <Link
        className="panel row gap-3 flex-wrap"
        href="/exchanges?tab=accepted"
      >
        <strong className="inline">
          <CalendarDays />
          No upcoming sessions
        </strong>
        <span className="inline">Plan a session →</span>
      </Link>
    ) : null;
  return (
    <section className="stack">
      <h3 className="inline">
        <CalendarDays />
        Upcoming sessions
      </h3>
      {sessions.map(({ lesson, e }) => (
        <div className="panel stack" key={lesson.id}>
          <Link className="inline" href={"/exchanges#exchange-" + e.id}>
            {
              people.find(
                (p) => p.id === (e.sender === me.id ? e.recipient : e.sender),
              ).name
            }{" "}
            · {e.offer} ↔ {e.want} →
          </Link>
          <Lesson lesson={lesson} e={e} me={me} />
        </div>
      ))}
    </section>
  );
}
function Rating() {
  const [rating, set] = useState(0);
  const [hover, preview] = useState(0);
  return (
    <fieldset>
      <legend className="font-bold">Rate your partner</legend>
      <div className="flex items-center" onMouseLeave={() => preview(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            className="cursor-pointer p-1.5"
            key={n}
            onMouseEnter={() => preview(n)}
          >
            <input
              className="sr-only peer"
              type="radio"
              name="stars"
              value={n}
              required
              aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
              checked={n === rating}
              onChange={() => set(n)}
            />
            <Star
              aria-hidden
              size={30}
              strokeWidth={1.6}
              className="peer-focus-visible:outline-2 rounded-sm"
              fill={n <= (hover || rating) ? "#ffdf7e" : "white"}
            />
          </label>
        ))}
        <span className="text-sm">{rating ? `${rating}/5` : ""}</span>
      </div>
    </fieldset>
  );
}
export function Progress(props) {
  const { e, me, submit, busy } = props;
  const mine = e.reviews.find((r) => r.author === me.id);
  return (
    <>
      <Timeline e={e} me={me} />
      {e.status === "accepted" &&
        !e.lessons.some((l) => ["pending", "confirmed"].includes(l.status)) && (
          <p className="text-sm">
            Choose a time together, or mark the exchange complete if you’ve
            already met.
          </p>
        )}
      {e.lessons.map((l) => (
        <Lesson key={l.id} {...props} lesson={l} />
      ))}
      {e.status === "accepted" &&
        !e.lessons.some((l) => l.status === "pending") && (
          <Schedule {...props} />
        )}
      {e.status === "completed" &&
        (mine ? (
          <strong>Your review: {mine.stars}/5 ★</strong>
        ) : (
          <form
            className="stack"
            onSubmit={form((data) =>
              submit("review", { ...data, id: e.id }, "Review published"),
            )}
          >
            <Rating />
            <label>
              Public feedback (optional)
              <textarea name="feedback" maxLength={600} />
            </label>
            <button className="btn primary self-start" disabled={busy}>
              Publish review
            </button>
          </form>
        ))}
    </>
  );
}
export function Reputation({ data: { completed, average, badges, reviews } }) {
  return (
    <section className="panel stack">
      <h3>Reputation</h3>
      <strong>
        {average
          ? `★ ${average.toFixed(1)}/5 · ${reviews.length} reviews`
          : "No reviews yet"}{" "}
        · {completed} completed exchanges
      </strong>
      {!!badges.length && (
        <div className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <span className="chip" key={b}>
              {b}
            </span>
          ))}
        </div>
      )}
      {reviews.map((r, i) => (
        <div key={i} className="border-t border-stone-200 pt-3">
          <b>
            {r.name} · {"★".repeat(r.stars)}
          </b>
          <p>{r.feedback}</p>
        </div>
      ))}
    </section>
  );
}
