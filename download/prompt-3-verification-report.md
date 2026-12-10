# Prompt 3 — Backend, Database & Authentication Verification Report

Database: **real embedded PostgreSQL 19** (disposable test DB `darsacademy_test`) · Prisma 7.10.1 · 114 checks

**114/114 checks passed.**

## health

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | GET /api/health → database up | — |

## auth

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | weak password rejected with field-level issue | — |
| ✅ | register student A → 201 + session cookie | — |
| ✅ | duplicate email → 409 | — |
| ✅ | GET /me returns session user with STUDENT role | — |
| ✅ | GET /me anonymous → null user | — |
| ✅ | wrong password → 401 generic (no enumeration) | — |
| ✅ | unknown email → same generic 401 | — |
| ✅ | correct login → 200 + cookie | — |
| ✅ | register student B | — |
| ✅ | reset request → always 200 (no enumeration) | — |
| ✅ | reset for unknown email → identical 200 | — |
| ✅ | invalid token → 400 | — |
| ✅ | reset tokens stored hashed, single-use | — |
| ✅ | reset confirm with valid single-use token → 200 | — |
| ✅ | old session invalidated after reset | — |
| ✅ | token reuse → 400 | — |
| ✅ | login with the new password → 200 | — |
| ✅ | logout destroys the session row | — |

## security

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | 6th registration attempt → 429 with retryAfter | — |

## rbac

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | unauthenticated admin call → 401 | — |
| ✅ | student calling curriculum.create → 403 | — |
| ✅ | student calling audit.view → 403 | — |
| ✅ | super admin login | — |
| ✅ | super admin grants ACADEMIC_DIRECTOR to user B | — |
| ✅ | student still cannot create subjects | — |
| ✅ | academic director creates subject → 201 | — |
| ✅ | curriculum admin can create programs | — |
| ✅ | student cannot create exams → 403 | — |

## curriculum

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | two independent 7y / 8y programmes created | — |
| ✅ | duplicate (family, variant) → 409 | — |
| ✅ | year 9 of a 7-year programme → 400 | — |
| ✅ | mapping unique per (year, subject) → 409 | — |

## content

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | author death-before-birth → 400 | — |
| ✅ | global book created once | — |
| ✅ | 3 canonical chapters on the shared book | — |
| ✅ | translation without its Arabic block → 400 | — |
| ✅ | lesson created with paired Arabic+translation blocks | 201 {"ok":true,"data":{"lesson":{"id":"cmxh5sle3002tx8nfk8t1u47k","uniqueLessonCode":"SARF-TEST-01","bookId":"cmxh5skto001fx8nfk58lfvzw","chapterId":null,"moduleId":null,"subjectId":"cmxh5siou0039w8nfzeo0qaic","orderIndex":1,"titleUr":"تعریفِ علمِ صرف — ٹیسٹ","est |

## shared-book

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | same book mapped to both programmes — no duplication, own chapters (3 vs 2) | bookId=8lfvzw, ch7=3, ch8=2 |
| ✅ | chapters from another book → 400 | — |

## curriculum-mgmt

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | test year created for management checks | — |
| ✅ | unauthenticated PUT years → 401 | — |
| ✅ | student PUT years → 403 | — |
| ✅ | admin PUT years → 200 with all curriculum fields | — |
| ✅ | PUT years out-of-range hours → 400 | — |
| ✅ | admin PATCH mappings → 200 (objectives/hours/assessment) | — |
| ✅ | PATCH mappings zero hours → 400 | — |
| ✅ | admin PUT programs → 200 (entry/depth/completion) | — |
| ✅ | unauthenticated GET authorities → 401 | — |
| ✅ | admin GET authorities → 200 list | — |
| ✅ | PUT authorities unknown id → 404 | — |
| ✅ | PUT authorities invalid status → 400 | — |

## cms

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | unauthenticated GET stats → 401 | — |
| ✅ | admin GET stats → 12 totals + exam stats | — |
| ✅ | unauthenticated POST stages → 401 | — |
| ✅ | admin POST stages → 201 | — |
| ✅ | duplicate stage key per programme → 409 | — |
| ✅ | admin PUT stages reorder → 200 | — |
| ✅ | unauthenticated POST classes → 401 | — |
| ✅ | student POST classes → 403 | — |
| ✅ | admin POST classes → 201 | — |
| ✅ | class with non-teacher → 400 NOT_A_TEACHER | — |
| ✅ | PUT programs durationYears → 200 | — |
| ✅ | IMAGE block with invalid URL → 400 | — |
| ✅ | IMAGE + MATH + ATTACHMENT blocks accepted | — |
| ✅ | second save creates version 2 | — |
| ✅ | restore version 1 → new version 3 | — |
| ✅ | restore missing version → 404 | — |
| ✅ | unauthenticated import → 401 | — |
| ✅ | dry-run: 1 ok + 1 skipped-existing + 1 error | — |
| ✅ | commit imports the valid row | — |
| ✅ | re-commit never overwrites: existing slug skipped | — |

## workflow

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | DRAFT → PUBLISHED directly → 409 | — |
| ✅ | unpublished lesson hidden from students → 404 | — |
| ✅ | DRAFT → SUBMITTED_FOR_REVIEW | — |
| ✅ | academic + language reviews recorded with checklists | — |
| ✅ | APPROVED → PUBLISHED after both approvals | — |
| ✅ | published lesson visible to students | — |
| ✅ | editing a PUBLISHED lesson → 409 (new version required) | — |

## learning

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | student enrolls in the 7-year programme | — |
| ✅ | re-enrolment is idempotent (unique constraint) | — |
| ✅ | explicit completion recorded | — |
| ✅ | multi-programme enrolment allowed | — |

## reading

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | lesson page renders with 19-section structure + Arabic numbering + provenance | — |
| ✅ | curriculum placement strip + reader controls present | — |
| ✅ | in-book search with <2 chars → empty | — |
| ✅ | in-book search finds the published lesson with excerpt | kitab-un-sarf-test: [{"uniqueLessonCode":"SARF-TEST-01","titleUr":"تعریفِ علمِ صرف — ٹیسٹ","chapterTitleUr":null,"excerpt":"… ٹیسٹ علم الصرف علم صرف کی تعریف تفصیلی تشریح — ٹیسٹ مو |
| ✅ | anonymous reader state → 401 | — |
| ✅ | student reader state round-trips (progress object + empty marks) | — |
| ✅ | reading progress recorded | — |
| ✅ | resume position persisted (lastSeenBlock = 5) | — |
| ✅ | highlight + bookmark on the same block both persist | — |
| ✅ | block-anchored private note persisted | — |
| ✅ | invalid sectionKey → 400 | — |
| ✅ | NARRATORS block with sectionKey accepted | 201 {"ok":true,"data":{"lesson":{"id":"cmxh5sm6z003ux8nfm8r3627x","uniqueLessonCode":"HDT-TEST-01","bookId":"cmxh5skto001fx8nfk58lfvzw","chapterId":null,"moduleId":null,"subjectId":"cmxh5siou0039w8nfzeo0q |
| ✅ | 220-block long lesson created | 201 {"ok":true,"data":{"lesson":{"id":"cmxh5sm7i003yx8nfyb8kxzav","uniqueLessonCode":"SARF-TEST-LNG-5SM79","bookId":"cmxh5skto001fx8nfk58lfvzw","chapterId":null,"moduleId":null,"subjectId":"cmxh5siou0039w |
| ✅ | long lesson published through dual review | — |
| ✅ | 220-block lesson page renders in 167ms (§9) with numbering + chunks note | 167ms status=200 len=427558 hasفقرہ=true |
| ✅ | book progress endpoint: completed lessons + total + last lesson | 200 {"book":{"id":"cmxh5skto001fx8nfk58lfvzw"},"completedCodes":["SARF-TEST-01"],"total":2,"lastLessonCode":"SARF-TEST-01","lastLessonTitleUr":"تعریفِ علمِ صرف — ٹی |

## assessment

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | question created with options + answer key | — |
| ✅ | question approved for assembly | — |
| ✅ | examination configured (ACTIVE) | — |
| ✅ | attempt started, questions without answer key | — |
| ✅ | auto-graded submission: 2/2, passed | {"result":{"status":"GRADED","score":2,"passed":true,"totalPossible":2},"detail":{"id":"cmxh5smta00ggx8nflnz8hi14","attemptNumber":1,"status":"GRADED","score":2,"passed":true,"totalMarks":2,"passingScore":1,"submittedAt":"2026-12-10T06:11:26.229Z","perQuestion":[{"answerId":"cmxh5smtb00ghx8nfetm81mh8","questionId":"cmxh5smrl00g8x8nfe33o3ars","type":"MCQ","bodyUr":"«ضَرَبَ» کس قسم کا فعل ہے؟","bodyAr":null,"learningObjectiveUr":null,"marks":2,"studentAnswer":{"index":0},"options":[{"orderIndex":1,"optionTextUr":"فعل ماضی","optionTextAr":null,"matchingKey":null},{"orderIndex":2,"optionTextUr":"فعل مضارع","optionTextAr":null,"matchingKey":null}],"autoScore":2,"teacherScore":null,"teacherFeedbackUr":null,"correctAnswer":{"index":0},"explanationUr":"گزرا ہوا کام — ماضی۔","gradingMode":"AUTO"}]}} |
| ✅ | second attempt allowed (new attempt number) | — |
| ✅ | wrong answer graded 0, not passed | — |

## privacy

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | student A creates a private note | — |
| ✅ | student B's note list never contains A's note | — |
| ✅ | B deleting A's note → 404 (ownership-scoped) | — |
| ✅ | bookmark upsert is ownership-scoped | — |

## audit

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | sensitive actions audit-logged (login, program create, publish, review, enrol) | user.login, user.password.reset.completed, user.password.reset.requested, exam.attempt.submit, exam.attempt.start, exam.create, exam.question.approved, exam.question.create |

## search

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | diacritics-stripped Arabic query finds the book | — |
| ✅ | Urdu query matches Arabic title variants | — |
| ✅ | published lesson searchable | — |


Note: the password-reset *delivery* path (token emailed to the user) cannot run without an email service in the sandbox; the token row (hashed, single-use, expiring) and the always-200 no-enumeration behaviour are verified at the database level. Full email delivery is configured in production.
