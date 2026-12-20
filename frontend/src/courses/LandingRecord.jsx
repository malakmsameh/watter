import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

// Four arpeggios, played locally after a user gesture.
const notes = [48, 55, 64, 67, 72, 67, 64, 55, 45, 52, 60, 64, 71, 69, 64, 60,
  41, 48, 57, 60, 67, 65, 60, 57, 43, 50, 59, 62, 67, 64, 60, 48]

export default function LandingRecord() {
  const { i18n } = useTranslation()
  const ar = i18n.resolvedLanguage?.startsWith('ar')
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => () => {
    audio.current?.close()
    audio.current = null
  }, [])

  async function toggle() {
    if (audio.current) {
      audio.current.close()
      audio.current = null
      setPlaying(false)
      return
    }
    try {
      const context = new AudioContext()
      audio.current = context
      await context.resume()
      if (context !== audio.current) return
      setPlaying(true)
      const start = context.currentTime + 0.04
      notes.forEach((note, index) => {
        const time = start + index * 0.25
        const tone = context.createOscillator()
        const envelope = context.createGain()
        tone.type = 'triangle'
        tone.frequency.value = 440 * 2 ** ((note - 69) / 12)
        envelope.gain.setValueAtTime(0, time)
        envelope.gain.linearRampToValueAtTime(index % 8 ? 0.09 : 0.14, time + 0.012)
        envelope.gain.exponentialRampToValueAtTime(0.0001, time + 1.5)
        tone.connect(envelope).connect(context.destination)
        if (index === notes.length - 1) tone.onended = () => {
          if (audio.current !== context) return
          audio.current = null
          context.close()
          setPlaying(false)
        }
        tone.start(time)
        tone.stop(time + 1.52)
      })
    } catch {
      audio.current?.close()
      audio.current = null
      setPlaying(false)
      setFailed(true)
    }
  }

  return <div className="public-hero-art" data-playing={playing}>
    <div className="record-sleeve" aria-hidden="true"><strong>W</strong><span>WATTAR / 01</span></div>
    <div className="public-record" aria-hidden="true"><span>WATTAR</span></div>
    {!failed && <button type="button" className="record-listen" onClick={toggle} aria-pressed={playing}>
      <span aria-hidden="true">{playing ? '■' : '▶'}</span>
      {playing ? (ar ? 'أوقف اللحن' : 'Stop melody') : (ar ? 'اسمع اللحن' : 'Play melody')}
      <i aria-hidden="true">{[7,14,20,10,16,8,19,12,6].map((height, i) => <b key={i} style={{ height, animationDelay: i * -0.13 + 's' }} />)}</i>
    </button>}
    {failed && <small role="status">{ar ? 'تعذّر تشغيل الصوت' : 'Audio unavailable'}</small>}
  </div>
}
