# Plan de redes (2027-01-02)

> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.

Turnos escritos que siguieron el plan: **63 de 66**.

## 2027-01-03

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2027-01-03-3 | a-o-b | **comer** `"mundo": "comer"` | rinde | rinde 1.3 (1 = promedio; 13 piezas) |
| 12:30 | 2027-01-03 | sin-sufrir | **distinto** `"mundo": "distinto"` | rinde | rinde 1.38 (1 = promedio; 17 piezas) |
| 15:30 | 2027-01-03-6 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 18:30 | 2027-01-03-7 | famoso-por-barrio | libre | fijo | una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs` |
| 20:30 | 2027-01-03-8 | ciudad-numeros | **noche** `"mundo": "noche"` | rinde | rinde 1.31 (1 = promedio; 19 piezas) |
| 22:00 | 2027-01-03-4 | barrio-que-no | libre | rinde | rinde 1.52 (1 = promedio; 9 piezas) |

## 2027-01-04

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2027-01-04-3 | a-o-b | **comer** `"mundo": "comer"` | rinde | rinde 1.3 (1 = promedio; 13 piezas) |
| 12:30 | 2027-01-04 | famoso-por-barrio | libre | fijo | una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs` |
| 15:30 | 2027-01-04-6 | barrio-que-no | libre | rinde | rinde 1.53 (1 = promedio; 10 piezas) |
| 18:30 | 2027-01-04-7 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 20:30 | 2027-01-04-8 | arma-tu-salida | **noche** `"mundo": "noche"` | rinde | le toca (cada 3 noches como mínimo; 2 piezas medidas) |
| 22:00 | 2027-01-04-4 | sin-sufrir | **adrenalina** `"mundo": "adrenalina"` | rinde | rinde 1.33 (1 = promedio; 18 piezas) |

## 2027-01-05

| Turno | Archivo | Molde | Mundo | Para qué | Por qué |
|---|---|---|---|---|---|
| 08:00 | 2027-01-05-3 | a-o-b | **distinto** `"mundo": "distinto"` | rinde | rinde 1.31 (1 = promedio; 13 piezas) |
| 12:30 | 2027-01-05 | ciudad-numeros | **adrenalina** `"mundo": "adrenalina"` | rinde | rinde 1.22 (1 = promedio; 21 piezas) |
| 15:30 | 2027-01-05-6 | famoso-por-barrio | libre | fijo | una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs` |
| 18:30 | 2027-01-05-7 | sin-sufrir | **noche** `"mundo": "noche"` | rinde | rinde 1.34 (1 = promedio; 18 piezas) |
| 20:30 | 2027-01-05-8 | barrio-que-no | libre | rinde | rinde 1.54 (1 = promedio; 10 piezas) |
| 22:00 | 2027-01-05-4 | gratis-y-bueno | libre | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |

## Mundos (la mitad de cada día es entretenimiento, aunque se pague)

- **adrenalina**: Adrenalina y juegos: karting, láser, paintball, escape rooms, trampolines, simuladores, bowling, kayak.
- **noche**: La noche, sin alcohol: música en vivo, stand-up, teatro, milongas, peñas, pizzerías y heladerías abiertas tarde, miradores.
- **comer**: Comer: parrillas, asado, bodegones, pizzerías, heladerías, ferias y festivales de comida.
- **distinto**: Algo que no esperabas: experiencias nuevas o raras (cena a ciegas, shows de magia, clases, simulador de vuelo, ferias con fuegos).

## Pruebas

- **gratis-finde-con-eventos** (abierta, del 2026-12-29 al 2027-01-11): Los «gratis este finde» con eventos reales, que en Instagram rinden 10 veces lo normal, también levantan en TikTok. Cambio: «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). Sin piezas medidas todavía.
- **se-termina-fecha** (abierta, del 2026-12-31 al 2027-01-13): Decir el día exacto en el gancho apura más que «se terminan». Cambio: El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual. Sin piezas medidas todavía.
