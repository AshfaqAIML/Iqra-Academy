#!/usr/bin/env bash
# ============================================================================
# pg-ctl.sh — manage the sandbox-embedded REAL PostgreSQL server
# Binaries: @embedded-postgres/linux-x64 (PostgreSQL 19) under pgenv/node_modules
# Data dir persists across sandbox sessions; the process must be (re)started
# with `start` in any session that needs the database.
# Usage: pg-ctl.sh init | start | stop | status | createdb [name] | psql-sql "SQL"
# ============================================================================
set -euo pipefail

BASE=/home/z/my-project/pgenv
BIN=$BASE/node_modules/@embedded-postgres/linux-x64/native/bin
DATA=$BASE/data
SOCK=$BASE/sock
LOG=$BASE/postgres.log
PORT=5433
DB=darsacademy

run_sql() { # run_sql <dbname> <sql>  — via node + pg client (pgenv/node_modules)
  cd "$BASE" && node -e '
    const { Client } = require("pg");
    const [db, sql] = process.argv.slice(1);
    (async () => {
      const c = new Client({ host: "127.0.0.1", port: Number(process.env.PGPORT), user: "z", database: db });
      await c.connect();
      const r = await c.query(sql);
      if (r.rows.length) console.log(JSON.stringify(r.rows, null, 1));
      else console.log("OK");
      await c.end();
    })().catch((e) => { console.error(e.message); process.exit(1); });
  ' "$1" "$2"
}

case "${1:-help}" in
  init)
    [ -d "$DATA" ] && { echo "already initialised: $DATA"; exit 0; }
    mkdir -p "$SOCK"
    "$BIN/initdb" -D "$DATA" -E UTF8 --locale=C -A trust -U z
    echo "Initialised data dir: $DATA"
    ;;
  repair)
    # Sandbox recycles wipe empty directories (including PostgreSQL's runtime
    # subdirs) and reset data-dir permissions. Recreate them — the database
    # files themselves survive.
    chmod 700 "$DATA" 2>/dev/null || true
    for d in pg_notify pg_stat pg_stat_tmp pg_snapshots pg_serial pg_twophase \
             pg_replslot pg_tblspc pg_commit_ts \
             pg_logical/snapshots pg_logical/mappings; do
      mkdir -p "$DATA/$d" && chmod 700 "$DATA/$d"
    done
    echo "Recreated runtime subdirectories in: $DATA"
    ;;
  start)
    mkdir -p "$SOCK"
    if "$BIN/pg_ctl" -D "$DATA" status >/dev/null 2>&1; then
      echo "PostgreSQL already running (port $PORT)"
    else
      "$BIN/pg_ctl" -D "$DATA" -l "$LOG" -w -o "-p $PORT -k $SOCK -h 127.0.0.1" start
    fi
    "$BIN/pg_ctl" -D "$DATA" status
    ;;
  stop)
    "$BIN/pg_ctl" -D "$DATA" -m fast stop && echo "PostgreSQL stopped"
    ;;
  status)
    "$BIN/pg_ctl" -D "$DATA" status
    ;;
  createdb)
    NAME="${2:-$DB}"
    export PGPORT=$PORT
    run_sql postgres "CREATE DATABASE \"$NAME\"" 2>/dev/null \
      && echo "created database: $NAME" \
      || echo "database already exists: $NAME"
    ;;
  sql) # pg-ctl.sh sql <dbname> "SELECT ..."
    export PGPORT=$PORT
    run_sql "${2:?db}" "${3:?sql}"
    ;;
  *)
    echo "usage: $0 init | start | stop | status | createdb [name] | sql <db> \"SQL\""
    ;;
esac
