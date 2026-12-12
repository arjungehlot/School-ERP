import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { GraduationCap, X } from 'lucide-react'
import { NAV } from '../../routes/nav'
import { useCan, useCurrentUser } from '../../hooks/usePermission'
import { useCollection } from '../../services/dataService'
import Avatar from '../common/Avatar'

export const SIDEBAR_W = 200, SIDEBAR_C = 60

function Item({ item, collapsed, onNavigate }) {
  const can = useCan(item.key)
  if (!can('view')) return null
  return (
    <NavLink to={item.path} end={item.path === '/'} onClick={onNavigate} className={({ isActive }) => `group relative mx-2 flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
      {({ isActive }) => (<>
        {isActive && <motion.span layoutId="nav-active" className="absolute -left-2 top-1.5 h-5 w-[3px] rounded-r bg-brand-600" />}
        <item.icon size={17} strokeWidth={isActive ? 2.3 : 1.9} className="shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {collapsed && <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-navy-800 px-2 py-1 text-xs text-white shadow-pop group-hover:block">{item.label}</span>}
      </>)}
    </NavLink>
  )
}

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  const school = useCollection('school')
  const { user, role } = useCurrentUser()
  const body = (c, mobile) => (
    <div className="flex h-full flex-col bg-white">
      <div className={`flex h-12 shrink-0 items-center border-b border-slate-100 ${c ? 'justify-center' : 'gap-2 px-3'}`}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-md"><GraduationCap size={17} /></div>
        {!c && <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-[13px] font-bold text-navy-800">{school.name || 'School ERP'}</p><p className="truncate text-[10px] text-slate-400">School ERP · {school.affiliation?.split('/')[0]}</p></div>}
        {mobile && <button onClick={onClose} className="p-1 text-slate-400"><X size={16} /></button>}
      </div>
      <nav className="flex-1 space-y-2.5 overflow-y-auto py-2.5">
        {NAV.map((g) => (
          <div key={g.group}>
            {!c ? <p className="mb-0.5 px-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{g.group}</p> : <div className="mx-4 mb-1 h-px bg-slate-100" />}
            <div className="space-y-0.5">{g.items.map((i) => <Item key={i.key} item={i} collapsed={c} onNavigate={mobile ? onClose : undefined} />)}</div>
          </div>
        ))}
      </nav>
      <div className={`flex shrink-0 items-center border-t border-slate-100 p-2 ${c ? 'justify-center' : 'gap-2'}`}>
        <Avatar name={user?.name} size={30} />
        {!c && <div className="min-w-0 leading-tight"><p className="truncate text-xs font-semibold text-slate-800">{user?.name}</p><p className="truncate text-[10.5px] text-slate-400">{role?.name}</p></div>}
      </div>
    </div>
  )
  return (
    <>
      <motion.aside className="relative z-30 hidden h-full shrink-0 border-r border-slate-200 md:block" animate={{ width: collapsed ? SIDEBAR_C : SIDEBAR_W }} transition={{ duration: 0.2, ease: 'easeOut' }}>{body(collapsed, false)}</motion.aside>
      {mobileOpen && (<div className="fixed inset-0 z-50 md:hidden"><div className="absolute inset-0 bg-slate-900/40" onClick={onClose} /><motion.aside initial={{ x: -220 }} animate={{ x: 0 }} className="absolute left-0 top-0 h-full w-[220px] shadow-pop">{body(false, true)}</motion.aside></div>)}
    </>
  )
}
