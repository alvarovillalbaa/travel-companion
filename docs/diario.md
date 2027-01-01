# Diario de viaje

La parada une recuerdos visuales, misiones y cápsulas. El nombre lo elige el viajero o procede de la visita confirmada. La búsqueda trata como equivalentes las diferencias de mayúsculas y tildes. Para separar dos ciudades homónimas, incluye el país. El diario no requiere coordenadas.

## Cinco minutos para probarlo

1. Ejecuta `npm ci` y `npm run build`. Abre `dist/explorar.html` en un navegador con IndexedDB o en el contenedor nativo. Este archivo incluye la interfaz, el código, la ilustración y los estilos. No necesita servidor, pase, claves ni conexión. Para la aplicación web completa, ejecuta `npm run demo` y utiliza **Diario de viaje** o **Anotar en esta parada**.
2. En **Anotar** escribe un lugar. Elige una de las cinco **Misiones** de ese lugar. Añade una foto y una nota y pulsa **Completar misión**. El progreso se calcula a partir de los recuerdos guardados. Borrar uno elimina también su contribución.
3. Vuelve a añadir la misma foto y pulsa **Buscar parecidos**. El dispositivo compara una cuadrícula de 8 × 8 colores con las imágenes visibles del diario. Descarta imágenes planas, resultados muy distintos y empates próximos. Enseña la referencia y la fecha. El parecido no confirma identidades ni sustituye un modelo de visión.
4. Guarda otra nota como cápsula. El lugar y la fecha siguen visibles. Al alcanzar la hora elegida, el diario muestra la nota, la referencia y la foto. Comprueba el reloj al volver a primer plano y cada 15 segundos. El bloqueo es visual. No hay cifrado, geocerca ni notificaciones.
5. Busca una nota por el texto o la parada. Si hay una voz española local, puedes escucharla. En **Recuerdos** puedes borrar una entrada. En la guía web, **Cuaderno → Borrar paseo** elimina las visitas y todo el diario en una transacción.

La aplicación reduce la imagen a JPEG de hasta 960 píxeles de lado, sin copiar el archivo original ni sus metadatos EXIF. Acepta imágenes JPEG, PNG y WebP de hasta 18 MB y 50 megapíxeles. La copia permanece en el almacén local del navegador u origen del contenedor, sin sincronización entre dispositivos. El modo privado, cambiar de origen, mover archivos o borrar datos del navegador pueden hacer que pierdas acceso al diario. Guarda tus originales por separado.

## Paradas rápidas en Sri Lanka

En **Anotar** o **Misiones**, abre **Sri Lanka** junto a **Lugar del viaje**. Elige **Colombo**, **Weligama** o **Ella**. Se rellena solo el lugar, manteniendo tu borrador. Cada parada adapta dos de los cinco retos. Prueba **Ingeniería** para observar cómo funciona un cruce, una tabla de surf o el drenaje de una ladera. Son propuestas de observación que funcionan sin red ni GPS.

Puedes escribir cualquier otro lugar en el mismo campo. Al cambiar de nombre se muestran los retos del nuevo lugar y su propio progreso. Los nombres distintos de las tres paradas usan los cinco retos generales.

## Consultas voluntarias en la aplicación con servidor

La guía escucha en el equipo local. Usa `npm start` después de compilar y canjea el pase de la terminal. **Buscar referencias públicas** permite revisar un término antes de consultar la [API de Wikipedia en español](https://www.mediawiki.org/wiki/API:Search). Solo se envía el término a Wikimedia. Aparecen hasta tres páginas, de las que puedes adjuntar una al recuerdo. Se guarda el identificador de página y el título. El enlace se construye con el dominio fijo. Una referencia elegida no convierte una identificación en un hecho comprobado.

Para activar **Consultar Ollama**, configura un [modelo visual](https://docs.ollama.com/capabilities/vision) ya instalado en el servidor local de Ollama. Ejemplo para una instalación que ya dispone de `gemma3:4b`:

```sh
TRAVEL_OLLAMA_MODEL=gemma3:4b npm start
```

Usa una instancia de confianza en `127.0.0.1:11434`. Antes de enviar cada foto a [generate](https://docs.ollama.com/api/generate), la guía consulta `/api/show` con el nombre del modelo, sin imágenes ni notas. Si Ollama declara un destino remoto o no confirma un formato local compatible (GGUF o Safetensors) con capacidad visual, la guía interrumpe la consulta. Este control depende de los metadatos de Ollama. Para bloquear la inferencia remota en el propio servidor, configura [`OLLAMA_NO_CLOUD=1`](https://docs.ollama.com/faq) en el proceso de Ollama y reinícialo.

Solo al pulsar el botón se solicita la identificación de la imagen reducida. El resultado incluye un candidato y una pista visual, o una abstención. Para buscar el candidato fuera del dispositivo hay que revisar el nombre y confirmar una consulta independiente. Las páginas, las notas y el contenido de las fotos nunca se ejecutan como acciones.

Ambas consultas exigen un pase vigente, consentimiento por petición y una unidad del saldo local. Hay un máximo de una consulta de campo simultánea y 14 segundos de espera en servidor. Un error de proveedor devuelve la unidad. Las consultas no se añaden a la caché compartida ni a los relatos de la guía. La verificación de hechos del relato sigue separada. El archivo autónomo solo ofrece las funciones locales.

## Wearables Kit

Carga el archivo autónomo en una vista web de confianza con almacenamiento persistente. El contenedor controla permisos, sesión y captura de las gafas. La aplicación no incluye una segunda copia del SDK. Para abrir el diario en la aplicación web, usa `/#explorar`.

El [adaptador común](../apps/web/bridge.js) de Wearables Kit se distribuye con su [licencia MIT](../LICENSE.wearables-kit). Solo **Foto con gafas** inicia una solicitud de foto. El contrato v1 vincula aplicación, origen, contexto, identificador y hora de caducidad. Cambiar de pestaña del diario, lugar o misión cancela la espera. Los eventos espontáneos y las respuestas de otras apps se descartan. Esperar una fotografía no implica guardarla.

## Continuar y llevarte el diario

Espera a ver **Borrador local al día** antes de cerrar. La aplicación conserva un borrador de edición en IndexedDB, incluida la foto reducida. Una segunda pestaña no puede reemplazarlo sin leer su versión. Si falla el guardado, conserva la pestaña y libera espacio o termina la edición en la otra. Guardar un recuerdo y retirar su borrador se hace en una misma transacción. Borrar paseo también elimina el borrador.

En **Recuerdos → Copias del diario → Exportar diario** guarda el JSON privado `travel/v1`. Contiene también cápsulas aún ocultas, hipótesis opcionales, enlaces y fotos del diario. No incluye el borrador, los pases ni el cuaderno de visitas de la guía. Cuando la copia supera unos 30 MiB se ofrecen partes independientes que caben en el límite de exportación del contenedor iOS. Descárgalas todas. La restauración es atómica por archivo.

En otro perfil vacío abre **Restaurar copia**. Comprueba fecha, número de recuerdos, fotos y coincidencias por identificador. Elige añadir solo nuevos o sustituir también los repetidos. Un JSON inválido, una imagen ilegible, una modificación concurrente o un error de cuota anulan ese archivo entero. Se admiten hasta 64 MiB por archivo. El archivo está en claro. No se debe compartir como prueba ni añadir a Git. La cápsula se abre según el instante calculado al guardar en la zona horaria del dispositivo. Ajustar el reloj puede descubrirla antes.

En Sri Lanka, los tres botones muestran el progreso de cada parada sin conexión. Puedes escribir otro destino en cualquier momento. El HTML y el contenedor guardan el diario, permiten adjuntar archivos y comparar cuadrículas. La guía con servidor añade búsqueda y visión solo con pase y consentimiento. Para uso con pantalla reducida, escucha con una voz local española. Bloquear la pantalla pausa el relato y no se garantiza audio de fondo.

## Comprobaciones

`npm run check` ejecuta la compilación, pruebas de dominio, privacidad, permisos y aislamiento. Para las pruebas de navegador usa `CHROMIUM=/ruta/a/chromium npm run test:browser`. Se simulan el puente nativo, Ollama y Wikimedia. Se comprueban la carga offline sin red, persistencia, lectura, selección de evidencia, consultas separadas, misiones y borrado. Quedan por validar el dispositivo físico, WebKit en iOS y la precisión del modelo visual que instales.

## Reiniciar al cambiar de zona

El diario fija el instante de apertura al elegir la hora. Si cierras el borrador en Madrid y lo vuelves a abrir en Colombo, el selector muestra la hora local equivalente. Las horas inexistentes durante el cambio de horario se rechazan. En los borradores antiguos solo se conservaba el reloj local. Comprueba esa hora al recuperarlos. El bloqueo sigue siendo visual.

Con la compilación lista, ejecuta `node tests/guia/restart.ts chromium` o `node tests/guia/restart.ts webkit` con el navegador de Playwright instalado. Chromium también admite `CHROMIUM`. Se crean perfiles temporales vacíos y se cierran procesos completos. Se usa una imagen de prueba generada en el navegador. Deja libre 127.0.0.1:8871 para este ensayo. Ambos navegadores recargan sin servidor la copia preparada por `apps/web/field-worker.js`, cotejan la huella del HTML y recuperan nota y JPEG. Chromium también vuelve a abrir el proceso sin servidor. En WebKit, el reinicio del proceso carga el HTML y comprueba la persistencia del diario. La prueba independiente de la guía está en `npm run test:browser`.

## Actualizaciones y pestañas simultáneas

La versión 3 de IndexedDB incorpora los borradores. Evita abrir este perfil con una revisión del lector que solo admita la versión 2. Para una reversión conserva el lector de versión 3 y el importador, o usa otro perfil. No borres la base para resolver un error de versión. Exporta antes de probar una compilación diferente.

Si otra pestaña ha sustituido una entrada, una confirmación antigua de borrado se rechaza. Si ha eliminado o cambiado tu borrador, copia el texto que todavía veas y recarga antes de decidir si lo guardas de nuevo. Tras modificar el diario, genera otra vez todas las partes de una exportación. Las descargas externas previas siguen siendo legibles.

La guía con servidor limita las cookies del pase a las rutas de API y de fuentes. El canje y la consulta de estado con un pase válido retiran la cookie antigua de la raíz. Las cookies HTTP no se aíslan por puerto. Evita ejecutar servidores locales que no sean de confianza en el mismo host.
