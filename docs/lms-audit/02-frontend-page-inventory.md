# 2. Frontend Page and Interaction Inventory

The router is a pathname switch in `frontend/src/App.jsx` (not React Router). `main.jsx` diverts `/courses/{id}/learn` and `/courses/{id}/lessons/edit` to `Learning.jsx`. Unknown paths fall back to the public landing page. Role gating in `AccountGate` calls `/api/v1/session`, then redirects mismatched/guest roles to role login.

## Route inventory

| URL | Access | Page / purpose and main interactions |
|---|---|---|
| `/`, unknown path | Guest/public | `PublicLandingPage`: hero, CTA to `/courses`, featured/popular course sections, “how it works”; loading/error/empty handling lives in discovery components. |
| `/courses`, `/explore` | Public | `CourseCatalogPage`: search, category/instrument filters (multi-select), level/price/currency filters, clear/apply and pagination; cards navigate to details. |
| `/courses/{id}` | Public page; actions depend on session | `CourseDetailsPage`: course/instructor metadata, lessons outline, reviews, enrollment/checkout action, review controls, message instructor when enrolled. Chat opens a dialog and loads/sends messages. |
| `/login`, `/student/login` | Guest | Student login form, account type links, recovery link, registration link. `/student/login` uses workspace styling. |
| `/instructor/login` | Guest | Instructor login and instructor registration/recovery links. |
| `/admin/login` | Guest | Admin login. |
| `/register` | Guest | Student account form. |
| `/register/instructor` | Guest | Instructor registration/profile application form; successful account awaits review. |
| `/forgot-password`, `/reset-password` | Guest | Request reset link or submit reset token/new password; account type is preserved in URL/flow where available. |
| `/onboarding` | Student | Role-gated student preferences onboarding; age/learning mode, level, instrument interests and save/back. |
| `/student/home` | Student | Student dashboard, personalized/recommended/featured/popular discovery, links to catalog and learning. |
| `/student/quizzes` | Student | Quiz library for eligible course lessons. `/student/quizzes/{id}` details; `/student/attempts/{id}` attempt; `/student/results/{id}` result. |
| `/student/history` | Student | Attempt history and previous outcomes. |
| `/student/payments`, `/student/payments/{id}` | Student | Payment history and payment detail view. |
| `/student/checkout/{courseId}` | Student | Checkout result/payment initiation for a course. Requires live Stripe setup for paid enrollment. |
| `/student/certificates` | Student | Certificate list/download/view. |
| `/student/profile`, `/profile` | Student | Student profile/settings; two paths mount student profile UI. |
| `/student/rewards` | Student | Badge/reward view. |
| `/student/practice` | Student | Piano/guitar instrument practice labs. |
| `/courses/{id}/learn` | Student/enrolled; editor path gated by code | `Learning.jsx`: lesson list/player, previous/next, materials, progress/resume, lesson content controls and practice selection. `/courses/{id}/lessons/edit` uses same component with editing flag. Access behavior should be confirmed at each API call. |
| `/instructor` | Instructor | Dashboard overview, stats/charts/course list, messages, notifications, schedule meeting shortcut, theme and logout. |
| `/instructor/courses` | Instructor | Same dashboard with course management focus; create/edit/delete and course modal. |
| `/instructor/lessons` | Instructor | Dashboard/course modal opens lesson management. |
| `/instructor/quizzes` | Instructor | Dashboard/course modal opens quiz manager and gradebook. |
| `/instructor/analytics` | Instructor | Dashboard analytics mode. |
| `/instructor/students` | Instructor | `WorkspacePage`: student enrollment/progress table and pagination. |
| `/instructor/agenda` | Instructor | `WorkspacePage` / `InstructorAgenda`: meeting scheduling, list and cancellation. |
| `/instructor/pending` | Instructor | Registration approval/pending state. |
| `/instructor/settings` | Instructor | Instructor profile/settings. |
| `/admin` | Admin | Admin dashboard/summary and moderation queue. |
| `/admin/approvals` | Admin | Instructor application review/approve/reject. |
| `/admin/{resource}` | Admin | `AdminResourcePage` generic resource UI; currently maps users to students. Navigation includes users, instructors, courses, payments, rewards, reports. Verify per-resource available actions individually. |
| `/certificates/verify` | Public route | `VerifyCertificatePage`; verify number via query/API contract (exact URL parameter handling should be confirmed in component). |

## Shared visible UI

- Public header: WATTAR logo, home/courses links, theme toggle; logged-in layouts add role-specific menu/profile/session controls.
- Student layout: student title/search header, notifications, profile identity, role menu, bottom mobile navigation; menu items: home, courses, learning, practice, attempt history, payments, certificates, rewards, profile.
- Instructor shell: sidebar, breadcrumb, meeting shortcut, messages, notifications, theme toggle, logout; menu items: overview, students, courses, lessons, quizzes, agenda, settings.
- Admin shell: sidebar, breadcrumb, theme toggle, logout; menu items: dashboard, users, instructors, approvals, courses, payments, rewards, reports.
- Reusable controls: Wattar logo, theme toggle, pagination, course card/artwork/actions/section, course modal, layout components, forms, chat window.

## Important forms and dialogs

- Student/instructor/admin login: email/password, account-specific login, submit and inline error/loading state.
- Student registration: identity/email/password/profile fields; instructor registration adds instructor profile and music categories/qualifications (verify exact fields in `InstructorRegisterPage.jsx`).
- Course form: title, category/instrument, difficulty, language, price/currency, thumbnail, description/learning outcomes and save/cancel. Course AI plan dialog/controls are associated with instructor course creation.
- Course management modal: lessons/students tabs; lesson add/edit modal; material manager; quiz manager nested dialog.
- Lesson form: localized lesson content, order/status, video URL/type, practice instrument/options and objectives.
- Material form: attach material file/type/title and edit/delete/download actions.
- Quiz editor: metadata (passing score, marks, timer, max attempts), questions, type (multiple choice/true false/short answer), difficulty, marks, answer options and correctness, explanations; AI form (scope/lessons/title/count/difficulty/types/instructions); AI review/edit/reorder/regenerate/add/save-draft/discard; publish/archive/delete; gradebook pagination.
- Quiz attempt: answer inputs, save/resume, submit; results show server-graded result/history. Correct answers must remain hidden before submission per backend logic.
- Chat dialog: connect status, message history, message field (max 5000), send/retry/close; instructor message drawer lists conversations then opens a conversation.
- Meeting form: select enrolled student, title, scheduled time, URL; cancel action.
- Review panel: rate/comment, edit/delete own review, report review; admin moderation decision.
- Profile/preferences: editable personal info and category preferences; onboarding save/back.
- Admin resource actions: filters/search/pagination and resource-appropriate controls; exact interactions vary by resource component.

## Responsive, locale, and UI state observations

- CSS contains breakpoint-specific layout rules and mobile menu/bottom navigation. A prior browser check verified instructor/admin dashboard menu at narrow viewport without horizontal page overflow after a fix; the entire responsive inventory was not browser-exercised.
- Arabic is hardcoded as the document language/direction (`ar` / `rtl`). Current i18n only enables Arabic. English translation files exist, but there is no active English UI switcher in current app.
- Loading and error patterns include `role=status`, `role=alert`, retry buttons, empty panels, and disabled/submitting buttons. Coverage is not uniform across all pages.
- Desktop keyboard/focus behavior, every modal close path, tablet layout and screen-reader behavior have not been manually verified.

## Frontend-only, backend-only, and uncertain surfaces

- Backend has `GET /api/v1/instructors/{instructor}/certificates`; no corresponding instructor certificate UI was found in the visible instructor navigation. An enrollment-level eligible-certificate action in student-management UI should be confirmed from a full browser walkthrough.
- Backend has `GET /api/v1/instructors/{instructor}/commissions`; instructor dashboard summary may surface earnings, but a dedicated commission page/link was not found.
- Backend has category CRUD and instructor category assignment; admin generic resource page supports categories only if its mapping includes them (current navigation does not include categories explicitly; inspect resource setup before calling complete).
- Backend includes `api/v1/student/preferences` plus recommendation path and newer `students/me/category-preferences` plus `/courses/recommended`; frontend primarily uses the latter set. Duplicated API contracts may be legacy.
- Certificates verification page uses public verify API, while certificate generation/download is protected; manual instructor issuance workflow UI still needs a role path walkthrough.
- Backend `courses/ai/plan`, `courses/{id}/ai/translate`, and `lessons/{id}/ai/translate` have no matching frontend API invocation/editor in current `frontend/src`; mark these features backend-only, not wired into an instructor screen.
- Source-level static labels remain in English in some learning, review, and fallback course/chat data despite Arabic-only i18n.
