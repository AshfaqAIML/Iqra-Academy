"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LESSONS } from "@/data/lessons";
import { EXAMS } from "@/data/exam";
import { getBookmarks, getCompleted, getLastLesson, getNotes } from "@/lib/progress";
import { CourseSelector, type SelectorProgramme } from "@/components/learn/CourseSelector";
import { ThemeSwitcher, ReadingModeToggle } from "@/components/theme/ThemeSwitcher";
import { ProgressBar, ProgressRing } from "@/components/ui/ProgressBar";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function DashboardClient({
  programmes,
}: {
  programmes: readonly SelectorProgramme[];
}) {
  const [ready, setReady] = useState(false);
  const [last, setLast] = useState<{ slug: string; titleUr: string } | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState(0);
  const [notes, setNotes] = useState(0);

  useEffect(() => {
    // One-shot read from localStorage, deferred so state updates run in a
    // callback rather than synchronously in the effect body.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setLast(getLastLesson());
      setCompleted(getCompleted());
      setBookmarks(getBookmarks().length);
      setNotes(getNotes().length);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalLessons = LESSONS.length;
  const completionPct = totalLessons ? (completed.length / totalLessons) * 100 : 0;
  const exam = EXAMS[0];

  return (
    <div dir="rtl" lang="ur" className="space-y-8">
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-primary">
              خوش آمدید — آپ کا مطالعہ جاری رکھیے
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              اکاؤنٹ سسٹم آنے تک آپ کی پیش رفت اسی براؤزر میں محفوظ ہوتی ہے — اس کا تعارف
              سیدھا دکھایا جاتا ہے۔
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeSwitcher />
            <ReadingModeToggle />
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Continue learning */}
        <Card className="lg:col-span-2">
          <CardHeader title="مطالعہ جاری رکھیے" />
          <CardBody>
            {ready && last ? (
              <Link
                href={`/read/${last.slug}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4 hover:bg-primary/10"
              >
                <div>
                  <p className="text-base font-bold text-primary">{last.titleUr}</p>
                  <p className="text-sm text-ink-muted">آخری مرتبہ کھولا گیا سبق</p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">
                  جاری رکھیں
                </span>
              </Link>
            ) : (
              <Link
                href="/read/mizan-as-sarf-01"
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-line px-5 py-4 hover:border-primary/40"
              >
                <div>
                  <p className="text-base font-bold text-primary">پہلا ڈیمو سبق پڑھیے</p>
                  <p className="text-sm text-ink-muted">تعریفِ علمِ صرف اور تصریف کا تعارف</p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">
                  آغاز کیجیے
                </span>
              </Link>
            )}
          </CardBody>
        </Card>

        {/* Progress */}
        <Card>
          <CardHeader title="پیش رفت" description="حقیقی اعداد — ڈیمو اسباق کے مطابق" />
          <CardBody className="flex items-center justify-around gap-4">
            <ProgressRing value={completionPct} label="اسباق مکمل" />
            <div className="space-y-2 text-sm">
              <p>
                مکمل: <strong className="tabular-nums">{completed.length}</strong> از{" "}
                <strong className="tabular-nums">{totalLessons}</strong>
              </p>
              <p>
                نشانیاں: <strong className="tabular-nums">{bookmarks}</strong>
              </p>
              <p>
                نوٹس: <strong className="tabular-nums">{notes}</strong>
              </p>
              <Link href="/notes" className="block text-accent hover:underline">
                ذاتی کتب دیکھیے →
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Enrolment */}
      <Card>
        <CardHeader
          title="میرا نصابی پروگرام"
          description="پروگرام اور تعلیمی سال منتخب کیجیے — داخلے کا مکمل سسٹم اکاؤنٹ مرحلے میں آئے گا۔"
        />
        <CardBody>
          <CourseSelector programmes={programmes} />
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lesson-wise progress */}
        <Card>
          <CardHeader title="سبق بہ سبق پیش رفت" />
          <CardBody className="space-y-4">
            {LESSONS.map((l) => (
              <ProgressBar
                key={l.slug}
                value={ready && completed.includes(l.slug) ? 100 : 0}
                label={l.titleUr}
              />
            ))}
            <p className="text-xs leading-6 text-ink-muted">
              سبق کو «مکمل» اس وقت تک نہیں کہا جاتا جب تک اس کا مطالعہ اور امتحان مکمل نہ ہو —
              فی الحال ڈیمو اسباق ہی دستیاب ہیں۔
            </p>
          </CardBody>
        </Card>

        {/* Upcoming exam */}
        <Card>
          <CardHeader title="آنے والا امتحان" />
          <CardBody>
            <Link
              href={`/exam/${exam.slug}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent/40 bg-accent/5 px-5 py-4 hover:bg-accent/10"
            >
              <div>
                <p className="text-base font-bold text-primary">{exam.titleUr}</p>
                <p className="text-sm text-ink-muted">
                  {exam.questions.length} سوالات · {exam.durationMinutes} منٹ
                </p>
              </div>
              <span className="rounded-md bg-accent px-4 py-2 text-base text-white">
                امتحان دیجیے
              </span>
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
