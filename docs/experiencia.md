# Experiencia móvil

[Inicio](../README.md) · [Guion de Cartagena](piloto.md) · [Especificación de voz](voz.md)

![Tres estados de la guía. Selección de la parada, narración con texto y pregunta en directo con la cámara apagada.](pantallas.svg)

*Maqueta de diseño. Los tiempos de narración y el saldo son ilustrativos. Las pantallas muestran el paso de una visita descargada a una consulta opcional en directo.*

## Recorrido principal

| Pantalla | Acción principal | Estado que hay que conservar |
|---|---|---|
| Antes de salir | Leer la sinopsis, el idioma y el tamaño calculado del paquete. Elegir **Descargar paseo** o consultar en línea. | Versión íntegra y última comprobación. Mostrar «Descargado» solo si abre sin red. |
| Paseo | Elegir una de las tres fachadas. Opcionalmente activar **GPS opcional**. | Lista ordenada, parada sugerida, visitadas y omitidas. Elegir sigue siendo posible sin GPS. |
| Parada | Confirmar nombre y dirección. Reproducir **Explore** o **Historian**, leer, pausar o mostrar las fuentes. | Enfoque y primera frase sin completar por parada. Un cambio de enfoque pausa el anterior. |
| Pregunta | Pulsar **Preguntar**. Mostrar preguntas preparadas y opción **Hablar** con aviso de datos y tiempo. | El relato se pausa antes de pedir permisos. Cancelar o denegar devuelve a la ficha sin perder la posición. |
| En directo | Conversar. Elegir **Mostrar con la cámara** solo si hace falta. | Etiquetas de micrófono y cámara, subtítulos transitorios, fuente, tiempo restante y **Terminar sesión** siempre accesible. |
| Regreso | Terminar la conexión y elegir **Continuar relato**, **Repetir** o **Siguiente parada**. | Reanudar en la primera frase incompleta. Si ya terminó, ofrecer el otro enfoque. |
| Fin | Marcar visita, leer resumen y elegir **Conservar en este dispositivo** o **Borrar paseo**. | Resumen con las paradas realmente visitadas. Borrar elimina paquete, progreso y preferencias de ese paseo. |

La tarjeta de una parada tiene controles independientes para marcarla visitada y omitirla. Se puede deshacer cualquiera. Una sugerencia GPS o una reproducción por sí solas nunca cuentan como visita. Un paseo incompleto se puede terminar sin falsear la métrica de finalización. Preguntar no activa la cámara. La interrupción durante la locución local se realiza tocando un control. Solo durante una sesión Live se permite interrumpir hablando.

## Momentos delicados

| Situación | Mensaje y salida |
|---|---|
| Precisión insuficiente | «Hay varias fachadas cerca. Elige la que tienes delante». Mostrar las pistas visuales. |
| Cámara rechazada | «Seguimos por voz. Puedes describir el detalle». Mantener cerrada la pista de vídeo. |
| Se interrumpe la descarga | «No se ha completado la descarga». Mantener la versión anterior si existe. Dejar reintentar. |
| Sin red o sin invitación | «Puedes consultar las preguntas del paseo». Mostrar fichas y textos guardados. |
| Límite cercano | A diez segundos del fin, aviso visual y accesible sin tapar la respuesta. A cero, cerrar y ofrecer texto. |
| Cambio de app, llamada entrante o pantalla bloqueada | Pausar, cerrar medios y detener seguimiento al detectar la interrupción. Al volver, mostrar **Reanudar**. Ningún permiso reactiva la captura por sí solo. |
| Alguien corrige el edificio | Cerrar la conversación, mostrar el selector y empezar otra con contexto limpio solo si se solicita. |
| Duda sobre una fuente | «La ficha no permite confirmarlo». Ofrecer el hecho más cercano respaldado y su procedencia. |

## Criterios de diseño y accesibilidad

- Lectura exterior con controles de al menos 48 × 48 píxeles CSS como objetivo de diseño, foco visible y texto ampliable al 200 %. Probar en vertical desde 320 píxeles de ancho y en horizontal.
- Mostrar el nombre de la parada y el estado del micro con texto e icono. Anunciar cambios de estado al lector de pantalla sin leer el contador cada segundo.
- Permitir disfrutar de las seis piezas leyendo. Para Live, si los subtítulos no están disponibles, avisar antes de conectar y ofrecer las preguntas preparadas.
- Respetar reducción de movimiento, silenciamiento y pausas. No arrancar el altavoz al acercarse a una parada ni al desconectar auriculares. Validar en cada navegador qué cambios de salida se pueden detectar.
- Reproducir solo tras un gesto. Una sugerencia discreta por parada, sin alertas sonoras al cruzar la calle. Proponer mostrar detalles únicamente estando parado.
- La ficha de fuentes conserva título y organismo sin red. Abrir el enlace externo exige conexión y una acción consciente.
