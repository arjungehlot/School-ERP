export const clsLabel = (c) => `${c.className} - ${c.section}`
export const classField = (over = {}) => ({ name: 'classId', label: 'Class & Section', type: 'select', ref: 'classes', optLabel: clsLabel, required: true, ...over })
export const employeeField = (name = 'employeeId', label = 'Employee', over = {}) => ({ name, label, type: 'select', ref: 'employees', optLabel: (e) => `${e.name} (${e.id})`, required: true, ...over })
export const teacherField = (name = 'teacherId', label = 'Teacher', over = {}) => ({ name, label, type: 'select', ref: 'employees', optFilter: (e) => e.type === 'Teaching', optLabel: (e) => e.name, ...over })
export const studentField = (name = 'studentId', over = {}) => ({ name, label: 'Student', type: 'select', ref: 'students', optLabel: (s) => `${s.name} (${s.admissionNo})`, required: true, ...over })
export const yearField = (over = {}) => ({ name: 'year', label: 'Academic Year', type: 'select', ref: 'academicYears', optValue: 'name', optLabel: (y) => y.name, required: true, ...over })
export const CLASS_NAMES = ['LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10']
export const GENDER = ['Male', 'Female', 'Other']
export const BLOOD = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
export const MONTHS_OPT = Array.from({ length: 12 }, (_, i) => { const y = i < 9 ? 2026 : 2027; const m = ((i + 3) % 12) + 1; return `${y}-${String(m).padStart(2, '0')}` })
