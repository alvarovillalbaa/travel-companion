# Coste y validación de una guía bajo demanda

[Inicio](../README.md) · [Plan de entregas](roadmap.md) · [Control de consumo](operacion.md) · [Pruebas](pruebas.md)

## Presupuesto reproducible

El coste por destino deja de incluir la producción obligatoria de rutas y audios. Ahora importa el coste de contestar, incluida la investigación que no acaba en una visita útil.

Tarifas de referencia de [OpenAI](https://developers.openai.com/api/docs/pricing) consultadas el 27 de diciembre de 2026 en USD, sin impuestos. Verificar de nuevo antes de activar pagos. Los importes de modelo corresponden a GPT-6 Luna estándar en contexto corto sin descuento por caché.

| Concepto | Tarifa de referencia |
|---|---:|
| Voz Live sin vídeo | 0,05 USD/min |
| Voz Live con vídeo incluido | 0,07 USD/min |
| Espera Live, si se configura | 0,02 USD/min |
| Herramienta web_search | 10 USD por 1.000 búsquedas facturables |
| Entrada de GPT-6 Luna | 0,10 USD por millón de tokens |
| Salida de GPT-6 Luna | 0,50 USD por millón de tokens |

Contar los tokens que aporta la búsqueda y el contexto audiovisual delegado según el uso real. Evitar duplicarlos si ya están en el total devuelto por el proveedor. Registrar por separado búsqueda directa, verificación, preguntas delegadas, preparación y anticipación descartada. Una pregunta puede dar lugar a varias búsquedas.

```text
live_usd = (audio_s × 0,05 + video_s × 0,07 + espera_s × 0,02) / 60
busqueda_usd = llamadas_facturables × 0,01
modelo_usd = (entrada × 0,10 + salida × 0,50) / 1.000.000
coste_variable = live_usd + busqueda_usd + modelo_usd + lugares + otros_servicios
```

En la fórmula los intervalos son excluyentes. El [inicio estándar de WebRTC](https://developers.openai.com/api/docs/guides/voice-latency-cost?api=live) carga 15 segundos de voz que se compensan con el uso posterior. Para llamadas breves, fallidas o reconectadas, conciliar el uso facturado. Un micrófono silenciado puede seguir generando coste. La narración por síntesis local no abre una sesión Live.

## Ejemplos de gasto en OpenAI

Supuestos ilustrativos, no mediciones. Los ejemplos no incluyen espera, proveedor de lugares, infraestructura ni otros servicios. Las sesiones activas son de al menos 15 s. En el último escenario se reparte el tiempo entre varias conexiones.

| Escenario | Solo voz / vídeo (s) | Búsquedas | Tokens entrada / salida | Subtotal USD |
|---|---:|---:|---:|---:|
| Relectura local sin investigación | 0 / 0 | 0 | 0 / 0 | 0,0000 |
| Lugar nuevo con texto y síntesis local | 0 / 0 | 2 | 10.000 / 600 | 0,0213 |
| Visita con preguntas y cámara breve | 60 / 30 | 4 | 20.000 / 1.200 | 0,1276 |
| Paseo con tres lugares y conversación | 120 / 60 | 8 | 40.000 / 2.400 | 0,2552 |
| Cinco minutos con vídeo y más consultas | 0 / 300 | 12 | 60.000 / 4.000 | 0,4780 |

**Para diez paseos con el cuarto patrón se estiman 2,552 USD de OpenAI.** Los cinco minutos máximos de Live equivalen a 0,35 USD de vídeo continuo, sin incluir búsquedas ni tokens. No usar esa cifra como tope de todo el paseo.

Para prever H2, 36 ensayos de 30 s con vídeo, dos búsquedas y 10.000/600 tokens por ensayo sumarían 2,0268 USD. Es un supuesto de presupuesto. Los ensayos simulados no consumen API. Proponer un presupuesto interno inicial de 10 USD para el conjunto de pruebas de OpenAI, aviso al 70 % y rechazo de solicitudes que no quepan en el saldo reservado. Este documento no activa gasto. Medir y reservar por separado mapas, red y alojamiento. Si una tarifa es desconocida, marcar el coste como incompleto.

## H3 · Diez paseos

Reclutar diez visitantes distintos de H0 y usar al menos dos localidades. Cada persona elige su primer lugar. Contar desde que inicia la búsqueda, incluidos abandonos, permisos denegados y falta de cobertura. Alternar el orden de dos experiencias comparables, cinco participantes en cada orden. A ofrece relato con fuentes, voz local y preguntas escritas. B añade conversación en directo. Ofrecer elección en una tercera parada. Sin inducir preguntas ni filmar al participante.

| Métrica | Criterio propuesto de avance |
|---|---|
| Cobertura | Al menos 8/10 primeros lugares identificados con un relato correcto y comprobable. Informar motivos de fallo. |
| Utilidad | Al menos 7/10 completan dos paradas y recuerdan un detalle correcto. |
| Preferencia por Live | Al menos 6/10 lo eligen en la tercera parada y explican por qué. |
| Distracción | Como máximo 2/10 señalan interrupciones molestas o necesidad permanente de mirar la pantalla. |
| Coste | Objetivo medio de hasta 0,30 USD de gasto variable por intento. Medir también coste total dividido por paseos útiles, mediana, máximo y búsquedas por relato. |
| Confianza | Cero hechos inventados confirmados, capturas inesperadas y sesiones fuera de control. Retirar la capacidad afectada si ocurre. |

Publicar resultados agregados por variante y número de intentos. Informar por separado coste medio de obtener un relato con caché vacía y latencia hasta la primera frase útil. Si Live no aporta, mantener la consulta escrita y lectura local. Si el coste es alto, reducir búsquedas redundantes y vídeo y repetir. Si falla la cobertura, mejorar identificación y evidencia antes de anticipar más destinos. Diez paseos orientan decisiones sin demostrar demanda estadística.

## H4 · Hipótesis comercial

Probar una visita con presupuesto transparente y un pase para varias paradas sin exigir catálogo de ciudades. Mostrar a dos grupos nuevos de diez personas la misma oferta de paseo con preguntas limitadas a 3,99 € o 6,99 €. Señalar que se estudia el interés y no se cobra. Comparar solicitudes frente a exposiciones. Mostrar el mismo producto a tres alojamientos y medir si aceptarían probar un enlace de acceso para huéspedes, sin encargarles contenidos.

Con al menos tres solicitudes de diez en una variante o un alojamiento dispuesto a pilotar, y contribución estimada positiva, diseñar una prueba de pago. **Las solicitudes no son ventas.** Restar del ingreso neto por compra los costes variables, comisiones y uso gratuito subvencionado. Convertir divisas a una moneda común con fecha y tipo observado. Para estimar ventas de equilibrio, dividir los fijos del periodo y el desarrollo a recuperar entre la contribución positiva y redondear hacia arriba. Revisar costes por idioma, disponibilidad de fuentes y soporte antes de ampliar.
