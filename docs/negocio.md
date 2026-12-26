# Coste por paseo y validación comercial

[Inicio](../README.md) · [Prueba antes de construir](producto.md) · [Plan de entregas](roadmap.md)

## Lo que se paga por cada conversación

Tarifa de referencia consultada el 26 de diciembre de 2026 para `gpt-live-1.2`, en USD y antes de impuestos. [Precios de OpenAI](https://developers.openai.com/api/docs/pricing) y [facturación al iniciar WebRTC](https://developers.openai.com/api/docs/guides/voice-latency-cost?api=live). Volver a verificarlos antes de contratar o desplegar. La locución editorial descargada no abre Live.

| Escenario | Voz sin vídeo | Voz con vídeo | Coste Live estimado |
|---|---:|---:|---:|
| Solo guía descargada | 0 s | 0 s | 0,00 USD |
| Una pregunta hablada | 30 s | 0 s | 0,025 USD |
| Una pausa para mirar un detalle | 60 s | 30 s | 0,085 USD |
| Tres consultas de 60 s, cada una con 20 s de cámara | 120 s | 60 s | 0,17 USD |
| Cinco minutos de vídeo repartidos en 120 + 120 + 60 s | 0 s | 300 s | 0,35 USD |
| Comparación teórica de una hora continua, fuera del piloto | 0 s | 3.600 s | 4,20 USD |

Los escenarios suponen aperturas de al menos 15 s, sin tiempo en espera. Coste estimado en USD = (segundos de audio sin vídeo × 0,05 + segundos con vídeo × 0,07) / 60. El vídeo incluye la voz. Al arrancar WebRTC estándar se cargan 15 segundos de voz que se compensan con el uso posterior. Para llamadas muy breves o fallidas usar la liquidación real. No sumar el arranque dos veces. Una sesión silenciada puede seguir consumiendo. Si se activase espera, valorar sus segundos aparte a 0,02 USD/min.

**Presupuesto experimental.** Diez paseos de 0,17 USD suponen 1,70 USD de Live. Agotar cinco minutos de vídeo en cada uno serían 3,50 USD. Para presupuestar una tanda técnica de 36 ensayos de 30 s, tomar 1,26 USD si todo ese tiempo se facturase con vídeo. Reservar inicialmente 10 USD de consumo Live entre pruebas y piloto, con aviso al 70 % y sin aceptar nuevas aperturas si el saldo disponible no cubre la siguiente reserva. Son objetivos de operación. Retrasos de cierre y costes externos pueden alterar el total.

## Economía de una ruta

Separar lo que cuesta producir una ruta de lo que cuesta atender a otro visitante. Registrar en una moneda común el cambio aplicado a cada factura. No se ha supuesto paridad EUR/USD.

| Partida | Cómo medirla |
|---|---|
| Producción inicial | Horas de documentación, campo, locución, revisión y pruebas × coste/hora, más desplazamientos, licencias y material |
| Mantenimiento | Revisiones editoriales y operativas por mes, servidor, copias, dominio y soporte mínimo |
| Variable por visita | Live conciliado, servicios extra, distribución de audio, soporte incremental y comisiones variables |
| Ingreso neto | Precio cobrado menos impuestos aplicables, descuentos y devoluciones. Descontar la comisión una sola vez. |
| Contribución | Ingreso neto por compra menos costes variables de las visitas cubiertas, incluidas las gratuitas que se subsidien |
| Ventas para recuperar la inversión | Redondear hacia arriba (producción + fijos del periodo) / contribución por compra, solo si es positiva |

Ejemplo hipotético para comprobar el cálculo, sin atribuirlo a proveedores. Si el ingreso neto es 4 €, el coste variable completo 1 € y el coste fijo del periodo más la producción asciende a 300 €, quedan 3 € por compra y se necesitan 100 ventas para recuperar 300 €. Sustituir estos importes tras el piloto.

## H3 · Comparar diez paseos con personas nuevas

Invitar a diez visitantes distintos de los de H0. Cada intento empieza al abrir la primera ficha. Registrar también abandonos, errores y permisos rechazados. Alternar cinco personas con la variante de preguntas en la primera fachada y cinco en la segunda. La otra fachada ofrece la misma guía editorial con sus preguntas preparadas. La tercera permite elegir. Alternar por separado el orden de los edificios para reducir el efecto de cada lugar. No preguntarles qué esperan de una IA antes de probar.

| Indicador | Definición | Umbral orientativo para avanzar |
|---|---|---|
| Visita completada | Marcar al menos dos paradas visitadas y abrir el resumen, sobre diez inicios | Al menos 7 de 10 |
| Valor de conversar | Escoger la variante con preguntas para la tercera parada y explicar qué aportó, sobre diez inicios | Al menos 6 de 10 |
| Recuerdo | Mencionar un detalle correcto al final sin volver a mirar la ficha | Al menos 7 de 10 |
| Molestia | Reportar una interrupción indeseada o necesidad de mirar la pantalla constantemente | Como máximo 2 de 10 |
| Coste | Uso Live conciliado por paseo. Informar también mediana, máximo y número de incidentes | Objetivo medio de hasta 0,20 USD. Investigar cada caso por encima de 0,35 USD. |
| Confianza | Afirmaciones históricas falsas confirmadas, captura involuntaria o sesión fuera de control | Cero. Detener la función afectada y reevaluar. |

Al finalizar, preguntar qué contarían a un amigo, cuándo preferían silencio y qué usarían en la siguiente ciudad. Registrar en una hoja anónima variante, inicio, paradas, elección, pregunta espontánea sí/no, recuerdo, molestia, ayuda requerida y abandono. Reunir por separado los totales de coste sin enlazar identidades.

Avanzar a H4 si se cumplen los umbrales y se supera [QA](pruebas.md). Si se recuerda la visita pero la conversación no aporta, probar vender el paseo descargable. Si hay interés y el gasto es alto, acotar vídeo y repetir. Si ninguna variante aporta, detener la ampliación. Diez paseos orientan una decisión de diseño, sin demostrar demanda estadística ni rentabilidad.

## H4 · Precio y distribución

- **Visitante independiente.** Probar con dos grupos nuevos de diez una descripción idéntica salvo el precio propuesto, 3,99 € o 6,99 € por paseo descargable con preguntas limitadas. Mostrar de antemano «Prueba de interés, sin cobro». Usar un botón para solicitar el siguiente piloto y contar solicitudes frente a exposiciones. No pedir datos de contacto en esta etapa.
- **Alojamientos del centro.** Enseñar la demo a tres recepciones interesadas y proponer un código de prueba limitado. Medir si acuerdan probarlo y si derivan visitas. Registrar el esfuerzo de soporte y los usos por código agregado.
- **Decisión provisional.** Con al menos tres solicitudes de diez en una variante o un alojamiento dispuesto a pilotar, y contribución estimada positiva, diseñar una prueba de pago. Si no se alcanza, entrevistar antes de producir otra ruta. Un clic o un acuerdo verbal no son una venta. Una oferta comercial requiere revisar facturación, condiciones, soporte, privacidad y derechos de distribución.
