# Informe de datos de redes, 2026-12-11 (viernes)

Fuentes: `datos/instagram.json`, `tiktok.json`, `youtube.json`, `facebook.json` (cortados el 11/12 ~03:00 UTC, es decir 00:00 en Buenos Aires), `tablero.md`, LEARNINGS y YOUTUBE (11/12), `analytics/latest.json` (generado el 10/12 09:37 UTC).
Cuentas con menos de 10 seguidores: todo es **exploración**. Ningún grupo llega a n≥3 con diferencia clara salvo donde se indica.

Fuentes con problemas:
- `latest.json` llega hasta el **08/12**: no hay visitas del 09 ni del 10/12. Sin dato de ayer.
- Facebook: 0 reacciones, comentarios y compartidos en las 20 publicaciones; no hay vara.
- TikTok no devuelve el id de la cola: cruce por hora de subida (aproximado; los turnos de la noche del 09/12 se mezclan). `postmortem.md` es del 08/12 (viejo, no lo uso).
- Las piezas del 10/12 con menos de 48 h (y las del 11/12) son parciales y no cuentan.

Varas de la cuenta (últimas 20 publicaciones de cada red): Instagram alcance promedio **37**; TikTok **107** vistas; YouTube **35** vistas (LEARNINGS: 36 en 14 Shorts de 24 h o más).

## 1. Ganadores y perdedores de hace 48 h (piezas del 09/12)
| Pieza 09/12 | Formato | IG alcance | TikTok vistas | YouTube vistas | Lectura |
|---|---|---|---|---|---|
| 08:00 ¿Mirar o tocar? Bellas Artes / Prohibido No Tocar | duelo | 37 | 111 | 51 | empata IG, TikTok +4 %, YouTube +46 %: gana en YouTube |
| 10:30 La Boca sin Caminito: 3 paradas | micro-itinerario | 85 | 105 | 56 | gana IG (+130 %) y YouTube (+60 %), TikTok -2 % |
| 12:30 ¿Sívori o Arte Popular? | duelo | 98 | 160 | 61 | **ganó en las 3** (IG +165 %, TikTok +50 %, YouTube +74 %) |
| 15:30 Chacarita: no termines en la cuadra equivocada | mapa | 5 | 112 | 30 | perdió en IG (-86 %), TikTok +5 %, YouTube -14 % |
| 17:30 Barrio Chino sin la marea del finde | placas "cómo hacerlo bien" | 3 | 81 | 35 | perdió en IG (-92 %) y TikTok (-24 %), YouTube empata |
| 18:30 After office: 5 barras | mapa | 6 | 95 | 26 | perdió en las 3 (IG -84 %, TikTok -11 %, YouTube -26 %) |
| 20:30 Si llueve, 3 bares notables | clima | 107 | 114 a 129 (aprox.) | 108 | ganó en IG (+189 %) y YouTube (+209 %, el Short más visto del período) |
| 22:00 Tango de salón o milonga de club | porteño vs turista | 70 | 95 a 129 (aprox.) | 70 | ganó en IG (+89 %) y YouTube (+100 %) |

Piezas del 10/12 (parciales, menos de 48 h; adelanto): 08:00 Palermo sin Rosedal IG 104, YouTube 23; 15:30 Buenos Aires vieja IG 105, YouTube 89; 12:30 mapa de Núñez IG 5, YouTube 72; 18:30, 20:30 y 22:00 todavía sin tracción.

## 2. Por formato, horario y tema (muestra chica)
- Formato en Instagram (alcance): paseo/micro-itinerario 85 (La Boca; con Palermo y Buenos Aires vieja del 10/12, parcial, 98 con n=3) contra mapa **5** (Chacarita, Núñez, after office: n=3, 5, 5 y 6) y placas "cómo hacerlo bien" 3 (n=1). El patrón: **lo que lleva fotos reales de paradas (paseo, duelo con foto) alcanza ~100; los mapas dan 5**. n=3 por grupo: pista fuerte, no ley.
- Duelo (versus): IG 37, 98 y 70 (n=3, promedio 68, +84 %); YouTube 51, 61 y 70 (promedio 61, 1,7 veces la cuenta, coincide con YOUTUBE.md: remotion-versus 61, n=3). Es lo más estable de la semana.
- Horario: 08:00 y 12:30 y 10:30 alcanzan 37 a 98 en IG; 15:30 a 18:30 con mapas 3 a 6. No es el horario: es el formato (el 15:30 del 10/12 con fotos reales hizo 105). **No usar el horario para concluir.**
- TikTok: todo entre 81 y 160 (1,0 a 1,5 veces la cuenta); casi no discrimina. Mejor: duelo Sívori 160 (12:30).
- Tema: museos y milongas (duelo) y clima/lluvia ganan; barrio "cómo hacerlo bien" y after office pierden (n=1 cada uno).
- Voz (cierre y perfil): LEARNINGS trae solo 8 publicaciones con datos: cierre "innovar" índice 2 (n=2) contra "te-tiramos" 0 (n=2); perfil entusiasta 4 (n=1) contra charla 0 (n=1). **Insuficiente para concluir.**
- YouTube: título con número + categoría 46 vistas (n=3) contra otros 34 (n=11); placas 18 vistas (n=9) contra versus 61 (n=3).

## 3. Tres decisiones para hoy
1. **Mantener el duelo (versus) con foto real en 12:30 y 22:00** (IG 98 y 70, YouTube 61 y 70, n=3).
2. **Sacar el mapa de la cola de Instagram** (alcance 5 en 4 de 4: Chacarita, Núñez, after office, "cómo hacerlo bien" Barrio Chino 3) o reemplazarlo por paseo con fotos reales de paradas (85 a 105 en 3 de 3). Probar una vez más el mapa con foto como primera placa antes de descartarlo.
3. **Clima con condición ("si llueve") a las 20:30** repite: IG 107 y YouTube 108 (n=1, exploración). Usarlo cuando el pronóstico lo justifique.

## 4. Visitas al sitio
- Ayer (10/12) y 09/12: **sin dato** (el archivo llega al 08/12).
- Hasta el 08/12: 252 sesiones del mes contra meta 10.000 (2,5 %); ritmo 7 días 33 por día según `goal` (los 7 días traen 231 sesiones), proyección 978, necesita 444 por día: **fuera de meta**. Días pico 07 y 08/12: 62 y 62 (feriado).
- Personas desde Argentina (`channelsArgentina`): Búsqueda 132 sesiones, Directo 91, Unassigned 7, **Orgánico social 3** (1 %, 12 páginas vistas, 213 s por sesión, 67 % con interacción).
- Por red (`byNetwork`): Facebook 3 sesiones (3 con interacción, 5 a 6 s: lector de links de Meta, no gente) y Threads 1 (0 de interacción). Instagram, TikTok y YouTube: **0 sesiones identificadas**, los links no llevan utm.
- Cruce por pieza: Facebook 04/12 `/lugares/teatro-colon` y `/agenda/gratis`, 06/12 `/lugares/tipo/museos`; Threads 06/12 `/lugares/tipo/coctelerias` (no se quedó). Ninguna de las piezas del 09/12 trae visitas medibles. **La vara "visitas que se quedan" sigue ciega** hasta que los links lleven utm.

## 5. El sitio como destino
- Páginas de llegada: `/` 81 sesiones (88 % con interacción), `/agenda/feriado-8-de-diciembre` 78 (92 %, rebote 8 %), `/blog/piletas-en-buenos-aires-para-pasar-el-dia` 13 (100 %), `/agenda/gratis` 7 (100 %), `/agenda/fin-de-ano` 5 (100 %), blog del fin de semana largo 4 (100 %). Mandar los próximos posts a `/agenda/gratis`, `/agenda/fin-de-ano` y a la guía de piletas (verano) en vez de la home.
- Directo retiene 361 s por sesión y Búsqueda 114 s; "Unassigned" (7 sesiones) tiene 0 de interacción.
- `noResults`: 2 eventos en `/buscar` y 1 en `/mapa`, sin texto de búsqueda. Sin ideas de contenido por esa vía.

## 6. Hallazgos del día
- Duelo: IG 98, 70 y 37 (n=3, promedio 68 contra 37 de la cuenta, +84 %); YouTube 61 promedio (n=3).
- Mapa en IG: alcance 3 a 6 en 4 de 4 piezas contra 85 a 105 de los paseos con fotos reales (n=3). El formato manda más que el horario.
- Sitio: 3 de 235 sesiones argentinas vienen de redes (1 %); 252 sesiones del mes, proyección 978 contra meta 10.000; sin dato del 09 y 10/12.

(No es lunes: sin marcador semanal.)
