# Travel Companion

**Una guía de bolsillo para mirar la ciudad mientras escuchas su historia.** Elige una fachada, sigue una pista y, si un detalle te llama la atención, interrumpe el relato para preguntar por él.

[Paseo de Cartagena](docs/piloto.md) · [Plan de entregas](docs/roadmap.md) · [Tareas en GitHub](https://github.com/alvarovillalbaa/travel-companion/issues)

![Maqueta de Travel Companion. Tres pantallas muestran el paseo descargado, el relato sobre la Casa Cervantes y una pregunta con la cámara apagada.](docs/pantallas.svg)

**Estado · planificación del 26 de diciembre de 2026.** El repositorio contiene el diseño, los guiones y el plan de ejecución. Las pantallas son una maqueta estática. La aplicación, las llamadas de voz, las pruebas en dispositivos y el recorrido de campo están pendientes.

## La primera visita

En Cartagena, el visitante busca los miradores blancos de la Casa Cervantes. Cuando llega al Gran Hotel pregunta si el mismo arquitecto intervino en ambos. El guía explica el papel de Víctor Beltrí y Tomás Rico, enseña la fuente y ofrece volver a la frase donde se detuvo.

El primer paseo propuesto, **Tres fachadas, tres pistas**, incluye también el Palacio Consistorial. Cada parada cuenta con un relato para descubrir un detalle y otro para conocer su historia. La visita descargada debe funcionar sin red. La ubicación sugiere paradas solo si el viajero la activa. La voz en directo y la cámara son opcionales.

## Por dónde empezar

1. [#1 · Validar con cinco viajeros](https://github.com/alvarovillalbaa/travel-companion/issues/1). Probar dos versiones de la experiencia con las fichas y una persona que interprete al guía. Se puede hacer antes de programar.
2. [#2 · Contrastar las tres fachadas](https://github.com/alvarovillalbaa/travel-companion/issues/2). Recorrerlas en ambos sentidos y comprobar qué se distingue realmente desde la calle.
3. [#3 · Preparar el paquete editorial](https://github.com/alvarovillalbaa/travel-companion/issues/3). Convertir el guion revisado en la primera ruta descargable. Invertir en conversación según la evidencia de las pruebas iniciales.

## Documentación

| Para decidir… | Consultar |
|---|---|
| A quién sirve y qué construir primero | [Producto, demo de 90 segundos y alcance de los nueve modos](docs/producto.md) |
| Cómo contar la visita | [Tres paradas, seis relatos, preguntas y fuentes locales](docs/piloto.md) |
| Qué aparece en cada pantalla | [Flujo móvil, permisos, accesibilidad y errores](docs/experiencia.md) |
| Qué implementar y en qué orden | [Cinco hitos, dependencias y estimaciones](docs/roadmap.md) |
| Qué corre en el teléfono y en el servidor | [Arquitectura, formato editorial y API](docs/arquitectura.md) |
| Cómo preguntar sobre lo que se ve | [GPT-Live, WebRTC, cámara y cierre de sesión](docs/voz.md) |
| Qué probar antes de invitar visitantes | [Matriz de QA y evaluación conversacional](docs/pruebas.md) |
| Cómo operar el piloto y desactivar funciones | [Privacidad, despliegue y recuperación](docs/operacion.md) |
| Cuánto puede costar y cuándo ampliar | [Presupuesto, piloto de diez paseos y validación de precio](docs/negocio.md) |

## Decisiones de partida

Se propone una web móvil en español para probar una ruta antes de ampliar destinos. El piloto limita la conversación a dos minutos por conexión y cinco acumulados por paseo. El contenido narrado se prepara de antemano. Las estimaciones de tiempo, gasto y demanda son hipótesis revisables. El estado de ejecución se mantiene en [GitHub Issues](https://github.com/alvarovillalbaa/travel-companion/issues).
