import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Save, X } from 'lucide-react'
import { toast } from 'sonner'
import { Field, Combobox } from '../../components/common/FormField'
import { buildSchema } from '../../services/validationService'
import { useDb, saveSettings, update, add, remove, uid, log } from '../../services/dataService'
import { load, save } from '../../services/storageService'
import { useCan } from '../../hooks/usePermission'

const Card = ({ title, sub, children, w = 'max-w-3xl' }) => <div className={`card p-4 ${w}`}><h3 className="text-sm font-semibold text-navy-800">{title}</h3>{sub && <p className="mb-3 text-xs text-slate-500">{sub}</p>}<div className={sub ? '' : 'mt-3'}>{children}</div></div>
const MODS = [['dashboard', 'Dashboard'], ['students', 'Students'], ['academics', 'Academics'], ['hr', 'Staff & HR'], ['fees', 'Fees & Finance'], ['transport', 'Transport'], ['attendance', 'Attendance'], ['communication', 'Communication'], ['reports', 'Reports'], ['settings', 'Settings']]
const ACTS = ['view', 'add', 'edit', 'delete']

const profileFields = [
  { name: 'name', label: 'School Name', required: true }, { name: 'tagline', label: 'Tagline' }, { name: 'address', label: 'Address', type: 'textarea', required: true, full: true },
  { name: 'phone', label: 'Phone', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'website', label: 'Website' }, { name: 'gstin', label: 'GSTIN (if applicable)', pattern: /^$|^[0-9A-Z]{15}$/, patternMsg: 'GSTIN must be 15 characters' }, { name: 'affiliation', label: 'Affiliation No.' }, { name: 'principal', label: 'Principal' },
]
function Profile() {
  const { school } = useDb(['school']); const can = useCan('settings')
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm({ defaultValues: school, resolver: zodResolver(buildSchema(profileFields)) })
  useEffect(() => reset(school), [school])
  return <Card title="School Profile" sub="Shown on invoices, receipts, report cards and ID cards"><form onSubmit={handleSubmit((v) => { save('school', { ...school, ...v }); log('Updated', 'school', '', 'School profile'); toast.success('School profile saved') })} className="grid grid-cols-2 gap-3">
    {profileFields.map((f) => <Field key={f.name} label={f.label} required={f.required} error={errors[f.name]?.message} className={f.full ? 'col-span-2' : ''}>{f.type === 'textarea' ? <textarea rows={2} className="input" disabled={!can('edit')} {...register(f.name)} /> : <input className="input" disabled={!can('edit')} {...register(f.name)} />}</Field>)}
    <div className="col-span-2"><button className="btn-primary" disabled={!can('edit')}><Save size={14} />Save profile</button></div></form></Card>
}
function CurrentYear() {
  const db = useDb(['academicYears', 'settings']); const can = useCan('settings')
  return <Card title="Current academic year" sub="Dashboard, fee collection and new records use this year by default"><div className="flex items-end gap-3"><div className="w-48"><Combobox clearable={false} value={db.settings.currentYear} onChange={(v) => { if (!can('edit')) return toast.error('No permission'); saveSettings({ currentYear: v }); save('academicYears', load('academicYears').map((y) => ({ ...y, isCurrent: y.name === v }))); toast.success('Current year set to ' + v) }} options={db.academicYears.map((a) => a.name)} /></div><span className="text-xs text-slate-400">Create a new year below, then switch here.</span></div></Card>
}
function Roles() {
  const db = useDb(['roles', 'users']); const can = useCan('settings'); const [rid, setRid] = useState(db.roles[0]?.id); const [name, setName] = useState('')
  const role = db.roles.find((r) => r.id === rid) || db.roles[0]
  const toggle = (m, a) => { if (!can('edit')) return toast.error('No permission'); if (role.name === 'Super Admin') return toast.info('Super Admin permissions are fixed'); const cur = role.permissions[m] || []; const next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]; if (a !== 'view' && !next.includes('view') && next.length) next.push('view'); if (a === 'view' && cur.includes('view')) next.length = 0; update('roles', role.id, { permissions: { ...role.permissions, [m]: next } }, { label: `${role.name} permissions` }) }
  return (<div className="grid grid-cols-1 gap-3 lg:grid-cols-[240px_1fr]">
    <div className="card p-2"><p className="px-2 py-1 text-[10.5px] font-semibold uppercase text-slate-400">Roles</p>{db.roles.map((r) => <button key={r.id} onClick={() => setRid(r.id)} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm ${r.id === role.id ? 'bg-brand-50 font-medium text-brand-700' : 'hover:bg-slate-50'}`}>{r.name}<span className="text-[10px] text-slate-400">{db.users.filter((u) => u.roleId === r.id).length} users</span></button>)}
      <div className="mt-2 flex gap-1 border-t border-slate-100 pt-2"><input className="input" placeholder="New role name" value={name} onChange={(e) => setName(e.target.value)} /><button className="btn-primary !px-2" onClick={() => { if (!name.trim()) return; if (db.roles.some((r) => r.name.toLowerCase() === name.trim().toLowerCase())) return toast.error('Role exists'); const r = add('roles', { id: uid('ROLE'), name: name.trim(), description: 'Custom role', permissions: Object.fromEntries(MODS.map(([m]) => [m, m === 'dashboard' ? ['view'] : []])) }); setName(''); setRid(r.id) }}><Plus size={14} /></button></div></div>
    <div className="card p-4"><div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-semibold text-navy-800">{role.name}</h3><p className="text-xs text-slate-500">{role.description}</p></div>{!['ROLE-01', 'ROLE-02', 'ROLE-03', 'ROLE-04', 'ROLE-05', 'ROLE-06', 'ROLE-07', 'ROLE-08'].includes(role.id) && <button className="btn-ghost text-rose-600" onClick={() => { if (db.users.some((u) => u.roleId === role.id)) return toast.error('Role is assigned to users'); remove('roles', role.id, role.name); setRid(db.roles[0].id) }}>Delete role</button>}</div>
      <table className="w-full text-sm"><thead><tr><th className="th">Module</th>{ACTS.map((a) => <th key={a} className="th text-center capitalize">{a}</th>)}</tr></thead><tbody>{MODS.map(([m, l]) => <tr key={m}><td className="td font-medium">{l}</td>{ACTS.map((a) => <td key={a} className="td text-center"><input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={(role.permissions[m] || []).includes(a)} onChange={() => toggle(m, a)} /></td>)}</tr>)}</tbody></table>
      <p className="mt-3 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-700">In frontend-only mode permissions only hide UI pages and actions for demonstration. They are not secure authorization — anyone can edit browser storage. Use “Switch user” in the profile menu to test a role.</p></div></div>)
}
function Fees() {
  const s = useDb(['settings']).settings; const can = useCan('settings'); const [h, setH] = useState(''); const [late, setLate] = useState(s.lateFeePerDay)
  const upd = (feeHeads) => saveSettings({ feeHeads })
  return <Card title="Fee configuration" sub="Fee heads available when building class fee structures" w="max-w-2xl"><div className="mb-3 flex flex-wrap gap-1.5">{s.feeHeads.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs text-brand-800 ring-1 ring-brand-100">{x}<button disabled={!can('edit')} onClick={() => { if (load('feeStructures').some((f) => f.head === x)) return toast.error('Fee head is used in a fee structure'); upd(s.feeHeads.filter((y) => y !== x)) }}><X size={11} /></button></span>)}</div>
    <div className="flex gap-2"><input className="input max-w-xs" placeholder="New fee head" value={h} onChange={(e) => setH(e.target.value)} /><button className="btn-primary" disabled={!can('edit')} onClick={() => { const v = h.trim(); if (!v) return; if (s.feeHeads.some((x) => x.toLowerCase() === v.toLowerCase())) return toast.error('Already exists'); upd([...s.feeHeads, v]); setH('') }}><Plus size={14} />Add head</button></div>
    <h4 className="mb-1 mt-4 text-xs font-semibold text-slate-600">Installment plans</h4><p className="text-xs text-slate-500">{s.installmentPlans.join(' · ')}</p>
    <div className="mt-4 flex items-end gap-2"><Field label="Late fee per day (₹, informational)"><input type="number" min={0} className="input w-40" value={late} onChange={(e) => setLate(e.target.value)} /></Field><button className="btn-ghost" onClick={() => { saveSettings({ lateFeePerDay: Number(late) || 0 }); toast.success('Saved') }}>Save</button></div></Card>
}
function Numbering() {
  const s = useDb(['settings']).settings; const can = useCan('settings'); const [n, setN] = useState(s.numbering)
  const items = [['invoicePrefix', 'Invoice prefix', 'feeInvoices', 'invoiceNo'], ['receiptPrefix', 'Receipt prefix', 'feeReceipts', 'receiptNo'], ['admissionPrefix', 'Admission no. prefix', 'students', 'admissionNo'], ['applicationPrefix', 'Application no. prefix', 'admissions', 'applicationNo']]
  return <Card title="Receipt / Invoice numbering" sub="Numbers are generated sequentially from the highest existing number with the same prefix. Change the prefix to start a new series (e.g. new financial year)." w="max-w-2xl"><div className="grid grid-cols-2 gap-3">{items.map(([k, l, col, fld]) => { const ex = load(col).filter((r) => String(r[fld]).startsWith(n[k])).length; return <Field key={k} label={l} hint={`${ex} existing records use this prefix`}><input className="input font-mono" value={n[k]} onChange={(e) => setN({ ...n, [k]: e.target.value })} /></Field> })}</div><button className="btn-primary mt-3" disabled={!can('edit')} onClick={() => { if (Object.values(n).some((v) => !v.trim())) return toast.error('Prefixes cannot be empty'); saveSettings({ numbering: n }); toast.success('Numbering saved') }}><Save size={14} />Save</button></Card>
}
function Modes() {
  const s = useDb(['settings']).settings; const can = useCan('settings'); const [m, setM] = useState('')
  return <Card title="Payment modes" sub="Available in fee collection, expenses and income" w="max-w-xl"><div className="mb-3 flex flex-wrap gap-1.5">{s.paymentModes.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs">{x}<button disabled={!can('edit') || x === 'Cash'} onClick={() => saveSettings({ paymentModes: s.paymentModes.filter((y) => y !== x) })}><X size={11} /></button></span>)}</div><div className="flex gap-2"><input className="input max-w-xs" placeholder="e.g. Demand Draft" value={m} onChange={(e) => setM(e.target.value)} /><button className="btn-primary" disabled={!can('edit')} onClick={() => { const v = m.trim(); if (!v || s.paymentModes.includes(v)) return; saveSettings({ paymentModes: [...s.paymentModes, v] }); setM('') }}><Plus size={14} />Add</button></div></Card>
}
function Notifs() {
  const s = useDb(['settings']).settings; const can = useCan('settings')
  const L = { feeOverdue: 'Overdue fee alerts', documentExpiry: 'Transport document expiry alerts', pendingAdmissions: 'Pending admission alerts', leaveRequests: 'Leave request alerts', birthdays: 'Birthday widgets', lowAttendance: 'Low attendance alerts' }
  return <Card title="Notification settings" sub="Choose which live alerts appear in the notification centre" w="max-w-xl">{Object.entries(L).map(([k, l]) => <label key={k} className="flex cursor-pointer items-center justify-between border-b border-slate-50 py-2 text-sm">{l}<input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" disabled={!can('edit')} checked={s.notifications[k] !== false} onChange={(e) => saveSettings({ notifications: { ...s.notifications, [k]: e.target.checked } })} /></label>)}</Card>
}
export default function Panels({ kind }) { return { profile: <Profile />, currentYear: <CurrentYear />, roles: <Roles />, fees: <Fees />, numbering: <Numbering />, modes: <Modes />, notifications: <Notifs /> }[kind] }
