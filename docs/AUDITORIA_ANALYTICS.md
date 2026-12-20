# Auditoría de Google Analytics (GA4) — 08/12/2026

Propiedad `Hagamos` (properties/566379327, flujo web `G-Q683RLYTVP`). Datos leídos directo de la API de GA4 con la
cuenta de servicio de solo lectura (25/11 al 08/12), más el código de medición (`src/analytics/`, `ConsentBar.tsx`)
y el reporte diario (`scripts/ga-report.mjs`). Nada de lo que sigue es estimado a ojo: cada número sale de una consulta.

## Resumen en una línea

**De las 551 sesiones que GA4 muestra, unas 150–170 son de personas.** El resto son pruebas nuestras (213 desde
`localhost`), Lighthouse de GitHub (~200, pantalla 412×823) y lectores de links de Meta (~100). Además, **cada página
que se abre navegando dentro del sitio se cuenta dos veces**, y por eso la "tasa de interacción" del 95 % es falsa.

## 1. Qué está ensuciando los datos (con evidencia)

| # | Problema | Evidencia | ¿Sigue pasando? |
|---|---|---|---|
| 1 | **Pruebas en `localhost`** (Lighthouse/Playwright en GitHub) | `hostName = localhost`: 213 sesiones (192 solo el 04/12) | No desde el 05/12 (filtro por dominio en `esVisitaReal`) |
| 2 | **Lighthouse en Actions** (Des Moines, Boydton, San Antonio, Phoenix, Flint Hill = centros de datos de Microsoft) | 200 sesiones con pantalla 412×823, ~3 s cada una; entran por `/index.html`, `/agenda.html` | No desde el 05/12 |
| 3 | **Lectores de links de Meta** (Prineville, Forest City, Altoona, Luleå, Dublín, Fort Worth = centros de datos de Meta) | 76 sesiones con pantalla 2000×2000 (16 por día hasta el 07/12) **y otras con 412×915** que vienen como `m.facebook.com` / `facebook` | Parcial: el 08/12 se frenó por pantalla 2000×2000 y por agente (`facebookexternalhit`, `meta-external*`). **Las de 412×915 desde centros de datos no las frena nada** |
| 4 | **Páginas vistas dobles** al navegar dentro del sitio | Hoy cada página tiene 2 vistas por persona: una `/agenda/categoria/musica` (la manda el sitio) y otra `/agenda/categoria/musica?fecha=…` (la manda GA sola). La opción "Cambios de página según el historial del navegador" de la medición mejorada está prendida y el sitio además manda la suya | **Sí, hoy** |
| 5 | **Lo que la gente escribe llega a GA** | Aparecen `/buscar?q=Pizza`, `?q=palermo`: la vista automática del punto 4 manda la URL completa. Va contra la regla "nunca se manda lo que alguien escribe" | **Sí, hoy** |
| 6 | **Tus visitas y las de Claude** | Buenos Aires "recurrente" = 56 sesiones de ~6 min (mucho más largas que el resto). Hoy hay `?fbclid=prueba-claude`, `/?v=efc9f8d`, `/?c=1`: verificaciones de Claude en producción | **Sí**: no hay ninguna marca de tráfico interno |
| 7 | **La meta de 100k cuenta todo** | `goal.sessions = 548` en `latest.json` incluye 1, 2, 3 y 6 | Sí |
| 8 | **Retención de datos en 2 meses** | `eventDataRetention: TWO_MONTHS` | Sí: en febrero no vas a poder comparar diciembre en Explorar |
| 9 | **URL del flujo vieja** | El flujo dice `https://hagamos.pages.dev` | Sí (cosmético, no rompe la medición) |
| 10 | **Eventos clave incompletos** | Marcados: `purchase` (viene de fábrica), `compartir_whatsapp`, `save_plan`. Faltan `ticket_click`, `directions_click`, `add_to_calendar`, `guardar`, `agregar_pantalla_inicio` | Sí |

Por qué el 95 % de interacción es falso: GA cuenta como "sesión con interacción" la que tiene 2 o más páginas vistas.
Con la página doble (y antes del 08/12 también la de entrada doble), casi toda sesión llegaba a 2 vistas aunque fuera
un robot de 3 segundos. **La tasa de interacción y las páginas por sesión hasta hoy no sirven para decidir.**

Ojo con una limitación de GA4: **no tiene filtros por dominio, país, ciudad ni pantalla** (Universal Analytics sí
tenía). Los únicos filtros de datos que existen son "tráfico interno" (por IP o por un parámetro) y "tráfico de
desarrolladores". Su filtro de bots conocidos viene prendido y no se puede tocar, y como se ve arriba, no alcanza.
Por eso el plan combina tres capas: **configuración de GA + código del sitio + filtro en nuestros reportes**.

## 2. Configuración de GA (hecha por el dueño el 08/12/2026)

La cuenta de servicio de Claude es de solo lectura: estos cambios los hizo el dueño en la consola. Verificado por la
API el 08/12 lo que la API deja leer (✅); el resto se confirma en la consola o con la prueba de Tiempo real.

| # | Qué | Dónde | Estado |
|---|---|---|---|
| 1 | Medición mejorada: **apagado** "Cambios en la página según el historial del navegador" (vista doble y `?q=` en GA), "Búsqueda en el sitio" e "Interacciones con formularios". Prendidos: desplazamientos, clics salientes, descargas, video | GA → Administrar → Flujos de datos → Hagamos → Medición mejorada (engranaje) | ✅ API |
| 2 | URL del flujo: `https://www.chehagamos.com` | Mismo flujo | ✅ API |
| 3 | Regla de tráfico interno "Dueño" (`traffic_type = internal`): IPv4 del dueño con "es igual a" (+ IPv6 con `::/64` si la tiene) | **Tag Manager** (la etiqueta de Google se migró al contenedor `GTM-5D7ZVNKB`): Configuración → etiqueta de Google → Definir el tráfico interno. Ya no está en "Configurar los ajustes de la etiqueta" de GA | Hecho (la API no lo muestra) |
| 4 | Filtros de datos **activos**: "Internal Traffic" (excluir `traffic_type = internal`), "Tráfico de desarrolladores" (excluir) y "Tráfico de nombre de host web" (**incluir solo** `www.chehagamos.com`, coincide exactamente) | GA → Administrar → Recopilación y modificación de datos → Filtros de datos | Hecho (la API no lo muestra) |
| 5 | Retención de datos de eventos: 14 meses | GA → Administrar → Retención de datos | ✅ API |
| 6 | Dispositivos del dueño marcados con la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`) (compu, celular y los navegadores internos de Instagram y Facebook) | Cada navegador; se confirma en "Cómo funciona" | Hecho por el dueño |
| 7 | Eventos clave: `compartir_whatsapp`, `save_plan`, `ticket_click`, `directions_click`, `add_to_calendar`, `guardar`, `agregar_pantalla_inicio` (+ `purchase` de fábrica) | GA → Administrar → Eventos clave, con "Crear con código" (nunca "Crear sin código": duplica desde `page_view`) | ✅ API |

Notas para la próxima vez:
- **No usar el filtro de "condiciones personalizadas"** para ciudades o pantallas de robots: borra datos para siempre
  y puede llevarse personas reales. Eso lo hace `ga-report.mjs` sin borrar nada.
- Los filtros **no son retroactivos**: lo anterior al 08/12 por la tarde sigue sucio en la web de GA. Para comparar,
  usar `content/analytics/latest.json` (filtra también hacia atrás).
- Prueba rápida de que el filtro interno funciona: abrir el sitio desde un dispositivo marcado y mirar GA → Tiempo
  real: no tiene que aparecer.
- En Tag Manager no hace falta crear etiquetas ni tocar "Enviar".
- El tráfico de Measurement Protocol no pasa por el filtro de nombre de host: no lo usamos.

## 3. Lo que hace el código (hecho el 08/12/2026, salvo 5)

1. **Marca "equipo" por dispositivo** (resuelve tus visitas aunque cambie la IP, y las de Claude):
   abrir una vez el sitio con la marca de equipo (el parámetro está en `esEquipo`, `src/analytics/analytics.ts`) en cada navegador/celular tuyo deja guardada la marca;
   desde ahí GA recibe `traffic_type: internal` (lo descarta el mismo filtro del punto 2.3) y el píxel de Meta no se
   carga. la marca opuesta la saca. En "Cómo funciona" se ve si el dispositivo está marcado. Claude, cuando revise
   producción, entra siempre con esa marca (regla nueva en la skill `hagamos-qa`), y nunca más con `?v=` o `?fbclid=`
   inventados. Mientras tanto, hoy ya podés usar "Cómo funciona → Medición de visitas → Desactivar" en tus
   dispositivos: apaga GA y el píxel en ese navegador.
2. **Contar personas, no robots** (hecho, ajustado el 08/12 a pedido del dueño: "no perder ningún usuario real"):
   GA y el píxel se cargan con la primera señal de una persona (toque, clic, mover el mouse o la rueda, desplazarse,
   tecla) **o a los 8 segundos con la página a la vista**, aunque no toque nada. Los lectores de Meta y Lighthouse se
   van en 3 a 5 segundos sin tocar nada. Lo único que no se cuenta es alguien que abre y se va en menos de 8 segundos
   sin tocar la pantalla: GA mismo lo marca como "sin interacción" (su umbral es 10 s), así que el número principal no
   pierde nada. El origen (red social, `utm`, `fbclid`) se conserva.
3. **Página vista una sola vez**: el sitio manda una sola vista por página (con prueba automática, también cuando GA
   carga tarde). La vista doble que agregaba GA por su cuenta se cortó con la casilla del punto 2.1 (hecho).
4. **Reporte diario y meta con números limpios**: `ga-report.mjs` y la meta cuentan solo `www.chehagamos.com`, sin
   pantallas de robot (2000×2000, 412×823, 800×600) ni ciudades de centros de datos, y además publican
   **"sesiones con interacción"** como número principal. `latest.json` trae los dos (bruto y limpio) para ver la
   diferencia.
5. **(Opcional, más adelante)** Cloudflare sabe de qué red viene cada visita (ASN). El middleware podría marcar las
   que vienen de redes de Meta, Microsoft, Amazon y Google Cloud para no medirlas. Toca cabeceras: pasa por
   `appsec-hardening-guardian`. Solo si después de 1 a 3 todavía se cuela algo.

6. **Lector de Meta en iPhone (19/12/2026):** desde el 12/12 el lector de links de Meta llega como iOS con pantalla
   440×956, en inglés, desde Facebook o Threads (61 sesiones en una semana, 1 con interacción, todas desde Prineville,
   Forest City, Luleå, Dublín, Fort Worth y Springfield). `esVisitaReal` ya no lo mide (misma regla que 412×915: solo
   la combinación con inglés y Meta). El reporte limpio ya lo sacaba por ciudad. El pico de Estados Unidos que se ve
   en la web de GA (≈190 sesiones el 04/12, pantalla 412×823) es el Lighthouse de GitHub, frenado desde el 05/12: los
   filtros de GA no son retroactivos, así que en la web queda hasta que salga de la ventana de 28 días (≈01/01/2027).

7. **Revisión del 20/12/2026** (dueño: "seguir limpiando analytics de bots y de pruebas de Claude"):
   - Los tres disfraces del lector de Meta ya no entran: 2000×2000 desde el 08/12, 412×915 desde el 12/12 y 440×956
     desde el 20/12. Desde el 17/12 lo que queda es gente (Buenos Aires y conurbano, Google, Instagram).
   - **Pantalla 0×0:** 4 sesiones de Buenos Aires de ~18 min en 14 días. Ninguna persona tiene una pantalla sin
     tamaño: es un navegador automático o escondido (el navegador interno de las revisiones de Claude es el sospechoso).
     `esVisitaReal` ya no lo mide y `ga-limpio.mjs` lo saca de los reportes, también hacia atrás.
   - **El navegador interno de Claude en la PC del dueño quedó marcado como equipo** (20/12). Claude en Chrome usa el
     Chrome del dueño: vale su marca.
   - **Detector de robots nuevos:** `ga-report.mjs` deja en `latest.json` → `robotsSospechosos` las firmas que pasan
     el filtro y se portan como robots (≥ 3 sesiones en 7 días, < 20 % de interacción y < 5 s, o pantalla sin tamaño).
     El parte del orquestador las muestra en amarillo. Al aparecer una: sumar la firma a `esVisitaReal` y a
     `ga-limpio.mjs`, con test, y anotarla acá.
   - Restos sueltos (China, ciudad desconocida, 0 s): no cuentan en el número principal (sesiones con interacción).

## 4. Cómo mirar los números desde hoy

- **Número de verdad**: sesiones con interacción en `www.chehagamos.com` (no "sesiones" ni "usuarios" a secas).
- **Corte de datos**: todo lo anterior al día en que se apliquen 2.1 y 2.3 está contaminado. Para comparar, usar
  la serie limpia del reporte diario (punto 3.4), que se puede recalcular hacia atrás con los filtros de dominio,
  pantalla y ciudad.
- **Redes sociales**: mirar "facebook" solo con interacción; el bruto incluye a los lectores de Meta que llegan en el
  minuto en que sale cada publicación.
- **Primera corrida del reporte limpio (08/12)**: 541 sesiones brutas en 28 días → **160 de personas (30 %)**, 153
  con interacción. De redes, Facebook queda en 3 sesiones reales y Threads en 1: casi todo lo que GA mostraba como
  "facebook" era el lector de links de Meta.
- **Estimación limpia al 08/12** (desde el 25/11): ~151 sesiones de Argentina en el dominio real, más una decena de
  otros países que parecen personas. Una parte de las de Buenos Aires son tuyas y de Claude.
