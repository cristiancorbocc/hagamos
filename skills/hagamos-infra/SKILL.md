---
name: hagamos-infra
description: Use when preparing or changing HAGAMOS repository, hosting, CI/CD, local environments, domains, budgets, backups, or deployment configuration.
---

# HAGAMOS infrastructure skill

Read `00_CLAUDE_AUTONOMOUS_BUILD.md`, `15_INFRAESTRUCTURA.md`, `DECISIONES_PENDIENTES.md`, and `RELEASE_CHECKLIST.md` as needed.

## Current MVP default
- Private GitHub repo, React + Vite + TypeScript static app.
- Cloudflare Pages candidate for static hosting/previews, only after terms and owner permission confirmed.
- Static JSON, deterministic local recommendations, local-only storage.
- No DB, API, auth, payments, analytics SDK, AI runtime, email/push, custom domain or autonomous agent for MVP.

## Delegated work
The user authorized Claude to do all work technically possible without pausing at every milestone. Prepare local configuration, CI workflow, README, deployment instructions, security settings proposals, build scripts and a no-secret dry run. Do not wait for approval for reversible repository-local work.

## Account/cost/deployment gates remain
This delegation does not identify account ownership or authorize OAuth, account creation, billing, purchases, granting permissions, push/merge, preview exposure or public production release. Before an external action, finish offline work and ask only for the specific necessary approval. Explain provider, scope, possible cost, visibility, data access and reversibility. Never request password/card/token in chat; let the provider's own consent flow handle credentials.

## Checklist
1. Inspect current repo and `git status`; preserve changes.
2. Build/verify local app and CI with no secrets.
3. Check official current terms/pricing/limits before a proposed connection; cite URLs and date.
4. Draft least-privilege provider setup and clear deployment/rollback instructions.
5. Separate `preview` approval from `production` approval; never deploy production without explicit approval.
6. Report actual vs proposed setup precisely.
