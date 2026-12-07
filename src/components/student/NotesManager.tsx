"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { deleteNote, getBookmarks, getNotes } from "@/lib/progress";

export function NotesManager() {
  const [tab, setTab] = useState("bookmarks");
  const [bookmarks, setBookmarks] = useState<{ slug: string; titleUr: string; savedAt: number }[]>([]);
  const [notes, setNotes] = useState<
    { id: number; lessonSlug: string; lessonTitleUr: string; text: string; savedAt: number }[]
  >([]);

  useEffect(() => {
    // One-shot read from localStorage, deferred so state updates run in a
    // callback rather than synchronously in the effect body.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setBookmarks(getBookmarks());
      setNotes(getNotes());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const removeNote = (id: number) => {
    deleteNote(id);
    setNotes(getNotes());
  };

  return (
    <div dir="rtl" lang="ur" className="space-y-6">
      <Tabs
        ariaLabel="ذاتی مطالعہ کا انتظام"
        tabs={[
          { id: "bookmarks", label: `نشانیاں (${bookmarks.length})` },
          { id: "notes", label: `نوٹس (${notes.length})` },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "bookmarks" &&
        (bookmarks.length === 0 ? (
          <EmptyState
            title="ابھی کوئی نشانی نہیں"
            body="سبق پڑھتے ہوئے «نشانی لگائیں» کے بٹن سے اہم سبق یہاں محفوظ ہوں گے۔"
            action={
              <Link href="/read/mizan-as-sarf-01" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary">
                ڈیمو سبق پڑھیں
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {bookmarks.map((b) => (
              <li key={b.slug} className="flex items-center justify-between gap-4 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                <Link href={`/read/${b.slug}`} className="text-base font-bold text-primary hover:underline">
                  {b.titleUr}
                </Link>
                <span className="text-sm text-ink-muted">
                  {new Date(b.savedAt).toLocaleDateString("ur-PK")}
                </span>
              </li>
            ))}
          </ul>
        ))}

      {tab === "notes" &&
        (notes.length === 0 ? (
          <EmptyState
            title="ابھی کوئی نوٹ نہیں"
            body="سبق کے صفحے پر «نوٹ» کے بٹن سے اپنے ذاتی نوٹس یہاں جمع ہوں گے۔"
          />
        ) : (
          <ul className="space-y-3">
            {notes.map((n) => (
              <li key={n.id} className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <Link href={`/read/${n.lessonSlug}`} className="text-sm font-bold text-primary hover:underline">
                    {n.lessonTitleUr}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-muted">
                      {new Date(n.savedAt).toLocaleDateString("ur-PK")}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeNote(n.id)}
                      className="rounded-md border border-danger/40 px-2.5 py-1 text-xs text-danger hover:bg-danger/10"
                    >
                      حذف کریں
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-base leading-8">{n.text}</p>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
