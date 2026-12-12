import { useMemo, useState } from 'react'
import { Plus, Wand2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import DataTable from '../../components/common/DataTable'
import RightDrawer from '../../components/common/RightDrawer'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import StatusBadge from '../../components/common/StatusBadge'
import { Combobox, Field } from '../../components/common/FormField'
import { ActivityTimeline } from '../../components/common/CrudPage'
import { useDb, remove, getSettings } from '../../services/dataService'
import { load, save } from '../../services/storageService'
import { assignAll, assignFees, buildInstallments, feeItemsFor, ledgerFor } from '../../services/feeService'
import { useCan } from '../../hooks/usePermission'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate, inr, sum } from '../../utils/format'

export default function Assignment() {
  const db = useDb(['studentFees', 'students', 'classes', 'academicYears', 'feeStructures', 'transportAssignments', 'feeReceipts', 'discounts', 'feeInvoices', 'settings'])
  const can = useCan('fees')
  const [drawer, setDrawer] = useState(null); const [f, setF] = useState({}); const [custom, setCustom] = useState([]); const [del, setDel] = useState(null); const [view, setView] = useState(null)
  const sm = Object.fromEntries(db.students.map((s) => [s.id, s])); const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const data = useMemo(() => db.studentFees.map((x) => { const L = ledgerFor(x.studentId, x.year); const s = sm[x.studentId]; return { ...x, admissionNo: s?.admissionNo, student: s?.name, classLabel: cm[s?.classId] ? clsLabel(cm[s.classId]) : x.className, installmentsN: x.installments.length, discount: L.discount, paid: L.paid, balance: L.outstanding, transport: x.transportFee } }), [db.studentFees, db.feeReceipts, db.discounts, db.students])
  const student = sm[f.studentId]
  const items = student ? feeItemsFor(student, f.year) : []
  const total = sum(items, (i) => i.amount)
  const preview = f.plan === 'Custom' ? custom : f.studentId ? buildInstallments(total, f.plan, f.year) : []
  const open = (row) => { const y = getSettings().currentYear; setF(row ? { studentId: row.studentId, year: row.year, plan: row.plan } : { studentId: '', year: y, plan: 'Quarterly' }); setCustom(row?.plan === 'Custom' ? row.installments : [{ name: 'Installment 1', dueDate: '', amount: '' }]); setDrawer({ edit: !!row }) }
  const submit = () => { try { if (!f.studentId) throw new Error('Select a student'); assignFees(f.studentId, f.year, f.plan, custom); toast.success('Fees assigned'); setDrawer(null) } catch (e) { toast.error(e.message) } }
  const doDelete = () => { const hasPay = db.feeReceipts.some((r) => r.studentId === del.studentId); if (hasPay) { toast.error('Payments exist for this student. Delete is blocked to protect ledger history.'); setDel(null); return } save('feeInvoices', load('feeInvoices').filter((i) => i.assignmentId !== del.id)); remove('studentFees', del.id, 'Fee assignment removed'); toast.success('Assignment removed'); setDel(null) }
  const students = db.students.filter((s) => s.status === 'Active')
  return (<>
    <DataTable data={data} exportName="student-fee-assignment" defaultSort={{ id: 'student', desc: false }}
      columns={[{ key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'student', label: 'Student' }, { key: 'classLabel', label: 'Class' }, { key: 'year', label: 'Year' }, { key: 'plan', label: 'Plan' }, { key: 'installmentsN', label: 'Installments', type: 'number' }, { key: 'transport', label: 'Transport', type: 'currency' }, { key: 'total', label: 'Total Fee', type: 'currency' }, { key: 'discount', label: 'Discount', type: 'currency' }, { key: 'paid', label: 'Paid', type: 'currency' }, { key: 'balance', label: 'Balance', type: 'currency' }]}
      filters={[{ key: 'year', label: 'Year' }, { key: 'classLabel', label: 'Class' }, { key: 'plan', label: 'Plan' }]}
      onView={(r) => setView(r)} onEdit={can('edit') ? open : undefined} onDelete={can('delete') ? (r) => setDel(r) : undefined}
      toolbar={<>{can('add') && <button className="btn-ghost" onClick={() => { const n = assignAll(getSettings().currentYear); toast[n ? 'success' : 'info'](n ? `Assigned fees to ${n} students` : 'All active students already have fees assigned') }}><Wand2 size={14} />Auto-assign all</button>}{can('add') && <button className="btn-primary" onClick={() => open()}><Plus size={14} />Assign Fees</button>}</>} />
    <RightDrawer open={!!drawer} onClose={() => setDrawer(null)} title={drawer?.edit ? 'Re-assign Fees' : 'Assign Fees'} subtitle="Fee heads are picked from the class fee structure + transport" recordId={f.studentId} width={540}
      footer={<><button className="btn-ghost" onClick={() => setDrawer(null)}>Cancel</button><button className="btn-primary" onClick={submit}>Save Assignment</button></>}>
      <div className="space-y-3">
        <Field label="Student" required><Combobox value={f.studentId} onChange={(v) => setF({ ...f, studentId: v })} disabled={drawer?.edit} options={students.map((s) => ({ value: s.id, label: `${s.name} (${s.admissionNo}) · ${cm[s.classId] ? clsLabel(cm[s.classId]) : ''}` }))} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Academic Year" required><Combobox clearable={false} value={f.year} onChange={(v) => setF({ ...f, year: v })} options={db.academicYears.map((a) => a.name)} disabled={drawer?.edit} /></Field><Field label="Installment Plan" required><Combobox clearable={false} value={f.plan} onChange={(v) => setF({ ...f, plan: v })} options={db.settings.installmentPlans} /></Field></div>
        {student && (<><h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Applicable fees</h4>
          {items.length ? <table className="w-full text-xs"><tbody>{items.map((i) => <tr key={i.head} className="border-b border-slate-100"><td className="py-1">{i.head}</td><td className="text-right">{inr(i.amount)}</td></tr>)}<tr className="font-semibold"><td className="py-1">Total</td><td className="text-right">{inr(total)}</td></tr></tbody></table> : <p className="text-xs text-rose-600">No fee structure found for this class and year.</p>}
          {drawer?.edit && <p className="rounded-lg bg-amber-50 p-2 text-[11px] text-amber-700">Re-assigning rebuilds the fee heads and installments. Existing payments remain and are re-applied to the new installments.</p>}</>)}
        {f.plan === 'Custom' && (<div><div className="mb-1 flex items-center justify-between"><h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Custom installments</h4><button className="btn-ghost btn-sm" onClick={() => setCustom([...custom, { name: `Installment ${custom.length + 1}`, dueDate: '', amount: '' }])}><Plus size={12} />Add</button></div>
          {custom.map((c, i) => <div key={i} className="mb-1.5 grid grid-cols-[1fr_130px_90px_24px] gap-1.5"><input className="input" value={c.name} onChange={(e) => setCustom(custom.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /><input type="date" className="input" value={c.dueDate} onChange={(e) => setCustom(custom.map((x, j) => (j === i ? { ...x, dueDate: e.target.value } : x)))} /><input type="number" className="input" value={c.amount} onChange={(e) => setCustom(custom.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))} /><button className="text-rose-500" onClick={() => setCustom(custom.filter((_, j) => j !== i))}><Trash2 size={14} /></button></div>)}
          <p className={`text-xs ${Math.abs(sum(custom, (c) => c.amount) - total) > 1 ? 'text-rose-600' : 'text-emerald-600'}`}>Entered {inr(sum(custom, (c) => c.amount))} of {inr(total)}</p></div>)}
        {f.plan !== 'Custom' && preview.length > 0 && (<><h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Installment preview</h4><table className="w-full text-xs"><tbody>{preview.map((p) => <tr key={p.name} className="border-b border-slate-100"><td className="py-1">{p.name}</td><td>{fdate(p.dueDate)}</td><td className="text-right">{inr(p.amount)}</td></tr>)}</tbody></table></>)}
      </div>
    </RightDrawer>
    <RightDrawer open={!!view} onClose={() => setView(null)} title="Fee Assignment" subtitle={view?.student} recordId={view?.id} width={520}>
      {view && (() => { const L = ledgerFor(view.studentId, view.year); return (<div className="space-y-3">
        <div className="grid grid-cols-4 gap-2 text-center">{[['Total', L.total], ['Discount', L.discount], ['Paid', L.paid], ['Balance', L.outstanding]].map(([k, v]) => <div key={k} className="rounded-xl bg-slate-50 p-2"><p className="text-sm font-bold">{inr(v)}</p><p className="text-[10px] text-slate-400">{k}</p></div>)}</div>
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Fee heads</h4><table className="w-full text-xs"><tbody>{view.items.map((i) => <tr key={i.head} className="border-b border-slate-100"><td className="py-1">{i.head}</td><td className="text-right">{inr(i.amount)}</td></tr>)}</tbody></table>
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Installments</h4><table className="w-full text-xs"><thead><tr className="text-left text-slate-400"><th>Name</th><th>Due</th><th className="text-right">Amount</th><th className="text-right">Paid</th><th className="text-right">Pending</th><th>Status</th></tr></thead><tbody>{L.installments.map((i) => <tr key={i.index} className="border-t border-slate-100"><td className="py-1">{i.name}</td><td>{fdate(i.dueDate)}</td><td className="text-right">{inr(i.amount)}</td><td className="text-right">{inr(i.paid)}</td><td className="text-right">{inr(i.pending)}</td><td><StatusBadge value={i.status} /></td></tr>)}</tbody></table>
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Activity</h4><ActivityTimeline entity="studentFees" entityId={view.id} /></div>) })()}
    </RightDrawer>
    <ConfirmDialog open={!!del} message="Remove this fee assignment and its invoices?" confirmLabel="Remove" onConfirm={doDelete} onCancel={() => setDel(null)} />
  </>)
}
