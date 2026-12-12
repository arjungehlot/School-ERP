import { z } from 'zod'
const isEmpty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)

// Build a zod schema from a field config list (validation is centralised here)
export function buildSchema(fields) {
  return z.object({}).passthrough().superRefine((data, ctx) => {
    for (const f of fields) {
      if (f.hidden && f.hidden(data)) continue
      const v = data[f.name]
      const err = (message) => ctx.addIssue({ code: 'custom', path: [f.name], message })
      if (f.required && isEmpty(v)) { err(`${f.label} is required`); continue }
      if (isEmpty(v)) continue
      if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err('Enter a valid email')
      if (f.type === 'tel' && !/^[0-9+\-\s]{10,15}$/.test(v)) err('Enter a valid mobile number')
      if (f.type === 'number') {
        const n = Number(v)
        if (Number.isNaN(n)) err('Must be a number')
        else { if (f.min !== undefined && n < f.min) err(`Minimum is ${f.min}`); if (f.max !== undefined && n > f.max) err(`Maximum is ${f.max}`) }
      }
      if (f.type === 'date' && Number.isNaN(Date.parse(v))) err('Invalid date')
      if (f.pattern && !f.pattern.test(String(v))) err(f.patternMsg || 'Invalid format')
      if (f.maxLength && String(v).length > f.maxLength) err(`Max ${f.maxLength} characters`)
      if (f.validate) { const m = f.validate(v, data); if (m) err(m) }
    }
  })
}
