# Del lugar confirmado a la conversación

[Arquitectura](arquitectura.md) · [Operación](operacion.md) · [Pruebas](pruebas.md)

**Diseño del piloto privado.** La primera historia se genera bajo demanda para cualquier lugar con fuentes suficientes. Se puede leer y escuchar sin abrir el micrófono. GPT-Live permite conversar después. Ambos flujos comparten la identidad del lugar y los mismos criterios para publicar información con fuentes.

## Primer relato y consultas con validación previa

1. El viajero confirma un lugar que ha escrito o uno de los puntos de interés sugeridos por GPS. Resolver homónimos mediante nombre, localidad, región o país y, si existe, identificador del punto de interés. Ante dos candidatos plausibles, pedir que elija. Enviar al modelo la identidad confirmada, el idioma y el tema. Omitir coordenadas precisas y trayecto.
2. Cuando falta un resultado vigente, el servidor TypeScript comprueba el pase y el presupuesto antes de llamar a `POST /v1/responses`. Usar un modelo compatible con búsqueda, `store: false`, `tools: [{ type: "web_search" }]` y [`tool_choice: "required"`](https://developers.openai.com/api/docs/guides/tools-web-search). Con una sola herramienta disponible, exigir su uso obliga a buscar. Pedir un relato breve que distinga observaciones de hechos documentados y cite cada afirmación. Tratar textos de páginas y carteles como datos sin autoridad para cambiar las instrucciones.
3. Esperar al resultado completo. Exigir un `web_search_call` completado y un mensaje con citas. Comprobar que las fuentes corresponden al lugar, respaldan cada hecho y tienen vigencia suficiente. Priorizar organismos responsables y fuentes patrimoniales. El control automático de formato y enlaces se complementa con una comprobación del contenido citado. Una URL por sí sola no acredita una afirmación. Si faltan pruebas, hay contradicciones sin resolver o la identidad es dudosa, abstenerse y ofrecer aclarar el lugar.
4. Mostrar el texto aceptado con [citas visibles y pulsables](https://developers.openai.com/api/docs/guides/tools-web-search#output-and-citations) junto a cada afirmación. Resolver cada anotación `url_citation` sobre el texto original, desde `start_index` hasta antes de `end_index`. Validar enlaces e índices antes de renderizar. **Escuchar** reproduce ese contenido con síntesis de voz del dispositivo, omitiendo los marcadores. Sin voz local compatible, mantener el texto.

## Preguntas por voz y cámara

**Preguntar** pausa la narración. Antes de **Hablar**, explicar el envío de audio, contexto y vídeo opcional a OpenAI. Si se rechaza el micrófono, ofrecer consulta escrita. Mostrar subtítulos transitorios, tiempo restante y **Terminar sesión**.

| Etapa | Contrato previsto |
|---|---|
| Preparar | La PWA en primer plano configura [WebRTC](https://developers.openai.com/api/docs/guides/voice-webrtc), micrófono y canal de datos. Si se permite vídeo, negociar H.264 con transceptor `sendonly` antes de generar la oferta SDP, sin abrir la cámara. |
| Autorizar | El servidor HTTPS valida origen, pase temporal, identidad confirmada, tamaño de oferta, idempotencia y saldo. Vincula el paseo al pase y permite una sola sesión simultánea. |
| Abrir | Solo el servidor usa la clave de proyecto. Envía la configuración siguiente junto a `transport.type = webrtc` y la oferta en `transport.sdp` a `POST /v1/live/sessions`. |
| Supervisar | Asociar `session.id` a la reserva y abrir el [WebSocket de control](https://developers.openai.com/api/docs/guides/voice-server-controls?api=live) en `/v1/live/sessions/{session_id}/attach`. Aplicar la respuesta SDP y esperar `session.started`. El POST ya inicia la sesión. |

Configuración parcial de la sesión. Añadir el lugar como contexto delimitado y las instrucciones de cada modelo en el servidor.

```json
{
  "session": {
    "model": "gpt-live-1.2",
    "store": false,
    "instructions": "Distingue observaciones de hechos. Delega las consultas factuales y pide aclaración si el lugar es ambiguo.",
    "delegation": {
      "type": "responses",
      "responses": {
        "model": "gpt-6-luna",
        "tools": [{ "type": "web_search" }],
        "tool_choice": "required"
      }
    }
  }
}
```

**Mostrar con la cámara** solicita permiso y conecta la pista con `replaceTrack(track)`. Mantener vista previa e indicador. Al apagar, usar `replaceTrack(null)`, detener la pista y avisar al guía de que la vista ya es histórica. En [cada delegación](https://developers.openai.com/api/docs/guides/live-delegation) Responses puede recibir hasta ocho fotogramas muestreados, incluso alguno reciente tras apagar. Estos fotogramas consumen tokens. El modelo delegado no recibe la pista de vídeo continua. Si se rechaza el permiso de cámara, seguir por voz. No identificar personas ni deducir detalles ilegibles. Para descartar el contexto visual, terminar la sesión.

## Correlación y límites de la voz

- Asociar `session.delegation.created` con sesión, lugar, turno y `delegation.id`. En cada `response.event`, correlacionar `delegation_id` y leer `event.type`. Recoger búsquedas y mensajes de `response.output_item.done`, incluidas las citas de `item.content[].annotations` en los mensajes. El evento final reenviado puede omitir los resultados. Eliminar duplicados por `event_id`.
- Aplicar los controles del primer relato a la tarjeta de fuentes. Nunca trasladar los índices de cita a una paráfrasis oral. Al corregir una pregunta, invalidar el turno y descartar resultados tardíos. Al cambiar de lugar, detener reproducción, cerrar Live y crear un contexto nuevo.
- `required` solo opera cuando Live delega. La voz puede anticiparse a la validación. Para horarios de hoy, precios y cierres usar por defecto la consulta escrita con comprobación previa. Si Live anticipa estos datos sin respaldo, retirar la voz en esa modalidad hasta superar la evaluación. Para exigir respaldo **antes de hablar**, desactivar la salida de audio en directo desde el principio y usar el flujo de consulta directa con lectura local. Si falla la búsqueda o llega `responses_validation_failed`, cerrar Live y ofrecer texto disponible o reintento explícito.

## Cuotas y cierre

Reservar atómicamente **hasta 120 s por conexión y 300 s por paseo**. El [arranque estándar](https://developers.openai.com/api/docs/guides/voice-latency-cost?api=live) carga 15 segundos que se compensan con el uso posterior. No abrir con menos de 15 segundos de saldo. Un reloj del servidor limita la duración. Cada `session.usage.updated` sustituye al total anterior. Presupuestar aparte [búsquedas y tokens](https://developers.openai.com/api/docs/pricing), incluidos los de cámara. Contar las llamadas efectivas por identificador, ya que una pregunta puede generar varias búsquedas.

Al pulsar **Terminar sesión**, ocultar la app, perder supervisión o agotar saldo, cortar captura y reproducción. El servidor solicita el cierre si deja de recibir señales del móvil. Registrar el receptor de `session.closed` antes de enviar `session.close` y [esperar la confirmación](https://developers.openai.com/api/docs/guides/live-conversations) antes de liberar el transporte. Liquidar `usage.seconds` una sola vez. Si vence el plazo, mantener la reserva pendiente de conciliación. No reconectar automáticamente.

Descartar transcripciones al cerrar. Excluir SDP, medios, transcripciones y secretos de los registros. Revisar los [controles de datos](https://developers.openai.com/api/docs/guides/data-residency) de cada servicio. Desactivar la grabación no garantiza retención cero.
