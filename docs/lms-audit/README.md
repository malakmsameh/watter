# LMS Feature Inventory (Discovery Only)

**Inspection date:** 2026-12-20  
**Workspace/branch:** `C:\Users\Orange\Desktop\flute`, `ui/ux`  
**Scope:** Source inspection of the current React/Laravel project, current route table, schema migrations/models, Redux/i18n/auth/realtime integration, and existing test inventory. No application code, tests, or database were modified for this inventory. These documents are additive under `docs/lms-audit/`.

## Documents

1. [Complete feature inventory](01-feature-inventory.md)
2. [Frontend pages and interactions](02-frontend-page-inventory.md)
3. [Backend/API, controllers, models, and schema](03-backend-api-inventory.md)
4. [Roles and permissions matrix](04-role-permissions.md)
5. [Business rules and uncertainties](05-business-rules.md)
6. [Current UI/UX rules and standards](06-ui-ux-standards.md)
7. [Feature implementation status](07-feature-status.md)
8. [Future verification checklist](08-testing-checklist.md)

## Evidence policy

- A route or component in source establishes that code exists, not that its complete workflow succeeds.
- Automated tests listed in `08-testing-checklist.md` provide test coverage evidence, not proof of a live browser flow.
- The recent local browser check verified role dashboards/navigation and the two-way live chat for an enrolled student. It did not inspect every route.
- No fresh full suite was run for this discovery-only task. Existing latest recorded run: Laravel **73 passed / 1 skipped**, frontend lint/build and `test:learning` passed. The skip is the opt-in local Ollama/Qwen integration test; Ollama was unavailable during that check.
- “Needs manual verification” is used wherever the available evidence is only code inspection or test files.

## Important current-state finding

The actual application is currently **Arabic-only**, despite a still-present unused `en.json`: `frontend/src/i18n.js` exposes only `supportedLocales = ['ar']`, and both `App.jsx` and `main.jsx` force `<html lang="ar" dir="rtl">`. A migration named `force_arabic_locale_for_existing_accounts` and locale feature tests also reflect Arabic-only behavior. Do not infer an English switcher from old docs or translation files.
