# Equipo de redes: cómo trabajamos juntos

Meta del dueño (03/12/2026): ser **best-in-class** y decidir **con datos**, incluidos los números del sitio. Un buen post no es el que tiene más likes: es el que trae gente a chehagamos.com y hace que se quede.

## Quiénes somos
El **social media manager** (`social-media-manager`) es el jefe: dirige la reunión, decide y aprueba. Los especialistas son `redes-datos`, `redes-produccion`, `redes-diseno`, `redes-edicion` y `redes-empaquetado` (las cuatro redes; desde el 04/12/2026 reemplaza a los cuatro especialistas por red y trae el feedback diario por red) (sus instrucciones están en `.claude/agents/`).

## Dónde hablamos: el pizarrón
`content/social/equipo/pizarron.md` es la mesa de trabajo compartida. Cada uno escribe con su firma (`**redes-empaquetado:**`), lee lo que dejaron los demás y responde ahí mismo ("De acuerdo con…", "No: el dato dice…"). Las entradas de más de 7 días se pasan a `content/social/equipo/historial.md` para que el pizarrón se lea rápido.

## La reunión diaria (06:00, en la rutina en la nube)
El jefe llama a cada especialista con la herramienta Agent. Los subagentes no se ven entre sí: se hablan **a través del pizarrón**, y el jefe les pasa en cada pedido lo que tienen que leer.

1. **Datos (redes-datos).** Escribe `content/social/datos/informe.md` (ver "Qué mide el equipo") y deja en el pizarrón los 3 hallazgos del día, con números.
2. **Propuestas (en paralelo).** Instagram, TikTok, YouTube, producción, diseño y edición leen el informe y el pizarrón. Cada uno deja **una propuesta** con este formato:
   > **redes-empaquetado:** Propuesta: … · Dato que la respalda: … · Cómo lo medimos: … · Si no tengo datos: "exploración".
   
   Si una propuesta contradice otra, lo dice y la responde.
3. **Acta (el jefe).** El jefe decide con los datos y escribe el **Acta del día** en el pizarrón: las publicaciones, con turno, formato, tema, link y el experimento de cada una, quién hace cada cosa y qué propuestas se descartaron y por qué.
4. **Producción con revisión cruzada.** Producción arma, diseño dibuja y edición ajusta el video. Después, cada experto de red revisa el trabajo de los demás desde su red y deja un **OK** o un **cambio pedido** en el pizarrón. Producción y diseño corrigen. Ninguna publicación sale sin el OK de las cuatro redes y sin pasar la **vara de producto**, o con el desacuerdo resuelto por el jefe.
5. **Cierre (el jefe).** Control en verde (`npx vitest run src/social`) y push.

## La vara de producto (no negociable)
Pedido del dueño (03/12/2026): Che, hagamos es "el Apple del entretenimiento" y la guía número 1 de Buenos Aires. Cada publicación tiene que verse y leerse a esa altura. Diseño y edición revisan con esta lista. El jefe no aprueba nada que falle un punto.

**Imagen**
- **Fotos en alta, nunca estiradas.** El robot usa la foto original de Wikimedia Commons, no la chica del sitio, y mide cuánto se estira (`scripts/social/fotos-hd.mjs`). Si no alcanza para pantalla completa, va enmarcada arriba, entera, sobre fondo oscuro. Si ni así alcanza, se elige otra foto.
- **La foto muestra el plan.** Se ve el lugar o la experiencia real, no un detalle genérico. Una foto mediocre no se salva con texto encima.
- **Mirar cada cuadro a tamaño real** (1080×1920) antes de dar el OK, no solo la hoja de miniaturas: bordes, caras, texto y crédito.

**Mensaje**
- **Una idea por publicación**, dicha en el primer segundo. Si el gancho no se entiende sin sonido, se reescribe.
- **Pocas palabras por cuadro** (título de 7 palabras como mucho) y letra grande dentro de la zona segura.
- **El dato útil siempre:** qué, dónde, cuándo y si es gratis. Verificado en el sitio y vigente.
- **Tono:** cálido, curado, sin relleno ni exageración. Nada de "increíble", "imperdible" ni signos de más.

**Marca**
- Colores, tipografía y logo del estilo elegido; el crédito de cada foto, legible.
- Lo mismo en todas las redes: el que ve el reel y después entra al sitio siente que es la misma marca.

**Control técnico automático** (`scripts/social/calidad.mjs`): ninguna publicación sale sin **sello de calidad**. Cada foto se mide (nada estirado más de ×1,15) y cada video se mide con ffprobe (1080×1920, codificación CRF 18, nada roto). Si falla, el robot no publica y lo deja anotado en el turno: hay que corregir, no saltear el control.

## La retro semanal (lunes, en la misma reunión)
- `redes-datos` presenta el **marcador de la semana**: cada experimento con ganó, perdió o sin datos; cada formato, horario y red, con visitas al sitio por publicación.
- Cada especialista propone **un cambio de proceso** (qué dejar de hacer, qué empezar).
- El jefe actualiza `content/social/aprendizajes.md` con lo probado y `docs/REDES_PLAYBOOK.md` con lo que cambia de forma permanente.

## Qué mide el equipo (el informe de datos)
**En las redes**, por publicación y red:
- Instagram: alcance, guardados, compartidos y comentarios;
- Facebook: reacciones, comentarios, compartidos y visitas al sitio (el link se puede tocar);
- TikTok: vistas, likes y comentarios;
- YouTube: vistas y likes.

**En el sitio**, de `content/analytics/latest.json`:
- `social.rows`: visitas por día, red, campaña (`historia`, `shorts`) y página de llegada. Se cruzan con el `link` y la fecha de cada publicación para saber **qué post trajo gente**. También muestran si esa gente se quedó (`engagedSessions`, `pagesPerSession`, `avgSeconds`).
- `social.byNetwork`: visitas totales por red. **Ojo (08/12/2026):** casi todo es el lector de links de Meta al publicar.
- `social.byNetworkArgentina` y `channelsArgentina`: las personas. Para hablar de cuánto se queda la gente, usar estos.
- `goal`: el ritmo contra la meta del mes. Es la vara de todo.
- `landings` y `pages`: qué páginas funcionan mejor como destino (las que retienen merecen más posts).
- `events`: qué hace la gente en el sitio (compartir, cómo llegar, guardar).
- `noResults`: lo que la gente busca y no encuentra. Es una idea de contenido.

**Reglas de datos**
- **Toda decisión cita un número.** Sin número, la propuesta se marca "exploración".
- Con menos de 3 publicaciones no hay conclusión: se sigue probando.
- **70/30**: 70 % de lo que ya ganó (escalar) y 30 % de experimentos nuevos.
- Un experimento cambia **una sola cosa** por vez, así se sabe qué funcionó.
- Lo que pierde dos veces se deja. Lo que gana dos veces pasa al playbook.
- Nunca se guardan nombres de usuario ni datos personales.
