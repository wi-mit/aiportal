# AI Portal — production deploy

**URL:** https://aiportal.defitech.net/  
**Cluster:** k8s-prod (SSH `69.10.55.226:2224`)  
**Namespace:** `aiportal-prod`  
**Image:** `aiportal:prod`

## GitHub Actions

Workflow: `.github/workflows/deploy-prod-server2.yml` (push to `main`).

| Secret | Purpose |
|--------|---------|
| `K8S_PROD_SSH_KEY` | wiadmin SSH key for port 2224 |
| `APP_ACCESS_PIN` | Portal PIN gate |
| `APP_ACCESS_SECRET` | Cookie signing (≥32 chars) |
| `AI_BASE_URL` | LLM API base (e.g. `https://llm-dev.workinfinity.com/v1`) |
| `AI_MODEL` | Model name |
| `AI_API_KEY` | LLM API key |
| `RAFAY_BASE_URL` | Rafay controller URL (optional) |
| `RAFAY_PROJECT_ID` | Rafay project (optional) |
| `RAFAY_API_KEY` | Rafay API key (optional) |

## Host nginx (once per server)

DNS **A** `aiportal.defitech.net` → `69.10.55.226`, then from Git Bash:

```bash
bash wi-server-infra/scripts/attach-aiportal-prod.sh
```

## Manual deploy

```bash
export SSH_KEY=~/.ssh/server2_wiadmin
# optional: export APP_ACCESS_PIN APP_ACCESS_SECRET AI_BASE_URL ...
bash scripts/deploy-prod.sh
```