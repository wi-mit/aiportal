#!/usr/bin/env bash
set -euo pipefail
K="sudo k3s kubectl"
echo "== previous logs"
$K -n ap logs deploy/jupyter --tail=50 2>/dev/null | sed -E 's/token=[^[:space:]&]+/token=REDACTED/g' || true
$K apply -f "$HOME/build/ap/deploy/k8s-dev.yaml"
$K apply -f "$HOME/build/ap/deploy/jupyter-dev.yaml"
$K -n ap rollout status deploy/jupyter --timeout=180s
$K -n ap get pods -o wide
echo JUPYTER_OK
