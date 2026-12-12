import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import DataTable from './DataTable'
import RightDrawer from './RightDrawer'
import ConfirmDialog from './ConfirmDialog'
import CrudForm, { resolveOptions, allRefs } from './CrudForm'
import StatusBadge from './StatusBadge'
import { useCollection, useDb, add, update, remove, removeMany, uid } from '../../services/dataService'
import { useCan } from '../../hooks/usePermission'
import { fdate, inr } from '../../utils/format'

export function displayValue(f, v, db) {
  if (v === undefined || v === null || v === '') return <span className="text-slate-300">—</span>
  if (f.type === 'select') { const o = resolveOptions(f, {}, db).map((x) => (typeof x === 'object' ? x : { value: x, label: String(x) })).find((x) => String(x.value) === String(v)); return o ? o.label : String(v) }
  if (f.type === 'checkbox') return v ? 'Yes' : 'No'
  if (f.type === 'date') return fdate(v)
  if (f.type === 'photo') return <img src={v} className="h-12 w-12 rounded-lg object-cover" />
  if (f.currency) return inr(v)
  if (f.badge) return <StatusBadge value={v} />
  return String(v)
}

export function ActivityTimeline({ entity, entityId }) {
  const logs = useCollection('auditLogs').filter((l) => l.entity === entity && l.entityId === entityId).slice(0, 12)
  if (!logs.length) return <p className="text-xs text-slate-400">No activity recorded yet.</p>
  return (
    <ol className="relative ml-1.5 space-y-2 border-l border-slate-200 pl-4">
      {logs.map((l) => (<li key={l.id} className="relative"><span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-500" /><p className="text-xs font-medium text-slate-700">{l.action} <span className="font-normal text-slate-500">· {l.label}</span></p><p className="text-[11px] text-slate-400">{l.user} · {new Date(l.ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p></li>))}
    </ol>
  )
}

export default function CrudPage({
  module, title, singular, collection, columns, fields, filters, dateField, transform, baseFilter, defaults, beforeSave, afterSave, beforeDelete, afterDelete,
  renderView, replaceView, expandKey, rowActions, bulkActions, toolbar, addLabel, hideAdd, hideEdit, hideDelete, defaultSort, idLabel = 'id', drawerWidth, exportName, subtitleFn, searchPlaceholder, viewTitle, extraRows, height, defaultPageSize,
}) {
  const can = useCan(module)
  const rowsAll = useCollection(collection)
  const db = useDb([...allRefs(fields), 'classes'])
  const [drawer, setDrawer] = useState(null) // {mode,row,key}
  const [confirm, setConfirm] = useState(null)
  const saveMode = useRef('close')
  const name = singular || title.replace(/s$/, '')
  const data = useMemo(() => {
    let r = baseFilter ? rowsAll.filter(baseFilter) : rowsAll
    if (transform) r = transform(r)
    return r
  }, [rowsAll, baseFilter, transform, db])
  const original = (row) => rowsAll.find((x) => x.id === row.id) || row
  const makeDefaults = () => { const d = {}; fields.forEach((f) => { const dv = typeof f.default === 'function' ? f.default() : f.default; d[f.name] = dv !== undefined ? dv : f.type === 'checkbox' ? false : '' }); return { ...d, ...(typeof defaults === 'function' ? defaults() : defaults) } }
  const [sp, setSp] = useSearchParams()
  useEffect(() => {
    if (sp.get('new') === '1' && sp.get('vc') === collection && !hideAdd) { open('add'); const n = new URLSearchParams(sp); n.delete('new'); n.delete('vc'); setSp(n, { replace: true }) }
    const v = sp.get('view')
    if (v && sp.get('vc') === collection) { const r = rowsAll.find((x) => x.id === v); if (r) { open('view', r); const n = new URLSearchParams(sp); n.delete('view'); n.delete('vc'); setSp(n, { replace: true }) } }
    // eslint-disable-next-line
  }, [sp])
  const open = (mode, row) => setDrawer({ mode, row, key: Date.now() })
  const close = () => setDrawer(null)

  const onSubmit = (raw) => {
    try {
      const vals = {}
      fields.forEach((f) => { let v = raw[f.name]; if (f.type === 'number') v = v === '' || v === undefined || v === null ? '' : Number(v); else if (typeof v === 'string') v = v.trim(); vals[f.name] = v })
      const mode = drawer.mode
      const orig = mode === 'edit' ? original(drawer.row) : null
      let rec = mode === 'edit' ? { ...orig, ...vals } : { id: uid(collection.slice(0, 3).toUpperCase()), ...vals }
      if (beforeSave) { const out = beforeSave(rec, mode, orig); if (out) rec = out }
      const saved = mode === 'edit' ? update(collection, rec.id, rec) : add(collection, rec)
      afterSave?.(saved, mode, orig)
      toast.success(`${name} ${mode === 'edit' ? 'updated' : 'added'} successfully`)
      if (saveMode.current === 'again' && mode === 'add') setDrawer({ mode: 'add', row: null, key: Date.now() }); else close()
    } catch (e) { toast.error(e.message || 'Could not save') }
  }
  const askDelete = (row) => setConfirm({ rows: [row], done: () => {} })
  const askBulk = (rows, done) => setConfirm({ rows, done })
  const doDelete = () => {
    try {
      confirm.rows.forEach((r) => beforeDelete?.(original(r)))
      if (confirm.rows.length === 1) remove(collection, confirm.rows[0].id); else removeMany(collection, confirm.rows.map((r) => r.id))
      confirm.rows.forEach((r) => afterDelete?.(original(r)))
      toast.success(`${confirm.rows.length} record${confirm.rows.length > 1 ? 's' : ''} deleted`)
      confirm.done()
    } catch (e) { toast.error(e.message) }
    setConfirm(null)
  }
  const cur = drawer?.row ? original(drawer.row) : null
  const isView = drawer?.mode === 'view'
  const canAdd = !hideAdd && can('add'), canEdit = !hideEdit && can('edit'), canDel = !hideDelete && can('delete')
  const initial = drawer ? (drawer.mode === 'add' ? makeDefaults() : { ...makeDefaults(), ...cur }) : {}
  const sections = []
  fields.forEach((f) => { const s = f.section || 'Details'; let g = sections.find((x) => x.name === s); if (!g) sections.push((g = { name: s, items: [] })); g.items.push(f) })

  return (
    <>
      <DataTable
        data={data} columns={columns} filters={filters} dateField={dateField} exportName={exportName || collection} title={title} defaultSort={defaultSort} expandKey={expandKey} searchPlaceholder={searchPlaceholder || `Search ${title.toLowerCase()}…`}
        onView={(r) => open('view', r)} onEdit={canEdit ? (r) => open('edit', r) : undefined} onDelete={canDel ? askDelete : undefined} onBulkDelete={canDel ? askBulk : undefined} rowActions={rowActions} bulkActions={bulkActions}
        canEdit={canEdit} canDelete={canDel} height={height} defaultPageSize={defaultPageSize}
        toolbar={<>{toolbar}{canAdd && <button className="btn-primary" onClick={() => open('add')}><Plus size={14} />{addLabel || `Add ${name}`}</button>}</>}
        emptyAction={canAdd && <button className="btn-primary" onClick={() => open('add')}><Plus size={14} />{addLabel || `Add ${name}`}</button>}
      />
      <RightDrawer open={!!drawer} onClose={close} width={drawerWidth || 540}
        title={drawer?.mode === 'add' ? `Add ${name}` : isView ? (viewTitle ? viewTitle(cur) : `${name} Details`) : `Edit ${name}`}
        subtitle={isView || drawer?.mode === 'edit' ? subtitleFn?.(cur) : `Fill in the details below. * = required`} recordId={cur?.[idLabel] || (drawer?.mode === 'add' ? 'NEW' : '')}
        footer={isView ? (<><button className="btn-ghost" onClick={close}>Close</button>{canEdit && <button className="btn-primary" onClick={() => open('edit', cur)}>Edit</button>}</>) : (<><button className="btn-ghost" onClick={close}>Cancel</button>{drawer?.mode === 'add' && <button type="submit" form="crud-form" className="btn-ghost" onClick={() => (saveMode.current = 'again')}>Save &amp; Add Another</button>}<button type="submit" form="crud-form" className="btn-primary" onClick={() => (saveMode.current = 'close')}>Save</button></>)}>
        {drawer && !isView && <CrudForm key={drawer.key} fields={fields} defaultValues={initial} onSubmit={onSubmit} mode={drawer.mode} />}
        {drawer && isView && cur && (
          <div className="space-y-4">
            {renderView ? renderView(cur, { db, close }) : null}
            {!replaceView && sections.map((s) => (
              <section key={s.name}>
                <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">{s.name}</h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-slate-50/70 p-3">{s.items.filter((f) => f.type !== 'photo').map((f) => (<div key={f.name} className={f.type === 'textarea' ? 'col-span-2' : ''}><dt className="text-[10.5px] uppercase tracking-wide text-slate-400">{f.label}</dt><dd className="text-sm text-slate-800">{displayValue(f, cur[f.name], db)}</dd></div>))}</dl>
              </section>
            ))}
            <section><h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">Activity timeline</h3><ActivityTimeline entity={collection} entityId={cur.id} /></section>
          </div>
        )}
      </RightDrawer>
      <ConfirmDialog open={!!confirm} message={confirm ? `This will permanently delete ${confirm.rows.length} record${confirm.rows.length > 1 ? 's' : ''}. This action cannot be undone.` : ''} onConfirm={doDelete} onCancel={() => setConfirm(null)} />
    </>
  )
}
