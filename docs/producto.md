# Producto y primera validación

[Inicio](../README.md) · [Experiencia](experiencia.md) · [Plan de entregas](roadmap.md)

## La promesa

«Puedo desviarme del itinerario, detenerme frente a algo que no conozco y descubrir qué tiene de interesante sin buscar entre diez páginas».

El primer público son personas que exploran por libre un centro histórico a pie. Pueden disponer de pocos datos, auriculares o solo la pantalla. La primera interfaz estará en español. Los lugares, sus nombres locales y las fuentes pueden estar en otros idiomas. La unidad de producto es una pregunta sobre un lugar confirmado. Un paseo agrupa esas preguntas según las decisiones del viajero.

**Restricción de producto.** Cualquier persona puede estrenar un destino sin pedir que el equipo lo dé de alta. Ninguna ciudad requiere guiones, grabaciones, plantillas, traducciones, radios de activación propios, listas de dominios elaboradas a mano ni un viaje previo. Si una visita falla, corregir la causa general y añadir un caso de evaluación independiente.

## Una demostración de 90 segundos

| Tiempo propuesto | Lo que hace el viajero | Qué debe demostrar la guía |
|---|---|---|
| 0–15 s | Nombra un monumento que el equipo desconoce o pulsa **Usar mi ubicación** | Mostrar candidatos y distinguir localidades homónimas. Permitir escribir si se deniega el sensor. |
| 15–35 s | Confirma el edificio | Buscar, contrastar y mostrar una pista que le haga levantar la vista, con enlace a la evidencia. Si no queda claro, pedir otro dato. |
| 35–55 s | Pulsa **Escuchar** y cambia de enfoque | Alternar entre un detalle visible y su contexto histórico. Reutilizar solo hechos respaldados. |
| 55–75 s | Pulsa **Preguntar** y pide una explicación más concreta | Detener la locución. Responder por texto o mediante conversación voluntaria. Pedir permiso adicional para cámara. |
| 75–90 s | Guarda el descubrimiento y cambia de sitio | Terminar la conexión, conservar las fuentes elegidas y empezar con contexto limpio. |

Los tiempos describen la demo. Se medirá la latencia real y se presentará el estado de la investigación cuando se prolongue. No simular una respuesta satisfactoria si faltan fuentes.

## H0 · Validar antes de construir

Probar con cinco visitantes independientes. Pedir permiso para tomar notas anónimas. Explicar que una persona simulará la guía buscando en la web, sin presentar la prueba como una integración operativa.

1. Preguntar por la última vez que quisieron saber qué estaban viendo. Dejar que cada persona elija dos lugares de dificultad comparable.
2. En la variante A la persona usa su buscador habitual. En la B el guía recibe el nombre o una descripción, aclara dudas, consulta fuentes en ese momento, cuenta un detalle y muestra la referencia. Alternar el orden entre participantes.
3. Contar intentos, preguntas espontáneas, detalle que recuerdan al final, tiempo de atención a la pantalla y momento de frustración. Preguntar qué elegirían en una tercera parada.
4. Si al menos tres de cinco prefieren la guía y al menos tres recuerdan un detalle correcto, avanzar. Menos de tres preguntas espontáneas aconsejan validar bien la lectura antes de invertir en Live. Si falla el interés, revisar la propuesta y repetir. Son criterios orientativos de diseño, sin inferencias de demanda estadística.

## Alcance por modalidad

| Modalidad | Entrega | Cuándo habla |
|---|---|---|
| Bajo demanda · Reactive | H1 y H2 | A petición. Buscar, confirmar, leer, preguntar y guardar. Predeterminada. |
| Proactiva · Proactive | Experimento H4 | Con permiso, sugerir un punto cuando sea pertinente y esperar confirmación. |
| Documental · Documentary | Experimento H4 | Tras activación, enlazar segmentos con pausas y aceptar interrupciones. Silencio si faltan lugares o fuentes. |

Las modalidades deciden **cuándo** intervenir. Los enfoques deciden **qué** contar. Los dos iniciales son **Explore**, que llama la atención sobre un detalle, e **Historian**, que explica cómo cambió el lugar. Una preferencia como arquitectura o ingeniería ajusta las preguntas, sin exigir un catálogo de voces ni preparar variantes por ciudad.

## Qué se conserva de la visión inicial

| Capacidad | Límite del primer producto y posible ampliación |
|---|---|
| Local | Un dato cultural con respaldo puede formar parte del relato. Ampliar a eventos y establecimientos cuando se puedan verificar en fecha. |
| Navigate | Confirmar lugares y permitir cambiar de parada. Reservar rutas peatonales y tiempos fiables para un proveedor de itinerarios validado. |
| Translator | Tras el piloto, valorar traducción puntual de una placa legible, conservando el original. |
| Photographer | La cámara ayuda a explicar un detalle. Los consejos de encuadre se evaluarán por separado. |
| Adventure | Posible búsqueda de pistas generadas a partir de hechos comprobados. |
| Journal | Guardado local voluntario de visitas. Estudiar exportación de recuerdos elegidos. |
| Social | Considerar costumbres locales con fuentes. Evitar captar conversaciones de terceros. |

Quedan fuera las reservas, una red social, la enseñanza de idiomas, las recetas, el seguimiento permanente y la publicación automática de destinos revisados a mano. La [preparación anticipada](preparacion.md) es opcional, también cuando el viajero improvisa.
