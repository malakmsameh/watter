# 7. Feature Status Matrix

Status describes evidence currently available, not intended functionality. “Partially implemented” means code covers only some actions or one integration layer. “Needs manual verification” means source/tests are insufficient for an end-user claim.

| Module/feature | Current status | Evidence / specific caveat |
|---|---|---|
| Public Arabic landing page | Implemented, needs full manual verification | React page and discovery APIs; recent browser looked at landing state on logout but no screenshot comparison to every WATTAR section. |
| Public catalog/search/multi-filter/pagination | Implemented, backend test-covered; needs manual UI verification | Discovery workflow tests cover multiple category filters, price/currency/search; full interactions not all browser tested in this audit. |
| Course details/reviews/enrollment call to action | Partially implemented / manual verification needed | Page and endpoints exist; course details browser-loaded once as student and displayed instructor/lessons/chat. Entire guest/free/paid review paths not walked. |
| Authentication/login/logout | Implemented; manually verified for student/instructor/admin in previous audit turn | Role sessions worked; registration/password reset end-to-end not browser-tested here. |
| Authorization and account guards | Partially verified | Feature tests cover admin/students/instructor authorization cases; every route still requires direct role-matrix review. |
| Instructor application approval | Implemented/test-covered; UI path needs manual verification | Admin approvals page and account updates/tests exist; approve/reject full UI path not just role login. |
| Course create/edit/status/archive/thumb | Backend and frontend implemented; partly test-covered | Course form/actions exist; tests cover draft/status, thumbnail, submit review; not full browser creation lifecycle. |
| Lesson management/materials | Implemented/test-covered; manual workflow needed | Lesson form/material manager/controllers and learning tests; each file type/permissions not browser-verified. |
| Student progress/resume | Implemented/test-covered | Learning test covers preview/payment/progress/resume; actual course path not fully rechecked during this inventory. |
| Quiz manual authoring/edit/publish | Implemented and extensive backend test coverage; frontend flow needs manual verification | QuizManager supports question/options, marks, save/edit/publish, lock after attempts; tests cover backend behavior. |
| Student quiz take/grade/history | Implemented and backend test-covered; UI flow needs manual verification | QuizGradesTest covers types, attempts, expiration, resume, grading, hidden answer data; no current live browser quiz attempt. |
| AI quiz generation/review/save | Implemented/test-covered, provider-dependent | AI quiz tests cover preview/retry/edit-save-publish and invalid format; local Ollama integration is optional and skipped when service unavailable. |
| AI course plan/translation | Backend only; no frontend integration | AiCourseAssistanceTest checks preview/no unintended persistence; source search found no frontend caller for course plan or course/lesson AI translation; no live model result available. |
| Arabic-only locale | Implemented; inconsistency exists | App/i18n force Arabic and backend tests prohibit English. `en.json` and locale preference endpoints are stale/misleading relative to active behavior. |
| Notifications | Implemented/test-covered; UI delivery/real-time status unclear | StudentEventNotificationTest verifies DB notifications for published quiz/meeting; notification panel supports read/delete; no push/email verification. |
| Course 1:1 chat persistence | Implemented/test-covered | ConversationChatTest covers enrollment/participant rules and persistence. |
| Course 1:1 Reverb real-time chat | Implemented and manually browser-verified bidirectionally | Live student message appeared for instructor without refresh; instructor reply appeared for student without refresh; both sessions showed live connected. |
| Meeting scheduling | Backend/frontend implemented/test-covered; manual form flow needed | Controller/page and notification test exist; link scheduling does not itself provide video meeting service. |
| Piano lab | Implemented in source and prior learning browser test; full keyboard/touch/polyphony suite needs manual verification | Uses `react-piano`; earlier test confirmed key interaction/audio feedback. Chords/controls/stuck-note behavior not all individually measured. |
| Guitar lab | Implemented; some direct lab interactions manually verified | Current code has mapped fretboard/tuning, fret feedback; earlier browser interacted with low E fret 12; full string/chord/audio/touch matrix still needed. |
| Gamification/rewards | Partially implemented / UI and criteria unclear | Badges models/endpoints/student page exist; automatic XP/score integration and full award criteria need confirmation. |
| Certificates | Backend implemented/test-covered; full user/instructor browser journey needs verification | Eligibility/document/public verification tests exist; actual instructor issue and student download flow not fully browser-tested. |
| Stripe payment | Backend implemented/test-covered; external configuration dependent | Stripe tests cover checkout/webhook/idempotence; production checkout requires valid keys/webhook; no real charge attempted. |
| Admin resources/reports | Partially implemented | Generic resource UI and dashboard/review moderation tests; not every resource CRUD path and permission was walked. |
| English interface/language preference | Not implemented in current runtime | Active locales array is only `ar`; current tests enforce Arabic only. English file exists but is not loaded. |
| Admin AI/provider configuration | Not implemented | No matching UI/API found. |
| Email/push background notifications | Not verified / likely not implemented | Database notifications exist; no custom job/listener or provider delivery found in source paths.

## Frontend/backend alignment exceptions

- `/api/v1/instructors/{id}/certificates` and instructor commission endpoints have no clear dedicated instructor navigation page.
- Two generations of student preferences/recommendation endpoints coexist.
- Generic admin resource list includes resources whose action-level backend authorization needs per-route verification.
- Backend meeting/quiz notification record creation is implemented; push/browser background delivery is not proven.
