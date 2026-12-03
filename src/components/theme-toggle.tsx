"use client";

import { Moon, Sun } from "lucide-react";
import { setMode } from "@/lib/theme";

export function ThemeToggle() {
  function toggle() {
    setMode(document.documentElement.classList.contains("dark") ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-9 items-center justify-center rounded-md text-muted transition-colors hover:text-foreground"
      aria-label="Toggle dark mode"
    >
      <Moon className="theme-icon-moon size-4" aria-hidden />
      <Sun className="theme-icon-sun size-4" aria-hidden />
    </button>
  );
}
