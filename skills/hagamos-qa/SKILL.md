---
name: hagamos-qa
description: Use when validating HAGAMOS behavior, tests, release readiness, bug reports, accessibility, privacy, or regression risk.
---

# HAGAMOS QA skill

Read `05_QA_ACEPTACION.md`, relevant feature spec, and `RELEASE_CHECKLIST.md`. Verify actual behavior; do not infer passing from source inspection alone.

## Procedure
1. Classify severity/impact; identify environment and exact reproduction.
2. Map issue to acceptance criteria and affected flows.
3. Run narrow reproduction/tests; then relevant suite.
4. Check accessibility and viewport if UI affected; privacy/RLS if data/auth affected.
5. Inspect diff and logs for sensitive data or scope creep.
6. Report pass/fail with command, exact result, limitations, severity, and next action.

## Release gates
Never call release-ready when legal naming/privacy/terms/hosting costs/security/accessibility required by the release are unresolved. Do not publish/deploy, change permissions, merge, or create data without explicit approval.
