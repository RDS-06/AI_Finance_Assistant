import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency, formatShortMonth } from '../../lib/format'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 font-medium text-slate-200">{label}</p>
      <p className="text-red-400">Expenses: {formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export default function ExpenseTrendChart({ data }) {
  const chartData = data.map((item) => ({
    label: formatShortMonth(item.month),
    expenses: Number(item.expenses),
  }))

  return (
    <div className="h-64 w-full min-w-0 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v) => `₹${v / 1000}k`} />
          <Tooltip content={<ChartTooltip />} />
          <Line
            type="monotone"
            dataKey="expenses"
            name="Expenses"
            stroke="#f87171"
            strokeWidth={2}
            dot={{ fill: '#f87171', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
