import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { studyLibraryCounts } from "@/server/queries/student";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میری مطالعہ لائبریری",
  description: "نشانیاں، نوٹس، مطالعہ تاریخ، ریویژن لسٹ، مکمل اسباق، محفوظ لغت اور اہداف۔",
};

const SECTIONS = [
  { href: "/study/bookmarks", titleUr: "میری نشانیاں", descUr: "نشانیاں اور ہائی لائٹس", icon: "✦" },
  { href: "/notes", titleUr: "میرے نوٹس", descUr: "سبق بہ سبق ذاتی تحریریں", icon: "✎" },
  { href: "/study/history", titleUr: "مطالعہ کی تاریخ", descUr: "کب کیا پڑھا اور کہاں تک", icon: "⏱" },
  { href: "/study/revision", titleUr: "میری ریویژن لسٹ", descUr: "دہرانے کے لیے منتخب اسباق", icon: "↻" },
  { href: "/study/completed", titleUr: "میرے مکمل اسباق", descUr: "جو اسباق آپ نے مکمل کیے", icon: "✓" },
  { href: "/vocabulary", titleUr: "میرا محفوظ لغت", descUr: "مشکل عربی الفاظ بمعنی و جذر", icon: "غ" },
  { href: "/study/goals", titleUr: "میرے اہدافِ مطالعہ", descUr: "روزانہ و ہفتہ وار ہدف اور مسلسل مطالعہ", icon: "★" },
] as const;

async function StudyHub() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const counts = await studyLibraryCounts(user.id);

  const countFor = (href: string) =>
    href === "/study/bookmarks"
      ? counts.bookmarks + counts.highlights
      : href === "/notes"
        ? counts.notes
        : href === "/study/history"
          ? counts.history
          : href === "/study/revision"
            ? counts.revision
            : href === "/study/completed"
              ? counts.completed
              : href === "/vocabulary"
                ? counts.vocabulary
                : null;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          className="group rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between gap-3">
            <span aria-hidden className="grid size-11 place-items-center rounded-full bg-primary/10 text-xl text-primary">
              {s.icon}
            </span>
            {countFor(s.href) !== null && (
              <span className="rounded-full bg-surface-alt px-3 py-1 text-sm font-bold tabular-nums text-ink-muted">
                {countFor(s.href)}
              </span>
            )}
          </div>
          <h2 className="mt-3 text-lg font-bold text-ink group-hover:text-primary">{s.titleUr}</h2>
          <p className="mt-1 text-sm text-ink-muted">{s.descUr}</p>
        </Link>
      ))}
    </div>
  );
}

export default function StudyPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری" }]} />
      <h1 className="mb-2 text-3xl font-bold text-primary">میری مطالعہ لائبریری</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        آپ کا ذاتی مطالعہ — نشانیاں، نوٹس، تاریخ، ریویژن، مکمل اسباق، لغت اور اہداف۔ سب کچھ صرف آپ کے لیے۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <StudyHub />
      </Suspense>
    </div>
  );
}
