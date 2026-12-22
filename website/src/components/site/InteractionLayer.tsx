"use client";

import { useEffect } from "react";

/**
 * Premium interaction layer (Master UI/UX transformation):
 *  - `.reveal[data-reveal]` elements reveal on scroll (IntersectionObserver).
 *  - `.spotlight` panels track the pointer with a soft radial highlight.
 *  - Adds the `js` class on <html> so CSS can progressively hide reveals.
 * Everything is additive and fails silent: no observer => content visible,
 * no pointer => the default spotlight position stays.
 */
export function InteractionLayer() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");

    // ---- scroll reveal ----
    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal[data-reveal]"),
    );
    if ("IntersectionObserver" in window && revealEls.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
      );
      revealEls.forEach((el) => io.observe(el));
      return () => io.disconnect();
    } else {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }
  }, []);

  // pointer spotlight — one passive listener for all .spotlight panels
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const panel = (e.target as HTMLElement | null)?.closest<HTMLElement>(".spotlight");
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      panel.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
