import { useTranslation } from 'react-i18next'
import SignOutButton from '../../auth/SignOutButton'
import '../../workspace/workspace.css'
import InstructorHeaderTools from './InstructorHeaderTools'
import InstructorSidebar from './InstructorSidebar'
import { InstructorThemeToggle } from './InstructorSettingsBar'
import WattarLogo from '../../components/WattarLogo'

export default function InstructorPageLayout({ account, page, title, description, actions, children }) {
  const { t } = useTranslation()

  return (
    <div className="workspace-shell dashboard-app instructor-course-shell instructor-layout">
      <InstructorSidebar account={account} />
      <main className="workspace-main dashboard-main">
        <header className="workspace-topbar dashboard-topbar">
          <WattarLogo className="workspace-brand instructor-topbar-brand" href="/instructor" label={t('instructorDashboard')} />
          <div className="breadcrumb"><span>{t('workspace')}</span><span aria-hidden="true">/</span><strong>{page}</strong></div>
          <div className="topbar-actions">
            <a className="instructor-icon-link" href="/instructor/agenda" aria-label={t('createOnlineMeeting')} title={t('createOnlineMeeting')}>＋</a>
            <InstructorHeaderTools />
            <InstructorThemeToggle />
            <SignOutButton role="instructor" />
          </div>
        </header>
        <div className="workspace-content dashboard-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{t('instructorWorkspace')}</p>
              <h1>{title}</h1>
              {description && <p className="page-subtitle">{description}</p>}
            </div>
            {actions}
          </section>
          {children}
        </div>
      </main>
    </div>
  )
}
