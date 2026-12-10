#!/usr/bin/env bash
# Sandbox-environment recovery after a recycle (wiped node_modules, dead
# postgres, pruned empty pg dirs). Idempotent — safe to run every turn.
# Usage: bash scripts/recover-env.sh
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

echo "== 1) pgenv deps =="
if [ ! -x pgenv/node_modules/@embedded-postgres/linux-x64/native/bin/pg_ctl ]; then
  (cd pgenv && npm ci --no-audit --no-fund) || { echo "pgenv install FAILED"; exit 1; }
fi

echo "== 2) postgres data-dir hygiene =="
chmod 700 pgenv/data
# git cannot track empty dirs; the recycle prunes them, postgres needs them:
mkdir -p pgenv/data/pg_notify pgenv/data/pg_stat pgenv/data/pg_stat_tmp \
  pgenv/data/pg_snapshots pgenv/data/pg_replslot pgenv/data/pg_serial \
  pgenv/data/pg_tblspc pgenv/data/pg_twophase pgenv/data/pg_commit_ts \
  pgenv/data/pg_dynshmem pgenv/data/pg_subtrans \
  pgenv/data/pg_logical/snapshots pgenv/data/pg_logical/mappings \
  pgenv/data/pg_wal/archive_status

echo "== 3) start postgres =="
if bash scripts/pg-ctl.sh sql darsacademy 'SELECT 1' >/dev/null 2>&1; then
  echo "already up"
else
  rm -f pgenv/data/postmaster.pid  # stale only — a live pidfile would kill the running server
  bash scripts/pg-ctl.sh start || { echo "pg start FAILED — see pgenv/postgres.log"; exit 1; }
  sleep 3
  bash scripts/pg-ctl.sh sql darsacademy 'SELECT 1' >/dev/null 2>&1 || { echo "pg not reachable"; exit 1; }
fi

echo "== 4) app deps =="
cd Dars-e-Nizami-Online-Academy || exit 1
if [ ! -x node_modules/.bin/next ]; then
  (bun install --frozen-lockfile || npm install --no-audit --no-fund) || { echo "app install FAILED"; exit 1; }
fi
npx prisma generate >/dev/null 2>&1 || { echo "prisma generate FAILED"; exit 1; }

echo "== 5) state =="
bash ../scripts/pg-ctl.sh sql darsacademy 'SELECT (SELECT count(*) FROM "Lesson" WHERE "publicationStatus"='"'"'PUBLISHED'"'"') AS published, (SELECT count(*) FROM "ArabicPassage") AS passages, (SELECT count(*) FROM "LessonBlock") AS blocks, (SELECT count(*) FROM "User") AS users;' | python3 -c "import json,sys; d=json.load(sys.stdin)[0]; print('published:',d['published'],'| passages:',d['passages'],'| blocks:',d['blocks'],'| users:',d['users'])"
echo "recovery OK"
