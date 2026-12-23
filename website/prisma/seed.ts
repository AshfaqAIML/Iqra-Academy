/**
 * Database seed — strictly the documented scope (DATABASE_ARCHITECTURE §6.2):
 *   1. Roles + Permissions (the RBAC default matrix)
 *   2. The 32-subject global taxonomy (real reference data)
 *   3. ONE dev-fixture super admin (env-driven, clearly flagged)
 * Never a substitute for real curriculum population (that is Prompt 11's
 * job through the CMS).
 *
 * Run: node prisma/seed.ts   (reads DATABASE_URL from .env via dotenv)
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import {
  ROLE_KEYS,
  ROLE_NAMES_UR,
  PERMISSION_KEYS,
  PERMISSION_NAMES_UR,
  ROLE_PERMISSIONS,
} from "../src/lib/constants/rbac";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

const SUBJECTS: {
  slug: string;
  nameUr: string;
  nameAr?: string;
  nameEn: string;
  groupKey: string;
  descriptionUr: string;
}[] = [
  { slug: "quran-tajweed", nameUr: "تجوید و قرأت", nameEn: "Quran reading and Tajweed", groupKey: "QURAN", descriptionUr: "قرآنِ کریم کی درست قرأت اور احکامِ تجوید۔" },
  { slug: "tafsir", nameUr: "تفسیرِ قرآن", nameEn: "Tafsir-ul-Quran", groupKey: "QURAN", descriptionUr: "قرآنِ کریم کی تفسیر — متونِ کلاسیکی کے ساتھ۔" },
  { slug: "usul-ul-tafsir", nameUr: "اصولِ تفسیر", nameEn: "Usul-ul-Tafsir", groupKey: "QURAN", descriptionUr: "تفسیر کے قواعد اور مآخذ۔" },
  { slug: "arabic-language", nameUr: "زبانِ عربی", nameEn: "Arabic language", groupKey: "ARABIC", descriptionUr: "عربی زبان کی بنیادی تعلیم — الفاظ، جملہ سازی اور محادثہ۔" },
  { slug: "ilm-us-sarf", nameUr: "علمِ صرف", nameAr: "علم الصرف", nameEn: "Ilm-us-Sarf (morphology)", groupKey: "ARABIC", descriptionUr: "کلمات کی صرفی احوال اور تصریف — اوزان اور اشتقاق کا علم۔" },
  { slug: "ilm-un-nahw", nameUr: "علمِ نحو", nameAr: "علم النحو", nameEn: "Ilm-un-Nahw (grammar)", groupKey: "ARABIC", descriptionUr: "جملے کے آخری حروف کے تغیرات اور اعراب کا علم۔" },
  { slug: "arabic-literature", nameUr: "ادبِ عربی", nameEn: "Arabic literature", groupKey: "ARABIC", descriptionUr: "کلاسیکی عربی نصابی متون اور ادبی نمونے۔" },
  { slug: "arabic-composition", nameUr: "انشائے عربی", nameEn: "Arabic composition", groupKey: "ARABIC", descriptionUr: "عربی تحریر و انشا کی مشق۔" },
  { slug: "persian", nameUr: "زبانِ فارسی", nameEn: "Persian (where prescribed)", groupKey: "ARABIC", descriptionUr: "فارسی زبان و ادب — جہاں نصاب میں مقرر ہو۔" },
  { slug: "ilm-ul-balagha", nameUr: "علمِ بلاغت", nameAr: "علم البلاغة", nameEn: "Ilm-ul-Balagha (rhetoric)", groupKey: "ARABIC", descriptionUr: "معانی، بیان اور بدیع — کلام کی فصاحت و بلاغت کے قواعد۔" },
  { slug: "ilm-ul-mantiq", nameUr: "علمِ منطق", nameAr: "علم المنطق", nameEn: "Ilm-ul-Mantiq (logic)", groupKey: "LOGIC", descriptionUr: "صورۃِ فکر اور استدلال کے قواعد۔" },
  { slug: "aqeedah-kalam", nameUr: "عقائد و علمِ کلام", nameEn: "Aqeedah and Ilm-ul-Kalam", groupKey: "AQEEDAH", descriptionUr: "اہلِ سنت وجماعت کے عقائد اور علمِ کلام کے مباحث۔" },
  { slug: "hanafi-fiqh", nameUr: "فقہِ حنفی", nameEn: "Hanafi Fiqh", groupKey: "FIQH", descriptionUr: "حنفی مذہب کے تحت فقہی تعلیمات و تفصیل۔" },
  { slug: "usul-ul-fiqh", nameUr: "اصولِ فقہ", nameEn: "Usul-ul-Fiqh", groupKey: "FIQH", descriptionUr: "فقہی استنباط کے اصول — ادلۂ شرعیہ اور قواعدِ اجتہاد۔" },
  { slug: "faraid", nameUr: "علمِ فرائض", nameEn: "Faraid (inheritance)", groupKey: "FIQH", descriptionUr: "وراثت کی شرعی تقسیم کے مسائل۔" },
  { slug: "hadith", nameUr: "حدیث", nameAr: "علم الحدیث", nameEn: "Hadith", groupKey: "HADITH", descriptionUr: "احادیثِ مبارکہ کے متون کا مطالعہ۔" },
  { slug: "usul-ul-hadith", nameUr: "اصولِ حدیث", nameEn: "Usul-ul-Hadith", groupKey: "HADITH", descriptionUr: "حدیث کی اصطلاحات، رجال اور درجات کا علم۔" },
  { slug: "seerah", nameUr: "سیرتِ طیبہ", nameEn: "Seerah", groupKey: "HISTORY", descriptionUr: "حضور اکرم صلی اللہ علیہ وسلم کی حیاتِ مبارکہ کا مطالعہ۔" },
  { slug: "islamic-history", nameUr: "تاریخِ اسلام", nameEn: "Islamic history", groupKey: "HISTORY", descriptionUr: "اسلامی تاریخ — خلفاء، علمی ادوار اور تحریکات۔" },
  { slug: "tasawwuf-ethics", nameUr: "تصوف و اخلاق", nameEn: "Tasawwuf and ethics", groupKey: "ETHICS", descriptionUr: "قلبی سنوں اور اخلاقِ حسنہ کے نصابی متون۔" },
  { slug: "munazara", nameUr: "علمِ مناظرہ", nameEn: "Munazara (polemics)", groupKey: "LOGIC", descriptionUr: "مناظرہ کے آداب اور طرزِ استدلال۔" },
  { slug: "research-methodology", nameUr: "تحقیقی منہج", nameEn: "Islamic research methodology", groupKey: "LOGIC", descriptionUr: "تحریر و تحقیق کے اصول۔" },

  { slug: "diniyat", nameUr: "دینیات", nameEn: "Theology and Diniyat", groupKey: "AQEEDAH", descriptionUr: "ابتدائی دینی فہم، ایمان، قرآن، نبوت اور عبادت کے بنیادی تصورات۔" },
  { slug: "social-studies", nameUr: "معاشرت", nameEn: "Sociology and Social Life", groupKey: "PRIMARY", descriptionUr: "خاندان، مدرسہ، محلہ، سماجی تعلقات اور مشترک ذمہ داریاں۔" },
  { slug: "urdu-language", nameUr: "اردو زبان", nameEn: "Urdu Language", groupKey: "PRIMARY", descriptionUr: "اردو سماعت، گفتگو، مطالعہ، فہم اور تحریر۔" },
  { slug: "hindi-language", nameUr: "ہندی زبان", nameEn: "Hindi Language", groupKey: "PRIMARY", descriptionUr: "ہندی زبان، دیوناگری رسم الخط، ابتدائی الفاظ اور مطالعہ۔" },
  { slug: "science", nameUr: "سائنس", nameEn: "Science", groupKey: "PRIMARY", descriptionUr: "قدرتی دنیا، مشاہدہ، جاندار، مادہ، صحت اور ماحول۔" },
  { slug: "mathematics", nameUr: "حساب", nameEn: "Mathematics", groupKey: "PRIMARY", descriptionUr: "عدد شناسی، بنیادی عملیات، اشکال، پیمائش اور عددی استدلال۔" },
  { slug: "geography", nameUr: "جغرافیہ", nameEn: "Geography", groupKey: "PRIMARY", descriptionUr: "مقامات، سمتیں، نقشے اور قدرتی و انسانی ماحول۔" },
  { slug: "urdu-grammar", nameUr: "اردو قواعد", nameEn: "Urdu Grammar", groupKey: "PRIMARY", descriptionUr: "اردو لفظ، جملہ، بنیادی قواعد اور رموزِ اوقاف۔" },
  { slug: "basic-english", nameUr: "ابتدائی انگریزی", nameEn: "Basic English", groupKey: "PRIMARY", descriptionUr: "بنیادی انگریزی حروف، آوازیں، الفاظ اور روزمرہ جملے۔" },
  { slug: "general-knowledge", nameUr: "عام معلومات", nameEn: "General Knowledge", groupKey: "PRIMARY", descriptionUr: "روزمرہ دنیا، قدرت، مقامی ماحول، وقت، حفاظت اور شہری آگاہی۔" },
];

async function main() {
  console.log("Seeding roles and permissions…");

  const permissionIds = new Map<string, string>();
  for (const key of PERMISSION_KEYS) {
    const p = await prisma.permission.upsert({
      where: { key },
      update: { nameUr: PERMISSION_NAMES_UR[key] },
      create: { key, nameUr: PERMISSION_NAMES_UR[key] },
    });
    permissionIds.set(key, p.id);
  }

  const roleIds = new Map<string, string>();
  for (const key of ROLE_KEYS) {
    const role = await prisma.role.upsert({
      where: { key },
      update: { nameUr: ROLE_NAMES_UR[key] },
      create: { key, nameUr: ROLE_NAMES_UR[key], description: null },
    });
    roleIds.set(key, role.id);
  }

  for (const roleKey of ROLE_KEYS) {
    for (const permKey of ROLE_PERMISSIONS[roleKey]) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: roleIds.get(roleKey)!,
            permissionId: permissionIds.get(permKey)!,
          },
        },
        create: {
          roleId: roleIds.get(roleKey)!,
          permissionId: permissionIds.get(permKey)!,
        },
        update: {},
      });
    }
  }
  console.log(`  ${ROLE_KEYS.length} roles × ${PERMISSION_KEYS.length} permissions`);

  console.log("Seeding the 32-subject taxonomy…");
  for (let i = 0; i < SUBJECTS.length; i++) {
    const s = SUBJECTS[i];
    await prisma.subject.upsert({
      where: { slug: s.slug },
      update: { nameUr: s.nameUr, nameAr: s.nameAr, nameEn: s.nameEn, groupKey: s.groupKey, descriptionUr: s.descriptionUr },
      create: { ...s, sortOrder: i + 1 },
    });
  }
  console.log(`  ${SUBJECTS.length} subjects`);

  const email = process.env.DEV_SUPERADMIN_EMAIL;
  const password = process.env.DEV_SUPERADMIN_PASSWORD;
  if (email && password) {
    console.log("Seeding DEV super admin (env-driven fixture)…");
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { passwordHash, status: "ACTIVE" } });
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: existing.id, roleId: roleIds.get("SUPER_ADMIN")! } },
        create: { userId: existing.id, roleId: roleIds.get("SUPER_ADMIN")! },
        update: {},
      });
    } else {
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          passwordHash,
          emailVerifiedAt: new Date(),
          profile: { create: { displayName: "سپر ایڈمن (ڈیو)" } },
          roles: { create: { roleId: roleIds.get("SUPER_ADMIN")! } },
        },
      });
      console.log(`  super admin: ${user.email}`);
    }
  } else {
    console.log("  DEV_SUPERADMIN_EMAIL/PASSWORD not set — skipping super admin fixture");
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
