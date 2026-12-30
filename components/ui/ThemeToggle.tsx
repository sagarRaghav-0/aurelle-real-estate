"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { setTheme } = useTheme();

  function switchTheme() {
    // Check the applied theme at click time, including a system preference.
    const dark = document.documentElement.dataset.theme === "dark";
    setTheme(dark ? "light" : "dark");
  }

  return (
    <button type="button" className="theme-toggle" onClick={switchTheme}>
      <span className="theme-to-dark">
        <Moon size={18} strokeWidth={1.55} aria-hidden="true" />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="theme-to-light">
        <Sun size={20} strokeWidth={1.55} aria-hidden="true" />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  );
}
