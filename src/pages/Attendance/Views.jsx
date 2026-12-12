import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import DataTable from '../../components/common/DataTable'
import { Combobox, Field } from '../../components/common/FormField'
import { useDb, today } from '../../services/dataService'
import { summarize } from '../../services/attendanceService'
import { clsLabel } from '../../utils/fieldHelpers'
import { eachDayOfInterval, endOfMonth, format, getDay, parseISO } from 'date-fns'

const SH = { Present: ['P', 'text-emerald-600'], Absent: ['A', 'bg-rose-50 text-rose-600 font-bold'], Late: ['L', 'text-amber-600'], 'Half Day': ['H', 'text-orange-600'], Leave: ['Lv', 'text-sky-600'] }
export default function Views({ kind }) {
  const db = useDb(['classes', 'students', 'attendance', 'employees', 'employeeAttendance'])
  const [month, setMonth] = useState(today().slice(0, 7)); const [classId, setClassId] = useState(db.classes[0]?.id); const [who, setWho] = useState('students')
  const classOpts = db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const days = useMemo(() => eachDayOfInterval({ start: parseISO(month + '-01'), end: endOfMonth(parseISO(month + '-01')) }), [month])

  const control = (<div className="card flex flex-wrap items-end gap-3 p-3">
    <Field label="Month"><input type="month" className="input w-40" value={month} onChange={(e) => setMonth(e.target.value)} /></Field>
    {kind === 'register' && <Field label="Class & Section"><div className="w-52"><Combobox clearable={false} value={classId} onChange={setClassId} options={classOpts} /></div></Field>}
    {kind === 'summary' && <Field label="Group"><div className="w-44"><Combobox clearable={false} value={who} onChange={setWho} options={[{ value: 'students', label: 'Students' }, { value: 'teachers', label: 'Teachers' }, { value: 'staff', label: 'Non-teaching staff' }]} /></div></Field>}
    {kind === 'summary' && who === 'students' && <Field label="Class (optional)"><div className="w-52"><Combobox value={classId === 'all' ? '' : classId} onChange={(v) => setClassId(v || 'all')} options={classOpts} placeholder="All classes" /></div></Field>}
  </div>)

  if (kind === 'register') {
    const stu = db.students.filter((s) => s.classId === classId && s.status === 'Active').sort((a, b) => a.rollNumber - b.rollNumber)
    const map = {}; db.attendance.forEach((a) => { if (a.classId === classId && a.date.startsWith(month)) (map[a.studentId] ||= {})[a.date] = a.status })
    return (<div className="space-y-2">{control}
      <div className="card overflow-auto" style={{ maxHeight: 'calc(100vh - 330px)' }}><table className="border-separate border-spacing-0 text-[11px]"><thead><tr><th className="th sticky left-0 top-0 z-20 min-w-[170px]">Student</th>{days.map((d) => <th key={d.toISOString()} className={`th sticky top-0 z-10 !px-1 text-center ${getDay(d) === 0 ? '!bg-slate-200' : ''}`}><div>{format(d, 'd')}</div><div className="text-[9px] font-normal normal-case">{format(d, 'EEEEE')}</div></th>)}{['P', 'A', 'L', '%'].map((h) => <th key={h} className="th sticky top-0 z-10 text-center">{h}</th>)}</tr></thead>
        <tbody>{stu.map((s) => { const rec = Object.entries(map[s.id] || {}).map(([date, status]) => ({ date, status })); const sm = summarize(rec); return (<tr key={s.id} className="hover:bg-slate-50"><td className="sticky left-0 z-10 whitespace-nowrap border-b border-slate-100 bg-white px-2 py-1 font-medium"><span className="mr-1.5 text-slate-400">{s.rollNumber}</span>{s.name}</td>{days.map((d) => { const st = map[s.id]?.[format(d, 'yyyy-MM-dd')]; const [l, c] = SH[st] || ['', ''] ; return <td key={d.toISOString()} className={`border-b border-slate-100 px-0 text-center ${getDay(d) === 0 ? 'bg-slate-100' : ''} ${c}`}>{l}</td> })}<td className="border-b border-slate-100 px-2 text-center font-semibold text-emerald-600">{sm.Present}</td><td className="border-b border-slate-100 px-2 text-center font-semibold text-rose-600">{sm.Absent}</td><td className="border-b border-slate-100 px-2 text-center text-amber-600">{sm.Late}</td><td className="border-b border-slate-100 px-2 text-center font-semibold">{rec.length ? sm.pct + '%' : '—'}</td></tr>) })}</tbody></table>
        {!stu.length && <p className="p-6 text-center text-sm text-slate-400">No students.</p>}</div>
      <p className="text-[11px] text-slate-400">P present · A absent · L late · H half-day · Lv leave · Sundays shaded</p></div>)
  }

  if (kind === 'summary') {
    let data
    if (who === 'students') {
      const stu = db.students.filter((s) => s.status === 'Active' && (classId === 'all' || !classId || s.classId === classId))
      const by = {}; db.attendance.forEach((a) => { if (a.date.startsWith(month)) (by[a.studentId] ||= []).push(a) })
      data = stu.map((s) => { const m = summarize(by[s.id] || []); return { id: s.id, code: s.admissionNo, name: s.name, classLabel: cm[s.classId] ? clsLabel(cm[s.classId]) : '', ...m } })
    } else {
      const emps = db.employees.filter((e) => (who === 'teachers' ? e.type === 'Teaching' : e.type !== 'Teaching')); const by = {}; db.employeeAttendance.forEach((a) => { if (a.date.startsWith(month)) (by[a.employeeId] ||= []).push(a) })
      data = emps.map((e) => ({ id: e.id, code: e.id, name: e.name, classLabel: e.designation, ...summarize(by[e.id] || []) }))
    }
    return (<div className="space-y-2">{control}<DataTable data={data} selectable={false} exportName={`attendance-summary-${who}-${month}`} defaultSort={{ id: 'pct', desc: false }} defaultPageSize={25} filters={[{ key: 'classLabel', label: who === 'students' ? 'Class' : 'Designation' }]}
      columns={[{ key: 'code', label: 'ID', type: 'mono' }, { key: 'name', label: 'Name' }, { key: 'classLabel', label: who === 'students' ? 'Class' : 'Designation' }, { key: 'total', label: 'Days Marked', type: 'number' }, { key: 'Present', label: 'Present', type: 'number' }, { key: 'Absent', label: 'Absent', type: 'number' }, { key: 'Late', label: 'Late', type: 'number' }, { key: 'Half Day', label: 'Half Day', type: 'number' }, { key: 'Leave', label: 'Leave', type: 'number' }, { key: 'pct', label: 'Attendance %', render: (r) => <span className={`font-semibold ${r.pct < 75 ? 'text-rose-600' : r.pct < 90 ? 'text-amber-600' : 'text-emerald-600'}`}>{r.total ? r.pct + '%' : '—'}</span> }]} /></div>)
  }

  // reports
  const dates = [...new Set(db.attendance.map((a) => a.date))].sort()
  const trend = dates.filter((d) => d.startsWith(month)).map((d) => { const s = summarize(db.attendance.filter((a) => a.date === d)); return { date: d.slice(5), 'Attendance %': s.pct, Absent: s.Absent } })
  const classWise = db.classes.map((c) => { const rows = db.attendance.filter((a) => a.classId === c.id && a.date.startsWith(month)); const s = summarize(rows); return { id: c.id, name: clsLabel(c), 'Attendance %': s.pct, Absent: s.Absent, Late: s.Late, marked: s.total } })
  const by = {}; db.attendance.forEach((a) => { if (a.date.startsWith(month)) (by[a.studentId] ||= []).push(a) })
  const low = db.students.filter((s) => s.status === 'Active').map((s) => ({ id: s.id, admissionNo: s.admissionNo, name: s.name, classLabel: cm[s.classId] ? clsLabel(cm[s.classId]) : '', mobile: s.parentMobile, ...summarize(by[s.id] || []) })).filter((x) => x.total > 0 && x.pct < 85).sort((a, b) => a.pct - b.pct)
  return (<div className="space-y-2.5">{control}
    <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-2">
      <div className="card p-3"><h3 className="mb-1 text-[13px] font-semibold text-navy-800">Daily student attendance %</h3><div style={{ height: 210 }}><ResponsiveContainer><LineChart data={trend} margin={{ left: -18, right: 6 }}><CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#eef2f6" /><XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><YAxis domain={[60, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ fontSize: 11 }} /><Line dataKey="Attendance %" stroke="#0b9a74" strokeWidth={2} dot={{ r: 2 }} /></LineChart></ResponsiveContainer></div></div>
      <div className="card p-3"><h3 className="mb-1 text-[13px] font-semibold text-navy-800">Class-wise attendance %</h3><div style={{ height: 210 }}><ResponsiveContainer><BarChart data={classWise} margin={{ left: -18, right: 6 }}><CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#eef2f6" /><XAxis dataKey="name" tick={{ fontSize: 8 }} interval={0} angle={-35} textAnchor="end" height={44} tickLine={false} axisLine={false} /><YAxis domain={[60, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ fontSize: 11 }} /><Bar dataKey="Attendance %" fill="#233b63" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
    </div>
    <h3 className="text-[13px] font-semibold text-navy-800">Students below 85% attendance ({low.length})</h3>
    <DataTable data={low} selectable={false} exportName={`low-attendance-${month}`} defaultPageSize={10} filters={[{ key: 'classLabel', label: 'Class' }]} columns={[{ key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student' }, { key: 'classLabel', label: 'Class' }, { key: 'mobile', label: 'Parent Mobile', type: 'mono' }, { key: 'total', label: 'Days', type: 'number' }, { key: 'Present', label: 'Present', type: 'number' }, { key: 'Absent', label: 'Absent', type: 'number' }, { key: 'Late', label: 'Late', type: 'number' }, { key: 'pct', label: 'Attendance', type: 'percent' }]} />
  </div>)
}
