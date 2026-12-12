import { useNavigate } from 'react-router-dom'
import { Bus, CalendarCheck, ClipboardList, GraduationCap, IndianRupee, Layers, Presentation, UserCog, Wallet, FileClock } from 'lucide-react'
import StatCard from '../common/StatCard'
import { inrShort, num } from '../../utils/format'

export default function KPISection({ k }) {
  const nav = useNavigate()
  const cards = [
    { label: 'Total Students', value: num(k.students), hint: `${k.boys} boys · ${k.girls} girls`, icon: GraduationCap, tone: 'green', to: '/students?tab=all' },
    { label: 'Total Teachers', value: num(k.teachers), hint: 'Active teaching staff', icon: Presentation, tone: 'blue', to: '/hr?tab=teachers' },
    { label: 'Total Staff', value: num(k.staff), hint: `${k.onLeave} on leave`, icon: UserCog, tone: 'violet', to: '/hr?tab=non-teaching' },
    { label: 'Total Classes', value: num(k.classes), hint: 'Class-sections active', icon: Layers, tone: 'teal', to: '/academics?tab=classes' },
    { label: "Today's Attendance", value: k.attTotal ? k.attPct + '%' : '—', hint: `${k.attAbsent} absent of ${k.attTotal}`, icon: CalendarCheck, tone: 'indigo', change: k.attChange, to: '/attendance?tab=student' },
    { label: 'Fee Collected (Month)', value: inrShort(k.monthColl), hint: 'vs previous month', icon: IndianRupee, tone: 'green', change: k.collChange, to: '/fees?tab=history' },
    { label: 'Pending Fee Amount', value: inrShort(k.pendingAmt), hint: `${k.pendingCount} students with dues`, icon: Wallet, tone: 'rose', to: '/fees?tab=pending' },
    { label: 'Active Buses', value: `${k.activeBuses}/${k.totalBuses}`, hint: `${k.transportStudents} students use transport`, icon: Bus, tone: 'amber', to: '/transport?tab=vehicles' },
    { label: 'Pending Admissions', value: num(k.pendingAdm), hint: 'Applications to review', icon: FileClock, tone: 'orange', to: '/students?tab=admissions' },
    { label: 'Upcoming Exams', value: num(k.upcomingExams), hint: k.nextExam || 'None scheduled', icon: ClipboardList, tone: 'violet', to: '/academics?tab=exams' },
  ]
  return <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">{cards.map((c, i) => <StatCard key={c.label} {...c} delay={i} onClick={() => nav(c.to)} />)}</div>
}
