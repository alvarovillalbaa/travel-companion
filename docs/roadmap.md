# Plan de entregas · guía bajo demanda

[Inicio](../README.md) · [Estado en GitHub](https://github.com/alvarovillalbaa/travel-companion/issues) · [Pruebas](pruebas.md)

**Revisión del 27 de diciembre de 2026.** El criterio central es poder investigar un lugar elegido después de compilar la aplicación. Esta revisión sustituye el [plan de catálogo y locuciones por ciudad](https://github.com/alvarovillalbaa/travel-companion/blob/0e4b6a863088282cfb246cd3f422f1c5eae77829/docs/roadmap.md). Las tareas 1–14 conservan sus identificadores y cambian de alcance. Las tareas 15–17 cubren preparación automática, anticipación y documental.

## Qué construir primero

1. **Validar sin catálogo.** Mientras una persona prueba con visitantes si sirve investigar un sitio sobre la marcha, otra puede definir las respuestas de referencia que el agente nunca recibirá.
2. **Demostrar la visita mínima.** Preparar acceso y gasto, resolver lugares y construir investigación web en paralelo. Unir las dos piezas en el móvil, leer el texto con voz local y demostrar el flujo en dos destinos inéditos.
3. **Añadir conversación.** Medir el beneficio de GPT-Live y de la cámara sobre una guía que ya funciona por texto. Evaluar cada función por separado antes de habilitarla.
4. **Decidir con evidencia.** Probar en campo, estimar coste real y ampliar solo las modalidades que merezcan la inversión.

## Fases y condiciones de salida

| Fase | Entrega observable | Decisión para avanzar | Jornadas |
|---|---|---|---:|
| H0 · Validación | Cinco demostraciones y control independiente | Aplicar los [criterios de producto](producto.md). Sin interés, ajustar antes de continuar. | 3 |
| H1 · Primera visita | Buscar, confirmar, investigar, citar, escuchar y guardar | Pasar [la prueba en frío](piloto.md) sin preparar ninguna ciudad. Sin ella no se invierte en Live. | 13 |
| H2 · Conversación | Preguntas escritas y por voz, vídeo opcional, control de cuotas | Cumplir [QA](pruebas.md). Retirar capacidades fallidas y volver a evaluar el conjunto habilitado. | 7,5 |
| H3 · Piloto limitado | Despliegue reversible y diez intentos de paseo | Medir utilidad, cobertura y gasto completo según [validación](negocio.md). | 4,5 |
| H4 · Opciones | Precio, preparación offline, modo proactivo y documental | Elegir experimentos según H3. El documental presupone los dos experimentos técnicos previos. | 9,5 |

Estimación inicial de una persona en jornadas efectivas. **16 hasta la visita mínima, 28 hasta el piloto incluido, 37,5 si se eligen todas las ampliaciones.** Sin fechas comprometidas, esperas por participantes ni contingencias. Revisar la previsión tras H0, la primera búsqueda documentada y la primera sesión Live real.

## Trabajo y dependencias

El orden de la tabla es de ejecución. La numeración refleja la creación original de los issues. Cada enlace de tarea lleva a criterios de aceptación y evidencia de cierre.

| Issue | Fase | Entrega y especificación | Depende de | Jornadas |
|---|---|---|---|---:|
| [#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) | H0 | [Validar con cinco viajeros una guía que investiga al momento](producto.md) | Libre | 1,5 |
| [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) | H0 | [Convertir Cartagena en control de calidad y definir casos sin catálogo](piloto.md) | Libre | 1,5 |
| [#7](https://github.com/alvarovillalbaa/travel-companion/issues/7) | H1 | [Configurar acceso, límites de consumo y trazabilidad mínima](operacion.md) | [#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) | 2 |
| [#6](https://github.com/alvarovillalbaa/travel-companion/issues/6) | H1 | [Resolver lugares por nombre o proximidad con permiso](arquitectura.md) | [#7](https://github.com/alvarovillalbaa/travel-companion/issues/7) | 2 |
| [#3](https://github.com/alvarovillalbaa/travel-companion/issues/3) | H1 | [Investigar el lugar con Responses y web_search y validar cada fuente](investigacion.md) | [#7](https://github.com/alvarovillalbaa/travel-companion/issues/7) | 3 |
| [#4](https://github.com/alvarovillalbaa/travel-companion/issues/4) | H1 | [Abrir la guía en cualquier destino y guardar visitas en el móvil](experiencia.md) | [#3](https://github.com/alvarovillalbaa/travel-companion/issues/3) · [#6](https://github.com/alvarovillalbaa/travel-companion/issues/6) | 2,5 |
| [#5](https://github.com/alvarovillalbaa/travel-companion/issues/5) | H1 | [Narrar el resultado con una voz local y controles accesibles](experiencia.md) | [#4](https://github.com/alvarovillalbaa/travel-companion/issues/4) | 2 |
| [#14](https://github.com/alvarovillalbaa/travel-companion/issues/14) | H1 | [Demostrar que un destino nuevo funciona sin preparación por ciudad](piloto.md) | [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) · [#5](https://github.com/alvarovillalbaa/travel-companion/issues/5) | 1,5 |
| [#8](https://github.com/alvarovillalbaa/travel-companion/issues/8) | H2 | [Conversar con GPT-Live y delegar búsquedas en Responses](voz.md) | [#5](https://github.com/alvarovillalbaa/travel-companion/issues/5) · [#14](https://github.com/alvarovillalbaa/travel-companion/issues/14) | 3 |
| [#9](https://github.com/alvarovillalbaa/travel-companion/issues/9) | H2 | [Usar la cámara como pista visual voluntaria](voz.md) | [#8](https://github.com/alvarovillalbaa/travel-companion/issues/8) | 2 |
| [#10](https://github.com/alvarovillalbaa/travel-companion/issues/10) | H2 | [Evaluar identidad, citas, turnos y costes en móviles](pruebas.md) | [#8](https://github.com/alvarovillalbaa/travel-companion/issues/8) · [#9](https://github.com/alvarovillalbaa/travel-companion/issues/9) · [#14](https://github.com/alvarovillalbaa/travel-companion/issues/14) | 2,5 |
| [#11](https://github.com/alvarovillalbaa/travel-companion/issues/11) | H3 | [Ensayar despliegue privado, retirada y recuperación](operacion.md) | [#10](https://github.com/alvarovillalbaa/travel-companion/issues/10) | 1,5 |
| [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | H3 | [Evaluar diez paseos con destinos elegidos por visitantes](negocio.md) | [#11](https://github.com/alvarovillalbaa/travel-companion/issues/11) | 3 |
| [#13](https://github.com/alvarovillalbaa/travel-companion/issues/13) | H4 | [Validar precio por uso y distribución sin producir rutas](negocio.md) | [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | 2 |
| [#15](https://github.com/alvarovillalbaa/travel-companion/issues/15) | H4 | [Preparar un paseo dinámico para usarlo sin cobertura](preparacion.md) | [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | 3 |
| [#16](https://github.com/alvarovillalbaa/travel-companion/issues/16) | H4 | [Ensayar avisos proactivos y anticipar la siguiente parada](preparacion.md) | [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | 2 |
| [#17](https://github.com/alvarovillalbaa/travel-companion/issues/17) | H4 | [Probar un relato documental que se adapte al recorrido](preparacion.md) | [#15](https://github.com/alvarovillalbaa/travel-companion/issues/15) · [#16](https://github.com/alvarovillalbaa/travel-companion/issues/16) | 2,5 |

## Cómo sustituir lo anterior

| Dependencia anterior | Cambio que se debe comprobar |
|---|---|
| Paquete editorial obligatorio y manifiesto por ruta | El arranque funciona con almacenamiento vacío. El único paquete opcional se crea al pedir una descarga. |
| Índice cerrado de respuestas y `consultarFicha` | La consulta obtiene evidencia nueva por web. Un dominio sin información no desencadena afirmaciones inventadas. |
| Audios pregrabados | Lectura del texto respaldado y Live opcional para hablar. El navegador sin voz compatible sigue mostrando el texto. |
| GPS calibrado parada a parada | Resolver candidatos a partir del nombre o una zona autorizada y dejar confirmar. |
| Expansión mediante altas de ciudades | Destinos inéditos después de congelar versión. Medir cobertura y corregir el sistema común. |

El repositorio anterior contenía planificación y una maqueta. No hay un catálogo de producción ni una base de usuarios que migrar. El historial conserva el trabajo anterior. GitHub Issues mantiene el estado de cada entrega.

## Cierre

Adjuntar en cada issue versión, comprobaciones, resultados, limitaciones, coste real si lo hubo y enlace a la revisión correspondiente. No publicar datos de visitantes. Cerrar solo lo que se haya reproducido. Si una capacidad se descarta, anotar el motivo y ajustar explícitamente las dependencias afectadas. Una tarea de evaluación puede documentar una decisión de parada sin que la función quede aprobada.
