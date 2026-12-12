import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
const TONES = {
  green: ['from-emerald-50 to-white', 'from-emerald-400 to-emerald-600', 'border-emerald-100'], blue: ['from-sky-50 to-white', 'from-sky-400 to-blue-600', 'border-sky-100'],
  violet: ['from-violet-50 to-white', 'from-violet-400 to-purple-600', 'border-violet-100'], amber: ['from-amber-50 to-white', 'from-amber-400 to-orange-500', 'border-amber-100'],
  rose: ['from-rose-50 to-white', 'from-rose-400 to-rose-600', 'border-rose-100'], teal: ['from-teal-50 to-white', 'from-teal-400 to-cyan-600', 'border-teal-100'],
  indigo: ['from-indigo-50 to-white', 'from-indigo-400 to-indigo-600', 'border-indigo-100'], orange: ['from-orange-50 to-white', 'from-orange-400 to-red-500', 'border-orange-100'],
}
export default function StatCard({ label, value, hint, icon: Icon, tone = 'green', change, onClick, delay = 0 }) {
  const [bg, ic, bd] = TONES[tone]
  return (
    <motion.button type="button" onClick={onClick} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay * 0.03, duration: 0.25 }} whileHover={{ y: -2 }}
      className={`group relative w-full overflow-hidden rounded-xl border bg-gradient-to-br p-2.5 text-left shadow-soft transition-shadow hover:shadow-md ${bg} ${bd} ${onClick ? 'cursor-pointer' : 'cursor-default'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-slate-500">{label}</p>
          <p className="mt-0.5 text-[20px] font-bold leading-none tracking-tight text-navy-800">{value}</p>
        </div>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br text-white shadow-[0_4px_8px_-2px_rgba(15,23,42,.35),inset_0_1px_0_rgba(255,255,255,.4)] transition-transform group-hover:scale-110 group-hover:-rotate-6 ${ic}`}><Icon size={16} strokeWidth={2.2} /></div>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-1">
        <p className="truncate text-[10.5px] text-slate-400">{hint}</p>
        {change !== undefined && change !== null && (
          <span className={`inline-flex shrink-0 items-center text-[10.5px] font-semibold ${change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{change >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{Math.abs(change)}%</span>
        )}
      </div>
    </motion.button>
  )
}
