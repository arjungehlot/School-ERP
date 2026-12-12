import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search, Upload, X } from 'lucide-react'

export function Field({ label, required, error, children, hint, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="label">{label}{required && <span className="ml-0.5 text-rose-500">*</span>}</label>}
      {children}
      {hint && !error && <p className="mt-0.5 text-[10.5px] text-slate-400">{hint}</p>}
      {error && <p className="mt-0.5 text-[11px] text-rose-600">{error}</p>}
    </div>
  )
}

// searchable select
export function Combobox({ value, onChange, options = [], placeholder = 'Select…', disabled, clearable = true }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h)
  }, [])
  const opts = useMemo(() => options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) })), [options])
  const sel = opts.find((o) => String(o.value) === String(value))
  const list = q ? opts.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : opts
  return (
    <div className="relative" ref={ref}>
      <button type="button" disabled={disabled} onClick={() => { setOpen(!open); setQ('') }} className="input flex items-center justify-between gap-1 text-left">
        <span className={`truncate ${sel ? 'text-slate-800' : 'text-slate-400'}`}>{sel ? sel.label : placeholder}</span>
        <span className="flex items-center gap-1">
          {clearable && sel && !disabled && <X size={12} className="text-slate-400 hover:text-slate-700" onClick={(e) => { e.stopPropagation(); onChange('') }} />}
          <ChevronDown size={14} className="text-slate-400" />
        </span>
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full min-w-[160px] rounded-lg border border-slate-200 bg-white shadow-pop">
          <div className="flex items-center gap-1.5 border-b border-slate-100 px-2"><Search size={13} className="text-slate-400" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-8 w-full bg-transparent text-sm outline-none" /></div>
          <ul className="max-h-56 overflow-y-auto py-1">
            {list.length === 0 && <li className="px-3 py-2 text-xs text-slate-400">No matches</li>}
            {list.map((o) => (
              <li key={o.value}>
                <button type="button" onClick={() => { onChange(o.value); setOpen(false) }} className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-brand-50 ${String(o.value) === String(value) ? 'bg-brand-50/60 text-brand-700' : ''}`}>
                  <span className="truncate">{o.label}</span>{String(o.value) === String(value) && <Check size={13} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function PhotoInput({ value, onChange }) {
  const onFile = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader()
    r.onload = () => {
      const img = new Image()
      img.onload = () => { const c = document.createElement('canvas'); const s = 120; c.width = s; c.height = s; const x = c.getContext('2d'); const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s); onChange(c.toDataURL('image/jpeg', 0.75)) }
      img.src = r.result
    }
    r.readAsDataURL(f)
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-300">{value ? <img src={value} className="h-full w-full object-cover" /> : <Upload size={18} />}</div>
      <div className="flex gap-2"><label className="btn-ghost btn-sm cursor-pointer">Upload<input type="file" accept="image/*" hidden onChange={onFile} /></label>{value && <button type="button" className="btn-ghost btn-sm" onClick={() => onChange('')}>Remove</button>}</div>
    </div>
  )
}
