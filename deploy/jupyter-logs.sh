#!/usr/bin/env bash
sudo k3s kubectl -n ap logs deploy/jupyter --tail=80 2>/dev/null | sed -E 's/token=[^[:space:]&]+/token=REDACTED/g'
echo LOGS_OK
