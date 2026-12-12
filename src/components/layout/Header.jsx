import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, GraduationCap, Menu, PanelLeftClose, PanelLeftOpen, Plus, Search, UserCog, Wallet, CalendarCheck, FileText, Users, Check, RotateCcw } from 'lucide-react'
import { format } from 'date-fns'
import Breadcrumbs from './Breadcrumbs'
import Avatar from '../common/Avatar'
import { useCurrentUser } from '../../hooks/usePermission'
import { useDb, saveSettings } from '../../services/dataService'
import { liveAlerts, markAllRead, markRead } from '../../services/notificationService'
import { classLabel } from '../../services/academicService'
import { fdate } from '../../utils/format'
import { toast } from 'sonner'

function useOutside(ref, fn) { useEffect(() => { const h = (e) => ref.current && !ref.current.contains(e.target) && fn(); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [ref, fn]) }

function GlobalSearch() {
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false); const ref = useRef(null); const nav = useNavigate()
  useOutside(ref, () => setOpen(false))
  const db = useDb(['students', 'employees', 'feeInvoices', 'feeReceipts', 'classes', 'vehicles', 'admissions'])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase(); if (s.length < 2) return []
    const cls = Object.fromEntries(db.classes.map((c) => [c.id, c])); const stu = Object.fromEntries(db.students.map((x) => [x.id, x]))
    const out = []
    db.students.filter((x) => `${x.name} ${x.admissionNo} ${x.parentMobile} ${x.fatherName}`.toLowerCase().includes(s)).slice(0, 5).forEach((x) => out.push({ type: 'Student', title: x.name, sub: `${x.admissionNo} · ${classLabel(cls[x.classId])}`, to: `/students?tab=all&vc=students&view=${x.id}` }))
    db.employees.filter((x) => `${x.name} ${x.id} ${x.mobile} ${x.designation}`.toLowerCase().includes(s)).slice(0, 4).forEach((x) => out.push({ type: x.type === 'Teaching' ? 'Teacher' : 'Staff', title: x.name, sub: `${x.id} · ${x.designation}`, to: `/hr?tab=${x.type === 'Teaching' ? 'teachers' : 'non-teaching'}&vc=employees&view=${x.id}` }))
    db.feeInvoices.filter((x) => x.invoiceNo.toLowerCase().includes(s)).slice(0, 3).forEach((x) => out.push({ type: 'Invoice', title: x.invoiceNo, sub: `${stu[x.studentId]?.name} · ${x.installmentName}`, to: `/fees?tab=invoices&vc=feeInvoices&view=${x.id}` }))
    db.feeReceipts.filter((x) => x.receiptNo.toLowerCase().includes(s)).slice(0, 3).forEach((x) => out.push({ type: 'Receipt', title: x.receiptNo, sub: `${stu[x.studentId]?.name} · ${fdate(x.date)}`, to: `/fees?tab=history&vc=feeReceipts&view=${x.id}` }))
    db.vehicles.filter((x) => `${x.busNumber} ${x.registrationNumber}`.toLowerCase().includes(s)).slice(0, 2).forEach((x) => out.push({ type: 'Vehicle', title: x.busNumber, sub: x.registrationNumber, to: `/transport?tab=vehicles&vc=vehicles&view=${x.id}` }))
    db.admissions.filter((x) => `${x.studentName} ${x.applicationNo}`.toLowerCase().includes(s)).slice(0, 2).forEach((x) => out.push({ type: 'Admission', title: x.studentName, sub: x.applicationNo, to: `/students?tab=admissions&vc=admissions&view=${x.id}` }))
    return out
  }, [q, db])
  return (
    <div className="relative hidden w-64 lg:block xl:w-80" ref={ref}>
      <Search size={14} className="pointer-events-none absolute left-2.5 top-2.5 text-slate-400" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} placeholder="Search students, staff, invoices…" className="input rounded-full bg-slate-50 pl-8" />
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 top-9 z-40 max-h-96 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-pop">
          {results.length === 0 && <p className="px-3 py-3 text-xs text-slate-400">No results for “{q}”</p>}
          {results.map((r, i) => (<button key={i} onClick={() => { nav(r.to); setOpen(false); setQ('') }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-slate-50"><span className="w-[58px] shrink-0 rounded bg-brand-50 px-1.5 py-0.5 text-center text-[10px] font-semibold text-brand-700">{r.type}</span><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800">{r.title}</span><span className="block truncate text-[11px] text-slate-400">{r.sub}</span></span></button>))}
        </div>
      )}
    </div>
  )
}

export default function Header({ collapsed, onToggle, onMobile }) {
  const nav = useNavigate()
  const { user, role, users, roles } = useCurrentUser()
  const [dd, setDd] = useState(null)
  const ref = useRef(null); useOutside(ref, () => setDd(null))
  const db = useDb(['notifications', 'students', 'feeReceipts'])
  const alerts = liveAlerts()
  const unread = db.notifications.filter((n) => !n.read)
  const quick = [
    { label: 'Add Student', icon: GraduationCap, to: '/students?tab=all&vc=students&new=1' }, { label: 'Collect Fee', icon: Wallet, to: '/fees?tab=collection' },
    { label: 'Mark Attendance', icon: CalendarCheck, to: '/attendance?tab=student' }, { label: 'New Admission', icon: FileText, to: '/students?tab=admissions&vc=admissions&new=1' }, { label: 'Add Employee', icon: Users, to: '/hr?tab=all&vc=employees&new=1' },
  ]
  return (
    <header className="no-print relative z-20 flex h-12 shrink-0 items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-white via-white to-brand-50/60 px-3" ref={ref}>
      <button onClick={onMobile} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"><Menu size={18} /></button>
      <button onClick={onToggle} className="hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:block" title="Toggle sidebar">{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
      <div className="hidden sm:block"><Breadcrumbs /></div>
      <div className="flex flex-1 justify-center"><GlobalSearch /></div>
      <div className="relative">
        <button className="btn-primary" onClick={() => setDd(dd === 'quick' ? null : 'quick')}><Plus size={14} /><span className="hidden sm:inline">Quick Action</span></button>
        {dd === 'quick' && <div className="absolute right-0 top-9 z-40 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-pop">{quick.map((q) => <button key={q.label} onClick={() => { nav(q.to); setDd(null) }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-brand-50"><q.icon size={14} className="text-brand-600" />{q.label}</button>)}</div>}
      </div>
      <div className="hidden text-right leading-tight xl:block"><p className="text-xs font-semibold text-slate-700">{format(new Date(), 'EEE, dd MMM yyyy')}</p><p className="text-[10px] text-slate-400">AY {useDb(['settings']).settings.currentYear}</p></div>
      <div className="relative">
        <button className="relative rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" onClick={() => setDd(dd === 'bell' ? null : 'bell')}><Bell size={17} />{(unread.length + alerts.length) > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{unread.length + alerts.length}</span>}</button>
        {dd === 'bell' && (
          <div className="absolute right-0 top-9 z-40 w-80 rounded-xl border border-slate-200 bg-white shadow-pop">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2"><p className="text-sm font-semibold">Notifications</p><button className="flex items-center gap-1 text-xs text-brand-700" onClick={() => { markAllRead(); toast.success('All marked as read') }}><Check size={12} />Mark all read</button></div>
            <div className="max-h-80 overflow-y-auto p-1">
              {alerts.map((a) => <button key={a.id} onClick={() => { nav(a.link); setDd(null) }} className="block w-full rounded-lg px-2.5 py-2 text-left hover:bg-slate-50"><p className="text-[13px] font-medium text-slate-800"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />{a.title}</p><p className="ml-3 text-[11px] text-slate-400">{a.message}</p></button>)}
              {db.notifications.map((n) => <button key={n.id} onClick={() => markRead(n.id)} className={`block w-full rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 ${n.read ? 'opacity-60' : ''}`}><p className="text-[13px] font-medium text-slate-800">{!n.read && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-500" />}{n.title}</p><p className="text-[11px] text-slate-400">{n.message}</p></button>)}
            </div>
          </div>
        )}
      </div>
      <div className="relative">
        <button className="flex items-center gap-2 rounded-lg py-0.5 pl-1 pr-1.5 hover:bg-slate-100" onClick={() => setDd(dd === 'user' ? null : 'user')}>
          <Avatar name={user?.name} size={28} /><div className="hidden text-left leading-tight lg:block"><p className="text-xs font-semibold text-slate-800">{user?.name}</p><p className="text-[10px] text-slate-400">{role?.name}</p></div><ChevronDown size={13} className="text-slate-400" />
        </button>
        {dd === 'user' && (
          <div className="absolute right-0 top-10 z-40 w-64 rounded-xl border border-slate-200 bg-white p-1 shadow-pop">
            <div className="border-b border-slate-100 px-3 py-2"><p className="text-sm font-semibold">{user?.name}</p><p className="text-xs text-slate-400">{user?.email}</p></div>
            <p className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Switch user (demo roles)</p>
            <div className="max-h-52 overflow-y-auto">{users.map((u) => <button key={u.id} onClick={() => { saveSettings({ currentUserId: u.id }); setDd(null); toast.success(`Now using ${u.name} (${roles.find((r) => r.id === u.roleId)?.name})`); nav('/') }} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-slate-50 ${u.id === user.id ? 'bg-brand-50' : ''}`}><Avatar name={u.name} size={22} /><span className="min-w-0 flex-1"><span className="block truncate text-[13px]">{u.name}</span><span className="block text-[10px] text-slate-400">{roles.find((r) => r.id === u.roleId)?.name}</span></span>{u.id === user.id && <Check size={13} className="text-brand-600" />}</button>)}</div>
            <button onClick={() => { nav('/settings?tab=users'); setDd(null) }} className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-2.5 py-1.5 text-sm hover:bg-slate-50"><UserCog size={14} />Manage users</button>
            <p className="px-3 py-1.5 text-[10px] text-slate-400">Permissions are for demonstration only in frontend-only mode.</p>
          </div>
        )}
      </div>
    </header>
  )
}
