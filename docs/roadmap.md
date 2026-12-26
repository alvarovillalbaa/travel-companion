# Plan de entregas

[Inicio](../README.md) · [Issues en GitHub](https://github.com/alvarovillalbaa/travel-companion/issues) · [Pruebas](pruebas.md)

Cada fila enlaza al trabajo y a su especificación. GitHub Issues recoge el estado real. Las cifras son estimaciones en jornadas efectivas de una persona, sin fechas comprometidas, contratación externa ni tiempos de espera para captar viajeros. Reestimar tras H0 y tras la primera llamada en móvil.

## Hitos y decisiones

| Hito | Resultado que se puede enseñar | Criterio para avanzar | Jornadas |
|---|---|---|---:|
| H0 · Probar la idea | Dos versiones de una parada, una con guía humana que responde y otra con ficha estática | Umbral de [producto](producto.md) y revisión presencial. Si falla, revisar la propuesta antes de financiar la voz. | 3,5 |
| H1 · Paseo descargable | Tres fichas, seis locuciones, fuentes y selección manual. Proximidad opcional. | Recorrido sin red ni sensores, con recuperación de progreso. Solo activar GPS donde pase la prueba. | 9 |
| H2 · Conversación | Pregunta, consulta con fuente, cámara voluntaria y regreso al relato | Matriz técnica por función aprobada en dos móviles. Si falla la cámara, repetir la evaluación con voz sola. | 10,5 |
| H3 · Piloto privado | Despliegue reversible y diez intentos medidos | Decisión documentada según [validación](negocio.md). Ningún fallo crítico abierto. | 4,5 |
| H4 · Expansión condicional | Estudio de precio, canal y borrador de otra ruta | Continuar solo con indicios de demanda y margen plausible. | 4 |

**Hasta el piloto, 27,5 jornadas.** Con H4 serían 31,5. Si se reserva un 20 % adicional para incidencias de móviles, las 27,5 pasan a 33 jornadas. El coste de crear el contenido y visitarlo vuelve a aparecer en cada destino. El código de la guía debe ser común.

## Orden de trabajo

[#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) y [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) pueden comenzar a la vez. Tras el paquete editorial, la rama de cliente y la del servidor pueden avanzar en paralelo si hay dos personas. La tabla expresa dependencias técnicas. La inversión en voz sigue condicionada al resultado de H0.

| Issue | Hito | Entrega | Depende de | Jornadas |
|---|---|---|---|---:|
| [#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) | H0 | [Validar la visita guiada con cinco viajeros](producto.md) | Libre | 2 |
| [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) | H0 | [Recorrer y contrastar las tres fachadas de Cartagena](piloto.md) | Libre | 1,5 |
| [#3](https://github.com/alvarovillalbaa/travel-companion/issues/3) | H1 | [Definir y validar el paquete editorial de Cartagena](arquitectura.md) | [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) | 2 |
| [#4](https://github.com/alvarovillalbaa/travel-companion/issues/4) | H1 | [Construir el paseo manual y la descarga sin conexión](experiencia.md) | [#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) · [#3](https://github.com/alvarovillalbaa/travel-companion/issues/3) | 3 |
| [#5](https://github.com/alvarovillalbaa/travel-companion/issues/5) | H1 | [Narrar Explore e Historian con controles accesibles](experiencia.md) | [#4](https://github.com/alvarovillalbaa/travel-companion/issues/4) | 2 |
| [#6](https://github.com/alvarovillalbaa/travel-companion/issues/6) | H1 | [Sugerir paradas por proximidad sin enviar el GPS](arquitectura.md) | [#2](https://github.com/alvarovillalbaa/travel-companion/issues/2) · [#4](https://github.com/alvarovillalbaa/travel-companion/issues/4) | 2 |
| [#7](https://github.com/alvarovillalbaa/travel-companion/issues/7) | H2 | [Preparar el servidor de acceso, fichas y cuotas](arquitectura.md) | [#1](https://github.com/alvarovillalbaa/travel-companion/issues/1) · [#3](https://github.com/alvarovillalbaa/travel-companion/issues/3) | 3 |
| [#8](https://github.com/alvarovillalbaa/travel-companion/issues/8) | H2 | [Conectar una pregunta de voz con la ficha activa](voz.md) | [#5](https://github.com/alvarovillalbaa/travel-companion/issues/5) · [#7](https://github.com/alvarovillalbaa/travel-companion/issues/7) | 3 |
| [#9](https://github.com/alvarovillalbaa/travel-companion/issues/9) | H2 | [Mostrar un detalle con cámara bajo demanda](voz.md) | [#8](https://github.com/alvarovillalbaa/travel-companion/issues/8) | 2 |
| [#10](https://github.com/alvarovillalbaa/travel-companion/issues/10) | H2 | [Evaluar fuentes, interrupciones y fallos antes de invitar viajeros](pruebas.md) | [#6](https://github.com/alvarovillalbaa/travel-companion/issues/6) · [#9](https://github.com/alvarovillalbaa/travel-companion/issues/9) | 2,5 |
| [#11](https://github.com/alvarovillalbaa/travel-companion/issues/11) | H3 | [Ensayar el despliegue privado y la retirada de funciones](operacion.md) | [#10](https://github.com/alvarovillalbaa/travel-companion/issues/10) | 1,5 |
| [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | H3 | [Medir diez paseos de campo y decidir el alcance siguiente](negocio.md) | [#11](https://github.com/alvarovillalbaa/travel-companion/issues/11) | 3 |
| [#13](https://github.com/alvarovillalbaa/travel-companion/issues/13) | H4 | [Validar interés de pago y distribución local](negocio.md) | [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) | 2 |
| [#14](https://github.com/alvarovillalbaa/travel-companion/issues/14) | H4 | [Preparar una segunda ruta y decidir si ampliar el catálogo](producto.md) | [#12](https://github.com/alvarovillalbaa/travel-companion/issues/12) · [#13](https://github.com/alvarovillalbaa/travel-companion/issues/13) | 2 |

## Cómo cerrar una entrega

1. **Producto y contenido** mantienen el guion, la decisión del experimento y las fuentes de los datos. **Ingeniería** posee cliente, servicio y pruebas automáticas. **QA de campo** contrasta lo que ocurre en móvil. Son responsabilidades que puede asumir una persona.
2. Abrir una rama por entrega, enlazar el issue, documentar cambios observables, pruebas, coste si consume API y cómo revertir. No incluir material privado de visitantes.
3. En el issue, adjuntar la evidencia indicada y marcar criterios reproducidos. Si se aplaza una función, dejar explícitos el motivo y el comportamiento alternativo. Abrir una incidencia por cada defecto reproducible con versión, dispositivo, resultado esperado y obtenido.
4. Cerrar el hito con un resumen de qué funcionó, qué sigue desactivado y qué evidencia cambiaría la decisión. Si se elimina la voz, recalcular tareas y esfuerzo antes de comprometer H2 o H3.

## Después de Cartagena

Cada destino debe superar las mismas comprobaciones editoriales, de permisos y de campo antes de figurar como disponible. Se propone considerar una segunda ruta en la misma ciudad para aislar el coste de producir contenido. Roma o Lisboa servirían después para medir si el proceso se traslada bien a otro idioma y a otras fuentes locales. No hay fechas ni ciudades adicionales comprometidas.
