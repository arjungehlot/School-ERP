import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Printer, X } from 'lucide-react'
import { toast } from 'sonner'

export async function exportPdf(el, filename) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const w = pdf.internal.pageSize.getWidth(), h = pdf.internal.pageSize.getHeight()
  const ih = (canvas.height * w) / canvas.width
  const img = canvas.toDataURL('image/jpeg', 0.92)
  let left = ih, pos = 0
  pdf.addImage(img, 'JPEG', 0, pos, w, ih); left -= h
  while (left > 0) { pos -= h; pdf.addPage(); pdf.addImage(img, 'JPEG', 0, pos, w, ih); left -= h }
  pdf.save(filename.endsWith('.pdf') ? filename : filename + '.pdf')
}

// Preview modal + real browser printing + PDF download.
export default function PrintSheet({ open, onClose, title = 'Print preview', filename = 'document', children, width = 760 }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  if (!open) return null
  const pdf = async () => { setBusy(true); try { await exportPdf(ref.current, filename); toast.success('PDF downloaded') } catch (e) { toast.error('PDF export failed: ' + e.message) } setBusy(false) }
  return (
    <>
      {createPortal(<div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 no-print">
        <div className="w-full rounded-2xl bg-slate-100 shadow-pop" style={{ maxWidth: width + 48 }}>
          <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-slate-200 bg-white px-4 py-2.5">
            <h3 className="text-sm font-semibold text-navy-800">{title}</h3>
            <div className="flex gap-2"><button className="btn-ghost" onClick={pdf} disabled={busy}><Download size={14} />{busy ? 'Preparing…' : 'Download PDF'}</button><button className="btn-primary" onClick={() => window.print()}><Printer size={14} />Print</button><button className="btn-ghost !px-2" onClick={onClose}><X size={15} /></button></div>
          </div>
          <div className="p-4"><div ref={ref} className="mx-auto bg-white shadow-soft" style={{ width }}>{children}</div></div>
        </div>
      </div>, document.body)}
      {createPortal(<div className="print-area print-only">{children}</div>, document.body)}
    </>
  )
}
