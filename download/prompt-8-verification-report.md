# Prompt 8 — Student Dashboard & Personal Learning Management Verification Report

Date: 2026-12-07 · Build: `next build` passed (tsc clean, ESLint clean) · Playwright + Chromium against the live dev server on port 3000 · Real PostgreSQL 19 (`darsacademy`)

**67 checks — 67 passed, 0 failed.**

All dashboard, enrolment, progress and personal-library data comes from PostgreSQL through the ownership-scoped query layer (`src/server/queries/student.ts`) and existing progress APIs — no hard-coded study data in frontend components. Personalised queries are deliberately **not** cached (`privacy model, DB doc §7`).

## fixture

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | ACTIVE chapter examination created for میزان الصرف باب اول | امتحان باب اول — میزان الصرف (scope CHAPTER, passing 12/20) |

## registration (§1)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | register UI: two-step form (account → programme/year/preferences) | — |
| ✅ | register: account + programme + year + preferences → dashboard | asif.p8.…@dars-e-nizami.local |
| ✅ | registration API: second student created (201) | 201 |
| ✅ | registration API: B gets the STUDENT role | — |
| ✅ | sessions: both students have distinct accounts | — |

## programme enrolment (§2)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | enrolment: five programme options offered | پانچوں آزاد پروگرام |
| ✅ | enrolment: second programme enrolled via API (201) | 201 |
| ✅ | enrolment: two active programmes | 2 enrollments |
| ✅ | enrolment: pause second programme | 200 |
| ✅ | enrolment: paused state visible (موقوف) | — |
| ✅ | enrolment: resume second programme | — |

## dashboard (§3)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | welcome section | خوش آمدید، طالب علم آصف |
| ✅ | current programme shown | پانچ سالہ درسِ نظامی |
| ✅ | current academic year shown | پہلا سال |
| ✅ | enrolled subjects section | میرے مضامین |
| ✅ | subject from curriculum (علم الصرف) listed | — |
| ✅ | continue-learning section | مطالعہ جاری رکھیے |
| ✅ | overall progress section | مجموعی پیش رفت |
| ✅ | pending lessons section | زیرِ التوا اسباق |
| ✅ | completed chapters section | مکمل ابواب |
| ✅ | upcoming examinations section + fixture exam | — |
| ✅ | exam preparation link (no broken exam route) | تیاری کیجیے |
| ✅ | study goals section | اہدافِ مطالعہ |
| ✅ | bookmarked passages section | نشانی شدہ اقتباسات |
| ✅ | personal notes section | ذاتی نوٹس |

## learning progress (§4)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | progress: reading ping recorded (open, not complete) | 200 |
| ✅ | progress: opened lesson stays IN_PROGRESS | status=IN_PROGRESS, completedExplicitly=false |
| ✅ | progress: overview shows zero completions after opening | completed=0 |
| ✅ | dashboard: opened lesson listed as pending (زیرِ التوا) | — |
| ✅ | progress: explicit completion marks COMPLETED | completedExplicitly=true |
| ✅ | assessment gate: chapter stays IN_PROGRESS until exam passed | gate=yes, lessonsCompleted=2, status=IN_PROGRESS |
| ✅ | dashboard: 2 of 2 lessons completed | مکمل: 2 از 2 |
| ✅ | dashboard: subject shows assessment-pending state | امتحان باقی |

## study planner (§7)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | goals: daily/weekly targets saved | 201 |
| ✅ | goals: streak + today stats computed | streak=1, today=2 |
| ✅ | goals page: targets + gentle note render | تھکاوٹ |

## vocabulary notebook (§6)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | vocabulary: word saved with all fields (201) | عِلْم — meanings, root, category, source lesson, note |
| ✅ | vocabulary: list includes meanings + source lesson | — |
| ✅ | vocabulary: edit own word | — |
| ✅ | vocabulary: delete own word | — |
| ✅ | vocabulary page: renders saved word with meanings/root/category/source | — |

## revision list (§5)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | reader: revision toggle adds lesson (☆→★) | ☆ ریویژن → ★ ریویژن میں |
| ✅ | reader: revision persists after reload (server-side) | — |
| ✅ | revision: API adds lesson-level revision entry | 201 |
| ✅ | revision page: both lessons listed | — |

## personal study library (§5)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | bookmarks page: saved bookmark with block + note | بلاک 2 · اہم تعریف |
| ✅ | notes page: private note rendered | — |
| ✅ | study hub: seven sections with counters | — |
| ✅ | history page: reading activity recorded | — |
| ✅ | completed page: both completed lessons listed | — |

## profile management (§1)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | profile page: account card + preferences form | — |
| ✅ | profile page: saved learning preferences visible | صبح کا مطالعہ، آہستہ آہستہ |
| ✅ | profile: preferences update persists after reload | رات کا مطالعہ موزوں ہے |
| ✅ | profile: preferences stored in database | StudentProfile.studyPreferencesUr |

## privacy & teacher authorization (§8)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | privacy: student B sees none of A's notes/vocabulary/bookmarks | notes=0 vocab=0 marks=0 |
| ✅ | privacy: B's notes page empty (no A's content) | — |
| ✅ | privacy: student cannot use teacher endpoint (403) | 403 |
| ✅ | teacher authorization: progress.view.others sees student progress (no private notes) | 200, completed=2 |

## responsive (§9)

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | mobile: dashboard 360px without horizontal overflow | overflow=0px |
| ✅ | mobile: vocabulary 360px without horizontal overflow | overflow=0px |
| ✅ | mobile: study hub 360px without horizontal overflow | overflow=0px |

## theme & persistence

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | theme: default is emerald on the dashboard | data-theme=emerald |
| ✅ | theme: switching persists on the student dashboard | data-theme=parchment |
| ✅ | persistence: progress survives a fresh session | مکمل: 2 از 2 |
| ✅ | runtime: no uncaught page errors in student flows | — |

## Screenshots

Saved under `download/prompt-8-screenshots/` — register-step1/2, dashboard-emerald/navy/parchment (1280px), dashboard-360, study-hub, bookmarks, revision, history, completed, goals, vocabulary, vocabulary-360, notes, profile, reader-revision.
