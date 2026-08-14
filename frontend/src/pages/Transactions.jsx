import { useCallback, useEffect, useState } from 'react'
import CsvImportModal from '../components/CsvImportModal'
import TransactionForm, {
  createEmptyForm,
  transactionToForm,
} from '../components/TransactionForm'
import TransactionList from '../components/TransactionList'
import { TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from '../lib/constants'
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from '../services/transactions'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [editingTransaction, setEditingTransaction] = useState(null)

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    type: '',
    start_date: '',
    end_date: '',
  })

  const loadTransactions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchTransactions(filters)
      setTransactions(data)
    } catch (err) {
      setError(err.message)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadTransactions()
    }, filters.search ? 300 : 0)

    return () => clearTimeout(timeout)
  }, [loadTransactions, filters.search])

  const handleFilterChange = (field) => (event) => {
    setFilters((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleCreate = async (payload) => {
    setSaving(true)
    try {
      await createTransaction(payload)
      setShowForm(false)
      await loadTransactions()
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async (payload) => {
    setSaving(true)
    try {
      await updateTransaction(editingTransaction.id, payload)
      setEditingTransaction(null)
      await loadTransactions()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (transaction) => {
    const confirmed = window.confirm(
      `Delete this ${transaction.type} of ₹${Number(transaction.amount).toLocaleString('en-IN')}?`,
    )
    if (!confirmed) return

    setDeletingId(transaction.id)
    setError('')
    try {
      await deleteTransaction(transaction.id)
      await loadTransactions()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (transaction) => {
    setShowForm(false)
    setEditingTransaction(transaction)
  }

  const closeForms = () => {
    setShowForm(false)
    setEditingTransaction(null)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
            Transactions
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Manage transactions</h1>
          <p className="mt-2 text-sm text-slate-400">
            Track income and expenses with search and filters.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingTransaction(null)
              setShowImport(false)
              setShowForm((current) => !current)
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            {showForm ? 'Close form' : 'Add transaction'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setEditingTransaction(null)
              setShowImport(true)
            }}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            Import CSV
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <h2 className="mb-4 text-sm font-medium text-slate-300">Filters</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FilterField label="Search">
            <input
              type="search"
              value={filters.search}
              onChange={handleFilterChange('search')}
              placeholder="Search description"
              className={filterInputClass}
            />
          </FilterField>

          <FilterField label="Category">
            <select
              value={filters.category}
              onChange={handleFilterChange('category')}
              className={filterInputClass}
            >
              <option value="">All categories</option>
              {TRANSACTION_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Type">
            <select
              value={filters.type}
              onChange={handleFilterChange('type')}
              className={filterInputClass}
            >
              <option value="">All types</option>
              {TRANSACTION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Start date">
            <input
              type="date"
              value={filters.start_date}
              onChange={handleFilterChange('start_date')}
              className={filterInputClass}
            />
          </FilterField>

          <FilterField label="End date">
            <input
              type="date"
              value={filters.end_date}
              onChange={handleFilterChange('end_date')}
              className={filterInputClass}
            />
          </FilterField>
        </div>
      </section>

      <CsvImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImported={async (message) => {
          setSuccessMessage(message)
          setError('')
          await loadTransactions()
        }}
      />

      {showForm && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Add transaction</h2>
          <TransactionForm
            initialValues={createEmptyForm()}
            onSubmit={handleCreate}
            onCancel={closeForms}
            submitLabel="Create transaction"
            loading={saving}
          />
        </section>
      )}

      {editingTransaction && (
        <section className="rounded-2xl border border-emerald-500/20 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Edit transaction</h2>
          <TransactionForm
            key={editingTransaction.id}
            initialValues={transactionToForm(editingTransaction)}
            onSubmit={handleUpdate}
            onCancel={closeForms}
            submitLabel="Save changes"
            loading={saving}
          />
        </section>
      )}

      <section>
        {loading ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center text-sm text-slate-400">
            Loading transactions…
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={handleDelete}
            deletingId={deletingId}
          />
        )}
      </section>
    </div>
  )
}

function FilterField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </label>
      {children}
    </div>
  )
}

const filterInputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'
