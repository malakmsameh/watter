import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

export default function LandingFooter() {
  const { t, i18n } = useTranslation()
  const { isAuthenticated, accountType } = useSelector(state => state.auth)
  const student = isAuthenticated && accountType === 'student'
  const ar = i18n.resolvedLanguage?.startsWith('ar')
  return <footer className="public-footer">
    <div className="footer-grid">
      <div className="footer-intro">
        <a className="public-brand" href="/" aria-label={t('brandHome')} dir="ltr">
          <span className="public-brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          <strong>WATTAR</strong>{ar && <small lang="ar">وتّر</small>}
        </a>
        <p>{t('footerMessage')}</p>
        <a className="footer-action" href={student ? '/student/home' : '/register'}>
          {student ? t('studentSpaceNav') : t('createAccount')}
        </a>
      </div>
      <nav aria-label={t('coursesNav')}>
        <strong>{ar ? 'التعلّم' : 'Learn'}</strong>
        <a href="#courses">{t('coursesNav')}</a>
        <a href="/courses">{t('browseAllCourses')}</a>
        <a href="/certificates/verify">{t('cert.verifyTitle')}</a>
      </nav>
      <nav aria-label={t('account')}>
        <strong>{t('account')}</strong>
        <a href={student ? '/student/home' : '/student/login'}>{t('studentSpaceNav')}</a>
        {student ? <><a href="/student/courses">{t('myCourses')}</a><a href="/profile">{t('myProfile')}</a></>
          : <a href={isAuthenticated ? (accountType === 'admin' ? '/admin' : '/instructor') : '/login'}>{isAuthenticated ? t('account') : t('signIn')}</a>}
      </nav>
      <nav aria-label={t('teachOnWattar')}>
        <strong>{ar ? 'للمدرّسين' : 'Teach'}</strong>
        <a href="/register/instructor">{t('teachOnWattar')}</a>
        <a href="/instructor/login">{t('instructorSignIn')}</a>
      </nav>
    </div>
    <div className="footer-base">
      <span dir="ltr">© {new Date().getFullYear()} WATTAR</span>
      <a href="/admin/login">{t('adminSignIn')}</a>
      <a href="#top">{ar ? 'أعلى الصفحة' : 'Back to top'} ↑</a>
    </div>
  </footer>
}
