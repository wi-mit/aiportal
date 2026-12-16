#!/usr/bin/env bash
set -euo pipefail
echo "== jupyter host"
curl -sI -m 15 -H "Host: jupyter-dev.workinfinity.com" http://127.0.0.1:31812/lab | head -n 15
echo "== ap jupyter health"
curl -sS -m 15 -H "Host: ap-dev.workinfinity.com" http://127.0.0.1:31812/api/notebooks/jupyter-demo/health
echo
echo SMOKE_OK
