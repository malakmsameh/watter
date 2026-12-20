const paths = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  courses: 'M3 4h7a3 3 0 0 1 2 2 3 3 0 0 1 2-2h7v15h-7a3 3 0 0 0-2 2 3 3 0 0 0-2-2H3ZM12 6v15',
  exams: 'M9 4H6a2 2 0 0 0-2 2v14h16V6a2 2 0 0 0-2-2h-3M9 3h6v4H9ZM8 12l2 2 4-4M8 18h8',
  certificates: 'M14 16H4V3h16v8M8 7h8M8 11h4M14 17v5l3-2 3 2v-5',
  meetings: 'M3 6h12v12H3ZM15 10l6-4v12l-6-4Z',
  payments: 'M3 5h18v14H3ZM3 10h18M7 15h4',
  explore: 'M21 11a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11l4-4-2 6-6 2Z',
  profile: 'M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M17 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-4-4',
  lessons: 'M4 3h16v18H4ZM8 7h8M9 11l6 3-6 3Z',
  calendar: 'M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16M8 14h2M14 14h2M8 17h2',
  settings: 'M4 7h6M14 7h6M4 17h10M18 17h2M10 4v6M14 14v6',
  approvals: 'M5 4h14v17H5ZM9 3h6v4H9ZM8 13l3 3 5-6',
  rewards: 'M8 3h8v6a4 4 0 0 1-8 0ZM8 5H4v3a4 4 0 0 0 4 4M16 5h4v3a4 4 0 0 1-4 4M12 13v7M8 21h8',
  reports: 'M5 3h10l4 4v14H5ZM14 3v5h5M9 17v-3M12 17v-6M15 17v-2',
}
export default function SidebarIcon({ name }) {
  return <svg className="sidebar-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name] || paths.courses} />
    {name === 'profile' && <circle cx="12" cy="7" r="4" />}
    {name === 'users' && <circle cx="9" cy="7" r="4" />}
    {name === 'certificates' && <circle cx="17" cy="14" r="4" />}
  </svg>
}

