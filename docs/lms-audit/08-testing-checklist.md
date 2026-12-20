# 8. Future Testing Checklist

Use separate test accounts and a disposable local database snapshot. Do not run destructive migrations/resets on a shared database. For each flow capture route, role, viewport, locale, request/response, persisted record, console/network errors and result.

## A. Guest/public

- [ ] `/` landing page and `/courses` catalog at desktop/tablet/mobile; verify Arabic RTL, brand, menu and no horizontal page overflow.
- [ ] Search with Arabic and Latin terms; instrument multiple-select, difficulty, price/currency, clear filters, sort and pagination.
- [ ] Open course details as guest; verify published content visibility and guest enrollment/login route.
- [ ] Verify invalid/unknown routes and 404/error behavior.
- [ ] Verify category and review reads use Arabic content and hide inactive/private records.

## B. Authentication/account roles

- [ ] Student registration, login, session restore, logout, invalid/inactive account and password reset request/reset.
- [ ] Instructor registration, pending state, blocked actions while pending, admin approval/rejection, post-approval login.
- [ ] Admin login/logout; wrong role attempts on all dashboard routes redirect; direct API requests receive 401/403.
- [ ] Test switching between role sessions in same browser; no stale profile or privilege reuse.
- [ ] Verify suspended/inactive accounts lose access to chat, lessons, quizzes, file downloads and mutations.

## C. Student enrollment and course learning

- [ ] Free course enrollment creates one active enrollment; repeat enroll is idempotent/blocked.
- [ ] Paid course checkout success/failure/webhook replay/stale event; verify only verified payment activates enrollment and commission.
- [ ] Student cannot access unpublished course/lesson, other student's progress, or unowned materials.
- [ ] Lesson content, videos, PDFs/audio/docs, previews, next/previous, resume, progress save and completion.
- [ ] Course review/instructor review eligible once per enrollment; edit/delete own only; report another review.
- [ ] Preferences add/change/clear; recommendation excludes enrolled course and has defined no-preference fallback.

## D. Instructor course and lesson workflow

- [ ] Create course; verify it starts draft, belongs to instructor, Arabic fields/status and saved price/currency.
- [ ] Edit fields/price/category; verify translation fields preserved appropriately when source unchanged.
- [ ] Upload valid thumbnail; reject invalid MIME/size; verify public display.
- [ ] Submit for review; admin approve/reject with feedback; instructor revise/resubmit/publish/unpublish/archive/delete allowed transitions.
- [ ] Add/edit/reorder/delete lesson; missing video/readiness rules; publish/unpublish status.
- [ ] Upload, download, update and delete each material type as owner; verify guest/other instructor access denied.
- [ ] Student list/progress and pagination visibility limited to the course owner.

## E. Quiz

- [ ] Instructor creates quiz metadata, 2+ questions, all question types, answer options, exactly one correct option, marks, ordering and explanation.
- [ ] Save/reopen/edit draft; reject invalid option sets/marks/duplicate order/empty required fields.
- [ ] Publish; confirm enrolled students receive notification and only published quiz is visible to eligible learners.
- [ ] AI preview is not persisted; regenerate/reorder/edit/discard; save reviewed AI quiz as draft; explicit publish.
- [ ] Student cannot see correct answer before submit; save answers, reload/resume, submit, verify server grading and persisted history/score/pass state.
- [ ] Test max attempts, unlimited attempts, time limit/expiry, duplicate submission/concurrency, short answer normalization and changed enrollment state.
- [ ] Instructor gradebook is paginated and owner-only; ensure student cannot read other students' results.

## F. AI

- [ ] Confirm provider/model/endpoint, model availability and safe credential handling.
- [ ] Test course plan with Arabic and meaningful constraints; verify preview-only and edit/discard before save.
- [ ] Test translation direction and source/target language; review/modify/accept then verify DB fields/status; rejected preview does not save.
- [ ] Test Qwen output format, malformed JSON, timeout, unavailable provider, rate limiting, prompt injection content and retries.
- [ ] Confirm UI reports 502/503/validation errors clearly without blank form or lost user edits.

## G. Chat, meeting, notifications

- [ ] Guest and non-enrolled student cannot open conversation; unrelated instructor/admin cannot read private chat.
- [ ] Student and assigned instructor send messages; verify DB persistence and private broadcast delivery both directions without reload.
- [ ] Verify connection/reconnect, duplicate suppression, pagination, error/retry, message length and authorization on broadcast channel.
- [ ] Instructor schedules/cancels meeting only for enrolled student; verify date/url validation and student notification.
- [ ] Quiz publish notification; notification list, mark-one/read-all/delete and role isolation.
- [ ] Check whether notifications are only in-app/database or also email/push (current source does not prove push/email).

## H. Piano/guitar labs

- [ ] Piano: verify all key-note mappings, mouse/touch/keyboard, simultaneous notes/chords, note release, octave/volume/sound controls, AudioContext resume/cleanup and no stuck notes.
- [ ] Guitar: verify every open string/fret note, standard and Drop D tuning, tuning labels, chord shapes/finger placements, strum/playback, touch/mouse and audio cleanup.
- [ ] Confirm usable at mobile/tablet sizes, controls accessible via keyboard, sound restrictions handled gracefully.
- [ ] Verify exercise scoring/progress connects to existing badges/XP (or document no integration).

## I. Certificates, admin, payment, responsive/accessibility

- [ ] Complete requirements, instructor certificate issuance, student list/download and public verify; test duplicate issue and unauthorized document access.
- [ ] Admin CRUD for each visible resource; action-by-action authorization and audit of destructive paths.
- [ ] Review moderation queue search/status/hide/resolve and non-admin denial.
- [ ] Stripe test mode only; no real charge. Verify success/cancel/error/webhook signatures/idempotent replay/refund behavior if implemented.
- [ ] Check Arabic labels, bidi for URLs/email/currency/music notation, keyboard focus/labels, dialog focus and contrast.
- [ ] Test at 1440×900, 1024×768, 768×1024, 390×844 and 320×720; assert no horizontal document overflow.
- [ ] Repeat key tests with direct API calls, not just UI, and retain browser console/network logs.

## Existing test suites discovered

Feature tests include AdminDashboardAndReviewReports, AiCourseAssistance, AiQuizGeneration, ApiCrud, Certificate/CertificateConcurrency, ConversationChat, CourseDiscoveryWorkflow, DevelopmentSeedAccounts, InstructorRegistration/InstructorSessionAuthentication, Learning, LocalePreference, PasswordResetLink, PaymentConcurrency, QuizGrades, StripePayment, and StudentEventNotification. Frontend has `frontend/tests/learning.cjs` run via `npm run test:learning`. These test names describe coverage but are not a replacement for the checklist above.
