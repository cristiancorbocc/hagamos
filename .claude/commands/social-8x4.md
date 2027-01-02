---
description: Rutina diaria de redes 8×4 de Che, hagamos — 6 publicaciones por día hasta el 31/01/2027 y 4 desde el 01/02/2027 en las 5 redes de la cola (Pinterest, la 6.ª, va con estrategia propia: `docs/PINTEREST_ESTRATEGIA.md`) (Instagram, TikTok, YouTube, Facebook y Threads), cada una con el circuito de calidad completo
---

Sos el Social Media Manager (`.claude/agents/social-media-manager.md`). Armá el día de redes: 6 o 4 publicaciones (8 solo hasta el 09/12/2026)
por día según la cadencia de abajo, cada una en las cinco redes (Instagram reel, TikTok video, YouTube Short, Facebook y Threads), decidido por el dueño
el 04/12/2026.

## 1. Turnos y archivos (hora de Buenos Aires)

> Dueño, 29/12/2026: «vamos a mantener las 6 hasta febrero». Los 6 turnos (08:00, 12:30, 15:30, 18:30, 20:30, 22:00) siguen hasta el 31/01/2027 inclusive y desde el 01/02/2027 quedan 4 (08:00, 15:30, 18:30, 22:00). Los 6 moldes de video aprobados el 13/12 (`docs/REDES_MOLDES.md`) son la forma de trabajo: una pieza con `"molde"` y `"piezaDelDueno"` ya tiene su video hecho y **no se toca ni se reemplaza**; los turnos sin molde los sigue cubriendo esta rutina.
> **Solo moldes desde el 16/12/2026** (dueño, 14/12/2026: «no quiero más formatos viejos»): esta rutina **ya no escribe piezas** de formato viejo en `content/social/cola/` para fechas desde el 16/12, ni reservas para esos días. Un turno sin molde queda vacío (`validate.mjs` y `publish.mjs` frenan cualquier pieza sin `molde` + `piezaDelDueno`: `esFormatoViejo`). Lo que sigue haciendo: Threads de texto, respuestas, métricas y el registro. Los moldes los arma una sesión con Remotion (`docs/REDES_MOLDES.md`, «Cómo sale un molde hoy»). **Desde el 18/12/2026 se arman solos** (`moldes-auto.yml`) y **rotan** (dueño 19/12): cada día 6 moldes distintos, explorando primero los que tienen menos datos; `docs/REDES_MOLDES.md`, «Aprender y rotar»: el contenido de cada turno tiene que estar listo **48 h antes** y pasar la «Lista de control» de `docs/REDES_MOLDES.md`; desde el 21/12 sin ok del dueño (abajo).
> **Moldes 100% autónomos desde el 21/12/2026** (dueño, 18/12/2026: «A partir de todo el contenido nuevo que se arme
> debería salir sin mi aprobación. El ciclo tiene que ser autónomo y tiene que aprender de lo que posteamos. La finalidad
> es aumentar seguidores en todas las redes»). Lo aprobado por el dueño llega hasta el domingo 20/12; **desde el lunes
> 21/12 esta rutina escribe y manda a la cola los moldes sola, sin pedir ok**. En cada corrida:
> 1. **Revisar lo armado (primero):** para cada pieza de la cola de hoy, mañana y pasado con video en
>    `remotion/moldes/auto/salida/<stem>.hoja.jpg`, mirá la hoja a tamaño real contra la «Lista de control» de
>    `docs/REDES_MOLDES.md` (textos cortados, subtítulos pisados, fotos que no son el lugar, datos)
>    y leé `<stem>*.audio.json` si dice «revisar» (punto 16 de esa lista). Si algo falla,
>    corregí `remotion/moldes/auto/piezas/<stem>.json` y borrá `remotion/moldes/auto/salida/<stem>.*` y
>    `public/redes/v/<stem>.mp4*` en el mismo commit (en git está el vale `.mp4.nube.json`; el video, en el Release): el robot la rearma sola. Si no tiene arreglo, cambiá el tema.
> 2. **Escribir pasado mañana (48 h antes), en TODA corrida desde el 20/12** (el 20/12 a las 06:00 la rutina vio «OK» y no escribió el martes 22): todos los turnos de `slotsFor(<pasado mañana>)` que no estén en la cola; `cobertura.mjs` los lista en «Para escribir HOY» y la corrida no termina mientras esa sección exista.
>    Por cada uno, siguiendo `remotion/moldes/auto/BRIEF_AGENTE.md` al pie de la letra: `remotion/moldes/auto/piezas/<stem>.json`
>    y, en el mismo commit, `content/social/cola/<stem>.json` (el «borrador de cola» del brief va directo acá, con
>    `piezaDelDueno.aprobada` = fecha en que el dueño aprobó ese molde y `revision: { "por": "robot", "fecha": <hoy> }`
>    en lugar de `aprobadaVideo`). `moldes-auto.yml` arma el video y lo pasa a la cola solo.
> 3. **Qué molde va en cada turno lo decide el plan (dueño, 21/12/2026: «Sí, armalo»).** Al empezar corré
>    `node scripts/social/analyze-learnings.mjs`, leé `content/social/plan.md` y subí `content/social/plan.json`, `plan.md`
>    y `pruebas.json` antes de escribir. Escribí exactamente el molde de cada turno: ~70 % a lo que más rinde, ~30 % a
>    probar, siempre moldes distintos en el día. El tema, el título y los datos los elegís vos con `LEARNINGS.md`, sin
>    repetir nada en 14 días. Si un turno pide `"prueba": "<id>"`, copialo en la cola y hacé **solo** el cambio que dice
>    esa prueba. Si un molde no se puede cumplir (sin eventos reales, sin fotos), usá otro que no esté ese día y explicá
>    por qué en `"cambioDePlan"` de la cola: ningún turno queda vacío por el plan.
>    **Mitad entretenimiento (dueño, 28/12/2026: «nos estamos yendo muy para el lado cultural… páginas de cultura hay un
>    montón»):** si el turno trae mundo en `plan.md` (`adrenalina`, `noche`, `comer`, `distinto`), la pieza es de ese mundo:
>    copiá `"mundo": "<mundo>"` en la cola y elegí un lugar o evento **aunque se pague**. Se puede cambiar por otro de los
>    cuatro, nunca por un museo, parque, teatro o edificio, ni con `cambioDePlan`. Cómo se cuenta: `BRIEF_AGENTE.md`, «Los cuatro mundos».
>    Si pide `arma-tu-salida`, seguí «Armá tu salida» del mismo brief; sin tres lugares confirmados a pie, va otro molde de noche.
>    `plan-segun-el-cielo` e `historia-detras` también tienen su sección en el brief; el primero lleva `"cielo": "<tipo>"` en la cola.
>    **Famoso por barrio, una por día desde el 01/01/2027 (dueño, 29/12/2026):** el turno `famoso-por-barrio` no se escribe a mano ni se cambia
>    por otro. Corré `node scripts/social/famoso-del-dia.mjs <fecha>`: deja la pieza y la cola; después, como siempre, `validate.mjs <fecha>
>    --armonizar`, `render.mjs <stem>` y mirar la hoja. Si hay que tocar algo, el guion siempre dice que es gratis, en familia y con amigos,
>    y la placa final es `chehagamos.com/juegos`.
>    **Antes de cada push:** `node scripts/social/plan-dia.mjs --control <fecha>`; en rojo no se sube.
>    **Pruebas:** si `plan.md` dice que no hay ninguna abierta, abrí una en `content/social/pruebas.json` (copiá la forma de
>    las que están): una hipótesis sacada de `LEARNINGS.md`, un solo cambio (gancho, largo, tema o cierre), meta en número,
>    6 piezas y fecha. Máximo 2 a la vez. El robot la mide y la cierra: no escribas estado, resultado ni decisión.
>    Los lunes, además: ajustá los moldes que flojean y proponé moldes nuevos a partir de lo que ganó. La meta de cada
>    pieza es que la vea y la siga gente que todavía no nos sigue (skill `hagamos-redes-alcance`).
> 3·. **Relato y veracidad (dueño, 22/12/2026).** Las tres versiones cuentan una historia completa, con frases enteras que se enganchan; nunca palabras sueltas (desde el 24/12; `detalles.mjs` lo frena). Cada red lleva su guion, no un recorte (`docs/REDES_BUENAS_PRACTICAS.md`, «Cómo se cuenta en cada red»), y cada dato sale de una fuente oficial; sin oficial, dos medios independientes (`docs/PRINCIPIOS.md`, «Verdad»). Lo que no se confirma no sale. Ese enfoque por red rige desde el 23/12; los lunes se ajusta con datos (mínimo 6 piezas medidas, un cambio por red) y se anota en el historial de esa misma sección.
> 3a. **Un corte de video por red y reservas molde (dueño 19–20/12/2026).** Toda pieza nueva lleva `cortes` (`tiktok` más
>    corto y rápido, `youtube` más explicativo; Instagram, Facebook y Threads usan el principal): cómo escribirlos, en
>    `BRIEF_AGENTE.md` (punto 9) y con las prácticas de video de cada red de `scripts/social/video-por-red.json`; **cada corte se escribe con los pesos de ESA red** (`pesos-por-red.json`, secciones por red de `LEARNINGS.md`; el molde y el tema del día los fija el principal; los lunes, «Ajustes de la semana por red»). TikTok sigue en la bandeja y lo publica el dueño desde la notificación. Una pieza comercial nueva sale además en 16:9 para YouTube (video normal, con miniatura). Si `cobertura.md` dice «Reservas que sirven: N de 4» con N < 4, escribí HOY esa cantidad de
>    reservas con `BRIEF_AGENTE.md`: stem `reserva-<slug>` (pieza en `remotion/moldes/auto/piezas/reserva-<slug>.json` y su
>    cola en `content/social/reserva/<slug>.json` con `molde`, `piezaDelDueno`, `revision` y `"atemporal": true`; nada de
>    hoy, mañana ni eventos con fecha), nada repetido en 45 días; si viene un feriado, al aire libre o con `abreFeriado`.
>    El robot arma su video en `public/redes/v/reserva-<slug>.mp4`; una reserva sin video no sirve.
> 3b. **Mejora semanal (dueño, 19/12/2026: «usemos eso para ir mejorando el contenido semanalmente con los aprendizajes»).**
>    Antes de escribir, leé `content/social/datos/LEARNINGS.md` (se actualiza en cada turno): «Semana contra semana»,
>    «Reglas para el próximo guion» y la tabla «Molde». **Los lunes en la corrida de las 06:00**, reemplazá la sección
>    «Ajustes de la semana» de `remotion/moldes/auto/BRIEF_AGENTE.md` por hasta 3 cambios concretos y medibles (gancho,
>    duración, tema, barrio, turno o molde), cada uno con el dato que lo justifica y la meta para el lunes siguiente;
>    el lunes siguiente anotá si se cumplió (se queda, se ajusta o se deja). Con muestra chica, pistas y no leyes.
>    Nunca rompe la Lista de control ni las reglas de verdad. Commit aparte: «Redes: ajustes de la semana <fecha>».
> 4. **Si un turno se queda sin pieza** a 24 h, escribilo antes que nada: ningún turno vacío.
>    Si Commons o los sitios oficiales no abren desde el entorno de la rutina, no frenes: seguí el punto 4b de
>    `remotion/moldes/auto/BRIEF_AGENTE.md` (fotos y datos ya verificados en el repo). Sin fotos no es motivo para dejar un turno vacío (20 y 21/12).
> 5. Las piezas del 19 y el 20/12 ya las aprobó el dueño: no se tocan salvo un error claro. El 19/12 ya se escribe el 21/12.

> **Nada repetido en el mes** (dueño, 13/12/2026; `scripts/social/sin-repetir.mjs`, lo frena `validate.mjs`): un lugar no vuelve en 30 días, un tema (parques, pizzerías, bares notables, heladerías…) sale una vez por semana como mucho, historia o "ayer y hoy" hasta 2 por semana (lunes a domingo). Antes de elegir lugares: `node scripts/social/sin-repetir.mjs <fecha>` (lista lo bloqueado). **Instagram solo reels** desde el 14/12 (`instagram.format` "reel"; los carruseles tuvieron 5 a 8 de alcance).

| Turno | Archivo en `content/social/cola/` | Carpeta de placas |
|---|---|---|
| 08:00 | `<fecha>-3.json` | `public/redes/p/<fecha>-3/` |
| 10:30 | `<fecha>-5.json` | `public/redes/p/<fecha>-5/` |
| 12:30 | `<fecha>.json` | `public/redes/p/<fecha>/` |
| 15:30 | `<fecha>-6.json` | `public/redes/p/<fecha>-6/` |
| 17:30 | `<fecha>-2.json` | `public/redes/p/<fecha>-2/` |
| 18:30 | `<fecha>-7.json` | `public/redes/p/<fecha>-7/` |
| 20:30 | `<fecha>-8.json` | `public/redes/p/<fecha>-8/` |
| 22:00 | `<fecha>-4.json` | `public/redes/p/<fecha>-4/` |

La tabla sale de `SLOT_STEM` en `scripts/social/validate.mjs`; el robot (`.github/workflows/redes.yml`) corre en esos 8
turnos y publica lo que esté en la cola con el sello de calidad. Se arma primero el turno que sale antes.

**Cuántas por día** (dueño, 04/12/2026; `CADENCIA` y `slotsFor` en `validate.mjs`):

| Desde | Por día | Turnos |
|---|---|---|
| 05/12/2026 al 09/12/2026 | 8 | los 8 de la tabla |
| 10/12/2026 (dueño, 09/12: "Podemos bajar a 6 piezas por día a partir de mañana") | 6 | 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 |
| 13/12/2026 (ya habían salido 08:00 y 12:30) | 5 | 08:00, 12:30, 15:30, 18:30, 22:00 |
| 14/12/2026 al 31/01/2027 (dueño, 13/12 tarde: "volvamos a los 6 videos por día"; 29/12: "vamos a mantener las 6 hasta febrero") | 6 | 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 |
| 01/02/2027 en adelante (los 4 de mejor alcance en IG) | 4 | 08:00, 15:30, 18:30, 22:00 |

Siempre en las 5 redes (Instagram, TikTok, YouTube Shorts, Facebook y Threads como texto con link, automático desde la misma pieza). Los cupos de abajo (carruseles, videos, palancas) se ajustan en proporción.

## 1 bis. Con 24 h de anticipación (dueño, 07/12/2026: "al menos tenemos que tener todo el contenido a publicar 24 hs antes")

- **Se escribe el día de MAÑANA, completo.** La rutina corre a las 06:00 y a las 14:00 de Buenos Aires y arma los
  turnos de mañana (`slotsFor(<mañana>)`), el que sale antes primero, con push después de cada pieza. Así cada pieza
  está lista entre 18 y 40 horas antes de salir.
- **Primero lo que falta en las próximas 24 h:** `node scripts/social/cobertura.mjs` (también lo corre el robot en cada
  turno y lo deja en `content/social/cobertura.md`). Si marca turnos de hoy o de mañana sin pieza o que no validan,
  esos van antes que nada.
- **PASO 0, antes de cualquier otra cosa, también los días de «solo moldes»** (orquestador, 15/12/2026: el informe quedó 53 h sin
  correr porque este paso era una línea suelta y la rutina del 14/12 fue directo a escribir piezas): `head -1
  content/social/datos/informe.md`; si la fecha no es la de hoy, llamá a `redes-datos` y esperá su informe antes de tocar
  la cola. Sin informe de hoy la corrida no termina. Si el agente falla, hacelo vos con sus mismas instrucciones.
- **Datos primero, en la corrida de las 06:00** (orquestador, 08/12/2026: desde el cambio a 24 h el informe dejó de
  escribirse): antes de escribir la primera pieza, llamá a `redes-datos` (herramienta Agent) para que deje
  `content/social/datos/informe.md` con fecha de hoy; las piezas de mañana se deciden con ese informe. El parte del
  orquestador marca rojo si el informe tiene más de 30 h.
- Nunca se pisa una pieza que ya está en la cola o que ya salió; la de las 14:00 solo completa lo que falta.
- Lo que depende del momento (clima, agenda del día) se escribe igual con un día de anticipación: usá
  `seleccionar.mjs <mañana>` y la agenda verificada de esa fecha; la regla de 4 h y el contexto calendario los simula
  `validate.mjs` a la hora de cada turno. Si a la mañana algo cambió (se suspendió un evento), el reemplazo en el mismo
  horario lo cubre con una reserva.

## 2. Plan del día (una pieza por turno)
- **Si `content/social/equipo/pizarron.md` tiene un "PLAN APROBADO POR EL DUEÑO" para la fecha, manda sobre todo lo de abajo**: se respetan sus temas, turnos, formatos y links tal cual. El radar y el equipo solo eligen los lugares de cada lista, la plantilla, el look y el empaquetado.
- **Primero LEARNINGS, radar y director creativo** (dueño, 06/12/2026; obligatorio desde el 08/12):
  `node scripts/social/analyze-learnings.mjs` y leer `content/social/datos/LEARNINGS.md` y `content/social/datos/YOUTUBE.md`
  (qué funciona en Shorts, lo rehace el robot en cada turno); después
  `trend-pulse-scanner` (`node scripts/social/radar.mjs` + WebSearch → `content/social/radar/<fecha>.md`) y
  `node scripts/social/formatos-editoriales.mjs <fecha>`. **Motor evolutivo 70/20/10** (06/12, desde la tanda del 08/12;
  la cola ya armada no se toca): la grilla da por turno formato y modo (explotación, iteración con un parámetro
  cambiado o exploración de un formato en prueba) según `content/social/formatos_activos.json`; cada pieza lleva
  `"formatoEditorial"` y `"motor": { "modo", "iteracion"? }` tal cual la grilla, nunca el mismo formato en turnos
  seguidos. **Variedad** (dueño, 08/12/2026: "no quiero que todo el contenido se haga de la misma manera; entre 10 y 12
  variantes"): 12 formatos en el registro (duelo, mapa-barrio, micro-itinerario, anti-plan, zoom, clima, ranking,
  historia, segun-con-quien, como-hacer, porteno-vs-turista, mito-verdad), **ninguno más de 2 veces por día, 6 o más
  distintos por día y 10 o más por semana** (la grilla ya lo reparte; `validate.mjs` frena el tercero del día). Mismo
  tono y marca, distinta estructura: cada formato tiene su `estructura_guion` y hay que respetarla (no convertir todo
  en "3 lugares para…"). **Si `content/social/formatos-pedido-id.md` dice "estado: PENDIENTE"**, antes de la grilla: WebSearch de
  formatos que hoy retienen en cuentas culturales/urbanas, cruzar con LEARNINGS, diseñar 1 formato con una plantilla
  existente y cargarlo con `node scripts/social/evolve-formats.mjs --agregar <json>`. Voz adulta y curadora (`.agents/brand-profile.md`), ningún
  visual repetido en 45 días (`visual-history.mjs`; si no hay foto libre, capa gráfica). Lo controlan `validate.mjs`
  (`voz-editorial.mjs`, `formatos-editoriales.mjs`, `visual-history.mjs`) y `src/social/editorial.test.ts`.
  `"formatoCreativo"` (F01–F20) ya no se usa.
  **Ranking** (dueño, 12/12/2026): cada placa lleva `"numero"` con su puesto (3, 2, 1 en el orden de la voz); la voz y
  el número grande de la placa dicen lo mismo (`node scripts/social/puestos.mjs <stem>`).
- **Contexto calendario y realidad porteña** (dueño, 06/12/2026, después del "after office del lunes" publicado un
  domingo víspera de finde XL): después del radar, `node scripts/social/seleccionar.mjs <fecha>` y en cada pieza
  `"contexto"` del turno; hook, guion y los copys de las 5 redes se escriben desde su ángulo. Si `validate.mjs` frena
  por "contexto:", se reescribe (otro ángulo u otro lugar con apertura confirmada), nunca se fuerza. Regla completa en
  la skill `chehagamos-creative-director` ("Contexto calendario").
- **Armonía de feed e hilo del día** (dueño, 06/12/2026; desde la tanda del 08/12): de `seleccionar.mjs` se copia
  también `"portada"` (familia A/B/C y variante) en cada pieza; el hilo del día (serie, retomas) lo completa la guardia.
  Después de escribir la cola: `node scripts/social/validate.mjs <fecha> --armonizar` y `node scripts/social/render.mjs <stem>`
  (**obligatorio**, también en piezas escritas a mano o de apuro: el 08/12/2026 cinco piezas subidas sin placas dejaron
  el turno de las 15:30 sin salir; antes de commitear, `node scripts/social/cobertura.mjs --sin-placas` tiene que salir vacío y la rutina cierra con `node scripts/social/cobertura.mjs --horas 48 --estricto` (sale con error si falta un turno de las próximas 48 h: RED-06, 16/12); los avisos "⚠" de `validate.mjs` (buenas prácticas de cada red: gancho, hashtags, título de Shorts) se corrigen antes de commitear, y render.mjs no tiene que avisar "fuera de la zona segura" ni "sin mapa real" (si avisa: `node scripts/social/mapa-real.mjs --cola` y redibujar): `docs/REDES_BUENAS_PRACTICAS.md`)
  (dibuja placas y la portada oficial `portada.jpg`, que va como cover del reel, primer cuadro del video y miniatura
  de YouTube). Guía: `docs/IDENTIDAD_PERFILES_REDES.md`.
- **Lo que funciona (análisis del 07/12 noche, revisar el lunes 14/12 con `analyze-learnings.mjs` y `redes-datos`):**
  los carruseles de placas rinden unas 2,5 veces más vistas que el video en TikTok (293 contra 119 de promedio, n=4
  contra 8) y tienen el índice más alto en LEARNINGS (1,6, n=8); los ganchos que afirman un momento son los 3 mejores;
  las listas y duelos de Remotion sin momento quedaron en 0. Mientras no haya más datos: **al menos 2 carruseles de
  fotos en TikTok por día** (mapa-barrio u otro con `tiktok.format` "photo"; en Instagram siempre reel desde el 14/12), uno en el turno de 15:30;
  gancho que **afirma un momento** ("para un sábado a la tarde", "un domingo de lluvia" o, desde el 09/12, el del día:
  "hoy", "este finde", si es verdad cuando sale). Muestra chica: es pista, no ley; el motor y la variedad siguen mandando.
- **Nunca un turno vacío, tampoco en feriado** (dueño, 08/12/2026: "el contenido tiene que estar 24 h antes, ¿por qué no teníamos contenido hoy?"). El 08/12 (feriado) la rutina dejó 5 turnos sin escribir porque no le alcanzaban los lugares con foto sin repetir, y las reservas eran todas de lugares cerrados en feriado. Si faltan fotos o es feriado: placas con capa gráfica (reel en Instagram) (`grafico: true`, no gasta fotos) en un formato distinto por turno (ranking, mito o verdad, cómo hacerlo, según con quién, clima como condición) y lugares de tipo Parque, Paseo o Mirador (o con `abreFeriado` y fuente). Ningún lugar se repite en el mismo día. Abandonar un turno no es una opción; si de verdad no sale, `PushNotification` al dueño en ese momento con el turno y el motivo. `cobertura.mjs` avisa cuando un feriado de los próximos 30 días tiene menos de 2 reservas que validan.
- **Sello humano** (dueño, 08/12/2026: "no quiero que sea repetitivo y que no quede en evidencia que es una IA"; `sello-humano.mjs` en `validate.mjs` desde el turno 08/12 15:30): cada muletilla del gancho ("otra vez", "cortá la rutina", "mirá", "lo mismo", "sin plan", "guardalo", "no termines") una vez por día y 2 en 7 días; el arranque del gancho (dos primeras palabras) no se repite en el día ni en los 3 turnos anteriores; hasta 4 golpes con "¿" por día (el resto con "¡" sobre un dato: "¡Gardel descansa en Chacarita!") y "¡¿…?!" una vez por día; el cierre no se repite en el día. Nada de giros de texto generado: raya larga (—), "no es solo…", "en el corazón de", "descubrí", "explorá", "ideal para", "sin dudas", "y lo mejor". Los ejemplos de esta guía son ejemplos, no moldes: escribí como alguien de Buenos Aires que le cuenta un plan a un amigo, cada pieza distinta.
- **Verdad del día, sin vigencia de 7 días** (dueño, 09/12/2026: "Podemos sacarlo… si podemos asegurar que los
  recursos en redes sociales no se van a reutilizar rápidamente"; la vara de 7 días rigió del 08/12 15:30 al 09/12
  10:30): la pieza puede hablar del día ("hoy", "esta noche", "este finde", "finde largo", "último día"), pero tiene que
  ser verdad el día que sale: ninguna fecha anterior a ese día y ningún evento sin funciones desde ese día
  (`vigencia7.mjs` en `validate.mjs`). Las **reservas** siguen atemporales (la vara de 7 días sigue para ellas): pueden
  salir cualquier día. Que nada se reutilice rápido lo cuidan fotos y clips (45 días), música (7), lugares (7), arranque
  del gancho (14), muletillas y la **locución repetida** (`sello-humano.mjs`): la voz, sin el cierre, no repite la mitad
  o más de sus frases de tres palabras con otra pieza de los 45 días anteriores. Escribí cada locución de nuevo.
- **YouTube, edición y título según sus números** (dueño, 07/12/2026: "mejorar la edición de video para YouTube según
  lo que funciona"; `YOUTUBE.md`): al 07/12 (15 Shorts con 24 h) los videos de **placas** (fotos reales con texto,
  15 a 25 s) promedian 460 vistas contra 122 de las listas de Remotion; los títulos que arrancan con **número +
  categoría** ("3 mercados de Buenos Aires para un sábado a la mañana") 443 contra 178; con **momento** en el título 387
  contra 180. Mientras los números no cambien: `youtube.title` = número + categoría + "Buenos Aires" + momento (si la
  pieza tiene fecha), hasta 70 caracteres más " #Shorts"; duración 15 a 25 s; de las piezas del día (6 desde el 10/12), al menos la
  mitad en placas. Cada pieza va a YouTube en su turno (todas las del día). Revisar las reglas cada día con `YOUTUBE.md`.
- **Reel de prueba de Instagram, 1 por día** (dueño, 07/12/2026: "probemos"): marcá `"instagram": { "prueba": true }`
  en UN reel del día (todas son atemporales desde el 10/12). Si no marcás ninguno,
  el robot usa el de exploración sin eventos. Comparación los lunes en `content/social/reels-prueba.md` (hacen falta 5
  de cada lado). Hasta que la cuenta llegue a 200 seguidores (lo pide Instagram) el robot la publica como reel normal.
- **Reemplazo en el mismo horario** (dueño, 07/12/2026): si una pieza no llega a la regla de 4 h, el robot pone en su
  lugar una del banco `content/social/reserva/` a la misma hora (playbook §17). Mantené **4 o más reservas** atemporales
  de formatos distintos (foto exacta, sin "hoy/mañana" ni eventos); si el robot avisó que quedan menos, escribí más.
- **Subtítulos ALWAYS ON** (dueño, 07/12/2026): abajo, encima de la franja de botones; llevan la puntuación de
  `voz.bloques` (escribila bien) y no cortan en "el/de/y"; en el cierre no hay subtítulos. Playbook §16.
- **Voz y pantalla dicen lo mismo** (dueño, 07/12/2026): `evitar` = qué esquivar ("Ir sin reserva"), nunca un consejo
  ("Llevá…": va en `porque`). Con voz el video no muestra el "Evitá" tachado. El carrusel que sale como video en TikTok
  también lleva `voz.bloques` (portada + una por placa).
- **Quién habla** (dueño, 07/12/2026): Elena en el 70 % y el 30 % rota entre Tomás y Chatterbox (registro
  `voces` de `content/social/voz_registro.json`; mirá `node scripts/social/voz-evolutiva.mjs <fecha>`). Las de
  Chatterbox las prepara `voces.yml` (~10 a 25 min por pieza): escribí la cola temprano. Si no llega, sale Elena.
- **Voz obligatoria con golpe** (dueño, 07/12/2026): todo reel lleva `"voz"` (si falta, `validate.mjs` lo frena). El
  gancho es golpe (2 a 5 palabras, reacción con ¿ o ¡) + promesa; el golpe va también en `gancho.etiqueta`, sin "¡!".
  `"voz.duo": true` para que la otra voz tire el golpe. Una parada con dato curioso con fuente. Criterio en
  `chehagamos-creative-director`.
- **Voz evolutiva** (dueño, 06/12/2026): el video aprobado es el estándar de todos los formatos. Corré
  `node scripts/social/voz-evolutiva.mjs <fecha>` y poné en cada pieza con voz `"voz": { "bloques", "cierre", "perfil" }`
  como lo da (cierres y perfiles de `content/social/voz_registro.json`; si falta, `video.mjs` elige igual). No escribas
  el cierre en `voz.bloques`. `validate.mjs` frena ids que no existen o archivados.
- **Fotos sin créditos**: escena genérica → banco `content/social/banco/libre.json` (solo `apto`, sin crédito); lugar
  concreto → foto del sitio con su crédito. Nunca una toma de otra ciudad como si fuera Buenos Aires.
- Leé `content/social/brief-web.md` (`node scripts/social/brief-web.mjs`), el informe de `redes-datos`,
  `content/learnings-log.md`, `docs/PRINCIPIOS.md` y `docs/REDES_PLAYBOOK.md` §2.
- **Mezcla del día** (dueño, 04/12/2026: "los carruseles en TikTok con información generan más interacciones"; "el contenido es chato en términos de comunicación de videos"):
  - **3 o 4 carruseles en TikTok**: `formato` `placas` con `tiktok.format: "photo"` (Instagram sigue en `reel`, así el mismo video va a Facebook y YouTube). Carrusel con información para guardar: 5 a 8 placas, un dato útil y verificado por placa (qué es, dónde, para quién, el truco), portada con la promesa ("Guardalo: …") y cierre que pide guardar o mandar. En TikTok llegan con título y texto cargados.
  - **4 o 5 videos**, de al menos 4 formatos distintos entre `paseo`, `versus`, `adivina`, `cuenta`, `pov` y `placas` animadas. Ningún formato de video más de 2 veces por día ni dos publicaciones seguidas iguales.
  - **Una palanca nueva por pieza**, anotada en `experimento.cambio`, para que el post-mortem diga qué funciona: gancho (pregunta, dato que sorprende, "POV", "error que todos cometen", número, "guardalo"), ritmo (cortes rápidos de 1,5 s o tomas lentas), largo (menos de 12 s, 15 a 20 s, 30 s), estilo visual, clima de la música, texto en pantalla (poco y grande o denso para pausar) y cierre (pregunta, "mandáselo a…", "guardalo"). En el día, al menos 4 palancas distintas.
  - Cada lunes el post-mortem compara en TikTok carrusel contra video (vistas, likes, guardados, compartidos) y la mezcla se ajusta con esos números, no a ojo.
- **Videos de Remotion** (dueño, 04/12/2026: aprobó el estilo "tiene onda, movimiento, es canchero, tiene fotos nuevas" y
  pidió "no quiero que salgan todos iguales"): los videos van con un bloque `"remotion"` en la publicación (el guion,
  sin música; la pone el robot y corta al compás). Antes de escribirlo corré
  `node scripts/social/variedad.mjs <fecha-turno>`: da plantilla y look sugeridos y la lista de lugares, fotos y
  arranques de gancho que no se pueden usar. Plantillas (ejemplos en `remotion/guiones/ejemplo-*.json`):
  - `lista`: 3 a 5 paradas, 1 o 2 fotos cada una;
  - `versus`: 2 lugares y `duelo.pregunta`;
  - `foco`: un lugar, 4 fotos y 3 `datos`.

  Reglas:
  - Fotos solo del banco de Pexels (`content/social/banco/pexels.json`, `apto`) y que muestren lo que dice el texto. Si
    el banco no tiene el lugar, ese tema va en placas.
  - Nunca el mismo look ni la misma plantilla que el video anterior. Un lugar no vuelve antes de 7 días, una foto antes
    de 21 y el arranque del gancho antes de 14.
  - Si el video repite, el robot no lo arma (no se publica). Revisá con `node scripts/social/variedad.mjs --todo`.
  - `tiktok.format: "video"` e `instagram.format: "reel"`. Las placas se hacen igual: son la portada y el respaldo.
  - Para mirarlo antes: `node remotion/scripts/render.mjs content/social/cola/<stem>.json tmp-remotion.mp4`, y de ahí
    sacá cuadros sueltos.
- **Regla de oro: nada de alcohol** (dueño, 02/01/2027): ni mostrado ni nombrado, en ninguna red. Qué se frena y cómo mirar las fotos: `remotion/moldes/auto/BRIEF_AGENTE.md`; control `scripts/social/sin-alcohol.mjs`.
- **Para el que vive acá** (dueño, 04/12/2026: "pienses más en el local de Buenos Aires y alrededores y no tanto en el
  turista"): el público de redes es el porteño y el del conurbano que busca qué hacer (un día de semana, el finde). Temas que van:
  pizzerías, parrillas, bodegones, heladerías, recitales, fiestas, ferias,
  stand-up, planes por zona (norte, sur, oeste). Postal turística (Caminito, Obelisco, Casa Rosada, Colón como "visita")
  solo de vez en cuando. Rankings con números ("las 5 parrillas con más de 1000 reseñas en Google Maps", "las pizzerías
  más buscadas en Google Trends 2026") valen si cada número está verificado, con fecha y fuente, y el lugar está en el
  sitio; si no, primero se suma al sitio (`hagamos-lugares`) y después va a redes.
- **Números que la gente quiere** (dueño, 04/12/2026: "a las personas les gustan los datos", "es divertido usar números… jugar con los números del día"):
  - ~~El número del día~~ (dado de baja el 08/12/2026: la fecha en pantalla vence; chocaba con la vigencia de 7 días, que se sacó el 09/12). Los números van igual, sin fecha: "5 pizzerías al molde", "3 de 1000 reseñas".
  - **Rankings con datos**: Google Trends de la Ciudad (los temas de Google, que suman todas las formas de escribir el nombre, comparados de a 5 con un ancla y con el promedio del período) o Google Maps (puntaje y cantidad de reseñas: solo los números, nunca sus fotos ni textos de reseñas). Cada ranking se guarda primero en `content/research/rankings/<fecha>-<tema>.json` con método, links y fecha, y se vuelve a medir el día que sale. Todos los lugares del ranking tienen que estar en el sitio: si falta alguno, primero se suma (`hagamos-lugares`).
- **Algo nuevo cada tanto** (dueño, 04/12/2026: el karting "tuvo mucho engagement… es algo nuevo, novedoso"): por semana, al menos 2 piezas de algo que nadie espera de una guía (karting, escape rooms, simuladores, tiro con arco, kayak, parapente, clases raras, lugares nuevos que sumó el curador). Se toman de lo último que entró al sitio.
- **Temas, lugares y fotos**: ninguno se repite en el día ni en los últimos 14 días (`content/social/publicado/`).
- **Por horario** (el momento del que habla la pieza, genérico): mañana (08:00) planes de mañana o de día;
  mediodía (12:30) juego o dato (mito-verdad, ranking); tarde (15:30) planes de tarde y de noche; noche (18:30,
  20:30, 22:00) para guardar, mandar al grupo y el finde. Jueves 18:30: "Para el finde" (planes que sirven cualquier finde).
- Datos **solo del sitio**, cada uno en `sources`. Sin precios. Horarios y duraciones solo en el sitio.
- **Música**: no la elijas. El robot pone un tema del catálogo que no sonó en los últimos 7 días
  (`scripts/social/musica.mjs`; desde el 08/12 todo video usa la música propia de `banco-musical/` y el catálogo CC BY es respaldo sin temas de videojuego). Sin campo `"music"` en la cola, salvo `"ninguna"` o un tema puntual del catálogo.

## 3. Circuito de calidad (obligatorio, en este orden)
0. Alcance primero → `hagamos-redes-alcance` (dueño, 11/12/2026): superficie de descubrimiento de cada red, frase de
   búsqueda real en la voz, el primer renglón y el título, gancho que se entiende sin conocernos. **Primer lunes de cada
   mes:** además, el estudio de cuentas similares (§8 de esa skill; incluye la vara del dueño, `vara` en cuentas.json: actualizá seguidores con el og:description público, sin iniciar sesión) → cargá lo público en `content/social/referentes/cuentas.json`, corré `node scripts/social/benchmark.mjs --si-toca` → `content/social/referentes/AAAA-MM.md` y 3 pruebas.
1. Guion → `viral-retention-critic` (gancho en el segundo 1, portada con foto, cada placa se entiende sin sonido).
2. Texto → `humanizer-editor` (voz porteña, sin muletillas de IA, nunca "app").
3. Fotos → `zero-attribution-image-pipeline` (sin IA; reales del sitio, Commons en alta o Pexels; nunca Unsplash). Para moldes, primero el banco del repo sin internet: `node scripts/social/banco-commons.mjs buscar "<lugar o tema>"` (dueño 21/12: más fotos, menos papistas).
4. Empaquetado por red → `social-seo-packager` (`instagram`, `tiktok`, `youtube`, `facebook`, alt por placa).
5. `node scripts/social/render.mjs <stem>` y mirar el cuadro fijo: `node scripts/social/formats.mjs <stem>`
   (paseo, versus, adivina, cuenta, pov) o `node scripts/social/sheet.mjs <stem> --animado` (placas) → **mirá
   tmp-social-sheet.png a tamaño real**. Si algo se ve mal, se corrige y se vuelve a renderizar (cambiar el JSON
   después de renderizar invalida el sello).
6. Control: `qualityProblems` de `scripts/social/calidad.mjs` sin problemas (el video lo arma el robot en el turno) y
   `npx vitest run src/social` en verde.
7. Commit y push a `main`. Si una pieza no llega al nivel, el turno lleva una pieza más simple pero impecable: no se
   saltea ninguno.

## 4. Límites que hay que saber
- **YouTube igual que las otras redes** (dueño, 07/12/2026 noche): cada pieza del día sube a YouTube en su mismo turno, en orden; si alguna quedó atrás se recupera en la corrida siguiente (hasta 3 por corrida, tope 12 por día). Causa raíz del faltante: el código creía que cada subida costaba 1.600 de las 10.000 unidades diarias y se frenaba en 5 (primero las de ayer, después 5 turnos); hoy `videos.insert` tiene su propio cupo de 100 subidas por día. Un carrusel que va a YouTube también arma su video (con voz). Nunca una pieza de otro día.
- **TikTok**: llega a la bandeja; el dueño toca Publicar (el directo por API queda apagado desde el 09/12/2026: el dueño no es empresa).

$ARGUMENTS
