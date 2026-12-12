import CrudPage from '../../components/common/CrudPage'
import { today, nextCode } from '../../services/dataService'
import { CLASS_NAMES } from '../../utils/fieldHelpers'

const AUD = ['All', 'Parents', 'Students', 'Teachers', 'Staff']
export default function Board({ kind }) {
  const c = { announcements: ['Announcements', 'Announcement', 'ANN'], notices: ['Notices', 'Notice', 'NOT'], circulars: ['Circulars', 'Circular', 'CIR'] }[kind]
  const fields = [
    ...(kind === 'circulars' ? [{ name: 'circularNo', label: 'Circular No', required: true, default: () => nextCode('circulars', 'circularNo', 'CIR/2026/', 2), section: 'Details' }] : []),
    { name: 'title', label: 'Title', required: true, full: true, section: 'Details' }, { name: 'audience', label: 'Audience', type: 'select', options: AUD, required: true, default: 'All', section: 'Details' },
    ...(kind === 'notices' ? [{ name: 'className', label: 'Class-wise (optional)', type: 'select', options: CLASS_NAMES, section: 'Details' }] : []), ...(kind === 'announcements' ? [{ name: 'priority', label: 'Priority', type: 'select', options: ['Normal', 'High'], default: 'Normal', section: 'Details' }] : []),
    { name: 'date', label: 'Date', type: 'date', default: () => today(), required: true, section: 'Details' }, { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Published', 'Archived'], default: 'Published', required: true, section: 'Details' }, { name: 'message', label: 'Message', type: 'textarea', rows: 5, required: true, section: 'Content' },
  ]
  return <CrudPage module="communication" title={c[0]} singular={c[1]} collection={kind} exportName={kind} dateField="date" expandKey="message" defaultSort={{ id: 'date', desc: true }}
    columns={[...(kind === 'circulars' ? [{ key: 'circularNo', label: 'Circular No', type: 'mono' }] : []), { key: 'title', label: 'Title' }, { key: 'audience', label: 'Audience' }, ...(kind === 'notices' ? [{ key: 'className', label: 'Class' }] : []), ...(kind === 'announcements' ? [{ key: 'priority', label: 'Priority', type: 'badge' }] : []), { key: 'date', label: 'Date', type: 'date' }, { key: 'message', label: 'Message', type: 'truncate', width: 260 }, { key: 'status', label: 'Status', type: 'badge' }]}
    filters={[{ key: 'audience', label: 'Audience' }, { key: 'status', label: 'Status' }]} fields={fields} />
}
