import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Noto_Nastaliq_Urdu, Noto_Naskh_Arabic, Inter } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { InteractionLayer } from "@/components/site/InteractionLayer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { dirOf, routing } from "@/i18n/routing";

/* Self-hosted at build time via next/font (files served from this origin,
   font-display: swap, preloaded — no runtime CDN dependency). The three font
   families are always loaded: Urdu Nastaliq and Arabic Naskh for CONTENT
   blocks in both locales, Inter for the English interface (§3). */
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const naskh = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/** Both locales are prerendered (static rendering with setRequestLocale). */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: t("template") },
    description: t("description"),
    openGraph: {
      type: "website",
      locale: t("ogLocale"),
      siteName: t("title"),
    },
  };
}

/* Applies the saved theme before first paint — no flash of the wrong theme.
   Default theme: Theme 3 — Emerald Green & Gold. The theme system is fully
   independent of the interface language (§8): switching locale never touches
   this script's storage keys. */
const themeInitScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('dna-theme');if(t!=='navy'&&t!=='parchment'&&t!=='emerald'){t='emerald';}d.setAttribute('data-theme',t);if(localStorage.getItem('dna-reading')==='night'){d.setAttribute('data-reading','night');}}catch(e){d.setAttribute('data-theme','emerald');}})();`;

/**
 * Root layout per locale (§3): <html lang dir> follows the interface locale —
 * true RTL for Urdu, true LTR for English. CSS logical properties downstream
 * flip the whole interface; content blocks keep their own script fonts.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "navigation" });

  return (
    <html
      lang={locale}
      dir={dirOf(locale as "ur" | "en")}
      className={`${nastaliq.variable} ${naskh.variable} ${inter.variable}`}
      /* The theme-init script intentionally sets data-theme/data-reading on
         <html> BEFORE hydration (no flash of the wrong theme) — expected
         attribute mismatch, same pattern as next-themes. */
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary ltr:focus:left-4 rtl:focus:right-4"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <InteractionLayer />
            <SiteHeader />
            <main id="content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
