# El equipo de agentes de Che, hagamos

Che, hagamos lo hace crecer un equipo de agentes (Claude) que trabajan solos todos los días, en la nube, sin que la
PC del dueño esté prendida. Todos leen primero `docs/PRINCIPIOS.md`. Cada uno tiene su archivo de rol en
`.claude/agents/` y deja lo que hizo en su bitácora. El resumen de los lunes (`scripts/semanal.mjs`) junta todo y
sube arriba de todo lo que necesita al dueño (las líneas con 👤).

## Quién hace qué y cuándo (hora de Buenos Aires)

| Hora | Quién | Dónde corre | Qué hace | Deja su rastro en |
|---|---|---|---|---|
| 00:20 | Robot de pistas de redes | Servidor propio (`pistas-redes.yml` solo a mano) | Lee los últimos posts públicos de todas las cuentas de Instagram de planes de `content/curaduria/cuentas-pistas.json` (91 al 18/12/2026): solo por la vía oficial de Meta (Business Discovery; dueño 19/12/2026: nunca la sesión de chehagamos, respaldo de Firecrawl en 0; el 19/12 leyó las 91). Deja lo nuevo como pistas para el curador, que las confirma en la web (dueño, 12/12/2026) | `content/curaduria/pistas-redes.md`, `content/curaduria/pistas-estado.json` |
| 01:00 | Curador de la agenda (`curador-agenda`) | Nube | Barrido de las 6 verticales del catálogo (ticketeras y salas enteras) + descubrimiento (≥12 búsquedas barrio + rubro + fecha), suma las fuentes nuevas al catálogo y triangula; confirma en la web las pistas de redes de la noche; los lunes, radar de fuentes (busca salas, organizadores y cuentas de pistas que faltan, los valida y los suma o propone un robot; Firecrawl hasta 10 páginas); carga todo lo verificado (mínimo 20) y re-verifica las viejas; publica solo si pasa el Quality Gate | `content/curated-events.json`, `content/agenda/bitacora.md`, `content/curaduria/radar-fuentes.md` |
| 02:00 | Curador de Escapadas (`curador-escapadas`) | Nube | Barrido de la vertical escapadas + descubrimiento de fiestas y estancias con fecha; suma 1 a 3 escapadas en auto verificadas por día y 1 en avión (desde el 11/12/2026), y re-verifica las viejas (la sección es acumulativa) | `src/escapadas/escapadas.ts`, `src/escapadas/avion.ts`, `content/escapadas/bitacora.md` |
| 03:30 | Robot de agenda + Quality Gate | GitHub Actions (`agenda-diaria.yml`) | Importa fuentes abiertas, pasa la agenda curada y las Escapadas por las 6 validaciones; descarta solo lo terminado, con fuente caída o a más de 4 h y publica el resto con aviso (lo repetido se ve una vez, la copia que dura más, sin borrarse); corre solo las pruebas de la agenda (`npm run test:agenda`), build y pide la subida (que avisa a IndexNow lo que cambió) | `content/events.json`, `content/curaduria/descartes.md`, bloque "Planes repetidos" de `content/agenda/bitacora.md` |
| 06:00 | Social media manager + equipo de redes | Nube | Instagram, Facebook, TikTok y YouTube Shorts: arma las publicaciones de mañana: 6 por día desde el 10/12/2026 (08:00, 12:30, 15:30, 18:30, 20:30 y 22:00; dueño 09/12) con su equipo (`/social-8x4`) | `content/social/` |
| 06:00 | Robot guardián | Servidor propio (`guardian.yml` solo a mano) | Recorre todo www.chehagamos.com: páginas, links, imágenes, fuentes | `content/guardian/latest.json` y `reporte.md` |
| 06:30 | Agente guardián (`guardian-sitio`) | Nube | Arregla lo que encontró el robot y hace un control por día | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (`guardian-ux`) | Nube | Lee la revisión visual y los flujos de UX del robot de las 06:00, hace dos tareas de una persona real por día (`scripts/ux-tarea.mjs`, `content/ux/tareas.json`), cuenta toques y trabas y arregla hasta 3 cosas con test (ver `docs/UX_UI.md`) | `content/ux/bitacora.md` |
| 08:30 | Contactos comerciales | Tarea **local** de la app de escritorio (`che-hagamos-contactos-comerciales`) | Lee el Gmail del proyecto (solo lectura) y suma los contactos comerciales nuevos a la planilla privada de Drive | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño) |
| 09:00 | Propuestas de difusión | Tarea **local** de la app de escritorio (`che-hagamos-propuestas-difusion`) | Lee el Gmail del proyecto, detecta lo que la gente quiere difundir y revisa los 3 requisitos (imagen, propuesta clara, fuente pública). Si cumple, lo publica en la agenda curada y le manda al remitente el link a su actividad; si falta algo, le pide por mail foto, nombre, horario y link. Mails formales firmados por **ClaudiA** con logo (ver `docs/PROPUESTAS_DIFUSION.md`) | Agenda curada; registro privado en la carpeta de la tarea (nunca el repo) |
| 09:00 | Mejora diaria | Nube | Lugares de todas las categorías y barrios (comer y beber: la tanda de `docs/PLAN_GASTRONOMIA.md` §4 solo si el curador gastronómico no dejó entrada de ayer o de hoy en su bitácora), fotos, una mejora y el blog (con las prioridades del analista); revisa en celular y oscuro solo lo que construye (la revisión de diseño es del guardián de UX/UI) | `DECISIONS.md` |
| 10:00 diario (o al prender la PC) | Agenda desde la PC (dueño, 18/12) | Tarea **de Windows** "Che hagamos - agenda desde la PC" (`scripts/agenda-pc/`), en su copia propia `C:\Users\ACER\HAGAMOS_agenda-pc` | Corre el importador desde una conexión argentina (Teatrina no le responde a GitHub), pasa `test:agenda` y sube a main; sin Firecrawl. Instalar: `scripts/agenda-pc/instalar.ps1`. El orquestador lo marca en amarillo a las 36 h sin subir y en rojo a los 4 días | Commits "Agenda desde la PC: …" + `agenda-pc.log` en esa carpeta |
| 10:00 diario | Analista de SEO y GEO (`analista-seo-geo`) | Nube | Auditoría técnica (`check-seo.mjs`), Search Console, GEO; mejora y publica solo (ver `docs/SEO_GEO.md`) | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada turno de redes | Robot de redes | GitHub Actions (`redes.yml`, lo dispara `infra/reloj-redes` 3 min antes y 12 después) | Placas que falten → video del turno → publicar en las 5 redes → adelantar los videos de los próximos turnos y de mañana. Publicar nunca queda bloqueado por un paso previo (08/12/2026). Auditoría: `docs/AUDITORIA_REDES_PUBLICACION.md` | `content/social/publicado/`, `public/redes/` |
| 11:30 y 23:30 | **Orquestador / COO** (`orquestador`) | Nube | Parte con semáforo de todos los robots, agentes y redes (`scripts/orquestador.mjs`), despacha cada problema a su responsable y verifica, control de calidad "Apple" del día, una mejora medible por día y lo que necesita al dueño. A las 23:30, cierre: los 8 turnos y la cola de mañana | `content/orquestador/` (parte, bitácora, mejoras, pendientes del dueño) |
| 15:00 | Curador gastronómico (`curador-gastronomico`) | Rutina nube `trig_01RJgrsxNu6q9VZd7CPSvSKM` (aprobada por el dueño el 09/12) | Tanda de comer y beber con `docs/PLAN_GASTRONOMIA.md` §4: cobertura por barrio, hasta 10 lugares con sello abierto o trayectoria y dos fuentes, re-verifica los 3 más viejos, repone candidatos y revisa las ediciones de los sellos; nada de Google Maps | `src/places/`, `content/gastronomia/bitacora.md` |
| Día 5 de cada mes, 17:00 | **Auditoría de UX/UI** (dueño, 23/12/2026) | Nube (Opus) | Recorrido a fondo del sitio publicado con `docs/AUDITORIA_UX_MENSUAL.md`; no toca código: reparte los hallazgos entre el guardián de UX y el dueño | `docs/AUDITORIA_UX_<fecha>.md` |
| Día 1 de cada mes | Auditoría de coherencia | Orquestador (corrida de las 11:30) | Compara agentes, skills y comandos contra `docs/PRINCIPIOS.md` (sección Derogado), `DECISIONS.md` y `ESTADO.md`; corrige reglas viejas | Parte del orquestador |
| Lunes | Resumen semanal | GitHub Actions (`semanal.yml`) | Junta visitas, redes, comer y beber (desde el 09/12) y lo de cada agente | `content/semanal/` + email; lee `context/ciclo-semanal.md` (2 pruebas por semana con hipótesis, métrica y cierre) y marca las vencidas sin resultado; arriba de todo, el tablero de 5 números (`context/tablero.md`, `scripts/lib/tablero.mjs`) al que se ata cada prueba |
| Lunes | Examen de exactitud (26/12/2026) | GitHub Actions (`semanal.yml`) y orquestador (11:30) | 30 fichas al azar contra su fuente; el orquestador completa las «a mano», corrige y, si una fuente repite un error, arregla el lector. Meta: 90 % bien | `content/producto/examen.md` y `examen.json` |

Cada agente publica solo si `npm run check` da verde. Si no, descarta sus cambios y lo anota.

### Curaduría 100% autónoma (dueño, 06/12/2026)
Los curadores de agenda y Escapadas publican sin aprobación humana y sin borradores. El freno es automático: el
**Quality Gate** (`src/events/qualityGate.ts`, `src/escapadas/qualityGate.ts`) exige las 6 validaciones —fuente
activa, fecha vigente (nunca vencido; sin hora de inicio sale igual con aviso desde el 09/12), distancia real ≤4 h con Nominatim + OSRM para Escapadas y una sola copia por plan a la vista; el costo no es requisito—. Solo descarta lo que ya no está disponible (terminado, fuente
caída, más de 4 h; lo repetido no se borra desde el 09/12: el sitio muestra la copia que dura más) y lo anota en `content/curaduria/descartes.md`; si falta un dato, publica igual con aviso (dueño,
06/12: "no quiero descartar ninguna actividad o plan disponible"). Corre a diario a las 03:30 (`agenda-diaria.yml`) y cada curador lo corre
antes de pushear (`node scripts/import-events.ts --solo-curaduria`). Rige completo para lo verificado desde el
07/12/2026; lo anterior se re-verifica en 14 días; si no, se sigue viendo con "confirmá en la fuente". Siguen pidiendo aprobación del dueño: las propuestas
del motor de crecimiento (`context/`), gastos, permisos y credenciales.

**Plan B de lectura (06/12/2026; navegador primero desde el 19/12/2026):** si WebFetch vuelve vacío porque la página
se arma con JavaScript, los curadores usan `node scripts/firecrawl-scrape.mjs <url>`: caché del día, lectura directa,
navegador propio primero (`scripts/lib/navegador-lector.mjs`, Chromium sin cabeza, gratis) y Firecrawl solo si el navegador no puede (muros anti-robot; plan gratis de 1.000 créditos). Barrido del 19/12: el navegador lee 83 de las
134 fuentes. Cada lectura queda en `content/curaduria/firecrawl-gasto.json` (`quien: navegador` = 0 créditos). La clave
`FIRECRAWL_API_KEY` está en las variables del entorno de nube Default. Nunca para saltar bloqueos; anotan en la
bitácora qué dominios lo necesitaron.

**Seguimiento de redes (18–19/12/2026):** Pinterest tiene vigía (`scripts/lib/pinterest-semaforo.mjs` +
`scripts/social/pinterest-vigia.mjs`, último paso de `redes.yml`): rojo con >8 h sin pin en horario o 2 errores seguidos
(`content/social/pinterest-errores.json`), y con 2 corridas rojas la alarma manda mail. `analyze-learnings.mjs` corre en
cada turno de Redes (LEARNINGS, foto de seguidores y `moldes-pesos.json`). `meta-sonda.yml` prueba a mano qué métricas
de Meta responden (`content/social/meta-sonda.json`).

### Equipo de redes (desde el 03/12/2026)
El social media manager es el jefe: decide el plan y aprueba. Llama a cinco especialistas dentro de su misma sesión de las 06:00, así que no suman rutinas ni costo fijo:

| Especialista | Qué hace |
|---|---|
| Skills `trend-pulse-scanner` + `chehagamos-creative-director` (desde el 04/12/2026) | Radar del día (clima, agenda, tendencias) y grilla de los 12 formatos editoriales (F01–F20 derogados) con voz y efectos; bitácora en `context/format-evolution-log.md` |
| `redes-datos` (Social Data Analytics) | Lee Instagram, TikTok, YouTube y GA4; evalúa los experimentos y deja `content/social/datos/informe.md` con las decisiones del día |
| `redes-produccion` (Producción) | Convierte el plan en publicaciones: gancho, guion, datos verificados del sitio y fuentes |
| `redes-diseno` (Diseño) | Estilo, placas, zonas seguras y legibilidad; mira la hoja y corrige |
| `redes-edicion` (Edición y posproducción) | Ritmo, duración, movimiento y música de cada video |
| `redes-empaquetado` (las cuatro redes, desde el 04/12/2026) | Feedback diario por red con el tablero de `postmortem.md` (un cambio por red por día) y empaquetado de Instagram, TikTok, YouTube y Facebook, cada una con sus reglas |

Trabajan como equipo: reunión diaria con pizarrón compartido (`content/social/equipo/pizarron.md`), revisión cruzada y retro los lunes, todo con datos de las redes y del sitio. Ver `docs/EQUIPO_REDES.md`. Las instrucciones de cada uno están en `.claude/agents/redes-*.md`. Las reglas de marca y contenido son una sola, las de `social-media-manager.md`.

## El orquestador (COO y guardián de la marca, desde el 08/12/2026)
El dueño lo pidió para no estar en cada detalle: "que todo salga en tiempo y en forma, y si falta algo me dice a mí".
Está **arriba de las tres áreas**: no reemplaza a ningún agente, los coordina. Cada corrida arma el parte
(`node scripts/orquestador.mjs` → `content/orquestador/parte.md`), despacha cada rojo a su responsable con la
herramienta Agent, verifica con el mismo control que pasó a verde, mira una cosa a fondo por día (lunes redes y marca,
martes UX, miércoles SEO/GEO/IAs, jueves medición, viernes contenido, sábado el finde, domingo retro), empuja una mejora
con meta medible (`content/orquestador/mejoras.md`) y le deja al dueño como máximo 3 "👤 Che, falta X" con propuesta
(`content/orquestador/pendientes-dueno.md`). Tiene veto de marca. Rol: `.claude/agents/orquestador.md`; a mano: `/orquestar`.

## Mapa de horarios de los flujos de Actions (11/12/2026)
Horas de Buenos Aires (cron en UTC−3). GitHub atrasa los crons: hoy se ve de 1 a 2 h en agenda, analytics y guardián.
No hay `workflow_run` (lo prohíbe `scripts/security/gate.mjs`): el que depende verifica el dato y, si falta, avisa y sigue.

| Flujo | Cron (ART) | Escribe | Depende de / se cruza con | Cómo se resuelve |
|---|---|---|---|---|
| `agenda-diaria.yml` | 03:30 y lunes 18:00 | `events.json`, `curated-events.json`, `escapadas.ts`, `content/curaduria`, bitácora de agenda | Curadores de la nube (01:00) escriben el mismo `curated-events.json`; redes lee la agenda | Si el curador llega tarde, el Gate lo aplica al día siguiente; `concurrency: agenda`; guarda con `empujar` (4 intentos) |
| `analytics-diario.yml` | 04:30 | `content/analytics/` | Lo leen semanal y el orquestador | `empujar`; semanal avisa si no tiene el de hoy |
| `banco-libre.yml` | lunes 04:17 | `public/fotos/libres`, `content/social/banco` | Redes usa el banco | `empujar` |
| `guardian.yml` | 06:00 | `content/guardian/` | Lo leen semanal y el agente guardián (06:30) | `empujar`; el agente lee `latest.json` y su fecha |
| `redes.yml` | 08:23 y 22:23 (datos) + 6 turnos (10:53 a 20:53) | `content/social/`, `public/redes/` | Agenda (03:30), cola de la nube (06:00); el semanal escribe `voz_registro.json` y `formatos_activos.json` | `guardar.mjs` une los choques; nunca espera a otro flujo |
| `voces.yml` | al empujar la cola + 06:17, 10:17 y 18:17 | voces de la cola | Cola de redes | `concurrency: voces` |
| Reporte diario | 08:00, servidor propio desde el 01/01/2027 (`reporte-diario.yml` solo a mano) | solo mail | GA4 directo | sin cruce |
| `reporte-semanal.yml` | ~08:15, los pide `redes.yml` (`scripts/pedir-a-horario.mjs`, 28/12); el cron queda de respaldo y no repite | solo mail; manda también el análisis de contenido | GA4 directo y métricas de redes | sin cruce |
| `semanal.yml` | lunes ~08:20 (mismo pedido) | `content/semanal`, `content/social/semanal`, `pruebas.json`, tableros, `voz_registro.json`, `formatos_activos.json` | Analytics (04:30), guardián (06:00), datos de redes (08:23): lee lo escrito por otros | Aviso `::warning::` si falta el dato de hoy (no frena); `empujar` |
| `alarma.yml` | cada 15 min | avisos (issues) | Todos | `concurrency: alarma` |
| `subida-cloudflare.yml` | cada 30 min, al empujar y 00:01 ART (día nuevo: sube siempre, dueño 19/12) | solo sube el sitio | Lo que empujan agenda y analytics ("avisar") | `concurrency` sin cancelar |

Los pares que se pisaban: (1) agenda, analytics, banco, guardián y semanal hacían `pull --rebase` + `push` una sola vez,
y redes empuja a `main` todo el día: si alguien empujaba en el medio, el reporte se perdía (ahora `git-token.mjs empujar`
reintenta hasta 4 veces); (2) semanal lee lo de analytics, guardián y redes, que GitHub atrasa 2 h (ahora avisa);
(3) el curador (01:00, nube) y la agenda (03:30, hasta 05:30) escriben `curated-events.json`.
**Alarma con minutos:** el parte del orquestador (sección "Puntualidad de los robots de Actions", `scripts/lib/horarios.mjs`)
compara el cron de cada flujo con la hora del último commit del robot: 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó.

## Mapa del equipo por área (04/12/2026)

Tres áreas, un responsable por tarea. Si dos agentes podrían hacer lo mismo, manda esta tabla.

| Área | Quién | Corre | Es dueño de | No toca |
|---|---|---|---|---|
| **Marketing (redes)** | `social-media-manager` (jefe) | Nube, 06:00 | Plan del día, aprobación final, comentarios | Código del sitio |
| | `redes-datos` | Dentro del SMM | Métricas, post-mortem a 48 h, visitas que traen las redes | Producción |
| | `redes-produccion` | Dentro del SMM | Guion, datos con fuente, B-roll | Diseño y publicación |
| | `redes-diseno` | Dentro del SMM | Cuadro fijo (placas) | Ritmo y audio |
| | `redes-edicion` | Dentro del SMM | Versión animada, ritmo, audio | Textos |
| | `redes-empaquetado` | Dentro del SMM | Feedback diario y empaquetado de las 4 redes, más el texto de Threads (`threads.*`, opcional) | Producción y diseño |
| | Robot de Pinterest (`pinterest.mjs`, paso de `redes.yml`) | Actions, 5 por día 10:27–20:27 | Pines propios de Pinterest (no copia la cola; `docs/PINTEREST_ESTRATEGIA.md`); señal `pinterest` en el parte del orquestador | La cola de las otras redes |
| **Producto (web)** | Rutina "mejora diaria" | Nube, 09:00 | Lugares (comer y beber, solo si no corrió el curador gastronómico), fotos, UX, blog, código nuevo | Agenda y redes |
| | `curador-agenda` | Nube, 01:00 | `content/curated-events.json` (agenda investigada) | Código |
| | `curador-escapadas` | Nube, 02:00 | `src/escapadas/escapadas.ts` y `avion.ts` (sección Escapadas, en auto y en avión) | El resto del código |
| | `curador-gastronomico` | Nube, 15:00 | Lugares de comer y beber (`src/places/`, sus fotos y `content/gastronomia/`) | Agenda, Escapadas, redes y el resto del código |
| | Tarea local "propuestas de difusión" | Local, 09:00 | Mails de quienes quieren difundir algo: validar, publicar en la agenda curada, pedir datos y avisar con el link | Código |
| | `analista-seo-geo` | Nube, diario 10:00 | Prioridades, auditoría técnica, títulos/descripciones, enlaces internos y huérfanas de páginas existentes | Páginas nuevas (las hace la mejora diaria) |
| | Robots de GitHub | Actions | Agenda importada y Quality Gate (diario 03:30), analytics, avisos a buscadores, resumen semanal | — |
| **Seguridad y salud** | `guardian-sitio` (+ robot de las 06:00) | Nube, 06:30 | Lo roto en producción **y la seguridad** (control previo, cabeceras, dependencias, secretos) | Funciones nuevas |
| **UX/UI** | `guardian-ux` (+ `qa:visual` y `qa:flujos` del robot de las 06:00) | Nube, 07:15 | Que todo se entienda y se use bien en el celular: flujos, filtros, tarjetas, fichas, estados vacíos, accesibilidad, marca | Datos y textos de contenido |
| | CI (`ci.yml`) | Cada push | Check completo, `npm run seguridad`, revisión visual, flujos de UX y Lighthouse | — |

### Superposiciones que había y cómo quedan
- **Analista vs. mejora diaria** (los dos tocaban SEO): el analista decide y mejora páginas que ya existen (títulos,
  descripciones, enlaces internos, huérfanas y contenido corto); las páginas y guías nuevas las construye la mejora diaria con `geo-aeo-architect`.
- **Diseño vs. edición** (los dos revisaban el video): diseño aprueba el cuadro fijo; edición, la versión animada y el
  audio. Nadie renderiza un video con una placa sin aprobar.
- **Guardián vs. mejora diaria** (los dos tocan código): el guardián solo arregla lo roto y la seguridad; no suma
  funciones. Lo nuevo es de la mejora diaria.
- **Guardián vs. guardián de UX/UI vs. mejora diaria** (06/12/2026): `guardian-sitio` arregla lo **roto** (links,
  SEO, fuentes, seguridad); `guardian-ux` cuida que se **entienda y se use bien** (le pasaron la accesibilidad de los
  martes y la mirada de capturas de los sábados); la mejora diaria construye lo **nuevo** y ya no hace la revisión de
  diseño diaria.
- **Seguridad sin dueño**: ahora es del guardián, sin sumar un agente ni una rutina (costo cero).
- **Cuatro especialistas por red → `redes-empaquetado`** (aprobado por el dueño, 04/12/2026): un solo agente con una
  sección por red (nada de lo que sabía cada uno se perdió) y un feedback diario por red con datos. El SMM llama 1 agente en vez de 4.

Todos leen la marca (`docs/PRINCIPIOS.md`, `docs/REDES_PLAYBOOK.md` §2) y `content/learnings-log.md`, y escriben ahí lo
que sirve a los demás.

## 👤 Lo que necesita el dueño (una sola vez)

1. ✅ (hecho el 06/12/2026: Default con acceso Completo y `FIRECRAWL_API_KEY` en sus variables) **Darle internet al entorno de la nube.** El entorno "Default" no abre sitios externos: la búsqueda web funciona,
   pero no se puede abrir la página oficial de una sala o un evento, y sin eso el curador no publica nada (es la regla:
   si no se pudo abrir la fuente, no se publica). Cómo: en https://claude.ai/code, abajo del cuadro de mensaje, abrir
   el selector de entorno → pasar el mouse sobre **Default** (en "Cloud"; si no está, "More") → ícono de ajustes →
   **Network access** → **Full** → **Save changes**. Si Default no se puede editar: crear un entorno nuevo con
   Full y elegirlo en cada rutina (https://claude.ai/code/routines → la rutina → editar → Cloud environment).
   Vale desde la próxima corrida. No tiene costo extra. ("Limited" con una lista de dominios no alcanza: el curador
   visita decenas de sitios distintos de salas y boleterías.)
   **17/12/2026:** si un sitio argentino "no abre desde la nube", NO es este paso (ya está en Completo): el sitio bloquea
   a los servidores de afuera. Se lee con `scripts/firecrawl-scrape.mjs`, que entra desde Argentina por 1 crédito.
   No anotar "👤 habilitar internet" en las bitácoras por eso.
   **29/12/2026:** tampoco si un dominio «no resuelve»: es una dirección vieja o inventada (`cck.gob.ar`, `bsas.gob.ar`). El
   entorno se da por cerrado solo si `node scripts/barrido-curador.mjs` termina con código 4 (no abrió ninguna de ~50).
2. **Contraseña de aplicación de Gmail** (`GMAIL_APP_PASSWORD` en GitHub → Settings → Secrets → Actions) para que
   llegue el email de los lunes. Ver `docs/REPORTE_SEMANAL.md`.

## Cómo apagar o pausar un agente

- Tareas locales (contactos comerciales, propuestas de difusión, pedido de fotos a lugares y pedidos del formulario "Mejorar mi ficha" a las 9:07): app de escritorio de Claude → **Programadas** → la
  tarea → apagar. Corren solo con la compu prendida y la app abierta; si la app estaba cerrada a la hora, corren al
  abrirla. Para que no se frenen a pedir permisos: abrir la tarea y apretar **Ejecutar ahora** una vez para aprobar
  Gmail, la búsqueda web y git.
- Rutinas en la nube: https://claude.ai/code/routines → la rutina → desactivar.
- Robots de GitHub: GitHub → Actions → el workflow → "Disable workflow".

## Cómo correr un agente a mano (en la PC)

En Claude Code, dentro del repo: "usá el agente curador-agenda" (o `guardian-sitio`, `analista-seo-geo`,
`social-media-manager`). Siguen las mismas reglas que en la nube.

## Al sumar un lugar (todos los agentes, desde el 04/12/2026)
Un lugar nuevo no está terminado hasta que:
1. Está en `src/places/places.ts` con `verified` (los volátiles: comer, beber, salir, juegos, clases) y su fuente en `src/places/details.ts` (`about`, `tip`, `source`).
2. Tiene coordenadas en `src/places/coords.ts` (sale en /mapa y en el ItemList con GeoCoordinates para buscadores y asistentes). El test lo exige.
3. `src/places/count.ts` tiene el número nuevo (contador de la portada). El test lo exige.
4. Tiene foto real del lugar de Wikimedia Commons con crédito (`scripts/place-photos.mjs`), o `photo: false` si no hay una buena. Nunca una foto de otro lugar.
5. Se miró en el celular y en modo oscuro. El sitemap, llms.txt, la página del lugar y su JSON-LD se arman solos con el build.
6. Si su tipo tiene lista (`src/places/typePages.ts`, /lugares/tipo/…), entra solo; jazz va por id (sumalo a `ids`). Cuando un tipo sin lista llega a 5 lugares (peñas, stand-up, terrazas), se le arma la suya con intro propia. El grupo del filtro (comer, noche, cultura, aire libre, actividades) sale del tipo (`groupOf`); un tipo nuevo tiene que estar ahí o el typecheck falla. "Comer y beber" junta toda la gastronomía, bares incluidos (`inGroup` y `GASTRO_KINDS` en `src/places/gastronomia.ts`); un tipo de comer o beber nuevo va también en su rubro (`RUBROS`).
7. Si el lugar tiene ficha en inglés (`src/places/en.ts`, /en/places/…) y cambia su ficha en español, se actualiza la traducción (sin agregar datos). Si un lugar sale del sitio, sale también de `en.ts` (el test lo exige).
8. **Comer y beber (dueño, 09/12/2026):** dos fuentes independientes y un sello vigente (Guía Michelin, ranking con
   edición, Restaurante Icónico, Bar Notable) o 2 años o más abierto. **Nada de Google Maps.** Lugar nuevo de comer o
   beber = primero candidato en `content/gastronomia/candidatos.json` (id, nombre, rubro, barrio, dirección, sello,
   fuentes y lo que falta). Su sello va en `SELLOS_DE` (`src/places/gastronomia.ts`). Proceso: `docs/PLAN_GASTRONOMIA.md`.
La investigación cruda de cada tanda queda en `content/research/`.

## Gastronomía: tanda diaria con sellos abiertos (dueño, 09/12/2026)
Reemplaza al relevamiento de Google Maps (pausado el 09/12 por la auditoría CUR-07 y borrado ese día a pedido del
dueño). La hace el **curador gastronómico**
(`.claude/agents/curador-gastronomico.md`, nube 15:00; dueño, 09/12: «Aprobado el curador.»), con bitácora en
`content/gastronomia/bitacora.md` y señal en el parte del orquestador. Si su bitácora no tiene entrada de ayer o de
hoy, la hace la mejora diaria dentro de sus 10 a 15 lugares. Detalle en `docs/PLAN_GASTRONOMIA.md` §4:
1. `node scripts/gastronomia-cobertura.mjs` → `content/gastronomia/cobertura.md` (barrios y rubros con menos).
2. Cupo de 10 por día, 2 por barrio como máximo y al menos 1 por zona: primero candidatos con sello, después los
   barrios de arriba de la tabla y los rubros en 0.
3. Cada uno con dos fuentes independientes, sello vigente o 2 años abierto, coordenadas de OpenStreetMap y foto
   (exacta de Commons o de referencia de su rubro). Sin precios ni horarios garantizados.
4. Lo publicado sale de `candidatos.json` y se repone hasta 20 o más. Edición nueva de un sello = revisar la lista
   entera ese día (sumar los nuevos, sacar los vencidos).

## Revisión always-on (04/12/2026)
El dueño pidió que la optimización del sitio y la revisión a detalle de todos los planes sea permanente ("no debe
quedar nada afuera"). `node scripts/revision-rotativa.mjs` ordena los 282 ítems (47 planes, lugares y guías) por su
última revisión y deja el lote del día en `content/producto/revision.md`. La rutina **mejora diaria** revisa 10 por día
(paso 3 de su prompt) y les pone la fecha de hoy: el ciclo completo es de ~29 días y vuelve a empezar. Lo que no tiene
foto muestra la placa de marca (`BrandPlaca`), nunca un hueco.
