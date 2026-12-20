import SidebarIcon from '../../components/SidebarIcon'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import SignOutButton from '../../auth/SignOutButton'

const links = [
  { label: 'dashboard', icon: 'home', href: '/instructor' },
  { label: 'students', icon: 'users', href: '/instructor/students' },
  { label: 'myCourses', icon: 'courses', href: '/instructor/courses' },
  { label: 'lessons', icon: 'lessons', href: '/instructor/lessons' },
  { label: 'quizzes', icon: 'exams', href: '/instructor/quizzes' },
  { label: 'agenda', icon: 'calendar', href: '/instructor/agenda' },
  { label: 'instructorSettings', icon: 'settings', href: '/instructor/settings' },
]

export default function InstructorSidebar() {
  const { t } = useTranslation()
  const account = useSelector((state) => state.instructorDashboard.account)
  const pathname = window.location.pathname.replace(/\/$/, '') || '/instructor'
  return <aside className="workspace-sidebar instructor-sidebar">
    <a className="workspace-brand" href="/" aria-label={t('brandHome')}><span className="workspace-wave-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>{t('brand')}</span></a>
    <p>{t('instructorWorkspace')}</p>
    <nav aria-label={t('mainNavigation')}>
      {links.map((link) => <a className={pathname === link.href ? 'active' : ''} aria-current={pathname === link.href ? 'page' : undefined} href={link.href} key={link.href}><span aria-hidden="true"><SidebarIcon name={link.icon} /></span>{t(link.label)}</a>)}
    </nav>
    <div className="workspace-account instructor-account">
      <small className="instructor-account-caption">{t('signedInAs')}</small>
      <strong className="instructor-account-name" dir="auto">{account?.name || t('instructorDashboard')}</strong>
      {account?.approval_status === 'approved' && <span className="instructor-account-status">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>
        {t('approvedInstructor')}
      </span>}
      <SignOutButton />
    </div>
  </aside>
}
