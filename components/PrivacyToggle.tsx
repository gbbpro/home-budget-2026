"use client";
import { useEffect, useState } from "react";

/** Eye button: blurs every dollar amount so nobody nearby can read them. Remembered per browser. */
export default function PrivacyToggle({ className = "" }: { className?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(document.documentElement.classList.contains("privacy"));
  }, []);

  const toggle = () => {
    const next = !hidden;
    setHidden(next);
    document.documentElement.classList.toggle("privacy", next);
    try {
      if (next) localStorage.setItem("hideAmounts", "1");
      else localStorage.removeItem("hideAmounts");
    } catch {}
  };

  const icon = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={hidden}
      aria-label={hidden ? "Show amounts" : "Hide amounts"}
      title={hidden ? "Show amounts" : "Hide amounts"}
      className={`btn-ghost gap-1 text-xs ${hidden ? "text-brand-700 dark:text-brand-300" : ""} ${className}`}
    >
      {hidden ? (
        <svg {...icon}><path d="M3 3l18 18" /><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3.2 4.4" /><path d="M6.6 6.6A13 13 0 0 0 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.6-1.3" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
      ) : (
        <svg {...icon}><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      )}
      <span className="hidden sm:inline">{hidden ? "Show" : "Hide"}</span>
    </button>
  );
}
