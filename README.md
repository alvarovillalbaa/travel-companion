# Travel Companion

**Busca un lugar, confirma cuál tienes delante y escucha un relato con fuentes.** La [guía local](docs/guia-local.md) permite probar el recorrido con lugares ficticios. El **Diario de viaje** permite guardar fotos, completar misiones y dejar cápsulas sin conexión. La narración de lugares reales con búsqueda verificada, el vídeo continuo y la conversación en directo siguen pendientes.

## Probar el diario con o sin gafas

Ejecuta `npm ci` y `npm run build` con Node 24.12 o posterior. Abre `dist/explorar.html` para usar el diario sin servidor ni claves. Crea una parada, elige una misión y añade una foto. Espera a que se guarde el borrador antes de salir. En **Recuerdos → Copias del diario** exporta un JSON privado y restaura en otro perfil. Vuelve a cargarla y pulsa **Buscar parecidos** para comprobar la coincidencia local. También puedes abrir el diario desde una visita de la guía.

La [guía del diario](docs/diario.md) explica cómo conectarlo a Wearables Kit y cómo probar la identificación opcional con Ollama y la búsqueda en Wikipedia.

## Probar la guía

Usa Node.js 24.12 o posterior y npm desde la raíz.

```sh
npm ci
npm run demo
```

Abre la dirección local indicada en la terminal y canjea el pase de un uso. Pulsa **Prueba con «Faro del Azahar»**, busca y elige **Puerto de Bruma**. Confirma la parada, abre una fuente, pregunta «¿En qué año se construyó?» y guarda el relato. Prueba después el cuaderno sin red.

La simulación funciona sin claves ni llamadas de pago. `npm start` después de compilar abre la misma aplicación con **cero destinos**. Si falta evidencia, la guía lo indica. [Guía de operación, pruebas y límites](docs/guia-local.md).

[Plan de entregas](docs/roadmap.md) · [Cómo investiga la guía](docs/investigacion.md) · [Tareas en GitHub](https://github.com/alvarovillalbaa/travel-companion/issues)

![La guía en ejecución local. El viajero puede buscar un lugar, compartir la ubicación o introducirlo a mano.](docs/guia-escritorio.png)

[Ver el relato con sus fuentes en pantalla estrecha](docs/guia-relato.png) · [Ver la maqueta del objetivo de producto](docs/pantallas.svg)

## Objetivo del producto

La guía se construye alrededor de una consulta. El primer destino lo elige el viajero. Para añadir otro debe bastar con volver a buscar, sin crear ficheros, grabar audio, cambiar instrucciones ni desplegar una versión nueva. El diseño admite destinos de cualquier país. Poder contar una historia depende de que haya evidencia suficiente para ese lugar.

| Antes | Ahora |
|---|---|
| Elegir una de las fachadas publicadas | Escribir un lugar o elegir entre candidatos cercanos |
| Crear y revisar una ruta por ciudad | Identificar el lugar, investigar en la web y conservar la atribución de cada dato |
| Grabar locuciones y preparar preguntas | Leer el texto comprobado con el dispositivo y ofrecer conversación con GPT-Live |
| Tener una ruta instalada antes de llegar | Empezar con conexión en el momento o recuperar lo guardado anteriormente |
| Abrir cada ciudad tras un ensayo presencial | Evaluar en localidades elegidas después de compilar. Cartagena sirve como control de QA |

## El primer minuto previsto

Una visitante pregunta por «Casa Cervantes». La guía aclara la ciudad. Tras confirmar **Cartagena, España**, investiga el edificio y propone fijarse en sus miradores blancos. La referencia municipal queda junto al texto. La visitante pulsa **Preguntar**, consulta quién diseñó la fachada y vuelve a la narración. Si falta información sobre un símbolo, el guía lo reconoce. La [referencia del ejemplo](docs/piloto.md) queda fuera del producto.

## Controles de factualidad

La [matriz de 16 casos](tests/factualidad/README.md) permite comprobar hechos, citas y ambigüedades con Python y sin conexión. Incluye una tanda simulada con seis errores deliberados. Para ejecutar las pruebas desde la raíz, usa `python3 -B -m unittest discover -s tests/factualidad -v`.

## Por dónde empezar

1. [#1 · Probar la experiencia con cinco viajeros](https://github.com/alvarovillalbaa/travel-companion/issues/1) y [#2 · Revisar los controles independientes](https://github.com/alvarovillalbaa/travel-companion/issues/2).
2. Integrar proveedores reales en la visita mínima con búsqueda, confirmación, referencias pulsables y lectura local. [#14 · Probarla sin catálogo](https://github.com/alvarovillalbaa/travel-companion/issues/14) en dos destinos elegidos en ese momento.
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
