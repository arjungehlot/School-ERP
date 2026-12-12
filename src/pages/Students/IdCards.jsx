import { useMemo, useState } from 'react'
import { Printer } from 'lucide-react'
import { Combobox } from '../../components/common/FormField'
import PrintSheet from '../../components/common/PrintSheet'
import Avatar from '../../components/common/Avatar'
import { useDb } from '../../services/dataService'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate } from '../../utils/format'

function Card({ s, c, school }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white" style={{ width: 232, height: 148 }}>
      <div className="flex items-center gap-2 bg-brand-700 px-2.5 py-1.5 text-white"><div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/20 text-[11px] font-bold">{school.name?.[0]}</div><div className="leading-tight"><p className="text-[10px] font-bold">{school.name}</p><p className="text-[7.5px] opacity-80">Student Identity Card · 2026-27</p></div></div>
      <div className="flex gap-2 p-2">
        <Avatar name={s.name} src={s.photo} size={52} />
        <div className="min-w-0 text-[9px] leading-[13px]"><p className="truncate text-[11px] font-bold text-navy-800">{s.name}</p><p>Adm: <b>{s.admissionNo}</b></p><p>Class: <b>{c ? clsLabel(c) : ''}</b> · Roll {s.rollNumber}</p><p>DOB: {fdate(s.dob)} · {s.bloodGroup}</p><p>Parent: {s.fatherName}</p><p>Ph: {s.parentMobile}</p></div>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 px-2.5 pt-1 text-[7px] text-slate-400"><span>{school.phone}</span><span className="font-mono tracking-[2px]">||| || ||| ||</span></div>
    </div>
  )
}
export default function IdCards() {
  const db = useDb(['classes', 'students', 'school'])
  const [cid, setCid] = useState(''); const [open, setOpen] = useState(false)
  const list = useMemo(() => db.students.filter((s) => s.status === 'Active' && (!cid || s.classId === cid)).slice(0, 60), [db.students, cid])
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const grid = <div className="grid grid-cols-2 gap-3 p-4" style={{ justifyItems: 'center' }}>{list.map((s) => <Card key={s.id} s={s} c={cm[s.classId]} school={db.school} />)}</div>
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3 p-3"><div className="w-56"><Combobox value={cid} onChange={setCid} options={db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))} placeholder="All classes (first 60)" /></div><span className="text-xs text-slate-400">{list.length} cards ready</span><button className="btn-primary ml-auto" disabled={!list.length} onClick={() => setOpen(true)}><Printer size={14} />Preview &amp; Print / PDF</button></div>
      <div className="card"><div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3" style={{ justifyItems: 'center' }}>{list.slice(0, 12).map((s) => <Card key={s.id} s={s} c={cm[s.classId]} school={db.school} />)}</div>{list.length > 12 && <p className="pb-3 text-center text-xs text-slate-400">Showing 12 of {list.length} — all are included in print preview</p>}</div>
      <PrintSheet open={open} onClose={() => setOpen(false)} title="Student ID Cards" filename="student-id-cards" width={560}>{grid}</PrintSheet>
    </div>
  )
}
