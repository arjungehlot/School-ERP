export default function PageHeader({ title, subtitle, actions, icon: Icon }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {Icon && <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon size={17} /></div>}
        <div><h1 className="text-[17px] font-semibold leading-tight text-navy-800">{title}</h1>{subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}</div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
