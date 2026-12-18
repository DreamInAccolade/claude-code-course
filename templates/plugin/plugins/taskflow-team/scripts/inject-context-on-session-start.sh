#!/usr/bin/env bash
# inject-context-on-session-start.sh
# Event: SessionStart   Matcher: startup|resume|clear|compact
# Plain stdout from a SessionStart hook is added to Claude's context, so this
# gives Claude a fresh snapshot of the repo at the start of every session and
# again after /clear or compaction (when earlier details may be lost):
#   - current branch, uncommitted files, last commits
#   - the team's .claude/session-context.md, if present (e.g. "staging is
#     frozen until Friday", "use the v2 client for payments")
# Keep the output short: it is paid for in context on every session.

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

CWD=$(json_get .cwd)
SOURCE=$(json_get .source)
cd "${CLAUDE_PROJECT_DIR:-${CWD:-.}}" || exit 0

echo "## Session context (inject-context-on-session-start hook, source: ${SOURCE:-unknown})"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  CHANGED=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  echo "- Branch: $BRANCH ($CHANGED uncommitted file(s))"
  echo "- Last commits:"
  git log -5 --pretty='  - %h %s (%cr)' 2>/dev/null
  if [ "$CHANGED" -gt 0 ]; then
    echo "- Uncommitted:"
    git status --porcelain 2>/dev/null | head -n 15 | sed 's/^/  /'
  fi
fi
if [ -f .claude/session-context.md ]; then
  echo
  head -n 40 .claude/session-context.md
fi
exit 0
