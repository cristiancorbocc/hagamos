# Informe de datos de redes, 2026-12-26 (sábado, rehecho al mediodía con las 4 redes activas)

Reemplaza al de las 06:00, que dio todo por viejo por mirar solo el corte de Instagram.

## Frescura por red

| Red | Estado | Último corte | Nota |
|---|---|---|---|
| Instagram | en pausa | 2026-12-24 12:19 | cuenta nueva @chehagamos.ba a mano (0 piezas medidas); la anterior quedó fija |
| TikTok | al día | 2026-12-26 11:00 | hace 4 h |
| YouTube | al día | 2026-12-26 13:44 | hace 1 h |
| Facebook | al día | 2026-12-26 13:44 | hace 1 h |
| Threads | al día | 2026-12-26 13:44 | hace 1 h; solo comentarios, la red no baja vistas |

Fuentes: `datos/{tiktok,youtube,facebook,threads}.json` + `historial.json`, `postmortem.md` (26/12), `moldes-pesos.json` y `pesos-por-red.json` (26/12), `analytics/latest.json` (26/12 14:22 UTC). Piezas del 17/12 al 24/12 con 48 h o más, unidas por horario (±3 h; TikTok llega sin título, así que la atribución es aproximada). Todo es **exploración**: menos de 3 por grupo es pista.

## 1. Ganadores y perdedores por red
- **TikTok** (promedio 231 vistas, n=51; 36 seguidores, +5 en el día): arriba "¿Bombonera o Monumental?" 461, "¿Güerrín o El Cuartito?" 456, "La 9 de Julio: 140 metros" 455, "La Rivadavia: 35 km" 454, "¿Esto es un pasillo?" 442. Abajo El Cabildo (24/12) 3, "San Isidro sin auto" 4, "48 barrios" 4 (posible falla de distribución).
- **YouTube** (promedio 116 vistas, n=55; 26 suscriptores, +5 en el día): arriba "El Obelisco tiene mirador" 903, "¿Bombonera o Monumental?" 872, "Más de 19 mil jacarandás" 781, "¿Esto es un pasillo?" 385, "¿Esto es Moscú?" 375. Abajo varias con 1 a 7 vistas (tres son "gratis" o escapada del 08:00).
- **Facebook**: 0 interacciones en las 51 piezas (2 seguidores) y la API no da vistas: sin señal para decidir.
- **Threads**: 1 seguidor, 0 comentarios en lo bajado: sin señal.
- **Instagram**: en pausa; @chehagamos.ba se carga a mano (11 seguidores el 25/12, 0 piezas medidas).

## 2. Molde y horario (índice contra el promedio de cada red; n entre paréntesis)
| Molde | TikTok | YouTube |
|---|---|---|
| ciudad-numeros | 1,12 (12) | 1,36 (12) |
| sin-sufrir | 1,10 (8) | 1,28 (10) |
| a-o-b | 1,06 (11) | 1,12 (10) |
| barrio-que-no | 1,05 (3) | 3,03 (3) |
| mito-o-verdad | 0,97 (3) | 0,39 (4) |
| escapada-sin-auto | 0,90 (4) | 0,30 (5) |
| gratis-y-bueno | 0,75 (3) | 0,22 (5) |
| se-termina | 0,74 (2) | 0,18 (3) |
| marca | 0,36 (2) | 0,36 (2) |

Horario: TikTok parejo (22:00 1,19; 15:30 1,14; 18:30 0,85; 20:30 0,78). YouTube rinde a la tarde (20:30 1,56, 15:30 1,53, 18:30 1,48) y mal a la noche tarde y a la mañana (22:00 0,39; 08:00 0,66). No hay comparación de formato (todo placas).

## 3. Repetir, escalar, dejar
- **Escalar:** ciudad-numeros, barrio-que-no ("¿Esto es…?") y a-o-b: rinden en las dos redes con vistas.
- **Repetir:** sin-sufrir (1,10 y 1,28).
- **Dejar o achicar:** marca (0,36 en ambas). "Gratis" y "se termina" rinden poco en TikTok y YouTube; el 1,59 de gratis-y-bueno en el peso general viene de la cuenta de Instagram inhabilitada (3,58 solo ahí). Se sigue usando ese punto de partida hasta tener 12 piezas de la cuenta nueva (criterio del dueño, 25/12): no se cambia.

## 4. Cola de mañana (27/12)
El plan ya lleva ciudad-numeros 08:00, barrio-que-no 18:30 y sin-sufrir 20:30: coincide y no se cambian temas ni turnos. Único arreglo: el título de YouTube de las 15:30 repetía el del 26/12 y no se habría subido. `validate.mjs 2026-12-27`: 6 de 6.

## 5. Visitas al sitio (GA4)
- Diciembre: **898 sesiones de 2.000 (44,9 %)**, 25 días; faltan 184 por día contra 63 de ritmo (proyección 1.276): fuera de ritmo. El 25/12 hubo 177.
- Redes (acumulado del mes): Instagram 42, WhatsApp 5, Facebook 5, Threads 1; TikTok y YouTube no figuran. Las vistas de esas dos redes no están trayendo visitas medibles.
- Retienen mejor: `/agenda/este-finde` (43 sesiones, 95 %), `/agenda/feriado-8-de-diciembre` (78, 92 %), piletas (29, 90 %).

## Faltantes
- Sin retención por pieza en TikTok y YouTube; Facebook sin vistas; Instagram nuevo sin piezas cargadas.
