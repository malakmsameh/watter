# 5. Business Rules and Unclear Areas

## Confirmed from code and/or tests

1. **Course statuses:** courses have draft/review/submission/published/archive-related state. New course creation is forced to draft. Instructors submit for admin review; publication paths check role/ownership/status. The exact accepted status names are in `CourseController` and course migration/model.
2. **Instructor approval:** new instructor registrations await review. Only approved active instructors should manage/publish their own courses; account status and approval state are separate.
3. **Discovery:** public catalog surfaces published courses. Search, multiple category filters, level, price/currency and discovery ranking are implemented/test-covered.
4. **Enrollment:** student enrollment is tied to user/course and stores price/currency at enrollment. Free course enrollment is direct; paid enrollment activates only after verified payment/webhook flow. Duplicate enrollment/payment paths are protected by transaction/idempotency tests.
5. **Lessons:** lesson status gates access. Enrolled students can access eligible published lessons; course owner can author/manage course lessons. A missing video prevents lesson readiness/publication in relevant flows. Materials are protected by enrollment/ownership checks.
6. **Quiz authoring:** instructor must own eligible lesson/course; admin management is allowed by quiz access helper. New quizzes/questions/options can be saved; only one correct choice is enforced where appropriate. Quiz edit/delete is restricted after attempts exist; published quiz is required for eligible student attempt.
7. **Quiz attempts:** active student and eligible enrollment/published lesson/course/quiz required. Backend grades answers, persists attempts/results, handles attempt limits/time expiry/resume and hides answer keys before allowed feedback. Gradebook access is staff-side.
8. **AI quiz:** generation returns a preview and does not directly publish; instructor review/save creates a draft; publishing is explicit. Invalid JSON/format is handled with retry/validation. Live Qwen provider is not guaranteed by config.
9. **Course AI plan/translation:** course plan and translation endpoints exist; generated suggestions should be reviewed separately from persistence. Translation content fields and status metadata support accepted translations.
10. **Recommendations:** student category interests inform recommendations; already enrolled courses are excluded. No saved preferences falls back to popular courses in recommendation logic/tests.
11. **Chat:** one-to-one, course-scoped thread; guest and student without eligible enrollment denied; only participating enrolled student and assigned instructor can read/send; private channel grants only eligible participants. Messages persist and broadcast via Reverb.
12. **Meetings and notifications:** instructor schedules meetings to students; quiz publication and meeting scheduling create student notifications; students can read/clear them.
13. **Reviews:** rating is 1–5 and review ownership follows enrollment; reported reviews enter admin moderation; admin can hide/resolve.
14. **Certificates:** certificate eligibility depends on course lesson completion and required quiz passing; payment/enrollment state also matters. Instructor can issue eligible certificate; existing certificate is not replaced. Public verification is throttled; document access is authenticated.
15. **Badges:** badge catalog and student badge award/removal APIs exist; award authority should remain admin/staff-only according to BadgeController checks.
16. **Commission:** 15% platform fee is represented by commission logic/data; confirm exact rounding, refunds and currency behavior against `CommissionController`/payment implementation before launch.
17. **Localization:** actual supported locale is Arabic only. Locale preference currently forced Arabic and English requests are rejected; Arabic is the default and page direction RTL.
18. **Version 1 scope:** recorded/self-paced lessons, no live classes/appointments; private 1:1 messaging, no group chats. Meeting records are announcement/link scheduling, not video-conference infrastructure.

## Rules requiring confirmation or further manual verification

- Exact full course state transition graph (draft → submitted/review → approved/published; rejection/edit/resubmit, unpublish and archive interactions) and which actor can make each transition.
- Whether admin is permitted to create/edit/delete courses, lessons, quizzes, or merely review them; generic account auth and route group do not answer this.
- Whether instructors may enroll/add a student directly; `courses/{course}/students` exists but user-facing policy/UI should be explicitly confirmed.
- Whether review eligibility means active/completed enrollment and whether one course plus one instructor review per enrollment is intended.
- Whether every admin resource action is server-authorized, especially payments, rewards, reports, badges, and certificates.
- Account suspension behavior for every area: login, current session, existing WebSocket, chat send, enrollment, quiz attempts, downloadable content.
- Whether quiz has optional exam schedule/availability windows. Fields/routes observed emphasize quiz limits/timing, and meeting events are separate; do not equate them.
- Whether AI course translation is intended to auto-save after approval or remains manual per resource; backend suggests explicit review/save.
- Certificate issue timing and template/branding, instructor versus automatic issuance, and if all courses require quizzes.
- Payment refund/cancel/dispute workflow and commission reversals; no complete refund workflow was observed.
- Lesson preview/free-preview rule count and behavior may be different from the global business overview; inspect `LessonController` and test with actual seeded course.
- Supported instruments/category inventory and bilingual labels depend on active category rows/seeders; the DB permits generic category values.
- General notification delivery appears database-backed; no email/push/retry worker integration was confirmed.
