#!/usr/bin/env bash
# guard-main-branch.sh
# Event: PreToolUse   Matcher: Edit|Write|MultiEdit|NotebookEdit|Bash
# Keeps Claude off protected branches:
#   - on a protected branch: blocks file edits, git commit and git merge
#   - on any branch: blocks git push to a protected branch
# Claude is told to create a feature branch first (git switch -c feat/...).
# Config (env var): CLAUDE_PROTECTED_BRANCHES (default: "main master")

INPUT=$(cat)
PROTECTED=${CLAUDE_PROTECTED_BRANCHES:-main master}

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

block() { echo "Blocked by guard-main-branch hook: $1" >&2; exit 2; }

TOOL=$(json_get .tool_name) || block "unreadable hook input (install jq, node or python3)."
CWD=$(json_get .cwd)
DIR=${CWD:-${CLAUDE_PROJECT_DIR:-.}}
BRANCH=$(git -C "$DIR" rev-parse --abbrev-ref HEAD 2>/dev/null) || exit 0   # not a git repo

on_protected=false
for b in $PROTECTED; do [ "$BRANCH" = "$b" ] && on_protected=true; done
alt=$(printf '%s' "$PROTECTED" | tr -s ' ' '|')

if [ "$TOOL" = "Bash" ]; then
  C=$(json_get .tool_input.command | tr '\n\r' '  ')
  # Push that targets a protected branch, from anywhere (main, origin main, HEAD:main).
  if printf '%s' "$C" | grep -qE "git[[:space:]]+push[^;&|]*[[:space:]:]($alt)([[:space:]]|$)"; then
    block "pushing to a protected branch ($alt). Push a feature branch and open a pull request."
  fi
  if $on_protected; then
    if printf '%s' "$C" | grep -qE 'git[[:space:]]+(commit|merge|cherry-pick|rebase|am)([[:space:]]|$)'; then
      block "you are on '$BRANCH'. Create a feature branch first: git switch -c feat/<short-name>"
    fi
    if printf '%s' "$C" | grep -qE 'git[[:space:]]+push([[:space:]]+[^-;&|][^[:space:];&|]*)?([[:space:]]*($|[;&|]))'; then
      block "you are on '$BRANCH' and a bare git push would update it. Create a feature branch first."
    fi
  fi
  exit 0
fi

$on_protected && block "you are on '$BRANCH'. Create a feature branch before editing files: git switch -c feat/<short-name>"
exit 0
