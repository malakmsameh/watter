import { useState } from 'react'
import { apiData, apiRequest } from '../api/client'
import './courses.css'

export default function CourseActions({ course, onEdit, onUpdated, onDeleted }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const editable = ['draft', 'rejected'].includes(course.status)
  const canArchive = ['draft', 'rejected', 'published'].includes(course.status)
  const canDelete = ['draft', 'rejected', 'archived'].includes(course.status) && !course.enrollments_count

  // Send a course action to the server.
  async function perform(action, method = 'POST', question) {
    if (question && !window.confirm(question)) return
    setBusy(true)
    setError('')
    try {
      const result = await apiRequest(`/api/v1/courses/${course.id}${action}`, { method })
      if (method === 'DELETE') onDeleted(course.id)
      else onUpdated(apiData(result))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="course-actions">
      <div className="management-actions">
        {editable && <button className="button button-outline" type="button" disabled={busy} onClick={onEdit}>تعديل الدورة</button>}
        {editable && <button className="button button-primary" type="button" disabled={busy} onClick={() => void perform('/submit')}>إرسال للمراجعة</button>}
        {course.status === 'published' && <button className="button button-outline" type="button" disabled={busy} onClick={() => void perform('/unpublish', 'POST', 'هل تريد إلغاء نشر الدورة؟')}>إلغاء النشر</button>}
        {canArchive && <button className="button button-outline" type="button" disabled={busy} onClick={() => void perform('/archive', 'POST', 'هل تريد أرشفة الدورة؟')}>أرشفة الدورة</button>}
        {canDelete && <button className="button button-reject" type="button" disabled={busy} onClick={() => void perform('', 'DELETE', 'هل تريد حذف الدورة؟')}>حذف الدورة</button>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  )
}
