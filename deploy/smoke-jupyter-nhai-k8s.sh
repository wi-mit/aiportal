#!/usr/bin/env bash
set -euo pipefail
echo "== ingress"
sudo k3s kubectl -n ap get ingress jupyter
echo "== health"
curl -sS -m 15 -H "Host: ap-dev.workinfinity.com" http://127.0.0.1:31812/api/notebooks/jupyter-demo/health
echo
echo "== jupyter-nhai ingress"
curl -sS -o /dev/null -w "lab:%{http_code}\n" -m 15 -H "Host: jupyter-nhai.defitech.net" http://127.0.0.1:31812/lab
echo K8S_SMOKE_OK
