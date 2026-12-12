import { Copy, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import { fill } from './Parent'
import { today } from '../../services/dataService'

const wa = (mobile, text) => `https://wa.me/91${String(mobile).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`
export default function Drafts() {
  return <CrudPage module="communication" title="Message Drafts" singular="Draft" collection="messages" exportName="message-drafts" dateField="createdOn" expandKey="body" defaultSort={{ id: 'createdOn', desc: true }}
    columns={[{ key: 'createdOn', label: 'Created', type: 'date' }, { key: 'channel', label: 'Channel' }, { key: 'subject', label: 'Subject' }, { key: 'audience', label: 'Audience' }, { key: 'recipients', label: 'Recipients', type: 'number' }, { key: 'body', label: 'Message', type: 'truncate', width: 260 }, { key: 'status', label: 'Status', type: 'badge' }]}
    filters={[{ key: 'channel', label: 'Channel' }, { key: 'status', label: 'Status' }]}
    fields={[{ name: 'channel', label: 'Channel', type: 'select', options: ['WhatsApp', 'SMS'], required: true, section: 'Draft' }, { name: 'subject', label: 'Subject', required: true, section: 'Draft' }, { name: 'audience', label: 'Audience', required: true, section: 'Draft' }, { name: 'recipients', label: 'Recipients', type: 'number', min: 0, default: 0, section: 'Draft' }, { name: 'createdOn', label: 'Created On', type: 'date', default: () => today(), section: 'Draft' }, { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Ready to send', 'Archived'], default: 'Draft', section: 'Draft' }, { name: 'body', label: 'Message', type: 'textarea', rows: 5, required: true, section: 'Draft' }]}
    renderView={(m) => (<section><h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Send manually ({m.targets?.length || 0} recipients)</h3>
      <p className="mb-2 text-[11px] text-slate-400">Links open WhatsApp with the text pre-filled; you press send there. Nothing is sent from this app.</p>
      <button className="btn-ghost mb-2" onClick={() => { navigator.clipboard?.writeText(m.body); toast.success('Message copied') }}><Copy size={13} />Copy message</button>
      <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200">{(m.targets || []).map((t, i) => <div key={i} className="flex items-center justify-between border-b border-slate-100 px-2.5 py-1.5 text-xs last:border-0"><span>{t.name}<span className="ml-2 font-mono text-slate-400">{t.mobile}</span></span>{m.channel === 'WhatsApp' ? <a className="flex items-center gap-1 text-emerald-600 hover:underline" target="_blank" rel="noreferrer" href={wa(t.mobile, fill(m.body, t))}><MessageCircle size={13} />Open</a> : <a className="text-brand-700 hover:underline" href={`sms:${t.mobile}?body=${encodeURIComponent(fill(m.body, t))}`}>SMS</a>}</div>)}{!m.targets?.length && <p className="p-3 text-xs text-slate-400">No recipient list stored for this draft.</p>}</div></section>)} />
}
