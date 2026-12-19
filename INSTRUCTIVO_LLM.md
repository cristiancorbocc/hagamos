# Instructivo para un LLM: entender Che, hagamos y replicarlo en otra provincia

> Escrito el 17/12/2026 para que cualquier modelo (Claude, GPT, Gemini u otro) que reciba esta carpeta entienda qué es,
> cómo funciona y cómo armar una copia para otra ciudad o provincia de Argentina. Leelo entero antes de tocar nada.
> Si algo de acá contradice al código, manda el código; si contradice a `CLAUDE.md` o `DECISIONS.md`, mandan ellos
> (son más nuevos). Avisá la contradicción y arreglá este archivo.

## 1. Qué es, en una frase

Un **sitio web** (nunca decir "app") estático, sin backend ni login, que responde "¿qué hago hoy en Buenos Aires?":
agenda de actividades, lugares (comer, beber, museos, parques), escapadas, mapa, blog de guías y juegos. Lo alimentan
**robots** (GitHub Actions y rutinas de Claude en la nube) que curan la agenda, suman lugares, mejoran el SEO y publican
**6 videos por día en 6 redes**. El dueño casi no interviene: los agentes deciden y publican solos dentro de reglas fijas.

- Sitio: https://www.chehagamos.com · repo público en GitHub · hosting Cloudflare Pages.
- Público: 18 a 65 años, locales primero (Ciudad + conurbano), turistas después.
- Plata: publicidad vendida directo (máx. 3 por página, marcada), afiliados marcados. Sin redes de anuncios.

## 2. Orden de lectura (no leas todo: leé esto y después lo que la tarea pida)

1. `CLAUDE.md` — reglas permanentes, mapa de carpetas, scripts, comandos. **Es la fuente principal.**
2. `ESTADO.md` — qué corre solo hoy, a qué hora, qué está pendiente.
3. `docs/PRINCIPIOS.md` — principios de producto y marca (mandan sobre todo).
4. `DECISIONS.md` — decisiones del dueño con fecha (lo último arriba de cada tema).
5. `DIAGNOSTICO_ARQUITECTURA.md` — arquitectura y costos.
6. `docs/AGENTES.md` — qué agente hace qué y con qué horario.
7. Según la tarea: la tabla "Dónde vive cada regla" de `CLAUDE.md` dice qué doc o skill abrir.

`README.md` y `docs/paquete-v1.4/` son históricos (la especificación inicial de noviembre 2026): sirven de contexto,
no describen el estado actual.

## 3. Arquitectura

```
fuentes abiertas (sitios oficiales, boleterías, Commons…)
   │  robots diarios: scripts/import-events.ts + agentes curadores (.claude/agents/)
   ▼
datos en el repo (TS/JSON): content/*.json, src/places/, src/escapadas/, src/blog/articulos/
   │  Quality Gate (src/events/qualityGate.ts) + tests (vitest)
   ▼
build: React 19 + Vite + TypeScript strict → prerender SSR (scripts/prerender.mjs) → dist/ estático
   │  push a main → GitHub Actions subida-cloudflare.yml (Wrangler)
   │  + todos los días 00:01 hora local (cron): rearma aunque no haya cambios, para que la portada muestre "los 3 de hoy"
   ▼
Cloudflare Pages (functions/_middleware.ts: cabeceras de seguridad y redirecciones)

redes: content/social/cola/ → scripts/social/*.mjs (placas, video Remotion/ffmpeg, voz, música)
       → redes.yml publica por API oficial en IG, FB, TikTok, YouTube, Threads; Pinterest con estrategia propia
medición: GA4 + píxel de Meta (sin datos personales) → reportes diarios/semanales en content/
```

- Sin base de datos: todo vive en archivos del repo. El historial de git **es** la base de datos.
- Recomendador determinístico en `src/domain/` (sin IA en el sitio).
- Fotos: solo reales y con licencia libre (Wikimedia Commons primero). Nunca IA, Google Maps ni Unsplash.

## 4. Quién trabaja y cuándo

| Capa | Dónde está | Qué hace |
|---|---|---|
| GitHub Actions | `.github/workflows/*.yml` | Agenda diaria 03:30, CI, subida a producción, publicación en redes, guardián, reportes, alarma por mail |
| Rutinas de Claude en la nube | IDs `trig_…` en `ESTADO.md` (son de la cuenta de Claude del dueño) | Curadores (agenda, escapadas, gastronomía), SEO/GEO, mejora diaria, orquestador 11:30 y 23:30, redes. **Prompts completos: `docs/RUTINAS_NUBE.md`** |
| Agentes | `.claude/agents/*.md` | Roles con instrucciones: curador-agenda, curador-escapadas, curador-gastronomico, analista-seo-geo, guardian-sitio, guardian-ux, orquestador (COO), social-media-manager y su equipo de redes |
| Skills | `.claude/skills/*/SKILL.md` | Criterios de cada tema (marca, contenido, lugares, UX, SEO, redes, video, seguridad) |
| Worker de Cloudflare | `infra/reloj-redes/`, `infra/fichas/` | Reloj que dispara las redes a horario; formulario "Mejorar mi ficha" |
| Tareas de Windows (solo esta compu) | `scripts/respaldo/respaldo-drive.ps1` | Respaldo diario de toda la carpeta al Google Drive del proyecto (23:00) |
| Tareas de Windows (solo esta compu) | `scripts/agenda-pc/importar-agenda-pc.ps1` | Importación diaria de la agenda desde una conexión argentina (10:00): Teatrina bloquea los servidores de GitHub. En otra provincia, hace falta si alguna fuente clave bloquea a GitHub; se instala con `scripts/agenda-pc/instalar.ps1` |

**Lectura de páginas y métricas (19/12/2026):** los curadores leen las páginas con JavaScript con un navegador propio
sin cabeza (Playwright, gratis) y Firecrawl queda solo para muros anti-robot. Instagram se lee únicamente por la API
oficial de Meta, nunca con la sesión de la cuenta que publica. Meta no da seguidores ni impresiones por reel: el
aprendizaje reparte la suba diaria de seguidores según el alcance de cada pieza, LEARNINGS se rehace en cada turno y los
lunes la rutina de redes escribe los «Ajustes de la semana» del brief de moldes.

## 5. Qué es genérico y qué está atado a Buenos Aires

| Genérico (sirve tal cual) | Atado a Buenos Aires (hay que rehacer) |
|---|---|
| Todo el código del sitio, el prerender, la seguridad y los tests | Datos: `content/curated-events.json`, `content/events.json`, `src/places/` (lista, detalles, coordenadas, fotos), `src/escapadas/`, `src/blog/articulos/` |
| Quality Gate, recomendador, filtros, mapa (Leaflet + OpenStreetMap) | Fuentes de curaduría: `content/fuentes-curaduria.json`, importador `scripts/import-events.ts` (Turismo BA, Complejo Teatral, etc.), `docs/FUENTES.md` |
| Pipeline de redes (cola, validación, video, voz, música, publicación) | Barrios y textos: `BARRIO_INTROS` en `src/places/details.ts`, landings `/planes/<barrio>-…`, páginas EN, llms.txt |
| Pipeline de fotos (`scripts/lib/media-safety.mjs`, Commons) | Centro del mapa, radio de Escapadas (≤4 h en auto desde la Ciudad), escapadas en avión |
| Agentes, skills, orquestador, reportes, alarma | Feriados: `content/feriados-ar.json` es nacional; sumar los provinciales y municipales |
| Analytics sin datos personales, auditoría de seguridad | Marca: nombre, dominio, mascota Albus, voz rioplatense, clima, contexto calendario (after office, finde XL) |
| | Constantes en `src/config/site.ts` (nombre, dominio, GA, píxel, mail, redes) y el dominio repetido en ~130 archivos (`grep -rl chehagamos.com`) |
| | Juegos (`/juegos`): preguntas y personajes porteños |

Para encontrar lo atado a la ciudad: `grep -rlE "Buenos Aires|CABA|Palermo|porteñ" src scripts content docs`.

## 6. Paso a paso para levantar una copia en otra provincia

Cada paso termina con `npm run check` en verde antes de seguir.

1. **Copia limpia.** Clonar el repo a un repo nuevo de la otra persona (no un fork que arrastre los secretos de
   GitHub: los secretos no se copian, hay que cargarlos de nuevo). Node 24 (`.nvmrc`), `npm ci`.
2. **Identidad.** Cambiar `src/config/site.ts` (nombre, dominio, mail, redes; GA y píxel vacíos hasta tener los
   propios), reemplazar el dominio en todo el repo, la marca en `brand/`, `.agents/brand-profile.md`, la skill
   `hagamos-brand`, `DESIGN.md`. Decidir si se mantiene la voz rioplatense o se adapta a la región.
   **No** usar "Che, hagamos" ni a Albus sin acuerdo escrito con el dueño: son su marca.
3. **Vaciar los datos de Buenos Aires** (agenda, lugares, escapadas, blog, cola de redes, bitácoras de `content/`,
   `context/`). Dejar la estructura y los tipos. Ajustar los tests que cuentan cantidades (ej. el piso de 1000 planes
   de la home: bajarlo a un número realista para arrancar).
4. **Fuentes de la provincia.** Rehacer `content/fuentes-curaduria.json` y `docs/FUENTES.md` con los sitios oficiales
   de turismo y cultura de la provincia y sus municipios, teatros, boleterías y medios locales. Adaptar
   `scripts/import-events.ts` a las fuentes que tengan datos abiertos. Leer `docs/PROTOCOLO_CURADURIA.md`.
5. **Geografía.** Centro y zoom del mapa, ciudades o departamentos en lugar de barrios, radio de Escapadas desde la
   capital provincial, feriados provinciales en `content/feriados-ar.json`.
6. **Cuentas propias** (todas a nombre del nuevo dueño; lista de claves en `.env.example`): GitHub, Cloudflare
   (Pages + Workers + dominio), Google (Gmail del proyecto, Analytics, Search Console, YouTube), Meta (Instagram,
   Facebook, Threads; portfolio comercial y app propia), TikTok, Pinterest, Firecrawl, Pexels/Pixabay. Las claves van
   **solo** en GitHub → Settings → Secrets y en `.env.local` (nunca en el código). Cómo conectar cada red:
   `docs/REDES_CONEXION.md`.
7. **Robots.** Revisar en cada workflow de `.github/workflows/` los horarios (están en hora de Argentina convertida a
   UTC) y que apunten a las cuentas nuevas. Recrear las rutinas de Claude en la nube con los prompts textuales de
   `docs/RUTINAS_NUBE.md` (horario, modelo e instrucciones de cada una), `.claude/commands/` y `docs/AGENTES.md` (los IDs `trig_…` de `ESTADO.md` no sirven en otra cuenta).
8. **Primer contenido.** Correr los curadores hasta tener una base creíble (lugares con foto real y fuente) antes de
   prender la indexación (`INDEXING_ENABLED` en `src/config/site.ts`) y las redes.
9. **Redes al final.** Probar con `dry-run` (`scripts/social/*.mjs`), validar con `scripts/social/validate.mjs`, y
   recién después prender `redes.yml`. Seguir `docs/REDES_MOLDES.md` y `docs/REDES_PLAYBOOK.md`.

## 7. Reglas que no se negocian (resumen; el detalle está en `CLAUDE.md`)

- **Verdad:** nada inventado. Cada lugar o actividad con fuente abierta y reciente. Sin precios ni horarios garantizados.
- **Fotos reales** con licencia libre, revisadas antes de publicar. 100 % de las tarjetas con foto.
- **Nunca "app"** en textos visibles: es un sitio web.
- **Seguridad:** repo público ⇒ cero secretos en código, docs, commits o historial. `npm run seguridad` antes de pushear.
- **Plata y cuentas:** el LLM no gasta, no crea cuentas, no conecta servicios, no manda mensajes ni cambia permisos sin
  aprobación explícita del dueño.
- **Repo compartido:** varias sesiones trabajan a la vez. Commitear solo lo propio; nunca `git stash`, `reset` ni
  cambiar de rama en la copia principal.
- Al terminar cada tarea: actualizar `ESTADO.md` (y `DECISIONS.md` si fue una decisión grande).

## 8. Antes de entregar la carpeta a otra persona

- **No entregar `.env.local`** ni la copia del Drive tal cual: el respaldo diario incluye las claves (decisión del dueño,
  17/12/2026). Pasar la carpeta sin `.env.local`, `.env`, `reports/` ni `research_notes/`.
- Las cuentas de redes, Google, Meta, Cloudflare y el dominio son del dueño original: no se transfieren con el código.
- **Nombre:** "HAGAMOS" es nombre de trabajo, sin despeje legal ni de marca (INPI). El comprador elige y registra el suyo.
- **Remotion** (videos) es gratis solo para equipos de hasta 3 personas: revisar su licencia para la empresa nueva.
- Fotos de Commons: respetar la licencia de cada una (CC BY/BY-SA exigen crédito). Música: la de los videos es de
  Pixabay Music y generada propia (`banco-musical/`).
- Los datos curados de Buenos Aires son trabajo propio del dueño; no sirven para otra provincia y no hay que reusarlos.

## 9. Recuperar todo desde el respaldo (si se rompe la compu)

1. Instalar Google Drive para escritorio con la cuenta del proyecto, Git y Node 24.
2. Copiar `Mi unidad\Respaldo compu - Che hagamos\HAGAMOS_Paquete_Claude_v1.4` a `C:\` (trae `.git` con todo el historial).
3. Adentro: `npm ci` y `npm run check`.
4. `memoria-claude` va a `C:\Users\<usuario>\.claude\projects\C--HAGAMOS-Paquete-Claude-v1-4\memory`.
5. Volver a programar el respaldo: ver el encabezado de `scripts/respaldo/respaldo-drive.ps1`.
