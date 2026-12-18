#!/usr/bin/env bash
# notify-when-done.sh
# Events: Stop (Claude finished) and Notification (Claude needs input)
# Shows a desktop notification so you can switch tasks while Claude works.
#   macOS: osascript   Linux: notify-send
#   Otherwise: asks Claude Code to emit an OSC 9 terminal notification
#   (iTerm2, Windows Terminal, WezTerm, ConEmu).
# Config (env var): CLAUDE_NOTIFY_DRY_RUN=1 prints instead of notifying (tests).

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

EVENT=$(json_get .hook_event_name)
CWD=$(json_get .cwd)
PROJECT=$(basename "${CLAUDE_PROJECT_DIR:-${CWD:-.}}")
if [ "$EVENT" = "Notification" ]; then
  MSG=$(json_get .message)
  MSG=${MSG:-Claude needs your attention}
else
  MSG="Finished in $PROJECT"
fi
# Keep the text plain: no quotes, backslashes or control characters.
MSG=$(printf '%s' "$MSG" | tr -d '"\\`$' | tr -d '\000-\037' | cut -c1-200)
TITLE="Claude Code"

if [ "${CLAUDE_NOTIFY_DRY_RUN:-0}" = "1" ]; then
  echo "notify: $TITLE - $MSG" >&2
  exit 0
fi

if command -v osascript >/dev/null 2>&1; then
  osascript -e "display notification \"$MSG\" with title \"$TITLE\"" >/dev/null 2>&1 && exit 0
fi
if command -v notify-send >/dev/null 2>&1; then
  notify-send "$TITLE" "$MSG" >/dev/null 2>&1 && exit 0
fi
# Fallback: OSC 9 notification written by Claude Code itself.
printf '{"terminalSequence":"\\u001b]9;%s: %s\\u0007"}\n' "$TITLE" "$MSG"
exit 0
