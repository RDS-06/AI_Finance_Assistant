export function formatCurrency(amount, { signed = false, type } = {}) {
  const value = Number(amount)
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.abs(value))

  if (!signed) {
    return formatted
  }

  if (type === 'income') {
    return `+${formatted}`
  }
  if (type === 'expense') {
    return `-${formatted}`
  }

  return value < 0 ? `-${formatted}` : formatted
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortMonth(monthKey) {
  const [, month] = monthKey.split('-').map(Number)
  return new Date(2000, month - 1, 1).toLocaleDateString('en-IN', { month: 'short' })
}

export function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
