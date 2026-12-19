#!/bin/bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
export GIT_TERMINAL_PROMPT=0
cd "$(dirname "$0")/.."
git pull --ff-only origin main
node scripts/update-internet.js
node --check internet-catalog.js
if ! git diff --quiet -- internet-catalog.js; then
  git commit -m "Refresh broadband offers" --only internet-catalog.js
fi
git push origin HEAD:main
date
