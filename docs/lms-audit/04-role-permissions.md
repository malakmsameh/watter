# 4. Role and Permission Matrix

This table is derived from frontend route guards, `EnsureAccountAuthenticated`, `AccountContext`, quiz access helpers and controller checks. “Conditional” means the rule depends on ownership, enrollment, approval status or controller-level validation; see [business rules](05-business-rules.md). This is a source-derived map, not a claim every combination has browser-tested.

| Action | Guest | Student | Instructor | Admin |
|---|---|---|---|---|
| View public landing/catalog/categories/course details | Yes | Yes | Yes | Yes |
| Search/filter courses and view public reviews | Yes | Yes | Yes | Yes |
| View protected lesson content/material file | No | Enrolled and eligible lessons only | Own course/editor rules | Admin/course rules vary |
| Register student | Yes | — | — | — |
| Register instructor application | Yes | — | — | — |
| Approve/reject instructor | No | No | No | Yes |
| Student profile/preferences | No | Own profile/preferences | No | Admin may update account |
| Create/edit course | No | No | Create only when approved/active; edit own course subject to status rules | Can update/manage courses; admin UI manages/feature/unpublish/archive |
| Submit course for review | No | No | Own course | No (admin reviews) |
| Review/publish/unpublish/archive course | No | No | Submit own eligible course; may unpublish/archive own course | Review/approve/publish courses; manage status |
| Delete course | No | No | Own course; dependency/status constraints | Admin path must be checked per controller |
| Create/edit lesson/material | No | No | Own course | Admin can access some management paths; verify action-specific policy |
| Create/edit/publish quiz | No | No | Own lesson/course; draft/attempt locks apply | QuizAccess allows admin management |
| Take quiz / see own results | No | Active student, enrolled, lesson/course/quiz published | No student attempt | Admin can view/manage quiz data; not a student attempt |
| See quiz gradebook | No | No (own history/results only) | Owner instructor | Admin via quiz access path |
| Enroll in course | No | Own enrollment; free or confirmed paid | Cannot self-enroll as student | Admin capabilities are endpoint-specific |
| Add student to own course | No | No | Owner path exists; exact UI/API policy must be checked | Admin-specific behavior varies |
| Course chat | No | Eligible enrolled student | Assigned course instructor | Not a participant unless allowed by specific backend policy |
| Schedule meeting with enrolled student | No | No | Own enrolled students | Not an instructor meeting actor |
| Read/mark own notifications | No | Own | Own | Own |
| Review course/instructor | No | Eligible enrolled student; one review per enrollment as modeled | No | Admin moderation only |
| Report a review | No | Authenticated account/controller policy | Authenticated account/controller policy | Yes where allowed |
| Moderate reported review | No | No | No | Yes |
| View own payments/certificates/rewards | No | Own data | Instructor commissions/certificates endpoints | Administrative data according to controller policy |
| Manage users/instructors/categories/badges | No | No | No | Yes, where the corresponding admin controller check exists |
| Change platform AI/provider settings | No | No | No | No settings UI/API found |
| Use AI quiz/course assistance | No | No | Authenticated instructor ownership/approval rules | Quiz assistance access may include admin; course-assist role rules need exact endpoint test |

## Authentication/authorization notes

- `AccountGate` is a UX guard only. Laravel must still enforce every private operation.
- `EnsureAccountAuthenticated` accepts any recognized account role; it does not itself enforce an endpoint-specific role.
- Several reads have no route middleware and rely on controller access helpers. Direct API requests must be tested, not only hidden UI controls.
- Admin resource pages are generic and can make backend access appear broader than intended. Verify every resource action's controller authorization.
- `CategoryController` mutation actions explicitly require admin even though those routes lack account middleware.
- `QuizAccess::manage` permits admin or approved active instructor who owns the course; `QuizAccess::enrolled` requires active student and active/completed enrollment with published content.
