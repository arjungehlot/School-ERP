import { motion } from 'framer-motion'
import { useId } from 'react'
export default function Tabs({ tabs, value, onChange, className = '' }) {
  const id = useId()
  return (
    <div className={`flex overflow-x-auto border-b border-slate-200 ${className}`}>
      {tabs.map((t) => (
        <button key={t.key} onClick={() => onChange(t.key)} className={`tab ${value === t.key ? 'tab-active' : ''}`}>
          <span className="inline-flex items-center gap-1.5">{t.icon && <t.icon size={14} />}{t.label}{t.count !== undefined && <span className="rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-500">{t.count}</span>}</span>
          {value === t.key && <motion.span layoutId={'tab-' + id} className="absolute inset-x-1 bottom-[-1px] h-[2px] rounded bg-brand-600" />}
        </button>
      ))}
    </div>
  )
}
