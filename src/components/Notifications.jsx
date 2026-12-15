"use client";
import { createContext, useRef, useState } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

export const Toast = createContext(null);
export default function Notifications({ children }) {
  const [notice, set] = useState("");
  const timer = useRef();
  function notify(message, error = false) {
    clearTimeout(timer.current);
    set({ message, error });
    timer.current = setTimeout(() => set(""), error ? 8000 : 4000);
  }
  return (
    <Toast.Provider value={notify}>
      {children}
      {notice && (
        <div
          className="toast flex items-center gap-3"
          role={notice.error ? "alert" : "status"}
        >
          {notice.error ? (
            <AlertCircle className="shrink-0 text-orange-300" />
          ) : (
            <CheckCircle className="shrink-0 text-emerald-200" />
          )}
          {notice.message}
          <button aria-label="Dismiss" onClick={() => set("")}>
            <X size={18} />
          </button>
        </div>
      )}
    </Toast.Provider>
  );
}
