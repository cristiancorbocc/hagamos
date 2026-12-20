---
name: daily-product-growth-engine
description: Use once a day (the /mejora-diaria command or the cloud "mejora diaria" routine) to audit Che, hagamos — site, agenda, weather, metrics and social — and update the 12-aspect Scorecard (context/scorecard.md) and propose 3 high-impact improvements (the lowest aspect + two by weekly rotation) as ready-to-build tickets in context/product-roadmap-log.md. Also use when the owner says "Aprobado el #N" to build an approved ticket.
---

# Motor diario de producto y crecimiento

La empresa mejora sola todos los días: cada día salen **3 propuestas con datos**, una por frente, listas para
construir. El dueño elige; Claude construye, prueba y publica. Lo que no se aprueba queda en el historial y no se
vuelve a proponer igual.

## 1. Auditar la oportunidad del día (poco contexto)
```
node scripts/growth-snapshot.mjs      → context/growth-snapshot.md
```
Leé **solo** esa foto (meta, canales, Google, agenda, clima, redes, fotos, guardián, propuestas anteriores) y, si hace
falta un dato puntual, el archivo de origen. Sumá dos miradas rápidas:
- La fecha: feriados, finde largo, fiestas, temporada (calor, vacaciones, turistas).
- `content/seo/prioridades.md` (lo que ya está pedido no se propone de nuevo; se puede **potenciar**).

## 1 bis. Actualizar el Scorecard (dueño, 11/12/2026)
Abrí `context/scorecard.md` (12 aspectos de 1 a 10). Con los datos de la foto del día y de los reportes que ya
leíste, cambiá solo las notas que tengan un **dato nuevo** (nunca subir sin dato), actualizá la columna "Dato de hoy",
el promedio y, si alguna nota cambió, una línea en el historial. Sin red ni dato: la nota queda como está.

**Monetización (dueño, 20/12/2026):** hasta que la foto del día marque el umbral de 100 visitas por día (promedio de
28 días) cumplido, ninguna mejora propone cobrar algo nuevo: la idea se anota en `docs/MONETIZAR_DESDE_100.md`. Con el
umbral cumplido, se le avisa al dueño con esa lista.

## 2. Proponer 3 mejoras de alto impacto, guiadas por el Scorecard
Las 3 propuestas del día salen del Scorecard (dueño, 11/12/2026: "propuestas de mejoras en todos los aspectos"):
1. Una para **el aspecto con la nota más baja**.
2. Dos para **los aspectos que tocan hoy** según la tabla "Rotación" de `context/scorecard.md` (si uno coincide con el
   más bajo, va el siguiente más bajo). Así los 12 aspectos reciben propuesta al menos una vez cada 6 días.
Cada propuesta dice qué aspecto mueve (A1 a A12) y de qué nota a qué nota apunta. Siguen valiendo los tres frentes
(UX y retención, SEO/GEO, marketing y viralidad) como etiqueta. Lo que un agente puede hacer solo según sus reglas
(curadores, guardianes, analista SEO) se le despacha en vez de proponerse; la propuesta es para lo que necesita
aprobación del dueño.

Cada propuesta, con este formato exacto:
```
### #<n> · <título corto>
- **Frente:** UX y retención | SEO/GEO | Marketing y viralidad
- **Aspecto del Scorecard:** A<n> <nombre> · nota <hoy> → <objetivo>
- **Qué es:** 2 o 3 frases, lo que ve el visitante.
- **Por qué mueve la aguja:** el dato de la foto del día que la justifica (con número).
- **Qué archivos toca:** rutas reales del repo.
- **Impacto esperado:** qué métrica sube y cuánto, con honestidad ("pista", no promesa).
- **Esfuerzo:** chico (una sesión) | mediano | grande. **Riesgo:** qué podría salir mal.
- **Plan técnico:** 3 a 6 pasos, incluidos los tests y la revisión.
- **Estado:** Propuesta
```

### Reglas para elegir
- **Datos antes que ideas**: cada propuesta cita un número de la foto del día. Si no hay dato, se dice "exploración".
- **Una sesión de trabajo**: si es grande, proponé la primera parte que ya da valor.
- **Respetar los principios**: sitio web (nunca "app"), sin precios en tarjetas ni redes, sin login, sin backend, sin
  analytics de terceros nuevos, sin dependencias nuevas sin necesidad, sin gastar plata, sin crear cuentas, sin
  mandar mensajes. Fotos según `zero-attribution-image-pipeline`. Seguridad según `appsec-hardening-guardian`.
- **No repetir**: lo que figura en "Propuestas anteriores" no vuelve igual. Si se descartó, solo vuelve con un dato
  nuevo que lo justifique.
- Ante la duda, menos y mejor.

## 3. Dejar el ticket listo
Agregá arriba de todo en `context/product-roadmap-log.md` una sección `## <AAAA-MM-DD>` con las 3 propuestas (numeradas
siguiendo la última del archivo: los números nunca se repiten). No construyas nada sin aprobación.

## 4. Cuando el dueño dice "Aprobado el #N"
1. Cambiá el estado a **Aprobado (fecha)** en el historial.
2. Construí según el plan técnico, con las skills del área (`hagamos-ux-ui`, `hagamos-seo-geo`, `geo-aeo-architect`,
   `whatsapp-share-optimizer`, `hagamos-redes-calidad`…).
3. `npm run check` en verde (incluye seguridad), revisión en celular 390×844 y modo oscuro, y SEO/GEO de lo que se indexa.
4. Commit y push a `main` (se publica solo), CI en verde y verificación en producción.
5. Todo experimento nuevo entra a `content/experimentos.json` con métrica, línea base, umbral y fecha de lectura; al cerrarlo, decisión escrita (`node scripts/experimentos.mjs --reporte` propone el estado).
6. Estado: **Hecho (fecha, commit)**, con el número que se va a medir y cuándo. A los 7 días, una línea con el
   resultado real (sube, igual o baja) y la lección en `content/learnings-log.md`.

La rutina de la nube también construye lo que el dueño dejó marcado como **Aprobado** en el historial y todavía no
está hecho, con el mismo proceso. Si hay varias, primero la que el orquestador marcó en `content/orquestador/mejoras.md`
(el dueño le dejó esa prioridad el 09/12/2026); si no marcó ninguna, la de más impacto.
