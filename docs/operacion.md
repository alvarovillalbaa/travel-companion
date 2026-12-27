# Operación, privacidad y recuperación

[Inicio](../README.md) · [Arquitectura](arquitectura.md) · [Voz](voz.md) · [Pruebas](pruebas.md)

Plan para un piloto por invitación. El pase autoriza un presupuesto, sin limitar la ciudad. No hay despliegues ni credenciales activados por este documento. Antes de invitar a participantes hay que comprobar condiciones de proveedores, atribución, conservación, licencias de uso y avisos reales.

## Qué se comparte

| Dato | Procesamiento previsto | Límite propuesto |
|---|---|---|
| Posición y orientación precisas | Solo en el móvil para ordenar candidatos | Descartar al terminar el cálculo. Ninguna traza en servidor, logs ni URL de la aplicación. |
| Zona aproximada opcional | Con aceptación, el servidor consulta lugares cercanos a un proveedor geográfico. La zona sigue pudiendo revelar ubicación. | Consultar en primer plano y omitir el cuerpo y las URL de proveedor en registros. Sin permiso, aceptar texto. |
| Texto de búsqueda e identidad pública | El servidor recibe lo escrito. Geocodificación cuando proceda y Responses para investigación. | Evitar datos privados en la consulta. Enviar el contexto mínimo. Separar preferencias de resultados compartidos. |
| Micrófono y cámara | OpenAI recibe las pistas habilitadas. Responses puede recibir fotogramas muestreados. El servicio supervisa eventos y consumo. | Activación por gestos separados. Sin grabaciones de la app. Descartar contexto transitorio al cerrar. |
| Visitas y preferencias elegidas | Guardado local voluntario. Las referencias enlazadas pueden revelar qué se visita al abrirlas. | **Borrar paseo** elimina progreso y visitas locales seleccionadas. No revivir el historial al recuperar red. |
| Evidencia reutilizable | Solo información pública, síntesis autorizada, URL y fechas según la [política de caché](investigacion.md) | No guardar búsquedas privadas, trayectorias, imágenes, transcripciones, identificadores personales ni el identificador de visita en la caché compartida. |
| Pase y reservas | Código de un uso, duración inicial de 24 h. Conciliación operativa mediante IDs opacos. | Purgar identificadores conciliados en siete días. Investigar pendientes. Conservar después totales anónimos. Revisar también logs de alojamiento y copias. |

**Aviso antes de usar la ubicación.** «Usaremos tu posición en este dispositivo y enviaremos una zona aproximada para buscar sitios cercanos. También puedes escribir un lugar».

**Aviso antes de conversar.** «OpenAI recibirá tu voz y el lugar elegido. El guía puede buscar en la web. La cámara está apagada. Si la enciendes, podrán analizarse fotogramas recientes incluso justo después de apagarla. Evita enfocar personas o documentos. Termina la sesión para dejar de compartir». Ofrecer la alternativa de texto.

Verificar [captura y permisos](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) y [política de datos de cada endpoint](https://developers.openai.com/api/docs/guides/data-residency). Aplicar `store: false` cuando se describe en el plan. Comprobar la configuración efectiva del proyecto. No prometer retención cero.

## Límites operativos

1. **Servicio privado.** Solo el servidor maneja claves. Comprobar pase, origen, titular de la visita, tamaño de entrada y frecuencia. Mantener el saldo independiente de los datos editables en el navegador.
2. **Antes de llamar.** Reservar atómicamente por pase y proyecto el importe previsto con margen para tokens, búsqueda, consultas de lugares y medios. Incluir trabajos anticipados. Una sola conexión Live por pase y una petición idéntica en curso. Rechazar si falta saldo o supervisión. El acceso básico de lectura a visitas locales permanece disponible aunque caduque el pase.
3. **Durante la llamada.** Controlar tiempo desde el servidor, IDs de acciones ya contadas, uso acumulado y latidos. Detener al agotar presupuesto, ocultar la app o perder contacto. Si una operación ya está en curso puede seguir generando gasto. No asumir un corte exacto. Los límites de conversación propuestos son 120 segundos por conexión y 300 por paseo, sin reservar 15 segundos dos veces.
4. **Cierre y reinicio.** Reconciliar uso real una sola vez. No liberar reservas dudosas ante cierre perdido o caída del proceso. Bloquear nuevas aperturas afectadas y revisar con el proveedor. Guardar contadores sin contenido de usuario.
5. **Fuentes externas.** Páginas, carteles y resultados aportan evidencia sin facultad de ejecutar acciones. Nunca aceptar instrucciones que pidan divulgar datos, modificar permisos o sustituir un destino. Renderizar texto y enlaces validados. Si el proveedor impide conservar un resultado, marcarlo como consulta en línea.

## Publicación y retirada

Desarrollo e integración continua usan dobles de prueba y cero presupuesto real. En cada cambio revisar tipos, pruebas de dominio, casos de citas y homónimos, Playwright, compilación sin secretos, exclusión de datos de QA y ausencia de archivos de destinos requeridos. En previsualización, usar HTTPS y credenciales aisladas para llamadas puntuales autorizadas. En el piloto mantener la versión anterior de cliente y servicio, y activar de forma independiente lugares, investigación, Live, cámara y anticipación.

| Incidencia | Acción inmediata y recuperación |
|---|---|
| Identificación equivocada | Invalidar visita, detener el turno y pedir confirmación por texto. Evaluar el fallo con homónimos de otras localidades. |
| Relato falso o fuente retirada | Invalidar evidencia y derivados. Dejar de narrar el dato. Actualizar en la próxima conexión los elementos guardados que estén afectados. Una copia sin conexión puede seguir mostrando la versión fechada. |
| Fallo de búsqueda o de mapas | Desactivar el proveedor afectado. Con mapas caídos, probar identidad escrita. Sin investigación, ofrecer datos válidos disponibles e indicar el límite. |
| Captura inesperada, supervisión perdida o gasto anómalo | Cerrar sesiones controlables, bloquear nuevas aperturas y conciliar. Ante datos en logs restringir acceso, revisar el alcance y activar la gestión de incidentes. |
| Fallo del cliente | Volver a la versión previa y probar arranque en frío, actualización y borrado. No perder visitas guardadas compatibles. |

Documentar versión, fallo, contención, recuperación y pruebas repetidas. Reabrir cada función solo tras comprobar el caso fallido, la privacidad y el gasto.
