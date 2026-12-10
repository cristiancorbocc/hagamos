---
name: pre-deploy-security-gate
description: Use before every Che, hagamos push or deploy that changes code, dependencies, headers, workflows or downloaded media: runs the security gate (leaked secrets in git and dist, dependency CVEs, security headers, security.txt per RFC 9116, live production headers) and lists what blocks.
---

# Control de seguridad antes de publicar

## Comandos
```
npm run check                       # ya incluye: npm run seguridad -- --sin-red
npm run seguridad                   # + npm audit (fallas altas o críticas bloquean)
npm run seguridad -- --prod         # + compara las cabeceras reales de www.chehagamos.com
npm run seguridad -- --historial    # + secretos en todo el historial de git (auditoría completa: skill security-audit)
```
Desde el 06/12/2026 también frena workflows sin `permissions:`, con `pull_request_target`/`workflow_run` o con
`${{ github.event.* }}` interpolado, y claves de Firecrawl (`fc-…`). Desde el 10/12/2026 (auditoría SEG-02 y SEG-04):
checkouts sin `persist-credentials: false`, el token de Actions en el `env:` del job o en un paso que corre `npm ci`,
`npx` o `pip install`, pip sin versión fija, y `npm audit` también en `remotion/` (tiene su propio lockfile).

CI corre `npm run seguridad` en cada push (`.github/workflows/ci.yml`).

## Qué revisa (`scripts/security/gate.mjs`)
1. **Secretos**: en todo lo que está en git y en `dist/`, con los formatos de Google, GitHub, OpenAI/Anthropic,
   Slack, AWS, Meta, TikTok y claves privadas. Archivos prohibidos: `.env*`, `.pem`, `credentials.json`, cuentas de
   servicio. Nunca imprime el secreto: solo archivo, línea y tipo.
2. **Cabeceras** de `dist/_headers`: CSP sin `unsafe-inline`/`unsafe-eval` en scripts, `object-src 'none'`,
   `frame-ancestors`, `base-uri`, `nosniff`, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy` (y HSTS
   cuando esté activado).
3. **security.txt** (`/.well-known/security.txt`, RFC 9116): `Contact` y `Expires` futuro y a menos de un año.
4. **Dependencias**: `npm audit`; altas o críticas bloquean, moderadas avisan.

## Si encuentra un secreto
1. No lo copies en ningún lado (ni en el chat, ni en un commit, ni en la bitácora).
2. Avisale al dueño con una línea "👤 Para el dueño: rotar <tipo de clave>": la clave se da por filtrada aunque se
   borre (queda en el historial de git). Rotarla es del dueño.
3. Sacala del archivo, pasala a GitHub Secrets (la carga el dueño) y volvé a correr el control.

## Dependencias
- Nada de dependencias nuevas sin necesidad; preferir la plataforma (Node y el navegador) a un paquete.
- Versiones fijas en `package-lock.json`; `npm ci` en CI.
- `npm audit fix` sin `--force` primero; un salto de versión mayor se prueba con `npm run check` y un render real.

## Renovar security.txt
Vence una vez por año (`Expires`): el control avisa antes. Se renueva cambiando la fecha en su generador.
