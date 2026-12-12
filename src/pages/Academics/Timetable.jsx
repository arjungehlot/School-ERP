import { Fragment, useState } from 'react'
import { AlertTriangle, Coffee, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import RightDrawer from '../../components/common/RightDrawer'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { Combobox, Field } from '../../components/common/FormField'
import Tabs from '../../components/common/Tabs'
import { useDb, add, update, remove, uid } from '../../services/dataService'
import { timetableConflict, PERIODS, DAYS } from '../../services/academicService'
import { clsLabel } from '../../utils/fieldHelpers'
import { useCan } from '../../hooks/usePermission'

const COLORS = ['bg-emerald-50 border-emerald-200', 'bg-sky-50 border-sky-200', 'bg-violet-50 border-violet-200', 'bg-amber-50 border-amber-200', 'bg-rose-50 border-rose-200', 'bg-teal-50 border-teal-200']

export default function Timetable() {
  const db = useDb(['timetable', 'classes', 'subjects', 'employees'])
  const can = useCan('academics')
  const [mode, setMode] = useState('class')
  const [classId, setClass] = useState(db.classes[0]?.id); const [teacherId, setTeacher] = useState(db.employees.find((e) => e.type === 'Teaching')?.id)
  const [drawer, setDrawer] = useState(null); const [form, setForm] = useState({}); const [err, setErr] = useState(''); const [del, setDel] = useState(null)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c])); const sm = Object.fromEntries(db.subjects.map((s) => [s.id, s])); const em = Object.fromEntries(db.employees.map((e) => [e.id, e]))
  const rows = db.timetable.filter((t) => (mode === 'class' ? t.classId === classId : t.teacherId === teacherId))
  const cell = (day, p) => rows.find((t) => t.day === day && t.period === p)
  const teachers = db.employees.filter((e) => e.type === 'Teaching')
  const curClass = cm[mode === 'class' ? classId : form.classId]
  const subOpts = db.subjects.filter((s) => s.className === curClass?.className).map((s) => ({ value: s.id, label: s.name }))
  const periodsPerWeek = rows.length
  const check = (f) => (f.subjectId && f.teacherId ? timetableConflict({ day: f.day, period: f.period, teacherId: f.teacherId, classId: f.classId, excludeId: f.id }) : null)

  const openCell = (day, p, existing) => {
    if (!can('edit') && !can('add')) return
    const base = existing ? { ...existing } : { day, period: p, classId: mode === 'class' ? classId : '', subjectId: '', teacherId: mode === 'teacher' ? teacherId : '', room: mode === 'class' ? cm[classId]?.room : '' }
    setForm(base); setErr(''); setDrawer({ existing: !!existing })
  }
  const upd = (patch) => { const f = { ...form, ...patch }; if (patch.subjectId) f.teacherId = sm[patch.subjectId]?.teacherId || f.teacherId; if (patch.classId) { f.room = cm[patch.classId]?.room || ''; f.subjectId = '' }; setForm(f); setErr(check(f) || '') }
  const submit = () => {
    if (!form.classId || !form.subjectId || !form.teacherId) return toast.error('Class, subject and teacher are required')
    const c = check(form); if (c) { setErr(c); return toast.error('Conflict: ' + c) }
    const [start, end] = PERIODS[form.period - 1]
    const rec = { ...form, startTime: start, endTime: end, isBreak: false }
    if (drawer.existing) update('timetable', form.id, rec, { label: 'Timetable slot updated' }); else add('timetable', { ...rec, id: uid('TT') }, { label: 'Timetable slot added' })
    toast.success('Timetable saved'); setDrawer(null)
  }
  return (
    <div className="space-y-2">
      <div className="card flex flex-wrap items-end gap-3 p-3">
        <Tabs value={mode} onChange={setMode} tabs={[{ key: 'class', label: 'Class-wise' }, { key: 'teacher', label: 'Teacher-wise' }]} />
        <div className="w-60">{mode === 'class' ? <Combobox clearable={false} value={classId} onChange={setClass} options={db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))} /> : <Combobox clearable={false} value={teacherId} onChange={setTeacher} options={teachers.map((e) => ({ value: e.id, label: `${e.name} · ${e.specialization}` }))} />}</div>
        <span className="text-xs text-slate-400">{periodsPerWeek} periods / week · click a cell to {can('edit') ? 'add or edit' : 'view'}. Teacher double-booking is blocked.</span>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] border-separate border-spacing-0 text-xs">
          <thead><tr><th className="th w-24">Period</th>{DAYS.map((d) => <th key={d} className="th">{d}</th>)}</tr></thead>
          <tbody>
            {PERIODS.map(([s, e], i) => (<Fragment key={i}>
              {i === 3 && <tr key="brk"><td colSpan={7} className="border-b border-slate-100 bg-amber-50/60 py-1 text-center text-[11px] font-medium text-amber-700"><Coffee size={11} className="mr-1 inline" />Break · 10:00 – 10:20</td></tr>}
              <tr key={i}>
                <td className="border-b border-slate-100 bg-slate-50 px-2 py-1.5"><p className="font-semibold text-slate-700">P{i + 1}</p><p className="text-[10px] text-slate-400">{s}–{e}</p></td>
                {DAYS.map((d) => { const t = cell(d, i + 1); const sub = t && sm[t.subjectId]; return (
                  <td key={d} className="border-b border-l border-slate-100 p-1 align-top" style={{ minWidth: 110, height: 52 }}>
                    {t ? (<button onClick={() => openCell(d, i + 1, t)} className={`group relative h-full w-full rounded-lg border px-1.5 py-1 text-left transition hover:shadow ${COLORS[(sub?.name.charCodeAt(0) || 0) % COLORS.length]}`}><p className="truncate font-semibold text-slate-800">{sub?.name}</p><p className="truncate text-[10px] text-slate-500">{mode === 'class' ? em[t.teacherId]?.name : clsLabel(cm[t.classId] || { className: '', section: '' })}</p><p className="text-[10px] text-slate-400">Rm {t.room}</p></button>)
                      : can('add') ? <button onClick={() => openCell(d, i + 1)} className="flex h-full min-h-[40px] w-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-slate-300 hover:border-brand-300 hover:text-brand-600"><Plus size={13} /></button> : null}
                  </td>) })}
              </tr></Fragment>))}
          </tbody>
        </table>
      </div>
      <RightDrawer open={!!drawer} onClose={() => setDrawer(null)} width={460} title={drawer?.existing ? 'Edit Period' : 'Assign Period'} subtitle={form.day && `${form.day} · Period ${form.period} (${PERIODS[form.period - 1]?.join('–')})`} recordId={form.id}
        footer={<>{drawer?.existing && can('delete') && <button className="btn-ghost mr-auto text-rose-600" onClick={() => setDel(form)}><Trash2 size={14} />Remove</button>}<button className="btn-ghost" onClick={() => setDrawer(null)}>Cancel</button><button className="btn-primary" disabled={!!err} onClick={submit}>Save</button></>}>
        <div className="space-y-3">
          <Field label="Class & Section" required><Combobox clearable={false} value={form.classId} onChange={(v) => upd({ classId: v })} options={db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))} disabled={mode === 'class'} /></Field>
          <Field label="Subject" required><Combobox value={form.subjectId} onChange={(v) => upd({ subjectId: v })} options={subOpts} /></Field>
          <Field label="Teacher" required hint="Auto-filled from subject allocation"><Combobox value={form.teacherId} onChange={(v) => upd({ teacherId: v })} options={teachers.map((e) => ({ value: e.id, label: e.name }))} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Day"><Combobox clearable={false} value={form.day} onChange={(v) => upd({ day: v })} options={DAYS} /></Field><Field label="Period"><Combobox clearable={false} value={String(form.period)} onChange={(v) => upd({ period: Number(v) })} options={PERIODS.map((_, i) => ({ value: String(i + 1), label: `Period ${i + 1}` }))} /></Field></div>
          <Field label="Room number"><input className="input" value={form.room || ''} onChange={(e) => upd({ room: e.target.value })} /></Field>
          {err && <p className="flex items-start gap-1.5 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700"><AlertTriangle size={14} className="mt-px shrink-0" />{err}</p>}
        </div>
      </RightDrawer>
      <ConfirmDialog open={!!del} message="Remove this period from the timetable?" confirmLabel="Remove" onCancel={() => setDel(null)} onConfirm={() => { remove('timetable', del.id, 'Timetable slot removed'); setDel(null); setDrawer(null); toast.success('Period removed') }} />
    </div>
  )
}
