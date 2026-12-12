import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { ALL_ITEMS } from '../../routes/nav'
export default function Breadcrumbs() {
  const { pathname } = useLocation(); const [sp] = useSearchParams()
  const item = ALL_ITEMS.find((i) => i.path !== '/' && pathname.startsWith(i.path))
  const tab = sp.get('tab')
  return (
    <nav className="flex items-center gap-1 text-xs text-slate-500">
      <Link to="/" className="flex items-center gap-1 hover:text-brand-700"><Home size={13} /></Link>
      <ChevronRight size={12} className="text-slate-300" /><Link to={item?.path || '/'} className={item ? 'hover:text-brand-700' : 'font-medium text-slate-800'}>{item?.label || 'Dashboard'}</Link>
      {tab && item && (<><ChevronRight size={12} className="text-slate-300" /><span className="font-medium capitalize text-slate-800">{tab.replace(/-/g, ' ')}</span></>)}
    </nav>
  )
}
