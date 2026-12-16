#!/usr/bin/env bash
set -euo pipefail
K="sudo k3s kubectl"
APPLY="$HOME/build/ap/deploy/k8s-dev.yaml"
if [[ ! -f "$APPLY" ]]; then
  APPLY="/tmp/k8s-dev.yaml"
fi
$K apply -f "$APPLY"
$K -n ap delete ingress ap --ignore-not-found=true
if docker image inspect ap:dev >/dev/null 2>&1 && ! docker image inspect ap:main >/dev/null 2>&1; then
  docker tag ap:dev ap:main
  docker save ap:main | sudo k3s ctr images import -
  echo "seeded ap:main from ap:dev"
fi
$K -n ap rollout status deploy/ap --timeout=120s 2>/dev/null || $K -n ap rollout restart deploy/ap
$K -n ap rollout status deploy/ap-dev --timeout=120s 2>/dev/null || true
$K -n ap get ingress,pods
echo SPLIT_OK