"use client";

import type { Lesson } from "./types";

export interface StoredBookmark {
  slug: string;
  titleUr: string;
  savedAt: number;
}

export interface StoredNote {
  id: number;
  lessonSlug: string;
  lessonTitleUr: string;
  text: string;
  savedAt: number;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore — private mode */
  }
}

/**
 * Client-side study state for the design phase. Accounts, server-side
 * progress and teacher dashboards arrive with the backend phase — this
 * note is shown to students in the UI, never presented as final behaviour.
 */
export const keys = {
  bookmarks: "dna-bookmarks",
  notes: "dna-notes",
  completed: "dna-completed",
  last: "dna-last-lesson",
  theme: "dna-theme",
  reading: "dna-reading",
};

export function getBookmarks(): StoredBookmark[] {
  return read<StoredBookmark[]>(keys.bookmarks, []);
}

export function isBookmarked(slug: string): boolean {
  return getBookmarks().some((b) => b.slug === slug);
}

export function toggleBookmark(lesson: Pick<Lesson, "slug" | "titleUr">): boolean {
  const list = getBookmarks();
  const exists = list.some((b) => b.slug === lesson.slug);
  const next = exists
    ? list.filter((b) => b.slug !== lesson.slug)
    : [{ slug: lesson.slug, titleUr: lesson.titleUr, savedAt: Date.now() }, ...list];
  write(keys.bookmarks, next);
  return !exists;
}

export function getNotes(): StoredNote[] {
  return read<StoredNote[]>(keys.notes, []);
}

export function addNote(lessonSlug: string, lessonTitleUr: string, text: string) {
  const note: StoredNote = {
    id: Date.now(),
    lessonSlug,
    lessonTitleUr,
    text,
    savedAt: Date.now(),
  };
  write(keys.notes, [note, ...getNotes()]);
  return note;
}

export function deleteNote(id: number) {
  write(
    keys.notes,
    getNotes().filter((n) => n.id !== id),
  );
}

export function getCompleted(): string[] {
  return read<string[]>(keys.completed, []);
}

export function isCompleted(slug: string): boolean {
  return getCompleted().includes(slug);
}

export function markComplete(slug: string) {
  const done = getCompleted();
  if (!done.includes(slug)) write(keys.completed, [...done, slug]);
}

export function setLastLesson(lesson: Pick<Lesson, "slug" | "titleUr">) {
  write(keys.last, { slug: lesson.slug, titleUr: lesson.titleUr, at: Date.now() });
}

export function getLastLesson(): { slug: string; titleUr: string; at: number } | null {
  return read<{ slug: string; titleUr: string; at: number } | null>(keys.last, null);
}
