#!/usr/bin/env bash
set -euo pipefail
K="sudo k3s kubectl"
echo "== pods"
$K -n ap get pods,pvc,svc,ingress -o wide
echo "== jupyter describe"
$K -n ap describe pod -l app=jupyter | tail -n 60
echo "== events"
$K -n ap get events --sort-by=.lastTimestamp | tail -n 30
echo "== images"
sudo k3s ctr images ls | grep -i jupyter || true
echo "== quota"
$K -n ap describe quota | tail -n 20
echo DEBUG_OK
