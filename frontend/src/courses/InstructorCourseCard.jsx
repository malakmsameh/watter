import { formatArabicCurrency } from '../utils/formatArabicCurrency'

export default function InstructorCourseCard({ course, mode, onManage, onEdit, onDelete }) {
  const actionLabel = mode === 'lessons' ? 'عرض الدروس'
    : mode === 'quizzes' ? 'إنشاء اختبار' : 'إدارة الدورة'
  const artwork = course.thumbnail
    ? { backgroundImage: `linear-gradient(0deg, rgb(0 31 52 / 62%), transparent), url("${course.thumbnail}")` }
    : undefined
  const editable = ['draft', 'rejected'].includes(course.status)
  const deletable = ['draft', 'rejected', 'archived'].includes(course.status) && !course.enrollments_count
  const levels = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' }
  const statuses = {
    draft: 'مسودة', pending_review: 'قيد المراجعة', published: 'منشورة',
    rejected: 'مرفوضة', archived: 'مؤرشفة',
  }

  return (
    <article className="course-card">
      <div className="course-art" style={artwork}>
        <span className="course-category">{course.category?.name_ar || course.category?.name || 'موسيقى'}</span>
        <span className={`status-pill status-${course.status}`}>
          {statuses[course.status] || course.status}
        </span>
        {!course.thumbnail && <span className="course-note" aria-hidden="true">♫</span>}
      </div>
      <div className="course-card-body">
        <div className="course-meta">
          <span>{levels[course.level] || course.level}</span>
          <span>{Number(course.price) === 0 ? 'مجاناً' : formatArabicCurrency(course.price, course.currency)}</span>
        </div>
        <h3>{course.title}</h3>
        <p className="course-description">{course.description}</p>
        <div className="course-card-footer">
          <span className="course-lessons">♬ {course.lessons_count ?? 0} درس</span>
          <button className="button button-soft" type="button" onClick={() => onManage(course)}>
            {actionLabel}
          </button>
        </div>
        {mode === 'courses' && (editable || deletable) && (
          <div className="course-card-actions">
            {editable && <button className="text-button" type="button" onClick={() => onEdit(course)}>تعديل</button>}
            {deletable && <button className="text-button danger-text" type="button" onClick={() => onDelete(course)}>حذف</button>}
          </div>
        )}
      </div>
    </article>
  )
}
