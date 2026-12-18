#!/usr/bin/env bash
# lint-after-edit.sh
# Event: PostToolUse   Matcher: Edit|Write|MultiEdit
# Lints the file Claude just changed. On lint errors, exits 2 so the errors
# are shown to Claude right away and it fixes them in the same turn
# (the edit itself already happened; PostToolUse cannot undo it).
#   JS/TS -> node_modules/.bin/eslint    Python -> ruff check
# Files the linter ignores, and projects without a linter, pass silently.

INPUT=$(cat)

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

FILE=$(json_get .tool_input.file_path) || exit 0
[ -f "$FILE" ] || exit 0
CWD=$(json_get .cwd)
ROOT=${CLAUDE_PROJECT_DIR:-${CWD:-.}}

OUT=""; CODE=0
case "$FILE" in
  *.js|*.jsx|*.mjs|*.cjs|*.ts|*.tsx|*.mts|*.cts)
    if [ -x "$ROOT/node_modules/.bin/eslint" ]; then
      OUT=$(cd "$ROOT" && ./node_modules/.bin/eslint --no-warn-ignored --format stylish "$FILE" 2>&1); CODE=$?
    fi ;;
  *.py)
    if command -v ruff >/dev/null 2>&1; then
      OUT=$(cd "$ROOT" && ruff check --quiet "$FILE" 2>&1); CODE=$?
    fi ;;
esac

if [ "$CODE" -ne 0 ]; then
  {
    echo "lint-after-edit: lint errors in $FILE. Fix them before moving on:"
    printf '%s\n' "$OUT" | head -n 40
  } >&2
  exit 2
fi
exit 0
