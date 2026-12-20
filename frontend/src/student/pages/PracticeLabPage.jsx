import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Piano from '../../learning/Piano'
import PracticeKit from '../../learning/PracticeKit'
import '../student.css'

const instruments = ['piano', 'guitar', 'drums']

function InstrumentIcon({ instrument }) {
  if (instrument === 'piano') {
    return <svg viewBox="0 0 32 24" aria-hidden="true"><rect x="2" y="3" width="28" height="18" rx="3" /><path d="M8 4v11m5-11v11m6-11v11m5-11v11M3 15h26" /><path d="M7 4h3v7H7zm6 0h3v7h-3zm7 0h3v7h-3z" className="instrument-icon-black-keys" /></svg>
  }
  if (instrument === 'guitar') {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18 5 27 2l3 3-3 9-5 2-3-3-4 4a7 7 0 1 1-5-5l4-4-3-3 2-4 5 2z" /><path d="m12 20 9-9m-11 9h.01" /></svg>
  }
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 14h10v10H4zm14-5h10v10H18zM9 24v5m10-10v10m8-10v5M2 29h28" /><path d="M2 14l7-6 7 6m0-5 7-6 7 6" /></svg>
}

export default function PracticeLabPage() {
  const { t } = useTranslation()
  const [instrument, setInstrument] = useState('piano')

  return <section className="student-practice-page">
    <header className="student-heading-row">
      <div><p className="student-kicker">{t('practice.kicker')}</p><h1>{t('practice.title')}</h1><p className="student-muted">{t('practice.description')}</p></div>
      <a className="student-button" href="/courses">{t('practice.findCourse')}</a>
    </header>
    <nav className="student-practice-tabs" aria-label={t('practice.chooseInstrument')}>
      {instruments.map((item) => <button key={item} type="button" className={instrument === item ? 'active' : ''} aria-pressed={instrument === item} onClick={() => setInstrument(item)}><InstrumentIcon instrument={item} />{t(`practice.${item}`)}</button>)}
    </nav>
    <section className="student-card student-practice-card">
      <h2>{t(`practice.${instrument}`)}</h2>
      <p>{t(`practice.${instrument}Hint`)}</p>
      {instrument === 'piano' ? <Piano /> : <PracticeKit instrument={instrument} />}
    </section>
    <p className="student-practice-note">{t('practice.browserAudioNote')}</p>
  </section>
}
