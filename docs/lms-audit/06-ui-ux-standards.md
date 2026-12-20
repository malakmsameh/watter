# 6. Current UI/UX Rules and Standards

This describes the current implementation and sets practical consistency rules for later work; it does not redesign pages.

## Current design direction

- WATTAR visual identity is the source design direction: warm ivory/green palette, dark ink, bright lime accent, rounded cards/controls, logo and musical imagery.
- Shared CSS tokens and styles are mostly in `index.css`, `App.css`, `dashboard.css`, `workspace/workspace.css`, `courses/*.css`, role CSS and `learning/learning.css`.
- Arabic font assets exist (`wattar-arabic.woff2`, `wattar-inter.woff2`); Inter asset is used in learning surface. Font usage is not fully uniform across every area.
- Theme toggle supports light/dark appearance and persists theme in localStorage.
- Main layouts are distinct for public, student, instructor and admin, with role-specific navigation.

## Locale and direction

- Current operational policy: Arabic only. Set document `lang="ar"` and `dir="rtl"`; use Arabic copy, locale-aware numeric/currency/date formatting, and right-aligned content where appropriate.
- Do not expose a nonfunctional English control. `en.json` exists but is currently inactive.
- Direction-sensitive icons, progress indicators, pagination, charts, form field icons and back/forward arrows must be checked in RTL.
- If bilingual support is re-enabled later, use per-language strings and consistently switch `lang`, `dir`, date/number formatting, API locale and account preference together.

## Component and interaction consistency rules

- Use shared button styles for primary, secondary/soft, outline, destructive and text actions. Every action needs hover/focus/disabled/loading feedback and an accessible name.
- Forms use visible labels, appropriate `required`/type/max length, inline server validation and preserved values on failure. Put errors next to affected fields where possible; use an alert summary for request failure.
- Dialogs must have a title, `role=dialog`, `aria-modal=true`, accessible close control, predictable Escape/overlay behavior, focus management and scroll containment. Confirm destructive actions.
- Cards use consistent title/meta/action hierarchy and become full-width/stacked on small screens; horizontal carousels need keyboard-accessible controls and visible scroll affordance.
- Tables need semantic headers and an intentional mobile presentation (scroll region or stacked rows); prevent page-wide horizontal overflow.
- Navigation must be role-filtered and consistent between desktop sidebar/header, narrow hamburger/drawer, and student mobile bottom navigation. Logo and current role identity should persist across pages.
- Loading and error states use `role=status` / `role=alert`; empty states explain next step; success is visible and operation-specific. Avoid indefinite spinners.
- Maintain real course/student content and display course/instructor locale fallback consistently; do not leak untranslated metadata unintentionally.

## Responsive guidance to use in future QA

- Test at 1440×900 desktop, 1024×768 tablet landscape, 768×1024 tablet portrait, 390×844 and 320×720 narrow mobile (adjust to project device targets).
- No horizontal page scroll at viewport widths; constrain tables and lesson boards to their own scroll region.
- At narrow widths use a top hamburger menu rather than rendering desktop sidebar links offscreen. Ensure drawer closes on navigation and touch targets remain usable.
- Course cards should reflow from multi-column grid to one/two columns based on width; discovery carousels should remain deliberately horizontal without expanding page width.
- Modals must fit viewport height with internal scrolling and sticky/visible primary action.
- Piano keys and guitar fretboard may use internal horizontal scrolling but must keep controls and labels visible and operable by touch.

## Accessibility and consistency checks

- All controls keyboard reachable with visible focus; forms have labels; icons decorative unless named; color is not the only status cue.
- Buttons and links must do one clear thing; destructive and state-transition actions should state result.
- Arabic typography line height and mixed Latin tokens (emails, URLs, currency, music notation) need bidi-safe rendering.
- Apply identical shell/header/brand/navigation rhythm across all three dashboards; active route clearly indicated.
- Reduce duplicate headings/repeated “performance” blocks and ambiguous labels only after confirming required analytics.
- Current implementation has some static English strings and mixed Arabic-English course/review content; Arabic-only strings should be audited independently of i18next coverage.
