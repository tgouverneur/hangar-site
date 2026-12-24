#!/usr/bin/env bash
# Builds the site as GitHub Pages serves it (X-016, D-040), the same way locally and in the workflow
# .github/workflows/site.yml: npm ci, npm run build (copies checked, links and addresses checked), then
# a check that nothing in dist/ points outside the site.
#
#   outils/construire-pages.sh [--sortie <dossier>]
#
# HANGAR_SITE_URL: address of the site (https://hangar.espix.net when published, D-040; local preview address by default).
# HANGAR_PUBLICATION_DIR: output folder of a release (install.sh, install.sh.sha256, versions.json), optional.
# Nothing is published here.
set -euo pipefail
cd "$(dirname "$0")/.."
sortie=""
while (($#)); do
  case "$1" in
    --sortie) sortie="${2:?}"; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done
export ASTRO_TELEMETRY_DISABLED=1
npm ci --no-audit --no-fund
npm run sync:check
npm run build
if [[ -n "$sortie" ]]; then
  rm -rf "$sortie"; mkdir -p "$sortie"
  cp -a dist/. "$sortie/"
  echo "site built in $sortie"
fi
