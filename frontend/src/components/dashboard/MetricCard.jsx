const CHART_COLORS = [
  '#34d399',
  '#60a5fa',
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#fb7185',
  '#38bdf8',
  '#4ade80',
  '#f97316',
  '#94a3b8',
  '#22d3ee',
  '#c084fc',
]

export { CHART_COLORS }

export default function MetricCard({ label, value, tone = 'default' }) {
  const toneClasses = {
    default: 'text-slate-100',
    income: 'text-emerald-400',
    expense: 'text-red-400',
    balance: 'text-sky-400',
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-3 text-2xl font-bold tracking-tight sm:text-3xl ${toneClasses[tone]}`}>
        {value}
      </p>
    </div>
  )
}
