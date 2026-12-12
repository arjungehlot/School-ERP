import { load, getVersion } from './storageService'
import { gradeOf } from '../utils/format'

export const classLabel = (c) => (c ? `${c.className} - ${c.section}` : '—')
export const classMap = () => Object.fromEntries(load('classes').map((c) => [c.id, c]))
export const gradePoint = gradeOf
export const isPass = (marks, pass = 33) => marks >= pass

let rcache = { v: -1, byExam: {} }
// summary: per exam => per student {total,max,pct,grade,subjects:[...], rank}
export function examSummary(examId) {
  const v = getVersion('results') + getVersion('subjects') + getVersion('students') + getVersion('classes')
  if (rcache.v !== v) rcache = { v, byExam: {} }
  if (rcache.byExam[examId]) return rcache.byExam[examId]
  const subs = Object.fromEntries(load('subjects').map((s) => [s.id, s]))
  const studs = Object.fromEntries(load('students').map((s) => [s.id, s]))
  const cls = classMap()
  const per = {}
  for (const r of load('results')) {
    if (r.examId !== examId) continue
    const st = studs[r.studentId]; const sub = subs[r.subjectId]
    if (!st || !sub) continue
    const o = (per[r.studentId] ||= { studentId: r.studentId, classId: st.classId, className: cls[st.classId]?.className, total: 0, max: 0, fails: 0, subjects: [] })
    o.total += r.marks; o.max += sub.maxMarks
    const failed = r.marks < sub.passMarks; if (failed) o.fails++
    o.subjects.push({ resultId: r.id, subjectId: sub.id, subject: sub.name, marks: r.marks, max: sub.maxMarks, pass: sub.passMarks, grade: gradeOf((r.marks / sub.maxMarks) * 100), failed })
  }
  const list = Object.values(per)
  list.forEach((o) => { o.pct = o.max ? Math.round((o.total / o.max) * 1000) / 10 : 0; o.grade = gradeOf(o.pct); o.result = o.fails ? 'Fail' : 'Pass' })
  const byClass = {}
  list.forEach((o) => (byClass[o.classId] ||= []).push(o))
  Object.values(byClass).forEach((arr) => { arr.sort((a, b) => b.total - a.total); arr.forEach((o, i) => (o.rank = i + 1)) })
  rcache.byExam[examId] = per
  return per
}

export function timetableConflict({ day, period, teacherId, classId, excludeId }) {
  const rows = load('timetable').filter((t) => t.day === day && t.period === Number(period) && t.id !== excludeId && !t.isBreak)
  if (teacherId) { const t = rows.find((r) => r.teacherId === teacherId); if (t) return `Teacher is already assigned to ${classLabel(classMap()[t.classId])} in this slot` }
  if (classId) { const t = rows.find((r) => r.classId === classId); if (t) return 'This class already has a subject in this slot' }
  return null
}
export const PERIODS = [['08:00', '08:40'], ['08:40', '09:20'], ['09:20', '10:00'], ['10:20', '11:00'], ['11:00', '11:40'], ['11:40', '12:20'], ['12:20', '13:00']]
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
