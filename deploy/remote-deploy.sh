#!/usr/bin/env bash
# Run on k8s-dev. Expects ~/build/ap + deploy manifests.
# AP_DEPLOY_TRACK=main | development  (default: development)
set -euo pipefail
ROOT="${AP_BUILD_ROOT:-$HOME/build/ap}"
ROOT="${ROOT/#\~/$HOME}"
TRACK="${AP_DEPLOY_TRACK:-development}"
cd "$ROOT"

case "$TRACK" in
  main)
    IMAGE_TAG="ap:main"
    DEPLOY_NAME="ap"
    ;;
  development)
    IMAGE_TAG="ap:dev"
    DEPLOY_NAME="ap-dev"
    ;;
  *)
    echo "Unknown AP_DEPLOY_TRACK=$TRACK (use main or development)" >&2
    exit 1
    ;;
esac

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker wiadmin || true
fi
sudo systemctl enable --now docker
sudo chmod 666 /var/run/docker.sock || true

echo "==> Build $IMAGE_TAG (track=$TRACK)"
docker build -t "$IMAGE_TAG" .
docker save "$IMAGE_TAG" | sudo k3s ctr images import -

K="sudo k3s kubectl"

if [[ "$TRACK" == "development" ]]; then
  echo "==> JupyterLab demo image"
  JUPYTER_IMAGE="quay.io/jupyter/base-notebook:python-3.12.8"
  if ! sudo k3s ctr images ls | grep -q "quay.io/jupyter/base-notebook:python-3.12.8"; then
    docker pull "$JUPYTER_IMAGE"
    docker save "$JUPYTER_IMAGE" | sudo k3s ctr images import -
  fi
fi

echo "==> Apply manifests"
$K apply -f "$ROOT/deploy/k8s-dev.yaml"
# Drop legacy single ingress that routed every host to one pod.
$K -n ap delete ingress ap --ignore-not-found=true

if [[ "$TRACK" == "development" ]]; then
  echo "==> JupyterLab demo secret (token never printed)"
  python3 - <<'PY'
import secrets, subprocess
def kube(*args):
    return subprocess.check_output(["sudo", "k3s", "kubectl", *args])
try:
    kube("-n", "ap", "get", "secret", "jupyter-demo")
    print("jupyter-demo secret exists; keep")
except subprocess.CalledProcessError:
    token = secrets.token_urlsafe(24)
    kube("-n", "ap", "create", "secret", "generic", "jupyter-demo",
         "--from-literal=JUPYTER_TOKEN=%s" % token)
    print("jupyter-demo secret created")
PY
  $K apply -f "$ROOT/deploy/jupyter-dev.yaml"
  $K -n ap rollout restart deploy/jupyter || true
  $K -n ap rollout status deploy/jupyter --timeout=300s
fi

echo "==> Rollout $DEPLOY_NAME"
$K -n ap rollout restart "deploy/$DEPLOY_NAME"
$K -n ap rollout status "deploy/$DEPLOY_NAME" --timeout=180s
$K -n ap get pods,svc,ingress
echo REMOTE_DEPLOY_OK