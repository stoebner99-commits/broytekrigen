#!/usr/bin/env bash
# Hyperframes (HeyGen, Apache 2.0) i én låst versjon, uten bruksrapportering.
#   hf.sh skills            henter ved behov og skriver ut mappa med veiledningene
#   hf.sh <kommando> ...    kjører hyperframes i mappa du står i
# Oppdatere: les endringene mellom gammel og ny commit, og bytt PINNED.
set -euo pipefail
PINNED=fe3465b6b85e76d86300a9883fbfbc3a3c4250d7  # 2026-12-23, CLI 0.10.65
DIR="${XDG_CACHE_HOME:-$HOME/.cache}/hyperframes-${PINNED:0:12}"
if [ ! -f "$DIR/.ferdig" ]; then
  for x in git node npm; do command -v "$x" >/dev/null || { echo "$x mangler" >&2; exit 1; }; done
  mkdir -p "$DIR"
  [ -d "$DIR/.git" ] || git -C "$DIR" init -q
  # bare veiledningene og versjonslåsen, ikke hele prosjektet
  git -C "$DIR" sparse-checkout set --no-cone '/skills/' '/.claude-plugin/' '/LICENSE'
  git -C "$DIR" fetch -q --depth 1 --filter=blob:none https://github.com/heygen-com/hyperframes "$PINNED"
  git -C "$DIR" checkout -q FETCH_HEAD
  touch "$DIR/.ferdig"
fi
case "${1:-skills}" in
  skills) echo "$DIR/skills"; exit 0 ;;
  events|usage|feedback|auth|login|cloud|share|publish|telemetry|lambda|cloudrun|open|memory|skills-update|upgrade)
    echo "«$1» er sperret i dette oppsettet: den sender noe ut, bruker konto eller leser innlogging." >&2; exit 2 ;;
esac
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_SKIP_SKILLS=1
# sky-økter har en ferdig nettleser
if [ -z "${HYPERFRAMES_BROWSER_PATH:-}" ] && [ -x /opt/pw-browsers/chromium ]; then export HYPERFRAMES_BROWSER_PATH=/opt/pw-browsers/chromium; fi
exec node "$DIR/skills/hyperframes/scripts/plugin-cli.mjs" "$@"
