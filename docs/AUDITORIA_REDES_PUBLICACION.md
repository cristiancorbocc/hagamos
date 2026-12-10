# Auditoría de creación y publicación de redes — 08/12/2026

Pedido del dueño (08/12, 15:55): "a las 15:30 tendríamos que tener contenido publicado y no tengo nada ni en TikTok, ni
en Instagram, ni en Facebook… quiero que salga en tiempo y en forma, sin ningún retraso".

Fuentes: `content/social/publicado/*.json` (hora real de cada red contra la pedida), las corridas de
`.github/workflows/redes.yml` en GitHub Actions (API pública: pasos y avisos de cada corrida) y la cola
`content/social/cola/`. Nada estimado a ojo.

## Resumen

- Desde el 05/12 (reloj de Cloudflare) los turnos salen entre 1 min antes y 1 min después, salvo **el de las 08:00,
  que salía tarde todos los días**.
- El 08/12 **el turno de las 15:30 no salió en ninguna red**: una pieza sin placas rompió el armado del video y ese paso
  cortaba el turno entero.
- Las dos causas están corregidas y con test (ver "Qué cambió").

## Cómo se publica (cadena completa)

1. **Escritura** (rutina de redes en la nube, 06:00 y 14:00; `/social-8x4`): la pieza va a `content/social/cola/<stem>.json`
   con 24 h de anticipación, y `render.mjs <stem>` dibuja placas, cuadros animados, historias y portada en
   `public/redes/p/<stem>/`.
2. **Reloj** (`infra/reloj-redes`, Worker de Cloudflare): dispara `redes.yml` 3 min antes y 12 min después de cada turno.
   GitHub tiene además un respaldo propio 23 min después (suele saltearlo).
3. **Robot** (`redes.yml`, en orden; desde el 09/12 arranca del main de ese momento): reemplazo con reserva si una
   pieza no llega a la regla de 4 h → placas que falten → portadas del día → **video del turno** → **Publicar** (por
   pieza: IG, TikTok, FB, YouTube, Threads e historias) → **guardar el registro** → Pinterest → **adelantar los videos
   de los próximos turnos y de mañana** → tablero y cobertura → guardar lo publicado.
4. **Publicación** (`publish.mjs`): publica desde 10 min antes hasta 6 h después del horario, nunca dos veces
   (`content/social/publicado/`, que cada red deja en main apenas responde con `registro.mjs`), espera a que el sitio
   sirva placas y video, y no sube un video sin sello de calidad. YouTube además mira la huella y el título en el canal.
5. **Control**: el orquestador (11:30 y 23:30) marca turnos sin salir, redes faltantes y atrasos de más de 5 min.

## Incidentes del 03/12 al 08/12

| # | Qué pasó | Evidencia | Causa | Estado |
|---|---|---|---|---|
| 1 | Turnos que no arrancaban o arrancaban tarde | 03 y 04/12: +24 a +65 min; GitHub largó 4 de 15 corridas | GitHub demora o saltea los cron | Resuelto el 05/12: Worker de Cloudflare |
| 2 | Ninguna corrida a la madrugada del 06/12 | 7 corridas "not started… spending limit" | Actions sin minutos | Resuelto el 06/12: repo público (minutos gratis) |
| 3 | YouTube horas tarde | hasta +1604 min (05/12) | Tope viejo de 5 por día | Resuelto el 07/12: cuota propia de `videos.insert` |
| 4 | **08:00 tarde todos los días** | 04/12 +38, 06/12 +157 (por el #2), 07/12 +9, 08/12 +6 (IG +15) | La primera corrida del día armaba los 8 videos del día antes de publicar | **Resuelto el 08/12** |
| 5 | 08/12: 5 turnos sin escribir a la mañana | Avisos "cola a menos de 24 h sin pieza" a las 07:57, 10:28 y 10:42 | Feriado: pocos lugares abiertos, reservas de lugares cerrados | Cubierto a mano el 08/12; reservas para feriados y aviso en `cobertura.mjs` |
| 6 | **08/12 15:30: no salió en ninguna red** | Corridas de 15:28 y 15:42 fallaron en "Armar y publicar el video"; "Publicar" salteado | Las 5 piezas escritas a mano (#5) se subieron sin placas; el video no se pudo armar y el paso cortaba el turno | **Resuelto el 08/12** |
| 7 | Cierres de turno con error a las 22:00 (06 y 07/12) | Paso "Publicar" en rojo, pero las piezas salieron | No confirmada: los registros detallados piden iniciar sesión en GitHub | Abierto: revisar con el registro de la corrida |
| 8 | Placas viejas después de reescribir una pieza | 09/12 17:30: guion de 5 placas, 2 dibujadas; video de 6,9 s con 20,9 s de voz. Lo detectó el robot nuevo al adelantar el video, 21 h antes | Nadie volvió a correr `render.mjs` después de reescribir | **Resuelto el 08/12**: huella del guion en el sello de las placas |
| 9 | Un video con la voz cortada pasaba el control | El sello decía `vozCortada: true` y `ok: true` | `videoProblems` no miraba la voz | **Resuelto el 08/12**: no sale y se rearma |
| 10 | Una historia de Instagram con error al publicar | 08/12 15:30 (salió 16:58): `media_publish → The requested resource does not exist` en `stories` | Sin confirmar (falla de la API de Meta con esa historia) | Abierto: mirar si se repite |
| 11 | **La misma pieza dos veces** | 08/12 22:00 en YouTube ("Calor en Buenos Aires", 01:07 y 01:14 UTC); 09/12 12:30 en IG, FB y YouTube ("Sívori o Arte Popular", 15:30 y 15:42 UTC) | El respaldo de GitHub llegó tarde y se encoló detrás del Worker; la corrida encolada arrancó con el commit del disparo, sin el registro de la primera, y su guardado final chocó | **Resuelto el 09/12** (ver abajo) |
| 12 | YouTube casi nunca en hora | Auditoría total RED-02: 6 de 46 Shorts en hora | YouTube iba al final, en otra vuelta, y esperaba a que la pieza saliera antes en otra red | **Resuelto el 09/12** |
| 13 | YouTube no sube las piezas de las 17:30 y 18:30 | 09/12, corridas de 17:28 a 18:53: "The user has exceeded the number of videos they may upload" (anotación "No se pudo publicar") | Tope de subidas del canal: 12 Shorts en las 24 h previas (2 duplicados del #11 y 3 atrasadas del 08/12); sigue rechazando con 10 en la ventana | El robot lo toma como corte y reintenta mientras la pieza esté en sus 6 h; con 6 turnos desde el 10/12 entra si no hay duplicados |

## Qué cambió el 08/12

| Cambio | Dónde | Evita |
|---|---|---|
| El robot dibuja las placas que falten de hoy y mañana | `redes.yml` "Dibujar placas que faltan", `cobertura.mjs --sin-placas` | #6 |
| La cobertura no da OK a una pieza sin placas | `cobertura.mjs` (`faltantes` con `placas`) | #6 avisado 24 h antes |
| Un video roto no frena a los demás | `video.mjs hoy` sigue y avisa con `::error::` | #6 |
| "Publicar" corre aunque falle un paso de preparación | `redes.yml`, `if: !cancelled()` | #6 y cualquier falla futura de preparación |
| Antes de publicar se arma solo el video del turno (ventana de 45 min) | `video.mjs --turno`, `enTurno` | #4 |
| Después de publicar se adelantan los videos de los próximos turnos y de mañana | `redes.yml` "Adelantar videos" | #4 |
| Pushes del robot con 3 reintentos y `--autostash` | `redes.yml` | Turnos cortados por choque con otra subida |
| El orquestador marca atrasos de más de 5 min (más de 30 es grave) | `scripts/lib/orquestador.mjs`, `TOLERANCIA_TARDE_MIN` | Que un atraso pase sin verse |
| Ranking con el número grande que coincide con el puesto | `render.mjs`, campo `"numero"` en la placa | Podio "3." con "01" al lado |
| Las placas llevan la huella del guion; placas viejas = faltantes (el robot las redibuja y no se publican) | `calidad.mjs` `guionPlacas` / `placasAlDia`, `render.mjs`, `cobertura.mjs` | #8 |
| Un video con la voz cortada no pasa el control y se rearma | `calidad.mjs` `videoProblems`, `video.mjs` `needsVideo` | #9 |

Tests: `src/social/cobertura.test.ts`, `src/social/video-turno.test.ts`, `src/social/placas-al-dia.test.ts`,
`src/content/orquestador.test.ts`.

**Primera prueba en vivo (08/12, 16:53):** la corrida de respaldo con el robot nuevo armó el video del turno, publicó la
pieza de las 15:30 a las 16:58 (Instagram, Facebook, YouTube y bandeja de TikTok; Threads no, por la regla de 60 min) y,
al adelantar videos, encontró el #8.

## Qué cambió el 09/12 (#11, #12 y #13)

| Cambio | Dónde | Evita |
|---|---|---|
| Checkout del main de ahora (`ref: main`), no del commit del disparo | `redes.yml` | #11: una corrida encolada con el registro viejo |
| Guardados con 3 intentos y `rebase --abort` entre intentos; si no se puede, el paso queda en rojo | `redes.yml` | #11: registro perdido sin aviso |
| Cada red que publica queda en main apenas responde (plomería de git, commit `[skip ci]`); antes de publicar se trae lo de main; la unión es por red y nunca pisa algo publicado | `scripts/social/registro.mjs`, `publish.mjs` (`anotar`) | #11: un corte a mitad de turno |
| Paso "Guardar el registro" después de publicar y en el guardado final; un registro ilegible vuelve al de main | `redes.yml`, `registro.mjs subir` | Commitear JSON con marcas de choque |
| YouTube en el mismo bucle, después de Facebook, sin esperar a otra red; atrasadas de a 3 por corrida | `publish.mjs` (`decidirYoutube`) | #12 |
| Antes de subir a YouTube: registro, huella `chehagamos-<pieza>` y título en los últimos 50 videos del canal | `publish.mjs` (`youtubeSinDuplicar`) | #11 en YouTube aunque se pierda el registro |
| Historias de Instagram al final de la pieza (un video tarda hasta 6 min) | `publish.mjs` | Demoras en TikTok, Facebook y YouTube |
| Resumen y fallas del turno como anotaciones de la corrida (una línea, tokens tapados) | `publish.mjs` (`anotacionGithub`) | Fallas sin motivo visible: el log pide admin (#13) |
| El tope de subidas del canal corta YouTube en la corrida; la pieza queda para la siguiente | `publish.mjs` (`esCuotaYoutube`, `esTopeDelCanal`) | Insistir pieza por pieza en cada corrida (#13) |
| Si YouTube rechaza el pedido con la huella (y no es cupo), sube sin ella y lo anota | `publish.mjs` (`ytUpload`, `sinHuella`) | Perder el Short por la etiqueta |

Tests: `src/social/registro.test.ts` (repos de git de verdad: corte a mitad de turno, corrida con registro viejo,
choque con otro push, sin red) y `src/social/youtube-turno.test.ts`.

## Reglas que quedan (también en `docs/REDES_PLAYBOOK.md` §25)

1. Ninguna pieza entra a la cola sin `render.mjs <stem>` y sin mirar sus placas.
2. Ningún paso del robot puede dejar un turno sin publicar: lo pesado se hace después de publicar o antes, con tiempo.
3. Un turno sale entre 10 min antes y 5 min después de su horario. Lo mide el orquestador con `publicado/*.json`.
4. Todo lo que el robot sube a main pasa por `scripts/social/guardar.mjs`: commit, rebase sobre el main de ese momento
   y push, con 4 intentos. Los choques se resuelven solos: los registros de publicado se unen por red y nunca se
   pierden; en las métricas queda la bajada más nueva; los otros JSON se unen por clave; en texto y binarios gana la
   corrida; entre un borrado y un cambio gana el borrado (una pieza retirada no revive). 09/12 a las 12:38 (corrida
   48336646105), el guardado final chocó y los 3 reintentos volvieron a chocar igual.
5. Ninguna prueba corre en la cola `redes`: lo que no publica (la prueba de video, RED-16) va en su propio workflow,
   con su propia cola, así nunca atrasa un turno. 09/12: la prueba armaba con Remotion sin instalarlo y fallaba desde el 08/12.
6. Lo que se arregla solo va en amarillo: el tope de subidas del canal de YouTube es un aviso mientras la pieza tenga
   ventana (6 h). Sale en rojo solo cuando una pieza se queda sin YouTube, una vez (`sinYoutube`; dueño, 09/12: "Sí, en amarillo").

## Cómo auditar de nuevo

- Puntualidad por turno: comparar `at` de cada red en `content/social/publicado/<stem>.json` con `publishAt` de la cola.
- Corridas: `https://api.github.com/repos/cristiancorbocc/hagamos/actions/workflows/redes.yml/runs` (pasos en
  `/runs/<id>/jobs`, avisos en el `check_run_url` + `/annotations`: ahí están el "Resumen del turno" y las fallas de
  `publish.mjs`). Los registros completos piden iniciar sesión.
- Placas: `node scripts/social/cobertura.mjs --sin-placas` (vacío = todo bien: ninguna falta ni está desactualizada).
