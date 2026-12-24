# Informe de datos de redes, 2026-12-24 (jueves)

Fuentes: `tablero.md` (corte 24/12 07:33 UTC), `postmortem.md` (23/12), `LEARNINGS.md` (24/12), `analytics/latest.json` (24/12 07:46 UTC, llega al 23/12) y la cola de hoy y mañana. Sin credenciales: no se refrescó nada contra las APIs, se usó lo que está en el repo. TikTok y YouTube no tienen datos nuevos desde el 21/12 en el tablero (columnas vacías): faltan. Todo es **exploración**: menos de 3 publicaciones por grupo es pista. Informe anterior: 23/12.

## 1. Ganadores y perdedores (piezas con 48 h o más: 21/12 y antes)
- Instagram (promedio 237 vistas, n=16): arriba "¿Mito o verdad?" 328 (+38 %, 10 interacciones) y "Un ataúd egipcio en Monserrat" 323 (+36 %, 14); abajo "El Edificio Kavanagh en números" 110 (-54 %, 0) y "San Isidro sin auto" 126 (-47 %).
- TikTok (promedio 273, n=16): arriba "¿Fragata o Corbeta?" 440 (+61 %) y "¿Mito o verdad?" 436 (+60 %, 13 interacciones); abajo "San Isidro sin auto" 4 (-99 %, posible falla de distribución).
- YouTube (promedio 78, n=15): arriba "¿Fragata o Corbeta?" 107 (+37 %); abajo "¿Mito o verdad?" 9 (-88 %).
- Facebook: sin interacciones medibles.
- Parciales de 22 y 23/12 (alcance IG, sin TikTok): "4 fiestas después del brindis" (23/12 23:00) **1.949 alcance, 26 guardados, 20 compartidos** (4,6 %), muy arriba de todo lo reciente (sospecha de impulso o empuje externo: sin confirmar, no cuenta como orgánico); "3 paseos gratis para las fiestas" (22/12 08:00) 762 y 21 compartidos; "3 paseos gratis, uno por día" (23/12 08:00) 381. Abajo: "¿Mito o verdad?" 18:30 del 23/12 con 75 y 0 interacciones; "El Museo de Arte Tigre en números" 112.

## 2. Por molde, horario, tema y voz
- Horario (TikTok, n=1 o 2 por franja): 15:30 438 vistas, 08:00 339, 18:30 294, 22:00 294, 12:30 262, 20:30 163 (-42 %). Pista.
- Horario (alcance IG, parciales 22 y 23/12): el 08:00 es el mejor dos días seguidos (762 y 381); el resto de las franjas ronda 75 a 180. Pista fuerte (n=2).
- Pilar (post-mortem): Historia y datos 396 vistas (n=3, +40 %); Paseos 233 (n=5); Gratis 190 (n=1).
- Estilo: naranja 342 (n=3, +21 %), noche 266 (n=4), papel 226 (n=2).
- Molde (`LEARNINGS.md`, 139 piezas): más **gratis-y-bueno** (índice 101,6, n=4); menos plan-según-el-cielo (0, n=1). Formato: placas 10,7 (n=76); ranking 0 (n=5).
- "En números" (ciudad-numeros): Kavanagh 110 y Museo de Arte Tigre 112 en IG, ambos de lo más bajo: 2 casos, no repetir sin pregunta (n=2, pista).
- Voz: sin datos nuevos; el post-mortem de 48 h todavía no separa cierre ni perfil. Pista anterior: "mandaselo" 2,5 (n=8) contra "te-tiramos" 0,5 (n=6).
- Semana contra semana: vistas por pieza 605 (antes 285), alcance IG 228 (antes 91), retención 17 % (antes 40 %, baja), guardados + compartidos + comentarios cada 1.000 vistas 6,7 (antes 4,7).

## 3. Tres decisiones para hoy
1. Mantener los "3 planes/paseos gratis" con fecha en el 08:00 y en una segunda franja fuerte: 762, 381 y 1.949 de alcance en los últimos tres casos con compartidos. Hoy están `2026-12-24.json` y `24-6` con link a `/agenda/navidad` (la regla pide 2: se cumple).
2. Repetir "¿Mito o verdad?" y a-o-b con rivalidad conocida ("Fragata o Corbeta" 440 TikTok / 107 YouTube), pero no el "Mito o verdad" de 18:30 sin gancho nuevo (75 de alcance el 23/12). Hoy hay uno a las 18:30 (`24-7`, MARQ): ponerle gancho con pregunta concreta.
3. No repetir "en números" sin pregunta: el de hoy (`24-8`, Museo del Cabildo, 22:00) tiene el mismo molde que quedó abajo dos veces; cambiar el gancho a pregunta o moverlo a 08:00/15:30. El 25/12 ya tiene sus 6 piezas en la cola (con 2 a `/agenda/navidad`: 25-4 y 25-6, más la general): revisar el mismo gancho.

## 4. Visitas al sitio (corte 23/12)
- Mes: 661 sesiones en 23 días (33,1 % de la meta de 2.000; 516 con interacción). Ritmo de 7 días 38/día, proyección 965, necesita 168/día: **fuera de meta**. Mejores días: 23/12 con 58 y 22/12 con 49.
- Canales del mes: Organic Search 386, Direct 189, Organic Social 48, AI Assistant 24.
- Por red, 28 días, personas desde Argentina: Instagram 30 sesiones (25 con interacción, 291 s promedio), WhatsApp 5, Facebook 1, Threads 1. TikTok y YouTube: 0 visibles.
- Qué publicación las trajo: casi todo es `link_in_bio` (bio de Instagram, 1 sesión por día en 20, 21 y 23/12, con 4 a 14 páginas por sesión y 118 a 459 s). Una sesión del 22/12 a `/blog/free-things-to-do-in-buenos-aires` rebotó (9 s). Ninguna sesión se atribuye a una pieza por `utm_content`: la vara "visitas que se quedan por publicación" da 0 a 1 por pieza. Los 1.949 de alcance del 23/12 23:00 todavía no se ven en el sitio (el corte llega al 23/12).

## 5. El sitio como destino
- Retienen mejor (sesiones, interacción): `/agenda/feriado-8-de-diciembre` 78 (92 %), `/blog/piletas-en-buenos-aires-para-pasar-el-dia` 23 (91 %), `/agenda/fin-de-ano` 14 (86 %), `/agenda/gratis` 14 (86 %), `/` 153 (84 %), `/agenda/diciembre-2026` 18 (78 %). Para los posts de hoy y mañana: mandar a `/agenda/navidad`, `/agenda/fin-de-ano` y `/agenda/gratis`.
- Búsquedas sin resultado: casi nada (2 en `/buscar`, 1 en `/mapa`); sin idea nueva de contenido.

## 6. Datos que faltan
- TikTok y YouTube no refrescados desde el 21/12; el post-mortem de 48 h tiene solo placas, así que no compara formatos.
- Sin `utm_content` en los links: no se puede atribuir visitas por pieza. Pendiente (ya pedido el 17/12).
