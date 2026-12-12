import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

export default function RightDrawer({ open, onClose, title, subtitle, recordId, children, footer, width = 540 }) {
  useEffect(() => {
    if (!open) return
    const h = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 no-print">
          <motion.div className="absolute inset-0 bg-slate-900/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="absolute inset-y-0 right-0 flex h-dvh w-full flex-col bg-slate-50 shadow-pop sm:w-[var(--dw)]" style={{ '--dw': width + 'px' }}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.22, ease: 'easeOut' }}>
            <header className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-semibold text-navy-800">{title}</h2>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">{subtitle && <span className="truncate">{subtitle}</span>}{recordId && <span className="rounded bg-slate-100 px-1.5 py-[1px] font-mono text-[10.5px]">{recordId}</span>}</div>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><X size={16} /></button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer && <footer className="flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
