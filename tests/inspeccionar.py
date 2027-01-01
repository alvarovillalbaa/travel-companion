"""Comprueba los cuatro canales de la simulación local recién compilada."""
import json
from pathlib import Path
from shutil import copy2, copytree
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tests" / "factualidad"))
from aislamiento import inspeccionar, leer_matriz

with TemporaryDirectory() as carpeta:
    raiz = Path(carpeta)
    copytree(ROOT / "dist", raiz / "cliente", symlinks=True)
    for nombre in ("prompts", "indices", "caches"):
        (raiz / nombre).mkdir()
    copy2(ROOT / "packages/research/recordings.ts", raiz / "prompts")
    copy2(ROOT / "examples/archivo.json", raiz / "indices")
    subprocess.run(
        ["node", ROOT / "tests/guia/export-cache.ts", raiz / "indices/archivo.json", raiz / "caches"],
        cwd=ROOT, check=True,
    )
    informe = inspeccionar(raiz, [leer_matriz()], exportacion=True)
    print(json.dumps(informe, ensure_ascii=False))
    if informe["coincidencias"]:
        sys.exit(1)
    for archivo in (raiz / "cliente").rglob("*"):
        if archivo.is_file():
            contenido = archivo.read_text(encoding="utf-8")
            if any(valor in contenido for valor in ("Faro del Azahar", "node:sqlite", "OPENAI_API_KEY")):
                sys.exit("Datos del servidor en la aplicación")
