# Release 2 close-out — matn-quote integrity audit

**Status: COMPLETE (2026-12-11) — 14/14 checks green.** This audit closed the
"matn-audit backlog" listed as an open item after R2-6 (نحوِ میر 39/39).
The only remaining Release-2 open item is the **qualified scholar review of
religious content** — a human dependency the platform carries as an explicit
status (the ریلیز-۲ CurriculumVersion stays DRAFT until it is met).

## Why this audit (rule 11)

The permanent project rules require that classical quotations are never
invented. Chapters 4–8 lessons (plus ch3 L05–L06) quote the actual matn of
نحوِ میر from the usul.ai digitization, so a systematic, reproducible
verification of every quoted passage against the source was the remaining
integrity work — batch-level spot checks were done during production, but no
whole-book pass existed.

## Method

- Suite: `scripts/verify-release2-matn-quotes.mjs` (re-runnable; postgres up).
- Corpus: **the complete book via usul.ai's official API** —
  `https://api.usul.ai/book/nahw-mir` (GET, paginated `startIndex`/`size`),
  47 digitized pages = the whole text, saved to
  `progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt`. This supersedes the browser-scraped
  harvests: the earlier `release2-matn-usul-pages-22-47.txt` covers only book
  pages 23–48 and stores the page text with literal `\n` sequences (now
  unescaped in place); the landing-page text (book pages 1–22) had never been
  saved to a file at all. The API text is identical to the browser-rendered
  text for the overlapping pages (the audit anchors against both agree).
  Page-index note: the digitization omits the (blank) printed page 4, so
  URL /N carries printed page N+1 (N ≥ 4), matching the internal «۱ / M»
  markers — this confirms the R2-6 header correction of the old harvest.
- Classification: each of the 39 lessons' `ARABIC_PASSAGE` blocks is
  classified by its own `source` label — 27 matn-sourced, 12 academy-authored
  (تعلیمی متن, ch1–2 + ch3 L01–L04/L07).
- Anchoring: every sentence of a matn-sourced passage (split on ۔) must, after
  normalization (diacritics, hamza carriers, yeh/kaf/ha codepoint variants,
  punctuation, footnote digits), contain a 4-word window that occurs verbatim
  in the corpus. Short fragments (<4 words) must have all their words present.
- Labelling check: academy-authored passages must not cite the matn.

## Findings and repairs

The audit surfaced **four passages with small drift** from the matn's exact
wording — all repaired in the lesson source files and re-published through the
idempotent producer (its step 3 now documents the repair refresh):

| Lesson | Drift found | Repair |
|---|---|---|
| CH04-L03 | «وَالسَّابِعُ الْمُثَنَّى، كَرَجُلَيْنِ» — the matn's item 7 reads «السابع: المثنى، كـ: رجلين» (the digitization's page break drops the conjunction, and the ك is a separate token) | Passage aligned to the source wording |
| CH07-L02 | «وَفَاعِلُهُ «هُوَ» مُسْتَتِرٌ فِيْهِ» — a condensation of the matn's «وعلمه يكون في الفاعل، وهو «هو» فاعل «أفضل» مستتر فيه» | Full matn sentence restored (translation updated to match) |
| CH07-L06 | «وَيُسَمَّى عَطْفَ النَّسَقِ أَيْضًا» — the matn reads «يسمى عطف النسق أيضًا» (no conjunction) | و dropped |
| CH08-L02 | «حُرُوْفُ التَّوَقُّعِ، وَهُوَ قَدْ» — the matn reads «هو قَدْ» and continues with قد's two uses | و dropped; passage extended with the matn's own continuation (translation already carried it) |

After the repairs the suite reports **27/27 matn passages anchored at 100%
sentence level, 12/12 academy passages honestly labelled — 14/14 checks
green.** No invented quotations; no mislabelled passages.

## Reproduce

```bash
# postgres up, then:
node scripts/verify-release2-matn-quotes.mjs
```

The corpus file `progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt` is the single canonical
harvest for نحوِ میر; future lessons (or corrections) must keep the audit
green.
