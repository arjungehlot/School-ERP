import { lazy } from 'react'
import { Bus, AlertTriangle } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
import { useDb } from '../../services/dataService'
import { expiryAlerts, occupancy } from '../../services/transportService'
const Fleet = lazy(() => import('./Fleet'))
const Routes = lazy(() => import('./Routes'))
const Others = lazy(() => import('./Others'))
const t = (C, kind) => () => <C kind={kind} />
function Header() {
  const db = useDb(['vehicles', 'transportAssignments', 'maintenance', 'drivers', 'routes'])
  const al = expiryAlerts(30); const seats = db.vehicles.reduce((a, v) => a + v.seatingCapacity, 0); const occ = db.vehicles.reduce((a, v) => a + occupancy(v.id), 0)
  return (<div className="mb-3 grid grid-cols-1 gap-2.5 lg:grid-cols-[1fr_2fr]">
    <div className="card p-3"><p className="text-[11px] text-slate-400">Overall transport utilization</p><p className="text-2xl font-bold text-navy-800">{seats ? Math.round((occ / seats) * 100) : 0}%</p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" style={{ width: `${seats ? (occ / seats) * 100 : 0}%` }} /></div><p className="mt-1 text-[11px] text-slate-400">{occ} of {seats} seats · {db.vehicles.length} vehicles · GPS live tracking needs a connected provider (not available in frontend-only mode)</p></div>
    <div className={`card p-3 ${al.length ? 'border-amber-200 bg-amber-50/50' : ''}`}><p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-700"><AlertTriangle size={13} />Expiry &amp; maintenance alerts (next 30 days){al.length === 0 && <span className="font-normal text-emerald-600"> — all clear</span>}</p><div className="flex max-h-[68px] flex-wrap gap-1.5 overflow-y-auto">{al.map((a, i) => <span key={i} className={`rounded-full px-2 py-0.5 text-[11px] ring-1 ring-inset ${a.days < 0 ? 'bg-rose-50 text-rose-700 ring-rose-200' : 'bg-amber-100 text-amber-800 ring-amber-200'}`}>{a.ref} · {a.label} · {a.days < 0 ? `expired ${-a.days}d ago` : `${a.days}d`}</span>)}</div></div>
  </div>)
}
export default function Transport() {
  return <TabbedModule module="transport" title="Transport" subtitle="Fleet, routes, stops, student assignments and maintenance" icon={Bus} header={<Header />} tabs={[
    { key: 'vehicles', label: 'Vehicles / Buses', component: t(Fleet, 'vehicles') }, { key: 'drivers', label: 'Drivers', component: t(Fleet, 'drivers') }, { key: 'conductors', label: 'Conductors', component: t(Fleet, 'conductors') },
    { key: 'routes', label: 'Routes', component: t(Routes, 'routes') }, { key: 'stops', label: 'Stops', component: t(Routes, 'stops') }, { key: 'assignments', label: 'Student Assignments', component: t(Routes, 'assignments') },
    { key: 'fees', label: 'Transport Fees', component: t(Others, 'fees') }, { key: 'maintenance', label: 'Maintenance', component: t(Others, 'maintenance') }, { key: 'fuel', label: 'Fuel Records', component: t(Others, 'fuel') }, { key: 'documents', label: 'Documents', component: t(Others, 'documents') },
  ]} />
}
