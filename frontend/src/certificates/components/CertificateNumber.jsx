import { useState, useRef, useEffect } from 'react'

export default function CertificateNumber({ number, href, locale }) {
  const ar = locale?.startsWith('ar')
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(number)
      setCopied(true)
      setFailed(false)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2500)
    } catch {
      setFailed(true)
    }
  }
  return <div className="certificate-number">
    <a href={href} title={ar ? 'التحقق من الشهادة' : 'Verify certificate'} dir="ltr">{number}</a>
    <button type="button" onClick={copy} aria-label={ar ? 'نسخ رقم الشهادة' : 'Copy certificate number'}
      title={ar ? 'نسخ الرقم' : 'Copy number'}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        {copied ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>}
      </svg>
    </button>
    <span className="certificate-copy-status" role="status">
      {copied ? (ar ? 'تم نسخ الرقم' : 'Number copied') : failed ? (ar ? 'يمكنك تحديد الرقم ونسخه يدوياً' : 'Select the number to copy it manually') : ''}
    </span>
  </div>
}

