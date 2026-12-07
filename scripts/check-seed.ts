import { PrismaClient } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/src/generated/prisma/client";
import { PrismaPg } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/@prisma/adapter-pg";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" }) });
async function main() {
  const all = await prisma.glossaryEntry.findMany({ where: { sourceUr: { not: null } }, orderBy: { termAr: "asc" } });
  const byId = new Map(all.map((t) => [t.id, t.termAr]));
  const badRefs: string[] = [];
  for (const t of all) for (const r of t.relatedTermIds) if (!byId.has(r)) badRefs.push(`${t.termAr} -> ${r}`);
  const noSearch = all.filter((t) => !t.searchTextNormalized);
  console.log("total:", all.length, "| all SARF:", all.every((t) => t.category === "SARF"));
  console.log("dangling relatedTermIds:", badRefs.length, badRefs.slice(0, 3));
  console.log("missing searchTextNormalized:", noSearch.length);
  const masdar = all.find((t) => t.termAr === "المَصْدَر");
  console.log("المَصْدَر related:", masdar?.relatedTermIds.map((id) => byId.get(id)));
  console.log("المَصْدَر search snippet:", masdar?.searchTextNormalized?.slice(0, 60));
  const d = all.find((t) => t.termAr === "ضَرَبَ");
  console.log("ضَرَبَ root:", d?.rootLetters, "| grammaticalCategory:", d?.grammaticalCategory);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
