# Plan de redes (2026-12-26)

> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.

Turnos escritos que siguieron el plan: **30 de 30**.

## 2026-12-27

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-27-3 | ciudad-numeros | rinde | rinde 1.11 (1 = promedio; 12 piezas) |
| 12:30 | 2026-12-27 | de-que-barrio | probar | falta conocerlo (1 piezas medidas) |
| 15:30 | 2026-12-27-6 | se-termina | probar | falta conocerlo (3 piezas medidas) |
| 18:30 | 2026-12-27-7 | barrio-que-no | rinde | rinde 1.17 (1 = promedio; 3 piezas) |
| 20:30 | 2026-12-27-8 | sin-sufrir | rinde | rinde 1.06 (1 = promedio; 10 piezas) |
| 22:00 | 2026-12-27-4 | gratis-y-bueno | rinde | rinde 1.7 (1 = promedio; 6 piezas) |

## 2026-12-28

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-28-3 | sin-sufrir | rinde | rinde 1.06 (1 = promedio; 10 piezas) |
| 12:30 | 2026-12-28 | gratis-y-bueno | rinde | rinde 1.57 (1 = promedio; 7 piezas) |
| 15:30 | 2026-12-28-6 | barrio-que-no | rinde | rinde 1.29 (1 = promedio; 4 piezas) |
| 18:30 | 2026-12-28-7 | ciudad-numeros | rinde | rinde 1.12 (1 = promedio; 12 piezas) |
| 20:30 | 2026-12-28-8 | de-que-barrio | probar | falta conocerlo (1 piezas medidas) |
| 22:00 | 2026-12-28-4 | se-termina | probar | falta conocerlo (4 piezas medidas) |

## 2026-12-29

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-29-3 | de-que-barrio | probar | falta conocerlo (1 piezas medidas) |
| 12:30 | 2026-12-29 | ciudad-numeros | rinde | rinde 1.09 (1 = promedio; 13 piezas) |
| 15:30 | 2026-12-29-6 | gratis-y-bueno | prueba `"prueba": "gratis-finde-con-eventos"` | «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). |
| 18:30 | 2026-12-29-7 | sin-sufrir | rinde | rinde 1.09 (1 = promedio; 11 piezas) |
| 20:30 | 2026-12-29-8 | barrio-que-no | rinde | rinde 1.32 (1 = promedio; 4 piezas) |
| 22:00 | 2026-12-29-4 | a-o-b | rinde | rinde 0.99 (1 = promedio; 11 piezas) |

## Pruebas

- **gratis-finde-con-eventos** (abierta, del 2026-12-29 al 2027-01-11): Los «gratis este finde» con eventos reales llegan a mucha más gente que una pieza común. Cambio: «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). Sin piezas medidas todavía.
