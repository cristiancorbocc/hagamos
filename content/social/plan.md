# Plan de redes (2026-12-28)

> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.

Turnos escritos que siguieron el plan: **35 de 36**.

## 2026-12-29

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2026-12-29-3 | a-o-b | libre | rinde | rinde 1.02 (1 = promedio; 11 piezas) |
| 12:30 | 2026-12-29 | sin-sufrir | libre | rinde | rinde 1.1 (1 = promedio; 12 piezas) |
| 15:30 | 2026-12-29-6 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 18:30 | 2026-12-29-7 | de-que-barrio | libre | probar | falta conocerlo (2 piezas medidas) |
| 20:30 | 2026-12-29-8 | barrio-que-no | libre | rinde | rinde 1.36 (1 = promedio; 4 piezas) |
| 22:00 | 2026-12-29-4 | ciudad-numeros | libre | rinde | rinde 1.08 (1 = promedio; 14 piezas) |

## 2026-12-31

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2026-12-31-3 | barrio-que-no | libre | rinde | rinde 1.47 (1 = promedio; 6 piezas) |
| 12:30 | 2026-12-31 | se-termina | libre | prueba `"prueba": "se-termina-fecha"` | El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual. |
| 15:30 | 2026-12-31-6 | a-o-b | **comer** `"mundo": "comer"` | rinde | rinde 1.3 (1 = promedio; 11 piezas) |
| 18:30 | 2026-12-31-7 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 20:30 | 2026-12-31-8 | ciudad-numeros | **adrenalina** `"mundo": "adrenalina"` | rinde | rinde 1.32 (1 = promedio; 16 piezas) |
| 22:00 | 2026-12-31-4 | sin-sufrir | **noche** `"mundo": "noche"` | rinde | rinde 1.41 (1 = promedio; 14 piezas) |

## Mundos (la mitad de cada día es entretenimiento, aunque se pague)

- **adrenalina**: Adrenalina y juegos: karting, láser, paintball, escape rooms, trampolines, simuladores, bowling, kayak.
- **noche**: La noche: speakeasies y bares escondidos, coctelerías, cervecerías, terrazas, boliches, música en vivo, stand-up.
- **comer**: Comer y brindar: parrillas, asado, bodegones, pizzerías, ferias y festivales de comida, catas.
- **distinto**: Algo que no esperabas: experiencias nuevas o raras (cena a ciegas, bar de magia, clases, simulador de vuelo, ferias con fuegos).

## Pruebas

- **gratis-finde-con-eventos** (abierta, del 2026-12-29 al 2027-01-11): Los «gratis este finde» con eventos reales, que en Instagram rinden 10 veces lo normal, también levantan en TikTok. Cambio: «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). Sin piezas medidas todavía.
- **se-termina-fecha** (abierta, del 2026-12-31 al 2027-01-13): Decir el día exacto en el gancho apura más que «se terminan». Cambio: El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual. Sin piezas medidas todavía.
