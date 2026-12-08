"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type ResolvedTheme = "light" | "dark";

const THEME_STORAGE_KEY = "color-scheme";
const THEME_EVENT = "vu-theme-change";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme(): ResolvedTheme | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function getResolvedTheme(): ResolvedTheme {
  return getStoredScheme() ?? getSystemTheme();
}

function applyThemeToDocument(stored: ResolvedTheme | null): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", stored ?? "light dark");
  }
  const resolved = stored ?? getSystemTheme();
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

function subscribeTheme(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onMediaChange = () => {
    if (!getStoredScheme()) {
      applyThemeToDocument(null);
    }
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      applyThemeToDocument(getStoredScheme());
      listener();
    }
  };
  const onCustom = () => listener();

  mql.addEventListener("change", onMediaChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onCustom);

  return () => {
    mql.removeEventListener("change", onMediaChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onCustom);
  };
}

export function ThemeToggle() {
  const resolvedTheme = useSyncExternalStore<ResolvedTheme | null>(
    subscribeTheme,
    () => getResolvedTheme(),
    () => null
  );

  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    const current = getResolvedTheme();
    const target: ResolvedTheme = current === "dark" ? "light" : "dark";
    const system = getSystemTheme();
    const nextStored: ResolvedTheme | null = target === system ? null : target;

    try {
      if (nextStored === null) {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextStored);
      }
    } catch {
      // Ignore storage errors
    }

    applyThemeToDocument(nextStored);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  // Avoid hydration mismatch before client snapshot resolves
  if (resolvedTheme === null) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-[82px] rounded-full border border-slate-200 bg-white/80 dark:border-slate-700 dark:bg-slate-800/80"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>Light</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
          <span>Dark</span>
        </>
      )}
    </button>
  );
}
