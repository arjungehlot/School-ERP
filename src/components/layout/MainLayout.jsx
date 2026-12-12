import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import Sidebar from './Sidebar'
import Header from './Header'

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('serp_sidebar') === '1')
  const [mobile, setMobile] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { localStorage.setItem('serp_sidebar', collapsed ? '1' : '0') }, [collapsed])
  useEffect(() => { const h = () => toast.error('Browser storage is full. Download a JSON backup from Settings and clear old data.'); window.addEventListener('erp-storage-error', h); return () => window.removeEventListener('erp-storage-error', h) }, [])
  useEffect(() => { document.getElementById('main-scroll')?.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar collapsed={collapsed} mobileOpen={mobile} onClose={() => setMobile(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} onMobile={() => setMobile(true)} />
        <main id="main-scroll" className="flex-1 overflow-y-auto p-3 md:p-4"><Outlet /></main>
      </div>
    </div>
  )
}
