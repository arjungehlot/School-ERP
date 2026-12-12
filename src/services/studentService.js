import { load } from './storageService'
import { add, update, uid, nextCode, getSettings, today, log } from './dataService'
import { assignStudent } from './transportService'
import { assignFees } from './feeService'

export const nextAdmissionNo = () => nextCode('students', 'admissionNo', getSettings().numbering?.admissionPrefix || 'ADM-', 4)
export const nextApplicationNo = () => nextCode('admissions', 'applicationNo', getSettings().numbering?.applicationPrefix || 'APP-', 4)
export function nextRoll(classId) { return Math.max(0, ...load('students').filter((s) => s.classId === classId).map((s) => Number(s.rollNumber) || 0)) + 1 }

export function classStrength(classId) { return load('students').filter((s) => s.classId === classId && s.status === 'Active').length }
export function checkClassCapacity(classId, studentId) {
  const c = load('classes').find((x) => x.id === classId); if (!c) return
  const n = load('students').filter((s) => s.classId === classId && s.status === 'Active' && s.id !== studentId).length
  if (n >= c.maxStudents) throw new Error(`${c.className} - ${c.section} is full (${c.maxStudents} students)`)
}
export function validateStudent(v, isEdit) {
  const dup = load('students').find((s) => s.admissionNo === v.admissionNo && s.id !== v.id)
  if (dup) throw new Error('Admission number already exists')
  const sameClassRoll = load('students').find((s) => s.classId === v.classId && Number(s.rollNumber) === Number(v.rollNumber) && s.id !== v.id && s.status === 'Active')
  if (sameClassRoll && v.status === 'Active') throw new Error(`Roll number ${v.rollNumber} is already taken in this class`)
  if (v.status === 'Active') checkClassCapacity(v.classId, v.id)
  if (v.transportRequired) { if (!v.routeId || !v.stopId) throw new Error('Select route and stop for transport') }
}
export function afterStudentSave(rec) {
  if (rec.transportRequired && rec.routeId && rec.stopId) assignStudent(rec.id, rec.routeId, rec.stopId)
  else if (!rec.transportRequired) { const a = load('transportAssignments').find((x) => x.studentId === rec.id && x.status === 'Active'); if (a) { update('transportAssignments', a.id, { status: 'Inactive' }, { silentLog: true }) } }
}

export function enrollFromAdmission(app, classId) {
  const cls = load('classes').find((c) => c.id === classId); if (!cls) throw new Error('Select a class/section')
  checkClassCapacity(classId)
  const s = add('students', { id: uid('STU'), admissionNo: nextAdmissionNo(), name: app.studentName, photo: '', dob: app.dob, gender: app.gender, bloodGroup: '', religion: '', category: '', admissionDate: today(), year: getSettings().currentYear, classId, rollNumber: nextRoll(classId), fatherName: app.parentName, motherName: '', guardianName: '', parentMobile: app.mobile, alternateMobile: '', email: app.email, address: '', city: '', district: '', state: 'Uttar Pradesh', pin: '', previousSchool: '', transportRequired: false, routeId: '', stopId: '', status: 'Active' }, { label: 'Admitted ' + app.studentName })
  update('admissions', app.id, { status: 'Enrolled', studentId: s.id }, { silentLog: true })
  try { assignFees(s.id, getSettings().currentYear) } catch {}
  return s
}

// Promotion keeps history: student's old class stays in `promotions`, fee records are per-year
export function promoteStudents(ids, { toClassId, toYear, result = 'Promoted', remarks = '', assign = true }) {
  const cls = load('classes').find((c) => c.id === toClassId)
  ids.forEach((id) => {
    const s = load('students').find((x) => x.id === id); if (!s) return
    add('promotions', { id: uid('PRM'), studentId: id, fromClassId: s.classId, toClassId: result === 'Detained' ? s.classId : toClassId, fromYear: s.year, toYear, result, date: today(), remarks }, { silentLog: true })
    const patch = { year: toYear }
    if (result !== 'Detained') { patch.classId = toClassId; patch.rollNumber = nextRoll(toClassId) }
    if (result === 'Passed Out') patch.status = 'Passed Out'
    update('students', id, patch, { label: `${s.name} ${result}` })
    if (assign && result !== 'Passed Out') { try { assignFees(id, toYear) } catch {} }
  })
  log('Promotion', 'students', '', `${ids.length} students ${result} to ${cls ? cls.className + ' ' + cls.section : 'same class'}`)
}
