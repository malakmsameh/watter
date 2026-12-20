import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import SignOutButton from '../../auth/SignOutButton'

const links = [
  { label: 'dashboard', icon: '⌂', href: '/instructor' },
  { label: 'students', icon: '♙', href: '/instructor/students' },
  { label: 'myCourses', icon: '◈', href: '/instructor/courses' },
  { label: 'lessons', icon: '▤', href: '/instructor/lessons' },
  { label: 'quizzes', icon: '◇', href: '/instructor/quizzes' },
  { label: 'agenda', icon: '▦', href: '/instructor/agenda' },
  { label: 'instructorSettings', icon: '⚙', href: '/instructor/settings' },
]

export default function InstructorSidebar({ account }) {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = window.location.pathname.replace(/\/$/, '') || '/instructor'
  const openTool = (tool) => {
    window.dispatchEvent(new CustomEvent('instructor:open-tools', { detail: tool }))
    setMenuOpen(false)
  }
  return <aside className="workspace-sidebar instructor-sidebar">
    <button className="workspace-mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="instructor-mobile-nav" aria-label={menuOpen ? t('closeMenu') : t('openMenu')} onClick={() => setMenuOpen((open) => !open)}><span aria-hidden="true">{menuOpen ? '×' : '☰'}</span></button>
    <p>{t('instructorWorkspace')}</p>
    <nav id="instructor-mobile-nav" className={menuOpen ? 'workspace-mobile-nav-open' : ''} aria-label={t('mainNavigation')}>
      {links.map((link) => <a className={pathname === link.href ? 'active' : ''} href={link.href} key={link.href} onClick={() => setMenuOpen(false)}><span aria-hidden="true">{link.icon}</span>{t(link.label)}</a>)}
      <button type="button" onClick={() => openTool('messages')}><span aria-hidden="true">✉</span>{t('messages')}</button>
      <button type="button" onClick={() => openTool('notifications')}><span aria-hidden="true">♧</span>{t('notifications')}</button>
      <a href="/instructor/agenda" onClick={() => setMenuOpen(false)}><span aria-hidden="true">＋</span>{t('createOnlineMeeting')}</a>
    </nav>
    <div className="workspace-account"><small>{t('signedInAs')}</small><strong>{account?.name || t('instructorDashboard')}</strong><p>{t('approvedInstructor')}</p><SignOutButton role="instructor" /></div>
  </aside>
}
