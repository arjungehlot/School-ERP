import { useEffect, useMemo, useState } from 'react'
import { Banknote, Printer, Search, FileText } from 'lucide-react'
import { toast } from 'sonner'
import Avatar from '../../components/common/Avatar'
import StatusBadge from '../../components/common/StatusBadge'
import PrintSheet from '../../components/common/PrintSheet'
import { ReceiptDoc, StatementDoc } from '../../components/common/PrintDocs'
import { Field, Combobox } from '../../components/common/FormField'
import { useDb, nextCode, today, getSettings, currentUser } from '../../services/dataService'
import { collectPayment, ledgerFor } from '../../services/feeService'
import { useCan } from '../../hooks/usePermission'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate, inr } from '../../utils/format'

export default function Collection() {
  const db = useDb(['students', 'classes', 'feeReceipts', 'discounts', 'studentFees', 'feeInvoices', 'settings', 'users', 'transportAssignments'])
  const can = useCan('fees')
  const [q, setQ] = useState(''); const [sel, setSel] = useState(null)
  const empty = { date: today(), amount: '', mode: 'Cash', reference: '', discount: '', remarks: '', advance: false }
  const [p, setP] = useState(empty); const [printR, setPrintR] = useState(null); const [stmt, setStmt] = useState(false)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const year = db.settings.currentYear
  const results = useMemo(() => { const s = q.trim().toLowerCase(); if (s.length < 2) return []; return db.students.filter((x) => `${x.admissionNo} ${x.name} ${x.parentMobile} ${x.fatherName}`.toLowerCase().includes(s)).slice(0, 8) }, [q, db.students])
  const student = db.students.find((s) => s.id === sel)
  const L = student ? ledgerFor(student.id, year) : null
  const nextRcp = nextCode('feeReceipts', 'receiptNo', db.settings.numbering?.receiptPrefix || 'RCP-', 5)
  const cashiers = db.users.filter((u) => ['Accountant', 'Principal', 'System Administrator'].includes(u.designation))
  const [by, setBy] = useState(currentUser()?.name)
  useEffect(() => { if (L && L.assigned) { const n = L.installments.find((i) => i.pending > 0); setP((x) => ({ ...x, amount: n ? n.pending : '' })) } }, [sel])
  const pay = () => {
    try {
      const rec = collectPayment({ studentId: student.id, year, ...p, receivedBy: by })
      toast.success(rec ? `Receipt ${rec.receiptNo} generated for ${inr(rec.amount)}` : 'Discount recorded')
      if (rec) setPrintR(rec)
      setP({ ...empty }); const nl = ledgerFor(student.id, year); const n = nl.installments.find((i) => i.pending > 0); setP((x) => ({ ...x, amount: n ? n.pending : '' }))
    } catch (e) { toast.error(e.message) }
  }
  return (
    <div className="space-y-2.5">
      <div className="card p-3">
        <div className="relative max-w-xl"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="input !h-9 pl-9" placeholder="Search student by admission number, name or parent mobile…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          {results.length > 0 && !sel && (<div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-pop">{results.map((s) => <button key={s.id} onClick={() => { setSel(s.id); setQ(''); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-brand-50"><Avatar name={s.name} size={26} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{s.name}</span><span className="text-[11px] text-slate-400">{s.admissionNo} · {cm[s.classId] ? clsLabel(cm[s.classId]) : ''} · {s.parentMobile}</span></span></button>)}</div>)}
          {results.length > 0 && sel && q && (<div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-pop">{results.map((s) => <button key={s.id} onClick={() => { setSel(s.id); setQ('') }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-brand-50"><Avatar name={s.name} size={26} /><span className="text-sm">{s.name} · {s.admissionNo}</span></button>)}</div>)}
        </div>
      </div>
      {!student ? <div className="card p-10 text-center text-sm text-slate-400"><Banknote className="mx-auto mb-2 text-slate-300" size={28} />Search for a student to view dues and record a payment.</div> : !L.assigned ? <div className="card p-6 text-center text-sm text-amber-700">No fees are assigned to {student.name} for {year}. Go to “Student Fee Assignment” first.</div> : (
        <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-[1fr_380px]">
          <div className="space-y-2.5">
            <div className="card flex flex-wrap items-center gap-3 p-3"><Avatar name={student.name} src={student.photo} size={46} /><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-navy-800">{student.name}</p><p className="text-xs text-slate-500">{student.admissionNo} · {cm[student.classId] ? clsLabel(cm[student.classId]) : ''} · Roll {student.rollNumber} · Father: {student.fatherName} · {student.parentMobile}</p></div><button className="btn-ghost" onClick={() => setStmt(true)}><FileText size={14} />Statement</button><button className="btn-ghost text-slate-400" onClick={() => setSel(null)}>Change</button></div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-5">{[['Total Fee', L.total, 'text-navy-800', 'bg-slate-50'], ['Discounts', L.discount, 'text-sky-700', 'bg-sky-50'], ['Total Paid', L.paid, 'text-emerald-700', 'bg-emerald-50'], ['Pending Balance', Math.max(0, L.outstanding), L.outstanding > 0 ? 'text-rose-700' : 'text-emerald-700', L.outstanding > 0 ? 'bg-rose-50' : 'bg-emerald-50'], ['Overdue', L.overdue, 'text-amber-700', 'bg-amber-50']].map(([k, v, c, bg]) => <div key={k} className={`rounded-xl p-2.5 ${bg}`}><p className="text-[10.5px] text-slate-500">{k}</p><p className={`text-lg font-bold ${c}`}>{inr(v)}</p></div>)}</div>
            {L.advance > 0 && <p className="rounded-lg bg-sky-50 p-2 text-xs text-sky-700">Advance credit of {inr(L.advance)} is held on this account.</p>}
            <div className="card overflow-hidden"><h3 className="border-b border-slate-100 px-3 py-2 text-[13px] font-semibold text-navy-800">Fee structure &amp; installments</h3>
              <div className="grid grid-cols-1 gap-0 md:grid-cols-[220px_1fr]"><div className="border-b border-slate-100 p-3 md:border-b-0 md:border-r"><p className="mb-1 text-[10.5px] font-semibold uppercase text-slate-400">Fee heads ({L.sf.plan})</p>{L.sf.items.map((i) => <p key={i.head} className="flex justify-between py-0.5 text-xs"><span>{i.head}</span><span className="tabular-nums">{inr(i.amount)}</span></p>)}</div>
                <table className="w-full text-xs"><thead><tr><th className="th">Installment</th><th className="th">Due</th><th className="th text-right">Amount</th><th className="th text-right">Paid</th><th className="th text-right">Pending</th><th className="th">Status</th><th className="th" /></tr></thead><tbody>{L.installments.map((i) => <tr key={i.index}><td className="td">{i.name}</td><td className="td">{fdate(i.dueDate)}</td><td className="td text-right">{inr(i.amount)}</td><td className="td text-right">{inr(i.paid)}</td><td className="td text-right font-medium">{inr(i.pending)}</td><td className="td"><StatusBadge value={i.status} /></td><td className="td">{i.pending > 0 && can('add') && <button className="btn-ghost btn-sm" onClick={() => setP({ ...p, amount: i.pending })}>Pay</button>}</td></tr>)}</tbody></table></div></div>
            <div className="card overflow-hidden"><h3 className="border-b border-slate-100 px-3 py-2 text-[13px] font-semibold text-navy-800">Previous payments</h3>
              {L.receipts.length ? <table className="w-full text-xs"><thead><tr><th className="th">Receipt No</th><th className="th">Date</th><th className="th">Mode</th><th className="th">Reference</th><th className="th text-right">Amount</th><th className="th" /></tr></thead><tbody>{[...L.receipts].reverse().map((r) => <tr key={r.id}><td className="td font-mono">{r.receiptNo}</td><td className="td">{fdate(r.date)}</td><td className="td">{r.mode}</td><td className="td font-mono">{r.reference || '—'}</td><td className="td text-right">{inr(r.amount)}</td><td className="td"><button className="text-slate-400 hover:text-brand-700" onClick={() => setPrintR(r)}><Printer size={14} /></button></td></tr>)}</tbody></table> : <p className="p-4 text-xs text-slate-400">No payments recorded yet.</p>}</div>
          </div>
          <div className="card h-fit p-3 xl:sticky xl:top-0">
            <h3 className="mb-2 text-[13px] font-semibold text-navy-800">Record payment</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Receipt Number"><input className="input font-mono" value={nextRcp} readOnly /></Field>
              <Field label="Payment Date" required><input type="date" className="input" value={p.date} onChange={(e) => setP({ ...p, date: e.target.value })} /></Field>
              <Field label="Amount (₹)" required className="col-span-2"><input type="number" min={0} className="input !h-9 text-base font-semibold" value={p.amount} onChange={(e) => setP({ ...p, amount: e.target.value })} /></Field>
              <Field label="Payment Mode" required><Combobox clearable={false} value={p.mode} onChange={(v) => setP({ ...p, mode: v })} options={db.settings.paymentModes} /></Field>
              <Field label="Discount (₹)"><input type="number" min={0} className="input" value={p.discount} onChange={(e) => setP({ ...p, discount: e.target.value })} /></Field>
              {p.mode !== 'Cash' && <Field label="Transaction Reference" className="col-span-2"><input className="input font-mono" value={p.reference} onChange={(e) => setP({ ...p, reference: e.target.value })} placeholder="UPI / cheque / txn id (must be unique)" /></Field>}
              <Field label="Received By" className="col-span-2"><Combobox clearable={false} value={by} onChange={setBy} options={[...new Set([currentUser()?.name, ...cashiers.map((c) => c.name)])]} /></Field>
              <Field label="Remarks" className="col-span-2"><textarea rows={2} className="input" value={p.remarks} onChange={(e) => setP({ ...p, remarks: e.target.value })} /></Field>
              <label className="col-span-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={p.advance} onChange={(e) => setP({ ...p, advance: e.target.checked })} />Record as advance (allow paying more than balance)</label>
            </div>
            <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs"><p className="flex justify-between"><span>Balance before</span><b>{inr(L.outstanding)}</b></p><p className="flex justify-between"><span>This payment + discount</span><b>{inr((Number(p.amount) || 0) + (Number(p.discount) || 0))}</b></p><p className="flex justify-between border-t border-slate-200 pt-1 text-[13px]"><span>Balance after</span><b className={L.outstanding - (Number(p.amount) || 0) - (Number(p.discount) || 0) < 0 ? 'text-sky-700' : 'text-navy-800'}>{inr(L.outstanding - (Number(p.amount) || 0) - (Number(p.discount) || 0))}</b></p></div>
            <button className="btn-primary mt-3 w-full !h-9" disabled={!can('add')} onClick={pay}><Banknote size={15} />Collect &amp; Generate Receipt</button>
          </div>
        </div>
      )}
      <PrintSheet open={!!printR} onClose={() => setPrintR(null)} title="Payment Receipt" filename={printR?.receiptNo}>{printR && student && <ReceiptDoc receipt={printR} student={student} cls={cm[student.classId]} ledger={ledgerFor(student.id, year)} />}</PrintSheet>
      <PrintSheet open={stmt} onClose={() => setStmt(false)} title="Outstanding Statement" filename={`statement-${student?.admissionNo}`}>{stmt && student && <StatementDoc student={student} cls={cm[student.classId]} ledger={L} withReceipts />}</PrintSheet>
    </div>
  )
}
