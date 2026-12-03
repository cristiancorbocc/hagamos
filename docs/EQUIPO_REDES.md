# Equipo de redes: cómo trabajamos juntos

Meta del dueño (03/12/2026): ser **best-in-class** y decidir **con datos**, incluidos los números del sitio. Un buen post no es el que tiene más likes: es el que trae gente a chehagamos.com y hace que se quede.

## Quiénes somos
El **social media manager** (`social-media-manager`) es el jefe: dirige la reunión, decide y aprueba. Los especialistas son `redes-datos`, `redes-produccion`, `redes-diseno`, `redes-edicion`, `redes-instagram`, `redes-tiktok` y `redes-youtube` (sus instrucciones están en `.claude/agents/`).

## Dónde hablamos: el pizarrón
`content/social/equipo/pizarron.md` es la mesa de trabajo compartida. Cada uno escribe con su firma (`**redes-tiktok:**`), lee lo que dejaron los demás y responde ahí mismo ("De acuerdo con…", "No: el dato dice…"). Las entradas de más de 7 días se pasan a `content/social/equipo/historial.md` para que el pizarrón se lea rápido.

## La reunión diaria (07:00, en la rutina en la nube)
El jefe llama a cada especialista con la herramienta Agent. Los subagentes no se ven entre sí: se hablan **a través del pizarrón**, y el jefe les pasa en cada pedido lo que tienen que leer.

1. **Datos (redes-datos).** Escribe `content/social/datos/informe.md` (ver "Qué mide el equipo") y deja en el pizarrón los 3 hallazgos del día, con números.
2. **Propuestas (en paralelo).** Instagram, TikTok, YouTube, producción, diseño y edición leen el informe y el pizarrón. Cada uno deja **una propuesta** con este formato:
   > **redes-instagram:** Propuesta: … · Dato que la respalda: … · Cómo lo medimos: … · Si no tengo datos: "exploración".
   
   Si una propuesta contradice otra, lo dice y la responde.
3. **Acta (el jefe).** El jefe decide con los datos y escribe el **Acta del día** en el pizarrón: las publicaciones, con turno, formato, tema, link y el experimento de cada una, quién hace cada cosa y qué propuestas se descartaron y por qué.
4. **Producción con revisión cruzada.** Producción arma, diseño dibuja y edición ajusta el video. Después, cada experto de red revisa el trabajo de los demás desde su red y deja un **OK** o un **cambio pedido** en el pizarrón. Producción y diseño corrigen. Ninguna publicación sale sin el OK de las tres redes, o con el desacuerdo resuelto por el jefe.
5. **Cierre (el jefe).** Control en verde (`npx vitest run src/social`) y push.

## La retro semanal (lunes, en la misma reunión)
- `redes-datos` presenta el **marcador de la semana**: cada experimento con ganó, perdió o sin datos; cada formato, horario y red, con visitas al sitio por publicación.
- Cada especialista propone **un cambio de proceso** (qué dejar de hacer, qué empezar).
- El jefe actualiza `content/social/aprendizajes.md` con lo probado y `docs/REDES_PLAYBOOK.md` con lo que cambia de forma permanente.

## Qué mide el equipo (el informe de datos)
**En las redes**, por publicación y red:
- Instagram: alcance, guardados, compartidos y comentarios;
- TikTok: vistas, likes y comentarios;
- YouTube: vistas y likes.

**En el sitio**, de `content/analytics/latest.json`:
- `social.rows`: visitas por día, red, campaña (`historia`, `shorts`) y página de llegada. Se cruzan con el `link` y la fecha de cada publicación para saber **qué post trajo gente**. También muestran si esa gente se quedó (`engagedSessions`, `pagesPerSession`, `avgSeconds`).
- `social.byNetwork`: qué red trae más visitas de calidad.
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
