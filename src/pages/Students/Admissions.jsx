import { useState } from 'react'
import { CheckCircle2, UserCheck, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import RightDrawer from '../../components/common/RightDrawer'
import { Combobox, Field } from '../../components/common/FormField'
import { useDb, update, today } from '../../services/dataService'
import { enrollFromAdmission, nextApplicationNo, classStrength } from '../../services/studentService'
import { CLASS_NAMES, GENDER, clsLabel } from '../../utils/fieldHelpers'
export default function Admissions() {
  const db = useDb(['classes'])
  const [enroll, setEnroll] = useState(null); const [classId, setClassId] = useState('')
  const opts = (enroll ? db.classes.filter((c) => c.className === enroll.classApplied) : []).map((c) => ({ value: c.id, label: `${clsLabel(c)} (${classStrength(c.id)}/${c.maxStudents})` }))
  const set = (r, status) => { update('admissions', r.id, { status }, { label: `${r.studentName} ${status}` }); toast.success(`Application ${status.toLowerCase()}`) }
  const doEnroll = () => { try { const s = enrollFromAdmission(enroll, classId); toast.success(`Enrolled ${s.name} with admission no. ${s.admissionNo}`); setEnroll(null); setClassId('') } catch (e) { toast.error(e.message) } }
  return (<>
    <CrudPage module="students" title="Admissions" singular="Application" collection="admissions" idLabel="applicationNo" exportName="admissions" dateField="applicationDate" expandKey="remarks" defaultSort={{ id: 'applicationDate', desc: true }}
      columns={[{ key: 'applicationNo', label: 'Application No', type: 'mono' }, { key: 'studentName', label: 'Applicant' }, { key: 'classApplied', label: 'Class Applied' }, { key: 'gender', label: 'Gender' }, { key: 'dob', label: 'DOB', type: 'date' }, { key: 'parentName', label: 'Parent Name' }, { key: 'mobile', label: 'Mobile', type: 'mono' }, { key: 'applicationDate', label: 'Applied On', type: 'date' }, { key: 'remarks', label: 'Remarks', type: 'truncate', width: 150 }, { key: 'status', label: 'Status', type: 'badge' }]}
      filters={[{ key: 'status', label: 'Status' }, { key: 'classApplied', label: 'Class Applied' }]}
      fields={[{ name: 'applicationNo', label: 'Application No', required: true, default: () => nextApplicationNo(), readOnlyOnEdit: true, section: 'Applicant' }, { name: 'studentName', label: 'Applicant Name', required: true, section: 'Applicant' }, { name: 'dob', label: 'Date of Birth', type: 'date', required: true, section: 'Applicant' }, { name: 'gender', label: 'Gender', type: 'select', options: GENDER, required: true, section: 'Applicant' }, { name: 'classApplied', label: 'Class Applied For', type: 'select', options: CLASS_NAMES, required: true, section: 'Applicant' }, { name: 'applicationDate', label: 'Application Date', type: 'date', default: () => today(), required: true, section: 'Applicant' }, { name: 'parentName', label: 'Parent Name', required: true, section: 'Parent' }, { name: 'mobile', label: 'Mobile', type: 'tel', required: true, section: 'Parent' }, { name: 'email', label: 'Email', type: 'email', section: 'Parent' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected', 'Enrolled'], default: 'Pending', required: true, section: 'Parent' }, { name: 'remarks', label: 'Remarks', type: 'textarea', section: 'Parent' }]}
      beforeSave={(r, m) => { if (m === 'add' && db) { /* unique */ } return r }}
      rowActions={[{ icon: CheckCircle2, label: 'Approve', tone: 'success', show: (r) => r.status === 'Pending', onClick: (r) => set(r, 'Approved') }, { icon: XCircle, label: 'Reject', tone: 'danger', show: (r) => r.status === 'Pending', onClick: (r) => set(r, 'Rejected') }, { icon: UserCheck, label: 'Enroll as student', tone: 'success', show: (r) => r.status === 'Approved', onClick: (r) => setEnroll(r) }]} />
    <RightDrawer open={!!enroll} onClose={() => setEnroll(null)} title="Enroll Student" subtitle={enroll?.studentName} recordId={enroll?.applicationNo} width={440}
      footer={<><button className="btn-ghost" onClick={() => setEnroll(null)}>Cancel</button><button className="btn-primary" disabled={!classId} onClick={doEnroll}>Create Student Record</button></>}>
      <p className="mb-3 text-sm text-slate-500">An admission number will be generated automatically and the current year's fees will be assigned.</p>
      <Field label={`Section for ${enroll?.classApplied}`} required><Combobox value={classId} onChange={setClassId} options={opts} /></Field>
    </RightDrawer>
  </>)
}
