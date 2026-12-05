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
# Owner dashboard (/admin, password-protected by Caddy): page files, the totals builder and its 10-minute cron job
rsync -az -e "ssh -i $KEY -o IdentitiesOnly=yes" deploy/admin/ "ubuntu@$HOST:/tmp/pillalu-admin-src/"
ssh -i "$KEY" -o IdentitiesOnly=yes "ubuntu@$HOST" 'set -e; S=/tmp/pillalu-admin-src
  sudo install -d -m 755 /var/www/pillalu-admin /opt/pillalu
  sudo install -m 644 $S/index.html $S/admin.js $S/admin.css /var/www/pillalu-admin/
  sudo install -m 755 $S/build_stats.py /opt/pillalu/build_stats.py
  sudo install -m 644 $S/pillalu-stats.cron /etc/cron.d/pillalu-stats
  rm -rf $S; sudo /usr/bin/python3 /opt/pillalu/build_stats.py'
echo "deployed to $HOST"
