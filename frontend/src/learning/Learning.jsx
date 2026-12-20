import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import { api, allLessons, groups, instrumentFor, renderResources } from './learningShared'
import LessonEditor from './LessonEditor'
import { setLearningEditor, setLearningPractice } from '../ui/uiSlice'
import PracticeKit from './PracticeKit'
import Piano from './Piano'
import CourseChat from '../chat/CourseChat'
import './learning.css'

export default function Learning() {
  const { t, i18n: language } = useTranslation()
  const dispatch = useDispatch()
  const learningMode = useSelector((state) => state.ui.learningMode)
  const route = location.pathname.match(/^\/courses\/(\d+)\/(learn|lessons\/edit)\/?$/)
  const courseId = route?.[1]
  const editing = route?.[2] !== 'learn'
  const [group, setGroup] = useState(() => {
    const params = new URLSearchParams(location.search)
    const selected = params.get('mode') || learningMode
    return Object.hasOwn(groups, selected) ? selected : 'adult'
  })
  const course = 'courses/' + courseId
  const [signedOut, setSignedOut] = useState(false)
  const [state, setState] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [practiceOpen, setPracticeOpen] = useState(false)
  const [revision, refresh] = useState(0)
  const selected = new URLSearchParams(location.search).get('lesson')
  useEffect(() => {
    let ignore = false
    async function load() {
      const { data } = await api(course + '/learning')
      if (editing && !data.can_manage)
        throw Error(i18n.t('learningOwnerRequired'))
      const items = editing ? await allLessons(course) : data.lessons
      const id = selected ? Number(selected) : editing ? null : data.resume_id
      const current = items.find((item) => item.id === id)
      if (selected && !current)
        throw Error(i18n.t('learningLessonUnavailable'))
      const lesson =
        current && !current.locked ? (await api('lessons/' + id)).data : null
      if (!ignore) setState({ data, items, current, lesson })
    }
    load().catch((e) => {
      if (!ignore) {
        if (e.status === 401) setSignedOut(true)
        else setError(e.message)
      }
    })
    return () => {
      ignore = true
    }
  }, [course, editing, selected, revision])

  useEffect(() => {
    if (!state) return
    dispatch(setLearningEditor({ lesson: state.lesson, nextOrder: (state.items.at(-1)?.order || 0) + 1 }))
    dispatch(setLearningPractice({ instrument: instrumentFor(state.lesson), octave: state.lesson?.piano_octave || 4 }))
  }, [dispatch, state])
  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      refresh((n) => n + 1)
    } catch (e) {
      if (e.status === 401) setSignedOut(true)
      else setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  const locale = language.resolvedLanguage?.startsWith('en') ? 'en' : 'ar'
  const direction = locale === 'ar' ? 'rtl' : 'ltr'
  if (signedOut) return <div className="learning" dir={direction} lang={locale}><p role="alert">{t('learningSignInRequired')}</p></div>
  const alert = error && <p role="alert">{error}</p>
  if (!state)
    return (
      <div className="learning" dir={direction} lang={locale}>
        {alert || t('learningLoadingLessons')}
      </div>
    )
  const { data, items, current, lesson } = state
  const notes = lesson?.group_notes?.[group] || lesson?.content
  const index = items.indexOf(current)
  const next = items[index + 1]
  const prev = items[index - 1]
  return (
    <div className="learning" dir={direction} lang={locale}>
      <header>
        <a href="/" className="brand">
          <b>▮▥▮</b> WATTAR {locale === 'ar' && <small lang="ar">وتّر</small>}
        </a>
        <span>{editing ? t('learningInstructorWorkspace') : t('learningMyLearning')}</span>
        {data.can_manage && (
          <a href={'/' + course + (editing ? '/learn' : '/lessons/edit')}>
            {editing ? t('learningViewCourse') : t('learningEditLessons')} ↗
          </a>
        )}
      </header>
      {!editing && (
        <div className="audiences" role="group" aria-label={t('learningGroup')}>
          {Object.entries(groups).map(([id, labelKey]) => (
            <button
              key={id}
              aria-pressed={group === id}
              onClick={() => {
                setGroup(id)
                const url = new URL(location.href)
                url.searchParams.set('mode', id)
                history.replaceState(null, '', url)
              }}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
      )}
      <div className="layout">
        <article>
          <small>
            {editing
              ? t('learningCourseEditor')
              : current
                ? t('learningLessonNumber', { number: String(index + 1).padStart(2, '0') })
                : t('learningMyCourse')}
            / {data.course.title}
          </small>
          <h1>
            {editing
              ? lesson
                ? t('learningEditLesson')
                : t('learningCreateLesson')
              : current?.title || t('learningNoLessons')}
          </h1>
          {!editing && data.role === 'student' && data.has_access && <div className="learning-contact"><span>{data.course.title}</span><CourseChat /></div>}
          {alert}
          {editing ? (
            <LessonEditor />
          ) : current?.locked ? (
            <section className="panel">
              <h2>{t('learningPremiumLesson')}</h2>
              <p>
                {t('learningFirstThreeFree')} {t('learningPaymentFromFourth')}
              </p>
            </section>
          ) : (
            lesson && (
              <>
                <p>{lesson.description}</p>
                {lesson.youtube_id && (
                  <section className="watch">
                    <iframe
                      title={'Video lesson: ' + lesson.title}
                      src={
                        'https://www.youtube-nocookie.com/embed/' +
                        lesson.youtube_id +
                        '?playsinline=1&rel=0'
                      }
                      allow="encrypted-media; picture-in-picture; fullscreen"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={
                        'https://www.youtube.com/watch?v=' + lesson.youtube_id
                      }
                    >
                      {t('learningWatchYoutube')} ↗
                    </a>
                  </section>
                )}
                {lesson.materials
                  .filter((m) => m.material_type === 'video')
                  .map((m) => (
                    <video
                      key={m.id}
                      aria-label={m.title}
                      controls
                      playsInline
                      preload="metadata"
                      src={'/api/v1/materials/' + m.id + '/file'}
                    />
                  ))}
                {notes && (
                  <section className="panel">
                    <h2>
                      {group === 'kids'
                        ? t('learningYourTurn')
                        : group === 'teen'
                          ? t('learningPracticeChallenge')
                          : t('learningLessonNotes')}
                    </h2>
                    <p aria-live="polite">{notes}</p>
                  </section>
                )}
                {instrumentFor(lesson) !== 'none' && <section className="panel practice"><div className="tools"><div><small>{t('learningOptionalPractice')}</small><h2>{t('learningTryInstrument', { instrument: t(`learningInstrument_${instrumentFor(lesson)}`) })}</h2></div><button type="button" aria-expanded={practiceOpen} onClick={() => setPracticeOpen((open) => !open)}>{t(practiceOpen ? 'learningCloseInstrument' : 'learningOpenInstrument', { instrument: t(`learningInstrument_${instrumentFor(lesson)}`) })}</button></div>{practiceOpen && (instrumentFor(lesson) === 'piano' ? <Piano /> : <PracticeKit />)}</section>}
                {renderResources(lesson, null, t)}
                <div className="tools">
                  {prev && <a href={'?lesson=' + prev.id}>← {t('previous')}</a>}
                  {data.role === 'student' && !current.completed && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        run(() =>
                          api(course + '/learning/progress', 'POST', {
                            lesson_id: lesson.id,
                            is_completed: true,
                          }),
                        )
                      }
                    >
                      {t('learningMarkComplete')} ✓
                    </button>
                  )}
                  {current.completed && <strong>✓ {t('learningCompleted')}</strong>}
                  {next && (
                    <a className="action" href={'?lesson=' + next.id}>
                      {next.locked ? t('learningPremiumLesson') : t('learningNextLesson')} →
                    </a>
                  )}
                </div>
              </>
            )
          )}
        </article>
        <aside className="panel">
          <small>{t('learningCourseContent')}</small>
          <h2>{data.course.title}</h2>
          {!editing && !data.has_access && data.role === 'student' && (
            <div className="coursePayment">
              <strong>{t('learningFirstThreeLessons')}</strong>
              <a className="action" href={'/courses/' + courseId}>{t('learningViewCourseAndCheckout')}</a>
              <small>{t('paymentRequiredNotice')}</small>
            </div>
          )}
          {editing ? (
            <a className="action" href={location.pathname}>
              + {t('learningNewLesson')}
            </a>
          ) : (
            data.role === 'student' && (
              <>
                <progress
                  aria-label={t('learningCourseProgress')}
                  max="100"
                  value={data.completion_percentage}
                />
                <p>
                  {t('learningLessonsCompleted', { completed: data.completed_lessons, total: data.total_lessons, percentage: data.completion_percentage })}
                </p>
                {data.resume_id && (
                  <a href={'?lesson=' + data.resume_id}>{t('learningResume')} →</a>
                )}
              </>
            )
          )}
          <nav aria-label={t('learningCourseLessons')}>
            {items.map((item, i) => (
              <a
                key={item.id}
                aria-current={item.id === current?.id ? 'step' : undefined}
                href={'?lesson=' + item.id}
              >
                <b>{item.completed ? '✓' : editing ? item.order : i + 1}</b>
                <div>
                  {item.title}
                  <small>
                    {editing
                      ? t(`status_${item.status}`, { defaultValue: item.status })
                      : item.locked
                        ? t('learningLockedPremium')
                        : item.preview
                          ? t('learningFreePreview')
                          : t(`learningContentType_${item.content_type}`, { defaultValue: item.content_type })}
                  </small>
                </div>
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  )
}
