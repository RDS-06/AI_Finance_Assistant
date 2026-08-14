import { useState } from 'react'
import { TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from '../lib/constants'

const emptyForm = {
  amount: '',
  type: 'expense',
  category: 'Food',
  description: '',
  transaction_date: new Date().toISOString().slice(0, 10),
}

export function createEmptyForm() {
  return { ...emptyForm, transaction_date: new Date().toISOString().slice(0, 10) }
}

export function transactionToForm(transaction) {
  return {
    amount: String(transaction.amount),
    type: transaction.type,
    category: transaction.category,
    description: transaction.description || '',
    transaction_date: transaction.transaction_date,
  }
}

export function validateForm(form) {
  const amount = Number(form.amount)
  if (!form.amount || Number.isNaN(amount) || amount <= 0) {
    return 'Amount must be greater than 0.'
  }
  if (!form.type) {
    return 'Type is required.'
  }
  if (!form.category) {
    return 'Category is required.'
  }
  if (!form.transaction_date) {
    return 'Transaction date is required.'
  }
  return null
}

export function formToPayload(form) {
  return {
    amount: Number(form.amount),
    type: form.type,
    category: form.category,
    description: form.description.trim() || null,
    transaction_date: form.transaction_date,
  }
}

export default function TransactionForm({ initialValues, onSubmit, onCancel, submitLabel, loading }) {
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState('')

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    try {
      await onSubmit(formToPayload(form))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount">
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={handleChange('amount')}
            disabled={loading}
            required
            className={inputClass}
            placeholder="0.00"
          />
        </Field>

        <Field label="Type">
          <select
            value={form.type}
            onChange={handleChange('type')}
            disabled={loading}
            required
            className={inputClass}
          >
            {TRANSACTION_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Category">
          <select
            value={form.category}
            onChange={handleChange('category')}
            disabled={loading}
            required
            className={inputClass}
          >
            {TRANSACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Transaction date">
          <input
            type="date"
            value={form.transaction_date}
            onChange={handleChange('transaction_date')}
            disabled={loading}
            required
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          value={form.description}
          onChange={handleChange('description')}
          disabled={loading}
          rows={3}
          className={inputClass}
          placeholder="Optional description"
        />
      </Field>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {loading ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-300">{label}</label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50'
