import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import ThemeSwitch from '../design/ThemeSwitch'
import SignOutButton from '../auth/SignOutButton'
import CourseLanguageSwitch from './CourseLanguageSwitch'

export default function LandingNav() {
  const { t, i18n } = useTranslation()
  const { isAuthenticated, accountType, account } = useSelector(state => state.auth)
  const instruments = useSelector(state => location.pathname.replace(/\/$/, '') === '/courses'
    ? state.catalog.categories.filter(category => category.category_type === 'instrument')
    : state.homeDiscovery.instruments)
  const [open, setOpen] = useState(null)
  const [failedImage, setFailedImage] = useState(null)
  const avatar = account?.profile_image && failedImage !== account.profile_image
    ? <img src={account.profile_image} alt="" onError={() => setFailedImage(account.profile_image)} />
    : initialsAvatar(account?.name)
  const header = useRef(null)
  const student = isAuthenticated && accountType === 'student'
  const accountHref = !isAuthenticated ? '/login' : accountType === 'admin' ? '/admin'
    : accountType === 'instructor' ? '/instructor' : '/profile'
  const courses = student ? '/courses' : '/login?returnTo=courses'
  const label = isAuthenticated ? account?.name || t('myProfile') : t('signIn')
  const ar = i18n.resolvedLanguage?.startsWith('ar')

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!header.current?.contains(event.target)) setOpen(null)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        header.current?.querySelector('[aria-expanded="true"]')?.focus()
        setOpen(null)
      }
    }
    const breakpoint = matchMedia('(max-width: 1050px)')
    const close = () => setOpen(null)
    breakpoint.addEventListener('change', close)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      breakpoint.removeEventListener('change', close)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const links = <>
    <a href={courses}>{t('coursesNav')}</a>
    <a href={student ? '/student/home' : '/student/login'} className={student ? 'nav-studio' : undefined}>
      {t('studentSpaceNav')}
    </a>

  </>
  const categories = <div className="nav-instruments">
    <strong>{t('browseByInstrument')}</strong>
    <div>{instruments.map(item =>
      <a key={item.id} href={'/courses?category_ids%5B%5D=' + item.id}>
        {item[ar ? 'name_ar' : 'name_en'] || item.name}
      </a>)}</div>
    <a className="nav-all" href={courses}>{t('browseAllCourses')}</a>
  </div>

  return <header className="public-header" ref={header} onClick={event => {
    if (event.target.closest('a, .language-switch')) setOpen(null)
  }}>
    <a className="public-brand" href="/" aria-label={t('brandHome')} dir="ltr">
      <span className="public-brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <strong>WATTAR</strong>
      {ar && <small lang="ar">وتّر</small>}
    </a>
    <nav className="public-navigation" aria-label={t('mainNavigation')}>
      {links}
      {!!instruments.length && <button type="button" className="nav-browse" aria-expanded={open === 'instruments'}
        aria-controls="nav-instruments" onClick={() => setOpen(open === 'instruments' ? null : 'instruments')}>
        {t('catalogInstruments')} <span aria-hidden="true" />
      </button>}
    </nav>
    {open === 'instruments' && <div className="nav-popover" id="nav-instruments">{categories}</div>}
    <div className="public-account-actions">
      <ThemeSwitch floating={false} />
      <CourseLanguageSwitch />
      {isAuthenticated ? <div className="nav-account">
        <button type="button" className="nav-account-trigger" aria-label={t('account') + ' ' + label}
          aria-expanded={open === 'account'} aria-controls="nav-account-panel"
          onClick={() => setOpen(open === 'account' ? null : 'account')}>
          <span className="nav-avatar" aria-hidden="true">{avatar}</span>

        </button>
        {open === 'account' && <div className="nav-account-panel" id="nav-account-panel">
          <div className="nav-account-intro"><span className="nav-avatar" aria-hidden="true">{avatar}</span>
            <strong dir="auto">{label}</strong>
          </div>
          <nav aria-label={t('account')}>
            <a href={accountHref}>{student ? t('myProfile') : t('dashboard')}</a>
            {student && <>
              <a href="/student/home">{t('studentSpaceNav')}</a>
              <a href="/student/courses">{t('myCourses')}</a>
              <a href="/student/payments">{t('pay.history')}</a>
            </>}
          </nav>
          <SignOutButton />
        </div>}
      </div> : <a className="public-sign-in" href={accountHref}>{label}</a>}
      {!isAuthenticated && <a className="public-register" href="/register">{t('createAccount')}</a>}
    </div>
    <div className="public-mobile-nav">
      <button type="button" aria-expanded={open === 'mobile'} aria-controls="nav-mobile"
        aria-label={t(open === 'mobile' ? 'closeMenu' : 'openMenu')}
        onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}><i /><i /><i /></button>
      {open === 'mobile' && <nav id="nav-mobile" aria-label={t('mainNavigation')}>
        {links}
        <a href={accountHref}>{label}</a>
        {!isAuthenticated && <a className="public-register" href="/register">{t('createAccount')}</a>}
        {!!instruments.length && categories}
      </nav>}
    </div>
  </header>
}

function initialsAvatar(name) {
  return (name || '').trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase() || '♫'
}
