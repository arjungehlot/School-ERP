import CrudPage from '../../components/common/CrudPage'
import { studentField } from '../../utils/fieldHelpers'
import { useDb, today } from '../../services/dataService'
import { useMemo } from 'react'
export default function StudentDocs() {
  const db = useDb(['students'])
  const tf = useMemo(() => (rows) => { const m = Object.fromEntries(db.students.map((s) => [s.id, s])); return rows.map((r) => ({ ...r, studentName: m[r.studentId]?.name, admissionNo: m[r.studentId]?.admissionNo })) }, [db])
  return <CrudPage module="students" title="Student Documents" singular="Document" collection="studentDocuments" transform={tf} exportName="student-documents" dateField="uploadedOn" defaultSort={{ id: 'uploadedOn', desc: true }}
    columns={[{ key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'studentName', label: 'Student' }, { key: 'docType', label: 'Document Type' }, { key: 'fileName', label: 'File Name' }, { key: 'uploadedOn', label: 'Uploaded On', type: 'date' }, { key: 'status', label: 'Status', type: 'badge' }]}
    filters={[{ key: 'docType', label: 'Document Type' }, { key: 'status', label: 'Status' }]}
    fields={[studentField('studentId', { section: 'Document' }), { name: 'docType', label: 'Document Type', type: 'select', options: ['Birth Certificate', 'Aadhaar Card', 'Transfer Certificate', 'Previous Marksheet', 'Address Proof', 'Passport Photo', 'Medical Certificate', 'Other'], required: true, section: 'Document' }, { name: 'fileName', label: 'File Name (attachment placeholder)', type: 'file', required: true, section: 'Document' }, { name: 'uploadedOn', label: 'Uploaded On', type: 'date', default: () => today(), required: true, section: 'Document' }, { name: 'status', label: 'Verification Status', type: 'select', options: ['Pending', 'Verified', 'Rejected'], default: 'Pending', required: true, section: 'Document' }, { name: 'remarks', label: 'Remarks', type: 'textarea', section: 'Document' }]} />
}
