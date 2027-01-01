# Guía de bolsillo en local

[Inicio](../README.md) · [Contrato de investigación](investigacion.md) · [Pruebas de campo](pruebas.md)

Este prototipo ensaya una visita completa con un archivo ficticio. Permite observar si se entienden las elecciones, las referencias, la escucha y el guardado. **No acredita cobertura de destinos reales**. Aún hay que validar el interés con cinco viajeros y ensayar dos destinos elegidos después de compilar.

## Arranque y recorrido

Desde la raíz, con Node.js 24.12 o posterior y npm, ejecutar `npm ci` y `npm run demo`. Usar la URL exacta de la terminal, por defecto `http://127.0.0.1:4321/`. Cada arranque imprime un pase de un solo uso, válido durante 24 horas desde su emisión. Una sesión válida del navegador continúa con su saldo al recargar. Usar otro perfil para ensayar el canje desde cero.

1. Elegir **Faro del Azahar** y buscar. Comprobar los dos homónimos. No se inicia el relato hasta **Confirmar lugar**. La ubicación es opcional, requiere dos gestos y toma una sola muestra. La app descarta precisiones peores de 300 m. Envía al servicio local solo una zona redondeada a tres decimales, que aún puede revelar la ubicación.
2. En **Puerto de Bruma**, abrir la referencia al pie de un pasaje. Cambiar a **Historia** para ordenar el contenido sin gastar otra búsqueda. Si el navegador ofrece una voz española marcada como local, escuchar, pausar, continuar al principio del pasaje o repetir. El texto sigue disponible sin voz. Preguntar por el **año** o las **ventanas**. La simulación reconoce las etiquetas del archivo por palabras completas.
3. Guardar el relato. Una vez instalado el servicio de caché, desconectar la red, recargar la misma dirección y abrir **Cuaderno**. Las copias incluyen texto, título, enlace y fechas. Los enlaces se desactivan sin red. **Borrar paseo** elimina todas las copias del cuaderno tras confirmar. La caché de la interfaz y el pase se administran por separado en los datos del sitio.
4. Volver a conectar. Probar **Introducir a mano** con una identidad sin documentación, comprobar la abstención y corregir el lugar. Ante pérdida de conexión o fallo del proveedor, revisar el aviso de indisponibilidad y volver al cuaderno.

`npm run build` compila y `npm start` arranca con el archivo vacío. `npm start -- --archivo ruta.private.json` admite un archivo externo con la estructura del [ejemplo](../examples/archivo.json). Cada ficha declara identidad, título, identificador y hechos. La zona, `expiresAt` en milisegundos Unix y `save` son opcionales. Un pase válido permite leer las fichas del archivo. Usar solo datos ficticios aptos para compartir. El contenido se carga al arrancar y queda fuera del paquete web. Nunca usar referencias de QA como datos del producto.

<details>
<summary>Ver la parada ficticia en Chromium a 320 píxeles de ancho</summary>

![El Faro del Azahar con dos pasajes citados, la fecha de consulta, el aviso de voz no disponible y el botón Guardar.](guia-relato.png)

</details>

## Operación local

El servicio solo escucha en IPv4 de bucle local. `PORT` cambia el puerto. `PLACES=off` desactiva candidatos y deja la identificación manual. `RESEARCH=off` conserva lecturas de caché vigentes y rechaza investigaciones nuevas. No hay transporte a proveedores, credenciales, cámara, micrófono ni despliegue. El navegador o el sistema operativo pueden usar servicios propios para determinar la ubicación si se autoriza.

- **Acceso.** Se valida el origen de cada POST, el pase, el tamaño del cuerpo y el titular de la visita. Máximo de 100 POST por minuto para la instancia local. La cookie de sesión es HttpOnly y SameSite Strict. Los puertos de un mismo host comparten cookies. Usar un perfil local de prueba y evitar otros servicios en ese host. Un piloto requerirá HTTPS y aislamiento de origen.
- **Unidades de simulación.** Cada pase recibe 24 y el conjunto dispone de 240 por día UTC. Buscar candidatos consume una. La investigación reserva tres y liquida dos al recibir la respuesta del simulador, incluso si se descarta. La caché y la voz local son gratuitas. Son unidades de prueba sin equivalencia monetaria.
- **Contexto.** La confirmación crea una visita de 30 minutos. Una generación nueva o un turno posterior invalida el resultado pendiente. Solo se reúnen solicitudes equivalentes simultáneas de la misma visita. Se reutilizan respuestas públicas del archivo durante un máximo de 30 días en memoria, limitado por la vigencia y los permisos de guardado. Sin evidencia, la espera es de cinco minutos. Las preguntas y las identidades ajenas al archivo quedan fuera de esa caché.
- **Almacenamiento.** SQLite en `.local/pases.sqlite` guarda identificadores opacos, huellas de acceso, tiempos y cantidades. Los consumos cerrados se purgan tras siete días y los pases caducados cuando no tienen operaciones asociadas. La interfaz se almacena en Cache Storage. Solo el guardado voluntario escribe visitas en IndexedDB, compartido por los usuarios del perfil y del origen. Una copia caducada aparece fechada y marcada. Aún falta sincronizar retiradas de fuentes.

### Conciliar un cierre perdido

Un error del proveedor o un tiempo de espera superior a 12 s deja pendiente la reserva. Se descuenta del límite común incluso al cambiar de día. Tras 15 s también bloquea nuevas reservas de ese pase. La conciliación es local, fuera de HTTP. Detener el servidor y ejecutar desde la raíz.

```sh
node apps/api/reconcile.ts
node apps/api/reconcile.ts "$PASS" "$ACTION" "$UNIDADES_VERIFICADAS"
node apps/api/reconcile.ts
```

El primer comando lista `pass` y `action` opacos, `opened` en milisegundos Unix y `reserved`. Usar los dos identificadores de la misma fila. El importe debe estar entre cero y la reserva. Si no se conoce, conservar la reserva pendiente. La repetición exacta es inocua. Un importe diferente tras el cierre o superior a lo reservado se rechaza. La tercera consulta permite confirmar que la fila dejó de estar pendiente.

## Auditar una grabación de Responses sin red

[El adaptador](../packages/research/recordings.ts) expone una plantilla con `store: false`, `web_search` obligatorio y `include: ["web_search_call.action.sources"]`. El [formato del proveedor](https://developers.openai.com/api/docs/guides/tools-web-search/) permite más variantes que este primer lector conservador. La auditoría es independiente de la aplicación y nunca descarga los enlaces. Las [pruebas](../tests/guia/recordings.test.ts) construyen respuestas sintéticas válidas y defectuosas.

```sh
node apps/api/replay.ts respuesta.private.json evidencia.private.json
```

El primer archivo contiene la respuesta original completa. El segundo se prepara por separado con `place` confirmado y una lista `facts`. Cada entrada exige la identidad completa, un atributo `tag`, la cita literal contrastada, URL HTTPS y título, fecha de consulta y límite de vigencia. Este ejemplo ficticio caduca y usa milisegundos Unix.

```json
{
  "place": {"name":"La Torre","city":"Puerto de Niebla","country":"Islas"},
  "facts": [{
    "place": {"name":"La Torre","city":"Puerto de Niebla","country":"Islas"},
    "tag":"niveles", "literal":"La torre tiene dos niveles.",
    "title":"Museo", "url":"https://museo.example.org/torre",
    "checkedAt":1798588800000, "expiresAt":1799193600000
  }]
}
```

El lector exige una búsqueda completada con lista de fuentes, un mensaje final del asistente y un único bloque de texto. Admite de una a tres líneas, cada una terminada en un espacio y `[título](URL)`. Cada `url_citation` debe cubrir exactamente ese enlace en el texto original con índices UTF-16 y fin exclusivo. Conserva los índices y el texto intactos. Una URL ausente de la búsqueda, un tramo desplazado, una evidencia de otro lugar, vencida o de 30 días de antigüedad, o una contradicción en el mismo atributo rechazan el bloque completo.

La evidencia la aporta quien revisa. El programa comprueba igualdad literal y coherencia estructural. No determina por sí mismo la independencia, veracidad ni suficiencia de la fuente. Las paráfrasis y otras formas de citación quedan fuera del subconjunto. El filtro de instrucciones y datos volátiles es heurístico. Faltan la integración con una cuenta autorizada, la comprobación de respuestas reales y el cálculo de costes por acción.

## Repetir las pruebas

```sh
npm run check
CHROMIUM=/ruta/al/ejecutable npm run test:browser
```

El primer comando requiere también Python 3. Comprueba tipos, compilación, reglas de dominio, API, conciliación, grabaciones, controles de factualidad y separación de datos. El aislamiento incluye dos exportaciones de la caché del servicio, al iniciar y después de investigar y volver a consultar cada identidad del ejemplo. Un reloj fijo permite comparar huellas entre compilaciones. El segundo usa un Chromium local con Playwright, sirve la compilación en un puerto libre y simula voz y ubicación. Ensaya anchuras de 320 y 1180 píxeles, navegación, fuentes, guardado, desconexión y borrado. `SHOTS` permite guardar capturas en una carpeta local. Quedan pendientes Safari y Chrome en dispositivos reales, lector de pantalla y el ensayo de destinos sin preparación.
