"use client";

import { useEffect, useState } from "react";

/** Copyright year — read on the client (post-paint) so static prerendering stays stable. */
export function FooterYear() {
  const [year, setYear] = useState<string>("");
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setYear(new Date().toLocaleDateString("ur-PK", { year: "numeric" }));
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return <>{year}</>;
}
