import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../lib/authErrors'

const navItems = [
  { to: '/app', label: 'Dashboard', end: true },
  { to: '/app/transactions', label: 'Transactions' },
  { to: '/app/assistant', label: 'AI Assistant' },
]

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignOut = async () => {
    setError('')
    setLoading(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 lg:flex">
      <aside className="border-b border-slate-800 bg-slate-900 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="px-6 py-5">
          <p className="text-sm font-medium text-emerald-400">AI Finance Assistant</p>
          <p className="mt-1 truncate text-xs text-slate-500">{user?.email}</p>
        </div>

        <nav className="flex gap-1 px-3 pb-4 lg:flex-col lg:px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-slate-800 p-4 lg:block">
          {error && (
            <p className="mb-3 text-xs text-red-300">{error}</p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loading}
            className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-4 lg:hidden">
          <span className="text-sm font-medium text-emerald-400">AI Finance Assistant</span>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loading}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300"
          >
            Sign out
          </button>
        </header>

        <main className="flex-1 px-6 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
