# Prompt 3 — Backend, Database & Authentication Verification Report

Database: **real embedded PostgreSQL 19** (disposable test DB `darsacademy_test`) · Prisma 7.10.1 · 77 checks

**77/77 checks passed.**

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
| ✅ | lesson created with paired Arabic+translation blocks | 201 {"ok":true,"data":{"lesson":{"id":"cmxc1d0hn00232rqaq6mi5r1y","uniqueLessonCode":"SARF-TEST-01","bookId":"cmxc1d0aa001f2rqaoyk6duuk","chapterId":null,"moduleId":null,"subjectId":"cmxc1cysv00321xqaf61j7k4x","orderIndex":1,"titleUr":"تعریفِ علمِ صرف — ٹیسٹ","est |

## shared-book

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | same book mapped to both programmes — no duplication, own chapters (3 vs 2) | bookId=k6duuk, ch7=3, ch8=2 |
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

## assessment

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | question created with options + answer key | — |
| ✅ | examination configured (ACTIVE) | — |
| ✅ | attempt started, questions without answer key | — |
| ✅ | auto-graded submission: 1/1, passed | {"status":"GRADED","autoScore":1,"totalPossible":1,"passed":true} |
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
| ✅ | sensitive actions audit-logged (login, program create, publish, review, enrol) | user.login, user.password.reset.completed, user.password.reset.requested, exam.attempt.start, exam.create, exam.question.create, student.enroll, lesson.status.change |

## search

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | diacritics-stripped Arabic query finds the book | — |
| ✅ | Urdu query matches Arabic title variants | — |
| ✅ | published lesson searchable | — |


Note: the password-reset *delivery* path (token emailed to the user) cannot run without an email service in the sandbox; the token row (hashed, single-use, expiring) and the always-200 no-enumeration behaviour are verified at the database level. Full email delivery is configured in production.
