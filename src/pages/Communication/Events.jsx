import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns'
import CrudPage from '../../components/common/CrudPage'
import { useDb, today } from '../../services/dataService'

const TC = { Exam: 'bg-violet-100 text-violet-700', Holiday: 'bg-rose-100 text-rose-700', Meeting: 'bg-sky-100 text-sky-700', Sports: 'bg-amber-100 text-amber-700', Celebration: 'bg-pink-100 text-pink-700', Finance: 'bg-teal-100 text-teal-700' }
export default function Events() {
  const db = useDb(['events', 'holidays', 'examinations'])
  const [cur, setCur] = useState(new Date(2026, 11, 1))
  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(cur)), end: endOfWeek(endOfMonth(cur)) })
  const items = (d) => { const k = format(d, 'yyyy-MM-dd'); return [...db.events.filter((e) => e.date === k).map((e) => ({ t: e.title, c: TC[e.type] || 'bg-slate-100 text-slate-700' })), ...db.holidays.filter((h) => h.fromDate <= k && h.toDate >= k).map((h) => ({ t: h.name, c: 'bg-rose-100 text-rose-700' })), ...db.examinations.filter((x) => x.startDate === k).map((x) => ({ t: x.name, c: 'bg-violet-100 text-violet-700' }))] }
  return (<div className="space-y-3">
    <div className="card overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 px-3 py-2"><h3 className="text-sm font-semibold text-navy-800">{format(cur, 'MMMM yyyy')}</h3><div className="flex gap-1"><button className="btn-ghost btn-sm" onClick={() => setCur(addMonths(cur, -1))}><ChevronLeft size={13} /></button><button className="btn-ghost btn-sm" onClick={() => setCur(new Date())}>Today</button><button className="btn-ghost btn-sm" onClick={() => setCur(addMonths(cur, 1))}><ChevronRight size={13} /></button></div></div>
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-center text-[10.5px] font-semibold uppercase text-slate-500">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1.5">{d}</div>)}</div>
      <div className="grid grid-cols-7">{days.map((d) => { const it = items(d); const isT = format(d, 'yyyy-MM-dd') === today(); return <div key={d.toISOString()} className={`min-h-[78px] border-b border-r border-slate-100 p-1 ${isSameMonth(d, cur) ? '' : 'bg-slate-50/60 text-slate-300'}`}><span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${isT ? 'bg-brand-600 font-bold text-white' : ''}`}>{format(d, 'd')}</span>{it.slice(0, 3).map((x, i) => <p key={i} className={`mt-0.5 truncate rounded px-1 text-[10px] ${x.c}`} title={x.t}>{x.t}</p>)}{it.length > 3 && <p className="text-[10px] text-slate-400">+{it.length - 3} more</p>}</div> })}</div></div>
    <CrudPage module="communication" title="Events" singular="Event" collection="events" exportName="events" dateField="date" expandKey="description" defaultSort={{ id: 'date', desc: false }} defaultPageSize={10}
      columns={[{ key: 'title', label: 'Event' }, { key: 'type', label: 'Type' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'venue', label: 'Venue' }, { key: 'description', label: 'Description', type: 'truncate', width: 240 }]} filters={[{ key: 'type', label: 'Type' }]}
      fields={[{ name: 'title', label: 'Event Title', required: true, full: true, section: 'Event' }, { name: 'type', label: 'Type', type: 'select', options: ['Meeting', 'Exam', 'Sports', 'Celebration', 'Exhibition', 'Function', 'Training', 'Holiday', 'Finance', 'Other'], required: true, section: 'Event' }, { name: 'date', label: 'Date', type: 'date', required: true, default: () => today(), section: 'Event' }, { name: 'venue', label: 'Venue', default: 'School Campus', section: 'Event' }, { name: 'description', label: 'Description', type: 'textarea', section: 'Event' }]} />
  </div>)
}
