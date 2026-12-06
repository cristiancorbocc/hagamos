# 10 — Skills recomendadas para Claude Code en HAGAMOS

## Qué es una skill

En Claude Code, una project skill es una carpeta con `SKILL.md` y YAML frontmatter que incluye `name` y `description`; Claude la puede cargar cuando hace falta o el usuario invoca `/nombre`. Las project skills viven dentro del repo en `.claude/skills/<skill-name>/SKILL.md`. Son instrucciones contextuales, no permisos ni código ejecutable. La documentación oficial recomienda skills para procedimientos que no deben cargar en cada prompt, lo que ayuda a mantener `CLAUDE.md` corto.

Docs oficiales consultadas el 4-11-2026: [Skills in Claude Code](https://code.claude.com/docs/en/skills). Verificar versión instalada; funciones pueden cambiar.

## Ocho project skills incluidas

| Invocación | Cuándo usarla | Control |
|---|---|---|
| `/hagamos-product` | Alcance, features, roadmap, requisitos | Consultar solo docs/secciones relevantes |
| `/hagamos-brand` | Naming, identidad, tokens, voz, copy | Marca sigue provisional hasta aprobación/legal clearance |
| `/hagamos-ux-ui` | Pantallas, navegación, signup/login, accesibilidad | No auth en MVP; pruebas responsive obligatorias |
| `/hagamos-content` | Proponer, clasificar o revisar ideas | Solo drafts; publicación requiere aprobación humana |
| `/hagamos-engineering` | Código, motor, storage, arquitectura | Sin servicios/costos no aprobados |
| `/hagamos-qa` | Tests, bugs, accesibilidad, release | Reportar pruebas reales, no asumir pass |
| `/hagamos-infra` | Repo, hosting, CI/CD, costos, dominios, deploy | `disable-model-invocation: true`, manual-only, sin permiso externo |
| `/hagamos-agent-ops` | Agente programado, límites, permisos, PRs | `disable-model-invocation: true`, no correr sin gates aprobados |

### Cómo usar

Las skills de producto/brand/UI/content/engineering/QA se invocan cuando la tarea lo requiere o Claude las considera pertinentes según descripción. Infra y agent ops son manual-only, para evitar ejecuciones espontáneas. Aun siendo manuales, escribir `/hagamos-infra` **no es aprobación** de abrir cuenta, conectar repo o desplegar. Seguir todas las aprobaciones del documento 15.

## Funciones/skills integradas de Claude Code útiles

La instalación puede ofrecer comandos integrados como `/run`, `/verify`, `/debug`, `/code-review`, `/doctor` y `/claude-api`; confirmar disponibilidad con `/help` y docs actuales. Usar `/claude-api` solo si en el futuro la app realmente integra la API de Claude; el MVP no debe hacerlo.

- `/run`: ejecutar app local según README y scripts reales; no inventar variables de entorno.
- `/verify`: verificar cambios en la app, además de pruebas.
- `/debug`: reproducir un bug específico antes de editar.
- `/code-review`: revisión del diff, complemento y no sustituto de revisión humana.
- `/doctor`: revisar salud de instalación/configuración; no aceptar cambios sugeridos sin autorización.
- `/claude-api`: fuera de MVP.

## No dar permisos generales

No otorgar automáticamente deploy/producción, auto-merge, escritura directa a main, compras/billing, secrets de prod, DB con datos reales, envío de comunicaciones, publicación de contenido, ni loops/agentes ilimitados. Las skills no restringen permisos del sistema: configurar permisos técnicos aparte y conservar aprobación humana.

## Instalación

Extraer ZIP v1.3 en la raíz del repo privado. Debe quedar `CLAUDE.md` y:

```text
.claude/skills/
  hagamos-product/SKILL.md
  hagamos-brand/SKILL.md
  hagamos-ux-ui/SKILL.md
  hagamos-content/SKILL.md
  hagamos-engineering/SKILL.md
  hagamos-qa/SKILL.md
  hagamos-infra/SKILL.md
  hagamos-agent-ops/SKILL.md
```

Iniciar sesión Claude Code en ese repo; revisar `/help` y comprobar que se reconocen las skills. No instalar globalmente. Si la sesión ya estaba abierta, consultar método de recarga de la versión instalada.

## Eficiencia de contexto/créditos

- `CLAUDE.md` lleva reglas invariantes cortas; procedures en skills bajo demanda.
- Cada skill remite a docs canónicos; no duplicar todo el manual.
- Una tarea observable por prompt, con 3–6 acceptance checks.
- Pedir solo los archivos/secciones necesarios; logs recortados y sin PII.
- No pedir “construí toda la app”; usar prompts de hito.
- No reabrir decisiones aprobadas sin evidencia nueva.
- Limitar loops: si falla dos veces, parar, reportar hipótesis y pedir decisión.
- Skills no sustituyen tests o revisión humana. Actualizar `SKILL.md` cuando la fuente canónica cambie.

## Validación del paquete

Frontmatter probado a nivel de texto: ocho skills con `name` y `description`, nombres kebab-case <=64 caracteres. No se probó su carga en la cuenta/versión real de Claude Code; se debe confirmar allí.
