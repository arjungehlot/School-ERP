import { useNavigate } from 'react-router-dom'
import { Cake, CalendarClock, ClipboardList, UserMinus, Wallet, UserPlus, Receipt, Activity, Bus, AlertTriangle } from 'lucide-react'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import { fdate, fdateShort, inr } from '../../utils/format'

function W({ title, icon: Icon, tone = 'text-brand-600 bg-brand-50', count, link, children, h = 'h-[262px]' }) {
  const nav = useNavigate()
  return (
    <div className={`card flex ${h} flex-col overflow-hidden`}>
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-3 py-2">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-navy-800"><span className={`flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}><Icon size={13} /></span>{title}{count !== undefined && <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-medium text-slate-500">{count}</span>}</h3>
        {link && <button className="text-[11px] font-medium text-brand-700 hover:underline" onClick={() => nav(link)}>View all</button>}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  )
}

// Compact data table: header row + separate bordered columns, so widgets read like real tables.
// cols: [{ h: 'Header', a: 'left|right|center', w: 'width class' }]  rows: [{ k, go, c: [cell, cell, ...] }]
function T({ cols, rows, empty = 'No data' }) {
  if (!rows.length) return <p className="py-10 text-center text-xs text-slate-400">{empty}</p>
  const al = (a) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left')
  return (
    <table className="w-full border-collapse text-[12px]">
      <thead className="sticky top-0 z-[1]">
        <tr>{cols.map((c, i) => <th key={i} className={`border-b border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 ${al(c.a)} ${i > 0 ? 'border-l border-l-slate-100' : ''} ${c.w || ''}`}>{c.h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr key={r.k} onClick={r.go} className={`${ri % 2 ? 'bg-slate-50/40' : ''} ${r.go ? 'cursor-pointer hover:bg-brand-50/50' : ''}`}>
            {r.c.map((cell, i) => <td key={i} className={`h-[34px] whitespace-nowrap border-b border-slate-100 px-2 ${al(cols[i].a)} ${i > 0 ? 'border-l border-l-slate-100' : ''} ${cols[i].w || ''}`}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
const Who = ({ n, src }) => (<span className="flex min-w-0 items-center gap-2"><Avatar name={n} src={src} size={22} /><span className="truncate font-medium text-slate-800">{n}</span></span>)
const mono = (v) => <span className="font-mono text-[11px] text-slate-500">{v}</span>
const when = (b) => (b.days === 0 ? <span className="rounded-full bg-pink-50 px-2 py-[1px] text-[10.5px] font-semibold text-pink-600 ring-1 ring-inset ring-pink-200">Today 🎂</span> : <span className="text-slate-500">{b.days === 1 ? 'Tomorrow' : `In ${b.days} days`}</span>)

export default function DashboardWidgets({ w, refDate }) {
  const nav = useNavigate()
  const go = (p) => () => nav(p)
  return (
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
      <W title="Birthdays · Students" icon={Cake} tone="bg-pink-50 text-pink-600" count={w.birthdays.length}>
        <T empty="No student birthdays in the next 14 days" cols={[{ h: 'Student' }, { h: 'Class', w: 'w-[64px]' }, { h: 'Date', w: 'w-[62px]' }, { h: 'When', a: 'right' }]}
          rows={w.birthdays.map((b) => ({ k: b.id, go: go(`/students?tab=all&vc=students&view=${b.id}`), c: [<Who n={b.name} />, b.cls, fdateShort(b.date), when(b)] }))} />
      </W>
      <W title="Birthdays · Teachers & Staff" icon={Cake} tone="bg-violet-50 text-violet-600" count={w.tBirthdays.length}>
        <T empty="No staff birthdays in the next 90 days" cols={[{ h: 'Name' }, { h: 'Role' }, { h: 'Date', w: 'w-[62px]' }, { h: 'When', a: 'right' }]}
          rows={w.tBirthdays.map((b) => ({ k: b.id, go: go(`/hr?tab=teachers&vc=employees&view=${b.id}`), c: [<Who n={b.name} />, <span className="text-slate-500">{b.role}</span>, fdateShort(b.date), when(b)] }))} />
      </W>
      <W title="Absent Students" icon={UserMinus} tone="bg-rose-50 text-rose-600" count={w.absent.length} link="/attendance?tab=student">
        <T empty="No absentees recorded" cols={[{ h: 'Student' }, { h: 'Class', w: 'w-[64px]' }, { h: 'Parent Mobile', a: 'right' }]}
          rows={w.absent.map((a) => ({ k: a.id, c: [<Who n={a.name} />, a.cls, mono(a.mobile)] }))} />
      </W>
      <W title="Pending Fee Payments" icon={Wallet} tone="bg-amber-50 text-amber-600" link="/fees?tab=pending" count={w.pending.length}>
        <T cols={[{ h: 'Student' }, { h: 'Class', w: 'w-[64px]' }, { h: 'Overdue', a: 'right' }, { h: 'Total Due', a: 'right' }]}
          rows={w.pending.map((p) => ({ k: p.id, go: go('/fees?tab=collection'), c: [<Who n={p.name} />, p.cls, p.overdue > 0 ? <span className="text-amber-600">{inr(p.overdue)}</span> : <span className="text-slate-300">—</span>, <b className="text-rose-600">{inr(p.due)}</b>] }))} />
      </W>
      <W title="Upcoming Fee Due Dates" icon={CalendarClock} tone="bg-sky-50 text-sky-600" link="/fees?tab=pending" count={w.dues.length}>
        <T empty="No upcoming dues" cols={[{ h: 'Installment' }, { h: 'Class' }, { h: 'Due' }, { h: 'Stu.', a: 'right' }, { h: 'Amount', a: 'right' }]}
          rows={w.dues.map((d) => ({ k: d.date + d.name + d.cls, c: [<span className="font-medium text-slate-800">{d.name.split(' ')[0]}</span>, d.cls.replace('Class ', 'C-'), <span className="text-slate-500">{fdateShort(d.date)}</span>, d.count, <b>{inr(d.amount)}</b>] }))} />
      </W>
      <W title="Upcoming Examinations" icon={ClipboardList} tone="bg-violet-50 text-violet-600" link="/academics?tab=exams" count={w.upcomingExams.length}>
        <T empty="No upcoming exams" cols={[{ h: 'Exam' }, { h: 'Dates' }, { h: 'Status', a: 'center' }]}
          rows={w.upcomingExams.map((e) => ({ k: e.id, c: [<span className="font-medium text-slate-800">{e.name}</span>, <span className="text-slate-500">{fdateShort(e.startDate)} – {fdateShort(e.endDate)}</span>, <StatusBadge value={e.status} />] }))} />
      </W>
      <W title="Recent Admissions" icon={UserPlus} tone="bg-emerald-50 text-emerald-600" link="/students?tab=all">
        <T cols={[{ h: 'Student' }, { h: 'Class', w: 'w-[64px]' }, { h: 'Admitted', a: 'right' }]}
          rows={w.recentAdm.map((s) => ({ k: s.id, go: go(`/students?tab=all&vc=students&view=${s.id}`), c: [<Who n={s.name} />, s.cls, <span className="text-slate-500">{fdate(s.date)}</span>] }))} />
      </W>
      <W title="Recent Fee Transactions" icon={Receipt} tone="bg-teal-50 text-teal-600" link="/fees?tab=history">
        <T empty="No transactions in range" cols={[{ h: 'Receipt' }, { h: 'Student' }, { h: 'Date' }, { h: 'Amount', a: 'right' }]}
          rows={w.recentTx.map((r) => ({ k: r.id, go: go(`/fees?tab=history&vc=feeReceipts&view=${r.id}`), c: [mono(r.no.replace('RCP-2026-', '#')), <span className="font-medium text-slate-800">{r.name}</span>, <span className="text-slate-500">{fdateShort(r.date)}</span>, <b className="text-emerald-600">+{inr(r.amount)}</b>] }))} />
      </W>
      <W title="Transport / Bus Status" icon={Bus} tone="bg-amber-50 text-amber-600" link="/transport?tab=vehicles">
        <T cols={[{ h: 'Bus', w: 'w-[52px]' }, { h: 'Route' }, { h: 'Seats', a: 'right' }, { h: 'Status', a: 'center' }]}
          rows={w.busStatus.map((b) => ({ k: b.id, c: [<b className="text-slate-800">{b.bus}</b>, <span className="text-slate-600">{b.route}</span>, <span className="tabular-nums"><b>{b.occ}</b><span className="text-slate-400">/{b.cap}</span></span>, <StatusBadge value={b.status} />] }))} />
        {w.expiry.length > 0 && <div className="m-2 rounded-lg bg-amber-50 p-2"><p className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700"><AlertTriangle size={11} />Expiry alerts</p>{w.expiry.slice(0, 4).map((e, i) => <p key={i} className="text-[11px] text-amber-800">{e.ref} · {e.label} — {e.days < 0 ? `expired ${-e.days}d ago` : `${e.days}d left`}</p>)}</div>}
      </W>
      <div className="md:col-span-2 xl:col-span-3">
        <W title="Recent Activities" icon={Activity} tone="bg-slate-100 text-slate-600" count={w.activities.length} h="h-[300px]">
          <T cols={[{ h: 'Action', w: 'w-[90px]' }, { h: 'Record' }, { h: 'Module' }, { h: 'By' }, { h: 'When', a: 'right' }]}
            rows={w.activities.map((a) => ({ k: a.id, c: [<StatusBadge value={a.action} tone={/delete/i.test(a.action) ? 'red' : /add|creat/i.test(a.action) ? 'green' : 'blue'} />, <span className="font-medium text-slate-800">{a.label}</span>, <span className="capitalize text-slate-500">{a.entity}</span>, <span className="text-slate-500">{a.user}</span>, <span className="text-slate-400">{new Date(a.ts).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>] }))} />
        </W>
      </div>
    </div>
  )
}
