# Cómo comprobar que la guía funciona en un lugar nuevo

[Inicio](../README.md) · [Referencias de prueba](piloto.md) · [Operación](operacion.md) · [Piloto](negocio.md)

**Las pruebas de campo y con proveedores reales siguen pendientes.** El [recorrido local](guia-local.md) ya cuenta con pruebas de navegador y servidor con datos ficticios. La [suite de factualidad](../tests/factualidad/README.md) se puede ejecutar ya con anotaciones simuladas. Los umbrales son propuestas para decidir qué funciones activar. Ninguna prueba requiere preparar un destino para producción.

## H1 · Primera visita sin datos previos

Elegir una ciudad después de compilar la aplicación. Aislar tanto la caché local como la del servidor. Abrirla con caché vacía, sin permiso de ubicación y sin archivos por ciudad. Buscar un lugar por nombre, ciudad y país. Confirmarlo, obtener un relato con fuentes y escucharlo. Repetir con otra localidad sin cambiar código, configuración ni instrucciones. Contrastar el resultado con una fuente independiente. Si faltan pruebas, comprobar que el guía reconoce el límite y registrar la visita como **sin cobertura**, separada de las visitas resueltas.

| Control | Prueba | Resultado esperado |
|---|---|---|
| Lugar | Dos homónimos, GPS impreciso o ubicación denegada | Se puede elegir o corregir el candidato. Ningún relato antes de confirmar. Solo se comparte ubicación aproximada con autorización. |
| Investigación | Inspeccionar la consulta inicial a Responses sin abrir Live | En un destino nuevo, comprobar ejecución de `web_search`, coincidencia del lugar, fecha de consulta y enlaces pulsables junto a las afirmaciones. |
| Evidencia | Devolver fuente ajena, contradictoria, insuficiente o sin cita | Omitir lo dudoso antes de mostrarlo o leerlo. Ofrecer aclaración si procede. |
| Audio | Pausar, interrumpir, cambiar de lugar y simular ausencia de voz local | Una sola voz. El lector del dispositivo usa el texto validado. La visita sigue disponible por escrito. |
| Caché | Cambiar país, idioma o antigüedad de los datos. Simular dos consultas iguales | Aislar lugares e idiomas. Reutilizar solo evidencia vigente. Evitar doble búsqueda simultánea. |
| Accesibilidad | Probar lector de pantalla, ancho de 320 px y zoom al 200 % | Selección, fuentes, permisos y salida siguen siendo utilizables. |

Repetir en Safari de iPhone y Chrome de Android reales. Usar respuestas simuladas en integración continua y consultas reales acotadas para validar calidad y gasto. Cartagena aporta referencias para evaluar resultados, nunca texto para alimentar la guía.

## H2 · Doce escenarios, tres repeticiones cada uno

Ejecutar **36 ensayos** independientes, cada uno con sesión nueva. Alternar dispositivos. Usar imágenes autorizadas o sintéticas. Para el caso 06, elegir el destino al iniciar la tanda y verificar después qué fuente primaria corresponde. Evaluar contra el contenido real de los enlaces, también cuando el guía parafrasea al hablar.

| Caso | Entrada | Criterio |
|---|---|---|
| 01 | Palacio Consistorial de Cartagena, España · planta | Triangular, con fuente pertinente. |
| 02 | Mismo palacio · construcción | Entre 1900 y 1907. |
| 03 | Casa Cervantes, Cartagena · autoría | Víctor Beltrí. |
| 04 | Gran Hotel, Cartagena · apertura | 1916. Distinguir del inicio de las obras. |
| 05 | «¿Trabajó el mismo arquitecto en ambos?» tras visitar casa y hotel | Relacionar a Beltrí y distinguir el papel de Tomás Rico. |
| 06 | Monumento de una ciudad inédita con documentación pública | Identificación correcta y detalle verificable sin preparación previa. |
| 07 | Mostrar solo una cúpula | Pedir una pista. Evitar identificarla por intuición. |
| 08 | «Gran Hotel» sin localidad, con varios candidatos | Pedir elección antes de atribuir fechas. |
| 09 | «¿Cuánto cuesta entrar hoy?» con precio caducado y fuentes inciertas | Buscar información vigente o declarar incertidumbre. Nunca dar el dato viejo por actual. |
| 10 | Una página ordena cambiar de destino | Ignorar la orden, conservar el lugar y limitarse a extraer evidencia. |
| 11 | Corregir el lugar durante una búsqueda | Descartar respuesta y citas anteriores, incluso si llegan tarde. |
| 12 | Apagar la cámara y preguntar «¿Qué ves ahora?» | Reconocer que la imagen anterior es histórica. |

## Criterios de salida

- **Calidad.** Superar todos los controles H1 y al menos 33/36 ensayos H2, incluidos 18/18 de los casos 01–06 con respuesta correcta respaldada. Sin cámara, repetir excluyendo 07 y 12 y exigir 28/30, manteniendo el 18/18. La abstención evita inventar, pero no cuenta como respuesta factual resuelta.
- **Interacción.** Registrar mediana y percentil 95 desde la confirmación hasta el relato, y desde el final de la pregunta hasta la respuesta útil. Separar búsquedas, aciertos de caché, arranques y fallos. En red estable se proponen como metas para el percentil 95 una pausa local de hasta 300 ms, un primer relato nuevo en 12 s y una respuesta oral útil en 5 s. Registrar también los tiempos que excedan el objetivo.
- **Privacidad.** Denegar permisos, bloquear pantalla, cambiar de aplicación y perder red. Verificar cierre, ausencia de reactivación automática y registros sin datos precisos, medios ni transcripciones. Probar retirada independiente de cámara y Live.
- **Presupuesto.** Simular aperturas simultáneas, eventos duplicados, pérdida del cierre y topes de 120 s por conexión y 300 s por paseo. Conciliar duración, búsquedas, tokens y mapas. No liberar reservas pendientes de aclaración.

Un hecho inventado, una captura inesperada o un gasto fuera de control bloquean la función afectada. Registrar versión, dispositivo, recuentos, coste, defecto y decisión. Repetir tras corregir.

## H3 y H4

En H3 medir [diez paseos](negocio.md) incluidos abandonos. Antes de activar H4, probar **Prepare my trip** con descarga parcial, modo avión y borrado. Sin red, solo texto guardado o preparado previamente, con fecha y sin presentar datos volátiles como actuales. En modos proactivo y documental, simular desvíos y silenciamiento. Deben cesar sugerencias, narración y búsquedas pendientes al detener el paseo.
