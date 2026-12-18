#!/usr/bin/env bash
# stop-until-tests-pass.sh
# Event: Stop
# When Claude tries to finish a turn that changed files, run the test suite.
# If it fails, block the stop and hand Claude the failing output.
#
# Loop safety:
#   1. stop_hook_active=true means Claude is already continuing because of a
#      Stop hook. We let it stop then, so one failing suite can never loop.
#   2. Turns that changed nothing (questions, reviews) skip the tests.
#   3. Claude Code also caps consecutive Stop blocks (8 by default).
#
# Config (env vars):
#   CLAUDE_STOP_TEST_CMD   test command (default: npm test --silent)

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

# Escape a string for use inside a JSON string literal.
json_escape() {
  printf '%s' "$1" | tr -d '\000-\010\013\014\016-\037\r' \
    | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/\t/\\t/g' \
    | awk '{ printf "%s%s", (NR > 1 ? "\\n" : ""), $0 }'
}

ACTIVE=$(json_get .stop_hook_active) || exit 0   # unreadable input: never trap Claude
[ "$ACTIVE" = "true" ] && exit 0

CWD=$(json_get .cwd)
cd "${CLAUDE_PROJECT_DIR:-${CWD:-.}}" || exit 0

# Nothing changed in this repo: nothing to test.
if git rev-parse --is-inside-work-tree >/dev/null 2>&1 && [ -z "$(git status --porcelain)" ]; then
  exit 0
fi

TEST_CMD=${CLAUDE_STOP_TEST_CMD:-npm test --silent}
OUT=$(eval "$TEST_CMD" 2>&1)
CODE=$?
[ "$CODE" -eq 0 ] && exit 0

TAIL=$(printf '%s' "$OUT" | tail -n 40)
REASON="Tests fail (\`$TEST_CMD\` exited $CODE). Fix the failures, or explain to the user why they cannot be fixed now, before finishing. Last output:
$TAIL"
printf '{"decision":"block","reason":"%s"}\n' "$(json_escape "$REASON")"
exit 0
