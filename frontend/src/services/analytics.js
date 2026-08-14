import { apiFetchJson } from '../lib/api'

export function fetchAnalyticsSummary() {
  return apiFetchJson('/analytics/summary')
}

export function fetchAnalyticsCategories() {
  return apiFetchJson('/analytics/categories')
}

export function fetchAnalyticsMonthly() {
  return apiFetchJson('/analytics/monthly')
}
