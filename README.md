# Travel Companion

**Abre la guía donde estés, confirma qué tienes delante y escucha su historia.** El viajero puede interrumpir, enseñar un detalle con la cámara y preguntar de dónde sale una afirmación.

[Plan de entregas](docs/roadmap.md) · [Cómo investiga la guía](docs/investigacion.md) · [Tareas en GitHub](https://github.com/alvarovillalbaa/travel-companion/issues)

![Maqueta. Búsqueda libre o ubicación opcional, relato con fuente y conversación con la cámara apagada.](docs/pantallas.svg)

**Plan vigente · 27 de diciembre de 2026.** El proyecto está en diseño. La maqueta es estática. La aplicación, las integraciones y las pruebas de campo están pendientes.

## Qué cambia

La guía se construye alrededor de una consulta. El primer destino lo elige el viajero. Para añadir otro debe bastar con volver a buscar, sin crear ficheros, grabar audio, cambiar instrucciones ni desplegar una versión nueva. El diseño admite destinos de cualquier país. Poder contar una historia depende de que haya evidencia suficiente para ese lugar.

| Antes | Ahora |
|---|---|
| Elegir una de las fachadas publicadas | Escribir un lugar o elegir entre candidatos cercanos |
| Crear y revisar una ruta por ciudad | Identificar el lugar, investigar en la web y conservar la atribución de cada dato |
| Grabar locuciones y preparar preguntas | Leer el texto comprobado con el dispositivo y ofrecer conversación con GPT-Live |
| Tener una ruta instalada antes de llegar | Empezar con conexión en el momento o recuperar lo guardado anteriormente |
| Abrir cada ciudad tras un ensayo presencial | Evaluar en localidades elegidas después de compilar. Cartagena sirve como control de QA |

## El primer minuto

Una visitante pregunta por «Casa Cervantes». La guía aclara la ciudad. Tras confirmar **Cartagena, España**, investiga el edificio y propone fijarse en sus miradores blancos. La referencia municipal queda junto al texto. La visitante pulsa **Preguntar**, consulta quién diseñó la fachada y vuelve a la narración. Si falta información sobre un símbolo, el guía lo reconoce. La [referencia del ejemplo](docs/piloto.md) queda fuera del producto.

## Controles de factualidad

La [matriz de 16 casos](tests/factualidad/README.md) permite comprobar hechos, citas y ambigüedades con Python y sin conexión. Incluye una tanda simulada con seis errores deliberados. Para ejecutar las pruebas desde la raíz, usa `python3 -B -m unittest discover -s tests/factualidad -v`.

## Por dónde empezar

1. [#1 · Probar la experiencia con cinco viajeros](https://github.com/alvarovillalbaa/travel-companion/issues/1) y [#2 · Revisar los controles independientes](https://github.com/alvarovillalbaa/travel-companion/issues/2).
2. Construir la visita mínima con búsqueda, confirmación, referencias pulsables y lectura local. [#14 · Probarla sin catálogo](https://github.com/alvarovillalbaa/travel-companion/issues/14) en dos destinos elegidos en ese momento.
3. [#8 · Conectar GPT-Live](https://github.com/alvarovillalbaa/travel-companion/issues/8) y [#9 · Añadir vídeo voluntario](https://github.com/alvarovillalbaa/travel-companion/issues/9). Medir si mejoran el paseo antes de activar la anticipación de paradas.

## Documentación

| Decisión | Documento |
|---|---|
| Qué problema resolver y qué validar | [Producto y demostración](docs/producto.md) |
| Cómo se usa y qué pasa sin permisos o red | [Experiencia móvil](docs/experiencia.md) |
| Cómo conectar lugares, búsqueda y voz | [Arquitectura y contratos](docs/arquitectura.md) |
| Cuándo buscar, citar, reutilizar o abstenerse | [Investigación y vigencia](docs/investigacion.md) |
| Qué hace el agente audiovisual | [GPT-Live, Responses y WebRTC](docs/voz.md) |
| Cómo generar visitas anticipadas | [Prepare my trip, avisos y documental](docs/preparacion.md) |
| Cómo probar la cobertura | [Piloto sin catálogo](docs/piloto.md) y [evaluaciones](docs/pruebas.md) |
| Cómo contener fallos y proteger datos | [Operación y privacidad](docs/operacion.md) |
| Cuánto cuesta y cuándo ampliar | [Costes y validación comercial](docs/negocio.md) |
| En qué orden construirlo | [Roadmap e issues](docs/roadmap.md) |

[Referencias](REFERENCES.md) · [Fuentes](SOURCES.md) · [Cuestiones pendientes](GAPS.md)
