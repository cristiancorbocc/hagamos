---
name: hagamos-agent-ops
description: Use only when designing or operating the HAGAMOS scheduled maintenance agent, GitHub automation, PR permissions, run budgets, or kill switch. Never invoke for normal feature coding.
disable-model-invocation: true
---

# HAGAMOS agent operations (manual invocation only)

Read `docs/paquete-v1.4/07_AGENTE_DE_MEJORAS.md`, `docs/paquete-v1.4/06_ROADMAP_Y_COSTOS.md`, `docs/archivo/DECISIONES_PENDIENTES.md`, and security guidance before any work.

This skill is deliberately manual-only. The agent is not authorized until creator approves repo/provider, schedule, permissions, budget caps, secrets model, and kill switch. A proposal is not authorization.

## Required gate
- Confirm MVP CI, branch protection, isolated runner, PR review process.
- Confirm monthly and per-run hard caps and official current API/runner pricing.
- Confirm no production secrets and least-privilege token.
- Confirm one issue/one branch/one PR per run, bounded retries/timeouts, no auto-merge/deploy.
- Demonstrate kill switch and token revocation plan.

If any gate is missing, do not run or modify automation; provide gap report.

## Execution
Only process an explicitly labeled issue with complete acceptance criteria. Read minimum context; make bounded change on isolated branch; run tests; open PR for human review. Stop after two failed attempts or unclear requirements. Never modify its own guardrails, billing, auth, RLS, secrets, production workflow or legal content.

## Report
State whether this was a design-only review or actual run, issue/branch/PR if applicable, permissions, tests, estimated spend, gate status and anything awaiting approval. Never expose secret values.
