# آٹھ سالہ درسِ نظامی — C-8 مواد کا تقابلی جائزہ، subject indexes اور chapter-outline منصوبہ

> Programme: Family C · Eight-Year Variant 2 · `C-8-YEAR-DARS-E-NIZAMI`  
> Classification: **ACADEMY_DESIGNED** unless separately verified against a published institutional syllabus.  
> Branch: `main`  
> Scope: inspect the current C-8 year plans, establish C-8-specific subject indexes and chapter/teaching-unit outlines, link canonical shared books, and preserve unresolved curriculum decisions.

## Programme identity and naming

The user shorthand "B-08" does not match a repository folder. The existing eight-year programme is `courses/C-8-YEAR-DARS-E-NIZAMI/`, Family C — Eight-Year Variant 2. A distinct `B-8-YEAR-DARS-E-NIZAMI` folder is not present.

**Independence rule:** C-8 is not a relabelled C-7 or B-5. It has its own eight-year sequence, yearly subject placements, learning hours, course progression, assessment and final Daurah placement. Existing A-3 texts may be linked as shared canonical book resources, but C-8's programme mappings remain separate from C-7's.

The C-8 root and curriculum architecture explicitly identify the seven-year and eight-year tracks as independent variants. The C-8 curriculum must not be collapsed into C-7 or silently inherit its allocations.

## Existing C-8 baseline

At the start of this work, the C-8 tree contained:
- One programme-level `README.md`.
- Eight year-level `README.md` pages.
- No C-8 subject subdirectories, subject index files or C-8-specific chapter-outline inventory.

The eight year pages are therefore the source of truth for the initial subject placements and hours. The programme's content model is currently documented in `website/prisma/curriculum/seven-eight-year.ts` and the architecture at `progress-status/01-curriculum-architecture/CURRICULUM_ARCHITECTURE.md`.

## Eight-year structure recovered from the current year pages

| Year | Hours | Subjects | C-8-specific curriculum position |
|---|---:|---:|---|
| 01 | 540 | 5 | Arabic Foundations, Tajweed, Mizan beginning, Islamic History foundation, Tasawwuf and Ethics foundation |
| 02 | 540 | 5 | Persian, Mizan completion, Nahw-e-Mir beginning, Arabic Composition, Seerah (Meccan period) |
| 03 | 480 | 4 | Sarf applied revision, Nahw-e-Mir completion, Maqamat al-Hariri beginning, Aqeedah Tahawiyyah complete + Aqaid Nasafiyyah beginning |
| 04 | 540 | 4 | Kafiya beginning, Qanoon-e-Shariat (Ibadat) + Noor al-Idah, Isaghuji, Maqamat continuation |
| 05 | 540 | 5 | Maraqi al-Falah complete + early Quduri, Sharh al-Aqaid selected, Balaghah al-Wadihah complete + Talkhis al-Miftah selected, Usul al-Shashi complete, Islamic History second stage |
| 06 | 540 | 5 | Remaining Quduri + selected Hidayah beginning, al-Manar + Noor al-Anwar selected, Sirajiyyah, full Tafsir al-Jalalayn + selected Khazain al-Irfan, Munazara |
| 07 | 540 | 5 | Full Mishkat + selected Muwatta Malik and Muhammad + selected Mirqat, Usul al-Hadith foundations, selected Noor al-Irfan, full Fawz al-Kabir, Research Methodology beginning |
| 08 | 600 | 4 | Daurah: Bukhari, Muslim and Sunan al-Arba'ah; selected Sharh Ma'ani al-Athar; research capstone; advanced Tasawwuf and Ethics |

**Total listed hours: 4,320. Total subject placements: 37.** These totals are calculated from the eight published C-8 year README pages.

## C-8 and C-7: critical differences to preserve

| Curriculum area | C-8 placement | How C-8 differs from C-7 |
|---|---|---|
| Foundational Arabic and Tajweed | Year 01 | C-8 begins with a distinct five-subject foundation year |
| Sarf and Nahw-e-Mir | Sarf across Years 01–03; Nahw begins Year 02 and completes Year 03 | C-8 spreads the early language foundation across three years |
| Aqeedah | Year 03 Tahawiyyah + Nasafiyyah; Year 05 Sharh al-Aqaid | C-8 has a three-stage Aqeedah progression |
| Fiqh | Begins Year 04; Maraqi and early Quduri Year 05; remaining Quduri/Hidayah Year 06 | Later and more extended Fiqh sequence |
| Mantiq | Isaghuji Year 04; Munazara Year 06 | It does not list Sharh Tahdhib as a Year 04 subject in its year-page inventory |
| Balaghah | Year 05 | Complete Balaghah al-Wadihah plus selected Talkhis al-Miftah |
| Tafsir | Full Jalalayn + selected Khazain in Year 06; selected Noor al-Irfan Year 07 | Different sequence from C-7 |
| Hadith | Mishkat and Muwatta in Year 07; Daurah in Year 08 | Daurah is deliberately placed in the eighth year |
| Research | Year 07 foundation, Year 08 research capstone | Two-year research sequence |
| Tasawwuf | Year 01 foundation, Year 08 advanced study | Longitudinal ethical progression |

## Canonical shared material and reuse decisions

| Book / resource | Canonical location or status | C-8 use |
|---|---|---|
| Arabic Foundations | `A-3.../YEAR-01/ARABIC-FOUNDATIONS` | C-8 Year 01 maps all 8 chapters/42 lesson plan as a shared canonical resource |
| Mizan al-Sarf | `A-3.../YEAR-01/MIZAN-AS-SARF` | Chapters 01–02 in C-8 Year 01; Chapters 03–05 in Year 02; Year 03 adds applied revision; A-3 index records 18 published sources/18 listed lesson count in the latest C-8 year-page view |
| Nahw-e-Mir | `A-3.../YEAR-01/NAHW-MIR` | Chapters 01–04 in C-8 Year 02; Chapters 05–08 in Year 03; do not copy canonical manuscripts |
| al-Kafiyah | `A-3.../YEAR-02/AL-KAFIYA` | Begins in C-8 Year 04; only "initial selected chapters" are specified in the annual objective, so exact chapter count and continuation remain unresolved |
| Quduri | `A-3.../YEAR-03/01-HANAFI-FIQH-MUKHTASAR-AL-QUDURI` | Early chapters C-8 Year 05; remaining chapters C-8 Year 06; exact print-edition split pending |
| Usul al-Shashi | `A-3.../YEAR-03/02-USUL-UL-FIQH-USUL-AL-SHASHI` | Complete book C-8 Year 05; canonical source links rather than duplicate lessons |
| Balaghah al-Wadihah | `A-3.../YEAR-03/05-ILM-UL-BALAGHA-AL-BALAGHAH-AL-WADIHAH` | C-8 Year 05; map all nine current canonical chapter files to the chosen print TOC and audit missing subtopics |
| Tafsir | `A-3.../YEAR-03/03-TAFSIR-UL-QURAN` | Existing selected tafsir material is a format/method reference only; not proof of C-8 full Jalalayn or selected Khazain/Noor al-Irfan coverage |
| Tasawwuf and Ethics | `A-3.../YEAR-03/06-TASAWWUF-AND-AKHLAQ` | C-8 Year 01 foundation references canonical material; C-8 Year 08 has its own advanced outcomes |
| Hadith | A-3 Arba'in Nawawiyyah is a model for lesson format, not a replacement | C-8 Year 07/08 selections require their own hadith source, narration and edition maps |

Existing canonical files are linked, not copied. Their presence does not imply that the C-8 year mapping has been taught, reviewed or completed.

## C-8-specific subject inventory

| Year | Subject folders to create | Book mapping |
|---|---:|---|
| 01 | 5 | Arabic Foundations; Tajweed; Mizan (Chapters 01–02); Islamic History foundation; Tasawwuf foundation |
| 02 | 5 | Persian; Mizan (Chapters 03–05); Nahw-e-Mir (Chapters 01–04); Arabic Composition; Seerah (Meccan period) |
| 03 | 4 | Sarf applied revision; Nahw-e-Mir (Chapters 05–08); Maqamat beginning; Tahawiyyah + Nasafiyyah |
| 04 | 4 | Kafiya beginning; Qanoon + Noor al-Idah; Isaghuji; Maqamat continuation |
| 05 | 5 | Maraqi + Quduri; Sharh al-Aqaid; Balaghah + Talkhis; Shashi; History second stage |
| 06 | 5 | Quduri + Hidayah; Manar + Noor al-Anwar; Sirajiyyah; Jalalayn + Khazain; Munazara |
| 07 | 5 | Mishkat + Muwatta + Mirqat; Usul al-Hadith; Noor al-Irfan; Fawz al-Kabir; Research Methodology |
| 08 | 4 | Daurah books; Sharh Ma'ani al-Athar; Research capstone; Advanced Tasawwuf |

## Important curriculum issues to resolve

1. **Kafiya continuity:** Year 04 says Kafiya begins with selected chapters; no subsequent C-8 year page explicitly lists its completion or continuation. The curriculum architecture describes Arabic sciences continuing toward Mulla Jami. C-8 needs an explicit year-by-year Nahw progression map.
2. **Year 03 Aqeedah sequence:** Tahawiyyah is marked complete and Nasafiyyah begins in Year 03; the Year 05 Sharh al-Aqaid course must be scoped as the next level, avoiding repetition and proving prerequisites.
3. **Quduri/Hidayah split:** early Quduri in Year 05 and remaining Quduri plus Hidayah in Year 06 needs a selected print edition and exact chapter split.
4. **Balaghah/Talkhis:** all subtopics of Balaghah al-Wadihah must be checked against the selected edition; Talkhis al-Miftah is only selected material and needs named sections.
5. **Tafsir workload:** complete 30-Juz Jalalayn is assigned 110 hours in Year 06 alongside selected Khazain al-Irfan. This needs a realistic verse-level map and workload review; a 30-Juz label alone does not prove complete lessons.
6. **Noor al-Irfan selection:** Year 07 names selected surahs, but none are named yet.
7. **Hadith selections:** Year 07 needs exact Mishkat, Muwatta Malik, Muwatta Muhammad and Mirqat chapters/hadith numbers; Year 08 needs the six named Daurah collections and auditable selection map.
8. **Sunan al-Arba'ah:** the eight-year Year 08 book list explicitly includes Abu Dawud, Tirmidhi, Nasa'i and Ibn Majah, unlike the C-7 list. Keep the two programmes' lists distinct.
9. **Sharh Ma'ani al-Athar:** this is an applied comparative hadith/fiqh text for examining narrations and their reconciliation; it should not be represented as an ordinary introductory mustalah handbook. Year 07 already carries the general Usul al-Hadith foundation.
10. **Unspecified texts:** Tajweed, Persian, History, Arabic Composition, Usul al-Hadith, Munazara, Research Methodology and Tasawwuf need approved sources or must remain explicitly labelled Academy-designed.
11. **Academic recognition:** this C-8 pathway remains Academy-designed until a current institutional or board syllabus has been verified. Do not label it an official Alimiyyah or equivalence pathway without documentary verification.

## Editorial and academic standards

- Each C-8 year has its own subject index and year mapping.
- Keep exact C-8 hours, prerequisites, assessment, and completion criteria from the year-page record.
- Distinguish original book chapters from Academy-created teaching units.
- Shared A-3 texts remain canonical and should be linked.
- Keep original Arabic text, immediate Urdu translation, detailed Urdu explanation, examples, exercises, answer keys and source register separate in future lesson manuscripts.
- Verify exact editions, page/volume references, Arabic text and source attribution before full lesson publication.
- No subject or book is marked complete merely because a folder or outline exists.

## Delivery status

> **Initial status when this plan was drafted:** C-8 subject indexes and chapter/teaching-unit outlines did not yet exist. The completed delivery is recorded below. Full lesson manuscripts were not part of this phase.

## C-8 subject indexes and chapter-outline delivery — 23 December 2026

**Completed structural layer: 37/37 subject indexes, 173 new C-8-specific chapter/teaching-unit outline files and 8 year navigation pages.** Shared A-3 canonical chapter files are linked, not copied and not included in the new-outline count. Full C-8 lesson manuscripts have not been written in this phase.

| Year | Subject indexes | New C-8 outlines | Coverage summary |
|---|---:|---:|---|
| 01 | 5 | 11 | Arabic Foundations and Mizan linked; Tajweed 6 and History 5 outlines; Tasawwuf foundation mapped |
| 02 | 5 | 16 | Mizan/Nahw linked; Persian 5, Arabic Composition 5 and Meccan Seerah 6 |
| 03 | 4 | 15 | Sarf applied 3; Nahw remaining chapters linked; Maqamat 5; Tahawiyyah/Nasafiyyah 7 |
| 04 | 4 | 23 | Kafiya intro 5; Qanoon/Noor al-Idah 6; Isaghuji 6; Maqamat continuation 6 |
| 05 | 5 | 20 | Maraqi 6; Sharh al-Aqaid 6; Talkhis 3; History 5; canonical Quduri/Balagha/Shashi linked |
| 06 | 5 | 33 | Quduri/Hidayah 6; Manar/Noor al-Anwar 5; Sirajiyyah 5; Jalalayn/Khazain 12; Munazara 5 |
| 07 | 5 | 30 | Mishkat/Muwatta/Mirqat 8; Usul Hadith 6; Noor al-Irfan 6; Fawz al-Kabir 5; Research Foundation 5 |
| 08 | 4 | 25 | Daurah 8; Sharh Ma'ani al-Athar 5; Research Capstone 6; Advanced Tasawwuf 6 |
| **Total** | **37** | **173** | all eight year pages linked to their subject indexes |

### Additional C-8-specific sequencing decisions and cautions

- **Mizan al-Sarf:** C-8 maps Chapters 01–02 to Year 01 and Chapters 03–05 to Year 02; Year 03 is applied revision. The C-8 year pages show 3 + 15 = 18 lesson slots; the A-3 canonical index also reports 18 published sources but separately retains a 21-slot plan. Confirm current CMS status and resolve the three-slot planning discrepancy before asserting that every planned lesson is published.
- **Nahw-e-Mir:** C-8 maps Chapters 01–04 to Year 02 and Chapters 05–08 to Year 03 (20 + 19 lesson slots). The canonical A-3 texts remain linked.
- **Kafiya:** C-8 Year 04 only says "initial selected chapters". No subsequent C-8 year page explicitly maps the rest of Kafiya or a Mulla Jami progression. The Year 04 subject index contains provisional teaching units, but the missing continuation is a curriculum decision, not an assumed completion.
- **Aqeedah:** Year 03 maps full Tahawiyyah and the beginning of Nasafiyyah; Year 05 maps selected Sharh al-Aqaid. The exact Nasafiyyah range and the Sharh al-Aqaid selection must be cross-checked to prevent unexplained gaps or repetition.
- **Quduri/Hidayah:** early Quduri in Year 05, remaining Quduri and selected Hidayah beginning in Year 06. The exact split depends on the approved printed edition.
- **Maqamat al-Hariri:** Year 03 and Year 04 use selected teaching units. Exact maqamah numbers and titles remain pending edition approval; the two years require a no-overlap reading list.
- **Balaghah al-Wadihah/Talkhis:** current A-3 nine-chapter content is linked to C-8's full-book scope. A printed-edition contents crosswalk is still required to prove that every subtopic is covered. Talkhis al-Miftah remains a selected reading, not the full book.
- **Fawz al-Kabir:** the five outlines follow its five-part book structure. Exact internal headings and page ranges still require the selected edition.
- **Tafsir Jalalayn:** Year 06 maps all 30 Juz into ten three-Juz blocks plus method/revision, with selected Khazain readings. The 110-hour total is a workload risk; verse-level ranges and feasible lesson hours must be approved before full coverage is claimed.
- **Noor al-Irfan:** selected surahs are not named in Year 07. The six thematic units await the selected surah/ayah list.
- **Mishkat/Muwatta/Mirqat:** Year 07 is 140 hours; exact Mishkat readings, Muwatta Malik/Muhammad chapters, hadith numbers and Mirqat passages require edition-specific selection and a Hadith review.
- **Usul al-Hadith:** Year 07 has a 100-hour foundation without a named textbook; the six proposed units remain Academy-designed until a primary text is approved.
- **Daurah:** C-8 Year 08 explicitly lists six books—Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i and Ibn Majah. It is distinct from C-7's shorter book list. The 320-hour schedule must specify the actual selected chapters, narrations and sama' sessions.
- **Sharh Ma'ani al-Athar:** the Year 08 course is advanced comparative hadith/fiqh analysis of reports, differences and reconciliation. It is not merely an introductory Mustalah manual; Year 07 contains the general Usul al-Hadith foundation.
- **Research Methodology:** Year 07 foundation (90 hours) leads into the Year 08 paper/capstone (100 hours). Proposal, source register and academic-integrity records must carry forward rather than restart.
- **Tajweed, Persian, History, Arabic Composition, Usul al-Hadith, Munazara, Research Methodology and Tasawwuf:** unless an approved primary textbook is added, these courses remain clearly labelled Academy-designed.
- **Recognition:** C-8 remains an Academy-designed pathway until an institutional or board syllabus is separately verified. Do not label it an official Alimiyyah/equivalence programme without documentary evidence.

## Final checks before full lesson production

1. Verify all 37 subject README files and all 8 year pages in the live `main` tree; check every relative Markdown link target.
2. Record the selected printed editions, authors/editors, publishers, years, volumes, pages and copyright/permission basis.
3. Resolve the Kafiya continuation and the Year 03/05 Aqeedah progression.
4. Freeze Quduri/Hidayah, Maqamat, Talkhis, Noor al-Anwar, Mishkat, both Muwattas, Mirqat and Daurah selections.
5. Reconcile the Tafsir Jalalayn 30-Juz map with the 110-hour workload and approve the Noor al-Irfan surah list.
6. Approve the unprescribed course reading lists or retain their Academy-designed status explicitly.
7. Obtain qualified subject-specialist review for Fiqh, Aqeedah, Balaghah, Hadith, Tafsir, Faraid and Tasawwuf.
8. Only then write actual Urdu-first lessons, with original Arabic text and immediate Urdu translation, detailed Urdu explanation, examples, exercises, answer keys, source registers and independent review.

> **FINAL STAGE LABEL: SUBJECT INDEXES AND OUTLINES CREATED — 37 subjects, 173 new C-8 outlines, 8 year navigation pages.** Full lesson contents have not started. Edition collation, selected-text approval, specialist review, source/rights checks and unresolved sequencing decisions remain outstanding.
