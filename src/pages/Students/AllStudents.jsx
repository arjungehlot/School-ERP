import { useMemo } from 'react'
import CrudPage from '../../components/common/CrudPage'
import StudentProfile from './StudentProfile'
import { useDb } from '../../services/dataService'
import { studentFields, studentColumns, studentFilters, studentBeforeSave, studentAfterSave, studentTransform } from './studentConfig'

export default function AllStudents() {
  const db = useDb(['classes'])
  const tf = useMemo(() => (rows) => studentTransform(rows, db), [db])
  return <CrudPage module="students" title="Students" singular="Student" collection="students" idLabel="admissionNo" columns={studentColumns} fields={studentFields} filters={studentFilters} transform={tf}
    baseFilter={(s) => !['Withdrawn', 'Transferred'].includes(s.status)} beforeSave={studentBeforeSave} afterSave={studentAfterSave} renderView={(s) => <StudentProfile student={s} />} replaceView drawerWidth={760}
    exportName="students" addLabel="Add Student" subtitleFn={(s) => s?.name} defaultSort={{ id: 'admissionNo', desc: false }} />
}
