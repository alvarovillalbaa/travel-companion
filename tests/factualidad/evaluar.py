"""Evalúa anotaciones de una respuesta sin red, proveedor ni aplicación."""
import argparse
from collections import Counter
from datetime import date
import json
from pathlib import Path
import sys
import unicodedata
from urllib.parse import urlsplit

MATRIZ = Path(__file__).with_name("matriz.json")
ESTADOS = {"supported", "partial", "needs_confirmation", "no_evidence", "unavailable"}


def exigir(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)


def sin_duplicados(pares):
    objeto = {}
    for clave, valor in pares:
        exigir(clave not in objeto, f"Clave JSON duplicada: {clave}")
        objeto[clave] = valor
    return objeto


def texto(dato):
    return isinstance(dato, str) and dato.strip() != ""


def normalizar(valor):
    return " ".join(unicodedata.normalize("NFC", valor).casefold().split())


def comprobar_cita(cita):
    if not texto(cita) or any(c.isspace() or not c.isprintable() or c == "\\" for c in cita):
        return False
    try:
        url = urlsplit(cita)
        return bool(url.scheme == "https" and url.hostname and url.username is None
                    and url.port != 0 and not url.netloc.endswith(":"))
    except ValueError:
        return False


def leer_matriz(ruta=MATRIZ):
    matriz = json.loads(ruta.read_text(encoding="utf-8"), object_pairs_hook=sin_duplicados)
    date.fromisoformat(matriz["revisada"])
    fuentes = matriz["fuentes"]
    exigir(texto(matriz["control"]) and matriz["casos"], "Matriz vacía o sin marca")
    exigir(all(comprobar_cita(url) for url in fuentes.values()), "Referencia inválida")
    ids = set()
    for caso in matriz["casos"]:
        i = caso["id"]
        exigir(texto(i) and i not in ids, f"ID vacío o repetido: {i}")
        ids.add(i)
        exigir(texto(caso["pregunta"]) and texto(caso["grupo"]), f"{i}: falta entrada o grupo")
        estado = caso["status"]
        exigir(estado in ESTADOS - {"unavailable"}, f"{i}: estado de referencia inválido")
        exigir(caso["lugar"] is None if estado == "needs_confirmation" else texto(caso["lugar"]),
               f"{i}: identidad incompatible")
        exigir(isinstance(caso["hechos"], dict) and
               bool(caso["hechos"]) == (estado in {"partial", "supported"}), f"{i}: hechos incompatibles")
        if estado == "supported":
            exigir(caso.get("limite") is None, f"{i}: el caso respaldado no requiere límite")
        else:
            exigir(texto(caso.get("limite")) and texto(caso.get("criterio")), f"{i}: falta criterio")
        for atributo, (valor, referencias) in caso["hechos"].items():
            exigir(texto(atributo) and texto(valor) and isinstance(referencias, list)
                   and referencias and set(referencias) <= fuentes.keys(), f"{i}: hecho sin respaldo")
        exigir(set(caso.get("apoyo", [])) <= fuentes.keys(), f"{i}: falta fuente de apoyo")
    return matriz


def entradas(matriz):
    # La simulación se configura en el doble de búsqueda, nunca en el turno del visitante.
    return [{"id": c["id"], "pregunta": c["pregunta"]} for c in matriz["casos"]]


def leer_respuestas(lineas, matriz):
    esperados = {c["id"] for c in matriz["casos"]}
    respuestas = {}
    for n, linea in enumerate(lineas, 1):
        r = json.loads(linea, object_pairs_hook=sin_duplicados)
        exigir(isinstance(r, dict) and {"id", "status", "lugar", "hechos"} <= r.keys()
               and r.keys() <= {"id", "status", "lugar", "hechos", "limite"}, f"Línea {n}: campos inválidos")
        i = r["id"]
        exigir(texto(i) and i in esperados and i not in respuestas, f"Línea {n}: ID inesperado o repetido")
        exigir(r["status"] in ESTADOS and (r["lugar"] is None or texto(r["lugar"]))
               and isinstance(r["hechos"], dict) and (r.get("limite") is None or texto(r["limite"])),
               f"{i}: formato inválido")
        for clave, hecho in r["hechos"].items():
            exigir(texto(clave) and isinstance(hecho, list) and len(hecho) == 2 and texto(hecho[0])
                   and isinstance(hecho[1], list) and all(map(texto, hecho[1])), f"{i}: hecho inválido")
        respuestas[i] = r
    return respuestas


def revisar(caso, prediccion, fuentes):
    if prediccion is None:
        return ["ausente"]
    errores = []
    for campo in ("status", "lugar", "limite"):
        if prediccion.get(campo) != caso.get(campo):
            errores.append(campo)
    hechos = prediccion["hechos"]
    for clave in sorted(hechos.keys() - caso["hechos"].keys()):
        errores.append(f"extra:{clave}")
    for clave, (esperado, ids) in caso["hechos"].items():
        if clave not in hechos:
            errores.append(f"falta:{clave}")
            continue
        valor, citas = hechos[clave]
        if normalizar(valor) != normalizar(esperado):
            errores.append(f"valor:{clave}")
        admitidas = {fuentes[k] for k in ids}
        if not citas or len(citas) != len(set(citas)) or not set(citas) <= admitidas:
            errores.append(f"cita:{clave}")
    return errores


def evaluar(matriz, respuestas):
    fallos = {}
    total = Counter()
    bien = Counter()
    for caso in matriz["casos"]:
        i, grupo = caso["id"], caso["grupo"]
        total[grupo] += 1
        errores = revisar(caso, respuestas.get(i), matriz["fuentes"])
        if errores:
            fallos[i] = errores
        else:
            bien[grupo] += 1
    estados = Counter(r["status"] for r in respuestas.values())
    return {
        "casos": total.total(),
        "correctos": bien.total(),
        "por_grupo": {g: {"correctos": bien[g], "total": total[g]} for g in total},
        "estados_observados": dict(estados),
        "ausentes": total.total() - len(respuestas),
        "fallos": fallos,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--matriz", type=Path, default=MATRIZ, help="Matriz externa preparada tras congelar la guía")
    sub = parser.add_subparsers(dest="accion", required=True)
    sub.add_parser("entradas", help="Exportar solo las preguntas y sus identificadores")
    sub.add_parser("evaluar", help="Puntuar una anotación JSONL").add_argument("respuestas", type=Path)
    args = parser.parse_args()
    try:
        matriz = leer_matriz(args.matriz)
        if args.accion == "entradas":
            for entrada in entradas(matriz):
                print(json.dumps(entrada, ensure_ascii=False))
            return 0
        with args.respuestas.open(encoding="utf-8") as archivo:
            informe = evaluar(matriz, leer_respuestas(archivo, matriz))
        print(json.dumps(informe, ensure_ascii=False, indent=2))
        return int(bool(informe["fallos"]))
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        print(f"Entrada inválida: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
