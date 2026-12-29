# Informe de datos de redes, 2026-12-29 (martes)

## Frescura por red

| Red | Estado | Último corte | Nota |
|---|---|---|---|
| Instagram | al día | 2026-12-28 18:30 | 28 piezas de @chehagamos.ba, solo lectura, los lunes; 4 sin reconocer |
| TikTok | al día | 2026-12-29 01:00 | hace 8 h |
| YouTube | al día | 2026-12-29 08:30 | hace 1 h |
| Facebook | al día | 2026-12-29 08:30 | hace 1 h |
| Threads | al día | 2026-12-29 08:30 | hace 1 h; solo comentarios, no baja vistas |

Fuentes: `postmortem.md` (29/12, 8 piezas TikTok con 48 h o más), tablero diario por red, `analytics/latest.json`. Todo es exploración: menos de 3 por grupo es pista.

## 1. Ganadores y perdedores
- TikTok (promedio 249 vistas en 48 h+, 7,9 inter.; 270 en el tablero diario, 16 piezas): arriba "El Puente Transbordador en números" (418, +55 %), "¿Borges laburó en la Biblioteca Miguel Cané?" (383, 9 inter., +42 %) y "El Monumento de los Españoles en números" (356, 8 inter., +32 %). Abajo "3 planes gratis para la semana" (152, -44 %). Las dos piezas del 27/12 de la noche aún son parciales (11 y 3 vistas).
- Instagram (promedio 219 vistas, 20 piezas): "3 paseos gratis, uno por día" 514 vistas, 26 inter. (+135 %); abajo "¿Mito o verdad?" 96 (-56 %).
- YouTube (promedio 30 vistas, n=13): "El Puente Transbordador en números" 36 (+19 %); "¿Borges...?" 0 vistas.
- Facebook y Threads: 0 interacciones, sin señal.

## 2. Por formato, horario, tema
- Formato: todo es placas (n=8); sin comparación posible.
- Horario TikTok: 22:00 326 vistas (n=2, +31 %), 08:00 235, 12:30 235, 18:30 222, 20:30 216 (n=3, -13 %). Pista.
- Pilar TikTok: Barrios 526 vistas (n=1, +111 %), Historia y datos 289 (n=2), Paseos 229 (n=2), Agenda 180 (n=2, -28 %), Gratis 71 (n=1). Pista.
- Estilo: noche 277 vistas y 11,3 inter. (n=4) contra papel 221 (n=3). Empata.
- Voz (cierre y perfil): no hay piezas con voz medidas todavía; sin datos.

## 3. Tres decisiones para hoy
1. Repetir el molde "en números" (Puente +55 %, Monumento +32 %, Museo de Arte Tigre en IG -40 %): en TikTok funciona, en IG no; sostener en TikTok y reconfirmar con 3 piezas.
2. Probar otra pieza de Barrios tipo "¿De qué barrio es?" a las 22:00 (526 vistas, n=1; exploración).
3. Dejar "3 planes gratis" en TikTok a 08:00-20:30 hasta tener más datos (152 y 71 vistas, peor pilar); no mover al 22:00 sin prueba.

## 4. Visitas al sitio
- Mes: 1.409 sesiones de 2.000 (70,5 %), 1.068 con interacción; proyección 1.775, no llega a la meta. Faltan 3 días y hacen falta 197 por día; ritmo de 7 días: 122. Los días 25 a 28 rondaron 140 a 191, pero casi todo es búsqueda (646) e IA (378).
- Social orgánico: 60 sesiones en el mes. Personas desde Argentina por red: Instagram 41 sesiones (32 con interacción, 253 s promedio, 211 vistas de página), WhatsApp 5, Facebook 2 (843 s), Threads 1 (sin interacción). Lo de Instagram es lo único que se queda.
- Cruce por publicación: sin `utm_content` suficiente para atribuir post por post en el recorte leído; la vara "visitas que se quedan" queda por red, no por pieza. Pendiente correr `por-pieza.mjs`.

## 5. El sitio como destino
No se releyeron `landings` ni `noResults` en este corte; el próximo informe los detalla. Mandar los posts a páginas que ya retienen (Instagram trae 253 s promedio).

## Hallazgos del día
1. Instagram trae las visitas que se quedan: 41 sesiones, 32 con interacción, 253 s (los demás, casi nada).
2. TikTok "en números" rinde (Puente 418 y Monumento 356 vistas, +55 % y +32 %); Agenda y Gratis, abajo (180 y 71).
3. Meta del mes en riesgo: 1.409 de 2.000, proyección 1.775; el empujón viene de búsqueda e IA, no de redes (60 sesiones).
