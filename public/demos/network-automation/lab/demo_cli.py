"""Comandos de apoyo para la terminal web (ansible, docker, jenkins).

Lo que no puede correr en el navegador (Ansible, Docker) se simula sobre el
mismo laboratorio en memoria que usan RESTCONF y NETCONF.
"""
import py_compile
import runpy
import sys
import time
from pathlib import Path

import lab_state as lab


def _fresh():
    """Olvida los módulos del proyecto para que cada comando los cargue de nuevo."""
    for mod in [m for m in sys.modules if m == "app" or m.startswith("app.") or m == "tests" or m.startswith("tests.") or m.startswith("test_")]:
        sys.modules.pop(mod, None)


def run_module(name, argv):
    _fresh()
    old = sys.argv
    sys.argv = [name] + list(argv)
    code = 0
    try:
        runpy.run_module(name, run_name="__main__", alter_sys=True)
    except SystemExit as exc:
        code = exc.code if isinstance(exc.code, int) else (0 if exc.code is None else 1)
    finally:
        sys.argv = old
    return code


def run_pytest(args):
    import pytest
    _fresh()
    return pytest.main(list(args) or ["-v"])


def _brief():
    lines = ["Interface              IP-Address      OK? Method Status                Protocol"]
    for itf in lab.INTERFACES:
        addrs = itf.get("ietf-ip:ipv4", {}).get("address", [])
        ip = addrs[0]["ip"] if addrs else "unassigned"
        up = "up" if itf.get("enabled", True) else "administratively down"
        lines.append("{:<22} {:<15} YES {:<6} {:<21} {}".format(
            itf["name"], ip, "manual" if addrs else "unset", up, "up" if itf.get("enabled", True) else "down"))
    return lines


def ansible_playbook(loopback_id=103, ip="10.103.1.1", mask="255.255.255.0"):
    host = "cat8k"
    ok = changed = 0
    print("\nPLAY [Configurar loopback en IOS-XE] " + "*" * 40 + "\n")
    print("TASK [Estado antes del cambio] " + "*" * 46)
    print("ok: [{}]".format(host)); ok += 1
    print("\nTASK [Mostrar estado antes] " + "*" * 49)
    print("ok: [{}] => {{\n    \"antes.stdout_lines[0]\": [".format(host))
    print(",\n".join('        "{}"'.format(l) for l in _brief()))
    print("    ]\n}"); ok += 1
    exists = any(i["name"] == "Loopback{}".format(loopback_id) for i in lab.INTERFACES)
    lab.upsert_interface({"name": "Loopback{}".format(loopback_id), "description": "Configurado por Ansible",
                          "type": "iana-if-type:softwareLoopback", "enabled": True,
                          "ietf-ip:ipv4": {"address": [{"ip": ip, "netmask": mask}]}})
    print("\nTASK [Aplicar loopback] " + "*" * 53)
    if exists:
        print("ok: [{}]".format(host)); ok += 1
    else:
        print("changed: [{}]".format(host)); changed += 1
    print("\nTASK [Estado despues del cambio] " + "*" * 44)
    print("ok: [{}]".format(host)); ok += 1
    print("\nTASK [Mostrar estado despues] " + "*" * 47)
    run = ["interface Loopback{}".format(loopback_id), " description Configurado por Ansible",
           " ip address {} {}".format(ip, mask)]
    print("ok: [{}] => {{\n    \"despues.stdout_lines[0]\": [".format(host))
    print(",\n".join('        "{}"'.format(l) for l in ["Building configuration...", "", "Current configuration : 96 bytes", "!"] + run + ["end"]))
    print("    ]\n}"); ok += 1
    print("\nTASK [Validar que la IP quedo aplicada] " + "*" * 37)
    print("ok: [{}] => {{\n    \"changed\": false,\n    \"msg\": \"Loopback{} configurada correctamente\"\n}}".format(host, loopback_id)); ok += 1
    print("\nPLAY RECAP " + "*" * 66)
    print("{:<26} : ok={:<4} changed={:<4} unreachable=0    failed=0    skipped=0    rescued=0    ignored=0".format(host, ok, changed))
    return 0


def docker_build(tag="devops-network-automation:1.0"):
    steps = [
        "[internal] load build definition from Dockerfile",
        "[internal] load metadata for docker.io/library/python:3.8-slim",
        "[1/6] FROM docker.io/library/python:3.8-slim@sha256:1d52838af602b4b5a831beb13a0e4d073280665ea7be7f69ce2382f29c5a613f",
        "[2/6] WORKDIR /app",
        "[3/6] COPY requirements.txt .",
        "[4/6] RUN pip install --no-cache-dir --progress-bar off -r requirements.txt",
        "[5/6] COPY app/ app/",
        "[6/6] COPY data/ data/",
        "[7/7] RUN useradd --create-home --uid 1000 appuser && mkdir -p /app/reports && chown -R appuser:appuser /app",
        "exporting to image",
    ]
    print("[+] Building 41.7s (12/12) FINISHED (simulado)")
    t = 0.0
    for s in steps:
        t += 0.4 if "pip" not in s else 31.2
        print(" => {:<62} {:>5.1f}s".format(s[:62], t))
    print(" => => naming to docker.io/library/{}".format(tag))
    return 0


def py_compile_all():
    errors = 0
    for f in sorted(Path("app").glob("*.py")):
        try:
            py_compile.compile(str(f), doraise=True)
            print("  ok  " + str(f))
        except py_compile.PyCompileError as exc:
            errors += 1
            print("  ERROR " + str(exc))
    return 1 if errors else 0
