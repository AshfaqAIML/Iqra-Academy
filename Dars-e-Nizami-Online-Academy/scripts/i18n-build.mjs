#!/usr/bin/env node
/**
 * i18n dictionary build + completeness check (Prompt: bilingual platform §5, §11).
 *
 * Source of truth: messages/src/{en,ur}/<module>.json — module-organised
 * dictionaries. This script:
 *   1. deep-merges the modules into messages/en.json and messages/ur.json
 *      (stable key order, used by the app at runtime),
 *   2. verifies EN↔UR key parity at every depth,
 *   3. verifies no empty string values,
 *   4. fails with a precise report when anything is missing.
 *
 * Run: node scripts/i18n-build.mjs          (build + check)
 *      node scripts/i18n-build.mjs --check  (check only, no write)
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "messages", "src");
const LOCALES = ["en", "ur"];

function readModules(locale) {
  const dir = path.join(SRC, locale);
  if (!fs.existsSync(dir)) return {};
  const modules = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const name = path.basename(file, ".json");
    modules[name] = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  }
  return modules;
}

function flatten(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flatten(v, key, out);
    else out.set(key, v);
  }
  return out;
}

function mergeModules(modules) {
  const merged = {};
  for (const name of Object.keys(modules).sort()) merged[name] = modules[name];
  return merged;
}

// ---- parity + emptiness check ----
const dicts = Object.fromEntries(LOCALES.map((l) => [l, readModules(l)]));
const problems = [];
const flat = Object.fromEntries(
  LOCALES.map((l) => [l, flatten(dicts[l])]),
);

const moduleSets = LOCALES.map((l) => Object.keys(dicts[l]).sort().join(","));
if (new Set(moduleSets).size !== 1) {
  problems.push(
    `module sets differ: en=[${Object.keys(dicts.en)}] ur=[${Object.keys(dicts.ur)}]`,
  );
}

const allKeys = new Set([...flat.en.keys(), ...flat.ur.keys()]);
for (const key of allKeys) {
  for (const l of LOCALES) {
    if (!flat[l].has(key)) problems.push(`[${l}] missing key: ${key}`);
  }
}
for (const l of LOCALES) {
  for (const [key, value] of flat[l]) {
    if (typeof value === "string" && value.trim() === "")
      problems.push(`[${l}] empty value: ${key}`);
  }
}

const counts = Object.fromEntries(
  LOCALES.map((l) => [l, flat[l].size]),
);
if (problems.length === 0) {
  console.log(
    `OK — ${counts.en} keys, EN/UR parity complete (${Object.keys(dicts.en).length} modules: ${Object.keys(dicts.en).sort().join(", ")})`,
  );
} else {
  console.error(`FAIL — ${problems.length} issue(s):`);
  for (const p of problems) console.error("  " + p);
  process.exitCode = 1;
}

// ---- write runtime dictionaries ----
if (process.argv.includes("--check")) process.exit();
for (const l of LOCALES) {
  const out = path.join(ROOT, "messages", `${l}.json`);
  fs.writeFileSync(out, JSON.stringify(mergeModules(dicts[l]), null, 2) + "\n");
}
if (!process.argv.includes("--check")) {
  console.log(`wrote messages/en.json + messages/ur.json`);
}
