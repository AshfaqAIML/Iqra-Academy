import { z } from "zod";

/** Contact form topic keys — labels live in the dictionaries
 *  (contact.topics.*, see messages/src/{en,ur}/contact.json). */
export const CONTACT_TOPIC_KEYS = [
  "ADMISSIONS",
  "CURRICULUM",
  "TEACHING",
  "TECHNICAL",
  "GENERAL",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(3, "نام کم از کم ۳ حروف").max(80),
  email: z.email("درست ای میل لکھیے"),
  topic: z.enum(CONTACT_TOPIC_KEYS),
  subjectUr: z.string().trim().min(3, "موضوع کم از کم ۳ حروف").max(120),
  bodyUr: z.string().trim().min(20, "پیغام کم از کم ۲۰ حروف").max(4000),
});
