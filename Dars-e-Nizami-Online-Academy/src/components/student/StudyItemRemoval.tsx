"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Remove one of the user's OWN saved items (bookmark, note, vocabulary word). */
export function StudyItemRemoval({
  endpoint,
  id,
  labelUr = "حذف کیجیے",
}: {
  endpoint: "/api/bookmarks" | "/api/notes" | "/api/vocabulary";
  id: string;
  labelUr?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={remove}
      className="rounded-md border border-line px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-danger/50 hover:text-danger disabled:opacity-50"
    >
      {busy ? "…" : labelUr}
    </button>
  );
}
