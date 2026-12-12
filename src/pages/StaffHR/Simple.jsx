import CrudPage from '../../components/common/CrudPage'
import { useDb, today } from '../../services/dataService'
import { load } from '../../services/storageService'
import { employeeField } from '../../utils/fieldHelpers'
export default function Simple({ kind }) {
  const db = useDb(['employees', 'departments']); const em = Object.fromEntries(db.employees.map((e) => [e.id, e.name]))
  if (kind === 'departments') return <CrudPage module="hr" title="Departments" singular="Department" collection="departments" exportName="departments"
    transform={(rows) => rows.map((d) => ({ ...d, headName: em[d.head] || '—', count: db.employees.filter((e) => e.departmentId === d.id).length }))}
    columns={[{ key: 'id', label: 'ID', type: 'mono' }, { key: 'name', label: 'Department' }, { key: 'headName', label: 'Head' }, { key: 'count', label: 'Employees', type: 'number' }, { key: 'description', label: 'Description' }, { key: 'status', label: 'Status', type: 'badge' }]}
    fields={[{ name: 'name', label: 'Department Name', required: true, section: 'Department' }, employeeField('head', 'Department Head', { required: false, section: 'Department' }), { name: 'description', label: 'Description', type: 'textarea', section: 'Department' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Department' }]}
    beforeDelete={(r) => { if (load('employees').some((e) => e.departmentId === r.id)) throw new Error('Department has employees assigned') }} />
  if (kind === 'designations') return <CrudPage module="hr" title="Designations" singular="Designation" collection="designations" exportName="designations"
    transform={(rows) => rows.map((d) => ({ ...d, count: db.employees.filter((e) => e.designation === d.name).length }))}
    columns={[{ key: 'id', label: 'ID', type: 'mono' }, { key: 'name', label: 'Designation' }, { key: 'type', label: 'Category' }, { key: 'count', label: 'Employees', type: 'number' }, { key: 'status', label: 'Status', type: 'badge' }]}
    fields={[{ name: 'name', label: 'Designation', required: true, section: 'Designation' }, { name: 'type', label: 'Category', type: 'select', options: ['Teaching', 'Non-Teaching'], required: true, section: 'Designation' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Designation' }]}
    beforeDelete={(r) => { if (load('employees').some((e) => e.designation === r.name)) throw new Error('Designation is in use by employees') }} />
  return <CrudPage module="hr" title="Employee Documents" singular="Document" collection="employeeDocuments" exportName="employee-documents" dateField="uploadedOn"
    transform={(rows) => rows.map((d) => ({ ...d, employee: em[d.employeeId] }))}
    columns={[{ key: 'employee', label: 'Employee' }, { key: 'docType', label: 'Document Type' }, { key: 'fileName', label: 'File Name' }, { key: 'uploadedOn', label: 'Uploaded On', type: 'date' }, { key: 'status', label: 'Status', type: 'badge' }]} filters={[{ key: 'docType', label: 'Type' }, { key: 'status', label: 'Status' }]}
    fields={[employeeField('employeeId', 'Employee', { section: 'Document' }), { name: 'docType', label: 'Document Type', type: 'select', options: ['Appointment Letter', 'Aadhaar Card', 'PAN Card', 'Degree Certificate', 'Experience Letter', 'Medical Certificate', 'Other'], required: true, section: 'Document' }, { name: 'fileName', label: 'File Name (placeholder)', type: 'file', required: true, section: 'Document' }, { name: 'uploadedOn', label: 'Uploaded On', type: 'date', default: () => today(), required: true, section: 'Document' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Verified', 'Rejected'], default: 'Pending', section: 'Document' }]} />
}
