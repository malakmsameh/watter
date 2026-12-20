import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setTheme } from '../ui/uiSlice'

export default function ThemeSwitch({ floating = true }) {
  const dispatch = useDispatch()
  const dark = useSelector(state => state.ui.theme === 'dark')
  const { t } = useTranslation()
  return <button type="button" className={floating ? 'global-theme-toggle' : 'nav-theme-toggle'}
    aria-label={t('switchTheme')} title={t('switchTheme')} aria-pressed={dark}
    onClick={() => dispatch(setTheme(dark ? 'light' : 'dark'))}>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></>
        : <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />}
    </svg>
  </button>
}

