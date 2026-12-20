import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import StudentStudio from './StudentStudio'
import HomeDiscovery from './HomeDiscovery'
import { renderStudentCourseLayout, useStudentLayoutData } from './StudentCourseLayout'

export default function StudentCourseHomePage() {
  const { t } = useTranslation()
  const layoutData = useStudentLayoutData()
  const { account, accountType, isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    if (!isAuthenticated || accountType !== 'student') window.location.replace('/student/login')
  }, [accountType, isAuthenticated])

  if (!isAuthenticated || accountType !== 'student') return <main className="student-content" role="status">{t('student.loading')}</main>

  return renderStudentCourseLayout(<>
    <StudentStudio name={account?.name || ''} />
    <HomeDiscovery />
  </>, layoutData)
}
