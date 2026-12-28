"use client";

import { useState } from "react";

export default function Reveal({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="mt-2">
      <button type="button" className="btn btn-outline-primary" aria-expanded={shown} onClick={() => setShown(!shown)}>
        {shown ? "🙈 Hide answer" : "💡 Show answer"}
      </button>
      {shown && <div className="border-top mt-3 pt-3">{children}</div>}
    </div>
  );
}
