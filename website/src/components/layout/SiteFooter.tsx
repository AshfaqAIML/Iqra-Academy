"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FOOTER_SECTIONS } from "@/data/site";
import { FooterYear } from "./FooterYear";
import { useFooterLabels } from "./navLabels";

export function SiteFooter() {
  const locale = useLocale();
  const t = useTranslations("navigation.footer");
  const tMeta = useTranslations("meta");
  const tAbout = useTranslations("about");

  return (
    <footer className="site-footer ornament-band mt-16 border-t-4 border-accent/60 bg-primary-deep text-header-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <h2 className="text-lg font-bold">{tMeta("title")}</h2>
          <p className="text-sm leading-8 opacity-80">{t("intro")}</p>
          <p className="text-xs leading-6 opacity-60">{tAbout("disclaimer")}</p>
        </div>

        {FOOTER_SECTIONS.map((section) => (
          <FooterNav key={section.titleKey} section={section} />
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs opacity-70">
          <p>{t.rich("copyright", { year: () => <FooterYear /> })}</p>
          {/* The brand subtitle is always the OTHER language's name (§2 — no
              mixed-language interface: each locale shows one primary name). */}
          <p className={locale === "en" ? "font-urdu" : "font-latin"}>{tMeta("titleAlt")}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterNav({ section }: { section: (typeof FOOTER_SECTIONS)[number] }) {
  const labels = useFooterLabels(section);
  return (
    <nav aria-label={labels.title}>
      <h3 className="mb-3 text-base font-bold text-accent-strong">{labels.title}</h3>
      <ul className="space-y-1.5">
        {section.links.map((link) => (
          <li key={link.href + link.key}>
            <Link href={link.href} className="text-sm opacity-80 hover:text-accent-strong hover:opacity-100">
              {labels.link(link.key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
