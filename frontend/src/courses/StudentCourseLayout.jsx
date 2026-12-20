import { useEffect, useState } from 'react'
import SignOutButton from '../auth/SignOutButton'
import ThemeToggle from '../components/ThemeToggle'
import WattarLogo from '../components/WattarLogo'
import StudentNotifications from '../student/components/StudentNotifications'
import { apiData, apiRequest } from '../api/client'
import './student-course-layout.css'

const studentLinks = [
  { page: 'home', href: '/student/home', label: 'الرئيسية', icon: '⌂' },
  { page: 'courses', href: '/courses', label: 'الدورات', icon: '◈' },
  { page: 'learning', href: '/student/quizzes', label: 'تعلمي', icon: '▤' },
  { page: 'practice', href: '/student/practice', label: 'التدريب', icon: '♫' },
  { page: 'history', href: '/student/history', label: 'السجل', icon: '↺' },
  { page: 'payments', href: '/student/payments', label: 'المدفوعات', icon: '$' },
  { page: 'certificates', href: '/student/certificates', label: 'الشهادات', icon: '◇' },
  { page: 'rewards', href: '/student/rewards', label: 'المكافآت', icon: '✦' },
]
const instructorLinks = [
  { href: '/instructor', label: 'لوحة المدرّس' },
  { href: '/instructor/courses', label: 'دوراتي' },
  { href: '/instructor/lessons', label: 'الدروس' },
  { href: '/instructor/students', label: 'الطلاب' },
]
const adminLinks = [
  { href: '/admin', label: 'لوحة الإدارة' },
  { href: '/admin/courses', label: 'الدورات' },
  { href: '/admin/approvals', label: 'الموافقات' },
]

const pageNames = {
  home: 'الرئيسية', courses: 'الدورات', course: 'الدورة', profile: 'ملفي الشخصي',
  learning: 'تعلمي', practice: 'التدريب', history: 'السجل',
  payments: 'المدفوعات', certificates: 'الشهادات', rewards: 'المكافآت',
}

export default function StudentCourseLayout({
  page, children, studentName = '', signedIn = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [account, setAccount] = useState(signedIn ? { role: 'student', name: studentName } : undefined)

  // Get the current account when this is a public page.
  useEffect(() => {
    if (signedIn) {
      setAccount({ role: 'student', name: studentName })
      return
    }

    let active = true
    apiRequest('/api/v1/session')
      .then((result) => { if (active) setAccount(apiData(result)) })
      .catch(() => { if (active) setAccount(null) })
    return () => { active = false }
  }, [signedIn, studentName])

  const role = account?.role
  const isStudent = role === 'student'
  const brandHref = role === 'instructor' ? '/instructor' : role === 'admin' ? '/admin' : isStudent ? '/student/home' : '/'
  const menuItems = isStudent ? studentLinks : role === 'instructor' ? instructorLinks
    : role === 'admin' ? adminLinks : [
        { href: '/courses', label: 'الدورات' },
        { href: '/student/login', label: 'تسجيل الدخول' },
        { href: '/register', label: 'إنشاء حساب' },
      ]
  const currentPage = page === 'course' ? 'courses' : page
  const accountHref = role === 'admin' ? '/admin' : role === 'instructor' ? '/instructor' : '/student/profile'
  const signOutRole = ['student', 'instructor', 'admin'].includes(role) ? role : null

  return (
    <div className={`student-course-app${isStudent ? '' : ' student-public-shell'}`}>
      {isStudent && <aside className="student-course-rail">
        <WattarLogo className="wattar-course-logo" label="وتر" />
        <small className="rail-label">مساحة الطالب</small>
        <nav className="student-course-nav" aria-label="قائمة الطالب">
          {studentLinks.map((link) => (
            <a key={link.page} className={currentPage === link.page ? 'active' : ''}
              href={link.href} aria-current={currentPage === link.page ? 'page' : undefined}>
              <span aria-hidden="true">{link.icon}</span>{link.label}
            </a>
          ))}
        </nav>
        <hr />
        <a href="/student/profile">ملفي الشخصي</a>
        <section className="student-rail-note">
          <small>تعلم بالسرعة التي تناسبك</small>
          <a href="/courses">تصفح الدورات ←</a>
        </section>
        {signedIn && <div className="student-rail-account">
          <span>{studentName}</span><SignOutButton role="student" />
        </div>}
      </aside>}

      <div className="student-course-main">
        <header className="student-course-header">
          <WattarLogo className="student-header-brand" href={brandHref} label="وتر" />
          <button className="student-mobile-menu-toggle" type="button" disabled={account === undefined}
            aria-expanded={menuOpen} aria-controls="student-mobile-menu"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMenuOpen(!menuOpen)}>
            <span aria-hidden="true"><i /><i /><i /></span><small>القائمة</small>
          </button>
          <span>{isStudent ? `مساحة الطالب / ${pageNames[page] || 'الدورات'}` : pageNames[page] || 'الدورات'}</span>
          {!isStudent && <nav className="student-public-desktop-nav" aria-label="القائمة">
            {menuItems.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
          </nav>}
          <a className="student-course-search" href="/courses#catalog-search">⌕ بحث عن دورة</a>
          {isStudent && <StudentNotifications />}
          <ThemeToggle />
          {account?.name && <a className="student-header-profile" href={accountHref}>{account.name}</a>}
          {menuOpen && <nav className="student-mobile-menu" id="student-mobile-menu" aria-label="القائمة">
            {menuItems.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
            {signOutRole && <SignOutButton role={signOutRole} />}
          </nav>}
        </header>
        <main className="student-course-content">{children}</main>
      </div>
    </div>
  )
}
