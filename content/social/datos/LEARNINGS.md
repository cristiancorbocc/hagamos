# LEARNINGS — redes de Che, hagamos (2026-12-14)

> Lo genera `node scripts/social/analyze-learnings.mjs` (no editar a mano). Leelo ANTES de escribir cada pieza.
> Índice = guardados ×3 + compartidos ×4 + comentarios ×2 + retención ×10. Publicaciones con 48 h o más.

- Muestra: 12 publicaciones; 0 con dato de retención (las redes todavía no lo dan por API: cuenta 0); 3 con datos reales (retención o alguna interacción). **Muestra chica: tomalo como pista, no como ley.**
- Índice promedio de la cuenta: **1.58** (vara del lunes: un formato en prueba con 6 piezas con datos reales se gradúa si la supera en un 15 %).

## Personas al sitio por pieza (GA4, últimos 28 días, hasta ayer; personas = sesiones desde Argentina)
- 2026-12-06-8 · 1 persona (Threads 1; por página y día) · /lugares/tipo/coctelerias
- Por destino: /lugares/tipo/… 1 persona.
- Sin pieza: 2 personas (sin pieza que coincida 1, bio o perfil de Instagram 1). Total desde redes: 3 personas.

## Reglas para el próximo guion
- Formato: más **porteno-vs-turista** (índice 6, n=1); menos **duelo** (índice 0, n=1).
- Tipo de gancho: más **contraste** (índice 3, n=2); menos **número / lista** (índice 0, n=1).
- Barrio: más **Palermo** (índice 10, n=1); menos **Caballito** (índice 0, n=1).
- Duración: más **25 a 40 s** (índice 10, n=1); menos **40 s o más** (índice 0, n=1).
- Horario: más **18:30** (índice 6, n=1); menos **12:30** (índice 0, n=2).
- Cierre de la voz: más **mandaselo** (índice 6, n=1); menos **no-sea-lo-mismo** (índice 0, n=2).
- Perfil de voz: más **aprobada** (índice 2.7, n=7); menos **entusiasta** (índice 0, n=2).
- Voz (quién habla): más **tomas** (índice 3, n=1); menos **elena** (índice 1.8, n=9).

## Las 5 de mayor impacto
| Pieza | Formato | Gancho | Índice | Guard. | Comp. | Coment. | Vistas |
|---|---|---|---|---|---|---|---|
| 2026-12-12-3 | mapa-barrio | Un sábado en Palermo: no te pierdas esto | 10 | 2 | 1 | 0 | 390 |
| 2026-12-11-7 | porteno-vs-turista | ¿Dique o casa-taller? | 6 | 2 | 0 | 0 | 145 |
| 2026-12-11-4 | historia | Tres lugares con historia para un finde | 3 | 1 | 0 | 0 | 253 |
| 2026-12-10-4 | segun-con-quien | Villa Crespo según con quién vayas | 0 | 0 | 0 | 0 | 142 |
| 2026-12-11-2 | render: placas | Qué hacer en Buenos Aires hoy | 0 | 0 | 0 | 0 | 132 |

## Las 3 de menor impacto (no repetir el enfoque)
- 2026-12-11-9 · render: placas · "Qué hacer en Buenos Aires hoy" · índice 0, 57 vistas
- 2026-12-11-5 · render: placas · "Qué hacer en Buenos Aires hoy" · índice 0, 117 vistas
- 2026-12-11-3 · mapa-barrio · "Un viernes en Monserrat: no te pierdas esto" · índice 0, 126 vistas

## Motor de formatos (content/social/formatos_activos.json; decide con 6 piezas con datos reales, antes solo informa)
- duelo · ALWAYS_ON · pruebas 1 · con datos reales 0 · score 0
- mapa-barrio · ALWAYS_ON · pruebas 3 · con datos reales 1 · score 3.33
- micro-itinerario · ALWAYS_ON · pruebas 0 · con datos reales 0 · score 0
- anti-plan · TESTING · pruebas 0 · con datos reales 0 · score sin dato
- zoom · TESTING · pruebas 0 · con datos reales 0 · score 0
- clima · TESTING · pruebas 0 · con datos reales 0 · score 0
- ranking · TESTING · pruebas 1 · con datos reales 0 · score 0
- historia · TESTING · pruebas 1 · con datos reales 1 · score 3
- segun-con-quien · TESTING · pruebas 2 · con datos reales 0 · score 0
- como-hacer · TESTING · pruebas 0 · con datos reales 0 · score 0
- porteno-vs-turista · TESTING · pruebas 1 · con datos reales 1 · score 6
- mito-verdad · TESTING · pruebas 0 · con datos reales 0 · score sin dato

## Voz: cierres y perfiles (content/social/voz_registro.json)
- cierre innovar · ALWAYS_ON · pruebas 5 · score 2.6
- cierre no-sea-lo-mismo · TESTING · pruebas 2 · score 0
- cierre te-tiramos · TESTING · pruebas 1 · score 0
- cierre sin-vueltas · TESTING · pruebas 0 · score 0
- cierre mandaselo · TESTING · pruebas 1 · score 6
- perfil aprobada · ALWAYS_ON · pruebas 7 · score 2.71
- perfil charla · TESTING · pruebas 0 · score 0
- perfil entusiasta · TESTING · pruebas 2 · score 0
- voz elena · ALWAYS_ON · pruebas 9 · score 1.78
- voz tomas · TESTING · pruebas 1 · score 3
- voz chatterbox · TESTING · pruebas 0 · score 0
- voz chatterbox-elena · TESTING · pruebas 0 · score 0

## Formato
| Valor | n | Índice medio | Índice c/1.000 vistas |
|---|---|---|---|
| porteno-vs-turista | 1 | 6 | 41.4 |
| mapa-barrio | 3 | 3.3 | 8.5 |
| historia | 1 | 3 | 11.9 |
| segun-con-quien | 2 | 0 | 0 |
| render: placas | 3 | 0 | 0 |
| ranking | 1 | 0 | 0 |
