# Informe de datos de redes, 2026-12-26 (sábado, corrida 06:00 ART)

> Corrida de hoy: sin credenciales ni corte nuevo de métricas desde el 24/12 12:19 UTC; no hay datos nuevos que cambien el análisis de ayer. Se mantienen las tres decisiones de abajo y el plan de `plan.md` (70 % rinde, 30 % prueba). Mañana domingo no hay marcador; el lunes 28/12 se compara el índice de los ganchos con número contra el 19,54 de la cuenta.

Fuentes: `tablero.md` e `instagram.json` (corte 24/12 12:19 UTC; **no hay corte del 25/12**), `datos/seguidores.json` (25/12), `datos/moldes-pesos.json` (25/12, 66 observaciones), `postmortem.md` (23/12), `LEARNINGS.md` (25/12), `analytics/latest.json` (25/12 07:46 UTC, llega al 24/12) y el pizarrón. Sin credenciales: no se refrescó contra las APIs. **Faltan:** TikTok y YouTube sin números por pieza desde el 21/12 (columnas vacías), Facebook sin interacciones medibles, sin retención por pieza en IG salvo `ig_reels_avg_watch_time`. Todo es **exploración**: menos de 3 publicaciones por grupo es pista.

## 1. Ganadores y perdedores (piezas con 48 h o más: 22/12 y antes; mayor lectura en IG)
- Instagram (promedio 237 vistas, n=16 en el postmortem del 23/12): arriba "¿Mito o verdad?" 328 (+38 %) y "Un ataúd egipcio en Monserrat" 323 (+36 %); abajo "El Edificio Kavanagh en números" 110 (-54 %, 0 interacciones) y "San Isidro sin auto" 126 (-47 %).
- 22/12 (ya con 48 h): "3 paseos gratis para las fiestas" 08:00, 763 de alcance, 7 guardados, 21 compartidos (tasa 6,0 %): el mejor de la semana en un horario común. Abajo: "3 planes que se terminan" 18:30 119 y "Palacio de Aguas Corrientes en números" 96.
- TikTok (promedio 273, n=16, dato del 21/12): arriba "¿Fragata o Corbeta?" 440 (+61 %) y "¿Mito o verdad?" 436 (+60 %); abajo "San Isidro sin auto" 4 (posible falla de distribución). Sin dato posterior.
- YouTube (promedio 78, n=15): arriba "¿Fragata o Corbeta?" 107; abajo "¿Mito o verdad?" 9. Sin dato posterior.
- Parcial (23/12 23:00, "4 fiestas después del brindis"): IG **2.445 de alcance, 2.842 vistas, 35 guardados, 36 compartidos, 60 likes** (tasa 5,4 %), 10 veces el promedio. Sospecha de empuje externo sin confirmar: no cuenta como orgánico.
- 24/12 08:00 "¿Esto es un pasillo?" (parcial, 4 h): 88 de alcance, 0 guardados. Debajo del promedio.

## 2. Por formato, horario, tema y molde
Seguidores nuevos de IG por día (`seguidores.json`; es la suba diaria de la cuenta, no por pieza): 19/12 +3, 20/12 +3, 21/12 +3, 22/12 +3, 23/12 +6, **24/12 +23** (94 a 117). Hoy 25/12 sin suba registrada (corte temprano). La suba del 24/12 coincide con "4 fiestas después del brindis" (alcance 2.445): la única pieza que explica el salto; n=1.
Por molde (`moldes-pesos.json`, índice contra el promedio, 1,00 = promedio):
- **gratis-y-bueno** 1,70 (n=6, explotar). **arma-tu-salida** 1,98 (n=1, pista).
- ciudad-numeros 1,11 (n=12), sin-sufrir 1,06 (n=10), a-o-b 1,01 (n=10): empatan.
- barrio-que-no 1,17 (n=3, pista). mito-o-verdad 0,77 (n=4), escapada-sin-auto 0,75 (n=5), se-termina 0,70 (n=3), **marca 0,43 (n=9)**: rinden menos.
Por tema (seguidores estimados repartidos por alcance, n piezas): **Gratis 12,2 (n=7, índice 1,57)**; Agenda 5,4 (n=3, 1,45); Paseos 15,0 (n=13, 1,17); Historia y datos 14,9 (n=16, 0,98); Plan para hoy 3,8 (n=6, 0,77); Escapadas 2,8 (n=5, 0,75); Marca 1,3 (n=7, 0,44).
Por turno: noche 34,7 seguidores y índice 1,12 (n=32); tarde 17,7 y 0,93 (n=20); mañana 10,7 y 0,83 (n=14). Por horario puntual el postmortem de TikTok (n=1 a 2 por hora) es solo pista. Nota: en IG el 08:00 de "paseos/planes gratis con fecha" dio 763 y 439, pero la mañana sale baja en promedio porque pesan los otros moldes de ese turno.
Por formato (placas, versus, paseo, adivina): el postmortem solo tiene "placas" con 9 piezas; no hay comparación entre formatos.
Voz (cierre y perfil): `voz_registro.json` no se cruzó con métricas en esta corrida; sin datos suficientes (menos de 3 por grupo en los datos del repo).

## 3. Tres decisiones para hoy
1. **Repetir "gratis + fecha + varios planes"** (gratis-y-bueno, tema Gratis): 763 y 439 en el 08:00, 1,70 de índice, n=6. Hoy en el 08:00 o a la noche, cambiando solo la fecha en el gancho.
2. **Dejar "marca" y "en números" sin pregunta**: marca 0,43 (n=9), Kavanagh 110 y Museo de Arte Tigre 112 con 0 interacciones. Si se publica un "en números", con gancho de pregunta.
3. **Probar el molde de "4 fiestas después del brindis" (agenda de la noche con fecha)** en la noche, para confirmar si lo trae el molde o fue empuje externo: +23 seguidores el 24/12 contra +3 a +6 de base. Con una sola pieza no se concluye.

## 4. Visitas al sitio (GA4, hasta el 24/12)
- Diciembre: **735 sesiones en 24 días = 36,8 % de 2.000** (561 con interacción); proyección 1.043; faltan 7 días y necesita 181/día contra 44 de ritmo de la última semana: **fuera de ritmo**. Subió el 24/12: 81 sesiones (vs 51 el 23/12). Organic Search 420, Direct 199, Organic Social 49, IA 46.
- Personas desde Argentina por red (28 días): Instagram 31 (26 con interacción, 184 páginas vistas, 295 s promedio), WhatsApp 5, Facebook 1, Threads 1. En total, Organic Social 38 sesiones con 81,6 % de interacción y 307 s.
- **Qué publicación las trajo:** no se puede atribuir. `por-pieza` de `LEARNINGS.md` solo cruza 1 persona (Threads, 06/12) y deja 36 personas sin pieza (bio de IG 30, WhatsApp 5). La vara "visitas que se quedan por pieza" sigue en 0 a 1: falta `utm_content` en los links.

## 5. El sitio como destino
- Retienen mejor: `/agenda/feriado-8-de-diciembre` 78 sesiones, 92 % con interacción; `/agenda/este-finde` 17 sesiones, 94 %; `/blog/piletas-en-buenos-aires-para-pasar-el-dia` 27, 89 %; `/agenda/nochebuena` 22, 82 %. Mandar los posts de "gratis + fecha" a `/agenda/este-finde` y a la agenda de la fecha.
- Sin resultados en la búsqueda: solo 2 eventos (`/buscar`, `/mapa`) y ninguna consulta registrada: no hay ideas de contenido por esta vía.

## 6. Marcador de la semana
Hoy no es lunes: el marcador va el 28/12.

## Faltantes y errores
- Sin corte nuevo del tablero (último 24/12 12:19 UTC): las piezas de hoy 25/12 todavía no tienen números.
- TikTok y YouTube sin datos desde el 21/12; Facebook sin interacciones.
- Los seguidores por pieza son estimados repartidos por alcance (la API no los da por reel de IG).
