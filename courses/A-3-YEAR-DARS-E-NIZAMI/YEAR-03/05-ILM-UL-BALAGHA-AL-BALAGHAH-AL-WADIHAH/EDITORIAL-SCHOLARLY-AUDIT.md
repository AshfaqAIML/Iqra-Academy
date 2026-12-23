# Year 03 Ilm al-Balagha — Editorial and Scholarly Audit

> Repository: \`AshfaqAIML/Iqra-Academy\`  
> Branch: \`main\`  
> Subject: \`05-ILM-UL-BALAGHA-AL-BALAGHAH-AL-WADIHAH\`  
> Audit type: repository, syllabus-alignment, editorial-structure and source-traceability review  
> Status: **All nine chapter drafts structurally present; scholarly publication approval remains pending.**

## Executive finding

The nine-chapter draft set is present in the repository, the subject README links to all nine manuscripts, and the core chapter sequence corresponds to the selected-topic sequence in *البلاغة الواضحة*: introduction to eloquence; البيان; المعاني; then the verbal and معنوی embellishments of البديع.

The audit found no remaining template placeholders of the forms checked (\`${x}\`, \`[TODO]\`, \`TODO\`, \`PLACEHOLDER\`) in the nine chapter files. Every chapter has a source/reference section. The current manuscripts provide substantial learner-facing material, including **231 answered review questions, 177 solved applications and 124 additional independent exercises** across the nine chapters.

This is a **structural and editorial audit**, not a specialist certification. It does not establish that every Arabic example, diacritic, Qur'anic interpretation, Hadith wording or classification has been checked against one approved printed edition. The selected printed edition has not yet been recorded. The available online *البلاغة الواضحة* catalogue explicitly labels its digital copy as uncorrected; it is useful for confirming the contents sequence, but not sufficient as the final copy-text for line-by-line scholarly approval.

## Chapter inventory and learning-material counts

| Chapter | Subject | Characters | Lines | Answered questions | Solved exercises | Additional exercises |
|---|---|---:|---:|---:|---:|---:|
| 01 | فصاحت، بلاغت، اسلوب اور علمِ بیان کا تعارف | 34,322 | 580 | 15 | 10 | 0 |
| 02 | تشبیہ: ارکان، اقسام اور اغراض | 40,185 | 969 | 20 | 12 | 12 |
| 03 | حقیقت، مجاز اور استعارات | 47,791 | 1,118 | 20 | 12 | 12 |
| 04 | مجازِ مرسل، مجازِ عقلی اور کنایہ | 52,750 | 1,397 | 25 | 23 | 15 |
| 05 | علمِ معانی: خبر، اغراض اور مقتضائے حال | 50,959 | 1,338 | 25 | 20 | 15 |
| 06 | انشاء طلبی: امر، نہی، استفہام، تمنی اور ندا | 71,536 | 2,129 | 30 | 25 | 15 |
| 07 | قصر، فصل و وصل اور ایجاز و اطناب | 59,716 | 1,574 | 30 | 25 | 15 |
| 08 | علمِ بدیع: محسناتِ لفظیہ | 48,201 | 1,201 | 32 | 25 | 15 |
| 09 | علمِ بدیع: محسناتِ معنویہ اور جامع تطبیق | 59,732 | 1,442 | 34 | 25 | 25 |
| **Total** | **Nine chapters** | **465,192** | **11,748** | **231** | **177** | **124** |

*Counts were obtained from the current GitHub read-back. Chapter 01 uses a different exercise-heading format and has ten solved applications but no separately numbered independent-practice section. The later chapters use more explicit exercise-section headings.*

## Syllabus-alignment review

The visible contents list of *البلاغة الواضحة* places the relevant core topics in this order:

- **Foundations and علم البيان:** الفصاحة، البلاغة، الأسلوب; التشبيه; الحقيقة والمجاز; الاستعارة; المجاز المرسل والعقلي; الكناية.
- **علم المعاني:** الخبر والإنشاء; الأمر، النهي، الاستفهام، التمني، النداء; القصر; الفصل والوصل; الإيجاز والإطناب والمساواة.
- **علم البديع:** المحسنات اللفظية — الجناس، الاقتباس، السجع — followed by المحسنات المعنوية — التورية، الطباق، المقابلة، حسن التعليل، تأكيد المدح بما يشبه الذم وعكسه، أسلوب الحكيم.

The repository's nine chapters cover that sequence. Some chapters combine adjacent textbook topics into one teaching unit, which is consistent with the subject's selected-topics design.

### Core topics and supplementary enrichment

The following should remain clearly labelled as supplementary enrichment rather than being described as a verbatim inventory of the selected *البلاغة الواضحة* contents:

- Chapter 07: selected additional forms and explanatory classifications used to teach قصر، فصل و وصل and إيجاز، إطناب، مساواة.
- Chapter 08: ازدواج، تصريع، ردّ العجز على الصدر and حسنِ تقسیم.
- Chapter 09: مراعاۃ النظیر، لف و نشر، جمع، تفریق، تقسیم and تجاهل العارف.

These additions are useful at this level, but the final lesson layout should distinguish the prescribed core material from comparative or extended material.

## Audit checks completed

| Check | Result | Detail |
|---|---|---|
| Nine chapter paths | Pass | All nine expected files fetched from \`main\`. |
| Subject README | Pass | All nine chapter links present; Chapter 09 is marked as a completed draft. |
| Placeholder scan | Pass | No checked placeholder tokens found in any chapter. |
| Source sections | Pass | A bibliography/source section is present in every chapter. |
| Learner questions | Pass | Counts recorded in the inventory above. |
| Solved applications | Pass | Counts recorded in the inventory above. |
| Independent practice | Pass with variance | Chapters 02–09 have numbered additional practice; Chapter 01 does not have a separate numbered independent section. |
| Topic sequence | Pass | Core order matches the selected-topic sequence visible in the reference-book contents list. |
| Arabic text and diacritics | Pending | No full specialist linguistic proofread was performed. |
| Qur'anic and Hadith verification | Pending | Needs verse-by-verse and narration-by-narration approval against chosen reliable editions and tafsir/hadith references. |
| Printed-edition page mapping | Pending | No definitive edition, publisher, year, ISBN or page mapping has been selected. |
| Teaching-level moderation | Pending | A specialist should review scope, sequencing, terminology and assessment difficulty. |

## Corrections and improvements made during the audit stage

### Chapter 09 — توریہ

The first draft explained four subtypes but several example passages were only schematic or lacked a complete, demonstrable classification. The manuscript has now been revised to give concrete examples for all four:

- **مجردہ:** the Qur'anic phrase \`وَيَعْلَمُ مَا جَرَحْتُمْ بِالنَّهَارِ\` (الأنعام: 60), with the two senses of \`جَرَحْتُمْ\` explained.
- **مرشّحہ:** \`عَنْ يَدٍ\` in التوبہ: 29, presented as a classical rhetorical analysis, with an explicit note that the brief balاغی treatment does not settle tafsir or fiqh.
- **مبیّنہ:** the classical \`الْمُطَوَّق\` example, where the later phrase about cooing on branches clarifies the distant intended sense.
- **مهيّأہ:** the classical double-use of \`سَاقِيَة\`, where the neighbouring expression \`بِنَهْرٍ\` prepares the water-channel sense.

The text now distinguishes a classical rhetorical reading from a definitive exegetical ruling.

### Chapter 07 — قصر، فصل و وصل اور ایجاز و اطناب

The chapter's Qur'anic citation for the joined injunction about الدعوة and الاستقامة was corrected to the wording and reference in الشورى: 15. Several Arabic teaching examples were also made more idiomatic.

### Chapter 08 — محسناتِ لفظیہ

The earlier approximate illustration of سجعِ مرصّع was replaced with a classical example attributed in *جواهر البلاغة* to الحريري, allowing the learner to see matching inner word-pairs rather than only matching final words.

## Chapter 01 — detailed source review (23 December 2026)

A dedicated source and scholarly review has been completed and recorded in [CHAPTER-01-SOURCE-REVIEW.md](./CHAPTER-01-SOURCE-REVIEW.md). The manuscript was updated to align its introductory material more closely with *البلاغة الواضحة*.

Key findings:
- The prescribed textbook's explanatory definition of eloquence and al-Qazwini's concise technical formula are now attributed separately.
- The three defects of فصاحة الكلمة are identified as al-Qazwini's classification; the alternative count in al-Hashimi is noted.
- The textbook's four-part explanation of sentence-level defects is distinguished from al-Qazwini's three broader headings.
- The textbook's three style categories — scientific, literary and oratorical — have been added.
- خبر، إنشاء، تاکید، اجمال and تفصیل are now identified as modes of expression, not substitutes for those three style categories.
- The quoted wording and locations of Taha 20:114 and al-Baqarah 2:153 were checked, and the manuscript now cautions against drawing unsupported conclusions about the audience's state from the emphatic particle alone.

The detailed review is a desk-based source comparison. It does not replace printed-edition collation or a specialist's written approval.

## Chapter 02 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-02-SOURCE-REVIEW.md](./CHAPTER-02-SOURCE-REVIEW.md). The manuscript's central structure was compared with the relevant pages of *البلاغة الواضحة*.

Key findings:
- The four pillars of simile and the condition that the shared feature be stronger and more apparent in the مشبه به align with the textbook's digital page 19.
- The two classification axes — presence/omission of the particle and presence/omission of the shared feature — are correctly kept separate.
- The main purposes of simile align with the textbook's list on digital pages 54–55; novelty/surprise is retained as supplementary teaching enrichment.
- Quranic excerpts in al-Baqarah 2:261 and al-Jumu'ah 62:5 were checked against their cited locations and their contextual cautions retained.
- The verse beginning `من يهن يسهل الهوان عليه` is traceable to al-Mutanabbi's Diwan; its classification as implicit simile is an interpretive teaching analysis.
- Tamthili, implicit and reversed simile, together with sensory/intellectual and singular/compound dimensions, remain in the manuscript as supplementary classifications and require specialist scrutiny.

The manuscript's bibliography now links the relevant textbook pages and Quranic verses. The detailed review does not certify a printed edition or replace specialist approval.

## Editorial findings and required follow-up

### Priority 1 — Printed base edition and scholarly sign-off

The exact base edition is still unresolved. Before describing these files as approved course text:

1. Record the chosen edition's title page, author names, editor (if any), publisher, place, edition number, publication year and ISBN (where available).
2. Compare each prescribed definition and each quoted Arabic passage with that edition.
3. Record exact page references only after that comparison.
4. Ask a qualified Arabic rhetoric teacher to review disputed taxonomies, Arabic parsing, vowel marks and the use of Qur'anic examples.
5. Have Qur'anic interpretations checked against tafsir and Hadith quotations checked against the exact source wording and numbering.

The digital catalogue copy of *البلاغة الواضحة* is marked **نسخة غير مصححة**. Do not use it as the final copy-text for proofing or silently treat its pagination as the pagination of the approved print edition.

### Priority 2 — Normalize the teaching-manuscript format

The content is usable, but the markup conventions vary:

- Chapters 01–06 mostly use numbered question headings (\`### سوال 1\`) and a mixture of exercise headings.
- Chapters 07–09 use bold question labels inside a consolidated Q&A section.
- Chapter 01 has ten solved applications but no separately numbered independent-practice block.
- Glossary and source-register headings vary slightly.

A later normalization pass should standardize the chapter template without changing the substance: chapter objectives, lesson sections, original Arabic examples with Urdu translation, solved applications, answered review questions, independent practice, glossary, teacher notes and source register.

### Priority 2 — Separate core syllabus from extended enrichment

Keep the textbook's selected core topics visibly distinct from additional terms introduced for comparative understanding. This will make annual teaching time, examination scope and textbook mapping easier to control.

### Priority 2 — Audit every attributed example

Before publication, create a verse-and-example register with these fields:

- Exact Arabic wording.
- Surah and verse, Hadith collection and numbering, or literary author/work.
- Whether the example is a direct quotation, a shortened excerpt or an Academy-created example.
- The precise rhetorical feature claimed.
- The surrounding context and any interpretive qualifications.
- Verification status and reviewer.

This is especially important when a single verse is used for more than one possible rhetorical analysis, or when a classical source's rhetorical interpretation is not itself a full tafsir.

### Priority 3 — Bibliography and reference-link maintenance

Keep one citation style across the nine chapters. Distinguish primary textbook, classical supplementary reference, modern teaching/reference material and scripture/hadith sources. Every web link should be checked at the time of final publication; the presence of a URL in a chapter does not by itself establish that the cited page supports every claim made there.

## Recommended next workflow

1. Obtain and record the selected printed *البلاغة الواضحة* edition.
2. Build the common Arabic quotation and Qur'anic evidence register.
3. Proofread chapters in syllabus order, correcting the text only where the source or specialist review supports a correction.
4. Normalize question/exercise headings and distinguish prescribed content from enrichment.
5. Obtain a documented specialist review and then prepare the final publication edition.

## Reference points used for this audit

- [البلاغة الواضحة — contents and book record](https://lib.rafed.net/m/?b_id=2038&type=c_fbook). Its contents list shows the sequence of علم البيان، علم المعاني and علم البديع; the book record describes the online copy as `نسخة غير مصححة`.
- [البلاغة الواضحة — detailed contents/page index](https://ablibrary.net/book_content/b/11445/306). Used as a second contents cross-check, not as final proof of a selected printed edition.
- [جواهر البلاغة — باب المحسنات المعنوية and التورية](https://lib.rafed.net/view.php?b_id=37&page=231&type=c_fbook). Used to check the four names of تورية and classical examples for مجردة، مرشحة، مبينة and مهيأة.
- [جواهر البلاغة — تأكيد المدح بما يشبه الذم](https://lib.rafed.net/view.php?b_id=37&page=248&type=c_fbook) and [تأكيد الذم بما يشبه المدح](https://lib.rafed.net/view.php?b_id=37&page=249&type=c_fbook). Used as comparative references for the two rhetorical patterns.
- [جواهر البلاغة — contents index](https://lib.rafed.net/view.php?b_id=37&page=287&type=c_fbook). Used to confirm the broader supplementary inventory of معنوی and لفظی embellishments.

These online materials support topic-sequence and terminology checks. They do not replace comparison with the user's selected print edition or approval by a qualified reviewer.

**Execution note:** No code, application, TypeScript or test suite was run as part of this content audit. The checks here are GitHub file retrieval, metadata, structural scans, section presence and content-count verification.

## Audit conclusion

**Repository completeness: PASS.** All nine chapter drafts are present and linked from the subject README.

**Editorial readiness: PROVISIONAL.** The drafts contain substantial structured teaching material, but formatting should be normalized and sources should be registered consistently.

**Scholarly publication approval: PENDING.** The selected printed edition, exact source mapping, complete Arabic proofreading, Qur'anic/Hadith review and specialist sign-off remain outstanding.

Do not label the course as fully verified, academically approved or final-published until those outstanding checks have been completed and documented.


## Chapter 03 — detailed source review (23 December 2026)

A dedicated source review is recorded in [CHAPTER-03-SOURCE-REVIEW.md](./CHAPTER-03-SOURCE-REVIEW.md). The chapter was compared with the available digital contents index and relevant sections of *البلاغة الواضحة*.

Key findings and corrections:
- The core sequence aligns with the textbook: الحقيقة والمجاز (digital p. 69), التصريحية والمكنية (p. 75), أصلية/تبعية (p. 82), مرشحة/مجردة/مطلقة (p. 89), and الاستعارة التمثيلية (p. 97). The contents index and page 90 rule/explanation were consulted.
- The manuscript's main definitions and taxonomy are broadly aligned; the difference between مرشحة، مجردة and مطلقة is consistent with the textbook's digital page 90.
- The شرعی صوم definition was widened: Ramadan fasting is now an example, not the entire meaning of the term.
- The explanation of «سبق السيف العذل» now identifies the two compound situations and the contextual basis for treating it as استعارة تمثيلية; proverb status alone is not treated as proof.
- The distinction between مجاز and lying now explicitly depends on context, intent and the actual claim.
- The Qur'anic excerpts at al-Isra 17:24 and al-Nahl 16:112 are identified, but a definitive rhetorical classification remains subject to tafsir-based specialist review.
- The اختلاف concerning استعارة مكنية/تخييلية remains flagged rather than being presented as settled consensus.

The manuscript was revised in these limited areas. The source review is desk-based and uses the Ahlulbayt Library digital pagination; it does not establish the Academy's final printed base edition or replace Arabic specialist approval.


## Chapter 04 — detailed source review (23 December 2026)

A dedicated comparison is recorded in [CHAPTER-04-SOURCE-REVIEW.md](./CHAPTER-04-SOURCE-REVIEW.md). The Chapter 04 manuscript was compared with *البلاغة الواضحة*, digital pages 108–112 (المجاز المرسل), 116–118 (المجاز العقلي), and 123–127 (الكناية).

Key corrections:
- The prescribed textbook's eight core relations of المجاز المرسل are now distinguished from الآلية, which appears as an additional relation in the دليل's footnote.
- The non-textbook example أَمْطَرَتِ السَّمَاءُ نَبَاتًا was replaced by the textbook's Qur'anic example وَيُنَزِّلُ لَكُمْ مِنَ السَّمَاءِ رِزْقًا (غافر 40:13), with the textbook's mسببية analysis and contextual caution.
- The six forms of المجاز العقلي are explicitly mapped to rule 25: attribution to cause, time, place or source; active-form predicate assigned to an object; and passive-form predicate assigned to an agent.
- The doubtful teaching example عِيشَةٌ رَاضِيَةٌ was replaced by the textbook's example لَا عَاصِمَ الْيَوْمَ, while retaining the book's own footnote about a possible literal reading.
- The source example for مصدرية was changed to the textbook's Abu Tammam verse تكاد عطاياه يجن جنونها; exact printed-edition ضبط remains pending.
- The non-textbook kināyah example ابنة اليم was replaced with the prescribed examples بنت عدنان and مجامع الأضغان; the نسبہ example now uses the book's wording المجد بين ثوبيك والكرم ملء برديك.
- The definitions of تلويح، رمز، إيماء/إشارة and تعريض were aligned with the textbook's footnote. Near/far kināyah remains marked as supplementary.

This is a desk-based comparison using the Ahlulbayt Library digital pagination. Printed-edition collation, full Arabic proofreading, tafsir-based review of Qur'anic examples and specialist sign-off remain pending.

## Chapter 05 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-05-SOURCE-REVIEW.md](./CHAPTER-05-SOURCE-REVIEW.md). The manuscript was compared with *البلاغة الواضحة*, digital pages 147–166.

Key findings and corrections:
- The two principal purposes of khabar and the five notable contextual purposes listed in the prescribed text (الاسترحام، إظهار التحسر، إظهار الضعف، الفخر، الحث على السعي والجد) are now distinguished from additional teaching examples such as praise, reproach, warning and admonition.
- The earlier example for إظهار التحسر from Āl ʿImrān 3:36 was removed and replaced with the textbook's own Abu al-ʿAtāhiyah elegiac verse (digital pp. 148–149).
- The three basic forms of خروج الخبر عن مقتضى الظاهر are aligned with rules 34–35 on digital pp. 162–165. The additional form تنزيل العالم منزلة الجاهل is labelled supplementary rather than part of the prescribed core.
- The three forms of الخبر (ابتدائي، طلبي، إنكاري) and the emphatic devices were checked against digital pp. 153–156. The manuscript correctly avoids treating the number of emphatic devices as a rigid numerical rule.
- The manuscript now links the relevant textbook pages in its source section. Its Arabic poetic text, Qur'anic context and all examples still require full print-edition collation and specialist proofreading.

This is a desk-based comparison with the available digital copy, not a final scholarly certification or a collation against the Academy's selected printed edition.

## Chapter 06 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-06-SOURCE-REVIEW.md](./CHAPTER-06-SOURCE-REVIEW.md). The manuscript was compared with *البلاغة الواضحة*, digital pages 169–215.

Key findings and corrections:
- The five forms of الإنشاء الطلبي align with rule 36 on digital page 170.
- The four forms of الأمر and its nine highlighted contextual meanings align with rules 37–39 on digital page 179. The supplementary headings were distinguished from the textbook's core list.
- The manuscript's example **آمِينَ** was removed from the list of general اسم فعل الأمر examples; it is a supplicatory expression and was liable to confuse the morphological category. The textbook's «عليكم أنفسكم» was added as a traceable reference example.
- The eight highlighted meanings of النهي were distinguished from further teaching extensions; the misspelling «تیئیس» was corrected to «مایوس کرنا — التيئيس».
- الاستفهام: rules 43–45 (digital pp. 192–194) support the distinction between hamza and هل, and between تصور and تصديق. The rhetorical purposes remain context-dependent.
- التمني والترجي: rules 49–51 (digital p. 207) support the distinction and the qualified rhetorical use of هل، لو، لعل alongside ليت.
- النداء: rules 52–56 (digital pp. 210–212) support the eight particles, near/far convention and three highlighted contextual purposes (الزجر، التحسر، الإغراء). Other headings are marked supplementary.

The detailed review is a desk-based comparison with the available digital copy. Full print-edition collation, Quranic-context review, Arabic proofreading and specialist approval remain pending.


## Chapter 07 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-07-SOURCE-REVIEW.md](./CHAPTER-07-SOURCE-REVIEW.md). The Urdu-first manuscript was compared with the available digital contents and text of *البلاغة الواضحة*: القصر begins at digital page 216, الفصل والوصل at 227, and الإيجاز والإطناب والمساواة at 239.

Key findings:
- The chapter's scope and principal topic sequence align with the prescribed علم المعاني topics.
- The manuscript appropriately cautions that قصر cannot be classified solely from a surface particle or word order; context and the audience's prior belief matter.
- The فصل/وصل section covers the familiar five-part teaching framework, but its short explanation of شبه كمال الانقطاع needs validation against a full authoritative example and should not be treated as a final definition yet.
- The definitions of إيجاز، إطناب and مساواة are broadly aligned with the textbook's structure; حذف must retain a contextual clue and completeness of meaning.
- Terms such as التتميم، الإيغال، التوشيع and جمع/تفصيل should remain supplementary unless direct comparison with the full prescribed chapter confirms their core status.
- Qur'anic and poetic examples need individual source/context and Arabic proofreading; no blanket certification is implied.

This is a digital desk review. No printed-edition collation or specialist approval is claimed. The dedicated review link has been added to the subject README and source register.


### Chapter 07 manuscript correction

The unsupported illustrative sentence previously used under شبه كمال الانقطاع has been removed from the manuscript. The section now states the potential ambiguity in general terms, labels its schematic pattern as non-textbook, and explicitly leaves a canonical example pending verification from the selected printed edition or an authoritative commentary. The additional headings تتمیم، إيغال، توشیع and جمع/تفصیل are now labelled as supplementary study in the manuscript. See [CHAPTER-07-SOURCE-REVIEW.md](./CHAPTER-07-SOURCE-REVIEW.md).


## Chapter 08 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-08-SOURCE-REVIEW.md](./CHAPTER-08-SOURCE-REVIEW.md). The Urdu-first manuscript was compared with the available *البلاغة الواضحة* digital text: الجناس pp. 263–268, الاقتباس pp. 269–271, and السجع pp. 272–275.

Key findings and corrections:
- The core manuscript aligns with the prescribed sequence of الجناس، الاقتباس and السجع. Rules 68, 69 and 70 cover the basic definitions of complete/incomplete paronomasia, quotation from Qur'an/Hadith, and agreement of prose end-words in the final letter.
- The hadith quotation under sajʿ incorrectly included the explanatory phrase «ويقول الآخر» inside the quoted wording. It was removed; the two supplicatory clauses are now quoted as the hadith wording.
- The sentence «الحر إذا وعد وفى، وإذا أعان كفى، وإذا ملك عفا» was incorrectly labelled an Academy-created example; it is present in the prescribed text's sajʿ examples, digital p. 272. Attribution was corrected.
- The manuscript's three sajʿ subtypes and extended jinas classifications are useful supplementary material, but should not be presented as the prescribed text's core rules in this section.
- Qur'anic phrase-final sound patterns are identified as فواصل قرآنية rather than automatically treated as the textbook's prose-sajʿ examples.
- The textbook allows slight alteration in literary اقتباس; Academy's stricter exact-text practice is identified as an editorial safeguard, not the wording of rule 69.

Digital page references are not asserted as pagination of a yet-unselected printed edition. Arabic proofreading, hadith-source collation, literary attribution checks and specialist approval remain pending.


## Chapter 09 — detailed source review (23 December 2026)

A dedicated review is recorded in [CHAPTER-09-SOURCE-REVIEW.md](./CHAPTER-09-SOURCE-REVIEW.md). The Urdu-first manuscript was compared with the available digital text of *البلاغة الواضحة*, المحسنات المعنوية: التورية (digital pp. 276–279), الطباق (280–283), المقابلة (284–287), حسن التعليل (288–290), تأكيد المدح بما يشبه الذم وعكسه (291–294), and أسلوب الحكيم (295–298).

Key findings and corrections:
- The prescribed sequence of six central topics aligns with the textbook's contents list.
- The expression «رأيت أسدًا يخطب في الناس» was incorrectly presented as تورية. It is an استعارة تصريحية: «أسد» denotes a brave person, and «يخطب» prevents the literal animal meaning. The manuscript now explicitly corrects this and uses the textbook's «حبيب» example as its principal toriya witness.
- The Quranic word «جرحتم», the phrase «عن يد» in التوبة: 29, and the unverified verses involving «مطوّق» and «ساقية» are no longer presented as established textbook toriya examples. Toriya's four subtypes are labelled supplementary, with unverified example texts removed.
- The البقرة: 185 example is no longer treated as a definitive illustration of استخدام.
- The core examples and definitions for طباق، مقابلة، حسن التعليل، تأكيد المدح/الذم and أسلوب الحكيم were checked against the digital text. البقرة: 189 and 215 are both treated in the textbook's discussion of أسلوب الحكيم.
- مراعاة النظير، لف ونشر، جمع، تفريق، تقسيم and تجاهل العارف remain supplementary rather than being presented as the six central textbook headings.

The digital page numbers are not claimed as pagination of a selected printed edition. Full Arabic proofreading, Qur'anic tafsir/context review, hadith takhrij, printed-edition collation and specialist approval remain pending.
