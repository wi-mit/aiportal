#!/usr/bin/env python3
"""Merge keys into aiportal-prod-secrets. JSON object on stdin."""
import base64
import json
import subprocess
import sys

NS, NAME = "aiportal-prod", "aiportal-prod-secrets"


def kube(*args, input=None):
    return subprocess.check_output(["sudo", "k3s", "kubectl", *args], input=input)


def main() -> None:
    literals = json.loads(sys.stdin.read())
    if not isinstance(literals, dict):
        raise SystemExit("stdin must be a JSON object")

    try:
        sec = json.loads(kube("-n", NS, "get", "secret", NAME, "-o", "json"))
    except subprocess.CalledProcessError:
        args = []
        for key, val in literals.items():
            if val is None or val == "":
                continue
            args.extend(["--from-literal", f"{key}={val}"])
        if not args:
            raise SystemExit("no values")
        kube("-n", NS, "create", "secret", "generic", NAME, *args)
        print("created:", ", ".join(sorted(literals.keys())))
        return

    data = sec.setdefault("data", {})
    for key, val in literals.items():
        if val is None or val == "":
            continue
        data[key] = base64.b64encode(str(val).encode()).decode()

    md = sec["metadata"]
    for k in ("uid", "resourceVersion", "creationTimestamp", "generation", "managedFields"):
        md.pop(k, None)
    sec.pop("status", None)
    kube("apply", "-f", "-", input=json.dumps(sec).encode())
    print("patched:", ", ".join(sorted(k for k in literals if literals[k])))


if __name__ == "__main__":
    main()