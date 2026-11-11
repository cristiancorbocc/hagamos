---
name: hagamos-engineering
description: Use when implementing HAGAMOS code, architecture, data persistence, recommendation engine, integrations, dependencies, deployment, or technical debt tasks.
---

# HAGAMOS engineering skill

Read relevant sections of `04_ARQUITECTURA_Y_SEGURIDAD.md`, `05_QA_ACEPTACION.md`, `DECISIONES_PENDIENTES.md`, and the task's product/UX sections. Inspect repo state first.

## Guardrails
- MVP uses deterministic local content; no LLM/API call in recommendation runtime.
- No new dependency/provider, auth, payments, analytics, location, notifications, migrations or deploy without approval and cost/data review.
- Minimal repo changes, TypeScript strict, validate content, lockfile preserved.
- Secrets stay in env/vault; no tokens in localStorage, logs, fixtures or prompts.
- No production data. No secrets available to untrusted jobs.

## Procedure
1. Check `git status`; don't overwrite uncommitted work.
2. Identify smallest relevant modules and criteria.
3. Write plan ≤5 steps; ask if blocker/cost/privacy decision unresolved.
4. Implement one task, avoid unrelated refactor.
5. Run targeted tests then required lint/typecheck/build; inspect diff for secrets/unintended files.
6. Report exact tests/results and untested areas. Never push/deploy unless explicitly approved.

## Completion checklist
Pure recommendation function where applicable; hard filters preserved; deterministic fallback; tests for duplicates/pool short; accessible UI; no unexpected deps/network calls; docs updated only when relevant.
