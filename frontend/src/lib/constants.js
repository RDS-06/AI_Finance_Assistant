/**
 * Shared utilities and client configuration.
 */

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const TRANSACTION_CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Education',
  'Travel',
  'Rent',
  'Investments',
  'Salary',
  'Other',
]

export const TRANSACTION_TYPES = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
]
