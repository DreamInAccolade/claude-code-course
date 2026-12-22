#!/usr/bin/env bash
# protect-env-files.sh
# Event: PreToolUse   Matcher: Read|Edit|Write|MultiEdit|NotebookEdit|Bash
# Blocks reading or changing secret files (.env, keys, credentials) through
# Claude's file tools and through shell commands that name them.
# Allowed on purpose: .env.example, .env.sample, .env.template, .env.dist
# Keep "deny" rules such as Read(./.env) in settings.json too; this hook also
# catches Bash commands like `cat .env` and `cp .env /tmp`.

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

block() {
  echo "Blocked by protect-env-files hook: '$1' holds secrets. Use .env.example for structure, or ask the user for the specific non-secret value you need." >&2
  exit 2
}

# Returns 0 when the path looks like a secret file.
is_secret() {
  local p base
  p=$(printf '%s' "$1" | tr '\\' '/')
  base=${p##*/}
  case "$base" in
    .env.example|.env.sample|.env.template|.env.dist) return 1 ;;
    .env|.env.*|*.pem|*.key|*.p12|*.pfx|*.jks|*.keystore|id_rsa|id_rsa.*|id_ed25519|id_ed25519.*|id_ecdsa|credentials|credentials.json|.npmrc|.pypirc|.netrc) return 0 ;;
  esac
  case "/$p/" in
    */secrets/*|*/.ssh/*|*/.aws/*|*/.gnupg/*) return 0 ;;
  esac
  return 1
}

TOOL=$(json_get .tool_name) || block "hook input (unreadable; install jq, node or python3)"

if [ "$TOOL" = "Bash" ]; then
  CMD=$(json_get .tool_input.command)
  # Split the command into tokens and check each one (set -f: no glob expansion).
  set -f
  for tok in $(printf '%s' "$CMD" | tr ' \t\r\n"'"'"'<>|;&=()`' '\n\n\n\n\n\n\n\n\n\n\n\n\n\n'); do
    is_secret "$tok" && block "$tok"
  done
  exit 0
fi

FILE=$(json_get .tool_input.file_path)
[ -z "$FILE" ] && FILE=$(json_get .tool_input.notebook_path)
[ -n "$FILE" ] && is_secret "$FILE" && block "$FILE"
exit 0
