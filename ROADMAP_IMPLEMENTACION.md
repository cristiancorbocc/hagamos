# Roadmap de implementación: “Che, hagamos”

**Fecha:** 2026-11-11 · **Base:** sitio en hagamos.pages.dev (beta, sin indexar), 321 pruebas, agenda automática semanal.
Complementa `ROADMAP_CABA.md` (estrategia) y `research/06_MONETIZACION.md` (negocio). Este documento dice **qué construir, en qué orden y qué hace falta para cada cosa**.

**Leyenda.** Esfuerzo: S (≤1 día), M (2 a 4 días), L (1 a 2 semanas). 🔓 = lo puedo hacer ya, sin costo ni permisos. 🔑 = necesita una decisión o un permiso del CEO.

## Diagnóstico

| Fortalezas | Huecos |
| --- | --- |
| Valor en un toque, sin registro | El contenido de planes es poco (14 borradores) y nada está aprobado |
| Agenda real que se actualiza sola | Agenda chica: una sola fuente activa, sin fiestas ni teatro independiente |
| Marca y diseño propios, accesible y rápido | Al compartir por WhatsApp no aparece imagen de vista previa |
| SEO/GEO listo para encender | No hay medición: no sabemos qué funciona |
| Privado por diseño | Todo vive en un dispositivo: no hay forma de decidir en grupo |

## Ahora (semanas 1 a 2): pulido y crecimiento sin costo

| # | Mejora | Por qué | Esfuerzo | Requiere |
| --- | --- | --- | --- | --- |
| 1 | **Página propia por actividad** (`/agenda/:id`) con fecha, sala, “Entradas”, “Agendar” y WhatsApp | Hoy el link compartido manda a la fuente; con página propia, cada actividad compartida trae gente a la app y suma SEO de cola larga | M | 🔓 |
| 2 | **Imagen de vista previa para WhatsApp y redes** (Open Graph) generada en el build, con la marca | Un link con imagen se toca mucho más que uno pelado: es el motor de crecimiento | M | 🔓 |
| 3 | **Agenda con “Hoy” por defecto** cuando hay funciones hoy, y orden por próxima fecha | Responde a “¿qué hacemos *hoy*?” sin tocar nada | S | 🔓 |
| 4 | **Filtro por zona** (Centro, Palermo, San Telmo/La Boca, Recoleta…) con una tabla de salas a barrio | “Cerca de casa” es la segunda pregunta después de “cuándo” | S | 🔓 |
| 5 | **Personalización en el dispositivo:** lo que marcaste “¡Un golazo!” sube planes parecidos; “Ni ahí” los baja | Mejores recomendaciones sin enviar datos | M | 🔓 |
| 6 | **Más ideas para amigos y grupos** (borradores nuevos, hasta llegar a 30) | Hoy hay 3 ideas para grupos: se repiten rápido | M | 🔓 redacto / 🔑 apruebas |
| 7 | **Revisión editorial de las 14 ideas** (sesión guiada: apruebo, edito, descarto) | Sin contenido aprobado no hay lanzamiento | S | 🔑 tu tiempo |

**Criterio de listo:** pruebas y auditoría axe en verde, Lighthouse móvil ≥ 90 en rendimiento y accesibilidad, y revisión visual en 320, 390 y escritorio.

## Siguiente (semanas 3 a 6): agenda completa y medición

| # | Mejora | Por qué | Esfuerzo | Requiere |
| --- | --- | --- | --- | --- |
| 8 | **Medición anónima** (Cloudflare Web Analytics o propia, sin cookies ni datos personales) | Sin datos no hay producto ni venta a salas | S | 🔑 aprobación + texto de privacidad revisado |
| 9 | **Más fuentes oficiales** (Usina del Arte, Centro Cultural Recoleta, Planetario, BA Celebra) | Más volumen sin riesgo legal | M por fuente | 🔓 investigo términos / 🔑 confirmás licencia |
| 10 | **Alianzas privadas** (Alternativa Teatral, Microteatro, Teatro Ciego, Passline): el lector schema.org ya está | Teatro independiente y fiestas: el corazón de la propuesta | S por socio | 🔑 mandás el email (ya redactado) |
| 11 | **“Sumá tu evento”** para productoras chicas, con revisión antes de publicar | Agenda de nicho (fiestas, ciclos, jams) que nadie más tiene | M | 🔑 email de contacto del proyecto |
| 12 | **App instalable (PWA):** ícono en la pantalla de inicio y funcionamiento sin conexión para lo guardado | Volver a abrir sin buscar el link = hábito | M | 🔓 |
| 13 | **Pruebas de punta a punta en navegador real** (Playwright) en CI | Atrapa bugs que las pruebas unitarias no ven | M | 🔑 consumo de minutos de GitHub (bajo) |

## Después (semanas 7 a 12): grupo y negocio

| # | Mejora | Por qué | Esfuerzo | Requiere |
| --- | --- | --- | --- | --- |
| 14 | **Votación en grupo por link:** armás 3 opciones, mandás un link, el grupo vota sin cuenta y gana una | Resuelve el dolor real (“nos ponemos de acuerdo en el grupo”) y es viral por naturaleza | L | 🔑 primer backend (Cloudflare Workers + base de datos), costo y privacidad |
| 15 | **Destacados para salas** (etiqueta “Patrocinado”) + panel de estadísticas | Primer ingreso | L | 🔑 medición, legales, facturación |
| 16 | **Links de afiliado en “Entradas”** | Ingreso por comisión | S por socio | 🔑 acuerdos |
| 17 | **Alertas** (“avisame si hay microteatro el finde”) por email o push, con consentimiento | Retención | L | 🔑 proveedor de email, privacidad |
| 18 | **Lanzamiento público:** nombre aprobado, dominio, indexación encendida (`INDEXING_ENABLED = true`), borradores apagados (`BETA_SHOWS_DRAFTS = false`) | Pasar de beta a producto | S técnico | 🔑 INPI, dominio, legales, contenido aprobado |

## Dependencias críticas (lo que destraba más cosas)

1. **Medición anónima (#8)** → destraba decidir con datos y vender Destacados.
2. **Email de contacto del proyecto** → destraba “Sumá tu evento”, alianzas y salas.
3. **Revisión editorial (#7) e INPI** → destraban el lanzamiento público.
4. **Primer backend (#14)** → destraba votación en grupo, Destacados y alertas. Conviene decidirlo una sola vez: Cloudflare Workers + D1 (mismo proveedor, plan gratuito al inicio, a cotizar).

## Cómo trabajamos cada mejora

1. Rama propia → código, pruebas (unitarias + axe) → revisión visual en 3 tamaños, claro y oscuro.
2. Publicación en hagamos.pages.dev (link único de feedback) con registro en `DECISIONS.md`.
3. Lo marcado 🔑 no avanza hasta tener tu OK explícito.

## Métricas por etapa (cuando haya medición)

| Etapa | Señal de éxito |
| --- | --- |
| Ahora | Más de la mitad de las visitas abre un plan o una actividad |
| Siguiente | Al menos 10 % comparte algo por WhatsApp; 20 % vuelve a la semana |
| Después | Primeras 3 salas pagando; votaciones con 3 o más votantes por link |

Las metas exactas se fijan después de 4 semanas de medición.
