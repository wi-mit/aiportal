#!/usr/bin/env bash
# Build + deploy aiportal to k8s-prod (server2 port 2224).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/server2_wiadmin}"
SSH_HOST="${SSH_HOST:-69.10.55.226}"
SSH_PORT="${SSH_PORT:-2224}"
SSH_USER="${SSH_USER:-wiadmin}"
CONTROL_PATH="${SSH_CONTROL_PATH:-/tmp/aiportal-prod-ssh-%C}"
REMOTE_ROOT="~/build/aiportal"

SSH_OPTS=(
  -i "$SSH_KEY"
  -o IdentitiesOnly=yes
  -o StrictHostKeyChecking=accept-new
  -o BatchMode=yes
  -o ConnectTimeout=15
  -o ConnectionAttempts=20
  -o ServerAliveInterval=15
  -o ServerAliveCountMax=8
  -o ControlMaster=auto
  -o "ControlPath=$CONTROL_PATH"
  -o ControlPersist=45m
  -p "$SSH_PORT"
)
SSH=(ssh "${SSH_OPTS[@]}" "$SSH_USER@$SSH_HOST")
RSYNC_RSH="ssh -i $SSH_KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o BatchMode=yes -o ConnectTimeout=15 -o ConnectionAttempts=20 -o ServerAliveInterval=15 -o ServerAliveCountMax=8 -o ControlMaster=auto -o ControlPath=$CONTROL_PATH -o ControlPersist=45m -p $SSH_PORT"

cleanup() {
  ssh "${SSH_OPTS[@]}" -O exit "$SSH_USER@$SSH_HOST" 2>/dev/null || true
}
trap cleanup EXIT

echo "==> Waiting for SSH to k8s-prod"
for attempt in $(seq 1 8); do
  if "${SSH[@]}" 'echo "Connected to $(hostname)"'; then
    break
  fi
  [[ "$attempt" == 8 ]] && { echo "Could not reach k8s-prod" >&2; exit 1; }
  sleep 10
done

echo "==> Sync source"
"${SSH[@]}" "mkdir -p $REMOTE_ROOT"
rsync -az --delete --partial --timeout=180 -e "$RSYNC_RSH" \
  --exclude node_modules --exclude .next \
  --exclude .git --exclude .github \
  --exclude .env --exclude '.env.*' --exclude '*.local' \
  --exclude docker/jupyter-demo \
  "$ROOT/" "$SSH_USER@$SSH_HOST:$REMOTE_ROOT/"

map_secret() {
  local src="$1" dst="$2"
  if [[ -n "${!src:-}" ]]; then
    export "$dst=${!src}"
  fi
}
map_secret APP_ACCESS_PIN AIPORTAL_SECRET_APP_ACCESS_PIN
map_secret APP_ACCESS_SECRET AIPORTAL_SECRET_APP_ACCESS_SECRET
map_secret AI_BASE_URL AIPORTAL_SECRET_AI_BASE_URL
map_secret AI_MODEL AIPORTAL_SECRET_AI_MODEL
map_secret AI_API_KEY AIPORTAL_SECRET_AI_API_KEY
map_secret RAFAY_BASE_URL AIPORTAL_SECRET_RAFAY_BASE_URL
map_secret RAFAY_PROJECT_ID AIPORTAL_SECRET_RAFAY_PROJECT_ID
map_secret RAFAY_API_KEY AIPORTAL_SECRET_RAFAY_API_KEY

echo "==> Build and apply on k8s-prod"
"${SSH[@]}" 'bash -s' <<REMOTE
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
root = Path.home() / "build/aiportal"
for p in [root / "deploy/remote-deploy-prod.sh", root / "Dockerfile"]:
    if p.is_file():
        p.write_bytes(p.read_bytes().replace(b"\r\n", b"\n").replace(b"\r", b"\n"))
PY
chmod +x "\$HOME/build/aiportal/deploy/remote-deploy-prod.sh"
export AIPORTAL_SECRET_APP_ACCESS_PIN='${AIPORTAL_SECRET_APP_ACCESS_PIN:-}'
export AIPORTAL_SECRET_APP_ACCESS_SECRET='${AIPORTAL_SECRET_APP_ACCESS_SECRET:-}'
export AIPORTAL_SECRET_AI_BASE_URL='${AIPORTAL_SECRET_AI_BASE_URL:-}'
export AIPORTAL_SECRET_AI_MODEL='${AIPORTAL_SECRET_AI_MODEL:-}'
export AIPORTAL_SECRET_AI_API_KEY='${AIPORTAL_SECRET_AI_API_KEY:-}'
export AIPORTAL_SECRET_RAFAY_BASE_URL='${AIPORTAL_SECRET_RAFAY_BASE_URL:-}'
export AIPORTAL_SECRET_RAFAY_PROJECT_ID='${AIPORTAL_SECRET_RAFAY_PROJECT_ID:-}'
export AIPORTAL_SECRET_RAFAY_API_KEY='${AIPORTAL_SECRET_RAFAY_API_KEY:-}'
bash "\$HOME/build/aiportal/deploy/remote-deploy-prod.sh"
REMOTE

NP=32096
HOST=aiportal.defitech.net
echo "==> Smoke (ingress NodePort $NP)"
"${SSH[@]}" "bash -s" <<REMOTE
set -euo pipefail
NP=$NP
HOST=$HOST
smoke_once() {
  local path="\$1"
  curl -s -o /dev/null -w '%{http_code}' -m 25 \
    -H "Host: \$HOST" "http://127.0.0.1:\${NP}\${path}" || echo "000"
}
for path in / /en; do
  code="000"
  for attempt in \$(seq 1 15); do
    code="\$(smoke_once "\$path")"
    [[ "\$code" == "200" || "\$code" == "302" || "\$code" == "307" ]] && break
    echo "waiting \$HOST\$path (attempt \$attempt/15) -> \$code"
    sleep 4
  done
  [[ "\$code" == "200" || "\$code" == "302" || "\$code" == "307" ]] || {
    echo "smoke failed \$path -> \$code" >&2
    exit 1
  }
  echo "\$HOST\$path -> \$code"
done
REMOTE

echo "AI Portal: https://aiportal.defitech.net/"
echo DEPLOY_PROD_OK