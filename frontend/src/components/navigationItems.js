export function navigationItemsFor(role, t) {
  if (role === 'student') {
    return [
      { label: t('home'), href: '/student/home' },
      { label: t('exploreCourses'), href: '/courses' },
      { label: t('myLearning'), href: '/student/quizzes' },
      { label: t('practice.nav'), href: '/student/practice' },
      { label: t('student.history'), href: '/student/history' },
      { label: t('pay.history'), href: '/student/payments' },
      { label: t('cert.mine'), href: '/student/certificates' },
      { label: t('rewards.nav'), href: '/student/rewards' },
      { label: t('myProfile'), href: '/student/profile' },
    ]
  }

  if (role === 'instructor') {
    return [
      { label: t('dashboard'), href: '/instructor' },
      { label: t('students'), href: '/instructor/students' },
      { label: t('myCourses'), href: '/instructor/courses' },
      { label: t('lessons'), href: '/instructor/lessons' },
      { label: t('quizzes'), href: '/instructor/quizzes' },
      { label: t('agenda'), href: '/instructor/agenda' },
      { label: t('instructorSettings'), href: '/instructor/settings' },
    ]
  }

  if (role === 'admin') {
    return [
      { label: t('adminDashboard'), href: '/admin' },
      { label: t('adminUsers'), href: '/admin/users' },
      { label: t('adminInstructors'), href: '/admin/instructors' },
      { label: t('instructorApplications'), href: '/admin/approvals' },
      { label: t('adminCourses'), href: '/admin/courses' },
      { label: t('adminPayments'), href: '/admin/payments' },
      { label: t('adminRewards'), href: '/admin/rewards' },
      { label: t('adminReports'), href: '/admin/reports' },
    ]
  }

  return [
    { label: t('coursesNav'), href: '/courses' },
    { label: t('howItWorksNav'), href: '/#how-it-works' },
    { label: t('instructorSignIn'), href: '/instructor/login' },
  ]
}
