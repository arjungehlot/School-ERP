import CrudPage from '../../components/common/CrudPage'
import { useSettings, getSettings } from '../../services/dataService'
import { load } from '../../services/storageService'
import { CLASS_NAMES, yearField } from '../../utils/fieldHelpers'
export default function Structure() {
  const s = useSettings()
  return <CrudPage module="fees" title="Fee Structure" singular="Fee Head" collection="feeStructures" exportName="fee-structure" defaultSort={{ id: 'className', desc: false }}
    columns={[{ key: 'year', label: 'Academic Year' }, { key: 'className', label: 'Class' }, { key: 'head', label: 'Fee Head' }, { key: 'amount', label: 'Amount', type: 'currency' }, { key: 'frequency', label: 'Frequency' }, { key: 'status', label: 'Status', type: 'badge' }]}
    filters={[{ key: 'year', label: 'Year' }, { key: 'className', label: 'Class', options: CLASS_NAMES }, { key: 'head', label: 'Fee Head' }, { key: 'status', label: 'Status' }]}
    fields={[yearField({ section: 'Fee Head', default: () => getSettings().currentYear }), { name: 'className', label: 'Class', type: 'select', options: CLASS_NAMES, required: true, section: 'Fee Head' }, { name: 'head', label: 'Fee Head', type: 'select', options: s.feeHeads.filter((h) => h !== 'Transport Fee'), required: true, section: 'Fee Head', hint: 'Transport fee is applied from route assignment' }, { name: 'amount', label: 'Amount (₹)', type: 'number', min: 0, required: true, currency: true, section: 'Fee Head' }, { name: 'frequency', label: 'Frequency', type: 'select', options: ['One Time', 'Yearly', 'Half-Yearly', 'Quarterly', 'Monthly'], default: 'Yearly', required: true, section: 'Fee Head' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Fee Head' }]}
    beforeSave={(r) => { if (load('feeStructures').some((f) => f.id !== r.id && f.year === r.year && f.className === r.className && f.head === r.head)) throw new Error('This fee head already exists for the class and year'); return r }} />
}
