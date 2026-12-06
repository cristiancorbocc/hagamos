---
name: hagamos-infra
description: Use when deciding or changing HAGAMOS repositories, hosting, CI/CD, domains, environments, budgets, provider accounts, backups, or deployment setup. Do not use for routine frontend implementation.
disable-model-invocation: true
---

# HAGAMOS infrastructure skill — manual invocation only

Read `docs/paquete-v1.4/15_INFRAESTRUCTURA.md`, `docs/archivo/DECISIONES_PENDIENTES.md`, and `RELEASE_CHECKLIST.md`. This skill does not grant authorization to create accounts, connect repositories, buy domains, change billing, or deploy.

## Current recommended MVP architecture
- Private GitHub repository.
- React + Vite + TypeScript static SPA.
- Cloudflare Pages as static hosting candidate with previews, only after owner authorization and commercial terms check.
- Static JSON catalog; local deterministic recommendation; guest-only local storage.
- No DB, API, runtime AI, auth, payments, analytics SDK, email, push, custom domain, or automated agent in MVP.
- GitHub Actions basic lint/typecheck/test/build; no secrets.

## Before any provider/account/deploy action
1. Confirm explicit creator approval for account, repo, scopes, provider connection, preview or production (separate approvals).
2. Check official current pricing, free limits, commercial terms, region, data processing, billing controls and exit/migration path; cite sources/date.
3. State fixed/variable costs, budget cap, alerts, access granted, scope, rollback, and what data is shared.
4. Stop if terms or costs are unclear. Do not click upgrade or enter billing details without approval.
5. For launch: only approved brand/domain, privacy/terms/support, CI and release checklist.

## Deployment guardrails
- `main` protected; preview PRs only after provider authorization; production deploy only after separate explicit approval.
- Never push to main, auto-merge, or run production migrations.
- No secrets for MVP; never expose env values in logs or client bundle.
- Never use production PII in CI; no third-party code with secrets.
- Confirm Pages limits/terms and GitHub Actions allowance at actual setup time; prices/terms can change.
- Vercel Hobby is not the default for commercial product due to noncommercial-use restriction documented by Vercel.

## Output
State current recommendation, alternatives, source links/date, expected cost scenarios, unresolved terms, approvals required, account/permissions requested, and exact steps; distinguish docs from actual setup. Never state a provider was connected or deploy occurred unless verified.
