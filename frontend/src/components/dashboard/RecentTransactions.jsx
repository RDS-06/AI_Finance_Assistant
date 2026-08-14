import { Link } from 'react-router-dom'
import { formatCurrency, formatDate } from '../../lib/format'

export default function RecentTransactions({ transactions }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-100">Recent transactions</h2>
        <Link
          to="/app/transactions"
          className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-slate-500">No recent transactions.</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {transactions.map((transaction) => (
            <li
              key={transaction.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-200">
                  {transaction.description || 'No description'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {transaction.category} · {formatDate(transaction.transaction_date)}
                </p>
              </div>
              <p
                className={`text-sm font-semibold ${
                  transaction.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatCurrency(transaction.amount, {
                  signed: true,
                  type: transaction.type,
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
