import { Inbox } from 'lucide-react'
export default function EmptyState({ title = 'No records found', hint = 'Try changing filters or add a new record.', action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Icon size={20} /></div>
      <p className="text-sm font-medium text-slate-700">{title}</p><p className="mt-0.5 text-xs text-slate-400">{hint}</p>{action && <div className="mt-3">{action}</div>}
    </div>
  )
}
