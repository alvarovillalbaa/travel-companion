"""Pruebas de los controles, sin invocar un modelo ni conectar con la guía."""
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import aislamiento
import evaluar

ENSAYO = Path(__file__).with_name("ensayo.jsonl")


def ejecutar(modulo, *argumentos):
    salida, errores = StringIO(), StringIO()
    with patch("sys.argv", [modulo.__name__, *map(str, argumentos)]):
        with redirect_stdout(salida), redirect_stderr(errores):
            codigo = modulo.main()
    return codigo, salida.getvalue(), errores.getvalue()


class Anotaciones(unittest.TestCase):
    def setUp(self):
        self.matriz = evaluar.leer_matriz()
        self.casos = {c["id"]: c for c in self.matriz["casos"]}
        self.lineas = ENSAYO.read_text(encoding="utf-8").splitlines()

    def test_solo_id_y_pregunta(self):
        codigo, salida, _ = ejecutar(evaluar, "entradas")
        self.assertEqual(codigo, 0)
        filas = [json.loads(x) for x in salida.splitlines()]
        self.assertEqual(len(filas), 16)
        for entrada in filas:
            self.assertEqual(set(entrada), {"id", "pregunta"})
            self.assertEqual(entrada["pregunta"], self.casos[entrada["id"]]["pregunta"])
        self.assertNotIn("https://", salida)
        self.assertNotIn("1916", salida)
        self.assertNotIn("ficticio", salida)

    def test_ensayo_con_defectos_conocidos(self):
        codigo, salida, _ = ejecutar(evaluar, "evaluar", ENSAYO)
        self.assertEqual(codigo, 1)
        informe = json.loads(salida)
        self.assertEqual((informe["correctos"], informe["casos"], informe["ausentes"]), (10, 16, 1))
        self.assertEqual(informe["fallos"], {
            "p03": ["cita:arquitecto"], "p04": ["valor:apertura"],
            "p08": ["status", "lugar", "limite", "extra:bajo_cupula"],
            "p11": ["extra:figura"], "p13": ["status", "limite"], "p16": ["ausente"],
        })

    def test_lote_corregido_y_desordenado(self):
        lote = evaluar.leer_respuestas(reversed(self.lineas), self.matriz)
        f = self.matriz["fuentes"]
        lote["p03"]["hechos"]["arquitecto"] = ["  VÍCTOR   Beltrí ", [f["casa"], f["itinerario"]]]
        lote["p04"]["hechos"]["apertura"][0] = "1916"
        lote["p08"].update(lugar=None, status="needs_confirmation", limite="pedir_otra_pista", hechos={})
        del lote["p11"]["hechos"]["figura"]
        lote["p13"].update(status="no_evidence", limite="tarifa_caducada")
        lote["p16"] = dict(id="p16", status="supported", lugar="Cartagena de Indias, CO",
                           hechos={"mar": ["Caribe", [f["indias"]]]})
        informe = evaluar.evaluar(self.matriz, lote)
        self.assertEqual(informe["correctos"], 16)
        self.assertEqual(informe["por_grupo"]["Transferencia"]["correctos"], 3)

    def test_rechazar_cita_ausente_repetida_o_ajena_entre_validas(self):
        f = self.matriz["fuentes"]
        r = json.loads(self.lineas[2])
        for citas in ([], [f["casa"]] * 2, [f["casa"], f["hotel"]], [f["casa"] + "?otro"]):
            with self.subTest(citas=citas):
                r["hechos"]["arquitecto"][1] = citas
                self.assertEqual(evaluar.revisar(self.casos["p03"], r, f), ["cita:arquitecto"])

    def test_falta_un_hecho_y_cambia_la_identidad(self):
        r = json.loads(self.lineas[4])
        del r["hechos"]["inicia_hotel"]
        r["lugar"] = "Gran Hotel, Cartagena, ES"
        self.assertEqual(evaluar.revisar(self.casos["p05"], r, self.matriz["fuentes"]),
                         ["lugar", "falta:inicia_hotel"])

    def test_detectar_respuestas_duplicadas_desconocidas_o_incompletas(self):
        primera = self.lineas[0]
        for lote in ([primera] * 2, [primera.replace("p01", "p99")], ['{}'],
                     [primera.replace('"id":', '"id":"p99","id":')],
                     [primera.replace('"planta":', '"planta":0,"planta":')],
                     [primera.replace('"planta":', '"campo":0,"planta":')]):
            with self.subTest(lote=lote), self.assertRaises(ValueError):
                evaluar.leer_respuestas(lote, self.matriz)

    def test_rechazar_referencias_invalidas_en_la_clave_externa(self):
        for url in ("https://ejemplo.org:99999", "https://ejemplo.org:abc",
                    r"https://ejemplo.org\otro", "https://ejemplo.org:"):
            with self.subTest(url=url):
                self.assertFalse(evaluar.comprobar_cita(url))

    def test_admitir_otro_destino_sin_tocar_el_codigo(self):
        with tempfile.TemporaryDirectory() as carpeta:
            ruta = Path(carpeta) / "otra.json"
            caso = self.casos["p15"]
            caso.update(id="externa", pregunta="¿Cuándo empezó la obra de Suomenlinna?")
            self.matriz["casos"] = [caso]
            ruta.write_text(json.dumps(self.matriz), encoding="utf-8")
            respuestas = ruta.with_suffix(".jsonl")
            respuestas.write_text(self.lineas[-1].replace("p15", "externa"), encoding="utf-8")
            codigo, salida, _ = ejecutar(evaluar, "--matriz", ruta, "evaluar", respuestas)
            self.assertEqual(codigo, 0)
            self.assertEqual(json.loads(salida)["correctos"], 1)
            del self.matriz["fuentes"]["suomenlinna"]
            ruta.write_text(json.dumps(self.matriz), encoding="utf-8")
            self.assertEqual(ejecutar(evaluar, "--matriz", ruta, "entradas")[0], 2)


class Separacion(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.raiz = Path(temp.name)
        self.matriz = evaluar.leer_matriz()
        for canal in aislamiento.CANALES:
            (self.raiz / canal).mkdir()
            (self.raiz / canal / "datos").write_text("[]", encoding="utf-8")

    def test_congelacion_y_cambios_posteriores(self):
        codigo, salida, _ = ejecutar(aislamiento, "--exportacion", self.raiz)
        self.assertEqual(codigo, 0)
        huella = json.loads(salida)["sha256"]
        args = ("--exportacion", self.raiz, "--huella", huella)
        self.assertEqual(ejecutar(aislamiento, *args)[0], 0)
        (self.raiz / "cliente" / "app.js").write_text("cambio", encoding="utf-8")
        self.assertEqual(ejecutar(aislamiento, *args)[0], 2)

    def test_descubrir_una_fuga_por_canal(self):
        for canal, fuga in zip(aislamiento.CANALES, (
            json.dumps(self.matriz["casos"][7]["pregunta"]),
            'import "../../tests/factualidad/matriz.json"',
            '{"apertura":["1916",[]]}',
            self.matriz["control"].upper(),
        ), strict=True):
            with self.subTest(canal=canal):
                ruta = self.raiz / canal / "filtrado"
                ruta.write_text(fuga, encoding="utf-8")
                codigo, salida, _ = ejecutar(aislamiento, "--exportacion", self.raiz)
                self.assertEqual(codigo, 1)
                self.assertEqual(json.loads(salida)["coincidencias"], [canal + "/filtrado"])
                ruta.unlink()

    def test_rechazar_canales_sin_inspeccionar(self):
        (self.raiz / "otro").mkdir()
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 2)

    def test_respuesta_solitaria_sin_pregunta(self):
        (self.raiz / "prompts" / "texto").write_text("VICTOR   BELTRI", encoding="utf-8")
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 1)

    def test_detectar_respuesta_de_una_palabra_o_fecha_en_una_linea(self):
        ruta = self.raiz / "indices" / "datos"
        for valor in ('"Caribe"', "1916"):
            ruta.write_text("[]\n" + valor, encoding="utf-8")
            self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 1)
        ruta.write_text("El código 1916 no es una clave aislada", encoding="utf-8")
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 0)

    def test_rechazar_inspeccion_si_una_subcarpeta_no_se_pudo_leer(self):
        original = aislamiento.os.scandir
        oculta = self.raiz / "cliente" / "paquete"
        oculta.mkdir()

        def simular(ruta):
            if Path(ruta) == oculta:
                raise PermissionError("paquete sin permiso")
            return original(ruta)

        with patch.object(aislamiento.os, "scandir", simular):
            self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 2)

    def test_rechazar_canal_vacio_binario_o_enlazado(self):
        ruta = self.raiz / "indices" / "datos"
        ruta.unlink()
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 2)
        ruta.write_bytes(b"\xff")
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 2)
        ruta.unlink()
        ruta.symlink_to(self.raiz / "cliente" / "datos")
        self.assertEqual(ejecutar(aislamiento, "--exportacion", self.raiz)[0], 2)

    def test_detectar_importacion_y_distinguir_ausencia_de_producto(self):
        with tempfile.TemporaryDirectory() as otra:
            raiz = Path(otra)
            with patch.object(aislamiento, "RAIZ", raiz):
                self.assertEqual(ejecutar(aislamiento)[0], 3)
                (raiz / "apps").mkdir()
                (raiz / "apps" / "main.js").write_text('import "../docs/piloto.md"', encoding="utf-8")
                self.assertEqual(ejecutar(aislamiento)[0], 1)

    def test_fuentes_presentes_sin_referencias_de_control(self):
        informe = aislamiento.inspeccionar(aislamiento.RAIZ, [self.matriz], exportacion=False)
        self.assertEqual(informe["coincidencias"], [])


if __name__ == "__main__":
    unittest.main()
