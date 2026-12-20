import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { updateLocale } from '../ui/uiSlice'

export default function CourseLanguageSwitch() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const locale = useSelector((state) => state.ui.locale)

  async function changeLanguage() {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      const next = locale === 'ar' ? 'en' : 'ar'
      await i18n.changeLanguage(next)
      const result = await dispatch(updateLocale(next))
      if (updateLocale.rejected.match(result)) setError(true)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button className="language-switch" type="button" onClick={() => void changeLanguage()}
        aria-label={t('switchLanguage')} title={t('switchLanguage')} disabled={busy} aria-busy={busy}>
        <svg className="language-globe" aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 7h14M5 17h14" /></svg>
      </button>
      {error && <span className="sync-error" role="status">{t('syncError')}</span>}
    </>
  )
}
