# Arquitectura propuesta

[Inicio](../README.md) · [Voz y cámara](voz.md) · [Operación](operacion.md) · [Pruebas](pruebas.md)

## Decisiones iniciales

| Decisión | Motivo | Cuándo reconsiderarla |
|---|---|---|
| Aplicación web progresiva (PWA) en TypeScript, React y Vite | Abrir desde un enlace y probar en dos plataformas. El paseo cabe en una pantalla principal y fichas locales. | Si la limitación en segundo plano impide completar la visita, medir un prototipo nativo. |
| Guía en primer plano, ubicación opcional y selección manual | El visitante decide qué mira. La posición aproximada puede confundir dos fachadas. | Ajustar cada zona con mediciones de campo antes de activar sugerencias. |
| Guiones y locuciones propios por versión | Repetir un relato sin coste de IA y mantenerlo disponible sin datos. | Medir coste de producción y calidad antes de añadir voces o idiomas. |
| Ficheros editoriales y recursos estáticos, con caché local | Mantener fuentes y revisiones en Git. No hacen falta cuentas ni historial central de visitas. | Revisar si hay edición simultánea o muchos destinos. |
| Servicio Node.js y TypeScript con HTTPS, WebSocket y SQLite persistente en una instancia | Control de invitaciones, gasto y llamadas. Una operación transaccional evita dos reservas simultáneas. | Si hace falta replicar el servicio, migrar la contabilidad a un almacén transaccional compartido. |

## Flujo de datos

```mermaid
flowchart TD
    A["Paquete editorial revisado"] --> B["PWA y caché del paseo"]
    C["GPS local opcional"] --> B
    B --> D["Texto y locución"]
    B -->|"Oferta y parada confirmada"| E["Servidor del piloto"]
    E --> F["Cuotas e invitaciones"]
    E --> G["Índice de hechos"]
    A --> G
    E -->|"Inicio y supervisión"| H["GPT-Live"]
    B <-->|"WebRTC bajo petición"| H
```

La ruta editorial funciona aunque el servidor de voz esté apagado. El canal de medios conecta el navegador y el proveedor. En una consulta, el servidor solo atiende peticiones sobre la parada confirmada y su conjunto de referencias. Una relación entre edificios debe estar documentada en la ficha que la ofrece.

## Organización prevista al implementar

| Directorio futuro | Responsabilidad |
|---|---|
| `apps/web` | Estados de paseo, descarga, reproducción, permisos, subtítulos y WebRTC |
| `apps/api` | Acceso privado, cuotas, supervisión de Live y búsqueda editorial |
| `packages/domain` | Tipos, validación de paquete, selección local y cálculo de saldo |
| `content/es/cartagena-fachadas` | Guiones, fuentes, manifiesto, licencias y marcas de locución |
| `tests` | Casos unitarios, recorridos de navegador, trazas sintéticas y evaluaciones de voz |

## Paquete de una ruta

El manifiesto contiene `routeId`, `version`, `locale`, `reviewedAt`, `stops`, `sources` y `assets`. Cada recurso indica ruta relativa, tamaño, suma de comprobación, licencia y crédito. Cada fuente identifica organismo, URL, título, fecha de consulta y sección. Un paquete publicado es inmutable. El borrador puede tener geometría nula y solo ofrece selección manual.

Ejemplo parcial del contrato de una parada. Los identificadores de fuente se resolverían en el manifiesto. El [guion](piloto.md) contiene las referencias completas.

```json
{
  "id": "casa-cervantes",
  "address": "Calle Mayor, 13",
  "proximity": null,
  "cue": "Busca los miradores blancos.",
  "facts": [
    {"id": "autor", "value": "Víctor Beltrí", "sources": ["region-7896"]},
    {"id": "vista", "value": "Miradores blancos y grandes dimensiones", "sources": ["municipal-09"]},
    {"id": "temas", "value": "Comercio, industria y minería", "sources": ["municipal-09"]}
  ],
  "stories": {
    "explore": {"script": "cervantes-explore", "facts": ["vista"]},
    "historian": {"script": "cervantes-historian", "facts": ["temas"]}
  },
  "faq": [{"question": "¿Quién la diseñó?", "facts": ["autor"]}]
}
```

El validador debe rechazar identificadores duplicados, enlaces a hechos sin fuente, recursos incompletos, locuciones sin texto, marcas fuera de orden, rutas de archivo externas y geometría parcial. La revisión humana contrasta cada frase, incluida la pista visual, con su referencia y la observación local. Ningún paquete cambia de versión a mitad de una visita.

## Descarga y posición

- Un [service worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) instala la interfaz y el paquete en una caché temporal versionada. Verificar tamaño e integridad antes de cambiar el puntero activo en IndexedDB. Fallo o falta de espacio conserva la versión íntegra anterior. Retirar restos temporales al arrancar.
- Mantener en IndexedDB solo versión, preferencias y progreso por parada. Comprobar la integridad tras cada reapertura. Si el navegador ha desalojado recursos, indicar qué falta y ofrecer recuperar el paquete cuando haya red. No prometer disponibilidad offline antes de una descarga correcta.
- No cachear solicitudes de API, cabeceras de acceso, enlaces de invitación, medios de usuario ni respuestas Live. Borrar elimina datos del paseo en el dispositivo y detiene cualquier sesión. La contabilidad del servidor tiene su [propio plazo](operacion.md).
- Usar [watchPosition](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition) en HTTPS tras autorización explícita. Filtrar muestras caducadas o de baja precisión. La geometría calibrada de cada parada define centro público, precisión máxima, radio de entrada y radio de salida mayor. Sugerir si dos muestras válidas consecutivas señalan un único candidato. Con solapamiento, mostrar selección manual. Evitar repeticiones tras descartar o confirmar.
- Dejar de observar y descartar muestras al pausar el paseo, al salir o al ocultarse. La [visibilidad de la página](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) es una señal adicional. El servidor aplica sus propios límites aunque no llegue el aviso de cierre.

## API propia propuesta

| Operación | Contrato y fallos |
|---|---|
| `GET /routes/{id}/{version}/manifest.json` | Metadatos de solo lectura y recursos relativos. Ante versión desconocida no mezclar otras versiones. |
| `POST /api/passes/redeem` | Código temporal en cuerpo. Emitir cookie de sesión restringida y asociar invitación, ruta y caducidad. Rechazar códigos consumidos o vencidos. |
| `POST /api/live` | Recibir versión, parada, oferta SDP y clave de idempotencia. Devolver respuesta SDP, identificador opaco local y saldo reservado. Sin acceso, versión incompatible, saldo agotado o proveedor inaccesible, volver a la ficha. |
| `POST /api/live/{id}/heartbeat` | Solo el titular puede actualizar presencia. El latido no amplía reservas. |
| `POST /api/live/{id}/close` | Idempotente. Invalidar la generación actual, solicitar cierre y marcar conciliación. Una repetición nunca vuelve a facturar. |

Usar un índice local de temas con sinónimos y preguntas revisadas. Si dos temas compiten, pedir aclaración. Si el catálogo carece de respuesta, abstenerse. La ficha y las fuentes visibles proceden del paquete, incluso si el modelo no delega. Ver [contrato del proveedor](voz.md).
