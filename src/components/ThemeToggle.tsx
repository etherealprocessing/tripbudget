"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dark/light slider. Defaults to dark; persists choice in localStorage. */
export function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    const root = document.documentElement;
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={isDark}
      aria-label="Toggle dark mode"
      title={isDark ? "Switch to light" : "Switch to dark"}
      className={cn(
        "relative inline-flex h-8 w-14 items-center rounded-full border border-line p-1 transition-colors",
        isDark ? "bg-jungle" : "bg-sand"
      )}
    >
      <span
        className={cn(
          "grid h-6 w-6 place-items-center rounded-full bg-card shadow-sm transition-transform",
          mounted && isDark ? "translate-x-6" : "translate-x-0"
        )}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 text-brand" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-sun-dark" />
        )}
      </span>
    </button>
  );
}
