#!/usr/bin/env bash
set -euo pipefail
mkdir -p "$HOME/build/ap/deploy"
tar -xzf /tmp/ap.tgz -C "$HOME/build/ap"
cp /tmp/Dockerfile /tmp/.dockerignore "$HOME/build/ap/"
cp /tmp/k8s-dev.yaml /tmp/jupyter-dev.yaml /tmp/remote-deploy.sh "$HOME/build/ap/deploy/"
python3 - <<'PY'
from pathlib import Path
for p in [
    Path.home() / "build/ap/deploy/remote-deploy.sh",
    Path.home() / "build/ap/Dockerfile",
]:
    p.write_bytes(p.read_bytes().replace(b"\r\n", b"\n").replace(b"\r", b"\n"))
PY
chmod +x "$HOME/build/ap/deploy/remote-deploy.sh"
bash "$HOME/build/ap/deploy/remote-deploy.sh"
