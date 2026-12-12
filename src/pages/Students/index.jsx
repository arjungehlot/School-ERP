import { lazy } from 'react'
import { GraduationCap } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const AllStudents = lazy(() => import('./AllStudents'))
const Admissions = lazy(() => import('./Admissions'))
const Promotion = lazy(() => import('./Promotion'))
const StudentDocs = lazy(() => import('./StudentDocs'))
const IdCards = lazy(() => import('./IdCards'))
const Profiles = lazy(() => import('./Profiles'))
const Withdrawn = lazy(() => import('./Withdrawn'))
export default function Students() {
  return <TabbedModule module="students" title="Students" subtitle="Admissions, records, promotion and documents" icon={GraduationCap} tabs={[
    { key: 'all', label: 'All Students', component: AllStudents }, { key: 'admissions', label: 'New Admissions', component: Admissions }, { key: 'promotion', label: 'Student Promotion', component: Promotion },
    { key: 'documents', label: 'Student Documents', component: StudentDocs }, { key: 'idcards', label: 'Student ID Cards', component: IdCards }, { key: 'profiles', label: 'Student Profiles', component: Profiles }, { key: 'withdrawn', label: 'Withdrawn Students', component: Withdrawn },
  ]} />
}
