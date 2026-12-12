import { useMemo, useState } from 'react'
import { FilePlus2, Printer } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import PrintSheet from '../../components/common/PrintSheet'
import { InvoiceDoc } from '../../components/common/PrintDocs'
import { useDb } from '../../services/dataService'
import { ensureInvoices, ledgerFor } from '../../services/feeService'
import { load } from '../../services/storageService'
import { clsLabel } from '../../utils/fieldHelpers'

export default function Invoices() {
  const db = useDb(['students', 'classes', 'studentFees', 'feeReceipts', 'discounts', 'feeInvoices', 'settings'])
  const [pr, setPr] = useState(null)
  const sm = Object.fromEntries(db.students.map((s) => [s.id, s])); const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const transform = useMemo(() => (rows) => rows.map((i) => { const s = sm[i.studentId]; const sf = db.studentFees.find((f) => f.id === i.assignmentId); const L = sf ? ledgerFor(i.studentId, sf.year) : null; const inst = L?.installments.find((x) => x.index === i.installmentIndex); return { ...i, student: s?.name, admissionNo: s?.admissionNo, classLabel: cm[s?.classId] ? clsLabel(cm[s.classId]) : '', paid: inst?.paid || 0, pending: inst?.pending ?? i.amount, status: inst?.status || 'Pending' } }), [db])
  return (<>
    <CrudPage module="fees" title="Fee Invoices" singular="Invoice" collection="feeInvoices" idLabel="invoiceNo" exportName="fee-invoices" dateField="issueDate" hideAdd hideEdit transform={transform} defaultSort={{ id: 'issueDate', desc: true }}
      columns={[{ key: 'invoiceNo', label: 'Invoice No', type: 'mono' }, { key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'student', label: 'Student' }, { key: 'classLabel', label: 'Class' }, { key: 'installmentName', label: 'Installment' }, { key: 'issueDate', label: 'Issued', type: 'date' }, { key: 'dueDate', label: 'Due Date', type: 'date' }, { key: 'amount', label: 'Amount', type: 'currency' }, { key: 'paid', label: 'Paid', type: 'currency' }, { key: 'pending', label: 'Pending', type: 'currency' }, { key: 'status', label: 'Status', type: 'badge' }]}
      filters={[{ key: 'status', label: 'Status' }, { key: 'classLabel', label: 'Class' }, { key: 'installmentName', label: 'Installment' }]}
      fields={[{ name: 'invoiceNo', label: 'Invoice No', section: 'Invoice' }, { name: 'student', label: 'Student', section: 'Invoice' }, { name: 'classLabel', label: 'Class', section: 'Invoice' }, { name: 'installmentName', label: 'Installment', section: 'Invoice' }, { name: 'issueDate', label: 'Issue Date', type: 'date', section: 'Invoice' }, { name: 'dueDate', label: 'Due Date', type: 'date', section: 'Invoice' }, { name: 'amount', label: 'Amount', currency: true, section: 'Amounts' }, { name: 'paid', label: 'Paid', currency: true, section: 'Amounts' }, { name: 'pending', label: 'Pending', currency: true, section: 'Amounts' }, { name: 'status', label: 'Status', badge: true, section: 'Amounts' }]}
      beforeDelete={(r) => { const sf = load('studentFees').find((f) => f.id === r.assignmentId); const L = sf && ledgerFor(r.studentId, sf.year); if (L?.installments.find((x) => x.index === r.installmentIndex)?.paid > 0) throw new Error('Invoice has payments applied and cannot be deleted') }}
      renderView={(i, { close }) => <button className="btn-primary w-full" onClick={() => { close(); setPr(i) }}><Printer size={14} />Print / PDF invoice</button>}
      toolbar={<button className="btn-ghost" onClick={() => { let n = 0; db.studentFees.forEach((f) => { const b = load('feeInvoices').filter((i) => i.assignmentId === f.id).length; ensureInvoices(f); n += load('feeInvoices').filter((i) => i.assignmentId === f.id).length - b }); toast[n ? 'success' : 'info'](n ? `Generated ${n} missing invoices` : 'All invoices already generated') }}><FilePlus2 size={14} />Generate missing</button>}
      rowActions={[{ icon: Printer, label: 'Print invoice', onClick: (r) => setPr(r) }]} />
    {pr && (() => { const s = sm[pr.studentId]; const sf = db.studentFees.find((f) => f.id === pr.assignmentId); const L = ledgerFor(pr.studentId, sf.year); return <PrintSheet open onClose={() => setPr(null)} title={'Invoice ' + pr.invoiceNo} filename={pr.invoiceNo}><InvoiceDoc invoice={pr} student={s} cls={cm[s.classId]} sf={sf} ledger={L} /></PrintSheet> })()}
  </>)
}
