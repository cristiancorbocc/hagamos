# Plan de redes (2026-12-30)

> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.

Turnos escritos que siguieron el plan: **47 de 48**.

## 2026-12-31

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2026-12-31-3 | barrio-que-no | libre | rinde | rinde 1.47 (1 = promedio; 6 piezas) |
| 12:30 | 2026-12-31 | se-termina | libre | prueba `"prueba": "se-termina-fecha"` | El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual. |
| 15:30 | 2026-12-31-6 | ciudad-numeros | **noche** `"mundo": "noche"` | rinde | rinde 1.32 (1 = promedio; 16 piezas) |
| 18:30 | 2026-12-31-7 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 20:30 | 2026-12-31-8 | famoso-por-barrio | libre | fijo | el dueño lo pidió para el 31/12, con la familia reunida, y aprobó pasarlo a las 20:30 (29/12/2026) |
| 22:00 | 2026-12-31-4 | sin-sufrir | **comer** `"mundo": "comer"` | rinde | rinde 1.41 (1 = promedio; 14 piezas) |

## 2027-01-01

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2027-01-01-3 | ciudad-numeros | **adrenalina** `"mundo": "adrenalina"` | rinde | rinde 1.34 (1 = promedio; 16 piezas) |
| 12:30 | 2027-01-01 | famoso-por-barrio | libre | fijo | una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs` |
| 15:30 | 2027-01-01-6 | a-o-b | **noche** `"mundo": "noche"` | rinde | rinde 1.32 (1 = promedio; 11 piezas) |
| 18:30 | 2027-01-01-7 | barrio-que-no | libre | rinde | rinde 1.49 (1 = promedio; 6 piezas) |
| 20:30 | 2027-01-01-8 | sin-sufrir | **distinto** `"mundo": "distinto"` | rinde | rinde 1.36 (1 = promedio; 15 piezas) |
| 22:00 | 2027-01-01-4 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |

## 2027-01-02

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2027-01-02-3 | sin-sufrir | **adrenalina** `"mundo": "adrenalina"` | rinde | rinde 1.37 (1 = promedio; 16 piezas) |
| 12:30 | 2027-01-02 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 15:30 | 2027-01-02-6 | famoso-por-barrio | libre | fijo | una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs` |
| 18:30 | 2027-01-02-7 | ciudad-numeros | **comer** `"mundo": "comer"` | rinde | rinde 1.35 (1 = promedio; 17 piezas) |
| 20:30 | 2027-01-02-8 | arma-tu-salida | **noche** `"mundo": "noche"` | rinde | le toca (cada 3 noches como mínimo; 1 piezas medidas) |
| 22:00 | 2027-01-02-4 | barrio-que-no | libre | rinde | rinde 1.53 (1 = promedio; 7 piezas) |

## Mundos (la mitad de cada día es entretenimiento, aunque se pague)

- **adrenalina**: Adrenalina y juegos: karting, láser, paintball, escape rooms, trampolines, simuladores, bowling, kayak.
- **noche**: La noche: speakeasies y bares escondidos, coctelerías, cervecerías, terrazas, boliches, música en vivo, stand-up.
- **comer**: Comer y brindar: parrillas, asado, bodegones, pizzerías, ferias y festivales de comida, catas.
- **distinto**: Algo que no esperabas: experiencias nuevas o raras (cena a ciegas, bar de magia, clases, simulador de vuelo, ferias con fuegos).

## Pruebas

- **gratis-finde-con-eventos** (abierta, del 2026-12-29 al 2027-01-11): Los «gratis este finde» con eventos reales, que en Instagram rinden 10 veces lo normal, también levantan en TikTok. Cambio: «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). Sin piezas medidas todavía.
- **se-termina-fecha** (abierta, del 2026-12-31 al 2027-01-13): Decir el día exacto en el gancho apura más que «se terminan». Cambio: El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual. Sin piezas medidas todavía.
