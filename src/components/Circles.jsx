import Link from "./Link";
import { Avatar } from "./Profiles";

export function Flow({ members, me }) {
  const Participant = me ? Link : "div";
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-sm aspect-[6/5] min-h-60 mb-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 300 250"
        className="absolute inset-0 w-full"
        fill="none"
        stroke="#201f1d"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M215 43 Q258 65 258 113 m-9 -11 9 12 8 -13 M192 217 Q150 242 108 217 m14 -2 -15 2 5 14 M42 113 Q42 65 85 43 m-15 -2 16 1 -6 14" />
      </svg>
      {members.map(({ skill }, i) => (
        <span
          key={i}
          title={skill}
          className={
            "absolute max-w-[32%] truncate rounded-full border px-2 py-1 text-xs font-bold " +
            [
              "right-0 top-[24%] bg-emerald-100",
              "left-1/2 -translate-x-1/2 top-[96%] bg-violet-100",
              "left-0 top-[24%] bg-orange-100",
            ][i]
          }
        >
          {skill}
        </span>
      ))}
      {members.map(({ person, decision }, i) => (
        <Participant
          key={person.id}
          href={me ? "/profile/" + person.id : undefined}
          className={
            "absolute flex flex-col items-center gap-1 text-center text-sm font-bold w-[40%] " +
            ["top-0 left-[30%]", "top-1/2 right-0", "top-1/2 left-0"][i]
          }
        >
          <Avatar p={person} size={44} />
          <span className="truncate max-w-full">
            {person.id === me?.id ? "You" : person.name}
          </span>
          {decision && (
            <span
              className={
                "text-xs rounded-full px-2 py-1 capitalize " +
                (decision === "declined"
                  ? "rejected"
                  : decision === "accepted"
                    ? "accepted"
                    : "bg-amber-100")
              }
            >
              {decision}
            </span>
          )}
        </Participant>
      ))}
    </div>
  );
}
function Circle({ circle, students, me, submit, busy }) {
  const start = circle.members.findIndex((m) => m.student === me.id);
  const members = [
    ...circle.members.slice(start),
    ...circle.members.slice(0, start),
  ].map((m) => ({
    ...m,
    person: students.get(m.student),
  }));
  const [mine, next, previous] = members;
  const accepted = members.filter((m) => m.decision === "accepted").length;
  const vote = (status) =>
    submit("vote", { id: circle.id, status }, "Invitation " + status);
  return (
    <article
      className={
        "panel stack " +
        (circle.status === "pending" && mine.decision === "pending"
          ? "attention"
          : "")
      }
    >
      <div className="row">
        <h3>{circle.id ? `Circle #${circle.id}` : "Three-way match"}</h3>
        {circle.id && (
          <span
            className={
              "chip capitalize " +
              (circle.status === "active"
                ? "accepted"
                : circle.status === "declined"
                  ? "rejected"
                  : "")
            }
          >
            {circle.status}
          </span>
        )}
      </div>
      {!!circle.id && (
        <div className="space-y-2" role="status">
          <strong className="text-lg">{accepted} of 3 accepted</strong>
          <div className="flex gap-2" aria-hidden>
            {members.map((m) => (
              <span
                key={m.student}
                className={
                  "h-2.5 grow rounded-full transition-colors " +
                  (m.decision === "accepted"
                    ? "bg-emerald-600"
                    : m.decision === "declined"
                      ? "bg-orange-400"
                      : "bg-stone-200")
                }
              />
            ))}
          </div>
          <p>
            {circle.status === "active"
              ? "Everyone agreed. Open a partner’s profile to review their learning goals."
              : circle.status === "declined"
                ? "This circle is closed. Try another recommendation."
                : mine.decision === "pending"
                  ? "Your turn: accept or decline this invitation."
                  : "Waiting for " +
                    members
                      .filter((m) => m.decision === "pending")
                      .map((m) => m.person.name)
                      .join(" and ") +
                    "."}
          </p>
        </div>
      )}
      <p>
        You teach <b>{mine.skill}</b> to {next.person.name} and learn{" "}
        <b>{previous.skill}</b> from {previous.person.name}.
      </p>
      <Flow members={members} me={me} />
      <ol className="grid gap-2 text-sm">
        {members.map(({ student, person, skill }, i) => (
          <li key={student} className="rounded-xl bg-stone-100 p-3">
            <b>{person.id === me.id ? "You" : person.name}</b> ·{" "}
            {i === 0 ? "Teach" : "Teaches"} {skill} ·{" "}
            {i === 0 ? "Learn" : "Learns"} {members[(i + 2) % 3].skill}
          </li>
        ))}
      </ol>
      {!circle.id ? (
        <button
          className="btn primary mt-auto"
          disabled={busy}
          onClick={() =>
            submit(
              "circle",
              { trio: circle.trio, flow: JSON.stringify(circle.members) },
              "Circle proposed. Waiting for both partners.",
            )
          }
        >
          Propose circle
        </button>
      ) : (
        circle.status === "pending" && (
          <>
            {mine.decision === "pending" && (
              <div className="flex gap-3">
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() => vote("accepted")}
                >
                  Accept invitation
                </button>
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => vote("declined")}
                >
                  Decline invitation
                </button>
              </div>
            )}
          </>
        )
      )}
    </article>
  );
}
export default function Circles(props) {
  const {
    me,
    people,
    circles: { saved, suggestions },
  } = props;
  const students = new Map([me, ...people].map((p) => [p.id, p]));
  return (
    <section className="stack">
      <h2>Skill Circles</h2>
      <aside className="panel circle-callout space-y-2">
        <h3>Three students. Three skills. Everyone learns.</h3>
        <p>
          Teach one student and learn from another. Follow each arrow from
          teacher to learner.
        </p>
        <strong>Choose a circle → Propose it → Both partners accept</strong>
        <p className="text-sm">
          Proposing counts as your acceptance. Everyone must agree before the
          circle starts.
        </p>
      </aside>
      {[
        [
          "Your circles",
          [...saved].sort(
            (a, b) =>
              Number(
                b.status === "pending" &&
                  b.members.some(
                    (m) => m.student === me.id && m.decision === "pending",
                  ),
              ) -
              Number(
                a.status === "pending" &&
                  a.members.some(
                    (m) => m.student === me.id && m.decision === "pending",
                  ),
              ),
          ),
        ],
        ["Recommended circles", suggestions],
      ].map(([title, list]) => (
        <section key={title} className="stack">
          <h3>
            {title} · {list.length}
          </h3>
          {list.length ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {list.map((circle) => (
                <Circle
                  key={circle.trio}
                  {...props}
                  circle={circle}
                  students={students}
                />
              ))}
            </div>
          ) : (
            <p>
              {list === saved ? (
                "Invitations and proposals will appear here. Check your recommendations below."
              ) : (
                <>
                  No new loops yet.{" "}
                  <Link className="underline" href="/edit">
                    Update your skills
                  </Link>{" "}
                  to find more partners.
                </>
              )}
            </p>
          )}
        </section>
      ))}
    </section>
  );
}
