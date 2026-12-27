# Informe de datos de redes, 2026-12-27 (domingo)

## Frescura por red

| Red | Estado | Último corte | Nota |
|---|---|---|---|
| Instagram | en pausa | 2026-12-24 12:19 | cuenta nueva @chehagamos.ba a mano (0 piezas medidas); la anterior quedó fija |
| TikTok | al día | 2026-12-27 01:00 | hace 8 h |
| YouTube | al día | 2026-12-27 07:27 | hace 2 h |
| Facebook | al día | 2026-12-27 07:27 | hace 2 h |
| Threads | al día | 2026-12-27 07:27 | hace 2 h; solo comentarios, no baja vistas |

Fuentes: `postmortem.md` (27/12, 10 piezas TikTok con 48 h o más), `LEARNINGS.md` (158 piezas), `pesos-por-red.json` (27/12), `analytics/latest.json`. Todo es exploración: menos de 3 por grupo es pista.

## 1. Ganadores y perdedores
- TikTok (promedio 215 vistas, 3,4 interacciones, n=10): arriba el horario 08:00 (443 vistas, 12 inter., n=1) y el pilar Barrios (443) y Paseos (387). Pierde Historia y datos (162 vistas, 1,5 inter., n=4, -24 %).
- YouTube (promedio 60 vistas, n=13): las piezas del 25/12 quedan -6 % a -85 %; peor "3 planes gratis que se terminan" (9 vistas).
- Instagram: en pausa. Mejor dato viejo: "3 paseos gratis, uno por día" 514 vistas, 26 inter. (+135 %).
- Facebook y Threads: sin señal (0 o casi 0 interacciones).

## 2. Por formato, horario, tema
- Formato: todo es placas (n=10, 215 vistas); no hay comparación posible.
- Horario TikTok: 08:00 443, 22:00 314 (n=2), 23:00 240, 18:30 203 (n=2), 20:30 166 (n=2), 15:30 78, 12:30 22. Todo pista.
- Estilo: noche 289 vistas (+35 %, n=3, gana), papel 232, naranja 118 (-45 %, n=3, pierde).
- Moldes TikTok (índice 1 = promedio de la red): ciudad-numeros 1,25 (n=14), barrio-que-no 1,23 (n=4), a-o-b 1,11 (n=11), sin-sufrir 1,06 (n=12); abajo gratis-y-bueno 0,80 (n=8), se-termina 0,71 (n=5), marca 0,60 (n=5).
- Moldes YouTube: barrio-que-no 2,07 (n=4), ciudad-numeros 1,40 (n=14), sin-sufrir 1,39 (n=12), a-o-b 1,27 (n=11); abajo gratis-y-bueno 0,56, se-termina 0,50, marca 0,41 (n=8).
- Temas: TikTok Historia y datos 1,27 (n=20), Paseos 1,24 (n=15), Comer y beber 1,20 (n=4); abajo Agenda 0,83, San Telmo 0,73 (n=6), Marca 0,65. YouTube Paseos 1,50 (n=15), Barrios 1,60 (n=3), Gratis 1,19 (n=12); abajo Agenda 0,47 (n=5), Marca 0,41, Palermo 0,62 (n=6), Escapadas 0,72 (n=7).
- Voz (LEARNINGS, todas las redes): cierre "mandaselo" 2,5 (n=8) arriba, "te-tiramos" 0,5 (n=6) abajo; perfil entusiasta 2,3 (n=3) contra charla 0,7 (n=6). Pocos datos.
- Ojo: en Instagram "gratis-y-bueno" rinde 3,58 (n=6) pero en TikTok 0,80 y en YouTube 0,56. El molde depende de la red.

## 3. Tres decisiones para hoy
1. Repetir ciudad-numeros y barrio-que-no en TikTok y YouTube, con gancho de número o lista (índice 32,2, n=26) y 25 a 40 s (17,5, n=44).
2. Dejar marca, se-termina y Agenda como tema en TikTok y YouTube (índices 0,41 a 0,71); reservar gratis-y-bueno para Instagram cuando vuelva.
3. Probar el 08:00 y el 22:00 a 23:00 en TikTok con 2 piezas más cada uno para llegar a n=3 (hoy 1 y 2).

## 4. Visitas al sitio
- Diciembre: 1.109 sesiones en 26 días (55,5 % de 2.000); proyección 1.549; necesita 179/día, ritmo de 7 días 88. No llega al ritmo (onTrack falso).
- Salto el 25 y 26/12 (177 y 211 sesiones), sin atribución a una red: Organic Social solo 57 en el mes, contra 537 de búsqueda y 219 de asistentes de IA.
- Personas desde redes (Argentina, 28 días): Instagram 38 sesiones (30 comprometidas, 250 s promedio, casi todo por la bio), WhatsApp 5, Facebook 2, Threads 1. Ninguna atribuible a una pieza: por pieza solo 1 persona (Threads, 06/12).
- Vara principal "visitas que se quedan": no medible por pieza todavía; las 38 de Instagram se quedan 4 min.

## 5. El sitio como destino
Sin cambios que reportar con datos nuevos; el único destino con atribución es /lugares/tipo/coctelerias (1 persona). Recomendación: sumar utm_content en los links de TikTok y YouTube para poder cruzar por pieza.

## 6. Marcador del lunes
Hoy es domingo; el marcador se arma mañana.

## Límites
Todas las piezas medidas son placas; TikTok llega sin título, la atribución es aproximada. Instagram en pausa: no hay nada de la cuenta nueva.
