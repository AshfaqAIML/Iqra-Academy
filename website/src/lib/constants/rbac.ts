/**
 * RBAC — the 9 roles (Prompt 3 §4) with explicit permission keys.
 * Permissions live in the database (Roles/Permissions tables) so a Super
 * Administrator can grant/revoke without code changes; this file is the
 * seeded default matrix and the single source of valid keys.
 * Authorization is enforced SERVER-SIDE in services and route handlers —
 * never only in the UI.
 */

export const ROLE_KEYS = [
  "SUPER_ADMIN",
  "ACADEMIC_DIRECTOR",
  "CURRICULUM_ADMIN",
  "SUBJECT_AUTHOR",
  "ARABIC_PROOFREADER",
  "URDU_EDITOR",
  "ACADEMIC_REVIEWER",
  "TEACHER",
  "STUDENT",
] as const;

export const ROLE_NAMES_UR: Record<(typeof ROLE_KEYS)[number], string> = {
  SUPER_ADMIN: "سپر ایڈمنسٹریٹر",
  ACADEMIC_DIRECTOR: "اکیڈمک ڈائریکٹر",
  CURRICULUM_ADMIN: "نصابی ایڈمنسٹریٹر",
  SUBJECT_AUTHOR: "مضمون نگار",
  ARABIC_PROOFREADER: "عربی پروف ریڈر",
  URDU_EDITOR: "اردو ایڈیٹر",
  ACADEMIC_REVIEWER: "اکیڈمک جاجے",
  TEACHER: "استاد",
  STUDENT: "طالب علم",
};

export const PERMISSION_KEYS = [
  // users
  "users.view",
  "users.manage",
  // curriculum structure
  "curriculum.create",
  "curriculum.update",
  "curriculum.delete",
  // catalogue
  "subject.create",
  "subject.update",
  "book.create",
  "book.update",
  "book.delete",
  "chapter.create",
  "chapter.update",
  // content
  "lesson.create",
  "lesson.update",
  "lesson.delete",
  "lesson.publish",
  // video resources
  "video.create",
  "video.delete",
  // glossary (terminology dictionary curation)
  "glossary.manage",
  // learning & teaching
  "enrollment.manage",
  "progress.view.others",
  // assessment
  "exam.create",
  "exam.grade",
  // academic review
  "review.assign",
  "review.academic",
  "review.language",
  // audit
  "audit.view",
] as const;

export const PERMISSION_NAMES_UR: Record<(typeof PERMISSION_KEYS)[number], string> = {
  "users.view": "صارفین کا مشاہدہ",
  "users.manage": "صارفین کا انتظام (کردار و حالت)",
  "curriculum.create": "نصاب کی تشکیل",
  "curriculum.update": "نصاب میں تبدیلی",
  "curriculum.delete": "نصاب کا حذف",
  "subject.create": "علم کا اضافہ",
  "subject.update": "علم میں تبدیلی",
  "book.create": "کتاب کا اضافہ",
  "book.update": "کتاب میں تبدیلی",
  "book.delete": "کتاب کا حذف",
  "chapter.create": "باب کا اضافہ",
  "chapter.update": "باب میں تبدیلی",
  "lesson.create": "سبق کی تحریر",
  "lesson.update": "سبق میں ترمیم",
  "lesson.delete": "سبق کا حذف",
  "lesson.publish": "سبق کی اشاعت",
  "video.create": "ویڈیو وسائل کا اضافہ",
  "video.delete": "ویڈیو وسائل کا حذف",
  "glossary.manage": "لغت (اصطلاحات) کا انتظام",
  "enrollment.manage": "داخلگیوں کا انتظام",
  "progress.view.others": "طلبہ کی پیش رفت کا مشاہدہ",
  "exam.create": "امتحان کی تشکیل",
  "exam.grade": "امتحان کی تصحیح",
  "review.assign": "جائزے کی تقرری",
  "review.academic": "علمی جائزہ",
  "review.language": "لسانی جائزہ",
  "audit.view": "آڈٹ لاگ کا مشاہدہ",
};

/**
 * Default permission matrix — the seed. STUDENT deliberately has no
 * administrative permissions; all student self-service (own notes,
 * bookmarks, enrolment, attempts) is ownership-scoped in code.
 */
export const ROLE_PERMISSIONS: Record<(typeof ROLE_KEYS)[number], (typeof PERMISSION_KEYS)[number][]> = {
  SUPER_ADMIN: [...PERMISSION_KEYS],
  ACADEMIC_DIRECTOR: [
    "curriculum.create",
    "curriculum.update",
    "curriculum.delete",
    "subject.create",
    "subject.update",
    "book.create",
    "book.update",
    "book.delete",
    "chapter.create",
    "chapter.update",
    "lesson.create",
    "lesson.update",
    "lesson.delete",
    "lesson.publish",
    "exam.create",
    "review.assign",
    "review.academic",
    "glossary.manage",
    "progress.view.others",
    "users.view",
    "audit.view",
  ],
  CURRICULUM_ADMIN: [
    "curriculum.create",
    "curriculum.update",
    "subject.create",
    "subject.update",
    "book.create",
    "book.update",
    "chapter.create",
    "chapter.update",
    "lesson.create",
    "lesson.update",
    "video.create",
    "video.delete",
    "glossary.manage",
    "users.view",
  ],
  SUBJECT_AUTHOR: ["lesson.create", "lesson.update", "video.create", "glossary.manage"],
  ARABIC_PROOFREADER: ["lesson.update", "review.language"],
  URDU_EDITOR: ["lesson.update", "review.language"],
  ACADEMIC_REVIEWER: ["review.academic", "lesson.update"],
  TEACHER: ["progress.view.others", "exam.grade", "lesson.update", "video.create", "video.delete"],
  STUDENT: [],
};
