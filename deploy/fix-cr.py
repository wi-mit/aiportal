from pathlib import Path
for p in [
    Path("/tmp/unpack-and-deploy.sh"),
    Path("/tmp/remote-deploy.sh"),
    Path("/tmp/Dockerfile"),
    Path("/tmp/k8s-dev.yaml"),
    Path("/tmp/jupyter-dev.yaml"),
]:
    if p.exists():
        p.write_bytes(p.read_bytes().replace(b"\r\n", b"\n").replace(b"\r", b"\n"))
        print("fixed", p)
