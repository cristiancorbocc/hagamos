# Informe de datos de redes, 2026-12-16 (miércoles)

Fuentes: `instagram.json`, `tiktok.json`, `youtube.json`, `facebook.json` (cortados el 16/12 entre 00:58 y 06:50 UTC), `analytics/latest.json` (07:46 UTC del 16/12, llega hasta el 15/12) y `postmortem.md` (del 15/12, 14 publicaciones). Sin credenciales no se volvió a bajar nada: es lo que hay en el repo. `threads.json` no se cruzó hoy.
Cuentas chicas: todo es **exploración**. Menos de 3 publicaciones en un grupo es pista, no conclusión.
Varas de la red (últimas 20 publicaciones): IG alcance 119, TikTok 137 vistas, YouTube 40 vistas.

## 1. Ganadores y perdedores de hace 48 h (turnos del 14/12, hora ART)

| Turno | Pieza | IG alcance (guard.) | TikTok vistas (likes) | YouTube vistas | Veredicto |
|---|---|---|---|---|---|
| 08:00 | Guía Michelin, 58 restaurantes | 138 (2) | 442 (9) | 38 | Ganó en TikTok (3,2x la vara); IG +16 %; YouTube empata |
| 12:30 | "¿Hoy llueve?" planes bajo techo | 29 | 119 (3) | 74 | Perdió en IG (-76 %); ganó en YouTube (+85 %) |
| 15:30 | Feria de San Telmo, un día por semana | 148 (4) | 310 (9) | 151 | Ganó en las tres: mejor IG de la semana (10 interacciones, 4 guardados) y máximo de YouTube |
| 18:30 | Escapada en tren a Baradero | 106 (0) | 258 (6) | 21 | IG y TikTok empatan o suben; YouTube perdió (-48 %) |
| 20:30 | El Cabildo incompleto | 94 (0) | 150 (2) | 38 | IG -21 %, TikTok +10 %, YouTube empata |

Nota de hora: IG, TikTok y YouTube guardan UTC; ART es UTC menos 3 horas. Las piezas se emparejaron por tema y orden.

## 2. Por formato, horario, tema y voz
- Formato: casi todo es placas (13 de 14 en el postmortem: 122 vistas, -1 % contra el promedio) y 1 paseo (132, +8 %). **Sin datos para comparar formatos** (versus y adivina no tienen 3 publicaciones con 48 h).
- Horario (postmortem, TikTok): 08:00 152 vistas (n=2, pista); 15:30 151 (n=1); 22:00 137 (n=3, empata); 20:30 117 (n=3, empata). Con los datos del 14/12, 08:00 y 15:30 vuelven a ser lo más alto (442 y 310); 12:30 vuelve a ser lo más flojo en IG (29).
- Tema: ferias y guías de comida (Michelin, San Telmo) arriba en las tres redes; planes bajo techo (clima) y patrimonio (Cabildo) flojos en IG. n=1 por tema: **pista**.
- Voz (cierre y perfil): sin datos suficientes para concluir; revisar `voz_registro.json` cuando haya 3 o más por perfil.

## 3. Tres decisiones para hoy
1. **Repetir el tema "feria o mercado con dato de uso" a las 15:30**: San Telmo dio IG 148, TikTok 310, YouTube 151 (las tres sobre la vara). Es exploración (n=1).
2. **Mantener 08:00 con guía o ranking** (Michelin: TikTok 442, 3,2x la vara; y 08:00 viene alto en el postmortem). No tocar hasta tener 3 casos.
3. **Revisar el tema clima a las 12:30**: "¿Hoy llueve?" dio 29 de alcance en IG (-76 %) y 12:30 ya era el más flojo en IG el 13/12. Probar otro gancho en ese turno antes de declararlo perdido (n=2).

## 4. Visitas al sitio
- Mes: 374 sesiones en 15 días (7,5 % de la meta de 5.000). Ritmo de los últimos 7 días: 22 por día; hacen falta 290 por día. Proyección 726: **fuera de ritmo** (`onTrack: false`). Ayer (15/12): 41 sesiones.
- Canal Organic Social: 27 sesiones en el mes (7 %). Por red: Facebook 5, WhatsApp 4, Instagram 1, Threads 1.
- Personas (Argentina): WhatsApp 4 sesiones, 4 comprometidas, 163 s promedio; Facebook 1 sesión, 1611 s; Instagram 1 sesión de 5 s (casi seguro el lector de links de Meta, no una persona); Threads 1, sin interacción. **Casi nada de las redes se queda: la vara "visitas que se quedan" por publicación da 0 a 1 por pieza.**
- Cruce por pieza con el `link` y la fecha: no hay una sola visita atribuible al 14/12 por `utm_content`. Para el cruce fino, `scripts/social/por-pieza.mjs` (no se corrió hoy).
- Quien trae más gente es el buscador: Organic Search 200 sesiones (engagement 82 %) y Direct 138.

## 5. El sitio como destino
- Mejor retención de llegada: `/agenda/feriado-8-de-diciembre` (78 sesiones, engagement 92 %, rebote 8 %), `/blog/piletas-en-buenos-aires-para-pasar-el-dia` (13, 100 %), `/agenda/gratis` (11, 100 %); `/agenda/fin-de-ano` (12, 83 %); la home (112, 86 %). Mandar los próximos posts a agenda temática (fin de año) y a las guías, no solo a la home.
- Búsquedas sin resultado: 2 eventos de `/buscar` y 1 de `/mapa`, sin texto en el export. No hay idea de contenido concreta; **sin datos**.

## 6. Marcador de la semana
Hoy no es lunes: queda para el 21/12.

## Hallazgos del día (van al pizarrón)
1. San Telmo (14/12 15:30): IG 148, TikTok 310, YouTube 151, sobre la vara en las tres redes.
2. Michelin 08:00: TikTok 442 (vara 137), IG 138 (vara 119).
3. Sitio: 374 sesiones, 7,5 % de la meta; Organic Social 27 y casi nada se queda. Proyección 726 contra 5.000.
