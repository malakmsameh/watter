import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiData, apiRequest } from '../api/client'
import i18n, { saveLocale } from '../i18n'
import SignOutButton from '../auth/SignOutButton'
import HomeDiscovery from './HomeDiscovery'
import WattarLogo from '../components/WattarLogo'
import ThemeToggle from '../components/ThemeToggle'
import { navigationItemsFor } from '../components/navigationItems'
import './public-landing.css'

export default function PublicLandingPage() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [account, setAccount] = useState(undefined)
  const locale = i18n.resolvedLanguage || 'ar'
  const features = t('features', { returnObjects: true })
  const workspaceHref = account?.role === 'admin' ? '/admin' : account?.role === 'instructor' ? '/instructor' : '/student/home'
  const workspaceLabel = account?.role === 'admin' ? t('adminDashboard') : account?.role === 'instructor' ? t('manageCourses') : t('studentWorkspace')
  const navigationItems = navigationItemsFor(account?.role, t)

  useEffect(() => {
    document.title = t('pageTitle')
    saveLocale(locale)
  }, [locale, t])

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/session')
      .then((result) => {
        if (!active) return
        const session = apiData(result)
        if (session?.role === 'instructor' || session?.role === 'admin') {
          window.location.replace(session.role === 'admin' ? '/admin' : '/instructor')
          return
        }
        setAccount(session)
      })
      .catch(() => { if (active) setAccount(null) })
    return () => { active = false }
  }, [])

  return (
    <main className="public-landing">
      <header className="public-header">
        <WattarLogo className="public-brand" href={account?.role === 'student' ? '/student/home' : '/'} label={t('brandHome')} />
        <button className="public-menu-toggle" type="button" aria-expanded={menuOpen}
          disabled={account === undefined}
          aria-controls="public-navigation" aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
          onClick={() => setMenuOpen((open) => !open)}>
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span><small>{t('menu')}</small>
        </button>
        <nav className={`public-navigation${menuOpen ? ' is-open' : ''}`} id="public-navigation" aria-label={t('mainNavigation')}>
          {navigationItems.map((item) => <a href={item.href} key={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
        </nav>
        <div className="public-account-actions">
          <ThemeToggle />
          {account ? <>
            <a className="public-sign-in" href={account.role === 'admin' ? '/admin' : account.role === 'instructor' ? '/instructor' : '/student/home'}>{account.name || t('account')}</a>
            <SignOutButton role={account.role} />
          </> : account === null ? <>
            <a className="public-sign-in" href="/student/login">{t('student.signIn')}</a>
            <a className="public-register" href="/register">{t('createAccount')}</a>
          </> : null}
        </div>
      </header>

      <div className="public-content">
        <section className="public-hero">
          <div className="public-hero-copy">
            <p className="public-eyebrow">{t('eyebrow')}</p>
            <h1>{t('heroTitle')}</h1>
            <p className="public-hero-description">{t('heroDescription')}</p>
            <div className="public-hero-actions">
              <a className="public-primary-button" href={account ? workspaceHref : '/courses'}>{account ? workspaceLabel : t('exploreCourses')} <span aria-hidden="true">↗</span></a>
              {account === null && <a className="public-secondary-link" href="/instructor/login">{t('instructorSignIn')}</a>}
            </div>
          </div>
          <div className="public-hero-art" role="img" aria-label={t('musicIllustration')}>
            <span className="public-note public-note-one" aria-hidden="true">♫</span>
            <span className="public-note public-note-two" aria-hidden="true">♪</span>
            <div className="public-record"><div className="public-record-label">{t('recordLabel')}</div></div>
            <span className="public-art-caption">{t('artCaption')}</span>
          </div>
        </section>

        <section className="public-discovery" id="courses">
          <div className="public-section-heading">
            <div>
              <p className="public-eyebrow">{t('learnAtYourPace')}</p>
              <h2>{t('coursesTitle')}</h2>
            </div>
            <p>{t('coursesDescription')}</p>
          </div>
          <HomeDiscovery />
        </section>

        <section className="public-feature-section" id="how-it-works" aria-label={t('featuresLabel')}>
          {features.map((feature, index) => (
            <article className="public-feature-card" key={feature.title}>
              <span>{new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }).format(index + 1)}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </section>

        <footer className="public-footer">
          <strong>{t('footerBrand')}</strong>
          <span>{t('footerMessage')}</span>
        </footer>
      </div>
    </main>
  )
}
