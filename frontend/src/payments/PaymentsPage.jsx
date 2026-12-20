import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiRequest } from '../api/client'
import './payments.css'

export default function PaymentsPage({ paymentId }) {
  const { t, i18n } = useTranslation()
  const [payments, setPayments] = useState(null)
  const [error, setError] = useState(null)
  const requestedPage = Number(new URLSearchParams(window.location.search).get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  function formatDate(value) {
    const date = new Date(value)
    return value && Number.isFinite(date.getTime())
      ? date.toLocaleDateString(i18n.resolvedLanguage, { year: 'numeric', month: 'short', day: 'numeric' })
      : '—'
  }
  const cancelled = new URLSearchParams(window.location.search).has('cancelled')
  const [lastPage, setLastPage] = useState(1)

  useEffect(() => {
    const controller = new AbortController()
    let timer
    let elapsed = 0
    let nextConfirmationAt = 0
    async function load() {
      try {
        const confirmPayment = paymentId && !cancelled && Date.now() >= nextConfirmationAt
        const url = paymentId
          ? '/api/v1/payments/' + encodeURIComponent(paymentId) + (confirmPayment ? '?confirm=1' : '')
          : '/api/v1/payments?page=' + page
        const response = await apiRequest(url, { signal: controller.signal })
        if (controller.signal.aborted) return
        if (confirmPayment) nextConfirmationAt = Date.now() + 10000
        const result = paymentId ? [response.data] : response.data
        if (!Array.isArray(result) || result.some(payment =>
          !payment?.id || typeof payment.status !== 'string' ||
          (paymentId && String(payment.id) !== paymentId)
        )) {
          setPayments(null)
          setError('pay.error')
          return
        }
        setPayments(result)
        setError(null)
        setLastPage(response.last_page || 1)
        if (paymentId && !cancelled && result[0]?.status === 'completed') {
          window.location.replace('/student/courses')
          return
        }
        if (paymentId && !cancelled && result[0]?.status === 'pending' && elapsed < 120000) {
          timer = window.setTimeout(() => {
            elapsed += 2000
            void load()
          }, 2000)
        }
      } catch (requestError) {
        if (controller.signal.aborted) return
        const status = requestError.status
        setPayments(null)
        setError(status === 401 || status === 419 ? 'pay.sessionExpired'
          : status === 403 || status === 404 ? 'pay.unavailable' : 'pay.error')
      }
    }
    void load()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [paymentId, page, cancelled])

  return <section className="payment-history-page">
    <header className="payment-history-heading">
      <p className="eyebrow">{t('studentWorkspace')}</p>
      <h1>{t(paymentId ? 'pay.result' : 'pay.history')}</h1>
      {paymentId && !error && <p>{t('paymentConfirmationDescription')}</p>}
    </header>
    {error && <div className="payment-history-card">
      <p className="payment-message error" role="alert">{t(error)}</p>
      <div className="payment-history-actions">
        {error === 'pay.sessionExpired' && <a className="primary-link" href="/student/login">{t('signIn')}</a>}
        <a className="secondary-link" href="/student/courses">{t('myCourses')}</a>
        {paymentId && <a className="text-link" href="/student/payments">{t('pay.history')}</a>}
      </div>
    </div>}
    {!error && !payments && <p role="status">{t('student.loading')}</p>}
    {payments?.length === 0 && <div className="payment-empty">
      <span aria-hidden="true">◈</span><h2>{t('pay.empty')}</h2>
      <a className="secondary-link" href="/courses">{t('exploreCourses')}</a>
    </div>}
    {payments?.map((payment) => {
      const course = payment.enrollment?.course
      const confirmed = payment.status === 'completed'
      return <article className="payment-history-card" key={payment.id}>
        <div className="payment-history-card-heading">
          <div>
            <small>{t('paymentTransaction', { id: payment.id })}</small>
            <h2>{course?.title || t('course')}</h2>
          </div>
          <span className={`my-course-status status-${payment.status}`}>{t('pay.' + payment.status, { defaultValue: payment.status })}</span>
        </div>
        <dl className="payment-facts">
          <div><dt>{i18n.resolvedLanguage?.startsWith('ar') ? 'المبلغ' : 'Amount'}</dt>
            <dd><bdi>{payment.amount} {payment.currency}</bdi></dd>
          </div>
          <div><dt>{i18n.resolvedLanguage?.startsWith('ar') ? (payment.paid_at ? 'تاريخ الدفع' : 'تاريخ العملية') : (payment.paid_at ? 'Paid on' : 'Transaction date')}</dt>
            <dd>{formatDate(payment.paid_at || payment.created_at)}</dd>
          </div>
        </dl>
        {cancelled && payment.status === 'pending' && <p>{t('pay.abandoned')}</p>}
        {paymentId && payment.status === 'pending' && !cancelled && <p className="payment-message" role="status">{t('paymentConfirming')}</p>}
        {confirmed && <p className="payment-message success" role="status">{t('paymentAddedToCourses')}</p>}
        <div className="payment-history-actions">
          {confirmed && course?.id && <a className="primary-link" href={`/courses/${course.id}/learn`}>{t('continueLearning')}</a>}
          {confirmed && <a className="secondary-link" href="/student/courses">{t('myCourses')}</a>}
          {course?.id && <a className="text-link" href={'/courses/' + course.id}>{t('pay.course')}</a>}
          {paymentId && <a className="text-link" href="/student/payments">{t('pay.history')}</a>}
        </div>
      </article>
    })}
    <div className="student-actions">
      <button className="student-button" onClick={() => window.location.reload()}>{t('pay.refresh')}</button>
      {!paymentId && page > 1 && <a className="student-button" href={'?page=' + (page - 1)}>{t('previous')}</a>}
      {!paymentId && page < lastPage && <a className="student-button" href={'?page=' + (page + 1)}>{t('next')}</a>}
    </div>
  </section>
}
