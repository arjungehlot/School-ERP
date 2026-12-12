import { Fragment, useEffect, useMemo, useState } from 'react'
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, ChevronRightIcon, ChevronsLeft, ChevronsRight, Columns3, Download, Eye, Filter, Pencil, Printer, Search, Trash2, X } from 'lucide-react'
import { fdate, inr, toCSV, download, num } from '../../utils/format'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'
import { Combobox } from './FormField'

const alignOf = (c) => (c.align ? c.align : ['currency', 'number', 'percent'].includes(c.type) ? 'right' : 'left')

function cellContent(c, row, expanded, toggle) {
  const v = row[c.key]
  if (c.render) return c.render(row, v)
  switch (c.type) {
    case 'currency': return <span className="tabular-nums">{inr(v)}</span>
    case 'number': return <span className="tabular-nums">{v === undefined || v === '' ? '—' : num(v)}</span>
    case 'percent': return <span className="tabular-nums">{v === undefined ? '—' : v + '%'}</span>
    case 'date': return fdate(v)
    case 'badge': return <StatusBadge value={v} />
    case 'mono': return <span className="font-mono text-[12px] text-slate-600">{v || '—'}</span>
    case 'bool': return v ? 'Yes' : 'No'
    case 'truncate': return (
      <span className="flex items-center gap-1">
        <span className="block truncate" style={{ maxWidth: c.width || 220 }} title={v}>{v || '—'}</span>
        {v && String(v).length > 28 && <button onClick={toggle} className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700" title="Expand"><ChevronDown size={13} className={`transition ${expanded ? 'rotate-180' : ''}`} /></button>}
      </span>)
    default: return v === undefined || v === null || v === '' ? <span className="text-slate-300">—</span> : String(v)
  }
}

export default function DataTable({
  data, columns, filters = [], dateField, rowId = 'id', onView, onEdit, onDelete, rowActions = [], bulkActions = [], onBulkDelete,
  exportName = 'export', title, toolbar, defaultSort, pageSizes = [10, 25, 50, 100], defaultPageSize = 10, searchPlaceholder = 'Search…', selectable = true, canEdit = true, canDelete = true,
  expandKey, onRowClick, compactFooter, printTitle, emptyAction, height,
}) {
  const [search, setSearch] = useState('')
  const [fv, setFv] = useState({})
  const [dr, setDr] = useState({ from: '', to: '' })
  const [sorting, setSorting] = useState(defaultSort ? [defaultSort] : [])
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: defaultPageSize })
  const [hidden, setHidden] = useState(() => Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.key, false])))
  const [sel, setSel] = useState({})
  const [expanded, setExpanded] = useState({})
  const [colMenu, setColMenu] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  useEffect(() => { const t = setTimeout(() => setLoading(false), 180); return () => clearTimeout(t) }, [])

  const filtered = useMemo(() => {
    let rows = data
    const q = search.trim().toLowerCase()
    if (q) rows = rows.filter((r) => columns.some((c) => String(c.searchValue ? c.searchValue(r) : r[c.key] ?? '').toLowerCase().includes(q)) || (r._search || '').toLowerCase().includes(q))
    for (const f of filters) { const v = fv[f.key]; if (v) rows = rows.filter((r) => String(f.accessor ? f.accessor(r) : r[f.key]) === String(v)) }
    if (dateField) { if (dr.from) rows = rows.filter((r) => r[dateField] >= dr.from); if (dr.to) rows = rows.filter((r) => r[dateField] <= dr.to) }
    return rows
  }, [data, search, fv, dr, columns, filters, dateField])
  useEffect(() => setPagination((p) => ({ ...p, pageIndex: 0 })), [search, fv, dr])

  const filterOpts = useMemo(() => Object.fromEntries(filters.map((f) => [f.key, f.options || [...new Set(data.map((r) => (f.accessor ? f.accessor(r) : r[f.key])).filter((x) => x !== undefined && x !== ''))].sort()])), [data, filters])

  const cols = useMemo(() => columns.map((c) => ({
    id: c.key, accessorFn: (r) => (c.sortValue ? c.sortValue(r) : r[c.key]), header: c.label, enableSorting: c.sortable !== false,
    sortingFn: ['currency', 'number', 'percent'].includes(c.type) ? 'basic' : 'alphanumeric', meta: c,
  })), [columns])

  const table = useReactTable({
    data: filtered, columns: cols, state: { sorting, pagination, columnVisibility: hidden }, onSortingChange: setSorting, onPaginationChange: setPagination, onColumnVisibilityChange: setHidden,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(), getRowId: (r) => r[rowId], autoResetPageIndex: false,
  })
  const rows = table.getRowModel().rows
  const pc = table.getPageCount()
  useEffect(() => { if (pagination.pageIndex >= pc && pc > 0) setPagination((p) => ({ ...p, pageIndex: pc - 1 })) }, [pc, pagination.pageIndex])
  const selIds = Object.keys(sel).filter((k) => sel[k])
  const selRows = data.filter((r) => sel[r[rowId]])
  const visibleCols = table.getVisibleLeafColumns().map((c) => c.columnDef.meta)
  const hasActions = onView || (onEdit && canEdit) || (onDelete && canDelete) || rowActions.length > 0
  const clearAll = () => { setSearch(''); setFv({}); setDr({ from: '', to: '' }) }
  const anyFilter = search || Object.values(fv).some(Boolean) || dr.from || dr.to
  const pageIds = rows.map((r) => r.original[rowId])
  const allPageSel = pageIds.length > 0 && pageIds.every((i) => sel[i])

  const doExport = (list) => download(exportName + '.csv', toCSV(list, columns.filter((c) => !c.noExport).map((c) => ({ label: c.label, key: c.key, csv: c.csv || ((r) => r[c.key]) }))))
  const doPrint = () => {
    const list = filtered
    const w = window.open('', '_blank', 'width=1000,height=700'); if (!w) return
    const cs = columns.filter((c) => !c.noExport)
    const val = (c, r) => { const v = c.csv ? c.csv(r) : r[c.key]; if (c.type === 'currency') return inr(v); if (c.type === 'date') return fdate(v); return v ?? '' }
    w.document.write(`<html><head><title>${printTitle || title || exportName}</title><style>body{font-family:Arial,sans-serif;font-size:11px;padding:14px}h2{margin:0 0 4px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:4px 6px;text-align:left}th{background:#f1f5f9}td.r{text-align:right}</style></head><body><h2>${printTitle || title || exportName}</h2><div style="color:#666;margin-bottom:8px">Generated ${new Date().toLocaleString()} · ${list.length} records</div><table><thead><tr>${cs.map((c) => `<th>${c.label}</th>`).join('')}</tr></thead><tbody>${list.map((r) => `<tr>${cs.map((c) => `<td class="${alignOf(c) === 'right' ? 'r' : ''}">${String(val(c, r)).replace(/</g, '&lt;')}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`)
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300)
  }

  return (
    <div className="card overflow-hidden">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-3 py-2">
        <div className="relative w-56 max-w-full"><Search size={14} className="pointer-events-none absolute left-2.5 top-2.5 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={searchPlaceholder} className="input pl-8" /></div>
        {(filters.length > 0 || dateField) && <button className={`btn-ghost ${showFilters ? 'border-brand-300 bg-brand-50 text-brand-700' : ''}`} onClick={() => setShowFilters(!showFilters)}><Filter size={14} />Filters{anyFilter && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}</button>}
        {anyFilter && <button className="btn-ghost text-rose-600" onClick={clearAll}><X size={14} />Clear all</button>}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {toolbar}
          <div className="relative">
            <button className="btn-ghost" onClick={() => setColMenu(!colMenu)}><Columns3 size={14} />Columns</button>
            {colMenu && (<><div className="fixed inset-0 z-20" onClick={() => setColMenu(false)} /><div className="absolute right-0 z-30 mt-1 max-h-72 w-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-pop">
              {table.getAllLeafColumns().map((c) => <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-slate-50"><input type="checkbox" checked={c.getIsVisible()} onChange={c.getToggleVisibilityHandler()} className="rounded border-slate-300 text-brand-600" />{c.columnDef.header}</label>)}
            </div></>)}
          </div>
          <button className="btn-ghost" onClick={() => doExport(filtered)}><Download size={14} />CSV</button>
          <button className="btn-ghost" onClick={doPrint}><Printer size={14} />Print</button>
        </div>
      </div>
      {showFilters && (
        <div className="flex flex-wrap items-end gap-2 border-b border-slate-100 bg-slate-50/60 px-3 py-2">
          {filters.map((f) => (
            <div key={f.key} className="w-40"><label className="label !mb-0.5 !text-[10.5px]">{f.label}</label><Combobox value={fv[f.key] || ''} onChange={(v) => setFv({ ...fv, [f.key]: v })} options={filterOpts[f.key]} placeholder="All" /></div>
          ))}
          {dateField && (<><div><label className="label !mb-0.5 !text-[10.5px]">From</label><input type="date" className="input w-36" value={dr.from} onChange={(e) => setDr({ ...dr, from: e.target.value })} /></div><div><label className="label !mb-0.5 !text-[10.5px]">To</label><input type="date" className="input w-36" value={dr.to} onChange={(e) => setDr({ ...dr, to: e.target.value })} /></div></>)}
        </div>
      )}
      {/* bulk bar */}
      {selIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-brand-100 bg-brand-50 px-3 py-1.5 text-sm">
          <span className="font-medium text-brand-800">{selIds.length} selected</span>
          <button className="btn-ghost btn-sm" onClick={() => doExport(selRows)}><Download size={12} />Export selected</button>
          {bulkActions.map((b) => <button key={b.label} className="btn-ghost btn-sm" onClick={() => { b.onClick(selRows); setSel({}) }}>{b.icon && <b.icon size={12} />}{b.label}</button>)}
          {onBulkDelete && canDelete && <button className="btn-ghost btn-sm text-rose-600" onClick={() => onBulkDelete(selRows, () => setSel({}))}><Trash2 size={12} />Delete selected</button>}
          <button className="ml-auto text-xs text-slate-500 hover:text-slate-800" onClick={() => setSel({})}>Clear selection</button>
        </div>
      )}
      {/* table */}
      <div className="overflow-auto" style={{ maxHeight: height || 'calc(100vh - 300px)', minHeight: 120 }}>
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {selectable && (onBulkDelete || bulkActions.length > 0 || true) && <th className="th sticky top-0 z-10 w-8"><input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={allPageSel} onChange={(e) => { const n = { ...sel }; pageIds.forEach((i) => (n[i] = e.target.checked)); setSel(n) }} /></th>}
                {expandKey && <th className="th sticky top-0 z-10 w-6" />}
                {hg.headers.map((h) => {
                  const c = h.column.columnDef.meta; const s = h.column.getIsSorted()
                  return (
                    <th key={h.id} className={`th sticky top-0 z-10 ${alignOf(c) === 'right' ? '!text-right' : ''} ${c.sticky ? 'left-0' : ''}`} style={c.minWidth ? { minWidth: c.minWidth } : undefined}>
                      {h.column.getCanSort() ? (
                        <button className="inline-flex items-center gap-1 uppercase hover:text-slate-800" onClick={h.column.getToggleSortingHandler()}>{c.label}{s === 'asc' ? <ArrowUp size={11} className="text-brand-600" /> : s === 'desc' ? <ArrowDown size={11} className="text-brand-600" /> : <ArrowUpDown size={11} className="opacity-40" />}</button>
                      ) : c.label}
                    </th>
                  )
                })}
                {hasActions && <th className="th sticky right-0 top-0 z-20 text-right shadow-[-6px_0_8px_-6px_rgba(0,0,0,.08)]">Actions</th>}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading && Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={visibleCols.length + 3} className="td"><div className="h-3 w-full animate-pulse rounded bg-slate-100" /></td></tr>)}
            {!loading && rows.map((r) => {
              const o = r.original, id = o[rowId], isSel = !!sel[id], isExp = !!expanded[id]
              return (
                <Fragment key={id}>
                  <tr className={`group ${isSel ? 'bg-brand-50/50' : 'hover:bg-slate-50/80'} ${onRowClick ? 'cursor-pointer' : ''}`} onClick={() => onRowClick?.(o)}>
                    {selectable && <td className="td w-8" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={isSel} onChange={(e) => setSel({ ...sel, [id]: e.target.checked })} /></td>}
                    {expandKey && <td className="td w-6 !px-1"><button onClick={(e) => { e.stopPropagation(); setExpanded({ ...expanded, [id]: !isExp }) }} className="rounded p-0.5 text-slate-400 hover:bg-slate-100"><ChevronRightIcon size={14} className={`transition ${isExp ? 'rotate-90 text-brand-600' : ''}`} /></button></td>}
                    {visibleCols.map((c) => <td key={c.key} className={`td ${alignOf(c) === 'right' ? 'text-right' : ''} ${c.className || ''}`}>{cellContent(c, o, isExp, (e) => { e.stopPropagation(); setExpanded({ ...expanded, [id]: !isExp }) })}</td>)}
                    {hasActions && (
                      <td className="td sticky right-0 bg-white text-right shadow-[-6px_0_8px_-6px_rgba(0,0,0,.08)] group-hover:bg-slate-50" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-0.5">
                          {rowActions.filter((a) => !a.show || a.show(o)).map((a) => <button key={a.label} title={a.label} onClick={() => a.onClick(o)} className={`rounded-md p-1.5 hover:bg-slate-100 ${a.tone === 'danger' ? 'text-rose-500' : a.tone === 'success' ? 'text-emerald-600' : 'text-slate-500 hover:text-brand-700'}`}><a.icon size={14} /></button>)}
                          {onView && <button title="View" onClick={() => onView(o)} className="rounded-md p-1.5 text-slate-500 hover:bg-sky-50 hover:text-sky-700"><Eye size={14} /></button>}
                          {onEdit && canEdit && <button title="Edit" onClick={() => onEdit(o)} className="rounded-md p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-700"><Pencil size={14} /></button>}
                          {onDelete && canDelete && <button title="Delete" onClick={() => onDelete(o)} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></button>}
                        </div>
                      </td>
                    )}
                  </tr>
                  {expandKey && isExp && (
                    <tr><td colSpan={visibleCols.length + 3} className="border-b border-slate-100 bg-slate-50/70 px-9 py-2 text-sm text-slate-600"><span className="mr-2 text-[11px] font-semibold uppercase text-slate-400">{columns.find((c) => c.key === expandKey)?.label || 'Details'}</span><span className="whitespace-normal">{o[expandKey]}</span></td></tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {!loading && rows.length === 0 && <EmptyState action={emptyAction} />}
      </div>
      {/* pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3 py-1.5 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span>Rows</span>
          <select className="h-7 rounded-md border border-slate-200 bg-white px-1 text-xs" value={pagination.pageSize} onChange={(e) => setPagination({ pageIndex: 0, pageSize: Number(e.target.value) })}>{pageSizes.map((s) => <option key={s}>{s}</option>)}</select>
          <span>{filtered.length === 0 ? '0 records' : `${pagination.pageIndex * pagination.pageSize + 1}–${Math.min(filtered.length, (pagination.pageIndex + 1) * pagination.pageSize)} of ${filtered.length}`}{filtered.length !== data.length && ` (filtered from ${data.length})`}</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="rounded p-1 hover:bg-slate-100 disabled:opacity-30" disabled={!table.getCanPreviousPage()} onClick={() => table.setPageIndex(0)} title="First"><ChevronsLeft size={14} /></button>
          <button className="rounded p-1 hover:bg-slate-100 disabled:opacity-30" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} title="Previous"><ChevronLeft size={14} /></button>
          {pageWindow(pagination.pageIndex, pc).map((p, i) => p === '…' ? <span key={i} className="px-1">…</span> : <button key={p} onClick={() => table.setPageIndex(p)} className={`h-6 min-w-6 rounded px-1.5 text-xs ${p === pagination.pageIndex ? 'bg-brand-600 font-semibold text-white' : 'hover:bg-slate-100'}`}>{p + 1}</button>)}
          <button className="rounded p-1 hover:bg-slate-100 disabled:opacity-30" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} title="Next"><ChevronRight size={14} /></button>
          <button className="rounded p-1 hover:bg-slate-100 disabled:opacity-30" disabled={!table.getCanNextPage()} onClick={() => table.setPageIndex(pc - 1)} title="Last"><ChevronsRight size={14} /></button>
          <span className="ml-1 hidden sm:inline">Page {pc ? pagination.pageIndex + 1 : 0} / {pc}</span>
        </div>
      </div>
    </div>
  )
}
function pageWindow(cur, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)
  const s = new Set([0, total - 1, cur, cur - 1, cur + 1]); const a = [...s].filter((x) => x >= 0 && x < total).sort((x, y) => x - y)
  const out = []; a.forEach((p, i) => { if (i && p - a[i - 1] > 1) out.push('…'); out.push(p) }); return out
}
