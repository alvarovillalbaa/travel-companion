# Arquitectura de una guía sin catálogo

[Inicio](../README.md) · [Investigación](investigacion.md) · [Voz](voz.md) · [Operación](operacion.md)

## Camino de una consulta

```mermaid
flowchart TD
    A["Nombre y localidad"] --> C["Candidatos"]
    B["Zona aproximada autorizada"] --> C
    C --> D{"¿Lugar confirmado?"}
    D -->|No| A
    D -->|Sí| E{"¿Evidencia vigente?"}
    E -->|Sí| H["Texto, citas y voz local"]
    E -->|No| F["Responses y web_search"]
    F --> G{"¿Respaldo suficiente?"}
    G -->|No| I["Aclarar o indicar el límite"]
    G -->|Sí| H
    H --> J["Pregunta escrita"]
    J --> E
    H --> K["GPT-Live opcional"]
    K -->|"Si delega"| L["Responses con web_search"]
    L --> G
```

El diagrama sigue la publicación de respuestas con citas. El audio en directo tiene su propio canal y puede adelantarse a esa comprobación. El [plan de voz](voz.md) define la alternativa estricta.

## Componentes previstos

| Módulo propuesto | Responsabilidad |
|---|---|
| `apps/web` | PWA TypeScript con React y Vite. Permisos, selector, lectura, WebRTC, caché local y guardado. Priorizar Safari en iPhone y Chrome en Android. |
| `apps/api` | Node.js y TypeScript sobre HTTPS con WebSocket persistente. Autorizar, reservar gasto, orquestar proveedores, resolver cancelaciones y supervisar Live. |
| `packages/places` | Contratos de búsqueda y cercanía. Normalizar candidatos, país, variantes de nombre y procedencia. |
| `packages/research` | Preguntas de búsqueda, evidencia, caducidad, citas y controles de publicación. |
| `packages/domain` | Tipos, estados, versiones del contexto, política de gasto y deduplicación. |
| `tests` | Proveedores simulados, Playwright y casos independientes de QA, excluidos de la compilación del producto. |

En el piloto, una instancia de servidor con SQLite persistente mantiene pases, reservas y conciliación. La caché temporal se separa de la contabilidad. No hay tablas por ciudad. Si se replica el servicio, migrar la contabilidad a un almacén transaccional compartido antes de aceptar dos instancias activas.

## Identificar el lugar

1. **Entrada escrita.** Normalizar espacios, variantes de escritura y país. Conservar diacríticos y nombre original. Buscar por nombre y localidad. Si falla el geocodificador, aceptar una identidad provisional confirmada por el viajero. Investigar con nombre, ciudad y país, comprobando de nuevo la entidad en las fuentes.
2. **Cerca de mí.** Tras explicar el envío y obtener permiso, tomar una muestra en primer plano. Reducir precisión en el dispositivo antes de la consulta. Probar como punto de partida una zona centrada en coordenadas redondeadas a tres decimales y radio de 300 m. No es anonimización. Si la incertidumbre del dispositivo supera el radio, ofrecer otra muestra o usar texto. No recoger una traza.
3. **Proveedores.** Evaluar [Geoapify Geocoding](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/) y [Places](https://apidocs.geoapify.com/docs/places/) detrás de un adaptador. Ejemplo de filtro para cercanía, `categories=tourism.sights` y `filter=circle:lon,lat,radiusMeters`. Verificar cobertura, atribución, cuotas y derechos de caché antes de adoptarlos. Mantener la búsqueda escrita si se desactivan.
4. **Candidatos.** Ordenar por concordancia con el nombre, región y distancia. Un rumbo disponible puede ordenar empates si se autoriza. Un sensor impreciso, una calle estrecha o un nombre repetido requieren selección. En el piloto toda narración parte de una confirmación.
5. **Cambio de contexto.** Crear un identificador nuevo al confirmar. Incrementar una generación al corregir lugar o pregunta. Descartar respuestas de generaciones anteriores. Cerrar Live si cambia el lugar. Comparar dos monumentos solo si la persona pide relacionarlos, pasando sus dos identidades y verificando por separado las atribuciones.

## Contratos de la aplicación

Diseño interno, independiente de los nombres de los proveedores. Cada operación con coste exige pase válido, clave de idempotencia y una reserva. Los endpoints de API quedan fuera de la caché del navegador.

| Operación | Entrada y resultado |
|---|---|
| `POST /api/passes/redeem` | Canjear código temporal por una sesión restringida con saldo para cualquier destino. |
| `POST /api/places` | Texto o zona aproximada autorizada. Devolver candidatos, contexto territorial y atribución. |
| `POST /api/visits` | Confirmar candidato o nombre provisional y localidad. Devolver `visitId`, identidad pública y generación. |
| `POST /api/research` | Validar visita, generación, idioma, enfoque y pregunta. Devolver respuesta documentada, parcial, ambigua, sin evidencia o error recuperable. |
| `POST /api/live` | Validar visita, oferta SDP, permisos y saldo. Devolver respuesta SDP, reserva y vencimiento. |
| `POST /api/live/{id}/heartbeat` y `/close` | Señal de presencia y cierre idempotente. El servidor conserva la autoridad sobre el vencimiento. |
| `POST /api/trips/prepare` | Experimento H4. Generar candidatos y coste previsto. Iniciar investigación por lotes únicamente al confirmar. |

En el navegador, instalar la interfaz con un [service worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) y guardar en IndexedDB solo pasajes permitidos, fuentes, fechas y preferencias elegidas. Probar pérdida de la caché, borrado y reapertura sin red. La primera consulta sin datos previos requiere conexión.

Una visita pertenece a su pase y solo existe durante el paseo. Responder con estado de acceso, conflicto de versión, límite o proveedor no disponible según el fallo. Reintentar una operación sin duplicar coste.

## Herramientas y límites

| Capacidad | Decisión |
|---|---|
| Ubicación y orientación | Sensores gestionados por la interfaz, sin acceso libre del modelo. |
| Lugares cercanos e identificación | Adaptador de lugares, validación por el visitante y contexto visual opcional. |
| Web | Herramienta alojada `web_search`. Las claves residen en servidor. La consulta se reduce a lo necesario. |
| Memoria | Idioma, enfoque y lugares que el viajero guarda en el dispositivo. Sin perfil remoto por defecto. |
| Rutas, meteorología y eventos | Módulos posteriores, con fuentes fechadas y fallos independientes. Una secuencia de paradas no garantiza una ruta transitable. |

Consultar la [geolocalización web](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API), [visibilidad de la página](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) y la propiedad [localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService) antes de validar cada móvil. Solo activar síntesis local cuando exista voz compatible. El texto siempre debe seguir accesible.
