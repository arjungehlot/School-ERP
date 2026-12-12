import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { inrShort } from '../../utils/format'

const C = { teal: '#0b9a74', navy: '#233b63', sky: '#38bdf8', amber: '#f59e0b', violet: '#8b5cf6', rose: '#f43f5e', slate: '#94a3b8' }
const ax = { fontSize: 10, fill: '#94a3b8' }
const tip = { contentStyle: { fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(0,0,0,.08)', padding: '6px 8px' }, cursor: { fill: 'rgba(15,23,42,.04)' } }
function Box({ title, sub, children, h = 190 }) {
  return (<div className="card p-3"><div className="mb-1 flex items-baseline justify-between"><h3 className="text-[13px] font-semibold text-navy-800">{title}</h3>{sub && <span className="text-[10.5px] text-slate-400">{sub}</span>}</div><div style={{ height: h }}>{children}</div></div>)
}
const grid = <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f6" />
const leg = <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10.5, paddingTop: 2 }} />

export default function ChartsSection({ c }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
      <Box title="Student Enrollment Overview" sub="by class · gender">
        <ResponsiveContainer><BarChart data={c.enrollment} margin={{ left: -22, right: 4, top: 4 }}>{grid}<XAxis dataKey="name" tick={ax} tickLine={false} axisLine={false} /><YAxis tick={ax} tickLine={false} axisLine={false} /><Tooltip {...tip} />{leg}<Bar dataKey="Boys" stackId="a" fill={C.navy} radius={[0, 0, 0, 0]} /><Bar dataKey="Girls" stackId="a" fill={C.teal} radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
      <Box title="Monthly Fee Collection" sub="₹ collected">
        <ResponsiveContainer><AreaChart data={c.feeMonths} margin={{ left: -8, right: 6, top: 4 }}><defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.teal} stopOpacity={0.35} /><stop offset="100%" stopColor={C.teal} stopOpacity={0} /></linearGradient></defs>{grid}<XAxis dataKey="month" tick={ax} tickLine={false} axisLine={false} /><YAxis tick={ax} tickLine={false} axisLine={false} tickFormatter={(v) => inrShort(v).replace('₹', '')} /><Tooltip {...tip} formatter={(v) => inrShort(v)} /><Area type="monotone" dataKey="Collected" stroke={C.teal} strokeWidth={2} fill="url(#gc)" /></AreaChart></ResponsiveContainer>
      </Box>
      <Box title="Fee Outstanding Analysis" sub="pending ₹ by class">
        <ResponsiveContainer><BarChart data={c.outstanding} margin={{ left: -8, right: 4, top: 4 }}>{grid}<XAxis dataKey="name" tick={ax} tickLine={false} axisLine={false} /><YAxis tick={ax} tickLine={false} axisLine={false} tickFormatter={(v) => inrShort(v).replace('₹', '')} /><Tooltip {...tip} formatter={(v) => inrShort(v)} /><Bar dataKey="Pending" fill={C.rose} radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
      <Box title="Student Attendance Trend" sub="last 14 school days">
        <ResponsiveContainer><LineChart data={c.attTrend} margin={{ left: -18, right: 6, top: 4 }}>{grid}<XAxis dataKey="date" tick={ax} tickLine={false} axisLine={false} /><YAxis domain={[70, 100]} tick={ax} tickLine={false} axisLine={false} unit="%" /><Tooltip {...tip} />{leg}<Line type="monotone" dataKey="Present" name="Attendance %" stroke={C.navy} strokeWidth={2} dot={{ r: 2 }} /></LineChart></ResponsiveContainer>
      </Box>
      <Box title="Class-wise Student Distribution" sub="class-section">
        <ResponsiveContainer><BarChart data={c.dist} margin={{ left: -22, right: 4, top: 4 }}>{grid}<XAxis dataKey="name" tick={{ ...ax, fontSize: 9 }} tickLine={false} axisLine={false} interval={0} /><YAxis tick={ax} tickLine={false} axisLine={false} /><Tooltip {...tip} /><Bar dataKey="Students" fill={C.sky} radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
      <Box title="Examination Performance" sub="avg % by class">
        <ResponsiveContainer><BarChart data={c.perfData} margin={{ left: -22, right: 4, top: 4 }}>{grid}<XAxis dataKey="name" tick={ax} tickLine={false} axisLine={false} /><YAxis domain={[0, 100]} tick={ax} tickLine={false} axisLine={false} /><Tooltip {...tip} />{leg}{c.perfKeys.map((k, i) => <Bar key={k} dataKey={k} fill={[C.violet, C.teal, C.amber][i % 3]} radius={[3, 3, 0, 0]} />)}</BarChart></ResponsiveContainer>
      </Box>
      <Box title="Transport Utilization" sub="seats occupied vs capacity">
        <ResponsiveContainer><BarChart data={c.transport} margin={{ left: -22, right: 4, top: 4 }}>{grid}<XAxis dataKey="name" tick={ax} tickLine={false} axisLine={false} /><YAxis tick={ax} tickLine={false} axisLine={false} /><Tooltip {...tip} />{leg}<Bar dataKey="Occupied" fill={C.amber} radius={[3, 3, 0, 0]} /><Bar dataKey="Capacity" fill="#e2e8f0" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
      <Box title="Admission Statistics" sub="applications by status">
        <ResponsiveContainer><PieChart><Pie data={c.admStats} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3} stroke="none">{c.admStats.map((_, i) => <Cell key={i} fill={[C.amber, C.sky, C.teal, C.rose][i % 4]} />)}</Pie><Tooltip {...tip} />{leg}</PieChart></ResponsiveContainer>
      </Box>
      <Box title="Income vs Expense" sub="monthly ₹">
        <ResponsiveContainer><BarChart data={c.incExp} margin={{ left: -8, right: 4, top: 4 }}>{grid}<XAxis dataKey="month" tick={ax} tickLine={false} axisLine={false} /><YAxis tick={ax} tickLine={false} axisLine={false} tickFormatter={(v) => inrShort(v).replace('₹', '')} /><Tooltip {...tip} formatter={(v) => inrShort(v)} />{leg}<Bar dataKey="Income" fill={C.teal} radius={[3, 3, 0, 0]} /><Bar dataKey="Expense" fill={C.navy} radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
    </div>
  )
}
