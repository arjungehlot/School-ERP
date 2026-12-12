import { LayoutDashboard, GraduationCap, BookOpen, Users, Wallet, Bus, CalendarCheck, Megaphone, BarChart3, Settings } from 'lucide-react'
export const NAV = [
  { group: 'Overview', items: [{ key: 'dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard }] },
  { group: 'School', items: [{ key: 'students', label: 'Students', path: '/students', icon: GraduationCap }, { key: 'academics', label: 'Academics', path: '/academics', icon: BookOpen }] },
  { group: 'Operations', items: [
    { key: 'hr', label: 'Staff & HR', path: '/hr', icon: Users }, { key: 'fees', label: 'Fees & Finance', path: '/fees', icon: Wallet }, { key: 'transport', label: 'Transport', path: '/transport', icon: Bus },
    { key: 'attendance', label: 'Attendance', path: '/attendance', icon: CalendarCheck }, { key: 'communication', label: 'Communication', path: '/communication', icon: Megaphone } ] },
  { group: 'Insights & Admin', items: [{ key: 'reports', label: 'Reports', path: '/reports', icon: BarChart3 }, { key: 'settings', label: 'Settings', path: '/settings', icon: Settings }] },
]
export const ALL_ITEMS = NAV.flatMap((g) => g.items)
