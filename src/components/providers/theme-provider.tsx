"use client";

import { useEffect, useState, useRef } from "react";
import { Moon, Sun } from "lucide-react";

/**
 * PixelMart Theme Hook
 * Manages Light/Dark/System theme with persistent preference using localStorage.
 * No external dependencies - self-contained implementation.
 */
export function usePixelMartTheme() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");

  // Hydrate the persisted preference after mount: localStorage is not
  // available during server rendering / prerendering.
  useEffect(() => {
    const stored = localStorage.getItem("pixelmart-theme");
    if (stored === "light" || stored === "dark" || stored === "system") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of an external store (localStorage)
      setTheme(stored);
    }
  }, []);

  // Apply theme to html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") {
      // Honor system preference
      root.classList.remove("dark");
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      }
    } else if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("dark"); // double remove is safe
    } else {
      root.classList.remove("dark");
    }
    // Update button icons based on theme
    const moon = document.querySelector(".theme-moon");
    const sun = document.querySelector(".theme-sun");
    if (moon && sun) {
      if (theme === "dark") {
        moon.classList.add("hidden");
        sun.classList.remove("hidden");
      } else {
        moon.classList.remove("hidden");
        sun.classList.add("hidden");
      }
    }
  }, [theme]);

  // Persist theme change to localStorage
  useEffect(() => {
    localStorage.setItem("pixelmart-theme", theme);
  }, [theme]);

  return { theme, setTheme };
}

/**
 * Theme Toggle Button Component
 * Provides a reliable light/dark/system toggle button.
 */
export function ThemeToggleButton() {
  const { theme, setTheme } = usePixelMartTheme();

  const handleClick = () => {
    if (theme === "system") {
      setTheme("light");
    } else if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="rounded-full p-1.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors theme-toggle-btn"
    >
      <Moon
        className="size-4.5 shrink-0 theme-moon"
        style={{ color: theme === "dark" ? "currentColor" : "var(--primary)" }}
      />
      <Sun
        className="size-4.5 shrink-0 theme-sun hidden"
        style={{ color: theme === "light" ? "currentColor" : "var(--primary)" }}
      />
    </button>
  );
}

/**
 * Sidebar Theme Toggle
 * Compact version for dashboard sidebars
 */
export function ThemeToggleSidebar() {
  const { theme, setTheme } = usePixelMartTheme();

  const handleClick = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <button
      onClick={handleClick}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="rounded-full p-1 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors"
    >
      <Moon
        className="size-4 shrink-0"
        style={{ color: theme === "dark" ? "currentColor" : "var(--primary)" }}
      />
      <Sun
        className="size-4 shrink-0 hidden"
        style={{ color: theme === "light" ? "currentColor" : "var(--primary)" }}
      />
    </button>
  );
}


