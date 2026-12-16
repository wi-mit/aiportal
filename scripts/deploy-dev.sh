#!/usr/bin/env bash
# Build + deploy AP to k8s-dev (server2 port 2223).
# AP_DEPLOY_TRACK=main | development  (default: development)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TRACK="${AP_DEPLOY_TRACK:-development}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/server2_wiadmin}"
SSH_HOST="${SSH_HOST:-69.10.55.226}"
SSH_PORT="${SSH_PORT:-2223}"
SSH_USER="${SSH_USER:-wiadmin}"
CONTROL_PATH="${SSH_CONTROL_PATH:-/tmp/ap-dev-ssh-%C}"
REMOTE_ROOT="~/build/ap"

case "$TRACK" in
  main) REMOTE_BUILD_ROOT="~/build/ap-main" ;;
  development) REMOTE_BUILD_ROOT="~/build/ap-dev" ;;
  *)
    echo "Unknown AP_DEPLOY_TRACK=$TRACK" >&2
    exit 1
    ;;
esac

SSH_OPTS=(
  -i "$SSH_KEY"
  -o IdentitiesOnly=yes
  -o StrictHostKeyChecking=accept-new
  -o BatchMode=yes
  -o ConnectTimeout=10
  -o ConnectionAttempts=20
  -o ServerAliveInterval=15
  -o ServerAliveCountMax=8
  -o ControlMaster=auto
  -o "ControlPath=$CONTROL_PATH"
  -o ControlPersist=45m
  -p "$SSH_PORT"
)
SSH=(ssh "${SSH_OPTS[@]}" "$SSH_USER@$SSH_HOST")
RSYNC_RSH="ssh -i $SSH_KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o BatchMode=yes -o ConnectTimeout=10 -o ConnectionAttempts=20 -o ServerAliveInterval=15 -o ServerAliveCountMax=8 -o ControlMaster=auto -o ControlPath=$CONTROL_PATH -o ControlPersist=45m -p $SSH_PORT"

cleanup() {
  ssh "${SSH_OPTS[@]}" -O exit "$SSH_USER@$SSH_HOST" 2>/dev/null || true
}
trap cleanup EXIT

echo "==> Deploy track: $TRACK"
echo "==> Waiting for SSH to k8s-dev"
connected=0
for attempt in $(seq 1 8); do
  if "${SSH[@]}" 'echo "Connected to $(hostname)"'; then
    connected=1
    break
  fi
  echo "attempt $attempt failed, retrying"
  sleep 10
done
[[ "$connected" == 1 ]] || { echo "Could not reach k8s-dev" >&2; exit 1; }

echo "==> Sync source -> $REMOTE_BUILD_ROOT"
"${SSH[@]}" "mkdir -p $REMOTE_BUILD_ROOT"
rsync -az --delete --partial --timeout=180 -e "$RSYNC_RSH" \
  --exclude node_modules --exclude .next \
  --exclude .git --exclude .github \
  --exclude .env --exclude '.env.*' --exclude '*.local' \
  "$ROOT/" "$SSH_USER@$SSH_HOST:$REMOTE_BUILD_ROOT/"

# Runtime settings live in Kubernetes Secrets (never in git or the image). CI passes them in as
# environment variables from GitHub Actions secrets; they travel over SSH stdin, so they never
# show up in logs or process lists. If any variable of a group is missing, that Secret is left
# exactly as it is on the server.
#   ap-access: APP_ACCESS_PIN, APP_ACCESS_SECRET   (PIN gate)
#   ap-ai:     AI_BASE_URL, AI_MODEL, AI_API_KEY   (Playground AI chat; switch provider here)
sync_secret() {
  local name="$1"
  shift
  local payload="" var value
  for var in "$@"; do
    value="${!var:-}"
    if [[ -z "$value" ]]; then
      echo "==> Secret $name: $var not provided, leaving the server's copy untouched"
      return 0
    fi
    if [[ "$value" == *$'\n'* ]]; then
      echo "Secret $name: $var contains a newline, refusing to sync" >&2
      return 1
    fi
    payload+="$var=$value"$'\n'
  done
  echo "==> Sync secret $name (values not printed)"
  printf '%s' "$payload" | "${SSH[@]}" \
    "sudo k3s kubectl get ns ap >/dev/null 2>&1 || sudo k3s kubectl create ns ap; \
     sudo k3s kubectl -n ap delete secret $name --ignore-not-found >/dev/null && \
     sudo k3s kubectl -n ap create secret generic $name --from-env-file=/dev/stdin"
}
sync_secret ap-access APP_ACCESS_PIN APP_ACCESS_SECRET
sync_secret ap-ai AI_BASE_URL AI_MODEL AI_API_KEY

echo "==> Build and apply on k8s-dev"
"${SSH[@]}" "export AP_DEPLOY_TRACK='$TRACK' AP_BUILD_ROOT=$REMOTE_BUILD_ROOT; AP_BUILD_ROOT=\"\${AP_BUILD_ROOT/#\\~/\$HOME}\"; export AP_BUILD_ROOT; bash -s" <<'REMOTE'
set -euo pipefail
python3 - <<'PY'
import os
from pathlib import Path
root = Path(os.environ["AP_BUILD_ROOT"].replace("~", str(Path.home())))
for p in [
    root / "deploy/remote-deploy.sh",
    root / "deploy/jupyter-dev.yaml",
    root / "Dockerfile",
]:
    if p.is_file():
        p.write_bytes(p.read_bytes().replace(b"\r\n", b"\n").replace(b"\r", b"\n"))
PY
chmod +x "$AP_BUILD_ROOT/deploy/remote-deploy.sh"
bash "$AP_BUILD_ROOT/deploy/remote-deploy.sh"
REMOTE

echo "==> Smoke"
"${SSH[@]}" "export AP_DEPLOY_TRACK='$TRACK'; bash -s" <<'REMOTE'
set -euo pipefail
NP=31812
check() {
  local host="$1" path="$2" code
  for attempt in $(seq 1 20); do
    code=$(curl -s -o /dev/null -w '%{http_code}' -m 15 \
      -H "Host: $host" "http://127.0.0.1:${NP}${path}" || true)
    [[ "$code" == "200" || "$code" == "302" || "$code" == "307" ]] && {
      echo "$host$path -> $code"
      return 0
    }
    echo "$host$path -> $code (attempt $attempt)"
    sleep 3
  done
  echo "smoke failed: $host$path last $code" >&2
  return 1
}
if [[ "$AP_DEPLOY_TRACK" == "main" ]]; then
  check aiportal.defitech.net /en
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://aiportal.defitech.net/ || true)
  [[ "$code" == "200" || "$code" == "307" ]] || { echo "public aiportal.defitech.net failed: $code" >&2; exit 1; }
  echo "https://aiportal.defitech.net/ -> $code"
else
  check aiportal-dev.defitech.net /en
  check ap-dev.workinfinity.com /en
  check jupyter-ap.defitech.net /lab
  health=$(curl -sS -m 15 -H "Host: ap-dev.workinfinity.com" \
    "http://127.0.0.1:${NP}/api/notebooks/jupyter-demo/health")
  echo "jupyter health: $health"
  # APP_ACCESS_PIN gates /api/* (src/proxy.ts): unauthenticated probes get pin_required (401).
  # That still proves the app is up, so accept it; anything else must be "ready".
  python3 -c 'import json,sys; d=json.loads(sys.argv[1]); assert d.get("status")=="ready" or d.get("error")=="pin_required", d' "$health"
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://aiportal-dev.defitech.net/ || true)
  [[ "$code" == "200" || "$code" == "307" ]] || { echo "public aiportal-dev.defitech.net failed: $code" >&2; exit 1; }
  echo "https://aiportal-dev.defitech.net/ -> $code"
fi
REMOTE

echo
if [[ "$TRACK" == "main" ]]; then
  echo "AiPortal main: https://aiportal.defitech.net/"
else
  echo "AiPortal dev:  https://aiportal-dev.defitech.net/"
  echo "AP dev:    https://ap-dev.workinfinity.com/"
fi
echo DEPLOY_OK