import { format, parseISO, isValid, differenceInCalendarDays } from 'date-fns'
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })
export const inrShort = (n) => { n = Number(n || 0); if (Math.abs(n) >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr'; if (Math.abs(n) >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L'; if (Math.abs(n) >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K'; return '₹' + Math.round(n) }
export const num = (n) => Number(n || 0).toLocaleString('en-IN')
export const toDate = (s) => { if (!s) return null; const d = typeof s === 'string' ? parseISO(s) : s; return isValid(d) ? d : null }
export const fdate = (s) => { const d = toDate(s); return d ? format(d, 'dd MMM yyyy') : '—' }
export const fdateShort = (s) => { const d = toDate(s); return d ? format(d, 'dd MMM') : '—' }
export const daysFromToday = (s) => { const d = toDate(s); return d ? differenceInCalendarDays(d, new Date()) : null }
export const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0)
export const initials = (n = '') => n.replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
export const monthKey = (s) => (s || '').slice(0, 7)
export const sum = (arr, f = (x) => x) => arr.reduce((a, b) => a + (Number(f(b)) || 0), 0)
export function toCSV(rows, cols) {
  const esc = (v) => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }
  return [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(typeof c.csv === 'function' ? c.csv(r) : r[c.key])).join(','))].join('\n')
}
export function download(name, text, mime = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 500)
}
export const gradeOf = (p) => (p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B+' : p >= 60 ? 'B' : p >= 50 ? 'C' : p >= 33 ? 'D' : 'E')
