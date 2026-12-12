# DESIGN.md — Che, hagamos (www.chehagamos.com)

Ficha de diseño propia (dueño, 11/12/2026: "escribir el DESIGN.md propio desde la marca", en lugar de copiar el de
otras marcas). La leen `impeccable` y cualquier agente antes de tocar algo visible. Fuente de verdad de los valores:
`src/styles/app.css` (variables de `:root`); reglas completas de UX y componentes: `docs/UX_UI.md`; marca y voz:
skill `hagamos-brand`. Si algo de acá choca con esos archivos, mandan ellos y se corrige esta ficha.

## 1. Qué es y cómo se tiene que sentir

Un **sitio web** (nunca "app") para decidir qué hacer en Buenos Aires hoy. Público de 18 a 65, porteños, gente del
conurbano y turistas, casi todos desde el celular. Tiene que sentirse como una guía porteña hecha con oficio: **clara,
rápida, cálida y con humor**, nivel "Apple del entretenimiento". Lo que manda en cada pantalla es el plan real (la
foto, cuándo, dónde) y la acción siguiente (mandarlo al grupo, cómo llegar). Nada decorativo que no ayude a salir.

Palabras guía: porteño, editorial, vivo, confiable, simple. Antirreferencias: plantilla genérica de IA, portal de
noticias cargado, ticketera, dashboard.

## 2. Color

Un solo acento: el **naranja fileteado**. Todo color va por variable: en modo oscuro cambian solas.

| Rol | Variable | Claro | Oscuro |
|---|---|---|---|
| Fondo de página | `--paper` | #f6f5f2 | #0b0b0c |
| Superficie (tarjetas, paneles) | `--surface` | #ffffff | #18181b |
| Superficie apagada (foto cargando) | `--surface-muted` | #ebe9e4 | #232327 |
| Texto | `--ink` | #121212 | #f5f5f7 |
| Texto secundario | `--ink-muted` | #5b5b5f | #a1a1aa |
| Bordes | `--border` / `--border-strong` | #e4e2dd / #8a8780 | #2a2a2e / #6e6e76 |
| Acento de marca (fondos, botón principal) | `--brand` | #ff4a1c | #ff4a1c |
| Texto sobre el acento | `--on-brand` | #121212 (el blanco no da AA) | #121212 |
| Acento para texto, links y foco | `--accent` | #c42b0e | #ff7a57 |
| Tinte del acento (activo, hover suave) | `--brand-tint` | #ffe6de | #3a1710 |
| Amarillo sol (solo badges secundarios) | `--sun` | #ffc21a | #ffc21a |
| Error / éxito | `--error-text` / `--success` | #b3261e / #1b7f4b | #ff8a80 / #4ade80 |

Reglas: contraste AA siempre, en claro y en oscuro. El naranja de marca no se usa para texto chico sobre papel: para
eso está `--accent`. Nunca violeta, degradés en texto ni colores fijos en el CSS de un componente.

## 3. Tipografía

- **Títulos:** Archivo (propia, OFL, servida desde el sitio), `--font-display`. h1 800 · 2rem · interletrado −0.03em;
  h2 700 · 1.375rem; h3 650 · 1.125rem; interlineado 1.15.
- **Interfaz y lectura:** la del sistema (`--font-ui`: SF Pro / Inter / Segoe UI / Roboto). Sin fuentes nuevas
  (presupuesto de 20 kB de fuentes).
- Texto de lectura a 44rem de ancho como máximo (`--max-width-text`); listas y grillas hasta 70rem.
- Voz de los textos: rioplatense, voseo, verbos que dicen la acción ("Mandar al grupo", "Limpiar filtros"). Nada de
  palabras de relleno "de IA" (increíble, descubrí, sumergite, experiencia única).

## 4. Espacio, forma y profundidad

- Escala de espacio de 4 px: `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64.
- Radios: controles 14 px (`--r-control`), tarjetas 18 px (`--r-card`), diálogos 24 px (`--r-dialog`).
- Sombra única y suave (`--shadow-card`); la profundidad la dan el papel contra la superficie, no sombras duras.
- **Bordes parejos:** todo bloque arranca y termina en las mismas líneas a izquierda y derecha; nada corrido a un
  costado (idea tomada de Taste-Skill, 11/12/2026).
- Nada tocable de menos de 44 px (botones, chips, íconos de acción); ningún objetivo de menos de 24 px.

## 5. Movimiento

- Corto y con propósito: 180–220 ms (`--motion`), curva `--ease`. Todo se apaga con `prefers-reduced-motion`.
- Excepción: Albus, la mascota (dueño, 11 y 12/12/2026), es el único detalle que se mueve solo: se asoma 2 o 3 veces
  por página detrás del borde de una tarjeta o de la portada (`src/albus/`), en el hueco libre, sin agregar lugar ni
  tapar botones, links, textos o fotos, y se apaga con "Que Albus descanse" o con menos movimiento.
- **Todo lo que se toca responde:** hover visible (tinte o cambio de fondo), foco con anillo `--focus`, presionado
  `scale(0.98)`. Sin inclinaciones, carruseles automáticos, parallax en texto ni cosas que aparecen al hacer scroll.
- Estados obligatorios en cada componente: hover, foco, activo, deshabilitado, cargando ("Cargando…", nunca un hueco)
  y vacío (dice por qué y ofrece alternativas).

## 6. Fotos e imágenes

- **100 % foto real:** la exacta del lugar, la sala o la escapada, o una de referencia de su categoría con el pie chico
  "Foto ilustrativa". Nunca IA, Google Maps ni Unsplash. Wikimedia Commons primero (© chico, abajo).
- Tarjetas a 640×400 (16:10) con caja reservada (CLS 0); nunca la misma foto dos veces en la misma pantalla.
- Ningún texto debajo de una foto que la explique: solo el © y, si corresponde, "Foto ilustrativa".
- Sin personas reconocibles ni marcas legibles en las fotos de referencia.

## 7. Componentes base (detalle en `docs/UX_UI.md`)

- **Botones:** `.btn--primary` (fondo `--brand`, texto `--on-brand`), `.btn--secondary` (superficie con borde; activo
  en `--brand-tint`), chips de filtro `.btn--chip` con `aria-pressed`. Una sola acción principal por bloque.
- **Tarjeta de plan:** foto arriba, badges (categoría, GRATIS solo si la fuente lo dice), título, **cuándo** en
  `--accent`, dónde (sala · barrio); toda la tarjeta lleva a la ficha. Sin precios ni horarios.
- **Ficha:** datos clave y enseguida las acciones en orden: Mandar al grupo → Cómo llegar → Fuente oficial →
  Guardar → Sumar a mi salida. En el celular, barra fija `QuickActions`.
- **Filtros:** fila deslizable en el celular, el activo se ve, cuántos resultados quedan y "Limpiar filtros".
- Prohibido: tarjetas dentro de tarjetas, barras de color al costado de una caja, texto con degradé, emojis como
  íconos, etiquetas chicas nuevas arriba de los títulos.

## 8. Diseño de la página

- Celular primero (375 px), después compu; siempre revisado en claro y oscuro.
- Menú arriba: Inicio · Ideas · Agenda · Escapadas · Juegos · Mapa. Pestañas abajo en el celular.
- Nunca más de 24 tarjetas en el HTML inicial ("Mostrar más" de a 24).
- Presupuesto: JS inicial ≤150 kB y CSS ≤11 kB gzip (`npm run size`).

## 9. Redes y video

Mismas piezas de marca (logo oficial, Archivo, paleta, pastillas) en placas y videos: `scripts/social/render.mjs`,
`remotion/src/marca.ts`, zonas seguras en `scripts/social/zonas-seguras.json`. Ediciones de video en rotación:
clásica, collage y giro 3D (`remotion/src/ediciones.tsx`). Criterio: skill `chehagamos-creative-director`.

## 10. Antes de dar algo visual por terminado

`npm run check`, `npm run qa:visual` y `npm run qa:flujos` en verde; mirarlo de verdad en el celular en claro y
oscuro (navegador integrado o `playwright-cli`); y revisar SEO/GEO de la página si cambió algo indexable.
