import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiRequest } from '../api/client'

export default function LearningStreak() {
  const { i18n } = useTranslation()
  const ar = i18n.resolvedLanguage?.startsWith('ar')
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    async function load() {
      try {
        const response = await apiRequest('/api/v1/student/streak?timezone=' + encodeURIComponent(timezone), { signal: controller.signal })
        if (!controller.signal.aborted) { setData(response.data); setError(false) }
      } catch {
        if (!controller.signal.aborted) setError(true)
      }
    }
    load()
    const timer = setInterval(load, 60000)
    const refresh = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', refresh)
    return () => { controller.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [retry])

  return <section className="learning-streak" aria-label={ar ? 'أيام التعلّم المتتالية' : 'Learning streak'}>
    <div className="streak-summary">
      <span className="streak-flame" aria-hidden="true">
        <svg width="30" height="34" viewBox="0 0 24 28" fill="none">
          <path d="M13 2c1 6-5 7-5 12-2-1-3-3-3-3-3 5-3 9 0 12 4 4 11 4 15-1 4-6-1-13-4-15 0 4-1 5-2 6 0-4 0-7-1-11Z" fill="currentColor" />
          <path d="M12 16c0 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-4-3-6Z" fill="#dffb65" />
        </svg>
      </span>
      <div><h2>{ar ? 'أيام التعلّم المتتالية' : 'Learning streak'}</h2>
        {data && <strong>{data.current} <small>{ar ? 'أيام متتالية' : 'consecutive days'}</small></strong>}
        {!data && !error && <p role="status">{ar ? 'جارٍ التحميل…' : 'Loading…'}</p>}
        {data && <p>{ar ? 'أطول سلسلة' : 'Longest streak'} · {data.longest} {ar ? 'أيام' : 'days'}</p>}
      </div>
    </div>
    {data && <div className="streak-week">
      <ol>{data.week.map(day => <li key={day.date} className={day.active ? 'active' : ''}>
        <span>{new Date(day.date + 'T12:00:00').toLocaleDateString(ar ? 'ar' : 'en', { weekday: 'short' })}</span>
        <span className="streak-day" aria-label={day.date + ' · ' + (day.active ? (ar ? 'مكتمل' : 'Completed') : (ar ? 'غير مكتمل' : 'Not completed'))}>{day.active ? '✓' : '·'}</span>
      </li>)}</ol>
      <p>{data.active_today
        ? (ar ? 'أحسنت! أكملت تعلّمك اليوم.' : 'Well done! You completed a lesson today.')
        : (ar ? 'أكمل درساً اليوم لتتابع سلسلة تعلّمك.' : 'Complete a lesson today to keep your streak going.')}</p>
    </div>}
    {error && <div role="status"><p>{ar ? 'تعذّر تحميل أيام التعلّم.' : 'Could not load your streak.'}</p>
      <button type="button" onClick={() => setRetry(value => value + 1)}>{ar ? 'إعادة المحاولة' : 'Try again'}</button>
    </div>}
  </section>
}

