---
name: hagamos-ux-ui
description: Use when designing or implementing HAGAMOS screens, navigation, onboarding, sign-up/login, couple invitations, responsive behavior, accessibility, or interaction states.
---

# HAGAMOS UX/UI skill

Read `03_UX_UI_FLOWS.md`, relevant brand tokens in `02_MARCA.md` and `brand/tokens.json`, and applicable acceptance checks in `05_QA_ACEPTACION.md`.

## Mandatory UX rules
- First value without signup; don't display nonfunctional login/account affordances in MVP.
- One primary action per view; retain inputs on back; mobile-first, responsive.
- Provide complete empty/loading/error/success/disabled/focus states.
- No interactions rely on hover, color alone, drag, or animation.
- Individual history is private; couple-shared data requires bilateral opt-in.
- Signup/login only when a real approved sync feature exists; preserve user task through auth redirect.
- Never force sharing or completing an idea; allow pass/adapt.

## Workflow
1. Map user intent and route/state.
2. Inspect existing components and current design; don't rewrite unrelated UI.
3. Define mobile wireframe/state table before substantial changes.
4. Implement component states and accessible semantics.
5. Run keyboard/viewport/reduced-motion checks, capture screenshots at 360/390 and desktop. Test real behavior, not screenshot alone.
6. Report any flow untested due to missing environment.

## Auth checks when in scope
Email/password or magic-link only per approved provider decision; labels/autocomplete; generic anti-enumeration errors; loading/rate-limit; verify/recovery/expiry/logout; no tokens in localStorage; no auth without privacy/terms and creator approval.
