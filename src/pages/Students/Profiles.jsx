import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import StatusBadge from '../../components/common/StatusBadge'
import RightDrawer from '../../components/common/RightDrawer'
import { Combobox } from '../../components/common/FormField'
import StudentProfile from './StudentProfile'
import { useDb } from '../../services/dataService'
import { clsLabel } from '../../utils/fieldHelpers'
export default function Profiles() {
  const db = useDb(['classes', 'students'])
  const [q, setQ] = useState(''); const [cid, setCid] = useState(''); const [sel, setSel] = useState(null); const [lim, setLim] = useState(24)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const list = useMemo(() => db.students.filter((s) => (!cid || s.classId === cid) && (!q || `${s.name} ${s.admissionNo} ${s.parentMobile}`.toLowerCase().includes(q.toLowerCase()))), [db.students, q, cid])
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3 p-3"><div className="relative w-64"><Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" /><input className="input pl-8" placeholder="Search by name, admission no, mobile…" value={q} onChange={(e) => setQ(e.target.value)} /></div><div className="w-52"><Combobox value={cid} onChange={setCid} options={db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))} placeholder="All classes" /></div><span className="text-xs text-slate-400">{list.length} students</span></div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">{list.slice(0, lim).map((s) => (
        <button key={s.id} onClick={() => setSel(s)} className="card flex items-center gap-2.5 p-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md"><Avatar name={s.name} src={s.photo} size={38} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{s.name}</p><p className="truncate text-[11px] text-slate-400">{s.admissionNo} · {cm[s.classId] ? clsLabel(cm[s.classId]) : ''}</p></div><StatusBadge value={s.status} /></button>))}</div>
      {list.length > lim && <div className="text-center"><button className="btn-ghost" onClick={() => setLim(lim + 24)}>Load more</button></div>}
      <RightDrawer open={!!sel} onClose={() => setSel(null)} title="Student Profile" subtitle={sel?.name} recordId={sel?.admissionNo} width={760}>{sel && <StudentProfile student={db.students.find((x) => x.id === sel.id) || sel} />}</RightDrawer>
    </div>
  )
}
