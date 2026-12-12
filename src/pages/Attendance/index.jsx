import { lazy } from 'react'
import { CalendarCheck } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const StudentAtt = lazy(() => import('./StudentAttendance'))
const EmpAtt = lazy(() => import('./EmployeeAttendance'))
const Views = lazy(() => import('./Views'))
const teacher = () => <EmpAtt type="Teaching" />, staff = () => <EmpAtt type="Non-Teaching" />
const reg = () => <Views kind="register" />, sum = () => <Views kind="summary" />, rep = () => <Views kind="reports" />
export default function Attendance() {
  return <TabbedModule module="attendance" title="Attendance" subtitle="Student, teacher and staff attendance with registers and reports" icon={CalendarCheck} tabs={[
    { key: 'student', label: 'Student Attendance', component: StudentAtt }, { key: 'teacher', label: 'Teacher Attendance', component: teacher }, { key: 'staff', label: 'Staff Attendance', component: staff },
    { key: 'register', label: 'Attendance Register', component: reg }, { key: 'summary', label: 'Monthly Summary', component: sum }, { key: 'reports', label: 'Attendance Reports', component: rep },
  ]} />
}
