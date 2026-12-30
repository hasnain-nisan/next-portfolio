"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("portfolio-theme-change", callback);
  return () => window.removeEventListener("portfolio-theme-change", callback);
}

function getTheme() {
  return document.documentElement.dataset.portfolioTheme === "light" ? "light" : "dark";
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "dark");

  function toggleTheme() {
    const next = getTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.portfolioTheme = next;
    document.documentElement.classList.toggle("dark", next === "dark");
    document.cookie = `portfolio-theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    window.dispatchEvent(new Event("portfolio-theme-change"));
  }

  return (
    <button
      type="button"
      className="original-theme-switch"
      onClick={toggleTheme}
      aria-label="Light theme"
      aria-pressed={theme === "light"}
      title={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
    >
      <Sun className="original-theme-sun" aria-hidden="true" />
      <Moon className="original-theme-moon" aria-hidden="true" />
    </button>
  );
}
