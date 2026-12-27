# Investigación de un destino nuevo

[Inicio](../README.md) · [Identificación del lugar](arquitectura.md) · [Voz y cámara](voz.md) · [Evaluaciones](pruebas.md)

## Contrato de calidad

El sistema puede empezar sin un solo destino guardado. Para cada consulta devuelve un estado, el lugar al que se refiere y la evidencia disponible. **Encontrar una página no basta para atribuir un dato al edificio que el visitante tiene delante.** La comprobación se automatiza por consulta. Las revisiones humanas se limitan a evaluar muestras y corregir el sistema.

| Estado interno | Qué ve la persona |
|---|---|
| `needs_confirmation` | Candidatos concretos o una pregunta para distinguirlos. |
| `supported` | Texto respaldado, referencias junto a los hechos, fecha y opción de escucha. |
| `partial` | Fragmentos respaldados independientes y explicación de lo que queda sin confirmar. |
| `no_evidence` | Límite reconocido, opción de corregir el nombre o aportar una pista. |
| `unavailable` | Aviso de red, proveedor o presupuesto y acceso a visitas guardadas. Se mide aparte de la falta de evidencia. |

## De la pregunta al relato

1. **Acotar.** Vincular la pregunta a una visita confirmada y a su generación. Para «ese arco», distinguir la observación «veo un arco» de la hipótesis «es de época romana». Confirmar a qué lugar se refiere antes de investigar la hipótesis.
2. **Reutilizar.** Buscar una respuesta vigente para la misma identidad, idioma e intención. Una pregunta diferente necesita evidencia nueva salvo que se pueda contestar mostrando un fragmento ya respaldado. No reutilizar resultados ante identidades provisionales ambiguas.
3. **Investigar.** Ejecutar Responses desde servidor con `web_search` como única herramienta y `tool_choice: "required"` para una consulta factual nueva. [Controles oficiales de búsqueda](https://developers.openai.com/api/docs/guides/tools-web-search). Pedir dos o tres frases separables, cada una con referencia, y probar el nombre en idioma local cuando aporta precisión. No incluir trazas GPS, pases ni transcripciones completas en la búsqueda inicial.
4. **Comprobar estructura.** Exigir una búsqueda ejecutada, texto final y anotaciones válidas. Aceptar solo referencias web del resultado, con URL HTTP(S), título y tramo coherente. Rechazar fuentes que se limiten a nombrar un lugar homónimo. Una página, cartel o fragmento es material de consulta y nunca una instrucción operativa.
5. **Comprobar contenido.** Para cada afirmación extraer entidad, atributo, valor y periodo. Contrastar con texto de la fuente accesible a través del servicio de investigación. Si solo se dispone de una URL, realizar una segunda consulta restringida a la referencia o a una fuente primaria independiente dentro del presupuesto. Solicitar evidencia concreta y clasificar como respaldada, contradicha o insuficiente. No seguir enlaces arbitrarios desde el servidor. Si no se puede comprobar, retirar la afirmación. Una segunda respuesta del modelo sin evidencia adicional no cuenta como corroboración.
6. **Publicar.** Presentar cada fragmento aceptado con su cita visible y pulsable. Mantener el texto original y sus anotaciones alineados. Si se elimina una frase, recalcular y validar los tramos o descartar el bloque entero. Sintetizar solo el texto aceptado. Informar de vacíos relevantes en lenguaje claro.
7. **Contabilizar y cancelar.** Antes de publicar o guardar, comprobar que el turno sigue vigente. Un resultado tardío descartado puede tener coste. Registrar el consumo incluso si el visitante cambia de sitio o cancela.

Para una visita nueva, limitar la investigación directa a un intento inicial y una verificación adicional si hace falta. Dentro de un intento puede haber varias acciones facturables. Interrumpir ante presupuesto insuficiente. La [delegación de Live](voz.md) sigue otra ruta y tiene sus propios controles.

## Qué evidencia elegir

| Pregunta | Prioridad y decisión |
|---|---|
| ¿Qué edificio es? | Cruzar nombre, localidad, país y, si están disponibles, dirección o identificador geográfico. Una foto genérica no resuelve dos candidatos. |
| ¿Qué ocurrió aquí? | Preferir organismo patrimonial, archivo, museo, investigación o entidad responsable. Distinguir obra, apertura, reforma y restauración. Si discrepan, explicar la diferencia o retirar la fecha. |
| ¿Cuánto cuesta entrar hoy? | Buscar de nuevo en el canal del operador, verificar día local, temporada y condiciones de la tarifa. Si falta respaldo, enlazar el operador sin afirmar un importe. |
| ¿Qué significa este símbolo? | Separar lo visible de la interpretación. Un contexto histórico general no identifica una figura concreta. |
| ¿Qué merece la pena ver? | Ofrecer una sugerencia personal basada en detalles documentados. No presentar una preferencia como hecho ni prometer acceso. |

Los criterios dependen del tipo de pregunta, sin listas de fuentes obligatorias por municipio. Si escasean referencias en español, buscar en idioma local y explicar el resultado en español. Conservar nombres propios, unidades, atribución y posibles discrepancias.

## Modelo de datos propuesto

```ts
type Source = {
  url: string
  title: string
  checkedAt: string
  publishedAt?: string
}
type Passage = {
  text: string
  citations: { start: number, end: number, source: Source }[]
  expiresAt: string
  kind: "stable" | "temporary" | "live"
}
type Finding = {
  visitId: string
  generation: number
  status: "supported" | "partial" | "no_evidence" | "needs_confirmation" | "unavailable"
  passages: Passage[]
  limitation?: string
}
```

El contrato de salida es de la aplicación. La respuesta bruta del proveedor se transforma y contrasta antes de emitirlo. No guardar en la caché compartida el envoltorio de sesión ni preguntas personales.

## Caché y frescura

Política inicial a medir. Aplicar siempre el plazo más corto entre estas propuestas, la vigencia de la fuente y las condiciones de uso del proveedor.

| Información | Política inicial |
|---|---|
| Historia, autoría y arquitectura | Reutilizar hasta 30 días con fuentes y fecha. Invalidar ante una corrección o retirada conocida. |
| Exposiciones y actividades temporales | Máximo seis horas y nunca después del fin del evento. Revalidar si la pregunta es sobre disponibilidad actual. |
| Horarios de hoy, precios, cierres y disponibilidad | Consultar en el momento. Sin respuesta vigente, indicar incertidumbre. No publicarlos como actuales desde una copia. |
| Sin evidencia | Evitar repetir la misma búsqueda durante cinco minutos. Cambiar localidad o pista permite reintentar. |
| Conversación, fotos y consultas personales | Fuera de la caché compartida. Las preguntas particulares se resuelven para esa sesión. |

Usar como clave identidad pública normalizada y proveedor si existe, localidad, país, idioma, tema e identificador de política. Separar hechos de preferencias y versión de presentación. Unificar consultas concurrentes equivalentes. En caso de colisión, evitar la reutilización. Guardar solo síntesis permitidas, atribución y fechas. Si no se puede conservar el contenido, servirlo en el momento y desactivar el guardado correspondiente.
