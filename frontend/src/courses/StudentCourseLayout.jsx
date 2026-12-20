import SidebarIcon from '../components/SidebarIcon'
import ThemeSwitch from '../design/ThemeSwitch'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import SignOutButton from '../auth/SignOutButton'
import CourseLanguageSwitch from './CourseLanguageSwitch'
import { setTheme, setStudentMenuOpen } from '../ui/uiSlice'
import './student-course-layout.css'

export function useStudentLayoutData() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const { account, accountType, isAuthenticated } = useSelector((state) => state.auth)
  const dark = useSelector(state => state.ui.theme === 'dark')
  const menuOpen = useSelector((state) => state.ui.studentMenuOpen)
  const pathname = window.location.pathname.replace(/\/$/, '')
  const section = pathname.split('/')[2]
  const page = pathname === '/student/home' ? 'home'
    : /^\/courses\/\d+\/(learn|lessons)/.test(pathname) ? 'myCourses'
      : pathname.startsWith('/courses') ? 'courses'
      : section === 'courses' ? 'myCourses'
      : section === 'history' ? 'history'
        : ['exams', 'quizzes', 'attempts', 'results'].includes(section) ? 'exams'
          : section === 'meetings' ? 'meetings'
        : section === 'certificates' ? 'certificates'
          : section === 'payments' ? 'payments'
            : 'learning'
  return {
    t,
    locale: i18n.resolvedLanguage?.startsWith('ar') ? 'ar' : 'en',
    page,
    studentName: accountType === 'student' ? account?.name || '' : '',
    signedIn: isAuthenticated && accountType === 'student',
    dark,
    toggleTheme: () => dispatch(setTheme(dark ? 'light' : 'dark')),
    menuOpen,
    toggleMenu: () => dispatch(setStudentMenuOpen(!menuOpen)),
    closeMenu: () => dispatch(setStudentMenuOpen(false)),
  }
}

export function renderStudentCourseLayout(content, data) {
  const { t, locale, page, studentName, signedIn, dark, menuOpen, toggleMenu, closeMenu } = data
  const links = [
    { page: 'home', href: '/student/home', label: t('home'), icon: 'home' },
    { page: 'myCourses', href: '/student/courses', label: t('myCourses'), icon: 'courses' },
    { page: 'exams', href: '/student/exams', label: t('student.exams'), icon: 'exams' },
    { page: 'certificates', href: '/student/certificates', label: t('cert.mine'), icon: 'certificates' },
    { page: 'meetings', href: '/student/meetings', label: t('student.meetings'), icon: 'meetings' },
    { page: 'payments', href: '/student/payments', label: t('pay.history'), icon: 'payments' },
  ]
  const currentPage = page === 'course' ? 'courses' : page
  const accountLink = { page: 'login', href: '/student/login', label: t('signIn'), icon: 'profile' }

  return <div className="student-course-app" data-theme={dark ? 'dark' : 'light'}>
    <aside className="student-course-rail">
      <a className="wattar-course-logo" href="/" aria-label={t('brand')}><span className="wattar-course-mark" aria-hidden="true"><i /><i /><i /><i /></span><strong>WATTAR</strong>{locale === 'ar' && <small lang="ar">وتّر</small>}</a>
      <div className="student-rail-intro"><small>{t('studentWorkspace')}</small></div>
      <nav className="student-course-nav" aria-label={t('mainNavigation')}>
        <a href="/courses" className={page === 'courses' ? 'active' : ''}><SidebarIcon name="explore" />{t('exploreCourses')}</a>
        {links.map((link) => <a key={link.page} className={currentPage === link.page ? 'active' : ''} href={link.href} aria-current={currentPage === link.page ? 'page' : undefined}><span aria-hidden="true"><SidebarIcon name={link.icon} /></span>{link.label}</a>)}
      </nav>
      {signedIn && <a className="student-rail-explore" href="/profile"><SidebarIcon name="profile" />{t('myProfile')} </a>}
      {signedIn && <div className="student-rail-account"><SignOutButton /></div>}
    </aside>
    <div className="student-course-main">
      <header className="student-course-header">
        <button className="student-mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="student-mobile-menu" aria-label={menuOpen ? t('closeMenu') : t('openMenu')} onClick={toggleMenu}><span aria-hidden="true"><i /><i /><i /></span><small>{t('menu')}</small></button>
        <span className="student-header-location"><small>{t('studentWorkspace')}</small><strong>{links.find((link) => link.page === currentPage)?.label || t('exploreCourses')}</strong></span>

        <ThemeSwitch floating={false} />
        <CourseLanguageSwitch />
        {studentName && <a className="student-header-profile" href="/profile" aria-label={t('myProfile')}><b aria-hidden="true">{studentName.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</b></a>}
        {menuOpen && <nav className="student-mobile-menu" id="student-mobile-menu" aria-label={t('mainNavigation')}>
          {links.map((link) => <a key={link.page} href={link.href} aria-current={currentPage === link.page ? 'page' : undefined} onClick={closeMenu}>{link.label}</a>)}
          <a href="/courses" onClick={closeMenu}>{t('exploreCourses')}</a>
          {!signedIn && <a href={accountLink.href} onClick={closeMenu}>{accountLink.label}</a>}
          {signedIn && <a href="/profile" onClick={closeMenu}>{t('myProfile')}</a>}
          {signedIn && <SignOutButton />}
        </nav>}
      </header>
      <main className="student-course-content">{content}</main>
      <nav className="studio-dock" aria-label={t('mainNavigation')}>
        {links.filter(link => ['home', 'myCourses', 'exams', 'meetings'].includes(link.page)).map(link =>
          <a key={link.page} href={link.href} onClick={closeMenu} aria-current={page === link.page ? 'page' : undefined}>
            <span aria-hidden="true"><SidebarIcon name={link.icon} /></span>{link.label}
          </a>)}
      </nav>
    </div>
  </div>
}
