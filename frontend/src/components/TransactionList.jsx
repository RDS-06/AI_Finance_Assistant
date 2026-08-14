function formatAmount(amount, type) {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount))

  return type === 'income' ? `+${formatted}` : `-${formatted}`
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function TransactionList({ transactions, onEdit, onDelete, deletingId }) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-300">No transactions yet</p>
        <p className="mt-2 text-sm text-slate-500">
          Add your first transaction to start tracking spending and income.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <div className="hidden grid-cols-[120px_1fr_140px_100px_120px_120px] gap-4 border-b border-slate-800 bg-slate-900 px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500 md:grid">
        <span>Date</span>
        <span>Description</span>
        <span>Category</span>
        <span>Type</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Actions</span>
      </div>

      <ul className="divide-y divide-slate-800 bg-slate-900/40">
        {transactions.map((transaction) => (
          <li
            key={transaction.id}
            className="grid gap-3 px-4 py-4 md:grid-cols-[120px_1fr_140px_100px_120px_120px] md:items-center md:gap-4"
          >
            <div>
              <p className="text-xs uppercase text-slate-500 md:hidden">Date</p>
              <p className="text-sm text-slate-200">{formatDate(transaction.transaction_date)}</p>
            </div>

            <div className="min-w-0">
              <p className="text-xs uppercase text-slate-500 md:hidden">Description</p>
              <p className="truncate text-sm text-slate-200">
                {transaction.description || '—'}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500 md:hidden">Category</p>
              <span className="inline-flex rounded-full border border-slate-700 px-2.5 py-1 text-xs text-slate-300">
                {transaction.category}
              </span>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500 md:hidden">Type</p>
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                  transaction.type === 'income'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-red-500/10 text-red-400'
                }`}
              >
                {transaction.type === 'income' ? 'Income' : 'Expense'}
              </span>
            </div>

            <div className="md:text-right">
              <p className="text-xs uppercase text-slate-500 md:hidden">Amount</p>
              <p
                className={`text-sm font-semibold ${
                  transaction.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatAmount(transaction.amount, transaction.type)}
              </p>
            </div>

            <div className="flex gap-2 md:justify-end">
              <button
                type="button"
                onClick={() => onEdit(transaction)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(transaction)}
                disabled={deletingId === transaction.id}
                className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
              >
                {deletingId === transaction.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
