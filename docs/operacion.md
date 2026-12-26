# Privacidad, despliegue y recuperación

[Inicio](../README.md) · [Arquitectura](arquitectura.md) · [Evaluación](pruebas.md)

Diseño de un piloto privado. No se han contratado servicios ni activado grabaciones, analítica, credenciales o despliegues. Antes de invitar a personas, el responsable del piloto debe revisar el aviso, el tratamiento aplicable, los proveedores y los plazos reales de conservación.

## Permisos por separado

| Dato | Destino propuesto | Eliminación o límite |
|---|---|---|
| Posición precisa | Memoria del navegador para sugerir una parada | Descartar cada muestra tras decidir. Sin traza ni coordenadas en analítica, peticiones o URL. |
| Progreso y descarga | Navegador del visitante | **Borrar paseo** elimina progreso y caché de esa ruta. Ofrecer borrado al terminar. |
| Audio y vídeo en directo | Proveedor de voz, solo tras acción expresa. El navegador pide permisos por separado. | Parar las pistas al salir. No guardar grabaciones en la app. Aplicar `store: false` y comprobar las condiciones reales del proveedor. |
| Parada, tema y fragmentos de transcripción | Memoria de sesión del servicio y proveedor según la petición | Descartar al cerrar. La parada puede revelar ubicación aproximada. No registrar el cuerpo de peticiones ni eventos en bruto. |
| Invitación, saldo, sesión y control de uso | Base operativa del piloto. Código temporal de un solo uso, sin correo ni nombre | Caducidad de acceso propuesta de 24 h. Purgar identificadores conciliados en 7 días. Investigar pendientes antes del plazo y conservar luego solo agregados. |
| Métricas opcionales | Totales sin identificación por versión, resultado y función | Limitar el estudio a 30 días. Descartar notas individuales al terminar. Verificar por separado los registros predeterminados del alojamiento, incluidos IP y ruta. |

**Texto propuesto antes de Hablar.** «Para responder, enviaremos tu voz y el nombre de la parada a OpenAI. Nuestro servidor usará texto de la pregunta para buscar la ficha. La cámara está apagada. Si decides mostrar un detalle, también se enviará vídeo. Evita enfocar personas, documentos o viviendas. Puedes terminar cuando quieras y seguir leyendo». Ofrecer acceso al aviso completo y una salida igual de visible.

Comprobar el flujo de [permisos de medios](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) y los [controles de datos del proveedor](https://developers.openai.com/api/docs/guides/data-residency) con la cuenta del piloto. Distinguir grabación deshabilitada de retención cero. Revisar también el alojamiento, sus copias y cualquier servicio de diagnóstico. No guardar credenciales en el repositorio, cliente, capturas, parámetros URL ni ejemplos.

## Entornos y cambios

| Entorno | Configuración |
|---|---|
| Desarrollo | Datos de prueba, GPS sintético y proveedor simulado. Sin clave para compilar ni ejecutar pruebas ordinarias. |
| Previsualización | HTTPS privado, paquete de ensayo, sesión simulada por defecto. Habilitar llamada real solo para el ensayo acotado y con presupuesto. |
| Piloto | Versión revisada, acceso por invitación al servicio de voz, origen permitido, contador global, interruptores de voz y vídeo separados y paquete anterior disponible. |

1. Al implementar, ejecutar por cambio comprobación de tipos, validación editorial, pruebas de dominio, recorridos Playwright, compilación y verificación de que el cliente no contiene claves. Las pruebas ordinarias no consumen API.
2. Publicar primero recursos y manifiesto versionados, verificar que se pueden leer y descargar y después cambiar el índice de rutas. Conservar al menos la versión precedente en el móvil y en el servidor durante la transición.
3. Probar interfaz sin conexión, denegación de permisos y cierre en móvil real. Configurar el servicio en una instancia que admita WebSocket persistente, reinicio supervisado y almacenamiento duradero. Si faltan secretos o supervisión, ofrecer solo contenido editorial.
4. Limitar tamaño, tasa y origen en rutas de servicio. Validar la invitación en cada operación. El navegador no fija su propio saldo. Mantener una única reserva simultánea por pase y rechazar la apertura si falta capacidad de cierre.
5. Activar por etapas contenido, ayuda GPS, voz y por último cámara. Se puede entregar únicamente la guía si el resto no supera las pruebas. No habilitar cámara en clientes sin versión compatible. Al desconectarla globalmente, bloquear nuevas ofertas de vídeo y terminar las sesiones que ya lo negociaron.

## Si algo falla

| Señal | Contención inmediata | Recuperación |
|---|---|---|
| Afirmación falsa o fuente retirada | Ocultar el dato y deshabilitar preguntas de la ficha afectada | Revisar, publicar versión corregida y revalidar. Los dispositivos sin conexión pueden conservar la anterior. Mostrar siempre fecha de revisión. |
| Sesión huérfana, vídeo inesperado o gasto fuera de cuota | Bloquear nuevas aperturas. Terminar conexiones supervisadas. No liberar reservas dudosas. | Conciliar con el proveedor, documentar alcance y repetir cierre bajo fallo antes de reactivar. |
| Datos personales en registros | Parar captura y acceso al registro. Escalar al responsable del piloto. | Evaluar alcance y obligaciones, corregir la causa, revisar copias y documentar sin reproducir datos. |
| Caché dañada o instalación regresiva | Volver al índice y aplicación estables. Conservar progreso compatible. | Probar arranque en frío, actualización desde versión anterior y reinstalación. |
| GPS induce a error | Volver a selección manual en esa zona | Recalibrar sobre el terreno y repetir las dos pasadas de referencia. |

Registrar para cada ensayo fecha, versión de cliente y paquete, capacidades activas, resultado, duración de recuperación, decisión y responsable. No incluir contenido de visitantes. La reapertura de la función exige repetir el caso que falló y los controles de privacidad y gasto.
