# Experiencia móvil

[Inicio](../README.md) · [Producto](producto.md) · [Voz y cámara](voz.md)

![Buscar por nombre o ubicación, confirmar, escuchar un relato con fuente y preguntar por voz.](pantallas.svg)

*Maqueta estática con un ejemplo de Cartagena. Los tiempos son ilustrativos. La misma interfaz admite una consulta sobre una ciudad que la aplicación nunca haya recibido.*

## Flujo mínimo

| Estado | Acciones y textos | Al abandonar el estado |
|---|---|---|
| Inicio | **¿Dónde estás?** Escribir lugar y localidad. **Usar mi ubicación** es opcional. Mostrar visitas guardadas solo si existen. | Ningún permiso al abrir. |
| Candidatos | Mostrar hasta tres nombres, zona, país y procedencia. **Ninguno de estos** permite corregir el texto. | Elegir un candidato todavía no abre el micrófono. |
| Confirmación | **¿Es este el lugar?** Enseñar nombre, localidad y, si está disponible, dirección. Ofrecer **Confirmar lugar** y **Cambiar**. | Solo al confirmar se inicia la investigación. |
| Investigación | **Buscando fuentes** y después **Comprobando los datos**. Mostrar **Cancelar**. | Cancelar invalida resultados tardíos y evita reintentos automáticos. |
| Relato | Título, detalle visible, contexto, fecha y referencias pulsables junto a los hechos. Botones **Escuchar**, **Preguntar**, **Guardar** y **Otro lugar**. | Pausar y conservar la primera frase incompleta. Si se abre una fuente, tratar la salida como una posible pérdida de visibilidad. |
| Pregunta | Escribir o elegir **Hablar** tras el aviso de datos, coste y duración. | La locución se detiene antes de abrir cualquier pista. El texto sigue disponible sin permisos. |
| En directo | Indicadores de micro, cámara y tiempo, subtítulos transitorios, **Mostrar con la cámara** y **Terminar sesión**. | Cortar pistas al salir. No volver a abrirlas automáticamente. |
| Regreso | Ofrecer **Continuar relato**, **Repetir**, **Otro lugar** o **Terminar paseo**. | El resumen conserva solo lo que el viajero decidió guardar. |

El primer relato se podrá leer completo sin tener que escuchar. Al cambiar entre Explore e Historian, usar el mismo resultado si cubre la pregunta. Cuando falten hechos, ofrecer ampliación por web. Las referencias enlazan el texto que respaldan y se reconocen con lector de pantalla. No desplazar los marcadores de una cita sobre una frase reformulada por voz.

## Cómo tratar la incertidumbre

- **«Hay varias posibilidades. ¿En qué ciudad o país estás?»** Sin elección, no arrancar la historia del primer resultado.
- **«No reconozco el lugar con suficiente seguridad».** Ofrecer escribir el nombre de la placa o ampliar la zona. La proximidad y el encuadre son pistas.
- **«He encontrado referencias al edificio, pero ninguna explica ese símbolo».** Mostrar el dato respaldado y permitir concretar la pregunta.
- **«No puedo confirmar el horario de hoy».** Ofrecer el enlace oficial cuando exista. No convertir la última consulta guardada en garantía de apertura.
- **«Sin conexión. Puedes leer tus visitas guardadas».** Con caché vacía, ofrecer reintento al recuperar señal. Mantener el lugar escrito en memoria mientras dure la pantalla. Sin cargos de búsqueda diferidos.
- **«Has agotado la conversación de este paseo».** Volver al texto. El saldo de voz y el de investigación se calculan por separado. Con todo el presupuesto consumido, solo lectura de lo disponible.

## Atención y accesibilidad

Probar ancho desde 320 píxeles CSS, zoom al 200 %, contraste exterior, controles de al menos 48 × 48 píxeles, navegación por teclado y lector de pantalla. Ofrecer texto equivalente y foco visible. Anunciar permisos y tiempo restante sin leer el contador cada segundo. No depender solo del color.

La cámara empieza apagada. Pedir al visitante que se detenga y evite encuadrar personas y documentos. Al ocultarse la app, pausar, cancelar trabajos en cola y cerrar Live. Reanudar solo con un gesto. La interfaz permitirá **Silenciar** también en el [modo documental](preparacion.md).
