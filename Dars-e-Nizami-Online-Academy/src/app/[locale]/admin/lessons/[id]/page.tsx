import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/server/db";
import {
  LessonEditor,
  type EditorBlock,
  type BlockType,
} from "@/components/admin/LessonEditor";
import type { LessonSectionKey } from "@/lib/constants/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

// A per-lesson editor: rendered on demand (blocking) — it reads live DB rows
// (uncached prisma inside Suspense) and usePathname in the chrome.
export const instant = false;

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "سبق ایڈیٹر",
  description: "بلاکس کی تحریر، ترتیب، ورژن اور اشاعتی سلسلہ۔",
};

export default async function AdminLessonEditPage({ params }: Props) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          …ایڈیٹر لوڈ ہو رہا ہے
        </div>
      }
    >
      <LessonEdit id={id} />
    </Suspense>
  );
}

/** DB rows → editor format: arrays become editable line-based text. */
function toEditorBlock(
  block: { id: string; type: string; data: unknown; sectionKey?: string | null },
  index: number,
  arabicOrder: Map<number, number>,
): EditorBlock | null {
  const type = block.type as BlockType;
  const d = (block.data ?? {}) as Record<string, unknown>;
  const data: Record<string, unknown> = { ...d };

  if (type === "URDU_TRANSLATION") {
    const arabicBlockOrder = Number(d.arabicBlockOrder ?? 0);
    data.arabicBlockOrder = arabicOrder.get(arabicBlockOrder) ?? arabicBlockOrder;
  } else if (type === "EXAMPLE" || type === "GLOSSARY") {
    const items = (d.items as { ar?: string; ur?: string; note?: string }[]) ?? [];
    data.items = items.map((it) => [it.ar, it.ur, it.note].filter(Boolean).join(" | ")).join("\n");
  } else if (type === "TABLE") {
    data.headers = ((d.headers as string[]) ?? []).join(" | ");
    data.rows = ((d.rows as string[][]) ?? []).map((r) => r.join(" | ")).join("\n");
  } else if (type === "SUMMARY") {
    data.points = ((d.points as string[]) ?? []).join("\n");
  }

  return { key: `b${block.id}-${index}`, type, data, sectionKey: (block.sectionKey as LessonSectionKey | null) ?? undefined };
}

async function LessonEdit({ id }: { id: string }) {
  const lesson = await prisma.lesson.findFirst({
    where: { id, deletedAt: null },
    include: {
      book: { select: { titleUr: true } },
      subject: { select: { nameUr: true } },
      blocks: { orderBy: { orderIndex: "asc" } },
      versions: { orderBy: { versionNumber: "desc" } },
    },
  });
  if (!lesson) notFound();

  // LessonVersion keeps editorId only — resolve editor names separately.
  const editorIds = [...new Set(lesson.versions.map((v) => v.editorId).filter(Boolean))] as string[];
  const editors = await prisma.user.findMany({
    where: { id: { in: editorIds } },
    select: { id: true, profile: { select: { displayName: true } } },
  });
  const editorNameById = new Map(editors.map((u) => [u.id, u.profile?.displayName ?? null]));

  // map DB orderIndex → display index for translation links
  const arabicOrder = new Map<number, number>();
  lesson.blocks.forEach((b, i) => {
    if (b.type === "ARABIC_PASSAGE") arabicOrder.set(b.orderIndex, i + 1);
  });
  const editorBlocks = lesson.blocks
    .map((b, i) => toEditorBlock(b, i, arabicOrder))
    .filter((b): b is EditorBlock => b !== null);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "اسباق کا انتظام", href: "/admin/lessons" },
          { label: lesson.titleUr },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{lesson.titleUr}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {lesson.book.titleUr} · {lesson.subject.nameUr} · کوڈ {lesson.uniqueLessonCode} ·{" "}
          <Link href={`/read/${lesson.uniqueLessonCode}`} className="text-accent hover:underline">
            عوامی صفحہ
          </Link>
        </p>
      </header>

      <LessonEditor
        lessonId={lesson.id}
        initialTitle={lesson.titleUr}
        initialStatus={lesson.publicationStatus}
        initialBlocks={editorBlocks}
        versions={lesson.versions.map((v) => ({
          id: v.id,
          versionNumber: v.versionNumber,
          editorNameUr: v.editorId ? editorNameById.get(v.editorId) ?? null : null,
          changeSummaryUr: v.changeSummaryUr,
          createdAt: v.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
