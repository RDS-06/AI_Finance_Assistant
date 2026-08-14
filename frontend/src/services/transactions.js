import { apiFetchJson } from '../lib/api'

function buildQuery(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value != null) {
      params.set(key, value)
    }
  })
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function fetchTransactions(filters = {}) {
  return apiFetchJson(`/transactions${buildQuery(filters)}`)
}

export function createTransaction(payload) {
  return apiFetchJson('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateTransaction(id, payload) {
  return apiFetchJson(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteTransaction(id) {
  return apiFetchJson(`/transactions/${id}`, {
    method: 'DELETE',
  })
}

export function importTransactions(transactions) {
  return apiFetchJson('/transactions/import', {
    method: 'POST',
    body: JSON.stringify({ transactions }),
  })
}
