# Fuentes para la agenda de actividades en CABA (relevamiento 2026-11-10)

Objetivo del CEO: recopilar cada semana las actividades de los próximos 90 días y publicarlas automáticamente, **solo de fuentes oficiales que permitan reutilizar sus datos**, citando la fuente y la fecha de actualización.

## 1. Turismo BA: “Qué hacer esta semana” (la mejor candidata)

- **URL:** https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana (Ente de Turismo, GCBA).
- **Licencia:** los contenidos del GCBA se publican bajo **Creative Commons Atribución 2.5 Argentina**, que permite el uso comercial citando la fuente ([términos y condiciones](https://buenosaires.gob.ar/terminos-y-condiciones)). A confirmar con un abogado antes del uso comercial; el subdominio de turismo podría tener términos propios.
- **robots.txt:** permite rastrear la agenda y pide `Crawl-delay: 10` (un pedido cada 10 s como mínimo).
- **Formato:** la página incluye en su HTML un arreglo JSON con unas 110 actividades. Campos: `nombre_actividad`, `descripcion`, `categoria_actividad_filtro` (Música, Teatro, Feria, Gastronomía...), `proveedor` (lugar), `calle_altura`, `barrio`, `latitud` y `longitud`, `precio_filtro` (`0` = gratis), `tags` (por ejemplo “Gratis”), `dias_horarios` (texto), `fecha_inicio` y `url_boton`. En el navegador, esos datos se transforman en schema.org `Event`.
- **Problemas:**
  1. **Ventana de una semana**, no de 90 días.
  2. **Desactualizada al relevar:** el 10 de noviembre mostraba la semana del 26 de octubre al 1 de noviembre.
  3. **`fecha_inicio` no es la fecha del evento** (ejemplo: `2026-10-23` para un evento del “Sábado 31, 20 h.”). La fecha real está en texto libre (`dias_horarios`) y a veces no menciona el mes.
  4. Las fotos pueden tener derechos de terceros: **no copiarlas** sin confirmar.
  5. Es un formato interno de la página, no una API documentada: puede cambiar sin aviso.

## 2. Buenos Aires Data (portal de datos abiertos)

- https://data.buenosaires.gob.ar, con API CKAN. Datasets culturales (“actividades-culturales”, “eventos-direccion-general-musica”) con licencia **CC BY 2.5 AR**.
- Mayormente **históricos o anuales** (zip, xlsx, geojson): sirven para análisis, no para la agenda futura.
- Al relevar, el portal respondía **503** y su firewall rechazaba pedidos automáticos.

## 3. LINDA (linda.gob.ar)

- Guía oficial de planes de la Ciudad, con recomendaciones personalizadas. **Es competencia directa**.
- No se encontró licencia de reutilización ni API. No usar sin permiso explícito.

## 4. Fuentes a evaluar (agenda futura real)

Programación oficial con fechas concretas a semanas o meses vista. Requieren revisar términos uno por uno:

- Complejo Teatral de Buenos Aires (San Martín, Regio, de la Ribera, Sarmiento, Alvear).
- Usina del Arte, Centro Cultural Recoleta, Centro Cultural San Martín, Planetario.
- Teatro Colón.
- Centro Cultural Kirchner (Nación: términos distintos).
- Ferias y festivales de la Ciudad (BA Celebra, BAFICI, Tango BA).

Las ticketeras privadas (Ticketek, Passline, Alternativa Teatral...) **no** se recopilan: sus términos suelen prohibirlo. El camino con ellas es un acuerdo o un programa de afiliados (Fase 3 del roadmap).

## 5. Propuesta de importador (para aprobar)

1. **Cada lunes**, GitHub Actions (gratis dentro de la cuota) descarga la página de Turismo BA, identificándose como `HAGAMOS-bot (+https://hagamos.pages.dev)` y con un solo pedido.
2. **Solo entra una actividad si su fecha se puede leer sin ambigüedad**, con día y mes explícitos o un rango (“Del viernes 30 de octubre al domingo 1 de noviembre”). Si la fecha es ambigua (“Sábado 31”), la actividad se descarta y queda en un reporte. Nunca se inventa un mes.
3. Se guardan solo las actividades **dentro de los próximos 90 días**; las que ya pasaron se eliminan.
4. **Si la fuente está desactualizada** (su semana ya pasó), no se publica nada nuevo y se abre un aviso en GitHub.
5. Cada actividad muestra **“Fuente: Turismo BA, actualizado el [fecha]”**, con link al original y la licencia citada. Sin fotos.
6. Se publica sola (decisión del CEO), con validación automática: si algo falla, no se publica y se avisa.
7. Agregar fuentes del punto 4 una por una, después de revisar sus términos.

**Expectativa realista:** con esta fuente sola, la agenda va a tener **pocas decenas de actividades confiables por semana**, no 90 días completos. Los 90 días requieren sumar las fuentes del punto 4.

## Actualización 2026-11-11: búsqueda de nuevas fuentes oficiales

| Fuente | Resultado | ¿Se puede automatizar? |
| --- | --- | --- |
| **Complejo Teatral** | Agenda con fechas a varias semanas (HTML estable). | **Sí, activa** desde la iteración 4. |
| **Usina del Arte** | Las agendas mensuales con fechas (`/usinadelarte/agenda-Noviembre-0`) son de **2018**; la programación actual (`/cultura/programacion-usina-del-arte`) no tiene fechas. | No por ahora. |
| **Planetario** | La página de agenda redirige (302) y la portada no trae fechas. | No por ahora. |
| **Centro Cultural Recoleta** | Error de conexión segura (TLS) al consultar. | No por ahora. |
| **Turismo BA** | Sigue mostrando la semana del 26/10 al 1/11. | Activa; el importador la marca “desactualizada” y no publica nada vencido. |

**Conclusión:** la agenda completa no va a salir solo de fuentes oficiales. El camino más corto a un volumen real son las **alianzas** (Alternativa Teatral, Microteatro, Teatro Ciego, Passline: kit en `05_ALIANZAS_FUENTES_PRIVADAS.md`) y **“Sumá tu evento”**. Ambas esperan decisiones del CEO: mandar los emails y definir el email de contacto del proyecto.
