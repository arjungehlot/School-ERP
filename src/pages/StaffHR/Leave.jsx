import { Check, X } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import { useDb, update, currentUser, today } from '../../services/dataService'
import { leaveDays } from '../../services/hrService'
import { employeeField } from '../../utils/fieldHelpers'
export default function Leave() {
  const db = useDb(['employees']); const em = Object.fromEntries(db.employees.map((e) => [e.id, e]))
  const act = (r, status) => { update('leaveRecords', r.id, { status, approvedBy: currentUser()?.name }, { label: `Leave ${status}` }); toast.success('Leave ' + status.toLowerCase()) }
  return <CrudPage module="hr" title="Leave Requests" singular="Leave" collection="leaveRecords" exportName="leave" dateField="fromDate" expandKey="reason" defaultSort={{ id: 'fromDate', desc: true }}
    transform={(rows) => rows.map((r) => ({ ...r, employee: em[r.employeeId]?.name, designation: em[r.employeeId]?.designation }))}
    columns={[{ key: 'employee', label: 'Employee' }, { key: 'designation', label: 'Designation' }, { key: 'leaveType', label: 'Leave Type' }, { key: 'fromDate', label: 'From', type: 'date' }, { key: 'toDate', label: 'To', type: 'date' }, { key: 'days', label: 'Days', type: 'number' }, { key: 'reason', label: 'Reason', type: 'truncate', width: 170 }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'approvedBy', label: 'Approved By' }]}
    filters={[{ key: 'leaveType', label: 'Leave Type' }, { key: 'status', label: 'Status' }, { key: 'employee', label: 'Employee' }]}
    fields={[employeeField('employeeId', 'Employee', { section: 'Leave Request' }), { name: 'leaveType', label: 'Leave Type', type: 'select', options: ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity Leave', 'Unpaid Leave'], required: true, section: 'Leave Request' }, { name: 'fromDate', label: 'From Date', type: 'date', required: true, default: () => today(), section: 'Leave Request' }, { name: 'toDate', label: 'To Date', type: 'date', required: true, default: () => today(), section: 'Leave Request', validate: (v, d) => (v < d.fromDate ? 'To date is before from date' : '') }, { name: 'reason', label: 'Reason', type: 'textarea', required: true, section: 'Leave Request' }, { name: 'status', label: 'Approval Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'], default: 'Pending', required: true, section: 'Approval' }, { name: 'approvedBy', label: 'Approved By', section: 'Approval' }]}
    beforeSave={(r) => { r.days = leaveDays(r.fromDate, r.toDate); const clash = db.employees && null; return r }}
    rowActions={[{ icon: Check, label: 'Approve', tone: 'success', show: (r) => r.status === 'Pending', onClick: (r) => act(r, 'Approved') }, { icon: X, label: 'Reject', tone: 'danger', show: (r) => r.status === 'Pending', onClick: (r) => act(r, 'Rejected') }]} />
}
