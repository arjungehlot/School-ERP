import { useMemo, useState } from 'react'
import { FileText, MessageSquare, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import DataTable from '../../components/common/DataTable'
import PrintSheet from '../../components/common/PrintSheet'
import { StatementDoc } from '../../components/common/PrintDocs'
import { useDb, add, uid, today } from '../../services/dataService'
import { allLedgers, ledgerFor } from '../../services/feeService'
import { clsLabel } from '../../utils/fieldHelpers'
import { inr } from '../../utils/format'

export default function Pending() {
  const db = useDb(['students', 'classes', 'studentFees', 'feeReceipts', 'discounts', 'settings'])
  const nav = useNavigate(); const [pr, setPr] = useState(null)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const data = useMemo(() => allLedgers(db.settings.currentYear).filter((x) => x.ledger.outstanding > 0 && x.student.status === 'Active').map(({ student: s, ledger: L }) => ({ id: s.id, admissionNo: s.admissionNo, name: s.name, classLabel: cm[s.classId] ? clsLabel(cm[s.classId]) : '', className: cm[s.classId]?.className, mobile: s.parentMobile, father: s.fatherName, total: L.total, discount: L.discount, paid: L.paid, outstanding: L.outstanding, overdue: L.overdue, nextDue: L.installments.find((i) => i.pending > 0)?.dueDate, status: L.overdue > 0 ? 'Overdue' : 'Pending', student: s })), [db])
  const draft = (rows) => {
    if (!rows.length) return
    add('messages', { id: uid('MSG'), channel: 'WhatsApp', audience: `Fee pending - ${rows.length} parents`, recipients: rows.length, subject: 'Fee Reminder', body: `Dear Parent, fee dues are pending for your ward. Kindly pay at the earliest. - ${'School Administration'}`, createdOn: today(), status: 'Draft', targets: rows.map((r) => ({ name: r.name, mobile: r.mobile, amount: r.outstanding })) }, { label: 'Fee reminder draft' })
    toast.success(`Reminder draft created for ${rows.length} parents. Open Communication → SMS / WhatsApp Drafts.`)
  }
  return (<>
    <DataTable data={data} exportName="pending-dues" defaultSort={{ id: 'outstanding', desc: true }} defaultPageSize={25}
      columns={[{ key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student' }, { key: 'classLabel', label: 'Class' }, { key: 'father', label: 'Parent' }, { key: 'mobile', label: 'Parent Mobile', type: 'mono' }, { key: 'total', label: 'Total Fee', type: 'currency' }, { key: 'discount', label: 'Discount', type: 'currency' }, { key: 'paid', label: 'Paid', type: 'currency' }, { key: 'outstanding', label: 'Outstanding', type: 'currency' }, { key: 'overdue', label: 'Overdue', type: 'currency' }, { key: 'nextDue', label: 'Next Due', type: 'date' }, { key: 'status', label: 'Status', type: 'badge' }]}
      filters={[{ key: 'className', label: 'Class' }, { key: 'status', label: 'Status' }]}
      bulkActions={[{ label: 'Create reminder draft', icon: MessageSquare, onClick: draft }]}
      toolbar={<span className="rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700">Total pending {inr(data.reduce((a, b) => a + b.outstanding, 0))}</span>}
      rowActions={[{ icon: Wallet, label: 'Collect fee', tone: 'success', onClick: () => nav('/fees?tab=collection') }, { icon: FileText, label: 'Outstanding statement', onClick: (r) => setPr(r) }]} />
    {pr && <PrintSheet open onClose={() => setPr(null)} title="Outstanding Statement" filename={`statement-${pr.admissionNo}`}><StatementDoc student={pr.student} cls={cm[pr.student.classId]} ledger={ledgerFor(pr.id, db.settings.currentYear)} /></PrintSheet>}
  </>)
}
