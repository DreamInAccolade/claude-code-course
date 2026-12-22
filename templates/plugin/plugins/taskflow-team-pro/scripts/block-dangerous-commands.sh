#!/usr/bin/env bash
# block-dangerous-commands.sh
# Event: PreToolUse   Matcher: Bash
# Denies destructive shell commands before they run and tells Claude why.
# Defense in depth: keep matching "deny" rules in settings.json as well.
# Hooks see the command text only; they are not a sandbox.

INPUT=$(cat)

# Read one field from the hook input. Uses jq, else node, else python3.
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

# Deny with a structured decision (shown to Claude as the reason).
deny() {
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Blocked by block-dangerous-commands hook: %s"}}\n' "$1"
  exit 0
}

CMD=$(json_get .tool_input.command) || deny "could not read hook input (install jq, node or python3)"
[ -z "$CMD" ] && exit 0

# Collapse newlines so multi-line commands are checked as one string.
C=$(printf '%s' "$CMD" | tr '\n\r' '  ')
has() { printf '%s' "$C" | grep -qiE -- "$1"; }

# rm -rf on root, home, wildcards, the current or parent dir, or any absolute path.
if has '(^|[;&|(`[:space:]])(sudo[[:space:]]+)?rm[[:space:]]+[^;&|]*(-[a-zA-Z]*[rR][a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*[rR]|--recursive[^;&|]*--force|--force[^;&|]*--recursive)'; then
  if has 'rm[[:space:]][^;&|]*[[:space:]](/|/\*|~|~/|~/\*|\$HOME|\$HOME/|\$HOME/\*|\*|\.|\./|\./\*|\.\.|\.\./|/[^[:space:];&|]*)([[:space:];&|]|$)'; then
    deny "recursive force delete of /, ~, ., .., * or an absolute path. Delete specific relative paths instead, or ask the user."
  fi
fi

has 'git[[:space:]]+push[^;&|]*([[:space:]](-f|--force)([[:space:]]|$)|[[:space:]]\+[^[:space:]]+)' \
  && deny "force push rewrites shared history. Use --force-with-lease on your own branch only after asking the user."
has 'git[[:space:]]+reset[[:space:]]+[^;&|]*--hard' \
  && deny "git reset --hard discards uncommitted work. Use git stash or ask the user."
has 'git[[:space:]]+clean[[:space:]]+[^;&|]*-[a-zA-Z]*f' \
  && deny "git clean -f deletes untracked files permanently. List them with git clean -n and ask the user."
has '(drop[[:space:]]+(table|database|schema)|truncate[[:space:]]+(table[[:space:]]+)?[a-z_"]+)' \
  && deny "destructive SQL (DROP/TRUNCATE). Write a migration instead and let a human run it."
has 'chmod[[:space:]]+(-R[[:space:]]+)?0?777' \
  && deny "chmod 777 makes files world-writable."
has '(^|[;&|[:space:]])(mkfs(\.[a-z0-9]+)?|fdisk|diskpart)([[:space:]]|$)|dd[[:space:]]+[^;&|]*of=/dev/' \
  && deny "disk formatting or raw device writes."
has '(curl|wget)[^|;&]*\|[[:space:]]*(sudo[[:space:]]+)?(ba|z)?sh' \
  && deny "piping a download into a shell runs unreviewed code. Download, inspect, then run."
has ':\(\)[[:space:]]*\{' \
  && deny "fork bomb pattern."
has 'docker[[:space:]]+(system|volume)[[:space:]]+prune|docker[[:space:]]+compose[[:space:]]+down[^;&|]*(-v|--volumes)' \
  && deny "this deletes Docker volumes (including local databases). Ask the user first."

exit 0
