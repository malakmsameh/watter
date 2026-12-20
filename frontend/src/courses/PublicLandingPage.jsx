import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import StudentCoursesLink from '../auth/StudentCoursesLink'
import LandingNav from './LandingNav'
import LandingFooter from './LandingFooter'
import HomeDiscovery from './HomeDiscovery'
import LandingRecord from './LandingRecord'
import './public-landing.css'

export default function PublicLandingPage() {
  const { t } = useTranslation()
  const { isAuthenticated, accountType } = useSelector((state) => state.auth)
  const student = isAuthenticated && accountType === 'student'
  useEffect(() => {
    document.title = t('pageTitle')
  }, [t])

  return (
    <div className="public-landing" id="top">
      <LandingNav />
      <main className="public-content">
        <section className="public-hero">
          <div className="public-hero-copy">
            <p className="public-eyebrow">{t('eyebrow')}</p>
            <h1>{t('heroTitle')}</h1>
            <p className="public-hero-description">{t('heroDescription')}</p>
            <div className="public-hero-actions">
              <StudentCoursesLink />
              <a className="public-secondary-link" href={student ? '/student/home' : '#courses'}>
                {student ? t('studentSpaceNav') : t('coursesNav')}
              </a>
            </div>
          </div>
          <LandingRecord />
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
      </main>
      <LandingFooter />
    </div>
  )
}
