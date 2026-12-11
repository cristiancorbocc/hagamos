# Albus: mascota de Che, hagamos y video de presentación

Material para rehacer el video de presentación con Albus (aprobado por el dueño el 11/12/2026, 46,8 s; el final está en
`public/redes/v/presentacion-9x16.mp4` y `presentacion-16x9.mp4`). Decisiones en `DECISIONS.md` (11/12/2026, "Albus");
los pasos para rearmarlo, en `ESTADO.md` ("Video de presentación con Albus: cómo se rearma").

| Carpeta / archivo | Qué es |
|---|---|
| `fotos/albus-real-1.webp` … `-6.webp` | Las 6 fotos del gato real del dueño. El dibujo sale de acá: atigrado marrón y gris, ojos verde claro, nariz rosa, mentón blanco, orejas grandes con interior rosa, rayas en la frente, panza dorada y punta de la cola oscura. |
| `albus-poses.png` | Hoja de poses del dibujo (referencia). |
| `destacadas/tapa-*.png` | Las 6 tapas de destacadas de Instagram (1080x1920): Qué es, Hoy, Gratis, Barrios, Historias, Escapadas. |
| `fuente/albus.mjs` | Albus en SVG, armado por partes para animar: `albus(pose)` devuelve un `<g>` en una caja de 400x400 (ojos, boca, pata, cola, salto, collar con chapita "Albus"). |
| `fuente/mascotas.mjs`, `fuente/laminas.mjs` | Colores de marca (`C`) y las 3 propuestas de mascota (Dale, Rufo, Bondi) con su lámina. `albus.mjs` usa `C`. |
| `fuente/tapas.mjs` | Arma las 6 tapas de destacadas: `node tapas.mjs <carpeta-salida>`. |
| `fuente/video.mjs` | El video: cada cuadro es un SVG (escena, celular con la captura, Albus, subtítulos) que pasa a PNG con resvg. |
| `fuente/render.sh` | Arma un corte (9x16 o 16x9) en 4 partes en paralelo con ffmpeg y le pone el audio. |
| `fuente/escenas-voz-vieja.json` | Tiempos de la primera voz (10 escenas, con la de la IA, commit 8472377). Las escenas se dibujan sobre estos tiempos y la voz nueva se lleva a ellos con anclas por frase. |
| `fuente/grabar-voz.mjs` | Graba la voz de Elena con el guion aprobado (9 bloques, final "Ahora ya sabés. Para planes en Buenos Aires, chehagamos punto com."). |
| `fuente/datos-nuevos.mjs` | Arma `datos.json` (escenas, subtítulos, total y momento del dominio) a partir de la voz. |
| `voz/` | `voz.bloques.json`, `voz.palabras.json` y `datos.json` de la voz del video aprobado (grabada en la laptop del dueño). El `voz.mp3` no está en el repo: el audio final se saca del video publicado. |

Lo que no está: las 10 capturas del sitio que usa `video.mjs` (carpeta `capturas/`, 805x1493 px). Se perdieron con la
máquina donde se armó el video y hay que sacarlas de nuevo (lista y pasos en `ESTADO.md`).

No es la composición `Presentacion` de Remotion (`scripts/social/presentacion.mjs`): esa es la primera versión, sin Albus.
