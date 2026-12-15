"use client";
import { createContext, useRef, useState } from "react";
import { CheckCircle, AlertCircle, X, PartyPopper, Award } from "lucide-react";

function Celebration({ milestone, badges = [] }) {
  const loop = milestone === "circle";
  return (
    <>
      <span aria-hidden className="confetti">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              "--x": `${(i - 6.5) * 12}px`,
              "--y": `${-58 - ((i * 37) % 67)}px`,
            }}
          />
        ))}
      </span>
      <PartyPopper aria-hidden className="shrink-0" size={28} />
      <div>
        <strong className="block text-lg">
          {loop ? "The loop is complete!" : "Exchange complete!"}
        </strong>
        {loop
          ? "Three students. Three skills. Zero cost."
          : "You taught each other something new. Leave a review in Completed."}
        {badges.map((badge) => (
          <strong key={badge} className="flex items-center gap-2 mt-2">
            <Award size={18} />
            Badge earned: {badge}
          </strong>
        ))}
      </div>
    </>
  );
}

export const Toast = createContext(null);
export default function Notifications({ children }) {
  const [notice, set] = useState("");
  const timer = useRef();
  const sequence = useRef(0);
  function notify(message, error = false, { milestone, badges } = {}) {
    clearTimeout(timer.current);
    set({ message, error, milestone, badges, id: ++sequence.current });
    timer.current = setTimeout(
      () => set(""),
      error ? 8000 : milestone ? 5000 : 3500,
    );
  }
  return (
    <Toast.Provider value={notify}>
      {children}
      {notice && (
        <div
          key={notice.id}
          className={
            "toast flex items-center gap-3 " +
            (notice.milestone ? "celebration" : "")
          }
          role={notice.error ? "alert" : "status"}
        >
          {notice.milestone ? (
            <Celebration {...notice} />
          ) : notice.error ? (
            <AlertCircle className="shrink-0 text-orange-300" />
          ) : (
            <CheckCircle className="shrink-0 text-emerald-200" />
          )}
          {!notice.milestone && notice.message}
          <button aria-label="Dismiss" onClick={() => set("")}>
            <X size={18} />
          </button>
        </div>
      )}
    </Toast.Provider>
  );
}
