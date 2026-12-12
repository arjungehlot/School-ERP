import { useState } from 'react'
import CrudPage from '../../components/common/CrudPage'
import Tabs from '../../components/common/Tabs'
import { useDb, getSettings } from '../../services/dataService'
import { load } from '../../services/storageService'
import { CLASS_NAMES, yearField } from '../../utils/fieldHelpers'

export default function Exams() {
  const [t, setT] = useState('exams')
  const db = useDb(['examinations', 'subjects'])
  const em = Object.fromEntries(db.examinations.map((e) => [e.id, e])); const sm = Object.fromEntries(db.subjects.map((s) => [s.id, s]))
  return (
    <div className="space-y-2">
      <Tabs value={t} onChange={setT} tabs={[{ key: 'exams', label: 'Exam Creation' }, { key: 'schedule', label: 'Exam Schedule (class & subject-wise)' }]} className="rounded-t-xl bg-white" />
      {t === 'exams' ? (
        <CrudPage module="academics" title="Examinations" singular="Exam" collection="examinations" exportName="examinations" expandKey="description" dateField="startDate" defaultSort={{ id: 'startDate', desc: true }}
          columns={[{ key: 'id', label: 'Exam ID', type: 'mono' }, { key: 'name', label: 'Exam Name' }, { key: 'type', label: 'Type' }, { key: 'year', label: 'Academic Year' }, { key: 'startDate', label: 'Start', type: 'date' }, { key: 'endDate', label: 'End', type: 'date' }, { key: 'maxMarks', label: 'Max Marks', type: 'number' }, { key: 'description', label: 'Description', type: 'truncate', width: 160 }, { key: 'status', label: 'Status', type: 'badge' }]}
          filters={[{ key: 'type', label: 'Type' }, { key: 'status', label: 'Status' }, { key: 'year', label: 'Year' }]}
          fields={[{ name: 'name', label: 'Exam Name', required: true, section: 'Exam' }, { name: 'type', label: 'Exam Type', type: 'select', options: ['Unit Test', 'Half Yearly', 'Annual Examination', 'Practical Examination', 'Pre-Board', 'Other'], required: true, section: 'Exam' }, yearField({ section: 'Exam', default: () => getSettings().currentYear }), { name: 'maxMarks', label: 'Max Marks (default)', type: 'number', min: 1, default: 100, required: true, section: 'Exam' }, { name: 'startDate', label: 'Start Date', type: 'date', required: true, section: 'Schedule' }, { name: 'endDate', label: 'End Date', type: 'date', required: true, section: 'Schedule', validate: (v, d) => (v < d.startDate ? 'End date is before start date' : '') }, { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Ongoing', 'Completed', 'Cancelled'], default: 'Scheduled', required: true, section: 'Schedule' }, { name: 'description', label: 'Description', type: 'textarea', section: 'Schedule' }]}
          beforeDelete={(r) => { if (load('results').some((x) => x.examId === r.id)) throw new Error('Exam has results recorded and cannot be deleted') }} />
      ) : (
        <CrudPage module="academics" title="Exam Schedule" singular="Schedule Entry" collection="examSchedule" exportName="exam-schedule" dateField="date" defaultSort={{ id: 'date', desc: false }}
          transform={(rows) => rows.map((r) => ({ ...r, exam: em[r.examId]?.name, subject: sm[r.subjectId]?.name }))}
          columns={[{ key: 'exam', label: 'Exam' }, { key: 'className', label: 'Class' }, { key: 'subject', label: 'Subject' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'startTime', label: 'Start' }, { key: 'endTime', label: 'End' }, { key: 'room', label: 'Room / Hall' }]}
          filters={[{ key: 'exam', label: 'Exam' }, { key: 'className', label: 'Class' }]}
          fields={[{ name: 'examId', label: 'Exam', type: 'select', ref: 'examinations', optLabel: (e) => e.name, required: true, section: 'Schedule' }, { name: 'className', label: 'Class', type: 'select', options: CLASS_NAMES, required: true, section: 'Schedule' }, { name: 'subjectId', label: 'Subject', type: 'select', ref: 'subjects', depends: 'className', optFilter: (s, v) => s.className === v.className, optLabel: (s) => s.name, required: true, section: 'Schedule' }, { name: 'date', label: 'Date', type: 'date', required: true, section: 'Schedule' }, { name: 'startTime', label: 'Start Time', type: 'time', required: true, default: '09:00', section: 'Schedule' }, { name: 'endTime', label: 'End Time', type: 'time', required: true, default: '11:00', section: 'Schedule', validate: (v, d) => (v <= d.startTime ? 'End must be after start' : '') }, { name: 'room', label: 'Room / Hall', section: 'Schedule' }]}
          beforeSave={(r) => { if (load('examSchedule').some((x) => x.id !== r.id && x.examId === r.examId && x.className === r.className && x.subjectId === r.subjectId)) throw new Error('This subject is already scheduled for the class in this exam'); return r }} />
      )}
    </div>
  )
}
