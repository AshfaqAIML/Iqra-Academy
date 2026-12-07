import { z } from "zod";
import { CONTACT_TOPICS } from "@/data/site";

export const contactSchema = z.object({
  name: z.string().trim().min(3, "نام کم از کم ۳ حروف").max(80),
  email: z.email("درست ای میل لکھیے"),
  topic: z.enum(CONTACT_TOPICS.map((t) => t.key) as [string, ...string[]]),
  subjectUr: z.string().trim().min(3, "موضوع کم از کم ۳ حروف").max(120),
  bodyUr: z.string().trim().min(20, "پیغام کم از کم ۲۰ حروف").max(4000),
});
