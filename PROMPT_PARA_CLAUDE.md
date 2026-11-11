# Prompt único para iniciar la construcción integral de HAGAMOS

Pegá este texto en Claude Code una vez que abras el repositorio que contiene el paquete:

```text
Leé CLAUDE.md y 00_CLAUDE_AUTONOMOUS_BUILD.md. El creador me delegó hacer todo lo que técnicamente pueda: no te limites a resumir, planificar o esperar aprobación por cada hito. Inspeccioná el repositorio y git status; preservá todo trabajo existente. Usá los defaults documentados y construí el MVP completo en local: React+Vite+TypeScript, web estática, catálogo JSON, recomendador determinístico, flujo sin registro, detalle, guardar/hecha, lista local, compartir/copy, borrar datos, estados accesibles y responsive. Agregá README, lockfile, CI sin secretos y pruebas. Corré lint, typecheck, tests, build y las pruebas visuales que permita el entorno; corregí lo que falle. No crees cuentas, conectes GitHub/Cloudflare, introduzcas billing, compres dominio, hagas push/merge/deploy ni publiques; esas son puertas externas, no bloquean el trabajo local. Los seeds existentes quedan drafts; no afirmes despeje de marca ni legal. Cuando termines, reportá exactamente qué construiste, archivos, comandos/resultados reales, cómo correrlo, límites y la lista mínima de permisos externos para preview y producción. Si el paquete no está en este repo/workspace, decímelo con claridad: el Drive es privado y no te da acceso automático.
```

El ZIP debe estar descomprimido en la raíz del repositorio para que Claude Code detecte `CLAUDE.md` y `.claude/skills/`. El prompt no crea permisos ni concede acceso a servicios externos.
