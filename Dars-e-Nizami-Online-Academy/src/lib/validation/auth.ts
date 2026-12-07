import { z } from "zod";
import { PREFERRED_LANGUAGES, UI_THEMES, READING_MODES } from "@/lib/constants/users";
import { ROLE_KEYS } from "@/lib/constants/rbac";

/** Password policy — enforced identically on client and server. */
export const passwordSchema = z
  .string()
  .min(10, "کم از کم ۱۰ حروف")
  .max(128, "زیادہ سے زیادہ ۱۲۸ حروف")
  .regex(/[A-Z]/, "کم از کم ایک بڑا حرف (A-Z)")
  .regex(/[a-z]/, "کم از کم ایک چھوٹا حرف (a-z)")
  .regex(/[0-9]/, "کم از کم ایک عدد");

export const registerSchema = z.object({
  email: z.email("درست ای میل لکھیے"),
  password: passwordSchema,
  displayName: z.string().trim().min(3, "نام کم از کم ۳ حروف").max(80),
  preferredLanguage: z.enum(PREFERRED_LANGUAGES).optional(),
  /** Prompt 8 §1–2 — programme + academic starting level at registration. */
  initialEnrollment: z
    .object({
      curriculumProgramId: z.string().min(1),
      startYearNumber: z.number().int().min(1).max(20).default(1),
    })
    .optional(),
  /** Prompt 8 §1 — learning preferences (free-form, Urdu). */
  studyPreferencesUr: z.string().trim().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.email("درست ای میل لکھیے"),
  password: z.string().min(1, "پاس ورڈ لکھیے"),
});

export const resetRequestSchema = z.object({
  email: z.email("درست ای میل لکھیے"),
});

export const resetConfirmSchema = z.object({
  token: z.string().min(20, "ٹوکن درست نہیں"),
  password: passwordSchema,
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(3).max(80).optional(),
  preferredLanguage: z.enum(PREFERRED_LANGUAGES).optional(),
  theme: z.enum(UI_THEMES).optional(),
  readingMode: z.enum(READING_MODES).optional(),
  readerTextSize: z.number().int().min(0).max(3).optional(),
  readerLineHeight: z.number().int().min(0).max(2).optional(),
  /** Prompt 8 §1 — learning preferences + selected programme (StudentProfile). */
  studyPreferencesUr: z.string().trim().max(2000).optional(),
  defaultProgramId: z.string().min(1).optional(),
});

/** Admin user management */
export const grantRoleSchema = z.object({
  userId: z.string().min(1),
  roleKey: z.enum(ROLE_KEYS),
});

export const userStatusSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]),
});
