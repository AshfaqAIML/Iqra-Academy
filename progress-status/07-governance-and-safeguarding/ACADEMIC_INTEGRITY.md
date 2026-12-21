# ACADEMIC_INTEGRITY — Dars-e-Nizami Online Academy

> The academic-integrity policy that governs every curriculum decision, every lesson and every
> publication on this platform. It operationalises the 20 permanent project rules in `AGENTS.md`.
> Violations are defects of the highest severity — higher than any software bug.

---

## 1. Purpose

A platform that teaches classical Islamic sciences carries a responsibility a generic LMS does
not: **accuracy of sacred and scholarly material is the product.** This document defines what
may be published, how sources are verified, how programmes are labelled, who must review what,
and how completeness is honestly reported. It exists to prevent the specific failure mode the
source PDF warns about: "a beautiful website with incomplete educational content."

## 2. Curriculum classification and labelling

1. Every programme carries one classification: `INSTITUTIONAL_VERIFIED`,
   `BOARD_PRESCRIBED`, or `ACADEMY_DESIGNED` — visible to students on programme pages and
   comparison views.
2. **Never falsely attribute an independent curriculum to a recognised institution** (permanent
   rule 12). An Academy-designed pathway is labelled as such, with an explicit statement of what
   it covers and what it does not.
3. Institutional curricula are mapped **only** from that institution's own published documents;
   institutions are investigated separately (e.g. Al-Jamiatul Ashrafia vs Tanzeem-ul-Madaris
   Ahl-e-Sunnat) and their structures are never mixed. If the mapping cannot be verified, the
   programme is labelled Academy-designed until it can.
4. Textbook lists in working documents are **research candidates**, never presented as any
   institution's prescription until verification confirms placement and inclusion.
5. A curriculum is labelled complete only when its entire required syllabus has been mapped and
   reviewed; incomplete curricula remain labelled incomplete (rule 19).

## 3. Qualification and recognition claims

1. **No equivalence claims:** the three-year and five-year pathways are never described as
   equivalent to a traditional Alimiyyah qualification. Their pages state the classification and
   what the pathway does and does not cover.
2. **Certificates vs sanads:** platform certificates confirm completion of Academy coursework
   only. They are visually and textually distinct from institutional sanads, degrees and
   Ijazah, and the certificate page states plainly that they are Academy-issued.
3. **No invented accreditation:** the Academy never claims accreditation, affiliation or
   recognition it does not possess. Any future recognition claim requires a verifiable source
   document recorded in the curriculum provenance data.

## 4. Content authenticity standards

| Rule | Enforcement |
|---|---|
| Never invent classical quotations, Hadith, Quranic references, authors, editions or page numbers (rule 11) | Arabic passages stored with edition + volume/chapter/page and `verificationStatus`; references without verification are defects, not content |
| Quranic Arabic is reproduced exactly | Arabic blocks are character-faithful; corrections to original classical texts are recorded, never silent |
| Hadith authenticity judgements are never invented | Narrator/source data present only when verified; no fabricated gradings |
| Life dates and biographical details only when verified | Author pages omit unverified details rather than fill them |
| Exact source locations only where verified | Unverified page references are omitted, never estimated |

A "research candidate" list is the starting point of investigation, never the published result.
When a source cannot be verified, the lesson states honestly that the reference awaits
verification or omits the claim — invented precision is the greater sin.

## 5. Religious content review (permanent rule 13)

1. **No religious content is published without qualified academic review.** The publishing
   workflow enforces `ACADEMIC_REVIEW` before `PUBLISHED`; there is no bypass path, including
   for administrators.
2. Reviewers verify: Hanafi attribution and terminology, Ahl-e-Sunnat scholarly attribution,
   Quranic and Hadith references, classical authorship, Fiqh terminology, the distinction
   between original text and commentary, and appropriate handling of scholarly differences.
3. Items requiring specialist review (e.g. contested theological passages) are flagged
   `requiresSpecialistReview` and stay unpublished until specialist sign-off is recorded.
4. **Academic approval is never manufactured** (Prompt 13 Part 6): no content may be marked
   reviewed without a real reviewer record, and reviewer identities are retained in
   `ApprovalHistory`.
5. Where configured, **language review is separate**: Arabic proofreading (passages, diacritics,
   punctuation) and Urdu editing are independent gates from academic review.

## 6. Fiqh presentation policy

1. Lessons present the **authoritative Hanafi position** on the syllabus topic, clearly
   distinguished from disputed or minority views where the syllabus requires the difference to
   be taught.
2. Explanations attribute rulings to their sources; independent generated text is never
   presented as a personal fatwa (Prompt 12).
3. Legal chapters present conditions (شرائط), obligations (فرائض), sunnah/recommended acts,
   prohibitions, and invalidating factors as structured data — not loose prose that students
   might misread as a fatwa resource.
4. Practical examples are pedagogical illustrations within the lesson's scope; students are
   directed to qualified scholars for personal rulings.

## 7. Copyright and licensing (permanent rule 14)

1. Every digital resource — book edition, translation, commentary, attachment, video — records
   its copyright status and licensing basis: public domain, licensed edition, authorised
   translation, permission-based, or original Academy explanation.
2. **No unauthorised copyrighted downloads.** No reproduction of complete modern translations or
   commentaries without permission or a valid legal basis.
3. YouTube content is embedded (privacy-conscious) with metadata and attribution; it is never
   scraped, re-hosted or reproduced without permission.
4. The bulk-import and review checklists include a copyright/permissions step; content with
   unclear rights stays unpublished until resolved.

## 8. Completeness honesty (permanent rules 10, 18, 19)

1. **Never publish brief summaries as complete textbook lessons.** A lesson must teach the topic
   as written study material: Arabic original where relevant, immediate Urdu translation,
   detailed explanation, examples, tables, exercises with answer keys.
2. Implementation, curriculum completeness and content completeness are **measured separately**
   and reported from actual database figures; statistics are never inflated.
3. A chapter is never complete because its first lesson was written; coverage is audited
   against the book's verified table of contents before any complete mark.
4. Unreviewed material never carries a complete or published status. Progress dashboards show
   drafts and pending reviews for what they are.

## 9. Violations: severity and remediation

Any of the following is a **critical defect** that blocks a milestone:

- an invented quotation, Hadith, reference, author, edition or page number;
- misattributed curriculum (Academy work labelled institutional, or a mixed-institution
  "official" programme);
- religious content published without recorded academic review;
- copyrighted material published without a licensing basis;
- an inflated or mixed completion statistic;
- a brief summary marked as a complete lesson.

Remediation: unpublish immediately, correct at source, record the correction (never silent
rewrites of classical texts), log the incident in the approval history, and re-run the affected
audit before the milestone may close.

## 10. Standing checklist (authors & reviewers)

- [ ] Source verified: author, edition, volume, chapter, page — or honestly omitted
- [ ] Arabic original character-faithful; Urdu translation immediately beneath
- [ ] Translation accuracy checked; terminology correct (Sarf/Nahw/Fiqh/Aqeedah/Hadith/Tafsir)
- [ ] Original text vs translation vs explanation vs editor's note visually distinct
- [ ] Attribution correct (Hanafi, Ahl-e-Sunnat); scholarly differences handled fairly
- [ ] Copyright/licensing basis recorded
- [ ] Exercises meaningful (not all memorisation); answer key with explanations
- [ ] Coverage audited against verified table of contents; missing topics listed
- [ ] Academic review recorded; language review recorded where required
- [ ] Status fields honest (draft/reviewed/published; incomplete where incomplete)
