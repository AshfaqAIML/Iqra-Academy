// Key-usage audit for the admin i18n migration:
// extracts every translator call from the migrated admin files and verifies
// the resolved key exists in BOTH compiled dictionaries (messages/en.json,
// messages/ur.json). Run: node /home/z/my-project/scripts/check-i18n-keys.mjs
import { readFileSync, existsSync } from "node:fs";

const ROOT = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const FILES = [
  "src/components/admin/ImportPanel.tsx",
  "src/components/admin/LessonCreateForm.tsx",
  "src/components/admin/LessonEditor.tsx",
  "src/components/admin/ReviewForm.tsx",
  "src/components/admin/YearEditor.tsx",
  "src/app/[locale]/admin/page.tsx",
  "src/app/[locale]/admin/curriculum/page.tsx",
  "src/app/[locale]/admin/curriculum/[slug]/page.tsx",
  "src/app/[locale]/admin/editor/page.tsx",
  "src/app/[locale]/admin/import/page.tsx",
  "src/app/[locale]/admin/lessons/page.tsx",
  "src/app/[locale]/admin/lessons/[id]/page.tsx",
  "src/app/[locale]/admin/library/page.tsx",
  "src/app/[locale]/admin/reviews/page.tsx",
];

const en = JSON.parse(readFileSync(`${ROOT}/messages/en.json`, "utf8"));
const ur = JSON.parse(readFileSync(`${ROOT}/messages/ur.json`, "utf8"));

const has = (obj, dotted) =>
  dotted.split(".").every((k) => {
    if (obj && typeof obj === "object" && k in obj) {
      obj = obj[k];
      return true;
    }
    return false;
  }) && (typeof obj === "string" || typeof obj === "number");

let missing = 0;
let checked = 0;
const templateCalls = [];

for (const rel of FILES) {
  const path = `${ROOT}/${rel}`;
  if (!existsSync(path)) {
    console.error(`MISSING FILE: ${rel}`);
    missing++;
    continue;
  }
  const src = readFileSync(path, "utf8");

  // var → namespace bindings, position-aware (a file may bind the same var
  // name in different function scopes, e.g. two `const t` bindings)
  const bindings = [];
  for (const m of src.matchAll(/const\s+(\w+)\s*=\s*(?:await\s+)?useTranslations\(\s*"([^"]+)"\s*\)/g)) {
    bindings.push({ name: m[1], ns: m[2], at: m.index });
  }
  for (const m of src.matchAll(/const\s+(\w+)\s*=\s*await\s+getTranslations\(\{\s*locale,\s*namespace:\s*"([^"]+)"\s*\}\)/g)) {
    bindings.push({ name: m[1], ns: m[2], at: m.index });
  }
  // const [a, b, c] = await Promise.all([getTranslations({locale, namespace: "x"}), ...])
  for (const m of src.matchAll(/const\s+\[([^\]]+)\]\s*=\s*await\s+Promise\.all\(\s*\[([\s\S]*?)\]\s*\)/g)) {
    const vars = m[1].split(",").map((s) => s.trim());
    const nss = [...m[2].matchAll(/namespace:\s*"([^"]+)"/g)].map((x) => x[1]);
    if (vars.length === nss.length)
      vars.forEach((v, i) => bindings.push({ name: v, ns: nss[i], at: m.index }));
  }

  // call sites: VAR("key") or VAR("key", {...}) — resolved against the
  // nearest preceding binding of VAR.
  for (const m of src.matchAll(/(?<![\w.])(\w+)\(\s*"([^"]+)"/g)) {
    const varName = m[1];
    const candidates = bindings.filter((b) => b.name === varName && b.at < m.index);
    if (candidates.length === 0) continue; // not a translator call
    const ns = candidates[candidates.length - 1].ns;
    const key = `${ns}.${m[2]}`;
    checked++;
    if (!has(en, key) || !has(ur, key)) {
      console.error(`${rel}: ${varName}("${m[2]}") → ${key} MISSING (${!has(en, key) ? "en" : ""}${!has(ur, key) ? "+ur" : ""})`);
      missing++;
    }
  }
  const tplRe = /(?<![\w.])(\w+)\(\s*`([^`]*)`/g;
  for (const m of src.matchAll(tplRe)) {
    const varName = m[1];
    if (!bindings.some((b) => b.name === varName)) continue;
    templateCalls.push(`${rel}: ${varName}(\`${m[2]}\`)`);
  }
}

console.log(`checked ${checked} dictionary call sites across ${FILES.length} files`);
if (templateCalls.length) {
  console.log("template-literal calls (manual check):");
  templateCalls.forEach((c) => console.log("  " + c));
}
console.log(missing === 0 ? "OK — every static key resolves in both locales" : `FAIL — ${missing} problem(s)`);
process.exit(missing === 0 ? 0 : 1);
