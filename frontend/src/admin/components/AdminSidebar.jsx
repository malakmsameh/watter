import SidebarIcon from '../../components/SidebarIcon'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import SignOutButton from '../../auth/SignOutButton'

const links = [
  { label: 'adminDashboard', icon: 'home', href: '/admin' },
  { label: 'adminUsers', icon: 'users', href: '/admin/users' },
  { label: 'instructorApplications', icon: 'approvals', href: '/admin/approvals' },
  { label: 'adminCourses', icon: 'courses', href: '/admin/courses' },
  { label: 'adminPayments', icon: 'payments', href: '/admin/payments' },
  { label: 'adminRewards', icon: 'rewards', href: '/admin/rewards' },
  { label: 'adminReports', icon: 'reports', href: '/admin/reports' },
]

export default function AdminSidebar() {
  const account = useSelector((state) => state.admin.session.account)
  const { t } = useTranslation()
  const pathname = window.location.pathname.replace(/\/$/, '') || '/admin'

  return (
    <aside className="workspace-sidebar admin-sidebar">
      <a className="workspace-brand" href="/" aria-label={t('brandHome')}>
        <span className="workspace-wave-mark" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>{t('brand')}</span>
      </a>
      <p>{t('administration')}</p>
      <nav aria-label={t('mainNavigation')}>
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(`${link.href}/`))
          return (
            <a className={isActive ? 'active' : ''} href={link.href} key={link.href} aria-current={isActive ? 'page' : undefined}>
              <span aria-hidden="true"><SidebarIcon name={link.icon} /></span>
              {t(link.label)}
            </a>
          )
        })}
      </nav>
      <div className="workspace-account">
        <small>{t('signedInAs')}</small>
        <strong>{account?.name || t('adminDashboard')}</strong>
        <p>{t('administration')}</p>
      <SignOutButton />
      </div>
    </aside>
  )
}
