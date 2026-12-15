"use client";
import { createContext, useRef, useState } from "react";

export const Toast = createContext(null);
export default function Notifications({ children }) {
  const [notice, set] = useState("");
  const timer = useRef();
  function notify(message) {
    clearTimeout(timer.current);
    set(message);
    timer.current = setTimeout(() => set(""), 4000);
  }
  return (
    <Toast.Provider value={notify}>
      {children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Toast.Provider>
  );
}
