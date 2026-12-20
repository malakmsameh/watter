import { apiRequest } from '../api/client'

export async function api(path, method = 'GET', body) {
  return apiRequest('/api/v1/' + path, { method, body })
}

export async function allLessons(course) {
  const items = []
  let page = 1
  while (true) {
    const result = await api(course + '/lessons?per_page=100&page=' + page)
    items.push(...result.data)
    if (page++ >= result.last_page) return items
  }
}

export const groups = {
  kids: 'kidsMode',
  teen: 'intermediateMode',
  adult: 'advancedMode',
}
export function instrumentFor(lesson) {
  return (
    lesson?.practice_instrument ??
    (lesson?.practice_piano || lesson?.content_type === 'piano'
      ? 'piano'
      : 'none')
  )
}

export function renderResources(lesson, remove, t) {
  const files = lesson.materials.filter(
    (m) => remove || m.material_type !== 'video',
  )
  return (
    files.length > 0 && (
      <section className="panel">
        <h2>{t('learningPracticeMaterial')}</h2>
        {files.map((m) => (
          <div className="tools" key={m.id}>
            <a href={'/api/v1/materials/' + m.id + '/file'} download>
              ↓ {m.title} · {t(`learningMaterialType_${m.material_type}`, { defaultValue: m.material_type })}
            </a>
            {remove && (
              <button type="button" onClick={() => remove(m.id)}>
                {t('learningRemove')}
              </button>
            )}
          </div>
        ))}
      </section>
    )
  )
}
