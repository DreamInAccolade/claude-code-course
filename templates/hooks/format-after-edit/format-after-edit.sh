#!/usr/bin/env bash
# format-after-edit.sh
# Event: PostToolUse   Matcher: Edit|Write|MultiEdit
# Formats the file Claude just changed, using the project's own formatter so
# results match CI. Only locally installed tools are used (no npx downloads).
#   JS/TS/JSON/CSS/MD/YAML/HTML -> node_modules/.bin/prettier
#   Python -> ruff format (or black)   Go -> gofmt   Rust -> rustfmt
# Never blocks: formatting problems are left for lint-after-edit and CI.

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

case "$FILE" in
  *.js|*.jsx|*.mjs|*.cjs|*.ts|*.tsx|*.mts|*.cts|*.json|*.css|*.scss|*.md|*.yml|*.yaml|*.html|*.vue|*.svelte)
    [ -x "$ROOT/node_modules/.bin/prettier" ] && "$ROOT/node_modules/.bin/prettier" --write --ignore-unknown --log-level warn "$FILE" >/dev/null 2>&1 ;;
  *.py)
    if command -v ruff >/dev/null 2>&1; then ruff format --quiet "$FILE" >/dev/null 2>&1
    elif command -v black >/dev/null 2>&1; then black --quiet "$FILE" >/dev/null 2>&1; fi ;;
  *.go)
    command -v gofmt >/dev/null 2>&1 && gofmt -w "$FILE" >/dev/null 2>&1 ;;
  *.rs)
    command -v rustfmt >/dev/null 2>&1 && rustfmt --edition 2021 "$FILE" >/dev/null 2>&1 ;;
esac
exit 0
