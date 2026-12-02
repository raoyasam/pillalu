#!/usr/bin/env bash
# Release the site. Usage: sh deploy/deploy.sh <server-ip-or-host>
# Needs the SSH key at ~/.ssh/mathbridge_oracle. Copies only what the site needs.
set -euo pipefail
HOST="${1:?usage: deploy.sh <host>}"
KEY="${MB_KEY:-$HOME/.ssh/mathbridge_oracle}"
cd "$(dirname "$0")/.."

node tools/check.js   # refuse to ship if data checks fail

rsync -az --delete \
  -e "ssh -i $KEY -o IdentitiesOnly=yes" \
  --include='index.html' --include='manifest.webmanifest' --include='sw.js' --include='robots.txt' --include='sitemap.xml' \
  --include='css/***' --include='js/***' --include='data/***' --include='icons/***' --include='audio/***' \
  --exclude='*' \
  ./ "ubuntu@$HOST:/var/www/mathbridge/"
echo "deployed to $HOST"
