import { useState } from 'react'
import '../design/wattar-theme.css'

export default function StudioArtwork({ course }) {
  const [failed, setFailed] = useState(null)
  const image = course.thumbnail
  if (image && image !== failed) {
    const src = image.startsWith('course-thumbnails/') ? '/storage/' + image : image
    return <img src={src} alt="" loading="lazy" onError={() => setFailed(image)} />
  }

  const category = course.category || {}
  const subject = category.slug || category.name_en || course.title_en || course.title || ''
  const family = /guitar|oud|violin|cello|غيتار|قيتار|كمان|عود/i.test(subject) ? 'Guitar'
    : /drum|rhythm|tabla|طبول|إيقاع/i.test(subject) ? 'Production' : 'Piano'

  return <div className="wattar-design studio-art" aria-hidden="true">
    <div className='compact'><div className={'art ' + family}>
      <div className="pattern">
        {family === 'Production' && Array.from({ length: 20 }, (_, index) => <i key={index} />)}
      </div>
    </div></div>
  </div>
}
