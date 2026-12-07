#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 (x86_64) Lightsail instance.
#
#   scp -r deploy ubuntu@SERVER_IP:~
#   ssh ubuntu@SERVER_IP 'sudo DOMAIN=example.com.np bash ~/deploy/setup-server.sh'
#
# Safe to run again: it only changes what is missing or out of date.
set -euo pipefail
: "${DOMAIN:?Set DOMAIN, for example DOMAIN=qubecinema.com.np}"
DEPLOY_USER=${DEPLOY_USER:-ubuntu}
HERE=$(cd "$(dirname "$0")" && pwd)

echo "==> Swap (a safety net for the 1 GB plan)"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 1G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Packages"
apt-get update
apt-get install -y ca-certificates curl gnupg rsync unattended-upgrades debian-keyring debian-archive-keyring apt-transport-https

echo "==> Node.js 22"
if ! node -v 2>/dev/null | grep -q '^v22'; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

echo "==> Caddy (HTTPS with automatic certificates)"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' -o /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install -y caddy
fi

echo "==> App user and folders"
id qcn >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin qcn
mkdir -p /srv/qcn/releases /etc/qcn
chown -R "$DEPLOY_USER:$DEPLOY_USER" /srv/qcn

if [ ! -f /etc/qcn/qcn.env ]; then
  install -m 640 -o root -g qcn "$HERE/qcn.env.example" /etc/qcn/qcn.env
  echo "    Created /etc/qcn/qcn.env: fill it in with: sudo nano /etc/qcn/qcn.env"
fi

echo "==> Service, web server and daily job"
install -m 644 "$HERE/qcn.service" /etc/systemd/system/qcn.service
sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/Caddyfile" > /etc/caddy/Caddyfile
install -m 755 "$HERE/qcn-daily.sh" /usr/local/bin/qcn-daily
install -m 644 "$HERE/qcn.cron" /etc/cron.d/qcn
timedatectl set-timezone UTC

systemctl daemon-reload
systemctl enable qcn >/dev/null
systemctl reload caddy || systemctl restart caddy

echo
echo "Done. Next:"
echo "  1. Fill in /etc/qcn/qcn.env (sudo nano /etc/qcn/qcn.env)"
echo "  2. From your laptop: QCN_SERVER=$DEPLOY_USER@<server-ip> npm run deploy"
echo "  3. Make sure ports 80 and 443 are open in the Lightsail console (Networking tab)"
