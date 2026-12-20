import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

export function InstructorThemeToggle() {
  const { t } = useTranslation()
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('wattarTheme') === 'dark' } catch { return false }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    try { localStorage.setItem('wattarTheme', next ? 'dark' : 'light') } catch { /* Theme remains active until reload. */ }
  }
  return <button className="workspace-theme-toggle" type="button" onClick={toggleTheme} aria-label={t('switchTheme')} aria-pressed={dark}>{dark ? '☀' : '☾'}</button>
}
