# Piloto sin catálogo

[Inicio](../README.md) · [Pruebas](pruebas.md) · [Criterios de producto](producto.md)

**Condición para dar por válida la primera entrega.** Un visitante debe poder elegir un lugar que el equipo no conozca, oír un relato con fuentes y repetir la operación en otro país sin cambiar código, instrucciones, contenido, configuración ni despliegue. Los ejemplos de este documento son material de evaluación. Nunca se servirán como respuestas alternativas ni se incluirán en el contexto del agente.

## Prueba de destino nuevo · #14

1. Congelar la versión de aplicación, instrucciones y configuración. Verificar que la compilación, el índice de datos y los ejemplos del modelo excluyen este documento, las respuestas esperadas y el historial de pruebas.
2. Elegir en ese momento dos localidades diferentes, al menos una en otro país, con un punto de interés documentado en cada una. Añadir un nombre repetido y un lugar difícil de documentar. Quien evalúa no aporta enlaces al guía.
3. Abrir la aplicación en un navegador limpio, sin GPS y con la caché del servicio aislada y vacía. Buscar, confirmar y escuchar. Registrar las peticiones de búsqueda efectuadas. Repetir con la segunda localidad en las mismas condiciones.
4. Contrastar las citas tras cada consulta y buscar una referencia independiente para comprobar los hechos. Registrar separadamente una identidad incorrecta, una afirmación sin respaldo y una abstención fundada. Volver a consultar para observar una reutilización válida.
5. Con un homónimo, esperar desambiguación. Con evidencia insuficiente, exigir un límite explícito. Repetir con posición autorizada imprecisa y con pérdida de red tras guardar.

**Aprobación.** Las dos visitas documentadas deben funcionar en frío. Cero hechos inventados y ninguna intervención del equipo para habilitar el destino. La abstención es la salida correcta para un lugar sin documentación, pero no cuenta como visita resuelta. Si el sistema falla, corregir el componente común y repetir con lugares inéditos. No incorporar una excepción municipal.

| Versión | Entrada pública | Caché inicial | ¿Identidad correcta? | Hechos y citas comprobados | Tiempo | Coste | Resultado |
|---|---|---|---|---|---|---|---|
| Pendiente | Elegir al probar | Vacía | — | — | — | — | Sin ejecutar |

## Controles de Cartagena · #2

La [matriz de factualidad](../tests/factualidad/README.md) codifica estas preguntas y añade homónimos, falta de evidencia y destinos fuera de España. El [control de aislamiento](../tests/factualidad/README.md#congelar-y-probar-destinos-nuevos) permite congelar las cuatro exportaciones antes de seleccionar otros lugares.

El paseo original *Tres fachadas, tres pistas* aporta respuestas contrastables para detectar regresiones. No hace falta visitar Cartagena para abrir otro destino. Los [guiones anteriores](https://github.com/alvarovillalbaa/travel-companion/blob/0e4b6a863088282cfb246cd3f422f1c5eae77829/docs/piloto.md) quedan en el historial del proyecto.

### Palacio Consistorial

- **Pregunta.** ¿Qué forma tiene la planta del edificio? Se espera una planta triangular y fachadas diferentes. La construcción del edificio actual se sitúa entre 1900 y 1907.
- **Prueba visual.** Una cúpula por sí sola no distingue el Palacio del Gran Hotel. Pedir el nombre o una vista más amplia del pórtico sin afirmar que el visitante ya está allí.

Fuentes · [Turismo de la Región de Murcia, Palacio Consistorial](https://www.turismoregiondemurcia.es/es/monumento/palacio-consistorial-350/) documenta la plaza, las fechas, la autoría y el pórtico. El [itinerario municipal, parada 08](https://turismo.cartagena.es/itinerario_modernista.asp) confirma la planta y las fachadas.

### Casa Cervantes

- **Pregunta.** ¿Quién diseñó la casa de Calle Mayor, 13? Se espera Víctor Beltrí. Los miradores blancos son una pista contrastable para la maqueta.
- **Prueba visual.** Se documentan temas de comercio, industria y minería. Evitar asignar significado a una figura específica sin evidencia adicional.

Fuentes · [Turismo de la Región de Murcia, Casa Cervantes](https://www.turismoregiondemurcia.es/es/monumento/casa-cervantes-7896/) identifica la dirección y el arquitecto. El [itinerario municipal, parada 09](https://turismo.cartagena.es/itinerario_modernista.asp) describe los miradores, las dimensiones y la decoración.

### Gran Hotel

- **Pregunta.** ¿Cuándo abrió? Se espera 1916. Distinguir de 1907, inicio de las obras por Tomás Rico. Si preguntan por la Casa Cervantes, precisar que Víctor Beltrí se incorporó al proyecto del Gran Hotel con posterioridad.
- **Prueba de conversación.** Cambiar de pregunta a mitad de respuesta. Verificar que no se mezclan las fechas, no se mantienen dos locuciones y se puede regresar a la frase pausada.

Fuentes · [Turismo de la Región de Murcia, Gran Hotel](https://www.turismoregiondemurcia.es/es/monumento/gran-hotel-7894/) recoge la calle, el encargo y la cronología. El [itinerario municipal, parada 06](https://turismo.cartagena.es/itinerario_modernista.asp) describe la rotonda, la cúpula y los colores.

Los ensayos presenciales sirven para medir ruido, atención al teléfono, facilidad de corregir errores y latencia. Solo se anotan resultados agregados y hechos sobre los lugares públicos. La interfaz y las pruebas de campo siguen pendientes.
