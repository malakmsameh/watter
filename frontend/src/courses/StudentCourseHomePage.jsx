import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { apiData, apiRequest } from '../api/client'
import StudentCourseLayout from './StudentCourseLayout'
import HomeDiscovery from './HomeDiscovery'
import LearningProgress from '../student/components/LearningProgress'

export default function StudentCourseHomePage() {
  const { token, accountType } = useSelector((state) => state.auth)
  const [status, setStatus] = useState('loading')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function checkStudent() {
      try {
        const session = token
          ? await apiRequest('/api/v1/auth/me', { token }).then((result) => ({ role: result.account_type, account: result.account }))
          : apiData(await apiRequest('/api/v1/session'))
        if (!active) return
        if (session?.role !== 'student') return window.location.replace('/student/login')
        setName(session.account?.name || session.name || '')
        setStatus('ready')
      } catch (requestError) {
        if (!active) return
        if (requestError.status === 401 || accountType !== 'student') {
          window.location.replace('/student/login')
          return
        }
        setError(requestError.message)
        setStatus('error')
      }
    }
    void checkStudent()

    return () => { active = false }
  }, [token, accountType])

  if (status !== 'ready') return (
    <StudentCourseLayout page="home" studentName={name} signedIn>
      <div className="student-home-state" role={status === 'error' ? 'alert' : 'status'}>
        {status === 'loading'
          ? 'جارٍ تحميل الصفحة…'
          : <><p>{error}</p><button type="button" onClick={() => window.location.reload()}>حاول مرة أخرى</button></>}
      </div>
    </StudentCourseLayout>
  )

  return (
    <StudentCourseLayout page="home" studentName={name} signedIn>
      <header className="student-home-heading">
        <p className="eyebrow">مساحة الطالب</p>
        <h1>مرحباً {name}</h1>
        <p>تابع تقدمك واستكشف دورات موسيقية جديدة.</p>
        <a className="primary-link" href="/courses">استكشف الدورات ←</a>
      </header>
      <LearningProgress />
      <HomeDiscovery />
    </StudentCourseLayout>
  )
}
