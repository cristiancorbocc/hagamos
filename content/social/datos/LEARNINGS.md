# LEARNINGS — redes de Che, hagamos (2026-12-13)

> Lo genera `node scripts/social/analyze-learnings.mjs` (no editar a mano). Leelo ANTES de escribir cada pieza.
> Índice = guardados ×3 + compartidos ×4 + comentarios ×2 + retención ×10. Publicaciones con 48 h o más.

- Muestra: 9 publicaciones; 0 con dato de retención (las redes todavía no lo dan por API: cuenta 0); 2 con datos reales (retención o alguna interacción). **Muestra chica: tomalo como pista, no como ley.**
- Índice promedio de la cuenta: **0.67** (vara del lunes: un formato en prueba con 6 piezas con datos reales se gradúa si la supera en un 15 %).

## Personas al sitio por pieza (GA4, últimos 28 días, hasta ayer; personas = sesiones desde Argentina)
- 2026-12-06-8 · 1 persona (Threads 1; por página y día) · /lugares/tipo/coctelerias
- Por destino: /lugares/tipo/… 1 persona.
- Sin pieza: 2 personas (sin pieza que coincida 1, bio o perfil de Instagram 1). Total desde redes: 3 personas.

## Reglas para el próximo guion
- Formato: más **historia** (índice 3, n=1); menos **zoom** (índice 0, n=1).
- Tipo de gancho: más **afirmación** (índice 0.9, n=7); menos **número / lista** (índice 0, n=1).
- Barrio: más **La Boca** (índice 3, n=1); menos **Monserrat** (índice 0, n=1).
- Horario: más **15:30** (índice 3, n=1); menos **08:00** (índice 0, n=1).
- Cierre de la voz: más **te-tiramos** (índice 1.5, n=2); menos **no-sea-lo-mismo** (índice 0, n=1).
- Perfil de voz: más **aprobada** (índice 0.8, n=8); menos **charla** (índice 0, n=1).
- Voz (quién habla): más **elena** (índice 0.8, n=8); menos **tomas** (índice 0, n=1).

## Las 5 de mayor impacto
| Pieza | Formato | Gancho | Índice | Guard. | Comp. | Coment. | Vistas |
|---|---|---|---|---|---|---|---|
| 2026-12-10-6 | historia | Buenos Aires vieja: 3 paradas con historia | 3 | 1 | 0 | 0 | 390 |
| 2026-12-10 | mapa-barrio | Núñez más allá de la cancha: no te pierdas esto | 3 | 1 | 0 | 0 | 476 |
| 2026-12-09-4 | porteno-vs-turista | Tango de salón o milonga de club de barrio | 0 | 0 | 0 | 0 | 130 |
| 2026-12-09-7 | mapa-barrio | Para salir del laburo: cinco barras que no son l | 0 | 0 | 0 | 0 | 129 |
| 2026-12-09-8 | clima | Si llueve, quedate en uno de estos 3 bares | 0 | 0 | 0 | 0 | 244 |

## Las 3 de menor impacto (no repetir el enfoque)
- 2026-12-10-4 · segun-con-quien · "Villa Crespo según con quién vayas" · índice 0, 128 vistas
- 2026-12-09-7 · mapa-barrio · "Para salir del laburo: cinco barras que no son las de siempr" · índice 0, 129 vistas
- 2026-12-09-4 · porteno-vs-turista · "Tango de salón o milonga de club de barrio" · índice 0, 130 vistas

## Motor de formatos (content/social/formatos_activos.json; decide con 6 piezas con datos reales, antes solo informa)
- duelo · ALWAYS_ON · pruebas 0 · con datos reales 0 · score 2
- mapa-barrio · ALWAYS_ON · pruebas 2 · con datos reales 1 · score 1.5
- micro-itinerario · ALWAYS_ON · pruebas 1 · con datos reales 0 · score 0
- anti-plan · TESTING · pruebas 0 · con datos reales 0 · score sin dato
- zoom · TESTING · pruebas 1 · con datos reales 0 · score 0
- clima · TESTING · pruebas 1 · con datos reales 0 · score 0
- ranking · TESTING · pruebas 1 · con datos reales 0 · score 0
- historia · TESTING · pruebas 1 · con datos reales 1 · score 3
- segun-con-quien · TESTING · pruebas 1 · con datos reales 0 · score 0
- como-hacer · TESTING · pruebas 0 · con datos reales 0 · score 0
- porteno-vs-turista · TESTING · pruebas 1 · con datos reales 0 · score 0
- mito-verdad · TESTING · pruebas 0 · con datos reales 0 · score sin dato

## Voz: cierres y perfiles (content/social/voz_registro.json)
- cierre innovar · ALWAYS_ON · pruebas 1 · score 0
- cierre no-sea-lo-mismo · TESTING · pruebas 1 · score 0
- cierre te-tiramos · TESTING · pruebas 2 · score 1.5
- cierre sin-vueltas · TESTING · pruebas 3 · score 0
- cierre mandaselo · TESTING · pruebas 2 · score 1.5
- perfil aprobada · ALWAYS_ON · pruebas 8 · score 0.75
- perfil charla · TESTING · pruebas 1 · score 0
- perfil entusiasta · TESTING · pruebas 0 · score 4
- voz elena · ALWAYS_ON · pruebas 8 · score 0.75
- voz tomas · TESTING · pruebas 1 · score 0
- voz chatterbox · TESTING · pruebas 0 · score 0
- voz chatterbox-elena · TESTING · pruebas 0 · score 0

## Formato
| Valor | n | Índice medio | Índice c/1.000 vistas |
|---|---|---|---|
| historia | 1 | 3 | 7.7 |
| mapa-barrio | 2 | 1.5 | 3.2 |
| porteno-vs-turista | 1 | 0 | 0 |
| clima | 1 | 0 | 0 |
| micro-itinerario | 1 | 0 | 0 |
| segun-con-quien | 1 | 0 | 0 |

## Tipo de gancho
| Valor | n | Índice medio | Índice c/1.000 vistas |
|---|---|---|---|
| afirmación | 7 | 0.9 | 2 |
| brecha de curiosidad | 1 | 0 | 0 |
| número / lista | 1 | 0 | 0 |
