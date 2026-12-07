import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** 404 page — fully translated, rendered inside the [locale] layout. */
export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <div className="mx-auto grid max-w-3xl flex-1 place-items-center px-4 py-24 text-center">
      <div>
        <p className="font-arabic text-6xl text-accent">۴۰۴</p>
        <h1 className="mt-4 text-3xl font-bold text-primary">{t("notFoundTitle")}</h1>
        <p className="mt-3 text-base leading-8 text-ink-muted">{t("notFoundBody")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-md bg-primary px-5 py-2.5 text-base text-on-primary hover:bg-primary-soft"
          >
            {t("notFoundHome")}
          </Link>
          <Link
            href="/curricula"
            className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt"
          >
            {t("notFoundCurricula")}
          </Link>
          <Link
            href="/search"
            className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt"
          >
            {t("notFoundSearch")}
          </Link>
        </div>
      </div>
    </div>
  );
}
