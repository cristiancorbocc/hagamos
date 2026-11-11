# 07 — Agente programado de mejoras (diseño seguro)

## Qué significa “24/7”

No significa mantener Claude en ejecución permanente. Significa una tarea programada que revisa backlog en días/horarios establecidos, y corre solo si hay issue aprobado. Puede ejecutarse 1 vez semanal al principio. Requiere repositorio, runner, token acotado y (si usa modelo externo) API con costo; una suscripción personal interactiva no debe suponerse como backend permanente.

La recomendación de infraestructura de MVP es GitHub Actions básico para CI, no para agente autónomo. Revisar `15_INFRAESTRUCTURA.md` para cuotas/costos actuales.

## No implementar hasta

- Core MVP completo y CI estable.
- Repo privado, branch protection, test suite y PR process.
- Issues con acceptance criteria y labels.
- Presupuesto máximo mensual y por corrida aprobados.
- Proveedor, permisos, retención/logging y secretos definidos.

## Flujo

1. Schedule lee backlog solo; selecciona máximo un issue label `agent-ready` con criterios completos.
2. Runner efímero aislado clona repo, no lee production secrets ni datos de usuario.
3. Proporciona CLAUDE.md, secciones relevantes docs, issue y archivos necesarios, no repo completo.
4. Una tarea, una rama aislada; cambios acotados; no modificar workflows, auth, billing, policies, secrets, permissions o main.
5. Ejecuta lint/typecheck/unit/build y scanners aprobados.
6. Abre PR, nunca merge/deploy; resume pruebas, diff, supuestos, posibles riesgos y gasto.
7. Persona revisa, aprueba, mergea y controla deploy.
8. Si faltan requisitos o falla 2 veces, frena y solicita definición; no auto-loop.

## Tareas aptas iniciales

- Añadir tests sobre issue concreto.
- Corregir una falla de accesibilidad reportada.
- Corregir copy o error UI pequeño.
- Mejorar una misión draft en PR que requiere revisión editorial.
- Actualizar documentación debido a decisión ya aprobada.

## Tareas no automatizables sin aprobación y revisión especializada

- Merge, deploy, auth/RLS/privacidad, pagos, precio, facturación, legal copy, manejo/borrado de PII, publicación de misión, comunicaciones a usuarios, compra de servicio, cambios a instrucciones/seguridad del agente.
- El agente nunca se modifica sus propios guardrails o permiso.

## Guardrails técnicos

- CI token least privilege; preferir GitHub App/GITHUB_TOKEN restringido; permisos explícitos mínimos, sin admin.
- Branch protection; PR obligatoria; revisión humana obligatoria; sin auto-merge.
- No secrets de prod en runners con PR externa. No procesar código no confiable con secrets.
- Timeout fijo, concurrencia 1, máximo una PR por run, presupuesto/call count cap, rate limits.
- Deduplicar issue/run; loguear issue, prompt version, modelo, coste aproximado y exit status, no PII/secrets.
- Kill switch de workflow + revocación de token + límite de facturación.
- Datos sintéticos; sandbox; no ejecutar migraciones sobre prod.
- Escaneo de dependencias/licencias antes de añadir paquete; no instalar package sin justificar.
- Alerts si gasto > cap o job falla repetidamente.

## Cadencia/costo

Empezar manual `workflow_dispatch`, luego semanal; no schedule diario hasta demostrar calidad/costo durante 4 semanas. Presupuesto fijo mensual máximo definido antes del primer uso; si API ofrece hard budget usarlo, más guardrail en workflow. Al llegar cap, el agente se apaga y abre issue, no sigue.

## Criterios de aceptación

- Ninguna ejecución altera main ni producción.
- Cada cambio aparece como PR con tests y reviewer humano.
- Acceso a secrets de producción = ninguno.
- Máximo de ejecución, gasto y concurrencia establecidos.
- Kill switch probado.
- Fallos y tareas ambiguas terminan en stop, no loop.
- Proveedor y condiciones oficiales verificados y aprobados.
