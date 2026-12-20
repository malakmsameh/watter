import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { apiData, apiRequest } from '../api/client'
import { fetchStudentPreferences } from '../auth/preferencesSlice'
import i18n from '../i18n'
import { renderPagination } from '../components/Pagination'
import { renderCourseCard } from './CourseCard'
import CatalogFilters from './CatalogFilters'
import CatalogPageLayout from './CatalogPageLayout'
import { fetchCatalog, fetchCatalogCategories, pageChanged, preferencesApplied, filtersApplied, filtersCleared } from './catalogSlice'
import './catalog.css'

export default function CourseCatalogPage() {
  const { t } = useTranslation()
  const locale = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'ar'
  const dispatch = useDispatch()
  const { filters, categories, page, items, pagination, loading, error, categoryError } = useSelector((state) => state.catalog)
  const [filterOpen, setFilterOpen] = useState(window.location.hash === '#catalog-search')
  const queryString = window.location.search
  const chips = []
  const apply = changes => dispatch(filtersApplied({ ...filters, ...changes }))
  if (filters.search) chips.push({ key: 'search', name: filters.search, remove: () => apply({ search: '' }) })
  if (filters.level) chips.push({ key: 'level', name: t(filters.level), remove: () => apply({ level: '' }) })
  for (const id of filters.categoryIds) {
    const category = categories.find(item => String(item.id) === id)
    if (category) chips.push({
      key: id, name: category['name_' + locale] || category.name,
      remove: () => apply({ categoryIds: filters.categoryIds.filter(value => value !== id) }),
    })
  }
  const [categoryAttempt, setCategoryAttempt] = useState(0)
  const [access, setAccess] = useState('checking')

  useEffect(() => {
    let active = true
    async function checkAccess() {
      try {
        const session = apiData(await apiRequest('/api/v1/session'))
        if (!active) return
        if (session.role !== 'student') {
          window.location.replace('/login?returnTo=courses')
          return
        }

        const query = new URLSearchParams(queryString)
        const hasCourseFilters = query.has('level') || query.has('category_ids[]') || query.has('category_id')
        if (hasCourseFilters) {
          const ids = query.getAll('category_ids[]')
          if (query.get('category_id')) ids.push(query.get('category_id'))
          dispatch(filtersApplied({ search: '', categoryIds: [...new Set(ids)], level: query.get('level') || '', sort: 'date', direction: 'desc' }))
        } else {
          try {
            const preferences = await dispatch(fetchStudentPreferences()).unwrap()
            const selected = new Set(preferences.selected_category_ids.map(String))
            const categoryIds = preferences.categories.map(({ id }) => String(id)).filter((id) => selected.has(id))
            if (active && preferences.learning_level && categoryIds.length) {
              dispatch(preferencesApplied({ learningLevel: preferences.learning_level, categoryIds }))
            }
          } catch {
            // Keep the catalog available if saved preferences cannot be loaded.
          }
        }
        if (active) setAccess('allowed')
      } catch {
        if (active) window.location.replace('/login?returnTo=courses')
      }
    }
    void checkAccess()
    return () => { active = false }
  }, [dispatch, queryString])

  useEffect(() => {
    if (access === 'allowed') void dispatch(fetchCatalog({ filters, page }))
  }, [access, dispatch, filters, page, locale])

  useEffect(() => {
    if (access !== 'allowed') return undefined
    void dispatch(fetchCatalogCategories())
    return undefined
  }, [access, dispatch, locale, categoryAttempt])

  return <CatalogPageLayout>
      <section className="catalog-shell" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <div className="catalog-heading">
          <div className="catalog-piano" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
          <p className="eyebrow">{t('catalogEyebrow')}</p>
          <h1>{t('catalogTitle')}</h1>
          <p>{t('catalogDescription')}</p>
        </div>
        {access === 'checking' ? (
          <p className="catalog-state" role="status">{t('checkingStudentSession')}</p>
        ) : (
          <div className="catalog-layout" id="courses">
            <section className="catalog-filter-sidebar" aria-label={t('catalogFilters')} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              {categoryError && (
                <div className="catalog-error" role="alert">
                  <p>{categoryError}</p>
                  <button type="button" onClick={() => setCategoryAttempt((attempt) => attempt + 1)}>{t('tryAgain')}</button>
                </div>
              )}
              <button className="catalog-toggle" type="button" aria-expanded={filterOpen} aria-controls="catalog-controls" onClick={() => setFilterOpen(!filterOpen)}>
                {t('catalogFilters')} <span aria-hidden="true">{filterOpen ? '−' : '+'}</span>
              </button>
              <div id="catalog-controls" className={filterOpen ? 'expanded' : ''}>
                <CatalogFilters onApply={() => setFilterOpen(false)} />
              </div>
            </section>
            <section id="course-results" className="catalog-results" aria-label={t('catalogTitle')} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              <div className="catalog-toolbar">
                {!loading && !error && <strong className="catalog-count" role="status">{t('catalogResultCount', { count: pagination.total })}</strong>}
                {chips.map(chip => <button key={chip.key} type="button" onClick={chip.remove}
                  aria-label={(locale === 'ar' ? 'إزالة ' : 'Remove ') + chip.name}>
                  <bdi>{chip.name}</bdi><span aria-hidden="true">×</span>
                </button>)}
              </div>
              {loading ? (
                <p role="status">{t('loadingCourses')}</p>
              ) : error ? (
                <div className="catalog-error" role="alert">
                  <p>{error}</p>
                  <button type="button" onClick={() => void dispatch(fetchCatalog({ filters, page }))}>{t('tryAgain')}</button>
                </div>
              ) : items.length === 0 ? (
                <div className="catalog-empty">
                  <div className="empty-record" aria-hidden="true">♫</div>
                  <h2 role="status">{t('catalogNoResults')}</h2>
                  {chips.length > 0 && <>
                    <p>{locale === 'ar' ? 'جرّب تغيير المستوى أو إزالة أحد خيارات البحث.' : 'Try another level or remove a filter.'}</p>
                    <div>
                      {filters.level && <button type="button" className="primary-link" onClick={() => apply({ level: '' })}>{t('allLevels')}</button>}
                      <button type="button" onClick={() => dispatch(filtersCleared())}>{t('clearFilters')}</button>
                    </div>
                  </>}
                </div>
              ) : (
                <>
                  <div className="catalog-grid">
                    {items.map((course) => renderCourseCard(course, t, locale))}
                  </div>
                  {renderPagination(pagination.current_page, pagination.last_page, pagination.total, (next) => dispatch(pageChanged(next)), t)}
                </>
              )}
            </section>
          </div>
        )}
      </section>
  </CatalogPageLayout>
}
