import {
  ArrowRight,
  Network,
  Contact,
  Search,
  Users,
  Send,
  CalendarDays,
  ListChecks,
  LayoutDashboard,
  Star,
  Award,
  GraduationCap,
} from "lucide-react";
import { Flow } from "./Circles";
import Link from "./Link";

const example = [
  { person: { id: 1, name: "Maya", avatar: 1 }, skill: "Figma" },
  { person: { id: 2, name: "Iris", avatar: 17 }, skill: "Robotics" },
  { person: { id: 3, name: "Kai", avatar: 18 }, skill: "Python" },
];
const features = [
  [
    Contact,
    "Student profiles",
    "Choose an avatar, introduce yourself and add skills you can teach or want to learn.",
    "#d6edff",
  ],
  [
    Search,
    "Skill marketplace",
    "Find classmates by name or skill. Filter by teaching category to narrow your search.",
    "#ffedb4",
  ],
  [
    Users,
    "Smart matches",
    "See which skills you can swap. A 100% match means you can teach each other everything on your wish lists.",
    "#cef0df",
  ],
  [
    Send,
    "Exchange requests",
    "Offer a skill, ask for one in return and introduce yourself. Review replies in one place.",
    "#ffdbd1",
  ],
  [
    CalendarDays,
    "Learning sessions",
    "Propose a time and duration, then share a meeting link or campus location for your partner to confirm.",
    "#e7dcff",
  ],
  [
    ListChecks,
    "Exchange timeline",
    "Follow each swap from the first request through scheduling, completion and review.",
    "#fbdcee",
  ],
  [
    LayoutDashboard,
    "Personal dashboard",
    "See which requests need a reply, when your next session starts and who to meet next.",
    "#cef0df",
  ],
  [
    Star,
    "Reviews and reputation",
    "Read feedback from completed exchanges and rate your learning partner after a session.",
    "#d6edff",
  ],
  [
    Award,
    "Achievement badges",
    "Earn First Exchange after your first completed swap and unlock more badges as you teach and learn.",
    "#ffedb4",
  ],
];

export default function Features({ me }) {
  return (
    <div className="space-y-10">
      <div className="text-center">
        <span className="eyebrow">
          <GraduationCap size={18} />
          SkillLoop features
        </span>
        <h1 className="feature-title">
          Teach a skill. <span>Learn another.</span>
        </h1>
        <p>
          Find a partner, agree on a swap and plan your first lesson together.
        </p>
      </div>
      <section
        id="skill-circles"
        className="panel circle-callout grid grid-cols-1 items-center gap-7 md:grid-cols-[1.2fr_1fr]"
      >
        <div className="stack">
          <h2 className="flex items-center gap-3">
            <Network size={32} />
            Skill Circles
          </h2>
          <p>
            What happens when two students want to exchange skills, but neither
            can teach what the other needs?
          </p>
          <h3>Three students. Three skills. Everyone learns.</h3>
          <p>
            With Skill Circles, the person you teach doesn’t have to be the
            person you learn from.
          </p>
          <ol className="space-y-2">
            {example.map(({ person, skill }, i) => (
              <li key={skill}>
                <b>{person.name}</b> teaches <b>{skill}</b> to{" "}
                {example[(i + 1) % 3].person.name}.
              </li>
            ))}
          </ol>
          <p>
            Maya gets the Python lesson she wanted, even though Iris teaches
            robotics. SkillLoop finds the third partner and the circle starts
            when all three agree.
          </p>
          <Link className="btn self-start" href={me ? "/circles" : "/login"}>
            {me ? "Find my circles" : "Try a demo account"}{" "}
            <ArrowRight size={18} />
          </Link>
        </div>
        <Flow members={example} />
      </section>
      <section>
        <h2 className="mb-6">From first match to first review</h2>
        <div className="cards">
          {features.map(([Icon, title, copy, color]) => (
            <article
              key={title}
              className="panel"
              style={{ background: color }}
            >
              <Icon size={30} aria-hidden />
              <h3 className="mt-5 mb-2">{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="panel row flex-wrap gap-5">
        <div className="max-w-xl">
          <h2>Get started in three steps</h2>
          <p className="mt-2">
            Guided setup helps you add what you can teach, choose what you want
            to learn and discover matching partners.
          </p>
        </div>
        <Link href={me ? "/matches" : "/register"} className="btn primary">
          {me ? "See my matches" : "Create a free account"}{" "}
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
