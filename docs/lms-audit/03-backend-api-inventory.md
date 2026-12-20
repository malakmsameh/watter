# 3. Backend, API, Models, and Database Inventory

## Runtime and integration shape

- Laravel API routes are in `backend/routes/api.php`; frontend uses Vite/React 19 and Redux Toolkit; HTTP wrapper is `frontend/src/api/client.js`.
- Account model types are separate tables/models: `users` (students), `instructors`, `admins`. Guards: `web`, `instructor`, `admin`; Sanctum bearer tokens are recognized by `EnsureAccountAuthenticated`.
- Account middleware establishes authenticated account/guard; domain controllers add role/ownership checks. Middleware alone does not prove role authorization.
- Browser session cookie is the main UX flow; API also accepts bearer Sanctum tokens.
- Responses commonly use `ApiResponse` wrappers/pagination. Laravel validation errors are 422; authentication commonly 401, authorization 403, missing/hidden resources 404, state conflicts 409, provider failures 502/503. Exact behavior varies by controller.
- Realtime: `MessageSent` broadcasts on private `conversations.{id}`; channel authorization is in `routes/channels.php`. Frontend subscribes with Laravel Echo + `pusher-js`; backend uses Reverb.
- AI: `AiContentService::generateJson` sends OpenAI-compatible completions and expects JSON. `.env.example` defaults to local Ollama endpoint/model `qwen3.5:4b`; config is not proof that the model is running.
- Payments: Stripe checkout plus signed webhook; webhook is public by design and validates provider signature internally.

## Endpoint inventory

Middleware column lists additional middleware beyond Laravel `api`; controller-level authorization is also important. Full inventory obtained from `php artisan route:list --json` on 2026-12-20.

| Method | URI | Controller action | Additional middleware |
|---|---|---|---|
| GET / HEAD | `api/preferences/locale` | `App\Http\Controllers\LocalePreferenceController@show` | — |
| PUT | `api/preferences/locale` | `App\Http\Controllers\LocalePreferenceController@update` | — |
| GET / HEAD | `api/v1/admin/dashboard-summary` | `App\Http\Controllers\AdminDashboardController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/admin/reported-reviews` | `App\Http\Controllers\ReviewController@reported` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/admins` | `App\Http\Controllers\AccountController@admins` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/auth/admin/login` | `App\Http\Controllers\AuthController@adminLogin` | — |
| POST | `api/v1/auth/admin/logout` | `App\Http\Controllers\AuthController@adminLogout` | — |
| POST | `api/v1/auth/forgot-password` | `App\Http\Controllers\AuthController@forgotPassword` | — |
| POST | `api/v1/auth/instructor/login` | `App\Http\Controllers\AuthController@instructorLogin` | — |
| POST | `api/v1/auth/instructor/logout` | `App\Http\Controllers\AuthController@instructorLogout` | — |
| POST | `api/v1/auth/login` | `App\Http\Controllers\AuthController@login` | — |
| POST | `api/v1/auth/logout` | `App\Http\Controllers\AuthController@logout` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/auth/me` | `App\Http\Controllers\AuthController@me` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/auth/register` | `App\Http\Controllers\AuthController@register` | — |
| POST | `api/v1/auth/reset-password` | `App\Http\Controllers\AuthController@resetPassword` | — |
| POST | `api/v1/auth/student/login` | `App\Http\Controllers\AuthController@studentLogin` | Illuminate\Routing\Middleware\ThrottleRequests:10,1 |
| POST | `api/v1/auth/student/logout` | `App\Http\Controllers\AuthController@studentLogout` | — |
| POST | `api/v1/auth/student/register` | `App\Http\Controllers\AuthController@register` | — |
| GET / HEAD | `api/v1/badges` | `App\Http\Controllers\BadgeController@index` | — |
| POST | `api/v1/badges` | `App\Http\Controllers\BadgeController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/badges/{badge}` | `App\Http\Controllers\BadgeController@show` | — |
| PUT | `api/v1/badges/{badge}` | `App\Http\Controllers\BadgeController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/badges/{badge}` | `App\Http\Controllers\BadgeController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/badges/{badge}` | `App\Http\Controllers\BadgeController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/categories` | `App\Http\Controllers\CategoryController@index` | — |
| POST | `api/v1/categories` | `App\Http\Controllers\CategoryController@store` | — |
| GET / HEAD | `api/v1/categories/{category}` | `App\Http\Controllers\CategoryController@show` | — |
| PUT / PATCH | `api/v1/categories/{category}` | `App\Http\Controllers\CategoryController@update` | — |
| DELETE | `api/v1/categories/{category}` | `App\Http\Controllers\CategoryController@destroy` | — |
| POST | `api/v1/certificates` | `App\Http\Controllers\CertificateController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/certificates/verify/{certificateNumber}` | `App\Http\Controllers\CertificateController@verify` | Illuminate\Routing\Middleware\ThrottleRequests:60,1 |
| GET / HEAD | `api/v1/certificates/{certificate}` | `App\Http\Controllers\CertificateController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/certificates/{certificate}/document` | `App\Http\Controllers\CertificateController@document` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/commissions` | `App\Http\Controllers\CommissionController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/commissions/{commission}` | `App\Http\Controllers\CommissionController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/conversations` | `App\Http\Controllers\ConversationController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/conversations/{conversation}` | `App\Http\Controllers\ConversationController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/conversations/{conversation}/messages` | `App\Http\Controllers\ConversationController@messages` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/conversations/{conversation}/messages` | `App\Http\Controllers\ConversationController@sendMessage` | App\Http\Middleware\EnsureAccountAuthenticated, Illuminate\Routing\Middleware\ThrottleRequests:30,1 |
| GET / HEAD | `api/v1/courses` | `App\Http\Controllers\CourseController@index` | — |
| POST | `api/v1/courses` | `App\Http\Controllers\CourseController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/ai/plan` | `App\Http\Controllers\AiCourseAssistController@plan` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/courses/featured` | `App\Http\Controllers\CourseController@featured` | — |
| GET / HEAD | `api/v1/courses/popular` | `App\Http\Controllers\CourseController@popular` | — |
| GET / HEAD | `api/v1/courses/recommended` | `App\Http\Controllers\RecommendationController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/courses/{course}` | `App\Http\Controllers\CourseController@show` | — |
| PUT | `api/v1/courses/{course}` | `App\Http\Controllers\CourseController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/courses/{course}` | `App\Http\Controllers\CourseController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/courses/{course}` | `App\Http\Controllers\CourseController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/ai/translate` | `App\Http\Controllers\AiCourseAssistController@translateCourse` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/archive` | `App\Http\Controllers\CourseController@archive` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/checkout` | `App\Http\Controllers\StripeCheckoutController@checkout` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/conversation` | `App\Http\Controllers\ConversationController@store` | App\Http\Middleware\EnsureAccountAuthenticated, Illuminate\Routing\Middleware\ThrottleRequests:10,1 |
| GET / HEAD | `api/v1/courses/{course}/instructor-reviews` | `App\Http\Controllers\ReviewController@instructorIndex` | — |
| POST | `api/v1/courses/{course}/instructor-reviews` | `App\Http\Controllers\ReviewController@instructorStore` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/courses/{course}/learning` | `App\Http\Controllers\LessonController@learning` | — |
| POST | `api/v1/courses/{course}/learning/progress` | `App\Http\Controllers\EnrollmentController@saveLessonProgress` | — |
| GET / HEAD | `api/v1/courses/{course}/lessons` | `App\Http\Controllers\LessonController@index` | — |
| POST | `api/v1/courses/{course}/lessons` | `App\Http\Controllers\LessonController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/courses/{course}/my-review` | `App\Http\Controllers\ReviewController@courseMine` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/publish` | `App\Http\Controllers\CourseController@publish` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/review` | `App\Http\Controllers\CourseController@review` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/courses/{course}/reviews` | `App\Http\Controllers\ReviewController@courseIndex` | — |
| POST | `api/v1/courses/{course}/reviews` | `App\Http\Controllers\ReviewController@courseStore` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/students` | `App\Http\Controllers\EnrollmentController@storeForInstructor` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/submit` | `App\Http\Controllers\CourseController@submit` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/thumbnail` | `App\Http\Controllers\CourseController@uploadThumbnail` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/courses/{course}/unpublish` | `App\Http\Controllers\CourseController@unpublish` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/enrollments` | `App\Http\Controllers\EnrollmentController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/enrollments` | `App\Http\Controllers\EnrollmentController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/enrollments/{enrollment}` | `App\Http\Controllers\EnrollmentController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/enrollments/{enrollment}/block` | `App\Http\Controllers\EnrollmentController@blockStudent` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/enrollments/{enrollment}/cancel` | `App\Http\Controllers\EnrollmentController@cancel` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/enrollments/{enrollment}/progress` | `App\Http\Controllers\EnrollmentController@progress` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/enrollments/{enrollment}/progress` | `App\Http\Controllers\EnrollmentController@updateProgress` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/enrollments/{enrollment}/progress` | `App\Http\Controllers\EnrollmentController@updateProgress` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/instructor-reviews/{review}` | `App\Http\Controllers\ReviewController@instructorUpdate` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/instructor-reviews/{review}` | `App\Http\Controllers\ReviewController@instructorUpdate` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/instructor-reviews/{review}` | `App\Http\Controllers\ReviewController@instructorDestroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructor/dashboard-summary` | `App\Http\Controllers\InstructorDashboardController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructors` | `App\Http\Controllers\AccountController@instructors` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructors/{instructor}` | `App\Http\Controllers\AccountController@showInstructor` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/instructors/{instructor}` | `App\Http\Controllers\AccountController@updateInstructor` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/instructors/{instructor}` | `App\Http\Controllers\AccountController@destroyInstructor` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructors/{instructor}/categories` | `App\Http\Controllers\InstructorCategoryController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/instructors/{instructor}/categories` | `App\Http\Controllers\InstructorCategoryController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/instructors/{instructor}/categories/{category}` | `App\Http\Controllers\InstructorCategoryController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/instructors/{instructor}/categories/{category}` | `App\Http\Controllers\InstructorCategoryController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructors/{instructor}/certificates` | `App\Http\Controllers\CertificateController@instructorIndex` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/instructors/{instructor}/commissions` | `App\Http\Controllers\CommissionController@instructorIndex` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/lessons/{lesson}` | `App\Http\Controllers\LessonController@show` | — |
| PUT | `api/v1/lessons/{lesson}` | `App\Http\Controllers\LessonController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/lessons/{lesson}` | `App\Http\Controllers\LessonController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/lessons/{lesson}` | `App\Http\Controllers\LessonController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/lessons/{lesson}/ai/translate` | `App\Http\Controllers\AiCourseAssistController@translateLesson` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/lessons/{lesson}/materials` | `App\Http\Controllers\LessonMaterialController@index` | — |
| POST | `api/v1/lessons/{lesson}/materials` | `App\Http\Controllers\LessonMaterialController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/lessons/{lesson}/quizzes` | `App\Http\Controllers\QuizController@index` | — |
| POST | `api/v1/lessons/{lesson}/quizzes` | `App\Http\Controllers\QuizController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/lessons/{lesson}/quizzes/ai/generate` | `App\Http\Controllers\AiQuizController@generate` | App\Http\Middleware\EnsureAccountAuthenticated, Illuminate\Routing\Middleware\ThrottleRequests:5,1 |
| POST | `api/v1/lessons/{lesson}/quizzes/ai/save` | `App\Http\Controllers\AiQuizController@save` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/lessons/{lesson}/reorder` | `App\Http\Controllers\LessonController@reorder` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/materials/{material}` | `App\Http\Controllers\LessonMaterialController@show` | — |
| PATCH | `api/v1/materials/{material}` | `App\Http\Controllers\LessonMaterialController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/materials/{material}` | `App\Http\Controllers\LessonMaterialController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/materials/{material}` | `App\Http\Controllers\LessonMaterialController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/materials/{material}/download` | `App\Http\Controllers\LessonMaterialController@download` | — |
| GET / HEAD | `api/v1/materials/{material}/file` | `App\Http\Controllers\LessonMaterialController@file` | — |
| GET / HEAD | `api/v1/meetings` | `App\Http\Controllers\InstructorMeetingController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/meetings` | `App\Http\Controllers\InstructorMeetingController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/meetings/students` | `App\Http\Controllers\InstructorMeetingController@students` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/meetings/{meeting}/cancel` | `App\Http\Controllers\InstructorMeetingController@cancel` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/messages/{message}` | `App\Http\Controllers\ConversationController@destroyMessage` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/notifications` | `App\Http\Controllers\NotificationController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/notifications/read-all` | `App\Http\Controllers\NotificationController@markAllRead` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/notifications/{notification}` | `App\Http\Controllers\NotificationController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/notifications/{notification}` | `App\Http\Controllers\NotificationController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/notifications/{notification}/read` | `App\Http\Controllers\NotificationController@markRead` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/options/{option}` | `App\Http\Controllers\QuestionOptionController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/options/{option}` | `App\Http\Controllers\QuestionOptionController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/options/{option}` | `App\Http\Controllers\QuestionOptionController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/payments` | `App\Http\Controllers\PaymentController@index` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/payments/{payment}` | `App\Http\Controllers\PaymentController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/profile` | `App\Http\Controllers\ProfileController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/profile` | `App\Http\Controllers\ProfileController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/questions/{question}` | `App\Http\Controllers\QuestionController@show` | — |
| PUT | `api/v1/questions/{question}` | `App\Http\Controllers\QuestionController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/questions/{question}` | `App\Http\Controllers\QuestionController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/questions/{question}` | `App\Http\Controllers\QuestionController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/questions/{question}/options` | `App\Http\Controllers\QuestionOptionController@index` | — |
| POST | `api/v1/questions/{question}/options` | `App\Http\Controllers\QuestionOptionController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/questions/{question}/reorder` | `App\Http\Controllers\QuestionController@reorder` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/quiz-attempts` | `App\Http\Controllers\QuizAttemptController@studentAttempts` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/quiz-attempts/{attempt}` | `App\Http\Controllers\QuizAttemptController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/quiz-attempts/{attempt}/answers` | `App\Http\Controllers\QuizAttemptController@saveAnswers` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/quiz-attempts/{attempt}/submit` | `App\Http\Controllers\QuizAttemptController@submit` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/quizzes/{quiz}` | `App\Http\Controllers\QuizController@show` | — |
| PUT | `api/v1/quizzes/{quiz}` | `App\Http\Controllers\QuizController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/quizzes/{quiz}` | `App\Http\Controllers\QuizController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/quizzes/{quiz}` | `App\Http\Controllers\QuizController@destroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/quizzes/{quiz}/archive` | `App\Http\Controllers\QuizController@archive` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/quizzes/{quiz}/attempts` | `App\Http\Controllers\QuizAttemptController@start` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/quizzes/{quiz}/grades` | `App\Http\Controllers\QuizAttemptController@grades` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/quizzes/{quiz}/publish` | `App\Http\Controllers\QuizController@publish` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/quizzes/{quiz}/questions` | `App\Http\Controllers\QuestionController@index` | — |
| POST | `api/v1/quizzes/{quiz}/questions` | `App\Http\Controllers\QuestionController@store` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/reviews/{review}` | `App\Http\Controllers\ReviewController@courseUpdate` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/reviews/{review}` | `App\Http\Controllers\ReviewController@courseUpdate` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/reviews/{review}` | `App\Http\Controllers\ReviewController@courseDestroy` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/reviews/{review}/moderate` | `App\Http\Controllers\ReviewController@moderate` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/reviews/{review}/report` | `App\Http\Controllers\ReviewController@report` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/session` | `App\Http\Controllers\AccountController@session` | — |
| POST | `api/v1/stripe/webhook` | `App\Http\Controllers\StripeCheckoutController@webhook` | — |
| GET / HEAD | `api/v1/student/preferences` | `App\Http\Controllers\StudentPreferenceController@show` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/student/preferences` | `App\Http\Controllers\StudentPreferenceController@update` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/student/recommended-courses` | `App\Http\Controllers\StudentPreferenceController@recommendedCourses` | App\Http\Middleware\EnsureAccountAuthenticated, App\Http\Middleware\EnsureOnboardingComplete |
| GET / HEAD | `api/v1/students` | `App\Http\Controllers\AccountController@users` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/me/category-preferences` | `App\Http\Controllers\RecommendationController@preferences` | App\Http\Middleware\EnsureAccountAuthenticated |
| PUT | `api/v1/students/me/category-preferences` | `App\Http\Controllers\RecommendationController@updatePreferences` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/{student}/badges` | `App\Http\Controllers\BadgeController@studentBadges` | App\Http\Middleware\EnsureAccountAuthenticated |
| POST | `api/v1/students/{student}/badges` | `App\Http\Controllers\BadgeController@award` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/students/{student}/badges/{badge}` | `App\Http\Controllers\BadgeController@removeAward` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/{student}/certificates` | `App\Http\Controllers\CertificateController@studentIndex` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/{student}/enrollments` | `App\Http\Controllers\EnrollmentController@studentIndex` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/{student}/payments` | `App\Http\Controllers\PaymentController@studentHistory` | App\Http\Middleware\EnsureAccountAuthenticated |
| GET / HEAD | `api/v1/students/{user}` | `App\Http\Controllers\AccountController@showUser` | App\Http\Middleware\EnsureAccountAuthenticated |
| PATCH | `api/v1/students/{user}` | `App\Http\Controllers\AccountController@updateUser` | App\Http\Middleware\EnsureAccountAuthenticated |
| DELETE | `api/v1/students/{user}` | `App\Http\Controllers\AccountController@destroyUser` | App\Http\Middleware\EnsureAccountAuthenticated |

## Request/response contract by module

The route table lists current URI/handler; exact validation rules reside in each controller. Request fields below are form/API families found in controllers and frontend.

### Framework/web endpoints outside `/api/*`

| Method | URI | Purpose / access note |
|---|---|---|
| GET / HEAD | `/sanctum/csrf-cookie` | Laravel Sanctum CSRF cookie bootstrap used by cookie-authenticated SPA requests. |
| GET / POST / HEAD | `/broadcasting/auth` | Authenticates private Reverb/Echo channels; channel callback in `routes/channels.php` checks the conversation participant. |
| GET / HEAD, PUT | `/storage/{path}` | Public storage serving routes registered by framework; visibility of uploaded content depends on where file was stored. Course lesson files use controller download endpoints as well. |
| GET / HEAD | `/up` | Laravel health check. |
| GET / HEAD | `/` | Laravel web root closure/fallback; React runs from Vite on its own dev origin. |

| Module | Main inputs | Response/data effects |
|---|---|---|
| Authentication | name/email/password/account type/profile; login email/password; reset email/token/new password; profile optional name/phone/image and role fields | Session/account payload; passwords hashed; instructor application starts pending. Reset mail needs mail configuration. |
| Course discovery | search, category/category_ids, level, price range/currency, sort/page/per_page; status/type for admin | Paginated localized courses with category/instructor/aggregates; recommendations are student-only and omit enrolled courses. |
| Course management | title, description, category_id, level, price/currency, thumbnail, localized fields/source locale; status/review actions | Course record, transitions and thumbnail path/URL; owner/admin rules apply. |
| Lesson/material | title/description/content/order/status/video_url/content_type/practice fields/group notes; material title/type/file | Lesson/material records and protected file response. |
| Quiz authoring | title/description/pass score/total marks/time/max attempts; question text/type/difficulty/marks/explanation; options/is_correct/order/status | Quiz/question/options. AI preview returns before persistence; AI save creates draft; publish creates student notifications. |
| Quiz attempt | selected option IDs / short-answer text; submit | Persisted attempt, server score/pass/percentage/status and history; answer feedback is restricted by grading policy. |
| AI course assistance | course title/category/level/locale/goals for plan; text/source and target locale for translation | JSON suggestion; generation is preview-only, explicit save/update is separate. |
| Chat | course ID to open/create conversation; message text (limit 5000); pagination | Persistent private conversation/messages and broadcast event for participants. |
| Meeting/notification | student_id/title/scheduled_at/meeting_url; cancel/read operations | Meeting state and database notification records. |
| Payments/commission | course checkout; signed Stripe event; pagination | Payment/enrollment/commission transactional updates. Paid enrollment relies on verified payment. |
| Review/certificate/reward | rating/comment/report reason/moderation decision; certificate enrollment; badge definition/award | Review/moderation state, certificate/document, badge awards. Role/ownership is controller-enforced. |

## Controller and service map

| Controller/service | Responsibility |
|---|---|
| AuthController, AccountController, ProfileController, LocalePreferenceController | Login/registration/session, admin account listings, profile and locale. |
| CourseController, CategoryController, InstructorCategoryController, RecommendationController, StudentPreferenceController | Marketplace, categories, course transitions and student interests/recommendations. |
| LessonController, LessonMaterialController, EnrollmentController | Content/material access, enrollment/progress. |
| QuizController, QuestionController, QuestionOptionController, QuizAttemptController | Quiz authoring, questions/options and server-graded attempts. |
| AiQuizController, AiCourseAssistController, AiContentService | AI quiz generation/review-save, course planning/translation and response parsing. |
| ConversationController, MessageSent | Conversation permissions/persistence and private broadcasts. |
| InstructorMeetingController, NotificationController | Instructor meeting lifecycle and student notifications. |
| PaymentController, StripeCheckoutController, CommissionController | Checkout/webhook and payment/commission data. |
| ReviewController, AdminDashboardController, InstructorDashboardController | Course/instructor reviews, moderation and dashboard summaries. |
| BadgeController, CertificateController | Badge definitions/awards and certificate issue/document/verification. |

## Tables and relationships

| Table(s) | Purpose / principal relationships |
|---|---|
| `users`, `instructors`, `admins` | Separate account types/auth providers; status and locale/profile fields. |
| `categories`, `instructor_categories`, `student_category_preferences`, `user_categories` | Instrument/subject taxonomy, instructor skills and student preference pivots. Both student-category pivot designs exist; current recommendation code uses category preferences. |
| `courses`, `lessons`, `lesson_materials` | Instructor owns courses; course has category/lessons; lesson has materials. Course/lesson localized fields and translation metadata. |
| `enrollments`, `lesson_progress` | Student-course enrollment with price/status/completion; progress relates enrollment to lesson. |
| `quizzes`, `questions`, `question_options`, `quiz_attempts`, `quiz_answers` | Lesson quizzes, question/options, user attempt and grading answers. |
| `payments`, `commissions` | Payment belongs to enrollment; commission records instructor/platform split. |
| `reviews`, `instructor_reviews` | Ratings attach to enrollment; review report/moderation metadata links admin. |
| `conversations`, `messages` | Course-scoped one-to-one thread and polymorphic sender; private broadcast channel. |
| `notifications`, `instructor_meetings` | Database notifications and meeting details. |
| `badges`, `user_badges`, `certificates` | Badge catalog/awards and certificates per eligible enrollment. |
| `personal_access_tokens`, `password_reset_tokens`, `sessions`, `jobs`, `job_batches`, `failed_jobs`, `cache`, `cache_locks` | Framework authentication, reset, session, queue and cache infrastructure. |

## Observed integration gaps / ambiguity

1. **Duplicate preference/recommendation APIs:** `/api/v1/student/preferences` and `/api/v1/students/me/category-preferences`; `/student/recommended-courses` and `/courses/recommended`. Frontend appears to use latter preference routes. Ownership/deprecation needs clarification.
2. Locale is currently Arabic-only. Locale endpoints may remain, but supported-locale policy rejects English.
3. Category mutation routes lack route middleware, but CategoryController explicitly requires admin account type. That controller guard should remain covered by tests.
4. Learning, progress, lesson/material/quiz/question reads lack route middleware in some cases; controllers/access helpers enforce access. Keep route and domain authorization distinct.
5. Generic account auth covers student, instructor and admin; endpoint-specific access depends on controller checks. Do not infer role permission from middleware alone.
6. Framework queue tables exist, but no custom job/listener was found in conventional app paths; emails/push delivery is not established. Notifications are database records in current flows.
7. Stripe webhook is unauthenticated at session layer and relies on Stripe signature validation and event-state checks.

