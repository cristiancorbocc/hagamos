# HAGAMOS — Paquete canónico de proyecto para Claude

**Versión:** 1.4 · 2026-11-04 · Nombre de trabajo provisional, no despejado legalmente.

## Objetivo

Construir una web responsive para parejas que quieren salir de la rutina con ideas compartidas. Invitado-first. Sin IA en runtime, cuentas o servicios pagos en MVP.

## Primero leer

1. `CLAUDE.md`.
2. `00_CLAUDE_AUTONOMOUS_BUILD.md`: mandato delegado para construir el MVP completo en local sin esperar aprobaciones por hito, y límites de acciones externas.
3. `DECISIONES_PENDIENTES.md`.
4. Los docs de producto/UX/arquitectura/modelo/QA/contenido que correspondan a la tarea.

## Archivos

- `00_CLAUDE_AUTONOMOUS_BUILD.md`: instrucciones de ejecución end-to-end.
- `01_PRODUCTO.md`: visión, audiencia, alcance y requisitos de producto.
- `02_MARCA.md`: identidad visual/voz; todo provisional hasta aprobación.
- `03_UX_UI_FLOWS.md`: pantallas, navegación, accesibilidad y auth futura.
- `04_ARQUITECTURA_Y_SEGURIDAD.md`: arquitectura, modelo, seguridad y privacidad.
- `05_QA_ACEPTACION.md`: criterios de calidad.
- `06_ROADMAP_Y_COSTOS.md`: fases y costos.
- `07_AGENTE_DE_MEJORAS.md`: propuesta futura de agente; no ejecuta.
- `08_CONTENIDO_EDITORIAL.md`: revisión editorial y contenido seguro.
- `09_BACKLOG_Y_TRAZABILIDAD.md`: issues sugeridos y dependencias.
- `10_SKILLS_CLAUDE.md`: ocho skills Claude Code incluidas.
- `11_REQUISITOS_NO_FUNCIONALES.md`: rendimiento, navegadores, operación y PWA.
- `12_RESEARCH_PLAN.md`: plan de investigación; no implica entrevistas realizadas.
- `13_MOTOR_Y_MODELO.md`: schema y reglas determinísticas del selector.
- `14_AUDITORIA_Y_HUECOS.md`: auditoría de estado real del proyecto.
- `15_INFRAESTRUCTURA.md`: arquitectura de infraestructura propuesta y gates externos.
- `DECISIONES_PENDIENTES.md`, `DECISIONS_TEMPLATE.md`: decisiones/propuestas.
- `RELEASE_CHECKLIST.md`: gates de release.
- `.claude/skills/<nombre>/SKILL.md`: ocho project skills, algunas manual-only.
- `prompts/`: prompts por tarea; `00_ARRANQUE.md` ahora ordena construir, no limitarse a analizar.
- `content/missions_seed.json`: seis borradores no publicables.
- `brand/tokens.json`, `brand/brand_board.svg`: tokens/boceto, no diseño final.
- `package.json.template`: ilustrativo, no ejecutable.
- `policies/`: borradores legales, no publicar.

## Alcance de la delegación

El creador pidió que Claude haga todo lo que técnicamente pueda. Construcción local, decisiones reversibles, tests, documentación y archivos de CI quedan delegados; Claude debe avanzar sin preguntar por cada hito. Esto **no** concede acceso a Drive privado, cuentas, credenciales ni autoriza compras, conexión de proveedores, exponer previews públicamente, publicar o desplegar producción. Ver el mandato de ejecución integral.

## Defaults principales

React+Vite+TypeScript, UI estática, GitHub privado/Cloudflare Pages propuestos pero aún no conectados; JSON, selección local determinística, storage local transparente; sin DB/auth/API/pagos/analytics/GPS/email/push/IA runtime.

## Estado

La documentación no es una app. Claude debe construirla en el repo/workspace al que tenga acceso. Si los archivos no están allí, el usuario debe cargar el ZIP en el entorno de Claude Code. El ZIP privado de Drive no da acceso automáticamente. HAGAMOS es nombre de trabajo; el contenido seed es draft; legal/branding requieren aprobación antes de público.
