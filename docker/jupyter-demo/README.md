# JupyterLab local demo

| Item | Value |
|------|--------|
| **Compose service** | `jupyter` |
| **Container name** | `tn-hypercloud-jupyter-demo` |
| **URL** | http://127.0.0.1:8888/lab |
| **Port binding** | `127.0.0.1:8888` only (not public) |

## Start / stop

From repository root:

```powershell
npm run jupyter:demo:up
npm run jupyter:demo:down
```

Or from this folder:

```powershell
docker compose up -d
docker compose down
```

**Do not** use `docker compose down -v` if you want to keep saved notebooks.

## Login (token)

Authentication is **required**. The portal does not store or pass the token.

1. Open `docker/jupyter-demo/.env` on your machine (this file is gitignored).
2. Copy the value of `JUPYTER_TOKEN`.
3. Open http://127.0.0.1:8888/lab and paste the token on the login screen.

Alternative (shows token in your terminal only):

```powershell
docker compose logs jupyter
```

Look for the `http://127.0.0.1:8888/lab?token=...` line.

**Wrong container name:** logs for `hypercloud-jupyter` will fail. Use:

```powershell
docker logs tn-hypercloud-jupyter-demo
```

## Verify Python

```powershell
docker compose exec jupyter python -c "print(10 + 20)"
```

## Persistent files

Volume: `jupyter-demo-work` → `/home/jovyan/work` in the container.

Save `.ipynb` files under **work** in the Jupyter file browser.