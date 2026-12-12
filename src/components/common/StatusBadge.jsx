const MAP = {
  green: ['Active', 'Paid', 'Present', 'Approved', 'Completed', 'Published', 'Verified', 'Enrolled', 'Promoted', 'Submitted', 'Checked', 'Done', 'Open', 'Yes', 'Good', 'Pass', 'Passed Out', 'Closed Won'],
  amber: ['Pending', 'Partial', 'Late', 'Half Day', 'Draft', 'Scheduled', 'Upcoming', 'Under Maintenance', 'On Leave', 'Normal', 'Detained', 'Expiring', 'Suspended'],
  red: ['Overdue', 'Absent', 'Rejected', 'Withdrawn', 'Inactive', 'Failed', 'Fail', 'Expired', 'High', 'Terminated', 'Resigned', 'Cancelled', 'Transferred', 'Closed'],
  blue: ['Leave', 'Info', 'Transferred In', 'Current'],
}
const CLS = { green: 'bg-emerald-50 text-emerald-700 ring-emerald-200', amber: 'bg-amber-50 text-amber-700 ring-amber-200', red: 'bg-rose-50 text-rose-700 ring-rose-200', blue: 'bg-sky-50 text-sky-700 ring-sky-200', gray: 'bg-slate-100 text-slate-600 ring-slate-200' }
export default function StatusBadge({ value, tone }) {
  if (value === undefined || value === null || value === '') return <span className="text-slate-300">—</span>
  const v = String(value)
  const t = tone || Object.keys(MAP).find((k) => MAP[k].includes(v)) || 'gray'
  return <span className={`inline-flex items-center rounded-full px-2 py-[1px] text-[11px] font-medium ring-1 ring-inset ${CLS[t]}`}>{v}</span>
}
