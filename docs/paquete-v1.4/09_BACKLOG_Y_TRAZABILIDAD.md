# 09 — Backlog inicial y trazabilidad

Cada item es candidato, no autorización para ejecutarlo. IDs sirven para issues/PRs. Un issue ejecutable debe referenciar ID, especificación y criterios. Dependencias explícitas.

## Requisitos

### Producto/UX
- **HAG-001 Landing visitante** — Como pareja, quiero entender qué hace HAGAMOS y probar sin registrarme. Aceptación: beneficio y CTA visibles, un ejemplo real, sin modal signup, responsive y links legales solo cuando existan.
- **HAG-002 Configurador** — Como pareja, quiero decir tiempo, presupuesto, energía y casa/salida. Aceptación: máximo 4 decisiones, saltar con “Sorpréndannos”, conservar respuestas atrás, no pedir identidad/ubicación.
- **HAG-003 Recomendación** — Como pareja, quiero hasta tres opciones adecuadas. Aceptación: reglas duras según 04_ARCH; diversidad; pool insuficiente honesto; evitar repetidas.
- **HAG-004 Detalle** — Como pareja, quiero entender esfuerzo/costo/instrucciones antes de elegir. Aceptación: tiempo, costo obligatorio/optativo, pasos, variantes, consentimiento y setting.
- **HAG-005 Guardadas local** — Como pareja, queremos guardar ideas en este dispositivo. Aceptación: estado, persistencia/migración, fallback y clear local; UI explica no sincroniza.
- **HAG-006 Hecha/feedback** — Queremos marcar completada y dar feedback opcional. Aceptación: cero presión, sin preguntas íntimas, no se publica reseña automáticamente.
- **HAG-007 Compartir** — Queremos compartir una idea. Aceptación: Web Share/copy fallback; no añade datos personales; mensaje accessible.
- **HAG-008 Cuenta** (Fase 2) — Quiero guardar/sincronizar entre dispositivos. Aceptación: solo tras aprobación proveedor/presupuesto/privacy; signup/login/reset/verify/logout completos.
- **HAG-009 Espacio pareja** (Fase 2) — Queremos una colección compartida consentida. Aceptación: invitación segura; aceptación bilateral; private history individual; unlink.

### Marca/contenido
- **HAG-010 Design tokens** — Tokens CSS iguales a manual; verificación contraste y snapshots.
- **HAG-011 Brand assets** — Presentar logo bocetos, no final hasta aprobación; SVG, wordmark, isotipo, favicon cuando autorizado.
- **HAG-012 Content schema** — JSON validado; drafts no renderizar a usuarios; revisión humana.
- **HAG-013 Seed library** — Completar target 60 tras revalidar pluralidad/variación/seguridad; PR editorial; no auto publish.

### Calidad/operación
- **HAG-014 CI** — lint, typecheck, unit, schema, build; lockfile; sin secrets.
- **HAG-015 A11y** — teclado, focus, zoom, reduced motion, contrasts, screen reader smoke test.
- **HAG-016 Privacy** — no external analytics MVP; no PII in logs; local storage transparent.
- **HAG-017 Agent** (futura) — solo tras gates documento 07, issue marcado y PR humana.

## Dependencias

HAG-001/002 dependen de aprobación de wireframes/visual; HAG-003 depende schema y catálogo; HAG-004/005/006/007 dependen modelo motor; HAG-008/009 dependen necesidad validada y decision gate; HAG-011 depende aprobación marca/legal; HAG-017 depende CI/repo/limits.

## Definition of ready para issue

- Un solo resultado verificable.
- Hito y archivos/rutas permitidos.
- 3–6 criterios testables.
- Dependencias completadas.
- No necesita credenciales ni gasto no aprobado; si sí, bloquear issue.
- No contradice decisiones pendientes.
