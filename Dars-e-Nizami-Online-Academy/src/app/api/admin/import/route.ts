import { prisma } from "@/server/db";
import { uniqueAuthorSlug } from "@/lib/slug";
import { handle, ok, readJson } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import { PERMISSION_KEYS } from "@/lib/constants/rbac";
import { importSchema } from "@/lib/validation/curriculum";
import {
  subjectCreateSchema,
  authorCreateSchema,
  bookCreateSchema,
  chapterCreateSchema,
} from "@/lib/validation/content";


/**
 * POST /api/admin/import — bulk metadata import (Prompt 6 §7).
 *
 * Two-phase: mode "dry-run" validates everything and reports row-level
 * errors; mode "commit" writes only what validated. Published content is
 * NEVER silently overwritten: existing slugs/codes are reported as
 * "skipped-existing" instead of being modified.
 */
interface RowReport {
  row: number;
  status: "ok" | "error" | "skipped-existing";
  message?: string;
}

const KIND_PERMISSION: Record<string, (typeof PERMISSION_KEYS)[number]> = {
  subjects: "subject.create",
  authors: "book.create",
  books: "book.create",
  chapters: "chapter.create",
};

function firstError(result: { error: { issues: ReadonlyArray<{ path: PropertyKey[]; message: string }> } }): string {
  const issue = result.error.issues[0];
  return issue ? `${issue.path.join(".")} — ${issue.message}` : "نامعلوم خرابی";
}

export async function POST(request: Request) {
  return handle(async () => {
    // read the raw body first so the permission check can use the kind
    const raw = (await readJson(request)) as { kind?: string };
    const user = await requirePermission(
      await currentUser(),
      KIND_PERMISSION[raw.kind ?? ""] ?? "book.create",
    );
    const body = importSchema.parse(raw);

    const reports: RowReport[] = [];
    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (let i = 0; i < body.records.length; i++) {
      const record = body.records[i];
      const row = i + 1;
      try {
        if (body.kind === "subjects") {
          const parsed = subjectCreateSchema.safeParse(record);
          if (!parsed.success) throw new Error(firstError(parsed));
          const existing = await prisma.subject.findUnique({ where: { slug: parsed.data.slug } });
          if (existing) {
            skipped++;
            reports.push({ row, status: "skipped-existing", message: `slug «${parsed.data.slug}» پہلے سے موجود` });
            continue;
          }
          if (body.mode === "commit") await prisma.subject.create({ data: parsed.data });
          imported++;
          reports.push({ row, status: "ok" });
        } else if (body.kind === "authors") {
          const parsed = authorCreateSchema.safeParse(record);
          if (!parsed.success) throw new Error(firstError(parsed));
          const existing = await prisma.author.findFirst({ where: { nameUr: parsed.data.nameUr } });
          if (existing) {
            skipped++;
            reports.push({ row, status: "skipped-existing", message: `مصنف «${parsed.data.nameUr}» پہلے سے موجود` });
            continue;
          }
          if (body.mode === "commit") {
            const batchTaken = new Set((await prisma.author.findMany({ select: { slug: true } })).map((a) => a.slug));
            await prisma.author.create({
              data: { ...parsed.data, slug: uniqueAuthorSlug(batchTaken, parsed.data.nameEn, parsed.data.nameUr) },
            });
          }
          imported++;
          reports.push({ row, status: "ok" });
        } else if (body.kind === "books") {
          // bulk records reference author/subject by NAME/slug; resolve before validating
          const author = await prisma.author.findFirst({
            where: { nameUr: String(record.authorNameUr ?? "") },
          });
          const subject = await prisma.subject.findUnique({
            where: { slug: String(record.subjectSlug ?? "") },
          });
          if (!author) throw new Error("مصنف موجود نہیں — پہلے مصنف درآمد کریں");
          if (!subject) throw new Error("مضمون موجود نہیں — پہلے مضمون درآمد کریں");
          const { authorNameUr: _a, subjectSlug: _s, ...rest } = record as Record<string, unknown>;
          void _a;
          void _s;
          const parsed = bookCreateSchema.safeParse({
            ...rest,
            authorId: author.id,
            subjectId: subject.id,
          });
          if (!parsed.success) throw new Error(firstError(parsed));
          const existing = await prisma.book.findUnique({ where: { slug: parsed.data.slug } });
          if (existing) {
            skipped++;
            reports.push({ row, status: "skipped-existing", message: `کتاب «${parsed.data.slug}» پہلے سے موجود` });
            continue;
          }
          if (body.mode === "commit") await prisma.book.create({ data: parsed.data });
          imported++;
          reports.push({ row, status: "ok" });
        } else if (body.kind === "chapters") {
          const book = await prisma.book.findUnique({ where: { slug: String(record.bookSlug ?? "") } });
          if (!book) throw new Error("کتاب موجود نہیں — پہلے کتاب درآمد کریں");
          const { bookSlug: _b, ...rest } = record as Record<string, unknown>;
          void _b;
          const parsed = chapterCreateSchema.safeParse({ ...rest, bookId: book.id });
          if (!parsed.success) throw new Error(firstError(parsed));
          const dup = await prisma.bookChapter.findFirst({
            where: { bookId: book.id, orderIndex: parsed.data.orderIndex },
          });
          if (dup) {
            skipped++;
            reports.push({ row, status: "skipped-existing", message: `باب ${parsed.data.orderIndex} پہلے سے موجود` });
            continue;
          }
          if (body.mode === "commit") await prisma.bookChapter.create({ data: parsed.data });
          imported++;
          reports.push({ row, status: "ok" });
        }
      } catch (e) {
        failed++;
        reports.push({ row, status: "error", message: e instanceof Error ? e.message : "نامعلوم خرابی" });
      }
    }

    if (body.mode === "commit") {
      await audit({
        actorId: user.id,
        action: "content.import",
        entityType: "BulkImport",
        entityId: body.kind,
        detail: { imported, skipped, failed, kind: body.kind },
        ip: clientIp(request.headers),
      });
    }

    return ok({
      mode: body.mode,
      kind: body.kind,
      total: body.records.length,
      imported,
      skipped,
      failed,
      reports,
    });
  });
}
