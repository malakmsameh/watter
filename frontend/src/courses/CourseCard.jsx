import StudioArtwork from './StudioArtwork'

export function renderCourseCard(course, t, locale) {
  const rating = Number(course.reviews_avg_rating || 0)
  const category = course.category || {}
  const categoryName = category[`name_${locale}`] || category.name || category.name_en || t('musicCourse')

  return (
    <article className="catalog-card" key={course.id}>
      <a className="catalog-card-link" href={`/courses/${course.id}`}>
        <div className="catalog-cover">
          <StudioArtwork course={course} />
          <span className="catalog-tag">{categoryName}</span>
        </div>
        <div className="catalog-card-body">
          <h3><bdi>{course.title}</bdi></h3>
          <p><bdi>{course.description}</bdi></p>
          <div className="catalog-card-meta">
            <span>{t(`level_${course.level}`, { defaultValue: course.level })}</span>
            <strong>{Number(course.price) === 0 ? t('free') : `${course.price} ${course.currency}`}</strong>
          </div>
          <div className="catalog-card-footer">
            <small>{course.instructor?.name || '—'}</small>
            <small>★ {rating > 0 ? rating.toFixed(1) : t('noRatings')}</small>
          </div>
          <span className="catalog-view-link">{t('viewCourse')}</span>
        </div>
      </a>
    </article>
  )
}
