#!/usr/bin/env bash
# protect-applied-migrations.sh
# Event: PreToolUse   Matcher: Edit|Write|MultiEdit|Bash
# A migration that is committed to git has (or will soon have) run somewhere.
# Editing it makes environments drift, so this hook blocks changes to
# committed migration files and asks Claude to add a new numbered migration.
# New, uncommitted migration files can still be written and edited.
#
# Config (env vars):
#   MIGRATIONS_DIR   directory name to protect (default: migrations)
#   MIGRATIONS_EXT   file extension to protect  (default: sql)

INPUT=$(cat)
DIR_NAME=${MIGRATIONS_DIR:-migrations}
EXT=${MIGRATIONS_EXT:-sql}

json_get() {
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$INPUT" | jq -r "$1 // empty"
  elif command -v node >/dev/null 2>&1; then
    printf '%s' "$INPUT" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let v=JSON.parse(s);for(const k of process.argv[1].split(".").filter(Boolean))v=v==null?undefined:v[k];if(v!=null)process.stdout.write(typeof v==="object"?JSON.stringify(v):String(v))})' "$1"
  elif command -v python3 >/dev/null 2>&1; then
    printf '%s' "$INPUT" | python3 -c 'import json,sys
v=json.load(sys.stdin)
for k in [p for p in sys.argv[1].split(".") if p]: v=v.get(k) if isinstance(v,dict) else None
if v is not None: sys.stdout.write(str(v).lower() if isinstance(v,bool) else (json.dumps(v) if isinstance(v,(dict,list)) else str(v)))' "$1"
  else
    return 1
  fi
}

block() {
  echo "Blocked by protect-applied-migrations hook: $1 is already committed, so it may have run in other environments. Do not edit it. Create a new migration with the next number (for example ${DIR_NAME}/NNN_describe_change.${EXT}) that makes the change." >&2
  exit 2
}

TOOL=$(json_get .tool_name) || { echo "protect-applied-migrations: unreadable input (install jq, node or python3)" >&2; exit 2; }
CWD=$(json_get .cwd)
ROOT=${CLAUDE_PROJECT_DIR:-${CWD:-.}}

# Is this path a committed migration file?
is_committed_migration() {
  local p; p=$(printf '%s' "$1" | tr '\\' '/')
  case "$p" in
    *"/$DIR_NAME/"*".$EXT"|"$DIR_NAME/"*".$EXT") ;;
    *) return 1 ;;
  esac
  case "$p" in /*|[A-Za-z]:/*) ;; *) p="$ROOT/$p" ;; esac
  [ -f "$p" ] || return 1
  if git -C "$ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    git -C "$ROOT" ls-files --error-unmatch -- "$p" >/dev/null 2>&1
  else
    return 0   # no git: treat every existing migration as applied
  fi
}

if [ "$TOOL" = "Bash" ]; then
  CMD=$(json_get .tool_input.command)
  # Only commands that can modify or remove files.
  printf '%s' "$CMD" | grep -qE '(^|[;&|[:space:]])(rm|mv|truncate|tee)[[:space:]]|sed[[:space:]]+[^;&|]*-i|>' || exit 0
  set -f
  for tok in $(printf '%s' "$CMD" | tr ' \t\r\n"'"'"'<>|;&()' '\n\n\n\n\n\n\n\n\n\n\n\n'); do
    is_committed_migration "$tok" && block "$tok"
  done
  exit 0
fi

FILE=$(json_get .tool_input.file_path)
[ -n "$FILE" ] && is_committed_migration "$FILE" && block "$FILE"
exit 0
