#!/usr/bin/env bash
# Build on this machine and ship to the Lightsail server.
#
#   QCN_SERVER=ubuntu@SERVER_IP npm run deploy
#
# Options (environment variables):
#   QCN_SSH_KEY=~/.ssh/lightsail.pem   SSH key, if not your default one
#   SKIP_MIGRATE=1                     don't run database migrations first
#
# Each deploy goes into its own folder under /srv/qcn/releases; /srv/qcn/current
# points at the live one, and the 3 newest are kept for rollback.
set -euo pipefail
: "${QCN_SERVER:?Set QCN_SERVER, for example QCN_SERVER=ubuntu@1.2.3.4}"
cd "$(dirname "$0")/.."

SSH=(ssh)
if [ -n "${QCN_SSH_KEY:-}" ]; then SSH+=(-i "$QCN_SSH_KEY"); fi

echo "==> Checks"
npm run -s typecheck
npm run -s lint

if [ -z "${SKIP_MIGRATE:-}" ]; then
  echo "==> Database migrations"
  npm run -s db:migrate
fi

echo "==> Build"
rm -rf .next/standalone
npx next build
# The build copies .env into the output. The server has its own settings in
# /etc/qcn/qcn.env, so never ship local secrets.
rm -f .next/standalone/.env .next/standalone/.env.*
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/

RELEASE=$(date -u +%Y%m%d-%H%M%S)
echo "==> Upload release $RELEASE"
# --link-dest reuses unchanged files from the live release, so only changes are sent.
rsync -az --link-dest=/srv/qcn/current/ -e "${SSH[*]}" .next/standalone/ "$QCN_SERVER:/srv/qcn/releases/$RELEASE/"

echo "==> Switch over"
"${SSH[@]}" "$QCN_SERVER" bash -s -- "$RELEASE" <<'REMOTE'
set -euo pipefail
DIR=/srv/qcn/releases/$1
mkdir -p "$DIR/.next/cache"
sudo chown -R qcn:qcn "$DIR/.next/cache"
ln -sfn "$DIR" /srv/qcn/current
sudo systemctl restart qcn
for _ in $(seq 1 20); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/; then
    echo "Live: $1"
    ls -1dt /srv/qcn/releases/*/ | tail -n +4 | xargs -r sudo rm -rf
    exit 0
  fi
  sleep 1
done
echo "The app did not start. Logs: sudo journalctl -u qcn -n 50" >&2
exit 1
REMOTE
