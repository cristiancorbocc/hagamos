---
name: hagamos-redes-calidad
description: Use when producing, reviewing or fixing Che, hagamos social posts (Instagram, TikTok, YouTube Shorts, Facebook): video and slide quality, the four-network rule, captions and timing.
---

# Che, hagamos: calidad en redes

Leé `docs/REDES_PLAYBOOK.md`, `docs/EQUIPO_REDES.md` y `.claude/agents/social-media-manager.md`.

## Reglas
- **Fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»; quejas en Instagram)**: cada foto queda **al menos 2 s** en pantalla y cambia en el primer golpe después de los 2 s. Lo que va al golpe es la música, el texto, los números y los destellos, nunca el cambio de foto. Regla en código: `FOTO_MIN` y `espaciar()` en `remotion/moldes/src/ritmoFotos.ts` (todo montaje de fotos pasa por ahí). Al revisar un video: si una foto cambia antes de los 2 s (hoja de cuadros a 4 por segundo), no pasa.
- **Doble chequeo de datos (dueño, 20/12/2026: «hagas un doble check siempre»)**: ninguna pieza entra a la cola sin
  una segunda pasada que compare cada dato afirmado (voz, placas, caption, Threads) con la fuente oficial, frase por
  frase. Un dato que no está tal cual en la fuente, o que mezcla dos lugares (la feria «de Plaza Francia» está en la
  Plaza Intendente Alvear, no en Plaza Francia), se corrige o se saca. Ver `docs/REDES_MOLDES.md`, punto 4.
- **Sale solo el video aprobado (dueño, 14/12/2026: «valides absolutamente todo… un relojito»)**: el 14/12 a las 22:00
  salió el comercial con el video viejo del puchero (el robot había pisado el .mp4 y el sello seguía diciendo «aprobado»).
  Cada pieza del dueño lleva en su sello el `sha256` del video aprobado (`pieza-molde.mjs` lo escribe; el horizontal de
  YouTube, en `youtube.sha256`). `huella-video.mjs` lo controla en `validate.mjs <fecha>` y en `publish.mjs` antes de
  cada turno: si el archivo no es exactamente ése, la pieza no sale y queda en fallas. Antes de dar un día por listo,
  además de validar, mirar la hoja de cuadros de cada video con la voz (que imagen y locución vayan juntas).
- **Todo nuevo (dueño, 14/12/2026: «No lo quiero más. Todo tiene que ser nuevo»)**: nada de piezas retiradas, reservas
  de formato viejo ni repeticiones vuelve a salir; cada turno lleva una pieza nueva en molde.
- **En hora y en forma (dueño, 08/12/2026)**: ninguna pieza entra a la cola sin `render.mjs <stem>` y sus placas
  miradas (`cobertura.mjs --sin-placas` vacío; también después de reescribir una pieza). Video con voz cortada no sale. Un turno sale entre 10 min antes y 5 min después; nada del robot puede
  bloquear "Publicar". Auditoría y causas: `docs/AUDITORIA_REDES_PUBLICACION.md`.
- **Las 5 redes siempre**: cada publicación va a Instagram, TikTok, YouTube Shorts, Facebook y Threads (texto con link); si son placas, se
  convierten en video para las redes de video. `validate.mjs` rechaza saltear redes.
- **Nunca dos veces la misma pieza (09/12/2026, RED-01/RED-02)**: cada red queda en main apenas responde
  (`registro.mjs`); YouTube va en el mismo bucle del turno, sin esperar a otra red, y antes de subir mira registro,
  huella `chehagamos-<pieza>` y título en el canal. Un duplicado se previene: Instagram no deja borrar por API, el
  token de YouTube no puede privatizar y en Facebook se borra solo a pedido del dueño (`borrar.json`).
  Nunca se edita a mano `content/social/publicado/` para "forzar" una republicación. Además, cada duplicado gasta el
  **tope de subidas del canal de YouTube** (~10 en 24 h, 09/12): pasado el tope, las piezas esperan en YouTube.
- **Mirar un turno sin el log (09/12/2026)**: el log de GitHub pide admin. El resumen y las fallas de cada turno quedan
  como anotaciones de la corrida ("Resumen del turno", "No se pudo publicar"), en su página pública o en la API
  (`/check-runs/<job>/annotations`). Junto con los `at` de `content/social/publicado/<pieza>.json`, alcanza.
- **El motor de formatos decide con datos (09/12/2026, LOOP-01)**: `evolve-formats` y `voz-evolutiva` solo informan
  hasta 6 piezas con datos reales por formato, cierre o perfil. No graduar ni archivar a mano con índices en 0.
- **Regla de 4 h (las 5 redes, 06/12/2026)**: cada evento de la agenda que nombra una pieza empieza 4 h o más después
  de su turno (hora de Buenos Aires); si no, `validate.mjs` frena la cola y `publish.mjs` no la publica en ninguna red.
- **Evento que sale de la agenda (09/12/2026, auditoría RED-17)**: `validate.mjs` frena la pieza por salir que lo
  cita y `reemplazo.mjs` la cambia por una reserva en el mismo horario. `cola.test.ts` solo controla la forma y avisa:
  la agenda se controla con `validate.mjs <fecha>`, nunca dejando planes terminados en los datos para que pase un test.
  La agenda es la que muestra el sitio (`leerAgenda`, 09/12/2026, CUR-02): la copia oculta de un plan repetido y un id
  viejo del mismo plan cuentan como ausentes. Linkeá y citá la ficha que se ve (`validate.mjs` dice cuál).
- **Threads (5.ª, desde 06/12/2026)**: texto primero con link al plan (`threads.mjs`, ≤480). No sale si un evento
  nombrado empieza en menos de 4 h (hora de Buenos Aires) o si la misma URL salió en 7 días. Prueba: `threads.mjs dry-run`.
- **Pinterest (6.ª, desde 07/12/2026; estrategia propia 09/12)**: `pinterest.mjs` NO copia la cola: 5 pines 2:3 por
  día (del día adaptado sin "hoy", lista, lugar en 2 diseños, guía de temporada, escapada) con el look de las placas
  (logo oficial, barrita, pastillas, paleta, Archivo), foto real en alta nunca estirada, bajadas completas o nada,
  mismo link cada ≥21 días. Prueba: `pinterest.mjs dry-run` y mirar los JPG. Detalle: `docs/PINTEREST_ESTRATEGIA.md`.
- **Reels de prueba (07/12/2026)**: 1 por día, el de exploración sin fecha (`reels-prueba.mjs`); no van a historias.
- **X (descartada el 07/12/2026; el robot queda apagado)**: mismo motor que Threads (`x.mjs`, ≤270). Por defecto
  SIN link ni dominio en el texto ("link del perfil": el post con URL cuesta 13 veces más) y tope `X_TOPE_USD`.
  Texto propio opcional en la cola: `"x": { text | gancho | cierre | skip }`. Prueba: `x.mjs dry-run`.
- **Armonía de feed (06/12/2026)**: portada de familia A, B o C sin repetir con las anteriores; la guardia la
  re-estiliza sola (`validate.mjs <fecha> --armonizar`). Toda pieza sale con su portada oficial
  (`public/redes/p/<stem>/portada.jpg`): es el primer cuadro del video y la miniatura. Ver
  `docs/IDENTIDAD_PERFILES_REDES.md`.
- **A tiempo**: los turnos de `slotsFor` (6 por día desde el 10/12/2026: 08:00, 12:30, 15:30, 18:30, 20:30, 22:00; 4 desde el 01/02/2027: 08:00, 15:30, 18:30, 22:00; sin 10:30 ni 17:30); el robot arranca antes.
- **Calidad visual**: fotos HD de Commons (nunca pixeladas ni de otro lugar), texto dentro de las zonas seguras,
  revisar los frames en tamaño completo antes de dar el OK (`scripts/social/sheet.mjs`).
- **Mini-mapa real** (dueño, 08/12/2026: "que sea real, no una referencia"): el mapa de placas y videos sale de
  OpenStreetMap (`scripts/social/mapa-real.mjs`, `content/social/mapas/`, "© OpenStreetMap"). Sin datos, sin mapa (nunca
  un esquema). Si el lugar tapa el cuadro, zoom propio en `ZOOM_LUGAR`. Detalle: `docs/REDES_BUENAS_PRACTICAS.md`.
- **Zonas seguras y buenas prácticas por red** (dueño, 08/12/2026): zona universal de `scripts/social/zonas-seguras.json`
  (9:16: x 80–880, y 290–1360) en placas, formatos y Remotion; `calidad.json → zonaSegura` vacío y
  `sheet.mjs <pieza> --animado --zonas` sin texto sobre el rojo. Los avisos "⚠" de `validate.mjs` (gancho de IG ≤ 125,
  3 a 5 hashtags, título de Shorts ≤ 70) se corrigen al producir. Detalle: `docs/REDES_BUENAS_PRACTICAS.md`.
- **El video se ordena como un todo** (dueño, 11/12/2026): una sola maqueta por escena (`remotion/src/maqueta.ts`), franja de
  subtítulos de 2 renglones reservada, mapa y texto separados, nada dos veces en pantalla, y chequeo automático de choques
  (`node remotion/scripts/choques.mjs --todos`; corre solo antes de cada render). Un video con texto pisado no sale prolijo.
- **La voz y el número de la placa dicen el mismo puesto** (dueño, 12/12/2026: "en las pizzerías arranca la locución de
  tercera a primera pero las placas van de 1 a 3. Necesito no vuelva a ocurrir"): un ranking lleva `"numero"` en cada placa
  (3, 2, 1 en el orden en que lo cuenta la voz); `render.mjs` dibuja ese puesto (03 y "#3") y `puestos.mjs` (en
  `validate.mjs`) frena la pieza si la voz dice "Tercera" donde la placa muestra otro número. En Remotion el número es el
  lugar en la fila: la voz cuenta en ese orden.
- **Sin precios**, sin política, sin sorteos, sin mensajes privados.
- Entretenimiento primero; historia o "ayer y hoy" hasta 2 por semana, sin lugares repetidos (dueño, 13/12/2026).
- Música propia de `banco-musical/` (desde 08/12/2026; nunca chiptune ni de videojuego), respaldo con licencia y crédito; video filmado de Pixabay con crédito.

## Herramientas
ffmpeg (formatos paseo, versus, adivina, placas animadas: `scripts/social/video.mjs`), resvg/sharp para placas.
Remotion se usa gratis mientras el equipo sea de 3 personas o menos (OK del dueño, 04/12/2026; `docs/PRINCIPIOS.md`).
