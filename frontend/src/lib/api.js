import { API_URL } from './constants'
import { supabase } from './supabase'

export async function apiFetch(path, options = {}) {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })
}

function formatApiError(detail, fallback) {
  if (!detail) return fallback
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || JSON.stringify(item)).join(', ')
  }
  return fallback
}

export async function apiFetchJson(path, options = {}) {
  const response = await apiFetch(path, options)

  if (response.status === 204) {
    return null
  }

  const body = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(formatApiError(body.detail, `Request failed (${response.status})`))
  }

  return body
}
