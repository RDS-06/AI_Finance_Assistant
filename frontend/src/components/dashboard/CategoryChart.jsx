import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { CHART_COLORS } from './MetricCard'
import { formatCurrency } from '../../lib/format'

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-slate-200">{payload[0].name}</p>
      <p className="text-emerald-400">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export default function CategoryChart({ data }) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No expense data to chart yet.
      </div>
    )
  }

  const chartData = data.map((item) => ({
    name: item.category,
    value: Number(item.total),
  }))

  return (
    <div className="space-y-4">
      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={2}
            >
              {chartData.map((entry, index) => (
                <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="space-y-2">
        {chartData.map((item, index) => (
          <li
            key={item.name}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
              />
              <span className="text-slate-300">{item.name}</span>
            </div>
            <span className="font-medium text-slate-100">{formatCurrency(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
