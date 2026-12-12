import { clsLabel, classField, GENDER, BLOOD, yearField } from '../../utils/fieldHelpers'
import { nextAdmissionNo, validateStudent, afterStudentSave, nextRoll } from '../../services/studentService'
import { getSettings, today } from '../../services/dataService'
import { ledgerFor } from '../../services/feeService'
import { fdate } from '../../utils/format'
import Avatar from '../../components/common/Avatar'

export const studentFields = [
  { name: 'photo', label: 'Profile Photo', type: 'photo', section: 'Personal Details' },
  { name: 'admissionNo', label: 'Admission Number', section: 'Personal Details', required: true, default: () => nextAdmissionNo(), hint: 'Auto-generated, must be unique' },
  { name: 'name', label: 'Student Name', section: 'Personal Details', required: true },
  { name: 'dob', label: 'Date of Birth', type: 'date', section: 'Personal Details', required: true },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDER, section: 'Personal Details', required: true },
  { name: 'bloodGroup', label: 'Blood Group', type: 'select', options: BLOOD, section: 'Personal Details' },
  { name: 'religion', label: 'Religion (optional)', section: 'Personal Details' },
  { name: 'category', label: 'Category (optional)', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'], section: 'Personal Details' },
  { name: 'admissionDate', label: 'Admission Date', type: 'date', section: 'Academic Details', required: true, default: () => today() },
  yearField({ section: 'Academic Details', default: () => getSettings().currentYear }),
  classField({ section: 'Academic Details' }),
  { name: 'rollNumber', label: 'Roll Number', type: 'number', min: 1, section: 'Academic Details', required: true },
  { name: 'previousSchool', label: 'Previous School', section: 'Academic Details', full: true },
  { name: 'status', label: 'Student Status', type: 'select', options: ['Active', 'Withdrawn', 'Transferred', 'Passed Out'], section: 'Academic Details', required: true, default: 'Active' },
  { name: 'fatherName', label: 'Father Name', section: 'Parent / Guardian', required: true },
  { name: 'motherName', label: 'Mother Name', section: 'Parent / Guardian' },
  { name: 'guardianName', label: 'Guardian Name', section: 'Parent / Guardian' },
  { name: 'parentMobile', label: 'Parent Mobile', type: 'tel', section: 'Parent / Guardian', required: true },
  { name: 'alternateMobile', label: 'Alternate Mobile', type: 'tel', section: 'Parent / Guardian' },
  { name: 'email', label: 'Email', type: 'email', section: 'Parent / Guardian' },
  { name: 'address', label: 'Address', type: 'textarea', section: 'Address', rows: 2 },
  { name: 'city', label: 'Village / City', section: 'Address' },
  { name: 'district', label: 'District', section: 'Address' },
  { name: 'state', label: 'State', section: 'Address', default: 'Uttar Pradesh' },
  { name: 'pin', label: 'PIN Code', section: 'Address', pattern: /^\d{6}$/, patternMsg: 'PIN must be 6 digits' },
  { name: 'transportRequired', label: 'Transport Required', type: 'checkbox', checkLabel: 'Student uses school transport', section: 'Transport' },
  { name: 'routeId', label: 'Assigned Route', type: 'select', ref: 'routes', optLabel: (r) => r.name, section: 'Transport', hidden: (v) => !v.transportRequired, required: true },
  { name: 'stopId', label: 'Stop', type: 'select', ref: 'stops', depends: 'routeId', optFilter: (r, v) => r.routeId === v.routeId, optLabel: (r) => r.name, section: 'Transport', hidden: (v) => !v.transportRequired, required: true },
]
export const studentBeforeSave = (rec, mode) => {
  if (mode === 'add' && !rec.rollNumber) rec.rollNumber = nextRoll(rec.classId)
  validateStudent(rec, mode === 'edit'); return rec
}
export const studentAfterSave = (rec) => afterStudentSave(rec)

export const studentTransform = (rows, db) => { const cm = Object.fromEntries(db.classes.map((c) => [c.id, c])); const yr = getSettings().currentYear
  return rows.map((s) => { const c = cm[s.classId]; const L = ledgerFor(s.id, yr); return { ...s, className: c?.className || '—', section: c?.section || '—', classLabel: c ? clsLabel(c) : '—', feeBalance: L.assigned ? Math.max(0, L.outstanding) : 0 } }) }

export const studentColumns = [
  { key: 'admissionNo', label: 'Admission No', type: 'mono' },
  { key: 'name', label: 'Student Name', render: (r) => <span className="flex items-center gap-2"><Avatar name={r.name} src={r.photo} size={22} /><span className="font-medium text-slate-800">{r.name}</span></span>, searchValue: (r) => r.name },
  { key: 'className', label: 'Class' }, { key: 'section', label: 'Section' }, { key: 'rollNumber', label: 'Roll', type: 'number' }, { key: 'gender', label: 'Gender' },
  { key: 'dob', label: 'DOB', type: 'date', hidden: true }, { key: 'fatherName', label: 'Father Name', hidden: true }, { key: 'parentMobile', label: 'Parent Mobile', type: 'mono' },
  { key: 'feeBalance', label: 'Fee Balance', type: 'currency' }, { key: 'status', label: 'Status', type: 'badge' },
]
export const studentFilters = [{ key: 'className', label: 'Class' }, { key: 'section', label: 'Section' }, { key: 'status', label: 'Status' }, { key: 'year', label: 'Academic Year' }, { key: 'gender', label: 'Gender' }]
