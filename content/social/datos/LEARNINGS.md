# LEARNINGS — redes de Che, hagamos (2026-12-11)

> Lo genera `node scripts/social/analyze-learnings.mjs` (no editar a mano). Leelo ANTES de escribir cada pieza.
> Índice = guardados ×3 + compartidos ×4 + comentarios ×2 + retención ×10. Publicaciones con 48 h o más.

- Muestra: 8 publicaciones; 0 con dato de retención (las redes todavía no lo dan por API: cuenta 0); 2 con datos reales (retención o alguna interacción). **Muestra chica: tomalo como pista, no como ley.**
- Índice promedio de la cuenta: **0.88** (vara del lunes: un formato en prueba con 6 piezas con datos reales se gradúa si la supera en un 15 %).

## Personas al sitio por pieza (GA4, últimos 28 días, hasta ayer; personas = sesiones desde Argentina)
- El reporte de GA4 todavía no trae el país: se cuentan visitas (con los lectores de links de Meta). Desde el próximo reporte, personas.
- 2026-12-04-2 · 1 visita (Facebook 1; por página y día) · /lugares/teatro-colon
- 2026-12-04-3 + 2026-12-04-6 + 2026-12-04-9 · 1 visita (Facebook 1; por página y día) · /agenda/gratis
- 2026-12-06-5 · 1 visita (Facebook 1; por página y día) · /lugares/tipo/museos
- 2026-12-06-8 · 1 visita (Threads 1; por página y día) · /lugares/tipo/coctelerias
- Sin pieza: 0 visitas. Total desde redes: 4 visitas.

## Reglas para el próximo guion
- Formato: más **mapa-barrio** (índice 4, n=1); menos **segun-con-quien** (índice 0, n=1).
- Tipo de gancho: más **afirmación** (índice 1.2, n=6); menos **aversión a la pérdida** (índice 0, n=1).
- Barrio: más **Parque Patricios** (índice 4, n=1); menos **Palermo** (índice 0, n=1).
- Horario: más **10:30** (índice 4, n=1); menos **20:30** (índice 0, n=1).
- Cierre de la voz: más **innovar** (índice 2, n=2); menos **te-tiramos** (índice 0, n=2).
- Perfil de voz: más **entusiasta** (índice 4, n=1); menos **charla** (índice 0, n=1).
- Voz (quién habla): más **elena** (índice 1.4, n=5); menos **chatterbox** (índice 0, n=1).

## Las 5 de mayor impacto
| Pieza | Formato | Gancho | Índice | Guard. | Comp. | Coment. | Vistas |
|---|---|---|---|---|---|---|---|
| 2026-12-08-5 | mapa-barrio | Cortá la rutina: 4 parques grandes para hoy | 4 | 0 | 1 | 0 | 128 |
| 2026-12-08 | zoom | Mirá por dentro uno de los grandes de la ópera | 3 | 1 | 0 | 0 | 209 |
| 2026-12-08-2 | mito-verdad | Tres leyendas de barrio: ¿mito o verdad? | 0 | 0 | 0 | 0 | 145 |
| 2026-12-08-3 | anti-plan | Si hoy te quedás en casa, perdiste | 0 | 0 | 0 | 0 | 131 |
| 2026-12-08-4 | clima | Si pasa los 30 °C: buscá el río | 0 | 0 | 0 | 0 | 11 |

## Las 3 de menor impacto (no repetir el enfoque)
- 2026-12-08-4 · clima · "Si pasa los 30 °C: buscá el río" · índice 0, 11 vistas
- 2026-12-08-3 · anti-plan · "Si hoy te quedás en casa, perdiste" · índice 0, 131 vistas
- 2026-12-08-6 · ranking · "Podio para tirarse en el pasto" · índice 0, 133 vistas

## Motor de formatos (content/social/formatos_activos.json; decide con 6 piezas con datos reales, antes solo informa)
- duelo · ALWAYS_ON · pruebas 0 · con datos reales 0 · score 3
- mapa-barrio · ALWAYS_ON · pruebas 1 · con datos reales 1 · score 4
- micro-itinerario · ALWAYS_ON · pruebas 0 · con datos reales 0 · score sin dato
- anti-plan · TESTING · pruebas 1 · con datos reales 0 · score 0
- zoom · TESTING · pruebas 1 · con datos reales 1 · score 3
- clima · TESTING · pruebas 1 · con datos reales 0 · score 0
- ranking · TESTING · pruebas 1 · con datos reales 0 · score 0
- historia · TESTING · pruebas 0 · con datos reales 0 · score sin dato
- segun-con-quien · TESTING · pruebas 1 · con datos reales 0 · score 0
- como-hacer · TESTING · pruebas 1 · con datos reales 0 · score 0
- porteno-vs-turista · TESTING · pruebas 0 · con datos reales 0 · score sin dato
- mito-verdad · TESTING · pruebas 1 · con datos reales 0 · score 0

## Voz: cierres y perfiles (content/social/voz_registro.json)
- cierre innovar · ALWAYS_ON · pruebas 2 · score 2
- cierre no-sea-lo-mismo · TESTING · pruebas 0 · score 0
- cierre te-tiramos · TESTING · pruebas 2 · score 0
- cierre sin-vueltas · TESTING · pruebas 3 · score 1
- cierre mandaselo · TESTING · pruebas 1 · score 0
- perfil aprobada · ALWAYS_ON · pruebas 6 · score 0.5
- perfil charla · TESTING · pruebas 1 · score 0
- perfil entusiasta · TESTING · pruebas 1 · score 4
- voz elena · ALWAYS_ON · pruebas 5 · score 1.4
- voz tomas · TESTING · pruebas 1 · score 0
- voz chatterbox · TESTING · pruebas 1 · score 0
- voz chatterbox-elena · TESTING · pruebas 1 · score 0

## Formato
| Valor | n | Índice medio | Índice c/1.000 vistas |
|---|---|---|---|
| mapa-barrio | 1 | 4 | 31.3 |
| zoom | 1 | 3 | 14.4 |
| mito-verdad | 1 | 0 | 0 |
| anti-plan | 1 | 0 | 0 |
| clima | 1 | 0 | 0 |
| ranking | 1 | 0 | 0 |
