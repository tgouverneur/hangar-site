#!/usr/bin/env bash
# Screenshots of the documentation (AIDE, RG-AIDE-017), into docs/images of this repository.
#
#   outils/captures/capturer.sh [<spec>…]          (npm run captures -- [<spec>…])
#
# Takes the lock pile-1 or pile-2 ([verrou], whichever frees first, 3600 s at most), builds a throw-away stack
# "captures" (ports shifted by HANGAR_CAPTURES_DECALAGE, 1700 by default) in outils/captures/.pile/ (ignored by git),
# loads the demo data ([demo], fictitious range only), plays the Playwright specs of this folder (all, or the ones
# named), then removes the stack and its volumes and gives the lock back, whatever happened.
#
# Environment:
#   HANGAR_RACINE                    folder holding hangar-deploiement (default: the parent of this repository)
#   HANGAR_CAPTURES_DEPLOIEMENT      commit of hangar-deploiement (default 63656a9)
#   HANGAR_CAPTURES_BACKEND / _FRONTEND   commits of hangar-backend / hangar-frontend (defaults dbea8f9 / 05d96a1)
#   PW_GREP                          only the screenshots whose title matches
#
# The default commits are the last ones before the setup assistant of X-014: the demo data ([demo]) does not go
# through the assistant yet. Set the three variables to main once it does, and take the screenshots again.
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
SITE="$(cd "$ICI/../.." && pwd)"
RACINE="${HANGAR_RACINE:-$(cd "$SITE/.." && pwd)}"
export HANGAR_RACINE="$RACINE"
V="$RACINE/hangar-deploiement/outils/verrou.sh"
PILE="$ICI/.pile"
DEP="$PILE/hangar-deploiement"
IMAGES="$SITE/docs/images"
PROJET=captures
DECALAGE="${HANGAR_CAPTURES_DECALAGE:-1700}"
C_DEP="${HANGAR_CAPTURES_DEPLOIEMENT:-63656a9}"
C_BACK="${HANGAR_CAPTURES_BACKEND:-dbea8f9}"
C_FRONT="${HANGAR_CAPTURES_FRONTEND:-05d96a1}"
GIT_BASE="${HANGAR_GIT_BASE:-ssh://git@git.espix.net:2222/civadis/hangar}"
QUI="captures-$(whoami)-$$"
log() { printf '[captures] %s\n' "$*" >&2; }

[[ -x "$V" ]] || { log "verrou.sh not found ($V): set HANGAR_RACINE"; exit 2; }
specs=()
for s in "$@"; do
  [[ -f "$ICI/$s" || -f "$ICI/$s.spec.ts" ]] || { log "unknown spec: $s"; exit 2; }
  specs+=("${s%.spec.ts}.spec.ts")
done

fin=$(( $(date +%s) + 3600 )); pris=""
while [[ -z "$pris" ]] && (( $(date +%s) < fin )); do
  for r in pile-1 pile-2; do
    if "$V" prendre "$r" --attente 1 --qui "$QUI" 2>/dev/null; then pris="$r"; break; fi
  done
  [[ -n "$pris" ]] || sleep 30
done
[[ -n "$pris" ]] || { log "no stack lock (pile-1, pile-2) within 3600 s"; exit 1; }
log "lock $pris taken"

nettoyer() {
  local r=$?
  log "removing the stack $PROJET (code $r)"
  if [[ -d "$DEP" ]]; then (cd "$DEP" && docker compose -p "$PROJET" down -v --remove-orphans >/dev/null 2>&1 || true); fi
  rm -rf "$RACINE/.piles/$PROJET"
  "$V" rendre "$pris" --qui "$QUI" || true
  exit "$r"
}
trap nettoyer EXIT

mkdir -p "$PILE"
for pair in "hangar-deploiement:$C_DEP" "hangar-backend:$C_BACK" "hangar-frontend:$C_FRONT"; do
  nom="${pair%%:*}"; commit="${pair##*:}"; dir="$PILE/$nom"
  [[ -d "$dir/.git" ]] || git clone -q "$GIT_BASE/$nom.git" "$dir"
  git -C "$dir" fetch -q origin && git -C "$dir" checkout -q --detach "$commit" && git -C "$dir" submodule -q update --init --recursive
done

# .env of the test stack: own project name, every port shifted.
python3 -I - "$DEP/.env.example" "$DEP/.env" "$PROJET" "$DECALAGE" <<'EOF'
import re, sys
src, dst, projet, decalage = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
out, vus = [], set()
for l in open(src):
    m = re.match(r'^(HANGAR_PORT_[A-Z_]+)=(\d+)\s*$', l)
    if m:
        vus.add(m.group(1)); l = f"{m.group(1)}={int(m.group(2)) + decalage}\n"
    elif l.startswith('HANGAR_PROJET='):
        l = f"HANGAR_PROJET={projet}\n"
    out.append(l)
if 'HANGAR_PORT_WEBHOOKS' not in vus: out.append(f"HANGAR_PORT_WEBHOOKS={8090 + decalage}\n")
if 'HANGAR_PORT_HTTPS' not in vus: out.append(f"HANGAR_PORT_HTTPS={8443 + decalage}\n")
open(dst, 'w').write(''.join(out))
EOF
val() { grep -E "^$1=" "$DEP/.env" | tail -1 | cut -d= -f2-; }
BASE="http://127.0.0.1:$(val HANGAR_PORT_HTTP)"

# hangar-backend and hangar-frontend are found next to hangar-deploiement (HANGAR_BACKEND_DIR=../hangar-backend of .env).
log "installing the stack $PROJET on $BASE (deploiement $C_DEP, backend $C_BACK, frontend $C_FRONT)"
"$DEP/outils/installer.sh" --sans-maj --attente 900
log "loading the demo data"
"$DEP/outils/demo.sh" --base "$BASE"
alice="$(python3 -I -c 'import json,sys
d=json.load(open(sys.argv[1]))
def f(o):
    if isinstance(o,dict):
        if str(o.get("userId",o.get("id","")))=="alice" and "password" in o: return o["password"]
        for v in o.values():
            r=f(v)
            if r: return r
    if isinstance(o,list):
        for v in o:
            r=f(v)
            if r: return r
print(f(d) or "")' "$DEP/outils/demo/scenario.json")"

log "taking the screenshots into $IMAGES"
mkdir -p "$IMAGES"
docker run --rm --network host --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -e "BASE_URL=$BASE" \
  -e "HANGAR_UTILISATEUR=$(val HANGAR_DEMO_UTILISATEUR)" -e "HANGAR_MOT_DE_PASSE=$(val HANGAR_DEMO_MOT_DE_PASSE)" \
  -e "HANGAR_ALICE_MOT_DE_PASSE=$alice" -e "DOCS_IMAGES=/images" -e "PW_GREP=${PW_GREP:-}" \
  -v "$ICI:/c" -v "$IMAGES:/images" -w /c mcr.microsoft.com/playwright:v1.66.1-noble \
  sh -c 'set -e; [ -d node_modules/@playwright/test ] || npm ci --no-audit --no-fund >&2; npx playwright test ${PW_GREP:+-g "$PW_GREP"} "$@"' \
  captures "${specs[@]}"
log "done: review the images (git diff --stat docs/images) before committing"
