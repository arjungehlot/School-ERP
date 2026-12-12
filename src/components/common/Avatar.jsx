import { initials } from '../../utils/format'
const colors = ['bg-emerald-100 text-emerald-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-teal-100 text-teal-700']
export default function Avatar({ name = '', src, size = 28 }) {
  const c = colors[(name.charCodeAt(0) || 0) % colors.length]
  if (src) return <img src={src} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover" />
  return <span style={{ width: size, height: size, fontSize: size * 0.38 }} className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${c}`}>{initials(name)}</span>
}
