import { lazy } from 'react'
import { BookOpen } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const Basic = lazy(() => import('./Basic'))
const Timetable = lazy(() => import('./Timetable'))
const Exams = lazy(() => import('./Exams'))
const Marks = lazy(() => import('./Marks'))
const ReportCards = lazy(() => import('./ReportCards'))
const mk = (k) => () => <Basic kind={k} />
const Year = mk('year'), Classes = mk('classes'), Subjects = mk('subjects'), Homework = mk('homework'), Holidays = mk('holidays')
export default function Academics() {
  return <TabbedModule module="academics" title="Academics" subtitle="Classes, subjects, timetable, examinations and results" icon={BookOpen} tabs={[
    { key: 'year', label: 'Academic Year', component: Year }, { key: 'classes', label: 'Classes & Sections', component: Classes }, { key: 'subjects', label: 'Subjects', component: Subjects }, { key: 'timetable', label: 'Timetable', component: Timetable },
    { key: 'exams', label: 'Examinations', component: Exams }, { key: 'marks', label: 'Marks & Results', component: Marks }, { key: 'reportcards', label: 'Report Cards', component: ReportCards }, { key: 'homework', label: 'Homework', component: Homework }, { key: 'holidays', label: 'Holidays', component: Holidays },
  ]} />
}
