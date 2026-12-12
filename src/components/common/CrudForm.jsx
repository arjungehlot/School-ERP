import { useMemo, useEffect } from 'react'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { buildSchema } from '../../services/validationService'
import { useDb } from '../../services/dataService'
import { Field, Combobox, PhotoInput } from './FormField'

export function resolveOptions(f, values, db) {
  let o = f.options
  if (typeof o === 'function') o = o(values, db)
  if (f.ref) {
    let rows = db[f.ref] || []
    if (f.optFilter) rows = rows.filter((r) => f.optFilter(r, values))
    o = rows.map((r) => ({ value: r[f.optValue || 'id'], label: f.optLabel ? f.optLabel(r, db) : r.name }))
  }
  return o || []
}
export function allRefs(fields) { return [...new Set(fields.filter((f) => f.ref).map((f) => f.ref))] }

export default function CrudForm({ id = 'crud-form', fields, defaultValues, onSubmit, mode }) {
  const refs = useMemo(() => [...allRefs(fields), 'classes'], [fields])
  const db = useDb([...new Set(refs)])
  const schema = useMemo(() => buildSchema(fields), [fields])
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm({ defaultValues, resolver: zodResolver(schema), mode: 'onTouched' })
  const values = useWatch({ control })
  // clear dependent selects when their options no longer include the value
  useEffect(() => {
    fields.forEach((f) => {
      if ((f.options && typeof f.options === 'function') || f.optFilter) {
        const v = values[f.name]; if (!v) return
        const o = resolveOptions(f, values, db).map((x) => (typeof x === 'object' ? x.value : x))
        if (!o.map(String).includes(String(v))) setValue(f.name, '')
      }
    })
    // eslint-disable-next-line
  }, [JSON.stringify(fields.filter((f) => f.optFilter || typeof f.options === 'function').map((f) => f.depends ? values[f.depends] : null))])

  const sections = []
  fields.forEach((f) => { if (f.hidden && f.hidden(values)) return; const s = f.section || 'Details'; let g = sections.find((x) => x.name === s); if (!g) sections.push((g = { name: s, items: [] })); g.items.push(f) })

  const render = (f) => {
    const err = errors[f.name]?.message
    const disabled = f.readOnly || (f.readOnlyOnEdit && mode === 'edit') || (typeof f.disabled === 'function' && f.disabled(values))
    let input
    if (f.type === 'select') {
      input = <Controller name={f.name} control={control} render={({ field }) => <Combobox value={field.value} onChange={field.onChange} options={resolveOptions(f, values, db)} disabled={disabled} placeholder={f.placeholder || 'Select ' + f.label.toLowerCase()} clearable={!f.required} />} />
    } else if (f.type === 'textarea') input = <textarea rows={f.rows || 3} className="input" disabled={disabled} {...register(f.name)} />
    else if (f.type === 'checkbox') input = <label className="flex h-8 items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" disabled={disabled} {...register(f.name)} /><span className="text-slate-600">{f.checkLabel || 'Yes'}</span></label>
    else if (f.type === 'photo') input = <Controller name={f.name} control={control} render={({ field }) => <PhotoInput value={field.value} onChange={field.onChange} />} />
    else if (f.type === 'file') input = <input type="text" className="input" placeholder="File name (placeholder)" disabled={disabled} {...register(f.name)} />
    else input = <input type={f.type === 'tel' ? 'tel' : f.type || 'text'} step={f.step} min={f.min} max={f.max} className="input" disabled={disabled} placeholder={f.placeholder} {...register(f.name)} />
    return <Field key={f.name} label={f.label} required={f.required} error={err} hint={f.hint} className={f.full || f.type === 'textarea' || f.type === 'photo' ? 'col-span-2' : ''}>{input}</Field>
  }
  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {sections.map((s) => (
        <section key={s.name}>
          <h3 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brand-700"><span>{s.name}</span><span className="h-px flex-1 bg-slate-200" /></h3>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">{s.items.map(render)}</div>
        </section>
      ))}
    </form>
  )
}
