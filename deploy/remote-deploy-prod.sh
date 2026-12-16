#!/usr/bin/env bash
# Run on k8s-prod. Expects ~/build/aiportal + Dockerfile + deploy/k8s-prod.yaml
set -euo pipefail
ROOT="${AIPORTAL_BUILD_ROOT:-$HOME/build/aiportal}"
ROOT="${ROOT/#\~/$HOME}"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker wiadmin || true
fi
sudo systemctl enable --now docker
sudo chmod 666 /var/run/docker.sock || true

echo "==> Build aiportal:prod"
docker build -t aiportal:prod .
docker save aiportal:prod | sudo k3s ctr images import -

K="sudo k3s kubectl"
NS="aiportal-prod"
SECRET="aiportal-prod-secrets"

echo "==> Apply manifests"
$K apply -f "$ROOT/deploy/k8s-prod.yaml"

echo "==> Ensure secret (optional sync via AIPORTAL_SECRET_* env)"
python3 - <<'PY'
import base64, json, os, secrets, subprocess

def kube(*args, input=None):
    return subprocess.check_output(["sudo", "k3s", "kubectl", *args], input=input)

ns, name = "aiportal-prod", "aiportal-prod-secrets"
SYNC = {
    "APP_ACCESS_PIN": "AIPORTAL_SECRET_APP_ACCESS_PIN",
    "APP_ACCESS_SECRET": "AIPORTAL_SECRET_APP_ACCESS_SECRET",
    "AI_BASE_URL": "AIPORTAL_SECRET_AI_BASE_URL",
    "AI_MODEL": "AIPORTAL_SECRET_AI_MODEL",
    "AI_API_KEY": "AIPORTAL_SECRET_AI_API_KEY",
    "RAFAY_BASE_URL": "AIPORTAL_SECRET_RAFAY_BASE_URL",
    "RAFAY_PROJECT_ID": "AIPORTAL_SECRET_RAFAY_PROJECT_ID",
    "RAFAY_API_KEY": "AIPORTAL_SECRET_RAFAY_API_KEY",
}

def patch_updates(sec, updates_b64):
    if not updates_b64:
        return False
    sec.setdefault("data", {}).update(updates_b64)
    md = sec["metadata"]
    for k in ("uid", "resourceVersion", "creationTimestamp", "generation", "managedFields"):
        md.pop(k, None)
    sec.pop("status", None)
    kube("apply", "-f", "-", input=json.dumps(sec).encode())
    return True

try:
    kube("-n", ns, "get", "secret", name)
    sec = json.loads(kube("-n", ns, "get", "secret", name, "-o", "json"))
    updates = {}
    for secret_key, env_name in SYNC.items():
        val = os.environ.get(env_name, "").strip()
        if val:
            updates[secret_key] = base64.b64encode(val.encode()).decode()
    if patch_updates(sec, updates):
        print("secret patched:", ", ".join(sorted(updates.keys())))
    else:
        print("secret exists; no AIPORTAL_SECRET_* overrides in this run")
except subprocess.CalledProcessError:
    literals = {}
    for secret_key, env_name in SYNC.items():
        val = os.environ.get(env_name, "").strip()
        if val:
            literals[secret_key] = val
    if not literals.get("APP_ACCESS_SECRET"):
        literals["APP_ACCESS_SECRET"] = secrets.token_urlsafe(32)
    if not literals:
        raise SystemExit(
            "Create secret missing: set GitHub secrets "
            "(APP_ACCESS_PIN, APP_ACCESS_SECRET, AI_*, RAFAY_*) or export AIPORTAL_SECRET_*"
        )
    args = [f"--from-literal={k}={v}" for k, v in literals.items()]
    kube("-n", ns, "create", "secret", "generic", name, *args)
    print("secret created (keys:", ", ".join(sorted(literals.keys())), ")")
PY

$K -n "$NS" rollout restart deploy/aiportal || true
$K -n "$NS" rollout status deploy/aiportal --timeout=300s
$K -n "$NS" get pods,svc,ingress
echo REMOTE_PROD_DEPLOY_OK