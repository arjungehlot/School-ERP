import { lazy } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Dashboard from './pages/Dashboard'
import TabbedModule from './components/common/TabbedModule'
import { useCan } from './hooks/usePermission'
import EmptyState from './components/common/EmptyState'
import { Lock } from 'lucide-react'

const Students = lazy(() => import('./pages/Students'))
const Academics = lazy(() => import('./pages/Academics'))
const StaffHR = lazy(() => import('./pages/StaffHR'))
const FeesFinance = lazy(() => import('./pages/FeesFinance'))
const Transport = lazy(() => import('./pages/Transport'))
const Attendance = lazy(() => import('./pages/Attendance'))
const Communication = lazy(() => import('./pages/Communication'))
const Reports = lazy(() => import('./pages/Reports'))
const Settings = lazy(() => import('./pages/Settings'))

import { Suspense } from 'react'
const L = ({ c: C }) => <Suspense fallback={<div className="p-6 text-sm text-slate-400">Loading…</div>}><C /></Suspense>
function DashGuard() { const can = useCan('dashboard'); return can('view') ? <Dashboard /> : <EmptyState icon={Lock} title="Access restricted" hint="Dashboard is not available for this role." /> }

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashGuard />} />
        <Route path="students" element={<L c={Students} />} />
        <Route path="academics" element={<L c={Academics} />} />
        <Route path="hr" element={<L c={StaffHR} />} />
        <Route path="fees" element={<L c={FeesFinance} />} />
        <Route path="transport" element={<L c={Transport} />} />
        <Route path="attendance" element={<L c={Attendance} />} />
        <Route path="communication" element={<L c={Communication} />} />
        <Route path="reports" element={<L c={Reports} />} />
        <Route path="settings" element={<L c={Settings} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
