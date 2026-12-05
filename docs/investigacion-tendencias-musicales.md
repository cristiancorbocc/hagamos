# Investigación: qué música funciona hoy en las redes (diciembre de 2026)

Informe técnico para la skill `social-music-composer` (`.claude/skills/social-music-composer/SKILL.md`) y el motor
`scripts/compose_track.py` (MusicGen en local desde el 05/12/2026). Investigado el 04/12/2026 con búsquedas web; las fuentes están al final, numeradas.

**Advertencia sobre la evidencia.** Casi no hay estudios públicos y controlados que midan "qué música retiene más" en
cada red. Lo que sigue mezcla tres tipos de fuente, y cada dato dice de cuál viene:
- **[I] investigación** revisada por pares (neurociencia de la música, inteligibilidad de la voz, normas de loudness);
- **[P] plataforma**: lo que publican TikTok, Meta o YouTube, o encuestas que encargan (Luminate);
- **[M] mercado**: blogs de bibliotecas musicales y herramientas de redes. Sirven para ver tendencias, no como prueba.
  Varios números que circulan ("68 % mira sin sonido", "+45 % de retención con audio sincronizado") no tienen método
  publicado y **no** los usamos como regla.

## 1. Lo que no se discute

1. **El primer segundo decide.** La caída más fuerte de audiencia en video corto pasa en los primeros 3 s [M, 4][M, 5].
   Las bibliotecas de música están llenas de temas que arrancan con una intro lenta: sirven para un video largo y son
   un riesgo en un Short [M, 6]. Regla nuestra: **el gancho sonoro suena antes de 1,5 s** (golpe de bombo o acorde
   con ataque y el patrón rítmico ya completo), nunca un fade-in largo.
2. **Mucha gente mira sin sonido**, sobre todo en Facebook. El dato viejo de Facebook (2016) era que el 85 % de los
   videos se reproducía sin audio y que el 80 % reaccionaba mal a los anuncios con sonido automático [P/M, 13][M, 14].
   Son cifras de 2016, de segunda mano, pero la conclusión sigue en pie: **la música acompaña, nunca lleva sola el
   mensaje**; el video se tiene que entender con el texto en pantalla.
3. **Volumen estándar: -14 LUFS integrado, pico real ≤ -1 dBTP.** Es lo que espera YouTube y lo que ya usa nuestra
   cadena de video (`local-audio-engineer`). Si la pista viene más baja, la plataforma la deja bajita; si viene más
   alta, la aplasta.
4. **La música descubre en TikTok más que en ninguna otra red.** El 45 % de los usuarios de TikTok en EE. UU. dice que
   descubre música ahí, contra 39 % en YouTube, 36 % en Instagram y 28 % en Facebook [P, 1][P, 2]. El 94 % de los temas
   que entraron al Billboard Global 200 en 2025 se viralizó antes en TikTok [P, 2]. Traducción: en TikTok el sonido es
   parte del contenido; en Facebook, decorado.

## 2. Por qué funciona (psicología y retención)

- **Anticipación y recompensa.** Salimpoor y Zatorre midieron con PET liberación de dopamina en el estriado escuchando
  música: el núcleo caudado se activa en la **anticipación** y el núcleo accumbens en el **pico** emocional [I, 7]. Una
  pista que promete algo (un riser, un compás que se corta antes del "drop") retiene porque el cerebro espera la
  resolución. Aplicación: **tensión breve → resolución en el momento del dato o la revelación del video**.
- **Tempo y energía.** Tempo y volumen explican más del 60 % de la variación de "activación" (arousal) entre piezas
  musicales [I, 9]. Más BPM y más densidad = más energía percibida. Útil para elegir el tempo según el ritmo de edición.
- **Atención sostenida.** La música de fondo con modulaciones rítmicas ayuda a sostener la atención, con efectos que
  dependen del oyente [I, 10]. No es licencia para cargar el fondo: es motivo para que el pulso sea **constante y
  predecible** debajo de un video hablado.
- **Complejidad y "enganche" neuronal.** Más complejidad melódica y armónica aumenta el seguimiento neuronal del
  estímulo y la activación [I, 8]. Debajo de una voz eso compite con la voz: **melodía simple o textura** cuando
  habla alguien; melodía con gancho cuando no.
- **La voz necesita espacio.** La banda que más pesa en la inteligibilidad del habla está entre ~1 y 4 kHz (las
  consonantes, 2 a 4 kHz) [I/M, 11]. Práctica de posproducción: bajar la música 2 a 4 dB en esa zona o elegir música
  que no la ocupe [M, 11]. Las pautas de accesibilidad piden que la voz quede unos 20 dB por encima del fondo
  (WCAG G56) [I, 12] y los trabajos de normas de ducking piden al menos 4 LU de separación [I, 11]. Nuestra regla
  `--para-voz`: **ranura (notch) ancho entre 300 Hz y 3 kHz y la pista entera 8 dB más baja** que una pista "sola".
- **Cortes y loops.** El video corto se repite solo; una pista que **loopea sin costura** (dura un número entero de
  compases, cola de reverb corta, sin fade-out) hace que la segunda vuelta no se note. Los cortes de edición caen
  mejor en el **tiempo 1 del compás**: por eso el motor deja la duración en compases exactos y anota el BPM.

## 3. Qué suena en cada plataforma

| | TikTok | Instagram Reels | YouTube (Shorts y largo) | Facebook (Reels y video) |
|---|---|---|---|---|
| Rol del sonido | Protagonista: se busca y se reutiliza el audio [P, 1] | Importante, más estético | Shorts: como Reels. Largo: fondo de voz | Acompaña; mucho visto sin sonido [M, 13] |
| Géneros que dominan | Pop acelerado (sped up), funk/phonk, hip hop, house y afro/latino con golpe marcado [M, 15][M, 16] | Pop, house suave, R&B, indie y "aesthetic" lo-fi [M, 17][M, 18] | Shorts: igual que TikTok. Largo: lo-fi, chill, acústico y ambient debajo de la voz [M, 19] | Pop amable, acústico, latino; nada agresivo |
| BPM | Dos grupos: **105-130** (la mayoría) y **60-80** (emotivo) [M, 15]; más de la mitad por encima de 100 [M, 16] | **95-125**; 80-90 para estético | Shorts 100-128; fondo hablado **70-90** (lo-fi a ~84-85) [M, 19][M, 20] | **90-115** |
| Gancho | Antes de 1 s | Antes de 1,5 s | Shorts antes de 1,5 s; largo: entrada suave de 1-2 s | Antes de 2 s, sin estridencia |
| Duración de la pista | 15-30 s en loop | 15-30 s (7-15 s si es un loop corto) | Shorts 30-60 s; largo: cama de 1-3 min que se repite | 15-30 s (Meta recomienda 10-30 s para alcance, según SocialBee) [M, 21] |
| Nivel | -14 LUFS | -14 LUFS | -14 LUFS solo; con voz, el fondo 8 dB abajo | -14 LUFS, mezcla menos brillante |

Sobre los BPM: los analizadores a veces leen el doble o la mitad del tempo real (un 190 puede ser 95) [M, 16], y las
muestras son chicas (120 temas en 2020, 250 en otro análisis). Los rangos sirven como orientación, no como ley.

**Licencias.** En Instagram mucho "audio original" que es tendencia no está libre para marcas; para contenido de marca
se recomienda la biblioteca sin regalías de Meta [M, 17]. En YouTube, muchos temas de la biblioteca de Shorts están
limitados a 60 s [M, 5]. Un banco propio, compuesto por nosotros, evita los dos problemas y además no pide crédito.

## 4. Matriz: tipo de video → fórmula

| Tipo de video | BPM | Escala o modo | Energía (curva) | Estructura | Mood del motor |
|---|---|---|---|---|---|
| **Educativo / hablado** (dato, guía, "3 lugares para…") | 72-90 | Mayor o dórico, acordes con 7.ª, pocos cambios | Plana y baja; sin picos | Loop de 4 u 8 compases, sin melodía protagonista; `--para-voz` | `lofi-focus` |
| **Dinámico / transiciones** (paseo, versus, cuenta regresiva) | 118-128 | Menor natural o mayor brillante | Arranca alta; mini corte cada 4 u 8 compases para la transición | Gancho en compás 1, "drop" en 2-4, cortes en tiempo 1 | `energetico` o `urbano` |
| **Lifestyle / estético** (plan de finde, lugar lindo) | 90-105 | Mayor con 7.ª mayor (maj7), lidio | Media y estable; brillo arriba | Intro de 1 compás con acorde, groove suave, loop | `inspirador` o `lofi-focus` |
| **Storytelling** (historia de un lugar, "adiviná dónde") | 80-100 → sube | Menor; tensión con 2.ª menor o 5.ª en el bajo | Crece: textura → ritmo → todo junto en la revelación | 3 secciones: tensión, subida, resolución en el dato | `tenso` → `inspirador` |

Cómo leerla: el **tipo de video** decide la curva y la estructura; la **plataforma** decide cuán rápido entra el
gancho, la duración y si se baja la pista para voz.

## 5. Reglas que salen de acá (las aplica la skill)

1. Gancho rítmico inmediato en TikTok y Reels: bombo + acorde en el tiempo 1 del primer compás, sin fade-in.
2. Con `--para-voz`: ranura ancha 300 Hz-3 kHz (-6 dB aprox.) en acordes y melodía, sin melodía protagonista y la pista
   8 dB por debajo de -14 LUFS (≈ -22 LUFS) para que la voz quede arriba.
3. Duración en compases exactos y cola corta para que el loop no se note.
4. Medir siempre: loudness integrado, pico real, y energía por bandas antes de dar una pista por buena.
5. Motor (decisión del dueño, 05/12/2026): la síntesis a mano sonaba a videojuego viejo y se reemplazó por MusicGen de
   Meta (`facebook/musicgen-small`) corriendo en local, con prompts en inglés de producción actual y un master de estudio.
   Los pesos de MusicGen tienen licencia CC BY-NC 4.0 (no comercial); el dueño aprobó el 05/12/2026 usar las pistas en
   las cuentas de la marca conociendo esa licencia. Fuente: https://facebookresearch.github.io/audiocraft/model_cards/MUSICGEN_MODEL_CARD.html

## Fuentes

1. TikTok Newsroom, "TikTok and Luminate release latest Music Impact Report" (2025). https://newsroom.tiktok.com/tiktok-and-luminate-release-latest-music-impact-report?lang=en
2. Music Business Worldwide, "TikTok says 94% of songs that entered the Billboard Global 200 in 2025 went viral on its platform first" (2026). https://www.musicbusinessworldwide.com/tiktok-says-94-of-songs-that-entered-the-billboard-global-200-in-2025-went-viral-on-its-platform-first/ — y Hypebot: https://www.hypebot.com/how-tiktok-fuels-fandom-chart-success-music-impact-report/
3. TikTok, "TikTok Next 2026 Trend Report" (2026, sin datos de sonido; contexto de marca). https://ads.tiktok.com/business/library/TikTok_Next_2026_Trend_Report.pdf
4. Bytecap, "YouTube Shorts retention benchmarks" (2026). https://www.bytecap.io/research/youtube-shorts-retention-benchmarks
5. Opus Clip, "The Ideal YouTube Shorts Length & Format for Retention". https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention — y DEV, guía de música para Shorts 2026: https://dev.to/getkoro_app/2026-guide-ultimate-strategy-for-youtube-shorts-music-2l69
6. Audio Network, "Why your music choice is losing you viewers in the first 5 seconds". https://blog.audionetwork.com/the-edit/music/why-your-music-choice-is-losing-you-viewers
7. Salimpoor, Benovoy, Larcher, Dagher y Zatorre, "Anatomically distinct dopamine release during anticipation and experience of peak emotion to music", *Nature Neuroscience* 14(2), 2011. https://www.doi.org/10.1038/NN.2726
8. Estudio EEG sobre complejidad melódica y seguimiento neuronal (2020). https://pmc.ncbi.nlm.nih.gov/articles/PMC7099475
9. Revisión sobre emoción musical: tempo y volumen explican la activación. https://pmc.ncbi.nlm.nih.gov/articles/PMC3002933
10. Estudio sobre música de fondo con modulación de amplitud y atención sostenida. https://pmc.ncbi.nlm.nih.gov/articles/PMC10503533
11. ProSoundWeb, "Balancing dialog in post production". https://www.prosoundweb.com/in-the-studio-balancing-dialog-in-post-production/ — y Universidad de Salford, trabajos sobre inteligibilidad del diálogo y ducking: https://salford-repository.worktribe.com/OutputFile/1491746
12. W3C, técnica WCAG G56 (fondo 20 dB por debajo de la voz). https://www.w3.org/TR/2008/NOTE-WCAG20-TECHS-20081211/G56
13. TechCrunch, "Facebook content and brand strategies that win in a silent autoplay world" (2016). https://techcrunch.com/2016/06/14/facebook-content-and-brand-strategies-that-win-in-a-silent-auto-play-world/
14. 3Play Media, "Captions increase viewership for Facebook video ads". https://www.3playmedia.com/blog/captions-increase-viewership-for-facebook-video-ads/
15. The Next Web, análisis de Musiio de 120 temas en tendencia de TikTok (2020). https://thenextweb.com/news/this-ai-crunched-the-numbers-to-make-the-perfect-tiktok-song-but-is-it-though
16. Medium, "How To Make A Viral TikTok Song" (250 temas). https://medium.com/the-dopamine-effect/how-to-make-a-viral-tiktok-song-ece56a838a30 — y Chartmetric sobre velocidad de viralización: https://hmc.chartmetric.com/why-tiktok-songs-go-viral-faster/
17. Later, "Instagram Reels trends". https://www.later.com/blog/instagram-reels-trends
18. Buffer, "Trending sounds on Instagram" (noviembre de 2026). https://buffer.com/resources/trending-audio-instagram/
19. Epidemic Sound, género lo-fi hip hop. https://www.epidemicsound.com/music/genres/lo-fi-hip-hop/
20. Motion Array, ejemplo de lo-fi para vlogs a 84 BPM. https://motionarray.com/royalty-free-music/lo-fi-lifestyle-hip-hop-106696/
21. SocialBee, "How long can a Facebook Reel be". https://socialbee.com/blog/how-long-can-a-facebook-reel-be/
22. Uppbeat, "How to increase audience retention on YouTube". https://uppbeat.io/blog/youtube-growth/youtube-analytics/youtube-audience-retention
