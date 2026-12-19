import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import SignOutButton from '../auth/SignOutButton'
import ThemeToggle from '../components/ThemeToggle'
import WattarLogo from '../components/WattarLogo'
import StudentNotifications from '../student/components/StudentNotifications'
import { apiData, apiRequest } from '../api/client'
import { navigationItemsFor } from '../components/navigationItems'
import './student-course-layout.css'

export default function StudentCourseLayout({ page, children, homeHref = '/', studentName = '', signedIn = false }) {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [resolvedAccount, setResolvedAccount] = useState(undefined)
  const account = signedIn ? { role: 'student', name: studentName } : resolvedAccount

  useEffect(() => {
    if (signedIn) return

    let active = true
    apiRequest('/api/v1/session')
      .then((result) => { if (active) setResolvedAccount(apiData(result)) })
      .catch(() => { if (active) setResolvedAccount(null) })
    return () => { active = false }
  }, [signedIn, studentName])

  const role = account?.role
  const isStudent = role === 'student'
  const menuItems = role
    ? navigationItemsFor(role, t)
    : [
        ...navigationItemsFor(null, t),
        { label: t('student.signIn'), href: '/student/login' },
        { label: t('createAccount'), href: '/register' },
      ]
  const links = [
    { page: 'home', href: homeHref, label: t('home'), icon: '⌂' },
    { page: 'courses', href: '/courses', label: t('exploreCourses'), icon: '◈' },
    { page: 'learning', href: '/student/quizzes', label: t('myLearning'), icon: '▤' },
    { page: 'practice', href: '/student/practice', label: t('practice.nav'), icon: '♫' },
    { page: 'history', href: '/student/history', label: t('student.history'), icon: '↺' },
    { page: 'payments', href: '/student/payments', label: t('pay.history'), icon: '$' },
    { page: 'certificates', href: '/student/certificates', label: t('cert.mine'), icon: '◇' },
    { page: 'rewards', href: '/student/rewards', label: t('rewards.nav'), icon: '✦' },
  ]
  const currentPage = page === 'course' ? 'courses' : page
  const accountHref = role === 'admin' ? '/admin' : role === 'instructor' ? '/instructor' : '/student/profile'
  const signOutRole = role === 'student' || role === 'instructor' || role === 'admin' ? role : null

  return (
    <div className={`student-course-app${isStudent ? '' : ' student-public-shell'}`}>
      {isStudent && <aside className="student-course-rail">
        <WattarLogo className="wattar-course-logo" label={t('brandHome')} />
        <small className="rail-label">{t('studentWorkspace')}</small>
        <nav className="student-course-nav" aria-label={t('mainNavigation')}>
          {links.map((link) => <a key={link.page} className={currentPage === link.page ? 'active' : ''}
            href={link.href} aria-current={currentPage === link.page ? 'page' : undefined}>
            <span aria-hidden="true">{link.icon}</span>{link.label}
          </a>)}
        </nav>
        <hr />
        <small className="rail-label">{t('account')}</small>
        <nav className="student-course-nav" aria-label={t('account')}>
          <a className={currentPage === 'profile' ? 'active' : ''} href="/student/profile"
            aria-current={currentPage === 'profile' ? 'page' : undefined}>
            <span aria-hidden="true">◉</span>{t('myProfile')}
          </a>
        </nav>
        <section className="student-rail-note">
          <small>{t('learnAtYourOwnPace')}</small>
          <a href="/courses">{t('browseAllCourses')} ↗</a>
        </section>
        {signedIn && <div className="student-rail-account">
          <span>{studentName}</span>
          <SignOutButton role="student" />
        </div>}
      </aside>}

      <div className="student-course-main">
        <header className="student-course-header">
          <WattarLogo className={`student-header-brand${isStudent ? ' student-header-brand-mobile' : ''}`} label={t('brandHome')} />
          <button
            className="student-mobile-menu-toggle"
            type="button"
            disabled={account === undefined}
            aria-expanded={menuOpen}
            aria-controls="student-mobile-menu"
            aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true"><i /><i /><i /></span>
            <small>{t('menu')}</small>
          </button>
          {isStudent ? <span>{t('studentWorkspace')} <span aria-hidden="true">/</span> {page === 'home' ? t('home') : page === 'course' ? t('course') : page === 'profile' ? t('myProfile') : page === 'learning' ? t('myLearning') : page === 'history' ? t('student.history') : page === 'certificates' ? t('cert.mine') : page === 'rewards' ? t('rewards.nav') : page === 'practice' ? t('practice.nav') : t('exploreCourses')}</span> : <span>{page === 'course' ? t('course') : t('exploreCourses')}</span>}
          {!isStudent && <nav className="student-public-desktop-nav" aria-label={t('mainNavigation')}>
            {menuItems.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
          </nav>}
          <a className="student-course-search" href="/courses#catalog-search">⌕ {t('catalogSearch')} <b>↵</b></a>
          {isStudent && <StudentNotifications />}
          <ThemeToggle />
          {account?.name && <a className="student-header-profile" href={accountHref}>{account.name}</a>}
          {account === null && <div className="student-public-actions">
            <a href="/student/login">{t('student.signIn')}</a>
            <a href="/register">{t('createAccount')}</a>
          </div>}
          {menuOpen && <nav className="student-mobile-menu" id="student-mobile-menu" aria-label={t('mainNavigation')}>
            {menuItems.map((item) => <a key={item.href} href={item.href} aria-current={window.location.pathname === item.href ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}>{item.label}</a>)}
            {signOutRole ? <SignOutButton role={signOutRole} /> : null}
          </nav>}
        </header>
        <main className="student-course-content">{children}</main>
        {isStudent && <nav className="student-mobile-bottom-nav" aria-label={t('mainNavigation')}>
          {links.slice(0, 4).map((link) => (
            <a key={link.page} href={link.href} aria-current={currentPage === link.page ? 'page' : undefined}>
              <span aria-hidden="true">{link.icon}</span>
              <small>{link.label}</small>
            </a>
          ))}
        </nav>}
      </div>
    </div>
  )
}
