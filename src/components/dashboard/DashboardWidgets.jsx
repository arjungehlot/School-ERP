import { useNavigate } from 'react-router-dom'
import { Cake, CalendarClock, ClipboardList, UserMinus, Wallet, UserPlus, Receipt, Activity, Bus, AlertTriangle } from 'lucide-react'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import { fdate, fdateShort, inr, daysFromToday } from '../../utils/format'

function W({ title, icon: Icon, tone = 'text-brand-600 bg-brand-50', count, link, children }) {
  const nav = useNavigate()
  return (
    <div className="card flex h-[248px] flex-col">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-navy-800"><span className={`flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}><Icon size={13} /></span>{title}{count !== undefined && <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-medium text-slate-500">{count}</span>}</h3>
        {link && <button className="text-[11px] font-medium text-brand-700 hover:underline" onClick={() => nav(link)}>View all</button>}
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-1">{children}</div>
    </div>
  )
}
const Row = ({ left, right, sub, onClick }) => (<div onClick={onClick} className={`flex items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 ${onClick ? 'cursor-pointer hover:bg-slate-50' : ''}`}><div className="flex min-w-0 items-center gap-2">{left}</div><div className="shrink-0 text-right">{right}{sub && <p className="text-[10px] text-slate-400">{sub}</p>}</div></div>)
const Name = ({ n, s }) => (<span className="min-w-0"><span className="block truncate text-[12.5px] font-medium text-slate-800">{n}</span>{s && <span className="block truncate text-[10.5px] text-slate-400">{s}</span>}</span>)
const Empty = ({ t }) => <p className="py-8 text-center text-xs text-slate-400">{t}</p>

export default function DashboardWidgets({ w, refDate }) {
  const nav = useNavigate()
  const go = (p) => () => nav(p)
  return (
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
      <W title="Today's Birthdays · Students" icon={Cake} tone="bg-pink-50 text-pink-600" count={w.birthdays.length}>
        {w.birthdays.length ? w.birthdays.map((b) => <Row key={b.id} onClick={go(`/students?tab=all&vc=students&view=${b.id}`)} left={<><Avatar name={b.name} size={26} /><Name n={b.name} s={b.cls} /></>} right={<span className="text-base">🎂</span>} />) : <Empty t="No student birthdays today" />}
      </W>
      <W title="Today's Birthdays · Teachers" icon={Cake} tone="bg-violet-50 text-violet-600" count={w.tBirthdays.length}>
        {w.tBirthdays.length ? w.tBirthdays.map((b) => <Row key={b.id} onClick={go(`/hr?tab=teachers&vc=employees&view=${b.id}`)} left={<><Avatar name={b.name} size={26} /><Name n={b.name} s={b.role} /></>} right={<span className="text-base">🎉</span>} />) : <Empty t="No staff birthdays today" />}
      </W>
      <W title="Absent Students" icon={UserMinus} tone="bg-rose-50 text-rose-600" count={w.absent.length} link="/attendance?tab=student">
        {w.absent.length ? w.absent.map((a) => <Row key={a.id} left={<><Avatar name={a.name} size={26} /><Name n={a.name} s={a.cls} /></>} right={<span className="font-mono text-[10.5px] text-slate-500">{a.mobile}</span>} sub={fdateShort(refDate)} />) : <Empty t="No absentees recorded" />}
      </W>
      <W title="Pending Fee Payments" icon={Wallet} tone="bg-amber-50 text-amber-600" link="/fees?tab=pending" count={w.pending.length}>
        {w.pending.map((p) => <Row key={p.id} onClick={go('/fees?tab=collection')} left={<><Avatar name={p.name} size={26} /><Name n={p.name} s={p.cls} /></>} right={<span className="text-[12.5px] font-semibold text-rose-600">{inr(p.due)}</span>} sub={p.overdue > 0 ? `Overdue ${inr(p.overdue)}` : 'Not yet due'} />)}
      </W>
      <W title="Upcoming Fee Due Dates" icon={CalendarClock} tone="bg-sky-50 text-sky-600" link="/fees?tab=pending">
        {w.dues.length ? w.dues.map((d) => <Row key={d.date + d.name} left={<Name n={d.name} s={`${d.count} students`} />} right={<span className="text-[12.5px] font-semibold text-slate-800">{inr(d.amount)}</span>} sub={`${fdate(d.date)} · in ${daysFromToday(d.date)}d`} />) : <Empty t="No upcoming dues" />}
      </W>
      <W title="Upcoming Examinations" icon={ClipboardList} tone="bg-violet-50 text-violet-600" link="/academics?tab=exams" count={w.upcomingExams.length}>
        {w.upcomingExams.length ? w.upcomingExams.map((e) => <Row key={e.id} left={<Name n={e.name} s={e.type} />} right={<StatusBadge value={e.status} />} sub={`${fdateShort(e.startDate)} – ${fdateShort(e.endDate)}`} />) : <Empty t="No upcoming exams" />}
      </W>
      <W title="Recent Admissions" icon={UserPlus} tone="bg-emerald-50 text-emerald-600" link="/students?tab=all">
        {w.recentAdm.map((s) => <Row key={s.id} onClick={go(`/students?tab=all&vc=students&view=${s.id}`)} left={<><Avatar name={s.name} size={26} /><Name n={s.name} s={s.cls} /></>} right={<span className="text-[11px] text-slate-500">{fdate(s.date)}</span>} />)}
      </W>
      <W title="Recent Fee Transactions" icon={Receipt} tone="bg-teal-50 text-teal-600" link="/fees?tab=history">
        {w.recentTx.length ? w.recentTx.map((r) => <Row key={r.id} onClick={go(`/fees?tab=history&vc=feeReceipts&view=${r.id}`)} left={<Name n={r.name} s={`${r.no} · ${r.mode}`} />} right={<span className="text-[12.5px] font-semibold text-emerald-600">+{inr(r.amount)}</span>} sub={fdate(r.date)} />) : <Empty t="No transactions in range" />}
      </W>
      <W title="Transport / Bus Status" icon={Bus} tone="bg-amber-50 text-amber-600" link="/transport?tab=vehicles">
        {w.busStatus.map((b) => <Row key={b.id} left={<Name n={`${b.bus} · ${b.route}`} s={`${b.occ}/${b.cap} seats occupied`} />} right={<StatusBadge value={b.status} />} />)}
        {w.expiry.length > 0 && <div className="mt-1 rounded-lg bg-amber-50 p-2"><p className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700"><AlertTriangle size={11} />Expiry alerts</p>{w.expiry.slice(0, 4).map((e, i) => <p key={i} className="text-[11px] text-amber-800">{e.ref} · {e.label} — {e.days < 0 ? `expired ${-e.days}d ago` : `${e.days}d left`}</p>)}</div>}
      </W>
      <div className="md:col-span-2 xl:col-span-3">
        <W title="Recent Activities" icon={Activity} tone="bg-slate-100 text-slate-600" count={w.activities.length}>
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">{w.activities.map((a) => <Row key={a.id} left={<><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /><Name n={`${a.action} · ${a.label}`} s={`${a.user} · ${a.entity}`} /></>} right={<span className="text-[10.5px] text-slate-400">{new Date(a.ts).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>} />)}</div>
        </W>
      </div>
    </div>
  )
}
