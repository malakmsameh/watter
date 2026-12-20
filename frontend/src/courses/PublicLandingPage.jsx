import { useEffect, useState } from 'react'
import { apiData, apiRequest } from '../api/client'
import SignOutButton from '../auth/SignOutButton'
import HomeDiscovery from './HomeDiscovery'
import WattarLogo from '../components/WattarLogo'
import './public-landing.css'

export default function PublicLandingPage() {
  const [account, setAccount] = useState(undefined)
  const [menuOpen, setMenuOpen] = useState(false)

  // Find out if a student is already signed in.
  useEffect(() => {
    document.title = 'وتر | الدورات الموسيقية'
    let active = true
    apiRequest('/api/v1/session')
      .then((result) => {
        const user = apiData(result)
        if (!active) return
        if (user?.role === 'instructor' || user?.role === 'admin') {
          window.location.replace(user.role === 'admin' ? '/admin' : '/instructor')
        } else {
          setAccount(user)
        }
      })
      .catch(() => { if (active) setAccount(null) })
    return () => { active = false }
  }, [])

  const links = [
    { label: 'الدورات', href: '/courses' },
    { label: 'دخول المدرّس', href: '/instructor/login' },
  ]

  return (
    <main className="public-landing">
      <header className="public-header">
        <WattarLogo className="public-brand" href={account ? '/student/home' : '/'} label="وتر" />
        <button className="public-menu-toggle" type="button" disabled={account === undefined}
          aria-expanded={menuOpen} aria-controls="public-navigation"
          onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? 'إغلاق' : 'القائمة'}
        </button>
        <nav className={`public-navigation${menuOpen ? ' is-open' : ''}`} id="public-navigation">
          {links.map((link) => <a href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}
        </nav>
        <div className="public-account-actions">
          {account
            ? <>
                <a className="public-sign-in" href="/student/home">{account.name || 'حسابي'}</a>
                <SignOutButton role="student" />
              </>
            : account === null
              ? <>
                  <a className="public-sign-in" href="/student/login">تسجيل الدخول</a>
                  <a className="public-register" href="/register">إنشاء حساب</a>
                </>
              : null}
        </div>
      </header>

      <div className="public-content">
        <section className="public-hero">
          <div className="public-hero-copy">
            <p className="public-eyebrow">تعلم الموسيقى</p>
            <h1>ابدأ رحلتك الموسيقية اليوم</h1>
            <p className="public-hero-description">اختر آلتك وتعلّم مع مدرّسين محترفين.</p>
            <div className="public-hero-actions">
              <a className="public-primary-button" href={account ? '/student/home' : '/courses'}>
                {account ? 'مساحة الطالب' : 'استكشف الدورات'} ←
              </a>
              {!account && <a className="public-secondary-link" href="/instructor/login">دخول المدرّس</a>}
            </div>
          </div>
        </section>

        <section className="public-discovery" id="courses">
          <div className="public-section-heading">
            <h2>اختر دورة وابدأ التعلم</h2>
            <p>تصفح الدورات الموسيقية المتاحة.</p>
          </div>
          <HomeDiscovery />
        </section>
      </div>
    </main>
  )
}
