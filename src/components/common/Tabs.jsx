import { motion } from 'framer-motion'
import { useId } from 'react'
import {
  LayoutGrid, Users, UserPlus, TrendingUp, FileText, IdCard, UserCircle, UserMinus, Calendar, Layers, BookOpen, Clock, ClipboardList,
  Award, FileBadge, Pencil, PartyPopper, Wallet, Receipt, ReceiptText, AlertCircle, Percent, ArrowDownCircle, ArrowUpCircle, History, BarChart3,
  Banknote, Bus, Route, MapPin, Fuel, Wrench, UserCheck, Send, Bell, CalendarDays, Megaphone, Mail, Settings, Info, GraduationCap, Activity, Briefcase, CalendarOff, Fingerprint,
} from 'lucide-react'

// keyword → icon fallback so every tab looks rich even without an explicit icon
const MAP = [
  [/overview/i, LayoutGrid], [/academic year/i, Calendar], [/academ/i, GraduationCap], [/attendance/i, UserCheck], [/fee statement|^fees?$/i, Wallet],
  [/transport/i, Bus], [/document/i, FileText], [/activity/i, Activity], [/all students|employees|staff/i, Users], [/admission/i, UserPlus],
  [/promotion/i, TrendingUp], [/id card/i, IdCard], [/profile/i, UserCircle], [/withdrawn/i, UserMinus], [/class|section/i, Layers], [/subject/i, BookOpen],
  [/timetable|class-wise|teacher-wise/i, Clock], [/exam/i, ClipboardList], [/marks|result/i, Award], [/report card/i, FileBadge], [/homework/i, Pencil],
  [/holiday/i, PartyPopper], [/structure/i, Layers], [/assignment/i, ClipboardList], [/collection/i, Banknote], [/invoice/i, ReceiptText], [/pending|due/i, AlertCircle],
  [/discount|concession/i, Percent], [/expense/i, ArrowUpCircle], [/income/i, ArrowDownCircle], [/history/i, History], [/financial|report/i, BarChart3],
  [/leave/i, CalendarOff], [/payroll|salary/i, Wallet], [/vehicle|fleet|bus/i, Bus], [/route/i, Route], [/stop/i, MapPin], [/fuel/i, Fuel], [/maint/i, Wrench],
  [/driver|conductor/i, Briefcase], [/notice|board|circular/i, Megaphone], [/parent|message/i, Send], [/draft|template/i, Mail], [/event|calendar/i, CalendarDays],
  [/biometric/i, Fingerprint], [/setting|general/i, Settings], [/notif|alert/i, Bell], [/info/i, Info],
]
const pick = (label) => (MAP.find(([re]) => re.test(label)) || [])[1]

export default function Tabs({ tabs, value, onChange, className = '', wrap = false, size = 'md' }) {
  const id = useId()
  return (
    <div className={`${wrap ? 'flex flex-wrap' : 'flex overflow-x-auto hide-scroll'} gap-0.5 rounded-lg border border-slate-200 bg-slate-100/70 p-0.5 ${className.replace(/rounded-t-xl|bg-white|px-1/g, '')}`}>
      {tabs.map((t) => {
        const Icon = t.icon || pick(t.label), active = value === t.key
        return (
          <button key={t.key} onClick={() => onChange(t.key)}
            className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors ${size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-[12.5px]'} ${active ? 'text-slate-900' : 'text-slate-500 hover:bg-white/60 hover:text-slate-800'}`}>
            {active && <motion.span layoutId={'tab-' + id} transition={{ type: 'spring', stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-md bg-white shadow-sm ring-1 ring-slate-200" />}
            <span className="relative inline-flex items-center gap-1.5">
              {Icon && <Icon size={14} className={active ? 'text-brand-600' : 'text-slate-400'} />}{t.label}
              {t.count !== undefined && <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-slate-100 text-slate-700' : 'bg-white text-slate-500'}`}>{t.count}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
