"""Inspecciona entradas y salidas de compilación en texto plano, antes de la primera visita."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import unicodedata

from evaluar import exigir, leer_matriz

CANALES = ("prompts", "cliente", "indices", "caches")
RAIZ = Path(__file__).resolve().parents[2]


def compacto(texto):
    # Reconocer también JSON con Unicode escapado o espacios modificados.
    texto = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m[1], 16)), texto)
    letras = unicodedata.normalize("NFKD", texto.casefold())
    return "".join(c for c in letras if c.isalnum())


def marcas(matrices):
    claves = {"tests/factualidad", "docs/piloto", "docs/pruebas", "matriz.json"}
    for m in matrices:
        claves.add(m["control"])
        claves.update(m["fuentes"].values())
        for caso in m["casos"]:
            claves.add(caso["pregunta"])
            if caso.get("lugar"):
                claves.add(caso["lugar"])
            if caso.get("limite"):
                claves.add(caso["limite"])
            if caso.get("simulacion"):
                claves.add(caso["simulacion"])
            for atributo, (valor, _) in caso["hechos"].items():
                if len(valor.split()) > 1:
                    claves.add(valor)
                claves.add(atributo + valor)
    return {compacto(clave) for clave in claves}


def listar(carpeta):
    # rglob puede omitir subcarpetas que no se han podido leer.
    def fallar(error):
        raise error

    for raiz, subcarpetas, ficheros in os.walk(carpeta, onerror=fallar):
        for nombre in sorted(subcarpetas + ficheros):
            yield Path(raiz) / nombre


def inspeccionar(raiz, matrices, *, exportacion):
    exigir(raiz.is_dir() and not raiz.is_symlink(), "Raíz ausente o enlazada")
    canales = CANALES if exportacion else (*CANALES, "apps", "packages", "public")
    if exportacion:
        exigir({p.name for p in raiz.iterdir()} == set(CANALES), "Se requieren exactamente los cuatro canales")
    detectar = marcas(matrices)
    aisladas = {compacto(valor) for m in matrices for caso in m["casos"]
                for valor, _ in caso["hechos"].values()} - {""}
    archivos = {}
    hallazgos = []
    for canal in canales:
        carpeta = raiz / canal
        exigir(not carpeta.is_symlink(), f"Canal enlazado: {canal}")
        if not exportacion and not carpeta.exists():
            continue
        exigir(carpeta.is_dir(), f"Falta el canal {canal}")
        cantidad = 0
        for ruta in listar(carpeta):
            nombre = ruta.relative_to(raiz).as_posix()
            exigir(not ruta.is_symlink(), f"Enlace sin inspeccionar: {nombre}")
            if ruta.is_dir():
                continue
            exigir(ruta.is_file(), f"Archivo irregular: {nombre}")
            contenido = ruta.read_bytes()
            texto = contenido.decode("utf-8")
            exigir("\x00" not in texto, f"Exportar como texto: {nombre}")
            muestra = compacto(nombre + "\n" + texto)
            if (any(marca in muestra for marca in detectar) or
                    any(compacto(linea) in aisladas for linea in texto.splitlines())):
                hallazgos.append(nombre)
            archivos[nombre] = hashlib.sha256(contenido).hexdigest()
            cantidad += bool(texto.strip())
        if exportacion:
            exigir(cantidad, f"Canal sin exportar: {canal}")
    huella = hashlib.sha256(json.dumps(archivos, sort_keys=True).encode()).hexdigest()
    return {
        "alcance": "exportación" if exportacion else "fuentes",
        "archivos": len(archivos),
        "estado": "contaminado" if hallazgos else ("sin coincidencias" if archivos else "sin producto"),
        "coincidencias": hallazgos,
        "sha256": huella if archivos else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--exportacion", type=Path, help="Carpeta con los cuatro canales en UTF-8")
    parser.add_argument("--matriz", type=Path, help="Añadir controles inéditos a la comprobación")
    parser.add_argument("--huella", help="Comparar la exportación con una congelación previa")
    args = parser.parse_args()
    try:
        matrices = [leer_matriz()]
        if args.matriz:
            matrices.append(leer_matriz(args.matriz))
        informe = inspeccionar(args.exportacion or RAIZ, matrices, exportacion=bool(args.exportacion))
        if args.huella is not None:
            exigir(args.exportacion and informe["sha256"] == args.huella, "La exportación ha cambiado")
        print(json.dumps(informe, ensure_ascii=False))
        return int(bool(informe["coincidencias"])) if informe["archivos"] else 3
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        print(f"Inspección incompleta: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
