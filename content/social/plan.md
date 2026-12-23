# Plan de redes (2026-12-23)

> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.

Turnos escritos que siguieron el plan: **12 de 12**.

## 2026-12-24

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-24-3 | barrio-que-no | rinde | rinde 1.03 (1 = promedio; 2 piezas) |
| 12:30 | 2026-12-24 | gratis-y-bueno | rinde | rinde 1.99 (1 = promedio; 4 piezas) |
| 15:30 | 2026-12-24-6 | se-termina | probar | falta conocerlo (1 piezas medidas) |
| 18:30 | 2026-12-24-7 | mito-o-verdad | probar | falta conocerlo (1 piezas medidas) |
| 20:30 | 2026-12-24-8 | ciudad-numeros | rinde | rinde 1.19 (1 = promedio; 9 piezas) |
| 22:00 | 2026-12-24-4 | sin-sufrir | rinde | rinde 1.08 (1 = promedio; 8 piezas) |

## 2026-12-25

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-25-3 | a-o-b | rinde | rinde 1.03 (1 = promedio; 9 piezas) |
| 12:30 | 2026-12-25 | ciudad-numeros | rinde | rinde 1.18 (1 = promedio; 10 piezas) |
| 15:30 | 2026-12-25-6 | gratis-y-bueno | rinde | rinde 2.06 (1 = promedio; 4 piezas) |
| 18:30 | 2026-12-25-7 | de-que-barrio | probar | falta conocerlo (1 piezas medidas) |
| 20:30 | 2026-12-25-8 | sin-sufrir | rinde | rinde 1.09 (1 = promedio; 9 piezas) |
| 22:00 | 2026-12-25-4 | se-termina | probar | falta conocerlo (2 piezas medidas) |

## 2026-12-26

| Turno | Archivo | Molde | Para qué | Por qué |
|---|---|---|---|---|
| 08:00 | 2026-12-26-3 | se-termina | probar | falta conocerlo (2 piezas medidas) |
| 12:30 | 2026-12-26 | sin-sufrir | rinde | rinde 1.08 (1 = promedio; 9 piezas) |
| 15:30 | 2026-12-26-6 | de-que-barrio | probar | falta conocerlo (1 piezas medidas) |
| 18:30 | 2026-12-26-7 | gratis-y-bueno | rinde | rinde 1.97 (1 = promedio; 5 piezas) |
| 20:30 | 2026-12-26-8 | ciudad-numeros | rinde | rinde 1.18 (1 = promedio; 10 piezas) |
| 22:00 | 2026-12-26-4 | barrio-que-no | rinde | rinde 1.04 (1 = promedio; 2 piezas) |

## Pruebas

- **gratis-finde-con-eventos** (abierta, del 2026-12-29 al 2027-01-11): Los «gratis este finde» con eventos reales llegan a mucha más gente que una pieza común. Cambio: «Gratis y bueno» con el gancho «gratis este finde» y un evento gratis de la agenda por día ("evento": "<id>"). Sin piezas medidas todavía.
