import { useDb } from '../../services/dataService'
import { fdate, inr } from '../../utils/format'

function toWords(n) {
  n = Math.round(n); if (n === 0) return 'Zero'
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : ''))
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' + two(x % 100) : '') : two(x))
  let out = ''
  const cr = Math.floor(n / 1e7); n %= 1e7; const lk = Math.floor(n / 1e5); n %= 1e5; const th = Math.floor(n / 1e3); n %= 1e3
  if (cr) out += three(cr) + ' Crore '; if (lk) out += three(lk) + ' Lakh '; if (th) out += three(th) + ' Thousand '; if (n) out += three(n)
  return out.trim()
}

export function DocShell({ title, number, date, children, copy }) {
  const { school } = useDb(['school'])
  const s = Array.isArray(school) ? {} : school
  return (
    <div className="p-8 text-[12px] leading-snug text-slate-800" style={{ fontFamily: 'Inter Variable, Arial, sans-serif', minHeight: 520 }}>
      <div className="flex items-start justify-between border-b-2 border-brand-600 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">{(s.name || 'S')[0]}</div>
          <div><h1 className="text-[17px] font-bold text-navy-800">{s.name}</h1><p className="text-[10.5px] text-slate-500">{s.address}</p><p className="text-[10.5px] text-slate-500">Ph: {s.phone} · {s.email}{s.gstin ? ` · GSTIN: ${s.gstin}` : ''}</p></div>
        </div>
        <div className="text-right"><p className="text-[15px] font-bold uppercase tracking-wide text-brand-700">{title}</p><p className="text-[11px]">No: <b>{number}</b></p><p className="text-[11px]">Date: <b>{fdate(date)}</b></p>{copy && <p className="text-[10px] text-slate-400">{copy}</p>}</div>
      </div>
      {children}
      <div className="mt-14 flex items-end justify-between text-[11px]"><div className="text-slate-400">This is a computer generated document.</div><div className="text-center"><div className="mb-1 w-44 border-t border-slate-400" />Authorized Signature</div></div>
    </div>
  )
}
const Info = ({ rows }) => (<div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 rounded-lg bg-slate-50 p-3">{rows.map(([k, v]) => <p key={k}><span className="text-slate-500">{k}: </span><b>{v}</b></p>)}</div>)
const T = ({ head, rows, foot }) => (
  <table className="mt-3 w-full border-collapse text-[11.5px]"><thead><tr>{head.map((h, i) => <th key={h} className={`border border-slate-300 bg-slate-100 px-2 py-1.5 ${i > 0 && h !== 'Particulars' && h !== 'Mode' && h !== 'Installment' ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border border-slate-300 px-2 py-1 ${j > 0 && typeof c === 'string' && c.startsWith('₹') ? 'text-right' : ''}`}>{c}</td>)}</tr>)}</tbody>
    {foot && <tfoot>{foot.map((r, i) => <tr key={i} className="font-semibold">{r.map((c, j) => <td key={j} colSpan={j === 0 ? head.length - 1 : 1} className="border border-slate-300 bg-slate-50 px-2 py-1 text-right">{c}</td>)}</tr>)}</tfoot>}
  </table>)

export function InvoiceDoc({ invoice, student, cls, sf, ledger }) {
  const inst = ledger.installments.find((i) => i.index === invoice.installmentIndex)
  const share = sf.total ? invoice.amount / sf.total : 0
  const rows = sf.items.map((it) => [it.head, inr(Math.round(it.amount * share))])
  const diff = invoice.amount - rows.reduce((a, r) => a + Number(r[1].replace(/[^\d]/g, '')), 0)
  if (rows.length && diff) rows[0][1] = inr(Number(rows[0][1].replace(/[^\d]/g, '')) + diff)
  return (
    <DocShell title="Fee Invoice" number={invoice.invoiceNo} date={invoice.issueDate}>
      <Info rows={[['Student', student.name], ['Admission No', student.admissionNo], ['Class', cls ? `${cls.className} - ${cls.section}` : ''], ['Parent', student.fatherName], ['Installment', invoice.installmentName], ['Due Date', fdate(invoice.dueDate)], ['Academic Year', sf.year], ['Parent Mobile', student.parentMobile]]} />
      <T head={['Particulars', 'Amount']} rows={rows} foot={[['Invoice Total', inr(invoice.amount)], ['Paid', inr(inst?.paid || 0)], ['Balance Due', inr(inst?.pending || 0)]]} />
      <p className="mt-2 text-[11px] text-slate-500">Amount in words: <b>{toWords(invoice.amount)} Rupees Only</b></p>
      <p className="mt-1 text-[11px] text-slate-500">Status: <b>{inst?.status}</b></p>
    </DocShell>
  )
}
export function ReceiptDoc({ receipt, student, cls, ledger }) {
  return (
    <DocShell title="Payment Receipt" number={receipt.receiptNo} date={receipt.date} copy="Parent's copy">
      <Info rows={[['Received from', student.fatherName || student.name], ['Student', student.name], ['Admission No', student.admissionNo], ['Class', cls ? `${cls.className} - ${cls.section}` : ''], ['Payment Mode', receipt.mode], ['Transaction Ref', receipt.reference || '—'], ['Received By', receipt.receivedBy], ['Remarks', receipt.remarks || '—']]} />
      <T head={['Particulars', 'Amount']} rows={[['School fees payment' + (receipt.invoiceId ? '' : '')]].map(() => ['School fees payment', inr(receipt.amount)])} foot={[['Amount Received', inr(receipt.amount)], ['Total Paid (to date)', inr(ledger.paid)], ['Approved Discounts', inr(ledger.discount)], ['Balance Outstanding', inr(Math.max(0, ledger.outstanding))]]} />
      <p className="mt-2 text-[11px] text-slate-500">Amount in words: <b>{toWords(receipt.amount)} Rupees Only</b></p>
    </DocShell>
  )
}
export function StatementDoc({ student, cls, ledger, title = 'Outstanding Statement', withReceipts }) {
  return (
    <DocShell title={title} number={student.admissionNo} date={new Date().toISOString().slice(0, 10)}>
      <Info rows={[['Student', student.name], ['Admission No', student.admissionNo], ['Class', cls ? `${cls.className} - ${cls.section}` : ''], ['Parent Mobile', student.parentMobile]]} />
      <T head={['Installment', 'Due Date', 'Amount', 'Paid', 'Pending', 'Status']} rows={ledger.installments.map((i) => [i.name, fdate(i.dueDate), inr(i.amount), inr(i.paid), inr(i.pending), i.status])} foot={[['Total', inr(ledger.total), inr(ledger.paid + ledger.discount), inr(Math.max(0, ledger.outstanding)), '']]} />
      {withReceipts && (<><p className="mt-4 font-semibold">Payment History</p><T head={['Receipt No', 'Date', 'Mode', 'Reference', 'Amount']} rows={ledger.receipts.map((r) => [r.receiptNo, fdate(r.date), r.mode, r.reference || '—', inr(r.amount)])} foot={[['Total Paid', inr(ledger.paid)]]} /></>)}
      <div className="mt-3 flex justify-end gap-6 text-[11.5px]"><span>Total fee: <b>{inr(ledger.total)}</b></span><span>Discount: <b>{inr(ledger.discount)}</b></span><span>Paid: <b>{inr(ledger.paid)}</b></span><span className="text-rose-700">Outstanding: <b>{inr(Math.max(0, ledger.outstanding))}</b></span></div>
    </DocShell>
  )
}
