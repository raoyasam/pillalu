#!/usr/bin/env bash
# One-time server setup for Ubuntu 22.04 on Oracle Cloud. Run as the ubuntu user:
#   scp deploy/setup-server.sh deploy/Caddyfile ubuntu@HOST:~ && ssh ubuntu@HOST 'bash setup-server.sh'
# Safe to re-run. Installs only open-source packages. Contains no secrets.
set -euo pipefail

sudo apt-get update -y
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl gpg ufw fail2ban unattended-upgrades rsync

# Caddy (official apt repo)
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y caddy
fi

# Web root owned by the deploy user
sudo mkdir -p /var/www/mathbridge
sudo chown -R "$USER":"$USER" /var/www/mathbridge

# Oracle's Ubuntu images ship iptables rules that block 80/443. Allow them, keep SSH.
sudo iptables -C INPUT -p tcp --dport 80  -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport 80  -j ACCEPT
sudo iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT
sudo iptables -C INPUT -p udp --dport 443 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p udp --dport 443 -j ACCEPT
sudo apt-get install -y iptables-persistent >/dev/null 2>&1 || true
sudo netfilter-persistent save >/dev/null 2>&1 || true

# SSH: keys only
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl reload ssh || true

sudo systemctl enable --now fail2ban
sudo dpkg-reconfigure -f noninteractive unattended-upgrades || true

# Caddy config
if [ -f "$HOME/Caddyfile" ]; then
  sudo cp "$HOME/Caddyfile" /etc/caddy/Caddyfile
  sudo caddy validate --config /etc/caddy/Caddyfile
  sudo systemctl enable caddy
  sudo systemctl restart caddy
fi

echo "setup done"
