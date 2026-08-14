import { Link } from 'react-router-dom'

export default function DashboardEmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-16 text-center">
      <p className="text-lg font-semibold text-slate-200">No transactions yet</p>
      <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
        Add your first transaction to start seeing your financial insights.
      </p>
      <Link
        to="/app/transactions"
        className="mt-6 inline-flex rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
      >
        Add transaction
      </Link>
    </div>
  )
}
