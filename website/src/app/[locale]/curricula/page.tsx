import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickField, pickTitle, type AppLocale } from "@/i18n/content";
import { listProgrammes, programmeSlug } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "curricula" });
  return { title: t("title"), description: t("description") };
}

/** Locale-picked DB field: the recorded Urdu original keeps its script font
 *  and direction in every interface locale (guide §4/§5); English values
 *  render plain. */
function Picked({ text, className = "" }: { text: string | null; className?: string }) {
  if (text == null) return null;
  const urdu = /[؀-ۿ]/.test(text);
  return (
    <span
      dir={urdu ? "rtl" : undefined}
      lang={urdu ? "ur" : undefined}
      className={`${urdu ? "font-urdu " : ""}${className}`}
    >
      {text}
    </span>
  );
}

export default async function CurriculaPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [t, tCommon, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: "curricula" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "about" }),
  ]);
  const programmes = await listProgrammes();

  // The cards carry Urdu scholarly prose (structure status notes, and the
  // Urdu description where no recorded English summary exists) — one note
  // for the whole section in the English interface (guide §5).
  const sectionHasUrduProse = programmes.some((p) => p.structureStatusUr || !p.descriptionEn);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("breadcrumb") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
        {locale === "en" && sectionHasUrduProse && (
          <p className="mt-2 text-sm text-ink-muted">{tCommon("originalUrduContent")}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/curricula/compare"
            className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong"
          >
            {t("compareCta")}
          </Link>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {programmes.map((p) => (
          <Card key={p.id} className="flex flex-col">
            <CardHeader
              title={pickTitle(locale, p)}
              action={
                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-sm font-bold text-primary tabular-nums">
                  {t("durationYears", { years: p.durationYears })}
                </span>
              }
            />
            <CardBody className="flex flex-1 flex-col gap-3">
              <p className="text-base leading-8">
                <Picked text={pickField(locale, p.descriptionEn, p.descriptionUr)} />
              </p>
              <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                {(p.recognitionStatusUr || p.recognitionStatusEn) && (
                  <div>
                    <dt className="font-bold text-ink">{t("recognitionLabel")}</dt>
                    <dd className="text-ink-muted">
                      <Picked
                        text={pickField(locale, p.recognitionStatusEn, p.recognitionStatusUr)}
                      />
                    </dd>
                  </div>
                )}
                {(p.academicLevelUr || p.academicLevelEn) && (
                  <div>
                    <dt className="font-bold text-ink">{t("academicLevelLabel")}</dt>
                    <dd className="text-ink-muted">
                      <Picked
                        text={pickField(locale, p.academicLevelEn, p.academicLevelUr)}
                      />
                    </dd>
                  </div>
                )}
                {(p.targetLearnerUr || p.targetLearnerEn) && (
                  <div className="sm:col-span-2">
                    <dt className="font-bold text-ink">{t("targetLearnerLabel")}</dt>
                    <dd className="text-ink-muted">
                      <Picked
                        text={pickField(locale, p.targetLearnerEn, p.targetLearnerUr)}
                      />
                    </dd>
                  </div>
                )}
              </dl>
              {p.structureStatusUr && (
                <p className="font-urdu mt-auto text-xs leading-6 text-ink-muted" dir="rtl" lang="ur">
                  {p.structureStatusUr}
                </p>
              )}
              <Link
                href={`/programmes/${programmeSlug(p.familyKey, p.variantKey)}`}
                className="self-start rounded-md bg-primary px-5 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
              >
                {t("viewProgramme")}
                <span aria-hidden className="rtl:hidden"> →</span>
                <span aria-hidden className="ltr:hidden"> ←</span>
              </Link>
            </CardBody>
          </Card>
        ))}
      </div>

      <p className="mt-8 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-sm leading-8 text-ink">
        {tAbout("disclaimer")}
      </p>
    </div>
  );
}
