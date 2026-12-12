import { Suspense } from 'react'
import { useSearchParams, Navigate } from 'react-router-dom'
import Tabs from './Tabs'
import PageHeader from './PageHeader'
import { useCan } from '../../hooks/usePermission'
import EmptyState from './EmptyState'
import { Lock } from 'lucide-react'

export default function TabbedModule({ module, title, subtitle, icon, tabs, header }) {
  const [sp, setSp] = useSearchParams()
  const can = useCan(module)
  if (!can('view')) return <EmptyState icon={Lock} title="Access restricted" hint="Your current role does not have permission to view this module. Switch role from the profile menu." />
  const cur = tabs.find((t) => t.key === sp.get('tab')) || tabs[0]
  const Comp = cur.component
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} icon={icon} />
      <Tabs tabs={tabs.map(({ key, label, icon }) => ({ key, label, icon }))} value={cur.key} onChange={(k) => { const n = new URLSearchParams(); n.set('tab', k); setSp(n) }} className="mb-3 rounded-t-xl bg-white px-1" />
      {header}
      <Suspense fallback={<div className="p-6 text-sm text-slate-400">Loading…</div>}><Comp key={cur.key} /></Suspense>
    </div>
  )
}
