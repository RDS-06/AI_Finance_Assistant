import { useEffect, useState } from 'react'
import CategoryChart from '../components/dashboard/CategoryChart'
import DashboardEmptyState from '../components/dashboard/DashboardEmptyState'
import ExpenseTrendChart from '../components/dashboard/ExpenseTrendChart'
import MetricCard from '../components/dashboard/MetricCard'
import MonthlyChart from '../components/dashboard/MonthlyChart'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import { formatCurrency } from '../lib/format'
import {
  fetchAnalyticsCategories,
  fetchAnalyticsMonthly,
  fetchAnalyticsSummary,
} from '../services/analytics'

export default function AppHome() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [categories, setCategories] = useState([])
  const [monthly, setMonthly] = useState([])

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [summaryData, categoryData, monthlyData] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchAnalyticsCategories(),
          fetchAnalyticsMonthly(),
        ])

        setSummary(summaryData)
        setCategories(categoryData)
        setMonthly(monthlyData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-16 text-center text-sm text-slate-400">
          Loading dashboard…
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-8 text-sm text-red-300">
          {error}
        </div>
      </div>
    )
  }

  if (!summary?.has_transactions) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardHeader />
        <DashboardEmptyState />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardHeader />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total income"
          value={formatCurrency(summary.total_income)}
          tone="income"
        />
        <MetricCard
          label="Total expenses"
          value={formatCurrency(summary.total_expenses)}
          tone="expense"
        />
        <MetricCard
          label="Balance"
          value={formatCurrency(summary.balance)}
          tone="balance"
        />
        <MetricCard
          label="This month"
          value={formatCurrency(summary.this_month_expenses)}
          tone="expense"
        />
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-100">
          Income vs expenses — last 6 months
        </h2>
        <MonthlyChart data={monthly} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">Spending by category</h2>
          <CategoryChart data={categories} />
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">Spending trend</h2>
          <ExpenseTrendChart data={monthly} />
        </div>
      </section>

      <RecentTransactions transactions={summary.recent_transactions} />
    </div>
  )
}

function DashboardHeader() {
  return (
    <div>
      <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
        AI Finance Assistant
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
        Dashboard
      </h1>
    </div>
  )
}
