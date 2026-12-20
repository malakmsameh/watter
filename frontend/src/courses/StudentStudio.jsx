import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiRequest } from '../api/client'
import '../design/wattar-theme.css'
import StudioArtwork from './StudioArtwork'
import LearningStreak from './LearningStreak'

export default function StudentStudio({ name }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage || 'en'
  const [enrollments, setEnrollments] = useState(null)
  const [meetings, setMeetings] = useState(null)
  const [progress, setProgress] = useState({})
  const ar = locale.startsWith('ar')

  useEffect(() => {
    const controller = new AbortController()

    for (const item of (enrollments || []).filter(item => ['active','completed'].includes(item.status) && item.course?.id).slice(0,3)) {
      apiRequest('/api/v1/courses/' + item.course.id + '/learning', { signal: controller.signal })
        .then(({data}) => {
          if (!controller.signal.aborted) setProgress(current => ({ ...current, [item.course.id]: data }))
        }).catch(() => { /* The course link stays available if progress is unavailable. */ })
    }
    return () => controller.abort()
  }, [enrollments])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    function load(path, update) {
      apiRequest('/api/v1/' + path, { signal })
        .then(({ data }) => { if (!signal.aborted) update(data || []) })
        .catch(() => { if (!signal.aborted) update(false) })
    }
    load('enrollments?per_page=100', setEnrollments)
    load('student/meetings', setMeetings)
    return () => controller.abort()
  }, [locale])

  const active = (enrollments || []).filter(item => item.status === 'active' && item.course?.id)
  const learning = (enrollments || []).filter(item => ['active','completed'].includes(item.status) && item.course?.id)
  const course = active[0]?.course
  const resume = course && progress[course.id]?.resume_id
  const resumeHref = course ? '/courses/' + course.id + '/learn' + (resume ? '?lesson=' + resume : '') : '/courses'
  const upcoming = (meetings || []).filter(item => item.status !== 'cancelled' && new Date(item.scheduled_at) >= new Date())
    .sort((a, b) => Date.parse(a.scheduled_at) - Date.parse(b.scheduled_at)).slice(0, 2)
  const date = new Date().toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })

  return <div className="wattar-design studio-frame">
    <div className="studio">
      <div className="heading between">
        <div>
          <small>{date} / {t('studioLabel')}</small>
          <h1>{t('studentHomeTitle', { name })}</h1>
          <p>{ar ? 'مساحتك للممارسة والتعلّم، خطوة بخطوة.' : 'Your space to practise, learn, and keep moving forward.'}</p>
        </div>
        <a className="btn streak" href="/student/courses">♫ {t('myCourses')}{enrollments && ' · ' + active.length}</a>
      </div>
      <LearningStreak />
      <div className="home">
        <section className="hero lime">
          <small>◉ {course ? t('continueLearning') : t('studioLabel')}</small>
          <h2>{course ? (ar ? 'كمّل رحلتك الموسيقية' : 'Keep your music moving.') : t('studioRhythm')}</h2>
          <p>{course?.['title_' + locale] || course?.title || t('browseByInstrument')}</p>
          <a className="btn" href={resumeHref}>
            ▶ {course ? t('learningResume') : t('exploreCourses')}
          </a>
          <div className="record" aria-hidden="true"><b>╵╹│╹╵</b></div>
        </section>
        <section className="card agenda">
          <small>{t('studioUpcoming')}</small>
          <div className="between"><h2>{t('studioAgenda')}</h2>
            <a className="btn" href="/student/meetings">{t('studioAll')}</a>
          </div>
          {upcoming.map(item => {
            const when = new Date(item.scheduled_at)
            return <a className="appointment" key={item.id} href="/student/meetings">
              <span className="date"><small>{when.toLocaleDateString(locale, { month: 'short' })}</small>{when.toLocaleDateString(locale, { day: 'numeric' })}</span>
              <span><b>{item.title}</b><br />{when.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })} · {item.duration_minutes} {t('minutes')}</span>
            </a>
          })}
          {!upcoming.length && <p className="studio-empty" role="status">{meetings === null ? t('student.loading') : meetings === false ? t('studioUnavailable') : t('studioNoMeetings')}</p>}
        </section>
      </div>
      <section className="home-learning" aria-labelledby="home-learning-title">
        <div className="home-learning-heading"><h2 id="home-learning-title">{ar ? 'رحلتك التعليمية' : 'Your learning journey'}</h2>
          <a href="/student/courses">{t('myCourses')}</a>
        </div>
        {enrollments === null ? <p role="status">{t('student.loading')}</p>
          : enrollments === false ? <p role="status">{ar ? 'تعذّر تحميل دوراتك. افتح صفحة دوراتي للمحاولة مجدداً.' : 'Could not load your courses. Open My courses to try again.'}</p>
          : learning.length === 0 ? <div className="home-learning-empty"><p>{ar ? 'ابدأ أول دورة، وستجد تقدّمك هنا.' : 'Start your first course and follow your progress here.'}</p>
            <a className="btn" href="/courses">{t('exploreCourses')}</a></div>
          : <div className="home-learning-grid">{learning.slice(0,3).map(item => {
            const status = progress[item.course.id]
            const next = status?.resume_id
            return <article className="home-learning-card" key={item.id}>
              <div className="home-learning-art"><StudioArtwork course={item.course} /></div>
              <div className="home-learning-body">
                <h3 dir="auto">{item.course.title}</h3>
                <p>{item.course.instructor?.name}</p>
                {status && <div className="home-progress">
                  <span>{ar ? 'الدروس المكتملة' : 'Lessons completed'} <bdi>{status.completed_lessons} / {status.total_lessons}</bdi></span>
                  <progress max="100" value={status.completion_percentage || 0} aria-label={ar ? 'التقدّم في الدورة' : 'Course progress'} />
                </div>}
                <a className="btn" href={'/courses/' + item.course.id + '/learn' + (next ? '?lesson=' + next : '')}>{item.status === 'completed' ? (ar ? 'مراجعة الدورة' : 'Review course') : t('continueLearning')}</a>
              </div>
            </article>
          })}</div>}
      </section>
    </div>
  </div>
}
