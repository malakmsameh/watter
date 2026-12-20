import { renderStudentCourseLayout, useStudentLayoutData } from './StudentCourseLayout'
import './public-landing.css'
import './catalog-page-layout.css'

export default function CatalogPageLayout({ children }) {
  const layout = useStudentLayoutData()
  return renderStudentCourseLayout(
    <div className="catalog-page-frame student-catalog">{children}</div>,
    layout,
  )
}
