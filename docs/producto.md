# Producto y primera validación

[Inicio](../README.md) · [Paseo de prueba](piloto.md) · [Experiencia](experiencia.md) · [Roadmap](roadmap.md)

## Una pregunta que cambia el paseo

Un viajero que visita una ciudad por libre se detiene frente al Gran Hotel. Acaba de ver la Casa Cervantes y quiere saber si participó el mismo arquitecto. El guía puede relacionar los edificios, mostrar en qué ficha se basa y dejar que el visitante retome el relato sin buscar otro artículo.

**Primer público propuesto.** Visitantes hispanohablantes que exploran a pie un centro histórico, disponen de una franja corta entre otros planes y suelen alternar entre mapas, placas y búsquedas. Pueden tener cobertura irregular, auriculares o solo la pantalla. Su objetivo es salir del paseo habiendo descubierto algo que puedan enseñar a otra persona.

**Hipótesis.** Un relato breve que dirige la mirada hacia un detalle reconocible genera curiosidad. Permitir una pregunta en ese instante debería mejorar el recuerdo del lugar y la preferencia por la experiencia sin aumentar la atención al teléfono.

## Demostración de 90 segundos

| Tiempo orientativo | Acción del visitante | Respuesta esperada |
|---|---|---|
| 0–15 s | Abre la ruta descargada, rechaza el GPS y elige Casa Cervantes | Aparecen Calle Mayor, 13 y los dos enfoques. No se piden permisos adicionales. |
| 15–30 s | Pulsa Explore y levanta la vista | Escucha la pista sobre los miradores blancos. El texto sigue disponible. |
| 30–55 s | Pulsa Preguntar y, tras aceptar el micrófono, pregunta «¿Quién la diseñó?» | El relato se detiene. El guía responde «Víctor Beltrí» y muestra la fuente. |
| 55–75 s | Enseña un adorno y pregunta «¿Esto representa la minería?» | Si la ficha solo confirma el tema general, evita atribuirlo a esa figura. Se puede apagar la cámara de inmediato. |
| 75–90 s | Termina la sesión y vuelve al relato | Continúa en la frase pendiente. No queda una conexión activa. |

Los tiempos son objetivos de demostración. La persona puede seguir por texto con las preguntas preparadas. Si falla una fase, la demo permite mostrar esa alternativa.

## Antes de programar la voz · H0

Reclutar cinco visitantes independientes que no conozcan las tres paradas. Pedir permiso para tomar notas anónimas. Explicar que una persona simulará las respuestas con las fichas. Sin grabaciones ni fingir que el prototipo ya usa IA.

1. Preguntar por su última visita, qué consultaron, en qué punto dejaron de mirar el móvil y si pagaron por alguna guía. Recoger comportamiento pasado antes de explicar la idea.
2. Probar dos paradas comparables. En A se ofrece relato y ficha con preguntas. En B se ofrece lo mismo y la opción de preguntar al guía. Rotar edificio y orden, tres participantes A→B y dos B→A. No inducir la pregunta de la demostración.
3. Anotar pregunta espontánea, detalle recordado al final, necesidad de ayuda y momento en que la experiencia estorbó. Preguntar qué elegirían para una tercera parada y por qué.
4. **Seguir con voz** si al menos tres de cinco hacen una pregunta espontánea relacionada con algo visible y al menos tres eligen B. Si solo usan la ficha, mejorar el contenido y repetir con otro grupo. Si tampoco encuentran un detalle a partir del guion, revisar primero el guion o detener el piloto.

Es una señal cualitativa para decidir qué construir. El tamaño de la muestra impide estimar demanda de mercado. La [prueba posterior](negocio.md) usará la tecnología real y participantes distintos.

## Alcance por modo

| Modo | Primera entrega o condición para incorporarlo |
|---|---|
| Explore | En H1, un detalle visible por parada, pista verbal, texto y control de reproducción. |
| Historian | En H1, contexto histórico breve con fuente. En H2, preguntas en directo con los mismos límites editoriales. |
| Local | Tras el piloto, probar una costumbre vinculada a un lugar y revisada por alguien de la zona. |
| Navigate | En H1, sugerir la parada cercana con confirmación. Si se pierde gente, valorar abrir un mapa externo a petición. No calcular cruces ni rutas seguras. |
| Translator | Si lo piden visitantes, ensayar la traducción puntual de una placa con el original a la vista. |
| Photographer | Si hay demanda, proponer un encuadre del edificio desde el lugar donde el visitante ya está parado. |
| Adventure | Si falta motivación para continuar, probar una pista opcional que conecte dos paradas sin invadir espacios privados. |
| Journal | En H1, resumen local de paradas. Después, permitir exportar recuerdos elegidos por el viajero. |
| Social | Si hay interés, explicar una costumbre o una fórmula de cortesía local. Evitar escuchar conversaciones ajenas. |

Las voces temáticas de historiador, arquitecto, ingeniero, fotógrafo, gastrónomo o residente se ensayarían como variantes editoriales. En el piloto bastan dos enfoques y una misma voz. La personalización se limita al enfoque, la parada confirmada y el progreso de ese paseo.

Quedan fuera la enseñanza de idiomas, las recetas, las reservas, el seguimiento permanente, una red social, las cuentas obligatorias y la generación automática de ciudades sin revisión. Elegir una sola ampliación tras H4.
