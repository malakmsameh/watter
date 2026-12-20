import './RegisterPage.css'
import ThemeSwitch from '../design/ThemeSwitch'
import CourseLanguageSwitch from '../courses/CourseLanguageSwitch'

export function renderAuthLayout(title, content, t, currentLanguage = document.documentElement.lang) {
  const locale = currentLanguage?.startsWith('en') ? 'en' : 'ar'
  const direction = locale === 'ar' ? 'rtl' : 'ltr'

  return (
    <div className="auth-register-page" dir={direction} lang={locale}>
      <aside className="poster">
        <a className="logo" href="/" aria-label={t('brandHome')}>
          <span className="mark" aria-hidden="true"><i /><i /><i /><i /></span>
          WATTAR {locale === 'ar' && <span className="auth-arabic" lang="ar" dir="rtl">{t('brandArabic')}</span>}
        </a>
        <small>{t('authStudioTagline')}</small>
        <div className="slogan">{t('authSloganLearn')}<br />{t('authSloganPlay')}<br />{t('authSloganMake')}</div>
        <div className="auth-record" aria-hidden="true" />
      </aside>
      <main className="register-main">
        <div className="auth-language-control">
          <a className="auth-back-home" href="/">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" style={{ transform: locale === 'ar' ? 'rotate(180deg)' : undefined }}>
              <path d="m10 5-7 7 7 7M3 12h18" />
            </svg>
            {t('authReturnHome')}
          </a>
          <ThemeSwitch floating={false} /><CourseLanguageSwitch />
        </div>
        <h1>{title}</h1>
        {content}

      </main>
    </div>
  )
}
