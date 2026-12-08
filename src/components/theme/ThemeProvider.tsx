"use client";

import {
  createContext,
  useCallback,
  useContext,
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

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeAttr, getTheme, () => DEFAULT_THEME);
  const reading = useSyncExternalStore(subscribeAttr, getReading, () => "day" as ReadingMode);

  /** Persisted preference (localStorage now; user profile once accounts exist). */
  const setTheme = useCallback((next: ThemeId) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("dna-theme", next);
    } catch {
      /* private mode — preference simply won't persist */
    }
  }, []);

  const setReading = useCallback((next: ReadingMode) => {
    if (next === "night") {
      document.documentElement.setAttribute("data-reading", "night");
    } else {
      document.documentElement.removeAttribute("data-reading");
    }
    try {
      localStorage.setItem("dna-reading", next);
    } catch {
      /* ignore */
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
