import { lazy } from 'react'
import { Wallet } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const Structure = lazy(() => import('./Structure'))
const Assignment = lazy(() => import('./Assignment'))
const Collection = lazy(() => import('./Collection'))
const Invoices = lazy(() => import('./Invoices'))
const Pending = lazy(() => import('./Pending'))
const Misc = lazy(() => import('./Misc'))
const FinReports = lazy(() => import('./FinReports'))
const disc = () => <Misc kind="discounts" />, exp = () => <Misc kind="expenses" />, inc = () => <Misc kind="income" />, hist = () => <Misc kind="history" />
export default function FeesFinance() {
  return <TabbedModule module="fees" title="Fees & Finance" subtitle="Fee structure, collection, invoices, expenses and financial reports" icon={Wallet} tabs={[
    { key: 'structure', label: 'Fee Structure', component: Structure }, { key: 'assignment', label: 'Student Fee Assignment', component: Assignment }, { key: 'collection', label: 'Fee Collection', component: Collection }, { key: 'invoices', label: 'Fee Invoices', component: Invoices },
    { key: 'pending', label: 'Pending Dues', component: Pending }, { key: 'discounts', label: 'Discounts & Concessions', component: disc }, { key: 'expenses', label: 'Expenses', component: exp }, { key: 'income', label: 'Other Income', component: inc },
    { key: 'history', label: 'Payment History', component: hist }, { key: 'reports', label: 'Financial Reports', component: FinReports },
  ]} />
}
