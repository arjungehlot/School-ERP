import { useState } from 'react'
import { Phone, Mail, MapPin, Bus, Printer } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import StatusBadge from '../../components/common/StatusBadge'
import Tabs from '../../components/common/Tabs'
import { ActivityTimeline } from '../../components/common/CrudPage'
import PrintSheet from '../../components/common/PrintSheet'
import { StatementDoc } from '../../components/common/PrintDocs'
import { useDb } from '../../services/dataService'
import { ledgerFor } from '../../services/feeService'
import { examSummary } from '../../services/academicService'
import { summarize } from '../../services/attendanceService'
import { fdate, inr } from '../../utils/format'

const KV = ({ k, v }) => (<div><dt className="text-[10.5px] uppercase tracking-wide text-slate-400">{k}</dt><dd className="text-sm text-slate-800">{v || <span className="text-slate-300">—</span>}</dd></div>)
const Sec = ({ title, children, cols = 2 }) => (<section className="mb-3"><h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">{title}</h3><dl className={`grid gap-x-4 gap-y-2 rounded-xl bg-slate-50/70 p-3 ${cols === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>{children}</dl></section>)

export default function StudentProfile({ student: s }) {
  const db = useDb(['classes', 'attendance', 'results', 'examinations', 'subjects', 'transportAssignments', 'routes', 'stops', 'vehicles', 'studentDocuments', 'promotions', 'studentFees', 'feeReceipts', 'discounts', 'feeInvoices', 'settings'])
  const [tab, setTab] = useState('overview')
  const [print, setPrint] = useState(false)
  const cls = db.classes.find((c) => c.id === s.classId)
  const teacher = useDb(['employees']).employees.find((x) => x.id === cls?.classTeacherId)
  const L = ledgerFor(s.id, db.settings.currentYear)
  const att = summarize(db.attendance.filter((a) => a.studentId === s.id))
  const tr = db.transportAssignments.find((a) => a.studentId === s.id && a.status === 'Active')
  const route = tr && db.routes.find((r) => r.id === tr.routeId), stop = tr && db.stops.find((r) => r.id === tr.stopId), bus = tr && db.vehicles.find((v) => v.id === tr.busId)
  const docs = db.studentDocuments.filter((d) => d.studentId === s.id)
  const promos = db.promotions.filter((p) => p.studentId === s.id)
  const recent = db.attendance.filter((a) => a.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)
  const exams = db.examinations.filter((e) => e.status === 'Completed')
  const cl = (id) => { const c = db.classes.find((x) => x.id === id); return c ? `${c.className}-${c.section}` : '—' }
  return (
    <div>
      <div className="mb-3 flex items-center gap-3 rounded-xl bg-gradient-to-r from-brand-50 to-white p-3 ring-1 ring-brand-100">
        <Avatar name={s.name} src={s.photo} size={52} />
        <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold text-navy-800">{s.name}</p><p className="text-xs text-slate-500">{s.admissionNo} · {cls ? `${cls.className} - ${cls.section}` : ''} · Roll {s.rollNumber}</p><div className="mt-1 flex gap-1.5"><StatusBadge value={s.status} />{L.outstanding > 0 ? <StatusBadge value={`Due ${inr(L.outstanding)}`} tone="red" /> : L.assigned && <StatusBadge value="Fees clear" tone="green" />}</div></div>
      </div>
      <Tabs value={tab} onChange={setTab} className="mb-3" tabs={[{ key: 'overview', label: 'Overview' }, { key: 'academic', label: 'Academics' }, { key: 'attendance', label: 'Attendance' }, { key: 'fees', label: 'Fees' }, { key: 'transport', label: 'Transport' }, { key: 'docs', label: 'Documents' }, { key: 'activity', label: 'Activity' }]} />
      {tab === 'overview' && (<>
        <Sec title="Student information"><KV k="Date of Birth" v={fdate(s.dob)} /><KV k="Gender" v={s.gender} /><KV k="Blood Group" v={s.bloodGroup} /><KV k="Religion" v={s.religion} /><KV k="Category" v={s.category} /><KV k="Admission Date" v={fdate(s.admissionDate)} /><KV k="Previous School" v={s.previousSchool} /><KV k="Academic Year" v={s.year} /></Sec>
        <Sec title="Parent information"><KV k="Father" v={s.fatherName} /><KV k="Mother" v={s.motherName} /><KV k="Guardian" v={s.guardianName} /><KV k="Parent Mobile" v={<a className="text-brand-700" href={`tel:${s.parentMobile}`}>{s.parentMobile}</a>} /><KV k="Alternate Mobile" v={s.alternateMobile} /><KV k="Email" v={s.email} /></Sec>
        <Sec title="Address"><div className="col-span-2 text-sm">{[s.address, s.city, s.district, s.state, s.pin].filter(Boolean).join(', ')}</div></Sec>
      </>)}
      {tab === 'academic' && (<>
        <Sec title="Academic details"><KV k="Class" v={cls?.className} /><KV k="Section" v={cls?.section} /><KV k="Roll Number" v={s.rollNumber} /><KV k="Class Teacher" v={teacher?.name} /></Sec>
        <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Examination results</h3>
        <div className="space-y-2">{exams.map((e) => { const r = examSummary(e.id)[s.id]; return (<div key={e.id} className="rounded-xl border border-slate-200 p-2.5"><div className="flex items-center justify-between"><p className="text-sm font-semibold">{e.name}</p>{r ? <div className="flex items-center gap-2 text-xs"><span>{r.total}/{r.max} ({r.pct}%)</span><StatusBadge value={r.grade} tone="blue" /><StatusBadge value={r.result} /><span className="text-slate-400">Rank {r.rank}</span></div> : <span className="text-xs text-slate-400">No result</span>}</div>{r && <div className="mt-1.5 flex flex-wrap gap-1">{r.subjects.map((x) => <span key={x.subjectId} className={`rounded-md px-1.5 py-0.5 text-[11px] ${x.failed ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{x.subject}: {x.marks}</span>)}</div>}</div>) })}</div>
        <h3 className="mb-1.5 mt-3 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Class history</h3>
        {promos.length ? promos.map((p) => <p key={p.id} className="text-xs text-slate-600">{fdate(p.date)} · {cl(p.fromClassId)} ({p.fromYear}) → {cl(p.toClassId)} ({p.toYear}) <StatusBadge value={p.result} /></p>) : <p className="text-xs text-slate-400">No promotions recorded.</p>}
      </>)}
      {tab === 'attendance' && (<>
        <div className="mb-3 grid grid-cols-5 gap-2 text-center">{[['Present', att.Present, 'text-emerald-600'], ['Absent', att.Absent, 'text-rose-600'], ['Late', att.Late, 'text-amber-600'], ['Leave', att.Leave, 'text-sky-600'], ['Attendance', att.pct + '%', 'text-navy-800']].map(([k, v, c]) => <div key={k} className="rounded-xl bg-slate-50 p-2"><p className={`text-lg font-bold ${c}`}>{v}</p><p className="text-[10px] text-slate-400">{k}</p></div>)}</div>
        <div className="flex flex-wrap gap-1.5">{recent.map((a) => <div key={a.id} className="rounded-lg border border-slate-200 px-2 py-1 text-center"><p className="text-[10px] text-slate-400">{fdate(a.date).slice(0, 6)}</p><StatusBadge value={a.status} /></div>)}</div>
      </>)}
      {tab === 'fees' && (<>
        {!L.assigned ? <p className="text-sm text-slate-400">No fees assigned for {db.settings.currentYear}.</p> : (<>
          <div className="mb-3 grid grid-cols-4 gap-2 text-center">{[['Total', L.total], ['Discount', L.discount], ['Paid', L.paid], ['Pending', Math.max(0, L.outstanding)]].map(([k, v]) => <div key={k} className="rounded-xl bg-slate-50 p-2"><p className={`text-sm font-bold ${k === 'Pending' && v > 0 ? 'text-rose-600' : 'text-navy-800'}`}>{inr(v)}</p><p className="text-[10px] text-slate-400">{k}</p></div>)}</div>
          <table className="mb-3 w-full text-xs"><thead><tr className="text-left text-slate-400"><th className="py-1">Installment</th><th>Due</th><th className="text-right">Amount</th><th className="text-right">Pending</th><th>Status</th></tr></thead><tbody>{L.installments.map((i) => <tr key={i.index} className="border-t border-slate-100"><td className="py-1">{i.name}</td><td>{fdate(i.dueDate)}</td><td className="text-right">{inr(i.amount)}</td><td className="text-right">{inr(i.pending)}</td><td><StatusBadge value={i.status} /></td></tr>)}</tbody></table>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Payment history</h3>
          {L.receipts.length ? L.receipts.map((r) => <div key={r.id} className="flex justify-between border-t border-slate-100 py-1 text-xs"><span>{r.receiptNo} · {fdate(r.date)} · {r.mode}</span><b>{inr(r.amount)}</b></div>) : <p className="text-xs text-slate-400">No payments yet.</p>}
          <button className="btn-ghost mt-3" onClick={() => setPrint(true)}><Printer size={14} />Fee statement</button>
          <PrintSheet open={print} onClose={() => setPrint(false)} title="Student Fee Ledger" filename={`ledger-${s.admissionNo}`}><StatementDoc student={s} cls={cls} ledger={L} title="Student Fee Ledger" withReceipts /></PrintSheet>
        </>)}
      </>)}
      {tab === 'transport' && (tr ? <Sec title="Transport"><KV k="Route" v={route?.name} /><KV k="Bus" v={bus?.busNumber + ' · ' + bus?.registrationNumber} /><KV k="Stop" v={stop?.name} /><KV k="Pickup Time" v={stop?.pickupTime} /><KV k="Drop Time" v={stop?.dropTime} /><KV k="Monthly Fee" v={inr(tr.fee)} /><KV k="Assigned On" v={fdate(tr.assignmentDate)} /></Sec> : <p className="text-sm text-slate-400">Student does not use school transport.</p>)}
      {tab === 'docs' && (docs.length ? docs.map((d) => <div key={d.id} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-sm"><span>{d.docType}<span className="ml-2 text-xs text-slate-400">{d.fileName}</span></span><StatusBadge value={d.status} /></div>) : <p className="text-sm text-slate-400">No documents uploaded.</p>)}
      {tab === 'activity' && <ActivityTimeline entity="students" entityId={s.id} />}
    </div>
  )
}
