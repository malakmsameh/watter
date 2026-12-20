# Phase 2 — Functional and UI/UX QA Report

**Run date:** 2026-12-20  
**Branch:** `ui/ux`  
**Scope:** Read-only QA. No application source, migration, seeder, or test code was changed. One existing development student quiz attempt was created and submitted to verify persistence; it remains in the local development database.

## Executive result

The checked application workflows and the automated test suites passed. The highest-impact issue is the seeded quiz content: three different questions repeat the same generic prompt and the first answer is always correct. This makes a real quiz attempt meaningless even though the grading and persistence workflow works.

This is a **partial manual QA pass**, not a full sign-off for every page and every interaction. Some destructive/admin actions, email delivery, live payment, live audio output, and several responsive sizes were not exercised in the browser. Keep those items open for a later test-only pass before declaring all of Phase 2 complete.

## Test environment and checks

| Check | Result | Evidence |
|---|---|---|
| Current branch and working tree | `ui/ux`; tracked code clean | `git status --short --branch` showed only the pre-existing untracked `docs/lms-audit/` folder. |
| Migration state | Passed | `php artisan migrate:status`: all listed migrations are marked `Ran`. No migration/reset was run. |
| Laravel suite | Passed with one optional skip | `php artisan test`: **73 passed, 1 skipped, 775 assertions**. The skipped test requires `RUN_OLLAMA_INTEGRATION_TEST=1` and a local Qwen model. |
| Frontend lint | Passed | `npm run lint` exited 0. |
| Production build | Passed with warning | `npm run build` exited 0. Vite warns that the 771.57 kB minified JS chunk exceeds its 500 kB guidance. |
| Frontend learning workflow tests | Passed | `npm run test:learning`: desktop, mobile, discovery/reviews checks passed. |
| Browser console | No errors/warnings on observed practice page | Piano and guitar route console read returned `[]` for error/warn after interactions. This is not a whole-site console sweep. |

The PHP CLI also printed an Xdebug log-path warning because `c:/wamp64/logs/xdebug.log` is not writable. It did not fail the test suite and is separate from an application error.

## Browser routes and role checks

Observed in the running React app at `http://localhost:5173`, with Arabic selected and `lang="ar"`, `dir="rtl"`:

| Role / route | Result and interactions |
|---|---|
| Guest: `/`, `/courses`, `/courses/13` | Landing, catalog and a published course detail loaded. Catalog displayed 11 API-backed courses. Multiple instrument filters worked; selecting Piano and Oud returned courses matching the selected categories. |
| Guest: `/instructor/courses`, `/admin/courses`, `/student/home` | Direct navigation redirected to the corresponding role login page. |
| Student: `/student/home` | Loaded featured, popular and personalized course sections from the API. The mobile navigation exposed Home, Explore, Learning, Practice, attempts, payments, certificates, rewards, profile and logout. |
| Student: `/student/quizzes`, `/student/courses/13`, `/student/attempts/3`, `/student/history` | Quiz and lesson screens loaded. Answers autosaved; attempt submission required confirmation; the result and history displayed a persisted score of 30/30. |
| Student: `/student/payments`, `/student/certificates`, `/student/profile`, `/student/rewards` | Payments and certificates showed their empty states; rewards displayed a seeded badge. The profile page was visited but its final loaded state was not captured. |
| Student: `/student/practice` | Piano and guitar tabs, tuning/chord/technique controls and notes/frets were present. Piano key and guitar fret interactions were exercised; guitar displayed the selected note. Audio output itself could not be recorded in this session. |
| Instructor: `/instructor`, `/instructor/courses`, `/instructor/lessons`, `/instructor/quizzes`, `/instructor/students`, `/instructor/agenda`, `/instructor/settings` | Login succeeded. Dashboard and course library loaded four courses and two learners. Lessons/quizzes/students/agenda/settings routes rendered; course/lesson/quiz CRUD was not manually submitted in the browser. |
| Admin: `/admin`, `/admin/users`, `/admin/instructors`, `/admin/approvals`, `/admin/courses`, `/admin/payments`, `/admin/rewards`, `/admin/reports` | Login succeeded. Dashboard, user/instructor lists, review queue, courses and payments displayed seeded records. Review queue loaded one course and one instructor request after its initial loading state. Reward/report final loaded states were not captured. No destructive moderation action was submitted. |

### Responsive and RTL observations

- At **390×844**, the Arabic course catalog had `documentElement.scrollWidth === innerWidth` (390px); there was no horizontal page overflow. The instrument filter row scrolls inside its own horizontal strip.
- The mobile student menu opened and exposed all student destinations. A catalog screenshot was captured in the browser session; the page used the dark theme and remained within the viewport.
- Responsive testing at tablet and desktop sizes, plus 320px, was not repeated in this phase. Treat those sizes as **not verified in this run**.
- English LTR was not tested because the current product requirement is Arabic-only.

## Direct API authorization checks

Requests were sent directly to `http://localhost:8000` without a session:

| Request | Status | Expected interpretation |
|---|---:|---|
| `GET /api/v1/courses` | 200 | Public course discovery is accessible. |
| `GET /api/v1/courses/recommended` | 401 | Student-only recommendations require authentication. |
| `GET /api/v1/admin/dashboard-summary` | 401 | Admin API requires authentication. |
| `GET /api/v1/students/me/category-preferences` | 401 | Student preferences require authentication. |
| `GET /api/v1/quiz-attempts` | 401 | Quiz history requires authentication. |
| `GET /api/v1/conversations` | 401 | Private chat requires authentication. |
| `GET /api/v1/notifications` | 401 | Notifications require authentication. |
| `GET /api/v1/profile` | 401 | Profile API requires authentication. |

The Laravel feature tests additionally passed role/ownership checks for chat participants, course access, quiz authoring/attempts, certificates, admin moderation and student notifications. This run did not manually replay every endpoint as each authenticated role.

## Verified persistence

The student quiz attempt created during browser testing is local record **attempt 3**, quiz 13, student 8. It is persisted as `graded`, with score **30/30**, and a submission timestamp. The history page showed the same result after navigating away and back. This is test data intentionally left in the development database; it was not deleted.

## Prioritized findings

### P1 — Seeded quizzes do not test lesson knowledge

**Evidence:** `backend/database/seeders/DatabaseSeeder.php:280-289` generates three numbered versions of “أي العبارات الآتية صحيحة؟”, repeats the same generic options, and marks option 1 correct for every question. In the browser, the piano quiz had three repeated generic questions; choosing option 1 each time produced 30/30.

**Reproduction:** Sign in as a student → open `/student/quizzes` → choose the Piano Foundations quiz → start an attempt → select the first option for all three questions → submit. The score passes even though the questions do not assess the lesson.

**Impact:** The quiz workflow persists and grades correctly, but seeded demo quiz data gives students no meaningful assessment and produces false-positive results. Replace the seed prompts/options with lesson-specific questions, varied correct answers and explanations; retain these as separate implementation work.

### P2 — English lesson and quiz seed content appears in the Arabic-only experience

**Evidence:** Student quiz/course screens showed “Find middle C and play five notes” and other English piano lesson titles/content while surrounding controls were Arabic. `backend/database/seeders/PianoFoundations.php:9-20` defines the titles, descriptions and lesson instructions in English.

**Reproduction:** Sign in as a student → `/student/quizzes` → open the Piano Foundations course. English lesson text appears inside the Arabic RTL interface.

**Impact:** Conflicts with the Arabic-only audience requirement and breaks the otherwise Arabic learning flow. Translate the development seed content and ensure API fallback fields do not surface English source strings in Arabic-only screens.

### P2 — Piano keys lack accessible interactive semantics

**Evidence:** The piano keys are rendered by the piano widget as `div` elements with no `role`, `tabindex`, or accessible key label; the browser accessibility tree exposes their note labels as text rather than operable controls. The component handles physical keyboard events (`frontend/src/learning/Piano.jsx`), but a screen reader cannot focus and activate each on-screen key.

**Reproduction:** Open `/student/practice` → select Piano → inspect keyboard navigation/accessibility tree. The piano keys do not appear as buttons or keyboard-focusable controls, unlike guitar frets.

**Impact:** Learners using assistive technology cannot operate the virtual piano. Give keys accessible names and keyboard-operable button semantics, and verify release/chord behavior after the fix.

### P2 — Instructor course status summary omits courses awaiting review

**Evidence:** `/instructor` showed 4 total courses, 3 published, 0 drafts; the same page’s course table contains an additional course marked “بانتظار المراجعة”. The dashboard status visualization contains only published and draft buckets. See `frontend/src/instructor/pages/InstructorDashboard.jsx:76-79,156-179`.

**Reproduction:** Sign in as `instructor1@example.com` → open `/instructor` and compare the summary/status chart with the course rows.

**Impact:** Summary buckets do not account for the full course total, hiding the review state from the instructor’s overview. Add explicit under-review/archived counts or otherwise make the totals reconcile.

### P3 — Production bundle is larger than Vite’s recommended threshold

**Evidence:** Build succeeds, but the main minified JS chunk is 771.57 kB (500 kB warning threshold).

**Impact:** Potentially slower first load on mobile networks. This is a performance follow-up, not a build blocker.

## Remaining verification before full sign-off

- Complete browser submission flows for registration, password recovery, instructor course/lesson/quiz authoring, admin approval/rejection, notification read state, and certificate issue/download/verify.
- Run a separate authenticated direct-API matrix for student, instructor and admin, including wrong-role and cross-owner requests.
- Verify live chat over WebSockets in two browser sessions and confirm persisted messages, reconnect behavior and channel authorization. Automated chat tests passed, but this browser run did not perform the two-session live check.
- Verify actual piano and guitar sound output with audio capture; the available browser audio recorder rejected capture in this environment. UI interaction alone does not prove sound.
- Repeat responsive checks at 320, 390, 768, 1024 and desktop widths for the role dashboards and form/dialog states; inspect mobile navigation and keyboard/focus behavior.
- No real Stripe payment or payment mutation was attempted.

## Recommendation for the separate implementation task

Fix the seeded quiz data first, then translate the English Piano Foundations demo content and improve piano key accessibility. Add an “awaiting review” dashboard count and make the course-status chart reconcile with total courses. Retest the affected seeded workflows and pages only after those fixes; keep any broader feature changes outside that follow-up unless the new tests reveal another blocker.
