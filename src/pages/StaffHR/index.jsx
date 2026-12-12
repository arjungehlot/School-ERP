import { lazy } from 'react'
import { Users } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const Employees = lazy(() => import('./Employees'))
const Leave = lazy(() => import('./Leave'))
const Payroll = lazy(() => import('./Payroll'))
const Simple = lazy(() => import('./Simple'))
const all = () => <Employees kind="all" />, teachers = () => <Employees kind="teachers" />, staff = () => <Employees kind="staff" />
const dept = () => <Simple kind="departments" />, desig = () => <Simple kind="designations" />, docs = () => <Simple kind="docs" />
export default function StaffHR() {
  return <TabbedModule module="hr" title="Staff & HR" subtitle="Employees, leave, payroll and documents" icon={Users} tabs={[
    { key: 'all', label: 'All Employees', component: all }, { key: 'teachers', label: 'Teachers', component: teachers }, { key: 'non-teaching', label: 'Non-Teaching Staff', component: staff }, { key: 'departments', label: 'Departments', component: dept },
    { key: 'designations', label: 'Designations', component: desig }, { key: 'leave', label: 'Leave Management', component: Leave }, { key: 'payroll', label: 'Salary & Payroll', component: Payroll }, { key: 'documents', label: 'Employee Documents', component: docs },
  ]} />
}
