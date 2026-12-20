import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { useEffect, useState } from 'react'
import { store } from './store'
import './index.css'
import { initializeApplication, setLearningMode } from './ui/uiSlice'
import i18n from './i18n'
import App from './App.jsx'
const Learning = lazy(() => import('./learning/Learning.jsx'))
import { renderStudentCourseLayout, useStudentLayoutData } from './courses/StudentCourseLayout.jsx'
import './design/wattar-polish.css'
import './student/workspace-spacing.css'
import './student/studio.css'
import './design/typography.css'
import './design/night.css'
import './auth/auth-theme.css'
import './design/header-controls.css'
import './design/dark-buttons.css'
import ThemeSwitch from './design/ThemeSwitch'

function StudentLearningPage() {
  const layout = useStudentLayoutData()
  return renderStudentCourseLayout(<Learning />, layout)
}

export function AppBootstrap() {
  const dispatch = useDispatch()
  const [, setRoute] = useState(window.location.pathname + window.location.search)
  const initialized = useSelector((state) => state.ui.initialized)
  const theme = useSelector(state => state.ui.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('wattar-theme', theme) } catch { /* Storage can be disabled. */ }
  }, [theme])
  const locale = useSelector((state) => state.ui.locale)
  const accountType = useSelector((state) => state.auth.accountType)
  const accountAge = useSelector((state) => state.auth.account?.age)
  const learningRoute = location.pathname.match(/^\/courses\/(\d+)\/(learn|lessons\/edit)\/?$/)
  const numericAge = accountAge == null ? Number.NaN : Number(accountAge)
  const ageMode = accountType === 'student'
    ? Number.isFinite(numericAge) && numericAge >= 5
      ? numericAge <= 12 ? 'kids' : numericAge <= 18 ? 'teen' : 'advanced'
      : 'advanced'
    : null

  useEffect(() => {
    void dispatch(initializeApplication())
  }, [dispatch])

  useEffect(() => {
    function updateRoute() { setRoute(window.location.pathname + window.location.search) }
    function navigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest('a[href]')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname && url.search === window.location.search) return
      // Course and student links can change pages without restarting the application.
      const localPage = (path) => path === '/' || path.startsWith('/student/') || path.startsWith('/courses')
      if (!localPage(window.location.pathname) || !localPage(url.pathname)) return
      event.preventDefault()
      window.history.pushState(null, '', url.pathname + url.search + url.hash)
      updateRoute()
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', updateRoute)
    document.addEventListener('click', navigate)
    return () => { window.removeEventListener('popstate', updateRoute); document.removeEventListener('click', navigate) }
  }, [])

  useEffect(() => {
    void i18n.changeLanguage(locale)
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  }, [locale])

  useEffect(() => {
    if (ageMode) dispatch(setLearningMode(ageMode))
  }, [ageMode, dispatch])

  if (!initialized) return <p role="status">{i18n.t('commonLoading')}</p>
  if (learningRoute && learningRoute[2] === 'learn' && accountType === 'student') return <Suspense fallback={<p role="status">{i18n.t('commonLoading')}</p>}><StudentLearningPage /></Suspense>
  return <Suspense fallback={<p role="status">{i18n.t('commonLoading')}</p>}>{learningRoute ? <Learning /> : <App />}</Suspense>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AppBootstrap />
      <ThemeSwitch />
    </Provider>
  </StrictMode>,
)
