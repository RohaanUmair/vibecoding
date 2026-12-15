import Link from "./Link";
import Image from "next/image";
import { avatarPath } from "@/lib/avatars";
import {
  ArrowRight,
  ArrowUpRight,
  CodeXml,
  PenTool,
  Languages,
  Camera,
  Music2,
  ChartNoAxesCombined,
  GraduationCap,
  BookOpen,
  Repeat2,
  Users,
  Compass,
} from "lucide-react";

export const groups = [
  [
    "Coding",
    CodeXml,
    "#d6edff",
    /python|javascript|web development|coding|programming|java|react|html|sql|css|c\+\+/i,
  ],
  ["Design", PenTool, "#e7dcff", /figma|design|illustration|drawing|art/i],
  [
    "Languages",
    Languages,
    "#ffedb4",
    /spanish|french|german|language|english|japanese|urdu|chinese|arabic/i,
  ],
  ["Music", Music2, "#ffdbd1", /music|piano|guitar|singing|violin/i],
  ["Media", Camera, "#cef0df", /photo|video|film|editing/i],
  [
    "Business",
    ChartNoAxesCombined,
    "#fbdcee",
    /excel|marketing|business|finance|accounting/i,
  ],
  [
    "Academics",
    BookOpen,
    "#ffedb4",
    /calculus|statistics|math|writing|speaking|physics|chemistry/i,
  ],
];
export function categoryOf(skill) {
  return groups.find((g) => g[3].test(skill))?.[0] || "Other";
}
export function Landing({ me, people }) {
  return (
    <>
      <section className="wrap hero">
        <div>
          <span className="eyebrow">
            <GraduationCap size={19} /> Student skill exchange
          </span>
          <h1>
            Trade skills,
            <br />
            <span>
              not money<em>.</em>
              <svg viewBox="0 0 420 25" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M2 19Q156 -10 397 9L418 17Q210 5 12 24Z"
                />
              </svg>
            </span>
          </h1>
          <p className="intro">
            What if the skill you already know could pay for the skill you’ve
            always wanted to learn?
          </p>
          <div className="flex gap-3 sm:gap-4 flex-wrap">
            <Link
              className="btn primary"
              href={me ? "/dashboard" : "/register"}
            >
              {me ? "Dashboard" : "Get started free"} <ArrowRight size={20} />
            </Link>
            <Link className="btn" href="/explore">
              <Compass size={20} /> Explore skills
            </Link>
          </div>
          <div className="flex items-center gap-3 mt-8 text-sm font-semibold text-stone-600">
            <div className="flex -space-x-2">
              {[1, 2, 5, 8].map((i) => (
                <Image
                  key={i}
                  unoptimized
                  className="rounded-full border-2 border-[#fffaf0]"
                  width={36}
                  height={36}
                  src={avatarPath(i)}
                  alt=""
                />
              ))}
            </div>
            Join {people.length + Number(!!me)} students sharing skills
          </div>
        </div>
        <div className="art">
          <Image
            unoptimized
            priority
            src="/loop.svg"
            alt="Two students swapping coding and design skills"
            width={580}
            height={470}
          />
          <span>
            <CodeXml /> Python
          </span>
          <span>
            <PenTool /> UI Design
          </span>
        </div>
      </section>
      <section className="categories">
        <div className="wrap">
          <div className="row mb-6">
            <h2>Explore by category</h2>
            <Link className="inline" href="/explore">
              View all <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {groups.slice(0, 6).map(([title, Icon, color]) => (
              <Link
                key={title}
                className="tile"
                style={{ background: color }}
                href={"/explore?category=" + title}
              >
                <Icon size={32} />
                <ArrowUpRight className="absolute right-4 top-4" size={19} />
                {title}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="how" className="wrap py-16">
        <h2>How it works</h2>
        <div className="cards mt-6">
          {[
            [
              BookOpen,
              "Share your skills",
              "List what you can teach and what you want to learn.",
            ],
            [
              Users,
              "Find a partner",
              "See who offers the skills you want and wants yours in return.",
            ],
            [
              Repeat2,
              "Make the exchange",
              "Send a request, agree on a time and learn from each other.",
            ],
          ].map(([Icon, title, copy]) => (
            <div className="panel" key={title}>
              <Icon />
              <h3 className="my-3">{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
