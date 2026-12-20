import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { apiData, apiRequest } from '../api/client'
import {
  coursePageFailed, coursePageLoaded, coursePageLoading,
  enrollmentCompleted, enrollmentFailed, enrollmentStarted,
} from './coursePageSlice'
import StudentCourseLayout from './StudentCourseLayout'
import CourseChat from '../chat/CourseChat'
import { formatArabicCurrency } from '../utils/formatArabicCurrency'
import './discovery.css'

const levels = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' }

// Get the course and the student's enrollment from the API.
async function loadCourse(courseId, token, accountType) {
  const [courseResult, session] = await Promise.all([
    apiRequest(`/api/v1/courses/${courseId}`),
    (token
      ? apiRequest('/api/v1/auth/me', { token }).then((result) => ({ role: result.account_type }))
      : apiRequest('/api/v1/session').then(apiData)
    ).catch(() => null),
  ])

  const isStudent = session?.role === 'student' || (!session?.role && accountType === 'student')
  let enrollment = null
  if (isStudent) {
    const result = await apiRequest(`/api/v1/enrollments?course_id=${courseId}&per_page=100`, { token })
    enrollment = (apiData(result) || [])[0] || null
  }

  return {
    course: apiData(courseResult),
    student: isStudent,
    enrollment,
  }
}

export default function CourseDetailsPage({ courseId }) {
  const dispatch = useDispatch()
  const { token, accountType } = useSelector((state) => state.auth)
  const { course, student, enrollment, loading, enrolling, loadError, enrollError, notice } =
    useSelector((state) => state.coursePage)
  const [loginMessage, setLoginMessage] = useState('')
  const lessons = course?.lessons || []
  const isPaid = Number(course?.price) > 0

  const refreshCourse = useCallback(async (isActive = () => true) => {
    dispatch(coursePageLoading())
    try {
      const data = await loadCourse(courseId, token, accountType)
      if (isActive()) dispatch(coursePageLoaded(data))
    } catch (error) {
      if (isActive()) dispatch(coursePageFailed(error.message))
    }
  }, [accountType, courseId, dispatch, token])

  useEffect(() => {
    let active = true
    void refreshCourse(() => active)
    return () => { active = false }
  }, [refreshCourse])

  // Enroll a student in a free course.
  async function enroll() {
    setLoginMessage('')
    if (!student) {
      setLoginMessage('سجّل الدخول بحساب طالب للالتحاق بالدورة.')
      return
    }
    if (isPaid) {
      window.location.assign(`/student/checkout/${course.id}`)
      return
    }

    dispatch(enrollmentStarted())
    try {
      const result = apiData(await apiRequest('/api/v1/enrollments', {
        method: 'POST',
        body: { course_id: course.id },
        token,
      }))
      dispatch(enrollmentCompleted(result))
    } catch (error) {
      dispatch(enrollmentFailed(error.message))
    }
  }

  if (loading) return (
    <StudentCourseLayout page="course">
      <p role="status">جارٍ تحميل الدورة…</p>
    </StudentCourseLayout>
  )

  if (loadError || !course) return (
    <StudentCourseLayout page="course">
      <p className="catalog-error" role="alert">{loadError || 'تعذر العثور على هذه الدورة.'}</p>
      <a className="text-link" href="/courses">العودة إلى الدورات</a>
    </StudentCourseLayout>
  )

  const canEnroll = !enrollment || enrollment.status === 'pending'
  const buttonText = enrolling ? 'جارٍ التسجيل…' : isPaid ? 'المتابعة إلى الدفع' : 'التحق مجاناً'
  const instructor = course.instructor || {}

  return (
    <StudentCourseLayout page="course">
      <div className="course-details-shell">
        <a className="text-link" href="/courses">← العودة إلى الدورات</a>
        <header className="course-detail-heading">
          <p className="eyebrow">{course.category?.name_ar || course.category?.name || 'موسيقى'}</p>
          <h1>{course.title}</h1>
          <p>{instructor.name || 'مدرّس'} · {levels[course.level] || course.level}</p>
        </header>

        <div className="course-detail-layout">
          <div className="course-detail-main">
            {course.thumbnail
              ? <img className="course-detail-image" src={course.thumbnail} alt="" />
              : <div className="course-detail-placeholder">دورة موسيقية</div>}

            <section className="detail-section">
              <h2>عن الدورة</h2>
              <p className="course-detail-description">{course.description}</p>
            </section>

            <section className="detail-section">
              <h2>دروس الدورة</h2>
              {lessons.length ? (
                <ol className="curriculum-list">
                  {lessons.map((lesson) => <li key={lesson.id}>{lesson.title}</li>)}
                </ol>
              ) : <p className="muted-note">لا توجد دروس بعد.</p>}
            </section>
          </div>

          <aside className="course-detail-sidebar">
            <section className="course-price-card">
              <p>سعر الدورة</p>
              <strong className="course-price">
                {isPaid ? formatArabicCurrency(course.price, course.currency) : 'مجاناً'}
              </strong>
              <p>المدرّس: {instructor.name || 'غير محدد'}</p>
              {canEnroll && (
                <button className="primary-link" type="button" disabled={enrolling} onClick={enroll}>
                  {buttonText}
                </button>
              )}
              {isPaid && canEnroll && <p>يمكنك التسجيل عند توفر الدفع.</p>}
              {!canEnroll && <p role="status">أنت مسجل في هذه الدورة.</p>}
              {loginMessage && <p role="status">{loginMessage}</p>}
              {notice && <p role="status">{notice === 'enrollmentSuccess' ? 'تم تسجيلك في الدورة.' : 'التسجيل بانتظار الدفع.'}</p>}
              {enrollError && <p className="catalog-error" role="alert">{enrollError}</p>}
              {student && ['active', 'completed'].includes(enrollment?.status) && <CourseChat courseId={course.id} />}
            </section>
          </aside>
        </div>
      </div>
    </StudentCourseLayout>
  )
}
