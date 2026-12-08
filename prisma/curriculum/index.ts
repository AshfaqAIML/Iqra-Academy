import type { ProgrammeSpec } from "./types";
import { threeYear } from "./three-year";
import { fiveYear } from "./five-year";
import { sevenYear, eightYear } from "./seven-eight-year";
import { fifteenYear } from "./fifteen-year";

/** The four programme families, five selectable variants (Prompt 5). */
export const CURRICULA: Record<string, ProgrammeSpec> = {
  "three-year": threeYear,
  "five-year": fiveYear,
  "seven-year": sevenYear,
  "eight-year": eightYear,
  "fifteen-year": fifteenYear,
};
