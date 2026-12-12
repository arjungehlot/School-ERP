import { useMemo } from 'react'
import CrudPage from '../../components/common/CrudPage'
import Avatar from '../../components/common/Avatar'
import StatusBadge from '../../components/common/StatusBadge'
import { useDb, update, today } from '../../services/dataService'
import { load, save } from '../../services/storageService'
import { nextEmployeeId } from '../../services/hrService'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate, inr } from '../../utils/format'

export default function Employees({ kind }) {
  const db = useDb(['departments', 'designations', 'classes', 'timetable', 'payroll'])
  const dm = Object.fromEntries(db.departments.map((d) => [d.id, d.name])); const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const periods = useMemo(() => { const m = {}; db.timetable.forEach((t) => (m[t.teacherId] = (m[t.teacherId] || 0) + 1)); return m }, [db.timetable])
  const teacherOnly = kind === 'teachers'
  const transform = (rows) => rows.map((e) => ({ ...e, department: dm[e.departmentId] || '—', classTeacher: e.classTeacherOf && cm[e.classTeacherOf] ? clsLabel(cm[e.classTeacherOf]) : '—', periods: periods[e.id] || 0 }))
  const columns = [
    { key: 'id', label: 'Employee ID', type: 'mono' }, { key: 'name', label: 'Name', render: (r) => <span className="flex items-center gap-2"><Avatar name={r.name} src={r.photo} size={22} /><span className="font-medium text-slate-800">{r.name}</span></span>, searchValue: (r) => r.name },
    ...(kind === 'all' ? [{ key: 'type', label: 'Type' }] : []), { key: 'department', label: 'Department' }, { key: 'designation', label: 'Designation' },
    ...(teacherOnly ? [{ key: 'specialization', label: 'Specialization' }, { key: 'classTeacher', label: 'Class Teacher Of' }, { key: 'periods', label: 'Periods/Week', type: 'number' }] : []),
    { key: 'mobile', label: 'Mobile', type: 'mono' }, { key: 'email', label: 'Email' }, { key: 'joiningDate', label: 'Joined', type: 'date' }, { key: 'experience', label: 'Exp (yrs)', type: 'number' }, { key: 'salary', label: 'Salary', type: 'currency' }, { key: 'status', label: 'Status', type: 'badge' },
  ]
  const fields = [
    { name: 'photo', label: 'Photo', type: 'photo', section: 'Basic Details' }, { name: 'id', label: 'Employee ID', required: true, readOnlyOnEdit: true, default: () => nextEmployeeId(), section: 'Basic Details' },
    { name: 'name', label: 'Employee Name', required: true, section: 'Basic Details' }, { name: 'type', label: 'Employee Type', type: 'select', options: ['Teaching', 'Non-Teaching'], required: true, default: teacherOnly ? 'Teaching' : kind === 'staff' ? 'Non-Teaching' : 'Teaching', section: 'Basic Details' },
    { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'], section: 'Basic Details' }, { name: 'dob', label: 'Date of Birth', type: 'date', section: 'Basic Details' },
    { name: 'departmentId', label: 'Department', type: 'select', ref: 'departments', optLabel: (d) => d.name, required: true, section: 'Job Details' },
    { name: 'designation', label: 'Designation', type: 'select', ref: 'designations', optValue: 'name', optLabel: (d) => d.name, required: true, section: 'Job Details' },
    { name: 'joiningDate', label: 'Joining Date', type: 'date', required: true, default: () => today(), section: 'Job Details' }, { name: 'status', label: 'Employment Status', type: 'select', options: ['Active', 'On Leave', 'Resigned', 'Terminated'], default: 'Active', required: true, section: 'Job Details' },
    { name: 'qualification', label: 'Qualification', section: 'Job Details' }, { name: 'experience', label: 'Experience (years)', type: 'number', min: 0, section: 'Job Details' }, { name: 'salary', label: 'Basic Salary (₹/month)', type: 'number', min: 0, required: true, section: 'Job Details' },
    { name: 'mobile', label: 'Mobile', type: 'tel', required: true, section: 'Contact' }, { name: 'email', label: 'Email', type: 'email', section: 'Contact' }, { name: 'address', label: 'Address', type: 'textarea', rows: 2, section: 'Contact' },
    { name: 'specialization', label: 'Specialization', section: 'Teacher Details', hidden: (v) => v.type !== 'Teaching' }, { name: 'assignedSubjects', label: 'Assigned Subjects', section: 'Teacher Details', hidden: (v) => v.type !== 'Teaching' },
    { name: 'classTeacherOf', label: 'Class Teacher Responsibility', type: 'select', ref: 'classes', optLabel: clsLabel, section: 'Teacher Details', hidden: (v) => v.type !== 'Teaching' },
    { name: 'periodsPerWeek', label: 'Period Allocation / week', type: 'number', min: 0, max: 48, section: 'Teacher Details', hidden: (v) => v.type !== 'Teaching' },
  ]
  return <CrudPage module="hr" title={teacherOnly ? 'Teachers' : kind === 'staff' ? 'Non-Teaching Staff' : 'Employees'} singular="Employee" collection="employees" columns={columns} fields={fields} transform={transform} exportName={kind + '-employees'}
    baseFilter={(e) => (teacherOnly ? e.type === 'Teaching' : kind === 'staff' ? e.type !== 'Teaching' : true)}
    filters={[...(kind === 'all' ? [{ key: 'type', label: 'Type' }] : []), { key: 'department', label: 'Department' }, { key: 'designation', label: 'Designation' }, { key: 'status', label: 'Status' }]}
    beforeSave={(r, m) => { if (m === 'add' && load('employees').some((e) => e.id === r.id)) throw new Error('Employee ID already exists'); return r }}
    afterSave={(rec) => { if (rec.type === 'Teaching' && rec.classTeacherOf) { save('classes', load('classes').map((c) => (c.id === rec.classTeacherOf ? { ...c, classTeacherId: rec.id } : c.classTeacherId === rec.id && c.id !== rec.classTeacherOf ? { ...c, classTeacherId: '' } : c))) } }}
    beforeDelete={(r) => { if (load('classes').some((c) => c.classTeacherId === r.id)) throw new Error('Employee is a class teacher. Reassign the class first.') }}
    renderView={(e) => { const hist = db.payroll.filter((p) => p.employeeId === e.id).sort((a, b) => b.month.localeCompare(a.month)); return (<section><h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Salary history</h3>{hist.length ? <table className="w-full text-xs"><thead><tr className="text-left text-slate-400"><th>Month</th><th className="text-right">Net</th><th>Paid On</th><th>Status</th></tr></thead><tbody>{hist.map((p) => <tr key={p.id} className="border-t border-slate-100"><td className="py-1">{p.month}</td><td className="text-right">{inr(p.net)}</td><td>{fdate(p.paymentDate)}</td><td><StatusBadge value={p.status} /></td></tr>)}</tbody></table> : <p className="text-xs text-slate-400">No payroll records.</p>}</section>) }} />
}
