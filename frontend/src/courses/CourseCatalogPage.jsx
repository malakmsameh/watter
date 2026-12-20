import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { apiData, apiRequest } from '../api/client'
import Pagination from '../components/Pagination'
import StudentCourseLayout from './StudentCourseLayout'
import CourseCard from './CourseCard'
import CatalogFilters from './CatalogFilters'
import {
  catalogFailed, catalogLoaded, catalogLoading, catalogRetried, defaultFilters, filtersApplied, pageChanged,
} from './catalogSlice'
import './catalog.css'

// Build the search options for the course API.
function makeCourseQuery(filters, page) {
  const query = new URLSearchParams({ public_only: '1', per_page: '12', page: String(page) })
  if (filters.search) query.set('search', filters.search)
  if (filters.level) query.set('level', filters.level)
  filters.categoryIds.forEach((id) => query.append('category_ids[]', id))
  return query
}

export default function CourseCatalogPage() {
  const dispatch = useDispatch()
  const { filters, page, items, pagination, loading, error, retry } =
    useSelector((state) => state.catalog)
  const [draft, setDraft] = useState(filters)
  const [categories, setCategories] = useState([])
  const [categoryError, setCategoryError] = useState('')
  const [categoryRetry, setCategoryRetry] = useState(0)

  // Load courses whenever the search or page changes.
  useEffect(() => {
    let active = true
    dispatch(catalogLoading())
    apiRequest(`/api/v1/courses?${makeCourseQuery(filters, page)}`)
      .then((result) => {
        if (active) dispatch(catalogLoaded({
          items: result.data || [],
          pagination: {
            current_page: result.current_page || 1,
            last_page: result.last_page || 1,
            total: result.total || 0,
          },
        }))
      })
      .catch((requestError) => {
        if (active) dispatch(catalogFailed(requestError.message))
      })
    return () => { active = false }
  }, [dispatch, filters, page, retry])

  // Load the instrument names for the filter buttons.
  useEffect(() => {
    let active = true
    apiRequest('/api/v1/categories?status=active&per_page=100')
      .then((result) => {
        if (active) {
          setCategories(apiData(result) || [])
          setCategoryError('')
        }
      })
      .catch((requestError) => {
        if (active) setCategoryError(requestError.message)
      })
    return () => { active = false }
  }, [categoryRetry])

  function applyFilters() {
    const newFilters = { ...draft, search: draft.search.trim() }
    setDraft(newFilters)
    dispatch(filtersApplied(newFilters))
  }

  function clearFilters() {
    setDraft(defaultFilters)
    dispatch(filtersApplied(defaultFilters))
  }

  let results
  if (loading) results = <p role="status">جارٍ تحميل الدورات…</p>
  else if (error) results = (
    <div className="catalog-error" role="alert">
      <p>{error}</p>
      <button type="button" onClick={() => dispatch(catalogRetried())}>حاول مرة أخرى</button>
    </div>
  )
  else if (!items.length) results = <p role="status">لا توجد دورات مطابقة.</p>
  else results = (
    <>
      <p className="catalog-count" role="status">عدد الدورات: {pagination.total}</p>
      <div className="catalog-grid">{items.map((course) => <CourseCard key={course.id} course={course} />)}</div>
      <Pagination currentPage={pagination.current_page} lastPage={pagination.last_page}
        total={pagination.total} onPageChange={(next) => dispatch(pageChanged(next))} />
    </>
  )

  return (
    <StudentCourseLayout page="courses">
      <div className="catalog-shell">
        <header className="catalog-heading">
          <p className="eyebrow">الدورات الموسيقية</p>
          <h1>استكشف الدورات</h1>
          <p>ابحث عن دورة تناسب آلتك الموسيقية ومستواك.</p>
        </header>
        <section className="catalog-results" aria-label="قائمة الدورات">
          {categoryError && <p className="catalog-error" role="alert">
            {categoryError} <button type="button" onClick={() => setCategoryRetry((n) => n + 1)}>حاول مرة أخرى</button>
          </p>}
          <CatalogFilters values={draft} categories={categories} onChange={setDraft}
            onApply={applyFilters} onClear={clearFilters} />
          {results}
        </section>
      </div>
    </StudentCourseLayout>
  )
}
