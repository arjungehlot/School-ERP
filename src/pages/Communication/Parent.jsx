import { useMemo, useState } from 'react'
import { Save, Users } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import { Combobox, Field } from '../../components/common/FormField'
import { useDb, add, uid, today } from '../../services/dataService'
import { ledgerFor } from '../../services/feeService'
import { clsLabel } from '../../utils/fieldHelpers'
import { inr } from '../../utils/format'

export const fill = (t, x) => t.replace(/\{student\}/g, x.name).replace(/\{class\}/g, x.cls || '').replace(/\{amount\}/g, x.amount ?? '')
export default function Parent() {
  const db = useDb(['students', 'classes', 'messageTemplates', 'attendance', 'studentFees', 'feeReceipts', 'discounts', 'settings', 'school'])
  const [channel, setChannel] = useState('WhatsApp'); const [aud, setAud] = useState('all'); const [tpl, setTpl] = useState(''); const [subject, setSubject] = useState(''); const [body, setBody] = useState('')
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const audOpts = [{ value: 'all', label: 'All parents' }, { value: 'fee', label: 'Fee defaulters' }, { value: 'absent', label: "Today's absentees" }, ...db.classes.map((c) => ({ value: c.id, label: `${clsLabel(c)} parents` }))]
  const targets = useMemo(() => {
    const active = db.students.filter((s) => s.status === 'Active'); let list = active
    const lastDate = [...new Set(db.attendance.map((a) => a.date))].sort().pop()
    if (aud === 'fee') list = active.filter((s) => ledgerFor(s.id, db.settings.currentYear).outstanding > 0)
    else if (aud === 'absent') { const ab = new Set(db.attendance.filter((a) => a.date === lastDate && a.status === 'Absent').map((a) => a.studentId)); list = active.filter((s) => ab.has(s.id)) }
    else if (aud !== 'all') list = active.filter((s) => s.classId === aud)
    return list.map((s) => ({ name: s.name, mobile: s.parentMobile, cls: cm[s.classId] ? clsLabel(cm[s.classId]) : '', amount: inr(Math.max(0, ledgerFor(s.id, db.settings.currentYear).outstanding)) }))
  }, [aud, db])
  const pick = (id) => { setTpl(id); const t = db.messageTemplates.find((x) => x.id === id); if (t) { setBody(t.body); setSubject(t.name) } }
  const save = () => {
    if (!body.trim()) return toast.error('Write a message first'); if (!targets.length) return toast.error('No recipients match this audience')
    add('messages', { id: uid('MSG'), channel, audience: audOpts.find((o) => o.value === aud)?.label, recipients: targets.length, subject: subject || 'Message', body, createdOn: today(), status: 'Draft', targets }, { label: `${channel} draft for ${targets.length} parents` })
    toast.success('Draft saved. Open “SMS / WhatsApp Drafts” to review and send via your own provider.'); setBody(''); setSubject(''); setTpl('')
  }
  return (<div className="space-y-3">
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <div className="card p-3"><h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy-800"><Users size={15} className="text-brand-600" />Compose parent message</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Channel"><Combobox clearable={false} value={channel} onChange={setChannel} options={['WhatsApp', 'SMS']} /></Field>
          <Field label="Audience"><Combobox clearable={false} value={aud} onChange={setAud} options={audOpts} /></Field>
          <Field label="Template" className="col-span-2"><Combobox value={tpl} onChange={pick} options={db.messageTemplates.map((t) => ({ value: t.id, label: t.name }))} placeholder="Choose a template (optional)" /></Field>
          <Field label="Subject / label" className="col-span-2"><input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label="Message" hint="Placeholders: {student} {class} {amount}" className="col-span-2"><textarea rows={5} className="input" value={body} onChange={(e) => setBody(e.target.value)} /></Field>
        </div>
        <div className="mt-2 flex items-center justify-between"><span className="text-xs text-slate-500">{targets.length} recipients · {body.length} characters{channel === 'SMS' && body.length > 160 ? ` (${Math.ceil(body.length / 160)} SMS parts)` : ''}</span><button className="btn-primary" onClick={save}><Save size={14} />Save as draft</button></div>
        <p className="mt-2 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-700">Messages are saved as drafts only. Actual delivery requires a connected SMS/WhatsApp provider; no “sent” confirmation is shown.</p>
      </div>
      <div className="card p-3"><h3 className="mb-2 text-sm font-semibold text-navy-800">Preview (first recipient)</h3>
        <div className="rounded-2xl rounded-tl-sm bg-emerald-50 p-3 text-sm text-slate-800 ring-1 ring-emerald-100">{body ? fill(body, targets[0] || { name: 'Student' }) : <span className="text-slate-400">Your message preview appears here…</span>}</div>
        <h4 className="mb-1 mt-3 text-[11px] font-semibold uppercase text-slate-400">Recipients</h4><div className="max-h-44 overflow-y-auto text-xs">{targets.slice(0, 40).map((t, i) => <p key={i} className="flex justify-between border-b border-slate-50 py-1"><span>{t.name} <span className="text-slate-400">{t.cls}</span></span><span className="font-mono text-slate-500">{t.mobile}</span></p>)}{targets.length > 40 && <p className="py-1 text-slate-400">+ {targets.length - 40} more…</p>}</div></div>
    </div>
    <h3 className="text-sm font-semibold text-navy-800">Communication templates</h3>
    <CrudPage module="communication" title="Templates" singular="Template" collection="messageTemplates" exportName="message-templates" expandKey="body" defaultPageSize={5}
      columns={[{ key: 'name', label: 'Template' }, { key: 'channel', label: 'Channel' }, { key: 'body', label: 'Message', type: 'truncate', width: 380 }]}
      fields={[{ name: 'name', label: 'Template Name', required: true, section: 'Template' }, { name: 'channel', label: 'Channel', type: 'select', options: ['WhatsApp / SMS', 'WhatsApp', 'SMS'], default: 'WhatsApp / SMS', section: 'Template' }, { name: 'body', label: 'Message body', type: 'textarea', rows: 5, required: true, section: 'Template', hint: 'Use {student}, {class}, {amount}' }]} />
  </div>)
}
