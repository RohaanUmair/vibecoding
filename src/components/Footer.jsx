import { Infinity as Loop, ArrowUpRight } from "lucide-react";
import Link from "./Link";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <Loop size={46} strokeWidth={3.2} aria-hidden />
      SkillLoop
    </Link>
  );
}

const repository = "https://github.com/RohaanUmair/vibecoding";
function Repository() {
  return (
    <a className="flex items-center gap-1" href={repository}>
      View on GitHub <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export default function Footer({ compact }) {
  return (
    <footer>
      <div className="wrap">
        {compact ? (
          <div className="row flex-wrap gap-4 pt-5">
            <Brand />
            <div className="flex gap-5 flex-wrap font-bold">
              <Link href="/features">Features</Link>
              <Link href="/#how">How it works</Link>
              <Repository />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.6fr] gap-8 py-10">
            <div className="col-span-2 lg:col-span-1">
              <Brand />
              <strong className="block mt-2">Trade skills, not money.</strong>
              <p className="mt-2 max-w-xs">
                Find a learning partner on campus and swap lessons for free.
              </p>
            </div>
            <div className="footer-links">
              <strong>Product</strong>
              <Link href="/features">Features</Link>
              <Link href="/#how">How it works</Link>
              <Link href="/features#skill-circles">Skill Circles</Link>
            </div>
            <div className="footer-links">
              <strong>Community</strong>
              <Link href="/explore">Explore skills</Link>
              <Link href="/register">Join SkillLoop</Link>
              <Link href="/login">Log in</Link>
            </div>
            <div className="footer-links col-span-2 lg:col-span-1">
              <strong>About SkillLoop</strong>
              <p>
                Every student has something to teach. SkillLoop connects
                classmates who can help each other reach their learning goals.
              </p>
              <Repository />
            </div>
          </div>
        )}
        <div
          className={
            "row flex-wrap gap-3 py-5 text-sm " +
            (compact ? "" : "border-t border-stone-300")
          }
        >
          <span>© 2026 SkillLoop</span>
          <span>
            Built for AIRICE &apos;26 — Air University Karachi Campus.
          </span>
          <span>Made for students, by a student.</span>
        </div>
      </div>
    </footer>
  );
}
