import '../../workspace/workspace.css'
import './instructor-theme.css'
import CourseLanguageSwitch from '../../courses/CourseLanguageSwitch'
import InstructorHeaderTools from './InstructorHeaderTools'
import InstructorSidebar from './InstructorSidebar'
import { InstructorThemeToggle } from './InstructorSettingsBar'

export function renderInstructorPageLayout(content, page, title, description, actions, t) {
  return <div className="workspace-shell dashboard-app instructor-course-shell instructor-layout">
    <InstructorSidebar />
    <main className="workspace-main dashboard-main">
      <header className="workspace-topbar dashboard-topbar">
        <div className="breadcrumb"><span>{t('workspace')}</span><span aria-hidden="true">/</span><strong>{page}</strong></div>
        <div className="topbar-actions"><a className="button button-primary schedule-meeting-shortcut" href="/instructor/agenda">{t('createOnlineMeeting')}</a><InstructorHeaderTools hideLanguage /><CourseLanguageSwitch /><InstructorThemeToggle /></div>
      </header>
      <div className="workspace-content dashboard-content">

        <header className="welcome-row"><div><p className="eyebrow">{t('instructorWorkspace')}</p><h1>{title}</h1>{description && <p className="page-subtitle">{description}</p>}</div>{actions}</header>
        {content}
      </div>
    </main>
  </div>
}
