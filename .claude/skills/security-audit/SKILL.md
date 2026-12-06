---
name: security-audit
description: Use for a full security audit of the public Che, hagamos repo — secrets across the WHOLE git history (all branches), GitHub Actions workflows (least-privilege permissions, risky triggers, secrets handling, script injection) and the security gate — when the repo visibility changes, a new secret or API is added, a workflow is created or edited, or monthly. For the quick check before each push use pre-deploy-security-gate; for headers and HTML input use appsec-hardening-guardian.
---

# Auditoría de seguridad del repo público

Creada el 06/12/2026 (pedido del dueño: "blindaje de repositorio público"). El repo es **público**: todo lo que
alguna vez se commiteó se ve, aunque después se haya borrado. Primero auditar y reportar; recién después tocar.

## Orden fijo

1. **Historial completo de git** (todas las ramas, no solo el último commit):
   ```
   npm run seguridad -- --sin-red --historial
   ```
   Recorre `git log --all -p` en streaming (los binarios no se leen) con los patrones de `SECRET_PATTERNS` de
   `scripts/security/gate.mjs`. Saltea los `*.test.*` y el propio `gate.mjs` porque traen patrones de ejemplo.
   Además, una pasada manual barata:
   ```
   git log --all --name-only --format= | sort -u | grep -iE '(^|/)\.env|credentials|\.pem$|\.p12$|service-account'
   ```
   Lo único esperable es `.env.example` (todas las claves vacías).
2. **Workflows** (`.github/workflows/*.yml`), uno por uno:
   - `permissions:` declarado arriba en **todos**. Por defecto `contents: read`; `contents: write` solo en los
     robots que commitean (agenda, analytics, guardián, redes, semanal, banco libre). Nunca `write-all`.
   - Triggers: nada de `pull_request_target` ni `workflow_run` (corren código ajeno con secretos). `pull_request`
     está bien porque no recibe secretos.
   - Secretos: solo en el `env:` del **paso** que los usa, nunca en `env:` del job o del workflow, nunca impresos
     (`echo`, `set -x`). Nada de `${{ github.event.* }}` ni `${{ github.head_ref }}` dentro de `run:` (pasarlos por
     `env:`).
   - Actions de terceros: solo `actions/*` oficiales. Si se suma otra, fijarla por SHA completo.
   - `GH_SECRETS_TOKEN` (renueva tokens de redes en `redes.yml`): tiene que ser un token *fine-grained* de este repo
     con permiso **solo** "Secrets: write". Lo revisa el dueño en GitHub; nunca pedirlo por chat.
   El control automático (`workflowProblems` en `gate.mjs`) frena workflows sin `permissions:`, con triggers
   riesgosos o con datos del evento interpolados; lo demás es revisión a ojo.
3. **Control completo con red**: `npm run seguridad` (secretos en archivos actuales y `dist/`, cabeceras,
   `security.txt`, `npm audit`). Con `-- --prod` compara las cabeceras reales de www.chehagamos.com.
4. **Reporte antes de tocar**: lista de hallazgos con archivo, severidad (bloquea / mejora) y arreglo propuesto.
   Nunca imprimir un secreto entero: solo archivo, línea, commit corto y tipo.

## Si aparece un secreto en el historial

1. **Rotarlo ya** en el proveedor (lo hace el dueño: cuentas y claves son suyas). Borrarlo del historial no alcanza:
   el repo es público y pudo quedar copiado.
2. Cargar la clave nueva solo en GitHub → Settings → Secrets y en `.env` local.
3. Reescribir el historial (`git filter-repo`) solo con aprobación explícita del dueño: rompe los clones de las otras
   sesiones.

## Claves nuevas

Cada servicio nuevo: nombre vacío en `.env.example` (`KEY=`), patrón en `SECRET_PATTERNS` con su test en
`src/security/gate.test.ts`, y una línea en `CLAUDE.md` → Seguridad. Ejemplo: `FIRECRAWL_API_KEY` (06/12/2026).

## Bitácora

- 06/12/2026: primera auditoría completa con el repo público. 433 commits de todas las ramas: cero secretos.
  12 workflows: `buscadores.yml` no declaraba `permissions:` (corregido a `contents: read`); sin
  `pull_request_target`, sin inyección de eventos, secretos siempre a nivel de paso.
- 06/12/2026 (dueño): `GH_SECRETS_TOKEN` fine-grained solo de `hagamos` con Secrets: read/write; Workflow
  permissions del repo en "Read"; cero tokens clásicos. Único otro token: `reloj-redes` (Worker de Cloudflare).
