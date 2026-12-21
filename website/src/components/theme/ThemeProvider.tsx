"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DEFAULT_THEME, type ReadingMode, type ThemeId } from "@/lib/themes";

/**
 * One shared design system with three selectable themes. The <html>
 * data-theme / data-reading attributes ARE the store (set before first paint
 * by the init script, updated by setTheme/setReading below), so every
 * consumer re-renders through useSyncExternalStore — no cascading setState.
 * Default: Theme 3 — Emerald Green & Gold.
 */
function subscribeAttr(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-reading"],
  });
  return () => observer.disconnect();
}

function getTheme(): ThemeId {
  const value = document.documentElement.getAttribute("data-theme");
  return value === "navy" || value === "parchment" || value === "emerald"
    ? value
    : DEFAULT_THEME;
}

function getReading(): ReadingMode {
  return document.documentElement.getAttribute("data-reading") === "night"
    ? "night"
    : "day";
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  reading: ReadingMode;
  setReading: (mode: ReadingMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  reading: "day",
  setReading: () => {},
});

/** Read the persisted preference (private mode → default). */
function savedTheme(): ThemeId {
  try {
    const saved = localStorage.getItem("dna-theme");
    return saved === "navy" || saved === "parchment" || saved === "emerald"
      ? saved
      : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function savedNight(): boolean {
  try {
    return localStorage.getItem("dna-reading") === "night";
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeAttr, getTheme, () => DEFAULT_THEME);
  const reading = useSyncExternalStore(subscribeAttr, getReading, () => "day" as ReadingMode);

  /* Soft navigations (e.g. the language switcher, §1) re-render <html> from
     the server payload, which does not carry the client-side data-theme /
     data-reading attributes. Re-apply the persisted preference whenever the
     attributes disappear — switching language must NEVER reset the selected
     theme (§8). No-fight guard: only sets when the attribute differs from
     the persisted value. */
  useEffect(() => {
    const apply = () => {
      const el = document.documentElement;
      const wanted = savedTheme();
      if (el.getAttribute("data-theme") !== wanted) {
        el.setAttribute("data-theme", wanted);
      }
      if (savedNight() && el.getAttribute("data-reading") !== "night") {
        el.setAttribute("data-reading", "night");
      }
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-reading"],
    });
    return () => observer.disconnect();
  }, []);

  /** Persisted preference (localStorage now; user profile once accounts exist). */
  const setTheme = useCallback((next: ThemeId) => {
    try {
      localStorage.setItem("dna-theme", next);
    } catch {
      /* private mode — preference simply won't persist */
    }
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const setReading = useCallback((next: ReadingMode) => {
    try {
      localStorage.setItem("dna-reading", next);
    } catch {
      /* ignore */
    }
    if (next === "night") {
      document.documentElement.setAttribute("data-reading", "night");
    } else {
      document.documentElement.removeAttribute("data-reading");
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, reading, setReading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
