import { useMemo } from 'react'
import { RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import StudentProfile from './StudentProfile'
import { useDb, update } from '../../services/dataService'
import { studentFields, studentColumns, studentFilters, studentBeforeSave, studentAfterSave, studentTransform } from './studentConfig'
export default function Withdrawn() {
  const db = useDb(['classes'])
  const tf = useMemo(() => (rows) => studentTransform(rows, db), [db])
  return <CrudPage module="students" title="Withdrawn Students" singular="Student" collection="students" idLabel="admissionNo" columns={studentColumns} fields={studentFields} filters={studentFilters} transform={tf} hideAdd
    baseFilter={(s) => ['Withdrawn', 'Transferred'].includes(s.status)} beforeSave={studentBeforeSave} afterSave={studentAfterSave} renderView={(s) => <StudentProfile student={s} />} replaceView exportName="withdrawn-students"
    rowActions={[{ icon: RotateCcw, label: 'Reinstate', tone: 'success', onClick: (r) => { try { update('students', r.id, { status: 'Active' }, { label: 'Reinstated ' + r.name }); toast.success(r.name + ' reinstated') } catch (e) { toast.error(e.message) } } }]} />
}
