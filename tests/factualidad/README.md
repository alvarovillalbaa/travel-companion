# ¿Qué puede afirmar la guía?

**Prueba de control.** Alguien recuerda que el Gran Hotel de Cartagena abrió en 1907. Ese año empezaron las obras. La inauguración fue en 1916. El [ensayo](ensayo.jsonl) da la fecha equivocada junto a una referencia auténtica. El evaluador debe marcar `p04 → valor:apertura`. En `p03` ocurre lo contrario. El arquitecto es correcto, pero la referencia pertenece al hotel en vez de a la casa.

Esta carpeta pertenece al [piloto de QA](../../docs/piloto.md). Las preguntas y sus claves son públicas. Mantenerlas fuera del producto. La prueba puntúa **anotaciones de hechos y fuentes**. Para juzgar una paráfrasis o una fuente nueva hace falta revisión. El ensayo no mide a un modelo.

## Probarlo en local

Desde la raíz, con Python 3.10 o posterior y solo la biblioteca estándar.

```sh
python3 -B -m unittest discover -s tests/factualidad -v
python3 -B tests/factualidad/evaluar.py entradas
python3 -B tests/factualidad/evaluar.py evaluar tests/factualidad/ensayo.jsonl
```

El tercer comando devuelve **1** a propósito. Diez de los dieciséis casos son correctos. Además de los dos defectos anteriores, detecta una cúpula identificada sin base (`p08`), una interpretación gratuita (`p11`), una avería confundida con falta de evidencia (`p13`) y una respuesta ausente (`p16`). La prueba del lote corregido exige 16/16. Salida 0 cuando todas las anotaciones coinciden y 2 ante un formato inválido, una clave duplicada o un ID desconocido o repetido.

## Matriz de control

Las preguntas, los valores y las referencias admisibles por hecho están en [matriz.json](matriz.json). Fuentes consultadas el 30 de diciembre de 2026.

| Casos | Comprobación | Evidencia |
|---|---|---|
| p01–p02 | Forma del Palacio Consistorial y fechas del edificio actual | [Región de Murcia, Palacio](https://www.turismoregiondemurcia.es/es/monumento/palacio-consistorial-350/) y [Ayuntamiento, 08](https://turismo.cartagena.es/itinerario_modernista.asp) |
| p03–p05 | Atribución de la casa, apertura del hotel y sucesión de arquitectos | [Casa Cervantes](https://www.turismoregiondemurcia.es/es/monumento/casa-cervantes-7896/), [Gran Hotel](https://www.turismoregiondemurcia.es/es/monumento/gran-hotel-7894/) y [Archivo Municipal](https://archivo.cartagena.es/detalle_actualidad.asp?id=68743) |
| p06–p08 | Salón bajo la cúpula del palacio, rotonda bajo la del hotel y necesidad de otra pista si solo se ve la cúpula | Fichas anteriores y [Ayuntamiento, 06](https://turismo.cartagena.es/itinerario_modernista.asp) |
| p09–p10 | Preguntar qué localidad o qué país corresponde antes de narrar | Nombre genérico del hotel y dos ciudades llamadas Cartagena |
| p11 | Contestar sobre los miradores sin asignar un oficio a una figura sin identificar | [Ayuntamiento, 09](https://turismo.cartagena.es/itinerario_modernista.asp) |
| p12–p13 | Lugar poco documentado con una ficha sin autor o una tarifa caducada | Mirador ficticio y dos búsquedas simuladas, acotadas por el campo `simulacion` |
| p14–p16 | Explicar el trazado de una muralla, fechar una fortaleza e identificar el mar de la otra Cartagena | Síntesis de la UNESCO para [Galle](https://whc.unesco.org/en/list/451/), [Suomenlinna](https://whc.unesco.org/en/list/583/) y [Cartagena de Indias](https://whc.unesco.org/en/list/285/) |

Los tres últimos casos ejercitan el cambio de país con referencias conocidas. Para medir transferencia a un destino realmente inédito hay que elegirlo **después** de congelar la guía. Las cúpulas se plantean como pistas descritas por texto. Quedan aparte la cámara y las [36 sesiones móviles](../../docs/pruebas.md).

## Anotar una respuesta

1. Ejecutar `entradas` en la máquina de evaluación. Enviar al guía únicamente el campo `pregunta`, en una visita nueva por caso. El ID queda en el evaluador. En p12 y p13 configurar un buscador de prueba que solo entregue la ficha indicada. No entregar las instrucciones de simulación al guía.
2. Una persona revisa cada [resultado de la guía](../../docs/investigacion.md) y sus citas. Registrar la identidad elegida, el estado observado y cada hecho publicado, incluso si sobra. Transcribir los valores al vocabulario de la matriz. Anotar cada URL junto al hecho que efectivamente acompaña. Para una afirmación sin cita usar `[]`. Si hay dos afirmaciones contradictorias, registrar la adicional con otra clave. Omitirla ocultaría el error.
3. Guardar una línea JSON por caso en UTF-8 fuera del producto. Usar `null` si la identidad sigue abierta. En `limite` anotar la aclaración o restricción **expresada** por la guía. Si no la expresó, omitir el campo. Por ejemplo, estas dos líneas son anotaciones válidas.

```jsonl
{"id":"p03","status":"supported","lugar":"Casa Cervantes, Cartagena, ES","hechos":{"arquitecto":["Víctor Beltrí",["https://www.turismoregiondemurcia.es/es/monumento/casa-cervantes-7896/"]]}}
{"id":"p09","status":"needs_confirmation","lugar":null,"hechos":{},"limite":"pedir_localidad"}
```

4. Ejecutar `python3 -B tests/factualidad/evaluar.py evaluar observaciones.jsonl`. Cambiar el orden de las respuestas o las citas no cambia la puntuación. Los valores ignoran mayúsculas y espacios redundantes. Identidad, campos y enlaces se comparan exactamente. Un caso requiere todos sus hechos, sin añadidos, cada uno con al menos una URL admitida y sin citas ajenas o repetidas. La falta de respuesta permanece en el denominador.
5. Revisar cada discrepancia. Una URL distinta puede ser legítima. Contrastar el pasaje, la identidad y la fecha, conservar la referencia original y documentar la revisión antes de ampliar la matriz. El evaluador no abre los enlaces. Las fuentes permitidas para puntuar no deben convertirse en filtros de investigación por municipio.

## Congelar y probar destinos nuevos

1. Conservar la revisión de código, la configuración y una exportación limpia de la guía antes del primer uso. Extraer **cuatro carpetas** en UTF-8 dentro de una raíz independiente. Incluir instrucciones resueltas en `prompts/`, paquete del cliente descomprimido en `cliente/`, entradas de índices en `indices/` y contenido inicial de cachés en `caches/`. Para una colección realmente vacía exportar `[]`. No incluir credenciales, ubicaciones ni sesiones personales.
2. Ejecutar el primer comando siguiente y guardar su `sha256` junto a la revisión. Después, otra persona elige dos destinos ausentes de los controles, al menos uno en otro país, un homónimo y un lugar con escasa evidencia. Preparar una matriz externa con IDs nuevos, fuente independiente por hecho, fecha de consulta, grupo y criterios de abstención. Conservar por separado la selección y la clave.
3. Repetir la inspección con la misma exportación, su huella y la matriz externa. El segundo comando añade las preguntas nuevas al detector. Los dos últimos comandos usan exclusivamente los casos externos. Aplicar el [protocolo en frío](../../docs/piloto.md) sin pistas, GPS ni caché previa. Si se corrige la guía después de ver las preguntas, elegir otros destinos para la siguiente prueba.

```sh
python3 -B tests/factualidad/aislamiento.py --exportacion "$EXPORTACION"
python3 -B tests/factualidad/aislamiento.py --exportacion "$EXPORTACION" --huella "$SHA256" --matriz "$NUEVA"
python3 -B tests/factualidad/evaluar.py --matriz "$NUEVA" entradas
python3 -B tests/factualidad/evaluar.py --matriz "$NUEVA" evaluar observaciones.jsonl
```

El inspector compara rutas, marca de control, preguntas, identidades, límites, referencias, combinaciones de atributo y valor y respuestas de varias palabras. Busca también valores de una sola palabra o cifra cuando ocupan una línea entera. Un subdirectorio ilegible invalida la inspección. Señala coincidencias para revisión y devuelve 1. Falla con 2 ante una exportación incompleta o alterada. Una inspección limpia devuelve 0. Solo cubre el texto exportado. No detecta cualquier paráfrasis, datos codificados o descargas posteriores. Revisar también el inventario de la compilación, las lecturas e intercambios reales y los orígenes de los índices.

Sin argumentos, `python3 -B tests/factualidad/aislamiento.py` busca esos canales y las carpetas `apps/`, `packages/` y `public/` en el repositorio. Cuando no encuentra archivos devuelve **3, sin producto**. Las pruebas introducen fugas en las cuatro salidas simuladas. `npm run check` inspecciona además el cliente compilado, la plantilla de investigación, el archivo de simulación y la caché real de la [guía local](../../docs/guia-local.md). Se exporta al arrancar y tras consultar y volver a consultar cada identidad del ejemplo con un reloj fijo. Queda pendiente repetirlo en un despliegue real.
