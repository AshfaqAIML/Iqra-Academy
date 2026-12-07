import type { Metadata } from "next";
import { Noto_Nastaliq_Urdu, Noto_Naskh_Arabic, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

/* Self-hosted at build time via next/font (files served from this origin,
   font-display: swap, preloaded — no runtime CDN dependency). */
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "درسِ نظامی آن لائن اکیڈمی",
    template: "%s | درسِ نظامی آن لائن اکیڈمی",
  },
  description:
    "اہلِ سنت وجماعت (بریلوی) مسلک پر مبنی مکمل آن لائن درسِ نظامی تعلیمی ادارہ — چار نصابی پروگرام، عربی متون مع اردو ترجمہ، تفصیلی اسباق، امتحانات اور کتب خانہ۔",
  openGraph: {
    type: "website",
    locale: "ur_PK",
    siteName: "درسِ نظامی آن لائن اکیڈمی",
  },
};

/* Applies the saved theme before first paint — no flash of the wrong theme.
   Default theme: Theme 3 — Emerald Green & Gold. */
const themeInitScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('dna-theme');if(t!=='navy'&&t!=='parchment'&&t!=='emerald'){t='emerald';}d.setAttribute('data-theme',t);if(localStorage.getItem('dna-reading')==='night'){d.setAttribute('data-reading','night');}}catch(e){d.setAttribute('data-theme','emerald');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ur"
      dir="rtl"
      className={`${nastaliq.variable} ${naskh.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
        >
          براہِ راست مواد پر جائیے
        </a>
        <ThemeProvider>
          <SiteHeader />
          <main id="content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
