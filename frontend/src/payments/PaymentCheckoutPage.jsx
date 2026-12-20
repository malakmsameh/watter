import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import '../student/student.css'
import './payments.css'

export default function PaymentCheckoutPage({ courseId }) {
  const [course, setCourse] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(`/api/v1/courses/${courseId}`, { signal: controller.signal })
      .then((response) => setCourse(response.data))
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message)
      })
    return () => controller.abort()
  }, [courseId])

  return <section className="payment-checkout-page">
    <header><p className="student-kicker">الدفع</p><h1>إتمام شراء الدورة</h1><p>راجع معلومات الدورة قبل المتابعة.</p></header>
    {error && <p className="student-error" role="alert">{error}</p>}
    {!course && !error && <p role="status">جارٍ تحميل الدورة…</p>}
    {course && <div className="payment-checkout-layout">
      <article className="payment-course-card">
        {course.thumbnail
          ? <img src={course.thumbnail} alt="" />
          : <div className="payment-course-placeholder">دورة موسيقية</div>}
        <div><p className="student-kicker">{course.category?.name_ar || course.category?.name || 'دورة موسيقية'}</p><h2>{course.title}</h2><p>{course.instructor?.name}</p></div>
      </article>
      <aside className="payment-summary-card">
        <h2>ملخص الطلب</h2>
        <div><span>الوصول إلى الدورة</span><strong>{course.price === '0.00' || Number(course.price) === 0 ? 'مجاناً' : `${course.price} ${course.currency}`}</strong></div>
        <hr />
        <p className="payment-provider-note" role="status">الدفع الإلكتروني غير متاح حالياً.</p>
        <button className="student-button primary" type="button" disabled>المتابعة عند توفر الدفع</button>
        <a className="student-button" href={`/courses/${course.id}`}>العودة إلى الدورة</a>
      </aside>
    </div>}
  </section>
}
