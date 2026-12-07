# Pushing Dars-e-Nizami-Online-Academy to GitHub

> **STATUS: Prompts 1–7 pushed — 2026-12-07 (commit `b4c3ba2`).**
> **PROMPT 8 READY: incremental bundle `dars-e-nizami-academy-prompt8.git.bundle`
> (commit `08fe422` on top of `b4c3ba2`, 230 files) — see "Prompt 8 update" below.**

Target repository: https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy

## Prompt 8 update (incremental, fast-forward)

The new bundle contains the full history:

| Commit | Contents |
|---|---|
| `b4c3ba2` | prompts 1–7 snapshot (212 files) — **already on GitHub** |
| `08fe422` | student dashboard + personal learning management (Prompt 8) — 230 files |

### Option 1 — Push it yourself (about one minute)

Download `dars-e-nizami-academy-prompt8.git.bundle`, then from a clone of your
GitHub repository (or after cloning it fresh):

```
git clone https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy.git
cd Dars-e-Nizami-Online-Academy
git fetch /path/to/dars-e-nizami-academy-prompt8.git.bundle main
git merge --ff-only FETCH_HEAD
git push origin main
```

`git bundle verify` passes and a test-clone of the bundle is byte-identical to
the source tree (only untracked build artifacts — `node_modules`, `.next`,
`src/generated` — are excluded, per the project's `.gitignore`).

### Option 2 — Grant the chat access, then the assistant pushes for you

- **If `AshfaqAIML` is your account:** reconnect the GitHub plugin in this chat
  using the `AshfaqAIML` account (Plugins page → GitHub → switch/reconnect).
- **If you keep the `Dar-Ishfaq-1` account connected:**
  1. Add `Dar-Ishfaq-1` as a collaborator on the repository
     (Settings → Collaborators → Add people).
  2. GitHub → Settings → Applications → Installed GitHub Apps → open the App
     used by this chat's GitHub plugin → make sure
     `Dars-e-Nizami-Online-Academy` is in the App's repository access.

Then send **"push now"** in the chat.

## Why the assistant could not push prompts 1–7 directly

- The chat's GitHub integration is connected to the GitHub account
  **Dar-Ishfaq-1**, which has **no write access** to the repository owned by
  **AshfaqAIML**. GitHub rejected the write with
  `403 Resource not accessible by integration`.
- The sandbox holds no Git credentials for a direct `git push`
  (no SSH keys, no stored token, no `gh` login).

## Prepared files

| File | Contents |
| --- | --- |
| `dars-e-nizami-academy-prompt8.git.bundle` | Full history: `b4c3ba2` (prompts 1–7) + `08fe422` (Prompt 8), 230 files, test-clone verified byte-identical. |
| `dars-e-nizami-academy-snapshot-prompt8.tar.gz` | Plain source snapshot of the Prompt 8 tree (no `.git`), 368 entries. |
| `dars-e-nizami-academy.git.bundle` | Original prompts 1–7 bundle (single commit `b4c3ba2`) — reference/fallback. |
| `dars-e-nizami-academy-snapshot-2026-12-07.tar.gz` | Original prompts 1–7 source snapshot — reference/fallback. |

## What the Prompt 8 commit adds (18 new files + updates)

- `src/app/dashboard` — personalised academic dashboard (welcome, programme +
  year, subjects, continue learning, recent lessons, overall + subject-wise
  progress, completed chapters, pending lessons, upcoming exams, goals,
  bookmarks, notes)
- `src/app/study/**` — study library hub + bookmarks, revision, history,
  completed, goals pages
- `src/app/vocabulary`, `src/app/profile` — Arabic vocabulary notebook +
  profile management
- `src/components/student/*` — EnrollmentWidget, RegisterForm, GoalPlanner,
  VocabularyNotebook, ProfileForm, StudyItemRemoval
- `src/server/queries/student.ts` — ownership-scoped personalised queries
  (never cached, privacy model)
- `src/app/api/vocabulary|goals|progress/overview|progress/student` — new APIs;
  `PATCH /api/auth/me`; extended register, enrolments, bookmarks, reader
- `prisma/migrations/20261207021038_prompt8_student_learning/` —
  `SavedVocabulary.meaningEn` + source-lesson FK
- `next.config.ts` — `allowedDevOrigins` for sandbox preview HMR
- Verification: `download/prompt-8-verification-report.md` (67/67 checks)

After cloning, the app is installed with:

```
npm install
npx prisma generate
```
