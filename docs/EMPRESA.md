# Che, hagamos como empresa: radiografía y plan best-in-class

Escrito el 04/12/2026 a pedido del dueño (rol CPO, COO y CMO), después de auditar `.claude/`, `CLAUDE.md`, los agentes,
los scripts, las 5 rutinas en la nube, los 8 robots de GitHub Actions y los datos de `content/`. Los números son de
ese día (`context/growth-snapshot.md`).

---

## Bloque 1 · Radiografía operativa

### 1. Organigrama
Hay **dos niveles**: los **robots** (GitHub Actions: código fijo, sin IA, gratis, a horario) y los **agentes** (Claude
con un rol, que deciden y escriben). Los robots traen datos y publican; los agentes piensan.

| Área | Quién | Entra | Hace | Sale |
|---|---|---|---|---|
| **Dirección** | El dueño | Resúmenes, líneas 👤 en `DECISIONS.md` | Decide plata, cuentas y lo que cambia la marca; aprueba propuestas | Decisiones y aprobaciones |
| **Datos** | Robot *Analytics diario* (04:30) | GA4 y Search Console | Baja los números | `content/analytics/latest.json` |
| **Agenda** | Robot *Agenda* (lun, mié, vie) + agente **curador-agenda** (08:00) | Fuentes oficiales (Buenos Aires Data, teatros, centros culturales) | Importa, verifica y saca lo vencido | `content/events.json`, `curated-events.json` |
| **SEO y GEO** | Agente **analista-seo-geo** (lun y jue) | Analytics, Search Console, búsquedas reales en Google y en las IA | Prioriza qué crear o mejorar | `content/seo/prioridades.md` |
| **Producto y contenido** | Rutina **mejora diaria** (09:00) | Prioridades del analista, lote de revisión, agenda, fotos | Suma lugares, revisa 10 ítems, una mejora de UX, guías del blog | Commit a `main` = sitio publicado |
| **Calidad y seguridad** | Robot *Guardián* (06:00) + agente **guardian-sitio** (06:30) | Las 634 páginas en producción | Busca links rotos, fuentes caídas, títulos largos y cabeceras; arregla con test | `content/guardian/`, arreglos |
| **Redes** | Agente **social-media-manager** (06:00) y su equipo: **redes-datos**, **redes-produccion**, **redes-diseno**, **redes-edicion**, **redes-empaquetado** | Brief del sitio, métricas por red, aprendizajes | Reunión diaria por el pizarrón: deciden, producen y revisan 8 piezas (`/social-8x4`) | Cola en `content/social/cola/` |
| **Publicación de redes** | Robot *Redes* (8 turnos: 08:00 a 22:00) | La cola | Arma el video, controla la calidad y publica en IG, FB, YouTube y la bandeja de TikTok | Publicaciones |
| **Distribución** | Subida a producción | Cada publicación del sitio | Avisa a Bing y Yandex (IndexNow) solo lo que cambió | Indexación más rápida |
| **Crecimiento** (nuevo) | Motor **daily-product-growth-engine** (dentro de la mejora diaria) | La foto del día | Propone 3 mejoras con ticket listo | `context/product-roadmap-log.md` |

**Cómo se pasan la posta:** por archivos, no por conversación. Cada uno deja su salida en un archivo que el siguiente
lee (`latest.json` → `prioridades.md` → mejora diaria; `brief-web.md` + `informe.md` → pizarrón → cola → robot). Es lo
que permite que todo corra de noche sin nadie mirando.

### 2. Mapa de automatización

**100 % automático (nadie toca nada):**
- Datos de GA4 y Search Console, todos los días.
- Agenda: importación, verificación, vencimiento.
- Sumar lugares y revisarlos, guías nuevas del blog (se publican solas si pasan el control de calidad), mejoras de UX.
- Control del sitio en producción y arreglos.
- Redes en Instagram, Facebook y YouTube: idea, guion, placas, video, control de calidad y publicación, 4 por día.
- Seguridad: cada publicación pasa el control de secretos, dependencias y cabeceras.

**Semiautomático (falta un toque humano):**
- **TikTok**: el robot deja el video en la bandeja; el dueño toca "Publicar". Es la red con más alcance (344 vistas
  promedio contra 66 en Instagram) y la única que depende de una persona.
- **Aprobación de propuestas** del motor de crecimiento: decisión del dueño, por diseño.
- **Facebook**: los números de alcance dependen de un permiso de Meta que todavía falta.

**Fricción o trabajo manual:**
- **Conseguir links de otros sitios** (prensa, blogs, guías de turismo): pide escribir a terceros, y eso requiere el OK
  del dueño en cada caso.
- **Fotos**: 108 de 213 lugares y 90 de 261 actividades no tienen foto real. Muestran la placa de marca, que es digna pero
  no es una foto.
- **Pixabay** no está disponible en las rutinas de la nube (la clave está solo en GitHub).

### 3. Cuellos de botella para llegar a Time Out, The Infatuation o Atlas Obscura

1. **Tráfico de Google casi nulo (el más grande).** Diciembre: 84 visitas, 1 de Google. El dominio tiene 3 días en Search
   Console y **cero links de otros sitios**. Google tarda semanas en confiar en un sitio nuevo; los grandes tienen años de
   autoridad. Con el ritmo actual (28 por día) la meta de diciembre (100.000; 10.000 desde el 09/12/2026) no se alcanza: el objetivo realista de
   diciembre es construir la base (indexación, primeros links, páginas que ya aparecen en la posición 5 a 10).
2. **Las IA nos leen pero todavía no nos citan.** GPTBot pasó 664 veces en una semana, pero en las búsquedas de prueba
   la respuesta cita a Time Out, Quehacemos y Baires Secreta. Las IA citan a quien ya es citado por otros: el mismo
   problema de autoridad.
3. **Retención sin anclas.** Se pueden guardar los 47 planes, pero **no las actividades de la agenda ni los lugares**,
   que es donde entra la gente. No hay motivo para volver mañana más allá de la memoria del visitante.
4. **Redes con alcance chico.** Instagram tiene 3 seguidores. TikTok funciona mejor pero depende del dueño. Las redes
   todavía no traen visitas (13 en diciembre, todas de Facebook).
5. **Identidad visual incompleta.** Casi la mitad de los lugares sin foto propia. The Infatuation y Time Out viven de la
   foto.
6. **Profundidad editorial.** 22 guías y 213 lugares, contra miles de reseñas en los grandes. La ventaja que tenemos
   (agenda verificada diaria y herramientas para decidir) todavía no se ve en buscadores.

---

## Bloque 2 · Plan maestro best-in-class

### Pilar 1 · Ingeniería de procesos
- **Una foto del día para todos** (`scripts/growth-snapshot.mjs`, hecho hoy): una página corta con meta, canales,
  Google, agenda, clima, redes, fotos y guardián. Las rutinas leen eso en vez de 15 archivos: menos contexto, menos
  errores, misma información.
- **Un solo filtro de salida, siempre igual:** contenido → `humanizer-editor` (voz porteña) → `geo-aeo-architect` (si se
  indexa) → `npm run check` (calidad, ortografía, idioma, JSON-LD, tamaño y seguridad) → revisión en celular y modo
  oscuro. En redes: `viral-retention-critic` → render → `calidad.mjs`. Nada sale sin pasar los dos.
- **Contratos de archivos:** cada agente escribe en su carpeta y nadie pisa la de otro (ya está en `docs/AGENTES.md`).
  Agregar un test por cada archivo de entrega (formato y fecha) para que un error se vea en CI y no en producción.
- **Bitácora única de aprendizajes** (`content/learnings-log.md`): lo que un agente aprende lo leen todos al empezar.
- **Medir el proceso:** el guardián suma por semana cuántas publicaciones salieron a tiempo, cuántas frenó el control y
  por qué. Lo que frena dos veces se convierte en regla o en test.

### Pilar 2 · Motor de tráfico (SEO + GEO/AEO)
- **Ganar la búsqueda con fecha:** "qué hacer hoy / este finde / el feriado / en Navidad en Buenos Aires" es donde la
  agenda verificada nos da ventaja real. Una página por fecha especial generada sola desde la agenda, con FAQ y lista de
  eventos con datos estructurados.
- **Exprimir lo que ya aparece:** las fichas de agenda ya salen en Google en las posiciones 5 a 11. Hay que mejorar su
  título, el primer párrafo y el enlace a la landing de su categoría.
- **Ser la fuente que las IA citan:** respuestas directas de 40 a 60 palabras arriba de cada página, tablas comparativas,
  fecha de verificación visible, `llms.txt` actualizado, datos abiertos en `/api` y fuentes enlazadas (ya existen; el
  analista mide cada lunes en qué preguntas aparecemos).
- **Autoridad (links):** fichas en directorios gratuitos y de datos abiertos, Wikidata donde corresponda, y una vez por
  semana una lista de 5 medios o blogs con una propuesta concreta de dato o recurso para que el dueño apruebe el contacto.
  Es lo que más mueve Google y las IA a la vez, y lo único que no se puede hacer sin él.
- **Inglés para turistas:** las búsquedas de diciembre en inglés tienen menos competencia local.

### Pilar 3 · Retención y hábito (sin registro)
- **Guardar todo**: actividades de la agenda y lugares, no solo planes. Guardadas se convierte en "Mi finde": ordenado
  por fecha, con lo que termina pronto arriba.
- **"Mandar mi lista al grupo"**: un link con los guardados que cualquiera abre sin cuenta. Es retención y viralidad a la
  vez.
- **Volver sin pedir datos:** agendar en el calendario (ya existe por actividad) y suscribirse al calendario del finde
  (ya existe). El calendario del celular es la notificación que no necesitamos construir.
- **Razón diaria para entrar:** portada que cambia sola cada día por clima, día de la semana y agenda ("hoy 32 °C:
  planes con aire acondicionado y piletas"), con el número de cosas gratis de hoy.
- **Recorridos y "Armá tu salida"** como producto estrella: las métricas muestran el mejor enganche ahí.

### Pilar 4 · Flywheel web ↔ redes
- **Web → redes (ya funciona):** `web-to-social-sync` arma cada mañana el brief con lo gratis y lo que termina; cada
  pieza lleva al link exacto con UTM. Falta: una serie fija semanal ("El finde en 30 segundos", jueves 17:30) que lleve
  a `/agenda/este-finde`, y una imagen de vista previa propia para esa página, así cada vez que alguien la manda por
  WhatsApp ya se ven los planes.
- **Redes → web:** `redes-datos` marca qué temas rinden por red; si un tema gana dos veces, el analista lo evalúa como
  página indexable (guía o landing) y entra en sus prioridades. Los comentarios con preguntas ("¿dónde queda?",
  "¿es gratis?") alimentan las FAQ de la página correspondiente.
- **Medición del ida y vuelta:** cada link de redes tiene UTM por red y pieza; `postmortem.md` y GA4 muestran qué pieza
  trajo visitas que se quedaron. Eso decide qué se repite.

### Qué hace falta del dueño
1. Aprobar o descartar las 3 propuestas diarias (con "Aprobado el #1").
2. Tocar "Publicar" en TikTok, o aprobar la auditoría de TikTok para publicación directa cuando se pueda.
3. OK para escribirle a medios y blogs cuando el analista proponga la lista semanal.
4. Opcional: la clave de Pixabay en el entorno de la nube y una clave de Pexels (ambas gratis).
