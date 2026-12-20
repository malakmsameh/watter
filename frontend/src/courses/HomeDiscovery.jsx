import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { apiData, apiRequest } from '../api/client'
import CourseCard from './CourseCard'
import { discoveryFailed, discoveryLoaded, discoveryLoading, discoveryRetried } from './homeSlice'
import './discovery.css'

export default function HomeDiscovery() {
  const dispatch = useDispatch()
  const { token, accountType } = useSelector((state) => state.auth)
  const { featured, popular, recommended, instruments, student, loading, error, retry } =
    useSelector((state) => state.homeDiscovery)

  // Load the course lists shown on the homepage.
  useEffect(() => {
    let active = true
    dispatch(discoveryLoading())

    async function loadCourses() {
      try {
        const [featuredResult, popularResult, categoryResult, session] = await Promise.all([
          apiRequest('/api/v1/courses/featured?per_page=4'),
          apiRequest('/api/v1/courses/popular?per_page=4'),
          apiRequest('/api/v1/categories?category_type=instrument&per_page=100'),
          (token && accountType === 'student'
            ? apiRequest('/api/v1/auth/me', { token }).then((result) => ({ role: result.account_type }))
            : apiRequest('/api/v1/session').then(apiData)
          ).catch(() => null),
        ])

        const isStudent = session?.role === 'student'
        let suggestions = []
        if (isStudent) {
          try {
            suggestions = apiData(await apiRequest('/api/v1/courses/recommended?per_page=4', { token })) || []
          } catch {
            suggestions = apiData(popularResult) || []
          }
        }

        if (active) dispatch(discoveryLoaded({
          featured: apiData(featuredResult) || [],
          popular: apiData(popularResult) || [],
          recommended: suggestions,
          instruments: apiData(categoryResult) || [],
          student: isStudent,
        }))
      } catch (error) {
        if (active) dispatch(discoveryFailed(error.message))
      }
    }

    void loadCourses()
    return () => { active = false }
  }, [accountType, dispatch, retry, token])

  const sections = [
    { title: 'دورات مميزة', courses: featured },
    { title: 'الدورات الأكثر رواجاً', courses: popular },
    ...(student ? [{ title: 'دورات مقترحة لك', courses: recommended }] : []),
  ]

  return (
    <div className="home-discovery">
      {instruments.length > 0 && (
        <section className="instrument-section">
          <h2>تصفح حسب الآلة</h2>
          <div className="instrument-links">
            {instruments.map((item) => (
              <a key={item.id} href={`/courses?category_ids%5B%5D=${item.id}`}>
                {item.name_ar || item.name}
              </a>
            ))}
          </div>
        </section>
      )}

      {error && <div className="catalog-error" role="alert">
        <p>{error}</p>
        <button type="button" onClick={() => dispatch(discoveryRetried())}>حاول مرة أخرى</button>
      </div>}

      {sections.map((section) => (
        <section className="course-section" key={section.title}>
          <div className="course-section-heading">
            <h2>{section.title}</h2>
            <a className="text-link" href="/courses">كل الدورات ←</a>
          </div>
          {loading ? <p role="status">جارٍ تحميل الدورات…</p>
            : section.courses.length ? (
              <div className="course-carousel">
                {section.courses.map((course) => <CourseCard key={course.id} course={course} />)}
              </div>
            ) : <p className="muted-note">لا توجد دورات حالياً.</p>}
        </section>
      ))}
    </div>
  )
}
