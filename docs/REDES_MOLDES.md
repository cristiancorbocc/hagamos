# Playbook de moldes de video (redes)

Dueño, 13/12/2026: "El nuevo playbook va a ser esto … a partir de ahora las formas de trabajo de las redes sociales".
Un **molde** es una forma de comunicar aprobada por el dueño. **No es una pieza única**: se repite con contenido siempre
distinto (lugares, datos, planes). Del formato 7 en adelante se suman moldes a este archivo a medida que el dueño los
apruebe.

## Reglas que valen para todos los moldes

### Edición senior (la vara)

Es el piso de cualquier molde; "básica" fue rechazada el 13/12.
- **Arranque y ritmo:**
  - arranque en frío con montaje a medio golpe;
  - gancho en el primer segundo (a contrapelo si se puede: «¿Llueve? ¡Mejor!»);
  - cortes en cada golpe de la música, con empuje de entrada, destello y barrido.
- **Texto en pantalla:**
  - titulares gráficos cortos, nunca una transcripción;
  - impactos con flash, sacudida, separación RGB y barrido circular de color.
- **Prueba animada:** mostrar, no contar (diagramas, mapas reales, fichas).
- **Música:** baja cuando habla la voz y en los impactos.
- **Duración:** 25–45 s.
- **Progreso:** barra tipo historias cuando hay varios ítems.
- **Revisión:** antes de mandar, se revisa el video entero con la hoja de cuadros (uno cada 0,5 s).

### Voz, pantalla y textos
- **Voz:** Elena (edge-tts es-AR-ElenaNeural) a +12–16 %, rioplatense, frases cortas.
- **Coherencia:** la pantalla nunca contradice a la voz.
- **Subtítulos:** siempre prendidos, abajo, dentro de la zona segura (`scripts/social/zonas-seguras.json`).
- **Sin superposiciones:** el video se piensa como un todo; textos, subtítulos y mapas no se pisan.

### Contenido
- **Nada inventado:** cada dato con fuente abierta (Wikipedia, sitio oficial o perfil oficial del lugar).
- **Precios y horarios:** sin precios («GRATIS» sí) y sin horarios exactos garantizados. No va «Confirmalo en la fuente» en pantalla.
- **Nada repetido en el mes:**
  - un lugar no vuelve antes de 30 días (`scripts/social/sin-repetir.mjs`, que corre en `validate.mjs`);
  - historia, como mucho 2 por semana.
- **Contexto calendario:** día hábil o finde, feriados y clima real (`seleccionar.mjs`, `contexto-temporal.mjs`). Un plan
  tiene que estar abierto el día que se publica.

### Fotos
- Solo Wikimedia Commons, con crédito chico.
- Nunca IA, Google Maps ni Unsplash.
- Sin caras reconocibles ni marcas legibles, y nunca sacarles color.
- Siempre se miran antes de usarlas.

### Albus
- Solo en la placa final (nunca Bondi).
- Hace una acción tierna distinta en cada molde: pelotita, señala, mariposa, salta, lupa, charco.

### Música
- **Por defecto:** propia, de MusicGen (`banco-musical/`). Nunca temas de terceros pegados en el archivo.
- **En Instagram (en curso):** un tema en tendencia de la biblioteca de Instagram, pegado por la API al publicar
  (`audio_configuration`; prueba de lectura en `content/social/ig-audio-prueba.json`).
  El tema se elige para ESE video, nunca "un tema por poner un tema" (dueño, 13/12/2026: "tiene que haber una armonía
  entre todos los recursos y elementos del video… todo como uno"). Tiene que coincidir con el video en:
  - energía y ritmo (cortes a 100–122 bpm piden un tema de ritmo parecido);
  - clima emocional (lluvia, juego, historia);
  - letra que no contradiga ni pise a la voz;
  - fecha (nada navideño después del 25/12);
  - tono de marca (sin cantos de cancha ni letras para adultos).

  Si ningún tema de la lista encaja, el reel sale con la música propia.
- **En las demás redes:** música propia. No hay vía legal para usar temas de moda en Facebook, Threads, YouTube, Pinterest ni
  en la bandeja de TikTok (ver DECISIONS.md, 13/12).

### Cierre por red
- **Instagram:** «mandáselo a…» (envíos).
- **TikTok:** cola corta y «comentá».
- **YouTube:** «guardalo».

Mientras los moldes se arman afuera del robot, sale un solo corte para todas las redes: el de Instagram.

## Los 6 moldes aprobados (13/12/2026)

| # | Molde (`molde` en la cola) | Qué es | Estructura | Albus | Música |
|---|---|---|---|---|---|
| 1 | Se termina (`se-termina`) | Planes que terminan pronto: urgencia real | Gancho con la fecha que se acaba → 3 planes con día y lugar → cierre «no lo ves más» | pelotita | propia, ritmo alto |
| 2 | Gratis y bueno (`gratis-y-bueno`) | 3 planes gratis de la semana que «parecen pagos» | Gancho «en otro país lo cobran» → sello GRATIS → 3 días con lugar, mapa real y dato → web | señala | groove house 122 |
| 3 | La historia detrás (`historia-detras`) | Un edificio o lugar y el dato que nadie cuenta | Gancho con el dato («al Cabildo le faltan arcos») → historia en 3 tiempos con diagrama animado → guardalo | mariposa | lofi propia |
| 4 | ¿Mito o verdad porteño? (`mito-o-verdad`) | 3 creencias porteñas con veredicto | Apertura MITO/VERDAD a medio golpe → cada ronda: afirmación, cuenta 3-2-1, veredicto con impacto y prueba animada → puntaje | salta | afro groove 100 |
| 5 | ¿De qué barrio es? (`de-que-barrio`) | Juego: 3 lugares, 3 opciones A/B/C | Apertura con barrios que titilan → revelado desde un detalle → opciones al compás + ruleta 3-2-1 → ✓ y tachadas → mapa real de barrios (BA Data) con pin y 2 datos → puntaje | lupa | afro groove 100 |
| 6 | Plan según el cielo (`plan-segun-el-cielo`) | El pronóstico real como disparador de planes | Gancho a contrapelo («¿Llueve? ¡Mejor!») → pastilla con pronóstico y fuente → 3 planes con verbo gigante (TIRÁ, TREPÁ, ESCAPATE) y dato del día → limpiaparabrisas entre planes | charco | groove house 122 |

### Detalles de cada molde

**1. Se termina:** solo planes con fecha de fin verificada.

**2. Gratis y bueno:** gratis confirmado en la fuente oficial. Las visitas guiadas con inscripción se dicen («con
inscripción»).

**3. La historia detrás:** cuenta como «historia» para el tope de 2 por semana.

**4. ¿Mito o verdad porteño?**
- El veredicto puede ser «en duda» si las fuentes no cierran: nunca se fuerza un sí o un no.
- La prueba animada solo muestra lo que respalda la fuente.

**5. ¿De qué barrio es?**
- Barrios oficiales de CABA (los 48).
- La trampa vale: «Abasto» no es barrio, es una zona de Balvanera.

**6. Plan según el cielo**
- Pronóstico de Open-Meteo, con la fuente en pantalla.
- Cada plan muestra un dato comprobado para ESE día, por ejemplo «abre los lunes»; un lugar que cierra ese día no entra.
- Variantes por clima: lluvia (vidrio mojado), calor y frío.

## Cadencia (dueño, 13/12/2026)

- **Del 14/12 al 31/12/2026:** 6 por día (08:00, 12:30, 15:30, 18:30, 20:30, 22:00).
- **Desde el 01/01/2027:** 4 por día (08:00, 15:30, 18:30, 22:00), los turnos con más alcance.
- La grilla vive en `CADENCIA` (`scripts/social/validate.mjs`).
- Los moldes entran en esos turnos en lugar de las piezas del robot a medida que están listos. Mientras el robot no los arme
  solo, los turnos que no tienen molde los sigue cubriendo el robot.

## Cómo sale un molde hoy (hasta que el robot lo arme solo)

1. **Armar el video:** el contenido nuevo se arma con las plantillas de Remotion de `remotion/moldes/`. Es el fuente de los
   moldes; las fotos y los audios no van a git.
   - Herramientas: `herramientas/voz.py`, `herramientas/hoja.py` (hoja de cuadros), `herramientas/buscar.mjs` y
     `herramientas/prev.mjs` (Commons).
   - Se revisa el video entero con la hoja de cuadros.
2. **Escribir la pieza** en `content/social/cola/<stem>.json`, con estos campos:
   - `molde`;
   - `piezaDelDueno` (`aprobada`: fecha en que el dueño aprobó el molde; `que`; `musica`);
   - `sources` (fuentes abiertas);
   - placas `slides` (portada y cierre);
   - los textos de cada red (`instagram`, `facebook`, `tiktok`, `youtube`; Pinterest y X en `skip`).
3. **Dejar el video listo para el turno:**
   `node scripts/social/pieza-molde.mjs <stem> <video.mp4>` copia el video, dibuja la portada y escribe el sello con
   `hechoAfuera`. El robot no lo rearma y lo publica en hora.
4. **Controlar:** `node scripts/social/validate.mjs <fecha>` tiene que dar ✓.

## Próximo paso

- **Que el robot arme los moldes solo:** la rutina de redes escribe el contenido de cada molde en la cola, y un paso de
  GitHub Actions arma el video con estas plantillas.
- **Moldes en revisión del dueño, uno por uno:**
  - 7 Armá tu salida
  - 8 A o B
  - 9 El barrio que no te contaron
  - 10 Cómo hacer X sin sufrir
  - 11 La ciudad en números
  - 12 Escapada sin auto
  - 13 Opinión (solo texto en Threads)
  - 14 Visiting BA (EN)
