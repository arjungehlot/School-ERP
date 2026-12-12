import { useMemo } from 'react'
import CrudPage from '../../components/common/CrudPage'
import { useDb, update, saveSettings, today, getSettings } from '../../services/dataService'
import { load, save } from '../../services/storageService'
import { classField, clsLabel, teacherField, CLASS_NAMES, yearField } from '../../utils/fieldHelpers'
import { classStrength } from '../../services/studentService'
import { toast } from 'sonner'

const DB = ['classes', 'employees', 'subjects', 'students']
export default function Basic({ kind }) {
  const db = useDb(DB)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c])); const em = Object.fromEntries(db.employees.map((e) => [e.id, e])); const sm = Object.fromEntries(db.subjects.map((s) => [s.id, s]))
  const cfg = useMemo(() => {
    if (kind === 'year') return {
      title: 'Academic Years', singular: 'Academic Year', collection: 'academicYears', exportName: 'academic-years',
      columns: [{ key: 'name', label: 'Academic Year' }, { key: 'startDate', label: 'Start Date', type: 'date' }, { key: 'endDate', label: 'End Date', type: 'date' }, { key: 'isCurrentLabel', label: 'Current', type: 'badge' }, { key: 'status', label: 'Status', type: 'badge' }],
      transform: (rows) => rows.map((r) => ({ ...r, isCurrentLabel: r.isCurrent ? 'Current' : '' })),
      fields: [{ name: 'name', label: 'Year Name (e.g. 2027-28)', required: true, pattern: /^\d{4}-\d{2}$/, patternMsg: 'Use format 2027-28', section: 'Academic Year' }, { name: 'startDate', label: 'Start Date', type: 'date', required: true, section: 'Academic Year' }, { name: 'endDate', label: 'End Date', type: 'date', required: true, section: 'Academic Year', validate: (v, d) => (d.startDate && v <= d.startDate ? 'End must be after start' : '') }, { name: 'status', label: 'Status', type: 'select', options: ['Upcoming', 'Active', 'Closed'], required: true, default: 'Upcoming', section: 'Academic Year' }, { name: 'isCurrent', label: 'Current Year', type: 'checkbox', checkLabel: 'Make this the current academic year', section: 'Academic Year' }],
      afterSave: (rec) => { if (rec.isCurrent) { save('academicYears', load('academicYears').map((y) => ({ ...y, isCurrent: y.id === rec.id }))); saveSettings({ currentYear: rec.name }) } },
      beforeDelete: (r) => { if (r.isCurrent) throw new Error('Cannot delete the current academic year') },
    }
    if (kind === 'classes') return {
      title: 'Classes & Sections', singular: 'Class', collection: 'classes', exportName: 'classes', expandKey: undefined,
      columns: [{ key: 'id', label: 'Class ID', type: 'mono' }, { key: 'className', label: 'Class Name' }, { key: 'section', label: 'Section' }, { key: 'teacher', label: 'Class Teacher' }, { key: 'room', label: 'Room' }, { key: 'strength', label: 'Students', type: 'number' }, { key: 'maxStudents', label: 'Max', type: 'number' }, { key: 'year', label: 'Academic Year' }, { key: 'status', label: 'Status', type: 'badge' }],
      transform: (rows) => rows.map((c) => ({ ...c, teacher: em[c.classTeacherId]?.name || '—', strength: classStrength(c.id) })),
      filters: [{ key: 'className', label: 'Class' }, { key: 'section', label: 'Section' }, { key: 'status', label: 'Status' }],
      fields: [{ name: 'id', label: 'Class ID', required: true, section: 'Class', readOnlyOnEdit: true, default: () => 'CLS-' + String(db.classes.length + 1).padStart(2, '0') + 'A', hint: 'Unique, e.g. CLS-01A' }, { name: 'className', label: 'Class Name', type: 'select', options: CLASS_NAMES, required: true, section: 'Class' }, { name: 'section', label: 'Section', type: 'select', ref: 'sections', optValue: 'name', optLabel: (s) => s.name, required: true, section: 'Class' }, teacherField('classTeacherId', 'Class Teacher', { section: 'Class' }), { name: 'room', label: 'Room Number', section: 'Class', required: true }, { name: 'maxStudents', label: 'Maximum Students', type: 'number', min: 1, max: 100, default: 40, required: true, section: 'Class' }, yearField({ section: 'Class', default: () => getSettings().currentYear }), { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Class' }],
      beforeSave: (r, m) => { if (m === 'add') { if (db.classes.some((c) => c.id === r.id)) throw new Error('Class ID already exists'); if (db.classes.some((c) => c.className === r.className && c.section === r.section)) throw new Error('This class-section already exists'); r.order = Math.max(0, CLASS_NAMES.indexOf(r.className)) } return r },
      beforeDelete: (r) => { if (db.students.some((s) => s.classId === r.id)) throw new Error('Class has students. Move or remove them first.') },
    }
    if (kind === 'subjects') return {
      title: 'Subjects', singular: 'Subject', collection: 'subjects', exportName: 'subjects',
      columns: [{ key: 'code', label: 'Code', type: 'mono' }, { key: 'name', label: 'Subject Name' }, { key: 'className', label: 'Class' }, { key: 'type', label: 'Type' }, { key: 'maxMarks', label: 'Max Marks', type: 'number' }, { key: 'passMarks', label: 'Pass Marks', type: 'number' }, { key: 'teacher', label: 'Assigned Teacher' }],
      transform: (rows) => rows.map((s) => ({ ...s, teacher: em[s.teacherId]?.name || '—' })), filters: [{ key: 'className', label: 'Class' }, { key: 'type', label: 'Type' }],
      fields: [{ name: 'name', label: 'Subject Name', required: true, section: 'Subject' }, { name: 'code', label: 'Subject Code', required: true, section: 'Subject' }, { name: 'className', label: 'Class', type: 'select', options: CLASS_NAMES, required: true, section: 'Subject' }, { name: 'type', label: 'Subject Type', type: 'select', options: ['Core', 'Elective', 'Co-scholastic', 'Practical'], required: true, default: 'Core', section: 'Subject' }, { name: 'maxMarks', label: 'Maximum Marks', type: 'number', min: 1, required: true, default: 100, section: 'Marks' }, { name: 'passMarks', label: 'Passing Marks', type: 'number', min: 0, required: true, default: 33, section: 'Marks', validate: (v, d) => (Number(v) > Number(d.maxMarks) ? 'Cannot exceed maximum marks' : '') }, teacherField('teacherId', 'Assigned Teacher', { section: 'Marks', required: true })],
      beforeSave: (r, m) => { if (db.subjects.some((s) => s.id !== r.id && s.code === r.code && s.className === r.className)) throw new Error('Subject code already used for this class'); return r },
      beforeDelete: (r) => { if (load('results').some((x) => x.subjectId === r.id)) throw new Error('Subject has exam results and cannot be deleted') },
    }
    if (kind === 'homework') return {
      title: 'Homework', singular: 'Homework', collection: 'homework', exportName: 'homework', expandKey: 'description', dateField: 'dueDate', defaultSort: { id: 'dueDate', desc: true },
      columns: [{ key: 'classText', label: 'Class' }, { key: 'subject', label: 'Subject' }, { key: 'teacher', label: 'Teacher' }, { key: 'title', label: 'Title' }, { key: 'assignedDate', label: 'Assigned', type: 'date' }, { key: 'dueDate', label: 'Due Date', type: 'date' }, { key: 'description', label: 'Description', type: 'truncate', width: 180 }, { key: 'attachment', label: 'Attachment' }, { key: 'submissionStatus', label: 'Submission', type: 'badge' }],
      transform: (rows) => rows.map((h) => ({ ...h, classText: cm[h.classId] ? clsLabel(cm[h.classId]) : '—', subject: sm[h.subjectId]?.name, teacher: em[h.teacherId]?.name })),
      filters: [{ key: 'classText', label: 'Class' }, { key: 'subject', label: 'Subject' }, { key: 'submissionStatus', label: 'Submission' }],
      fields: [classField({ section: 'Assignment' }), { name: 'subjectId', label: 'Subject', type: 'select', ref: 'subjects', depends: 'classId', optFilter: (s, v) => s.className === cm[v.classId]?.className, optLabel: (s) => s.name, required: true, section: 'Assignment' }, teacherField('teacherId', 'Teacher', { required: true, section: 'Assignment' }), { name: 'title', label: 'Title', required: true, section: 'Assignment' }, { name: 'assignedDate', label: 'Assignment Date', type: 'date', default: () => today(), required: true, section: 'Schedule' }, { name: 'dueDate', label: 'Due Date', type: 'date', required: true, section: 'Schedule', validate: (v, d) => (v < d.assignedDate ? 'Due date is before assignment date' : '') }, { name: 'submissionStatus', label: 'Submission Status', type: 'select', options: ['Open', 'Submitted', 'Checked', 'Overdue'], default: 'Open', section: 'Schedule' }, { name: 'attachment', label: 'Attachment (placeholder)', type: 'file', section: 'Schedule' }, { name: 'description', label: 'Description', type: 'textarea', rows: 3, section: 'Schedule' }],
    }
    return {
      title: 'Holidays', singular: 'Holiday', collection: 'holidays', exportName: 'holidays', dateField: 'fromDate', expandKey: 'description', defaultSort: { id: 'fromDate', desc: false },
      columns: [{ key: 'name', label: 'Holiday' }, { key: 'type', label: 'Type' }, { key: 'fromDate', label: 'From', type: 'date' }, { key: 'toDate', label: 'To', type: 'date' }, { key: 'days', label: 'Days', type: 'number' }, { key: 'description', label: 'Description', type: 'truncate' }],
      transform: (rows) => rows.map((h) => ({ ...h, days: Math.round((new Date(h.toDate) - new Date(h.fromDate)) / 864e5) + 1 })), filters: [{ key: 'type', label: 'Type' }],
      fields: [{ name: 'name', label: 'Holiday Name', required: true, section: 'Holiday' }, { name: 'type', label: 'Type', type: 'select', options: ['National', 'Festival', 'Vacation', 'Local', 'Other'], required: true, section: 'Holiday' }, { name: 'fromDate', label: 'From Date', type: 'date', required: true, section: 'Holiday' }, { name: 'toDate', label: 'To Date', type: 'date', required: true, section: 'Holiday', validate: (v, d) => (v < d.fromDate ? 'To date is before from date' : '') }, { name: 'description', label: 'Description', type: 'textarea', section: 'Holiday' }],
    }
  }, [kind, db])
  return <CrudPage module="academics" idLabel="id" {...cfg} />
}
