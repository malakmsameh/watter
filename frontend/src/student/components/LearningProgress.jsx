import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiRequest } from '../../api/client'

export default function LearningProgress() {
  const { t } = useTranslation()
  const [courses, setCourses] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const enrollments = []
        let page = 1
        let lastPage = 1
        do {
          const enrollmentPage = await apiRequest(`/api/v1/enrollments?per_page=100&page=${page}`)
          enrollments.push(...(enrollmentPage.data || []))
          lastPage = enrollmentPage.last_page || 1
          page += 1
        } while (page <= lastPage)
        const progressRows = await Promise.all(enrollments
          .filter((item) => ['active', 'completed'].includes(item.status) && item.course)
          .map(async (item) => {
            const result = await apiRequest(`/api/v1/enrollments/${item.id}/progress`)
            return { enrollment: item, progress: result.data }
          }))
        if (active) {
          setCourses(progressRows)
          setStatus('ready')
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message)
          setStatus('error')
        }
      }
    }
    void load()
    return () => { active = false }
  }, [])

  if (status === 'loading') return <section className="learning-progress-section" aria-busy="true"><p role="status">{t('learningProgressLoading')}</p></section>
  if (status === 'error') return <section className="learning-progress-section"><p className="learning-progress-error" role="alert">{error}</p></section>
  if (courses.length === 0) return null

  return <section className="learning-progress-section" aria-labelledby="learning-progress-title">
    <div className="learning-progress-heading"><div><p className="eyebrow">{t('studentWorkspace')}</p><h2 id="learning-progress-title">{t('learningProgressTitle')}</h2></div><a href="/student/quizzes">{t('continueLearning')} →</a></div>
    <div className="learning-progress-list">{courses.map(({ enrollment, progress }) => {
      const course = enrollment.course
      const percent = Math.round(Number(progress?.completion_percentage || 0))
      const target = progress?.resume_id ? `/student/lessons/${progress.resume_id}` : `/student/courses/${course.id}`
      return <article className="learning-progress-card" key={enrollment.id}>
        <div className="learning-progress-card-heading"><h3 dir="auto">{course.title}</h3><strong>{percent}%</strong></div>
        <progress value={percent} max="100" aria-label={t('courseProgress', { course: course.title })}>{percent}%</progress>
        <p>{t('lessonsCompleted', { completed: progress?.completed_lessons || 0, total: progress?.total_lessons || 0 })}</p>
        <a href={target}>{enrollment.status === 'completed' ? t('reviewCourse') : t('continueCourse')} →</a>
      </article>
    })}</div>
  </section>
}
