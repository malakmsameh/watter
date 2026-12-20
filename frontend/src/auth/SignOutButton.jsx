import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiRequest } from '../api/client'

export default function SignOutButton({ role }) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)

  async function signOut() {
    setLoading(true)
    try {
      await apiRequest(`/api/v1/auth/${role}/logout`, { method: 'POST' })
    } catch {
      // The login page remains the safe destination if the API cannot respond.
    } finally {
      window.location.assign(`/${role}/login`)
    }
  }

  return <button className="signout-button" type="button" disabled={loading} onClick={() => void signOut()} aria-label={loading ? t('signingOut') : t('signOut')} title={loading ? t('signingOut') : t('signOut')}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M14 8l4 4-4 4m4-4H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span className="signout-button-label">{loading ? t('signingOut') : t('signOut')}</span>
  </button>
}
