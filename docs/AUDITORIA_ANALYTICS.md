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

## 2. Lo que tenés que hacer vos en GA (≈15 minutos, una vez)

La cuenta de Claude es de solo lectura: estos cambios los tiene que hacer alguien con rol Editor o Administrador.

1. **Cortar la página doble y la fuga de búsquedas** (lo más urgente).
   Admin → Recopilación y modificación de datos → Flujos de datos → Hagamos → Medición mejorada (el engranaje):
   - Páginas vistas → "Mostrar configuración avanzada" → **destildar "Cambios en la página según los eventos del
     historial del navegador"**.
   - **Apagar "Búsqueda en el sitio"** (mandaría lo que la persona escribe; `site_search` ya lo medimos sin el texto).
   - **Apagar "Interacciones con formularios"** (solo suma ruido: `form_start`).
   - Dejar prendidos desplazamientos, clics salientes, descargas y video.
2. **Definir tu tráfico interno por IP.**
   Flujos de datos → Hagamos → Configurar los ajustes de la etiqueta → Mostrar más → **Definir el tráfico interno** →
   Crear: nombre "Dueño", `traffic_type` = `internal`, regla "La dirección IP es igual a" tu IP.
   - Tu IP la ves en GA mismo ("Buscar mi dirección IP") o en whatismyip. **Cargá también la IPv6** (muchos
     proveedores de Argentina dan las dos): para IPv6 usá "comienza con" y los primeros 4 bloques.
   - Limitación honesta: si tu proveedor te cambia la IP, o estás con datos del celular, la regla deja de cubrirte.
     Por eso existe el punto 3 de la sección siguiente (marca por dispositivo), que no depende de la IP.
3. **Prender el filtro.** Admin → Recopilación y modificación de datos → Filtros de datos → "Internal Traffic" →
   está en **Prueba**: dejalo un día así, mirá en Informes → Tiempo real que tus visitas aparezcan marcadas, y pasalo
   a **Activo**. Hacé lo mismo con "Developer Traffic" (tráfico de desarrolladores). **No es retroactivo**: lo de
   antes queda sucio, lo que sigue sale limpio. Activo descarta los datos para siempre (no se recuperan).
4. **Retención de datos**: Admin → Recopilación y modificación de datos → Retención de datos → **14 meses**.
5. **Eventos clave**: Admin → Visualización de datos → Eventos clave → sumar `ticket_click`, `directions_click`,
   `add_to_calendar`, `guardar` y `agregar_pantalla_inicio`. Si querés, borrá `purchase` (no vendemos nada).
6. **URL del flujo**: en el flujo de datos, cambiar `https://hagamos.pages.dev` por `https://www.chehagamos.com`.
7. **Un informe "Personas reales" para mirar en la web de GA** (mientras se acumulan datos limpios):
   Informes → cualquier informe → "Agregar comparación" → Nombre de host = `www.chehagamos.com` **y** País =
   Argentina. Para la vista de todo el mundo, excluir las ciudades de centros de datos (Prineville, Forest City,
   Altoona, Luleå, Boardman, Des Moines, Boydton, Council Bluffs, Ashburn, Fort Worth, San Antonio, Phoenix, Flint Hill,
   Moses Lake, Cheyenne, Dublin).

## 3. Lo que hace Claude en el código (hecho el 08/12/2026, salvo 3 y 5)

1. **Marca "equipo" por dispositivo** (resuelve tus visitas aunque cambie la IP, y las de Claude):
   abrir una vez `https://www.chehagamos.com/?equipo=1` en cada navegador/celular tuyo deja guardada la marca;
   desde ahí GA recibe `traffic_type: internal` (lo descarta el mismo filtro del punto 2.3) y el píxel de Meta no se
   carga. `?equipo=0` la saca. En "Cómo funciona" se ve si el dispositivo está marcado. Claude, cuando revise
   producción, entra siempre con esa marca (regla nueva en la skill `hagamos-qa`), y nunca más con `?v=` o `?fbclid=`
   inventados. Mientras tanto, hoy ya podés usar "Cómo funciona → Medición de visitas → Desactivar" en tus
   dispositivos: apaga GA y el píxel en ese navegador.
2. **Contar solo a quien interactúa**: cargar GA y el píxel recién con el primer toque, desplazamiento o tecla (o
   cuando la persona vuelve a una pestaña que tenía de fondo). Los lectores de Meta, Lighthouse y casi todos los robots
   abren la página y se van sin tocar nada, así que no entran nunca, sin depender de listas que Meta cambia. Lo que
   se pierde: alguien que entra y se va sin tocar ni desplazar (una visita que igual no dice nada). El origen (red
   social, `utm`, `fbclid`) se conserva porque la URL de entrada se manda igual.
   Es un cambio de criterio de la meta de 100k (pasa a contar personas que hicieron algo): **necesita tu OK**.
3. **Página vista una sola vez**: el sitio manda una sola vista por página (con prueba automática, también cuando GA
   carga tarde). La vista doble que agrega GA por su cuenta **solo se corta con la casilla del punto 2.1**: desde el
   código no hay forma soportada de apagarla.
4. **Reporte diario y meta con números limpios**: `ga-report.mjs` y la meta cuentan solo `www.chehagamos.com`, sin
   pantallas de robot (2000×2000, 412×823, 800×600) ni ciudades de centros de datos, y además publican
   **"sesiones con interacción"** como número principal. `latest.json` trae los dos (bruto y limpio) para ver la
   diferencia.
5. **(Opcional, más adelante)** Cloudflare sabe de qué red viene cada visita (ASN). El middleware podría marcar las
   que vienen de redes de Meta, Microsoft, Amazon y Google Cloud para no medirlas. Toca cabeceras: pasa por
   `appsec-hardening-guardian`. Solo si después de 1 a 3 todavía se cuela algo.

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
