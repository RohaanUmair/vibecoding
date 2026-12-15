import Link from "next/link";
import { Avatar } from "./Profiles";

function Flow({ members, me }) {
  return (
    <div className="relative mx-auto w-full max-w-sm aspect-[6/5] min-h-60 mb-4">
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
        <Link
          key={person.id}
          href={"/profile/" + person.id}
          className={
            "absolute flex flex-col items-center gap-1 text-center text-sm font-bold w-[40%] " +
            ["top-0 left-[30%]", "top-1/2 right-0", "top-1/2 left-0"][i]
          }
        >
          <Avatar p={person} size={44} />
          <span className="truncate max-w-full">
            {person.id === me.id ? "You" : person.name}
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
        </Link>
      ))}
    </div>
  );
}
function Circle({ circle, students, me, submit, busy }) {
  const members = circle.members.map((m) => ({
    ...m,
    person: students.get(m.student),
  }));
  const index = members.findIndex((m) => m.student === me.id);
  const mine = members[index],
    next = members[(index + 1) % 3],
    previous = members[(index + 2) % 3];
  const vote = (status) =>
    submit("vote", { id: circle.id, status }, "Invitation " + status);
  return (
    <article className="panel stack">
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
      <Flow members={members} me={me} />
      <ol className="grid gap-2 text-sm">
        {members.map(({ student, person, skill }, i) => (
          <li key={student} className="rounded-xl bg-stone-100 p-3">
            {person.name} <b>→ {skill} →</b> {members[(i + 1) % 3].person.name}
          </li>
        ))}
      </ol>
      <p>
        You teach <b>{mine.skill}</b> to {next.person.name} and learn{" "}
        <b>{previous.skill}</b> from {previous.person.name}. {next.person.name}{" "}
        completes the loop by teaching {next.skill} to {previous.person.name}.
      </p>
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
            <strong>
              {members.filter((m) => m.decision === "accepted").length} of 3
              accepted
            </strong>
            {mine.decision === "pending" && (
              <div className="flex gap-3">
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() => vote("accepted")}
                >
                  Accept
                </button>
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => vote("declined")}
                >
                  Decline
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
      <p>
        Teach one student and learn from another. Proposing counts as your
        acceptance. The circle activates when all three agree.
      </p>
      {[
        [`Your circles`, saved],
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
                "No proposals yet."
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
