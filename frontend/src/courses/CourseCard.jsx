import { formatArabicCurrency } from '../utils/formatArabicCurrency'

const levels = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم',
}

export default function CourseCard({ course }) {
  const image = course.thumbnail?.startsWith('course-thumbnails/')
    ? `/storage/${course.thumbnail}`
    : course.thumbnail

  return (
    <article className="catalog-card">
      <a className="catalog-card-link" href={`/courses/${course.id}`}>
        {image
          ? <img className="catalog-card-image" src={image} alt="" loading="lazy" />
          : <div className="catalog-card-image course-image-placeholder">دورة موسيقية</div>}
        <div className="catalog-card-body">
          <span className="catalog-tag">{course.category?.name_ar || course.category?.name || 'موسيقى'}</span>
          <h3>{course.title}</h3>
          <p>{levels[course.level] || course.level}</p>
          <div className="catalog-card-meta">
            <span>{course.instructor?.name || 'مدرّس'}</span>
            <strong>{Number(course.price) === 0 ? 'مجاناً' : formatArabicCurrency(course.price, course.currency)}</strong>
          </div>
          <span className="catalog-view-link">عرض الدورة ←</span>
        </div>
      </a>
    </article>
  )
}
