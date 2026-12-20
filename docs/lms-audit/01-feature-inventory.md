# 1. Complete Feature Inventory

This inventory reflects the current implementation observed in `frontend/src`, `backend/routes`, controllers, models, migrations and test files. Feature status is summarized in [07](07-feature-status.md).

## Public website and discovery

- Arabic public landing page with hero, course discovery sections, course exploration links, and “how it works” content.
- Public catalog at `/courses` and alias `/explore`: course search, course cards, pagination, multi-category/instrument filtering, level, price/currency and discovery sections are represented in source/API.
- Public course details at `/courses/{id}`: localized title/category, instructor, level, description, lesson outline, reviews, enrollment state and contact-instructor action.
- Featured/popular sections use public course endpoints; student home also loads recommendation data when signed in.
- Public category listing, course listings/details/reviews and badge listing/detail exist at the API.

## Authentication and account lifecycle

- Separate student, instructor and admin login endpoints/guards and role-specific login views.
- Student and instructor registration; instructor registration enters an approval-pending state.
- Logout, current session/account, profile, password-reset request and reset endpoint.
- Student onboarding collects age/learning mode, level and instrument interests; preferred category interests power recommendations.
- Account page access is guarded in React using the Laravel session role and API-side account context/role checks.
- Inactive/suspended accounts are rejected in important authentication/learning paths; the specific enforcement is not identical for every controller and needs endpoint-level testing.

## Student features

- Student home/dashboard and course discovery.
- Browse/search/filter course catalog, view course details and instructor reviews, enroll in free courses or start paid checkout.
- View own enrollments, course lessons and materials; lesson playback/content view; resume/progress tracking.
- Take published quizzes, save answers, submit attempts, view grades/results/history and attempt limits.
- Profile and onboarding/preferences; update student instruments and level.
- Read/mark/delete notifications; receive notifications for newly published quizzes and scheduled instructor meetings.
- Course/instructor reviews after enrollment; report a review.
- One-to-one private course chat with instructor for an eligible active enrollment; messages persist and broadcast over private Reverb channels.
- Piano and guitar practice lab. Piano uses `react-piano`; guitar fretboard, tunings and generated audio are in `PracticeKit.jsx`. Other learning/game modes are also present in `Learning.jsx` but their exact capability is not established by the two lab checks.
- Rewards/badges and certificates list/document/verification routes.
- Payment history and checkout page.

## Instructor features

- Instructor dashboard: own course counts/status, enrollment activity, student count, completion/rating/meeting metrics and course table.
- Course create/edit/delete/archive/unpublish/publish/submit-for-review, thumbnail upload, category/instrument, level, price/currency and description.
- Course management modal with lesson list, course students, lesson editor, materials manager and quiz manager.
- Lessons: save drafts, upload/manage materials, order lessons, publish-ready transitions; lesson video readiness is checked in source/test.
- Quizzes: create/edit questions/options/correct answers and marks; preview AI-generated quiz, edit/reorder/regenerate questions, save as draft, publish/archive, view gradebook. Changes are locked after attempts exist in the relevant controller/service logic.
- Course planning and Arabic/English translation assistance exist as backend API endpoints. **No frontend caller/editor for these course AI endpoints was found** (`rg` search of `frontend/src/instructor` and AI route strings); therefore they are backend-only in the current code. The separate AI quiz workflow has a frontend editor.
- Schedule and cancel one-to-one online meetings with students; meeting URL and date are managed by instructor UI/API.
- Read/respond to course conversations; verified live bidirectional delivery in separate student/instructor sessions.
- Instructor account/profile settings and application pending view.
- Instructor-specific certificates and commission summary endpoints exist; complete corresponding pages are unclear/not directly visible in instructor navigation.

## Admin features

- Admin dashboard/summary, role-specific protected shell and navigation.
- Instructor application approvals/rejections.
- Generic resource pages for students, instructors, courses, payments, rewards, reports (the actual mapping is in `AdminResourcePage.jsx`; which controls exist depends on resource type).
- Student/instructor account list/detail/update/delete; admin list retrieval. Account deletions are blocked where existing dependent data is present.
- Course/category administration and course review/moderation endpoints.
- Review reporting queue and hide/resolve moderation decisions.
- Category CRUD, status/type filtering and instructor-category assignment.
- Badge definitions and student badge award/remove APIs.
- Admin dashboard counts/reports and payments/commission data APIs.
- No distinct UI/API for general platform configuration or AI-model settings was found. No admin UI control was found to edit AI credentials/configuration.

## Cross-cutting services

- Redux Toolkit store with persisted auth subset in session storage; individual slices for auth, preferences, courses, catalog, home discovery, course page, admin and instructor dashboard.
- Arabic translations in `frontend/src/locales/ar.json` plus legacy/student translation files. `en.json` is imported nowhere in current i18n configuration.
- API client centralizes requests/errors; Axios dependency is present, but inspect `api/client.js` for fetch behavior.
- Laravel session guards (`web`, `instructor`, `admin`), plus Sanctum bearer token recognition in account middleware; cookies are used by the current frontend session flows.
- Private chat broadcasts via Laravel Echo + Pusher protocol client to Reverb; private `conversations.{id}` channel.
- AI service sends OpenAI-compatible `/chat/completions` requests, expects JSON object output, strips JSON markdown fences and returns 502/503 for provider/format/config failures.
- Stripe checkout and signed webhook endpoints exist; real checkout requires Stripe environment configuration.
- Laravel database queue/cache/jobs tables exist. No application-specific queued job/notification listener was found in the enumerated `app/Jobs`/`Listeners` paths; notifications observed are database records created by application flows.

## Outside or unresolved

- Version 1 product rule excludes live lessons/classes, group chats, booking/appointment scheduling. The current meetings feature is instructor-created online meeting announcements; it is not a live-class scheduling system.
- Stripe payment processing is present, but production readiness depends on Stripe keys/webhook and provider setup. Payment UI is present.
- Course content auto-translation is not automatic; AI returns suggestions and the application stores separate translated fields/status metadata.
- The requested local Qwen/Ollama connection cannot be assumed from `.env.example`; live provider availability must be tested separately.
