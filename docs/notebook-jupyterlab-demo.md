# Notebook JupyterLab local demo

This guide explains how to run a **real** JupyterLab server for the Tech National Hypercloud customer portal notebook demo. The portal continues to simulate cloud notebook lifecycle; **Python execution** happens only in this local Jupyter container.

## What JupyterLab is

JupyterLab is a browser-based environment for notebooks, code, and files. The portal does not embed a Python kernel in React—it links to a running Jupyter Server.

## Requirements

- Docker Desktop (or Docker Engine) on a **trusted local machine**
- Node.js 20.9+ for the Next.js portal
- A browser on the same machine as Jupyter (for `127.0.0.1` URLs)

## Start JupyterLab (Docker)

1. Copy environment template:

   ```powershell
   Copy-Item docker\jupyter-demo\.env.example docker\jupyter-demo\.env
   ```

2. Set a random token in `docker/jupyter-demo/.env` (see comment in the file).

3. Start the container:

   ```powershell
   cd docker\jupyter-demo
   docker compose up -d
   ```

4. Read the token from `docker/jupyter-demo/.env` (not from Git).  
   Container name is **`tn-hypercloud-jupyter-demo`** (not `hypercloud-jupyter`).

5. Open `http://127.0.0.1:8888/lab` and paste the token when prompted.

### Verify execution

In a new Python 3 notebook:

```python
print("Hello from Tech National Hypercloud!")
```

Run the cell and confirm printed output. Save the notebook under `/home/jovyan/work` (persisted in the `jupyter-demo-work` volume).

### Stop / restart without losing files

```powershell
docker compose stop
docker compose start
```

Files in the named volume survive container restarts. Deleting a **mock notebook record** in the portal does **not** remove this Docker volume.

## Configure the Next.js portal

1. Copy root template:

   ```powershell
   Copy-Item .env.local.example .env.local
   ```

2. Keep defaults unless you changed ports (local Docker):

   - `JUPYTER_DEMO_PUBLIC_URL=http://127.0.0.1:8888/lab`
   - `JUPYTER_DEMO_HEALTH_URL=http://127.0.0.1:8888`
   - `JUPYTER_DEMO_NOTEBOOK_ID=nb-vision-lab`

   On k8s-dev the portal uses:

   - `JUPYTER_DEMO_PUBLIC_URL=https://jupyter-nhai.defitech.net/lab`
   - `JUPYTER_DEMO_HEALTH_URL=http://jupyter.ap.svc.cluster.local:8888`
   - `JUPYTER_DEMO_NOTEBOOK_ID=nb-vision-lab`

3. Restart `npm run dev`.

The health API (`GET /api/notebooks/jupyter-demo/health`) probes only configured `127.0.0.1` / `localhost` URLs and never returns tokens.

In development, the portal can show a masked **Access Token** on Notebook Details for the linked demo notebook only. The token is read server-side from `docker/jupyter-demo/.env` (`JUPYTER_TOKEN`) or `JUPYTER_DEMO_TOKEN` in `.env.local`. Reveal/copy call `GET /api/notebooks/jupyter-demo/access-token` (development only, scoped to the linked notebook ID).

## Which notebook is linked?

In **development**, any notebook in **Running** state can use the shared local Jupyter demo (URL + token). In **production**, only the notebook ID in `JUPYTER_DEMO_NOTEBOOK_ID` (default **`nb-vision-lab`**) is linked.

Journey:

**Notebooks → vision-lab → Notebook Details → Open JupyterLab**

## Requested config vs demo runtime

`vision-lab` may list PyTorch and GPU in **mock** configuration. The demo container is **CPU-only** Python 3 unless you build a custom image. The UI shows both requested and connected runtime separately.

## Security limitations

- For **local development only** — bind address `127.0.0.1:8888`
- Token required — do not disable Jupyter auth
- Do not commit tokens or put them in client-side env vars
- Do not expose the container on the public internet
- Arbitrary Python execution — not multi-tenant safe

## Production (later)

Per-notebook runtimes, GPU allocation, SSO, and isolation will replace this single linked demo.

## Troubleshooting

| Symptom | Check |
|--------|--------|
| Portal shows Unavailable | `docker compose ps`, firewall, `.env.local` URLs |
| 404 on health | `JUPYTER_DEMO_HEALTH_URL` should be origin only (`http://127.0.0.1:8888`) |
| URL shows but Open disabled | Jupyter container not running — start `docker/jupyter-demo` |
| Token "Not configured" | Add `JUPYTER_DEMO_TOKEN` to `.env.local` or `JUPYTER_TOKEN` in `docker/jupyter-demo/.env` |