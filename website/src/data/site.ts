/**
 * Site navigation STRUCTURE (keys + hrefs only).
 *
 * All display labels live in the centralised dictionaries
 * (messages/src/{en,ur}/navigation.json — §5: no hard-coded translated
 * strings in components). Look up labels with the typed helpers in
 * components/layout/navLabels.ts.
 */

export interface NavItem {
  key: string;
  href: string;
}

/** Primary navigation — the eight required items (Prompt 4 §1). */
export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "curricula", href: "/curricula" },
  { key: "subjects", href: "/subjects" },
  { key: "library", href: "/library" },
  { key: "teachers", href: "/teachers" },
  { key: "resources", href: "/resources" },
  { key: "contact", href: "/contact" },
];

export type NavKey = (typeof NAV_ITEMS)[number]["key"];

/** Footer sections — structure only; labels from navigation.footer.items. */
export interface FooterSection {
  titleKey: "education" | "students" | "institution" | "legal";
  links: readonly NavItem[];
}

export const FOOTER_SECTIONS: readonly FooterSection[] = [
  {
    titleKey: "education",
    links: [
      { key: "programmes", href: "/curricula" },
      { key: "subjects", href: "/subjects" },
      { key: "library", href: "/library" },
      { key: "faq", href: "/faq" },
      { key: "search", href: "/search" },
    ],
  },
  {
    titleKey: "students",
    links: [
      { key: "studentDashboard", href: "/dashboard" },
      { key: "myStudyLibrary", href: "/study" },
      { key: "myNotes", href: "/notes" },
      { key: "myVocabulary", href: "/vocabulary" },
      { key: "loginRegister", href: "/login" },
    ],
  },
  {
    titleKey: "institution",
    links: [
      { key: "about", href: "/about" },
      { key: "teachers", href: "/teachers" },
      { key: "resources", href: "/resources" },
      { key: "contact", href: "/contact" },
    ],
  },
  {
    titleKey: "legal",
    links: [
      { key: "privacy", href: "/privacy" },
      { key: "terms", href: "/terms" },
      { key: "academicDisclaimer", href: "/academic-disclaimer" },
    ],
  },
];

export type FooterLinkKey = (typeof FOOTER_SECTIONS)[number]["links"][number]["key"];
