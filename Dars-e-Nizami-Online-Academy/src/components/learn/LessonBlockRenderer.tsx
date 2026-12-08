import type { LessonBlock } from "@/lib/types";
import { useTranslations } from "next-intl";
import {
  ArabicTextBlock,
  UrduTranslationBlock,
  ExplanationBlock,
  EditorNoteBlock,
} from "./TextBlocks";
import { ExerciseBlock, VocabularyList } from "./ExerciseBlock";
import { Callout } from "@/components/ui/Callout";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 mt-10 flex items-center gap-3 text-xl font-bold text-primary">
      <span aria-hidden className="gold-rule inline-block w-8" />
      {children}
    </h3>
  );
}

function RtlTable({
  caption,
  headers,
  rows,
  arabicColumn,
}: {
  caption?: string;
  headers: string[];
  rows: string[][];
  arabicColumn?: number;
}) {
  const arCol = arabicColumn ?? 1;
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
      <table className="w-full min-w-[28rem] text-base">
        {caption && (
          <caption dir="rtl" lang="ur" className="px-4 pt-3 text-start text-sm text-ink-muted">
            {caption}
          </caption>
        )}
        <thead className="bg-surface-alt">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-4 py-2.5 text-start font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line/80">
              {row.map((cell, j) =>
                j === arCol ? (
                  <td key={j} dir="rtl" lang="ar" className="px-4 py-2.5 font-arabic text-lg">
                    {cell}
                  </td>
                ) : (
                  <td key={j} dir="rtl" lang="ur" className="font-urdu px-4 py-2.5">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Renders the structured lesson blocks — Arabic and Urdu ALWAYS paired. */
export function LessonBlockRenderer({ blocks }: { blocks: readonly LessonBlock[] }) {
  const t = useTranslations("reader");
  // License-status labels are interface; the attachment itself is content.
  const licenseLabels: Record<string, string> = {
    PUBLIC_DOMAIN: t("licensePublicDomain"),
    LICENSED: t("licenseLicensed"),
  };
  // Exercise numbering derived up front — render stays pure.
  const exerciseNumbers = new Map<number, number>();
  let n = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].kind === "exercise") exerciseNumbers.set(i, ++n);
  }
  return (
    <div dir="rtl" lang="ur" className="space-y-4">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "objectives":
            return (
              <section key={i} className="rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-primary">{t("blockTitles.objectives")}</h4>
                <ul className="list-none space-y-1.5">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-base leading-8">
                      <span aria-hidden className="mt-1.5 text-accent">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "arabic":
            return <ArabicTextBlock key={i} text={block.text} source={block.source} />;
          case "translation":
            return <UrduTranslationBlock key={i} text={block.text} />;
          case "explanation":
            return <ExplanationBlock key={i} title={block.title} text={block.text} />;
          case "note":
            return <EditorNoteBlock key={i} text={block.text} />;
          case "examples":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>{t("blockTitles.examples")}</SectionTitle>
                {block.items.map((ex, j) => (
                  <div key={j} className="rounded-lg border border-line bg-surface-raised px-5 py-4">
                    <p dir="rtl" lang="ar" className="font-arabic text-lg text-ink">
                      {ex.ar}
                    </p>
                    <p className="font-urdu mt-1 text-base text-ink-muted">{ex.ur}</p>
                  </div>
                ))}
              </div>
            );
          case "table":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>{block.caption ?? t("blockTitles.table")}</SectionTitle>
                <RtlTable caption={block.caption} headers={block.headers} rows={block.rows} arabicColumn={block.arabicColumn} />
              </div>
            );
          case "vocabulary":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>{t("blockTitles.vocabulary")}</SectionTitle>
                <VocabularyList items={block.items} />
              </div>
            );
          case "exercise":
            return (
              <div key={i} className="space-y-3">
                {(exerciseNumbers.get(i) ?? 0) === 1 && <SectionTitle>مشقیں</SectionTitle>}
                <ExerciseBlock
                  question={block.question}
                  answer={block.answer}
                  number={exerciseNumbers.get(i) ?? 1}
                  exerciseType={block.exerciseType}
                  options={block.options}
                  answerIndex={block.answerIndex}
                  explanationUr={block.explanationUr}
                />
              </div>
            );
          case "callout":
            return <Callout key={i} variant={block.variant} title={block.title} >{block.text}</Callout>;
          case "summary":
            return (
              <section key={i} className="rounded-lg border border-accent/40 bg-accent/5 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-accent">خلاصۂ سبق</h4>
                <ul className="list-disc space-y-1.5 px-5 text-base leading-8">
                  {block.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            );
          case "references":
            return (
              <section key={i} className="rounded-lg border border-line bg-surface-alt/50 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-ink">حوالہ جات</h4>
                <ol className="list-decimal space-y-1 px-5 text-sm leading-7 text-ink-muted">
                  {block.items.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ol>
              </section>
            );
          case "image":
            return (
              <figure key={i} className="my-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- archival images are remote; next/image brings no benefit here */}
                <img
                  src={block.url}
                  alt={block.altUr}
                  loading="lazy"
                  className="mx-auto max-h-[28rem] rounded-lg border border-line bg-surface-raised px-2 py-2"
                />
                {block.captionUr && (
                  <figcaption className="mt-2 text-center text-sm text-ink-muted">
                    {block.captionUr}
                    {block.licenseUr ? ` — ${block.licenseUr}` : ""}
                  </figcaption>
                )}
              </figure>
            );
          case "attachment":
            return (
              <a
                key={i}
                href={block.url}
                target="_blank"
                rel="noopener noreferrer"
                className="my-3 flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-3 text-base font-bold text-primary hover:bg-primary/5"
              >
                <span>📎 {block.labelUr}</span>
                <span className="text-xs font-normal text-ink-muted">
                  {block.licenseStatus === "PUBLIC_DOMAIN"
                    ? licenseLabels.PUBLIC_DOMAIN
                    : block.licenseStatus === "LICENSED"
                      ? licenseLabels.LICENSED
                      : t("licenseResearching")}
                </span>
              </a>
            );
          case "math":
            return (
              <div key={i} dir="ltr" className="my-4 rounded-lg border border-line bg-surface-raised px-5 py-4">
                <p className="font-latin text-lg text-ink">{block.notation}</p>
                {block.noteUr && <p dir="rtl" className="mt-2 text-sm text-ink-muted">{block.noteUr}</p>}
              </div>
            );
          case "narrators":
            return (
              <section key={i} className="rounded-lg border border-line bg-surface-raised px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-ink">سلسلۂ روایت</h4>
                <ol className="space-y-2">
                  {block.items.map((n, j) => (
                    <li key={j} className="flex flex-wrap items-baseline gap-2 border-b border-line/60 pb-1.5 last:border-0">
                      <span className="font-arabic text-lg text-ink">{n.nameAr}</span>
                      <span className="text-ink-muted">({n.nameUr})</span>
                      {n.roleUr && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                          {n.roleUr}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
                {block.conclusionUr && <p className="mt-3 text-sm leading-7 text-ink-muted">{block.conclusionUr}</p>}
              </section>
            );
          case "reference":
            return (
              <p key={i} className="my-2 rounded-md bg-surface-alt/60 px-4 py-2 text-sm leading-7 text-ink-muted">
                📖 {block.citationUr}
                {block.sourceUrl && (
                  <>
                    {" — "}
                    <a href={block.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline" dir="ltr">
                      {block.sourceUrl}
                    </a>
                  </>
                )}
              </p>
            );
          case "footnote":
            return (
              <p key={i} className="my-2 border-s-2 border-line ps-3 text-xs leading-6 text-ink-muted">
                {block.text}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
